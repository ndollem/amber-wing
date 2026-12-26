#!/usr/bin/env python3
"""Perbaikan halaman CX misi 2.1 lewat kode. Pakai: python3 manga/fase-2/2.1/gabung.py
halaman-bayangan-gabungan.png = versi terbaru CX, dengan panel 3 dari versi-1 (langit di atas kapalnya amber) dan pantulan tipis kapal di mata Gilang. Kedua gambar asli CX tidak diubah."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import cv2, numpy as np
from PIL import Image
import lapis as lp
UK = (1024, 1536); GARIS = (13, 14, 62)
PANEL3 = [(615, 21), (1515, 21), (1515, 448), (503, 448)]

def buka(n): return np.array(Image.open(f'{D}/{n}.png').convert('RGB'))
def bayangan(pantul=True):
    a, b = buka('halaman-bayangan'), buka('halaman-bayangan-versi-1')
    # panel versi-1 lebih pendek 25 baris: baris langit polos di antara perut kapal dan bendera ditambah, gambar lainnya tidak diregang
    sisip, dari = 25, np.arange(297, 303); langit = b[np.concatenate([dari, dari[::-1]] * 3)[:sisip]]; c = np.concatenate([b[:300], langit, b[300:]])[:1024]
    c = np.roll(c, 36, 1); dalam = lp.poli(UK, PANEL3); kasar = lp.poli(UK, [(572 + 36, 20), (1536, 20), (1536, 449), (465 + 36, 449)]); ada = lp.kurus(kasar, 6) & (np.mgrid[0:1024, 0:1536][0] < 444)
    _, ix = lp.nd.distance_transform_edt(~ada, return_indices=True); c = c[ix[0], ix[1]]; a[dalam] = c[dalam]
    cv2.polylines(a, [np.array(PANEL3, np.int32)], True, GARIS, 4)
    if pantul:  # lengkung toska tipis di atas iris, mengikuti bentuk matanya
        f = a.astype(int); iris = (f[..., 0] - f[..., 2] > 40) & (f.sum(2) < 420) | (f.sum(2) < 200)
        for cx, cy, r in MATA:
            yy, xx = np.mgrid[0:1024, 0:1536] // 2 * 2; d = np.hypot(xx - cx, (yy - cy)); busur = (np.abs(np.hypot(xx - cx, yy - cy - 12) - r * 1.42) < 1.1) & (d < r - 2) & iris; a[busur] = (a[busur] * .45 + np.array((62, 150, 164)) * .55).astype(np.uint8)
    return a
MATA = [(1124, 537, 19), (1229, 533, 16)]
if __name__ == '__main__': Image.fromarray(bayangan()).save(f'{D}/halaman-bayangan-gabungan.png')
