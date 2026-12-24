---
name: cosmic-flow-content-studio
description: Orchestrate CosmicFlow's Creative Studio, 44-platform publishing pipeline, and real optional Blender/bpy headless rendering bridge via MCP tools.
---

# CosmicFlow Content Studio & Blender Bridge Skill

Use this skill for creating marketing videos, image-text packages, e-commerce product packages, Blender headless renders, and cross-platform draft distribution.

## Workflows

### 1. Video & Creative Production
- Inspect projects: `cosmicflow_list_projects` -> `cosmicflow_read_project`.
- Inspect templates: `cosmicflow_list_video_templates` & `cosmicflow_list_content_templates`.
- Generate media assets: `cosmicflow_generate_media`, `cosmicflow_generate_speech_asset`, `cosmicflow_compose_project_video`, or `cosmicflow_liuliangshen_produce_video` (always obtain explicit user cost confirmation before setting `confirmGeneration: true`).

### 2. Real Headless Blender / bpy Bridge
- **Always audit first**: call `cosmicflow_blender_status()` to see whether standalone `blender` CLI and/or CosmicFlow's `bpy 4.5` Python environment is installed locally.
- Note: Most built-in templates render via Three.js/Canvas/FFmpeg; only `tpl_light_courier` has a built-in Cycles rig (`stock` pre-rendered frames by default, or live `bpy` via `cosmicflow_blender_render_light_courier`).
- For custom `.blend` files or procedural `bpy` Python scripts, call `cosmicflow_blender_render_scene({ blendFile?, pythonScript?, pythonScriptPath?, outputPath, engine: "CYCLES", samples, width, height })`. Never claim a Blender render succeeded if `cosmicflow_blender_status().ready === false`.

### 3. Safe Reviewed Batch Publishing (44 Platforms)
1. Check approved assets: `cosmicflow_list_reviewed_assets({ projectId })`.
2. Preview deterministic platform formatting: `cosmicflow_adapt_content_for_platform({ platformId, contentType, title, body, tags })`.
3. Preview batch plan first (without uploading): `cosmicflow_prepare_reviewed_batch({ jobs })` -> obtain `ticket`.
4. Confirm with the user, then execute pre-fill with `confirmUpload: true` + `ticket`.
5. Verify on platform with `cosmicflow_inspect_release` and `cosmicflow_get_release_receipt`.
