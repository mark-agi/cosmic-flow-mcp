#!/usr/bin/env node
/**
 * CosmicFlow MCP + Multi-Agent Skill Plugin Auto-Installer
 *
 * 1) Checks whether CosmicFlow desktop app is installed; if missing, guides/opens https://cosmicagi.cn/software
 * 2) Launches CosmicFlow if installed & idle, waits for local MCP health on 127.0.0.1:19527
 * 3) Registers `cosmicflow` MCP server into detected clients:
 *      - Antigravity (~/.gemini/antigravity/mcp_config.json)
 *      - Claude Code (~/.claude.json)
 *      - Codex       (~/.codex/config.toml)
 *      - Cursor      (~/.cursor/mcp.json)
 *      - CosmicBots  (~/.cosmic-bots/config.json)
 * 4) Installs all bundled Agent Skills into ~/.agents/skills/ and ~/.claude/skills/
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COSMICFLOW_DOWNLOAD_URL,
  checkHealth,
  discoverMcpConnection,
  findInstalledCosmicFlowApp,
  launchCosmicFlowApp,
  openDownloadPage,
} from '../src/discovery.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const skillsSrcDir = path.join(repoRoot, 'skills');
const stdioBinPath = path.join(repoRoot, 'bin', 'cosmic-flow-mcp.mjs');

const argv = process.argv.slice(2);
const dryRun = argv.includes('--dry-run');
const skipApp = argv.includes('--skip-app');
const noOpen = argv.includes('--no-open');
const skillsOnly = argv.includes('--skills-only');
const mcpOnly = argv.includes('--mcp-only');
const printTemplates = argv.includes('--print-templates');
const allowExternal = argv.includes('--allow-external');
const explicitClientArg = argv.find((a) => a.startsWith('--client='));
// CosmicFlow v5.0 defaults strictly to Cosmic ecosystem (CosmicBots only).
// External third-party agents (Codex/Claude Code/Antigravity/Cursor) are only touched when explicitly opted in via --allow-external or --client=<id>.
const clientFilter = explicitClientArg
  ? explicitClientArg.split('=')[1]
  : (allowExternal ? 'all' : 'cosmic_bots');
const modeArg = (argv.find((a) => a.startsWith('--mode=')) || '--mode=stdio').split('=')[1];
const homeDir = os.homedir();

function buildRegistrationTemplates(conn) {
  const endpoint = conn?.url || 'http://127.0.0.1:19527/mcp';
  const tokenPlaceholder = conn?.token ? `Bearer ${conn.token}` : 'Bearer <COSMICFLOW_MCP_TOKEN>';
  return {
    antigravity: {
      configPath: '~/.gemini/antigravity/mcp_config.json',
      stdio: { mcpServers: { cosmicflow: { command: 'node', args: [stdioBinPath] } } },
      http: { mcpServers: { cosmicflow: { serverUrl: endpoint, headers: { Authorization: tokenPlaceholder } } } },
    },
    codex: {
      configPath: '~/.codex/config.toml',
      stdio: [
        '# BEGIN COSMICFLOW MCP',
        '[mcp_servers.cosmicflow]',
        'command = "node"',
        `args = [${JSON.stringify(stdioBinPath)}]`,
        '# END COSMICFLOW MCP',
      ].join('\n'),
      http: [
        '# BEGIN COSMICFLOW MCP',
        '[mcp_servers.cosmicflow]',
        `url = "${endpoint}"`,
        `http_headers = { Authorization = "${tokenPlaceholder}" }`,
        '# END COSMICFLOW MCP',
      ].join('\n'),
    },
    claude_code: {
      configPath: '~/.claude.json',
      stdio: { mcpServers: { cosmicflow: { type: 'stdio', command: 'node', args: [stdioBinPath] } } },
      http: { mcpServers: { cosmicflow: { type: 'http', url: endpoint, headers: { Authorization: tokenPlaceholder } } } },
    },
  };
}

function log(msg) {
  console.log(`[cosmic-flow-setup] ${msg}`);
}

function readJsonSafe(file) {
  try {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {}
  return {};
}

function writeJsonSafe(file, obj) {
  if (dryRun) {
    log(`[dry-run] Would write ${file}`);
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

function copyDirRecursive(src, dst) {
  if (dryRun) {
    log(`[dry-run] Would copy skill ${path.basename(src)} -> ${dst}`);
    return;
  }
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

function installSkills() {
  const skillNames = fs.readdirSync(skillsSrcDir).filter((n) => fs.existsSync(path.join(skillsSrcDir, n, 'SKILL.md')));
  const targets = [path.join(homeDir, '.agents', 'skills')];
  if (fs.existsSync(path.join(homeDir, '.claude'))) {
    targets.push(path.join(homeDir, '.claude', 'skills'));
  }
  for (const targetRoot of targets) {
    for (const sName of skillNames) {
      copyDirRecursive(path.join(skillsSrcDir, sName), path.join(targetRoot, sName));
    }
    log(`Installed ${skillNames.length} skills (${skillNames.join(', ')}) -> ${targetRoot}`);
  }
}

function registerMcpClients(conn) {
  const useHttp = modeArg === 'http' && Boolean(conn.token);
  const stdioEntry = { command: 'node', args: [stdioBinPath] };
  const synced = [];
  const wants = (id) => clientFilter === 'all' || clientFilter === id;

  // 1. Antigravity (~/.gemini/antigravity/mcp_config.json)
  const agyDir = path.join(homeDir, '.gemini', 'antigravity');
  if (wants('antigravity') && fs.existsSync(agyDir)) {
    const f = path.join(agyDir, 'mcp_config.json');
    const data = readJsonSafe(f);
    data.mcpServers = {
      ...(data.mcpServers || {}),
      cosmicflow: useHttp
        ? { serverUrl: conn.url, headers: { Authorization: `Bearer ${conn.token}` } }
        : stdioEntry,
    };
    writeJsonSafe(f, data);
    synced.push(`Antigravity (${f})`);
  }

  // 2. Claude Code (~/.claude.json)
  const claudeFile = path.join(homeDir, '.claude.json');
  if (wants('claude_code') && (fs.existsSync(claudeFile) || fs.existsSync(path.join(homeDir, '.claude')))) {
    const data = readJsonSafe(claudeFile);
    data.mcpServers = {
      ...(data.mcpServers || {}),
      cosmicflow: useHttp
        ? { type: 'http', url: conn.url, headers: { Authorization: `Bearer ${conn.token}` } }
        : { type: 'stdio', ...stdioEntry },
    };
    writeJsonSafe(claudeFile, data);
    synced.push(`Claude Code (${claudeFile})`);
  }

  // 3. Codex (~/.codex/config.toml)
  const codexDir = path.join(homeDir, '.codex');
  const codexFile = path.join(codexDir, 'config.toml');
  if (wants('codex') && fs.existsSync(codexDir)) {
    let toml = fs.existsSync(codexFile) ? fs.readFileSync(codexFile, 'utf8') : '';
    const block = useHttp
      ? [
          '# BEGIN COSMICFLOW MCP',
          '[mcp_servers.cosmicflow]',
          `url = "${conn.url}"`,
          `http_headers = { Authorization = "Bearer ${conn.token}" }`,
          '# END COSMICFLOW MCP',
        ].join('\n')
      : [
          '# BEGIN COSMICFLOW MCP',
          '[mcp_servers.cosmicflow]',
          'command = "node"',
          `args = [${JSON.stringify(stdioBinPath)}]`,
          '# END COSMICFLOW MCP',
        ].join('\n');
    if (/# BEGIN COSMICFLOW MCP[\s\S]*?# END COSMICFLOW MCP/.test(toml)) {
      toml = toml.replace(/# BEGIN COSMICFLOW MCP[\s\S]*?# END COSMICFLOW MCP/, block);
    } else if (!/\[mcp_servers\.cosmicflow\]/.test(toml)) {
      toml = toml.trimEnd() + '\n\n' + block + '\n';
    }
    if (dryRun) {
      log(`[dry-run] Would update ${codexFile}`);
    } else {
      fs.writeFileSync(codexFile, toml, 'utf8');
    }
    synced.push(`Codex (${codexFile})`);
  }

  // 4. Cursor (~/.cursor/mcp.json)
  const cursorDir = path.join(homeDir, '.cursor');
  if (wants('cursor') && fs.existsSync(cursorDir)) {
    const f = path.join(cursorDir, 'mcp.json');
    const data = readJsonSafe(f);
    data.mcpServers = {
      ...(data.mcpServers || {}),
      cosmicflow: useHttp
        ? { url: conn.url, headers: { Authorization: `Bearer ${conn.token}` } }
        : stdioEntry,
    };
    writeJsonSafe(f, data);
    synced.push(`Cursor (${f})`);
  }

  // 5. CosmicBots (~/.cosmic-bots/config.json) — Default Cosmic Ecosystem Client
  const botsDir = path.join(homeDir, '.cosmic-bots');
  if (wants('cosmic_bots') && fs.existsSync(botsDir)) {
    const f = path.join(botsDir, 'config.json');
    const data = readJsonSafe(f);
    data.mcpServers = {
      ...(data.mcpServers || {}),
      cosmicflow: useHttp
        ? {
            type: 'http',
            url: conn.url,
            headers: {
              Authorization: `Bearer ${conn.token}`,
              'X-CosmicFlow-Client': 'cosmic_bots',
            },
            enabled: true,
          }
        : { type: 'stdio', ...stdioEntry, env: { COSMICFLOW_MCP_CLIENT: 'cosmic_bots' }, enabled: true },
    };
    writeJsonSafe(f, data);
    synced.push(`CosmicBots (${f})`);
  }

  if (!synced.length) {
    log('No pre-existing Agent client directories detected. You can manually point your MCP client to:');
    log(`  command: "node", args: [${JSON.stringify(stdioBinPath)}]`);
  } else {
    log(`Registered CosmicFlow MCP (${useHttp ? 'http' : 'stdio'}) in: ${synced.join(', ')}`);
  }
}

async function main() {
  if (printTemplates) {
    const conn = discoverMcpConnection();
    console.log(JSON.stringify(buildRegistrationTemplates({ url: conn.url, token: '' }), null, 2));
    return;
  }
  log(`CosmicFlow MCP & Skill Plugin Setup (mode=${modeArg}${dryRun ? ', dry-run' : ''})`);

  if (!skipApp) {
    const appPath = findInstalledCosmicFlowApp();
    const conn0 = discoverMcpConnection();
    const health0 = await checkHealth(conn0.url, 1800);

    if (health0.running) {
      log(`CosmicFlow MCP server is live at ${conn0.url} (${health0.tools} tools)`);
    } else if (appPath) {
      log(`Found CosmicFlow desktop app: ${appPath}`);
      if (!dryRun) {
        launchCosmicFlowApp(appPath);
        log('Launched CosmicFlow, waiting up to 10s for local MCP server...');
        for (let i = 0; i < 20; i += 1) {
          await new Promise((r) => setTimeout(r, 500));
          const h = await checkHealth(conn0.url, 1200);
          if (h.running) {
            log(`CosmicFlow MCP server ready (${h.tools} tools)`);
            break;
          }
        }
      }
    } else {
      log(`CosmicFlow desktop app not detected on this machine.`);
      log(`Official download page: ${COSMICFLOW_DOWNLOAD_URL}`);
      if (!dryRun && !noOpen) {
        openDownloadPage(COSMICFLOW_DOWNLOAD_URL);
        log('Opened CosmicFlow download page in your default browser.');
      }
    }
  }

  const conn = discoverMcpConnection();
  if (!skillsOnly) registerMcpClients(conn);
  if (!mcpOnly) installSkills();

  log('Done! Restart or reload your AI Agent (Antigravity / Claude Code / Codex / Cursor / CosmicBots) to use all CosmicFlow MCP tools.');
}

main().catch((err) => {
  console.error('[cosmic-flow-setup] Error:', err.message || err);
  process.exit(1);
});
