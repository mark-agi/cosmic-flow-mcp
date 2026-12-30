/**
 * CosmicFlow Desktop & Local MCP Server Auto-Discovery (Zero hardcoded credentials)
 *
 * Locates:
 *   1) Installed CosmicFlow desktop application (macOS / Windows / Linux)
 *   2) Running local MCP Streamable HTTP endpoint (default http://127.0.0.1:19527/mcp)
 *   3) Local per-user Bearer token from environment or CosmicFlow's local mcp-bridge.json
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

export const COSMICFLOW_DOWNLOAD_URL = 'https://cosmicagi.cn/software';
export const DEFAULT_MCP_URL = 'http://127.0.0.1:19527/mcp';

export function findInstalledCosmicFlowApp(platform = process.platform, homeDir = os.homedir()) {
  const candidates = [];
  if (process.env.COSMICFLOW_APP_PATH) candidates.push(process.env.COSMICFLOW_APP_PATH);

  if (platform === 'darwin') {
    candidates.push(
      '/Applications/CosmicFlow.app',
      path.join(homeDir, 'Applications', 'CosmicFlow.app')
    );
  } else if (platform === 'win32') {
    const localApp = process.env.LOCALAPPDATA || path.join(homeDir, 'AppData', 'Local');
    const progFiles = process.env.ProgramFiles || 'C:\\Program Files';
    candidates.push(
      path.join(localApp, 'Programs', 'CosmicFlow', 'CosmicFlow.exe'),
      path.join(localApp, 'Programs', 'cosmic-flow', 'CosmicFlow.exe'),
      path.join(progFiles, 'CosmicFlow', 'CosmicFlow.exe')
    );
  } else {
    candidates.push(
      '/usr/bin/cosmicflow',
      '/usr/local/bin/cosmicflow',
      path.join(homeDir, '.local', 'bin', 'cosmicflow'),
      '/opt/CosmicFlow/cosmicflow'
    );
  }

  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  return '';
}

function collectBridgeFiles(rootDir, maxDepth = 3) {
  const out = [];
  if (!rootDir || !fs.existsSync(rootDir)) return out;
  const walk = (dir, depth) => {
    if (depth > maxDepth) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const fp = path.join(dir, e.name);
      if (e.isFile() && e.name === 'mcp-bridge.json') {
        try {
          const st = fs.statSync(fp);
          out.push({ path: fp, mtimeMs: st.mtimeMs });
        } catch {}
      } else if (e.isDirectory() && !e.name.startsWith('.') && depth < maxDepth) {
        walk(fp, depth + 1);
      }
    }
  };
  walk(rootDir, 0);
  return out.sort((a, b) => b.mtimeMs - a.mtimeMs);
}

export function discoverMcpConnection(homeDir = os.homedir(), platform = process.platform) {
  const envUrl = String(process.env.COSMICFLOW_MCP_URL || '').trim();
  const envToken = String(process.env.COSMICFLOW_MCP_TOKEN || '').trim();
  if (envToken) {
    return {
      url: envUrl || DEFAULT_MCP_URL,
      token: envToken,
      source: 'env',
    };
  }

  // 1. Check ~/.cosmic-bots/config.json (auto-synced by CosmicFlow)
  const botsCfg = path.join(homeDir, '.cosmic-bots', 'config.json');
  if (fs.existsSync(botsCfg)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(botsCfg, 'utf8'));
      const cf = parsed?.mcpServers?.cosmicflow;
      const auth = String(cf?.headers?.Authorization || '');
      const tok = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
      if (tok) {
        return {
          url: envUrl || cf.url || DEFAULT_MCP_URL,
          token: tok,
          source: botsCfg,
        };
      }
    } catch {}
  }

  // 2. Scan CosmicFlow local data dirs for most recently updated mcp-bridge.json
  const appDataRoots = [];
  if (platform === 'darwin') {
    appDataRoots.push(
      path.join(homeDir, 'Library', 'Application Support', 'CosmicFlow'),
      path.join(homeDir, 'Library', 'Application Support', 'cosmic-flow')
    );
  } else if (platform === 'win32') {
    const appData = process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming');
    appDataRoots.push(
      path.join(appData, 'CosmicFlow'),
      path.join(appData, 'cosmic-flow')
    );
  } else {
    appDataRoots.push(
      path.join(homeDir, '.config', 'CosmicFlow'),
      path.join(homeDir, '.config', 'cosmic-flow')
    );
  }

  const found = [];
  for (const r of appDataRoots) {
    found.push(...collectBridgeFiles(r, 3));
  }
  found.sort((a, b) => b.mtimeMs - a.mtimeMs);

  for (const item of found) {
    try {
      const data = JSON.parse(fs.readFileSync(item.path, 'utf8'));
      if (data?.token) {
        return {
          url: envUrl || data.url || DEFAULT_MCP_URL,
          token: String(data.token),
          source: item.path,
        };
      }
    } catch {}
  }

  return {
    url: envUrl || DEFAULT_MCP_URL,
    token: '',
    source: 'none',
  };
}

export async function checkHealth(mcpUrl = DEFAULT_MCP_URL, timeoutMs = 2500) {
  const healthUrl = mcpUrl.replace(/\/mcp\/?$/, '/health');
  try {
    const res = await fetch(healthUrl, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) return { running: false, status: res.status };
    const data = await res.json();
    return {
      running: Boolean(data?.ok),
      app: data?.app || 'CosmicFlow',
      version: data?.version || '',
      tools: Number(data?.tools || 0),
      healthUrl,
    };
  } catch (err) {
    return { running: false, error: String(err?.message || err) };
  }
}

export function launchCosmicFlowApp(appPath = findInstalledCosmicFlowApp()) {
  if (!appPath) return { ok: false, error: 'CosmicFlow is not installed on this machine' };
  try {
    if (process.platform === 'darwin') {
      const child = spawn('open', ['-a', appPath], { detached: true, stdio: 'ignore' });
      child.unref();
    } else if (process.platform === 'win32') {
      const child = spawn(appPath, [], { detached: true, stdio: 'ignore', windowsHide: false });
      child.unref();
    } else {
      const child = spawn(appPath, [], { detached: true, stdio: 'ignore' });
      child.unref();
    }
    return { ok: true, launched: appPath };
  } catch (err) {
    return { ok: false, error: String(err?.message || err) };
  }
}

export function detectClientRegistrations(homeDir = os.homedir()) {
  const clients = [
    { id: 'antigravity', name: 'Antigravity', configPath: path.join(homeDir, '.gemini', 'antigravity', 'mcp_config.json') },
    { id: 'codex', name: 'Codex', configPath: path.join(homeDir, '.codex', 'config.toml') },
    { id: 'claude_code', name: 'Claude Code', configPath: path.join(homeDir, '.claude.json') },
    { id: 'cursor', name: 'Cursor', configPath: path.join(homeDir, '.cursor', 'mcp.json') },
    { id: 'cosmic_bots', name: 'CosmicBots', configPath: path.join(homeDir, '.cosmic-bots', 'config.json') },
  ];
  return clients.map((c) => {
    const exists = fs.existsSync(c.configPath);
    let configured = false;
    if (exists) {
      try {
        configured = fs.readFileSync(c.configPath, 'utf8').includes('cosmicflow');
      } catch {}
    }
    return { ...c, configExists: exists, configured };
  });
}

export function openDownloadPage(url = COSMICFLOW_DOWNLOAD_URL) {
  try {
    if (process.platform === 'darwin') {
      const c = spawn('open', [url], { detached: true, stdio: 'ignore' });
      c.unref();
    } else if (process.platform === 'win32') {
      const c = spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' });
      c.unref();
    } else {
      const c = spawn('xdg-open', [url], { detached: true, stdio: 'ignore' });
      c.unref();
    }
    return { ok: true, url };
  } catch (err) {
    return { ok: false, url, error: String(err?.message || err) };
  }
}
