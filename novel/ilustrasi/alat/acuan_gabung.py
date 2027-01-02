#!/usr/bin/env python3
"""Menggabungkan gambar acuan yang sudah ada, karena CX menerima paling banyak lima acuan untuk satu gambar.
Potongannya diambil dari branch codex/manga pada ukuran asli, tanpa digambar ulang dan tanpa tulisan.
  git fetch origin codex/manga && python3 novel/ilustrasi/alat/acuan_gabung.py"""
import io, os, subprocess
from PIL import Image, ImageChops, ImageDraw
AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')
KE = os.path.join(AKAR, 'manga/novel/acuan-gabungan')
KREM = (255, 246, 228)

def buka(p):
    r = subprocess.run(['git', '-C', AKAR, 'show', 'origin/codex/manga:manga/' + p + '.png'], capture_output=True, check=True)
    return Image.open(io.BytesIO(r.stdout)).convert('RGB')
def p(f, *k): return buka(f).crop(k) if k else buka(f)
def kanvas(w, h): return Image.new('RGB', (w, h), KREM)
def jajar(*g, sela=36):
    """berdampingan, rata atas"""
    o = kanvas(sum(a.width for a in g) + sela * (len(g) + 1), max(a.height for a in g) + 2 * sela); x = sela
    for a in g: o.paste(a, (x, sela)); x += a.width + sela
    return o
def susun(*g, sela=24):
    """bertumpuk, rata kiri"""
    o = kanvas(max(a.width for a in g), sum(a.height for a in g) + sela * (len(g) - 1)); y = 0
    for a in g: o.paste(a, (0, y)); y += a.height + sela
    return o
def simpan(nama, a):
    os.makedirs(KE, exist_ok=True); a.quantize(256, dither=0).save(os.path.join(KE, nama + '.png'), optimize=True); print(nama, a.size)

BAYU, F5 = 'desain/bayu', 'desain/fase-5'
simpan('06-togar-dan-topi', jajar(p('desain/togar', 0, 0, 760, 1024), susun(p('desain/togar', 765, 40, 1536, 450), p('desain/gilang', 680, 0, 1451, 478))))
simpan('09-rosa-dan-mateo', jajar(p('desain/leyla-rosa', 705, 0, 1536, 1024), p('desain/mateo-hana-solheim', 0, 0, 556, 1024)))
# Penjaga: lima potongan lembar laguna di atas, enam sikap di bawah
kaca = p('acuan/laguna/sosok-kaca'); j = buka('acuan/fase-5/penjaga'); baris = kanvas(kaca.width, 512)
for i in range(6):
    c, b = i % 2, i // 2; s = j.crop((c * 768, b * 512, c * 768 + 768, b * 512 + 512)); k = ImageChops.difference(s, Image.new('RGB', s.size, s.getpixel((2, 2)))).getbbox()
    s = s.crop((k[0], 0, k[2], 512)); baris.paste(s, (i * 342 + (342 - s.width) // 2, 0))
simpan('penjaga', susun(kaca, baris, sela=30))
# gambar 11: enam orang dalam tiga lembar
simpan('11-marsekal-dan-raka', jajar(p('desain/wulan-marsekal', 765, 0, 1440, 1024), p('desain/fase-6-raka', 20, 0, 890, 1024), p('desain/fase-6-raka', 930, 715, 1520, 925)))
kepala = p(BAYU, 30, 0, 920, 176); badan = p(F5, 30, 190, 840, 1024)
simpan('11-bayu-dan-cole', jajar(susun(kepala, badan, sela=40), p('desain/zainab-cole', 745, 0, 1536, 1024)))
simpan('11-hana-dan-sekar', jajar(p('desain/mateo-hana-solheim', 556, 0, 1020, 1024), p('desain/sekar', 60, 0, 1536, 1024)))
# gambar 14: Ibu, dan wajah Bayu tanpa kacamata
h = buka('fase-6/6.5-akhir-siap/halaman-hijau'); m = Image.new('L', h.size); ImageDraw.Draw(m).polygon([(762, 345), (1110, 345), (1008, 738), (645, 738)], fill=255)
w = kanvas(*h.size); w.paste(h, (0, 0), m)
simpan('14-ibu-dan-wajah-bayu', jajar(p('desain/fase-6-ibu', 0, 0, 945, 1024), w.crop((640, 340, 1115, 742))))
simpan('15-wajah-bayu-dan-cole', jajar(p('desain/fase-6-ibu', 625, 0, 945, 1024), p(F5, 1135, 0, 1425, 680)))
