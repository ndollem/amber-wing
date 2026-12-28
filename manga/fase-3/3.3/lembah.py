#!/usr/bin/env python3
"""Halaman kecil "Lembah" untuk awal penutup 3.3, seluruhnya dari kode dan gambar CX yang sudah ada (tanpa gambar baru dari CX). Pakai: python3 manga/fase-3/3.3/lembah.py -> halaman-lembah.png
V1 pelabuhan sesudah topan (dermaga dari halaman fjord 3.2, feri dari halaman abu 2.4), V2 lembah di utara yang terbungkus damar, V3 jam saku Hana (dari panel 5 halaman rapat). Dilukis di setengah ukuran lalu dibesarkan 2x, supaya pixelnya sama besar dengan halaman CX.
Tidak ada sosok orang di lembah, dan jendela rumahnya tetap menyala di dalam damar."""
import os
import cv2, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); M = f'{D}/../..'; NAVY = (22, 20, 46); KREM = (255, 244, 230)
BENTUK = {'V1': [(20, 16), (1040, 16), (960, 400), (20, 400)], 'V2': [(20, 420), (1516, 420), (1516, 1008), (20, 1008)], 'V3': (1276, 208, 111, 121)}
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.
baca = lambda p: np.array(Image.open(f'{M}/{p}').convert('RGB'))
def titik(h, w): return BAYER[np.mgrid[0:h, 0:w][0] % 4, np.mgrid[0:h, 0:w][1] % 4]
def derau(h, w, sx, sy, benih, oktaf=4):
    r = np.random.default_rng(benih); o = np.zeros((h, w), np.float32); b = 1.
    for i in range(oktaf): g = r.random((int(h / sy * 2 ** i) + 4, int(w / sx * 2 ** i) + 4)).astype(np.float32); o += b * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); b *= .5
    return (o - o.min()) / np.ptp(o)
def warnai(v, warna, h, w, halus=.5):
    """nilai 0..1 menjadi beberapa warna dengan batas berbutir"""
    n = len(warna); i = np.clip(np.floor(v * n + (titik(h, w) - .5) * halus), 0, n - 1).astype(int); return np.array(warna, float)[i]
def butir(a, k=.02): h, w = a.shape[:2]; return a * (1 + k * (((np.mgrid[0:h, 0:w][0] + np.mgrid[0:h, 0:w][1]) % 2) * 2 - 1))[..., None]
def awan(h, w, benih, cerah=0.):
    v = derau(h, w, 150, 34, benih, 5); y = np.linspace(0, 1, h)[:, None]; return warnai(np.clip((v - .24) * 1.7 + cerah * y, 0, .999), [(60, 42, 68), (72, 50, 76), (90, 62, 84), (114, 78, 92), (140, 94, 100)], h, w, .35)
def isi(a, q, warna): cv2.fillPoly(a, [np.round(np.array(q)).astype(np.int32)], tuple(float(v) for v in warna))
def garis(a, q, warna, t=1): cv2.polylines(a, [np.round(np.array(q)).astype(np.int32)], False, tuple(float(v) for v in warna), t)
# ---------- lembah ----------
W2, H2 = 748, 294; TENGAH = 392
def punggung(dasar_, kuat, benih, sx=90):
    return dasar_ + (derau(4, W2, sx, 4, benih, 6)[1] - .5) * kuat
def lereng(a, atas, warna, benih, arah, pohon=0.):
    """gunung di bawah garis atas, dengan alur hujan yang turun menurut arahnya dan pohon merah tua di kakinya"""
    y, x = np.mgrid[0:H2, 0:W2]; m = y >= atas[None]; n = derau(H2 * 2, W2 * 3, 26, 160, benih, 4); alur = n[np.clip(y, 0, H2 - 1), np.clip((x + (y - atas[None]) * arah + W2).astype(int), 0, W2 * 3 - 1)]; dalam_ = np.clip((y - atas[None]) / 90., 0, 1); v = np.clip(.62 - .30 * dalam_ + (alur - .5) * .8, 0, .999); a[m] = warnai(v, warna, H2, W2, .3)[m]
    if pohon:
        r = np.random.default_rng(benih + 5); ys, xs = np.nonzero(m & (y > atas[None] + 10) & (derau(H2, W2, 50, 22, benih + 9, 3) > 1 - pohon)); urut = np.argsort(ys)
        for i in urut[::23]: b = r.integers(2, 5); k = r.integers(0, 3); w = [(84, 36, 54), (100, 42, 56), (70, 32, 52)][k]; cv2.circle(a, (int(xs[i]), int(ys[i])), int(b), tuple(float(v) for v in w), -1); a[max(0, ys[i] - b), max(0, xs[i] - 1):xs[i] + 1] = (134, 62, 62)
    tepi = (y >= atas[None]) & (y < atas[None] + 1.2); a[tepi] = np.clip(a[tepi] * 1.35 + 8, 0, 255); return m
RUMAH = [(388, 170, 4), (404, 173, 4), (376, 178, 5), (396, 181, 6), (418, 184, 5), (362, 190, 7), (386, 194, 8), (412, 197, 8), (436, 200, 7), (346, 207, 10), (374, 211, 11), (406, 215, 12), (440, 219, 11), (326, 229, 13), (362, 234, 15), (402, 238, 16), (446, 242, 15), (480, 238, 12)]
def dasar_lembah():
    a = awan(H2, W2, 11, .22); x = np.arange(W2); jauh_ = punggung(118 - 20 * np.exp(-((x - 250) / 90.) ** 2) - 26 * np.exp(-((x - 520) / 110.) ** 2), 26, 3); lereng(a, jauh_, [(74, 54, 82), (84, 62, 88), (96, 72, 94)], 21, .2)
    kiri = punggung(np.interp(x, [0, 90, 170, 250, 330, 372, 392], [34, 52, 78, 108, 146, 166, 176]), 20, 5, 70); kiri = np.where(x < 392, kiri, 400.); kanan = punggung(np.interp(x, [392, 420, 470, 560, 650, 747], [178, 164, 138, 96, 62, 30]), 20, 8, 70); kanan = np.where(x > 386, kanan, 400.); G = [(48, 34, 60), (58, 42, 68), (70, 50, 74), (84, 60, 80)]
    mk = lereng(a, kiri, G, 31, -.9, .46); mn = lereng(a, kanan, G, 41, .9, .46); y, X = np.mgrid[0:H2, 0:W2]; t = np.clip((y - 164) / 96., 0, 1); setengah = 8 + 116 * t ** 1.25; pusat = TENGAH + 10 * np.sin(t * 3.) - 2; lantai = (y > 164) & (np.abs(X - pusat) < setengah + (derau(H2, W2, 30, 14, 61, 3) - .5) * 14)
    a[lantai] = warnai(np.clip(.35 + .4 * derau(H2, W2, 60, 9, 71, 4) - .1 * t, 0, .999), [(56, 38, 58), (68, 46, 62), (82, 54, 66), (98, 64, 70)], H2, W2, .3)[lantai]
    for i in range(9):  # petak sawah bertingkat
        yy = 172 + 88 * (i / 9.) ** 1.3; tt = np.clip((yy - 164) / 96., 0, 1); s = 8 + 116 * tt ** 1.25; q = [(TENGAH + u * s * .96, yy + 3 * np.sin(u * 4 + i)) for u in np.linspace(-1, 1, 24)]; garis(a, q, (122, 80, 80))
    return a, lantai, y, X, t, pusat, setengah
def rumah(a, x, y, s, terang=1., pucat=0.):
    """rumah beratap jerami curam; jendelanya menyala"""
    w = s; h = s * 1.15; dd = max(2, round(s * .42)); isi(a, [(x - w * .62, y - dd), (x + w * .62, y - dd), (x + w * .62, y), (x - w * .62, y)], (74, 46, 54)); isi(a, [(x - w * .95, y - dd), (x - w * .28, y - dd - h), (x + w * .42, y - dd - h), (x + w * .95, y - dd)], (92, 62, 68)); isi(a, [(x - w * .95, y - dd), (x - w * .28, y - dd - h), (x - w * .05, y - dd - h), (x - w * .35, y - dd)], (118, 80, 78))
    garis(a, [(x - w * .28, y - dd - h), (x + w * .42, y - dd - h)], (160, 112, 96)); garis(a, [(x - w * .95, y - dd), (x + w * .95, y - dd)], (34, 24, 48))
    b = max(1, round(s * .2))
    cy = int(round(y - dd * .55)); kiri = int(round(x - w * .30)); lebar = max(1, round(s * .32)); a[cy - b // 2:cy - b // 2 + b, kiri:kiri + lebar] = (255, 214, 120)  # satu jendela lebar, dan pintu gelap di sebelahnya
    if s > 9: k = int(round(x + w * .26)); a[int(y) - dd + 1:int(y), k:k + 2] = (40, 26, 46); a[cy - b // 2:cy - b // 2 + b, kiri + lebar // 2] = (150, 96, 70)
def lembah(u=0.):
    """lembah dengan damar yang sudah menutup bagian u (0..1), dari ujung utaranya ke arah kita. Mengembalikan gambar penuh ukuran halaman (RGB, 1496 x 588)"""
    a, lantai, y, X, t, pusat, setengah = dasar_lembah()
    for q in RUMAH: rumah(a, *q)
    malam = a * np.array((.80, .74, .92)); jendela = (a[..., 0] > 240) & (a[..., 1] > 200); malam[jendela] = a[jendela]; a = malam
    if u > 0:
        n = derau(H2, W2, 44, 22, 81, 4); jarak = np.hypot((X - pusat) / (setengah + 22.), (y - 168) / 84.); naik = np.abs(X - pusat) - setengah; medan = np.clip((y - 166) / 92., 0, 1) * .72 + np.clip(naik / 60., 0, 1) * .55 + (n - .5) * .26 + np.clip((162 - y) / 26., 0, 2) * .8; tepian = derau(H2, W2, 26, 18, 87, 4); damar = (medan < u * 1.02 - .06) & (y > 158 + (tepian - .5) * 26 + .0016 * (X - pusat) ** 2 * (y < 190)) & (naik < 14 + 150 * np.clip(tepian - .30, 0, 1) * (.35 + .65 * t)) & (y > 186 - 26 * np.exp(-((X - pusat) / 26.) ** 2) + (n - .5) * 22 + 16 * np.sin(X / 13.) * (naik > 6) * .4)
        for q in RUMAH:  # tiap rumah dibungkus lapisan yang lebih tinggi dari atapnya
            k = np.clip((q[1] - 166) / 92., 0, 1) * .72
            if k < u * 1.02 - .10: damar |= ((X - q[0]) / (q[2] * 1.35)) ** 2 + ((y - q[1] + q[2] * .7) / (q[2] * 1.5)) ** 2 < 1
        damar = cv2.morphologyEx(damar.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0; _, lab, st, _ = cv2.connectedComponentsWithStats(damar.astype(np.uint8)); damar &= st[lab, cv2.CC_STAT_AREA] > 300; masuk = cv2.distanceTransform(damar.astype(np.uint8), cv2.DIST_L2, 5)
        # cahayanya mengenai lereng dan awan, makin jauh makin redup, berbutir
        sinar = cv2.GaussianBlur(damar.astype(np.float32), (0, 0), 30) * 1.5 + cv2.GaussianBlur(damar.astype(np.float32), (0, 0), 9) * .6; langit = np.clip(1 - np.abs(y - 128) / 90., 0, 1) * np.exp(-((X - 392) / 150.) ** 2) * .34 * u; g = np.clip(sinar * .85 + langit, 0, 1); g = np.where(lantai & ~damar, g * .45, g); g = np.floor(g * 9 + titik(H2, W2)) / 9.; a = a * (1 + g[..., None] * np.array((1.5, .95, .15))) + g[..., None] * np.array((58, 26, -8))
        inti = np.clip(.50 + .34 * np.exp(-((X - pusat) / (setengah * .55 + 6)) ** 2) + (derau(H2, W2, 26, 12, 91, 4) - .5) * .5 - .12 * np.clip((y - 200) / 60., 0, 1), 0, .999); emas = warnai(inti, [(150, 74, 40), (196, 104, 40), (230, 142, 46), (248, 182, 70), (255, 216, 112)], H2, W2, .5); lum = np.clip(a.mean(2, keepdims=True) / 150., .25, 1.25); isi_ = emas * (.58 + .42 * lum); a[damar] = isi_[damar]
        rr = np.zeros_like(a); 
        for q in RUMAH: rumah(rr, *q)
        ada = (rr.sum(2) > 0) & damar; a[ada] = (rr * np.array((1.25, .92, .55)) + emas * .34)[ada]; jd = ada & (rr[..., 0] > 240) & (rr[..., 1] > 200); a[jd] = (255, 246, 196)
        tepi = damar & (masuk < 1.6); a[tepi] = np.where((naik > 4)[..., None], np.array((222, 138, 54.)), np.array((255, 220, 120.)))[tepi]; kaki = damar & (naik > 0); a[kaki] = (a * np.clip(1 - naik / 130., .55, 1)[..., None])[kaki]; bawah = damar & ~np.roll(damar, -2, 0); a[bawah] = (214, 118, 40)
    x = np.arange(W2); depan = punggung(np.interp(x, [0, 120, 250, 330, 392, 460, 540, 640, 747], [214, 232, 252, 268, 276, 268, 250, 228, 208]), 12, 95, 40); y2 = np.mgrid[0:H2, 0:W2][0]; m = y2 >= depan[None]; r = np.random.default_rng(6); a[m] = (34, 24, 46)
    for i in np.argsort(-np.arange(900)): cx = r.integers(0, W2); cy = depan[cx] + abs(r.normal(0, 26)); b = int(r.integers(3, 7)); w = [(48, 26, 48), (58, 30, 50), (40, 24, 46)][r.integers(0, 3)]; cv2.circle(a, (int(cx), int(cy)), b, w, -1); cv2.ellipse(a, (int(cx), int(cy)), (b, b), 0, 200, 300, (tuple(float(v) for v in ((78 + 90 * u * np.exp(-((cx - 392) / 130.) ** 2)), 38 + 40 * u * np.exp(-((cx - 392) / 130.) ** 2), 52))), 1)
    return np.repeat(np.repeat(np.clip(butir(a), 0, 255).astype(np.uint8), 2, 0), 2, 1)
# ---------- pelabuhan ----------
W1, H1 = 510, 192
def feri():
    """feri paling kiri dari halaman abu 2.4, tanpa tangga dan tanpa orang; pintu muatnya tertutup"""
    s = baca('fase-2/2.4/halaman-abu-gabungan.png'); q = [(311, 862), (311, 846), (318, 824), (320, 812), (318, 806), (328, 802), (340, 802), (344, 794), (354, 794), (354, 772), (361, 772), (361, 798), (366, 806), (372, 812), (384, 814), (386, 822), (395, 822), (395, 862)]; m = np.zeros(s.shape[:2], np.uint8); cv2.fillPoly(m, [np.array(q, np.int32)], 1); a = s.astype(float); isi(a, [(312, 862), (314, 846), (322, 830), (350, 830), (350, 862)], (118, 92, 106)); isi(a, [(312, 852), (395, 852), (395, 862), (312, 862)], (62, 44, 66)); garis(a, [(326, 832), (326, 850), (346, 850), (346, 832), (326, 832)], (74, 54, 74), 2); langit_ = (a[..., 0] - a[..., 2] > 34) & (a[..., 0] < 190) & (np.mgrid[0:1024, 0:1536][0] < 822); m[langit_] = 0
    return (a * np.array((.86, .84, 1.0)))[770:863, 308:398].clip(0, 255).astype(np.uint8), m[770:863, 308:398] > 0
def pelabuhan():
    a = awan(H1, W1, 52, .30); y, x = np.mgrid[0:H1, 0:W1]; CK = 104; g = np.clip(1 - (CK - y) / 30., 0, 1) * (y < CK) * (.55 + .7 * derau(H1, W1, 90, 10, 7, 4)); g = np.floor(np.clip(g, 0, 1) * 6 + titik(H1, W1)) / 6.; a = a * (1 - .8 * g[..., None]) + np.array((238, 150, 72)) * .8 * g[..., None]
    laut = y >= CK; v = derau(H1, W1, 40, 3, 33, 4); a[laut] = warnai(np.clip(v * .8 + .1 * (y - CK) / 60., 0, .999), [(50, 38, 62), (60, 44, 68), (74, 54, 76), (96, 66, 82)], H1, W1, .3)[laut]; kilau_ = laut & (derau(H1, W1, 16, 2, 44, 3) > .73) & (np.abs(x - 250) < 170); a[kilau_] = (226, 146, 82)
    isi(a, [(400, CK + 2), (420, 84), (446, 70), (470, 62), (509, 48), (509, CK + 4)], (58, 38, 60)); r = np.random.default_rng(3)
    for i in range(170): cx = int(r.integers(404, 510)); t_ = np.interp(cx, [400, 420, 446, 470, 509], [106, 84, 70, 62, 48]); cy = int(r.uniform(t_, CK)); b = int(r.integers(2, 5)); cv2.circle(a, (cx, cy), b, [(88, 36, 54), (104, 44, 56), (72, 32, 52)][i % 3], -1); a[cy - b, cx - 1:cx + 1] = (150, 74, 66)
    isi(a, [(414, 88), (417, 58), (425, 58), (428, 88)], (196, 164, 156)); isi(a, [(422, 88), (422, 58), (425, 58), (428, 88)], (138, 106, 116)); isi(a, [(415, 74), (427, 74), (427, 79), (415, 79)], (150, 52, 58)); isi(a, [(416, 50), (426, 50), (426, 58), (416, 58)], (255, 226, 140)); isi(a, [(414, 50), (421, 44), (428, 50)], (92, 46, 60)); garis(a, [(414, 58), (428, 58)], NAVY); a[laut & (y < CK + 1)] = (120, 82, 88)
    # pelabuhannya: tembok dermaga, gudang berjendela menyala, dua derek, dan kapal barang yang bersandar
    isi(a, [(292, 100), (509, 100), (509, 108), (292, 108)], (66, 46, 64)); garis(a, [(292, 100), (509, 100)], (214, 150, 104)); garis(a, [(292, 108), (509, 108)], NAVY)
    for X, w, h, t_ in ((318, 26, 13, 0), (346, 30, 17, 1), (378, 28, 14, 0), (438, 24, 13, 1), (464, 30, 16, 0)):
        isi(a, [(X, 99), (X, 99 - h), (X + w, 99 - h), (X + w, 99)], (98, 66, 78)); isi(a, [(X - 1, 99 - h), (X + w / 2, 99 - h - 8), (X + w + 1, 99 - h)], (72, 44, 62) if t_ else (112, 56, 62)); garis(a, [(X - 1, 99 - h), (X + w / 2, 99 - h - 8), (X + w + 1, 99 - h)], (216, 146, 104)); garis(a, [(X, 99), (X, 99 - h)], NAVY); garis(a, [(X + w, 99), (X + w, 99 - h)], NAVY); isi(a, [(X + w / 2 - 3, 99), (X + w / 2 - 3, 93), (X + w / 2 + 3, 93), (X + w / 2 + 3, 99)], (46, 32, 52))
        for u in range(X + 3, X + w - 3, 5):
            if abs(u - X - w / 2) > 4: isi(a, [(u, 99 - h + 3), (u + 1, 99 - h + 3), (u + 1, 99 - h + 5), (u, 99 - h + 5)], (255, 214, 122))
    for X in (306, 408):
        for q in ([(X - 7, 99), (X - 5, 62)], [(X + 7, 99), (X + 5, 62)], [(X - 6, 80), (X + 6, 80)], [(X - 7, 98), (X + 6, 81)], [(X - 30, 62), (X + 14, 62)], [(X - 30, 63), (X + 14, 63)], [(X, 62), (X, 50)], [(X, 50), (X - 28, 62)], [(X, 50), (X + 13, 62)], [(X - 22, 63), (X - 22, 78)]): garis(a, q, (124, 58, 58) if q[0][1] > 62 else (150, 72, 64))
        isi(a, [(X + 4, 58), (X + 9, 58), (X + 9, 62), (X + 4, 62)], (92, 60, 74)); a[50, X] = (255, 206, 130); a[59:61, X + 6:X + 8] = (255, 220, 140)
    isi(a, [(232, 104), (229, 95), (300, 95), (296, 109), (238, 109)], (70, 48, 72)); isi(a, [(234, 106), (297, 106), (296, 109), (238, 109)], (132, 52, 56)); garis(a, [(229, 95), (300, 95)], (208, 142, 106)); isi(a, [(284, 95), (284, 80), (296, 80), (296, 95)], (150, 116, 122)); isi(a, [(286, 80), (286, 76), (294, 76), (294, 80)], (176, 140, 138)); isi(a, [(290, 76), (290, 70), (293, 70), (293, 76)], (130, 54, 58))
    for u in (286, 289, 292): a[83:85, u:u + 2] = (255, 214, 122)
    for u, k in ((240, (150, 78, 62)), (250, (92, 74, 98)), (260, (166, 110, 74)), (270, (118, 58, 66))): isi(a, [(u, 95), (u, 89), (u + 8, 89), (u + 8, 95)], k); garis(a, [(u, 89), (u + 8, 89)], np.array(k) * 1.35)
    for u in range(300, 509, 13):  # lampu pelabuhan terpantul di air yang tenang
        for yy in range(111, 126, 3): b = 2 + (u * yy) % 4; a[yy, u - b // 2:u + b // 2 + 1] = (206, 136, 78)
    a = np.repeat(np.repeat(np.clip(butir(a), 0, 255).astype(np.uint8), 2, 0), 2, 1); s = baca('fase-3/3.2/halaman-fjord-gabungan.png'); X = 0; polos = a.copy()
    for x0, x1, p, puncak_ in ((116, 250, 204, 534), (302, 412, 381, 548), (524, 632, 561, 534), (676, 770, 721, 531)) * 3:  # dermaga kayu yang kosong dan basah; tiap potongan diratakan ke balok yang sama
        blok = s[553:572, x0:x1].astype(int).sum(2); tiang = np.abs(np.arange(x0, x1) - p) < 9; turun = 556 - 553 - int(np.median((blok > 330).argmax(0)[~tiang])); kaki_ = 577 - 553 - turun
        for xx in range(x0, x1):
            if X >= 1020: break
            atas = puncak_ if abs(xx - p) < 8 else 553; kol = s[atas:624, xx].astype(float); Y = np.arange(atas, 624) - 240 + turun; ok = Y < H1 * 2; a[Y[ok], X] = np.clip(kol[ok], 0, 255); X += 1
    return a, polos
def tempel_feri(a, x, y, skala=.9):
    f, m = feri(); h, w = int(f.shape[0] * skala), int(f.shape[1] * skala); f = cv2.resize(f, (w, h), interpolation=cv2.INTER_NEAREST); m = cv2.resize(m.astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST) > 0; a[y:y + h, x:x + w][m] = f[m]; return a, (x, y, w, h), m
# ---------- halaman ----------
def bingkai(gambar, v3=None, u=1.):
    o = np.full((1024, 1536, 3), KREM, np.uint8); m = np.zeros((1024, 1536), np.uint8); cv2.fillPoly(m, [np.array(BENTUK['V1'], np.int32)], 1); p = tempel_feri(pelabuhan()[0], 330, 146)[0]; q = m[16:400, 20:1040] > 0; o[16:400, 20:1040][q] = p[:384][q]; o[420:1008, 20:1516] = gambar; cx, cy, rx, ry = BENTUK['V3']; Y, X = np.mgrid[0:1024, 0:1536]; e = ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 < 1; o[e] = (40, 28, 52) if v3 is None else v3[e]
    for n in ('V1', 'V2'): cv2.polylines(o, [np.array(BENTUK[n], np.int32)], True, NAVY, 5)
    cv2.ellipse(o, (cx, cy), (rx, ry), 0, 0, 360, NAVY, 5); return o
if __name__ == '__main__': Image.fromarray(bingkai(lembah(1.))).save(f'{D}/halaman-lembah.png')
