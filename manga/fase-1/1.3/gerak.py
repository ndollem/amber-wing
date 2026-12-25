#!/usr/bin/env python3
"""Gerak misi 1.3 di atas halaman manga. Pakai: python3 manga/fase-1/1.3/gerak.py
Hasilnya gerak-buka.json dan gerak-tutup.json. Kode L = halaman langit, P = halaman periksa. Gambarnya sudah melewati manga/gerak/tambal.py. Titik dalam pixel halaman."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import lapis as lp, tambal
from panel import *

J, J2 = 'jauh', 'lebih jauh'
BENTUK = {
'L1': [(27, 27), (543, 27), (478, 298), (27, 306)], 'L2': [(566, 27), (988, 27), (1062, 284), (498, 297)], 'L3': [(1010, 27), (1509, 27), (1509, 273), (1084, 284)], 'L4': [(27, 331), (592, 318), (488, 667), (27, 673)], 'L5': [(614, 318), (1509, 296), (1509, 652), (510, 667)], 'L6': [(27, 697), (531, 692), (499, 770), (479, 850), (454, 1004), (27, 1004)], 'L7': lp.elips(645, 850, 145, 157), 'L8': [(794, 687), (1142, 683), (1104, 1004), (782, 1004), (800, 930), (808, 870), (806, 800)], 'L9': [(1164, 683), (1509, 678), (1509, 1004), (1120, 1004)],
'P1': [(27, 27), (647, 27), (574, 356), (27, 356)], 'P2': [(667, 27), (1077, 27), (994, 356), (594, 356)], 'P3': [(1097, 27), (1509, 27), (1509, 356), (1015, 356)], 'P4': [(27, 380), (560, 378), (493, 669), (27, 672)], 'P5': [(583, 380), (1077, 378), (1008, 667), (515, 670)], 'P6': [(1103, 378), (1509, 377), (1509, 662), (1031, 665)], 'P7': lp.elips(168, 847, 148, 155), 'P8': [(348, 690), (1052, 688), (1112, 1004), (308, 1004)], 'P9': [(1073, 688), (1509, 687), (1509, 1004), (1134, 1004)]}
BENTUK['L0'] = BENTUK['L8']  # panel yang sama, dipotong lain: hanya visornya
P = {
'L4': dict(depan=[(105, 434), (300, 410), (436, 412), (436, 396), (455, 398), (480, 405), (525, 415), (500, 424), (470, 430), (440, 424), (390, 432), (300, 424), (110, 442)], c=[(255, 455), (275, 450), (277, 434), (290, 433), (312, 440), (337, 446), (320, 456), (295, 460), (255, 462)], b=[(190, 464), (205, 458), (205, 440), (218, 440), (240, 448), (268, 454), (250, 464), (225, 466), (190, 470)], a=[(40, 478), (138, 464), (138, 447), (152, 448), (170, 455), (200, 462), (180, 471), (155, 472), (140, 468), (80, 480), (42, 484)]),
'L5': dict(raka=[(548, 580), (575, 470), (612, 362), (672, 346), (636, 264), (684, 262), (738, 334), (712, 270), (748, 270), (788, 333), (855, 338), (905, 366), (945, 408), (970, 448), (1100, 490), (1174, 527), (1100, 536), (885, 536), (870, 542), (850, 534), (720, 530), (700, 548), (645, 548), (602, 574)], bayu=[(1198, 560), (1205, 510), (1232, 488), (1235, 470), (1295, 446), (1330, 302), (1408, 300), (1462, 410), (1508, 398), (1508, 655), (1340, 650), (1250, 635), (1225, 625), (1205, 600)], asap=[[(530, 598), (700, 583), (1200, 546), (1200, 566), (900, 592), (600, 625), (520, 630)], [(640, 664), (800, 630), (1200, 583), (1200, 604), (900, 647), (720, 664)]]),
'L6': dict(tangan=[(118, 985), (122, 930), (130, 890), (150, 868), (180, 870), (180, 848), (205, 842), (262, 850), (262, 880), (275, 900), (272, 935), (255, 945), (235, 940), (232, 985), (215, 1003), (130, 1003)]),
'L7': dict(besar=[(575, 845), (620, 835), (602, 822), (612, 822), (635, 838), (640, 808), (650, 808), (655, 838), (680, 822), (688, 822), (672, 840), (715, 845), (672, 856), (650, 872), (636, 872), (615, 856)], kiri=[(518, 862), (545, 855), (545, 845), (556, 842), (570, 850), (590, 862), (560, 873), (548, 873)], kanan=[(697, 862), (725, 855), (725, 845), (735, 842), (748, 850), (768, 862), (740, 873), (728, 873)]),
'L0': dict(visor=[(847, 745), (853, 738), (869, 717), (900, 701), (937, 695), (974, 698), (1005, 714), (1023, 738), (1027, 764), (1026, 778), (1010, 777), (989, 762), (953, 753), (911, 754), (879, 765), (858, 775), (848, 757)]),
'L9': dict(raka=[(1122, 1003), (1135, 900), (1145, 840), (1210, 800), (1240, 750), (1300, 732), (1360, 742), (1405, 790), (1414, 850), (1400, 905), (1440, 895), (1508, 890), (1508, 1003)]),
'P3': dict(kanan=[(1316, 120), (1360, 118), (1362, 150), (1400, 100), (1455, 62), (1490, 90), (1508, 130), (1508, 300), (1440, 290), (1430, 230), (1398, 170), (1395, 240), (1410, 330), (1385, 352), (1335, 350), (1320, 310)], kiri=[(1072, 238), (1072, 180), (1100, 90), (1150, 42), (1220, 36), (1262, 95), (1258, 110), (1286, 112), (1277, 220), (1270, 310), (1272, 347), (1200, 352), (1180, 330), (1160, 330), (1140, 350), (1088, 347), (1083, 310), (1120, 250), (1135, 150), (1110, 200)]),
'P4': dict(tangan=[(370, 517), (400, 460), (405, 440), (455, 393), (480, 390), (464, 425), (510, 445), (548, 425), (532, 508), (500, 500), (440, 492), (400, 502)], map=[(35, 450), (160, 435), (285, 408), (308, 440), (342, 592), (262, 604), (265, 635), (190, 650), (150, 668), (146, 640), (160, 612), (45, 637)]),
'P5': dict(tangan=[(772, 668), (778, 640), (830, 606), (905, 600), (930, 612), (930, 640), (890, 662), (880, 668)]),
'P6': dict(papan=[(1030, 665), (1045, 600), (1070, 545), (1108, 530), (1113, 492), (1137, 493), (1162, 555), (1200, 580), (1200, 620), (1220, 620), (1225, 588), (1258, 588), (1267, 610), (1330, 603), (1358, 665)]),
'P8': dict(marsekal=[(776, 850), (800, 800), (805, 760), (835, 750), (835, 725), (820, 715), (845, 706), (877, 714), (874, 730), (864, 745), (894, 765), (897, 830), (892, 870), (894, 998), (855, 1002), (805, 1002), (808, 880), (799, 870), (799, 1002), (785, 1002), (785, 870)], ajudan=[(310, 1003), (340, 850), (335, 815), (395, 780), (382, 735), (398, 698), (432, 694), (447, 735), (437, 780), (472, 815), (477, 860), (464, 1003)]),
'P9': dict(kepala=[(1143, 770), (1148, 720), (1200, 672), (1290, 648), (1370, 653), (1417, 700), (1417, 745), (1392, 820), (1360, 850), (1310, 868), (1290, 885), (1210, 872), (1175, 840)]),
}
LAIN = {k: dict(celah=6, garis=3) for k in BENTUK}
def latar_mata(k, L, asli, panel, tepi):
    """latar dengan dua lapisan kelopak: kulit di atas mata, bertepi bulu mata. Ia turun di balik bentuk matanya sendiri (lihat MATA)"""
    kotak = {'latar': simpan(L, f'{k}-L-latar', asli, panel, 0)}; kulit = KULIT
    for i, q in enumerate(MATA[k]):
        t = lp.gemuk(lp.poli(UK, q), 3); x0, x1 = int(q[:, 0].min()) - 4, int(q[:, 0].max()) + 4; y0 = int(q[:, 1].min()) - 4; ada = t.any(0); b = np.where(ada, 1023 - t[::-1].argmax(0), 0); b = np.where(ada, cv2.GaussianBlur(np.where(ada, b, b[x0:x1].mean()).astype(np.float32)[None], (0, 0), 6)[0], 0); yy, xx = np.mgrid[0:1024, 0:1536] // 2 * 2; m = (xx >= x0) & (xx <= x1) & (yy >= y0 - 6) & (yy <= b[None]); c = asli.copy(); c[m] = kulit
        c[m & (yy > b - 20) & ((xx // 2 + yy // 2) % 2 == 0)] = np.array(kulit) * .9; c[m & (yy > b - 7) & (yy < b - 1)] = (28, 18, 40)
        kotak[f'kelopak{i + 1}'] = simpan(L, f'{k}-L-kelopak{i + 1}', c, m, 2)
    return kotak
LANGIT = tambal.langit(); PERIKSA = tambal.periksa()
MATA = {k: [np.array(q, float) for q in v] for k, v in {'L1': ([(72, 238), (62, 210), (80, 190), (100, 178), (125, 173), (150, 173), (175, 182), (192, 196), (209, 211), (190, 210), (150, 211), (120, 216), (100, 225)], [(304, 200), (318, 180), (340, 156), (360, 142), (385, 134), (410, 135), (430, 145), (446, 162), (452, 175), (444, 190), (420, 186), (395, 184), (360, 189), (330, 196)]),
 'L2': ([(594, 197), (602, 180), (625, 160), (655, 148), (685, 144), (705, 150), (718, 165), (724, 185), (723, 200), (715, 206), (690, 210), (660, 217), (630, 219), (612, 212), (600, 204)], [(821, 195), (826, 178), (840, 165), (858, 158), (880, 161), (900, 172), (918, 190), (928, 210), (927, 222), (915, 234), (900, 236), (880, 228), (855, 217), (822, 212)])}.items()}
KULIT = (249, 126, 79)
for k in ('L1', 'L2'): LAIN[k] |= dict(latar=latar_mata)
GEMBUNG = lambda q: q + (q - q.mean(0)) / np.linalg.norm(q - q.mean(0), axis=1, keepdims=True) * 3.5
def kedip(k, i, tinggi, kunci, r=0):
    q = MATA[k][i]; h = q[:, 1].max() - q[:, 1].min() + 16; return Lp(f'kelopak{i + 1}', 0, buka=[[round(x - 768, 1), round(y - 512, 1)] for x, y in GEMBUNG(q)], kunci=[dict(t=t, y=-h * (1 - v), r=r) for t, v in kunci])
def kedipan(*t, dasar=0, lama=.09): return [(0, dasar), *[z for a in t for z in ((a - lama, dasar), (a, 1), (a + .05, 1), (a + .05 + lama * 1.5, dasar))]]

LAIN['L4'] |= dict(isi='halus', celah=4, garis=2, lebih=1, lepas=['depan', 'a', 'b', 'c']); LAIN['L5'] |= dict(isi='halus', celah=7, matahari=(1043, 452, 55, (250, 214, 92)), keluar=[[(632, 332), (632, 256), (692, 255), (754, 262), (792, 332)]], keluar_dari='raka'); LAIN['L6'] |= dict(isi='halus'); LAIN['L7'] |= dict(isi='halus', celah=5, matahari=(643, 850, 80, (252, 232, 116))); LAIN['L0'] |= dict(isi='halus', celah=9, matahari=(937, 740, 200, tuple(int(v) for v in LANGIT[712, 1060])), persis=['visor'], lepas=['visor']); LAIN['L9'] |= dict(isi='halus')
LAIN['P3'] |= dict(isi='halus', celah=8); LAIN['P5'] |= dict(isi='halus'); LAIN['P6'] |= dict(isi='halus'); LAIN['P8'] |= dict(celah=3, inti=dict(marsekal=[[(785, 856), (799, 856), (798, 1002), (786, 1002)]])); LAIN['P9'] |= dict(isi='halus', garis=8, celah=3, keluar=[[(1150, 692), (1180, 662), (1290, 642), (1400, 652), (1424, 692)]], keluar_dari='kepala')
def latar_meja(k, L, asli, panel, tepi):
    """meja dan kertas kosong tanpa map dan tangan: mejanya diisi mulus, kertasnya digambar utuh lagi dengan garis tepinya"""
    kertas = lp.poli(UK, [(313, 428), (423, 413), (497, 570), (360, 593)]); t = {n: lp.potong(asli, lp.poli(UK, P[k][n]), panel, garis=8) for n in ('tangan', 'map')}; bayang = lp.poli(UK, [(385, 470), (560, 400), (560, 530), (470, 540), (380, 530)], [(340, 440), (356, 600), (300, 625), (270, 640), (150, 672), (28, 660), (28, 430)])
    lub = (lp.gemuk(t['tangan'], 9) | lp.gemuk(t['map'], 12) | bayang) & panel; c = lp.isi_halus(asli, lub & ~kertas, panel & ~kertas); w = np.median(asli[lp.poli(UK, [(330, 450), (380, 450), (390, 560), (360, 560)])], 0); c[kertas] = w; g = np.zeros(UK, np.uint8); cv2.polylines(g, [np.array([(313, 428), (423, 413), (497, 570), (360, 593)], np.int32)], True, 1, 3); c[g > 0] = (34, 28, 60)
    kotak = {'latar': simpan(L, f'{k}-L-latar', c, panel, 0)}; kotak['map'] = simpan(L, f'{k}-L-map', asli, t['map'] & ~t['tangan']); kotak['tangan'] = simpan(L, f'{k}-L-tangan', *lp.tumbuh(asli, t['tangan'], lp.gemuk(t['tangan'], 16) & ~panel & lp.poli(UK, [(500, 380), (640, 380), (600, 520), (500, 520)]))); return kotak
LAIN['P4'] |= dict(latar=latar_meja)
GETAR = lambda k=.8, **o: dict(jenis='gemetar', kuat=k, **o)
PUTAR = lambda kuat, tempo, fase=0: dict(jenis='putar', kuat=kuat, tempo=tempo, fase=fase)
langkah = lambda x0, x1, t1, n, b=5: [dict(t=round(t1 * i / n, 2), x=x0 + (x1 - x0) * i / n, y=-b * (i % 2)) for i in range(n + 1)]
def kaki(*q, kuat=9, tempo=.55): return [([(x - w, y0), (x + w, y0), (x + w, y1), (x - w, y1)], (x, y0), dict(r=kuat * s, tempo=tempo)) for x, y0, y1, w, s in q]
DEBU = lambda x0, y0, x1, y1, n=22: kilau(x0, y0, x1, y1, n)
TALI6 = [([(120, 870), (125, 825), (190, 785), (222, 795), (170, 860)], (218, 782)), ([(395, 780), (430, 790), (478, 890), (430, 900), (398, 845)], (405, 785))]
KEPALA6 = [(205, 740), (240, 692), (400, 692), (430, 740), (425, 830), (385, 850), (300, 860), (235, 840)]
NAPAS6 = lambda lama, tempo, y: [dict(t=round(i * tempo / 2, 2), y=y * (i % 2), r=.4 * (-1) ** i) for i in range(int(lama / tempo * 2) + 2)]
H = {
# satu alis naik, matanya menyipit senang
'L1': [Lt(mundur=(1.0, 1.0), badan=([(300, 70), (330, 60), (420, 60), (470, 110), (440, 120), (340, 115), (300, 155), (285, 145)], (300, 150), dict(kunci=kt((0, dict(y=0, r=0)), (.7, dict(y=0, r=0)), (1.0, dict(y=-7, r=0)), (3.0, dict(y=-7)), (3.4, dict(y=-3)), (4.02, dict(y=-3)))))), kedip('L1', 0, 0, [(0, 0), (1.5, 0), (2.0, .4), (4.02, .44)]), kedip('L1', 1, 0, [(0, 0), (1.5, 0), (2.0, .38), (4.02, .42)])],
# berkedip terlalu sering, tidak teratur
'L2': [Lt(mundur=(1.0, 1.0), badan=([(610, 80), (740, 70), (745, 110), (700, 128), (610, 128)], (745, 90), dict(kunci=kt((0, dict(y=0)), (.6, dict(y=-4)), (1.6, dict(y=1)), (2.4, dict(y=-4)), (3.5, dict(y=-1)))))), *[kedip('L2', i, 0, kedipan(.45, .8, 1.75, 2.35, 2.62, 3.2)) for i in (0, 1)], J_('titik', x=932, y=158, jatuh=88, tiap=1.7, warna='#fff0dc')],
# tidak berkedip: hanya titik matahari di matanya yang bergeser
'L3': [Lt(mundur=(1.0, 1.0)), *[J_('cahaya', x=x - 768, y=189 - 512, jari=17, warna='#ffe07a', kunci=kt((0, dict(x=x - 768, kuat=.35)), (2.2, dict(x=x - 768 - 3, kuat=.6)), (4.01, dict(x=x - 768 - 5, kuat=.5)))) for x in (1160, 1398)]],
# satu di depan, tiga di belakang yang merapat
'L4': [Lt([([(27, 540), (560, 540), (490, 673), (27, 673)], None)], dict(kuat=1.6, panjang=70, tempo=.35), mundur=(1.0, 1.0)), kilau(40, 540, 500, 650, 34, warna='#ffe9a0'), *[Lp(n, 0, kunci=kt((0, dict(x=-a, y=a * .07)), (4.4, dict(x=-b, y=b * .07)), (8.46, dict(x=0, y=0))), hidup=[ay(1.1, .3 + .05 * i, fase=i * 1.7)]) for i, (n, a, b) in enumerate((('a', 60, 46), ('b', 56, 42), ('c', 52, 38), ('depan', 16, 4)))]],
# jet Raka merapat sampai nyaris menyentuh; jet Bayu goyah
'L5': [Lt(mundur=(1.0, 1.0)), garis(520, 330, 1500, 650, 12, arah=-1, lama=.4, kuat=.5), Lp('asap', 0, kunci=kt((0, dict(x=0)), (2.6, dict(x=0)), (3.1, dict(x=5)), (7.22, dict(x=6))), hidup=[dict(jenis='condong', sumbu='y', kuat=1.6, tempo=.5), GETAR(.5)]), Lp('bayu', 0, piv=(1480, 560), kunci=kt((0, dict(x=0, y=0, r=0)), (2.6, dict(x=0, y=0, r=0)), (3.1, dict(x=5, y=-6, r=1.1)), (3.7, dict(x=3, y=4, r=-.9)), (4.4, dict(x=5, y=-3, r=.6)), (7.22, dict(x=6, y=0, r=0))), hidup=[GETAR(.9), ay(1.6, .5)]), Lp('raka', 0, piv=(760, 470), kunci=kt((0, dict(x=-92, y=12, r=-1.2)), (1.1, dict(x=-88, y=10, r=-1.2)), (2.9, dict(x=-6, y=0, r=.4)), (3.4, dict(x=-12, y=1, r=0)), (5.4, dict(x=-10, y=0, r=0)), (6.2, dict(x=5, y=-1, r=.3)), (7.22, dict(x=2, y=0, r=0))), hidup=[GETAR(.5), ay(1.8, .33, fase=1)])],
# meremas tuas sekali, lalu tertahan gemetar
'L6': [Lt(TALI6, tiup(6, 1, 0, .5), mundur=(1.0, 1.0), badan=(KEPALA6, (300, 900), dict(kunci=NAPAS6(5.4, 1.8, 2.2)))), garis(40, 700, 500, 860, 5, arah=1, lama=.6, kuat=.25), Lp('tangan', 0, piv=(180, 1010), kunci=kt((0, dict(s=1, r=0)), (1.9, dict(s=1, r=0)), (2.15, dict(s=1.05, r=-2.5, lengkung='jatuh')), (2.6, dict(s=1.035, r=-2)), (5.4, dict(s=1.04, r=-2))), hidup=[GETAR(1.1)])],
'L6b': [Lt(TALI6, tiup(6, 1, 0, .5), mundur=(1.0, 1.0), badan=(KEPALA6, (300, 900), dict(kunci=NAPAS6(2.09, 1.1, 3)))), Lp('tangan', 0, piv=(180, 1010), kunci=kt((0, dict(s=1.035, r=-2)),), hidup=[GETAR(1.3)])],
# tiga siluet membesar, masing-masing bergoyang sendiri
'L7': [Lt(mundur=(1.0, 1.0)), J_('cahaya', x=643 - 768, y=850 - 512, jari=100, kuat=.3, denyut=.3, tempo=.4, warna='#ffe07a'), *[Lp(n, 0, piv=q, kunci=kt((0, dict(s=s0, x=dx, y=0)), (5.98, dict(s=1.06, x=0, y=0))), hidup=[ay(1.7, .3, fase=f), PUTAR(1.6, .22, f)]) for n, q, s0, dx, f in (('kiri', (552, 860), .72, 16, 0), ('kanan', (732, 860), .72, -16, 2.2), ('besar', (645, 845), .8, 0, 4))]],
# mendongak dan tertawa
'L8': [Lt([([(1030, 890), (1080, 878), (1150, 880), (1120, 970), (1040, 965)], (1005, 930))], tiup(9, 1, -.15, .6, kibar=.3), mundur=(1.0, 1.0), badan=([(812, 690), (1033, 690), (1035, 860), (1028, 905), (960, 925), (870, 925), (800, 900), (806, 800)], (930, 960), dict(kunci=kt((0, dict(r=0, y=0)), (.4, dict(r=0, y=0)), (.8, dict(r=-1.6, y=-2)), *[(round(1.1 + i * .21, 2), dict(r=-1.6, y=-4 if i % 2 else 0)) for i in range(8)], (3.2, dict(r=0, y=0)), (3.64, dict(r=0, y=0)))))), garis(800, 700, 1130, 900, 5, arah=1, lama=.6, kuat=.25)],
# klik: visornya jatuh menutup
'L0': [Lt(mundur=(1.0, 1.0)), Lp('visor', 0, piv=(850, 750), kunci=kt((0, dict(y=0, r=0)), (.16, dict(y=-4, r=-1)), (.4, dict(y=64, x=2, r=2, lengkung='jatuh')), (.6, dict(y=64, x=2, r=2))))],
'L9': [Lt(mundur=(1.0, 1.0)), garis(1140, 700, 1500, 900, 5, arah=1, lama=.6, kuat=.25), Lp('raka', 0, [([(1405, 895), (1508, 885), (1508, 985), (1405, 975)], (1390, 935))], tiup(9, 1, -.15, .6, kibar=.3), piv=(1310, 1000), kunci=kt((0, dict(y=4)), (.18, dict(y=-1)), (.4, dict(y=0)), (3.5, dict(y=0))), hidup=[ay(1.2, .25)])],

'P1': [Lt([([(222, 175), (262, 170), (292, 262), (262, 272), (236, 266), (236, 200)], (255, 165))], tiup(4, 1, 0, .35), mundur=(1.0, 1.0), badan=kaki((335, 236, 294, 13, 1), (362, 236, 294, 13, -1)))],
# menarik kepalanya menjauh dua kali: topinya tidak mau dilepas
'P2': [Lt([([(640, 350), (720, 240), (790, 235), (780, 356)], (770, 230)), ([(915, 180), (935, 200), (1000, 330), (960, 350)], (920, 200))], tiup(4, 1, .1, .4), mundur=(1.0, 1.0), badan=([(640, 27), (985, 27), (1010, 200), (1000, 300), (900, 285), (770, 285), (640, 340), (620, 200)], (830, 330), dict(kunci=kt((0, dict(r=0, x=0)), (1.0, dict(r=0, x=0)), (1.3, dict(r=-4.5, x=-6)), (1.9, dict(r=-3.5, x=-5)), (2.3, dict(r=3.5, x=5)), (2.9, dict(r=2.5, x=4)), (3.5, dict(r=0, x=0)), (7.03, dict(r=0, x=0)))))) ],
'P2b': [Lt([([(640, 350), (720, 240), (790, 235), (780, 356)], (770, 230)), ([(915, 180), (935, 200), (1000, 330), (960, 350)], (920, 200))], tiup(4, 1, .1, .4), mundur=(1.0, 1.0), badan=([(640, 27), (985, 27), (1010, 200), (1000, 300), (900, 285), (770, 285), (640, 340), (620, 200)], (830, 330), dict(kunci=kt((0, dict(x=0, r=0)), (.2, dict(x=-10, r=-1.5)), (.48, dict(x=9, r=1.5)), (.76, dict(x=-8, r=-1.2)), (1.04, dict(x=6, r=1)), (1.35, dict(x=0, r=0)), (2.0, dict(x=0, r=0)), (2.5, dict(x=0, r=3)), (3.44, dict(x=0, r=3))))))],
# pita ketiga baru datang di "tiga kali"
'P3': [Lt(mundur=(1.0, 1.0)), Lp('kiri', 0, piv=(1060, 300), kunci=kt((0, dict(y=30, r=5)), (.7, dict(y=-3, r=-.6)), (1.1, dict(y=0, r=0)), (5.0, dict(y=0, r=0)), (5.5, dict(y=-3, r=-.5)), (7.81, dict(y=-3, r=-.5))), hidup=[PUTAR(.35, .3)]), Lp('kanan', 0, piv=(1560, 300), kunci=kt((0, dict(x=210, y=20, r=6)), (4.6, dict(x=210, y=20, r=6)), (5.35, dict(x=-6, y=-2, r=-.8)), (5.8, dict(x=0, y=0, r=0)), (7.81, dict(x=0, y=0, r=0))), hidup=[PUTAR(.35, .27, 1)])],
# map jatuh berat di meja, lalu pena turun ke kertas
'P4': [Lt(mundur=(1.0, 1.0)), Lp('map', 0, piv=(190, 560), kunci=kt((0, dict(y=-330, r=-7, s=1.06)), (.6, dict(y=-330, r=-7, s=1.06)), (1.25, dict(y=4, r=.6, s=1, lengkung='jatuh')), (1.45, dict(y=-3, r=0)), (1.65, dict(y=0, r=0)), (15.85, dict(y=0, r=0)))), Lp('tangan', 0, piv=(600, 470), kunci=kt((0, dict(x=60, y=-14, r=5)), (5.9, dict(x=60, y=-14, r=5)), (6.7, dict(x=-2, y=1, r=-.5)), (7.1, dict(x=0, y=0, r=0)), *[(round(7.4 + i * .34, 2), dict(x=(i % 3) * 5 - 5, y=(i % 2) * 3 - 1, r=0)) for i in range(9)], (10.6, dict(x=0, y=-5, r=1)), (15.85, dict(x=0, y=-5, r=1))), hidup=[GETAR(.25)])],
# tangannya bergerak sendiri ke saku, lalu tertawa kecil
'P5': [Lt([([(720, 570), (740, 470), (790, 470), (770, 570)], (780, 480)), ([(840, 440), (860, 440), (920, 580), (850, 590)], (850, 440))], tiup(3, 1, .1, .4), mundur=(1.0, 1.0), badan=([(670, 380), (915, 380), (920, 480), (870, 490), (850, 510), (780, 505), (720, 565), (690, 500)], (830, 540), dict(kunci=kt((0, dict(r=-5, y=3)), (1.4, dict(r=-5, y=3)), (2.1, dict(r=-2, y=2)), (3.0, dict(r=0, y=0)), (7.4, dict(r=0, y=0)), (7.7, dict(r=1.5, y=-3)), (7.95, dict(r=0, y=1)), (8.2, dict(r=1.5, y=-3)), (8.45, dict(r=0, y=1)), (8.7, dict(r=1, y=-2)), (9.0, dict(r=0, y=0)), (10.31, dict(r=-2, y=2)))))), Lp('tangan', 0, piv=(690, 720), kunci=kt((0, dict(y=66, x=-24, r=13)), (.55, dict(y=66, x=-24, r=13)), (1.5, dict(y=-4, x=2, r=-1)), (1.85, dict(y=2, x=0, r=0)), (2.2, dict(y=0, x=0, r=0)), (10.31, dict(y=0, x=0, r=0))), hidup=[ay(1.1, .28)])],
# mencondong cepat dan sedikit kelewatan
'P6': [Lt(mundur=(1.0, 1.0), badan=([(1190, 378), (1505, 378), (1505, 600), (1380, 640), (1240, 560), (1185, 440)], (1420, 700), dict(kunci=kt((0, dict(r=5, y=-10)), (.5, dict(r=5, y=-10)), (.95, dict(r=-2, y=5, lengkung='cepat')), (1.3, dict(r=0, y=0)), (2.9, dict(r=0, y=0)), (3.2, dict(r=-1.6, y=3)), (5.8, dict(r=-1.6, y=3)))))), Lp('papan', 0, piv=(1100, 720), kunci=kt((0, dict(y=16, r=-2)), (.5, dict(y=16, r=-2)), (1.0, dict(y=-3, r=.6)), (1.35, dict(y=0, r=0)), (5.81, dict(y=0, r=0))), hidup=[GETAR(.35)])],
# melirik cermin sekejap; kilat di kacamatanya
'P7': [Lt(mundur=(1.0, 1.0), badan=[([(216, 878), (264, 878), (264, 922), (216, 922)], (240, 878), dict(r=7, tempo=.5)), ([(10, 830), (30, 710), (110, 675), (166, 690), (194, 775), (192, 830), (150, 860), (128, 915), (60, 900)], (85, 940), dict(kunci=kt((0, dict(r=-4.5)), (2.3, dict(r=-4.5)), (2.6, dict(r=1, lengkung='cepat')), (2.9, dict(r=0)), (3.55, dict(r=0)), (3.95, dict(r=-4.5)), (5.11, dict(r=-4.5)))))]), J_('cahaya', x=180 - 768, y=803 - 512, jari=34, warna='#ffffff', kunci=kt((0, dict(kuat=0)), (2.55, dict(kuat=0)), (2.7, dict(kuat=.9)), (3.3, dict(kuat=.15)), (3.6, dict(kuat=0))))],
'P8': [Lt(mundur=(1.0, 1.0), badan=kaki((689, 854, 878, 5, 1), (701, 854, 878, 5, -1), kuat=8)), DEBU(560, 880, 800, 990), Lp('ajudan', 0, hidup=[ay(1, .22)], kunci=kt((0, dict(x=6)), (3.2, dict(x=6)), (4.0, dict(x=0)), (6.64, dict(x=0)))), Lp('marsekal', 0, hidup=[ay(.8, .24)])],
# dagunya terangkat; jarinya meremas kepala tongkat
'P9': [Lt(mundur=(1.0, 1.0), badan=([(1240, 965), (1285, 880), (1440, 868), (1470, 960), (1400, 1003), (1250, 1003)], (1335, 1010), dict(kunci=kt((0, dict(y=0)), (4.3, dict(y=0)), (4.55, dict(y=5)), (5.6, dict(y=4)), (6.47, dict(y=4)))))), Lp('kepala', 0, piv=(1215, 890), kunci=kt((0, dict(r=6, y=5)), (.6, dict(r=6, y=5)), (1.7, dict(r=-.8, y=-1)), (2.1, dict(r=0, y=0)), (4.2, dict(r=0, y=0)), (4.6, dict(r=1, y=1)), (5.2, dict(r=0, y=0)), (6.47, dict(r=0, y=0))), hidup=[ay(.8, .2)])],
'P8b': [Lt(mundur=(1.0, 1.0), badan=kaki((689, 854, 878, 5, 1), (701, 854, 878, 5, -1), kuat=9)), Lp('ajudan', 0), DEBU(560, 880, 800, 990), Lp('marsekal', 0, hidup=NAPAS)],
}
LANGIT_ = [
 ('L1', 0, 4.02, ('gelap', .5), [(0, (285, 165, 500)), (4.02, (290, 165, 470))], [], [(0, 'Sepasang mata di balik visor, menyipit senang.', '')]),
 ('L2', 4.02, 7.52, ('potong', 0), [(0, (770, 148, 490)), (3.5, (770, 150, 470))], [], [(4.02, 'Sepasang lagi, berkedip terlalu sering.', '')]),
 ('L3', 7.52, 11.53, ('potong', 0), [(0, (1280, 150, 480)), (4.01, (1280, 165, 430))], [], [(7.52, 'Dan sepasang yang tidak berkedip sama sekali.', '')]),
 ('L4', 11.53, 19.99, ('larut', .4), [(0, J), (4.2, J), (8.46, (330, 440, 1.0))], [], [(11.53, 'Di atas laut senja, ada empat titik kecil.', ''), (16.05, 'Tiga di belakang, satu di depan.', '')]),
 ('L5', 19.99, 27.21, ('potong', 0), [(0, J), (1.2, J), (3.0, (1040, 480, .9)), (7.22, (1050, 480, .85))], [(2.85, .5, .7), (6.1, .4, .6)], [(19.99, '"Sore, Karam. Anggap saja ini latihan tambahan. Tiga lawan satu, biar kamu cepat pintar."', '')]),
 ('L6', 27.21, 32.61, ('potong', 0), [(0, J), (1.5, J), (2.3, (210, 890, .85)), (5.4, (215, 880, .82))], [(2.1, .3, .4)], [(27.21, 'Di kokpit, tangan Bayu mengencang di tuas.', '')]),
 ('L7', 32.61, 38.59, ('larut', .3), [(0, J), (5.98, 1.0)], [], [(32.61, 'Di kaca spion, tiga siluet. Matahari tepat di belakang mereka.', '')]),
 ('L6b', 38.59, 40.68, ('potong', 0), [(0, (300, 780, .75)), (2.09, (305, 775, .7))], [], [(38.59, '"Mayor Wulan tahu soal ini?"', '')]),
 ('L8', 40.68, 44.32, ('potong', 0), [(0, (961, 846, 760)), (3.64, (961, 836, 660))], [], [(40.68, '"Kamu pikir musuh nanti minta izin dulu sama Mayor Wulan?"', '')]),
 ('L0', 44.32, 44.74, ('potong', 0), [(0, (961, 836, 660)), (.42, (961, 836, 660))], [], [(44.32, 'Klik. Visornya menutup.', '')]),
 ('L9', 44.74, 48.35, ('potong', 0), [(0, (1329, 836, 660)), (.8, (1329, 836, 660)), (3.61, (1322, 830, 540))], [(0, .5, .35)], [(44.74, 'Klik. Visornya menutup.', '')]),
]
PERIKSA_ = [
 ('P1', 0, 7.72, ('gelap', .8), [(0, J), (3.9, J), (7.72, (330, 170, .85))], [], [(0, 'Malamnya, Bayu didudukkan di ruang periksa.', ''), (3.91, 'Putih, dingin, dan satu dindingnya cermin.', '')]),
 ('P2', 7.72, 14.75, ('potong', 0), [(0, J), (3.6, J), (7.03, (790, 200, .8))], [], [(7.72, 'Topi dan kacamatanya tidak mau ia lepas. Jadi kabelnya ditempel di sela-sela.', '')]),
 ('P3', 14.75, 22.56, ('potong', 0), [(0, (1200, 185, 350)), (4.3, (1200, 190, 350)), (5.4, J), (7.81, J)], [], [(14.75, '"Aneh. Kamu sudah bergerak sebelum alarmnya berbunyi.', ''), (19.35, 'Saya ulang tiga kali, hasilnya sama."', '')]),
 ('P4', 22.56, 38.41, ('larut', .3), [(0, J), (2.6, J), (5.0, (190, 520, .8)), (6.0, (210, 520, .8)), (7.4, J), (15.85, (380, 520, .85))], [(1.22, .8, .5)], [(22.56, 'Dokter membuka sebuah map. Terlalu tebal untuk kadet umur dua puluh tahun.', ''), (28.27, '"Di berkasmu ada catatan lama. Katanya, waktu kecil kamu pernah melihat cincin cahaya?"', '')]),
 ('P5', 38.41, 48.72, ('potong', 0), [(0, J), (3.4, J), (5.6, (800, 500, .85)), (10.31, (795, 480, .78))], [], [(38.41, 'Tangan Bayu bergerak sendiri ke saku dadanya.', ''), (40.99, '"Itu waktu saya hanyut, Dok. Umur saya baru enam tahun.', ''), (45.82, 'Orang bilang saya cuma mengigau."', '')]),
 ('P6', 48.72, 54.53, ('potong', 0), [(0, J), (.6, J), (1.3, 1.0), (5.81, (1290, 480, .85))], [], [(48.72, '"Kalau sekarang? Masih suka kelihatan?"', '')]),
 ('P2b', 54.53, 57.97, ('potong', 0), [(0, (815, 190, .9)), (3.44, (800, 170, .75))], [], [(54.53, '"Nggak pernah lagi, Dok. Memangnya kenapa?"', '')]),
 ('P7', 57.97, 63.08, ('potong', 0), [(0, J), (2.3, J), (5.11, 1.0)], [], [(57.97, 'Dokter tidak menjawab. Ia melirik cermin, sekejap saja.', '')]),
 ('P8', 63.08, 69.72, ('larut', .7), [(0, (690, 800, .72)), (2.6, (700, 805, .75)), (4.6, J), (6.64, J)], [], [(63.08, 'Di balik cermin itu ada ruangan gelap.', ''), (66.08, 'Dan seseorang yang sejak tadi berdiri di sana.', '')]),
 ('P9', 69.72, 76.19, ('potong', 0), [(0, J), (2.2, J), (6.47, (1290, 800, .88))], [], [(69.72, 'Dagunya terangkat. Persis seperti Raka.', ''), (73.86, '"Terus awasi anak ini."', '')]),
 ('P8b', 76.19, 82.12, ('larut', .3), [(0, J), (1.2, J), (5.93, (705, 815, 330))], [], [(76.19, '"Dan jangan sampai dia tahu kenapa dia diterima di sini."', '')], dict(gelap=[dict(t=0, a=0), dict(t=4.3, a=0), dict(t=5.7, a=1)])),
]

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); Image.fromarray(LANGIT).save(f'{L}/halaman-langit.png'); Image.fromarray(PERIKSA).save(f'{L}/halaman-periksa.png')
    en = {(m, q['id']): q['en'] for m in ('buka', 'tutup') for p in json.load(open(f'{D}/../../daftar-cutscene.json'))['cutscene'][f'1.3-{m}']['panel'] for q in p['subtitle']}
    for bagian, n, urut in (('buka', 'halaman-langit', LANGIT_), ('tutup', 'halaman-periksa', PERIKSA_)):
        out = susun(n, urut, L, BENTUK, P, LAIN, H)
        for p in out:
            for q in p['subtitle']: q['en'] = en[bagian, q['id']]
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/gerak-{bagian}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(bagian, len(out), 'panel,', out[-1]['selesai'], 'detik')
