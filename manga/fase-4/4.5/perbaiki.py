#!/usr/bin/env python3
"""Halaman tokoh 4.5 yang sudah dibetulkan. Pakai: python3 manga/fase-4/4.5/perbaiki.py -> halaman-dekat-N-gabungan.png. Berkas asli CX tidak diubah."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
WAJAH = [([(275, 150), (352, 150), (358, 168), (358, 190), (356, 197), (349, 207), (340, 214), (325, 215), (313, 210), (301, 202), (291, 193), (281, 181), (276, 170)], [[(331, 153), (358, 150), (358, 166), (331, 164)], [(299, 157), (362, 169), (360, 182), (347, 193), (316, 191), (304, 176)], [(319, 191), (341, 193), (341, 201), (319, 199)]]),
 ([(950, 172), (962, 160), (985, 172), (1010, 175), (1046, 164), (1052, 182), (1070, 192), (1087, 198), (1076, 214), (1065, 231), (1050, 248), (1036, 261), (1026, 268), (1010, 268), (997, 261), (981, 248), (969, 237), (957, 223), (951, 212), (949, 195)], [[(1022, 172), (1054, 166), (1054, 194), (1022, 188)], [(986, 187), (1002, 188), (1042, 200), (1058, 208), (1055, 222), (1043, 238), (1030, 242), (998, 236), (987, 214)], [(1000, 238), (1026, 240), (1026, 253), (1000, 249)]]),
 ([(252, 828), (262, 821), (280, 828), (310, 830), (342, 832), (348, 848), (357, 859), (352, 871), (331, 890), (319, 894), (300, 886), (271, 872), (252, 860), (248, 846)], [[(310, 826), (346, 822), (346, 848), (310, 838)], [(276, 832), (292, 835), (336, 855), (336, 868), (320, 862), (276, 847)], [(300, 854), (322, 860), (322, 872), (300, 866)]]),
 ([(364, 160), (376, 158), (375, 172), (366, 182), (362, 180)], []), ([(1066, 212), (1084, 203), (1079, 215), (1068, 227), (1062, 226)], []),
 ([(677, 391), (696, 391), (692, 409), (678, 409)], [])]
def bersih(a, q, kecuali):
    """bintik janggut: noda gelap yang lebih kecil dari 5 pixel ditutup dengan warna dan pola pipinya sendiri"""
    m = daerah(q)
    for k in kecuali: m &= ~daerah(k)
    f = a.astype(int); l = f.sum(2); w = m & (f[..., 0] > 200); d = np.median(l[w]); gelap = m & (l < d - 34); gelap = gemuk(gelap, 1) & m; ok = m & ~gelap; a[gelap] = isi_bintik(a, gelap, ok, 6, ok)[gelap]
def serpih(a, x, y, s):
    """pantulan kecil serpihan damar di kaca"""
    K = Kuas(a, (int(x - s * 1.4), int(y - s * 1.8), int(x + s * 1.4) + 1, int(y + s * 1.8) + 1)); P = lambda *q: [(x + u * s, y + v * s) for u, v in q]; K.isi(P((-.75, -.5), (.1, -1.4), (.85, -.8), (.7, .5), (0, 1.4), (-.8, .6)), (178, 84, 30)); K.isi(P((-.55, -.4), (.1, -1.1), (.62, -.65), (.5, .4), (0, 1.05), (-.58, .45)), (255, 190, 62)); K.isi(P((-.1, -.7), (.35, -.5), (.1, .3), (-.3, .1)), (255, 240, 172)); K.jadi()
HURUF = dict(A=('01110', '10001', '10001', '11111', '10001', '10001', '10001'), N=('10001', '11001', '10101', '10101', '10011', '10001', '10001'), D=('11110', '10001', '10001', '10001', '10001', '10001', '11110'), E=('11111', '10000', '10000', '11110', '10000', '10000', '11111'), S=('01111', '10000', '10000', '01110', '00001', '00001', '11110'))
def ketikan(a):
    """kertas gosong: baris ketikan pudar yang tidak terbaca, satu kata yang jelas (ANDES), dan cap matahari. Hilang di bagian yang hangus"""
    asal = a.copy(); kertas = daerah([(62, 440), (100, 438), (140, 428), (200, 408), (204, 446), (238, 470), (226, 510), (214, 524), (212, 556), (160, 578), (112, 590), (92, 560), (88, 500), (66, 484)]) & ~daerah([(40, 486), (76, 486), (88, 502), (88, 560), (70, 580), (40, 580)]); K = Kuas(a, (56, 400, 244, 600)); c, d = np.cos(np.radians(-7)), np.sin(np.radians(-7)); P = lambda u, v: (146 + u * c - v * d, 508 + u * d + v * c); r = np.random.default_rng(6); T = (158, 98, 66)
    for v, n in ((-52, 78), (-43, 92), (-34, 86), (-25, 60), (18, 88), (27, 94), (36, 80), (45, 52)):
        u = -48.
        while u < -48 + n:
            w = r.uniform(5, 15)
            for i in np.arange(0, w, 2.4): h = r.uniform(1.2, 2.6); K.isi([P(u + i, v - h), P(u + i + 1.6, v - h), P(u + i + 1.6, v + 1.2), P(u + i, v + 1.2)], T)
            u += w + 4
    for j, h in enumerate('ANDES'):
        for y, b in enumerate(HURUF[h]):
            for x, z in enumerate(b):
                if z == '1': q = (-44 + j * 16.8 + x * 2.8, -14 + y * 2.8); K.isi([P(*q), P(q[0] + 2.9, q[1]), P(q[0] + 2.9, q[1] + 2.9), P(q[0], q[1] + 2.9)], (92, 40, 40))
    M = (186, 62, 46); x, y = 36, 42; K.garis([P(x + 7 * np.cos(t), y + 7 * np.sin(t)) for t in np.linspace(0, 6.3, 22)], M, 1.6); [K.garis([P(x + 9.6 * np.cos(t), y + 9.6 * np.sin(t)), P(x + 13 * np.cos(t), y + 13 * np.sin(t))], M, 1.5) for t in np.linspace(0, 6.283, 11)[:-1]]; K.isi([P(x + 3 * np.cos(t), y + 3 * np.sin(t)) for t in np.linspace(0, 6.3, 12)], M)
    K.jadi(); l = cv2.GaussianBlur(asal.astype(np.float32).mean(2), (0, 0), 2.); w = (np.clip((l - 128) / 52., 0, 1) * kertas)[..., None] * .92; a[:] = np.clip(asal * (1 - w) + a * w, 0, 255).astype(np.uint8)
def satu(): return buka(f'{D}/halaman-dekat-1.png')
def dua():
    a = buka(f'{D}/halaman-dekat-2.png'); [bersih(a, *w) for w in WAJAH]
    # panel 8: Sekar tidak beranting
    m = daerah([(1207, 928), (1222, 929), (1236, 945), (1234, 963), (1216, 964), (1206, 950)]); l = a.astype(int).sum(2); w = gemuk(m, 14) & ~m & (l > 110) & (l < 260); yy, xx = np.mgrid[0:1024, 0:1536]; a[m] = np.clip(np.median(a[w], 0) + ((xx + yy) % 2 * 2 - 1)[..., None] * 3, 0, 255).astype(np.uint8)[m]
    ketikan(a)   # panel 3
    serpih(a, 713, 853, 8.5); serpih(a, 882, 836, 7.5)   # panel 7
    return a
if __name__ == '__main__': Image.fromarray(satu()).save(f'{D}/halaman-dekat-1-gabungan.png'); Image.fromarray(dua()).save(f'{D}/halaman-dekat-2-gabungan.png')
