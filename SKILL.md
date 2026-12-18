---
name: blender-3view-anime-modeling
description: Follow the bundled four-round anime-character modeling package from its README and round guides, using Hunyuan 3D for the initial gray head when its controls are available.
---

# Blender 3-View Anime Modeling

This skill is the bundled package in this directory. Read `README.md` and `skills/anime-character-pipeline/SKILL.md`, then read the round guide being performed. Keep the package's original R1 -> R3 -> R2 -> R4 workflow, artifacts, review points, and acceptance checks; do not add the former V6.3 workflow.

For R1 gray-head generation, follow `skills/anime-head-r1/SKILL.md` and use Tencent's Hunyuan 3D Studio web service in the connected in-app browser by default: first generate the gray high-poly head via multi-view high-poly generation (reusing an existing R1 high-poly head when available), then run low-poly retopology (`低模拓扑`) targeting quads around 8000 faces and export FBX/OBJ to preserve quad topology (GLB is for geometry comparison only). Use the user's existing login and account balance only. This skill authorizes uploading only the four derived bald-head views and the generated R1 high-poly head for retopology, not the full source artwork or Clean Core files. Record the controls actually available, settings, output format, and any quota/cost notice; verify quad ratio and eye/mouth edge loops in Blender instead of assuming the task produces usable quads. Use Hunyuan MCP only if the web route is unavailable or the user explicitly chooses it, and only when it exposes the required controls. Do not silently switch this R1 task to Tripo.
