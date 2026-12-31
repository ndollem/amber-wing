#!/usr/bin/env python3
"""Gerak misi 2.4, pembuka (M = abu, T1 sampai T4 = titip) dan penutup (T5 sampai TX, P = pinjaman). Pakai: python3 manga/fase-2/2.4/gerak.py [buka] [tutup]
Hasilnya gerak-buka.json dan gerak-tutup.json. Titik dalam pixel halaman, waktu dari rekaman final di vo/."""
import functools, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak', D]
import cv2, perbaiki, lapis as lp
from shapely.geometry import Polygon
from panel import *
from rapi import RAPI, keras, potong_rapi
J = 'jauh'
LANGIT = [(112, 56, 62), (122, 62, 64), (134, 68, 67), (146, 74, 70), (158, 82, 74), (170, 90, 78), (184, 98, 82), (100, 52, 60)]  # langit abu, dari atas ke bawah
def BD(garis, poros, *k, **o): return (garis, poros, dict(kunci=kt(*k), **o) if k else o)
def besar(q, r): return [(round(x), round(y)) for x, y in Polygon(q).buffer(0).buffer(r, join_style=1).exterior.coords]
def ikut_suara(mp3, mulai, lama, ucap, *dasar, y=0., r=0., dt=.1):
    """kunci dasar ditambah gerak yang mengikuti keras suara, hanya selama ucapan tokoh itu (awal dan akhir dalam detik panel)"""
    v = keras(f'{D}/vo/{mp3}.mp3'); t = np.arange(0, lama + dt, dt); a = np.convolve(np.pad([v[min(len(v) - 1, int((mulai + z) * 20))] for z in t], 1, 'edge'), [.25, .5, .25], 'valid') * np.any([(t >= p) & (t <= q) for p, q in ucap], 0); K = kt(*dasar); T = [q['t'] for q in K]; w = lambda s: np.interp(t, T, [q.get(s, 0) for q in K])
    return [(round(float(q), 2), dict(x=float(i), y=float(j + y * b), r=float(h + r * b * (.6 + .4 * np.sin(q * 5.6))), lengkung='lurus')) for q, i, j, h, b in zip(t, w('x'), w('y'), w('r'), a)]
def jembatan(c, m):
    """tiap baris lubang diteruskan dari warna di kiri dan kanannya, jadi anak tangga dan garis mendatar tetap menyambung"""
    a = c.astype(float); o = c.copy()
    for y in np.nonzero(m.any(1))[0]:
        x = np.nonzero(m[y])[0]
        for r in np.split(x, np.nonzero(np.diff(x) > 1)[0] + 1): k, n = np.median(a[y, max(0, r[0] - 7):r[0] - 1], 0), np.median(a[y, r[-1] + 2:r[-1] + 8], 0); w = np.linspace(0, 1, len(r))[:, None]; o[y, r] = np.clip((k * (1 - w) + n * w) * (1 + .03 * (((r // 2 + y // 2) % 2) * 2 - 1))[:, None], 0, 255)
    return o
def tanpa_abu(a):
    """serpih abu yang digambar diam di langit dihapus dari halaman, karena abunya dibuat jatuh"""
    f = a.astype(int); m = (f[..., 0] > 175) & (f[..., 1] > 108) & (f[..., 2] > 78) & (f[..., 0] - f[..., 2] < 135); lab, n = lp.nd.label(m, np.ones((3, 3))); u = np.bincount(lab.ravel()); out = np.zeros(UK, np.uint8); L = np.array(LANGIT)
    for i, s in enumerate(lp.nd.find_objects(lab), 1):
        if u[i] > 330: continue
        y0, y1, x0, x1 = max(0, s[0].start - 4), s[0].stop + 4, max(0, s[1].start - 4), s[1].stop + 4; q = lab[y0:y1, x0:x1] == i; ring = lp.nd.binary_dilation(q, iterations=4) & ~lp.nd.binary_dilation(q, iterations=2); w = f[y0:y1, x0:x1][ring]
        if len(w) and (np.abs(w[:, None] - L[None]).max(2).min(1) < 20).mean() > .8: out[y0:y1, x0:x1] |= lp.nd.binary_dilation(q, iterations=2)
    return cv2.inpaint(a, out, 3, cv2.INPAINT_TELEA)
BUTIR = (1 + .025 * (((np.mgrid[0:1024, 0:1536][0] // 2 + np.mgrid[0:1024, 0:1536][1] // 2) % 2) * 2 - 1))[..., None]
def langit(n, bawah, c):
    """bekas benda di langit abu diisi warna langit baris itu sendiri, tanpa serpih"""
    a = np.array(Image.open(f'{D}/lapisan/{n}.png').convert('RGB')); m = (c != a).any(2); m = lp.gemuk(m, 1); cocok = (np.abs(a.astype(int)[..., None, :] - np.array(LANGIT)[None, None]).max(3).min(2) < 14) & ~m; ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, max(0, xs.min() - 40), min(1536, xs.max() + 41); W = {y: np.median(a[y, x0:x1][cocok[y, x0:x1]], 0) for y in range(y0, y1) if cocok[y, x0:x1].sum() > 12}; Y = sorted(W); w = np.stack([np.interp(np.arange(1024), Y, [W[y][i] for y in Y]) for i in range(3)], -1); w = cv2.GaussianBlur(w[:, None].astype(np.float32), (1, 9), 0)[:, 0]
    q = m & (np.mgrid[0:1024, 0:1536][0] < bawah); c = c.copy(); c[q] = np.clip(w[:, None] * BUTIR, 0, 255)[q]; return c
def mulus(a, m, boleh, s=9):
    """daerah m diisi dari pixel boleh di sekitarnya, menyatu tanpa sambungan, dengan butir yang sama"""
    ok = (boleh & ~m).astype(np.float32); f = a.astype(np.float32); d, w0 = np.zeros_like(f), np.zeros(UK, np.float32)
    for t in (s, s * 3, s * 9): b = cv2.GaussianBlur(ok, (0, 0), t); v = cv2.GaussianBlur(f * ok[..., None], (0, 0), t) / np.maximum(b, 1e-6)[..., None]; w = np.clip(b * 7, 0, 1) * (1 - w0); d += v * w[..., None]; w0 += w
    c = a.copy(); c[m] = np.clip(d / np.maximum(w0, 1e-3)[..., None] * BUTIR, 0, 255)[m]; return c
def tetes_(x, y, L, asli):
    """setetes air mata kecil, bentuknya sama dengan di 2.2"""
    yy, xx = np.mgrid[0:14, 0:10] + .5; b = lambda t: (np.hypot(xx - 5, yy - 9) < 3.9 - t) | (np.abs(xx - 5) < 3.6 * ((yy - .6).clip(0) / 8) ** 1.4 - t) & (yy < 8.6); a = np.zeros((14, 10, 4), np.uint8); a[b(0)] = (196, 122, 104, 255); a[b(1)] = (252, 226, 208, 255); a[(np.abs(xx - 3.8) < 1) & (yy > 7) & (yy < 10)] = (255, 255, 250, 255); return a
def TETES(k, x, y, lama, tiap, jatuh=34, mulai=.6):
    TETES_[k] = (x, y); LAIN[k].setdefault('lapis_', {})['tetes'] = functools.partial(simpan_tetes, k); K = [(0, dict(a=0, y=0, s=.5))]
    t = mulai
    while t + 1.9 < lama: K += [(t, dict(a=0, y=0, s=.5, lengkung='lurus')), (t + .5, dict(a=1, y=1, s=1)), (t + 1.0, dict(a=1, y=4, s=1)), (t + 1.75, dict(a=1, y=jatuh, s=1, lengkung='jatuh')), (t + 1.85, dict(a=0, y=jatuh + 2, s=1, lengkung='lurus'))]; t += tiap
    return Lp('tetes', 0, piv=(x, y), kunci=kt(*K))
TETES_ = {}
def simpan_tetes(k, L, asli): x, y = TETES_[k]; Image.fromarray(tetes_(x, y, L, asli)).save(f'{L}/{k}-L-tetes.png'); return (x - 5, y - 2, x + 5, y + 12)
HAL = {'halaman-abu': lambda: tanpa_abu(perbaiki.abu()), 'halaman-titip': lambda: tanpa_abu(np.array(Image.open(f'{D}/halaman-titip.png').convert('RGB'))), 'halaman-pinjaman': perbaiki.pinjaman}

BENTUK = {
'M1': [(31, 28), (338, 28), (398, 338), (31, 338)], 'M2': [(367, 28), (1076, 28), (1014, 338), (432, 338)], 'M3': [(1106, 28), (1506, 28), (1506, 338), (1039, 338)], 'M4': [(31, 365), (366, 365), (298, 655), (31, 655)], 'M5': lp.elips(490, 507, 139, 145), 'M6': [(617, 365), (1110, 365), (1062, 655), (603, 655), (636, 590), (648, 545), (652, 505), (648, 455), (636, 410)],
'M7': [(1137, 365), (1505, 365), (1505, 655), (1089, 655)], 'M8': [(31, 685), (602, 685), (537, 998), (31, 998)], 'M9': [(631, 685), (974, 685), (1038, 998), (562, 998)], 'MX': [(1001, 685), (1505, 685), (1505, 998), (1066, 998)],
'T1': [(28, 29), (520, 29), (447, 351), (28, 351)], 'T2': [(546, 29), (1051, 29), (977, 351), (475, 351)], 'T3': [(1080, 29), (1508, 29), (1508, 351), (1006, 351)], 'T4': [(28, 381), (420, 381), (342, 692), (28, 692)], 'T5': lp.elips(537, 534, 136, 156), 'T6': [(655, 382), (1217, 382), (1154, 692), (640, 692), (677, 615), (688, 579), (693, 532), (688, 482), (672, 439)],
'T7': [(1243, 381), (1508, 381), (1508, 692), (1177, 692)], 'T8': [(27, 718), (646, 718), (579, 1003), (27, 1003)], 'T9': [(668, 718), (1046, 718), (979, 1003), (603, 1003)], 'TX': [(1070, 718), (1508, 718), (1508, 1003), (1005, 1003)],
'P1': [(27, 26), (530, 26), (440, 325), (27, 325)], 'P2': [(557, 26), (1032, 26), (943, 325), (462, 325)], 'P3': [(1057, 26), (1508, 26), (1508, 325), (968, 325)], 'P4': [(27, 352), (476, 352), (450, 410), (434, 480), (425, 550), (418, 636), (27, 636)], 'P5': lp.elips(585, 490, 126, 140), 'P6': [(699, 352), (1096, 352), (1037, 636), (699, 636), (709, 607), (727, 547), (730, 500), (728, 450), (719, 400)],
'P7': [(1120, 352), (1508, 352), (1508, 636), (1056, 636)], 'P8': [(27, 663), (398, 663), (339, 998), (27, 998)], 'P9': [(425, 663), (1214, 663), (1131, 998), (363, 998)], 'PX': lp.elips(1356, 836, 154, 161)}
P, LAIN, H = {}, {k: dict(celah=6, garis=3, isi='halus') for k in BENTUK}, {}

# ---------- potongan ----------
for k in BENTUK: RAPI[k] = dict(lapis={}, celah=1)
def abu_(k, tinggi, L, asli):
    """selembar abu untuk jatuh di depan panel: serpih miring, jarang, tiga ukuran"""
    xs, ys = zip(*BENTUK[k]); x0, x1, y0, y1 = int(min(xs)) - 30, int(max(xs)) + 60, int(min(ys)) - tinggi, int(max(ys)) + 10; w, h = x1 - x0, y1 - y0; a = np.zeros((h, w, 4), np.uint8); r = np.random.default_rng(sum(map(ord, k)))
    for i in range(int(w * h / 5200)): s = float(r.choice([1.6, 2.4, 3.6, 5.2], p=[.45, .3, .18, .07])); x, y = r.uniform(6, w - 6), r.uniform(6, h - 6); cv2.ellipse(a, (int(x) // 2 * 2, int(y) // 2 * 2), (max(1, round(s * 1.35)), max(1, round(s * .62))), float(r.uniform(-65, -25)), 0, 360, (*[(246, 208, 178), (232, 178, 150), (252, 222, 196)][i % 3], 255), -1)
    Image.fromarray(a).save(f'{L}/{k}-L-abu.png'); return (x0, y0, x1, y1)
def ABU(k, lama, laju=26, tinggi=None):
    xs, ys = zip(*BENTUK[k]); q = LAIN[k].setdefault('lapis_', {}); t = max(tinggi or 0, int(lama * laju) + 20); LAIN[k]['abu'] = max(LAIN[k].get('abu', 0), t); q['abu'] = functools.partial(abu_, k, LAIN[k]['abu']); return Lp('abu', 0, piv=(min(xs), min(ys)), kunci=kt((0, dict(x=0, y=0)), (round(lama, 2), dict(x=-lama * 5, y=lama * laju, lengkung='lurus'))))
KAKI = [(116, 24), (118, 85), (120, 95), (112, 120), (102, 142), (101, 156), (112, 166), (126, 175), (124, 195), (118, 212), (106, 226), (96, 245), (88, 268), (78, 280), (71, 293), (73, 313), (90, 321), (140, 325), (169, 321), (189, 300), (191, 260), (183, 256), (181, 232), (177, 200), (180, 193), (197, 193), (233, 181), (241, 168), (247, 145), (259, 125), (262, 90), (275, 60), (288, 24)]
RAPI['M1'] = dict(lanjut=30, lapis=dict(kaki=besar(KAKI, 1)), persis=['kaki'], celah=2, dekat=99, lunak=6)
KEPALA = [(400, 342), (424, 335), (427, 305), (432, 288), (450, 280), (470, 281), (483, 295), (483, 312), (487, 318), (500, 318), (505, 305), (513, 296), (530, 293), (546, 299), (554, 318), (570, 321), (580, 313), (589, 310), (587, 305), (593, 295), (612, 290), (629, 295), (633, 312), (634, 321), (644, 320), (650, 312), (663, 311), (668, 321), (679, 318), (683, 309), (697, 305), (707, 314), (712, 321), (721, 311), (723, 299), (734, 291), (750, 287), (765, 294), (771, 308), (769, 322), (784, 323), (791, 311), (797, 297), (812, 290), (830, 292), (843, 301), (847, 315), (858, 321), (859, 311), (872, 306), (887, 311), (895, 319), (909, 319), (919, 309), (923, 299), (934, 294), (949, 296), (959, 307), (961, 319), (966, 317), (973, 307), (967, 295), (973, 279), (990, 268), (1010, 266), (1026, 282), (1034, 342)]
EMAS = [(360, 24), (741, 24), (739, 45), (754, 49), (753, 61), (739, 73), (731, 88), (729, 102), (717, 104), (701, 116), (689, 123), (681, 140), (685, 158), (732, 154), (735, 160), (729, 173), (707, 181), (695, 195), (695, 222), (693, 240), (700, 255), (691, 266), (685, 279), (665, 283), (651, 300), (637, 317), (630, 342), (360, 342)]
def dinding(c):
    """dinding gelap di balik tepi keemasan: disalin dari kanannya dengan geseran searah garis bangunannya, jadi atap tetap lurus dan tiang tetap sejajar"""
    a = np.array(Image.open(f'{D}/lapisan/halaman-abu.png').convert('RGB')); c = c.copy(); m = lp.poli(UK, besar(EMAS, 3)) | lp.poli(UK, [(706, 76), (738, 76), (736, 112), (700, 118)]); ys, xs = np.nonzero(m & lp.poli(UK, BENTUK['M2'])); miring = np.interp(ys, [24, 70, 80, 118, 134, 160, 176, 342], [-.15, -.15, -.41, -.41, -.1, -.1, 0, 0]); belum = np.ones(len(ys), bool); tegak_ = (ys > 159) & (xs > 692)
    for t in range(2, 130, 2): sy, sx = (ys + t).clip(0, 270), np.round(xs - .105 * t).astype(int); ada = belum & tegak_ & (ys + t < 270) & ~lp.gemuk(m, 1)[sy, sx]; c[ys[ada], xs[ada]] = a[sy[ada], sx[ada]]; belum &= ~ada  # tiang diteruskan ke atas menurut miringnya sendiri
    for t in range(22, 90, 22): sx, sy = np.minimum(xs + t, 1074), np.round(ys + miring * t).astype(int).clip(27, 336); ada = belum & ~m[sy, sx]; c[ys[ada], xs[ada]] = a[sy[ada], sx[ada]]; belum &= ~ada
    return c
RAPI['M2'] = dict(akhir=dinding, lanjut=20, lapis=dict(kepala=KEPALA, emas=EMAS), persis=['kepala', 'emas'], celah=1, dekat=99, lunak=6)
RAPI['M3'] = dict(lanjut=20, lapis=dict(togar=[(1084, 262), (1090, 243), (1104, 225), (1106, 205), (1116, 185), (1133, 172), (1136, 165), (1114, 160), (1114, 145), (1128, 133), (1138, 127), (1136, 122), (1144, 113), (1146, 95), (1158, 78), (1180, 67), (1215, 63), (1238, 73), (1240, 58), (1260, 42), (1290, 34), (1317, 37), (1334, 54), (1338, 75), (1336, 102), (1345, 95), (1362, 84), (1385, 81), (1416, 89), (1431, 104), (1433, 125), (1428, 133), (1447, 142), (1455, 163), (1467, 178), (1467, 195), (1474, 220), (1482, 250), (1484, 270), (1470, 295), (1450, 312), (1440, 322), (1445, 342), (1160, 342), (1140, 326), (1118, 318), (1098, 292)]), bersih=dict(togar=(LANGIT, 15)), celah=3, lunak=9, contoh=[[(1112, 30), (1225, 30), (1225, 58), (1150, 72), (1118, 110)], [(1350, 30), (1502, 30), (1502, 74), (1442, 92), (1352, 78)]])
PENA = [(163, 573), (170, 559), (184, 542), (192, 537), (184, 524), (186, 512), (199, 488), (209, 478), (216, 456), (226, 444), (244, 440), (300, 437), (330, 408), (340, 405), (351, 415), (349, 430), (323, 456), (338, 476), (342, 480), (314, 662), (199, 662), (207, 640), (217, 628), (206, 607), (172, 575)]
def meja(c):
    """kertas, papan, dan langit di balik tangan diteruskan miring mengikuti tepi papannya"""
    c = c.copy(); a = np.array(Image.open(f'{D}/lapisan/halaman-abu.png').convert('RGB')); m = lp.poli(UK, besar(PENA, 5)); ys, xs = np.nonzero(m); belum = np.ones(len(ys), bool)
    for d in range(2, 260, 2):
        sy, sx = ys - d, np.round(xs - .43 * d).astype(int); ada = belum & (sy > 392) & ~m[sy.clip(0), sx.clip(0, 1535)] & (sx > 34); c[ys[ada], xs[ada]] = a[sy[ada], sx[ada]]; belum &= ~ada
    k = belum; c[ys[k], xs[k]] = a[560 + ys[k] % 24, 184 + xs[k] % 1]; t = m & (np.mgrid[0:1024, 0:1536][1] < 228 + (np.mgrid[0:1024, 0:1536][0] - 370) * .41 - 3); ys, xs = np.nonzero(t); c[ys, xs] = a[388 + (ys - 388) % 12, 190 + (xs - 190) % 24]; return c
RAPI['M4'] = dict(akhir=meja, lapis=dict(tangan=PENA), persis=['tangan'], lepas=('tangan',), celah=3, lunak=5)
CORET = [((50, 592), (171, 566)), ((54, 620), (177, 592))]
def coretan(b, i, L, asli):
    (xa, ya), (xb, yb) = CORET[b]; f = lambda t: (int(xa + (xb - xa) * t), int(ya + (yb - ya) * t + 1.5 * np.sin(t * 9))); g = np.zeros(UK, np.uint8); cv2.line(g, f(i / 8), f((i + 1) / 8), 1, 4); c = asli.copy(); c[g > 0] = (40, 26, 52); return simpan(L, f'M4-L-c{b}{i}', c, g > 0)
def lengan_wulan(L, asli, kotak):
    """punggung tangan dan lengan bajunya dilanjutkan ke luar garis panel: tangan membulat turun, masuk ke lengan baju ungu bertepi emas"""
    x0, y0, x1, y1 = kotak['tangan']; v = np.array(Image.open(f'{L}/M4-L-tangan.png')); c = asli.copy(); m = np.zeros(UK, bool); m[y0:y1, x0:x1] = v[..., 3] > 0; batas = lp.poli(UK, [(27, 361), (371, 361), (301, 660), (27, 660)]); m &= lp.kurus(batas, 13); yy, xx = np.mgrid[0:1024, 0:1536]
    kulit = lp.poli(UK, [(322, 452), (338, 458), (352, 470), (364, 488), (371, 512), (370, 540), (361, 570), (348, 596), (340, 618), (270, 618), (290, 560), (306, 500)]) & ~m; baju = lp.poli(UK, [(276, 603), (300, 599), (330, 598), (352, 603), (372, 618), (388, 642), (398, 672), (404, 706), (150, 706), (199, 655), (240, 640)]) & ~m & ~(kulit & (yy < 600))
    warna = np.where(((xx - 352) * .5 + (yy - 530) * .3 > 0)[..., None], (206, 112, 70), (250, 148, 86)); c[kulit] = np.clip(warna * BUTIR, 0, 255)[kulit]; lipat = ((xx - 250) * .8 + (yy - 600) * .5) % 62 < 15; c[baju] = np.clip(np.where(lipat[..., None], (74, 48, 88), (118, 74, 118)) * BUTIR, 0, 255)[baju]; g = np.zeros(UK, np.uint8); e = np.zeros(UK, np.uint8)
    cv2.polylines(e, [np.array([(286, 603), (330, 601), (352, 606), (371, 620), (386, 643), (397, 674)], np.int32)], False, 1, 5); q = (e > 0) & baju; c[q] = (250, 172, 74); cv2.polylines(g, [np.array([(322, 452), (338, 458), (352, 470), (364, 488), (371, 512), (370, 540), (361, 570), (350, 598)], np.int32)], False, 1, 2); cv2.polylines(g, [np.array([(284, 600), (330, 598), (352, 603), (372, 618), (388, 642), (398, 672), (404, 706)], np.int32)], False, 1, 2); q = (g > 0) & ~m; c[q] = (30, 20, 46); return simpan(L, 'M4-L-tangan', c, m | kulit | baju | q)
LAIN['M4']['lapis_'] = {'tangan': lengan_wulan, **{f'c{b}{i}': functools.partial(coretan, b, i) for b in range(2) for i in range(8)}}
RAKA6 = [(603, 662), (640, 640), (690, 635), (676, 628), (668, 615), (648, 600), (640, 575), (641, 560), (647, 525), (664, 505), (672, 478), (690, 472), (668, 470), (660, 484), (651, 480), (654, 460), (664, 446), (690, 444), (712, 450), (698, 440), (706, 428), (688, 434), (670, 434), (670, 416), (690, 410), (686, 402), (698, 386), (702, 368), (720, 360), (826, 360), (828, 376), (840, 384), (842, 400), (834, 410), (846, 414), (874, 414), (888, 432), (894, 448), (902, 468), (900, 485), (906, 510), (908, 532), (890, 539), (874, 524), (876, 505), (866, 498), (860, 520), (851, 545), (865, 558), (869, 575), (862, 600), (860, 630), (853, 662)]
BAYU6 = [(980, 422), (994, 409), (1015, 408), (1037, 414), (1049, 430), (1055, 453), (1072, 455), (1086, 475), (1084, 485), (1070, 482), (1062, 468), (1048, 470), (1042, 482), (1062, 493), (1070, 510), (1082, 530), (1084, 545), (1078, 570), (1064, 588), (1058, 603), (1040, 612), (1020, 608), (1009, 592), (1010, 575), (1020, 562), (1030, 560), (1038, 548), (1022, 548), (1012, 572), (1006, 592), (990, 607), (988, 630), (980, 646), (977, 662), (947, 662), (942, 645), (945, 632), (937, 615), (941, 590), (937, 565), (943, 545), (954, 532), (936, 528), (933, 542), (926, 559), (910, 556), (906, 540), (912, 530), (910, 512), (919, 493), (944, 481), (963, 475), (972, 472), (966, 462), (950, 462), (930, 472), (922, 464), (938, 447), (960, 442), (978, 446)]
from shapely.geometry import box
def rambut(q, r, bawah): g = Polygon(q).buffer(0); g = g.buffer(r).intersection(box(0, 0, 1536, bawah)).union(g); g = max(getattr(g, 'geoms', [g]), key=lambda z: z.area); return [(round(x), round(y)) for x, y in g.exterior.coords]
RAPI['M6'] = dict(akhir=functools.partial(langit, 'halaman-abu', 1024), lanjut=24, lapis=dict(raka=rambut(RAKA6, 10, 585), bayu=rambut(BAYU6, 7, 585)), bersih=dict(raka=(LANGIT, 15), bayu=(LANGIT, 15)), celah=3, lunak=6)
JAM = [(24, 1002), (24, 812), (60, 806), (84, 781), (110, 768), (117, 751), (131, 729), (149, 703), (161, 693), (180, 691), (190, 684), (230, 682), (242, 688), (260, 688), (276, 709), (292, 711), (302, 729), (304, 750), (310, 762), (308, 778), (300, 796), (287, 821), (276, 830), (256, 836), (241, 844), (206, 854), (200, 873), (181, 892), (151, 903), (154, 940), (142, 962), (121, 986), (117, 1002)]
RAPI['M8'] = dict(lanjut=30, lapis=dict(tangan=JAM), persis=['tangan'], celah=1, dekat=99, lunak=6)
PAPAN = [(660, 1002), (670, 975), (683, 959), (698, 957), (698, 941), (706, 934), (763, 927), (763, 920), (836, 914), (838, 921), (891, 919), (898, 931), (898, 939), (913, 949), (925, 959), (932, 980), (937, 1002)]
RAPI['M9'] = dict(lapis=dict(papan=PAPAN), persis=['papan'], terus=dict(papan=[(655, 990), (940, 990), (940, 1200), (655, 1200)]), celah=2, dekat=99, lunak=6)
RAPI['MX'] = dict(akhir=functools.partial(langit, 'halaman-abu', 1024), lanjut=30, lapis=dict(raka=[(1168, 1002), (1186, 970), (1201, 935), (1222, 903), (1248, 882), (1276, 870), (1238, 890), (1228, 872), (1230, 840), (1248, 824), (1290, 818), (1290, 814), (1262, 808), (1241, 797), (1241, 778), (1246, 770), (1228, 767), (1226, 752), (1234, 733), (1246, 720), (1246, 703), (1258, 688), (1290, 681), (1474, 681), (1489, 700), (1489, 715), (1504, 738), (1504, 757), (1496, 802), (1478, 812), (1460, 804), (1458, 820), (1435, 859), (1454, 890), (1459, 920), (1474, 935), (1494, 960), (1509, 985), (1512, 1002)]), bersih=dict(raka=(LANGIT, 15)), celah=3, lunak=7)
ATAS1 = [(24, 24), (128, 24), (140, 36), (155, 48), (184, 64), (186, 80), (210, 72), (260, 52), (296, 38), (330, 48), (372, 52), (398, 88), (408, 118), (413, 156), (404, 163), (384, 160), (368, 152), (350, 134), (332, 117), (300, 116), (262, 116), (240, 130), (205, 152), (180, 169), (160, 166), (136, 160), (120, 176), (108, 200), (96, 198), (50, 178), (24, 180)]
RAPI['T1'] = dict(lanjut=40, lapis=dict(atas=ATAS1), persis=['atas'], celah=1, lunak=6, contoh=[[(135, 175), (170, 180), (160, 205), (120, 205)], [(415, 60), (445, 50), (440, 90), (425, 100)], [(190, 32), (270, 32), (240, 50), (195, 60)]])
KANAN4 = [(228, 376), (298, 376), (294, 410), (292, 440), (284, 454), (284, 500), (285, 520), (278, 544), (240, 544), (241, 520), (243, 500), (241, 470), (242, 455), (238, 444), (234, 440), (228, 415), (229, 400)]
KIRI4 = [(144, 376), (139, 410), (144, 425), (133, 450), (131, 470), (138, 480), (131, 500), (132, 520), (136, 536), (144, 546), (148, 560), (148, 580), (138, 610), (132, 630), (126, 650), (120, 690), (120, 698), (196, 698), (199, 665), (211, 640), (212, 610), (208, 580), (208, 546), (214, 541), (222, 520), (230, 500), (228, 480), (224, 470), (228, 440), (229, 410), (230, 376)]
def tangga(c):
    """di balik kedua kaki: langit, punggung jet yang melengkung, badan jet di sela tangga (disalin dari sebelahnya), rel tangga sampai ke puncak, dan anak tangganya"""
    a = np.array(Image.open(f'{D}/lapisan/halaman-titip.png').convert('RGB')); m = lp.poli(UK, besar(KANAN4, 7), besar(KIRI4, 6), [(220, 376), (248, 376), (248, 548), (220, 548)], [(196, 560), (219, 560), (219, 626), (196, 626)]) & lp.poli(UK, BENTUK['T4']); c = jembatan(a, m); yy, xx = np.mgrid[0:1024, 0:1536]; q = np.interp(xx, [120, 170, 210, 250, 296], [494, 484, 480, 478, 480]); lipat = lambda z, x0, n: x0 + np.where((z - x0) % (2 * n) < n, (z - x0) % (2 * n), 2 * n - 1 - (z - x0) % (2 * n))
    l = np.median(a[:, 306:322], 1); l[470:] = l[468]; w = m & (yy < q); c[w] = np.clip(l[:, None] * BUTIR, 0, 255)[w]
    kiri, kanan = np.interp(yy, [482, 546, 692], [150, 134, 112]), np.interp(yy, [482, 546], [280, 296]); w = m & (yy >= q) & (yy < 545) & (xx > kiri) & (xx < kanan); c[w] = a[570 + (yy[w] - 480) % 52, lipat(xx[w], 222, 60)]
    w = m & ((yy > 562) & (yy < 624) | (yy > 646)) & (xx > kiri + 4) & (xx < 220); c[w] = a[yy[w], lipat(xx[w], 222, 60)]
    t = m & (np.abs(yy - q) < 1.6); c[t] = (30, 18, 44); t = m & (yy - q >= 1.6) & (yy - q < 5); c[t] = (214, 172, 168)
    for luar, muka, dalam in ([(116, 548), (140, 482), (157, 482), (142, 548)], [(118, 548), (142, 483), (150, 483), (130, 548)], [(130, 548), (150, 483), (155, 483), (140, 548)]), ([(312, 548), (289, 482), (272, 482), (287, 548)], [(310, 548), (287, 483), (280, 483), (298, 548)], [(298, 548), (280, 483), (274, 483), (289, 548)]):
        for z, k in ((luar, (30, 18, 44)), (muka, (226, 152, 96)), (dalam, (116, 70, 74))): w = lp.poli(UK, z) & m & (yy < 547) & (yy > 481); c[w] = np.clip(np.array(k) * BUTIR, 0, 255)[w]
    return c
RAPI['T4'] = dict(akhir=tangga, lanjut=1, lapis=dict(kiri=KIRI4, kanan=KANAN4), persis=['kiri', 'kanan'], celah=3, lunak=6)
RAPI['T7'] = dict(lanjut=2, terus=dict(tangan=[(1080, 640), (1230, 640), (1352, 680), (1352, 800), (1080, 800)]), lapis=dict(tangan=[(1174, 696), (1176, 660), (1195, 640), (1222, 612), (1250, 612), (1262, 596), (1254, 575), (1254, 545), (1256, 500), (1262, 485), (1290, 455), (1297, 440), (1318, 428), (1334, 412), (1350, 420), (1354, 440), (1346, 462), (1335, 480), (1352, 470), (1372, 450), (1380, 420), (1384, 400), (1398, 384), (1412, 384), (1422, 396), (1436, 384), (1450, 386), (1460, 402), (1474, 408), (1482, 445), (1492, 470), (1494, 505), (1484, 540), (1456, 590), (1420, 630), (1390, 645), (1358, 652), (1344, 672), (1350, 696)]), persis=['tangan'], hapus=[[(1296, 394), (1338, 394), (1312, 424), (1296, 426)], [(1230, 498), (1250, 498), (1250, 536), (1230, 540)], [(1446, 572), (1482, 572), (1482, 608), (1446, 612)]], celah=2, lunak=6)
RAPI['T8'] = dict(lanjut=20, lapis=dict(pagar=[[(27, 879), (650, 879), (650, 893), (27, 893)], [(27, 925), (650, 925), (650, 936), (27, 936)], [(27, 963), (650, 963), (650, 974), (27, 974)], [(262, 890), (283, 890), (283, 984), (262, 984)], [(548, 890), (570, 890), (570, 984), (548, 984)]], pulau=[(380, 838), (385, 827), (430, 816), (475, 802), (510, 790), (550, 792), (600, 812), (650, 828), (650, 843), (600, 852), (565, 876), (440, 876), (430, 850)]), persis=['pagar', 'pulau'], celah=2, lunak=5, isian=[('halus', [(27, 876), (650, 876), (650, 986), (27, 986)], [[(300, 895), (540, 895), (540, 924), (300, 924)], [(300, 938), (540, 938), (540, 962), (300, 962)], [(75, 895), (128, 895), (128, 962), (75, 962)], [(230, 895), (260, 895), (260, 962), (230, 962)]]), ('baris', [(370, 780), (660, 780), (660, 833), (370, 833)], [(300, 780), (376, 780), (376, 832), (300, 832)]), ('baris', [(370, 833), (660, 833), (660, 879), (370, 879)], [(230, 834), (300, 834), (300, 879), (230, 879)])])
RAPI['TX'] = dict(lanjut=40, lapis=dict(bayu=[(1274, 772), (1372, 768), (1416, 804), (1444, 846), (1500, 820), (1512, 810), (1512, 1008), (1462, 993), (1416, 968), (1418, 928), (1370, 928), (1296, 902), (1292, 868), (1340, 866), (1356, 860), (1350, 852), (1296, 850), (1294, 826), (1274, 826)]), persis=['bayu'], terus=dict(bayu=[(1415, 940), (1520, 980), (1700, 900), (1700, 1240), (1440, 1240)]), celah=2, lunak=6)
RAPI['P1'] = dict(lapis=dict(tetes=[(338, 264), (351, 273), (355, 296), (347, 304), (338, 303), (337, 285)]), persis=['tetes'], lepas=('tetes',), celah=1, dekat=99, lunak=4)
TANGAN2 = [(718, 104), (760, 107), (778, 111), (788, 105), (805, 107), (809, 117), (820, 113), (832, 99), (862, 77), (875, 67), (890, 67), (948, 83), (961, 91), (976, 111), (984, 140), (992, 160), (962, 264), (956, 284), (930, 266), (905, 236), (892, 215), (886, 202), (872, 204), (855, 194), (838, 183), (822, 183), (810, 173), (807, 160), (811, 151), (790, 153), (775, 149), (755, 141), (735, 127)]
def dada(c):
    """kain baju di balik lencana dan jari, menyatu dengan sekelilingnya"""
    a = np.array(Image.open(f'{D}/lapisan/halaman-pinjaman.png').convert('RGB')); f = a.astype(int); jarum = lp.poli(UK, besar([(794, 149), (798, 151), (774, 203), (769, 201)], 3)); m = lp.poli(UK, besar(TANGAN2, 5)); boleh = (f[..., 0] - f[..., 2] < 22) & (f.sum(2) > 90) & lp.poli(UK, BENTUK['P2']) & ~jarum; c = mulus(a, m | jarum, boleh); d = mulus(a, jarum, (f[..., 0] - f[..., 2] < 22) & lp.poli(UK, BENTUK['P2']) & ~m, 2.2); w = jarum & ~m; c[w] = d[w]; return c
RAPI['P2'] = dict(akhir=dada, lanjut=30, lapis=dict(tangan=TANGAN2, jarum=besar([(794, 149), (798, 151), (774, 203), (769, 201)], 1.5)), persis=['tangan', 'jarum'], celah=1, dekat=99, lunak=5)
BAYU3 = [(960, 330), (1000, 205), (1010, 164), (1035, 149), (1062, 142), (1092, 145), (1098, 139), (1112, 132), (1103, 128), (1105, 117), (1099, 110), (1112, 110), (1122, 112), (1117, 106), (1115, 98), (1121, 90), (1116, 78), (1121, 60), (1117, 45), (1124, 22), (1327, 22), (1331, 50), (1339, 72), (1335, 82), (1331, 95), (1329, 112), (1317, 127), (1312, 134), (1307, 142), (1299, 146), (1291, 156), (1286, 166), (1279, 177), (1268, 181), (1256, 179), (1263, 190), (1276, 215), (1275, 229), (1262, 232), (1251, 222), (1244, 200), (1237, 190), (1227, 173), (1215, 173), (1209, 181), (1213, 190), (1223, 201), (1237, 212), (1239, 235), (1251, 251), (1263, 275), (1273, 290), (1288, 330)]
RAPI['P3'] = dict(lanjut=30, lapis=dict(bayu=besar(BAYU3, 2)), persis=['bayu'], celah=2, dekat=99, lunak=6)
KAP = [(440, 470), (458, 451), (480, 442), (520, 449), (545, 463), (548, 477), (558, 475), (562, 477), (565, 484), (566, 498), (565, 508), (561, 513), (552, 512), (549, 500), (547, 522), (546, 536), (531, 543), (523, 556), (501, 576), (490, 590), (470, 580), (440, 545)]
PENA5 = [(571, 494), (590, 482), (606, 481), (609, 475), (636, 471), (633, 460), (639, 451), (665, 437), (678, 422), (694, 420), (705, 425), (720, 450), (724, 500), (720, 562), (700, 582), (687, 571), (671, 563), (654, 553), (649, 536), (637, 529), (633, 515), (635, 503), (612, 505), (600, 504), (586, 501)]
RAPI['P5'] = dict(lanjut=8, lapis=dict(tutup=KAP, pena=PENA5), persis=['tutup', 'pena'], lepas=('tutup', 'pena'), celah=2, lunak=7, contoh=[[(555, 380), (625, 372), (650, 470), (575, 470)], [(555, 520), (630, 520), (680, 580), (560, 610)], [(480, 400), (550, 380), (550, 440), (470, 445)]])
def noda(L, asli):
    """titik tinta dari gambar aslinya, untuk melebar di ujung pena"""
    m = lp.poli(UK, [(834, 510), (853, 510), (853, 533), (834, 533)]) & (asli.astype(int).sum(2) < 260); m &= np.hypot(np.mgrid[0:1024, 0:1536][1] - 842, np.mgrid[0:1024, 0:1536][0] - 522) < 9; return simpan(L, 'P6-L-noda', asli, m, 2)
LAIN['P6']['lapis_'] = dict(noda=noda)
TANGAN6 = [(913, 518), (927, 507), (942, 501), (945, 490), (959, 469), (985, 457), (1005, 459), (1043, 469), (1052, 490), (1066, 500), (1060, 566), (1011, 598), (994, 586), (979, 566), (965, 565), (954, 553), (945, 536), (943, 525), (929, 523)]
def nama_bersih(c):
    """satu nama itu tanpa noda: awal garisnya disambung sampai ke tepi kiri baris"""
    c = c.copy(); a = np.array(Image.open(f'{D}/lapisan/halaman-pinjaman.png').convert('RGB')); ys, xs = np.nonzero(lp.poli(UK, [(826, 500), (854, 500), (854, 540), (826, 540)])); c[ys, xs] = a[494 + (ys - 494) % 14, 868 + (xs - 868) % 20]; cv2.polylines(c, [np.array([(838, 524), (843, 520), (848, 523), (855, 521)], np.int32)], False, (40, 26, 50), 2)
    yy, xx = np.mgrid[0:1024, 0:1536]; m = lp.poli(UK, besar(TANGAN6, 4)); tepi = 968 + (yy - 367) * .26; q = m & (xx < tepi); ys, xs = np.nonzero(q); c[ys, xs] = a[494 + (ys - 494) % 14, 868 + (xs - 868) % 20]; w = q & (xx > 927 + (yy - 527) * .65) & (yy > 524); c[w] = np.clip(np.median(a[562:573, 950:962].reshape(-1, 3), 0) * (1 + .03 * (((yy // 2 + xx // 2) % 2) * 2 - 1))[..., None], 0, 255)[w]; ys, xs = np.nonzero(m & ~q); belum = np.ones(len(ys), bool)
    for d in range(2, 200, 2):
        sy, sx = ys - d, np.round(xs - .27 * d).astype(int); ada = belum & (sy > 380) & ~m[sy.clip(0), sx.clip(0, 1535)]; c[ys[ada], xs[ada]] = a[sy[ada], sx[ada]]; belum &= ~ada
    return c
RAPI['P6'] = dict(akhir=nama_bersih, lanjut=40, lapis=dict(tangan=TANGAN6), persis=['tangan'], celah=1, dekat=99, lunak=5)
def mati(i, L, asli):
    """lampu hijau ke-i yang padam: kaca gelap dengan sisa kilap"""
    x0 = perbaiki.LAMPU[i]; yy, xx = np.mgrid[0:1024, 0:1536]; r = np.hypot(xx - x0, yy - 749.5); c = asli.copy(); m = r < 9; c[m] = (46, 40, 34); c[r < 7.6] = (40, 54, 36); c[(r < 7.6) & (r > 6)] = (28, 36, 30); c[np.hypot(xx - x0 + 2.5, yy - 747) < 1.8] = (84, 104, 74); return simpan(L, f'P9-L-m{i}', c, m)
LAIN['P9']['lapis_'] = {f'm{i}': functools.partial(mati, i) for i in range(20)}
def kaca(warna, L, asli):
    """kaca lampu besar dengan warna lain; retaknya tetap"""
    yy, xx = np.mgrid[0:1024, 0:1536]; m = np.hypot((xx - 1375.5) / 68, (yy - 836.7) / 74.5) < 1; f = asli.astype(float); t = np.clip((f @ np.array([.45, .4, .15]) - 26) / 170, 0, 1); T = np.array([0, .25, .5, .8, 1]); W = np.array({'amber': [(44, 24, 30), (176, 84, 22), (244, 150, 36), (255, 206, 92), (255, 246, 206)], 'redup': [(24, 14, 30), (62, 20, 34), (96, 28, 40), (128, 44, 46), (150, 70, 60)]}[warna], float); c = np.stack([np.interp(t, T, W[:, i]) for i in range(3)], -1); return simpan(L, f'PX-L-{warna}', np.clip(c, 0, 255).astype(np.uint8), m, 0)
LAIN['PX']['lapis_'] = {w: functools.partial(kaca, w) for w in ('amber', 'redup')}

# ---------- waktu ----------
URUT_M = [
 ('M1', 0, 3.0, ('gelap', .8), [(0, J), (3.0, 1.0)], [(.8, .3, .2)], [(0, 'Abu turun seperti hujan di atas akademi. Lampu padam.', 'Ash fell like rain over the academy. The lights were out.')]),
 ('M2', 3.0, 7.4, ('potong', 0), [(0, (560, 190, .8)), (2.2, J), (4.4, 1.0)], [], [(3.05, 'Aula papan nilai sudah separuh keemasan.', 'The hall with the grade board was already half golden.'), (5.3, 'Ratusan kadet kecil berbaris ke kapal.', 'Hundreds of young cadets lined up for the ships.')]),
 ('M1b', 7.4, 9.15, ('potong', 0), [(0, (200, 180, .92)), (1.75, (200, 190, .86))], [(.6, .25, .2)], [(7.6, 'Ada yang masih memakai piama.', 'Some were still in pajamas.')]),
 ('M3', 9.15, 11.15, ('potong', 0), [(0, J), (2.0, 1.0)], [], [(9.3, 'Togar menggendong dua orang sekaligus!', 'Togar carried two at once!')]),
 ('M6', 11.15, 13.75, ('potong', 0), [(0, J), (2.6, 1.0)], [], [(11.25, 'Raka dan Bayu berlari ke dermaga.', 'Raka and Bayu ran down the dock.')]),
 ('M4', 13.75, 18.2, ('potong', 0), [(0, J), (4.45, 1.0)], [], [(13.85, 'Di ujungnya, Mayor Wulan mencoret nama, satu per satu.', 'At the end, Major Wulan was crossing out names, one by one.')]),
 ('M5', 18.2, 25.5, ('potong', 0), [(0, J), (3.4, J), (7.3, (490, 520, .86))], [], [(18.5, '"Kalian terlambat dua jam. Saya sudah mencoret nama kalian."', '"You\'re two hours late. I\'d already crossed your names out."'), (22.8, '"...Jangan pernah buat saya mencoret nama kalian lagi."', '"...Don\'t you ever make me cross your names out again."')]),
 ('M7', 25.5, 29.1, ('potong', 0), [(0, J), (3.6, (1330, 470, .92))], [], [(25.6, '"Mereka datang, Mayor. Semuanya. Paling lama setengah jam lagi."', '"They\'re coming, Major. All of them. Half an hour, at most."')]),
 ('M8', 29.1, 31.35, ('potong', 0), [(0, J), (2.25, 1.0)], [], [(29.3, 'Tiga kapal, dan baru separuh terisi.', 'Three ships, and only half full.')]),
 ('M9', 31.35, 40.75, ('potong', 0), [(0, (800, 768, 230)), (2.3, (800, 768, 220)), (4.4, J), (9.4, (800, 810, .84))], [], [(31.5, 'Untuk pertama kalinya, Mayor Wulan menurunkan papan catatannya.', 'For the first time, Major Wulan lowered her clipboard.'), (36.2, '"Saya butuh empat puluh menit. Saya tidak akan memerintahkan kalian."', '"I need forty minutes. I won\'t order you to do it."')]),
 ('MX', 40.75, 46.7, ('potong', 0), [(0, J), (1.6, J), (5.95, (1310, 830, .9))], [], [(41.0, 'Raka sudah berbalik ke jetnya.', 'Raka had already turned toward his jet.'), (42.85, '"Nggak perlu, Mayor. Karam juga nggak pernah menunggu perintah."', '"You don\'t have to, Major. Karam never waits for orders anyway."')]),
]
URUT_TA = [
 ('T2', 46.7, 51.9, ('larut', .5), [(0, (690, 252, .5)), (1.8, (690, 252, .5)), (5.2, (710, 235, .64))], [], [(47.0, 'Di samping jetnya, Raka melepas sesuatu dari dadanya.', 'Beside his jet, Raka took something off his chest.')]),
 ('T1', 51.9, 58.3, ('potong', 0), [(0, J), (2.6, J), (6.4, (300, 175, .84))], [], [(52.1, 'Ia menaruhnya di telapak tangan Sekar, dan melipat jari-jarinya sampai tertutup.', "He placed it in Sekar's palm, and folded her fingers closed over it.")]),
 ('T2b', 58.3, 63.1, ('larut', .4), [(0, J), (4.8, 1.0)], [], [(58.6, 'Ia mengatakan sesuatu. Sekar menggeleng.', 'He said something. Sekar shook her head.')]),
 ('T3', 63.1, 65.65, ('potong', 0), [(0, J), (2.55, 1.0)], [], [(63.4, 'Raka mengacak rambut Sekar.', 'Raka ruffled her hair.')]),
 ('T4', 65.65, 69.2, ('potong', 0), [(0, J), (3.55, 1.0)], [], [(65.8, 'Lalu ia naik ke kokpit.', 'Then he climbed into the cockpit.')]),
]
URUT_TB = [
 ('T6', 0, 8.4, ('gelap', 1.2), [(0, J), (3.8, J), (8.4, (900, 520, .84))], [], [(0, 'Malam, di geladak sebuah kapal induk.', 'Night, on the deck of an aircraft carrier.'), (4.1, 'Anak-anak tertidur berjejer, di bawah satu terpal.', 'The children slept in a row, under one tarp.')]),
 ('T5', 8.4, 12.2, ('potong', 0), [(0, J), (3.8, (535, 510, .9))], [], [(8.7, 'Togar menutup wajahnya dengan topi Gilang.', "Togar had covered his face with Gilang's cap.")]),
 ('T8', 12.2, 20.3, ('larut', .6), [(0, J), (3.0, J), (8.1, (380, 850, .84))], [], [(12.5, 'Di cakrawala, pulau akademi menyala keemasan. Makin lama, makin kecil.', 'On the horizon, the academy island glowed golden. Smaller, and smaller.')]),
 ('T7', 20.3, 27.6, ('larut', .4), [(0, J), (4.6, J), (7.3, (1370, 530, .8))], [], [(20.35, 'Sekar berdiri di samping Bayu, dan membuka telapak tangannya.', 'Sekar stood beside Bayu, and opened her hand.'), (25.5, 'Lencana sayap elang.', 'The eagle-wing badge.')]),
 ('T9', 27.6, 40.9, ('potong', 0), [(0, J), (3.0, J), (9.0, (850, 830, .84)), (13.3, (855, 830, .78))], [], [(27.9, '"Dia titip ini. Katanya, \'Bilang ke Karam, ini bukan hadiah. Ini pinjaman.\'"', '"He asked me to give you this. He said, \'Tell Karam it\'s not a gift, it\'s a loan.\'"'), (37.9, '"\'Kapan-kapan aku ambil lagi.\'"', '"\'I\'ll be back for it someday.\'"')]),
 ('TX', 40.9, 45.4, ('potong', 0), [(0, J), (4.5, 1.0)], [], [(41.1, 'Tangan Bayu terangkat. Lalu turun lagi.', "Bayu's hand rose. Then fell again.")]),
]
URUT_P = [
 ('P1', 45.4, 50.6, ('larut', .4), [(0, J), (5.2, 1.0)], [], [(45.8, 'Dari bawah kacamatanya, setetes air jatuh ke dagu.', 'From under his goggles, a single drop ran down to his chin.')]),
 ('P2', 50.6, 62.4, ('potong', 0), [(0, J), (3.4, J), (7.8, (790, 165, .8)), (11.8, (790, 165, .75))], [], [(50.8, 'Akhirnya Sekar yang menyematkannya, di atas saku tempat foto itu.', 'In the end it was Sekar who pinned it on, above the pocket with the photo.'), (56.4, 'Tangannya gemetar.', 'Her hands shook.'), (58.4, 'Perlu tiga kali, sampai peniti itu masuk.', 'It took three tries before the pin went in.')]),
 ('P3', 62.4, 69.5, ('larut', .4), [(0, J), (1.6, J), (7.1, (1240, 170, .92))], [], [(63.2, '"Tadi, sebelum putus... dia bilang dia lihat cincinnya."', '"Just now, before we lost him... he said he saw the ring."')]),
 ('P4', 69.5, 83.2, ('larut', .4), [(0, J), (3.4, J), (10.0, (220, 480, .84)), (13.7, (225, 475, .8))], [], [(69.9, 'Sekar menyandarkan kepalanya ke lengan Bayu.', "Sekar leaned her head against Bayu's arm."), (73.2, '"Orang kalau sudah di ujung... kadang bicara apa saja, Yu."', '"People say all kinds of things, Bayu... when it\'s the end."'), (77.9, 'Bayu menggeleng, kecil sekali. Tapi ia tidak membantah.', "Bayu shook his head, ever so slightly. But he didn't argue.")]),
 ('P6', 83.2, 94.6, ('larut', .5), [(0, J), (4.0, J), (7.0, (880, 505, .6)), (11.4, (890, 510, .5))], [], [(83.6, 'Tak jauh dari situ, Mayor Wulan sampai pada satu nama di daftarnya.', 'Not far away, Major Wulan came to one name on her list.'), (89.95, 'Penanya menyentuh kertas, dan berhenti.', 'Her pen touched the paper, and stopped.')]),
 ('P5', 94.6, 97.7, ('potong', 0), [(0, J), (3.1, 1.0)], [], [(94.75, 'Lalu ia menutup pena itu.', 'Then she capped the pen.')]),
 ('P6b', 97.7, 101.0, ('potong', 0), [(0, (858, 517, 136)), (3.3, (858, 517, 130))], [], [(97.9, 'Nama itu tidak ia coret.', 'She did not cross out the name.')]),
 ('P7', 101.0, 109.8, ('larut', .4), [(0, J), (2.0, J), (8.8, (1330, 440, .92))], [], [(101.6, '"Semua angkatan udara sedang dikumpulkan."', '"Every air force is being brought together."'), (104.9, '"Ada satu skuadron yang menerima siapa saja yang diragukan negaranya."', '"There\'s a squadron that takes anyone their own country has doubts about."')]),
 ('P8', 109.8, 116.2, ('potong', 0), [(0, J), (6.4, 1.0)], [], [(110.1, '"Saya akan menulis surat pengantar untukmu. Nilaimu akan saya biarkan apa adanya."', '"I\'ll write you a letter. And I\'m leaving your grade exactly as it is."')]),
 ('P9', 116.2, 130.95, ('gelap', 1.0), [(0, J), (3.4, J), (9.2, (790, 757, 500)), (14.75, (790, 757, 480))], [], [(116.9, 'Di akademi yang gelap, di dalam lapisan keemasan itu, papan nilai masih menempel di dinding.', 'In the dark academy, inside that golden layer, the grade board still hung on the wall.'), (126.1, 'Dua puluh lampu hijau padam, satu per satu.', 'Twenty green lights went out, one by one.')]),
 ('PX', 130.95, 145.0, ('potong', 0), [(0, (1366, 836, .9)), (5.0, (1366, 836, .9)), (11.5, (1370, 836, .84)), (14.05, (1370, 836, .82))], [], [(131.0, "Lampu merah milik Bayu ikut berkedip. Tapi ia tidak padam.", "Bayu's red light flickered too. But it did not go out."), (136.7, 'Ia berubah menjadi amber. Dan tetap menyala.', 'It turned amber. And it kept on shining.')]),
]

# ---------- isi yang bergerak ----------
CH = lambda x, y, jari, kuat, tempo=1.6, denyut=.5, warna='#ffb347', **o: J_('cahaya', x=x - 768, y=y - 512, jari=jari, kuat=kuat, denyut=denyut, tempo=tempo, warna=warna, **o)
def napas(lama, kuat, tempo=1.35): return [(round(float(t), 1), dict(y=-kuat * float(np.sin(t * tempo)))) for t in np.arange(0, lama + .5, .5)]
def lari(lama, y, s0, s1, dt=.17, fase=0): return [(round(i * dt, 2), dict(y=-y * ((i + fase) % 2), r=.9 * (-1) ** (i + fase), s=s0 + (s1 - s0) * i * dt / lama)) for i in range(int(lama / dt) + 2)]
COBA = lambda t, geser: [(t - .5, dict(x=0, y=-4)), (t, dict(x=0, y=6, lengkung='jatuh')), (t + .14, dict(x=geser, y=8, lengkung='cepat')), (t + .5, dict(x=geser * .4, y=-3))]
PIN = [(0, dict(x=16, y=-14)), (1.6, dict(x=4, y=-6)), *COBA(5.2, -7), *COBA(8.0, 6), (9.3, dict(x=0, y=-4)), (9.85, dict(x=0, y=9, lengkung='jatuh')), (10.4, dict(x=0, y=9)), (11.8, dict(x=0, y=8))]
tulis = lambda b, t0, t1: [(round(t0 + (t1 - t0) * i / 8, 2), dict(x=CORET[b][0][0] + (CORET[b][1][0] - CORET[b][0][0]) * i / 8 - 165, y=CORET[b][0][1] + (CORET[b][1][1] - CORET[b][0][1]) * i / 8 - 571, lengkung='lurus')) for i in range(9)]
def garis_coret(b, t0, t1): return [Lp(f'c{b}{i}', 0, kunci=kt((0, dict(a=0)), (t0 + (t1 - t0) * (i + .5) / 8, dict(a=0)), (t0 + (t1 - t0) * (i + .5) / 8 + .04, dict(a=1, lengkung='lurus')))) for i in range(8)]
PULAU = lambda lama: Lp('pulau', 0, piv=(612, 833), kunci=kt((0, dict(s=1.0)), (lama, dict(s=.62, lengkung='lurus'))))
PADAM = lambda i: 10.05 + i * .225
KEDIP = [(.3, .7), (.5, .1), (.85, .8), (1.0, .2), (1.35, .75), (1.7, .05), (2.1, .6), (2.45, 0)]
H = {
# kaki kecil itu melangkah, abu jatuh
'M1': [Lt(mundur=(1.0, 1.0)), Lp('kaki', 0, piv=(180, 30), kunci=kt((0, dict(x=10, y=-14, r=-3)), (.35, dict(x=10, y=-14, r=-3)), (.8, dict(x=0, y=0, r=0, lengkung='jatuh')), (3.0, dict(x=0, y=0, r=0)))), ABU('M1', 3.0)],
'M1b': [Lt(mundur=(1.0, 1.0)), Lp('kaki', 0, piv=(180, 30), kunci=kt((0, dict(x=9, y=-12, r=-2.6)), (.2, dict(x=9, y=-12, r=-2.6)), (.6, dict(x=0, y=0, r=0, lengkung='jatuh')), (1.75, dict(x=0, y=0, r=0)))), ABU('M1', 1.75)],
# tepi keemasan merayap di dinding aula
'M2': [Lt(mundur=(1.0, 1.0)), Lp('emas', 0, piv=(400, 338), kunci=kt((0, dict(x=-12)), (4.4, dict(x=0, lengkung='lurus')))), CH(700, 190, 90, .3, .7, .4, '#ffc24a'), CH(560, 200, 150, .2, .5, .4, '#ff9a2a'), ABU('M2', 4.4), Lp('kepala', 0, piv=(720, 340), kunci=kt(*[(round(i * .55, 2), dict(x=-4 + i * 1.0, y=-2.4 * (i % 2))) for i in range(9)]))],
'M3': [Lt(mundur=(1.0, 1.0)), Lp('togar', 0, piv=(1300, 338), badan=BD([(1284, 92), (1322, 92), (1324, 124), (1300, 130), (1282, 118)], (1302, 90), *ikut_suara('pembuka', 9.15, 2.0, [(0, 2)], (0, dict(y=0)), y=3)), kunci=kt(*lari(2.0, 5, 1.0, 1.06, dt=.3))), ABU('M3', 2.0)],
# penanya mencoret dua nama
'M4': [Lt(mundur=(1.0, 1.0)), *garis_coret(0, .7, 1.7), *garis_coret(1, 2.7, 3.7), Lp('tangan', 0, piv=(165, 571), kunci=kt((0, dict(x=-104, y=4)), (.4, dict(x=-114, y=12)), *tulis(0, .7, 1.7), (2.0, dict(x=4, y=-10)), (2.5, dict(x=-108, y=40)), *tulis(1, 2.7, 3.7), (4.0, dict(x=14, y=10)), (4.45, dict(x=14, y=8)))), ABU('M4', 4.45)],
'M5': [Lt([([(370, 440), (430, 440), (430, 530), (400, 580), (366, 550)], (432, 440))], tiup(6, -1, .1, .5, kibar=.5), mundur=(1.0, 1.0), badan=BD([(384, 366), (590, 366), (590, 560), (384, 560)], (490, 640), (0, dict(y=0)), (.6, dict(y=0)), (1.0, dict(y=2)), (2.0, dict(y=0)), (4.4, dict(y=0)), (5.0, dict(y=3)), (7.3, dict(y=3)))), TETES('M5', 451, 540, 7.3, 4.1), ABU('M5', 7.3)],
# keduanya berlari ke arah kamera, dermaganya menjauh
'M6': [Lt(mundur=(1.08, 1.0)), ABU('M6', 2.6, 34), Lp('bayu', 0, piv=(990, 655), kunci=kt(*lari(2.6, 6, 1.0, 1.07, fase=1))), Lp('raka', 0, piv=(780, 655), badan=BD([(674, 530), (775, 530), (775, 636), (674, 636)], (700, 500), *[(round(i * .17, 2), dict(y=5 * (i % 2), x=-2 * (i % 2))) for i in range(17)]), kunci=kt(*lari(2.6, 8, 1.0, 1.08)))],
'M7': [Lt([([(1315, 520), (1360, 520), (1352, 615), (1315, 615)], (1335, 515))], tiup(5, 1, 0, .4, kibar=.6), mundur=(1.0, 1.0), badan=[BD([(1322, 466), (1356, 466), (1358, 490), (1338, 496), (1318, 488)], (1340, 462), *ikut_suara('pembuka', 25.5, 3.6, [(.1, 3.4)], (0, dict(y=-1)), (3.6, dict(y=-1)), y=5)), BD([(1180, 340), (1470, 340), (1470, 480), (1400, 510), (1220, 510), (1180, 480)], (1325, 560), *[(round(i * .3, 2), dict(y=-5 * (i % 2))) for i in range(13)])]), ABU('M7', 3.6)],
'M8': [Lt([([(180, 880), (330, 880), (320, 960), (190, 985)], None)], dict(kuat=1.4, panjang=50, tempo=.8), mundur=(1.06, 1.0)), ABU('M8', 2.25), Lp('tangan', 0, piv=(30, 998), kunci=kt((0, dict(s=1.0)), (2.25, dict(s=1.06))))],
# papan catatannya turun, dan wajahnya terlihat
'M9': [Lt([([(666, 800), (712, 740), (730, 790), (690, 890), (666, 890)], (728, 760)), ([(860, 730), (892, 760), (890, 808), (872, 808)], (858, 738))], tiup(5, 1, .1, .4, kibar=.5), mundur=(1.0, 1.0), badan=[BD([(778, 800), (826, 800), (830, 830), (802, 848), (776, 830)], (802, 798), *ikut_suara('pembuka', 31.35, 9.4, [(4.8, 9.1)], (0, dict(y=-1)), (9.4, dict(y=-1)), y=5)), BD([(560, 900), (1040, 900), (1040, 1010), (560, 1010)], (800, 1010), *napas(9.4, 1.6))]), TETES('M9', 749, 806, 9.4, 3.7), ABU('M9', 9.4), Lp('papan', 0, piv=(800, 960), kunci=kt((0, dict(y=-126)), (2.1, dict(y=-126)), (4.0, dict(y=0)), (9.4, dict(y=2))))],
# ia sudah berbalik; latarnya tertinggal
'MX': [Lt(mundur=(1.05, 1.0)), ABU('MX', 5.95), Lp('raka', 0, [([(1230, 690), (1290, 690), (1290, 800), (1240, 800), (1226, 750)], (1300, 740)), ([(1230, 830), (1300, 822), (1280, 866), (1236, 884)], (1300, 846))], tiup(8, -1, .1, .5, kibar=.6), piv=(1340, 998), badan=BD([(1400, 800), (1446, 806), (1440, 836), (1424, 850), (1396, 826)], (1420, 798), *ikut_suara('pembuka', 40.75, 5.95, [(2.1, 5.6)], (0, dict(y=0)), y=4)), kunci=kt((0, dict(x=0, y=0, s=1.0)), (.35, dict(x=1, y=3, s=1.008)), (.7, dict(x=2, y=0, s=1.016)), (1.05, dict(x=3, y=3, s=1.024)), (1.4, dict(x=4, y=0, s=1.03)), (5.95, dict(x=5, y=0, s=1.07))))],
'T2': [Lt([([(596, 205), (660, 200), (668, 232), (600, 232)], (670, 226))], tiup(7, -1, .1, .5, kibar=.5), mundur=(1.0, 1.0), badan=BD([(585, 165), (745, 165), (748, 250), (700, 300), (640, 330), (590, 300)], (640, 345), (0, dict(r=-3)), (2.4, dict(r=-3)), (4.0, dict(r=0)), (5.2, dict(r=0)))), CH(741, 270, 13, .4, 1.4, .6, '#ffe08a', kunci=kt((0, dict(kuat=0)), (1.6, dict(kuat=0)), (2.6, dict(kuat=.95)), (5.2, dict(kuat=.8)))), ABU('T2', 5.2)],
'T2b': [Lt([([(596, 205), (660, 200), (668, 232), (600, 232)], (670, 226))], tiup(7, -1, .1, .5, kibar=.5), mundur=(1.0, 1.0), badan=[BD([(662, 165), (745, 165), (745, 250), (690, 250)], (690, 260), *ikut_suara('pembuka', 58.3, 4.8, [(.4, 1.9)], (0, dict(r=0)), (4.8, dict(r=0)), y=1.5, r=2)), BD([(786, 160), (912, 160), (914, 275), (870, 262), (786, 275)], (846, 268), (0, dict(r=0)), (2.7, dict(r=0)), (3.0, dict(r=-3.5, x=-2)), (3.4, dict(r=3, x=2)), (3.8, dict(r=-3, x=-2)), (4.2, dict(r=1.5, x=1)), (4.6, dict(r=0, x=0)), (4.8, dict(r=0)))]), ABU('T2', 4.8)],
# tangan Raka menutup jari Sekar
'T1': [Lt(mundur=(1.0, 1.0)), CH(331, 147, 26, .5, 1.1, .5, '#ffe08a', kunci=kt((0, dict(kuat=.75)), (4.4, dict(kuat=.75)), (5.4, dict(kuat=.2)), (6.4, dict(kuat=.2)))), Lp('atas', 0, piv=(60, 110), kunci=kt((0, dict(x=-16, y=-24, r=-5)), (3.0, dict(x=-14, y=-22, r=-5)), (4.9, dict(x=0, y=0, r=0)), (5.4, dict(x=0, y=1, r=.4)), (6.4, dict(x=0, y=0, r=0))))],
'T3': [Lt([([(1140, 170), (1230, 150), (1220, 320), (1160, 320), (1144, 240)], (1240, 200)), ([(1420, 40), (1508, 40), (1508, 200), (1440, 200)], (1410, 120))], tiup(5, -1, .1, .4, kibar=.4), mundur=(1.0, 1.0), badan=[BD([(1190, 30), (1350, 30), (1356, 84), (1300, 130), (1230, 150), (1180, 150)], (1130, 140), *[(round(i * .2, 2), dict(x=5 * (-1) ** i, r=1.6 * (-1) ** i)) for i in range(12)], (2.55, dict(x=0, r=0))), BD([(1230, 120), (1440, 120), (1440, 300), (1370, 320), (1270, 300)], (1370, 350), *[(round(i * .2 + .06, 2), dict(r=1.1 * (-1) ** i, y=2)) for i in range(12)], (2.55, dict(r=0)))])],
# kakinya naik satu per satu, keluar dari bingkai
'T4': [Lt(mundur=(1.0, 1.0)), ABU('T4', 3.55), Lp('kiri', 0, piv=(170, 540), kunci=kt((0, dict(x=0, y=0)), (1.5, dict(x=0, y=0)), (2.7, dict(x=16, y=-400, r=2)), (3.55, dict(x=18, y=-420, r=2)))), Lp('kanan', 0, piv=(262, 460), kunci=kt((0, dict(y=0)), (.35, dict(y=0)), (1.4, dict(y=-190, x=-6)), (3.55, dict(y=-200, x=-6))))],
'T5': [Lt(mundur=(1.0, 1.0), badan=[BD([(440, 395), (606, 395), (608, 500), (520, 560), (440, 520)], (560, 600), *napas(3.8, 2.4, 2.2)), BD([(395, 560), (680, 560), (680, 700), (395, 700)], (540, 700), *napas(3.8, 3.2, 2.2))]), TETES('T5', 530, 540, 3.8, 9)],
# terpalnya naik turun bersama napas mereka
'T6': [Lt([([(690, 505), (900, 520), (1000, 498), (1200, 490), (1160, 600), (1000, 600), (860, 610), (690, 590)], None)], dict(kuat=2.6, panjang=300, tempo=.26), mundur=(1.0, 1.0), badan=BD([(922, 588), (990, 588), (990, 640), (965, 682), (918, 680)], (945, 690), (0, dict(r=0)), (5.6, dict(r=0)), (5.85, dict(r=4)), (6.1, dict(r=-1)), (6.4, dict(r=0)), (8.4, dict(r=0))))],
'T7': [Lt(mundur=(1.0, 1.0)), Lp('tangan', 0, piv=(1260, 692), kunci=kt((0, dict(y=70, r=-7)), (1.7, dict(y=0, r=0)), (7.3, dict(y=0, r=0))), hidup=[dict(jenis='gemetar', kuat=.9)]), CH(1388, 525, 34, .5, .8, .6, '#fff0b0', kunci=kt((0, dict(kuat=0)), (4.4, dict(kuat=0)), (5.4, dict(kuat=.8)), (7.3, dict(kuat=.5))))],
# pulau itu mengecil di cakrawala
'T8': [Lt([([(320, 845), (420, 845), (500, 975), (290, 975)], None), ([(140, 780), (162, 770), (160, 806), (138, 806)], (162, 772)), ([(198, 775), (216, 780), (216, 806), (204, 800)], (198, 776))], dict(kuat=1.6, panjang=46, tempo=.6), mundur=(1.0, 1.0)), PULAU(8.1), CH(530, 828, 70, .3, .5, .3, '#ffa53a'), Lp('pagar', 0)],
'T9': [Lt([([(620, 730), (730, 730), (740, 860), (700, 980), (625, 980), (630, 850)], (760, 790)), ([(925, 760), (985, 780), (985, 960), (930, 960), (925, 860)], (930, 760))], tiup(7, -1, .1, .4, kibar=.5), mundur=(1.0, 1.0), badan=[BD([(872, 834), (918, 834), (922, 870), (900, 886), (866, 872)], (895, 832), *ikut_suara('penutup', 27.6, 13.3, [(.2, 13.0)], (0, dict(y=-1)), (13.3, dict(y=-1)), y=5)), BD([(740, 722), (945, 722), (945, 900), (870, 915), (780, 900), (740, 850)], (840, 930), (0, dict(r=1.5)), (4.0, dict(r=-1)), (7.8, dict(r=1)), (10.2, dict(r=-1.5)), (13.3, dict(r=1)))]), TETES('T9', 849, 858, 13.3, 3.4)],
# tangan Bayu terangkat, lalu turun lagi
'TX': [Lt(mundur=(1.0, 1.0), badan=BD([(1040, 840), (1275, 840), (1275, 965), (1040, 965)], (1050, 890), gemetar=.8)), Lp('bayu', 0, piv=(1500, 900), kunci=kt((0, dict(y=170, r=-8)), (.25, dict(y=170, r=-8)), (1.45, dict(y=0, r=0)), (2.5, dict(y=2, r=.5)), (3.9, dict(y=176, r=-8)), (4.5, dict(y=180, r=-8)))), CH(1195, 896, 26, .3, .7, .5, '#fff0b0')],
# setetes air dari bawah kacamata sampai ke dagu
'P1': [Lt([([(395, 230), (425, 230), (425, 325), (395, 325)], (408, 232))], tiup(3, 1, 0, .4, kibar=.4), mundur=(1.0, 1.0)), Lp('tetes', 0, piv=(345, 284), kunci=kt((0, dict(a=0, s=.42, x=-66, y=-184)), (.9, dict(a=0, s=.42, x=-66, y=-184)), (1.1, dict(a=1, s=.42, x=-66, y=-182, lengkung='lurus')), (2.0, dict(a=1, s=.45, x=-70, y=-120)), (2.6, dict(a=1, s=.45, x=-68, y=-104)), (3.5, dict(a=1, s=.5, x=-8, y=-14, lengkung='jatuh')), (4.3, dict(a=1, s=1.0, x=0, y=0)), (4.75, dict(a=1, s=1.0, x=0, y=1)), (5.2, dict(a=1, s=.95, x=0, y=70, lengkung='jatuh'))))],
# dua kali meleset, yang ketiga masuk
'P2': [Lt(mundur=(1.0, 1.0), badan=BD([(462, 120), (690, 120), (700, 215), (640, 325), (462, 325)], (480, 325), gemetar=.7)), Lp('jarum', 0, piv=(796, 150), kunci=kt(*PIN[:-3], (9.85, dict(x=0, y=9, s=.5, lengkung='jatuh')), (9.95, dict(x=0, y=9, s=.1, a=1)), (9.98, dict(x=0, y=9, s=.1, a=0, lengkung='lurus')), (11.8, dict(a=0, x=0, y=9, s=.1)))), Lp('tangan', 0, piv=(900, 180), kunci=kt(*PIN), hidup=[dict(jenis='gemetar', kuat=.8)])],
'P3': [Lt([([(1290, 210), (1508, 205), (1508, 325), (1300, 325)], None)], dict(kuat=1.6, panjang=60, tempo=.4), mundur=(1.06, 1.0)), Lp('bayu', 0, piv=(1130, 325), badan=[BD([(1278, 136), (1304, 136), (1298, 160), (1280, 182), (1258, 176), (1268, 152)], (1262, 140), *ikut_suara('penutup', 62.4, 7.1, [(.8, 6.7)], (0, dict(y=0)), y=3)), BD([(1096, 20), (1345, 20), (1345, 140), (1290, 190), (1200, 180), (1100, 145)], (1190, 185), (0, dict(r=1.5)), (2.0, dict(r=0)), (5.0, dict(r=0)), (7.1, dict(r=2.4)))], kunci=kt((0, dict(s=1.0)), (7.1, dict(s=1.05))))],
# kepala Sekar jatuh ke lengan Bayu; gelengan Bayu kecil sekali
'P4': [Lt([([(86, 400), (170, 400), (190, 520), (150, 570), (100, 560), (86, 500)], (210, 450))], tiup(5, -1, .1, .4, kibar=.4), mundur=(1.0, 1.0), badan=[BD([(130, 400), (240, 400), (248, 460), (215, 515), (130, 515)], (190, 525), (0, dict(r=-7, x=-5)), (.6, dict(r=-7, x=-5)), (2.6, dict(r=0, x=0)), (13.7, dict(r=0, x=0))), BD([(218, 350), (335, 350), (335, 440), (300, 452), (250, 452), (218, 430)], (275, 455), (0, dict(x=0)), (8.5, dict(x=0)), (8.9, dict(x=-3, r=-1)), (9.4, dict(x=3, r=1)), (9.9, dict(x=-2, r=-.7)), (10.4, dict(x=0, r=0)), (13.7, dict(x=0, r=0)))]), CH(394, 448, 22, .5, .5, .4, '#ffc24a')],
# penanya menyentuh awal garis itu, berhenti, dan tintanya melebar
'P6': [Lt(mundur=(1.0, 1.0)), Lp('noda', 0, piv=(842, 522), kunci=kt((0, dict(a=0, s=.12, x=73, y=-4)), (8.2, dict(a=0, s=.12, x=73, y=-4)), (8.24, dict(a=1, s=.16, x=73, y=-4, lengkung='lurus')), (11.2, dict(a=1, s=.85, x=73, y=-4)), (11.4, dict(a=1, s=.85, x=73, y=-4)))), Lp('tangan', 0, piv=(1000, 530), kunci=kt((0, dict(x=14, y=-10, r=0)), (6.4, dict(x=12, y=-9, r=0)), (8.15, dict(x=0, y=0, r=0, lengkung='jatuh')), (11.4, dict(x=0, y=0, r=0))))],
'P6b': [Lt(mundur=(1.0, 1.0)), Lp('noda', 0, piv=(842, 522), kunci=kt((0, dict(s=.85, x=73, y=-4)))), Lp('tangan', 0, piv=(1000, 530), kunci=kt((0, dict(x=70, y=20, a=0)), (3.3, dict(x=70, y=20, a=0))))],
'P5': [Lt(mundur=(1.0, 1.0)), Lp('pena', 0, piv=(711, 488), kunci=kt((0, dict(s=1.0)), (.5, dict(s=1.0)), (1.5, dict(s=1.22)), (1.65, dict(s=1.23)), (3.1, dict(s=1.23)))), Lp('tutup', 0, piv=(460, 497), kunci=kt((0, dict(s=1.0)), (.5, dict(s=1.0)), (1.5, dict(s=1.27)), (1.65, dict(s=1.28)), (3.1, dict(s=1.28))))],
'P7': [Lt([([(1300, 372), (1322, 372), (1318, 436), (1300, 436)], (1322, 378))], tiup(5, -1, 0, .3, kibar=.5), mundur=(1.0, 1.0), badan=[BD([(1306, 356), (1402, 356), (1402, 425), (1340, 432), (1306, 420)], (1355, 432), *ikut_suara('penutup', 101.0, 8.8, [(.6, 8.3)], (0, dict(r=1)), (2.8, dict(r=1)), (4.2, dict(r=-1)), (8.8, dict(r=-1)), y=1.4, r=-1.2)), BD([(1280, 440), (1410, 440), (1410, 540), (1290, 540)], (1345, 560), *napas(8.8, 1.2))]), CH(1484, 398, 60, .45, 1.3, .4, '#ffc04a')],
# ia menoleh, lencananya berkilat di dada kiri
'P8': [Lt([([(85, 720), (150, 710), (130, 840), (85, 840)], (150, 715)), ([(283, 730), (325, 730), (322, 880), (283, 880)], (300, 728))], tiup(4, 1, 0, .4, kibar=.4), mundur=(1.0, 1.0), badan=BD([(135, 655), (340, 655), (335, 780), (290, 790), (160, 795), (138, 760)], (215, 800), (0, dict(r=-4, x=-5)), (.5, dict(r=-4, x=-5)), (1.7, dict(r=0, x=0)), (6.4, dict(r=0, x=0)))), CH(238, 908, 30, .5, .7, .6, '#fff0b0', kunci=kt((0, dict(kuat=0)), (1.6, dict(kuat=0)), (2.4, dict(kuat=.9)), (3.4, dict(kuat=.3)), (6.4, dict(kuat=.4))))],
# dua puluh lampu padam satu per satu; yang merah tetap menyala
'P9': [Lt(mundur=(1.0, 1.0)), *[Lp(f'm{i}', 0, kunci=kt((0, dict(a=0)), (PADAM(i), dict(a=0)), (PADAM(i) + .05, dict(a=1, lengkung='lurus')))) for i in range(20)], J_('kilau', kotak=[430, 800, 1130, 980], n=26), CH(985, 749, 26, .4, .6, .3, '#ff5a3c')],
# yang merah berkedip, tidak padam, lalu menjadi amber
'PX': [Lt(mundur=(1.0, 1.0)), Lp('amber', 0, kunci=kt((0, dict(a=0)), (5.9, dict(a=0)), (8.2, dict(a=1)), (14.05, dict(a=1)))), Lp('redup', 0, kunci=kt((0, dict(a=0)), *[(t, dict(a=a, lengkung='lurus')) for t, a in KEDIP], (14.05, dict(a=0)))), CH(1375, 836, 110, .3, .4, .2, '#ff4a34', kunci=kt((0, dict(kuat=.42)), *[(t, dict(kuat=.42 * (1 - a), lengkung='lurus')) for t, a in KEDIP], (5.9, dict(kuat=.42)), (8.2, dict(kuat=0)), (14.05, dict(kuat=0)))), CH(1375, 836, 130, .3, .35, .2, '#ffb03a', kunci=kt((0, dict(kuat=0)), (5.9, dict(kuat=0)), (8.2, dict(kuat=.26)), (14.05, dict(kuat=.32))))],
}
for k in BENTUK: LAIN[k].pop('abu', None); LAIN[k] |= dict(latar=potong_rapi, sendiri=True)

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); minta = sys.argv[1:] or ['buka', 'tutup']
    SUSUN = dict(buka=[('halaman-abu', URUT_M), ('halaman-titip', URUT_TA)], tutup=[('halaman-titip', URUT_TB), ('halaman-pinjaman', URUT_P)])
    for bagian in minta:
        out = []
        for n, urut in SUSUN[bagian]:
            for k in {u[0][:2] for u in urut}:
                if os.path.exists(f'{L}/{k}.json'): os.remove(f'{L}/{k}.json')
            g = HAL[n](); b = f'{L}/{n}.png'
            if not os.path.exists(b) or (np.array(Image.open(b)) != g).any(): Image.fromarray(g).save(b)
            out += susun(n, urut, L, BENTUK, P, LAIN, H)
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        suara_ = f'"suara":"manga/fase-2/2.4/vo/{"pembuka" if bagian == "buka" else "penutup"}.mp3",'
        open(f'{D}/gerak-{bagian}.json', 'w').write('{' + suara_ + '"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(bagian, len(out), 'panel,', out[-1]['selesai'], 'detik')
