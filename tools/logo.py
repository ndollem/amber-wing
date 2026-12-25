#!/usr/bin/env python3
"""Siapkan logo resmi untuk game: python3 tools/logo.py [--dari REF]
Sumbernya manga/logo/resmi/ di branch codex/manga, dibaca langsung dari git. Bentuk dan warna logonya tidak diubah; yang ditambahkan hanya garis tepi biru malam di belakangnya.
Hasil: src/logo/ (dipakai game) dan android/ikon/ (disimpan untuk aplikasi nanti)."""
import io, os, subprocess, sys
from PIL import Image, ImageChops, ImageFilter
REF = sys.argv[sys.argv.index('--dari') + 1] if '--dari' in sys.argv else '90cbfc0'
AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); NAVY = (5, 13, 46)
baca = lambda f: subprocess.check_output(['git', 'show', f'{REF}:manga/logo/resmi/{f}'], cwd=AKAR)
tulis = lambda f, isi: open(os.path.join(AKAR, f), 'wb').write(isi)

def bertepi(berkas, keluar, tepi, jatuh, lebar=None):
    """potong ruang kosongnya, beri garis tepi setebal `tepi` dan bayangan turun sejauh `jatuh` pixel sumber"""
    a = Image.open(io.BytesIO(baca(berkas))).convert('RGBA'); al = a.getchannel('A').point(lambda p: p if p > 20 else 0); a.putalpha(al) # kabut nyaris tembus di sekitar logo dibuang
    kotak = al.getbbox(); p = tepi + jatuh + 2; a = a.crop(kotak); w, h = a.size
    isi = Image.new('L', (w + p * 2, h + p * 2)); isi.paste(a.getchannel('A').point(lambda v: 255 if v > 110 else 0), (p, p))
    garis = isi.filter(ImageFilter.MaxFilter(tepi * 2 + 1)); bayang = garis
    for i in range(1, jatuh + 1): bayang = ImageChops.lighter(bayang, ImageChops.offset(garis, 0, i))
    o = Image.new('RGBA', isi.size, NAVY + (0,)); o.putalpha(bayang); atas = Image.new('RGBA', isi.size); atas.paste(a, (p, p)); o = Image.alpha_composite(o, atas)
    if lebar: o = o.resize((lebar, round(o.height * lebar / o.width)), Image.LANCZOS)
    o.save(os.path.join(AKAR, keluar), 'WEBP', quality=94, method=6, alpha_quality=100); print(keluar, o.size, os.path.getsize(os.path.join(AKAR, keluar)) // 1024, 'KB')

bertepi('logo-final-mendatar.png', 'src/logo/mendatar.webp', 9, 6)
bertepi('logo-final-lambang.png', 'src/logo/lambang.webp', 22, 12, 640)
for f, k in (('favicon.svg', 'ikon.svg'), ('favicon-32.png', 'ikon-32.png'), ('aplikasi-180.png', 'ikon-180.png')): tulis(f'src/logo/{k}', baca(f'paket/ikon/{f}'))
for f in ('aplikasi-512.png', 'android-foreground.png', 'android-foreground.svg', 'android-monochrome.png', 'android-monochrome.svg', 'maskable-192.png', 'maskable-512.png'): tulis(f'android/ikon/{f}', baca(f'paket/ikon/{f}'))
