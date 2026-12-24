import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { processJsonRpcMessage, STATIC_CATALOG_TOOLS, BOOTSTRAP_TOOLS } from '../src/server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

test('Catalog exposes 115 unique tools (2 bootstrap + 113 CosmicFlow tools)', () => {
  assert.equal(BOOTSTRAP_TOOLS.length, 2);
  assert.ok(STATIC_CATALOG_TOOLS.length >= 115, `Expected >=115 tools, got ${STATIC_CATALOG_TOOLS.length}`);
  assert.equal(new Set(STATIC_CATALOG_TOOLS.map((t) => t.name)).size, STATIC_CATALOG_TOOLS.length);
  assert.ok(STATIC_CATALOG_TOOLS.some((t) => t.name === 'cosmicflow_list_overseas_ecommerce_accounts'));
  assert.ok(STATIC_CATALOG_TOOLS.some((t) => t.name === 'cosmicflow_cs_api_configure'));
  assert.ok(STATIC_CATALOG_TOOLS.some((t) => t.name === 'cosmicflow_blender_render_scene'));
});

test('Stdio JSON-RPC initialize, ping, bootstrap_status, and live upstream HTTP proxy work end-to-end', async () => {
  const token = 'cf_test_token_local_only';
  const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/health') {
      return res.end(JSON.stringify({ ok: true, app: 'CosmicFlow', version: '3.0.0', tools: 113 }));
    }
    if (req.headers.authorization !== `Bearer ${token}`) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
    }
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const rpc = JSON.parse(body || '{}');
      if (rpc.method === 'tools/list') {
        return res.end(JSON.stringify({
          jsonrpc: '2.0',
          id: rpc.id,
          result: { tools: STATIC_CATALOG_TOOLS.slice(2) },
        }));
      }
      if (rpc.method === 'tools/call') {
        return res.end(JSON.stringify({
          jsonrpc: '2.0',
          id: rpc.id,
          result: {
            content: [{ type: 'text', text: JSON.stringify({ ok: true, echoed: rpc.params.name, args: rpc.params.arguments }) }],
          },
        }));
      }
      res.end(JSON.stringify({ jsonrpc: '2.0', id: rpc.id, result: {} }));
    });
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const prevUrl = process.env.COSMICFLOW_MCP_URL;
  const prevTok = process.env.COSMICFLOW_MCP_TOKEN;
  process.env.COSMICFLOW_MCP_URL = `http://127.0.0.1:${port}/mcp`;
  process.env.COSMICFLOW_MCP_TOKEN = token;

  try {
    const init = await processJsonRpcMessage({ jsonrpc: '2.0', id: 1, method: 'initialize' });
    assert.equal(init.result.serverInfo.name, 'cosmic-flow-mcp');

    const ping = await processJsonRpcMessage({ jsonrpc: '2.0', id: 2, method: 'ping' });
    assert.deepEqual(ping.result, {});

    const list = await processJsonRpcMessage({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
    assert.equal(list.result.tools.length, 115);

    const boot = await processJsonRpcMessage({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: { name: 'cosmicflow_bootstrap_status', arguments: {} },
    });
    const bootData = JSON.parse(boot.result.content[0].text);
    assert.equal(bootData.ok, true);
    assert.equal(bootData.running, true);
    assert.equal(bootData.liveToolCount, 113);

    const call = await processJsonRpcMessage({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/call',
      params: { name: 'cosmicflow_list_platforms', arguments: { category: 'ecommerce', region: 'global' } },
    });
    const callData = JSON.parse(call.result.content[0].text);
    assert.equal(callData.ok, true);
    assert.equal(callData.echoed, 'cosmicflow_list_platforms');
  } finally {
    if (prevUrl === undefined) delete process.env.COSMICFLOW_MCP_URL;
    else process.env.COSMICFLOW_MCP_URL = prevUrl;
    if (prevTok === undefined) delete process.env.COSMICFLOW_MCP_TOKEN;
    else process.env.COSMICFLOW_MCP_TOKEN = prevTok;
    server.close();
  }
});

test('CLI --list and setup --dry-run execute cleanly', () => {
  const listOut = execFileSync(process.execPath, [path.join(repoRoot, 'bin', 'cosmic-flow-mcp.mjs'), '--list'], {
    encoding: 'utf8',
  });
  const lines = listOut.trim().split('\n');
  assert.equal(lines.length, 115);

  const dryOut = execFileSync(process.execPath, [path.join(repoRoot, 'bin', 'setup.mjs'), '--dry-run', '--skip-app'], {
    encoding: 'utf8',
  });
  assert.match(dryOut, /dry-run/);
});
