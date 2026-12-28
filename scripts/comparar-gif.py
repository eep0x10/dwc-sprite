"""Compare tempo de todos os quadros de dois GIFs, sem exigir arte idêntica."""
from pathlib import Path
import argparse
from PIL import Image


def timeline(file):
    with Image.open(file) as image:
        if image.format != 'GIF':
            raise ValueError(f'{file}: formato deve ser GIF')
        loop = image.info.get('loop')
        frames = []
        for index in range(image.n_frames):
            image.seek(index)
            delay = image.info.get('duration')
            if not isinstance(delay, int) or delay <= 0:
                raise ValueError(f'{file}: duração ausente ou inválida no quadro {index}')
            frames.append(delay)
        return {'size': image.size, 'loop': loop, 'durations': frames}


def compare(base, new):
    before, after = timeline(base), timeline(new)
    for field in ('size', 'loop', 'durations'):
        if before[field] != after[field]:
            raise ValueError(f'{field} alterado: {before[field]} -> {after[field]}')
    return len(after['durations']), sum(after['durations'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('base', type=Path)
    parser.add_argument('new', type=Path)
    args = parser.parse_args()
    try:
        count, duration = compare(args.base, args.new)
        print(f'OK {count} quadros, {duration} ms; durações, tamanho e loop preservados')
    except (ValueError, OSError) as error:
        parser.exit(1, f'ERRO: {error}\n')
