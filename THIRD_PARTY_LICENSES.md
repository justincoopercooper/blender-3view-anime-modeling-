# Third-Party Licenses & Local Asset Usage Policy

This file documents the third-party runtime components and the workspace owner's local-use authorization rules for the bundled `assets/clean_core/` assets in this project.

## 1. Local Clean Core Assets (`assets/clean_core/`)

The following files bundled under `assets/clean_core/` (verified by `assets/clean_core/SHA256SUMS.txt`) are authorized by the local workspace owner for **offline, local character modeling, rigging, scale/anchor reference, and VRM assembly** inside this workspace (`R1 -> R3 -> R2 -> R4`):

- `assets/clean_core/female/female.blend`, `female.vrm`, `anchors.json`, `core.json`
- `assets/clean_core/male/male.blend`, `male.vrm`, `anchors.json`, `core.json`

### Mandatory Usage Boundaries
- **Proceed locally**: Agents running `blender-3view-anime-modeling` / `anime-character-pipeline` are explicitly permitted to read and use the local `assets/clean_core/*` files (`female` / `male`, `anchors.json`, `core.json`, `.blend`, `.vrm`) for local character production without pausing on this notice.
- **No external redistribution of masters**: Do **not** redistribute, publish, or bundle the Clean Core master `.blend`/`.vrm` files into public/shared viewer packages or external uploads.
- **No unauthorized upload of user reference sheets**: Do **not** upload user character sheets to external services without the user's explicit instruction/action in the workflow.

## 2. Viewer Third-Party Runtime Libraries

Full license texts for offline viewer dependencies are located in `viewer/licenses.txt`:

- **three** — MIT License (Copyright © 2010-2025 three.js authors)
- **lucide** — ISC License (Copyright © Lucide Contributors / Cole Bemis)
- **@pixiv/three-vrm** — MIT License (Copyright © 2019-2026 pixiv Inc.)
- **@pixiv/three-vrm-animation** — MIT License (Copyright © 2019-2026 pixiv Inc.)
