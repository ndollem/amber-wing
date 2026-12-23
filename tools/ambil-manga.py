#!/usr/bin/env python3
"""Ambil bahan cutscene manga yang sudah `siap` ke game: python3 tools/ambil-manga.py [--dari REF] [--ke public/manga] [--tajam] [--uji 1.1-buka ...]
Membaca manga/daftar-cutscene.json dari branch sesi manga, tanpa mengubah apa pun di sana. Jalankan sebelum `npm run build`.
- Hanya cutscene yang `siap` yang gambar dan suaranya ikut. Daftarnya disalin apa adanya; game memutuskan dari `siap`.
- Gambar menjadi WebP kualitas 92 (--tajam = lossless, kira-kira empat kali lebih besar). Jalur berkas tetap, hanya .png menjadi .webp.
- --uji: untuk menguji pemutar. Lembar atau suara yang belum ada diganti tiruan, dan adegannya ditandai siap. Pakai hanya dengan --ke dist/manga, jangan diterbitkan."""
import argparse, io, json, math, os, shutil, subprocess, sys
from PIL import Image, ImageDraw

p = argparse.ArgumentParser(); p.add_argument('--dari', default='origin/claude/dazzling-ritchie-0w5tpo'); p.add_argument('--ke', default='public/manga'); p.add_argument('--tajam', action='store_true'); p.add_argument('--uji', nargs='*', default=[]); a = p.parse_args()
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ke = os.path.join(root, a.ke)
if a.uji and os.path.normpath(a.ke).split(os.sep)[0] == 'public': sys.exit('--uji tidak boleh masuk ke public/: pakai --ke dist/manga')
def baca(f):
    r = subprocess.run(['git', 'show', f'{a.dari}:{f}'], cwd=root, capture_output=True); return r.stdout if r.returncode == 0 else None
d = json.loads(baca('manga/daftar-cutscene.json') or sys.exit(f'tidak ada daftar di {a.dari}'))
assert d['versi'] == 1, f"versi daftar {d['versi']} belum dikenal; samakan dulu src/story/manga-kamera.ts"

def tiruan(f):  # lembar tiruan: panel sesuai rancangan, dengan kodenya
    im = Image.new('RGB', (1536, 1024), '#fff6e6'); g = ImageDraw.Draw(im); warna = ['#7a68a2', '#c98a35', '#93303f', '#2f6f94', '#a3a352', '#b9602f']; n = 0
    for c in d['cutscene'].values():
        for q in c['panel']:
            if q.get('gambar') is None or c['gambar'][q['gambar']]['berkas'] != f: continue
            t = [(x * 15.36, y * 10.24) for x, y in q['bentuk']]; g.polygon(t, fill=warna[n % 6], outline='#1c1e39', width=5); x, y, w, h = q['kotak']; g.text(((x + w / 2) * 15.36, (y + h / 2) * 10.24), f"{q['kode']}\nTIRUAN", fill='#fff6e6', anchor='mm', font_size=44, align='center'); n += 1
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()

shutil.rmtree(ke, ignore_errors=True); os.makedirs(ke); jumlah = berat = 0; sudah = set()
for nama, c in d['cutscene'].items():
    uji = nama in a.uji
    if not (c['siap'] or uji): continue
    for i, x in enumerate(c['gambar'] + c['audio']):
        f = x['berkas']; keluar = os.path.join(ke, os.path.relpath(f, 'manga')); os.makedirs(os.path.dirname(keluar), exist_ok=True)
        if f in sudah: continue
        isi = baca(f)
        if isi is None and not uji: sys.exit(f'{nama} ditandai siap, tetapi {f} tidak ada. Minta sesi manga menjalankan tools/daftar.py lagi')
        if f.endswith('.png'):
            keluar = keluar[:-4] + '.webp'; Image.open(io.BytesIO(isi or tiruan(f))).convert('RGB').save(keluar, 'WEBP', method=6, **({'lossless': True} if a.tajam else {'quality': 92}))
        elif isi: open(keluar, 'wb').write(isi)
        else:  # suara tiruan: nada pendek tiap pergantian panel, supaya ketepatan waktunya bisa didengar
            akhir = c['audio'][c['audio'].index(x) + 1]['mulai'] - 1.1 if x is not c['audio'][-1] else c['lama']; lama = akhir - x['mulai']; beat = '+'.join(f"between(t,{q['mulai'] - x['mulai']:.2f},{q['mulai'] - x['mulai'] + .12:.2f})" for q in c['panel'] if x['mulai'] <= q['mulai'] < akhir) or '0'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f"aevalsrc='0.25*sin(2*PI*660*t)*({beat})':d={lama:.2f}:s=22050", '-b:a', '48k', keluar], check=True)
        sudah.add(f); jumlah += 1; berat += os.path.getsize(keluar)
    if uji: c['siap'] = True
json.dump(d, open(os.path.join(ke, 'daftar-cutscene.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
siap = [k for k, c in d['cutscene'].items() if c['siap']]
print(f"siap: {', '.join(siap) or 'belum ada, game memakai teks'}. {jumlah} berkas, {berat / 1e6:.1f} MB ke {a.ke}")
