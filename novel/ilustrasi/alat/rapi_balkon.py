#!/usr/bin/env python3
"""Menghapus sayap berlebih di gambar balkon dari CX (plat-03-balkon.png, 02b7fe2), tanpa CX.
Bekasnya diisi potongan damar dari gambar yang sama: kotak kecil yang disambung di jalur paling samar.
Garis sisi badan diteruskan sampai sudut mulut udara. Di luar daerah itu tidak ada piksel yang berubah.
  python3 rapi_balkon.py asli.png hasil.png"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
A = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); H, W = A.shape[:2]
def poli(*g):
    m = Image.new('L', (W, H)); d = ImageDraw.Draw(m)
    for p in g: d.polygon([tuple(q) for q in p], fill=1)
    return np.asarray(m) > 0
# garis sisi badan: y -> x tepi kanan badan
SY, SX = [772, 830, 880, 940, 1000, 1050, 1076, 1088, 1095, 1101], [621.5, 617.5, 615.5, 613.5, 612.5, 612, 611.5, 610.6, 609, 606]
sisi = [(np.interp(y, SY, SX) - 1, y) for y in range(774, 1093, 3)]
lubang = poli(sisi + [(612, 1092), (612, 1100), (611, 1107), (616, 1106), (624, 1099), (636, 1094), (670, 1092), (700, 1097), (740, 1104), (770, 1109), (778, 1107), (779, 1101), (786, 1099), (786, 1025), (766, 996), (728, 934), (706, 893), (680, 850), (652, 806), (629, 774)])
sumber = poli([(700, 745), (925, 575), (868, 850), (838, 975), (806, 1080), (794, 1085), (793, 1020), (770, 984), (712, 888), (660, 805), (643, 780)], [(705, 425), (975, 345), (962, 440), (935, 468), (690, 522)])
sumber &= ~nd.binary_dilation(lubang, iterations=2)
B, O = 44, 16; r = np.random.default_rng(5)
# warna rata yang halus sebagai penuntun, dari damar di sekeliling lubang
kenal = poli([(629, 772), (700, 745), (868, 850), (838, 975), (806, 1085), (786, 1100), (760, 1128), (700, 1130), (625, 1125), (616, 1108)]) & ~nd.binary_dilation(lubang, iterations=2)
def halus(a, m, s): w = nd.gaussian_filter(m.astype(float), s) + 1e-9; return np.stack([nd.gaussian_filter(a[..., c] * m, s) / w for c in range(3)], -1)
G = halus(A, kenal, 26); R = np.stack([nd.gaussian_filter(A[..., c], 5) for c in range(3)], -1)
pos = np.argwhere(nd.minimum_filter(sumber.astype(np.uint8), size=B, origin=-(B // 2))[:H - B, :W - B] > 0); pos = pos[((pos % 2) == 0).all(1)]; print('potongan sumber', len(pos))
def ambil(a): return np.stack([a[y:y + B, x:x + B] for y, x in pos])
PA, PR = ambil(A).astype(np.float32), ambil(R).astype(np.float32)
hasil = A.copy(); isi = ~lubang & kenal  # piksel yang sudah boleh jadi sambungan
ys, xs = np.where(lubang); pakai = np.zeros(len(pos))
def jalur(e):
    """jalur sambungan paling samar, dari atas ke bawah"""
    c = e.copy()
    for i in range(1, len(c)): c[i] += nd.minimum_filter1d(c[i - 1], 3, mode='nearest')
    j = [int(c[-1].argmin())]
    for i in range(len(c) - 2, -1, -1): a = max(0, j[-1] - 1); j.append(a + int(c[i, a:j[-1] + 2].argmin()))
    return np.array(j[::-1])
L = B - O
for y in range(ys.min() - O, ys.max() + 1, L):
    for x in range(xs.max() + O - B, xs.min() - B, -L):
        l = lubang[y:y + B, x:x + B]
        if not l.any(): continue
        m = isi[y:y + B, x:x + B]; w = m.astype(np.float32)[None, ..., None]
        d = ((PA - hasil[None, y:y + B, x:x + B]) ** 2 * w).sum((1, 2, 3)) / max(1, m.sum()) if m.any() else 0
        t = ((PR - G[None, y:y + B, x:x + B]) ** 2 * l[None, ..., None]).sum((1, 2, 3)) / l.sum()
        c = d + .55 * t; c = c + pakai; k = int(r.choice(np.flatnonzero(c <= c.min() * 1.04))); pakai[(abs(pos - pos[k]) < 26).all(1)] += 250
        q = PA[k]; e = ((q - hasil[y:y + B, x:x + B]) ** 2).sum(-1); tutup = np.ones((B, B), bool)
        if (isi & lubang)[y:y + O, x:x + B].any() or m[:O].mean() > .5:
            j = jalur(e[:O].T); tutup &= np.arange(B)[:, None] >= j[None]
        if m[:, -O:].mean() > .5:
            j = jalur(e[:, -O:]); tutup &= np.arange(B)[None] <= (B - O + j)[:, None]
        tutup |= ~m; tutup &= l
        hasil[y:y + B, x:x + B][tutup] = q[tutup]; isi[y:y + B, x:x + B] |= l
lembut = np.clip(nd.gaussian_filter(nd.binary_dilation(lubang, iterations=1).astype(float), .7), 0, 1); lembut[~nd.binary_dilation(lubang, iterations=2)] = 0
# di luar lubang, dua piksel tepi diisi warna isi terdekat supaya peralihannya halus
ix = nd.distance_transform_edt(~lubang, return_indices=True)[1]; penuh = hasil[ix[0], ix[1]]; hasil = A * (1 - lembut[..., None]) + np.where(lubang[..., None], hasil, penuh) * lembut[..., None]
# garis sisi badan, tebal dan warnanya seperti garis tepi sayap di sebelahnya
S = 4; g = Image.new('L', (W * S, H * S)); d = ImageDraw.Draw(g)
for y in np.arange(770, 1101, .25):
    t = np.interp(y, [770, 800, 1040, 1085, 1101], [3.6, 3.4, 4.2, 5.2, 6]) / 2; x = np.interp(y, SY, SX) + .5 * np.sin(y * .13) * (y < 1060); d.ellipse([(x - t) * S, (y - t) * S, (x + t) * S, (y + t) * S], fill=255)
g = np.asarray(g.resize((W, H), Image.LANCZOS)) / 255.; n = nd.gaussian_filter(r.normal(0, 1, (H, W)), .8); n /= n.std(); g = np.clip(g * (.93 + .09 * n), 0, 1)[..., None]
warna = np.array([168, 98, 50.]) + 9 * n[..., None]; hasil = hasil * (1 - g) + warna * g
ubah = nd.binary_dilation(lubang, iterations=2) | (g[..., 0] > 0); ubah[1101:, 777:] = False;  # sudut pagar tetap asli
hasil = np.where(ubah[..., None], hasil, A)
Image.fromarray(np.clip(hasil.round(), 0, 255).astype(np.uint8)).save(sys.argv[2]); y, x = np.where((hasil.round() != A).any(-1)); print('daerah berubah x', x.min(), x.max(), 'y', y.min(), y.max(), len(x), 'piksel')
