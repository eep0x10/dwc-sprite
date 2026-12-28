"""Exercícios de regressão do contrato temporal, em pasta temporária."""
import importlib.util
from pathlib import Path
import tempfile
import unittest
from PIL import Image

spec = importlib.util.spec_from_file_location('gif', Path(__file__).with_name('comparar-gif.py'))
gif = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gif)


class Timing(unittest.TestCase):
    def test_contract(self):
        with tempfile.TemporaryDirectory(prefix='dwc-gif-') as folder:
            root = Path(folder)
            frames = [Image.new('RGB', (8, 8), color) for color in ('red', 'blue', 'green')]

            def save(name, durations, loop=0, order=(0, 1, 2)):
                selected = [frames[i] for i in order]
                file = root / name
                selected[0].save(file, save_all=True, append_images=selected[1:],
                                 duration=durations, loop=loop, optimize=False)
                return file

            base = save('base.gif', [100, 200, 300])
            self.assertEqual(gif.compare(base, save('igual.gif', [100, 200, 300])), (3, 600))
            # Mesmo total: a troca de pausas deve falhar.
            for file in (save('pausas.gif', [200, 100, 300]),
                         save('loop.gif', [100, 200, 300], loop=1),
                         save('contagem.gif', [300, 300], order=(0, 1))):
                with self.assertRaises(ValueError):
                    gif.compare(base, file)


if __name__ == '__main__':
    unittest.main()
