#!/usr/bin/env python3
"""Membetulkan halaman misi 2.4 lewat kode, tanpa CX. Pakai: python3 manga/fase-2/2.4/perbaiki.py
halaman-abu-gabungan.png: balutan merah di tangan kanan Bayu di panel 10 dihapus; tangan kirinya yang terbalut ada di luar panel.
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
    return a
LAMPU = [round(590 + i * 358 / 19) for i in range(20)]
def kain(c, asal, m, x0, y0, w, h, gelap=1.):
    """isi m dengan kain polos di (x0, y0) seluas w x h, dicerminkan bolak-balik supaya butirnya menyambung"""
    ys, xs = np.nonzero(m); u, v = (xs - x0) % (2 * w), (ys - y0) % (2 * h); c[ys, xs] = asal[y0 + np.where(v < h, v, 2 * h - 1 - v), x0 + np.where(u < w, u, 2 * w - 1 - u)] * gelap
def pinjaman():
    a = np.array(Image.open(f'{D}/halaman-pinjaman.png').convert('RGB')); asal = a.copy(); f = a.astype(float); yy, xx = np.mgrid[0:1024, 0:1536]
    for x in range(581, 958): a[738:762, x] = asal[738:762, 626 + (x // 2 * 2) % 4]  # papan di sela lampu
    for x in LAMPU: m = np.hypot(xx - x, yy - 749.5) < 8.6; ys, xs = np.nonzero(m); a[ys, xs] = asal[ys, xs - x + 619]
    pita = daerah([(970, 326), (972, 282), (1000, 258), (1040, 240), (1062, 236), (1100, 244), (1136, 282), (1136, 326)]) & (f[..., 0] > 140) & (f[..., 0] - f[..., 2] > 66); pita = cv2.morphologyEx(pita.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0; pita = cv2.dilate(pita.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; pita = cv2.dilate(pita.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; kain(a, asal, pita, 1044, 200, 30, 26)
    for q in ([(1097, 236), (1112, 236), (1116, 262), (1126, 288), (1134, 300), (1124, 302), (1112, 284), (1102, 262)], [(1040, 244), (1052, 240), (1036, 266), (1020, 294), (1008, 306), (1014, 288), (1028, 264)], [(1066, 286), (1072, 288), (1062, 308), (1050, 326), (1044, 326), (1056, 304)]): kain(a, asal, daerah(q) & pita, 1098, 205, 10, 30)  # lipatan lengannya diteruskan, meruncing
    lidah = daerah([(1200, 246), (1212, 249), (1243, 262), (1252, 278), (1255, 291), (1246, 293), (1241, 289), (1233, 289), (1230, 293), (1222, 290), (1208, 268)]); kain(a, asal, lidah, 1044, 200, 30, 26, .96)
    sisa = daerah([(1243, 262), (1266, 274), (1264, 292), (1250, 293)]) & ~lidah & (f[..., 0] - f[..., 2] > 70) & (xx < 1259); a[sisa] = (44, 28, 58)
    kuning = daerah([(74, 888), (158, 888), (158, 906), (138, 913), (100, 913), (74, 902)]) & (f[..., 0] - f[..., 2] > 55); lencana = cv2.dilate(cv2.morphologyEx(kuning.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), np.ones((3, 3), np.uint8)) > 0; ys, xs = np.nonzero(lencana); isi = asal[ys, xs]; g = np.zeros(a.shape[:2], np.uint8)
    for q in ([(82, 868), (104, 893)], [(108, 870), (104, 893)], [(126, 872), (104, 893)], [(56, 892), (80, 892)], [(74, 926), (104, 893)]): cv2.line(g, *q, 1, 4)
    a = cv2.inpaint(a, g, 3, cv2.INPAINT_TELEA); jari = daerah([(101, 928), (102, 915), (109, 909), (126, 909), (143, 914), (160, 924), (168, 933), (120, 934)]) | daerah([(150, 922), (150, 909), (156, 901), (165, 901), (179, 913), (192, 934), (170, 936)]); lub = (cv2.dilate(lencana.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0) & ~jari | (g > 0); boleh = (f[..., 0] - f[..., 2] < 24) & (f.sum(2) > 150) & ~cv2.dilate(lub.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (xx < 196) & (yy > 862) & (yy < 940); ok = boleh.astype(np.float32); h = f.astype(np.float32); d = cv2.GaussianBlur(h * ok[..., None], (0, 0), 7) / np.maximum(cv2.GaussianBlur(ok, (0, 0), 7), 1e-5)[..., None]; a[lub] = np.clip(d * (1 + .04 * (((yy // 2 + xx // 2) % 2) * 2 - 1))[..., None], 0, 255)[lub]
    a[lencana & jari & (yy < 914)] = (32, 22, 46); a[ys + 14, xs + 134] = isi; return a

if __name__ == '__main__':
    for n, h in (('abu', abu), ('pinjaman', pinjaman)): Image.fromarray(h()).save(f'{D}/halaman-{n}-gabungan.png')
