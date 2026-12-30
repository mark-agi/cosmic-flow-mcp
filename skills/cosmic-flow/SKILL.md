---
name: cosmic-flow
description: Master skill for operating CosmicFlow v5.0 via its 126-tool ecosystem MCP server (instant WebContentsView browser deck, full-power internal agent, Dynamic Courseware & Viral Remix Matrix, 44 platforms, AI CS, Blender bridge, ISP proxies, Phone WeChat VM). Ecosystem-locked to CosmicBots by default.
---

# CosmicFlow v5.0 Master Agent Skill (126 MCP Tools)

Use this skill whenever the user wants to manage e-commerce shops (domestic or overseas eBay / Amazon / TikTok Shop), multi-platform social publishing (44 platforms), AI customer service & external website CS API, Dynamic Digital-Human Courseware, Viral Remix Anti-Dedup Matrix, Creative Studio / Blender rendering, instant native browser deck, ISP proxy pools, virtual PC fingerprints, Phone WeChat VM, or workspace diagnostics through **CosmicFlow v5.0**.

> **Ecosystem Access Policy (v5.0)**: CosmicFlow v5.0 allows **CosmicFlow Internal Agent** & **CosmicBots** (`X-CosmicFlow-Client: cosmic_bots`) by default and blocks external third-party agents with `403 EXTERNAL_AGENT_BLOCKED` unless explicitly enabled in **CosmicFlow → AI 大脑 → MCP 安全策略**.

## Step 0: Always Bootstrap & Prefer MCP Over Blind Computer Use

1. First call `cosmicflow_bootstrap_status` to check if CosmicFlow is installed and its local MCP server (`http://127.0.0.1:19527/mcp`) is running.
2. If CosmicFlow is installed but not running, call `cosmicflow_install_cosmicflow` to launch it and wait for readiness.
3. If CosmicFlow is NOT installed yet, call `cosmicflow_install_cosmicflow({ openDownloadIfMissing: true })` and guide the user to install the official app from `https://cosmicagi.cn/software`.
4. **ALWAYS use the structured `cosmicflow_*` MCP tools** instead of raw mouse/keyboard Computer Use whenever a matching MCP tool exists.

## 10-Domain Tool Routing Map

| Domain | Key MCP Tools |
|---|---|
| **1. Accounts & 44 Platforms** | `cosmicflow_list_platforms`, `cosmicflow_get_platform`, `cosmicflow_add_account`, `cosmicflow_add_accounts_batch`, `cosmicflow_list_accounts`, `cosmicflow_manage_account`, `cosmicflow_list_groups`, `cosmicflow_create_group`, `cosmicflow_list_overseas_ecommerce_accounts` |
| **2. Projects & RAG KB** | `cosmicflow_list_projects`, `cosmicflow_read_project`, `cosmicflow_upsert_project`, `cosmicflow_kb_summary`, `cosmicflow_kb_ingest_text`, `cosmicflow_kb_upsert_qa`, `cosmicflow_search_kb`, `cosmicflow_kb_extract_qas` |
| **3. AI Customer Service & External API** | `cosmicflow_get_reply_style`, `cosmicflow_update_reply_style`, `cosmicflow_update_humanization`, `cosmicflow_generate_reply`, `cosmicflow_check_escalation`, `cosmicflow_sanitize_reply`, `cosmicflow_cs_api_status`, `cosmicflow_cs_api_configure`, `cosmicflow_cs_api_test` |
| **4. Multi-Platform Publishing** | `cosmicflow_generate_platform_copy`, `cosmicflow_adapt_content_for_platform`, `cosmicflow_publish_social`, `cosmicflow_list_reviewed_assets`, `cosmicflow_prepare_reviewed_batch`, `cosmicflow_inspect_release`, `cosmicflow_get_release_receipt` |
| **5. Studio, Dynamic Courseware, Viral Remix & Blender** | `cosmicflow_produce_dynamic_courseware`, `cosmicflow_viral_remix_video`, `cosmicflow_inspect_media_frames`, `cosmicflow_list_video_templates`, `cosmicflow_liuliangshen_produce_video`, `cosmicflow_blender_status`, `cosmicflow_blender_render_scene`, `cosmicflow_generate_media`, `cosmicflow_compose_project_video` |
| **6. Instant Native Browser Deck & Fingerprints** | `cosmicflow_browser_deck_status`, `cosmicflow_browser_open`, `cosmicflow_browser_inspect`, `cosmicflow_browser_click`, `cosmicflow_browser_type`, `cosmicflow_browser_upload`, `cosmicflow_browser_scroll`, `cosmicflow_fingerprint_get_profile`, `cosmicflow_session_check_auth` |
| **7. ISP Proxy Pool & Anti-Ban** | `cosmicflow_proxy_get_state`, `cosmicflow_proxy_import_pool`, `cosmicflow_proxy_assign_group`, `cosmicflow_proxy_test`, `cosmicflow_antiban_stats` |
| **8. Phone WeChat VM & Schedules** | `cosmicflow_phone_status`, `cosmicflow_phone_inspect_wechat`, `cosmicflow_phone_action`, `cosmicflow_configure_phone_wechat`, `cosmicflow_manage_schedules`, `cosmicflow_enterprise_im` |
| **9. Traffic Radar & Analytics** | `cosmicflow_radar_get_state`, `cosmicflow_radar_add_lead`, `cosmicflow_radar_generate_draft`, `cosmicflow_analytics_summary`, `cosmicflow_web_search`, `cosmicflow_web_fetch` |
| **10. Autonomous Agent & Diagnostics** | `cosmicflow_run_agent`, `cosmicflow_workspace_overview`, `cosmicflow_diagnostics_report`, `cosmicflow_get_config`, `cosmicflow_update_config` |
| **11. Two-Way Assistant Bridge & Plugins** | `cosmicflow_assistant_decode_handoff`, `cosmicflow_assistant_memory_sync`, `cosmicflow_assistant_permissions`, `cosmicflow_project_control`, `cosmicflow_bridge_events`, `cosmicflow_list_plugins`, `cosmicflow_list_studio_templates` |

## Safety & Compliance Boundaries

- **Never bypass logins, 2FA, CAPTCHAs, or payments**: leave login / final platform publish confirmation to the human operator.
- **Draft-first publishing**: `cosmicflow_publish_social` and `cosmicflow_prepare_reviewed_batch` pre-fill drafts without force-submitting.
- **Destructive actions**: `cosmicflow_delete_account`, `cosmicflow_delete_group`, `cosmicflow_delete_project`, and `cosmicflow_fingerprint_rotate` require explicit `confirm: true` after user confirmation.
- **No off-platform solicitation on e-commerce**: always keep `ecommerceBlockOffPlatform: true` on domestic and overseas e-commerce shops.
