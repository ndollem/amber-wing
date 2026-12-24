#!/usr/bin/env python3
"""Periksa apakah PNG benar-benar pixel art yang cocok dengan game.
Pakai: python3 tools/cek-pixel.py berkas.png [...]   (butuh Pillow)
Berkas harus ukuran asli (1 pixel gambar = 1 pixel game), bukan pratinjau yang diperbesar.
Tiga jenis: tokoh (paling besar 256x256), lapisan adegan (640x360, ada bagian tembus), latar (640x360, penuh).
Latar tidak diperiksa warnanya, karena langit dan kabut di game memang bercampur."""
import json, os, sys
from PIL import Image

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PALET = {tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for r in json.load(open(f'{AKAR}/docs/codex/palet.json')).values() for h in r}
MAKS = {'tokoh': 32, 'lapisan': 64}

def periksa(p):
    im = Image.open(p).convert('RGBA'); w, h = im.size; px = im.load(); salah = []
    adegan = (w, h) == (640, 360)
    if not adegan and (w > 256 or h > 256): salah.append(f'ukuran {w}x{h}: adegan harus 640x360, tokoh paling besar 256x256')
    isi = [(x, y) for y in range(h) for x in range(w) if px[x, y][3]]
    if not isi: return ['gambar kosong']
    semi = sum(px[c][3] < 255 for c in isi)
    if semi: salah.append(f'{semi} pixel setengah tembus: alpha hanya boleh 0 atau 255')
    latar = adegan and len(isi) == w * h
    warna = {px[c][:3] for c in isi}; batas = MAKS['lapisan' if adegan else 'tokoh']
    if not latar and len(warna) > batas: salah.append(f'{len(warna)} warna, batasnya {batas}')
    asing = warna - PALET
    if asing and not latar: salah.append(f'{len(asing)} warna di luar palet, misalnya ' + ', '.join('#%02x%02x%02x' % c for c in sorted(asing)[:5]))
    # gambar yang diperbesar: semua blok 2x2 seragam
    if w % 2 == 0 and h % 2 == 0 and all(px[x, y] == px[x + 1, y] == px[x, y + 1] == px[x + 1, y + 1] for y in range(0, h, 2) for x in range(0, w, 2)):
        salah.append('gambar ini hasil perbesaran, kirim ukuran aslinya')
    # pixel yatim: tidak punya tetangga sewarna. Banyak = kotor, ciri hasil pengecilan otomatis.
    if not latar:
        t = [(a, b) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]
        y_ = sum(not any(0 <= x + a < w and 0 <= y + b < h and px[x + a, y + b] == px[x, y] for a, b in t) for x, y in isi)
        if y_ > len(isi) * 0.02: salah.append(f'{y_} pixel yatim ({100 * y_ / len(isi):.1f}%), batasnya 2%: bersihkan per pixel')
    return salah

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    gagal = 0
    for p in sys.argv[1:]:
        s = periksa(p); gagal += bool(s)
        print(('GAGAL ' if s else 'OK    ') + p); [print('      -', x) for x in s]
    sys.exit(bool(gagal))
