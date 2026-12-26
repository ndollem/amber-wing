#!/usr/bin/env python3
"""Membetulkan halaman api misi 2.3 lewat kode, tanpa CX: pita kuning Bayu di panel 7 dihapus dari lengan kanannya (lengan kirinya tertutup tangan), dan tali sepatu Raka menjadi tali silang biasa.
Pakai: python3 manga/fase-2/2.3/perbaiki.py -> halaman-api-gabungan.png"""
import os
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__))
def daerah(q): m = np.zeros((1024, 1536), np.uint8); cv2.fillPoly(m, [np.array(q, np.int32)], 1); return m > 0
def api():
    a = np.array(Image.open(f'{D}/halaman-api.png').convert('RGB')); f = a.astype(int); asal = a.copy()
    pita = daerah([(1008, 514), (1064, 514), (1070, 560), (1058, 556), (1040, 541), (1022, 540), (1008, 556)]) & (f[..., 0] > 150) & (f[..., 0] - f[..., 2] > 75); pita = nd.binary_dilation(pita, iterations=2) & (np.mgrid[0:1024, 0:1536][1] > 1009)
    yy, xx = np.nonzero(pita); a[yy, xx] = asal[492 + (yy - 492) % 16, 1022 + (xx - 1022) % 12]  # kain lengan disalin dari atas pitanya
    lidah = daerah([(1363, 646), (1392, 636), (1412, 626), (1417, 632), (1424, 650), (1410, 655), (1386, 661), (1366, 667)]); b = ((np.mgrid[0:1024, 0:1536][0] // 2 + np.mgrid[0:1024, 0:1536][1] // 2) % 2)[lidah][:, None]; a[lidah] = np.where(b == 0, (86, 44, 48), (80, 40, 46))
    cv2.polylines(a, [np.array([(1363, 646), (1366, 667), (1386, 661), (1410, 655), (1424, 650)], np.int32)], False, (36, 22, 38), 2)
    T = [np.array(q, float) for q in ((1368, 648), (1381, 643), (1394, 638), (1407, 631))]; B = [np.array(q, float) for q in ((1372, 662), (1386, 658), (1400, 654), (1414, 649))]
    for i in range(3):
        for u, v in ((T[i], B[i + 1]), (B[i], T[i + 1])): cv2.line(a, tuple(int(z) for z in u), tuple(int(z) for z in v), (36, 22, 38), 4); cv2.line(a, tuple(int(z) for z in u), tuple(int(z) for z in v), (184, 100, 66), 2)
    return a
if __name__ == '__main__': Image.fromarray(api()).save(f'{D}/halaman-api-gabungan.png')
