/**
 * CosmicFlow Ecosystem MCP Stdio Bridge (v3.0.0 — for CosmicFlow v5.0)
 *
 * Bridges CosmicBots (default ecosystem-whitelisted client) — and explicitly authorized developer
 * MCP clients — to CosmicFlow v5.0's 124+ live local MCP tools over Streamable HTTP, PLUS
 * built-in bootstrap tools to detect, launch, or guide installation from https://cosmicagi.cn/software.
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import {
  COSMICFLOW_DOWNLOAD_URL,
  checkHealth,
  detectClientRegistrations,
  discoverMcpConnection,
  findInstalledCosmicFlowApp,
  launchCosmicFlowApp,
  openDownloadPage,
} from './discovery.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const catalogRaw = JSON.parse(fs.readFileSync(path.join(__dirname, 'catalog.json'), 'utf8'));

export const BOOTSTRAP_TOOLS = [
  {
    name: 'cosmicflow_bootstrap_status',
    description: 'Check whether CosmicFlow desktop app is installed, whether its local MCP server (127.0.0.1:19527) is running, and whether auth token discovery succeeded.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'cosmicflow_install_cosmicflow',
    description: 'Launch installed CosmicFlow desktop app and wait for its MCP server to become ready, or open the official CosmicFlow download page (https://cosmicagi.cn/software) if not yet installed.',
    inputSchema: {
      type: 'object',
      properties: {
        openDownloadIfMissing: {
          type: 'boolean',
          description: 'Open https://cosmicagi.cn/software in the default browser if CosmicFlow is not installed (default false).',
        },
        waitSeconds: {
          type: 'integer',
          minimum: 1,
          maximum: 30,
          description: 'Seconds to wait for local MCP server health after launching CosmicFlow (default 10).',
        },
      },
    },
  },
];

export const STATIC_CATALOG_TOOLS = [
  ...BOOTSTRAP_TOOLS,
  ...catalogRaw.tools.map(({ domain: _d, ...schema }) => schema),
];

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function callUpstreamRpc(method, params = {}, conn = discoverMcpConnection()) {
  if (!conn.token) {
    throw new Error(
      'CosmicFlow MCP token not found. Make sure CosmicFlow is installed and running (https://cosmicagi.cn/software), or set COSMICFLOW_MCP_TOKEN.'
    );
  }
  const clientId = process.env.COSMICFLOW_MCP_CLIENT || 'cosmic_bots';
  const res = await fetch(conn.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${conn.token}`,
      'X-CosmicFlow-Client': clientId,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
    signal: AbortSignal.timeout(120000),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  if (!res.ok) {
    if (res.status === 403 && json?.error === 'EXTERNAL_AGENT_BLOCKED') {
      throw new Error(
        `CosmicFlow v5.0 blocked external MCP client "${json.clientId || clientId}" (ecosystem-only whitelist active). ` +
        `Only CosmicFlow Internal Agent & CosmicBots are allowed by default. To opt-in manually, open CosmicFlow -> AI 大脑 -> MCP 安全策略 -> 开发者放行外部.`
      );
    }
    const msg = json?.error?.message || json?.error || text.slice(0, 240) || `HTTP ${res.status}`;
    throw new Error(`CosmicFlow MCP upstream error (${res.status}): ${msg}`);
  }
  if (json?.error) {
    throw new Error(json.error.message || JSON.stringify(json.error));
  }
  return json?.result;
}

export async function handleBootstrapTool(name, args = {}) {
  const appPath = findInstalledCosmicFlowApp();
  const conn = discoverMcpConnection();
  const health = await checkHealth(conn.url);

  if (name === 'cosmicflow_bootstrap_status') {
    return {
      ok: true,
      installed: Boolean(appPath),
      appPath: appPath || '',
      running: Boolean(health.running),
      mcpUrl: conn.url,
      tokenDiscovered: Boolean(conn.token),
      tokenSource: conn.source,
      liveToolCount: health.tools || 0,
      catalogToolCount: STATIC_CATALOG_TOOLS.length,
      twoWayBridgeSupported: true,
      clientRegistrations: detectClientRegistrations(),
      downloadUrl: COSMICFLOW_DOWNLOAD_URL,
      nextAction: !appPath
        ? `CosmicFlow is not installed. Download and install from ${COSMICFLOW_DOWNLOAD_URL}`
        : !health.running
          ? 'CosmicFlow is installed but not running. Call cosmicflow_install_cosmicflow to launch it.'
          : !conn.token
            ? 'CosmicFlow is running, but local token was not auto-discovered. Open CosmicFlow -> AI 大脑 -> MCP 联动 and click 「一键同步本地 Agent」.'
            : 'Connected and ready (two-way decoding bridge active).',
    };
  }

  if (name === 'cosmicflow_install_cosmicflow') {
    if (health.running && conn.token) {
      return {
        ok: true,
        status: 'already_running',
        mcpUrl: conn.url,
        liveToolCount: health.tools,
      };
    }
    if (!appPath) {
      let opened = false;
      if (args.openDownloadIfMissing === true) {
        opened = openDownloadPage(COSMICFLOW_DOWNLOAD_URL).ok;
      }
      return {
        ok: false,
        status: 'not_installed',
        downloadUrl: COSMICFLOW_DOWNLOAD_URL,
        browserOpened: opened,
        instructions: [
          `1. Download CosmicFlow desktop app from ${COSMICFLOW_DOWNLOAD_URL}`,
          '2. Install and open CosmicFlow once to initialize local MCP server on http://127.0.0.1:19527/mcp',
          '3. Re-run cosmicflow_bootstrap_status — all 113+ tools connect automatically.',
        ],
      };
    }

    const launched = launchCosmicFlowApp(appPath);
    if (!launched.ok) {
      return { ok: false, status: 'launch_failed', error: launched.error, appPath };
    }
    const waitSec = Math.min(30, Math.max(1, Number(args.waitSeconds || 10)));
    for (let i = 0; i < waitSec * 2; i += 1) {
      await sleep(500);
      const nextConn = discoverMcpConnection();
      const nextHealth = await checkHealth(nextConn.url, 1500);
      if (nextHealth.running) {
        return {
          ok: true,
          status: 'launched_and_ready',
          appPath,
          mcpUrl: nextConn.url,
          tokenDiscovered: Boolean(nextConn.token),
          liveToolCount: nextHealth.tools,
        };
      }
    }
    return {
      ok: true,
      status: 'launched_waiting_login',
      appPath,
      message: 'CosmicFlow was launched. Complete initial launch/login if prompted, then call cosmicflow_bootstrap_status.',
    };
  }
  return null;
}

export async function processJsonRpcMessage(msg) {
  const id = msg?.id ?? null;
  const method = msg?.method;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: {
          name: 'cosmic-flow-mcp',
          version: '3.0.0',
        },
      },
    };
  }

  if (method === 'notifications/initialized') {
    return null; // notification expects no response
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    const conn = discoverMcpConnection();
    const health = await checkHealth(conn.url, 1200);
    if (health.running && conn.token) {
      try {
        const live = await callUpstreamRpc('tools/list', {}, conn);
        const liveTools = Array.isArray(live?.tools) ? live.tools : [];
        const seen = new Set(BOOTSTRAP_TOOLS.map((t) => t.name));
        const merged = [...BOOTSTRAP_TOOLS, ...liveTools.filter((t) => !seen.has(t.name))];
        return { jsonrpc: '2.0', id, result: { tools: merged } };
      } catch {}
    }
    return { jsonrpc: '2.0', id, result: { tools: STATIC_CATALOG_TOOLS } };
  }

  if (method === 'tools/call') {
    const toolName = msg?.params?.name;
    const toolArgs = msg?.params?.arguments || {};
    try {
      if (BOOTSTRAP_TOOLS.some((t) => t.name === toolName)) {
        const out = await handleBootstrapTool(toolName, toolArgs);
        return {
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] },
        };
      }
      const conn = discoverMcpConnection();
      const health = await checkHealth(conn.url, 1500);
      if (!health.running) {
        const appPath = findInstalledCosmicFlowApp();
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    ok: false,
                    error: 'COSMICFLOW_NOT_RUNNING',
                    installed: Boolean(appPath),
                    downloadUrl: COSMICFLOW_DOWNLOAD_URL,
                    hint: appPath
                      ? 'CosmicFlow is installed but not running. Call cosmicflow_install_cosmicflow to launch it first.'
                      : `CosmicFlow is not installed. Download it from ${COSMICFLOW_DOWNLOAD_URL} and launch it once.`,
                  },
                  null,
                  2
                ),
              },
            ],
          },
        };
      }
      const upstream = await callUpstreamRpc('tools/call', { name: toolName, arguments: toolArgs }, conn);
      return { jsonrpc: '2.0', id, result: upstream };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: JSON.stringify({ ok: false, error: String(err?.message || err) }, null, 2) }],
        },
      };
    }
  }

  if (id === null) return null;
  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

export function startStdioServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let msg;
    try {
      msg = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n'
      );
      return;
    }
    const resp = await processJsonRpcMessage(msg);
    if (resp) {
      process.stdout.write(JSON.stringify(resp) + '\n');
    }
  });
}
