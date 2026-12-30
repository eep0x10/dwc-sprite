"""Regressões independentes do exportador GIF; todas as saídas são temporárias."""
from copy import deepcopy
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
EXPORTER = ROOT / 'scripts/exportar-gif.py'


def frames(file):
    """Capture pixels decodificados e tempos, sem importar código do exportador."""
    with Image.open(file) as image:
        result = []
        loop = image.info.get('loop')
        for index in range(image.n_frames):
            image.seek(index)
            result.append((image.convert('RGB').tobytes(), image.info.get('duration')))
        return image.size, loop, result


class Exporter(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix='dwc-export-test-')
        self.addCleanup(self.temporary.cleanup)
        self.folder = Path(self.temporary.name)
        self.source = self.folder / 'source'
        self.source.mkdir()
        self.output = self.folder / 'output'
        # Duas células distintas e transparência permitem verificar recorte e fundo.
        sheet = Image.new('RGBA', (16, 8))
        for x, color in ((1, 'red'), (9, 'blue')):
            sheet.paste(color, (x, 1, x + 5, 8))
        sheet.save(self.source / 'sprite.png')
        self.atlas = {
            'file': 'sprite.png', 'size': 8, 'facing': 'left',
            'palette': ['ff0000', '0000ff'],
            'frames': [
                {'id': 'idle', 'rect': [0, 0, 8, 8], 'anchor': [4, 8]},
                {'id': 'idle2', 'rect': [8, 0, 8, 8], 'anchor': [4, 8]},
            ],
        }
        self.profile = {
            'version': 1, 'scale': 4, 'background': '101c37', 'loop': 0,
            'animations': {'repouso': [['idle', 270], ['idle2', 270]]},
        }
        self.write_atlas()

    def write_atlas(self):
        (self.source / 'atlas.json').write_text(json.dumps(self.atlas), encoding='utf8')

    def run_export(self, profile=None, source=None, output=True, force=False):
        profile_file = self.folder / 'profile.json'
        profile_file.write_text(json.dumps(profile or self.profile), encoding='utf8')
        command = [sys.executable, str(EXPORTER), str(source or self.source), str(profile_file)]
        if output:
            command += ['--saida', str(self.output)]
        if force:
            command.append('--force')
        return subprocess.run(command, capture_output=True, text=True,
                              env=dict(os.environ, PYTHONUTF8='1', PYTHONIOENCODING='utf-8'))

    def success(self, result):
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def rejection(self, result):
        self.assertNotEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_pixels_scale_background_timing(self):
        self.success(self.run_export())
        size, loop, actual = frames(self.output / 'repouso.gif')
        self.assertEqual((size, loop), ((32, 32), 0))
        self.assertEqual([duration for _, duration in actual], [270, 270])
        with Image.open(self.source / 'sprite.png') as sheet:
            expected = []
            for x in (0, 8):
                tile = Image.new('RGBA', (8, 8), '#101c37')
                tile.alpha_composite(sheet.crop((x, 0, x + 8, 8)))
                expected.append(tile.convert('RGB').resize((32, 32), Image.Resampling.NEAREST).tobytes())
        self.assertEqual([pixels for pixels, _ in actual], expected)

    def test_default_output_and_force(self):
        self.success(self.run_export(output=False))
        target = self.source / 'repouso.gif'
        before = target.read_bytes()
        self.rejection(self.run_export(output=False))
        self.assertEqual(target.read_bytes(), before)
        self.success(self.run_export(output=False, force=True))
        self.assertEqual(frames(target)[2][0][1], 270)

    def test_alias_and_repeated_frames(self):
        profile = deepcopy(self.profile)
        profile['aliases'] = {'walk': 'idle2'}
        profile['animations']['repouso'] = [['idle', 100], ['idle', 200], ['walk', 300]]
        self.success(self.run_export(profile))
        _, _, actual = frames(self.output / 'repouso.gif')
        self.assertEqual([duration for _, duration in actual], [100, 200, 300])
        self.assertEqual(actual[0][0], actual[1][0])
        self.assertNotEqual(actual[1][0], actual[2][0])

    def test_invalid_durations(self):
        for duration in (0, -10, 15, True, '270', 1.5):
            with self.subTest(duration=duration):
                profile = deepcopy(self.profile)
                profile['animations']['repouso'][0][1] = duration
                self.rejection(self.run_export(profile))
                self.assertFalse((self.output / 'repouso.gif').exists())

    def test_unknown_id_and_alias_target(self):
        profile = deepcopy(self.profile)
        profile['animations']['repouso'][0][0] = 'missing'
        self.rejection(self.run_export(profile))
        profile['aliases'] = {'missing': 'unknown'}
        self.rejection(self.run_export(profile))

    def test_duplicate_atlas_id(self):
        self.atlas['frames'][1]['id'] = 'idle'
        self.write_atlas()
        self.rejection(self.run_export())

    def test_unsafe_output_names(self):
        for name in ('../escape', 'a/b', 'a\\b', '..'):
            with self.subTest(name=name):
                profile = deepcopy(self.profile)
                profile['animations'] = {name: [['idle', 270]]}
                self.rejection(self.run_export(profile))
        self.assertFalse((self.folder / 'escape.gif').exists())

    def test_sheet_path_escape(self):
        shutil.copyfile(self.source / 'sprite.png', self.folder / 'outside.png')
        self.atlas['file'] = '../outside.png'
        self.write_atlas()
        self.rejection(self.run_export())

    def test_external_aliases_and_reusable_actions(self):
        # O mesmo perfil atende uma espécie com nomes diferentes.
        self.atlas['frames'][0]['id'] = 'call'
        self.atlas['frames'][1]['id'] = 'eat'
        self.write_atlas()
        self.profile['aliases'] = {'roar': 'eat'}
        self.profile['animations'] = {'gestos': [['roar', 100], ['bite', 200]]}
        profile_file = self.folder / 'gestos.json'
        profile_file.write_text(json.dumps(self.profile), encoding='utf8')
        self.success(subprocess.run([
            sys.executable, str(EXPORTER), str(self.source), str(profile_file),
            '--aliases', str(ROOT / 'animations/faisca-aliases.json'),
            '--saida', str(self.output),
        ], capture_output=True, text=True))
        _, _, actual = frames(self.output / 'gestos.gif')
        offset = (4 * 32 + 4) * 3
        self.assertEqual([tuple(data[offset:offset+3]) for data, _ in actual],
                         [(255, 0, 0), (0, 0, 255)])

    def test_action_clips_and_existing_output(self):
        source = ROOT / 'references/examon'
        profile = json.loads((ROOT / 'animations/acoes.json').read_text(encoding='utf8'))
        self.output.mkdir()
        existing = self.output / 'defesa.gif'
        existing.write_bytes(b'aprovado')
        self.rejection(self.run_export(profile, source=source))
        self.assertEqual(list(self.output.iterdir()), [existing])
        self.assertEqual(existing.read_bytes(), b'aprovado')
        self.success(self.run_export(profile, source=source, force=True))
        for name in ('caminhada', 'ataque', 'defesa', 'descanso'):
            _, _, actual = frames(self.output / (name + '.gif'))
            self.assertEqual([d for _, d in actual], [d for _, d in profile['animations'][name]])

    def test_bm_approved_pixels_times_loop(self):
        source = ROOT / 'references/shinegreymon-bm'
        profile = json.loads((ROOT / 'animations/shinegreymon-bm.json').read_text(encoding='utf8'))
        self.success(self.run_export(profile, source=source))
        for name in ('burst', 'repouso'):
            with self.subTest(animation=name):
                actual = self.output / (name + '.gif')
                approved = source / (name + '.gif')
                self.assertEqual(frames(actual), frames(approved))
                self.assertTrue(actual.read_bytes() == approved.read_bytes(), name)

    def test_examon_generic_profile(self):
        source = ROOT / 'references/examon'
        profile = json.loads((ROOT / 'animations/repouso.json').read_text(encoding='utf8'))
        self.success(self.run_export(profile, source=source))
        atlas = json.loads((source / 'atlas.json').read_text(encoding='utf8'))
        rectangles = {frame['id']: frame['rect'] for frame in atlas['frames']}
        aliases = profile.get('aliases', {})
        scale = profile['scale']
        with Image.open(source / atlas['file']) as sheet:
            sheet = sheet.convert('RGBA')
            for name, sequence in profile['animations'].items():
                expected = []
                for pose, duration in sequence:
                    x, y, w, h = rectangles[aliases.get(pose, pose)]
                    tile = Image.new('RGBA', (w, h), '#' + profile['background'])
                    tile.alpha_composite(sheet.crop((x, y, x + w, y + h)))
                    expected.append((tile.convert('RGB').resize((w * scale, h * scale), Image.Resampling.NEAREST).tobytes(), duration))
                size, loop, actual = frames(self.output / (name + '.gif'))
                self.assertEqual(size, (atlas['size'] * scale, atlas['size'] * scale))
                self.assertEqual(loop, profile['loop'])
                self.assertEqual(actual, expected)


if __name__ == '__main__':
    unittest.main()
