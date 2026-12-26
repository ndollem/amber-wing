#!/usr/bin/env python3
"""Halaman manga dinamis untuk CX: teks, tata letak, dan sketsa bernomor. Dipakai halaman.py di folder misi.
Bentuk panel dalam persen halaman 1536 x 1024."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, f'{AKAR}/manga/gerak')
import jalur as j
W, H = 1536, 1024

GAYA = '''STYLE: authentic pixel art in exactly the drawing style of the attached manga page: crisp fine square pixels about 2 image pixels wide, hard edges, no blur, 3 to 4 flat tones per material, dithering only in large areas, dark navy outlines, warm hand-drawn faces with natural proportions.

PAGE: one landscape manga page, 1536x1024. Follow the attached layout image exactly: panels of very different size, slanted borders, one round panel. Dark navy border lines, cream gutters. No grid, no equal boxes. No speech bubbles, no sound effects, no numbers, no lettering{huruf}.

CAMERA: every panel states its camera. Obey it literally. Strong foreshortening, wide lenses close to the subject, tilted horizons, big shapes cut by the border in the foreground, a clear middle and a deep background. No two neighbouring panels share an angle. Never straighten a shot to eye level, never line people up in plain profile.
FACES: every face is in the middle of a feeling: eyebrows, eyes, mouth and hands say the same thing, slightly uneven. A neutral or posing face is a mistake.
SAFE FOR ZOOM: everything named under a panel is really there, clear, and inside its inner three quarters. A BREAKOUT is one continuous body drawn in front of the border, spilling over the gutter as described; it never covers a face in another panel.
Every hand has four fingers and one thumb. Never a blue sky, never green trees.'''

# dipakai kalau halamannya punya 'gerak': True. Pelajaran dari 1.1, 1.2, dan adegan Gilang: potongan yang bergerak hanya bersih kalau gambarnya disiapkan untuk itu
GERAK = '''BUILT TO MOVE: this page will be animated. In every panel the line MOVES names the things that will be cut out and moved one by one. For each of them:
- one complete shape with an unbroken dark outline; nothing crosses it and it does not melt into its neighbour; a clear gap around it unless the text says it touches something.
- PLAIN BEHIND: directly behind it lies only a calm surface (sky, haze, blank wall, smooth cloth, dark shadow). No bars, tiles, planks, windows or lettering passing behind it.
- a limb is drawn as a whole: hand, wrist and forearm up to the elbow, or up to the panel border where the text says so. It belongs to a visible body and bends the right way.
- what is held is really held: fingers close around it on both sides. What is about to be touched is drawn one finger's width BEFORE the touch.
- smoke, steam, hair, straps and cloth end in free tips over a plain background.'''

def garis(kiri, kanan): return lambda x: kiri + (kanan - kiri) * (x - 2) / 96
def baris(atas, bawah, sekat, kiri=(2, 2), kanan=(98, 98), sela=1.7):
    """satu baris panel di antara dua garis miring. sekat = [(x di atas, x di bawah)]"""
    q = [kiri] + [(a + s, b + s) for a, b in sekat for s in (0,)] + [kanan]; out = []
    for n, ((a, b), (c, d)) in enumerate(zip(q, q[1:])):
        a, b = (a, b) if n == 0 else (a + sela / 2, b + sela / 2); c, d = (c, d) if n == len(q) - 2 else (c - sela / 2, d - sela / 2)
        out.append([(a, round(atas(a), 1)), (c, round(atas(c), 1)), (d, round(bawah(d), 1)), (b, round(bawah(b), 1))])
    return out
def bulat(x, y, r): return dict(bulat=(x, y, r))

def teks(jalan, nama, h, urutan):
    def letak(b): q = [((x + 768) / 15.36, (y + 512) / 10.24) for x, y in j.titik(b)]; x, y = (sum(z) / len(z) for z in zip(*q)); return f"{'left' if x < 36 else 'right' if x > 64 else 'centre'}, {'top' if y < 36 else 'bottom' if y > 66 else 'middle'}"
    jm = len(h['panel']); ac = [*h['acuan'], f'{jalan}/tata-letak-{nama}.png : bentuk dan letak panelnya. Warna abunya cuma tempat gambar.']
    return f'''Amber Wing, {h['misi']}: {urutan}, "{h['judul']}", {jm} panel dalam satu halaman manga.

Buat SATU gambar dengan alat pembuat gambar (image generation) bawaanmu, bukan lewat kode. Kalau alat itu tidak tersedia, berhenti dan katakan.
CEK DULU: kalau {jalan}/halaman-{nama}.png sudah ada di branch codex/manga dan aku tidak meminta perbaikan, berhenti.

GAMBAR ACUAN (sertakan semua, jangan dibuat ulang):
{chr(10).join('- ' + a for a in ac)}

PROMPT GAMBAR:
"""
{GAYA.format(huruf=h.get('huruf', ''))}{chr(10) * 2 + GERAK if h.get('gerak') else ''}

{chr(10).join('- ' + f for f in h['fakta'])}

MOOD OF THIS PAGE: {h['suasana']}

{(chr(10) * 2).join(f"PANEL {i} ({letak(p[0])}, {'round panel' if isinstance(p[0], dict) else 'slanted panel'}). {p[2]}" for i, p in enumerate(h['panel'], 1))}
"""

HEMAT: satu kali pembuatan, tanpa variasi. Setelah jadi, periksa: jumlah panel {jm}, bentuk miringnya mengikuti tata letak, kamera tiap panel sesuai, benda yang disebut ada, wajahnya berekspresi.
Ulangi SATU kali saja, dan hanya kalau {h['ulang']} Kekurangan lain cukup sebutkan. Kalau membuat ulang, push KEDUA versinya: yang lama dengan akhiran -versi-1.png.
SIMPAN hasil asli tanpa diperkecil ke {jalan}/halaman-{nama}.png, commit dan push ke codex/manga. Jangan mengubah berkas lain, jangan membuat pull request.
'''

def buat(folder, halaman):
    jalan = os.path.relpath(folder, AKAR)
    try: F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s); F(20)
    except OSError: F = lambda s: ImageFont.load_default(s)
    for no, (nama, h) in enumerate(halaman.items(), 1):
        a = Image.new('RGB', (W, H), '#fff6e6'); s = a.copy(); d, e = ImageDraw.Draw(a), ImageDraw.Draw(s); luas = []
        for b, cat, _ in h['panel']: luas.append(j.muat(j.titik(b))[0])
        for i, (b, cat, _) in enumerate(h['panel']):
            q = [(x + W / 2, y + H / 2) for x, y in j.titik(b)]
            for g, w in ((d, '#b9b6c4'), (e, '#ffd766' if luas[i] == max(luas) else ('#8fb7c9', '#a99bc9')[i % 2])): g.polygon(q, fill=w); g.line(q + q[:2], fill='#1c1e39', width=6, joint='curve')
            x, y = sum(z for z, _ in q) / len(q), sum(z for _, z in q) / len(q); e.text((x, y - 34), str(i + 1), font=F(46), fill='#1c1e39', anchor='mm'); e.multiline_text((x, y + 34), f'{cat}\n[HP {round(luas[i])} px]', font=F(17), fill='#1c1e39', anchor='mm', align='center')
        a.save(f'{folder}/tata-letak-{nama}.png'); s.save(f'{folder}/sketsa-{nama}.png'); t = teks(jalan, nama, h, f'halaman {no} dari {len(halaman)}'); open(f'{folder}/halaman-{nama}-prompt.txt', 'w').write(t); print(nama, len(h['panel']), 'panel', [round(x) for x in luas], len(t), 'huruf')

def kirim(folder, hal, judul):
    """KIRIM-KE-CX.txt: pengantar, urutan gambar, dan aturan hemat"""
    R = os.path.relpath(folder, AKAR); k = list(hal); n = [f'GAMBAR {i}, setelah aku menulis "lanjut": {R}/halaman-{q}-prompt.txt -> {R}/halaman-{q}.png' for i, q in enumerate(k, 1)][1:]
    open(f'{folder}/KIRIM-KE-CX.txt', 'w').write(f'''Amber Wing, {judul}: {len(hal)} halaman manga dinamis, {sum(len(h['panel']) for h in hal.values())} panel.

BRANCH: codex/manga. Gabungkan dulu perubahan terbaru dari claude/dazzling-ritchie-0w5tpo.
Kalau push ditolak karena sesi lain sudah lebih dulu, gabungkan origin/codex/manga lalu push lagi. Jangan force push. Jangan menyentuh folder misi lain.

GAMBAR 1, kerjakan ini saja: {R}/halaman-{k[0]}-prompt.txt -> {R}/halaman-{k[0]}.png
Lalu BERHENTI dan tunjukkan gambarnya. Tunggu penilaianku.

Gambar berikutnya satu per satu, dan berhenti lagi sesudah tiap gambar:
{chr(10).join(n)}

ATURAN
- Jangan buang token untuk membuat gambar yang sudah ada sumber atau acuannya. Semua tokoh dan pesawat sudah punya acuan: pakai, jangan dibuat ulang.
- Satu gambar satu kali pembuatan, tanpa variasi. Aturan mengulang ada di tiap berkas.
- Baca hanya berkas ini, berkas prompt gambar yang dikerjakan, dan gambar acuannya.
''')
