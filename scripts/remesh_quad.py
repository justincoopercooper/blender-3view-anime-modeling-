#!/usr/bin/env python3
"""Local free quad retopology helper for R1 high-poly triangle meshes.

Supports two free engines:
  1. quadriflow     - Blender built-in QuadriFlow Remesh (pure quads, exact target faces)
  2. instant-meshes - Open-source Instant Meshes CLI (pure quads or quad-dominant)

Usage:
  python scripts/remesh_quad.py --input head_highpoly.glb --output head_quad_local.fbx --engine quadriflow --faces 8000
  python scripts/remesh_quad.py --input head_highpoly.glb --output head_quad_local.obj --engine instant-meshes --faces 8000
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


BLENDER_WORKER_SCRIPT = r"""
import bpy
import json
import os
import sys

argv = sys.argv[sys.argv.index("--") + 1:]
cfg = json.loads(argv[0])

bpy.ops.wm.read_factory_settings(use_empty=True)

in_path = cfg["input"]
ext = os.path.splitext(in_path)[1].lower()
if ext in (".glb", ".gltf"):
    bpy.ops.import_scene.gltf(filepath=in_path)
elif ext == ".fbx":
    bpy.ops.import_scene.fbx(filepath=in_path)
elif ext == ".obj":
    bpy.ops.wm.obj_import(filepath=in_path)
elif ext == ".stl":
    bpy.ops.wm.stl_import(filepath=in_path)
else:
    raise RuntimeError(f"Unsupported input format: {ext}")

meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
if not meshes:
    raise RuntimeError("No mesh objects found in input file.")

bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
if len(meshes) > 1:
    bpy.ops.object.join()

obj = bpy.context.active_object
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

# Clean up split vertices (common in GLB/glTF exports) before remeshing
if cfg["mode"] in ("quadriflow", "export_obj_only"):
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=1e-5)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")

mode = cfg["mode"]
if mode == "export_obj_only":
    bpy.ops.wm.obj_export(filepath=cfg["output"], export_selected_objects=True)
    print("RESULT_JSON:" + json.dumps({"exported": cfg["output"]}))
    sys.exit(0)

if mode == "quadriflow":
    if cfg.get("voxel_fix", False):
        obj.data.remesh_voxel_size = float(cfg.get("voxel_size", 0.002))
        bpy.ops.object.voxel_remesh()
    bpy.ops.object.quadriflow_remesh(
        target_faces=int(cfg["faces"]),
        use_mesh_symmetry=bool(cfg.get("symmetry", True)),
        use_preserve_sharp=bool(cfg.get("preserve_sharp", False)),
        use_preserve_boundary=bool(cfg.get("preserve_boundary", False)),
        smooth_normals=bool(cfg.get("smooth_normals", True)),
    )
    out_path = cfg["output"]
    out_ext = os.path.splitext(out_path)[1].lower()
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    if out_ext == ".fbx":
        bpy.ops.export_scene.fbx(filepath=out_path, use_selection=True, use_triangles=False)
    elif out_ext == ".obj":
        bpy.ops.wm.obj_export(filepath=out_path, export_selected_objects=True, export_triangulated_mesh=False)
    else:
        raise RuntimeError("Output must be .fbx or .obj to preserve quad topology (do not use .glb).")

if mode in ("quadriflow", "inspect", "convert_to_fbx"):
    if mode == "convert_to_fbx":
        out_path = cfg["output"]
        os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
        bpy.ops.export_scene.fbx(filepath=out_path, use_selection=True, use_triangles=False)
    mesh = obj.data
    total = len(mesh.polygons)
    quads = sum(1 for p in mesh.polygons if len(p.vertices) == 4)
    tris = sum(1 for p in mesh.polygons if len(p.vertices) == 3)
    ngons = total - quads - tris
    stats = {
        "vertices": len(mesh.vertices),
        "total_faces": total,
        "quads": quads,
        "tris": tris,
        "ngons": ngons,
        "quad_ratio": round(quads / max(total, 1), 6),
    }
    print("RESULT_JSON:" + json.dumps(stats))
"""


def find_blender(explicit: str | None) -> str:
    if explicit:
        return explicit
    env_val = os.environ.get("BLENDER_EXE") or os.environ.get("BLENDER_PATH")
    if env_val and os.path.isfile(env_val):
        return env_val
    found = shutil.which("blender")
    if found:
        return found
    common_globs = [
        Path("D:/yuri-tools/apps"),
        Path("C:/Program Files/Blender Foundation"),
    ]
    for base in common_globs:
        if base.exists():
            for exe in sorted(base.rglob("blender.exe"), reverse=True):
                return str(exe)
    raise FileNotFoundError("Blender executable not found. Pass --blender or add blender to PATH.")


def find_instant_meshes(explicit: str | None) -> str:
    if explicit:
        return explicit
    for name in ("Instant Meshes.exe", "Instant Meshes", "instant-meshes"):
        found = shutil.which(name)
        if found:
            return found
    fallback = Path("D:/yuri-tools/apps/instant-meshes/Instant Meshes.exe")
    if fallback.is_file():
        return str(fallback)
    raise FileNotFoundError("Instant Meshes executable not found. Pass --instant-meshes or add it to PATH.")


def run_blender_worker(blender_exe: str, cfg: dict) -> dict:
    with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf-8") as tf:
        tf.write(BLENDER_WORKER_SCRIPT)
        script_path = tf.name
    try:
        proc = subprocess.run(
            [blender_exe, "--background", "--python", script_path, "--", json.dumps(cfg)],
            capture_output=True,
            text=True,
            check=False,
        )
        for line in proc.stdout.splitlines():
            if line.startswith("RESULT_JSON:"):
                return json.loads(line[len("RESULT_JSON:"):])
        raise RuntimeError(
            f"Blender worker failed (code {proc.returncode}).\nSTDOUT:\n{proc.stdout[-1200:]}\nSTDERR:\n{proc.stderr[-1200:]}"
        )
    finally:
        if os.path.exists(script_path):
            os.remove(script_path)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    parser = argparse.ArgumentParser(description="Free local quad remesher (Blender QuadriFlow / Instant Meshes).")
    parser.add_argument("--input", "-i", required=True, help="Input mesh (.glb/.gltf/.fbx/.obj/.stl)")
    parser.add_argument("--output", "-o", required=True, help="Output quad mesh (.fbx or .obj; never .glb)")
    parser.add_argument("--engine", choices=("quadriflow", "instant-meshes"), default="quadriflow")
    parser.add_argument("--faces", "-f", type=int, default=8000, help="Target quad face count (default: 8000)")
    parser.add_argument("--no-symmetry", action="store_true", help="Disable mesh symmetry in QuadriFlow")
    parser.add_argument("--voxel-fix", action="store_true", help="Run voxel remesh before QuadriFlow for non-manifold inputs")
    parser.add_argument("--voxel-size", type=float, default=0.002, help="Voxel size when --voxel-fix is enabled")
    parser.add_argument("--dominant", action="store_true", help="Use quad-dominant mode (-D) in Instant Meshes")
    parser.add_argument("--smooth", type=int, default=2, help="Smoothing iterations in Instant Meshes (default: 2)")
    parser.add_argument("--blender", default=None, help="Path to blender executable")
    parser.add_argument("--instant-meshes", default=None, help="Path to Instant Meshes executable")
    args = parser.parse_args()

    in_path = Path(args.input).resolve()
    out_path = Path(args.output).resolve()
    if not in_path.is_file():
        print(f"ERROR: Input file not found: {in_path}", file=sys.stderr)
        return 1
    if out_path.suffix.lower() not in (".fbx", ".obj"):
        print("ERROR: Output must be .fbx or .obj to preserve quad topology (GLB forces triangulation).", file=sys.stderr)
        return 1
    out_path.parent.mkdir(parents=True, exist_ok=True)

    blender_exe = find_blender(args.blender)

    if args.engine == "quadriflow":
        stats = run_blender_worker(
            blender_exe,
            {
                "mode": "quadriflow",
                "input": str(in_path),
                "output": str(out_path),
                "faces": args.faces,
                "symmetry": not args.no_symmetry,
                "voxel_fix": args.voxel_fix,
                "voxel_size": args.voxel_size,
                "smooth_normals": True,
            },
        )
    else:
        im_exe = find_instant_meshes(args.instant_meshes)
        with tempfile.TemporaryDirectory() as td:
            td_path = Path(td)
            obj_in = in_path
            if in_path.suffix.lower() != ".obj":
                obj_in = td_path / "source.obj"
                run_blender_worker(blender_exe, {"mode": "export_obj_only", "input": str(in_path), "output": str(obj_in)})

            obj_out = out_path if out_path.suffix.lower() == ".obj" else td_path / "remeshed.obj"
            # Pure quad mode (default) subdivides intermediate faces ~4x; dominant mode (-D) matches -f directly.
            im_faces = args.faces if args.dominant else max(100, args.faces // 4)
            cmd = [im_exe, "-f", str(im_faces), "-S", str(args.smooth), "-d"]
            if args.dominant:
                cmd.append("-D")
            cmd.extend(["-o", str(obj_out), str(obj_in)])
            proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
            if proc.returncode != 0 or not obj_out.is_file():
                raise RuntimeError(f"Instant Meshes failed (code {proc.returncode}): {proc.stderr[-1000:]}")

            if out_path.suffix.lower() == ".fbx":
                stats = run_blender_worker(blender_exe, {"mode": "convert_to_fbx", "input": str(obj_out), "output": str(out_path)})
            else:
                stats = run_blender_worker(blender_exe, {"mode": "inspect", "input": str(obj_out)})

    result = {
        "engine": args.engine,
        "input": str(in_path),
        "input_sha256": sha256_file(in_path),
        "output": str(out_path),
        "output_sha256": sha256_file(out_path),
        "target_faces": args.faces,
        **stats,
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
