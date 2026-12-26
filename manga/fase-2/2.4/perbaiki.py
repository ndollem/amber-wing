#!/usr/bin/env python3
"""Membetulkan halaman abu misi 2.4 lewat kode, tanpa CX: balutan merah Bayu di panel 10 pindah dari tangan kanan ke tangan kirinya.
Pakai: python3 manga/fase-2/2.4/perbaiki.py -> halaman-abu-gabungan.png"""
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
if __name__ == '__main__': Image.fromarray(abu()).save(f'{D}/halaman-abu-gabungan.png')
