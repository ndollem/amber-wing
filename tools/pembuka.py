#!/usr/bin/env python3
"""Susun gambar layar pembuka dari potret mentah. Dipanggil tools/pembuka.cjs: python3 tools/pembuka.py <folder potret>
Hasil di src/pembuka/: langit, jauh, dekat (lapisan pemandangan), pipit (lajur bingkai), jejak, kilau dan bentuknya, bintang, dan gerak.css. Semuanya tanpa kompresi yang merusak pixel."""
import io, json, os, sys
import numpy as np
from PIL import Image
AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); KE = os.path.join(AKAR, 'src/pembuka'); D = sys.argv[1]
W, H = 1152, 360
buka = lambda n: np.array(Image.open(os.path.join(D, n + '.png')).convert('RGB')).astype(int)
jumlah = 0
def simpan(nama, a, **k):
    global jumlah
    f = os.path.join(KE, nama); Image.fromarray(a.astype('uint8')).save(f, 'WEBP', lossless=True, quality=100, method=6, exact=False, **k); jumlah += os.path.getsize(f); print(f'{nama:14}{a.shape[1]}x{a.shape[0]}  {os.path.getsize(f) / 1024:.1f} KB')
def tembus(a):
    """magenta = kosong"""
    isi = ~((a == [255, 0, 255]).all(2)); return np.dstack([np.where(isi[..., None], a, 0), isi * 255])

# --- pemandangan: tiga lapisan yang kalau diam sama persis dengan bingkai pertama layar judul
JAUH_SAMPAI, DEKAT_DARI, LANGIT_SAMPAI = 276, 176, 214
langit = buka('langit')[:LANGIT_SAMPAI]; jauh = tembus(buka('jauh'))[:JAUH_SAMPAI]; dekat = tembus(buka('dekat'))[DEKAT_DARI:]
# yang selalu tertutup lapisan dekat tidak perlu disimpan, kecuali pinggirannya yang tersingkap saat bergeser
geser = 44; tutup = np.zeros((H, W), bool); tutup[DEKAT_DARI:] = dekat[..., 3] > 0; dalam = tutup.copy()
for i in range(1, geser + 1): dalam[i:] &= tutup[:-i]; dalam[:i] = False
jauh[dalam[:JAUH_SAMPAI]] = 0
susun = np.zeros((H, W, 3), int); susun[:LANGIT_SAMPAI] = langit
for l, y in ((jauh, 0), (dekat, DEKAT_DARI)): b = susun[y:y + l.shape[0]]; m = l[..., 3] > 0; b[m] = l[..., :3][m]
beda = int((susun != buka('utuh')).any(2).sum()); print('pixel yang berbeda dari layar judul:', beda); assert beda < 200, 'lapisannya tidak menyusun kembali layar judul'
for y, x in zip(*np.nonzero((susun != buka('utuh')).any(2))): # sisa beberapa pixel di batas potongan
    l, a = (dekat, DEKAT_DARI) if y >= DEKAT_DARI else (jauh, 0); l[y - a, x] = [*buka('utuh')[y, x], 255]
simpan('langit.webp', langit); simpan('jauh.webp', jauh); simpan('dekat.webp', dekat)

# --- Pipit: tiap bingkai dipotong ke sel yang sama besar, dengan titik pusat di tengah sel
jalur = json.load(open(os.path.join(D, 'jalur.json'))); N = len(jalur); bingkai = []
for i in range(N):
    t, g = buka(f'terang-{i}'), buka(f'gelap-{i}'); al = 255 - (t - g).max(2); al[al < 24] = 0
    w = np.where(al[..., None] > 0, np.minimum(255, g * 255 // np.maximum(al, 1)[..., None]), 0); bingkai.append(np.dstack([w, al]))
X = Y = 0 # potretnya sudah memusatkan Pipit di tengah gambar
for b in bingkai: ys, xs = np.nonzero(b[..., 3]); X = max(X, W // 2 - xs.min(), xs.max() - W // 2 + 1); Y = max(Y, H // 2 - ys.min(), ys.max() - H // 2 + 1)
X, Y = int(X), int(Y); SW, SH = 2 * X, 2 * Y; sel = [b[H // 2 - Y:H // 2 + Y, W // 2 - X:W // 2 + X] for b in bingkai]
KOL = 8; BAR = -(-N // KOL); lajur = np.vstack([np.hstack([sel[r * KOL + k] if r * KOL + k < N else sel[0] * 0 for k in range(KOL)]) for r in range(BAR)]) # kisi, bukan satu lajur panjang: lapisan yang terlalu lebar tidak digambar browser selama dunianya dihitung
simpan('pipit.webp', lajur); print('sel', SW, SH, 'bingkai', N)

# --- jejak emas di belakang knalpot: menipis bersama jarak, butirannya jarang di ujung yang tua
bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
ekor = np.array([j['ekor'] for j in jalur]); jauhnya = np.array([j['jauh'] for j in jalur]); s = np.linspace(0, N - 1, 4000); tx, ty, td = (np.interp(s, range(N), v) for v in (ekor[:, 0], ekor[:, 1], jauhnya))
jejak = np.zeros((H, W, 4), int); pola = np.tile(bayer, (H // 4, W // 4))
for warna, tebal, padat in (((255, 121, 11), 900, 0.5), ((255, 202, 10), 520, 0.85), ((255, 241, 203), 200, 1.2)):
    for x, y, d in zip(tx, ty, td):
        r = max(0.55 if tebal < 100 else 0, tebal / d * 0.5); xi = int(x)
        if not 0 <= xi < W or r <= 0: continue
        for yy in range(int(round(y - r)), int(round(y + r)) + 1):
            if 0 <= yy < H and pola[yy, xi] < padat * (1 - 0.5 * abs(yy - y) / (r + 0.5)): jejak[yy, xi] = [*warna, 255]
jy = np.nonzero(jejak[..., 3].any(1))[0]; JY0, JY1 = int(jy[0]) // 4 * 4, int(jy[-1]) + 1; simpan('jejak.webp', jejak[JY0:JY1])

# --- kilau emas: bentuk muka huruf dan sayap (tanpa garis tepi), dan pita miring yang menyapunya
L = np.array(Image.open(os.path.join(AKAR, 'src/logo/mendatar.webp')).convert('RGBA').resize((605, 177), Image.BOX)).astype(int)
muka = (L[..., 3] > 200) & (L[..., 0] > 150); simpan('kilau-bentuk.webp', np.dstack([np.full((*muka.shape, 3), 255), muka * 255]))
ph, pw, condong = 36, 56, 20; pita = np.zeros((ph, pw, 4), int)
for y in range(ph):
    x = round((1 - y / (ph - 1)) * condong) + 2
    for a, b, k in ((0, 3, (255, 214, 102, 150)), (3, 13, (255, 250, 228, 245)), (13, 17, (255, 226, 140, 190)), (21, 24, (255, 244, 205, 210))): pita[y, x + a:x + b] = k
simpan('kilau.webp', pita)
# bintang kecil empat sudut, lima bingkai
bt = np.zeros((15, 75, 4), int)
for f, r in enumerate((1, 4, 7, 4, 1)):
    for y in range(-7, 8):
        for x in range(-7, 8):
            a, b = abs(x), abs(y)
            if (min(a, b) == 0 and a + b <= r) or a + b <= r // 3: bt[y + 7, f * 15 + x + 7] = (255, 250, 228, 255) if a + b <= r // 2 + 1 else (255, 202, 10, 255)
simpan('bintang.webp', bt)

# --- gerak: lintasan Pipit dan penyingkap jejaknya, dalam persen ukuran elemennya sendiri, supaya sama di semua ukuran layar
p = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')
kaki = lambda i: p(i / (N - 1) * 100)
pipit = ''.join(f"{kaki(i)}%{{transform:translate({p((j['pusat'][0] - X) / SW * 100)}%,{p((j['pusat'][1] - Y) / SH * 100)}%)}}" for i, j in enumerate(jalur))
mundur = np.maximum.accumulate(np.clip(ekor[:, 0], 0, W)) / W * 100
buka_ = ''.join(f'{kaki(i)}%{{transform:translateX({p(v * 2 - 100)}%)}}' for i, v in enumerate(mundur)); isi = ''.join(f'{kaki(i)}%{{transform:translateX({p(50 - v)}%)}}' for i, v in enumerate(mundur))
bingkai_ = ''.join(f"{p(max(0, (i - 0.5) / (N - 1) * 100))}%{{transform:translate({p(-(i % KOL) * 100 / KOL)}%,{p(-(i // KOL) * 100 / BAR)}%)}}" for i in range(N)) + f'100%{{transform:translate({p(-((N - 1) % KOL) * 100 / KOL)}%,{p(-((N - 1) // KOL) * 100 / BAR)}%)}}'
ux, uy = (jalur[-1]['pusat'][k] for k in (0, 1))
open(os.path.join(KE, 'gerak.css'), 'w').write(f"""/* dibuat tools/pembuka.py, jangan disunting. Ukuran dalam persen adegan {W}x{H} */
.pb-langit{{top:0;height:{p(LANGIT_SAMPAI / H * 100)}%}}.pb-jauh{{top:0;height:{p(JAUH_SAMPAI / H * 100)}%}}.pb-dekat{{top:{p(DEKAT_DARI / H * 100)}%;height:{p((H - DEKAT_DARI) / H * 100)}%}}
.pb-pipit{{width:{p(SW / W * 100)}%;height:{p(SH / H * 100)}%}}.pb-pipit img{{width:{KOL * 100}%}}
.pb-jejak{{top:{p(JY0 / H * 100)}%;height:{p((JY1 - JY0) / H * 100)}%}}
.pb-adegan .pb-hilang{{left:{p(ux / W * 100)}%;top:{p(uy / H * 100)}%}}
@keyframes pb-pipit{{{pipit}}}
@keyframes pb-bingkai{{{bingkai_}}}
@keyframes pb-singkap{{{buka_}}}
@keyframes pb-isi{{{isi}}}
""")
print(f'jumlah {jumlah / 1024:.0f} KB')
