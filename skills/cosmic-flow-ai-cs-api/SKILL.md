---
name: cosmic-flow-ai-cs-api
description: Configure CosmicFlow's Knowledge Base, Reply Style, and External AI Customer Service HTTP API (/api/public/cs/chat and OpenAI-compatible /api/public/cs/v1/chat/completions) so any external website or chat widget can use CosmicFlow as its live AI support agent.
---

# CosmicFlow External AI Customer Service API Skill

Use this skill when connecting CosmicFlow's Knowledge Base and Reply Style to an external website, landing page, Shopify/WordPress store, or OpenAI-compatible chat widget.

## Step-by-Step Setup via MCP

1. **Load Knowledge Base & Golden QAs**:
   - Ingest product specs / pricing / FAQ docs via `cosmicflow_kb_ingest_text({ title, text })`.
   - Add exact verified answers for critical questions (warranty, shipping, pricing) via `cosmicflow_kb_upsert_qa({ question, answer })`.
2. **Configure Reply Style**:
   - Call `cosmicflow_update_reply_style({ personaName, stylePreset: "human_warm" | "pro_crisp" | "high_convert" | "custom", systemPrompt })`.
   - Optionally configure per-brand group rules with `groupId`.
3. **Enable & Configure the External AI CS API**:
   - Call `cosmicflow_cs_api_configure`:
     ```json
     {
       "enabled": true,
       "port": 19528,
       "bindHost": "127.0.0.1",
       "publicBaseUrl": "https://cs.example.com",
       "allowedOrigins": "https://example.com",
       "rateLimitPerMin": 60
     }
     ```
   - Use `bindHost: "127.0.0.1"` behind Nginx/Caddy/Cloudflare Tunnel for public HTTPS websites, or `"0.0.0.0"` for trusted LAN testing.
   - Rotate keys anytime with `cosmicflow_cs_api_regenerate_key()`.
4. **Verify Live End-to-End**:
   - Run `cosmicflow_cs_api_test({ message: "What is your warranty policy?" })` to verify HTTP 200, latency, and KB-backed response.

## Available External Endpoints

- `GET  <baseUrl>/api/public/cs/health` — Public health & persona metadata
- `POST <baseUrl>/api/public/cs/chat` — Simple website widget JSON API (`Authorization: Bearer <apiKey>`)
- `POST <baseUrl>/api/public/cs/v1/chat/completions` — OpenAI-compatible Chat Completions (supports `stream: true`, `model: "cosmicflow-cs"` or `"cosmicflow-cs:<groupId>"`)
- `GET  <baseUrl>/api/public/cs/v1/models` — OpenAI-compatible model list
