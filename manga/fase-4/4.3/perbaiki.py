#!/usr/bin/env python3
"""Halaman tokoh 4.3 yang sudah dibetulkan. Pakai: python3 manga/fase-4/4.3/perbaiki.py -> halaman-dekat-1-gabungan.png dan halaman-dekat-2-gabungan.png. Berkas asli CX tidak diubah.
Halaman 1 memakai revisi 2 dari CX (panel kokpit berhadapan: pilotnya samar di balik pantulan kanopi)."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
def satu(): return buka(f'{D}/halaman-dekat-1-revisi-2.png')
def dua():
    a = buka(f'{D}/halaman-dekat-2.png'); asal = a.copy()
    # panel 4: pantulan Marsekal belum bertopi. Topinya menjadi kaca gelap, lalu rambut dan dahinya diteruskan dengan nada yang sama redupnya
    topi = daerah([(288, 440), (330, 420), (560, 408), (568, 420), (566, 500), (550, 522), (536, 520), (526, 506), (500, 490), (470, 474), (440, 466), (410, 467), (394, 471), (342, 473), (330, 482), (322, 500), (300, 516), (286, 500)]); kaca = daerah([(212, 440), (280, 436), (274, 520), (200, 560)]); a[topi] = isi_bintik(a, topi, kaca, 14, kaca)[topi]
    K = Kuas(a, (292, 416, 566, 530)); KL = (138, 76, 64); GR = (44, 30, 46)
    K.isi([(396, 476), (406, 462), (424, 456), (448, 455), (476, 459), (502, 472), (522, 490), (536, 520), (526, 508), (500, 492), (470, 477), (440, 470)], KL)
    def helai(q, t, w):
        """satu ikal rambut: tebal di pangkal, meruncing ke ujung"""
        q = np.array(q, float); u = np.linspace(0, 1, 26); T = np.linspace(0, 1, len(q)); c = np.stack([np.interp(u, T, q[:, 0]), np.interp(u, T, q[:, 1])], 1); c = np.stack([np.convolve(np.pad(c[:, k], 3, 'edge'), np.ones(7) / 7, 'valid') for k in (0, 1)], 1); n = np.gradient(c, axis=0); n = np.stack([-n[:, 1], n[:, 0]], 1) / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-6); h = (t * np.sin(np.pi * np.clip(u * .82 + .16, 0, 1)) ** .8)[:, None]; K.isi([*map(tuple, c + n * h), *map(tuple, (c - n * h)[::-1])], w)
    H1, H2, H3 = (74, 56, 72), (98, 76, 90), (124, 98, 106)   # rambut disisir ke belakang, sebagian hilang di gelapnya kaca
    for q, t, w in (([(530, 500), (524, 474), (500, 452), (470, 440), (440, 438)], 5.5, GR), ([(520, 488), (500, 456), (460, 438), (410, 436), (360, 450), (330, 474)], 15, GR), ([(470, 458), (430, 448), (380, 456), (340, 478), (318, 500)], 14, GR),
        ([(526, 492), (512, 466), (486, 449), (452, 440)], 5, H1), ([(504, 474), (482, 454), (446, 440), (400, 436), (356, 448)], 5.5, H1), ([(498, 470), (468, 452), (430, 444), (384, 446), (344, 462), (316, 474)], 5.5, H2), ([(470, 458), (440, 452), (404, 452), (364, 464), (334, 482), (310, 486)], 5.5, H1), ([(446, 455), (416, 456), (384, 464), (354, 478), (326, 496)], 5, H2), ([(420, 458), (396, 466), (370, 478), (346, 488)], 4.5, H3), ([(486, 462), (456, 447), (418, 441), (376, 446)], 2.2, H3), ([(456, 456), (424, 450), (386, 456), (352, 470), (326, 480)], 2.2, H3), ([(518, 480), (502, 461), (480, 449)], 2, H2), ([(404, 462), (408, 472), (400, 484)], 3.4, H2), ([(514, 478), (524, 490), (524, 504)], 3, H2)): helai(q, t, w)
    K.isi([(420, 462), (440, 457), (464, 458), (488, 465), (508, 478), (522, 494), (530, 508), (516, 502), (500, 491), (470, 476), (440, 469), (418, 470)], KL); [helai(q, t, w) for q, t, w in (([(500, 472), (478, 458), (452, 448), (420, 446)], 2.6, H1), ([(516, 486), (506, 470), (490, 456)], 2.4, H1), ([(474, 462), (450, 453), (424, 451)], 2., H2))]
    K.garis([(432, 464), (452, 463), (472, 469)], (106, 56, 54), 1.4); K.garis([(424, 470), (446, 469.4)], (106, 56, 54), 1.2); K.jadi()
    # panel 5: sarung tangannya di tangan kiri. Dilihat dari belakang, tangan kirinya ada di kiri gambar: kedua tangan bertukar tempat
    b = asal.copy(); x0, x1 = 644, 956; b[:, x0:x1 + 1] = asal[:, x0:x1 + 1][:, ::-1]; m = daerah([(646, 396), (954, 400), (954, 505), (646, 505)]) & daerah([(616, 392), (942, 400), (974, 506), (650, 506)]) & daerah([(1600 - 630, 392), (1600 - 930, 400), (1600 - 960, 506), (1600 - 664, 506)]); a[m] = b[m]
    r_ = daerah([(880, 500), (892, 500), (892, 512), (880, 512)]); polos = daerah([(850, 500), (876, 500), (876, 530), (850, 530)]); a[r_] = isi_bintik(a, r_, polos, 6, polos)[r_]
    # panel 2: Bayu bersarung tangan cokelat
    f = asal.astype(int); q = (daerah([(913, 312), (948, 312), (950, 368), (913, 364)]) | daerah([(1014, 332), (1036, 332), (1037, 372), (1014, 372)])) & (f[..., 0] > 150) & (f[..., 0] - f[..., 2] > 60); l = f.mean(2); a[q] = np.stack([np.interp(l, [110, 150, 175], v) for v in ((84, 120, 168), (46, 68, 98), (44, 52, 62))], -1).astype(np.uint8)[q]; K = Kuas(a, (908, 306, 1040, 340)); K.garis([(917, 314), (926, 316.6), (936, 315)], NAVY, 1.8); K.jadi()
    # panel 6: garis usia di wajah Solheim, seperti di lembarnya
    K = Kuas(a, (1284, 424, 1336, 474)); W = (206, 130, 94)
    for g in ([(1303, 443), (1307, 445.4), (1311, 445)], [(1321, 443), (1326, 444.6), (1329, 443.4)], [(1309, 453), (1307.6, 458), (1309, 463)], [(1331, 452), (1331.6, 457), (1330, 462)], [(1306, 429.4), (1312, 428.4), (1318, 429.2)], [(1298, 440), (1300.6, 443)]): K.garis(g, W, 1.1)
    K.jadi(); return a
if __name__ == '__main__': Image.fromarray(satu()).save(f'{D}/halaman-dekat-1-gabungan.png'); Image.fromarray(dua()).save(f'{D}/halaman-dekat-2-gabungan.png')
