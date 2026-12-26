#!/usr/bin/env python3
"""Membetulkan halaman misi 2.4 lewat kode, tanpa CX. Pakai: python3 manga/fase-2/2.4/perbaiki.py
halaman-abu-gabungan.png: balutan merah Bayu di panel 10 pindah dari tangan kanan ke tangan kirinya.
halaman-pinjaman-gabungan.png: tepat dua puluh lampu hijau di panel 9; pita kuning dan lencana di sisi kanan Bayu dihapus di panel 3; lencana panel 8 pindah ke dada kirinya."""
import os
import cv2, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
def daerah(q): m = np.zeros((1024, 1536), np.uint8); cv2.fillPoly(m, [np.array(q, np.int32)], 1); return m > 0
def abu():
    a = np.array(Image.open(f'{D}/halaman-abu.png').convert('RGB')); f = a.astype(float)
    m = daerah([(1070, 888), (1076, 880), (1083, 873), (1096, 874), (1100, 882), (1099, 893), (1094, 900), (1080, 907), (1074, 900)]) & (f[..., 0] > 105) & (f[..., 0] - f[..., 1] > 70) & (f[..., 1] < 95) & (f[..., 2] < 95); t = np.clip((f[..., 0][m] - 110) / 90, 0, 1)[:, None]; a[m] = np.array((176, 92, 72)) * (1 - t) + np.array((246, 156, 96)) * t  # kain menjadi kulit, bayangannya tetap
    m = daerah([(1070, 888), (1076, 880), (1083, 873), (1096, 874), (1100, 882), (1099, 893), (1094, 900), (1080, 907), (1074, 900)]) & (f[..., 0] > 55) & (f[..., 0] <= 105) & (f[..., 0] - f[..., 1] > 35); a[m] = (150, 74, 62)
    K = [(1114, 985), (1122, 982), (1130, 979), (1131, 990), (1128, 998), (1118, 998), (1114, 992)]; q = daerah(K); yy, xx = np.nonzero(q); a[q] = np.where(((yy + xx // 3) % 7 < 1)[:, None], (110, 24, 42), np.where(((yy // 2 + xx // 2) % 2 == 0)[:, None], (196, 46, 54), (184, 40, 52)))
    cv2.polylines(a, [np.array(K, np.int32)], True, (26, 16, 40), 1); return a
LAMPU = [round(590 + i * 358 / 19) for i in range(20)]
def kain(c, asal, m, x0, y0, w, h, gelap=1.):
    """isi m dengan kain polos di (x0, y0) seluas w x h, dicerminkan bolak-balik supaya butirnya menyambung"""
    ys, xs = np.nonzero(m); u, v = (xs - x0) % (2 * w), (ys - y0) % (2 * h); c[ys, xs] = asal[y0 + np.where(v < h, v, 2 * h - 1 - v), x0 + np.where(u < w, u, 2 * w - 1 - u)] * gelap
def pinjaman():
    a = np.array(Image.open(f'{D}/halaman-pinjaman.png').convert('RGB')); asal = a.copy(); f = a.astype(float); yy, xx = np.mgrid[0:1024, 0:1536]
    for x in range(581, 958): a[738:762, x] = asal[738:762, 626 + (x // 2 * 2) % 4]  # papan di sela lampu
    for x in LAMPU: m = np.hypot(xx - x, yy - 749.5) < 8.6; ys, xs = np.nonzero(m); a[ys, xs] = asal[ys, xs - x + 619]
    pita = daerah([(970, 326), (972, 282), (1000, 258), (1040, 240), (1062, 236), (1100, 244), (1136, 282), (1136, 326)]) & (f[..., 0] > 140) & (f[..., 0] - f[..., 2] > 66); pita = cv2.morphologyEx(pita.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0; pita = cv2.dilate(pita.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; pita = cv2.dilate(pita.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; kain(a, asal, pita, 1044, 200, 30, 26)
    for (u, v), w in (((( 1012, 326), (1040, 268)), 5), (((1100, 326), (1090, 262)), 9), (((1060, 326), (1068, 300)), 5)): g = np.zeros(a.shape[:2], np.uint8); cv2.line(g, u, v, 1, w); g = (g > 0) & pita; a[g] = (64, 40, 76)  # lipatan lengannya diteruskan
    lidah = daerah([(1200, 246), (1212, 249), (1243, 262), (1252, 278), (1255, 291), (1246, 293), (1241, 289), (1233, 289), (1230, 293), (1222, 290), (1208, 268)]); kain(a, asal, lidah, 1044, 200, 30, 26, .96)
    sisa = daerah([(1243, 262), (1266, 274), (1264, 292), (1250, 293)]) & ~lidah & (f[..., 0] - f[..., 2] > 70) & (xx < 1259); a[sisa] = (44, 28, 58)
    kuning = daerah([(74, 888), (158, 888), (158, 906), (138, 913), (100, 913), (74, 902)]) & (f[..., 0] - f[..., 2] > 55); lencana = cv2.dilate(cv2.morphologyEx(kuning.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), np.ones((3, 3), np.uint8)) > 0; ys, xs = np.nonzero(lencana); isi = asal[ys, xs]; g = np.zeros(a.shape[:2], np.uint8)
    for q in ([(82, 868), (104, 893)], [(108, 870), (104, 893)], [(126, 872), (104, 893)], [(56, 892), (80, 892)], [(74, 926), (104, 893)]): cv2.line(g, *q, 1, 4)
    a = cv2.inpaint(a, g, 3, cv2.INPAINT_TELEA); lub = (cv2.dilate(lencana.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0) & (yy < 910); kain(a, asal, lub, 1044, 200, 30, 26, .97); a[ys + 17, xs + 146] = isi; return a

if __name__ == '__main__':
    for n, h in (('abu', abu), ('pinjaman', pinjaman)): Image.fromarray(h()).save(f'{D}/halaman-{n}-gabungan.png')
