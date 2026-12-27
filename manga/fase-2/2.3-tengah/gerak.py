#!/usr/bin/env python3
"""Gerak cutscene tengah misi 2.3, Laguna. Baru halaman desa (bagian 2 sampai 4); halaman mendarat dan armada menyusul sesudah gambarnya ada.
Pakai: python3 manga/fase-2/2.3-tengah/gerak.py -> gerak-desa.json. Titik dalam pixel halaman, waktu dari rekaman vo/tengah.mp3.
Yang terbungkus cahaya keemasan tidak bergerak: hanya air, cahaya, kamera, sosok kaca, dan manusia yang bergerak."""
import functools, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak', D]
import cv2, perbaiki, lapis as lp
from shapely.geometry import Polygon
from panel import *
from rapi import RAPI, bersihkan, potong_rapi
J = 'jauh'
YY, XX = np.mgrid[0:1024, 0:1536]; BUTIR = (1 + .008 * (((YY // 2 + XX // 2) % 2) * 2 - 1))[..., None]
AMBER = [(250, 188, 122), (252, 196, 130), (253, 200, 132), (254, 204, 138), (252, 206, 146)]
def BD(garis, poros, *k, **o): return (garis, poros, dict(kunci=kt(*k), **o) if k else o)
def besar(q, r): return [(round(x), round(y)) for x, y in Polygon(q).buffer(0).buffer(r, join_style=1).exterior.coords]
def mulus(a, m, boleh, s=9):
    """daerah m diisi dari pixel boleh di sekitarnya, menyatu tanpa sambungan"""
    ok = (boleh & ~m).astype(np.float32); f = a.astype(np.float32); d, w0 = np.zeros_like(f), np.zeros(UK, np.float32)
    for t in (s, s * 3, s * 9): b = cv2.GaussianBlur(ok, (0, 0), t); v = cv2.GaussianBlur(f * ok[..., None], (0, 0), t) / np.maximum(b, 1e-6)[..., None]; w = np.clip(b * 7, 0, 1) * (1 - w0); d += v * w[..., None]; w0 += w
    c = a.copy(); c[m] = np.clip(d / np.maximum(w0, 1e-3)[..., None] * BUTIR, 0, 255)[m]; return c
def halaman():
    a = perbaiki.desa(); a[0:21, 1344:1424] = a[0:21, 1338:1339]; return a  # tangan yang keluar garis hanya ada di lapisannya

def kaca(a, q, inti=None):
    """hanya kaca toska dan garis tepinya di dalam daerah q; kayu dan langit tidak ikut. inti = cahaya di dada"""
    f = a.astype(int); m = q & ((f[..., 2] >= f[..., 0] - 14) | (f[..., 2] > 162)); m |= q & (np.hypot(XX - inti[0], YY - inti[1]) < inti[2]) if inti else False; m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); lab, _ = lp.nd.label(m); u = np.bincount(lab.ravel()); u[0] = 0; m = lab == u.argmax(); isi_ = lp.nd.binary_fill_holes(m) & ~m; lab, _ = lp.nd.label(isi_); u = np.bincount(lab.ravel()); return m | isi_ & (u[lab] < 60)
def ambil(k, nama, q, L, asli, kotak): m = q(asli) if callable(q) else q; return simpan(L, f'{k}-L-{nama}', asli, m)

BENTUK = {
'D1': [(22, 21), (634, 21), (530, 345), (22, 345)], 'D2': [(660, 21), (1113, 21), (1019, 345), (556, 345)], 'D3': [(1138, 21), (1514, 21), (1514, 345), (1046, 345)], 'D4': lp.elips(145, 505, 132, 141),
'D5': [(275, 370), (596, 370), (518, 648), (265, 648), (276, 613), (286, 573), (296, 533), (300, 503), (297, 477), (286, 420)], 'D6': [(620, 370), (1113, 370), (1044, 648), (541, 648)], 'D7': [(1138, 370), (1514, 370), (1514, 648), (1071, 648)],
'D8': [(22, 674), (647, 674), (557, 1000), (22, 1000)], 'D9': [(674, 674), (1078, 674), (992, 1000), (582, 1000)], 'DX': [(1105, 674), (1513, 674), (1513, 1000), (1018, 1000)]}
P, LAIN, H = {}, {k: dict(celah=6, garis=3, isi='halus') for k in BENTUK}, {}
for k in BENTUK: RAPI[k] = dict(lapis={}, celah=1)

# ---------- potongan ----------
KAIN = [[(596, 100), (652, 44), (690, 36), (772, 76), (778, 100), (776, 170), (762, 214), (704, 232), (672, 288), (650, 290), (600, 276), (580, 268)], [(812, 92), (906, 96), (946, 122), (944, 142), (930, 148), (956, 206), (944, 222), (900, 218), (846, 244), (826, 170), (788, 160)], [(948, 88), (1012, 62), (1076, 160), (1050, 180), (1002, 190), (984, 220)]]
def kilap(i, n, L, asli):
    """garis cahaya tipis yang melintas di atas ketiga kain, langkah ke-i dari n"""
    m = lp.poli(UK, *KAIN); t = 650 + (1120 - 650) * i / (n - 1); d = np.abs(XX + (YY - 60) * .55 - t); w = np.clip(1 - d / 15, 0, 1) * m; w = np.floor(w * 3) / 3; v = np.zeros((*UK, 4), np.uint8); v[..., :3] = (255, 244, 196); v[..., 3] = w * 150; ys, xs = np.nonzero(w > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; Image.fromarray(v[y0:y1, x0:x1]).save(f'{L}/D2-L-k{i}.png'); return (x0, y0, x1, y1)
NK = 12; LAIN['D2']['lapis_'] = {f'k{i}': functools.partial(kilap, i, NK) for i in range(NK)}
ANAK = [(1188, 88), (1196, 60), (1215, 38), (1240, 30), (1270, 28), (1300, 38), (1330, 70), (1348, 60), (1348, 32), (1356, 20), (1370, 17), (1378, 7), (1392, 8), (1407, 15), (1415, 28), (1419, 45), (1413, 57), (1397, 67), (1386, 95), (1372, 120), (1356, 142), (1342, 155), (1336, 185), (1346, 205), (1344, 235), (1332, 262), (1321, 275), (1332, 283), (1352, 302), (1372, 311), (1398, 309), (1398, 321), (1378, 324), (1352, 315), (1325, 293), (1305, 287), (1280, 301), (1240, 304), (1232, 312), (1222, 336), (1200, 344), (1180, 339), (1158, 319), (1133, 296), (1124, 270), (1130, 244), (1145, 230), (1172, 225), (1182, 215), (1177, 190), (1166, 181), (1150, 190), (1135, 209), (1118, 211), (1096, 192), (1095, 173), (1108, 162), (1135, 162), (1170, 143), (1200, 131), (1206, 118), (1188, 100)]
def potong_anak(k, L, asli, panel, tepi):
    """anak itu dengan lapisan keemasannya, termasuk tangan yang melewati garis panel"""
    a = perbaiki.desa(); m = lp.poli(UK, besar(ANAK, 3)); r = m & (YY >= 21); b = bersihkan(a, r, AMBER, 15); atas = lp.poli(UK, ANAK) & (YY < 24) & (XX > 1346); m = lp.nd.binary_fill_holes(b | atas); m[:8] = False; c = mulus(asli, lp.gemuk(m, 4) & panel, panel & (np.abs(asli.astype(int) - np.array((251, 194, 128))).max(2) < 22)); return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), 'anak': simpan(L, f'{k}-L-anak', a, m)}
LAIN['D3'] |= dict(keluar=[[(1344, 0), (1424, 0), (1424, 60), (1344, 60)]])
PANTUL = [(114, 412), (128, 404), (143, 404), (186, 396), (186, 408), (182, 440), (174, 480), (171, 504), (167, 522), (157, 530), (153, 545), (158, 560), (157, 576), (149, 584), (141, 583), (137, 572), (137, 556), (142, 544), (141, 531), (130, 526), (124, 506), (121, 480), (116, 450)]
RAPI['D4'] = dict(lapis=dict(papan=[(0, 440), (0, 350), (290, 350), (290, 372), (216, 386), (112, 414), (26, 440)], pantul=PANTUL), persis=['papan', 'pantul'], celah=2, lunak=6, isian=[('halus', [(100, 395), (200, 395), (200, 590), (100, 590)], [[(90, 420), (112, 420), (112, 520), (90, 520)], [(190, 420), (215, 420), (215, 520), (190, 520)], [(112, 560), (132, 560), (132, 584), (112, 584)], [(164, 560), (184, 560), (184, 584), (164, 584)]])])
def cincin(i, L, asli):
    """satu lingkaran riak, untuk membesar dan memudar"""
    a = np.zeros((96, 240, 4), np.uint8); y, x = np.mgrid[0:96, 0:240] // 2 * 2 + 1; j = np.hypot((x - 120) / 118, (y - 48) / 45); a[(j < 1) & (j > .955)] = (236, 226, 170, 255); Image.fromarray(a).save(f'{L}/D4-L-r{i}.png'); return (27, 530, 267, 626)
LAIN['D4']['lapis_'] = {f'r{i}': functools.partial(cincin, i) for i in range(3)}
TALI = [(281, 402), (306, 411), (332, 421), (350, 420), (380, 420), (398, 424), (434, 424), (440, 425), (464, 421), (515, 404), (555, 390), (600, 376)]
def potong_kain(k, L, asli, panel, tepi):
    """kepala di atas tali, bayangan di balik kain, dan kain tanpa bayangannya. Bayangannya tembus pandang, jadi lipatan kain tetap terlihat"""
    f = asli.astype(float); g = asli.astype(int); kepala = bersihkan(asli, lp.poli(UK, [(424, 370), (474, 370), (474, 418), (463, 420), (437, 424), (424, 424)]), AMBER, 16); q = lp.poli(UK, [(430, 424), (456, 420), (470, 470), (466, 560), (476, 650), (280, 650), (340, 560), (380, 490), (418, 456)]); b = q & (g[..., 0] < 192) & (g[..., 0] - g[..., 2] < 66); gelap = b.copy(); b = cv2.morphologyEx(b.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0; inti = np.hypot(XX - 439, YY - 497) < 24; b |= inti & (YY > 474) & q; lab, _ = lp.nd.label(b); u = np.bincount(lab.ravel()); u[0] = 0; b = u[lab] > 250
    kain = panel & lp.poli(UK, [*TALI, (600, 660), (255, 660), (255, 402)]); c = mulus(asli, lp.gemuk(b | gelap, 3) & kain & (YY > 432), kain & ~lp.gemuk(b | gelap, 4) & (YY > 436) & (g[..., 0] > 190), 6); tali = [(462, 419), (430, 424), (430, 436), (462, 434)]; t = lp.poli(UK, tali) & b; c[t] = asli[t]
    langit_ = mulus(asli, lp.gemuk(kepala, 3) & panel, panel & (YY < 418) & (np.abs(g - np.array((253, 200, 132))).max(2) < 16)); depan = kain | lp.poli(UK, [(301, 386), (335, 386), (335, 424), (301, 416)]); leher = lp.poli(UK, [(441, 414), (459, 411), (461, 452), (438, 452)]) & ~kepala; h = asli.copy(); h[leher] = np.clip(np.array((70, 120, 134)) * BUTIR, 0, 255)[leher]
    al = .66; w = np.clip((np.median(f[b & ~inti], 0) - (1 - al) * np.median(f[kain & (g[..., 0] > 200)], 0)) / al, 0, 255); o = np.zeros((*UK, 4), np.uint8); o[..., :3] = w; o[..., 3] = b * int(255 * al); s = inti & (g[..., 0] > 176) & (g[..., 0] - g[..., 2] > 60); o[s] = np.dstack([asli, np.full(UK, 255, np.uint8)])[s]; ys, xs = np.nonzero(o[..., 3]); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; y0 = max(y0, 432); Image.fromarray(o[y0:y1, x0:x1]).save(f'{L}/{k}-L-bayang.png')
    return {'latar': simpan(L, f'{k}-L-latar', langit_, panel, 0), 'kepala': simpan(L, f'{k}-L-kepala', h, kepala | leher), 'depan': simpan(L, f'{k}-L-depan', c, depan & panel), 'bayang': (x0, y0, x1, y1)}
SOSOK = {'s1': [(676, 530), (682, 490), (694, 450), (704, 410), (732, 410), (728, 445), (724, 500), (726, 530), (742, 564), (684, 564), (690, 540), (700, 512), (690, 526)], 's2': [(798, 552), (814, 528), (812, 500), (820, 460), (830, 412), (858, 412), (854, 445), (850, 490), (862, 526), (852, 530), (862, 556), (876, 564), (800, 564)], 's3': [(926, 552), (944, 528), (944, 500), (954, 460), (962, 418), (992, 418), (988, 450), (980, 500), (988, 526), (994, 554), (1006, 564), (928, 564)]}
INTI6 = {'s1': (714, 457, 9), 's2': (842, 459, 9), 's3': (971, 463, 9)}
def sosok_(n, a): return kaca(a, lp.poli(UK, besar(SOSOK[n], 5)), INTI6[n])
def titian(c):
    a = np.array(Image.open(f'{D}/lapisan/halaman-desa.png').convert('RGB')); m = np.any([lp.gemuk(kaca(a, lp.poli(UK, besar(q, 5)), INTI6[n]), 3) for n, q in SOSOK.items()], 0); c = mulus(a, m & (YY < 564), (YY < 560) & (np.abs(a.astype(int) - np.array((253, 201, 134))).max(2) < 14)); ys, xs = np.nonzero(m & (YY >= 564)); c[ys, xs] = a[ys, 746 + xs % 28]; c[554:566, 725:738] = c[554:566, 1003:1016] = a[554:566, 899:912]; return c
RAPI['D6'] = dict(akhir=titian, lapis={}, celah=1); LAIN['D6']['lapis_'] = {n: functools.partial(ambil, 'D6', n, functools.partial(sosok_, n)) for n in SOSOK}
LENGAN = [(256, 818), (262, 816), (285, 820), (302, 829), (326, 848), (334, 852), (398, 850), (386, 826), (376, 800), (384, 796), (398, 806), (406, 836), (414, 856), (412, 868), (400, 871), (350, 868), (330, 867), (316, 868), (306, 874), (290, 882), (278, 880), (278, 872), (290, 864), (274, 868), (264, 866), (266, 859), (255, 856), (256, 846), (252, 840), (254, 832), (262, 830)]
TUBUH = [(276, 758), (280, 736), (300, 722), (324, 724), (346, 738), (346, 762), (366, 764), (392, 752), (420, 752), (464, 782), (490, 808), (506, 838), (506, 868), (496, 886), (470, 922), (500, 922), (512, 910), (526, 910), (536, 930), (556, 942), (556, 962), (430, 972), (400, 972), (390, 962), (352, 964), (344, 950), (346, 930), (374, 900), (440, 856), (418, 822), (400, 816), (370, 806), (358, 786), (322, 784), (300, 790), (280, 780)]
def bungkuk(c):
    """latar di balik sosok yang membungkuk: langit polos, air, dan titiannya diteruskan per baris"""
    a = np.array(Image.open(f'{D}/lapisan/halaman-desa.png').convert('RGB')); m = lp.poli(UK, besar(TUBUH, 7), besar(LENGAN, 8)) & (XX < 551); c = mulus(a, m & (YY < 926), (YY < 925) & (np.abs(a.astype(int) - np.array((253, 200, 134))).max(2) < 16)); q = m & (YY >= 926) & (YY < 958); ys, xs = np.nonzero(q); c[ys, xs] = a[ys, 130 + (xs - 344) % 150]; q = m & (YY >= 958); ys, xs = np.nonzero(q); c[ys, xs] = a[ys, 330 + (xs - 330) % 16]; return c
def lengan_(a): return kaca(a, lp.poli(UK, besar(LENGAN, 5)) & ~lp.poli(UK, [(360, 780), (430, 780), (430, 818), (400, 806), (372, 800)]))
def tubuh_(a): return kaca(a, lp.poli(UK, besar(TUBUH, 5)) & ~(lengan_(a) & (YY > 812)), (390, 793, 24))
RAPI['D8'] = dict(akhir=bungkuk, lapis={}, celah=1); LAIN['D8']['lapis_'] = {'lengan': functools.partial(ambil, 'D8', 'lengan', lengan_), 'tubuh': functools.partial(ambil, 'D8', 'tubuh', tubuh_)}
TANGAN = [(720, 896), (724, 880), (742, 874), (780, 876), (822, 896), (832, 884), (824, 856), (790, 812), (756, 796), (750, 780), (760, 768), (780, 768), (824, 806), (838, 830), (852, 844), (838, 800), (822, 768), (790, 738), (784, 720), (796, 708), (814, 712), (848, 752), (868, 800), (886, 838), (892, 830), (884, 770), (850, 708), (850, 690), (866, 682), (884, 690), (900, 730), (912, 780), (918, 838), (928, 844), (944, 810), (950, 760), (956, 732), (972, 724), (986, 736), (984, 770), (968, 820), (954, 860), (952, 890), (966, 920), (1000, 954), (1010, 1010), (980, 1010), (950, 975), (946, 960), (900, 940), (878, 934), (850, 940), (800, 922), (740, 918), (724, 910)]
def di_balik(c):
    """di balik tangan besar itu: langit, kepala, dan badan yang kabur, disambung mulus"""
    a = np.array(Image.open(f'{D}/lapisan/halaman-desa.png').convert('RGB')); m = lp.poli(UK, besar(TANGAN, 10)); q = lp.poli(UK, BENTUK['D9']); f = a.astype(int); biru = f[..., 0] - f[..., 2] < 60; kepala = np.hypot((XX - 967) / 44, (YY - 725) / 58) < 1; badan = lp.poli(UK, [(948, 785), (988, 785), (1044, 806), (1030, 1002), (946, 1002), (938, 940), (926, 870), (918, 812)]); lengan = lp.poli(UK, [(858, 930), (884, 930), (846, 1002), (816, 1002)]); d = kepala | badan | lengan; c = mulus(a, m & d, q & biru & d, 7); e = mulus(a, m & ~d, q & ~biru & (f[..., 0] > 236), 9); c[m & ~d] = e[m & ~d]; t = cv2.GaussianBlur(c, (0, 0), 3.2); w = m & (lp.gemuk(d, 6) & ~lp.kurus(d, 6)); c[w] = t[w]; return c
def tangan_(a): m = lp.poli(UK, TANGAN); b = lp.poli(UK, besar(TANGAN, 9)); g = m | b & (a.astype(int).sum(2) < 270); g = cv2.morphologyEx(g.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0; return lp.nd.binary_opening(g, iterations=1) & lp.poli(UK, BENTUK['D9'])
RAPI['D9'] = dict(akhir=di_balik, lapis={}, celah=1); LAIN['D9']['lapis_'] = {'tangan': functools.partial(ambil, 'D9', 'tangan', tangan_)}
JARI = {'atas': [(1312, 796), (1312, 784), (1340, 758), (1368, 738), (1420, 714), (1452, 706), (1518, 712), (1518, 762), (1470, 756), (1440, 762), (1410, 764), (1378, 780), (1352, 804), (1326, 811)], 'bawah': [(1304, 882), (1304, 868), (1330, 846), (1380, 824), (1420, 800), (1464, 780), (1518, 776), (1518, 828), (1478, 826), (1450, 834), (1406, 860), (1372, 882), (1340, 896), (1316, 896)], 'ibu': [(1393, 902), (1393, 882), (1408, 870), (1440, 868), (1468, 876), (1488, 890), (1518, 894), (1518, 950), (1476, 936), (1444, 934), (1408, 920)]}
def jari_(n, miring, L, asli, kotak):
    """satu jari besar, diteruskan ke luar garis panel searah jarinya"""
    q = kaca(asli, lp.poli(UK, besar(JARI[n], 7)) & (XX < 1510)); c = asli.copy(); m = q.copy()
    for x in range(1507, 1536): g = int(round((x - 1504) * miring)); c[:, x] = np.roll(asli[:, 1504], g, 0); m[:, x] = np.roll(q[:, 1504], g)
    return simpan(L, f'DX-L-{n}', c, m)
def kosong(c):
    a = np.array(Image.open(f'{D}/lapisan/halaman-desa.png').convert('RGB')); m = lp.poli(UK, *[besar(q, 9) for q in JARI.values()]) & ~lp.poli(UK, [(1240, 760), (1300, 790), (1323, 832), (1290, 850), (1240, 900)]); return mulus(a, m, (XX > 1290) & (XX < 1510) & (np.abs(a.astype(int) - np.array((253, 200, 134))).max(2) < 16))
RAPI['DX'] = dict(akhir=kosong, lapis={}, celah=1); LAIN['DX']['lapis_'] = {n: functools.partial(jari_, n, g) for n, g in (('atas', .1), ('bawah', 0), ('ibu', .34))}
NT = 9
def tepi(i, L, asli, kotak):
    """tepi lapisan keemasan yang ditarik rapat, langkah ke-i: ujungnya bergeser ke tumit, kakinya sendiri tidak ikut"""
    a = np.array(Image.open(f'{L}/DX-L-latar.png').convert('RGB')); x0, y0, x1, y1 = 1190, 676, 1350, 960; ox, oy = kotak['latar'][:2]; g = 36 * (i / (NT - 1)); kaki = cv2.GaussianBlur((~lp.poli(UK, [(1100, 670), (1174, 670), (1200, 712), (1256, 780), (1272, 812), (1270, 842), (1248, 862), (1200, 890), (1170, 940), (1130, 970), (1010, 990)])).astype(np.float32), (0, 0), 3); w = np.exp(-(((XX - 1322) / 44) ** 2 + ((YY - 832) / 46) ** 2)) * kaki; mx = (XX + g * w - ox).astype(np.float32); my = (YY + g * .12 * w * np.sign(832 - YY) * 0 - oy).astype(np.float32); c = cv2.remap(a, mx, my, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE); Image.fromarray(c[y0:y1, x0:x1]).save(f'{L}/DX-L-e{i}.png'); return (x0, y0, x1, y1)
LAIN['DX']['lapis_'] |= {f'e{i}': functools.partial(tepi, i) for i in range(1, NT)}

# ---------- waktu ----------
URUT = [
 ('D1', 21.68, 28.0, ('larut', .6), [(0, J), (2.4, J), (6.32, (320, 185, .82))], [], [(22.6, 'Di atas airnya berdiri sebuah desa nelayan. Rumah-rumah tiang. Jemuran. Perahu yang masih terikat.', 'Over the water stood a fishing village. Houses on stilts. Laundry. Boats still tied up.')]),
 ('D2', 28.0, 34.7, ('potong', 0), [(0, (800, 150, .74)), (1.2, (800, 150, .74)), (2.6, (905, 235, .72)), (3.4, (905, 235, .72)), (4.6, J), (6.7, J)], [], [(28.0, 'Di atas airnya berdiri sebuah desa nelayan. Rumah-rumah tiang. Jemuran. Perahu yang masih terikat.', 'Over the water stood a fishing village. Houses on stilts. Laundry. Boats still tied up.'), (31.6, 'Semuanya terbungkus cahaya keemasan.', 'All of it sealed in golden light.')]),
 ('D3', 34.7, 41.9, ('larut', .4), [(0, J), (1.6, J), (5.0, (1290, 104, 350)), (7.2, (1290, 104, 335))], [], [(35.0, 'Di ujung titian, seorang anak sedang melompat ke air.', 'At the end of the walkway, a boy was leaping into the water.'), (39.75, 'Ia berhenti di udara.', 'He had stopped in midair.')]),
 ('D4', 41.9, 45.0, ('potong', 0), [(0, J), (3.1, 1.0)], [], [(42.2, 'Lalu ada yang bergerak.', 'Then something moved.')]),
 ('D5', 45.0, 50.1, ('potong', 0), [(0, J), (5.1, 1.0)], [], [(45.1, 'Sosok-sosok tinggi, ramping, bening seperti kaca.', 'Tall, slender figures, clear as glass.')]),
 ('D6', 50.1, 54.6, ('larut', .4), [(0, J), (4.5, 1.0)], [], [(50.3, 'Mereka berjalan di antara rumah-rumah itu.', 'They were walking among the houses.'), (53.5, 'Pelan sekali. Tanpa suara.', 'Very slowly. Without a sound.')]),
 ('D7', 54.6, 56.9, ('potong', 0), [(0, J), (2.3, 1.0)], [(.5, .15, 1.4)], [(54.6, 'Pelan sekali. Tanpa suara.', 'Very slowly. Without a sound.')]),
 ('D8', 56.9, 63.7, ('larut', .4), [(0, J), (3.6, J), (6.8, 1.0)], [], [(57.0, 'Satu dari mereka berhenti di depan anak itu. Lalu membungkuk.', 'One of them stopped in front of the boy. Then it bent down.')]),
 ('D9', 63.7, 67.1, ('potong', 0), [(0, J), (3.4, 1.0)], [], [(63.95, 'Tangannya yang panjang terulur.', 'Its long hand reached out.')]),
 ('DX', 67.1, 75.7, ('potong', 0), [(0, J), (2.4, J), (8.6, (1290, 830, .84))], [], [(67.3, 'Ia membetulkan sesuatu, di tepi lapisan keemasan itu.', 'It adjusted something, at the edge of that golden layer.'), (73.4, 'Hati-hati sekali.', 'Ever so carefully.')]),
]

# ---------- isi yang bergerak ----------
CH = lambda x, y, jari, kuat, tempo=.4, denyut=.4, warna='#ffc65a', **o: J_('cahaya', x=x - 768, y=y - 512, jari=jari, kuat=kuat, denyut=denyut, tempo=tempo, warna=warna, **o)
def langkah(n, q, kaki1, kaki2, lama, fase=0.):
    """satu langkah yang sangat pelan: kaki depan tetap di papan, kaki belakang diangkat dan maju"""
    pinggul = q; T = [round(i * lama / 10, 2) for i in range(11)]; u = [z / lama for z in T]; e = lambda v: v * v * (3 - 2 * v); x = [-11 + 22 * v for v in u]
    return Lp(n, 0, piv=(pinggul[0], 564), kunci=kt(*[(t, dict(x=a, y=-1.2 * float(np.sin(np.pi * v)), lengkung='lurus')) for t, a, v in zip(T, x, u)]), badan=[BD(kaki1, pinggul, *[(t, dict(r=-7 + 14 * v, lengkung='lurus')) for t, v in zip(T, u)]), BD(kaki2, pinggul, *[(t, dict(r=5 - 15 * e(v), y=-3 * float(np.sin(np.pi * v)), lengkung='lurus')) for t, v in zip(T, u)])])
DEKAT = lambda i: 2.6 + i * .36  # detik tepi lapisan bergeser satu langkah
GESER = lambda dx=0, dy=0, r=0: [(DEKAT(i), dict(x=-36 * i / (NT - 1) + dx, y=dy, r=r, lengkung='lurus')) for i in range(NT)]
H = {
'D1': [Lt([([(24, 222), (570, 222), (532, 342), (24, 342)], None)], dict(kuat=.9, panjang=80, tempo=.35), mundur=(1.0, 1.0)), J_('kilau', kotak=[40, 236, 540, 330], n=18), CH(290, 170, 150, .16, .18), CH(500, 170, 70, .2, .22), CH(150, 180, 70, .18, .2)],
# hanya cahaya yang bergerak: kainnya berhenti di tengah kibaran
'D2': [Lt(mundur=(1.0, 1.0)), *[Lp(f'k{i}', 0, kunci=kt((0, dict(a=0)), (max(.01, 3.9 + i * .16 - .16), dict(a=0)), (3.9 + i * .16, dict(a=1, lengkung='lurus')), (3.9 + i * .16 + .16, dict(a=0, lengkung='lurus')))) for i in range(NK)], CH(660, 328, 16, .5, .5, .6, '#fff0b0'), CH(780, 262, 26, .22, .3)],
# anak itu diam; latarnya yang menjauh
'D3': [Lt(mundur=(1.06, 1.0)), Lp('anak', 0, piv=(1396, 315), kunci=kt((0, dict(s=1.0)), (7.2, dict(s=1.035)))), CH(1296, 153, 22, .55, .32, .7, '#fff2b8'), CH(1270, 180, 170, .14, .25)],
'D4': [Lt([([(12, 430), (280, 380), (280, 640), (12, 640)], None)], dict(kuat=1.3, panjang=44, tempo=.6), mundur=(1.0, 1.0)), *[Lp(f'r{i}', 0, piv=(147, 578), kunci=kt((0, dict(a=0, s=.12)), (t, dict(a=0, s=.12)), (t + .05, dict(a=.9, s=.16, lengkung='lurus')), (t + 1.5, dict(a=0, s=1.05, lengkung='lurus')), (3.1, dict(a=0, s=1.05)))) for i, t in enumerate((.15, .85, 1.55))], Lp('pantul', 0, [([(108, 396), (194, 396), (194, 588), (108, 588)], None)], dict(kuat=2.2, panjang=40, tempo=.7), piv=(147, 420), kunci=kt((0, dict(x=-64)), (3.1, dict(x=0, lengkung='lurus')))), Lp('papan', 0)],
# kepala di atas tali dan bayangan di kain berjalan bersama
'D5': [Lt(mundur=(1.0, 1.0)), *[Lp(n, 0, piv=(440, 640), kunci=kt(*[(round(i * .51, 2), dict(x=-46 + i * 9.6, y=-2.2 * float(np.sin(i * 1.26)) ** 2, lengkung='lurus')) for i in range(11)])) for n in ('kepala',)], Lp('depan', 0), Lp('bayang', 0, piv=(440, 640), kunci=kt(*[(round(i * .51, 2), dict(x=-46 + i * 9.6, y=-2.2 * float(np.sin(i * 1.26)) ** 2, lengkung='lurus')) for i in range(11)]))],
'D6': [Lt([([(545, 596), (1056, 596), (1044, 646), (541, 646)], None)], dict(kuat=.8, panjang=60, tempo=.35), mundur=(1.0, 1.0)), langkah('s1', (712, 492), [(706, 500), (728, 494), (744, 568), (712, 568)], [(684, 568), (712, 568), (712, 500), (700, 500)], 4.5), langkah('s2', (838, 490), [(836, 498), (852, 492), (880, 568), (848, 568)], [(794, 568), (834, 568), (840, 500), (828, 496)], 4.5), langkah('s3', (972, 492), [(970, 500), (984, 494), (1010, 568), (980, 568)], [(922, 568), (966, 568), (972, 502), (960, 498)], 4.5)],
# keduanya menunduk lebih dalam
'D7': [Lt(mundur=(1.0, 1.0), badan=[BD([(1110, 430), (1340, 430), (1345, 560), (1240, 585), (1115, 560)], (1230, 600), (0, dict(y=-7, r=1)), (.35, dict(y=-7, r=1)), (.7, dict(y=2, r=0)), (1.0, dict(y=0, r=0)), (2.3, dict(y=1, r=0))), BD([(1340, 420), (1505, 420), (1505, 530), (1430, 540), (1345, 545)], (1420, 560), (0, dict(y=-5, r=-1)), (.55, dict(y=-5, r=-1)), (.95, dict(y=2, r=0)), (1.3, dict(y=0, r=0)), (2.3, dict(y=1, r=0)))]), CH(1260, 520, 120, .12, .5, .5, '#6fd0cf')],
# punggungnya merendah, kepalanya sejajar dengan anak itu, lalu tangannya terangkat
'D8': [Lt([([(24, 940), (300, 940), (290, 998), (24, 998)], None)], dict(kuat=.7, panjang=70, tempo=.3), mundur=(1.0, 1.0)), CH(152, 780, 110, .14, .3), Lp('lengan', 0, piv=(388, 803), kunci=kt((0, dict(x=6, y=-10, r=-34)), (4.2, dict(x=6, y=-10, r=-34)), (6.1, dict(x=0, y=0, r=-26)), (6.8, dict(x=0, y=0, r=-14)))), Lp('tubuh', 0, piv=(440, 970), badan=[BD([(260, 700), (420, 730), (500, 800), (470, 850), (440, 850), (400, 830), (340, 810), (260, 800)], (478, 850), (0, dict(r=7)), (4.2, dict(r=7)), (6.2, dict(r=0)), (6.8, dict(r=0))), BD([(262, 706), (352, 706), (360, 776), (330, 806), (262, 806)], (372, 774), (0, dict(r=12)), (4.4, dict(r=12)), (6.4, dict(r=0)), (6.8, dict(r=0)))])],
# tangannya datang mendekat, jarinya merapat sedikit
'D9': [Lt(mundur=(1.0, 1.0)), CH(992, 857, 40, .3, .4, .4, '#ffc65a'), Lp('tangan', 0, piv=(1002, 1006), badan=[BD([(745, 680), (870, 680), (915, 830), (850, 850), (750, 800)], (880, 860), (0, dict(r=0)), (3.4, dict(r=3))), BD([(716, 870), (820, 880), (820, 925), (716, 925)], (836, 906), (0, dict(r=0)), (3.4, dict(r=6)))], kunci=kt((0, dict(s=.88, r=3)), (3.4, dict(s=1.06, r=0))))],
# dua jari menjepit ujung lapisan itu, menariknya rapat ke tumit, lalu melepaskannya
'DX': [Lt(mundur=(1.0, 1.0)), *[Lp(f'e{i}', 0, kunci=kt((0, dict(a=0)), (DEKAT(i) - .18, dict(a=0)), (DEKAT(i), dict(a=1, lengkung='lurus')), (8.6, dict(a=1)))) for i in range(1, NT)],
 Lp('atas', 0, piv=(1510, 736), kunci=kt((0, dict(x=52, y=-16)), (1.9, dict(x=4, y=8)), (2.4, dict(x=0, y=20, r=0)), *GESER(0, 20)[1:], (6.0, dict(x=-36, y=20)), (6.8, dict(x=6, y=2)), (8.6, dict(x=24, y=-4)))), Lp('bawah', 0, piv=(1510, 802), kunci=kt((0, dict(x=60, y=14)), (1.9, dict(x=8, y=-14)), (2.4, dict(x=4, y=-26)), *GESER(4, -26)[1:], (6.0, dict(x=-32, y=-26)), (6.8, dict(x=10, y=-4)), (8.6, dict(x=26, y=4)))), Lp('ibu', 0, piv=(1510, 920), kunci=kt((0, dict(x=46, y=10)), (2.4, dict(x=0, y=-4)), *GESER(0, -4)[1:], (6.0, dict(x=-36, y=-4)), (6.8, dict(x=8, y=2)), (8.6, dict(x=22, y=6)))), CH(1290, 832, 46, .3, .5, .3, '#ffdf8a', kunci=kt((0, dict(kuat=0)), (2.0, dict(kuat=0)), (2.6, dict(kuat=.55)), (6.0, dict(kuat=.55)), (8.6, dict(kuat=.2))))],
}
for k in BENTUK: LAIN[k] |= dict(latar={'D3': potong_anak, 'D5': potong_kain}.get(k, potong_rapi), sendiri=True)

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); n = 'halaman-desa'
    for k in BENTUK:
        if os.path.exists(f'{L}/{k}.json'): os.remove(f'{L}/{k}.json')
    g = halaman(); b = f'{L}/{n}.png'
    if not os.path.exists(b) or (np.array(Image.open(b)) != g).any(): Image.fromarray(g).save(b)
    out = susun(n, URUT, L, BENTUK, P, LAIN, H)
    for x in out: x['halaman'].pop('keluar', None)
    for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
    open(f'{D}/gerak-desa.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(len(out), 'panel,', out[0]['mulai'], 'sampai', out[-1]['selesai'], 'detik')
