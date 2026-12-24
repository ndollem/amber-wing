#!/usr/bin/env python3
"""Gerak misi 1.2 di atas halaman manga. Pakai: python3 manga/fase-1/1.2/gerak.py
Hasilnya gerak-buka.json dan gerak-tutup.json. Kode G = halaman gudang, A = halaman aula, K = halaman loker, S = panel-sepatu.png. Titik dalam pixel halaman."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import lapis as lp
from panel import *
from scipy import ndimage as nd

def gudang():
    """halaman gudang dengan satu koreksi: ban lengan Bayu pindah ke lengan kirinya. Mengembalikan juga letak dua puluh lampu hijaunya"""
    a = np.array(Image.open(f'{D}/halaman-gudang.png').convert('RGB')); f = a.astype(int); asal = a.copy()
    ban = lp.poli(UK, [(726, 822), (743, 817), (745, 830), (728, 837)]) & (f[..., 0] > 170) & (f[..., 2] < 110); ys, xs = np.nonzero(ban)
    hy, hx = np.nonzero(lp.gemuk(ban, 2) & (f[..., 0] - f[..., 2] > 25)); a[hy, hx] = asal[hy + 15, np.minimum(hx, 741)]; a[ys, 1429 - xs] = asal[ys, xs]
    y0, x0 = 650, 560; v = f[y0:820, x0:985]; m = (v[..., 1] > 190) & (v[..., 1] - v[..., 0] > 40) & (v[..., 1] - v[..., 2] > 60); lab, n = nd.label(m); u = nd.sum(m, lab, range(1, n + 1)); c = sorted((round(q[1]) + x0, round(q[0]) + y0) for q, w in zip(nd.center_of_mass(m, lab, range(1, n + 1)), u) if w > 25); assert len(c) == 20, (len(c), c)
    return Image.fromarray(a), c

def loker():
    """halaman loker tanpa bekas luka di pipi Raka (panel K6), yang tidak ada di lembar tokohnya"""
    a = np.array(Image.open(f'{D}/halaman-loker.png').convert('RGB')); m = lp.poli(UK, [(336, 781), (359, 781), (359, 789), (352, 800), (337, 801)]); kulit = lp.poli(UK, [(350, 789), (366, 789), (366, 802), (356, 802)]); g = a[kulit]; ys, xs = np.nonzero(m & (a.astype(int).sum(2) < 480)); a[ys, xs] = g[(ys * 7 + xs * 3) % len(g)]
    return Image.fromarray(a)

BENTUK = {
'G1': [(27, 27), (474, 27), (394, 362), (27, 374)], 'G2': [(490, 27), (1000, 27), (1092, 336), (410, 362)], 'G3': [(1019, 27), (1508, 27), (1508, 323), (1113, 336)], 'G4': [(27, 397), (466, 380), (396, 645), (27, 656)], 'G5': [(484, 380), (1082, 357), (1023, 628), (411, 648)], 'G6': [(1103, 357), (1508, 344), (1508, 615), (1041, 629)], 'G7': lp.elips(160, 838, 150), 'G8': [(325, 672), (1139, 647), (1063, 1003), (267, 1003)], 'G9': [(1158, 647), (1508, 636), (1508, 1003), (1086, 1003)],
'A1': [(27, 27), (650, 27), (575, 356), (27, 356)], 'A2': [(670, 27), (1077, 27), (990, 354), (595, 356)], 'A3': [(1097, 27), (1508, 27), (1508, 345), (1012, 354)], 'A4': [(27, 383), (563, 378), (489, 670), (27, 675)], 'A5': [(583, 380), (1091, 375), (1024, 660), (510, 670)], 'A6': [(1113, 372), (1508, 368), (1508, 653), (1045, 660)], 'A7': [(27, 696), (628, 690), (542, 1003), (27, 1003)], 'A8': lp.elips(754, 848, 151), 'A9': [(889, 683), (1508, 673), (1508, 1003), (960, 1003)]}
P = {
'G6': dict(kiri=[(1132, 400), (1208, 392), (1190, 450), (1170, 500), (1170, 545), (1185, 550), (1190, 505), (1210, 505), (1208, 555), (1160, 585), (1122, 550), (1140, 470)], kanan=[(1408, 346), (1482, 344), (1475, 405), (1495, 480), (1492, 552), (1450, 570), (1412, 530), (1418, 483), (1440, 490), (1440, 535), (1455, 520), (1450, 440), (1412, 405)], sosok=[(1255, 520), (1275, 492), (1305, 485), (1310, 472), (1335, 472), (1342, 500), (1358, 530), (1358, 570), (1342, 575), (1345, 598), (1266, 598), (1272, 572), (1255, 572)]),
'G9': dict(bayu=[(1090, 1003), (1088, 960), (1180, 925), (1205, 860), (1185, 800), (1205, 700), (1265, 640), (1400, 638), (1455, 720), (1495, 860), (1508, 960), (1508, 1003)]),
'A2': dict(wulan=[(595, 356), (605, 302), (690, 292), (645, 250), (665, 60), (745, 27), (880, 27), (948, 105), (948, 180), (905, 292), (870, 335), (885, 356)]),
'A5': dict(handuk=[(530, 668), (558, 465), (590, 468), (640, 520), (700, 610), (745, 664)], bayu=[(650, 664), (665, 500), (705, 480), (700, 380), (895, 380), (915, 480), (945, 520), (960, 565), (940, 605), (900, 645), (760, 664)]),
}
BENTUK |= {
'K1': [(27, 27), (650, 27), (563, 378), (27, 362)], 'K2': [(670, 27), (1508, 27), (1508, 353), (582, 380)], 'K3': [(27, 386), (614, 402), (532, 700), (27, 714)], 'K4': lp.elips(747, 548, 150), 'K5': [(955, 394), (1508, 374), (1508, 1003), (850, 1003)], 'K6': [(27, 735), (509, 725), (443, 1003), (27, 1003)], 'K7': [(527, 725), (873, 716), (830, 1003), (460, 1003)]}
P |= {
'K4': dict(gilang=[(605, 590), (650, 545), (650, 470), (690, 415), (770, 405), (835, 430), (868, 500), (845, 560), (820, 620), (760, 640), (765, 700), (640, 660), (720, 610), (680, 605), (612, 608)]),
'G2': dict(rak=[(410, 362), (480, 322), (555, 302), (690, 272), (800, 268), (850, 232), (950, 208), (1060, 222), (1092, 336)], kurus=[(494, 262), (520, 210), (580, 180), (620, 170), (612, 152), (650, 130), (690, 133), (700, 165), (665, 205), (655, 228), (712, 236), (705, 262), (640, 265), (628, 312), (505, 350), (540, 290)], besar=[(742, 110), (770, 78), (810, 72), (850, 48), (930, 55), (1000, 100), (1045, 225), (1020, 235), (900, 250), (850, 235), (800, 268), (755, 280), (752, 265), (800, 205), (785, 162), (745, 140)]),
'G4': dict(teman=[(27, 488), (60, 488), (105, 530), (165, 568), (204, 610), (204, 652), (27, 656)], peti=[(208, 602), (295, 543), (396, 575), (382, 648), (212, 650)], sosok=[(215, 575), (208, 520), (245, 465), (245, 435), (280, 418), (308, 432), (312, 455), (330, 478), (376, 474), (372, 490), (365, 500), (370, 540), (350, 565), (290, 550)]),
'G5': dict(pelari=[(543, 552), (600, 533), (650, 550), (770, 515), (795, 500), (755, 462), (705, 468), (682, 522), (652, 522), (680, 450), (740, 428), (714, 428), (730, 385), (790, 382), (802, 425), (840, 412), (870, 424), (1030, 418), (1078, 427), (1030, 440), (850, 452), (848, 480), (822, 505), (900, 562), (952, 556), (945, 612), (905, 605), (860, 565), (810, 515), (700, 592), (640, 602), (600, 635), (560, 592)], bayang=[(560, 642), (632, 628), (720, 612), (830, 604), (1020, 603), (1000, 610), (830, 616), (712, 632), (640, 640)]),
'G7': dict(tangan=[(143, 812), (175, 780), (215, 748), (295, 768), (312, 850), (280, 930), (200, 988), (170, 950), (150, 905), (155, 862)]),
'G8': dict(bayu=[(672, 982), (680, 860), (688, 802), (680, 780), (700, 764), (722, 772), (728, 800), (742, 815), (750, 880), (745, 920), (760, 980), (720, 982), (714, 890), (702, 982)]),
'A4': dict(sepatu=[[(27, 380), (100, 380), (72, 640), (27, 646)], [(108, 380), (272, 380), (232, 520), (298, 600), (302, 648), (98, 648), (130, 500)]], wulan=[(400, 425), (422, 402), (442, 420), (458, 490), (445, 560), (436, 602), (410, 598), (400, 500)]),
'K2': dict(tangan=[(682, 262), (690, 232), (740, 235), (770, 262), (755, 195), (722, 120), (740, 75), (775, 78), (800, 150), (812, 160), (822, 40), (865, 2), (908, 10), (900, 80), (880, 150), (905, 150), (950, 40), (985, 2), (1022, 5), (1015, 60), (940, 170), (940, 250), (985, 285), (1055, 275), (1068, 310), (1010, 340), (900, 362), (790, 358), (745, 300), (715, 290)], bayu=[(708, 372), (715, 300), (760, 300), (800, 370), (950, 360), (1060, 300), (1000, 275), (945, 250), (955, 205), (1080, 215), (1052, 160), (1070, 70), (1130, 35), (1230, 45), (1262, 95), (1290, 120), (1295, 220), (1340, 270), (1335, 360)]),
'K5': dict(tangan=[(972, 530), (995, 522), (1060, 545), (1090, 530), (1040, 470), (1048, 442), (1085, 445), (1110, 490), (1150, 480), (1165, 450), (1200, 445), (1215, 470), (1190, 530), (1172, 580), (1165, 600), (1172, 650), (1150, 665), (1130, 645), (1085, 655), (1070, 640), (1020, 625), (1020, 595), (1060, 580), (985, 565)], raka=[(1110, 990), (1120, 950), (1160, 880), (1130, 820), (1150, 720), (1200, 620), (1205, 570), (1185, 530), (1210, 460), (1195, 410), (1230, 385), (1310, 400), (1305, 465), (1300, 520), (1310, 590), (1352, 700), (1335, 735), (1330, 860), (1335, 930), (1385, 962), (1285, 970), (1272, 880), (1240, 800), (1225, 890), (1262, 980), (1255, 996)], togar=[(912, 970), (918, 840), (908, 740), (925, 680), (980, 670), (990, 642), (1030, 648), (1035, 700), (1035, 850), (1010, 965)]),
'G1': dict(jangkrik=[(38, 330), (60, 285), (80, 262), (105, 285), (150, 283), (225, 262), (160, 312), (100, 318), (75, 352), (68, 345), (85, 312)]),
'G3': dict(misil=[(1045, 90), (1080, 68), (1150, 82), (1190, 60), (1250, 27), (1448, 27), (1445, 95), (1415, 92), (1372, 112), (1372, 200), (1345, 200), (1390, 210), (1390, 250), (1438, 312), (1400, 326), (1240, 300), (1120, 245), (1060, 170)]),
'A1': dict(wulan=[(27, 27), (232, 27), (238, 120), (245, 150), (300, 160), (302, 178), (322, 235), (312, 262), (318, 300), (300, 335), (262, 335), (210, 356), (27, 356)], bayu=[(338, 356), (350, 292), (336, 285), (362, 200), (368, 140), (372, 60), (410, 38), (442, 58), (448, 112), (492, 165), (508, 240), (508, 292), (478, 290), (470, 240), (492, 356), (430, 356), (412, 290), (400, 356)]),
'A3': dict(tangan=[(1062, 165), (1110, 185), (1180, 130), (1240, 95), (1330, 68), (1402, 92), (1398, 125), (1370, 130), (1325, 145), (1322, 162), (1285, 160), (1275, 185), (1200, 215), (1130, 250), (1080, 350), (1015, 352)]),
'A6': dict(tangan=[(1270, 445), (1285, 415), (1355, 412), (1430, 347), (1490, 347), (1440, 400), (1350, 465), (1342, 502), (1285, 533), (1272, 480)], bayu=[(1100, 595), (1110, 500), (1150, 458), (1238, 488), (1255, 520), (1285, 548), (1285, 595), (1298, 585), (1300, 545), (1335, 532), (1378, 545), (1378, 585), (1330, 632), (1290, 660), (1125, 658), (1138, 600)]),
'A7': dict(lengan=[(345, 760), (408, 722), (415, 702), (447, 698), (447, 725), (412, 742), (358, 795), (345, 785)], gilang=[(70, 925), (90, 910), (190, 905), (230, 860), (285, 805), (252, 850), (212, 838), (222, 815), (262, 770), (300, 758), (280, 748), (268, 738), (272, 712), (300, 706), (340, 708), (348, 750), (355, 800), (355, 870), (365, 970), (385, 990), (320, 992), (320, 900), (270, 960), (235, 975), (70, 940)]),
'A8': dict(foto=[[(622, 792), (642, 750), (835, 700), (852, 730), (872, 840), (845, 930), (665, 982), (645, 890)], [(600, 940), (640, 895), (690, 888), (716, 930), (700, 1000), (620, 970)], [(828, 872), (878, 842), (908, 848), (895, 935), (845, 920)]]),
'K1': dict(handuk=[(408, 100), (430, 72), (470, 60), (505, 72), (512, 88), (490, 90), (455, 92), (440, 118), (412, 118)]),
'K6': dict(kanan=[(300, 930), (312, 910), (350, 895), (355, 860), (400, 840), (480, 838), (443, 1003), (320, 1003), (325, 960)], kiri=[(27, 740), (125, 735), (165, 790), (222, 875), (215, 898), (180, 895), (165, 880), (175, 930), (130, 965), (27, 940)], foto=[(178, 903), (216, 872), (304, 850), (315, 890), (318, 958), (198, 994)]),
'K7': dict(raka=[(752, 850), (760, 800), (778, 782), (802, 785), (812, 830), (805, 880), (800, 930), (770, 950), (760, 900)]),
}
LAIN = {k: dict(celah=6, garis=3) for k in BENTUK}
for k in ('G2', 'G4', 'G5', 'G6'): LAIN[k] |= dict(garis=1, celah=9)
LAIN['G1'] |= dict(warna=dict(rumput='merah')); LAIN['G2'] |= dict(tanpa=[[(700, 27), (1010, 27), (1030, 62), (700, 62)], [(480, 27), (780, 27), (700, 75), (560, 130), (440, 270), (410, 362)], [(700, 235), (1092, 200), (1092, 336), (410, 362)]]); LAIN['K2'] |= dict(sambung=['bayu'], keluar=[[(820, 46), (820, 34), (835, 10), (870, 1), (908, 6), (908, 46)], [(945, 46), (945, 34), (965, 10), (1000, 1), (1022, 6), (1020, 46)]], keluar_dari='tangan'); LAIN['K6'] |= dict(sambung=['foto', 'kiri']); LAIN['K3'] |= dict(penuh=['raka']); LAIN['K5'] |= dict(sambung=['raka']); LAIN['G3'] |= dict(garis=1, inti=dict(misil=[[(1215, 60), (1260, 40), (1420, 40), (1360, 100), (1325, 165), (1338, 230), (1318, 255), (1100, 130)]])); LAIN['A6'] |= dict(keluar=[[(1380, 386), (1430, 346), (1490, 346), (1448, 386)]], keluar_dari='tangan'); LAIN['A3'] |= dict(tanpa=[[(1130, 354), (1180, 262), (1290, 190), (1430, 150), (1508, 27), (1508, 354)]], inti=dict(tangan=[[(1190, 135), (1250, 108), (1310, 150), (1270, 170), (1190, 208), (1110, 245), (1085, 245), (1112, 195)]]));   LAIN['A9'] |= dict(penuh=['gilang'], inti=dict(gilang=[[(1288, 694), (1318, 686), (1322, 720), (1292, 726)]]))
LAIN['G2'] |= dict(isi='searah', alur=(21, 4, -.24, .3, .55))
LAIN['G3'] |= dict(isi='searah', celah=4)
LAIN['G4'] |= dict(isi='searah')
LAIN['G5'] |= dict(isi='searah')
LAIN['G6'] |= dict(isi='searah', celah=5)
LAIN['G8'] |= dict(isi='searah', celah=5)
LAIN['A3'] |= dict(isi='halus', celah=5)
LAIN['A4'] |= dict(isi='halus', celah=5)
LAIN['A6'] |= dict(celah=5)
LAIN['A7'] |= dict(celah=8)
LAIN['A8'] |= dict(isi='halus')
LAIN['K1'] |= dict(isi='halus')
LAIN['K2'] |= dict(isi='halus', celah=5)
LAIN['K4'] |= dict(isi='halus')
LAIN['K5'] |= dict(celah=5)
LAIN['K6'] |= dict(isi='halus', celah=5)
LAIN['K7'] |= dict(isi='halus', celah=4)
LAIN['G7'] |= dict(celah=5)
LAIN['G5'] |= dict(lepas=['pelari', 'bayang'], persis=['bayang'], alur=(17, 3, -.2, .3, .72), tanpa=[[(410, 380), (590, 380), (590, 650), (410, 650)]], hapus=[[(832, 372), (868, 372), (868, 408), (838, 408)]], keluar=[[(1030, 412), (1080, 420), (1080, 434), (1030, 444)]], keluar_dari='pelari')
LAIN['G8'] |= dict(tanpa=[[(560, 650), (1070, 650), (1070, 745), (560, 800)]])
LAIN['K4'] |= dict(celah=14)
def miring_papan(y, x): return 1, np.interp(y, [800, 850, 940, 975], [-.2, .3, .3, 0])  # papan lampu, sinar, lalu lantai
def miring_lantai(y, x): return 1, -.03
def tegak(y, x): return 0, 1
LAIN['G2'] |= dict(bayangan=['besar', 'kurus'], dinding=[[(497, 122), (640, 96), (775, 62), (800, 36), (985, 34), (1050, 230), (1070, 300), (420, 352)]])
LAIN['G5'] |= dict(bibir=2, arah=[([(400, 622), (600, 611), (860, 603), (1040, 600), (1040, 660), (400, 660)], miring_lantai)])
LAIN['G8'] |= dict(arah=[([(640, 745), (790, 745), (790, 1003), (640, 1003)], miring_papan)])
LAIN['K6'] |= dict(kabur=2.6, rapi=['foto'], hapus=[[(312, 872), (356, 872), (356, 904), (312, 904)], [(148, 758), (168, 758), (168, 776), (148, 776)]], arah=[([(222, 838), (358, 838), (362, 1003), (228, 1003)], tegak)])
NEON = lambda x, y, jari=70, kuat=.32: J_('cahaya', x=x - 768, y=y - 512, jari=jari, warna='#7ff5e6', kunci=[dict(t=t, kuat=kuat * q, lengkung='lurus') for t, q in ((0, 1), (.9, 1), (.94, .1), (1.02, .8), (1.08, .15), (1.2, 1), (3.1, 1), (3.14, .05), (3.3, .9), (3.36, .2), (3.5, 1), (7, 1), (7.05, .1), (7.2, 1))])
LAMPU = lambda x, y, jari, kuat=.25, **o: J_('cahaya', x=x - 768, y=y - 512, jari=jari, kuat=kuat, denyut=.18, tempo=.4, warna='#ffc966', **o)
langkah = lambda x0, x1, t1, n, b=5: [dict(t=round(t1 * i / n, 2), x=x0 + (x1 - x0) * i / n, y=-b * (i % 2)) for i in range(n + 1)]
TS = 37.45  # narator mulai berkata "lalu masuk kembali ke saku"
T1, T2 = 2.95, 4.55  # dua tekanan di saku: "menekan saku itu" dan "dua kali"
TEKAN = [q for a in (T1, T2) for q in (dict(t=a - .32, x=0, y=0, r=0), dict(t=a - .12, x=-2, y=-4, r=2), dict(t=a, x=1.5, y=5, r=-1), dict(t=a + .18, x=1.5, y=5, r=-1), dict(t=a + .45, x=0, y=0, r=0))]
GETAR = lambda k=.8: dict(jenis='gemetar', kuat=k)
H = {
'G1': [Lt([([(27, 27), (165, 27), (110, 130), (180, 150), (215, 200), (180, 260), (60, 360), (27, 374)], (60, 374))], tiup(6, 1, 0, .7), mundur=(1.0, 1.0)), NEON(297, 85, 60), Lp('jangkrik', 0, kunci=kt((0, dict(x=0, y=0)), (3.3, dict(x=0, y=0)), (3.42, dict(x=-1, y=2)), (3.6, dict(x=7, y=-16, r=-5)), (3.8, dict(x=14, y=0, r=0)), (3.92, dict(x=14, y=1.5)), (4.1, dict(x=14, y=0))), hidup=[ay(.6, .8)])],
# bayangan kurus mengendap masuk; bayangan besar baru muncul saat disebut
'G2': [Lt(mundur=(1.0, 1.0)), NEON(630, 68, 90, .3), Lp('besar', 0, piv=(930, 330), kunci=kt((0, dict(s=.72, y=70, x=40)), (6.3, dict(s=.74, y=66, x=38)), (8.0, dict(s=1.03, y=0, x=0)), (8.5, dict(s=1, y=0, x=0))), hidup=[ay(2, .22)]), Lp('kurus', 0, piv=(590, 350), kunci=kt((0, dict(s=.8, x=-40, y=20)), (1.0, dict(s=.86, x=-24, y=12, r=1.5)), (1.5, dict(s=.86, x=-24, y=12, r=0)), (2.4, dict(s=.94, x=-10, y=4, r=1.5)), (2.9, dict(s=.94, x=-10, y=4, r=0)), (3.8, dict(s=1, x=0, y=0, r=1)), (4.4, dict(s=1, x=0, y=0, r=0))), hidup=[dict(jenis='putar', kuat=.8, tempo=.2)]), Lp('rak', 0)],
# menekan sebentar, lalu mengangkat
'G3': [Lt(mundur=(1.0, 1.0)), Lp('misil', 0, piv=(1420, 300), kunci=kt((0, dict(y=0, r=0)), (1.5, dict(y=0, r=0)), (1.75, dict(y=2, r=-.4)), (2.4, dict(y=2, r=-.4)), (3.3, dict(y=-9, r=2.6)), (3.6, dict(y=-7, r=2.1)), (4.4, dict(y=-7, r=2.1)), (5.7, dict(y=-16, r=3.4))), hidup=[dict(jenis='putar', kuat=.25, tempo=.7)])],
# yang besar gemetar memeluk misilnya
'G4': [Lt(mundur=(1.06, 1.02)), Lp('sosok', .08, badan=([(236, 470), (236, 412), (320, 412), (322, 470), (290, 482)], (282, 474), dict(kunci=kt((0, dict(r=0)), (.75, dict(r=0)), (1.15, dict(r=-7, y=-2)), (2.1, dict(r=-7, y=-2)), (2.6, dict(r=0, y=0)), (3.6, dict(r=0, y=2)), (5.2, dict(r=0, y=2))))), maju=1.04, hidup=[dict(jenis='gemetar', kuat=1.3), ay(2, .5)]), Lp('peti', .14), Lp('teman', .26, hidup=[ay(1.5, .3)])],
# berjingkat, lalu berhenti dan terkikik
'G5': [Lt(mundur=(1.0, 1.0)), Lp('bayang', 0, piv=(780, 622), kunci=kt((0, dict(a=0, s=.9, x=20)), (.72, dict(a=0, s=.9, x=20)), (.9, dict(a=1, s=1, x=0)), (4.9, dict(a=1, s=1, x=0)))), Lp('pelari', 0, badan=([(520, 680), (520, 535), (640, 525), (740, 512), (790, 500), (800, 545), (700, 600), (660, 680)], (790, 512), dict(kunci=kt((0, dict(r=9)), (.42, dict(r=12)), (.85, dict(r=-2, lengkung='jatuh')), (1.15, dict(r=0))))), piv=(760, 620), kunci=kt((0, dict(x=330, y=-10, r=-5)), (.42, dict(x=150, y=-46, r=-2)), (.85, dict(x=0, y=6, r=2, lengkung='jatuh')), (1.05, dict(x=-7, y=0, r=-1.5)), (1.4, dict(x=0, y=0, r=0))), hidup=[dict(jenis='tawa', kuat=5, tempo=2.3, kunci=kt((0, dict(q=0)), (2.3, dict(q=0)), (2.7, dict(q=1))))])],
'G5b': [Lt(mundur=(1.0, 1.0)), Lp('bayang', 0), Lp('pelari', 0, piv=(760, 620), hidup=[GELAK(5), dict(jenis='putar', kuat=1, tempo=.35)])],
# dua kait kosong masih berayun
'G6': [Lt(mundur=(1.0, 1.0)), NEON(1310, 378, 60, .3), Lp('sosok', 0, piv=(1305, 598), hidup=[dict(jenis='napas', kuat=1.1, tempo=.24)], kunci=kt((0, dict(s=1.03)), (3.2, dict(s=1.03)), (4.6, dict(s=.985)), (7.2, dict(s=.98)))), Lp('kiri', 0, piv=(1172, 398), hidup=[dict(jenis='putar', kuat=4.2, tempo=.42, kunci=kt((0, dict(q=1.3)), (7, dict(q=.35))))]), Lp('kanan', 0, piv=(1446, 348), hidup=[dict(jenis='putar', kuat=3.6, tempo=.37, fase=1.4, kunci=kt((0, dict(q=1.3)), (7, dict(q=.35))))])],
'G7': [Lt(mundur=(1.0, 1.0), badan=([(108, 795), (150, 790), (152, 880), (112, 882)], (130, 838), dict(kunci=kt((0, dict(y=0)), (2.2, dict(y=0)), (2.36, dict(y=6)), (4.4, dict(y=6)))))), Lp('tangan', 0, piv=(290, 960), kunci=kt((0, dict(x=26, y=14, r=3)), (1.2, dict(x=2, y=-2, r=0)), (2.2, dict(x=2, y=-2, r=0)), (2.36, dict(x=-2, y=9, r=-1, lengkung='jatuh')), (3.0, dict(x=-2, y=8, r=-1))))],
'G8': [],  # diisi setelah letak lampunya diketahui
'G9': [Lt(mundur=(1.13, 1.02)), Lp('bayu', .15, [([(1195, 790), (1235, 790), (1240, 940), (1180, 940)], (1220, 790)), ([(1450, 760), (1500, 760), (1500, 960), (1465, 960)], (1465, 770))], tiup(5), maju=1.08, hidup=NAPAS), J_('cahaya', x=1267 - 768, y=748 - 512, jari=44, kuat=.3, denyut=.5, tempo=.45, warna='#ffb52e', dalam=.15), J_('cahaya', x=1373 - 768, y=722 - 512, jari=48, kuat=.3, denyut=.5, tempo=.45, warna='#ffb52e', dalam=.15)],
'A1': [Lt(mundur=(1.07, 1.02)), Lp('bayu', .08, maju=1.06, hidup=NAPAS), Lp('wulan', .22, kunci=kt((0, dict(x=-70, y=5, r=-2)), (.5, dict(x=-34, y=-3, r=1)), (1.05, dict(x=4, y=2, r=1.5)), (1.5, dict(x=0, y=0, r=0))), hidup=[ay(1.4, .25)])],
'A2': [Lt(mundur=(1.12, 1.02)), J_('cahaya', x=1012 - 768, y=130 - 512, jari=70, kuat=.25, denyut=.2, tempo=.5, warna='#8dff7a'), Lp('wulan', .14, maju=1.07, kunci=kt((0, dict(r=.7, y=3)), (2.3, dict(r=.7, y=3)), (3.1, dict(r=0, y=0)), (13, dict(r=0, y=0))), hidup=NAPAS)],
# hampir menepuk, tertahan di udara, lalu ditarik kembali
'A3': [Lt(mundur=(1.0, 1.0)), Lp('tangan', 0, piv=(930, 420), kunci=kt((0, dict(r=-13, x=-46, y=8)), (.25, dict(r=-13, x=-46, y=8)), (1.9, dict(r=1.6, x=-2, y=2)), (2.25, dict(r=0, x=-4, y=0)), (4.3, dict(r=0, x=-4, y=0)), (4.6, dict(r=.8, x=-4, y=0)), (5.32, dict(r=-7, x=-34, y=4))), hidup=[dict(jenis='gemetar', kuat=.45)])],
'A4': [Lt(mundur=(1.0, 1.0)), J_('cahaya', x=430 - 768, y=500 - 512, jari=120, kuat=.14, denyut=.3, tempo=.3, warna='#fff0b8'), Lp('wulan', 0, piv=(428, 602), kunci=[dict(t=round(i * .5, 2), s=1.09 - .014 * i, x=0, y=-2 * (i % 2), r=.8 * (-1) ** (i // 2)) for i in range(12)]), Lp('sepatu', 0)],
'A5': [Lt(mundur=(1.13, 1.02)), J_('uap', x=1000, y=560, tinggi=46, besar=2.2), Lp('bayu', .14, badan=([(740, 670), (745, 590), (820, 560), (885, 545), (960, 560), (965, 610), (920, 670)], (850, 690), dict(r=1.4, tempo=.2)), maju=1.07, hidup=NAPAS), Lp('handuk', .3)],
# tangan menyambar dari atas; Bayu terlambat meraih
'A6': [Lt(mundur=(1.0, 1.0)), Lp('bayu', 0, piv=(1200, 660), kunci=kt((0, dict(y=6, r=0)), (.5, dict(y=6, r=0)), (.85, dict(y=-9, r=2, lengkung='cepat')), (1.3, dict(y=-4, r=1)), (3.4, dict(y=0, r=0)))), Lp('tangan', 0, piv=(1465, 350), kunci=kt((0, dict(s=1.2, x=16, y=0)), (.4, dict(s=1.22, x=16, y=2)), (.75, dict(s=1.0, x=0, y=-4, r=1.5, lengkung='cepat')), (1.0, dict(s=1.02, x=0, y=0, r=0)), (1.6, dict(s=1.02, r=2.5)), (2.3, dict(s=1.02, r=-1)), (3.4, dict(s=1.0, r=1))))],
'A7': [Lt([([(80, 700), (250, 700), (250, 790), (150, 820), (80, 760)], None), ([(440, 790), (520, 790), (530, 890), (440, 890)], None)], dict(kuat=2.6, panjang=170, tempo=.1), mundur=(1.0, 1.0)), LAMPU(438, 712, 90), LAMPU(546, 855, 50), Lp('gilang', 0, hidup=[GELAK(4), dict(jenis='putar', kuat=.4, tempo=.3)]), Lp('lengan', 0, piv=(352, 780), kunci=kt((0, dict(r=6)), (.8, dict(r=-4)), (1.6, dict(r=3)), (3.2, dict(r=-3)), (4.6, dict(r=3)), (6.4, dict(r=-3)), (8, dict(r=2)), (9.4, dict(r=-2))), hidup=[GELAK(4)])],
'A8': [Lt(mundur=(1.0, 1.0)), Lp('foto', 0, piv=(757, 990), kunci=kt((0, dict(r=-4, y=14, s=.97)), (1.0, dict(r=1, y=0, s=1.02)), (2.2, dict(r=-1, y=0, s=1.02)), (4.55, dict(r=1.5, y=-3, s=1.05))), hidup=[dict(jenis='condong', sumbu='y', kuat=4, tempo=.2)])],
'A9': [Lt([([(1105, 1003), (1105, 840), (1115, 770), (1130, 705), (1215, 705), (1230, 770), (1340, 676), (1330, 740), (1240, 830), (1260, 1003)], None), ([(900, 780), (1005, 780), (1020, 870), (1030, 1003), (955, 1003)], None), ([(1035, 850), (1095, 845), (1090, 930), (1035, 930)], None), ([(1040, 910), (1140, 905), (1140, 1003), (1035, 1003)], None), ([(1285, 850), (1395, 845), (1395, 1003), (1285, 1003)], None), ([(1400, 750), (1508, 740), (1508, 1003), (1410, 1003)], None)], dict(TAWA, kuat=4), mundur=(1.0, 1.0)), LAMPU(1412, 730, 60)],
'K1': [Lt([([(27, 27), (205, 27), (205, 110), (150, 180), (27, 180)], None), ([(500, 370), (510, 200), (530, 75), (625, 75), (620, 180), (570, 375)], None), ([(468, 105), (512, 105), (510, 190), (480, 190)], None), ([(262, 130), (305, 130), (300, 175), (262, 185)], None)], dict(TAWA, kuat=6), mundur=(1.0, 1.0), badan=([(85, 240), (120, 218), (190, 222), (192, 300), (130, 318), (85, 300)], (40, 330), dict(kunci=kt((0, dict(x=-12, y=0)), (.12, dict(x=5, y=0, lengkung='jatuh')), (.3, dict(x=-3, y=0)), (.5, dict(x=0, y=0)), (2.8, dict(x=0, y=0)))))), LAMPU(392, 72, 45), Lp('handuk', 0, piv=(460, 90), kunci=kt((0, dict(x=-170, y=8, r=-40)), (1.2, dict(x=0, y=-6, r=0)), (2.8, dict(x=44, y=-14, r=20))))],
# tangan terulur, gemetar
'K2': [Lt([([(640, 60), (740, 40), (740, 130), (640, 130)], None), ([(1440, 60), (1508, 60), (1508, 170), (1430, 170)], None)], dict(kuat=2.6, panjang=170, tempo=.1), mundur=(1.0, 1.0)), LAMPU(1378, 90, 70), Lp('bayu', 0, piv=(1200, 380), kunci=kt((0, dict(s=1)), (12.6, dict(s=1.05)))), Lp('tangan', 0, piv=(880, 385), kunci=kt((0, dict(s=.95, x=12, y=26, r=6)), (.8, dict(s=1.01, x=-2, y=-3, r=-1.2)), (1.2, dict(s=1.0, x=0, y=0, r=0)), (6.3, dict(s=1.0, x=0, y=0, r=0)), (6.7, dict(s=1.03, x=-3, y=-4, r=-1.5)), (7.4, dict(s=1.02, x=0, y=0, r=0)), (9.6, dict(s=1.02, x=0, y=0, r=0)), (11.0, dict(s=1.01, x=2, y=8, r=1.5)), (12.6, dict(s=1.01, x=2, y=9, r=1.6))), hidup=[GETAR(1.5), ay(1.4, .4)])],
# menarik tali sepatu dua kali, lalu tangannya berhenti
'K4': [Lt(mundur=(1.12, 1.02)), Lp('gilang', .14, maju=1.06, hidup=[ay(1.6, .4), dict(jenis='putar', kuat=.6, tempo=.28)])],
# Raka berdiri, tangannya menagih
'K5': [Lt([([(1060, 400), (1160, 400), (1160, 470), (1060, 440)], None), ([(1340, 480), (1440, 440), (1440, 620), (1330, 640)], None), ([(940, 560), (1040, 640), (940, 660)], None)], dict(kuat=2.6, panjang=170, tempo=.1), mundur=(1.0, 1.0)), LAMPU(1373, 425, 60), J_('titik', x=1424, y=722, jatuh=253, tiap=1.7, warna='#f3e9ff'), Lp('togar', 0, hidup=[dict(jenis='napas', kuat=.6, tempo=.25)]), Lp('raka', 0, piv=(1200, 990), kunci=kt((0, dict(s=.965)), (.8, dict(s=1.012)), (1.2, dict(s=1.0)))), Lp('tangan', 0, piv=(1205, 468), kunci=kt((0, dict(s=.95, r=-14)), (.25, dict(s=.95, r=-16)), (.85, dict(s=1.01, r=2.5)), (1.15, dict(s=1, r=0)), (2.35, dict(s=1, r=0)), (2.5, dict(s=1.03, r=3, lengkung='jatuh')), (2.75, dict(s=1.02, r=0)), (3.4, dict(s=1.02, r=0))))],
# foto berpindah tangan; Raka tidak menoleh
'K6': [Lt(mundur=(1.0, 1.0)), Lp('foto', 0, piv=(170, 900), kunci=kt((0, dict(x=-22, y=6, r=-1.5)), (1.3, dict(x=2, y=-1, r=.5)), (1.7, dict(x=0, y=0, r=0)), (2.9, dict(x=0, y=0, r=0)), (4.5, dict(x=5, y=1, r=.6)))), Lp('kiri', 0, piv=(170, 900), kunci=kt((0, dict(x=-22, y=6, r=-1.5)), (1.3, dict(x=2, y=-1, r=.5)), (1.7, dict(x=0, y=0, r=0)), (3.0, dict(x=0, y=0, r=0)), (4.5, dict(x=-7, y=1, r=-.8)))), Lp('kanan', 0, piv=(460, 960), kunci=kt((0, dict(x=22, y=6, r=1.5)), (1.0, dict(x=22, y=6, r=1.5)), (2.2, dict(x=-2, y=0, r=-.5)), (2.5, dict(x=0, y=0, r=0)), (3.0, dict(x=0, y=0, r=0)), (4.5, dict(x=5, y=1, r=0))), hidup=[GETAR(.4)])],
# menekan sakunya dua kali
'K7': [Lt([([(700, 760), (755, 770), (750, 930), (715, 930)], None), ([(815, 780), (860, 760), (840, 900), (815, 900)], None)], dict(kuat=2.6, panjang=170, tempo=.1), mundur=(1.0, 1.0), badan=([(455, 1003), (470, 950), (530, 930), (565, 885), (610, 862), (662, 865), (670, 905), (645, 960), (600, 1003)], (480, 990), dict(kunci=TEKAN))), LAMPU(772, 745, 40), Lp('raka', 0, piv=(783, 945), kunci=[dict(t=round(i * .55, 2), s=1.1 - .011 * i, x=0, y=-1.6 * (i % 2), r=.8 * (-1) ** (i // 2)) for i in range(18)])],
}
J, J2 = 'jauh', 'lebih jauh'
GUDANG = [
 ('G1', 0, 5.75, ('gelap', .8), [(0, (110, 295, .95)), (1.9, (110, 295, .92)), (4.2, J), (5.75, J)], [], [(0, 'Tengah malam, di hanggar senjata. Satu lampu neon berkedip.', '')]),
 ('G2', 5.75, 15.23, ('larut', .4), [(0, J), (1.5, J), (3.2, (600, 215, .85)), (5.8, (625, 215, .85)), (7.6, (870, 180, .85)), (9.48, J)], [], [(5.75, 'Di dinding seng ada dua bayangan. Yang satu kurus, topinya terbalik.', ''), (12.46, 'Yang satu lagi besar sekali.', '')], dict(gelap=[dict(t=t, a=a, lengkung='lurus') for t, a in ((0, 0), (.9, 0), (.94, .3), (1.02, .05), (1.08, .28), (1.2, 0), (3.1, 0), (3.14, .32), (3.3, .03), (3.36, .26), (3.5, 0), (7, 0), (7.05, .3), (7.2, 0))])),
 ('G3', 15.23, 20.94, ('potong', 0), [(0, (1160, 170, .85)), (2.4, (1290, 185, .8)), (5.71, J)], [], [(15.23, '"Ambil dua saja, jangan semua. Biar kelihatannya dia yang salah hitung."', '')]),
 ('G4', 20.94, 26.16, ('potong', 0), [(0, J), (1.4, J), (5.22, (300, 490, .85))], [], [(20.94, '"Lang, kalau ketahuan gimana? Ini misil, lho, bukan sandal."', '')], dict(gelap=[dict(t=t, a=a, lengkung='lurus') for t, a in ((0, 0), (.9, 0), (.94, .3), (1.02, .05), (1.08, .28), (1.2, 0), (3.1, 0), (3.14, .32), (3.3, .03), (3.36, .26), (3.5, 0), (7, 0), (7.05, .3), (7.2, 0))])),
 ('G5', 26.16, 31.1, ('potong', 0), [(0, 1.24), (4.94, 1.12)], [], [(26.16, 'Yang kurus berhenti. Terdengar tawa kecil, lewat hidung.', '')]),
 ('G5b', 31.1, 35.71, ('potong', 0), [(0, 1.12), (4.61, 1.03)], [], [(31.1, '"Ketahuan sama siapa? Memangnya ada yang mau percaya omongan Karam?"', '')]),
 ('G6', 35.71, 42.9, ('larut', .5), [(0, J), (2.2, J), (7.19, (1300, 510, .85))], [], [(35.71, 'Tinggal bayangan yang besar. Lama ia berdiri di depan rak yang kosong dua.', '')]),
 ('G7', 42.9, 47.37, ('larut', .3), [(0, J), (1.7, (165, 830, 1.0)), (4.47, (165, 830, 1.0))], [], [(42.9, 'Lalu ia mematikan lampu.', '')], dict(gelap=[dict(t=0, a=0), dict(t=2.36, a=0), dict(t=2.42, a=.9), dict(t=3.6, a=1)])),
]
PAPAN = [
 ('G8', 0, 6.58, ('gelap', .6), [(0, (700, 760, .8)), (3.4, (850, 730, .8)), (4.9, (960, 720, .8)), (6.58, J)], [], [(0, 'Senja itu, di papan nilai, dua puluh lampu hijau menyala sebaris penuh.', ''), (5.08, 'Dan satu lampu amber.', '')]),
 ('G9', 6.58, 12.27, ('potong', 0), [(0, (1320, 740, .85)), (1.6, (1320, 740, .85)), (4.2, J), (5.69, J)], [], [(6.58, 'Yang amber itu miliknya.', '')]),
]
AULA = [
 ('A1', 12.27, 19.04, ('larut', .4), [(0, (190, 220, .9)), (1.6, J), (3.2, J), (6.77, (420, 140, .85))], [], [(12.27, '"Mayor, sasarannya kena semua. Dengan misil yang kurang dua. Kenapa masih amber?"', '')]),
 ('A2', 19.04, 32.13, ('potong', 0), [(0, J), (2.6, J), (6.6, (872, 172, 590)), (13.09, (872, 168, 540))], [], [(19.04, 'Mayor Wulan berhenti. Yang ia tatap lampunya, bukan Bayu.', ''), (24.75, '"Hijau itu untuk pilot yang bisa saya tebak. Kamu, saya belum tahu kamu ini apa."', '')]),
 ('A3', 32.13, TS, ('potong', 0), [(0, (1160, 200, .8)), (2.6, (1330, 140, .75)), (TS - 32.13, (1340, 140, .68))], [], [(32.13, 'Tangannya hampir menepuk bahu Bayu.', ''), (35.04, 'Berhenti di udara, lalu masuk kembali ke saku.', '')]),
 ('A4', TS, 42.73, ('larut', .3), [(0, (430, 480, 350)), (2.0, (430, 480, 360)), (3.6, J), (42.73 - TS, (400, 510, 480))], [], [(39.12, '"Itu bukan hinaan, Karam. Istirahat sana."', '')]),
 ('A5', 42.73, 49.82, ('larut', .5), [(0, J), (2.6, J), (7.09, (840, 560, .9))], [], [(42.73, 'Malamnya, di ruang loker, Bayu memandangi sesuatu yang kecil di telapak tangannya.', '')]),
 ('A6', 49.82, 53.31, ('potong', 0), [(0, (1330, 440, 420)), (.7, (1330, 450, 420)), (1.6, (1240, 540, 430)), (3.49, J)], [(.45, .9, .6)], [(49.82, 'Sebuah tangan menyambarnya dari atas.', '')]),
 ('A7', 53.31, 62.67, ('potong', 0), [(0, J), (2.4, J), (5.6, (420, 745, .8)), (9.36, (430, 740, .75))], [], [(53.31, '"Wah, apa ini, disimpan-simpan segala? Ada tulisannya. \'Baju, enam tahun.\'"', '')]),
 ('A8', 62.67, 67.22, ('larut', .4), [(0, J), (4.55, (757, 845, 1.0))], [], [(62.67, 'Tulisan tangan yang rapi, sedikit miring.', '')]),
 ('A9', 67.22, 75.92, ('potong', 0), [(0, (1200, 780, .85)), (2.4, J), (5.1, J), (8.7, (1230, 800, .9))], [], [(67.22, '"Baju ukuran enam tahun! Ya ampun, ini label pakaian!', ''), (72.34, 'Kamu dulu dibuang bareng cucian, ya?"', '')]),
]
LOKER = [
 ('K1', 75.92, 78.72, ('potong', 0), [(0, J), (2.8, (440, 200, .75))], [(.05, .6, .8)], [(75.92, 'Seisi ruangan meledak oleh tawa.', '')]),
 ('K2', 78.72, 91.31, ('larut', .3), [(0, (850, 200, .85)), (2.4, J), (6.0, J), (9.0, (1200, 170, .8)), (12.59, (1200, 170, .75))], [], [(78.72, 'Bayu sudah berdiri. Tangannya terulur, terbuka, dan sedikit gemetar.', ''), (85.02, '"Kembalikan, Lang. Aku serius. Cuma itu yang aku punya."', '')]),
 ('K4', 101.89, 107.52, ('potong', 0), [(0, J), (5.63, (765, 535, 480))], [], [(101.89, '"Yah, Ka, kan cuma bercanda. Biasanya kamu juga ikut ketawa."', '')]),
 ('K5', 107.52, 110.94, ('potong', 0), [(0, J), (1.0, J), (3.42, (1165, 528, 640))], [], [(107.52, '"Aku nggak ketawa sekarang. Kembalikan."', '')]),
 ('K6', 110.94, 115.45, ('larut', .3), [(0, (330, 790, .8)), (1.4, J), (4.51, (255, 900, .8))], [], [(110.94, 'Ia menyerahkan foto itu ke Bayu, tanpa melihat wajahnya.', '')]),
 ('K7', 115.45, 124.81, ('larut', .4), [(0, (610, 900, .9)), (4.2, (610, 900, .8)), (6.2, J), (9.36, (770, 850, .8))], [], [(115.45, 'Bayu menyimpannya, lalu menekan saku itu. Dua kali.', ''), (120.14, 'Kenapa kali ini Raka tidak ikut tertawa?', '')], dict(gelap=[dict(t=0, a=0), dict(t=8.5, a=0), dict(t=9.36, a=1)])),
]

# ---------- Raka mengikat tali sepatu: panel-sepatu.png dari CX, dua keadaan yang sama kecuali kepalanya ----------
OY = 262  # letak panelnya di tengah halaman kosong
BENTUK['S1'] = [(14, 276), (1524, 276), (1524, 762), (14, 762)]
KEPALA1 = [(653, 95), (662, 62), (675, 45), (700, 36), (745, 30), (775, 45), (790, 60), (812, 78), (818, 98), (806, 124), (796, 122), (792, 150), (779, 154), (774, 168), (762, 182), (752, 192), (742, 190), (722, 172), (712, 160), (704, 172), (688, 162), (674, 152), (668, 138), (660, 125), (657, 112)]
KEPALA2 = [(658, 70), (672, 45), (683, 30), (700, 20), (718, 17), (764, 17), (784, 18), (798, 34), (822, 44), (825, 58), (817, 100), (806, 104), (799, 104), (800, 122), (795, 146), (782, 150), (762, 145), (748, 134), (738, 132), (728, 136), (708, 134), (684, 124), (674, 114), (661, 100)]
def sepatu():
    """dua keadaan Raka dan kepalanya, sudah di letak halaman. Badannya dari panel bawah, karena leher dan dadanya terlihat utuh"""
    a = np.array(Image.open(f'{D}/panel-sepatu.png').convert('RGB')); krem = a[4, 760]; dua = []
    for y0 in (0, 508): h = np.empty((*UK, 3), 'uint8'); h[:] = krem; h[OY + 14:OY + 500] = a[y0 + 14:y0 + 500]; dua.append(h)
    dalam = lp.poli(UK, [(19, OY + 19), (1519, OY + 19), (1519, OY + 495), (19, OY + 495)]); naik = lambda v: [(x, y + OY) for x, y in v]
    m1, m2 = (lp.potong(h, lp.poli(UK, naik(v)), dalam, dalam=12, garis=3, lebih=1) for h, v in zip(dua, (KEPALA1, KEPALA2)))
    badan = dua[1].copy(); lub = lp.gemuk(m2, 4) & dalam; dari1 = lub & ~lp.gemuk(m1, 4); badan[dari1] = dua[0][dari1]; badan = lp.isi_halus(badan, lub & ~dari1, dalam); return dua, (m1, m2), badan

def latar_sepatu(k, L, asli, panel, tepi):
    dua, (m1, m2), badan = sepatu(); tubuh = lp.potong(asli, lp.poli(UK, *P[k]['tubuh']), panel); kotak = {'latar': simpan(L, f'{k}-L-latar', lp.isi_halus(asli, lp.gemuk(tubuh, 8) & panel, panel), panel, 0)}
    for n, h, m in ((1, dua[0], m1), (2, dua[1], m2)): kotak[f'kepala{n}'] = simpan(L, f'{k}-L-kepala{n}', h, m)
    return kotak

P['S1'] = dict(tubuh=[[(x, y + OY) for x, y in v] for v in ([(612, 150), (640, 128), (672, 116), (700, 112), (800, 112), (846, 124), (880, 152), (878, 215), (930, 214), (965, 235), (978, 270), (960, 320), (940, 358), (912, 372), (912, 425), (934, 455), (930, 470), (840, 468), (845, 425), (862, 390), (800, 398), (752, 392), (730, 415), (692, 408), (696, 470), (690, 482), (618, 482), (622, 450), (634, 408), (588, 408), (580, 350), (562, 262), (590, 215), (618, 190)],)])
LAIN['S1'] = dict(latar=latar_sepatu)
RAPI = [ay(1.9, .28, 'y', 3.14)]  # kepala ikut naik turun bersama napas badannya
def tarik(x, y): return [dict(t=t, x=x * q, y=y * q) for t, q in ((0, 0), (1.9, 0), (2.25, 1), (2.7, .15), (3.1, .1), (3.5, 1.1), (3.95, .2), (4.5, .15), (5.0, .8), (5.25, .75), (10.6, .75))]
H['S1'] = [Lt([([(240, 280), (640, 280), (640, 640), (330, 660), (180, 700), (20, 700), (20, 540), (240, 440)], None), ([(930, 390), (1240, 300), (1420, 280), (1520, 560), (1520, 710), (1340, 700), (1240, 640), (960, 640)], None)], dict(kuat=2.4, panjang=170, tempo=.1), mundur=(1.0, 1.0)), LAMPU(1170, 82 + OY, 90),
 Lp('tubuh', 0, piv=(770, 475 + OY), hidup=[dict(jenis='napas', kuat=.5, tempo=.28)], badan=[([(578, 335 + OY), (622, 332 + OY), (640, 366 + OY), (650, 392 + OY), (636, 410 + OY), (584, 412 + OY)], (600, 300 + OY), dict(kunci=tarik(-9, -5))), ([(684, 400 + OY), (690, 362 + OY), (722, 342 + OY), (780, 330 + OY), (790, 360 + OY), (745, 412 + OY), (698, 418 + OY)], (840, 300 + OY), dict(kunci=tarik(10, -6)))]),
 J_('titik', x=777, y=384 + OY, jatuh=74, tiap=2.3, warna='#ffe9c8'),
 Lp('kepala1', 0, [([(650, 30 + OY), (740, 25 + OY), (720, 90 + OY), (700, 175 + OY), (650, 130 + OY)], (740, 100 + OY))], tiup(4, -1, 0, .5), piv=(752, 150 + OY), hidup=RAPI, kunci=kt((0, dict(y=0, r=0, a=1)), (1.95, dict(y=0, r=0)), (2.3, dict(y=2.5, r=-1.2)), (2.9, dict(y=0, r=0)), (3.55, dict(y=3, r=-1.4)), (4.2, dict(y=0, r=0)), (5.9, dict(y=1, r=0, a=1)), (6.22, dict(y=-7, r=2.5, a=1)), (6.23, dict(y=-7, r=2.5, a=1)), (6.24, dict(y=-7, r=2.5, a=0)), (10.6, dict(y=-9, r=3, a=0)))),
 Lp('kepala2', 0, [([(655, 12 + OY), (740, 10 + OY), (720, 70 + OY), (690, 130 + OY), (655, 110 + OY)], (740, 70 + OY))], tiup(4, -1, 0, .5), piv=(752, 142 + OY), hidup=RAPI, kunci=kt((0, dict(y=9, r=-4, a=0)), (6.23, dict(y=9, r=-4, a=0)), (6.24, dict(y=8, r=-3.5, a=1)), (6.6, dict(y=-1.5, r=1, a=1)), (6.95, dict(y=0, r=0)), (7.15, dict(y=0, r=0)), (7.3, dict(y=2, r=1.6)), (7.6, dict(y=0, r=0)), (8.35, dict(y=0, r=0)), (8.55, dict(y=2.5, r=2)), (8.95, dict(y=0, r=0)), (9.5, dict(y=1.5, r=1)), (10.6, dict(y=0, r=0, a=1))))]
SEPATU = [('S1', 91.31, 101.89, ('larut', .4), [(0, (768, 519, 1010)), (.7, (768, 519, 990)), (2.0, (672, 645, 430)), (4.4, (676, 642, 415)), (6.0, (735, 500, 640)), (6.9, (752, 440, 600)), (10.58, (765, 398, 470))], [], [(91.31, 'Di ujung ruangan, Raka sedang mengikat tali sepatu. Tangannya berhenti.', ''), (97.84, '"Lang, sudah. Kembalikan fotonya."', '')])]

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); g, titik = gudang(); g.save(f'{L}/halaman-gudang.png'); [Image.open(f'{D}/{n}.png').convert('RGB').save(f'{L}/{n}.png') for n in ('halaman-aula', 'halaman-loker')]; loker().save(f'{L}/halaman-loker.png'); Image.fromarray(sepatu()[2]).save(f'{L}/halaman-sepatu.png')
    # dua puluh lampu menyala berurutan, lalu yang amber
    H['G8'] = [Lt(mundur=(1.0, 1.0)), *[J_('cahaya', x=x - 768, y=y - 512, jari=22, warna='#9dff6a', kunci=kt((0, dict(kuat=0)), (round(.7 + i * .13, 2), dict(kuat=0)), (round(.8 + i * .13, 2), dict(kuat=.75)), (round(1.4 + i * .13, 2), dict(kuat=.16)), (6.6, dict(kuat=.16)))) for i, (x, y) in enumerate(titik)], J_('cahaya', x=1007 - 768, y=690 - 512, jari=95, warna='#ffb02e', kunci=kt((0, dict(kuat=0)), (4.95, dict(kuat=0)), (5.15, dict(kuat=.8)), (5.8, dict(kuat=.4)), (6.6, dict(kuat=.45)))), Lp('bayu', 0, piv=(712, 982), kunci=kt((0, dict(s=.985)), (4.95, dict(s=.985)), (5.5, dict(s=1.012)), (6.6, dict(s=1.01))), badan=([(676, 762), (732, 762), (732, 800), (680, 802)], (708, 802), dict(kunci=kt((0, dict(r=0)), (4.95, dict(r=0)), (5.5, dict(r=5, y=-1)), (6.6, dict(r=5, y=-1))))), hidup=[dict(jenis='napas', kuat=.6, tempo=.25)])]
    en = {(m, q['id']): q['en'] for m in ('buka', 'tutup') for p in json.load(open(f'{D}/../../daftar-cutscene.json'))['cutscene'][f'1.2-{m}']['panel'] for q in p['subtitle']}
    for bagian, nama, urutan in (('buka', 'gerak-buka', [('halaman-gudang', GUDANG)]), ('tutup', 'gerak-tutup', [('halaman-gudang', PAPAN), ('halaman-aula', AULA), ('halaman-loker', LOKER[:2]), ('halaman-sepatu', SEPATU), ('halaman-loker', LOKER[2:])])):
        out = []
        for n, urut in urutan: out += susun(n, urut, L, BENTUK, P, LAIN, H)
        for p in out:
            for q in p['subtitle']: q['en'] = en[bagian, q['id']]
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/{nama}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel,', out[-1]['selesai'], 'detik')
