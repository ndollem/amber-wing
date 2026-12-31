#!/usr/bin/env python3
"""Gerak misi 3.2 "Bangkai". J = fjord (pembuka), C = cincin dan D = direktur (penutup). Pakai: python3 manga/fase-3/3.2/gerak.py -> gerak-buka.json dan gerak-tutup.json
Titik dalam pixel halaman; waktu J dari vo/pembuka.mp3, waktu C dan D dari vo/penutup.mp3."""
import functools, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak', D]
import perbaiki
from bantu import *
mulus, jembatan = perbaiki.mulus, perbaiki.jembatan
BENTUK = {
'J1': [(27, 30), (357, 30), (300, 350), (27, 350)], 'J2': [(381, 30), (810, 30), (755, 350), (322, 350)], 'J3': [(834, 30), (1508, 30), (1508, 350), (779, 350)], 'J4': [(27, 375), (942, 375), (870, 677), (27, 677)], 'J5': [(967, 372), (1508, 372), (1508, 677), (891, 677)],
'J6': [(27, 701), (409, 701), (391, 768), (379, 850), (391, 925), (413, 996), (27, 996)], 'J7': lp.elips(538, 847, 141, 148), 'J8': [(692, 701), (1032, 701), (975, 996), (692, 996)], 'J9': [(1055, 701), (1508, 701), (1508, 996), (997, 996)]}
BENTUK |= {'C1': [(27, 28), (909, 28), (829, 355), (27, 355)], 'C2': [(935, 28), (1508, 28), (1508, 355), (855, 355)], 'C3': [(27, 383), (518, 383), (455, 656), (27, 656)], 'C4': lp.elips(646, 516, 131, 141), 'C5': [(822, 383), (1508, 383), (1508, 656), (772, 656)], 'C6': [(27, 684), (1064, 684), (990, 1002), (27, 1002)], 'C7': [(1089, 684), (1508, 684), (1508, 1002), (1014, 1002)]}
BENTUK |= {'D1': [(28, 29), (353, 29), (415, 360), (28, 360)], 'D2': [(380, 29), (1134, 29), (1076, 360), (442, 360)], 'D3': [(1158, 29), (1508, 29), (1508, 360), (1102, 360)], 'D4': [(28, 389), (604, 389), (538, 686), (28, 686)], 'D5': [(630, 389), (1191, 389), (1191, 686), (560, 686)], 'D6': lp.elips(1360, 539, 150, 150), 'D7': [(28, 714), (581, 714), (521, 1002), (28, 1002)], 'D8': [(607, 714), (1508, 714), (1508, 1002), (543, 1002)]}
P = {}
# ---------- potongan ----------
def cincin(L, k):
    """satu lingkaran riak kecil di atas air"""
    a = np.zeros((32, 104, 4), np.uint8); y, x = np.mgrid[0:32, 0:104] + .5; j = np.hypot((x - 52) / 48, (y - 16) / 13); a[(j < 1) & (j > .93)] = (244, 206, 140, 220); Image.fromarray(a).save(f'{L}/{k}-L-riak.png'); return (140, perbaiki.AIR - 16, 244, perbaiki.AIR + 16)
NP = 9
def tetes(k, L, asli, panel, tepi):
    c, A = perbaiki.fjord.bersih.copy(), perbaiki.AIR; u_, d_ = c.copy(), c.copy(); perbaiki.tetes_kecil(u_, A - 18); perbaiki.tetes_kecil(d_, A + 18, True); beda = lambda q: np.abs(q.astype(int) - c).max(2) > 2; kotak = {**dasar(k, L, c, panel, atas=(u_, beda(u_)), bawah=(d_, beda(d_))), 'riak': cincin(L, k)}; x0, y0, x1, y1 = 27, 200, 330, 350; y, x = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    for i in range(NP):  # pantulannya pecah oleh riak kecil yang melebar dari titik jatuhnya
        r = np.hypot((x - 192), (y - A) * 3.2); muka = 14 + i * 9; w = np.exp(-((r - muka * .6) / (muka * .5)) ** 2) * (1 - i / NP) * np.clip((y - 203) / 8, 0, 1); u = np.sin(r / 3.2 - i * 1.3) * w; q = cv2.remap(c, (x + 4.4 * u) // 2 * 2, (y + 2.8 * u) // 2 * 2, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE); q = np.where((np.abs(w) > .04)[..., None], q, c[y0:y1, x0:x1]); Image.fromarray(np.dstack([q, panel[y0:y1, x0:x1] * np.uint8(255)])).save(f'{L}/{k}-L-pecah{i}.png'); kotak[f'pecah{i}'] = (x0, y0, x1, y1)
    return kotak
IKAN = {'i1': ([(478, 78), (492, 70), (493, 90), (494, 102), (495, 150), (482, 200), (470, 235), (454, 233), (448, 190), (448, 150), (462, 118), (470, 100)], (484, 80)), 'i2': ([(546, 66), (566, 58), (562, 88), (566, 130), (563, 160), (550, 200), (543, 235), (527, 232), (519, 200), (519, 150), (535, 112), (535, 92)], (554, 71)), 'i3': ([(618, 56), (636, 48), (632, 82), (639, 130), (635, 170), (612, 228), (595, 226), (591, 190), (591, 140), (606, 102), (609, 82)], (622, 63)), 'i4': ([(677, 47), (696, 40), (695, 74), (695, 110), (691, 150), (676, 205), (659, 202), (655, 170), (660, 120), (670, 94), (669, 74)], (683, 56)), 'i5': ([(739, 40), (760, 33), (763, 72), (769, 140), (767, 180), (752, 237), (735, 232), (721, 180), (719, 130), (732, 92), (733, 70)], (746, 48))}
def jemuran(k, L, asli, panel, tepi):
    """palangnya diam dan utuh di depan; yang berayun hanya tali dan ikannya. Aurora di baliknya diteruskan menurut miringnya"""
    f = asli.astype(int); palang = lp.poli(UK, [(400, 62), (480, 54), (560, 44), (640, 36), (690, 30), (740, 27), (812, 27), (806, 43), (680, 59), (560, 74), (440, 88), (400, 92)]) & panel; t = {n: potong(asli, q, 3, 4) & panel for n, (q, _) in IKAN.items()}; m = np.any(list(t.values()), 0) & ~palang; langit = panel & (YY > 95) & (YY < 235) & (XX > 440) & (f.sum(2) > 200); return dasar(k, L, isi_miring(asli, lp.gemuk(m, 4) & panel & ~palang, -.24, langit), panel, **{n: (asli, v) for n, v in t.items()}, palang=(asli, palang))
PERAHU3 = [(775, 352), (793, 268), (820, 258), (918, 228), (948, 228), (976, 246), (984, 232), (1000, 214), (1013, 210), (1011, 198), (1020, 188), (1038, 187), (1052, 196), (1058, 208), (1052, 219), (1064, 236), (1069, 250), (1078, 260), (1092, 262), (1098, 276), (1096, 288), (1088, 298), (1094, 312), (1114, 334), (1112, 352)]
DAYUNG3 = [(1074, 262), (1082, 259), (1092, 262), (1098, 276), (1098, 284), (1178, 352), (1146, 352), (1082, 292), (1084, 276)]
def ke_tepi(a, m, panel, arah, n=24):
    """diteruskan ke luar garis panel, hanya di baris yang memang terpotong garis itu"""
    if arah == 'kiri': b, q = ke_tepi(a[:, ::-1], m[:, ::-1], panel[:, ::-1], 'kanan', n); return b[:, ::-1].copy(), q[:, ::-1].copy()
    b, q = terus(a, m, 'kanan', n)
    for y in np.nonzero(m.any(1))[0]:
        if panel[y].any() and 1535 - m[y, ::-1].argmax() < 1535 - panel[y, ::-1].argmax() - 5: b[y], q[y] = a[y], m[y]
    return b, q
def mendayung(k, L, asli, panel, tepi):
    """perahu dengan nelayannya satu potongan, dayung dengan tangannya satu potongan lagi; keduanya kaku"""
    f = asli.astype(int); da = potong(asli, DAYUNG3, 3, 3) & panel; pe = potong(asli, PERAHU3, 6, 4) & panel; g = lp.gemuk(da | pe, 4) & panel; c = asli.copy(); air = YY >= 288
    for q, b in ((g & air, panel & air & (XX > 1085) & (XX < 1150) & (f.sum(2) < 190)), (g & ~air, panel & ~air & (f[..., 0] < 150))): c[q] = isi_bintik(asli, q, b & ~g, 8)[q]
    a, p2 = ke_tepi(asli, pe & ~(da & (YY > 292)), panel, 'kiri', 40); a, p2 = terus(a, p2, 'bawah', 40); d, d2 = terus(asli, da, 'bawah', 40); return dasar(k, L, c, panel, dayung=(d, d2), perahu=(a, p2 & ~(d2 & (YY > 292))))
ORANG = {'cole': (56, 410, 130, 560), 'zainab': (242, 410, 312, 560), 'mateo': (410, 474, 476, 560), 'hana': (628, 424, 676, 560), 'bayu': (784, 440, 874, 560)}
def kotak_(q): return (XX >= q[0]) & (XX < q[2]) & (YY >= q[1]) & (YY < q[3])
def dermaga(k, L, asli, panel, tepi): return dasar(k, L, asli, panel, **{n: (asli, kotak_(q) & panel) for n, q in ORANG.items()})
KI = [(930, 366), (1044, 366), (1053, 440), (1061, 476), (1075, 486), (1100, 480), (1150, 478), (1200, 489), (1219, 510), (1217, 540), (1205, 570), (1180, 598), (1150, 610), (1100, 610), (1074, 602), (1040, 596), (1000, 570), (975, 530), (960, 504), (934, 522), (926, 470)]
KA = [(1398, 366), (1516, 366), (1516, 522), (1482, 502), (1466, 540), (1440, 580), (1400, 600), (1370, 600), (1340, 610), (1290, 610), (1255, 592), (1232, 562), (1223, 520), (1228, 500), (1250, 487), (1300, 480), (1350, 483), (1372, 490), (1385, 470), (1397, 440), (1388, 400)]
UAP5 = [(1115, 503), (1117, 430), (1108, 400), (1140, 374), (1200, 372), (1275, 372), (1262, 398), (1302, 425), (1334, 450), (1328, 475), (1302, 505), (1284, 505), (1290, 470), (1270, 440), (1220, 408), (1212, 392), (1180, 394), (1146, 415), (1178, 440), (1172, 470), (1142, 503)]
def tong(asli):
    """bagian dalam tong dilukis utuh: bibir belakang, dinding dalam yang gelap, dan papan tutupnya"""
    c = asli.copy(); K = perbaiki.Kuas(c, (944, 552, 1484, 642)); e = lambda cx, cy, rx, ry, a0, a1: np.stack([cx + rx * np.cos(t := np.radians(np.linspace(a0, a1, 90))), cy + ry * np.sin(t)], 1); K.isi(e(1213, 596, 246, 30, 0, 360), (32, 24, 46)); K.isi(e(1213, 604, 236, 21.5, 0, 360), (118, 72, 74))
    for y, w in ((588.5, (92, 56, 66)), (594.5, (58, 38, 56)), (603, (58, 38, 56)), (612.5, (58, 38, 56)), (620, (80, 50, 62))): x = 234 * np.sqrt(max(0, 1 - ((y - 604) / 21.5) ** 2)); K.garis([(1213 - x, y), (1213 + x, y)], w, 1.4)
    K.garis(e(1213, 604, 236, 21.5, 180, 360), (22, 18, 40), 2); K.garis(e(1213, 596, 249, 32, 180, 360), (22, 20, 46), 7.4); K.garis(e(1213, 595.6, 249, 32, 180, 360), (206, 122, 74), 4.6); K.garis(e(1213, 594.4, 249, 32, 200, 340), (240, 160, 92), 1.4)
    for i in range(1, 12): t = np.radians(180 + i * 15); K.garis([(1213 + 246 * np.cos(t), 595.6 + 30 * np.sin(t)), (1213 + 252 * np.cos(t), 595.6 + 34.6 * np.sin(t))], (70, 40, 56), 1.4)
    K.jadi(); d = (((XX - 1213) / 246.) ** 2 + ((YY - 596) / 30.) ** 2 < 1); papan = ((XX - 1213) / 236.) ** 2 + ((YY - 604) / 21.5) ** 2 < 1; terang = np.clip(1.32 - .95 * np.abs((XX - 1221) / 236.) ** 1.3, .42, 1.32); kayu = bintik(asli, lp.poli(UK, [(1080, 640), (1125, 640), (1125, 668), (1075, 664)]) | lp.poli(UK, [(1145, 640), (1205, 640), (1205, 670), (1145, 670)]), 8); c[papan] = np.clip(c[papan] * terang[papan][:, None] + kayu[papan] * .8, 0, 255); return c, d
PANGKAL5 = [[(1127, 479), (1156, 479), (1147, 485), (1138, 491), (1134, 500), (1130, 510), (1125, 510), (1119, 500), (1118, 492), (1122, 484)], [(1289, 479), (1316, 479), (1310, 485), (1304, 492), (1303, 500), (1301, 508), (1296, 509), (1288, 503), (1284, 495), (1287, 485)]]  # pangkal uap di dalam mangkuk, bentuk asli CX
def mangkuk(k, L, asli, panel, tepi):
    """kedua tangan dengan mangkuknya; bekas uapnya diisi dinding mangkuk dan kuah"""
    f = asli.astype(int); uap = lp.poli(UK, UAP5) & (f.sum(2) > 215) & (np.abs(f[..., 0] - f[..., 2]) < 60) & (YY < 498); uap = lp.nd.binary_opening(uap, np.ones((3, 3))) | lp.poli(UK, *PANGKAL5); g = lp.gemuk(uap, 4) | lp.poli(UK, UAP5) & (f.sum(2) > 185) & (np.abs(f[..., 0] - f[..., 2]) < 80) & (YY < 502); a, luar = asli.copy(), np.zeros(UK, bool); r_, g_, b_ = f[..., 0], f[..., 1], f[..., 2]; kuah = np.array((176, 92, 50)); halus = bintik(asli, lp.poli(UK, [(1110, 552), (1180, 552), (1165, 590), (1125, 590)]), 8)
    for x0, x1 in ((1078, 1206), (1240, 1366)):  # bibir belakang dan tepi kuah diukur di luar uapnya, lalu disambung di baliknya
        kol = [x for x in range(x0, x1) if not g[474:512, x].any()]; bibir_ = [next((y for y in range(474, 506) if r_[y, x] > 195 and g_[y, x] > 140), None) for x in kol]; kb = [(x, y) for x, y in zip(kol, bibir_) if y]; X, Y = zip(*kb); lengkung = np.polyfit(X, Y, 4); tepi_ = [(x, next((v for v in range(y + 7, 518) if r_[v, x] > 135 and r_[v, x] - b_[v, x] > 62), None)) for x, y in kb]; tepi_ = [q for q in tepi_ if q[1]]; Xs, Ys = zip(*tepi_); sup = np.polyfit(Xs, Ys, 4)
        for x in range(min(X), max(X)):
            q = np.nonzero(g[470:518, x])[0] + 470
            if not len(q): continue
            y1, y2 = int(round(np.polyval(lengkung, x))), int(round(np.polyval(sup, x)))
            for y in q: a[y, x] = np.clip((np.array((20, 14, 40)) if y < y1 else np.array((236, 166, 110)) if y < y1 + 3 else np.array((34, 26, 48)) if y == y1 + 3 else np.array((72, 52, 70)) if y < y2 - 1 else np.array((40, 26, 44)) if y == y2 - 1 else np.array((214, 128, 70)) if y < y2 + 2 else kuah) + (halus[y, x] * .7 if y >= y1 + 4 else 0), 0, 255); luar[y, x] = y < y1 - 2
    ki, ka = potong(asli, KI, 8, 4) & panel, potong(asli, KA, 8, 4) & panel; ki, ka = ki & ~luar, ka & ~luar; m = lp.gemuk(ki | ka, 7) & panel; c, dalam = tong(asli); awan = kotak_((1098, 366, 1348, 566)) & panel; tinggi = (m | awan) & (YY < 596) & ~(((XX - 1213) / 253.) ** 2 + ((YY - 595.6) / 36.) ** 2 < 1); bibir = (((XX - 1213) / 254.) ** 2 + ((YY - 595.6) / 37.) ** 2 < 1) & (YY < 597); noda = lp.gemuk(panel & (YY < 556) & ~lp.gemuk(m | awan, 0) & (np.abs(f.sum(2) - 140) > 42), 2) & panel & (YY < 556); m = m | noda; d = asli.copy(); w = dalam | bibir & (m | kotak_((1060, 550, 1380, 600))); d[w] = c[w]; polos = panel & ~lp.gemuk(m | awan, 2) & (f.sum(2) < 170) & (YY < 566); d[tinggi] = isi_bintik(asli, tinggi, polos, 9)[tinggi]
    butir = bintik(asli, uap & (YY < 474), 6); u = cv2.GaussianBlur(uap.astype(np.float32), (0, 0), .8); pudar = np.clip((509 - YY) / 32., 0, 1) ** 1.3; o = np.zeros((*UK, 4), np.uint8); o[..., :3] = np.clip(np.array((170, 126, 142)) + butir * 1.2, 0, 255); o[..., 3] = np.where(u > .35, u, 0) * np.where(YY < 477, np.clip((f.sum(2) - 130) * .8, 60, 185), 165 * pudar); ys, xs = np.nonzero(o[..., 3]); q = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1); Image.fromarray(o[q[1]:q[3], q[0]:q[2]]).save(f'{L}/{k}-L-uap.png'); by = {n: bayangan(L, f'{k}-L-{n}', ((XX - x) / 82.) ** 2 + ((YY - 606) / 10.) ** 2 < 1, (24, 18, 38), .8) for n, x in (('bki', 1142), ('bka', 1300))}; petak = lp.gemuk(lp.poli(UK, [(1340, 372), (1402, 372), (1402, 480), (1340, 480)]), 3) & panel; d[petak] = np.clip(rendah(d, panel & (YY < 545) & ~petak & (d.astype(int).sum(2) < 190) & (d.astype(int).sum(2) > 105) & (XX > 1240), 16) * (1 + .5 * (BUTIR - 1)), 0, 255)[petak]; return {**dasar(k, L, d, panel, kiri=(a, ki), kanan=(a, ka)), 'uap': q, **by}
COLE6 = [(94, 744), (96, 731), (112, 725), (128, 729), (133, 742), (131, 750), (148, 756), (163, 776), (169, 790), (173, 830), (175, 858), (165, 863), (156, 860), (156, 896), (159, 912), (162, 938), (146, 939), (147, 957), (116, 957), (117, 930), (113, 915), (109, 880), (102, 858), (104, 840), (105, 814), (96, 821), (70, 807), (68, 784), (88, 782), (90, 762), (104, 752)]
def pergi(k, L, asli, panel, tepi):
    """Cole, bayangannya, dan uap mangkuknya; tong dan mangkuk paling depan. Di balik Cole: langit, punggung gunung, dan papan dermaga"""
    f = asli.astype(int); m = potong(asli, COLE6, 4, 4); uk = kotak_((70, 762, 94, 788)) & ~m; g = lp.gemuk(m | uk, 7) & panel; kotak = {}; punggung = np.interp(XX, [27, 97, 181, 300], [866, 841, 830, 800]) + 2 * np.round(1.4 * np.sin(XX / 9.) + np.sin(XX / 4.3)); emas = f[..., 0] - f[..., 2] > 60; langit = panel & (YY < punggung - 5) & (XX < 262) & ~emas; gunung = panel & (YY > punggung + 5) & (YY < 896) & (XX < 262) & (f.sum(2) < 215) & ~emas; c = asli.copy(); q = g & (YY <= punggung); c[q] = isi_bintik(asli, q, langit & ~g, 7)[q]; q = g & (YY > punggung) & (YY < 915); c[q] = isi_bintik(asli, q, gunung & ~g, 7)[q]; q = (g | kotak_((108, 944, 186, 966))) & (YY >= 915) & panel & (XX > 104); q &= ~lp.poli(UK, [(160, 1000), (172, 958), (186, 938), (260, 925), (260, 1000)]); ys, xs = np.nonzero(q); c[ys, xs] = np.where((ys < 936)[:, None], asli[ys, 162 + np.abs((xs - 92) % 18 - 9)], asli[ys, 78 + np.abs((xs - 92) % 48 - 24)])
    depan = lp.poli(UK, [(164, 1000), (170, 966), (182, 942), (204, 932), (246, 924), (238, 884), (238, 872), (252, 864), (292, 858), (292, 892), (420, 892), (424, 1000)]) & panel; kotak['bayang'] = bayangan(L, f'{k}-L-bayang', ((XX - 146) / 34.) ** 2 + ((YY - 954) / 5.) ** 2 < 1, (40, 24, 46), .62); u = np.zeros((*UK, 4), np.uint8); u[..., :3] = (182, 138, 152); u[..., 3] = np.clip((f.sum(2) - c.astype(int).sum(2)) * 1.6, 0, 170) * uk; Image.fromarray(u[762:788, 70:94]).save(f'{L}/{k}-L-uapc.png'); kotak['uapc'] = (70, 762, 94, 788); return {**dasar(k, L, c, panel, cole=(asli, m), depan=(asli, depan)), **kotak}
def kacamata(k, L, asli, panel, tepi):
    """langit di lensa tetap; bangkainya lapisan sendiri"""
    c = asli.copy(); t = {}
    for n, (cx, cy, rx, ry) in LENSA.items():
        lensa = ((XX - cx) / (rx + 2.)) ** 2 + ((YY - cy) / (ry + 1.5)) ** 2 < 1; m = lp.poli(UK, CULA7[n]) & lensa; g = lp.gemuk(m, 3) & lensa; r = np.zeros((1024, 3), np.float32)
        for y in range(1024):
            v = asli[y][(lensa & ~lp.gemuk(m, 4))[y] & (np.abs(XX[y] - cx) < rx - 3)]; r[y] = np.median(v, 0) if len(v) > 3 else r[y - 1]
        y0 = int(cy - ry + 3); r[:y0] = r[y0]; r = cv2.GaussianBlur(r[:, None], (1, 0), sigmaX=.1, sigmaY=2.2)[:, 0]; ys, xs = np.nonzero(g); c[ys, xs] = np.clip(r[ys] * BUTIR[ys, xs], 0, 255); t[n] = (asli, m)
    return dasar(k, L, c, panel, **t)
CULA7 = dict(k1=[(517, 806), (517, 811), (510, 824), (507, 836), (508, 846), (511, 860), (512, 890), (466, 890), (463, 872), (467, 857), (473, 843), (480, 830), (485, 823), (492, 814), (503, 808)], k2=[(620, 784), (621, 789), (615, 803), (613, 816), (614, 828), (618, 846), (618, 862), (576, 862), (573, 846), (577, 832), (581, 822), (589, 808), (597, 797), (606, 789)])
LENSA = dict(k1=(495, 842, 42, 40), k2=(604, 818, 40, 36))
LENGAN9 = [(1226, 944), (1262, 919), (1290, 901), (1298, 880), (1302, 840), (1307, 818), (1320, 814), (1330, 796), (1342, 789), (1350, 793), (1362, 781), (1373, 785), (1371, 799), (1380, 793), (1391, 799), (1389, 813), (1364, 850), (1356, 871), (1376, 871), (1394, 867), (1400, 876), (1395, 887), (1372, 899), (1350, 915), (1326, 929), (1300, 961), (1274, 997), (1238, 997)]
def sentuh(k, L, asli, panel, tepi):
    """tangan Sekar dan bayangannya; lambung di baliknya diisi bintik lambung itu sendiri, bekas bayangan lamanya ikut hilang"""
    f = asli.astype(int); m = potong(asli, LENGAN9, 5, 4) & panel; m = cv2.medianBlur(m.astype(np.uint8), 5) > 0; hijau = panel & (f.sum(2) > 285) & (f[..., 1] > 84) & (f[..., 0] - f[..., 2] < 34); kanan = XX > np.interp(YY, [781, 868, 945, 1000], [1312, 1266, 1231, 1240]); m |= lp.gemuk(m, 2) & panel & ((f.sum(2) < 120) | kanan & (f.sum(2) < 225)); g = lp.gemuk(m, 26) & panel & kanan & ~((XX > 1408) & (YY < 900)) & ~((f[..., 0] - f[..., 2] > 34) & ~lp.gemuk(m, 3)); g |= lp.poli(UK, [(1322, 915), (1380, 862), (1412, 880), (1412, 950), (1390, 985), (1330, 990)]) & (f[..., 0] - f[..., 2] < 30); g = lp.nd.binary_fill_holes(g); boleh = hijau & kanan & ~lp.gemuk(m, 20) & (XX < 1420); c = isi_bintik(asli, g, boleh, 10); t = lp.gemuk(m, 2) & ~kanan & (XX > np.interp(YY, [900, 1000], [1226, 1238])); c[t] = isi_bintik(asli, t, boleh, 10)[t]; by = np.roll(m, (9, 13), (0, 1)) & kanan; return {**dasar(k, L, c, panel, lengan=(asli, m)), 'bayang': bayangan(L, f'{k}-L-bayang', by, (34, 48, 66), .5)}
# ---------- halaman cincin ----------
TANGAN1 = [(378, 255), (392, 243), (412, 240), (440, 250), (470, 258), (486, 280), (484, 298), (478, 301), (474, 303), (466, 304), (446, 303), (443, 296), (430, 278), (400, 270), (380, 260)]
def memutar(k, L, asli, panel, tepi):
    """tangan Sekar di papan ketik potongan sendiri; mulut yang terbuka untuk ucapannya"""
    m = potong(asli, TANGAN1, 3, 3); m &= (XX > 420); g = lp.gemuk(m, 2); papan = YY >= 294 - 5 * (XX - 414) / 110.; c = asli.copy(); q = g & ~papan & (XX > 446); c[q] = telea(asli, g, 4)[q]; q = g & papan; c[q] = perbaiki.cincin.papan[q]
    b = asli.copy(); q = lp.poli(UK, [(515, 149), (531, 149), (532, 161), (516, 163)]); kulit = np.clip(np.array((252, 143, 86)) * BUTIR, 0, 255); b[q] = kulit[q]; K = perbaiki.Kuas(b, (512, 146, 536, 168)); t = np.radians(np.arange(0, 360, 15)); w = np.radians(-24); e = lambda rx, ry, x, y: np.stack([x + rx * np.cos(t) * np.cos(w) - ry * np.sin(t) * np.sin(w), y + rx * np.cos(t) * np.sin(w) + ry * np.sin(t) * np.cos(w)], 1); K.isi(e(5.6, 4.1, 523.2, 156.2), (30, 22, 48)); K.isi(e(4.4, 3, 523.2, 156.4), (92, 34, 52)); K.isi(e(2.8, 1.3, 523.6, 158), (206, 92, 78)); K.jadi()
    return dasar(k, L, c, panel, tangan=(asli, m), buka=(b, lp.gemuk(q, 1)))
KEPALA2 = [(1144, 30), (1170, 26), (1220, 26), (1240, 50), (1250, 85), (1250, 104), (1244, 138), (1234, 140), (1224, 130), (1216, 126), (1200, 134), (1178, 132), (1164, 122), (1162, 139), (1150, 138), (1146, 122), (1140, 118), (1140, 104), (1136, 90), (1140, 80), (1148, 62)]
def tertidur(k, L, asli, panel, tepi):
    """kepala utuh dengan garis rahangnya; dinding di belakangnya rata sampai bayangan tiang, dan lehernya satu warna dengan bayangan di bawah dagu"""
    f = asli.astype(int); dagu = lp.poli(UK, [(1138, 100), (1250, 100), (1250, 108), (1243, 118), (1243, 137), (1238, 141), (1231, 139), (1227, 131), (1225, 121), (1219, 114), (1215, 122), (1208, 129), (1200, 134), (1192, 134), (1184, 131), (1176, 124), (1169, 115), (1165, 123), (1163, 138), (1150, 140), (1146, 137), (1145, 110), (1140, 108)]); m = potong(asli, KEPALA2, 4, 4) & panel & (YY < 104) & ~lp.poli(UK, [(1130, 20), (1182, 20), (1182, 30), (1167, 35), (1155, 46), (1148, 58), (1145, 74), (1130, 78)], [(1214, 20), (1262, 20), (1262, 76), (1243, 74), (1241, 58), (1232, 42), (1218, 30)]) | dagu; m = lp.nd.binary_fill_holes(m); c = asli.copy(); g = lp.gemuk(m, 3) & panel; baju = lp.poli(UK, [(1130, 152), (1146, 143), (1149, 140), (1160, 140), (1177, 126), (1184, 131), (1187, 139), (1193, 150), (1200, 146), (1209, 138), (1211, 129), (1217, 126), (1238, 140), (1256, 143), (1256, 156), (1130, 156)])
    dinding = lp.poli(UK, [(1134, 27), (1254, 27), (1252, 80), (1247, 143), (1134, 143)]) & panel & ~baju & ~lp.poli(UK, [(1186, 118), (1210, 118), (1210, 138), (1194, 151), (1186, 139)]); c[dinding] = isi_bintik(asli, dinding, panel & (XX > 1092) & (XX < 1133) & (YY < 146) & ~g, 10)[dinding]; q = g & ~dinding & ~baju; c[q] = np.clip(np.median(asli[40:100, 1251:1257].reshape(-1, 3), 0) * BUTIR, 0, 255)[q]
    rambut = lp.poli(UK, [(1165, 108), (1225, 108), (1227, 126), (1218, 127), (1210, 134), (1184, 134), (1176, 127), (1166, 134)]) & ~baju; c[rambut] = (26, 22, 46); leher = lp.poli(UK, [(1186, 118), (1210, 118), (1210, 134), (1204, 138), (1186, 139)]); c[leher] = np.clip(np.array((176, 84, 66)) * BUTIR, 0, 255)[leher]
    b, q = tutup(asli, (1182, 110, 1212, 130), [(1185, 112), (1208, 112), (1207, 127), (1186, 127)], [(1191, 119), (1197, 118.4), (1203, 119)]); a = asli.copy(); a[27:30][m[27:30]] = a[30:33][m[27:30]]; return dasar(k, L, c, panel, kepala=(a, m), mulut=(b, q))
def tutup(a, kotak, isi, garis, kulit=(255, 136, 82)):
    b = a.copy(); K = perbaiki.Kuas(b, kotak); K.isi(isi, kulit); K.garis(garis, (92, 40, 48), 1.5); K.jadi(); return b, lp.poli(UK, isi)
KIRI3 = [(95, 383), (270, 383), (252, 420), (236, 460), (210, 478), (212, 505), (240, 540), (238, 560), (222, 568), (196, 558), (180, 556), (164, 552), (150, 548), (130, 552), (108, 570), (84, 570), (78, 552), (58, 562), (50, 540), (62, 506), (80, 490), (98, 476), (108, 452), (92, 430), (90, 412)]
KANAN3 = [(414, 383), (522, 383), (488, 470), (470, 520), (440, 540), (428, 574), (412, 578), (396, 588), (380, 580), (360, 592), (338, 588), (322, 586), (308, 582), (300, 568), (282, 572), (272, 552), (282, 520), (298, 486), (340, 474), (368, 458), (404, 474), (402, 452), (410, 420)]
def mengetik(k, L, asli, panel, tepi):
    """kedua tangan Sekar, kelingkingnya utuh; pergelangan kanannya diteruskan ke luar garis panel"""
    f = asli.astype(int); ki, ka = potong(asli, KIRI3, 6, 3) & panel, potong(asli, KANAN3, 6, 3) & panel; ki |= lp.poli(UK, [(97, 487), (84, 491), (73, 495), (67, 501), (61, 514), (54, 526), (49, 535), (49, 546), (55, 554), (61, 558), (69, 557), (75, 550), (76, 534), (83, 521), (94, 498)]) | lp.poli(UK, [(93, 383), (112, 383), (101, 406), (100, 422), (108, 446), (105, 452), (98, 447), (91, 432), (90, 412)]); ki = lp.nd.binary_fill_holes(ki) & panel; tepi = np.interp(YY[:, 0], [383, 656], [518, 455]) - 7  # garis tinta panel di dalam bentuknya
    luas = lp.poli(UK, [(400, 383), (530, 383), (500, 540), (478, 530), (452, 542), (453, 562), (444, 576), (430, 582), (410, 576), (408, 560), (396, 480), (398, 440)]) & (XX < tepi[:, None]); kulit = luas & (f[..., 0] > 140) & (f[..., 0] - f[..., 2] > 55); ka |= lp.nd.binary_closing(kulit, np.ones((5, 5))) | luas & (YY < 478) & (YY < np.interp(XX, [400, 410, 440], [470, 478, 478])) & lp.gemuk(kulit | ka, 14) & (XX > 440); ka = lp.nd.binary_fill_holes(ka); ka |= lp.gemuk(ka, 3) & (f.sum(2) < 125) & (XX < tepi[:, None]); ka &= XX < tepi[:, None]
    m = ki | ka; g = (lp.gemuk(ki, 4) | lp.gemuk(ka, 2)) & panel; dekat = lp.gemuk(m, 12) & panel & ~g & (YY < 588); bawah = YY > np.interp(XX, [250, 300, 380, 420, 455, 500], [560, 566, 560, 500, 470, 470]); bawah &= XX > 262; c = asli.copy(); q = g & ~bawah; c[q] = isi_bintik(asli, q, panel & ~g & (YY < 572) & ((f.sum(2) < 190) | (XX < 150) & (f.sum(2) < 620)), 8)[q]; q = g & bawah; c[q] = np.clip(rendah(asli, dekat & (f.sum(2) < 112), 3), 0, 255)[q]; b, n = asli.copy(), ka.copy()
    for y in range(383, 540):
        e = int(np.ceil(tepi[y])) - 1
        if ka[y, e - 2:e + 1].any(): b[y, e - 1:e + 25] = asli[y, e - 27:e - 1][::-1]; n[y, e - 1:e + 25] = True
    return dasar(k, L, c, panel, kiri=(asli, ki), kanan=(b, n))
def layar(k, L, asli, panel, tepi):
    """isi layar: kapal musuh dan cahayanya potongan sendiri. Tidak ada cincin"""
    f = asli.astype(int); kapal = lp.poli(UK, [(1160, 430), (1168, 430), (1186, 458), (1248, 494), (1246, 502), (1200, 506), (1164, 512), (1126, 506), (1078, 501), (1076, 494), (1140, 460)]); kapal = potong(asli, [(1160, 430), (1168, 430), (1186, 458), (1248, 494), (1246, 502), (1200, 506), (1164, 512), (1126, 506), (1078, 501), (1076, 494), (1140, 460)], 3, 3); bola = lp.poli(UK, [(1156, 508), (1166, 492), (1170, 506), (1150, 560), (1122, 620), (1104, 638), (1086, 634), (1082, 612), (1100, 570)]) & (f[..., 0] > 190) & (f[..., 1] > 110); bola = lp.gemuk(lp.nd.binary_closing(bola, np.ones((5, 5))), 1); g = (lp.gemuk(kapal, 7) | lp.gemuk(bola, 13)) & panel; halus = cv2.GaussianBlur(asli.astype(np.float32), (0, 0), 5); langit = panel & (YY < 506) & (halus.sum(2) > 200) & (halus.sum(2) < 330) & (halus[..., 0] - halus[..., 2] < 22) & (XX > 960) & (XX < 1390); atas = g & (YY < 512); c = isi_bintik(asli, atas, langit & ~g, 16, panel & (YY < 520) & (YY > 440) & (XX > 990) & (XX < 1066) & (f[..., 0] - f[..., 2] < 60)); w = g & (YY >= 512); ys, xs = np.nonzero(w); c[ys, xs] = asli[ys, xs + 104]; return dasar(k, L, c, panel, kapal=(asli, kapal & ~bola), bola=(asli, bola))
BAYU6 = [(322, 1003), (338, 978), (370, 970), (420, 970), (440, 976), (462, 942), (478, 938), (490, 926), (490, 900), (478, 892), (462, 910), (440, 940), (420, 966), (410, 958), (414, 936), (440, 906), (452, 878), (456, 866), (452, 836), (446, 850), (440, 826), (430, 834), (430, 800), (440, 790), (428, 776), (446, 762), (446, 752), (454, 736), (470, 706), (500, 684), (610, 684), (636, 706), (650, 740), (654, 756), (674, 754), (674, 766), (662, 774), (688, 796), (682, 830), (664, 850), (668, 870), (682, 904), (682, 926), (690, 950), (676, 958), (662, 936), (648, 928), (658, 946), (676, 974), (700, 968), (750, 974), (780, 990), (792, 1003)]
def meregang(k, L, asli, panel, tepi):
    """Bayu diam; hanggar di belakangnya lorong yang serupa di semua jarak, jadi lubangnya diisi dari lorong itu sendiri di sepanjang garis ke titik hilangnya"""
    vx, vy = 566, 886; kasar = lp.poli(UK, BAYU6); m = potong(asli, BAYU6, 7, 5) & panel; h = lp.gemuk(m | kasar, 4) | lp.gemuk(lp.poli(UK, [(424, 690), (708, 690), (700, 860), (690, 960), (400, 970), (424, 860)]), 2); c = asli.copy(); sisa = h & panel
    for z in 1.12 ** np.arange(1, 26):
        for t in (1, -1):  # kalau garisnya buntu di tepi panel, pakai sisi seberangnya; deretan lampu kiri selalu dari dinding kanan yang lurus
            ys, xs = np.nonzero(sisa & ((XX >= vx) | (YY > vy + 4) | (YY < 740) | (t == -1))); x, y = np.round(vx + t * (xs - vx) * z * np.where((t == -1) & (xs < vx), .86, 1)).astype(int), np.round(vy + (ys - vy) * z).astype(int); ok = (x > 30) & (x < 985) & (y > 688) & (y < 998); ok[ok] &= ~h[y[ok], x[ok]] & panel[y[ok], x[ok]]; c[ys[ok], xs[ok]] = asli[y[ok], x[ok]]; sisa[ys[ok], xs[ok]] = False
    if sisa.any(): c[sisa] = telea(c, sisa, 5)[sisa]
    a, m = terus(asli, m, 'bawah', 40); a[684:687][m[684:687]] = a[688:691][m[684:687]]
    for y in range(664, 685): m[y] = m[686] & (np.abs(XX[y] - 555) < 62 + 1.0 * (y - 664) ** .75); a[y][m[y]] = a[688][m[y]]
    mulut = lp.poli(UK, [(546, 836), (595, 836), (595, 865), (546, 865)]); rata = isi_bintik(asli, mulut, lp.poli(UK, [(536, 826), (606, 826), (606, 866), (548, 866)]) & (asli[..., 0] > 240) & (asli[..., 2] < 100), 6); t = {}
    for n, z in (('m0', 0), ('m1', .3), ('m2', .62)):  # mulutnya tertutup, lalu membuka selangkah demi selangkah
        b = rata.copy()
        if z == 0: K = perbaiki.Kuas(b, (546, 842, 596, 862)); K.garis([(555, 854), (562, 851.6), (571, 851), (580, 851.6), (586, 854)], (40, 24, 46), 2.2); K.jadi()
        else: h = int(round(23 * z)); y0 = 851 - h // 2; b[y0:y0 + h, 549:592] = cv2.resize(asli[839:862, 549:592], (43, h), interpolation=cv2.INTER_NEAREST)
        t[n] = (b, mulut)
    return dasar(k, L, c, panel, bayu=(a, m), **t)
TANGAN7 = [(1324, 750), (1330, 742), (1344, 740), (1380, 748), (1438, 764), (1452, 800), (1478, 842), (1494, 858), (1494, 912), (1512, 975), (1512, 1004), (1416, 1004), (1380, 984), (1352, 960), (1342, 930), (1322, 905), (1330, 880), (1358, 878), (1370, 856), (1342, 856), (1312, 868), (1296, 862), (1292, 846), (1302, 834), (1330, 820), (1366, 816), (1396, 804), (1420, 810), (1412, 798), (1378, 786), (1340, 774), (1328, 764)]
def menyentuh(k, L, asli, panel, tepi):
    """tangan potongan sendiri; bibir kacamata yang tertutup jarinya digambar utuh, dan gelap di belakangnya rata"""
    f = asli.astype(int); m = potong(asli, TANGAN7, 5, 4) & panel; kaca = panel & (((XX - 1272.5) / 54.5) ** 2 + ((YY - 792) / 65.) ** 2 < 1); luar = ((XX - 1274.5) / 66.) ** 2 + ((YY - 790) / 80.) ** 2 >= 1; badan = (lp.gemuk(m | lp.poli(UK, TANGAN7), 12) | (YY > 748)) & panel & luar & (XX > np.interp(YY, [684, 740, 858, 868, 880, 896, 906, 916, 940, 1002], [1364, 1338, 1316, 1311, 1318, 1324, 1319, 1306, 1302, 1290])); g = lp.gemuk(m, 3) & panel; gelap = panel & (XX > 1372) & (f.sum(2) > 128) & (f.sum(2) < 172) & ~lp.gemuk(m, 6); c = asli.copy(); c[badan] = isi_bintik(asli, badan, gelap, 14)[badan]; q = g & ~kaca & ~badan & (XX < 1345); c[q] = (22, 20, 46); q = kaca & lp.gemuk(m, 9); c[q] = np.clip(np.array((116, 78, 110)) * BUTIR, 0, 255)[q]; K = perbaiki.Kuas(c, (1255, 706, 1352, 880)); t = np.radians(np.arange(-80, 92, 3)); e = lambda rx, ry: np.stack([1274.5 + rx * np.cos(t), 790 + ry * np.sin(t)], 1); K.garis(e(64.5, 78), (22, 20, 46), 5); K.garis(e(60.2, 73.6), (240, 140, 78), 6); K.garis(e(56.8, 69.6), (22, 20, 46), 4.2); K.jadi()
    kosong = ((XX - 1274) / 50.) ** 2 + ((YY - 792) / 60.) ** 2 < 1; b = isi_bintik(c, lp.poli(UK, [(1228, 758), (1336, 758), (1336, 826), (1228, 826)]) & kaca, kosong & (f.sum(2) < 330) & ~lp.gemuk(m, 4), 10); a, m = terus(asli, m, 'bawah', 60); lengan = lambda y: 1497 + (y - 950) * .35
    for y in range(950, 1024): x1 = int(min(1532, lengan(y))); x = np.arange(1488, x1 + 1); a[y, x[-1] - 14:x1 + 1] = np.clip(np.array((252, 143, 86)) * BUTIR[y, x[-1] - 14:x1 + 1], 0, 255); a[y, x1 + 1:x1 + 4] = (22, 20, 46); m[y, 1470:x1 + 4] = True; m[y, x1 + 4:] = False
    return dasar(k, L, c, panel, tangan=(a, m), padam=(b, kosong & kaca & ~m))
KHUSUS = {'J3': mendayung, 'C1': memutar, 'C2': tertidur, 'C3': mengetik, 'C5': layar, 'C6': meregang, 'C7': menyentuh, 'J1': tetes, 'J2': jemuran, 'J4': dermaga, 'J5': mangkuk, 'J6': pergi, 'J7': kacamata, 'J9': sentuh}
def khusus(k, L, asli, panel, tepi): return KHUSUS.get(k, lambda *a: dasar(k, L, asli, panel))(k, L, asli, panel, tepi)
# ---------- potongan halaman direktur ----------
def ratakan(asli, kasar, panel, batas=170):
    """latar gelap polos di balik tokoh"""
    f = asli.astype(int); g = lp.gemuk(kasar, 5) & panel; return isi_bintik(asli, g, panel & ~g & (f.sum(2) > 112) & (f.sum(2) < batas), 12)
def bertepuk(k, L, asli, panel, tepi):
    """dua lengan utuh sampai ke luar garis panel; tangan atas menutup ke tangan bawah"""
    f = asli.astype(int); atas = potong(asli, [(26, 148), (60, 152), (96, 146), (114, 126), (140, 90), (176, 60), (206, 56), (238, 42), (278, 38), (306, 42), (330, 58), (326, 90), (302, 100), (270, 112), (262, 128), (228, 144), (190, 184), (126, 208), (124, 230), (98, 284), (76, 318), (26, 334)], 4, 3) & panel; bawah = potong(asli, [(26, 362), (26, 334), (80, 314), (104, 270), (140, 244), (184, 232), (206, 214), (234, 192), (296, 180), (330, 158), (354, 166), (344, 188), (326, 200), (340, 204), (362, 196), (374, 206), (344, 262), (300, 282), (258, 298), (222, 302), (210, 362)], 4, 3) & panel; c = ratakan(asli, atas | bawah, panel); a, m, b, q = asli.copy(), atas & ~bawah, asli.copy(), bawah.copy()
    for w, z in ((a, m), (b, q)):  # lengan bajunya diteruskan lurus ke luar garis panel
        for y in np.nonzero(z[:, 31:34].any(1))[0]: w[y, :33] = w[y, 34]; z[y, :33] = True
    b, q = terus(b, q, 'bawah', 40); return dasar(k, L, c, panel, bawah=(b, q), atas=(a, m))
SOLHEIM2 = [(745, 80), (750, 66), (762, 54), (776, 52), (786, 60), (796, 72), (797, 84), (788, 98), (792, 106), (808, 114), (814, 140), (824, 216), (820, 240), (812, 246), (822, 314), (800, 320), (800, 334), (750, 334), (752, 320), (724, 316), (746, 176), (732, 174), (728, 162), (740, 116), (762, 106), (762, 98), (752, 92)]
def di_pintu(k, L, asli, panel, tepi):
    """Solheim melangkah maju dari pintu; mulutnya terbuka hanya waktu ia bicara"""
    m = potong(asli, SOLHEIM2, 3, 3); g = lp.gemuk(m, 3); c = asli.copy()
    for y in range(40, 336):
        xs = np.nonzero(g[y])[0]
        if not len(xs): continue
        if y < 131: c[y, xs] = asli[y, 690 + np.abs((xs - 690) % 80 - 40)]
        else: c[y, xs] = asli[y, 830 + np.abs((xs - 830) % 20 - 10)] if y < 318 else asli[y, 828 + (xs - 740) % 30]
    b = asli.copy(); K = perbaiki.Kuas(b, (764, 76, 788, 92)); K.isi([(768.4, 80), (782.6, 80), (782.4, 87.4), (778, 88.4), (772, 88.4), (768.6, 86.6)], (252, 158, 108)); K.isi([(772.4, 83), (775.6, 82.4), (778.8, 83), (778, 85.4), (775.6, 86), (773.2, 85.4)], (70, 28, 44)); K.garis([(774, 88.2), (777.4, 88.2)], (226, 126, 88), .9); K.jadi(); return dasar(k, L, c, panel, solheim=(asli, m), buka=(b, lp.poli(UK, [(767, 79), (784, 79), (784, 89), (767, 89)])))
BAHU3 = [(1100, 362), (1118, 240), (1136, 150), (1144, 136), (1170, 160), (1196, 200), (1216, 236), (1250, 300), (1272, 362)]
def menatap(k, L, asli, panel, tepi):
    """bahu Solheim yang kabur di depan bergeser lewat; di baliknya kerudung dan mantel Zainab diteruskan"""
    f = asli.astype(int); emas = (f[..., 0] > 190) & (f[..., 2] < 110); m = lp.poli(UK, BAHU3) & panel & (np.abs(f - np.array((60, 38, 62))).max(2) > 9) & ~emas; m = lp.nd.binary_fill_holes(lp.nd.binary_opening(m, np.ones((3, 3)))); m &= XX < np.interp(YY, [136, 200, 226, 260, 300, 362], [1190, 1206, 1212, 1238, 1254, 1272]); g = (lp.gemuk(m, 6) | lp.poli(UK, [(1130, 126), (1200, 180), (1214, 226), (1150, 200)])) & panel; c = asli.copy(); q = g; c[q] = isi_bintik(asli, q, panel & ~g & (f.sum(2) < 175) & (f.sum(2) > 112) & (XX < 1300), 10)[q]
    mantel = g & (YY > np.interp(XX, [1090, 1130, 1160, 1190, 1215, 1232], [330, 282, 256, 240, 231, 226])); c[mantel] = np.clip(np.array((98, 56, 82)) * (1 + 3 * (BUTIR - 1)), 0, 255)[mantel]; K = perbaiki.Kuas(c, (1086, 204, 1240, 362)); K.garis([(1098, 322), (1130, 283), (1160, 257), (1190, 240)], (22, 20, 46), 3); K.isi([(1210, 252), (1206, 290), (1200, 362), (1178, 362), (1188, 306)], (34, 24, 48)); K.isi([(1228, 216), (1206, 226), (1186, 236), (1166, 243), (1186, 243), (1210, 234), (1232, 226)], (252, 182, 66)); K.isi([(1228, 222), (1206, 231), (1184, 241), (1170, 243.6), (1190, 243), (1212, 234), (1232, 226)], (214, 128, 48)); K.garis([(1228, 215), (1206, 225), (1186, 235), (1164, 243)], (22, 20, 46), 1.8); K.jadi(); jaga = emas & ~lp.gemuk(m, 1); c[jaga] = asli[jaga]; a, m = ke_tepi(asli, m, panel, 'kiri', 30); return dasar(k, L, c, panel, bahu=(a, m))
NT = 14
def terpal(k, L, asli, panel, tepi):
    """satu lembar terpal yang tepinya turun bersama tangan pengawal kanan: tiap gambar melar per kolom dari garis atas ke tepi bawahnya, tidak tembus pandang. Pengawalnya berjongkok, kakinya diam"""
    f = asli.astype(int); w = potong(asli, [(480, 562), (492, 562), (490, 548), (488, 538), (500, 529), (514, 531), (517, 542), (534, 552), (544, 574), (548, 634), (500, 628), (498, 600), (500, 584), (486, 580)], 2, 3) & panel & (YY < 628); c = asli.copy(); g = lp.gemuk(w, 2) & panel; dinding = panel & ~g & (YY < 562) & (XX > 440) & (f.sum(2) > 160) & (f.sum(2) < 260) & (YY < np.interp(XX, [440, 470, 484], [542, 544, 552])); q = g & (YY < 578); c[q] = isi_bintik(asli, q, dinding, 8)[q]; q = g & (YY >= 578); c[q] = (30, 22, 46)
    x0, y0, x1, y1 = 330, 512, 492, 656; X = np.arange(x0, x1); atas = np.interp(X, [330, 340, 360, 380, 395, 420, 440, 455, 470, 478, 486, 491], [517, 518, 522, 534, 540, 541, 547, 549, 548, 551, 562, 566]); tinta = np.array([next((y for y in range(int(v) - 6, int(v) + 12) if f[y, x].sum() < 135), v) if x > 356 else v for x, v in zip(X, atas)], float); atas = lp.nd.median_filter(tinta, 7); bawah = np.interp(X, [330, 345, 370, 400, 420, 440, 455, 470, 484, 491], [652, 650, 643, 633, 621, 607, 593, 579, 570, 570]); tuju = np.interp(X, [330, 400, 450, 477, 482, 488, 491], [652, 652, 652, 651, 630, 592, 586]); kotak = {}; ber = asli.astype(np.float32)
    for i in range(NT):
        t = i / (NT - 1.); o = c.copy(); g = np.zeros(UK, bool); g[y0:y1, x0:x1] = YY[y0:y1, x0:x1] < bawah[None]; g &= YY > atas_penuh(atas, x0, x1) - 1; o[g & (XX > 380)] = c[g & (XX > 380)]
        if t > 0:
            d = lp.poli(UK, [(376, 526), (400, 536), (440, 541), (470, 542), (492, 556), (492, 592), (470, 592), (376, 560)]) & panel; o[d] = isi_bintik(c, d, dinding, 9)[d]
        kaki, kepala = bawah.copy(), atas.copy()
        for j, x in enumerate(X):
            a0, b0 = atas[j], bawah[j]; a1 = a0 + 16 * t * np.clip((x - 380) / 100., 0, 1) ** 1.4; b1 = b0 + (tuju[j] - b0) * t * np.clip((x - 336) / 24., 0, 1); b1 = max(b1, a1 + 5); y = np.arange(int(round(a1)), int(round(b1)) + 1); s = np.round(a0 + (y - a1) * (b0 - a0) / (b1 - a1)).astype(int); o[y, x] = asli[s.clip(0, 1023), x]
            kaki[j], kepala[j] = b1, a1
        if t > 0: K = perbaiki.Kuas(o, (330, 512, 496, 660)); K.garis([(x, y) for x, y in zip(X[8:], kaki[8:])], (22, 20, 46), 2.2); K.garis([(x, y + 1) for x, y in zip(X[46::3], kepala[46::3])], (22, 20, 46), 2.2); K.jadi()
        Image.fromarray(np.dstack([o, panel * np.uint8(255)])[y0:y1, x0:x1]).save(f'{L}/{k}-L-lembar{i}.png'); kotak[f'lembar{i}'] = (x0, y0, x1, y1)
    z = lp.poli(UK, [(398, 651), (484, 651), (484, 688), (398, 688)]) & panel; o = np.dstack([np.clip(f * np.array((.5, .5, .62)) + (10, 4, 10), 0, 255), z * 255 * np.clip(np.minimum(XX - 398, 484 - XX) / 22., 0, 1)]).astype(np.uint8); Image.fromarray(o[651:688, 398:485]).save(f'{L}/{k}-L-teduh.png'); return {**kotak, **dasar(k, L, c, panel, pengawal=(asli, w)), 'teduh': (398, 651, 485, 688)}
def atas_penuh(atas, x0, x1): g = np.full(1536, 2000.); g[x0:x1] = atas; return g[None]
SOLHEIM5 = [(958, 384), (1098, 384), (1130, 414), (1158, 430), (1160, 458), (1176, 480), (1172, 526), (1150, 556), (1132, 580), (1132, 602), (1154, 602), (1166, 634), (1196, 644), (1196, 690), (980, 690), (980, 676), (1026, 660), (1026, 636), (1042, 630), (1034, 606), (1018, 610), (1000, 596), (984, 594), (948, 574), (938, 556), (920, 548), (920, 516), (922, 504), (910, 496), (910, 476), (930, 456), (926, 436), (936, 410)]
def lewat_depan(k, L, asli, panel, tepi):
    """Solheim dan gelasnya satu potongan; matanya berkedip"""
    f = asli.astype(int); m = potong(asli, SOLHEIM5, 6, 4) & panel; gelas = lp.poli(UK, [(887, 632), (910, 625), (960, 625), (984, 632), (984, 690), (887, 690)]) & panel; c = ratakan(asli, m | gelas, panel & ((XX > 890) | (XX > 876) & (YY > 616))); a, q = ke_tepi(asli, m | gelas, panel, 'kanan', 24); a, q = terus(a, q, 'bawah', 30); b = asli.copy(); K = perbaiki.Kuas(b, (964, 454, 1082, 520)); kulit = (252, 158, 112)
    for g, t in (([(1030, 482), (1036, 470), (1050, 460), (1080, 459), (1078, 466), (1062, 477), (1040, 483)], [(1033, 477), (1046, 477.4), (1060, 474), (1074, 467)]), ([(968, 510), (974, 499), (984, 491), (1006, 489), (1004, 497), (994, 505), (974, 513)], [(971, 509), (982, 508), (994, 502.6), (1003, 495)])): K.isi(g, kulit); K.garis(t, (30, 22, 48), 2.6)
    K.jadi(); return dasar(k, L, c, panel, solheim=(a, q), pejam=(b, lp.poli(UK, [(1028, 484), (1034, 466), (1050, 457), (1083, 457), (1080, 468), (1062, 480), (1040, 486)]) | lp.poli(UK, [(966, 512), (972, 497), (984, 488), (1009, 487), (1006, 499), (994, 508), (974, 516)])))
OBENG6 = [(1389, 390), (1442, 412), (1426, 462), (1410, 472), (1400, 504), (1386, 500), (1348, 602), (1334, 620), (1324, 616), (1324, 598), (1372, 494), (1360, 486), (1376, 460), (1374, 440), (1386, 412)]
def jatuh(k, L, asli, panel, tepi):
    """obeng dan pantulannya di lantai basah"""
    f = asli.astype(int); m = potong(asli, OBENG6, 3, 4) & panel; b = lp.poli(UK, [(1324, 628), (1340, 628), (1366, 690), (1346, 692)]) & panel; g = lp.gemuk(m, 3) & panel; c = asli.copy(); q = g & (YY < 541); c[q] = isi_bintik(asli, q, panel & ~g & (YY < 536) & (f.sum(2) < 172), 10)[q]; q = lp.gemuk(m | b, 3) & panel & (YY >= 541)
    for y in range(541, 692): xs = np.nonzero(q[y])[0]; c[y, xs] = asli[y, 1392 + np.abs((xs - 1392) % 48 - 24)] if y < 646 else asli[y, 1370 + np.abs((xs - 1370) % 16 - 8)]
    a, m = terus(asli[::-1], m[::-1], 'bawah', 6); a, m = a[::-1].copy(), m[::-1].copy(); return dasar(k, L, c, panel, pantul=(asli, b), obeng=(a, m))
SAKU7 = [(150, 952), (200, 962), (236, 964), (280, 960), (330, 944), (394, 926), (400, 940), (392, 1004), (140, 1004)]
LENGAN7 = [(44, 866), (64, 822), (98, 774), (204, 812), (244, 844), (276, 878), (296, 924), (294, 962), (214, 964), (206, 920), (180, 892), (166, 866), (100, 868)]
def masuk_saku(k, L, asli, panel, tepi):
    """tangan, obeng, dan serpihan yang menyala turun ke balik tepi saku"""
    f = asli.astype(int); saku = lp.poli(UK, SAKU7) & panel & (YY > np.interp(XX, [150, 200, 236, 280, 330, 394], [952, 961, 963, 959, 943, 925])); m = potong(asli, LENGAN7, 4, 3); m |= lp.gemuk(lp.poli(UK, LENGAN7), 7) & (f[..., 0] > 215) & (f[..., 1] > 130) & (YY < 932) & (XX < 298); m = lp.nd.binary_fill_holes(m | lp.gemuk(m, 2) & (f.sum(2) < 170) & (XX > 100) & (YY < 930)) & ~saku; obeng = potong(asli, [(168, 906), (184, 904), (214, 948), (214, 962), (196, 960), (170, 926)], 2, 3) & ~m & ~saku; kaca = lp.poli(UK, [(294, 960), (298, 930), (328, 912), (332, 916), (330, 946)]) & (f[..., 0] > 200) & (f[..., 1] > 90) & ~saku & ~m; c = asli.copy(); g = lp.gemuk(m | obeng, 3) & ~saku; dalam = g & (YY > np.interp(XX, [44, 160, 300], [866, 862, 905])); c[dalam] = (24, 20, 44); q = g & ~dalam & (XX > 190); c[q] = isi_bintik(asli, q, panel & ~g & (XX > 250) & (XX < 370) & (YY > 850) & (f.sum(2) < 200), 9)[q]; tepi_saku = asli.copy(); kelim = lambda x: np.interp(x, [286, 297, 327, 357, 390], [957.4, 955, 946, 938, 926.7])
    for x in range(286, 343):  # kelim yang tertutup nyala serpihan disalin dari sambungannya di kanan
        z = 346 + (x * 7) % 9; y = int(round(kelim(x))); r = int(round(kelim(z))); tepi_saku[y - 2:y + 9, x] = asli[r - 2:r + 9, z]; saku[y - 2:y + 9, x] = True; saku[y - 12:y - 2, x] = False
    q = (lp.gemuk(kaca, 12) | lp.poli(UK, [(290, 900), (346, 896), (346, 950), (290, 962)])) & ~saku & ~m; c[q] = isi_bintik(asli, q, panel & ~q & ~g & (XX > 280) & (XX < 390) & (YY > 850) & (YY < 930) & (f.sum(2) < 200), 9)[q]; return dasar(k, L, c, panel, kaca=(asli, kaca), obeng=(asli, obeng), lengan=(asli, m), saku=(tepi_saku, saku))
PERGI8 = {'p1': [(996, 852), (1002, 847), (1009, 852), (1010, 858), (1018, 866), (1020, 892), (1016, 912), (1010, 916), (1010, 932), (998, 932), (998, 916), (992, 912), (990, 896), (987, 888), (990, 866), (998, 858)], 'p2': [(1033, 844), (1040, 838), (1048, 843), (1048, 852), (1056, 862), (1057, 886), (1056, 922), (1048, 924), (1048, 934), (1034, 934), (1034, 924), (1027, 920), (1028, 892), (1026, 884), (1030, 860), (1034, 852)], 'p3': [(1069, 852), (1075, 847), (1082, 852), (1082, 858), (1090, 866), (1091, 888), (1086, 912), (1082, 918), (1082, 932), (1070, 932), (1068, 914), (1064, 890), (1060, 886), (1062, 866), (1070, 858)]}
def berdenyut(k, L, asli, panel, tepi):
    """tiga orang yang menjauh ke pintu; Sekar mendekap sakunya"""
    t = {n: potong(asli, q, 2, 2) for n, q in PERGI8.items()}; g = lp.gemuk(np.any(list(t.values()), 0), 2); c = asli.copy(); q = g & (YY < 926); c[q] = (254, 236, 206); q = g & (YY >= 926); c[q] = telea(asli, q, 3)[q]; f = asli.astype(int); jauh = ((XX - 1376) / 44.) ** 2 + ((YY - 951) / 36.) ** 2; kain = (jauh < 1) & (f.sum(2) < 300) & (f[..., 0] < 130) & panel; o = np.zeros((*UK, 4), np.uint8); o[..., :3] = np.clip(np.array((206, 104, 30)) * BUTIR ** 2, 0, 255); o[..., 3] = kain * 190 * np.clip(1 - jauh, 0, 1) ** .8; Image.fromarray(o[910:990, 1328:1424]).save(f'{L}/{k}-L-denyut.png'); return {**dasar(k, L, c, panel, **{n: (asli, m) for n, m in t.items()}), 'denyut': (1328, 910, 1424, 990)}
KHUSUS |= {'D1': bertepuk, 'D2': di_pintu, 'D3': menatap, 'D4': terpal, 'D5': lewat_depan, 'D6': jatuh, 'D7': masuk_saku, 'D8': berdenyut}
LAIN = {k: dict(celah=6, garis=3, isi='halus', latar=khusus, sendiri=True) for k in BENTUK}
# ---------- waktu ----------
def s_(t, n, dari=None): b = (dari or BARIS)[n]; return (t, b['id'], b['en'])
BARIS = json.load(open(f'{D}/vo/waktu-baris.json'))['pembuka']['baris']
URUT = [
 ('J1', 0, 7.3, ('gelap', .9), [(0, J), (7.3, 1.0)], [], [s_(.25, 0)]),
 ('J2', 7.3, 11.6, ('larut', .4), [(0, J), (4.3, 1.0)], [], [s_(7.8, 1)]),
 ('J3', 11.6, 18.0, ('potong', 0), [(0, (985, 200, .62)), (1.4, (985, 200, .62)), (4.2, J), (6.4, 1.0)], [], [s_(12.0, 2)]),
 ('J3b', 18.0, 22.9, ('potong', 0), [(0, (1235, 215, 270)), (4.9, (1262, 226, 240))], [], [s_(18.5, 3)]),
 ('J4', 22.9, 28.2, ('larut', .4), [(0, (290, 500, 520)), (.6, (290, 500, 520)), (4.4, (625, 500, 520)), (5.3, (625, 500, 520))], [], [s_(23.2, 4)]),
 ('J5', 28.2, 34.3, ('potong', 0), [(0, J), (6.1, 1.0)], [], [s_(28.5, 5)]),
 ('J6', 34.3, 38.0, ('potong', 0), [(0, J), (3.7, J)], [], [s_(34.75, 6)]),
 ('J8', 38.0, 41.3, ('potong', 0), [(0, J), (3.3, 1.0)], [], [s_(38.4, 7)]),
 ('J7', 41.3, 48.6, ('potong', 0), [(0, J), (3.0, J), (7.3, (548, 838, .7))], [], [s_(41.6, 8), s_(44.45, 9)]),
 ('J9', 48.6, 54.2, ('potong', 0), [(0, J), (5.6, 1.0)], [], [s_(49.35, 10)]),
 ('J9b', 54.2, 58.4, ('potong', 0), [(0, (1168, 832, 300)), (4.2, (1168, 834, 280))], [], [s_(54.65, 11)]),
]
TUTUP = json.load(open(f'{D}/vo/waktu-baris.json'))['penutup']['baris']; c_ = lambda t, n: s_(t, n, TUTUP)
URUT_C = [
 ('C1', 0, 6.4, ('gelap', .8), [(0, J), (6.4, 1.0)], [], [c_(.25, 0)]),
 ('C1b', 6.4, 9.6, ('potong', 0), [(0, (470, 285, 248)), (3.2, (470, 288, 234))], [], [c_(6.8, 1)]),
 ('C2', 9.6, 17.4, ('potong', 0), [(0, J), (7.8, 1.0)], [], [c_(9.95, 2), c_(12.95, 3)]),
 ('C2b', 17.4, 23.0, ('potong', 0), [(0, (1190, 112, 270)), (5.6, (1192, 110, 235))], [], [c_(17.75, 4)]),
 ('C3', 23.0, 26.0, ('potong', 0), [(0, J), (3.0, 1.0)], [], [c_(23.45, 5)]),
 ('C4', 26.0, 29.0, ('potong', 0), [(0, J), (3.0, 1.0)], [], [c_(26.0, 5)]),
 ('C5', 29.0, 37.3, ('potong', 0), [(0, J), (8.3, 1.0)], [], [c_(29.25, 6), c_(36.05, 7)]),
 ('C1c', 37.3, 42.3, ('potong', 0), [(0, (500, 118, 300)), (5.0, (505, 118, 265))], [], [c_(37.7, 8)]),
 ('C4b', 42.3, 45.4, ('potong', 0), [(0, (650, 488, 215)), (3.1, (650, 484, 190))], [], [c_(42.7, 9)]),
 ('C6', 45.4, 50.0, ('potong', 0), [(0, 1.0), (4.6, 1.0)], [], [c_(45.8, 10)]),
 ('C7', 50.0, 57.4, ('potong', 0), [(0, J), (7.4, 1.0)], [], [c_(50.2, 11)]),
]
URUT_D = [
 ('D1', 57.4, 62.0, ('potong', 0), [(0, J), (4.6, 1.0)], [], [c_(57.6, 12)]),
 ('D2', 62.0, 71.0, ('potong', 0), [(0, J), (9.0, 1.0)], [], [c_(62.25, 13)]),
 ('D2b', 71.0, 75.2, ('potong', 0), [(0, (772, 104, 230)), (4.2, (772, 102, 205))], [], [c_(71.2, 14)]),
 ('D3', 75.2, 80.3, ('potong', 0), [(0, J), (5.1, 1.0)], [], [c_(75.3, 15)]),
 ('D4', 80.3, 84.6, ('potong', 0), [(0, J), (4.3, 1.0)], [], [c_(80.5, 16)]),
 ('D5', 84.6, 89.4, ('potong', 0), [(0, J), (4.8, 1.0)], [], [c_(84.8, 17)]),
 ('D5b', 89.4, 94.1, ('potong', 0), [(0, (985, 505, 400)), (4.7, (1000, 498, 340))], [], [c_(89.4, 17)]),
 ('D8b', 94.1, 96.6, ('potong', 0), [(0, (1040, 878, 250)), (2.5, (1040, 876, 262))], [], [c_(94.25, 18)]),
 ('D6', 96.6, 98.7, ('potong', 0), [(0, J), (2.1, 1.0)], [], [c_(96.75, 19)]),
 ('D7', 98.7, 103.2, ('potong', 0), [(0, J), (4.5, 1.0)], [], [c_(98.7, 19)]),
 ('D8', 103.2, 108.4, ('potong', 0), [(0, J), (5.2, 1.0)], [], [c_(103.35, 20)]),
]
# ---------- isi yang bergerak ----------
SUARA = f'{D}/vo/pembuka.mp3'
AURORA = dict(kuat=5, panjang=150, tempo=.35)
def ayun(lama, r, putaran, fase): return kt(*[(round(float(t), 2), dict(r=float(r * np.sin(2 * np.pi * t / putaran + fase)))) for t in np.arange(0, lama + .3, putaran / 4)])
def riak(t0): return kt((0, dict(a=0, s=.05)), (t0 - .01, dict(a=0, s=.05)), (t0, dict(a=1, s=.08, lengkung='lurus')), (t0 + 1.6, dict(a=.55, s=.7, lengkung='cepat')), (t0 + 2.8, dict(a=0, s=1.05, lengkung='lurus')))
def jatuh_bayang(x, t0): return kt((0, dict(x=x, a=.35, s=.8)), (t0, dict(x=x, a=.35, s=.8)), (t0 + .85, dict(x=x * .08, a=.75, s=.94)), (t0 + 1.05, dict(x=0, a=1, s=1, lengkung='jatuh')), (6.1, dict(x=0, a=1, s=1)))
def taruh(x, t0): return kt((0, dict(x=x, y=-34)), (t0, dict(x=x, y=-34)), (t0 + .85, dict(x=x * .08, y=-7)), (t0 + 1.05, dict(x=0, y=0, lengkung='jatuh')), (6.1, dict(x=0, y=0)))
LANGKAH6 = kt((0, dict(x=44, y=26, s=1.2)), (.35, dict(x=44, y=26, s=1.2)), *[(round(.35 + (i + 1) * .37, 2), dict(x=44 * (1 - (i + 1) / 8), y=26 * (1 - (i + 1) / 8) - (4 if i % 2 == 0 else 0), s=1.2 - .2 * (i + 1) / 8, r=(1.2 if i % 4 < 2 else -1.2) * (i < 7))) for i in range(8)], (3.7, dict(x=0, y=0, s=1)))
GOYANG3 = kt((0, dict(r=-1.1, y=1)), (1.7, dict(r=.9, y=-2)), (3.4, dict(r=-1.1, y=1)), (5.1, dict(r=.9, y=-2)), (6.4, dict(r=-.2, y=0)))
def dengan_putar(K, tambah, pusat, poros):
    """ikut gerak induknya, ditambah putaran sendiri di titik pusat"""
    out = []; T = np.arange(0, K[-1]['t'] + .01, .2); u = lambda n, t: float(np.interp(t, [q['t'] for q in K], [q.get(n, 0) for q in K])); v = np.array(pusat, float) - poros
    for t in T: r0, r1 = np.radians(u('r', t)), np.radians(u('r', t) + float(np.interp(t, *zip(*tambah)))); R = lambda r: np.array([v[0] * np.cos(r) - v[1] * np.sin(r), v[0] * np.sin(r) + v[1] * np.cos(r)]); d = R(r0) - R(r1); out.append((round(float(t), 2), dict(x=float(d[0]), y=u('y', t) + float(d[1]), r=float(np.degrees(r1)), lengkung='lurus')))
    return kt(*out)
DAYUNG_ = dengan_putar(GOYANG3, [(0, 0), (1.2, -2.2), (2.4, 1.4), (3.8, -2.2), (5, 1.4), (6.4, 0)], (1088, 274), (960, 420))
def rahang9(mulai, lama, ucap): return BD([(1186, 868), (1226, 858), (1226, 910), (1170, 916), (1136, 906), (1150, 886)], (1160, 868), *ikut_suara(SUARA, mulai, lama, ucap, (0, dict(y=-2)), (lama, dict(y=-2)), y=6))
H = {
# setetes air memecah pantulan aurora, lalu airnya halus lagi
'J1': [Lt([([(27, 215), (330, 215), (300, 350), (27, 350)], None), ([(27, 30), (350, 30), (345, 80), (190, 118), (27, 128)], None)], dict(kuat=3, panjang=130, tempo=.35), mundur=(1.0, 1.0)), *[Lp(f'pecah{i}', 0, kunci=kt((0, dict(a=0)), (1.88 + i * .24, dict(a=0)), (1.9 + i * .24, dict(a=1, lengkung='lurus')), (2.16 + i * .24, dict(a=1)), (2.2 + i * .24 + (.5 if i == NP - 1 else 0), dict(a=0, lengkung='lurus')), (7.3, dict(a=0)))) for i in range(NP)], Lp('riak', 0, piv=(192, perbaiki.AIR), kunci=riak(1.9)), Lp('riak', 0, piv=(192, perbaiki.AIR), kunci=riak(2.3)), Lp('riak', 0, piv=(192, perbaiki.AIR), kunci=riak(2.8)), Lp('atas', 0, kunci=kt((0, dict(a=1, y=-204)), (.9, dict(a=1, y=-204)), (1.88, dict(a=1, y=18, lengkung='jatuh')), (1.9, dict(a=0, y=18, lengkung='lurus')), (7.3, dict(a=0, y=18)))), Lp('bawah', 0, kunci=kt((0, dict(a=1, y=204)), (.9, dict(a=1, y=204)), (1.88, dict(a=1, y=-18, lengkung='jatuh')), (1.9, dict(a=0, y=-18, lengkung='lurus')), (7.3, dict(a=0, y=-18))))],
'J2': [Lt([([(436, 84), (770, 44), (776, 150), (640, 205), (500, 222), (440, 196)], None), ([(330, 312), (762, 312), (755, 350), (322, 350)], None)], AURORA, mundur=(1.0, 1.0)), *[Lp(n, 0, piv=v, kunci=ayun(4.3, r, 2.6 + i * .17, i * .5)) for i, ((n, (_, v)), r) in enumerate(zip(IKAN.items(), (3.4, 3.0, 3.6, 3.2, 2.8)))], Lp('palang', 0), *[CH(x, 278, 16, .3, .5 + i * .13, .5) for i, x in enumerate((429, 527, 618, 697))]],
# perahu berayun, sinar di patahan bangkai berdenyut pelan
'J3': [Lt([([(836, 30), (1240, 30), (1180, 110), (1090, 140), (985, 195), (860, 150)], None), ([(1120, 291), (1508, 291), (1508, 350), (1130, 350)], None)], AURORA, mundur=(1.0, 1.0)), Lp('perahu', 0, piv=(960, 420), kunci=GOYANG3), Lp('dayung', 0, piv=(960, 420), kunci=DAYUNG_), CH(1303, 262, 70, .3, .35, .6, '#ffb84a'), *[CH(x, 281, 18, .4, .5 + i * .2, .5, '#ffe9a0') for i, x in enumerate((1147, 1222, 1368))]],
'J3b': [Lt([([(1120, 291), (1508, 291), (1508, 350), (1130, 350)], None)], dict(kuat=2.6, panjang=60, tempo=.6), mundur=(1.0, 1.0), badan=BD([(1206, 262), (1238, 262), (1238, 300), (1206, 300)], (1222, 300), (0, dict(y=0)), (1.1, dict(y=-3)), (2.3, dict(y=1)), (3.5, dict(y=-3)), (4.9, dict(y=0)))), Lp('perahu', 0), Lp('dayung', 0), CH(1303, 262, 70, .3, .35, .6, '#ffb84a'), *[CH(x, 281, 18, .45, .5 + i * .2, .5, '#ffe9a0') for i, x in enumerate((1147, 1222, 1368))]],
'J4': [Lt([([(478, 430), (530, 430), (512, 520), (482, 520)], None), ([(40, 590), (890, 590), (875, 677), (30, 677)], None)], dict(kuat=2.2, panjang=48, tempo=.7), mundur=(1.0, 1.0)),
 Lp('cole', 0, badan=[BD([(76, 416), (112, 416), (112, 446), (78, 446)], (96, 450), (0, dict(r=0)), (.7, dict(r=0)), (1.2, dict(r=-7)), (5.3, dict(r=-7)))]), Lp('zainab', 0, badan=[BD([(254, 505), (300, 505), (300, 542), (252, 542)], (276, 490), (0, dict(x=0)), (.9, dict(x=3)), (1.9, dict(x=-1)), (2.9, dict(x=3)), (4.0, dict(x=0)), (5.3, dict(x=2)))]),
 Lp('mateo', 0, badan=[BD([(442, 500), (476, 500), (476, 530), (442, 530)], (438, 520), *[(round(i * .35, 2), dict(x=[0, 2.5, 0, -2.5][i % 4], y=[-1.5, 0, 1.5, 0][i % 4])) for i in range(16)])]), Lp('hana', 0, badan=[BD([(634, 428), (668, 428), (668, 456), (634, 456)], (650, 462), (0, dict(r=0)), (2.4, dict(r=0)), (2.9, dict(r=8)), (4.0, dict(r=8)), (4.5, dict(r=0)), (5.3, dict(r=0)))]),
 Lp('bayu', 0, badan=[BD([(814, 446), (850, 446), (850, 486), (814, 486)], (826, 488), (0, dict(r=-4)), (3.0, dict(r=-4)), (3.7, dict(r=6, y=2)), (5.3, dict(r=6, y=2))), BD([(842, 528), (872, 528), (872, 556), (842, 556)], (850, 530), (0, dict(r=0)), (3.2, dict(r=0)), (3.6, dict(r=-9)), (4.0, dict(r=0)), (4.4, dict(r=-9)), (4.8, dict(r=0)), (5.3, dict(r=0)))])],
# mangkuk pertama, lalu yang kedua, sengaja berdampingan; baru uapnya menyatu
'J5': [Lt(mundur=(1.0, 1.0)), Lp('bki', 0, piv=(1142, 606), kunci=jatuh_bayang(-58, .25)), Lp('bka', 0, piv=(1300, 606), kunci=jatuh_bayang(58, 1.5)), Lp('kiri', 0, kunci=taruh(-58, .25)), Lp('kanan', 0, kunci=taruh(58, 1.5)), Lp('uap', 0, [([(1105, 500), (1108, 395), (1150, 372), (1280, 372), (1335, 450), (1300, 505)], (1215, 510))], tiup(10, 1, -.2, .5, kibar=.6, tempo=.7), kunci=kt((0, dict(a=0, y=16)), (2.6, dict(a=0, y=16)), (3.9, dict(a=1, y=0)), (6.1, dict(a=1, y=-2))))],
'J6': [Lt([([(292, 886), (280, 850), (284, 820), (310, 798), (298, 770), (300, 742), (330, 722), (362, 712), (358, 738), (326, 754), (324, 770), (350, 795), (346, 816), (314, 842), (320, 885)], (305, 890))], tiup(9, 1, -.2, .5, kibar=.6, tempo=.7), mundur=(1.0, 1.0)), *[CH(x, y, 20, .35, .5 + i * .2, .4) for i, (x, y) in enumerate(((227, 850), (77, 880), (200, 878)))], Lp('bayang', 0, piv=(138, 957), kunci=[{**q, 'r': 0, 'y': 26 * (q['s'] - 1) / .2} for i, q in enumerate(LANGKAH6)]), Lp('cole', 0, piv=(138, 957), kunci=LANGKAH6), Lp('uapc', 0, piv=(138, 957), kunci=LANGKAH6), Lp('depan', 0)],
'J7': [Lt(mundur=(1.0, 1.0), badan=[BD([(520, 872), (606, 868), (612, 930), (560, 960), (500, 930)], (540, 880), (0, dict(y=-7)), (.5, dict(y=-7)), (1.3, dict(y=2)), (2.4, dict(y=-2)), (3.6, dict(y=1)), (5.0, dict(y=-2)), (7.3, dict(y=0)))]), *[Lp(n, 0, lingkar=(cx, cy, rx, ry), kunci=kt((0, dict(x=-8, y=62)), (.4, dict(x=-8, y=62)), (2.8, dict(x=0, y=0, lengkung='halus')), (7.3, dict(x=0, y=0)))) for n, (cx, cy, rx, ry) in LENSA.items()], CH(500, 868, 26, .35, .35, .6, '#ffb84a'), CH(612, 842, 22, .35, .35, .6, '#ffb84a')],
'J8': [Lt([([(882, 884), (888, 858), (905, 836), (955, 834), (960, 815), (942, 795), (945, 768), (968, 750), (1024, 734), (1022, 764), (986, 772), (974, 790), (984, 815), (970, 847), (940, 852), (916, 864), (906, 884)], (892, 888))], tiup(8, 1, -.2, .5, kibar=.6, tempo=.7), mundur=(1.0, 1.0), badan=BD([(806, 846), (888, 838), (892, 868), (860, 882), (812, 880)], (850, 840), *ikut_suara(SUARA, 38.0, 3.3, [(.3, 2.9)], (0, dict(y=-3)), (3.3, dict(y=-3)), y=6))), CH(730, 842, 22, .5, .6, .5, '#e8f6e0')],
# tangannya mendekat, ragu, dan berhenti sejengkal dari lambung; bangkainya menjawab sekali
'J9': [Lt(mundur=(1.0, 1.0), badan=[rahang9(48.6, 5.6, [(.7, 4.9)])]), CH(1450, 960, 130, .3, 0, 0, '#ff9a3c', kunci=kt((0, dict(kuat=.06)), (3.7, dict(kuat=.06)), (4.3, dict(kuat=.35, lengkung='halus')), (5.3, dict(kuat=.06, lengkung='halus')), (5.6, dict(kuat=.06)))), Lp('bayang', 0, piv=(1250, 990), kunci=kt((0, dict(x=-34, y=40, r=-9, a=.5)), (.5, dict(x=-34, y=40, r=-9, a=.5)), (1.8, dict(x=-13, y=18, r=-4, a=.8)), (2.3, dict(x=-18, y=22, r=-5, a=.75)), (3.6, dict(x=-6, y=8, r=-1.5, a=1)), (4.3, dict(x=-6, y=8, r=-1.5, a=1)), (4.55, dict(x=-10, y=13, r=-3, a=.9, lengkung='cepat')), (5.6, dict(x=-7, y=10, r=-2, a=.95)))), Lp('lengan', 0, piv=(1250, 990), kunci=kt((0, dict(x=-46, y=34, r=-9)), (.5, dict(x=-46, y=34, r=-9)), (1.8, dict(x=-20, y=14, r=-4)), (2.3, dict(x=-26, y=18, r=-5)), (3.6, dict(x=-9, y=6, r=-1.5)), (4.3, dict(x=-9, y=6, r=-1.5)), (4.55, dict(x=-15, y=10, r=-3, lengkung='cepat')), (5.6, dict(x=-11, y=8, r=-2))))],
'J9b': [Lt(mundur=(1.0, 1.0), badan=[rahang9(54.2, 4.2, [(.4, 2.7)]), BD([(1065, 705), (1228, 705), (1236, 855), (1150, 860), (1080, 850)], (1130, 900), (0, dict(r=0)), (.5, dict(r=-1.6, x=-2)), (1.6, dict(r=.4)), (2.6, dict(r=-1.2, x=-1)), (4.2, dict(r=0)))]), Lp('bayang', 0, piv=(1250, 990), kunci=kt((0, dict(x=-7, y=10, r=-2, a=.95)), (4.2, dict(x=-5, y=8, r=-1.5, a=1)))), Lp('lengan', 0, piv=(1250, 990), kunci=kt((0, dict(x=-11, y=8, r=-2)), (4.2, dict(x=-9, y=6, r=-1.5))))],
}
def ketuk(lama, awal, akhir, fase=0, kuat=4.5):
    """jari mengetuk tombol, lalu berhenti di detik akhir"""
    K = [(0, dict(y=0))]; t = awal + fase
    while t < akhir: K += [(round(t, 2), dict(y=0)), (round(t + .07, 2), dict(y=kuat, lengkung='cepat')), (round(t + .16, 2), dict(y=0))]; t += (.31, .24, .4, .27)[len(K) // 3 % 4]
    return kt(*K, (lama, dict(y=0)))
SUARA2 = f'{D}/vo/penutup.mp3'
def bicara_(mulai, lama, ucap, ambang=.3):
    """kunci a untuk mulut tertutup: 0 waktu suaranya keras. Kepala bergoyang sama seperti lapisan kepala"""
    v = keras(SUARA2); K = [(0, 0), (1.4, -1.5), (2.8, 1), (4.2, -1), (5.6, 0)]; out = []; kini = 1
    for t in np.arange(0, lama, .1):
        a = 0 if any(p <= t <= q for p, q in ucap) and v[min(len(v) - 1, int((mulai + t) * 20))] > ambang else 1; u = lambda z: dict(r=float(np.interp(z, *zip(*K))), lengkung='lurus')
        if a != kini: out += [(round(float(t) - .01, 2), dict(a=kini, **u(t))), (round(float(t), 2), dict(a=a, **u(t)))]; kini = a
        elif round(t * 10) % 5 == 0: out.append((round(float(t), 2), dict(a=a, **u(t))))
    return kt(*out, (lama, dict(a=1, r=0)))
def sekar_(k): return BD([(395, 30), (560, 30), (560, 172), (520, 185), (440, 182), (395, 150)], (520, 190), *k)
def mulut_(mulai, lama, ucap, ambang=.3):
    """kunci a untuk mulut terbuka: 1 waktu suaranya keras"""
    v = keras(SUARA2); out = [(0, dict(a=0))]; kini = 0
    for t in np.arange(0, lama, .1):
        a = int(any(p <= t <= q for p, q in ucap) and v[min(len(v) - 1, int((mulai + t) * 20))] > ambang)
        if a != kini: out += [(round(float(t) - .01, 2), dict(a=kini, lengkung='lurus')), (round(float(t), 2), dict(a=a, lengkung='lurus'))]; kini = a
    return kt(*out, (lama, dict(a=0, lengkung='lurus')))
SEKAR_C = sekar_([(0, dict(r=0)), (.5, dict(r=2.5, x=3)), (2.0, dict(r=1.5, x=2)), (3.4, dict(r=3, x=4)), (5.0, dict(r=2.4, x=3))])
def diam_dulu(a):
    """Bayu di hanggar: diam membesar pelan, dengan kunci tampak a = [(detik, nilai)]"""
    T = sorted({*np.round(np.arange(0, 4.61, .15), 2), *[t for t, _ in a], 4.6}); u = lambda t: np.clip((t - .5) / 3.7, 0, 1); return kt(*[(float(t), dict(s=float(1 + .07 * u(t) ** 2 * (3 - 2 * u(t))), a=float(np.interp(t, *zip(*a))), lengkung='lurus')) for t in T])
BICARA = bicara_(17.4, 5.6, [(.3, 4.5)])
KEDIP = lambda *t: kt(*[(a, dict(kuat=b, lengkung='lurus')) for a, b in t])
H |= {
# rekaman diputar, dihentikan, lalu diputar lagi: terlihat dari cahaya layar di wajah Sekar
'C1': [Lt(mundur=(1.0, 1.0), badan=[sekar_([(0, dict(r=0)), (2.2, dict(r=.8)), (4.4, dict(r=-.4)), (6.4, dict(r=.4))]), BD([(330, 32), (440, 32), (430, 90), (400, 210), (330, 210)], (440, 80), (0, dict(r=0)), (1.8, dict(r=-1.6)), (3.6, dict(r=.8)), (5.2, dict(r=-1.2)), (6.4, dict(r=0)))]), Lp('tangan', 0, piv=(420, 262), kunci=ketuk(6.4, 1.0, 1.4)), CH(846, 200, 90, .4, 2.1, .5, '#c9c6ff'), CH(200, 150, 70, .3, 1.7, .5, '#ffc46a'), CH(738, 172, 40, .35, .35, .6, '#ffb84a')],
'C1b': [Lt(mundur=(1.0, 1.0)), Lp('tangan', 0, piv=(420, 262), kunci=kt((0, dict(y=0)), (.42, dict(y=-3)), (.52, dict(y=3, lengkung='cepat')), (.75, dict(y=0)), (1.5, dict(y=-3)), (1.6, dict(y=3, lengkung='cepat')), (1.85, dict(y=0)), (3.2, dict(y=0)))), CH(560, 200, 190, .3, 0, 0, '#c9c6ff', kunci=KEDIP((0, .3), (.52, .3), (.54, 0), (1.6, 0), (1.62, .5), (2.0, .25), (2.3, .4), (2.7, .2), (3.2, .35)))],
'C2': [Lt(mundur=(1.0, 1.0)), Lp('kepala', 0, piv=(1196, 142), kunci=kt((0, dict(r=-3, y=1)), (1.6, dict(r=-8, y=3)), (2.4, dict(r=-7, y=2.5)), (3.1, dict(r=-10, y=4)), (3.35, dict(r=1.5, y=-1, lengkung='cepat')), (3.7, dict(r=0, y=0)), (7.8, dict(r=0, y=0)))), Lp('mulut', 0, piv=(1196, 142), kunci=kt((0, dict(r=-3, y=1)), (1.6, dict(r=-8, y=3)), (2.4, dict(r=-7, y=2.5)), (3.1, dict(r=-10, y=4)), (3.35, dict(r=1.5, y=-1, lengkung='cepat')), (3.7, dict(r=0, y=0)), (7.8, dict(r=0, y=0)))), CH(1002, 88, 80, .3, .7, .3, '#ffd27a')],
'C2b': [Lt(mundur=(1.0, 1.0)), Lp('kepala', 0, piv=(1196, 142), kunci=kt((0, dict(r=0)), (1.4, dict(r=-1.5)), (2.8, dict(r=1)), (4.2, dict(r=-1)), (5.6, dict(r=0)))), Lp('mulut', 0, piv=(1196, 142), kunci=BICARA)],
# jarinya berhenti di udara
'C3': [Lt(mundur=(1.0, 1.0)), Lp('kiri', 0, kunci=ketuk(3.0, .05, 1.2, 0, 5)), Lp('kanan', 0, kunci=ketuk(3.0, .05, 1.05, .12, 5)), CH(40, 520, 150, .3, 1.2, .3, '#d6d4ff')],
'C4': [Lt(mundur=(1.0, 1.0), badan=[BD([(520, 372), (772, 372), (772, 560), (690, 590), (600, 590), (520, 560)], (650, 610), (0, dict(r=-2.5, y=3)), (.5, dict(r=-2.5, y=3)), (.9, dict(r=1, y=-1)), (1.4, dict(r=0, y=0)), (3.0, dict(r=0, y=0)))]), J_('cahaya', x=560 - 768, y=520 - 512, jari=250, kuat=.3, denyut=0, tempo=0, warna='#d6d4ff', kunci=kt((0, dict(x=430 - 768, kuat=0)), (.3, dict(x=470 - 768, kuat=.2)), (1.0, dict(x=640 - 768, kuat=.32)), (1.7, dict(x=600 - 768, kuat=.22)), (3.0, dict(x=590 - 768, kuat=.2))))],
# malam, tebing, kapal musuh, cahaya yang datang; sesudah itu layarnya cuma malam lagi
'C5': [Lt([([(790, 594), (1505, 594), (1505, 656), (776, 656)], None), ([(878, 455), (925, 455), (932, 598), (890, 598)], None), ([(1396, 440), (1450, 440), (1436, 598), (1390, 598)], None)], dict(kuat=2.4, panjang=52, tempo=1.0), mundur=(1.0, 1.0)), Lp('kapal', 0, piv=(1163, 480), kunci=kt((0, dict(a=0, s=.12, x=-20, y=34)), (2.0, dict(a=0, s=.12, x=-20, y=34)), (2.3, dict(a=1, s=.2, x=-18, y=30)), (4.0, dict(a=1, s=1, x=0, y=0, lengkung='cepat')), (5.0, dict(a=1, s=1.02, x=2, y=-3)), (6.4, dict(a=1, s=.7, x=70, y=-24)), (7.1, dict(a=0, s=.3, x=170, y=-50)), (8.3, dict(a=0, s=.3, x=170, y=-50)))), Lp('bola', 0, piv=(1163, 500), kunci=kt((0, dict(a=0, s=.05)), (4.4, dict(a=0, s=.05)), (4.42, dict(a=1, s=.08, lengkung='lurus')), (5.3, dict(a=1, s=1.0, lengkung='jatuh')), (5.75, dict(a=1, s=3.4, lengkung='lurus')), (5.95, dict(a=0, s=5, lengkung='lurus')), (8.3, dict(a=0, s=5)))), CH(1163, 500, 60, .5, 0, 0, '#ffd27a', kunci=KEDIP((0, 0), (4.2, 0), (4.5, .8), (5.4, .5), (5.9, 0), (8.3, 0)))],
'C1c': [Lt(mundur=(1.0, 1.0), badan=[SEKAR_C]), Lp('buka', 0, badan=[SEKAR_C], kunci=mulut_(37.3, 5.0, [(.3, 4.25)])), CH(560, 130, 130, .22, .6, .3, '#c9c6ff')],
'C4b': [Lt(mundur=(1.0, 1.0)), CH(590, 520, 150, .26, .3, .2, '#d6d4ff')],
# latarnya yang menjauh, bukan kameranya: lorong itu meregang sementara Bayu diam
'C6': [('latar', dict(piv=(566, 886), kunci=kt((0, dict(s=2.1)), (.5, dict(s=2.1)), (4.2, dict(s=1.0, lengkung='halus')), (4.6, dict(s=1.0))))), Lp('bayu', 0, piv=(560, 1002), kunci=diam_dulu([(0, 1), (4.6, 1)])), *[Lp(n, 0, piv=(560, 1002), kunci=diam_dulu(a)) for n, a in (('m2', [(0, 1), (1.45, 1), (1.46, 0), (4.6, 0)]), ('m1', [(0, 1), (1.15, 1), (1.16, 0), (4.6, 0)]), ('m0', [(0, 1), (.85, 1), (.86, 0), (4.6, 0)]))]],
'C7': [Lt(mundur=(1.0, 1.0), badan=[BD([(1216, 925), (1295, 920), (1296, 985), (1220, 985)], (1230, 920), gemetar=.7)]), Lp('padam', 0, kunci=kt((0, dict(a=0)), (4.2, dict(a=0)), (4.25, dict(a=1, lengkung='lurus')), (4.4, dict(a=1)), (4.45, dict(a=0, lengkung='lurus')), (4.9, dict(a=0)), (4.95, dict(a=1, lengkung='lurus')), (7.4, dict(a=1)))), Lp('tangan', 0, piv=(1460, 1000), kunci=kt((0, dict(x=70, y=230, r=14)), (.4, dict(x=70, y=230, r=14)), (2.0, dict(x=14, y=22, r=3)), (2.5, dict(x=16, y=24, r=3)), (3.1, dict(x=0, y=0, r=0)), (7.4, dict(x=0, y=0, r=0))))],
}
TEPUK = [(0, .1), (.42, 0), (.7, 1), (.86, 1), (1.42, 0), (1.7, 1), (1.86, 1), (2.42, 0), (2.7, 1), (2.86, 1), (3.42, 0), (3.7, 1), (3.86, 1), (4.6, .1)]
TURUN = [float(np.interp(i / (NT - 1.), [0, .45, .46, 1], [.5, 1.5, 1.95, 3.1])) for i in range(NT)]
def berjalan(lama, x0, x1, n, naik=3.): return [(0, dict(x=x0, y=0))] + [(round(lama * (i + 1) / n, 2), dict(x=x0 + (x1 - x0) * (i + 1) / n, y=-naik if i % 2 == 0 else 0)) for i in range(n)]
def maju2(a): return kt(*[(round(float(t), 2), dict(s=float(np.interp(t, (0, .6, 6.5, 9), (.9, .9, 1, 1))), y=float(-1.4 * abs(np.sin(np.pi * (t - .6) / .75)) if .6 < t < 6.3 else 0), a=a, lengkung='lurus')) for t in np.arange(0, 9.05, .15)])
def pergi8(lama, s1): return [Lp(n, 0, piv=(x, 931), kunci=kt(*[(round(float(t), 2), dict(s=float(1 - (1 - s1) * t / lama), y=float(-3 * t / lama - .7 * abs(np.sin(np.pi * t / .55 + i))), x=float((1041 - x) * .1 * t / lama), lengkung='lurus')) for t in np.arange(0, lama + .1, .137)])) for i, (n, x) in enumerate((('p1', 1004), ('p3', 1076), ('p2', 1041)))]
H |= {
# tepuk tangan yang pelan
'D1': [Lt(mundur=(1.0, 1.0)), Lp('bawah', 0, piv=(40, 372), kunci=kt(*[(t, dict(r=-6.5 * v)) for t, v in TEPUK])), Lp('atas', 0, piv=(0, 186), kunci=kt(*[(t, dict(r=14 * v, lengkung='halus')) for t, v in TEPUK]))],
'D2': [Lt(mundur=(1.0, 1.0)), Lp('solheim', 0, piv=(773, 332), kunci=maju2(1)), CH(775, 220, 210, .16, .2, .2, '#fff0cc'), CH(438, 180, 34, .4, .5, .3), CH(549, 166, 34, .4, .4, .3), CH(1002, 166, 34, .4, .6, .3)],
'D2b': [Lt(mundur=(1.0, 1.0)), Lp('solheim', 0, badan=[BD([(742, 48), (800, 48), (800, 98), (742, 98)], (773, 102), *(ANGGUK2 := ikut_suara(SUARA2, 71.0, 4.2, [(.4, 3.6)], (0, dict(r=-1)), (2, dict(r=1.5)), (4.2, dict(r=-1)), y=1.2)))]), Lp('buka', 0, badan=[BD([(742, 48), (800, 48), (800, 98), (742, 98)], (773, 102), *ANGGUK2)], kunci=mulut_(71.0, 4.2, [(.45, 3.6)]))],
'D3': [Lt(mundur=(1.0, 1.0), badan=[BD([(1222, 32), (1462, 32), (1462, 226), (1420, 236), (1330, 214), (1226, 206)], (1370, 250), (0, dict(r=1.2)), (1.4, dict(r=1.2)), (3.6, dict(r=-2, x=-3)), (5.1, dict(r=-2, x=-3)))]), Lp('bahu', 0, kunci=kt(*berjalan(5.1, 6, -30, 6, 2))), CH(1303, 128, 16, .8, 1.8, .6, '#fff0b0')],
'D4': [Lt(mundur=(1.0, 1.0), badan=[BD([(60, 640), (110, 560), (160, 505), (214, 500), (224, 580), (196, 620), (110, 640)], (90, 660), (0, dict(r=1)), (1.2, dict(r=-2.4)), (1.8, dict(r=.6)), (3.0, dict(r=-2.4)), (4.3, dict(r=-1)))]), Lp('teduh', 0, kunci=kt((0, dict(a=0)), (1.9, dict(a=0)), (3.1, dict(a=1)), (4.3, dict(a=1)))), *[Lp(f'lembar{i}', 0, kunci=kt(*([(0, dict(a=0)), (round(TURUN[i] - .01, 3), dict(a=0, lengkung='lurus')), (round(TURUN[i], 3), dict(a=1, lengkung='lurus'))] if i else [(0, dict(a=1))]), (4.3, dict(a=1)))) for i in range(NT)], Lp('pengawal', 0, kunci=kt((0, dict(y=0)), *[q for i in range(1, NT) for q in ((round(TURUN[i] - .01, 3), dict(y=16 * (i - 1) / (NT - 1.), lengkung='lurus')), (round(TURUN[i], 3), dict(y=16 * i / (NT - 1.), lengkung='lurus')))], (4.3, dict(y=16)))), CH(452, 626, 60, .4, 0, 0, '#ff9a2e', kunci=KEDIP((0, .4), (1.0, .4), (1.7, .2), (2.6, 0), (4.3, 0))), CH(515, 452, 44, .4, .5, .3)],
# lewat, lalu berhenti setengah langkah
'D5': [Lt(mundur=(1.0, 1.0), badan=[BD([(630, 392), (870, 392), (884, 520), (780, 676), (690, 600)], (650, 640), (0, dict(r=0)), (2.6, dict(r=0)), (3.4, dict(r=2.2)), (4.8, dict(r=1.8)))]), Lp('solheim', 0, kunci=kt(*berjalan(2.8, 330, 26, 6, 5), (3.3, dict(x=0, y=0)), (4.8, dict(x=0, y=0)))), CH(854, 500, 40, .3, .5, .4)],
'D5b': [Lt(mundur=(1.0, 1.0)), *[Lp(n, 0, piv=(1090, 660), kunci=kt(*[(t, dict(r=r, a=a, lengkung=w)) for t, r, a, w in K])) for n, K in (('solheim', ((0, 0, 1, 'halus'), (2.4, -1.4, 1, 'halus'), (4.7, -2, 1, 'halus'))), ('pejam', ((0, 0, 0, 'halus'), (2.19, -1.28, 0, 'lurus'), (2.2, -1.29, 1, 'lurus'), (2.36, -1.38, 1, 'lurus'), (2.37, -1.38, 0, 'lurus'), (4.7, -2, 0, 'halus'))))], CH(854, 500, 40, .35, .5, .4)],
'D8b': [Lt(mundur=(1.0, 1.0)), *pergi8(2.5, .9)],
'D6': [Lt(mundur=(1.0, 1.0)), Lp('pantul', 0, piv=(1331, 628), kunci=kt((0, dict(y=260, a=0)), (.35, dict(y=230, a=1)), (.75, dict(y=0, a=1, lengkung='jatuh')), (1.05, dict(y=20, a=1, r=3)), (1.3, dict(y=0, a=1, r=4, lengkung='jatuh')), (1.5, dict(y=8, a=0, r=20)), (2.1, dict(y=8, a=0, r=20)))), Lp('obeng', 0, piv=(1331, 616), kunci=kt((0, dict(y=-260, r=-8)), (.35, dict(y=-230, r=-6)), (.75, dict(y=4, r=0, lengkung='jatuh')), (1.05, dict(y=-20, r=-3)), (1.3, dict(y=4, r=-4, lengkung='jatuh')), (1.45, dict(y=-12, r=-26)), (1.62, dict(y=14, x=-16, r=-62, lengkung='lurus')), (1.8, dict(y=96, x=-34, r=-96, lengkung='lurus')), (2.1, dict(y=330, x=-60, r=-150, lengkung='lurus'))))],
'D7': [Lt(mundur=(1.0, 1.0), badan=[BD([(300, 716), (470, 716), (430, 760), (380, 776), (330, 756)], (386, 700), (0, dict(r=0)), (2.2, dict(r=0)), (2.8, dict(r=2, x=-3)), (4.5, dict(r=2, x=-3)))]), Lp('kaca', 0, kunci=kt((0, dict(y=-20, x=-4)), (.9, dict(y=-20, x=-4)), (2.0, dict(y=0, x=0)), (2.5, dict(y=-2, x=0)), (3.6, dict(y=52, x=2)), (4.5, dict(y=52, x=2)))), *[Lp(n, 0, piv=(60, 850), kunci=kt((0, dict(r=-7)), (.9, dict(r=-7)), (2.0, dict(r=0)), (2.5, dict(r=-.6)), (3.6, dict(r=1.5)), (4.5, dict(r=1.2)))) for n in ('obeng', 'lengan')], Lp('saku', 0), CH(312, 930, 40, .2, 0, 0, '#ff7a14', kunci=KEDIP((0, .2), (2.4, .22), (3.6, 0), (4.5, 0)))],
# cahayanya berdenyut, sekali
'D8': [Lt(mundur=(1.0, 1.0), badan=[BD([(1230, 716), (1430, 716), (1430, 860), (1310, 866), (1230, 850)], (1345, 880), (0, dict(r=0)), (2.0, dict(r=0)), (2.35, dict(r=-1.6, y=-4, lengkung='cepat')), (3.2, dict(r=-1.2, y=-2)), (5.2, dict(r=-1, y=-1)))]), *pergi8(5.2, .84), Lp('denyut', 0, kunci=kt((0, dict(a=0)), (1.7, dict(a=0)), (2.25, dict(a=1)), (2.55, dict(a=.9)), (3.6, dict(a=0)), (5.2, dict(a=0))))],
}
if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True)
    for k in BENTUK:
        if os.path.exists(f'{L}/{k}.json'): os.remove(f'{L}/{k}.json')
    for n, f in (('halaman-fjord', perbaiki.fjord), ('halaman-cincin', perbaiki.cincin), ('halaman-direktur', perbaiki.direktur)):
        g = f(); b = f'{L}/{n}.png'
        if not os.path.exists(b) or (np.array(Image.open(b)) != g).any(): Image.fromarray(g).save(b)
    for nama, isi, awal in (('buka', (('halaman-fjord', URUT),), '"suara":"manga/fase-3/3.2/vo/pembuka.mp3",'), ('tutup', (('halaman-cincin', URUT_C), ('halaman-direktur', URUT_D)), '"suara":"manga/fase-3/3.2/vo/penutup.mp3",')):
        out = [x for hal, urut in isi for x in susun(hal, urut, L, BENTUK, P, LAIN, H)]
        for x in out: x['halaman'].pop('keluar', None)
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/gerak-{nama}.json', 'w').write('{' + awal + '"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel sampai', out[-1]['selesai'], 'detik')
