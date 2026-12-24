#!/usr/bin/env node
import { startStdioServer } from '../src/server.mjs';
import { checkHealth, discoverMcpConnection, findInstalledCosmicFlowApp, COSMICFLOW_DOWNLOAD_URL } from '../src/discovery.mjs';
import { STATIC_CATALOG_TOOLS } from '../src/server.mjs';

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`cosmic-flow-mcp — 115-tool MCP Server & Skill Plugin for CosmicFlow

Usage:
  cosmic-flow-mcp              Start MCP server over stdio (for Antigravity / Claude Code / Codex / Cursor)
  cosmic-flow-mcp --status     Inspect local CosmicFlow installation & MCP server health
  cosmic-flow-mcp --list       Print all ${STATIC_CATALOG_TOOLS.length} MCP tool names
  cosmic-flow-setup            Auto-install skills and register MCP in detected AI Agents

Download CosmicFlow: ${COSMICFLOW_DOWNLOAD_URL}`);
  process.exit(0);
}

if (args.includes('--status')) {
  const appPath = findInstalledCosmicFlowApp();
  const conn = discoverMcpConnection();
  const health = await checkHealth(conn.url);
  console.log(JSON.stringify({
    installed: Boolean(appPath),
    appPath: appPath || null,
    running: Boolean(health.running),
    mcpUrl: conn.url,
    tokenDiscovered: Boolean(conn.token),
    liveToolCount: health.tools || 0,
    catalogToolCount: STATIC_CATALOG_TOOLS.length,
    downloadUrl: COSMICFLOW_DOWNLOAD_URL,
  }, null, 2));
  process.exit(0);
}

if (args.includes('--list')) {
  for (const t of STATIC_CATALOG_TOOLS) {
    console.log(`${t.name} — ${t.description}`);
  }
  process.exit(0);
}

startStdioServer();
