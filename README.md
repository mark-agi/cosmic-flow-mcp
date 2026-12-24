# CosmicFlow MCP Server & Agent Skill Plugin (`cosmic-flow-mcp`)

> **115 Production MCP Tools + Multi-Agent Skill Pack for [CosmicFlow](https://cosmicagi.cn/software)**  
> Works out-of-the-box with **Antigravity**, **Claude Code**, **Codex**, **Cursor**, and **CosmicBots**.

**让任意 AI Agent（Antigravity / Claude Code / Codex / Cursor / CosmicBots）无需盲点 Computer Use，一键安装、自动检测/启动 CosmicFlow，直接通过 115 项结构化 MCP 接口掌控 44 个海内外电商与自媒体平台、AI 客服与对外客服 API、创作工坊、Blender 无头渲染桥、静态代理池与手机微信虚拟机。**

---

## Quick Start · 一键安装

### macOS / Linux (1-Line Install)

```bash
curl -fsSL https://raw.githubusercontent.com/mark-agi/cosmic-flow-mcp/main/install.sh | bash
```

### Windows (PowerShell)

```powershell
irm https://raw.githubusercontent.com/mark-agi/cosmic-flow-mcp/main/install.ps1 | iex
```

### Or via `npx` / GitHub directly

```bash
# Run the interactive/auto setup (checks CosmicFlow app, registers MCP, installs all 4 Agent Skills)
npx github:mark-agi/cosmic-flow-mcp cosmic-flow-setup

# Or run the stdio MCP server directly
npx github:mark-agi/cosmic-flow-mcp
```

What the installer automatically does:
1. Checks whether the **CosmicFlow** desktop app is installed (if missing, guides/opens official download at [https://cosmicagi.cn/software](https://cosmicagi.cn/software)).
2. Launches CosmicFlow if installed and waits for its local MCP server (`http://127.0.0.1:19527/mcp`) to become healthy.
3. Registers `cosmicflow` MCP server into every detected AI Agent client:
   - **Antigravity** (`~/.gemini/antigravity/mcp_config.json`)
   - **Claude Code** (`~/.claude.json`)
   - **Codex** (`~/.codex/config.toml`)
   - **Cursor** (`~/.cursor/mcp.json`)
   - **CosmicBots** (`~/.cosmic-bots/config.json`)
4. Installs all 4 bundled **Agent Skills** (`~/.agents/skills/` & `~/.claude/skills/`).

---

## Manual MCP Client Configuration · 各 Agent 手动配置

<details>
<summary><b>Antigravity</b> (<code>~/.gemini/antigravity/mcp_config.json</code>)</summary>

```json
{
  "mcpServers": {
    "cosmicflow": {
      "command": "node",
      "args": ["/path/to/.cosmicflow-mcp/bin/cosmic-flow-mcp.mjs"]
    }
  }
}
```
</details>

<details>
<summary><b>Claude Code</b> (<code>~/.claude.json</code>)</summary>

```json
{
  "mcpServers": {
    "cosmicflow": {
      "type": "stdio",
      "command": "node",
      "args": ["/path/to/.cosmicflow-mcp/bin/cosmic-flow-mcp.mjs"]
    }
  }
}
```
</details>

<details>
<summary><b>OpenAI Codex</b> (<code>~/.codex/config.toml</code>)</summary>

```toml
[mcp_servers.cosmicflow]
command = "node"
args = ["/path/to/.cosmicflow-mcp/bin/cosmic-flow-mcp.mjs"]
```
</details>

<details>
<summary><b>Direct Streamable HTTP Mode</b> (CosmicFlow running locally)</summary>

Open **CosmicFlow → AI 大脑 → MCP 联动** and click **「一键同步本地 Agent」** or copy the Streamable HTTP endpoint (`http://127.0.0.1:19527/mcp` with your local `Bearer` token).

Environment variable overrides for the stdio bridge:
- `COSMICFLOW_MCP_URL` (default: `http://127.0.0.1:19527/mcp`)
- `COSMICFLOW_MCP_TOKEN` (auto-discovered from local CosmicFlow `mcp-bridge.json` if omitted)
</details>

---

## 115 MCP Tools Across 10 Domains · 全域 115 项工具矩阵

| # | Domain · 功能域 | Count | Highlight Capabilities |
|---|---|---:|---|
| 0 | **Bootstrap & Lifecycle** | 2 | `cosmicflow_bootstrap_status`, `cosmicflow_install_cosmicflow` (auto-detect/launch/download CosmicFlow) |
| 1 | **Accounts & 44 Platforms** | 13 | Domestic + Overseas E-Commerce (**eBay**, **Amazon**, **TikTok Shop**, PDD, JD, Taobao, Doudian, Xianyu, etc.) & 32 Social platforms, groups, batch add |
| 2 | **Projects & Local RAG KB** | 16 | Projects, SKU tables, PDF/DOCX/MD/text ingestion, Golden QA CRUD, AI QA extraction, hybrid search |
| 3 | **AI Customer Service & External CS API** | 14 | Reply style & group persona routing, humanization & anti-ban rules, escalation check, off-platform sanitizer, **External Website AI CS HTTP API** (`/api/public/cs/chat` & OpenAI-compatible `/v1/chat/completions`) |
| 4 | **Multi-Platform Publishing & Review** | 12 | Deterministic MultiPost content projection, AI copywriting, draft pre-fill, reviewed batch upload, receipt verification |
| 5 | **Creative Studio & Blender Bridge** | 18 | Video templates, voice/speech synthesis, project editing, unified tagged gallery, **Real Headless Blender / `bpy` Render Bridge** (`blender -b` & `bpy 4.5` Cycles) |
| 6 | **Browser Isolation & Fingerprints** | 11 | Isolated platform webviews, DOM inspect, human-cadence click/type/upload/scroll/select, virtual PC hardware fingerprints, session checks |
| 7 | **ISP Proxy Pool & Anti-Ban Shield** | 8 | Static HTTP/SOCKS5 ISP pool import, 1-group-1-IP lock, live exit IP & drift probe, anti-ban rate-limit stats & breaker reset |
| 8 | **Phone WeChat VM, Schedules & IM** | 7 | Built-in headless Android Phone Pod, WeChat chat scan (excluding official system accounts), tap/swipe/type, cron schedules, DingTalk & WeCom plugins |
| 9 | **Traffic Radar, Analytics & Web** | 7 | Comment traffic radar leads & natural drafting, workspace analytics summary, live web search & page fetch |
| 10 | **Autonomous Agent & Diagnostics** | 7 | `cosmicflow_run_agent` (normal/plan/goal/search), workspace overview, full diagnostics report, config, updater & cloud sync status |

Run `node bin/cosmic-flow-mcp.mjs --list` to print every tool name and description.

---

## Bundled Agent Skills · 内置 4 套 Agent Skill 插件

Compatible with **Antigravity**, **Codex**, and **Claude Code**:

- `skills/cosmic-flow/SKILL.md` — Master orchestrator skill (bootstrap CosmicFlow, prefer structured MCP tools over raw GUI clicks, full 10-domain map & compliance guardrails)
- `skills/cosmic-flow-overseas-ecom/SKILL.md` — Cross-border e-commerce SOP for **eBay**, **Amazon**, and **TikTok Shop**
- `skills/cosmic-flow-ai-cs-api/SKILL.md` — Turn CosmicFlow into a live **External Website AI Customer Service API** (Simple REST + OpenAI SDK compatible)
- `skills/cosmic-flow-content-studio/SKILL.md` — Multi-platform publishing, Creative Studio, and real headless **Blender / bpy** rendering

---

## External AI Customer Service API · 对外网站 AI 客服 API

Enable directly inside **CosmicFlow → AI 大脑 → 回复风格 → 对外 AI 客服 API 接入** (or via `cosmicflow_cs_api_configure`):

```js
// Simple Website Widget Call
const res = await fetch('http://127.0.0.1:19528/api/public/cs/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <YOUR_CS_API_KEY>'
  },
  body: JSON.stringify({ message: 'Hello, what is your warranty policy?' })
});
const { reply } = await res.json();
```

OpenAI-compatible endpoint is also served out of the box at:
- `POST <baseUrl>/api/public/cs/v1/chat/completions` (`model: "cosmicflow-cs"` or `"cosmicflow-cs:<groupId>"`)
- `GET  <baseUrl>/api/public/cs/v1/models`

---

## Security & Architecture

- **Zero hardcoded credentials**: Local tokens are dynamically discovered from your own machine's CosmicFlow data directory (`mcp-bridge.json`) or `COSMICFLOW_MCP_TOKEN`.
- **Localhost-first**: CosmicFlow MCP binds strictly to `127.0.0.1:19527` with per-install Bearer authentication.
- **Human-in-the-loop safety**: Logins, 2FA, CAPTCHAs, payments, and final listing submissions remain under human confirmation.

## License

[MIT](./LICENSE) © 2026 CosmicAGI
