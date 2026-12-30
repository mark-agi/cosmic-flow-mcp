# CosmicFlow MCP Server & Agent Skill Plugin (`cosmic-flow-mcp` v3.1 · for CosmicFlow v5.1)

> **126 Production MCP Tools + Skill Pack for [CosmicFlow v5.1](https://cosmicagi.cn/software)**  
> **Ecosystem-Locked Security Default**: Built natively for **CosmicFlow Internal Full-Power Computer Agent** & **CosmicBots** (external third-party agents like Codex / Claude Code / Cursor / Antigravity are blocked with HTTP `403 EXTERNAL_AGENT_BLOCKED` by default unless explicitly opted in inside CosmicFlow).

**CosmicFlow v5.1 核心升级：**
- **P0 零卡顿极速原生浏览器底座 (`WebContentsView`)**：彻底清除高频重绘与冗余观察器，实测空闲 GPU 占用从 37.5% 降至 <1%；启动静默预热、单可见视图渲染、支持 12 活跃常驻 + 15 分钟空闲休眠与落盘保活，80+ 账号支持搜索、在线/待登筛选与「常驻固定」置顶。
- **高风控登录态持久保活 + 46 平台矩阵（新增 WhatsApp Web / Telegram Web）**：原生对齐真实 Chromium 内核 UA 与 TLS 指纹，零篡改保护微信视频号、公众号、Google/YouTube、WhatsApp、Telegram 等高信任凭据，并升级「真实 Chrome 登录」CDP Cookie + localStorage 同步。
- **P1 全能内置电脑 Agent + 生态白名单安全锁**：内置媲美 Codex / Claude Code / CosmicBots 的全能自主 Agent（本地 Shell / 文件读写 / OS 操控 / 子 Agent 协作 / 强模型锁定 / 强制多模态抽帧审片返工闭环），同时 MCP 服务默认仅对 Cosmic 生态（内置 Agent + CosmicBots）开放，不再默认自动注入第三方 Agent 配置。
- **P2 创作工坊双引擎升级**：新增 **动态数字人精品课件引擎**（解除 16 页上限至 200 页 PPTX/讲稿，自动配动效图解 + 圆形讲师画中画，1080p 低算力稳出长课）与 **一键爆款二创防重矩阵引擎**（单次 1–10 条 6 层防重变体 + 换讲师画中画 + 透明 Hook/CTA 焦点横幅 + 全唯一 SHA-256）。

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
1. Checks whether the **CosmicFlow v5.1** desktop app is installed (if missing, guides/opens official download at [https://cosmicagi.cn/software](https://cosmicagi.cn/software)).
2. Launches CosmicFlow if installed and waits for its local MCP server (`http://127.0.0.1:19527/mcp`) to become healthy.
3. Registers `cosmicflow` MCP server into **CosmicBots** (`~/.cosmic-bots/config.json`) with `X-CosmicFlow-Client: cosmic_bots` by default.
   - External third-party agents (**Codex** / **Claude Code** / **Antigravity** / **Cursor**) are **not** auto-injected by default. Developers who explicitly want third-party access must pass `--allow-external` (or `--client=<id>`) AND enable **「开发者放行外部」** inside **CosmicFlow → AI 大脑 → MCP 安全策略**.
4. Installs the bundled **Agent Skills** (`~/.agents/skills/`).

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

## 126 MCP Tools Across 11 Domains · 全域 126 项工具矩阵

| # | Domain · 功能域 | Count | Highlight Capabilities |
|---|---|---:|---|
| 0 | **Bootstrap & Lifecycle** | 2 | `cosmicflow_bootstrap_status`, `cosmicflow_install_cosmicflow` (auto-detect/launch/download CosmicFlow) |
| 1 | **Accounts & 46 Platforms** | 13 | Domestic + Overseas E-Commerce (**eBay**, **Amazon**, **TikTok Shop**, PDD, JD, Taobao, Doudian, Xianyu, etc.), 32 Social platforms & Web Chat (**WhatsApp Web**, **Telegram Web**), groups, batch add, 80+ search/pin keep-alive |
| 2 | **Projects & Local RAG KB** | 16 | Projects, SKU tables, PDF/DOCX/MD/text ingestion, Golden QA CRUD, AI QA extraction, hybrid search |
| 3 | **AI Customer Service & External CS API** | 14 | Reply style & group persona routing, humanization & anti-ban rules, escalation check, off-platform sanitizer, **External Website AI CS HTTP API** (`/api/public/cs/chat` & OpenAI-compatible `/v1/chat/completions`) |
| 4 | **Multi-Platform Publishing & Review** | 12 | Deterministic MultiPost content projection, AI copywriting, draft pre-fill, reviewed batch upload, receipt verification |
| 5 | **Creative Studio, Dynamic Courseware & Viral Remix** | 22 | Video/poster templates, **Dynamic Digital-Human Courseware** (`cosmicflow_produce_dynamic_courseware`), **Viral Remix Anti-Dedup Matrix** (`cosmicflow_viral_remix_video`), **Multimodal Frame Vision QA** (`cosmicflow_inspect_media_frames`), **Real Headless Blender / `bpy` Render Bridge** |
| 6 | **Instant Native Browser Deck & Fingerprints** | 12 | Native Electron `WebContentsView` deck telemetry (`cosmicflow_browser_deck_status`), isolated views, DOM inspect, human-cadence click/type/upload/scroll/select, virtual PC hardware fingerprints |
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
