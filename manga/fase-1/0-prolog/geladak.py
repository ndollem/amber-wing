#!/usr/bin/env python3
"""Lapisan bergerak panel 2 Prolog: sepatu yang hanyut dan dua orang yang berlari masuk pintu. Latar di belakangnya diisi dulu sampai utuh.
Pakai: python3 manga/fase-1/0-prolog/geladak.py   (setelah topeng.py)"""
import os
import cv2, numpy as np
from PIL import Image
L = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lapisan')
SEPATU = [(154, 252), (160, 249), (161, 238), (170, 229), (183, 223), (187, 220), (188, 211), (193, 206), (199, 200), (194, 196), (194, 187), (200, 179), (208, 177), (217, 178), (222, 183), (225, 178), (238, 176), (240, 173), (255, 167), (272, 164), (284, 167), (291, 174), (292, 192), (291, 198), (296, 212), (299, 230), (299, 250), (290, 256), (262, 268), (236, 275), (205, 277), (175, 274), (156, 268), (154, 262)]
PELARI = {'pelari-1': [(319, 72), (324, 66), (331, 66), (336, 71), (336, 78), (341, 83), (347, 92), (349, 102), (351, 108), (349, 113), (343, 113), (340, 107), (338, 102), (338, 119), (335, 121), (335, 141), (334, 151), (331, 158), (323, 159), (320, 154), (321, 143), (315, 145), (311, 140), (311, 128), (310, 114), (306, 118), (297, 119), (294, 115), (296, 105), (303, 98), (303, 90), (310, 82), (318, 78)],
          'pelari-2': [(398, 72), (404, 69), (411, 70), (414, 75), (413, 81), (421, 86), (433, 93), (440, 101), (438, 107), (433, 106), (424, 102), (431, 118), (429, 124), (418, 126), (415, 140), (413, 150), (411, 166), (404, 169), (396, 166), (396, 156), (394, 144), (393, 126), (389, 128), (389, 119), (393, 104), (383, 108), (380, 114), (374, 112), (375, 106), (380, 100), (387, 90), (398, 82)]}

def topeng(a, q): m = np.zeros(a.shape[:2], 'uint8'); cv2.fillPoly(m, [np.array(q, 'int32')], 1); return m > 0

def tutup(a, m, batas=None):
    """tiap baris disambung dari kedua sisinya, dicerminkan, jadi alur papan dan dinding menyambung"""
    v = a.copy().astype(float)
    for y in np.nonzero(m.any(1))[0]:
        xs = np.nonzero(m[y])[0]; x0, x1 = xs.min() - 1, xs.max() + 1; lo, hi = batas or (0, a.shape[1] - 1); n = x1 - x0
        for x in range(x0 + 1, x1):
            if not m[y, x]: continue
            ki, ka = x0 - (x - x0) + 1, x1 + (x1 - x) - 1
            while ki < lo: ki += 7
            while ka > hi: ka -= 7
            v[y, x] = a[y, ki if (x - x0) / n < .5 or a[y, ka].astype(int).sum() > 260 else ka]
    return v.astype('uint8')

if __name__ == '__main__':
    a = np.array(Image.open(f'{L}/panel-2.png').convert('RGB')); m = topeng(a, SEPATU); simpan = lambda n, c, t: Image.fromarray(np.dstack([c, (t * 255).astype('uint8')])).save(f'{L}/{n}.png')
    simpan('sepatu', a, m)
    # sepatu terapung: sol terendam, garis air bergelombang dengan buih tipis
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; air = 262 - np.clip((xx - 235) / 65, 0, 1) * 13 - np.clip((180 - xx) / 26, 0, 1) * 6 + np.round(1.4 * np.sin(xx * .55)); b = a.copy(); t = m & (yy < air); buih = (np.abs(yy - air) < 1.2) & (xx > 152) & (xx < 301); b[buih] = (201, 176, 214); simpan('sepatu-apung', b, t | buih)
    w = tutup(a, cv2.dilate((m | topeng(a, [(156, 262), (300, 246), (300, 262), (240, 286), (160, 286)])).astype('uint8'), np.ones((3, 3), 'uint8')) > 0)
    p1, p2 = [topeng(a, q) for q in PELARI.values()]; simpan('pelari-1', a, p1); simpan('pelari-2', a, p2); g1, g2 = [cv2.dilate(p.astype('uint8'), np.ones((5, 5), 'uint8')) > 0 for p in (p1, p2)]
    # lorong: warna tiap baris dari dinding kanannya; daun pintu diteruskan dari bawah; dinding luar disalin dari pelat di kirinya
    for y, x in zip(*np.nonzero(g1 & (yy < 152))): w[y, x] = a[122 + (y - 66) % 22, x] if x < 305 else a[y, 696 - x] if x > 338 and 79 < y < 96 else a[y, (353 if y > 79 else 344) + abs((x - 305) % 14 - 7)]
    for y, x in zip(*np.nonzero(g2 & (yy < 152))): w[y, x] = a[y, x - 190]
    w = tutup(w, (g1 | g2) & (yy >= 152) & (xx < 366), (280, 370)); w = tutup(w, g2 & (yy >= 152), (366, 450))
    Image.fromarray(w).save(f'{L}/geladak-2.png'); k = np.zeros(m.shape, bool); k[20:152, 361:444] = True; simpan('kusen-2', w, k)
