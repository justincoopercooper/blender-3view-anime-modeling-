---
name: blender-3view-anime-modeling
description: Follow the bundled four-round anime-character modeling package from its README and round guides (R1 -> R3 -> R2 -> R4), supporting Hunyuan 3D / Tripo and local QuadriFlow / Instant Meshes quad retopology for R1 gray heads.
---

# Blender 3-View Anime Modeling

This skill is the bundled four-round modeling package in this directory. Read `README.md` and `skills/anime-character-pipeline/SKILL.md`, then read the active round guide (`skills/anime-head-r1`, `anime-hair-r3`, `anime-body-r2`, `anime-outfit-r4`).

Keep the package's original R1 -> R3 -> R2 -> R4 workflow, contact-sheet visual inspection loop (always inspect actual rendered images before moving on), dual-process readback, and deliverables. For R1 gray-head quad mesh preparation, use either **Tencent Hunyuan 3D Studio high-poly GLB (`50k`, `texture=false`) + local `scripts/remesh_quad.py` (`--engine instant-meshes`, skipping Hunyuan web `低模拓扑 V3.0` which shatters meshes into non-manifold islands)** or **Tripo Smart Mesh P2** (`Nexus-v2`, `quad=true`, `face_limit=8000`, `texture=false`), and enforce the A.4 single-island/zero-nonmanifold gate before entering R1 B.
