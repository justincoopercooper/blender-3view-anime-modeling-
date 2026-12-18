---
name: blender-3view-anime-modeling
description: Follow the bundled four-round anime-character modeling package from its README and round guides (R1 -> R3 -> R2 -> R4), supporting Hunyuan 3D / Tripo and local QuadriFlow / Instant Meshes quad retopology for R1 gray heads.
---

# Blender 3-View Anime Modeling

This skill is the bundled four-round modeling package in this directory. Read `README.md` and `skills/anime-character-pipeline/SKILL.md`, then read the active round guide (`skills/anime-head-r1`, `anime-hair-r3`, `anime-body-r2`, `anime-outfit-r4`).

Keep the package's original R1 -> R3 -> R2 -> R4 workflow, visual inspection loop (always inspect actual rendered images before moving on), dual-process readback, and deliverables. For R1 gray-head quad mesh preparation, use Tencent Hunyuan 3D Studio (high-poly -> low-poly quad retopology ~8000 faces, export FBX/OBJ) or Tripo Smart Mesh P2; when only a high-poly triangle mesh is available, run `scripts/remesh_quad.py` (Blender built-in `QuadriFlow Remesh` or `Instant Meshes`) to obtain a clean quad FBX/OBJ locally.
