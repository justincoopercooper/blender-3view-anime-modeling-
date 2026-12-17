import json
from pathlib import Path
import struct
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from discover_assets import discover, find_cores, reference_role


class DiscoveryTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.project = self.root / 'project'
        self.project.mkdir()
        self.skill = self.root / 'skill'
        self.studio = self.root / 'anime-character-studio'

    def make_core(self, root, actor='female'):
        folder = root / 'assets/clean_core' / actor
        folder.mkdir(parents=True)
        (folder / f'{actor}.blend').write_bytes(b'fixture')
        anchors = dict(mesh='Face', neck=[1], sides={'L': [1]}, vertices=10)
        core = dict(actor=actor, head_points=10, peaks_mm={'blink': 1})
        (folder / 'anchors.json').write_text(json.dumps(anchors))
        (folder / 'core.json').write_text(json.dumps(core))
        return folder

    def model(self, **attributes):
        path = self.project / 'nova.glb'
        primitive = dict(attributes={'POSITION': 0}, **attributes)
        doc = json.dumps({'meshes': [{'primitives': [primitive]}]}).encode()
        doc += b' ' * (-len(doc) % 4)
        path.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 20 + len(doc), len(doc), b'JSON') + doc)
        return path

    def test_static_glb_and_local_kit_are_independent(self):
        donor = self.make_core(self.skill)
        self.make_core(self.studio)
        art = self.project / 'public/media/art/turnarounds/nova.jpg'
        art.parent.mkdir(parents=True)
        art.touch()
        result = discover(self.project, 'nova', 'female', [self.skill, self.studio], [self.model()])
        self.assertEqual(result['references'][0]['role'], 'visual_reference')
        self.assertEqual(result['references'][0]['deformation_status'], 'none_detected')
        self.assertEqual(result['cores']['female']['folder'], str(donor))
        self.assertEqual(result['source_candidates'], [str(art)])
        self.assertEqual(result['workspace_suggestion'], str(self.studio / 'workspace/nova'))
        self.assertFalse((self.studio / 'workspace').exists())

    def test_named_static_starting_model_remains_appearance_source(self):
        model = self.model()
        result = discover(
            self.project, 'nova', 'female', [self.skill],
            starting_model=model,
        )
        self.assertEqual(result['starting_model']['role'], 'appearance_source')
        self.assertEqual(result['starting_model']['deformation_status'], 'none_detected')
        self.assertEqual(result['next_step'], 'first_visible_checkpoint')

    def test_unrigged_reference_is_not_misclassified_as_silhouette_only(self):
        result = reference_role(self.model())
        self.assertEqual(result['role'], 'visual_reference')
        self.assertEqual(result['deformation_status'], 'none_detected')

    def test_bad_reference_missing_core_still_returns_local_work(self):
        path = self.model()
        path.write_bytes(b'bad')
        work = self.project / 'workspace/nova'
        (work / 'reference').mkdir(parents=True)
        (work / 'reference/sheet.png').touch()
        result = discover(self.project, 'nova', 'female', [self.skill], [path])
        self.assertEqual(result['cores'], {})
        self.assertIn('issue', result['references'][0])
        self.assertEqual(result['source_candidates'], [str(work / 'reference/sheet.png')])
        self.assertEqual(result['next_step'], 'prepare_gate_1_components_and_plan')

    def test_invalid_donor_falls_back_without_mixing_sets(self):
        folder = self.make_core(self.skill)
        (folder.parent / 'SHA256SUMS.txt').write_text('deadbeef  female/female.blend\n')
        other = self.make_core(self.studio)
        report = find_cores([self.skill, self.studio], 'female')
        self.assertIn('Checksum mismatch', report['issues'][0]['issue'])
        self.assertEqual(report['cores']['female']['folder'], str(other))

    def test_preserve_work_and_do_not_substitute_other_actor(self):
        self.make_core(self.studio, 'male')
        work = self.project / 'workspace/nova'
        work.mkdir(parents=True)
        result = discover(self.project, 'nova', 'female', [self.studio])
        self.assertEqual(result['workspace_suggestion'], str(work))
        self.assertFalse(result['cores'])

    def test_morphs_do_not_prove_donor_compatibility(self):
        role = reference_role(self.model(targets=[{'POSITION': 1}]))
        self.assertEqual(role['role'], 'visual_reference')
        self.assertEqual(role['deformation_status'], 'data_present_unverified')

    def test_invalid_character_id(self):
        with self.assertRaises(ValueError):
            discover(self.project, '../other', None, [])
