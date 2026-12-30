---
name: cosmic-flow-two-way-bridge
description: Two-way decoding bridge between external AI assistants (Antigravity, Codex, Claude Code) and CosmicFlow's built-in AI Assistant, providing shared memory sync, fine-grained permissions, bidirectional event handoffs, and unified project creation/control.
---

# CosmicFlow Two-Way Assistant Decoding Bridge Skill

Use this skill when **Antigravity**, **Codex**, or **Claude Code** needs to collaborate bidirectionally with the built-in **CosmicFlow AI Assistant** (`cosmicflow.two_way_frame.v1`), share full workspace memory, inspect/manage permissions, or create/control projects.

## Core Two-Way Bridge Tools

1. **Two-Way Decode & Handoff (`cosmicflow_assistant_decode_handoff`)**:
   - Pass `sourceAgent` (`"antigravity"` | `"codex"` | `"claude_code"`), `task` (supports `/plan`, `/goal`, `/search`, `/brainstorm`, and `@ProjectName`), optional `memoryPatch`, and `execute` (`false` to decode & align context/permissions without running a model turn; `true` to drive CosmicFlow's built-in assistant and receive an encoded `cosmicflow.two_way_frame.v1` response).
2. **Full Shared Memory Sync (`cosmicflow_assistant_memory_sync`)**:
   - `action: "snapshot"` reads redacted workspace/project/KB/chat memory and cross-agent notes.
   - `action: "write_note"` writes durable context/decisions scoped to `global` | `workspace` | `project` | `session`.
3. **Permissions & Safety Lock (`cosmicflow_assistant_permissions`)**:
   - `action: "get"` / `"update"` inspects or configures `workspace_read`, `project_write`, `studio_render`, `browser_draft`, `memory_write`, `external_send`, and `destructive_confirm`.
   - Note: under R5 staging/dry-run lock, `external_send` is strictly blocked.
4. **Unified Project Creation & Control (`cosmicflow_project_control`)**:
   - Create/update projects, link/unlink platform accounts, and list/inspect project specs (`action`: `list` | `get` | `create` | `update` | `link_account` | `unlink_account`).
5. **Bidirectional Event Queue & Client Discovery (`cosmicflow_bridge_events`)**:
   - `action: "poll"` / `"publish"` / `"ack"` / `"clients"` reads inbound/outbound events (including built-in assistant `assistant_handoff` events) and retrieves registration templates for Antigravity, Codex, and Claude Code.
6. **Plugins & Studio Templates (`cosmicflow_list_plugins`, `cosmicflow_list_studio_templates`)**:
   - Inspect live plugin status (`mcp_two_way_bridge`, `dingtalk_acp`, `wecom_mcp`, `external_cs_api`, `blender_bridge`, `phone_wechat_vm`) and filter Creation Studio templates across video, image-text, and e-commerce modes.

## Security & Compliance Rules

- **v5.0 Ecosystem Whitelist Default**: Loopback-only (`127.0.0.1:19527`) with Bearer token + `X-CosmicFlow-Client` enforcement. Only **CosmicFlow Internal Agent** and **CosmicBots** (`cosmic_bots`) are authorized by default; external third-party agents (`codex`, `claude_code`, `antigravity`, `cursor`) receive `403 EXTERNAL_AGENT_BLOCKED` unless explicitly enabled under **CosmicFlow → AI 大脑 → MCP 安全策略 → 开发者放行外部**.
- Never bypass logins, 2FA, CAPTCHAs, or payment confirmations.
- Never store or expose API keys, raw tokens, or internal cost/margin/supplier data in shared memory notes.
