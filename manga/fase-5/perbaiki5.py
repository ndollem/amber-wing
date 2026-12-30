#!/usr/bin/env python3
"""Perbaikan gambar CX Fase 5 lewat kode. Pakai: python3 manga/fase-5/perbaiki5.py -> halaman-NAMA-gabungan.png di folder misinya. Gambar asli CX tidak diubah.
5.2 hujan panel 10: jari keenam di kiri kepalan tangan KANAN Cole dibuang; ibu jarinya tetap yang di kanan gambar (jari ke bawah).
5.3 kancing panel 2: tangan Marsekal yang membuka kancing menjadi tangan KANAN (ibu jari di kiri gambar), datang dari kanan bawah karena ia berdiri menghadap Bayu."""
import os, sys
A5 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{A5}/../fase-4')
from perbaiki4 import *
import cv2, numpy as np
from PIL import Image
NV = (16, 14, 44); buka = lambda f: np.array(Image.open(f'{A5}/{f}').convert('RGB')); simpan_ = lambda f, a: Image.fromarray(a).save(f'{A5}/{f}')
def poli_(q): m = np.zeros((1024, 1536), np.uint8); cv2.fillPoly(m, [np.round(np.array(q, float)).astype(np.int32)], 1); return m > 0
def hujan():
    a = buka('5.2/halaman-hujan.png'); c = a.copy(); y, x = np.mgrid[0:1024, 0:1536]
    z = poli_([(1217, 878), (1222, 870), (1236, 866), (1236.5, 874), (1234.5, 880), (1232.5, 890), (1231.5, 901), (1233.5, 908), (1217, 908)]); c[z] = a[np.where(y < 893, y - 62, y)[z], np.clip(2 * 1217 - x[z], 0, 1535)]   # hujan dan pagar di kiri kepalan, dicerminkan ke tempat jari itu
    K = Kuas(c, (1210, 855, 1250, 925)); K.garis([(1241, 860), (1237.6, 868), (1236, 877), (1234, 888), (1233, 900), (1235, 910), (1238, 919)], NV, 2.4); K.jadi(); simpan_('5.2/halaman-hujan-gabungan.png', c)
TANGAN = [(650, 339), (759, 339), (762, 322), (775, 300), (790, 285), (793, 262), (800, 245), (811, 228), (816, 214), (822, 212), (825, 203), (821, 193), (812, 189), (806, 189), (800, 181), (790, 173), (775, 168), (757, 165), (748, 169), (738, 181), (728, 184), (712, 183), (702, 189), (696, 201), (680, 205), (667, 214), (664, 235), (650, 248), (646, 262), (647, 280), (654, 305), (658, 325)]
PANEL2 = [(623, 13), (993, 13), (967, 336), (562, 336)]
def kain(a, benih=4):
    """kain seragam polos: potongan bersih dari dada kanan, disusun acak supaya tidak berulang"""
    r = np.random.default_rng(benih); o = np.zeros_like(a); P = a[242:270, 858:884]
    for v in range(0, 1024, 28):
        for u in range(0, 1536, 26): q = P[:, ::-1] if r.random() > .5 else P; q = q[::-1] if r.random() > .5 else q; o[v:v + 28, u:u + 26] = q[:min(28, 1024 - v), :min(26, 1536 - u)]
    return o
def kancing(skala=.95, putar=4., px=812., py=202.):
    a = buka('5.3/halaman-kancing.png'); m = poli_(TANGAN); y, x = np.mgrid[0:1024, 0:1536]; c = a.copy(); kn = kain(a); panel = poli_(PANEL2)
    # ---- seragam di balik tangan yang lama, termasuk bayangannya
    kerah = poli_([(722, 158), (800, 166), (812, 178), (830, 196), (822, 214), (816, 226), (780, 222), (745, 212), (722, 199), (709, 187), (715, 180)]); dada = poli_([(700, 186), (712, 193), (740, 210), (780, 224), (815, 232), (815, 336), (640, 336), (640, 240), (676, 201)])
    g = (cv2.dilate(m.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0) | poli_([(757, 337), (775, 300), (793, 262), (811, 228), (816, 222), (815, 337)]) | poli_([(796, 180), (836, 196), (826, 214), (815, 226), (800, 226)]); g &= panel & (x < 836); c[g & (kerah | dada)] = kn[g & (kerah | dada)]; sisa = g & ~kerah & ~dada; c[sisa & (y < 200)] = kn[sisa & (y < 200)]
    T = lambda q: tuple(int(v) for v in np.median(a[poli_(q)], 0)); gelap = T([(612, 270), (640, 270), (630, 290), (600, 290)]); magenta = T([(590, 250), (630, 246), (630, 258), (592, 262)]); krem = (247, 190, 152)
    K = Kuas(c, (560, 140, 850, 340)); K.isi([(630, 244), (652, 243), (672, 240), (690, 233), (680, 246), (664, 256), (644, 266), (636, 266)], magenta); K.isi([(640, 270), (654, 262), (676, 255), (706, 238), (690, 262), (670, 280), (656, 300), (640, 306)], gelap); K.isi([(772, 336), (786, 314), (806, 296), (800, 318), (794, 336)], gelap)   # lipatan kainnya diteruskan
    K.isi([(654, 211), (690, 200), (712, 203), (692, 212), (668, 222), (654, 228)], gelap); K.isi([(658, 200), (688, 188.5), (703, 184), (712, 190), (728, 201), (750, 210), (782, 219), (819, 225), (819, 234), (780, 229), (746, 220), (722, 210), (703, 195), (690, 198.5), (658, 210.5)], krem); K.garis([(700, 181), (711, 187), (729, 198), (751, 207), (783, 216), (818, 222)], NV, 2.2); K.isi([(664, 196), (688, 186), (702, 179), (712, 174), (718, 178), (712, 184), (703, 184), (688, 189)], NV); K.garis([(818, 235), (780, 231), (745, 222), (720, 211), (704, 198), (690, 201), (660, 212)], (58, 32, 74), 1.6)
    K.isi([(719, 176), (725, 176), (723, 184), (713, 191), (705, 187), (713, 184)], (240, 128, 88)); K.isi([(829, 190), (833, 196), (827, 210), (822, 222), (816, 222), (820, 208)], gelap); K.jadi()
    q = g & (np.abs(c.astype(int) - a).max(2) > 0); s = (((x // 2 + y // 2) % 2) * 6 - 3)[..., None]; c = np.where(q[..., None], np.clip(c + s * (c.astype(int).sum(2) > 150)[..., None], 0, 255), c).astype(np.uint8)   # anyaman yang sama dengan kain di sekitarnya
    # ---- tangan kanan: dicerminkan di sumbu kancing, sedikit diperkecil dan diputar supaya muat di panel
    t = np.radians(putar); co, si = np.cos(t) * skala, np.sin(t) * skala; S_ = 3; M = np.float32([[-co * S_, -si * S_, (px + co * px + si * py) * S_], [-si * S_, co * S_, (py + si * px - co * py) * S_]]); w = cv2.warpAffine(np.dstack([a, m.astype(np.uint8) * 255]), M, (1536 * S_, 1024 * S_), flags=cv2.INTER_NEAREST).astype(np.float32); b = w[..., 3:] / 255; e = cv2.resize(b, (1536, 1024), interpolation=cv2.INTER_AREA); h = cv2.resize(w[..., :3] * b, (1536, 1024), interpolation=cv2.INTER_AREA) / np.maximum(e, 1e-3)[..., None]; n = (e > .5) & panel
    by = (np.roll(n, (9, 7), (0, 1)) | np.roll(n, (4, 3), (0, 1))) & panel & ~n; c[by] = np.where(((x + y) % 2 == 0)[by][:, None], (30, 20, 56), (38, 25, 62)); tp = (cv2.dilate(n.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~n & panel; c[tp] = NV; c[n] = h[n].astype(np.uint8); simpan_('5.3/halaman-kancing-gabungan.png', c)
if __name__ == '__main__':
    for f in sys.argv[1:] or ('hujan', 'kancing'): globals()[f]()
