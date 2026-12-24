---
name: cosmic-flow-overseas-ecom
description: Operate overseas cross-border e-commerce stores (eBay, Amazon, TikTok Shop) via CosmicFlow MCP — account setup, static overseas ISP proxy locking, virtual PC fingerprint isolation, compliant multilingual AI customer service, and SKU inspection.
---

# CosmicFlow Overseas E-Commerce Skill (eBay · Amazon · TikTok Shop)

Use this skill for cross-border e-commerce operations on **eBay**, **Amazon**, and **TikTok Shop** inside CosmicFlow.

## Standard Operating Flow

1. **Discover Supported Overseas Stores**:
   - Call `cosmicflow_list_platforms({ category: "ecommerce", region: "global" })` to confirm `ebay`, `amazon`, and `tiktok_shop` metadata.
   - Call `cosmicflow_list_overseas_ecommerce_accounts()` to inspect existing stores and their proxy / login status.
2. **Isolate by Group + Static Overseas ISP Proxy**:
   - Create a dedicated store group with `cosmicflow_create_group({ name: "US Store #1" })`.
   - Import clean residential/ISP static proxies with `cosmicflow_proxy_import_pool`, assign & lock one IP per group via `cosmicflow_proxy_assign_group({ groupId, mode: "auto" })`, and verify exit IP + latency using `cosmicflow_proxy_test({ groupId })`.
   - Inspect fixed virtual hardware fingerprint with `cosmicflow_fingerprint_get_profile({ groupId })`. Never rotate fingerprint unnecessarily on healthy stores.
3. **Add & Open Accounts**:
   - Add accounts via `cosmicflow_add_account({ platformId: "ebay" | "amazon" | "tiktok_shop", alias, groupId })`.
   - Open seller hub / buyer messaging using `cosmicflow_browser_open({ accountId, purpose: "chat" | "publish" })`.
   - Note: eBay, Amazon, and TikTok Shop recommend signing in with Real Chrome + syncing cookies into CosmicFlow's isolated partition.
4. **Compliant Multilingual AI Customer Service**:
   - Set an English/target-locale group persona via `cosmicflow_update_reply_style({ groupId, enabled: true, personaName, stylePreset: "pro_crisp", systemPrompt })`.
   - Generate replies via `cosmicflow_generate_reply({ buyerMessage, platformId, groupId })` and verify compliance with `cosmicflow_sanitize_reply`.
   - Never solicit off-platform payment, PayPal direct transfers, WhatsApp/Telegram, or external checkout links on eBay, Amazon, or TikTok Shop.
5. **SKU & Listing Verification**:
   - Use `cosmicflow_inspect_product_listing` to locate SKUs, pre-fill price adjustments (requiring human confirmation), and verify live state after reload.
