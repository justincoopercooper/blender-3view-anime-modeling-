---
name: blender-3view-anime-modeling
description: Follow the bundled four-round anime-character modeling package from its README and round guides, using Hunyuan 3D for the initial gray head when its controls are available.
---

# Blender 3-View Anime Modeling

This skill is the bundled package in this directory. Read `README.md` and `skills/anime-character-pipeline/SKILL.md`, then read the round guide being performed. Keep the package's original R1 -> R3 -> R2 -> R4 workflow, artifacts, review points, and acceptance checks; do not add the former V6.3 workflow.

The only provider-specific change is R1 gray-head generation: follow `skills/anime-head-r1/SKILL.md` and prefer Hunyuan 3D MCP when it exposes the required multi-view, white-geometry, 8000-face, and export controls. Otherwise use the connected in-app browser/Computer Use with Tencent's Hunyuan 3D service. Invoking this skill authorizes uploading only the four derived bald-head views for R1, not the full source artwork or Clean Core files. Record actual settings and output; the Hunyuan task parameters do not specify quad topology, so verify the downloaded mesh before claiming it. Do not silently switch this R1 task to Tripo.
