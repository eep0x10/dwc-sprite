"""Reconstrua v4 e v6 isoladas e confira aprovação, escopo, escala e tempo."""
from pathlib import Path
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
import os

ROOT = Path(__file__).resolve().parents[1]
EXAMPLE = ROOT / 'examples/shinegreymon-bm'


def run(*command):
    environment = dict(os.environ, PYTHONUTF8='1', PYTHONIOENCODING='utf-8')
    subprocess.run([str(value) for value in command], check=True, env=environment)


def main():
    manifest = json.loads((EXAMPLE / 'aprovacao.json').read_text(encoding='utf8'))
    with tempfile.TemporaryDirectory(prefix='dwc-bm-') as folder:
        folders = {}
        for tag, source in (('base', EXAMPLE / 'base'), ('v6', EXAMPLE)):
            destination = Path(folder) / tag
            destination.mkdir()
            folders[tag] = destination
            for name in ('design.cjs', 'grade.cjs', 'modelos.json'):
                shutil.copyfile(source / name, destination / name)
            run('node', destination / 'grade.cjs')
            for name, expected in manifest[tag].items():
                actual = hashlib.sha256((destination / name).read_bytes()).hexdigest()
                if actual != expected:
                    raise ValueError(f'{tag}/{name}: diverge da aprovação registrada')
            run(sys.executable, ROOT / 'scripts/validar.py', destination,
                '--referencia', ROOT / 'references/shinegreymon-bm/repouso.png')
        run('node', ROOT / 'scripts/comparar-camadas.cjs',
            folders['base'] / 'design.cjs', folders['v6'] / 'design.cjs', 'tail')
        run(sys.executable, ROOT / 'scripts/comparar-gif.py',
            folders['base'] / 'burst.gif', folders['v6'] / 'burst.gif')
        for name in ('ShineGreymonBM.png', 'atlas.json', 'repouso.png', 'previa.png',
                     'burst.gif', 'repouso.gif'):
            if (ROOT / 'references/shinegreymon-bm' / name).read_bytes() != (folders['v6'] / name).read_bytes():
                raise ValueError(f'referência publicada diverge: {name}')
    print('OK reconstrução isolada, hashes aprovados, referências, 16 poses, caixas, camadas e tempo')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        raise SystemExit(f'ERRO: {error}')
