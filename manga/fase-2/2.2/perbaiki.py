#!/usr/bin/env python3
"""Membetulkan halaman ikan misi 2.2 lewat kode, tanpa CX: Bayu kecil di panel 4 dan 7 memakai kacamata terbang, dan anak di panel 4 memegang toplesnya.
Pakai: python3 manga/fase-2/2.2/perbaiki.py -> halaman-ikan-gabungan.png. Toplesnya disalin dari panel 7. Kertas Sekar di panel 5 digambar ulang sebagai peta situasi (denah.py)."""
import os
import numpy as np
import denah
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); GELAP, EMAS, EMAS_TUA = (30, 20, 48), (232, 160, 62), (158, 92, 48)

def kacamata(a, x, y, r, tali):
    """satu lensa bulat dari samping dan talinya ke belakang kepala. tali = (x awal, y awal)"""
    tx, ty = tali
    for u in range(tx, x - r + 1):
        v = round(ty + (y - ty) * (u - tx) / max(1, x - r - tx))
        for d, w in ((-2, GELAP), (-1, EMAS_TUA), (0, EMAS_TUA), (1, GELAP)): a[v + d, u] = w
    for v in range(y - r - 1, y + r + 2):
        for u in range(x - r - 1, x + r + 2):
            j = np.hypot(u - x, v - y)
            if j <= r + .6: a[v, u] = GELAP if j > r - .5 else EMAS if j > r - 1.7 else (250, 214, 120) if v - y > .4 * (u - x) + .5 else (150, 122, 178)
    a[y - r // 3 - 1, x - r // 3] = (255, 246, 224)

def toples(a):
    """separuh kiri toples panel 7 dicerminkan, dikecilkan, dan ditaruh di balik tangan anak itu"""
    k = a[879:908, 1234:1247].copy(); k[11:25, 8:] = k[11:25, 7:8]; t = np.concatenate([k, k[:, ::-1][:, 1:]], 1); h, w = t.shape[:2]; m = np.zeros((h, w), bool)
    for v in range(h):
        g = np.nonzero(t[v].astype(int).sum(1) < 420)[0]
        if len(g) > 1: m[v, g[0]:g[-1] + 1] = True
    H, W = 24, 20; iy, ix = (np.arange(H) * h / H).astype(int), (np.arange(W) * w / W).astype(int); t, m = t[iy][:, ix], m[iy][:, ix]; y0, x0 = 635, 1070
    f = a[y0:y0 + H, x0:x0 + W].astype(int); yy, xx = np.mgrid[y0:y0 + H, x0:x0 + W]; tangan = (np.hypot((xx - 1085.5) / 5.6, (yy - 645.5) / 6) < 1) | (yy > 650) & (xx >= 1081); a[y0:y0 + H, x0:x0 + W][m & ~tangan] = t[m & ~tangan]

def ikan(denah_=True):
    a = np.array(Image.open(f'{D}/halaman-ikan.png').convert('RGB')); toples(a); kacamata(a, 1066, 624, 5, (1047, 622)); kacamata(a, 1221, 846, 7, (1190, 843)); return denah.tempel(a) if denah_ else a

if __name__ == '__main__': Image.fromarray(ikan()).save(f'{D}/halaman-ikan-gabungan.png')
