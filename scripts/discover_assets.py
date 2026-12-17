"""Read-only discovery of local character references and private Clean Core assets."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import struct

SKILL_ROOT = Path(__file__).resolve().parents[1]


def studio_roots(project: Path, studio: Path | None):
    if studio:
        yield studio
    if os.environ.get('ANIME_CHARACTER_STUDIO'):
        yield Path(os.environ['ANIME_CHARACTER_STUDIO']).expanduser()
    yield SKILL_ROOT
    for start in (project, Path.cwd(), SKILL_ROOT):
        for parent in (start, *start.parents):
            yield parent
            yield parent / 'anime-character-studio'
    home = Path.home()
    yield home / 'anime-character-studio'
    for client in ('.agents', '.codex', '.claude', '.gemini/config', '.gemini'):
        root = home / client
        yield root
        yield root / 'skills' / 'blender-3view-anime-modeling'
    if os.name == 'nt':
        import ctypes
        for letter in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
            drive = f'{letter}:/'
            if ctypes.windll.kernel32.GetDriveTypeW(drive) == 3:  # fixed local disk
                yield Path(drive) / 'anime-character-studio'


def inspect_core(folder: Path, actor: str) -> dict:
    result = {'folder': str(folder), 'actor': actor, 'status': 'incomplete'}
    required = [f'{actor}.blend', 'anchors.json', 'core.json']
    try:
        result['vrm_present'] = (folder / f'{actor}.vrm').is_file()
        missing = [name for name in required if not (folder / name).is_file()]
        if missing:
            return dict(result, missing=missing)
        if not (folder / required[0]).stat().st_size:
            return dict(result, issue='Empty Blender file')
        checksums = folder.parent / 'SHA256SUMS.txt'
        if checksums.is_file():
            entries = {}
            for line in checksums.read_text(encoding='utf-8-sig').splitlines():
                if line.strip() and not line.startswith('#'):
                    digest, name = line.split(maxsplit=1)
                    entries[name.lstrip('*').replace('\\', '/')] = digest.lower()
            for name in required:
                expected = entries.get(f'{actor}/{name}')
                if not expected:
                    return dict(result, issue=f'Missing checksum: {name}')
                with (folder / name).open('rb') as stream:
                    if hashlib.file_digest(stream, 'sha256').hexdigest() != expected:
                        return dict(result, issue=f'Checksum mismatch: {name}')
        anchors, core = [json.loads((folder / name).read_text(encoding='utf-8-sig'))
                         for name in required[1:]]
        if not isinstance(anchors, dict) or not isinstance(core, dict):
            return dict(result, issue='Invalid metadata')
        peaks = core.get('peaks_mm')
        if (core.get('actor') != actor or anchors.get('mesh') != 'Face'
                or not anchors.get('vertices') or anchors['vertices'] != core.get('head_points')
                or not anchors.get('neck') or not anchors.get('sides')
                or not isinstance(peaks, dict) or not peaks):
            return dict(result, issue='Inconsistent or missing anchor/expression metadata')
        return dict(result, status='candidate', expressions=len(peaks), checksums_verified=checksums.is_file(),
                    face_vertices=anchors['vertices'])
    except (OSError, ValueError) as exc:
        return dict(result, issue=str(exc))


def find_cores(roots, actor: str | None) -> dict:
    selected, issues = {}, []
    actors = [actor] if actor else ['female', 'male']
    for root in roots:
        for variant in actors:
            folder = root / 'assets' / 'clean_core' / variant
            if variant in selected or not folder.is_dir():
                continue
            candidate = inspect_core(folder, variant)
            if candidate['status'] == 'candidate':
                selected[variant] = dict(candidate, studio=str(root))
            else:
                issues.append(candidate)
        if len(selected) == len(actors):
            break
    return {'cores': selected, 'issues': issues}


def reference_role(path: Path, starting: bool = False) -> dict:
    # Inspect only the GLB JSON header. Presence of deformation data is not proof of compatibility.
    result = {
        'path': str(path),
        'role': 'appearance_source' if starting else 'visual_reference',
        'deformation_status': 'uninspected',
    }
    if path.suffix.lower() != '.glb':
        return result
    try:
        with path.open('rb') as stream:
            magic, version, total, length, kind = struct.unpack('<4sIII4s', stream.read(20))
            if (magic != b'glTF' or version != 2 or kind != b'JSON'
                    or total != path.stat().st_size or length > min(total - 20, 32 << 20)):
                raise ValueError('Invalid or oversized GLB header')
            data = json.loads(stream.read(length))
        parts = [p for mesh in data.get('meshes', []) for p in mesh.get('primitives', [])]
        skinned = bool(data.get('skins')) or any(
            {'JOINTS_0', 'WEIGHTS_0'}.intersection(p.get('attributes', {})) for p in parts)
        morphs = any(p.get('targets') for p in parts)
        result.update(
            skin_data_present=skinned,
            morph_targets_present=morphs,
            deformation_status='data_present_unverified' if skinned or morphs else 'none_detected',
        )
    except (OSError, ValueError, struct.error, AttributeError, TypeError) as exc:
        result['issue'] = str(exc)
    return result


def discover(project: Path, character: str, actor: str | None, roots, models=(),
             starting_model: Path | None = None) -> dict:
    if not character or character in ('.', '..') or any(c in character for c in '/\\:'):
        raise ValueError('Use a single character ID')
    roots = list(dict.fromkeys(path.absolute() for path in roots))
    report = find_cores(roots, actor)
    workspaces = [project / 'workspace' / character]
    if project.parent.name == 'workspace' and project.name == character:
        workspaces.insert(0, project)
    # Never place work under an installed skill just because it supplies the assets.
    studios = [r for r in roots if r.name == 'anime-character-studio' and (r / 'assets/clean_core').is_dir()]
    workspaces.extend(r / 'workspace' / character for r in studios)
    default = workspaces[0] if not studios else studios[0] / 'workspace' / character
    workspace = next((w for w in workspaces if w.is_dir()), default)
    for label, relative in [('pipeline', 'skills/anime-character-pipeline/SKILL.md'),
                            ('viewer', 'viewer/README.md')]:
        report[label] = next((str(r / relative) for r in roots if (r / relative).is_file()), None)
    images = []
    for directory, stem in [(project / 'reference', 'sheet'), (workspace / 'reference', 'sheet'),
                            (project / 'public/media/art/turnarounds', character),
                            (project / 'reference', character), (project, character)]:
        for ext in ('.png', '.jpg', '.jpeg', '.webp'):
            path = directory / (stem + ext)
            if path.is_file():
                images.append(str(path))
    report.update(
        workspace_suggestion=str(workspace),
        source_candidates=list(dict.fromkeys(images)),
        references=[reference_role(path) for path in models],
        starting_model=reference_role(starting_model, starting=True) if starting_model else None,
        next_step='first_visible_checkpoint' if starting_model
        else 'prepare_gate_1_components_and_plan',
    )
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--character', required=True)
    parser.add_argument('--actor', choices=['female', 'male'])
    parser.add_argument('--project', type=Path, default=Path.cwd())
    parser.add_argument('--studio', type=Path)
    parser.add_argument('--model', action='append', type=Path, default=[])
    parser.add_argument('--starting-model', type=Path,
                        help='User-designated appearance starting point; inspect deformation separately.')
    args = parser.parse_args()
    project = args.project.resolve()
    report = discover(
        project, args.character, args.actor, studio_roots(project, args.studio),
        args.model, args.starting_model,
    )
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
