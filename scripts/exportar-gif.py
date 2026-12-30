"""Exporte GIFs de atlas.json + PNG usando um perfil declarativo (Pillow 9.1+)."""
import argparse
import json
from pathlib import Path
import re
import struct
import tempfile

from PIL import Image


MAX_JSON = 1024 * 1024
MAX_PIXELS = 64 * 1024 * 1024
NAME = re.compile(r'[a-zA-Z][a-zA-Z0-9_-]{0,79}\Z')
COLOR = re.compile(r'[0-9a-fA-F]{6}\Z')
RESERVED = {'con', 'prn', 'aux', 'nul', *(f'com{i}' for i in range(1, 10)),
            *(f'lpt{i}' for i in range(1, 10))}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def integer(value, minimum, maximum):
    return type(value) is int and minimum <= value <= maximum


def safe_name(value):
    return (isinstance(value, str) and NAME.fullmatch(value) is not None
            and value.lower() not in RESERVED)


def read_json(file):
    def unique(pairs):
        result = {}
        for key, value in pairs:
            require(key not in result, f'{file}: chave JSON repetida: {key}')
            result[key] = value
        return result

    with file.open('rb') as stream:
        data = stream.read(MAX_JSON + 1)
    require(len(data) <= MAX_JSON, f'{file}: JSON excede 1 MiB')
    return json.loads(data.decode('utf-8-sig'), object_pairs_hook=unique)


def load_atlas(folder):
    atlas = read_json(folder / 'atlas.json')
    require(isinstance(atlas, dict), 'atlas deve ser um objeto')
    filename, size, palette, frames = (atlas.get(key) for key in
                                     ('file', 'size', 'palette', 'frames'))
    require(isinstance(filename, str) and filename.endswith('.png')
            and safe_name(filename[:-4]), 'nome PNG do atlas invalido')
    image_path = folder / filename
    require(image_path.resolve().parent == folder.resolve(), 'PNG fora da pasta do atlas')
    require(integer(size, 1, 512), 'size deve ser inteiro entre 1 e 512')
    require(isinstance(palette, list) and 1 <= len(palette) <= 15
            and all(isinstance(c, str) and COLOR.fullmatch(c) for c in palette),
            'palette deve conter de 1 a 15 cores RGB hexadecimais')
    palette = [c.lower() for c in palette]
    require(len(set(palette)) == len(palette), 'palette contem cores repetidas')
    require(isinstance(frames, list) and 1 <= len(frames) <= 4096,
            'frames deve conter de 1 a 4096 quadros')
    with Image.open(image_path) as source:
        require(source.format == 'PNG', 'folha deve ser PNG')
        require(source.width * source.height <= 16 * 1024 * 1024,
                'PNG excede 16M pixels')
        require(getattr(source, 'n_frames', 1) == 1, 'folha PNG deve ser estatica')
        image = source.convert('RGBA')
    colors = {tuple(bytes.fromhex(c)): i + 1 for i, c in enumerate(palette)}
    pixels = bytearray()
    for r, g, b, alpha in image.getdata():
        require(alpha in (0, 255), 'alfa do PNG deve ser binario (0 ou 255)')
        require(alpha == 0 or (r, g, b) in colors, 'PNG contem cor fora da palette')
        pixels.append(colors[(r, g, b)] if alpha else 0)
    indexed = Image.frombytes('P', image.size, bytes(pixels))
    tiles, seen = {}, set()
    for frame in frames:
        require(isinstance(frame, dict), 'quadro do atlas deve ser objeto')
        name, rect = frame.get('id'), frame.get('rect')
        require(safe_name(name), 'id de quadro invalido')
        require(name.lower() not in seen, f'id de quadro repetido: {name}')
        seen.add(name.lower())
        require(isinstance(rect, list) and len(rect) == 4
                and all(type(v) is int for v in rect), f'{name}: rect invalido')
        x, y, w, h = rect
        require(w == h == size and x >= 0 and y >= 0
                and x + w <= image.width and y + h <= image.height,
                f'{name}: rect fora da folha ou diferente de size')
        tiles[name] = indexed.crop((x, y, x + w, y + h))
    return size, palette, tiles


def load_profile(file, alias_file, tiles, size):
    profile = read_json(file)
    required = {'version', 'scale', 'background', 'loop', 'animations'}
    require(isinstance(profile, dict) and required <= profile.keys()
            and profile.keys() <= required | {'aliases'},
            'perfil exige version, scale, background, loop e animations; aliases e opcional')
    require(type(profile['version']) is int and profile['version'] == 1,
            'version deve ser 1')
    require(integer(profile['scale'], 1, 16), 'scale deve ser inteiro entre 1 e 16')
    require(isinstance(profile['background'], str) and COLOR.fullmatch(profile['background']),
            'background deve ser RGB hexadecimal de 6 digitos')
    require(integer(profile['loop'], 0, 65535), 'loop deve ser inteiro entre 0 e 65535')
    aliases = profile.get('aliases', {})
    require(isinstance(aliases, dict), 'aliases deve ser objeto')
    aliases = dict(aliases)
    if alias_file is not None:
        overrides = read_json(alias_file)
        require(isinstance(overrides, dict), '--aliases exige objeto nome logico -> id real')
        aliases.update(overrides)
    alias_names = set()
    for logical, real in aliases.items():
        require(safe_name(logical) and safe_name(real), 'alias ou alvo invalido')
        require(logical.lower() not in alias_names, f'alias repetido: {logical}')
        alias_names.add(logical.lower())
        require(real in tiles, f'alias {logical}: quadro inexistente: {real}')
        require(not any(logical.lower() == key.lower() for key in tiles) or logical == real,
                f'alias nao pode sombrear id real: {logical}')
    animations = profile['animations']
    require(isinstance(animations, dict) and 1 <= len(animations) <= 256,
            'animations deve conter de 1 a 256 animacoes')
    result, names, frame_count = {}, set(), 0
    for name, sequence in animations.items():
        require(safe_name(name), f'nome de animacao invalido: {name}')
        require(name.lower() not in names, f'nome de animacao repetido: {name}')
        names.add(name.lower())
        require(isinstance(sequence, list) and 1 <= len(sequence) <= 4096,
                f'{name}: sequencia deve conter de 1 a 4096 quadros')
        resolved = []
        for entry in sequence:
            require(isinstance(entry, list) and len(entry) == 2,
                    f'{name}: quadro deve ser [id, duracao_ms]')
            key, duration = entry
            require(safe_name(key), f'{name}: id invalido')
            key = aliases.get(key, key)
            require(key in tiles, f'{name}: quadro inexistente: {key}')
            require(integer(duration, 10, 655350) and duration % 10 == 0,
                    f'{name}: duracao deve ser inteira de 10 a 655350 ms, multipla de 10')
            resolved.append((key, duration))
        frame_count += len(resolved)
        result[name] = resolved
    require(frame_count <= 4096, 'perfil excede 4096 quadros no total')
    require(frame_count * (size * profile['scale']) ** 2 <= MAX_PIXELS,
            'perfil excede 64M pixels de animacao')
    return profile, result


def encode_gif(size, palette, tiles, sequence, scale, background, loop):
    """Mesmo LZW de grade.cjs: clear a cada 12 pixels mantem codigos de 5 bits."""
    side = size * scale
    word = lambda value: struct.pack('<H', value)
    table = bytes.fromhex(background + ''.join(palette)).ljust(48, b'\0')
    output = bytearray(b'GIF89a' + word(side) + word(side) + b'\xf3\0\0' + table)
    output.extend(b'!\xff\x0bNETSCAPE2.0\x03\x01' + word(loop) + b'\0')
    scaled = {}
    for key, duration in sequence:
        if key not in scaled:
            scaled[key] = tiles[key].resize((side, side), Image.Resampling.NEAREST).tobytes()
        output.extend(b'!\xf9\x04\x04' + word(duration // 10) + b'\0\0,\0\0\0\0'
                      + word(side) + word(side) + b'\0\x04')
        encoded = bytearray()
        accumulator = bits = 0

        def code(value):
            nonlocal accumulator, bits
            accumulator |= value << bits
            bits += 5
            while bits >= 8:
                encoded.append(accumulator & 255)
                accumulator >>= 8
                bits -= 8

        for index, pixel in enumerate(scaled[key]):
            if index % 12 == 0:
                code(16)
            code(pixel)
        code(17)
        if bits:
            encoded.append(accumulator)
        for offset in range(0, len(encoded), 255):
            block = encoded[offset:offset + 255]
            output.append(len(block))
            output.extend(block)
        output.append(0)
    output.append(59)
    return bytes(output)


def export(folder, profile_file, destination=None, force=False, alias_file=None):
    folder = Path(folder)
    destination = Path(destination) if destination is not None else folder
    size, palette, tiles = load_atlas(folder)
    profile, animations = load_profile(Path(profile_file), alias_file, tiles, size)
    outputs = [destination / (name + '.gif') for name in animations]
    for output in outputs:
        require(not output.is_symlink(), f'saida e link simbolico: {output}')
        require(not output.exists() or (force and output.is_file()),
                f'saida ja existe (use --force): {output}')
    # Valide e codifique tudo antes de criar qualquer arquivo de saida.
    payloads = [encode_gif(size, palette, tiles, sequence, profile['scale'],
                           profile['background'], profile['loop'])
                for sequence in animations.values()]
    destination.mkdir(parents=True, exist_ok=True)
    for output, payload in zip(outputs, payloads):
        if force:
            temp = None
            try:
                with tempfile.NamedTemporaryFile(dir=destination, delete=False) as stream:
                    temp = Path(stream.name)
                    stream.write(payload)
                temp.replace(output)
            finally:
                if temp is not None:
                    temp.unlink(missing_ok=True)
        else:
            with output.open('xb') as stream:
                stream.write(payload)
    return outputs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pasta', type=Path)
    parser.add_argument('perfil', type=Path)
    parser.add_argument('--saida', type=Path, help='pasta de destino (padrao: PASTA)')
    parser.add_argument('--aliases', type=Path, help='mapa JSON que sobrepoe aliases do perfil')
    parser.add_argument('--force', action='store_true', help='permitir substituir GIFs existentes')
    args = parser.parse_args()
    try:
        for output in export(args.pasta, args.perfil, args.saida, args.force, args.aliases):
            print(f'OK {output}')
    except (ValueError, OSError, Image.DecompressionBombError) as error:
        parser.exit(1, f'ERRO: {error}\n')


if __name__ == '__main__':
    main()
