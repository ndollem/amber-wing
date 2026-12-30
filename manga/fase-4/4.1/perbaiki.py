#!/usr/bin/env python3
"""Halaman 4.1 dengan Alap Damar dari model 3D yang disetujui. Pakai: python3 manga/fase-4/4.1/perbaiki.py -> halaman-{inti,lencana,senandung}-gabungan.png. Berkas asli CX tidak diubah.
Gambar modelnya di folder 3d/ (warna, arah permukaan, dan bahan tiap pixel); cara membuatnya di 3d/README.md. Titik dalam pixel halaman."""
import functools, importlib.util, os, sys
import cv2, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak', f'{D}/../../fase-3']
_s = importlib.util.spec_from_file_location('perbaiki33', f'{D}/../../fase-3/3.3/perbaiki.py'); p3 = importlib.util.module_from_spec(_s); _s.loader.exec_module(p3)
from tambalan import dasar_, isi
Kuas, daerah, gemuk = p3.Kuas, p3.daerah, p3.gemuk; NAVY = np.array((20, 16, 40)); YY, XX = np.mgrid[0:1024, 0:1536]; B2 = ((YY // 2 + XX // 2) % 2) * 2 - 1
def buka(n): return np.array(Image.open(f'{D}/halaman-{n}.png').convert('RGB'))
def halus(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def model(nama, x, y):
    """gambar model di letaknya di halaman: warna, topeng, garis tepi, arah permukaan (y ke atas), nomor bahan, dan letak di jet (z ke ekor, y ke atas)"""
    o = {}
    for j in ('warna', 'arah', 'bahan'):
        r = np.array(Image.open(f'{D}/3d/{nama}-{j}.png').convert('RGBA')); h, w = r.shape[:2]; f = np.zeros((1024, 1536, 4)); y0, x0, y1, x1 = max(0, y), max(0, x), min(1024, y + h), min(1536, x + w); f[y0:y1, x0:x1] = r[y0 - y:y1 - y, x0 - x:x1 - x]; o[j] = f
    m = o['warna'][..., 3] > 0; b = o['bahan']; garis = m & (b[..., :3].min(2) > 250); return o['warna'][..., :3], m, garis, o['arah'][..., 1] / 125 - 1, np.where(garis | ~m, -1, np.round(b[..., 0] / 12) - 1), b[..., 1] / 255 * 24 - 12, b[..., 2] / 255 * 9 - 4
def pasang(a, nama, x, y, panel, depan=None, kali=(.94, .78, .8), tambah=(6, 0, 10), tepi=(255, 170, 84), kuat=.6, damar=.35, terang=1., inti=0., terik=0., gelap_bawah=.25, tebal=1):
    """tempelkan modelnya: warna mengikuti halaman, garis tepi biru tua yang sama tebalnya, cahaya tepi di sisi atas, dan pendar amber di dekat inti. depan = topeng benda di depannya"""
    w, m, garis, atas, bhn, z, tinggi = model(nama, x, y); lum = w.mean(2); pucat = (bhn == 0) & (np.ptp(w, 2) < 26) & (lum > 120); w = w.copy(); w[pucat] = (176, 104, 50)  # urat yang padam: amber redup, bukan abu-abu
    b = w * np.array(kali) * terang; b = np.where(lum[..., None] > 165, b * np.array((1.1, 1.02, .84)), b) + np.array(tambah); b *= (1 - gelap_bawah * halus(-atas, -.1, .8))[..., None]; p = damar * halus(z, 2.5, 9) * np.where(bhn == 10, 0, 1) * (.55 + .45 * halus(lum, 20, 150)); b += p[..., None] * np.array((120, 62, 8)); b[bhn == 10] = (255, 206, 84); q = bhn == 12; l_ = lum[q]; b[q] = b[q] * (1 - inti) + inti * np.stack([np.interp(l_, [50, 95, 130, 170], v) for v in ((176, 232, 255, 255), (78, 134, 186, 224), (20, 26, 48, 96))], -1); b *= (1 + .025 * B2)[..., None]
    if terik: q = bhn == 12; b[q] = b[q] * .72 + np.array((84, 66, 26)); b[bhn == 10] = (255, 238, 150)
    naik = m & ~garis & (np.roll(garis, 1, 0) | np.roll(garis, 2, 0)) & ~np.roll(garis, -1, 0) & (atas > .05); b[naik] = b[naik] * (1 - kuat) + np.array(tepi) * kuat * (terang * .5 + .5); luar = gemuk(m, tebal) & ~m if tebal else np.zeros_like(m); b[garis | luar] = NAVY; t = (m | luar) & panel & (~depan if depan is not None else True); a[t] = np.clip(b, 0, 255).astype(np.uint8)[t]; return t
def bayangan(a, m, k, warna=(.5, .45, .62)): a[m] = np.clip(a[m] * (1 - k + k * np.array(warna)), 0, 255)
def _isi_baris(v, m):
    """tiap baris: warna sah terdekat di kiri dan kanan lubang, beserta jaraknya. v = gambar, m = sah"""
    n = m.shape[1]; K = np.broadcast_to(np.arange(n), m.shape); kiri = np.maximum.accumulate(np.where(m, K, -1), 1); kanan = np.minimum.accumulate(np.where(m, K, 10 ** 6)[:, ::-1], 1)[:, ::-1]; R = np.arange(m.shape[0])[:, None]
    dk = np.where(kiri < 0, 1e6, K - kiri); dn = np.where(kanan > n, 1e6, kanan - K); return v[R, np.maximum(kiri, 0)], v[R, np.minimum(kanan, n - 1)], dk, dn
def _kutub(a, sah, c, N=1500, R=760):
    cx, cy, k = c; t, r = np.meshgrid(np.linspace(-.25, np.pi + .25, N), np.arange(R)); x, y = (cx - np.cos(t) * r).astype(np.float32), (cy - np.sin(t) * r / k).astype(np.float32); return cv2.remap(a, x, y, cv2.INTER_NEAREST, borderValue=0), cv2.remap(sah.astype(np.uint8), x, y, cv2.INTER_NEAREST, borderValue=0) > 0
def cari_lengkung(a, lubang, sah, awal, n=700, acak=3):
    """pusat dan gepengnya lengkungan hanggar, dicari supaya rusuk di kiri dan kanan lubang bertemu"""
    f = a.astype(np.float32).mean(2); f = f - cv2.GaussianBlur(f, (0, 0), 9); L = np.dstack([f, lubang.astype(np.float32), f]); rg = np.random.default_rng(acak)
    def nilai(c):
        v, m = _kutub(L, sah, c, 760, 700); hole = (v[..., 1] > .5) & ~m; q, w, d1, d2 = _isi_baris(v[..., 0], m); ok = hole & (d1 < 200) & (d2 < 200); return 9e9 if ok.sum() < 400 else float((np.abs(q - w)[ok]).mean() / (np.abs(q)[ok].mean() + np.abs(w)[ok].mean() + 1e-3))
    c, v = np.array(awal, float), nilai(awal); lebar = np.array((60, 60, .25))
    for i in range(n):
        u = c + rg.normal(size=3) * lebar * (1 - i / n) ** 1.5 * .8; 
        if .6 < u[2] < 1.7 and (z := nilai(u)) < v: c, v = u, z
    return tuple(c), v
def isi_lengkung(a, lubang, sah, c, s=14):
    """teruskan rusuk hanggar melewati lubang: rincian dari sisi terdekat di lengkungan yang sama, warna dasarnya dari sekitar"""
    f = a.astype(np.float32); rendah = dasar_(a, sah, s); tinggi = np.where(sah[..., None], f - rendah, 0).astype(np.float32); v, m = _kutub(tinggi, sah, c, 4200, 1100); q, w, d1, d2 = _isi_baris(v, m); u = halus(d1 / np.maximum(d1 + d2, 1), .32, .68)[..., None]; o = q * (1 - u) + w * u
    ys, xs = np.nonzero(lubang); cx, cy, k = c; r = np.hypot(xs - cx, (ys - cy) * k); t = np.arctan2((cy - ys) * k, cx - xs); t = np.where(t < -.3, t + 2 * np.pi, t); j = np.clip(((t + .25) / (np.pi + .5) * 4199).round().astype(int), 0, 4199); i = np.clip(r.round().astype(int), 0, 1099); b = a.copy(); b[ys, xs] = np.clip(rendah[ys, xs] + o[i, j], 0, 255); return b
def isi_lantai(a, lubang, sah):
    """lantai: guratannya mendatar, jadi diteruskan di baris yang sama dan dicampur dari kedua sisi"""
    q, w, d1, d2 = _isi_baris(a.astype(np.float32), sah); u = np.clip(d1 / np.maximum(d1 + d2, 1), 0, 1)[..., None]; b = a.copy(); b[lubang] = np.clip(q * (1 - u) + w * u + 1.5 * B2[..., None], 0, 255)[lubang]; return b
# Bayu dan selimutnya di Senandung panel 2
SELIMUT = [(934, 336), (946, 325), (957, 314), (975, 306), (992, 301), (1003, 288), (1010, 270), (1012, 250), (1020, 234), (1036, 220), (1042, 200), (1048, 180), (1058, 163), (1070, 155), (1084, 147), (1092, 142), (1092, 139), (1080, 135), (1077, 128), (1078, 116), (1072, 104), (1068, 84), (1071, 68), (1080, 52), (1095, 44), (1120, 41), (1300, 41), (1300, 350), (893, 350), (893, 342), (920, 340)]
def senandung():
    a = buka('senandung-revisi-2'); asal = a.copy(); f = asal.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    # --- panel 1
    panel = daerah([(26, 20), (940, 20), (866, 350), (26, 350)]); bayu = gemuk(daerah([(539, 268), (542, 263), (549, 262), (555, 265), (556, 278), (553, 281), (562, 286), (596, 288), (602, 284), (604, 288), (601, 296), (541, 296), (541, 281), (539, 276)]), 1)
    lama = daerah([(400, 152), (440, 152), (520, 208), (518, 183), (546, 183), (572, 204), (600, 196), (650, 194), (700, 212), (778, 234), (778, 240), (690, 252), (690, 262), (400, 262)]); a = isi(a, lama & (YY < 262), daerah([(430, 130), (740, 130), (780, 200), (780, 255), (700, 258), (720, 205), (560, 160)]) & ~gemuk(lama, 3), 14)
    roda_ = (daerah([(484, 262), (540, 262), (540, 306), (484, 306)]) | daerah([(660, 262), (698, 262), (698, 302), (660, 302)]) | (YY > 285) & (YY < 299) & (XX > 440) & (XX < 760)) & ~bayu; ys, xs = np.nonzero(roda_); a[ys, xs] = asal[ys, np.where(xs < 600, xs + 262, np.where(xs < 700, xs + 106, xs + 60))]
    e = ((XX - 570) / 230.) ** 2 + ((YY - 293) / 5.4) ** 2; bayangan(a, (e < 1) & ~bayu & ((e < .62) | ((XX + YY) % 2 == 0)), .62)
    for x, w in ((524, 17), (705, 14)): bayangan(a, (((XX - x) / w) ** 2 + ((YY - 295.4) / 3.) ** 2 < 1) & ~bayu, .75)
    pasang(a, 's1', *S1, panel, bayu, kali=(.8, .62, .62), damar=.45)
    # --- panel 2: roda di belakang Bayu dikecilkan sesuai perbandingannya di panel 1, tiangnya diteruskan
    panel = daerah([(962, 21), (1510, 21), (1510, 350), (893, 350)]); roda = daerah([(948, 215), (951, 185), (960, 160), (975, 135), (992, 117), (1012, 104), (1030, 100), (1070, 99), (1076, 118), (1079, 136), (1086, 140), (1068, 150), (1056, 162), (1048, 178), (1042, 198), (1036, 218), (1020, 232), (1014, 246), (1010, 268), (1004, 282), (994, 300), (976, 306), (966, 296), (955, 270), (948, 240)]); tiang = daerah([(1040, 20), (1079, 20), (1079, 50), (1071, 70), (1068, 98), (1029, 98), (1029, 82), (1033, 70), (1040, 66)])
    lama = (gemuk(roda, 6) | gemuk(tiang, 3) | daerah([(1026, 21), (1094, 21), (1094, 60), (1060, 100), (1026, 100)])) & panel & ~daerah(SELIMUT); polos = panel & ~gemuk(lama, 2) & (XX < 1040) & (YY < 275) | daerah([(970, 30), (1034, 30), (1026, 70), (980, 100)]) | daerah([(1098, 22), (1150, 22), (1150, 36), (1098, 38)]); d = dasar_(a, polos & ~gemuk(lama, 1), 14); q = lama & (YY < 279); a[q] = np.clip(d * (1 + .05 * B2[..., None]), 0, 255)[q]; q = lama & (YY >= 279); ys, xs = np.nonzero(q); a[ys, xs] = asal[ys, 912 + np.abs((xs - 912) % 60 - 30)]
    s = .72; cx, cy = 1012, 300; sumber = asal.copy(); sumber[~(roda | tiang)] = (30, 21, 40); U, V = cx + (XX - cx) / s, cy + (YY - cy) / s; V = np.where(YY < 142, 26 + np.abs((YY + 6.) % 72 - 36), V); kecil = cv2.remap(cv2.GaussianBlur(sumber, (0, 0), .35), U.astype(np.float32), V.astype(np.float32), cv2.INTER_LINEAR); utuh = daerah([(948, 215), (951, 185), (960, 160), (975, 135), (992, 117), (1012, 104), (1030, 100), (1100, 99), (1160, 150), (1160, 300), (976, 306), (966, 296), (955, 270), (948, 240)]) | tiang & (YY > 64); t_ = cv2.remap(utuh.astype(np.uint8), U.astype(np.float32), (cy + (YY - cy) / s).astype(np.float32), cv2.INTER_NEAREST) > 0; batang = (YY < 143) & (XX >= cx + s * (1040 - cx)) & (XX < cx + s * (1079 - cx)); m = (t_ | batang) & panel & ~daerah(SELIMUT); a[m] = kecil[m]
    luar = gemuk(t_ | batang, 1) & ~(t_ | batang) & panel & ~daerah(SELIMUT); a[luar] = NAVY
    # --- panel 3: es hitam tanpa pantulan jet
    panel = daerah([(24, 378), (446, 378), (500, 666), (24, 666)]); es = (r > 118) & (b > 84) & (r - b < 95); es = gemuk(cv2.morphologyEx(es.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)) > 0, 1) & panel & ~daerah([(112, 495), (340, 495), (300, 560), (200, 574), (112, 566)]); es = cv2.morphologyEx(es.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0; sepatu = panel & (YY < 492) & (XX < 318)
    lama = daerah([(106, 491), (200, 488), (330, 490), (400, 534), (392, 556), (330, 612), (300, 648), (140, 648), (150, 610), (104, 574)]) & panel & ~sepatu; w = cv2.GaussianBlur(gemuk(lama, 3).astype(np.float32), (0, 0), 5); w = np.maximum(w, daerah([(112, 495), (340, 495), (386, 536), (300, 636), (150, 636), (178, 566), (114, 562)]))[..., None]
    polos = panel & gemuk(lama, 34) & ~gemuk(lama, 1) & ~gemuk(es, 2) & (YY > 492); d = dasar_(a, polos, 20); d = d * (1 + .04 * B2[..., None]) + 1.2 * np.sin(YY / 2.7 + np.sin(XX / 41.) * 3)[..., None]; q = panel & ~sepatu & ~es; a = np.where(q[..., None], np.clip(a * (1 - w) + d * w, 0, 255), a).astype(np.uint8)
    # cahaya amber redup yang pecah mendatar di es hitam, tanpa bentuk jet
    rg = np.random.default_rng(41); n = 512; geser, lebar, kuat = rg.normal(0, 7, n), rg.uniform(22, 74, n), rg.uniform(.12, 1, n) ** 1.3; b_ = np.minimum(YY // 2, n - 1); u = np.abs(XX - 215 - geser[b_]) / lebar[b_]; k = np.clip(1.25 - u, 0, 1) * kuat[b_] * np.exp(-((YY - 556) / 48.) ** 2) * halus(YY, 490, 520); k = np.round((k + .14 * (((XX + YY) % 2) - .5) * (k > .05)) * 6) / 6; q = panel & ~sepatu & ~es; a = np.where(q[..., None], np.clip(a + np.clip(k, 0, 1)[..., None] * np.array((150, 82, 22)), 0, 255), a).astype(np.uint8)
    # --- panel 8: dari atas
    panel = daerah([(840, 692), (1512, 692), (1512, 1002), (746, 1002)]); lama = daerah([(978, 698), (1030, 698), (1164, 796), (1180, 770), (1212, 770), (1250, 804), (1300, 806), (1402, 846), (1300, 880), (1240, 882), (1214, 918), (1180, 918), (1170, 890), (1044, 990), (978, 990), (1016, 914), (984, 914), (1012, 874), (988, 868), (980, 850), (984, 826), (1008, 820), (979, 768), (1014, 768)]); orang = daerah([(958, 846), (964, 842), (972, 846), (975, 856), (986, 846), (990, 850), (988, 856), (976, 864), (975, 884), (980, 898), (958, 898), (956, 878), (957, 862)])
    orang &= ~((XX > 983) & (r > 190) & (g > 140)); lama = gemuk(lama, 13) & panel & ~gemuk(orang, 1) & ~daerah([(880, 860), (984, 862), (984, 905), (880, 990)]) & ~(gemuk((r > 112) & (r - b > 8) & (b > 84), 2) & ~gemuk(lama, 4)); bunga = gemuk((r > 112) & (r - b > 8), 3); a = isi(a, lama, (daerah([(1040, 696), (1200, 696), (1240, 760), (1180, 768)]) | daerah([(1240, 890), (1400, 860), (1400, 920), (1260, 925)]) | daerah([(870, 780), (950, 780), (950, 830), (870, 830)]) | gemuk(lama, 24) & panel) & ~bunga & ~gemuk(lama, 2) & ~gemuk(orang, 4), 9)
    pendar = np.exp(-(((XX - 975) / 44.) ** 2 + ((YY - 882) / 40.) ** 2)) * (lama & (YY > 846)); a = np.clip(a + pendar[..., None] * np.array((70, 40, 12)), 0, 255).astype(np.uint8); q = daerah([(976, 836), (1004, 836), (1004, 912), (980, 912)]) & ~gemuk(orang, 1); lembut = cv2.GaussianBlur(a, (0, 0), 4); a[q] = np.clip(lembut * (1 + .03 * B2[..., None]), 0, 255)[q]; _, m, *_ = model('s8', *S8); bay = np.roll(np.roll(m, 9, 0), 5, 1) & panel & ~orang; bayangan(a, bay, .62); pasang(a, 's8', *S8, panel, orang, kali=(.88, .7, .72), damar=.4, kuat=.45); return bayu_atas(a)
I4_C = (345, 590.3, 1.209)  # pusat lengkungan hanggar
def inti(polos_saja=False):
    a = buka('inti-revisi'); asal = a.copy()
    # panel 1: pekerja keempat yang sekecil anak-anak
    z = gemuk(daerah([(138, 321), (142, 300), (152, 298), (159, 302), (158, 312), (153, 314), (155, 321)]), 3); w = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.6)[..., None]; d = dasar_(a, gemuk(z, 9) & ~gemuk(z, 1) & ~daerah([(100, 270), (134, 270), (134, 330), (100, 330)]), 5); butir = asal[YY, np.minimum(XX + 30, 1535)] - cv2.GaussianBlur(asal, (0, 0), 3)[YY, np.minimum(XX + 30, 1535)].astype(float); w = np.maximum(w, z[..., None]); a = np.clip(a * (1 - w) + (d + .7 * butir) * w, 0, 255).astype(np.uint8)
    # panel 4: dari belakang; cincin, kabel, dan INTI tetap dari gambar CX
    panel = daerah([(28, 367), (663, 371), (739, 672), (28, 672)]); lama = gemuk(daerah([(122, 364), (186, 364), (258, 500), (300, 462), (340, 448), (382, 462), (420, 500), (494, 364), (552, 364), (488, 532), (712, 558), (714, 576), (470, 590), (466, 662), (212, 662), (212, 590), (24, 578), (24, 554), (192, 532)]), 3) & panel
    cincin = daerah([(270, 480), (296, 484), (318, 478), (340, 476), (362, 478), (384, 484), (410, 480), (412, 498), (426, 520), (432, 548), (442, 550), (442, 570), (430, 572), (420, 600), (396, 624), (358, 636), (322, 636), (284, 624), (260, 600), (250, 572), (240, 570), (240, 550), (248, 548), (254, 520), (268, 498)])
    lampu = daerah([(236, 408), (292, 408), (292, 452), (236, 452)]) | daerah([(392, 408), (444, 408), (444, 452), (392, 452)]); sah = panel & ~gemuk(lama, 2) & (YY > 371) & ~lampu; dinding = sah & (YY < 612); kiri, kanan = lama & (YY < 612) & (XX < 340), lama & (YY < 612) & (XX >= 340); polos = asal.copy()
    a = isi_lengkung(isi_lengkung(a, kiri, dinding & (XX < 400), I4_C), kanan, dinding & (XX > 280), I4_C); ys, xs = np.nonzero(lama & (YY >= 612)); a[ys, xs] = asal[ys, 108 + np.abs((xs - 108) % 140 - 70)]
    for y in range(612, 671):
        x = np.nonzero(lama[y])[0]
        if len(x): e = a[y].astype(float); k0, k1 = e[x[0] - 9:x[0] - 1].mean(0) - e[x[0]:x[0] + 8].mean(0), e[x[-1] + 2:x[-1] + 10].mean(0) - e[x[-1] - 8:x[-1]].mean(0); e[x] += k0 * np.exp(-(x - x[0]) / 26.)[:, None] + k1 * np.exp(-(x[-1] - x) / 26.)[:, None]; a[y] = np.clip(e, 0, 255)
    for x0, x1, x2 in ((116, 192, 204), (486, 562, 474)): a[356:372, x0:x1] = a[356:372, x2:x2 + 1]
    if polos_saja: return a
    for x, w in ((340, 100), (286, 18), (394, 18)): e = ((XX - x) / w) ** 2 + ((YY - 633.) / (6. if w > 50 else 3.4)) ** 2; bayangan(a, (e < 1) & panel & ((e < .6) | ((XX + YY) % 2 == 0)), .55)
    e = np.abs(XX - 340) / (20 + 4 * np.sin(YY * 1.3)) < 1; k = e * (YY > 642) * (YY < 667) * (.5 + .3 * np.sin(YY * 1.9)); a = np.clip(a + k[..., None] * np.array((120, 66, 6)), 0, 255).astype(np.uint8); pasang(a, 'i4', *I4, panel, None, damar=.3, inti=.9); s = 1.36; M = np.float32([[s, 0, 340 * (1 - s)], [0, s, 507 - 552 * s]]); q = (cv2.warpAffine(cincin.astype(np.uint8), M, (1536, 1024), flags=cv2.INTER_NEAREST) > 0) & panel; a[q] = cv2.warpAffine(asal, M, (1536, 1024), flags=cv2.INTER_LANCZOS4)[q]; a[gemuk(q, 1) & ~q & panel] = NAVY; return a
def warna3():
    """gambar Zainab yang warnanya sudah disamakan dengan halaman, pada ukuran CX, beserta letak dan skalanya"""
    w = zainab().astype(np.float32); kulit = (daerah([(364, 206), (420, 184), (490, 190), (504, 240), (498, 300), (440, 356), (378, 330), (362, 280)]) | daerah([(284, 640), (320, 600), (380, 586), (440, 600), (458, 660), (500, 690), (500, 752), (350, 790), (296, 776), (296, 720), (284, 700)])) & (w[..., 0] > 58) & (w[..., 0] - w[..., 2] > 34) & (w[..., 0] > w[..., 1] * 1.55) & (w[..., 1] < 122); terang_ = halus(w[..., 0], 58, 130)[..., None] * kulit[..., None]; w = w * (1 - terang_) + terang_ * np.clip(w * np.where((YY < 450)[..., None], KULIT[0], KULIT[1]), 0, 255); w = w * np.array((1.1, 1.14, 1.02)) + np.array((4, 7, 2)); return w, 16, 98, .44
def orang5(): return [daerah(q) for q in ORANG5]
KABEL_A = [(426, 229), (439, 231), (436, 243), (425, 262), (405, 277), (385, 286), (370, 288), (370, 280), (395, 273), (414, 257), (424, 243)]; KABEL_B = [(447, 229), (459, 231), (456, 245), (443, 268), (425, 283), (400, 292), (370, 297), (370, 289), (400, 284), (420, 273), (436, 254), (446, 240)]
def selang(a, q, t=4.4):
    """satu kabel tebal: garis tepi, karet cokelat, dan kilap amber"""
    x, y = zip(*q); K = Kuas(a, (int(min(x)) - 6, int(min(y)) - 6, int(max(x)) + 7, int(max(y)) + 7)); K.garis(q, (20, 16, 40), t + 2.6); K.garis(q, (92, 58, 54), t); K.garis([(u - 1, v - .6) for u, v in q], (214, 134, 58), 1.2); K.jadi()
def zainab():
    """tambalan-zainab.png dari CX pada ukuran aslinya, dibetulkan: gelang yang utuh, satu alat penerjemah Bayu di telinga kanannya, dan sarung tangan cokelat"""
    a = np.array(Image.open(f'{D}/tambalan-zainab.png').convert('RGB')); asal = a.copy(); f = asal.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]; emas = [(146, 74, 34), (232, 158, 48), (255, 226, 122)]
    # gelang yang dipegang: helai lepasnya hilang, lalu satu lingkaran utuh yang miring dari ujung jarinya, lewat depan pergelangan
    z = gemuk(daerah([(440, 658), (450, 657), (462, 676), (470, 688), (477, 706), (478, 724), (474, 744), (466, 755), (454, 755), (454, 747), (464, 742), (468, 726), (466, 706), (460, 694), (446, 688), (446, 680), (452, 679)]), 2) & (YY > 657); baju = z & (YY < 685); a = isi(a, baju, daerah([(404, 664), (438, 664), (438, 682), (404, 682)]) | daerah([(462, 640), (470, 640), (470, 670), (464, 672)]), 7); tangan = daerah([(400, 696), (454, 696), (458, 740), (420, 752), (400, 740)]) & (r > 118) & (r < 165); a[z & (YY >= 685) & (YY < 690)] = (24, 14, 38); q = z & (YY >= 690) & (YY < 744 - np.clip(XX - 440, 0, 60) * .18); a = isi(a, q, tangan, 12); q = z & (YY >= 744 - np.clip(XX - 440, 0, 60) * .18) & gemuk((r > 120) & (g > 62) & (b < 80) & (XX > 453) & (YY > 738), 2) & (XX > 453); a[q] = np.where((YY > 750)[..., None], (52, 24, 56), (24, 14, 38))[q]
    e = lambda s: (461 + 13.5 * np.cos(s) - 4 * np.sin(s) * -1, 706 + 47 * np.sin(s)); depan = [e(s) for s in np.linspace(-np.pi / 2, np.pi / 2, 30)]; belakang = [e(s) for s in np.linspace(-np.pi / 2, -np.pi / 2 - 1.15, 12)]; K = Kuas(a, (430, 648, 500, 764))
    K.garis(belakang, (20, 14, 36), 8); K.garis(belakang, emas[0], 4.6); K.garis(depan, (20, 14, 36), 10); K.garis(depan, emas[1], 6.2); K.garis([(x + 1.6, y + 1.5) for x, y in depan], emas[0], 1.6); K.garis([(x - 1.2, y) for x, y in depan[3:21]], emas[2], 1.8); K.jadi(); q = daerah([(436, 640), (452, 640), (452, 660), (446, 662), (440, 656)]) & (YY < 659); a[q] = asal[q]
    q = daerah([(454, 746), (460, 746), (460, 757), (454, 757)]) & (f.sum(2) > 200); a[q] = (24, 14, 38)
    # Bayu: kotak di telinga kirinya hilang, penutup telinganya menyambung
    z = daerah([(992, 465), (1000, 465), (1000, 487), (992, 487)]); a = isi(a, z, daerah([(1006, 440), (1050, 440), (1050, 500), (1006, 500)]), 12); K = Kuas(a, (980, 456, 1006, 496)); K.garis([(991.6, 462), (992.6, 470), (993.4, 480), (995.6, 490)], (20, 14, 36), 2); K.jadi()
    # Bayu: sarung tangan kulit cokelat di kedua tangan, dengan manset
    for q in ([(922, 616), (944, 616), (947, 640), (946, 660), (930, 660), (922, 648)], [(1003, 616), (1024, 616), (1024, 650), (1012, 662), (1002, 650)]):
        m = daerah(q) & (r > 120) & (r - b > 60); l = f.mean(2)[m]; a[m] = np.stack([np.interp(l, [90, 130, 165, 200], v) for v in ((58, 92, 126, 176), (32, 52, 74, 112), (36, 42, 52, 66))], -1)
    K = Kuas(a, (916, 606, 1030, 630))
    for q in ([(925.6, 616), (938.6, 616)], [(1009.6, 616), (1021.4, 616)]): K.garis(q, (20, 14, 36), 6.4); K.garis(q, (122, 74, 52), 3.8); K.garis([(x, y - 1) for x, y in q], (188, 118, 66), 1.2)
    K.jadi(); return a
# garis luar keempat orang di Lencana panel 5, termasuk garis tepinya
ORANG5 = [[(763.3, 551.7), (763.3, 540.0), (769.0, 526.7), (781.7, 520.0), (798.3, 517.3), (811.7, 521.7), (821.7, 531.7), (828.3, 543.3), (830.3, 556.7), (828.3, 567.3), (823.0, 574.0), (823.0, 595.0), (832.3, 603.3), (844.3, 611.7), (849.0, 620.0), (850.3, 636.7), (854.3, 646.7), (854.3, 656.7), (860.0, 666.7), (860.0, 683.3), (858.3, 693.3), (861.7, 712.0), (751.7, 712.0), (749.0, 693.3), (746.7, 685.0), (739.0, 676.7), (739.0, 660.0), (738.3, 651.7), (742.7, 643.3), (742.7, 620.0), (745.0, 610.0), (754.3, 600.0), (765.0, 594.3), (765.7, 586.7), (769.0, 575.0), (765.0, 567.3), (760.7, 558.3)], [(941.7, 535.0), (953.3, 530.7), (956.7, 523.3), (965.0, 518.3), (975.0, 517.3), (983.3, 521.7), (986.7, 526.7), (995.0, 531.7), (1003.3, 535.0), (1008.3, 546.7), (1007.7, 560.0), (1003.3, 567.3), (1008.3, 576.7), (1005.7, 586.7), (1000.0, 591.7), (991.7, 595.0), (988.3, 605.0), (978.3, 608.3), (981.7, 616.7), (985.7, 630.0), (987.7, 646.7), (986.7, 660.0), (990.0, 673.3), (995.0, 686.7), (999.0, 712.0), (908.3, 712.0), (907.7, 680.0), (906.7, 666.7), (900.0, 656.7), (899.0, 643.3), (903.3, 636.7), (901.0, 628.3), (906.7, 616.7), (908.3, 605.0), (915.0, 595.0), (931.7, 590.0), (928.3, 585.0), (923.3, 576.7), (917.7, 580.0), (913.3, 586.0), (908.3, 581.7), (909.0, 573.3), (916.7, 567.3), (914.3, 558.3), (916.7, 548.3), (923.3, 541.7), (933.3, 539.3)], [(1051.7, 565.0), (1053.7, 561.0), (1051.0, 551.7), (1049.0, 533.3), (1041.0, 525.0), (1041.0, 516.7), (1050.0, 506.7), (1061.7, 500.0), (1075.0, 498.0), (1091.7, 501.7), (1096.0, 508.3), (1096.0, 519.3), (1100.7, 526.7), (1100.7, 535.0), (1096.7, 545.0), (1091.0, 549.3), (1091.7, 565.0), (1101.7, 576.7), (1108.3, 586.7), (1118.3, 593.3), (1125.0, 603.3), (1127.3, 626.7), (1129.0, 643.3), (1135.0, 653.3), (1135.0, 666.7), (1132.3, 673.3), (1136.7, 700.0), (1140.0, 712.0), (1028.3, 712.0), (1025.0, 686.7), (1020.0, 653.3), (1013.3, 648.3), (1011.7, 636.7), (1012.3, 626.7), (1010.0, 623.3), (1011.7, 590.0), (1016.7, 576.7), (1028.3, 570.0)], [(1156.7, 576.7), (1158.3, 568.3), (1163.3, 560.0), (1160.0, 543.3), (1161.0, 523.3), (1168.3, 511.7), (1181.7, 506.7), (1198.3, 508.3), (1210.0, 516.7), (1215.7, 530.0), (1217.0, 546.7), (1214.3, 560.0), (1220.0, 575.0), (1217.7, 582.7), (1230.0, 591.7), (1235.0, 606.7), (1236.7, 623.3), (1233.3, 712.0), (1150.0, 712.0), (1148.3, 673.3), (1144.3, 660.0), (1144.3, 623.3), (1141.7, 613.3), (1143.3, 596.7), (1148.3, 583.3)]]
@functools.lru_cache(None)
def _sarang(): a = buka('inti-revisi'); return a[534:600, 306:372].astype(np.float32)
def mulut(a, nama, x, y, boleh):
    """mulut mesin diisi sarang madu yang menyala, sama dengan INTI di halaman inti panel 4"""
    m = model(nama, x, y)[4] == 10; ys, xs = np.nonzero(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; s = cv2.resize(_sarang()[4:62, 4:62], (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA); b = a.copy(); b[y0:y1, x0:x1] = np.clip(s * np.array((1.06, 1.1, 1.3)) + np.array((6, 10, 6)), 0, 255); q = m & boleh; a[q] = b[q]
def marsekal_tangan(a):
    """panel 9: tangan bawah Marsekal tanpa sarung, sama dengan panel 8; tangan atas tetap bersarung"""
    q = daerah([(999, 1010), (1000, 992), (1005, 978), (1012, 966), (1019, 956), (1028, 953), (1046, 951.6), (1062, 953.6), (1074, 958), (1080, 966), (1080, 980), (1077, 994), (1073, 1010)]) & (YY < 1009); l = a[q].astype(float).mean(1); a[q] = np.stack([np.interp(l, [16, 40, 62, 84, 96, 150, 180], v) for v in ((22, 92, 176, 222, 236, 255, 255), (16, 42, 92, 130, 146, 190, 206), (36, 46, 64, 78, 86, 116, 130))], -1); K = Kuas(a, (996, 948, 1084, 1012))
    for v in ([(1062, 958), (1066, 962), (1064, 966)], [(1068, 977), (1071, 981), (1068, 985)]): K.garis(v, (150, 74, 58), 1.6)
    for v in ([(1030, 962), (1024, 974), (1016, 990), (1012, 1004)], [(1042, 976), (1034, 984), (1028, 996)]): K.garis(v, (176, 92, 62), 2); K.garis([(x - 1.4, y - .4) for x, y in v], (252, 176, 116), 1)
    K.jadi()
def bayu_atas(a):
    """senandung panel 8: Bayu dilihat dari atas: topi bulat, bahu, dan lengan kirinya ke kelopak"""
    f = a.astype(int); lama = gemuk(daerah([(956, 842), (978, 842), (984, 856), (980, 862), (978, 900), (956, 900)]), 2) & (XX < 985); ok = gemuk(lama, 14) & ~gemuk(lama, 1) & (XX < 978) & (YY < 902) & ~daerah([(880, 990), (880, 930), (958, 892), (980, 898), (978, 906), (940, 960)]); b = isi(a, lama, ok, 7); a[lama] = b[lama]
    p_ = daerah([(951, 840), (971, 840), (973, 857), (951, 857)]) & (a.astype(int)[..., 0] < 170); yy, xx = np.nonzero(p_); a[yy, xx] = np.clip(b[yy + 22, xx - 30].astype(int) + (6, 2, 2), 0, 255)   # sisa isian di atas bahunya
    # menghadap mesin (ke kanan): bahu lonjong tegak lurus arah hadapnya, lengan kiri lurus dari ujung bahu ke kelopak
    CX, CY, W_ = 965., 879., -.30; c_, s_ = np.cos(W_), np.sin(W_); R_ = lambda *q: [(CX + x * c_ - y * s_, CY + x * s_ + y * c_) for x, y in q]; L = lambda x, y, rx, ry: R_(*[(x + rx * np.cos(s), y + ry * np.sin(s)) for s in np.linspace(0, 6.2832, 28)]); G_, K = (20, 14, 36), Kuas(a, (930, 838, 1000, 912)); at = lambda p, q, u: (p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)
    K.isi([(957, 874), (970, 893), (971, 901), (964, 905), (944, 906), (940, 901)], (32, 22, 48)); A0, A1 = R_((1.5, -9))[0], (985.4, 858.6)
    K.garis([A0, A1], G_, 8); K.garis([A0, at(A0, A1, .62)], (112, 58, 94), 5.6); K.garis([at(A0, A1, .16), at(A0, A1, .36)], (250, 164, 44), 5.6); K.garis([at(A0, A1, .60), at(A0, A1, .72)], (212, 62, 48), 5); K.garis([at(A0, A1, .76), A1], (150, 92, 60), 4.2)
    B_ = R_((1, 10), (7, 10.5)); K.garis(B_, G_, 6.6); K.garis(B_, (92, 48, 80), 4); K.garis([B_[1], R_((9, 9.6))[0]], (150, 92, 60), 3.4)
    K.isi(L(0, 0, 7.4, 13.4), G_); K.isi(L(0, 0, 5.8, 11.8), (118, 62, 98)); K.isi(L(1.4, 0, 4.0, 10.6), (152, 84, 114)); K.garis(R_((4.2, -8.6), (5.2, -4.6)), (252, 172, 100), 1.8); K.garis(R_((5.2, 4.6), (4.2, 8.6)), (252, 172, 100), 1.8); K.garis(R_((-3.4, -7), (-4.2, 0), (-3.4, 7)), (78, 40, 74), 1.4)
    K.isi(L(1.8, 0, 6.2, 6.0), G_); K.isi(L(1.8, 0, 4.8, 4.6), (124, 57, 62)); K.isi(L(2.8, -.8, 3.0, 3.0), (164, 84, 76)); K.garis(R_((-2.4, 0), (3.6, 0)), (92, 40, 54), 1.1); K.garis(R_((6.0, -3.2), (7.2, 0), (6.0, 3.2)), (255, 206, 112), 2.2); K.jadi(); return a
def lantai_senja():
    """lantai yang boleh berkilau di panel 8: bukan jet, bukan Bayu"""
    m = gemuk(model('s8', *S8)[1], 7); m |= gemuk(daerah([(950, 862), (988, 850), (990, 866), (976, 898), (952, 898)]), 3); return ~m
def lencana(polos_saja=False):
    a = buka('lencana-revisi-2'); asal = a.copy(); f = asal.astype(int)
    # --- panel 1: ekor jet di belakang Sekar, inti telanjang dengan kabelnya
    panel = daerah([(18, 18), (633, 18), (527, 409), (18, 409)]); r_ = f[..., 0]; sekar = daerah([(306, 98), (312, 94), (320, 92), (324, 86), (340, 84), (352, 92), (360, 98), (374, 98), (380, 110), (384, 124), (383, 132), (376, 142), (370, 149), (362, 147), (350, 146), (343, 136), (338, 134), (342, 150), (344, 170), (338, 178), (341, 192), (346, 196), (356, 198), (360, 203), (356, 207), (342, 206), (336, 202), (339, 216), (339, 232), (336, 240), (340, 250), (350, 258), (350, 261), (372, 261), (372, 271), (380, 306), (372, 308), (366, 292), (350, 292), (350, 309), (338, 309), (338, 292), (316, 292), (313, 300), (300, 300), (307, 272), (307, 262), (310, 258), (308, 240), (302, 220), (290, 196), (287, 186), (296, 168), (299, 152), (304, 140), (314, 134), (308, 126), (306, 112)])
    tepi_ = sekar & (XX > 340) & (YY < 156) & (np.abs(r_ - 108) < 34) & (np.abs(f[..., 1] - 70) < 24) & (np.abs(f[..., 2] - 84) < 26); n_, lab, st, _ = cv2.connectedComponentsWithStats((tepi_ | ~sekar).astype(np.uint8), connectivity=4); sekar &= ~(tepi_ & (lab == lab[60, 420]))
    kaki = daerah([(18, 18), (274, 18), (274, 60), (262, 92), (262, 250), (290, 254), (306, 290), (326, 330), (326, 352), (18, 352)]); kabel = daerah(KABEL_A) | daerah(KABEL_B)
    lama = (gemuk(daerah([(377, 62), (418, 62), (444, 92), (438, 64), (484, 64), (538, 133), (640, 133), (640, 256), (334, 256), (334, 200), (366, 200), (376, 164), (396, 143), (410, 142)]), 3) | daerah([(334, 250), (640, 250), (640, 290), (334, 290)])) & panel & ~sekar; sela = daerah([(316, 272), (366, 272), (372, 292), (312, 292)]); lama &= ~sela
    sah = panel & ~gemuk(lama, 2) & ~gemuk(sekar, 3) & ~kaki & ~daerah([(574, 18), (634, 18), (634, 92), (574, 92)]); d = lama & (YY < 256); a = isi_lengkung(a, d, sah & (YY < 262), (584, 262, 1.17), 12)
    q = lama & (YY >= 256) & (YY < 283); ys, xs = np.nonzero(q); a[ys, xs] = asal[np.minimum(ys, 278), 508 + np.abs((xs - 508) % 38 - 19)]; q = lama & (YY >= 283); ys, xs = np.nonzero(q); a[ys, xs] = asal[ys + 14, xs]
    if polos_saja == 1: return a
    import json; T = json.load(open(f'{D}/3d/titik.json'))['l1']; x, y = L1; lantai = panel & ~sekar & ~kaki
    e = ((XX - 500) / 118.) ** 2 + ((YY - 291) / 6.) ** 2; bayangan(a, (e < 1) & lantai & ((e < .6) | ((XX + YY) % 2 == 0)), .5)
    for n in ('roda', 'roda2'): bayangan(a, (((XX - T[n][0] - x - 3) / 19.) ** 2 + ((YY - T[n][1] - y - 1) / 4.) ** 2 < 1) & lantai, .8)
    pendar = np.exp(-(((XX - 420) / 92.) ** 2 + ((YY - 192) / 82.) ** 2)); pendar = np.round((pendar + .12 * (((XX + YY) % 2) - .5)) * 7) / 7 * panel * ~kaki * np.where(sekar, .45, 1); a = np.clip(a + np.clip(pendar, 0, 1)[..., None] * np.array((78, 40, 4)), 0, 255).astype(np.uint8)
    pasang(a, 'l1', x, y, panel, sekar | kaki | (XX < 316), kali=(.88, .66, .58), damar=.62, inti=1., terik=1., kuat=.85, tepi=(255, 198, 96))
    mulut(a, 'l1', x, y, lantai); b_ = a.copy(); bhn = model('l1', x, y)[4]; boleh = gemuk(bhn == 12, 2) & ~gemuk((bhn == 8) | (bhn == 10), 1) & lantai
    for z in ('6.1', '7.6'): selang(b_, [(T[f'{z}_{i}'][0] + x, T[f'{z}_{i}'][1] + y) for i in range(4, 21)], 3.6)
    a[boleh] = b_[boleh]
    m = kabel & (YY > 233) & ~sekar; a[m] = asal[m]
    # bayangan di atas mulut Sekar yang terbaca seperti kumis
    kulit = np.median(asal[112:117, 311:318].reshape(-1, 3), 0); m = daerah([(309.4, 117), (320.6, 116.4), (320.8, 120.4), (318, 121.4), (317, 119), (312.6, 119.4), (312.4, 121.6), (309.6, 121.6)]) & (f.sum(2) < 440); a[m] = kulit; a[daerah([(309.6, 115), (316.6, 115), (316.6, 117.4), (309.6, 117.4)])] = kulit; a[118:120, 311:314] = kulit
    # --- panel 3: gambar Zainab yang baru, dengan ekor jet di kanan Bayu
    panel = daerah(P3); w, X0, Y0, s = warna3(); k = cv2.warpAffine(cv2.GaussianBlur(np.clip(w, 0, 255), (0, 0), .62), np.float32([[s, 0, 929 - X0 * s], [0, s, 15 - Y0 * s]]), (1536, 1024), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); a[panel] = k[panel].astype(np.uint8)
    if polos_saja == 3: return a
    bayu = daerah([(929 + (x - X0) * s, 15 + (y - Y0) * s) for x, y in BAYU3]); e = ((XX - 1470) / 86.) ** 2 + ((YY - 321) / 5.) ** 2; bayangan(a, (e < 1) & panel & ~bayu & ((e < .6) | ((XX + YY) % 2 == 0)), .5); x, y = L3; pasang(a, 'l3', x, y, panel, bayu, kali=(.76, .57, .62), damar=.32, inti=.85, kuat=.85, tepi=(255, 188, 84)); mulut(a, 'l3', x, y, panel & ~bayu); T = json.load(open(f'{D}/3d/titik.json'))['l3']
    for z in ('6.1', '7.6'): selang(a, [(T[f'{z}_{i}'][0] + x, T[f'{z}_{i}'][1] + y) for i in range(5, 20)], 2.8)
    for q in ([(1430, 268), (1427, 282), (1426, 296), (1430, 308), (1440, 316), (1456, 320), (1484, 321), (1512, 319), (1527, 318)], [(1446, 270), (1445, 284), (1447, 296), (1454, 305), (1466, 311), (1486, 313), (1510, 311), (1527, 310)]): b_ = a.copy(); selang(b_, q, 3); a[panel] = b_[panel]
    # --- panel 5: badan dan dua sirip di belakang orang-orang
    panel = daerah([(349, 432), (1262, 432), (1230, 713), (271, 713)]) & (XX > 604); orang = np.any([daerah(q) for q in ORANG5], 0); tiang = daerah([(681, 428), (738, 428), (712, 716), (654, 716)]); r, g, b = f[..., 0], f[..., 1], f[..., 2]; beku = gemuk((r > 176) & (b > 112) & (g > 110) & (r - b < 84) & ((XX < 738) | (XX > 1205)), 1); marsekal = daerah([(500, 600), (598, 612), (610, 624), (618, 640), (616, 664), (600, 713), (500, 713)]); depan = orang | tiang | beku | marsekal
    lama = (gemuk(daerah([(809, 490), (846, 490), (904, 562), (884, 492), (916, 493), (960, 556), (1120, 556), (1262, 570), (1262, 642), (1000, 650), (930, 676), (870, 672), (850, 650), (720, 642), (720, 568), (770, 558), (826, 540)]), 3) | gemuk(daerah([(603, 604), (612, 594), (640, 581), (672, 572), (672, 626), (650, 622), (612, 611)]), 2)) & panel & ~depan
    sah = panel & ~gemuk(lama, 2) & ~gemuk(depan, 3) & ~daerah([(880, 440), (948, 440), (948, 496), (880, 496)]) & ~daerah([(1060, 440), (1140, 440), (1140, 490), (1060, 490)]); a = isi_lengkung(a, lama & (YY < 636), sah & (YY < 636), (880, 654, 1.16), 14); ambil = daerah([(857, 648), (879, 648), (879, 712), (857, 712)]); q = lama & (YY >= 636); ys, xs = np.nonzero(q); a[ys, xs] = asal[np.clip(ys, 649, 712), 860 + np.abs((xs - 860) % 30 - 15)]
    if polos_saja: return a
    e = ((XX - 850) / 150.) ** 2 + ((YY - 672) / 6.) ** 2; bayangan(a, (e < 1) & panel & ~depan & ((e < .6) | ((XX + YY) % 2 == 0)), .5); pasang(a, 'l5', *L5, panel, depan, damar=.22, inti=.8, kali=(.40, .33, .46), tambah=(20, 13, 32), kuat=.55, tepi=(190, 118, 84)); mulut(a, 'l5', *L5, panel & ~depan)
    marsekal_tangan(a)
    return a
KULIT = np.array(((1.01, 1.1, 1.36), (1.32, 1.44, 1.42)))  # wajah, tangan
P3 = [(1038, 15), (1519, 15), (1519, 411), (930, 411)]
BAYU3 = [(916, 590), (922, 560), (926, 530), (936, 518), (952, 508), (942, 508), (942, 500), (950, 486), (946, 484), (946, 470), (951, 468), (952, 456), (960, 447), (975, 444), (988, 448), (994, 460), (995, 484), (1003, 504), (1000, 510), (1012, 516), (1021, 530), (1025, 560), (1029, 582), (1027, 600), (1025, 650), (1014, 662), (1012, 700), (1014, 745), (1026, 812), (1024, 824), (924, 824), (924, 806), (936, 750), (934, 662), (922, 650), (920, 610)]  # pixel tambalan-zainab.png
L3 = (1348, 88)
L1, L5 = (266, 19), (532, 440)
S1, S3, S8, I4 = (336, 126), (66, 393), (946, 678), (-20, 372)
if __name__ == '__main__':
    for n in ('inti', 'lencana', 'senandung'): Image.fromarray(globals()[n]()).save(f'{D}/halaman-{n}-gabungan.png')
