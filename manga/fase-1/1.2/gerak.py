#!/usr/bin/env python3
"""Gerak misi 1.2 di atas halaman manga. Pakai: python3 manga/fase-1/1.2/gerak.py
Pembuka lengkap (gerak-buka.json). Penutup baru sampai panel L2P10, karena halaman loker belum ada (sementara-tutup.json, tidak dipakai game).
Kode G = halaman gudang, A = halaman aula. Titik dalam pixel halaman."""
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

BENTUK = {
'G1': [(27, 27), (474, 27), (394, 362), (27, 374)], 'G2': [(490, 27), (1000, 27), (1092, 336), (410, 362)], 'G3': [(1019, 27), (1508, 27), (1508, 323), (1113, 336)], 'G4': [(27, 397), (466, 380), (396, 645), (27, 656)], 'G5': [(484, 380), (1082, 357), (1023, 628), (411, 648)], 'G6': [(1103, 357), (1508, 344), (1508, 615), (1041, 629)], 'G7': lp.elips(160, 838, 153), 'G8': [(325, 672), (1139, 647), (1063, 1003), (267, 1003)], 'G9': [(1158, 647), (1508, 636), (1508, 1003), (1086, 1003)],
'A1': [(27, 27), (650, 27), (575, 356), (27, 356)], 'A2': [(670, 27), (1077, 27), (990, 354), (595, 356)], 'A3': [(1097, 27), (1508, 27), (1508, 345), (1012, 354)], 'A4': [(27, 383), (563, 378), (489, 670), (27, 675)], 'A5': [(583, 380), (1091, 375), (1024, 660), (510, 670)], 'A6': [(1113, 372), (1508, 368), (1508, 653), (1045, 660)], 'A7': [(27, 696), (632, 690), (546, 1003), (27, 1003)], 'A8': lp.elips(754, 848, 151), 'A9': [(889, 683), (1508, 673), (1508, 1003), (960, 1003)]}
P = {
'G1': dict(jangkrik=[(38, 330), (60, 285), (80, 262), (105, 285), (150, 283), (225, 262), (160, 312), (100, 318), (75, 352), (68, 345), (85, 312)], rumput=[(27, 27), (165, 27), (100, 130), (180, 150), (205, 200), (260, 195), (210, 235), (300, 262), (400, 262), (398, 362), (27, 374)]),
'G2': dict(rak=[(410, 362), (480, 322), (555, 302), (690, 272), (800, 268), (850, 232), (950, 208), (1060, 222), (1092, 336)], kurus=[(494, 262), (520, 210), (580, 180), (620, 170), (612, 152), (650, 130), (690, 133), (700, 165), (665, 205), (655, 228), (712, 236), (705, 262), (640, 265), (628, 312), (505, 350), (540, 290)], besar=[(742, 110), (770, 78), (810, 72), (850, 48), (930, 55), (1000, 100), (1045, 225), (1020, 235), (900, 250), (850, 235), (800, 268), (755, 280), (752, 265), (800, 205), (785, 162), (745, 140)]),
'G3': dict(misil=[(1045, 90), (1080, 68), (1190, 92), (1215, 90), (1280, 116), (1335, 165), (1350, 200), (1390, 205), (1390, 250), (1438, 312), (1400, 326), (1240, 300), (1120, 245), (1060, 170)], bahu=[(1150, 95), (1250, 27), (1448, 27), (1445, 95), (1415, 92), (1372, 112), (1372, 200), (1300, 145)]),
'G4': dict(teman=[(27, 488), (60, 488), (105, 530), (165, 568), (204, 610), (204, 652), (27, 656)], peti=[(208, 602), (295, 543), (396, 575), (382, 648), (212, 650)], sosok=[(218, 575), (238, 440), (290, 403), (325, 410), (330, 440), (398, 440), (372, 480), (367, 530), (345, 560), (290, 550)]),
'G5': dict(pelari=[(543, 552), (600, 533), (650, 550), (770, 515), (795, 500), (755, 462), (705, 468), (682, 522), (652, 522), (680, 450), (740, 428), (714, 428), (730, 385), (790, 382), (802, 428), (900, 418), (985, 403), (920, 440), (845, 448), (848, 480), (822, 505), (900, 562), (952, 556), (945, 612), (905, 605), (860, 565), (810, 515), (700, 592), (640, 602), (600, 635), (560, 592)]),
'G6': dict(kiri=[(1132, 400), (1208, 392), (1190, 450), (1170, 500), (1170, 545), (1185, 550), (1190, 505), (1210, 505), (1208, 555), (1160, 585), (1122, 550), (1140, 470)], kanan=[(1408, 346), (1482, 344), (1475, 405), (1495, 480), (1492, 552), (1450, 570), (1412, 530), (1418, 483), (1440, 490), (1440, 535), (1455, 520), (1450, 440), (1412, 405)], sosok=[(1268, 470), (1290, 455), (1330, 460), (1340, 500), (1332, 555), (1322, 598), (1268, 598), (1270, 520)]),
'G7': dict(tangan=[(143, 812), (175, 780), (215, 748), (295, 768), (312, 850), (280, 930), (200, 988), (170, 950), (150, 905), (155, 862)]),
'G8': dict(bayu=[(672, 982), (680, 860), (688, 802), (680, 780), (700, 764), (722, 772), (728, 800), (742, 815), (750, 880), (745, 920), (760, 980), (720, 982), (714, 890), (702, 982)]),
'G9': dict(bayu=[(1090, 1003), (1088, 960), (1180, 925), (1205, 860), (1185, 800), (1205, 700), (1265, 640), (1400, 638), (1455, 720), (1495, 860), (1508, 960), (1508, 1003)]),
'A1': dict(wulan=[(27, 27), (232, 27), (238, 120), (245, 150), (300, 165), (295, 250), (262, 335), (210, 356), (27, 356)], bayu=[(338, 356), (350, 292), (336, 285), (362, 200), (368, 140), (372, 60), (410, 38), (442, 58), (448, 112), (492, 165), (508, 240), (508, 292), (478, 290), (470, 240), (492, 356), (430, 356), (412, 290), (400, 356)]),
'A2': dict(wulan=[(595, 356), (605, 302), (690, 292), (645, 250), (665, 60), (745, 27), (880, 27), (948, 105), (948, 180), (905, 292), (870, 335), (885, 356)]),
'A3': dict(tangan=[(1058, 162), (1110, 182), (1180, 118), (1250, 68), (1340, 48), (1402, 78), (1398, 98), (1360, 112), (1325, 150), (1312, 164), (1270, 170), (1205, 225), (1130, 270), (1080, 350), (1015, 352)]),
'A4': dict(sepatu=[[(27, 380), (100, 380), (72, 640), (27, 646)], [(108, 380), (272, 380), (232, 520), (298, 600), (302, 648), (98, 648), (130, 500)]], wulan=[(400, 425), (422, 402), (442, 420), (458, 490), (445, 560), (436, 602), (410, 598), (400, 500)]),
'A5': dict(handuk=[(530, 668), (558, 465), (590, 468), (640, 520), (700, 610), (745, 664)], bayu=[(650, 664), (665, 500), (705, 480), (700, 380), (895, 380), (915, 480), (945, 520), (960, 565), (940, 605), (900, 645), (760, 664)]),
'A6': dict(tangan=[(1262, 422), (1290, 383), (1370, 358), (1440, 318), (1478, 332), (1385, 400), (1352, 460), (1342, 502), (1290, 532), (1268, 470)], bayu=[(1100, 595), (1110, 500), (1150, 458), (1238, 488), (1255, 520), (1285, 548), (1285, 595), (1298, 585), (1300, 545), (1335, 532), (1378, 545), (1378, 585), (1330, 632), (1290, 660), (1125, 658), (1138, 600)]),
'A7': dict(lengan=[(348, 868), (400, 790), (428, 735), (438, 702), (470, 698), (476, 745), (445, 762), (412, 850), (368, 925), (345, 900)], gilang=[(27, 925), (75, 850), (140, 768), (205, 790), (240, 870), (245, 800), (268, 740), (330, 750), (362, 800), (365, 850), (345, 870), (370, 925), (412, 990), (430, 1003), (27, 1003)]),
'A8': dict(jari=[[(600, 940), (640, 895), (690, 888), (716, 930), (700, 1000), (620, 970)], [(828, 872), (878, 842), (908, 848), (895, 935), (845, 920)]], foto=[(622, 792), (642, 750), (835, 700), (852, 730), (872, 840), (845, 930), (665, 982), (645, 890)]),
'A9': dict(p3=[(1290, 1003), (1300, 960), (1290, 890), (1310, 855), (1360, 848), (1400, 880), (1402, 950), (1460, 1003)], p4=[(1400, 930), (1395, 830), (1415, 768), (1508, 745), (1508, 1003), (1455, 1003)], p1=[[(918, 800), (985, 783), (1010, 825), (1028, 920), (1005, 1003), (960, 1003)], [(1028, 925), (1035, 860), (1060, 842), (1092, 855), (1080, 900), (1040, 965)]], p2=[(1040, 1003), (1055, 920), (1100, 903), (1132, 930), (1142, 1003)], gilang=[(1108, 868), (1145, 815), (1120, 785), (1138, 715), (1195, 712), (1205, 780), (1260, 755), (1285, 692), (1320, 682), (1324, 728), (1245, 812), (1232, 870), (1255, 1003), (1150, 1003), (1170, 900)]),
}
LAIN = {k: dict(celah=6, garis=3) for k in BENTUK}
for k in ('G2', 'G4', 'G5', 'G6'): LAIN[k] |= dict(garis=1, celah=9)
LAIN['G1'] |= dict(warna=dict(rumput='merah')); LAIN['G2'] |= dict(tanpa=[[(480, 27), (780, 27), (700, 75), (560, 130), (440, 270), (410, 362)], [(700, 235), (1092, 200), (1092, 336), (410, 362)]]); LAIN['G3'] |= dict(garis=1, inti=dict(misil=[[(1215, 95), (1275, 120), (1325, 165), (1338, 230), (1318, 255), (1260, 200)]])); LAIN['A6'] |= dict(keluar=[[(1365, 372), (1375, 345), (1440, 317), (1477, 331), (1468, 352), (1420, 372)]], keluar_dari='tangan'); LAIN['A3'] |= dict(tanpa=[[(1130, 354), (1180, 262), (1290, 190), (1430, 150), (1508, 27), (1508, 354)]], inti=dict(tangan=[[(1190, 128), (1250, 108), (1305, 152), (1262, 160), (1190, 212), (1110, 256), (1080, 250), (1112, 192)]])); LAIN['A8'] |= dict(penuh=['foto'], garis=0, lebih=5); LAIN['A7'] |= dict(penuh=['gilang']); LAIN['A9'] |= dict(penuh=['gilang'], inti=dict(gilang=[[(1288, 694), (1318, 686), (1322, 720), (1292, 726)]]))
NEON = lambda x, y, jari=70, kuat=.32: J_('cahaya', x=x - 768, y=y - 512, jari=jari, warna='#7ff5e6', kunci=[dict(t=t, kuat=kuat * q, lengkung='lurus') for t, q in ((0, 1), (.9, 1), (.94, .1), (1.02, .8), (1.08, .15), (1.2, 1), (3.1, 1), (3.14, .05), (3.3, .9), (3.36, .2), (3.5, 1), (7, 1), (7.05, .1), (7.2, 1))])
LAMPU = lambda x, y, jari, kuat=.25, **o: J_('cahaya', x=x - 768, y=y - 512, jari=jari, kuat=kuat, denyut=.18, tempo=.4, warna='#ffc966', **o)
langkah = lambda x0, x1, t1, n, b=5: [dict(t=round(t1 * i / n, 2), x=x0 + (x1 - x0) * i / n, y=-b * (i % 2)) for i in range(n + 1)]
H = {
'G1': [Lt(mundur=(1.0, 1.07)), NEON(297, 85, 60), Lp('rumput', .24, [([(27, 27), (400, 60), (400, 362), (27, 374)], (150, 374))], tiup(9, 1, 0, .7)), Lp('jangkrik', .3, hidup=[ay(1.2, .5)], kunci=kt((0, dict(y=0)), (3.6, dict(y=0)), (3.72, dict(y=-5)), (3.85, dict(y=0))))],
# bayangan kurus mengendap masuk; bayangan besar baru muncul saat disebut
'G2': [Lt(mundur=(1.05, 1.0)), NEON(630, 68, 90, .3), Lp('besar', .06, kunci=kt((0, dict(x=330)), (6.3, dict(x=330)), (8.2, dict(x=0))), hidup=[ay(2, .22)]), Lp('kurus', .06, kunci=[*langkah(-150, 0, 3.6, 6), dict(t=5.4, x=0, y=0), dict(t=6.0, x=6, y=0)], hidup=[dict(jenis='putar', kuat=1.2, tempo=.2)]), Lp('rak', .24)],
# menekan sebentar, lalu mengangkat
'G3': [Lt(mundur=(1.08, 1.02)), Lp('bahu', .06, hidup=[ay(2, .25)]), Lp('misil', .2, piv=(1330, 250), kunci=kt((0, dict(y=0, r=0)), (1.6, dict(y=0, r=0)), (1.9, dict(y=3, r=.5)), (2.7, dict(y=3, r=.5)), (3.9, dict(y=-16, r=-2)), (4.3, dict(y=-14, r=-1.7)), (5.7, dict(y=-20, r=-2.2))))],
# yang besar gemetar memeluk misilnya
'G4': [Lt(mundur=(1.09, 1.02)), Lp('sosok', .1, maju=1.05, hidup=[dict(jenis='gemetar', kuat=1.3), ay(2, .5)]), Lp('peti', .18), Lp('teman', .3, hidup=[ay(1.5, .3)])],
# berjingkat, lalu berhenti dan terkikik
'G5': [Lt(mundur=(1.06, 1.02)), Lp('pelari', .12, kunci=[*langkah(-150, 0, 1.7, 5, 9), dict(t=1.95, x=5, y=0, r=1.5), dict(t=2.3, x=0, y=0, r=0)])],
'G5b': [Lt(mundur=(1.02, 1.0)), Lp('pelari', .12, maju=1.05, hidup=[GELAK(4), dict(jenis='putar', kuat=.8, tempo=.35)])],
# dua kait kosong masih berayun
'G6': [Lt(mundur=(1.0, 1.05)), Lp('sosok', .05, hidup=[dict(jenis='napas', kuat=.8, tempo=.22)]), Lp('kiri', .24, piv=(1172, 398), hidup=[dict(jenis='putar', kuat=4, tempo=.42, kunci=kt((0, dict(q=1.6)), (7, dict(q=.3))))]), Lp('kanan', .24, piv=(1446, 348), hidup=[dict(jenis='putar', kuat=3.4, tempo=.37, fase=1.4, kunci=kt((0, dict(q=1.6)), (7, dict(q=.3))))])],
'G7': [Lt(mundur=(1.0, 1.05)), Lp('tangan', .14, kunci=kt((0, dict(x=40, y=16)), (.9, dict(x=3, y=2)), (1.65, dict(x=3, y=2)), (1.8, dict(x=-3, y=13, lengkung='jatuh')), (2.4, dict(x=-2, y=12))))],
'G8': [],  # diisi setelah letak lampunya diketahui
'G9': [Lt(mundur=(1.13, 1.02)), Lp('bayu', .15, [([(1195, 790), (1235, 790), (1240, 940), (1180, 940)], (1220, 790)), ([(1450, 760), (1500, 760), (1500, 960), (1465, 960)], (1465, 770))], tiup(5), maju=1.08, hidup=NAPAS), J_('cahaya', x=1267 - 768, y=748 - 512, jari=44, kuat=.3, denyut=.5, tempo=.45, warna='#ffb52e', dalam=.15), J_('cahaya', x=1373 - 768, y=722 - 512, jari=48, kuat=.3, denyut=.5, tempo=.45, warna='#ffb52e', dalam=.15)],
'A1': [Lt(mundur=(1.13, 1.02)), Lp('bayu', .1, maju=1.08, hidup=NAPAS), Lp('wulan', .26, kunci=kt((0, dict(x=-60)), (1.0, dict(x=4)), (1.4, dict(x=0))), hidup=[ay(1.2, .25)])],
'A2': [Lt(mundur=(1.12, 1.02)), J_('cahaya', x=1012 - 768, y=130 - 512, jari=70, kuat=.25, denyut=.2, tempo=.5, warna='#8dff7a'), Lp('wulan', .14, maju=1.07, hidup=NAPAS)],
# hampir menepuk, tertahan di udara, lalu ditarik kembali
'A3': [Lt(mundur=(1.05, 1.0)), Lp('tangan', .2, piv=(1040, 300), kunci=kt((0, dict(x=-150, y=6, r=7)), (.4, dict(x=-150, y=6, r=7)), (2.3, dict(x=8, y=5, r=1.5)), (2.75, dict(x=0, y=0, r=0)), (4.3, dict(x=0, y=0, r=0)), (4.9, dict(x=-14, y=-6, r=-1.5)), (6.6, dict(x=-230, y=26, r=8))), hidup=[dict(jenis='gemetar', kuat=.35)])],
'A4': [Lt(mundur=(1.06, 1.0)), Lp('wulan', .03, piv=(428, 602), kunci=[dict(t=round(i * .45, 2), s=1.12 - .04 * i, y=-1.5 * (i % 2), x=0) for i in range(9)]), Lp('sepatu', .3)],
'A5': [Lt(mundur=(1.13, 1.02)), J_('uap', x=960, y=440, tinggi=46, besar=2.2), Lp('bayu', .14, maju=1.07, hidup=NAPAS), Lp('handuk', .3)],
# tangan menyambar dari atas; Bayu terlambat meraih
'A6': [Lt(mundur=(1.1, 1.0)), Lp('bayu', .1, kunci=kt((0, dict(y=0, r=0)), (.55, dict(y=0, r=0)), (1.0, dict(y=-12, r=1.5, lengkung='cepat')), (3.4, dict(y=-7, r=1)))), Lp('tangan', .24, kunci=kt((0, dict(x=70, y=-190, r=-14)), (.25, dict(x=66, y=-180, r=-14)), (.5, dict(x=-8, y=34, r=3, lengkung='cepat')), (.62, dict(x=-8, y=36, r=3)), (1.05, dict(x=0, y=-10, r=0, lengkung='cepat')), (3.4, dict(x=6, y=-26, r=-3))))],
'A7': [Lt(mundur=(1.12, 1.02)), LAMPU(405, 725, 90), LAMPU(546, 850, 50), Lp('gilang', .12, maju=1.05, hidup=[GELAK(4), dict(jenis='putar', kuat=.4, tempo=.3)]), Lp('lengan', .12, piv=(352, 888), maju=1.05, kunci=kt((0, dict(r=6)), (.8, dict(r=-4)), (1.6, dict(r=3)), (3.2, dict(r=-3)), (4.6, dict(r=3)), (6.4, dict(r=-3)), (8, dict(r=2)), (9.4, dict(r=-2))), hidup=[GELAK(4)])],
'A8': [Lt(mundur=(1.09, 1.02)), Lp('foto', .1, kunci=kt((0, dict(s=.95, r=-2)), (4.55, dict(s=1.04, r=0))), hidup=[dict(jenis='condong', sumbu='y', kuat=5, tempo=.16), dict(jenis='condong', sumbu='x', kuat=3, tempo=.12)]), Lp('jari', .2, hidup=[ay(1.2, .3)])],
'A9': [Lt(mundur=(1.13, 1.02)), LAMPU(1412, 730, 60), Lp('gilang', .08, maju=1.06, hidup=[GELAK(4), dict(jenis='putar', kuat=1.1, tempo=.35)]), Lp('p2', .2, hidup=[GELAK(5, 1)]), Lp('p1', .24, hidup=[GELAK(6, 2.4)]), Lp('p3', .26, hidup=[GELAK(5, 4)]), Lp('p4', .3, hidup=[GELAK(6, .6)])],
}
J, J2 = 'jauh', 'lebih jauh'
GUDANG = [
 ('G1', 0, 5.75, ('gelap', .8), [(0, (110, 295, .95)), (1.9, (110, 295, .92)), (4.2, J), (5.75, J)], [], [(0, 'Tengah malam, di hanggar senjata. Satu lampu neon berkedip.', '')]),
 ('G2', 5.75, 15.23, ('larut', .4), [(0, J), (2.5, J), (5.6, (600, 220, .8)), (6.6, (600, 220, .8)), (8.2, J), (9.48, J)], [], [(5.75, 'Di dinding seng ada dua bayangan. Yang satu kurus, topinya terbalik.', ''), (12.46, 'Yang satu lagi besar sekali.', '')]),
 ('G3', 15.23, 20.94, ('potong', 0), [(0, J), (2.0, J), (5.71, (1270, 170, .9))], [], [(15.23, '"Ambil dua saja, jangan semua. Biar kelihatannya dia yang salah hitung."', '')]),
 ('G4', 20.94, 26.16, ('potong', 0), [(0, J), (1.4, J), (5.22, (300, 490, .85))], [], [(20.94, '"Lang, kalau ketahuan gimana? Ini misil, lho, bukan sandal."', '')]),
 ('G5', 26.16, 31.1, ('potong', 0), [(0, J), (2.2, J), (4.94, (780, 460, .9))], [], [(26.16, 'Yang kurus berhenti. Terdengar tawa kecil, lewat hidung.', '')]),
 ('G5b', 31.1, 35.71, ('potong', 0), [(0, (780, 460, .9)), (4.61, J)], [], [(31.1, '"Ketahuan sama siapa? Memangnya ada yang mau percaya omongan Karam?"', '')]),
 ('G6', 35.71, 42.9, ('larut', .5), [(0, J), (2.2, J), (7.19, (1300, 510, .85))], [], [(35.71, 'Tinggal bayangan yang besar. Lama ia berdiri di depan rak yang kosong dua.', '')]),
 ('G7', 42.9, 47.37, ('larut', .3), [(0, J), (1.8, (165, 830, 1.0)), (4.47, (165, 830, 1.0))], [], [(42.9, 'Lalu ia mematikan lampu.', '')], dict(gelap=[dict(t=0, a=0), dict(t=1.8, a=0), dict(t=1.86, a=.93), dict(t=3.2, a=1)])),
]
PAPAN = [
 ('G8', 0, 6.58, ('gelap', .6), [(0, (700, 760, .8)), (3.4, (850, 730, .8)), (4.9, (960, 720, .8)), (6.58, J)], [], [(0, 'Senja itu, di papan nilai, dua puluh lampu hijau menyala sebaris penuh.', ''), (5.08, 'Dan satu lampu amber.', '')]),
 ('G9', 6.58, 12.27, ('potong', 0), [(0, (1320, 740, .85)), (1.6, (1320, 740, .85)), (4.2, J), (5.69, J)], [], [(6.58, 'Yang amber itu miliknya.', '')]),
]
AULA = [
 ('A1', 12.27, 19.04, ('larut', .4), [(0, J), (2.2, J), (6.77, (420, 140, .9))], [], [(12.27, '"Mayor, sasarannya kena semua. Dengan misil yang kurang dua. Kenapa masih amber?"', '')]),
 ('A2', 19.04, 32.13, ('potong', 0), [(0, J), (2.6, J), (7.5, (850, 165, 1.0)), (13.09, (850, 165, .92))], [], [(19.04, 'Mayor Wulan berhenti. Yang ia tatap lampunya, bukan Bayu.', ''), (24.75, '"Hijau itu untuk pilot yang bisa saya tebak. Kamu, saya belum tahu kamu ini apa."', '')]),
 ('A3', 32.13, 39.12, ('potong', 0), [(0, J), (1.6, J), (3.2, (1310, 150, .85)), (4.6, (1310, 150, .85)), (6.99, J)], [], [(32.13, 'Tangannya hampir menepuk bahu Bayu.', ''), (35.04, 'Berhenti di udara, lalu masuk kembali ke saku.', '')]),
 ('A4', 39.12, 42.73, ('larut', .3), [(0, J), (3.61, (400, 520, .9))], [], [(39.12, '"Itu bukan hinaan, Karam. Istirahat sana."', '')]),
 ('A5', 42.73, 49.82, ('larut', .5), [(0, J), (2.6, J), (7.09, (840, 560, .9))], [], [(42.73, 'Malamnya, di ruang loker, Bayu memandangi sesuatu yang kecil di telapak tangannya.', '')]),
 ('A6', 49.82, 53.31, ('potong', 0), [(0, J), (3.49, (1290, 500, .8))], [(.45, .9, .6)], [(49.82, 'Sebuah tangan menyambarnya dari atas.', '')]),
 ('A7', 53.31, 62.67, ('potong', 0), [(0, J), (2.4, J), (6.0, (400, 790, .85)), (9.36, (420, 760, .95))], [], [(53.31, '"Wah, apa ini, disimpan-simpan segala? Ada tulisannya. \'Baju, enam tahun.\'"', '')]),
 ('A8', 62.67, 67.22, ('larut', .4), [(0, J), (4.55, (757, 845, 1.0))], [], [(62.67, 'Tulisan tangan yang rapi, sedikit miring.', '')]),
 ('A9', 67.22, 75.92, ('potong', 0), [(0, (1200, 780, .85)), (2.4, J), (5.1, J), (8.7, (1230, 800, .9))], [], [(67.22, '"Baju ukuran enam tahun! Ya ampun, ini label pakaian!', ''), (72.34, 'Kamu dulu dibuang bareng cucian, ya?"', '')]),
]

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); g, titik = gudang(); g.save(f'{L}/halaman-gudang.png'); Image.open(f'{D}/halaman-aula.png').convert('RGB').save(f'{L}/halaman-aula.png')
    # dua puluh lampu menyala berurutan, lalu yang amber
    H['G8'] = [Lt(mundur=(1.03, 1.0)), *[J_('cahaya', x=x - 768, y=y - 512, jari=22, warna='#9dff6a', kunci=kt((0, dict(kuat=0)), (round(.7 + i * .13, 2), dict(kuat=0)), (round(.8 + i * .13, 2), dict(kuat=.75)), (round(1.4 + i * .13, 2), dict(kuat=.16)), (6.6, dict(kuat=.16)))) for i, (x, y) in enumerate(titik)], J_('cahaya', x=1007 - 768, y=690 - 512, jari=95, warna='#ffb02e', kunci=kt((0, dict(kuat=0)), (4.95, dict(kuat=0)), (5.15, dict(kuat=.8)), (5.8, dict(kuat=.4)), (6.6, dict(kuat=.45)))), Lp('bayu', .12, hidup=[dict(jenis='napas', kuat=.4, tempo=.22)])]
    en = {(m, q['id']): q['en'] for m in ('buka', 'tutup') for p in json.load(open(f'{D}/../../daftar-cutscene.json'))['cutscene'][f'1.2-{m}']['panel'] for q in p['subtitle']}
    for bagian, nama, urutan in (('buka', 'gerak-buka', [('halaman-gudang', GUDANG)]), ('tutup', 'sementara-tutup', [('halaman-gudang', PAPAN), ('halaman-aula', AULA)])):
        out = []
        for n, urut in urutan: out += susun(n, urut, L, BENTUK, P, LAIN, H)
        for p in out:
            for q in p['subtitle']: q['en'] = en[bagian, q['id']]
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/{nama}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel,', out[-1]['selesai'], 'detik')
