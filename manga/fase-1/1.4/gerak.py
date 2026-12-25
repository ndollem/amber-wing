#!/usr/bin/env python3
"""Gerak misi 1.4 di atas halaman manga. Pakai: python3 manga/fase-1/1.4/gerak.py
Hasilnya gerak-buka.json dan gerak-tutup.json. Kode M = halaman malam, B = halaman pagi (bengkel). M0 dan M9 dibuat dengan kode: landasan yang melesat dan langit hitam. Titik dalam pixel halaman."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import lapis as lp, tambal
from panel import *

J, J2 = 'jauh', 'lebih jauh'
BENTUK = {
'M1': [(24, 24), (835, 24), (710, 485), (24, 485)], 'M2': [(856, 24), (1511, 24), (1511, 485), (732, 485)], 'M3': [(24, 510), (552, 510), (433, 1004), (24, 1004)], 'M4': [(574, 510), (1065, 510), (947, 1004), (456, 1004)], 'M5': [(1086, 510), (1511, 510), (1511, 1004), (970, 1004)],
'B1': [(24, 24), (820, 24), (722, 368), (24, 368)], 'B2': [(842, 24), (1514, 24), (1514, 368), (745, 368)], 'B3': [(24, 392), (700, 392), (667, 470), (646, 546), (602, 706), (24, 706)], 'B4': lp.elips(818, 546, 155, 159), 'B5': [(962, 392), (1514, 392), (1514, 705), (1038, 705)], 'B6': [(24, 728), (524, 728), (460, 1006), (24, 1006)], 'B7': [(543, 728), (986, 726), (932, 1006), (480, 1006)], 'B8': [(1007, 728), (1514, 728), (1514, 1006), (952, 1006)]}
BENTUK['M0'] = BENTUK['M9'] = BENTUK['M1']
P = {
'M1': dict(sinar=[(252, 218), (258, 206), (300, 222), (480, 320), (480, 344), (340, 352), (306, 340)]),
'M4': dict(tangan=[(600, 850), (622, 805), (660, 798), (722, 830), (790, 820), (900, 868), (990, 836), (945, 1003), (905, 1003), (903, 980), (832, 975), (832, 1000), (800, 1002), (712, 972), (700, 942), (680, 932), (640, 917), (605, 902)]),
'M5': dict(tangan=[(1078, 862), (1092, 848), (1112, 850), (1118, 775), (1155, 745), (1170, 700), (1198, 700), (1195, 758), (1228, 765), (1226, 850), (1190, 865), (1150, 905), (1120, 898)]),
'B1': dict(kaki=[(24, 24), (172, 24), (180, 80), (165, 125), (152, 150), (147, 185), (160, 200), (230, 258), (285, 280), (297, 303), (293, 326), (80, 342), (70, 300), (90, 260), (80, 200), (70, 165), (30, 160), (24, 150)]),
'B3': dict(layar=[(148, 600), (165, 560), (205, 555), (212, 505), (478, 503), (486, 555), (520, 566), (547, 600), (542, 655), (530, 692), (512, 706), (195, 706), (192, 690), (165, 690), (150, 655)]),
'B4': dict(tangan=[(716, 706), (715, 690), (700, 640), (718, 615), (740, 560), (765, 547), (784, 556), (775, 582), (764, 612), (800, 610), (814, 640), (810, 682), (790, 706)]),
'B5': dict(tangan=[(1018, 618), (1040, 570), (1180, 490), (1250, 468), (1277, 500), (1264, 532), (1230, 552), (1190, 556), (1110, 622), (1042, 695), (1034, 695)]),
'B6': dict(kaki=[(190, 728), (285, 728), (305, 775), (330, 800), (345, 790), (366, 765), (398, 768), (402, 795), (378, 872), (352, 866), (338, 838), (300, 842), (232, 802), (185, 748)], pintu=[(351, 728), (524, 728), (464, 966), (350, 946)], sinar=[(60, 1006), (322, 940), (352, 944), (362, 960), (420, 1006)]),
'B8': dict(bayu=[(1290, 1006), (1300, 996), (1342, 980), (1340, 930), (1360, 880), (1363, 842), (1390, 800), (1450, 778), (1514, 784), (1514, 1006)], sekar=[(952, 1006), (978, 790), (1000, 772), (1070, 785), (1108, 825), (1112, 862), (1152, 900), (1180, 960), (1184, 1006)]),
}
LAIN = {k: dict(celah=6, garis=3) for k in BENTUK}
MALAM = tambal.malam(); PAGI = tambal.pagi()
def latar_landasan(k, L, asli, panel, tepi):
    """landasan malam tanpa lampu: warnanya diambil dari baris gambar aslinya. M9 = langit hitam saja"""
    c = asli.copy(); yy, xx = np.mgrid[0:1024, 0:1536] // 2 * 2; baris = np.median(asli[:, 420:660].astype(float), 1); baris = cv2.GaussianBlur(baris[:, None], (0, 0), 14)[:, 0]; baris[348:] = baris[330] * .8 if k == 'M0' else baris[200]
    if k == 'M9': baris[:] = baris[200]
    c[panel | tepi] = (baris[yy] * (1 + .05 * (((xx + yy) // 2) % 2))[..., None])[panel | tepi].clip(0, 255); return {'latar': simpan(L, f'{k}-L-latar', c, panel | tepi, 0)}
def latar_jendela(k, L, asli, panel, tepi):
    """jendela berkabut, mobil dinas utuh sebagai lapisan sendiri, dan dua kepala di depannya. Moncong mobil yang tertutup topi Bayu dibuat dari cermin bagian belakangnya"""
    t = {n: lp.potong(asli, lp.poli(UK, P[k][n]), panel, garis=8) for n in P[k]}; mobil = lp.poli(UK, [(1134, 888), (1134, 862), (1143, 845), (1199, 837), (1223, 812), (1318, 812), (1356, 835), (1386, 842), (1386, 896), (1376, 902), (1336, 904), (1328, 896), (1230, 896), (1224, 903), (1194, 903), (1186, 894)])
    a = asli.copy(); m = mobil.copy(); m[:, 1351:] = False; x = np.arange(1351, 1424); a[:, x] = asli[:, 2 * 1205 - x + 145]; m[:, x] = mobil[:, 2 * 1205 - x + 145]; f = a.astype(int); merah = m & (np.arange(1536)[None] > 1400) & (f[..., 0] > f[..., 2] * 1.7); a[merah] = (255, 226, 160)
    kepala = np.any(list(t.values()), 0); c = lp.isi_halus(asli, (lp.gemuk(mobil, 5) | lp.gemuk(kepala, 6)) & panel & lp.poli(UK, [(1072, 742), (1448, 742), (1448, 966), (1072, 966)]), panel & lp.poli(UK, [(1072, 742), (1448, 742), (1448, 966), (1072, 966)]))
    kotak = {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), 'mobil': simpan(L, f'{k}-L-mobil', a, m)}
    for n in P[k]: kotak[n] = simpan(L, f'{k}-L-{n}', *lp.tumbuh(asli, t[n], lp.gemuk(t[n], 16) & ~panel))
    return kotak
LAIN['M0'] |= dict(latar=latar_landasan); LAIN['M9'] |= dict(latar=latar_landasan); LAIN['B8'] |= dict(latar=latar_jendela); P8 = P.pop('B8'); P['B8'] = P8
LAIN['M1'] |= dict(isi='halus', celah=3, persis=['sinar']); LAIN['M4'] |= dict(isi='halus', celah=4); LAIN['M5'] |= dict(isi='halus'); LAIN['B3'] |= dict(isi='halus'); LAIN['B4'] |= dict(isi='halus', celah=3); LAIN['B1'] |= dict(isi='halus', celah=8); LAIN['B5'] |= dict(isi='halus', celah=4); LAIN['B6'] |= dict(isi='halus', celah=2, matahari=(300, 860, 900, (47, 34, 60)), sambung=['pintu'], persis=['sinar', 'pintu'])
GETAR = lambda k=.8, **o: dict(jenis='gemetar', kuat=k, **o)
PUTAR = lambda kuat, tempo, fase=0: dict(jenis='putar', kuat=kuat, tempo=tempo, fase=fase)
SAPU = [(0, -7), (1.6, -7), (3.2, 3), (4.2, 1), (6.2, -5), (7.6, 0), (9.09, 0)]
def lampu(sisi, t0, warna, k, kuat, T=1.0):
    """satu lampu landasan yang datang dari titik hilang dan melesat lewat, makin dekat makin cepat"""
    X, Y = 472 - 768, 372 - 512; Z = [(q, np.exp(4.25 * q)) for q in (0, .2, .4, .55, .7, .8, .9, 1)]
    return J_('cahaya', x=X, y=Y, jari=3, warna=warna, kunci=[dict(t=0, x=X, y=Y, jari=2, kuat=0), dict(t=round(max(.005, t0 - .01), 3), x=X, y=Y, jari=2, kuat=0)] + [dict(t=round(t0 + .01 + T * q, 3), x=X + sisi * 5.2 * z, y=Y + 1.7 * z, jari=k * (2 + .75 * z), kuat=kuat * min(1, .35 + q), lengkung='lurus') for q, z in Z] + [dict(t=round(t0 + T + .05, 3), x=X + sisi * 560, y=Y + 180, jari=k * 60, kuat=0)])
LAMPU_ = [(244, 371), (710, 371), (298, 377), (642, 377), (330, 380), (604, 380), (356, 383), (576, 382)]
DIAM = [([(100, 60), (600, 60), (600, 120), (100, 120)], None)]  # latar buatan harus punya peta supaya tidak dilewati
H = {
# senter menyapu, lampu landasan berdenyut satu per satu
'M1': [Lt(mundur=(1.0, 1.0), badan=([(206, 172), (268, 188), (268, 232), (206, 222)], (206, 196), dict(kunci=[dict(t=t, r=r) for t, r in SAPU]))), Lp('sinar', 0, piv=(206, 196), kunci=[dict(t=t, r=r) for t, r in SAPU], hidup=[dict(jenis='gemetar', kuat=.25)]), *[J_('cahaya', x=x - 768, y=y - 512, jari=34 - 3 * (i // 2), warna='#ffc04e', kunci=kt((0, dict(kuat=.1)), (2.7 + i * .16, dict(kuat=.1)), (2.95 + i * .16, dict(kuat=.75)), (3.6 + i * .16, dict(kuat=.3)), (9.09, dict(kuat=.3)))) for i, (x, y) in enumerate(LAMPU_)]],
# sabuk disentak dua kali; badan Bayu ikut tersentak
'M2': [Lt(mundur=(1.0, 1.0), badan=[([(930, 335), (1000, 310), (1060, 325), (1140, 300), (1232, 290), (1246, 330), (1190, 380), (1090, 405), (1040, 425), (960, 400)], (1000, 520), dict(kunci=kt((0, dict(x=4, y=-3)), (.75, dict(x=5, y=-4)), (.92, dict(x=-10, y=6, lengkung='jatuh')), (1.35, dict(x=-7, y=4)), (1.75, dict(x=-3, y=1)), (1.9, dict(x=-9, y=5, lengkung='jatuh')), (2.86, dict(x=-7, y=4))))), ([(1205, 85), (1445, 85), (1450, 235), (1400, 262), (1300, 285), (1215, 262)], (1330, 330), dict(kunci=kt((0, dict(r=1.5)), (.85, dict(r=2)), (1.02, dict(r=-7, x=-8, y=4, lengkung='jatuh')), (1.4, dict(r=-2, x=-2)), (1.85, dict(r=-1.5)), (2.0, dict(r=-5, x=-5, y=2, lengkung='jatuh')), (2.5, dict(r=-1, x=-1)), (2.86, dict(r=-1)))))])],
# bicara tegas; cahaya senter naik turun di wajahnya
'M3': [Lt(mundur=(1.0, 1.0), badan=([(30, 640), (345, 640), (350, 810), (300, 895), (235, 900), (150, 890), (100, 905), (30, 880)], (190, 940), dict(kunci=kt((0, dict(r=0)), (.5, dict(r=2, y=2)), (1.1, dict(r=0)), (2.0, dict(r=1.6, y=2)), (2.6, dict(r=0)), (4.6, dict(r=0)), (5.0, dict(r=-2, x=-3)), (5.6, dict(r=1.2, x=2)), (6.2, dict(r=-.8)), (6.9, dict(r=0)), (8.2, dict(r=0)))))), J_('cahaya', x=292 - 768, y=915 - 512, jari=95, kuat=.22, denyut=.35, tempo=.4, warna='#ffbe5c')],
'M3b': [Lt([([(24, 510), (560, 510), (520, 680), (370, 760), (330, 640), (24, 620)], None)], dict(kuat=3, panjang=170, tempo=.1), mundur=(1.0, 1.0), badan=([(30, 640), (345, 640), (350, 810), (300, 895), (235, 900), (150, 890), (100, 905), (30, 880)], (190, 940), dict(kunci=kt((0, dict(r=0)), (.4, dict(r=0)), (1.3, dict(r=-5, x=-3)), (5.08, dict(r=-5, x=-3)))))), J_('cahaya', x=292 - 768, y=915 - 512, jari=95, kuat=.22, denyut=.35, tempo=.4, warna='#ffbe5c')],
# mengetuk kaca dua kali; jarumnya melonjak lalu tenang
'M4': [Lt(mundur=(1.0, 1.0), badan=[(lp.elips(602, 747, 66, 84), (602, 747), dict(kunci=kt((0, dict(r=0)), (1.5, dict(r=0)), (1.58, dict(r=11)), (1.75, dict(r=-7)), (1.95, dict(r=3)), (2.08, dict(r=0)), (2.16, dict(r=13)), (2.36, dict(r=-8)), (2.6, dict(r=4)), (2.9, dict(r=0)), (5.1, dict(r=0))))), (lp.elips(735, 737, 26, 48), (735, 737), dict(kunci=kt((0, dict(r=0)), (1.55, dict(r=0)), (1.65, dict(r=-10)), (1.85, dict(r=6)), (2.15, dict(r=0)), (2.25, dict(r=-10)), (2.5, dict(r=5)), (2.8, dict(r=0)))))]), *[J_('cahaya', x=x - 768, y=y - 512, jari=r, kuat=.16, denyut=.3, tempo=.5, warna='#7dff5a') for x, y, r in ((602, 747, 90), (735, 737, 55), (815, 757, 38))], Lp('tangan', 0, piv=(1010, 930), kunci=kt((0, dict(x=60, y=26, r=0)), (.9, dict(x=26, y=10, r=1.5)), (1.35, dict(x=30, y=12, r=2)), (1.5, dict(x=0, y=0, r=0, lengkung='jatuh')), (1.72, dict(x=18, y=7, r=1.2)), (1.95, dict(x=20, y=8, r=1.4)), (2.08, dict(x=0, y=0, r=0, lengkung='jatuh')), (2.4, dict(x=14, y=6, r=.8)), (3.2, dict(x=26, y=12, r=1.5)), (5.1, dict(x=26, y=12, r=1.5))))],
# jempol naik, lalu mengangguk
'M5': [Lt(mundur=(1.0, 1.0), badan=([(1235, 565), (1511, 565), (1511, 800), (1440, 830), (1330, 815), (1235, 850)], (1400, 900), dict(kunci=kt((0, dict(r=-1)), (.55, dict(r=-1)), (.78, dict(r=3, y=4)), (1.05, dict(r=0, y=0)), (1.63, dict(r=0)))))), Lp('tangan', 0, piv=(1070, 960), kunci=kt((0, dict(y=46, x=-14, r=-12)), (.1, dict(y=46, x=-14, r=-12)), (.38, dict(y=-7, x=2, r=2, lengkung='cepat')), (.55, dict(y=0, x=0, r=0)), (1.63, dict(y=0, x=0, r=0)))), J_('cahaya', x=1390 - 768, y=700 - 512, jari=120, kuat=.12, denyut=.3, tempo=.6, warna='#7dff5a')],
'M0': [Lt(DIAM, dict(kuat=.01), mundur=(1.0, 1.0)), *[lampu(z, round(.155 * q, 3), w, k, v) for q in range(17) for z in (-1, 1) for w, k, v in (('#ffab3a', 1.7, .7), ('#fff2c8', .5, 1))]],
'M9': [Lt(DIAM, dict(kuat=.01), mundur=(1.0, 1.0)), *[J_('cahaya', x=420 - 768, y=262 - 512, jari=j, warna=w, kunci=[dict(t=round(q * 1.15 + d, 2), x=420 - 768 + 8 * q * 1.15, y=262 - 512 - 2 * q, jari=max(3, j * (1 - .1 * q)), kuat=k * v, lengkung='lurus') for q in range(7) for d, v in ((0, 0), (.1, 1), (.5, 1), (.62, 0))]) for j, w, k in ((30, '#ff2a1e', .55), (7, '#ffb09a', 1))]],
# tidur: dadanya naik turun, tangannya menggantung
'B1': [Lt(mundur=(1.0, 1.0), badan=[([(585, 18), (720, 18), (735, 105), (690, 122), (640, 108), (590, 112)], (655, 130), dict(r=2.2, tempo=.16)), ([(688, 192), (738, 192), (745, 308), (680, 308)], (710, 192), dict(r=3, tempo=.22))]), Lp('kaki', 0, kunci=kt((0, dict(x=-330)),))],
# tendangan pelan dua kali; sepatunya tersentak, lalu orangnya
'B1b': [Lt(mundur=(1.0, 1.0), badan=[([(266, 190), (284, 152), (318, 126), (360, 134), (394, 190), (422, 340), (300, 356), (275, 300)], (400, 345), dict(kunci=kt((0, dict(r=0)), (1.0, dict(r=0)), (1.08, dict(r=0, x=4)), (1.4, dict(r=0, x=0)), (1.9, dict(r=0)), (1.98, dict(r=0, x=6)), (2.4, dict(r=0, x=0)), (3.7, dict(r=0))))), ([(585, 18), (720, 18), (735, 105), (690, 122), (640, 108), (590, 112)], (655, 130), dict(kunci=kt((0, dict(r=2)), (2.02, dict(r=2)), (2.2, dict(r=-9, y=-5, lengkung='cepat')), (2.5, dict(r=-6, y=-3)), (2.9, dict(r=-7, y=-3)), (3.7, dict(r=-7, y=-3)))))]), Lp('kaki', 0, piv=(110, -120), kunci=kt((0, dict(x=-210, r=6)), (.55, dict(x=-20, r=2)), (.85, dict(x=-18, r=4)), (1.02, dict(x=2, r=-1, lengkung='jatuh')), (1.35, dict(x=-16, r=2)), (1.72, dict(x=-20, r=5)), (1.92, dict(x=5, r=-1.5, lengkung='jatuh')), (2.3, dict(x=-8, r=1)), (2.7, dict(x=-10, r=1)), (3.7, dict(x=-10, r=1))))],
# kepalanya merosot di kepalan, lalu tersentak
'B2': [Lt([([(900, 60), (1000, 40), (990, 230), (890, 230)], (1030, 100)), ([(1290, 40), (1340, 40), (1345, 170), (1300, 170)], (1280, 60))], tiup(4, -1, 0, .35), mundur=(1.0, 1.0), badan=([(1085, 24), (1335, 24), (1345, 180), (1312, 220), (1295, 262), (1230, 262), (1130, 228), (1085, 185)], (1290, 330), dict(kunci=kt((0, dict(r=0, y=0)), (.4, dict(r=0, y=0)), (1.45, dict(r=-3, y=9)), (1.65, dict(r=-3.4, y=10)), (1.85, dict(r=1, y=-4, lengkung='cepat')), (2.2, dict(r=0, y=0)), (2.74, dict(r=0, y=1))))))],
# garis datar yang tidak pernah naik: titiknya berjalan terus
'B3': [Lt(mundur=(1.0, 1.0)), Lp('layar', 0), *[J_('cahaya', x=250 - 768, y=597 - 512, jari=j, warna=w, kunci=[z for q in range(4) for z in (dict(t=round(q * 1.6 + .01, 2), x=252 - 768, y=597 - 512, kuat=0), dict(t=round(q * 1.6 + .08, 2), x=257 - 768, y=597 - 512, kuat=k), dict(t=round(q * 1.6 + 1.5, 2), x=450 - 768, y=602 - 512, kuat=k, lengkung='lurus'), dict(t=round(q * 1.6 + 1.58, 2), x=452 - 768, y=602 - 512, kuat=0))]) for j, w, k in ((26, '#8dff4a', .7), (7, '#f2ffd8', 1))]],
# memutar layarnya ke arah kita; menggeleng di "nggak ada isinya"
'B3b': [Lt([([(235, 400), (290, 400), (290, 480), (240, 490)], (300, 410))], tiup(3, -1, 0, .35), mundur=(1.0, 1.0), badan=([(245, 392), (468, 392), (468, 470), (430, 497), (310, 497), (245, 470)], (365, 540), dict(kunci=kt((0, dict(r=0)), (3.2, dict(r=0)), (3.7, dict(r=2)), (5.4, dict(r=2)), (6.0, dict(r=0)), (8.1, dict(r=0)), (8.4, dict(r=-2.6, x=-4)), (8.8, dict(r=2.6, x=4)), (9.2, dict(r=-2, x=-3)), (9.6, dict(r=0, x=0)), (11.51, dict(r=0)))))), Lp('layar', 0, piv=(355, 760), kunci=kt((0, dict(x=-34, r=-6, y=6)), (.3, dict(x=-34, r=-6, y=6)), (1.25, dict(x=3, r=.8, y=-2)), (1.6, dict(x=0, r=0, y=0)), (11.51, dict(x=0, r=0, y=0))), hidup=[ay(.8, .22)]), J_('cahaya', x=353 - 768, y=600 - 512, jari=90, kuat=.14, denyut=.4, tempo=.6, warna='#8dff4a')],
# satu jari mendorong kacamatanya sampai lurus
'B4': [Lt(mundur=(1.0, 1.0), badan=([(690, 500), (770, 470), (850, 440), (940, 440), (968, 480), (960, 540), (900, 545), (840, 572), (770, 585), (695, 562)], (900, 510), dict(kunci=kt((0, dict(r=-4, y=7)), (.85, dict(r=-4, y=7)), (1.25, dict(r=.8, y=-2)), (1.5, dict(r=0, y=0)), (3.29, dict(r=0, y=0)))))), Lp('tangan', 0, piv=(760, 760), kunci=kt((0, dict(y=18, r=2.5)), (.75, dict(y=9, r=1)), (.85, dict(y=9, r=1)), (1.25, dict(y=-4, r=-.5)), (1.5, dict(y=0, r=0)), (2.0, dict(y=0, r=0)), (2.7, dict(y=8, r=1.5)), (3.29, dict(y=9, r=1.5))))],
# mengusap mata, lalu matanya bergeser ke pintu
'B5': [Lt(mundur=(1.0, 1.0), badan=[([(1303, 452), (1336, 452), (1336, 492), (1303, 492)], (1318, 470), dict(kunci=kt((0, dict(x=-7, y=3)), (4.5, dict(x=-7, y=3)), (4.72, dict(x=1, y=0, lengkung='cepat')), (8.68, dict(x=0, y=0))))), ([(1205, 632), (1290, 625), (1385, 592), (1392, 690), (1215, 700)], (1372, 588), dict(r=2.4, tempo=.4))]), Lp('tangan', 0, piv=(1020, 700), kunci=[*[dict(t=round(.3 + i * .24, 2), x=(5, 1, -4, 0)[i % 4], y=(0, 5, 1, -4)[i % 4], r=(1, 0, -1, 0)[i % 4]) for i in range(16)], dict(t=4.4, x=0, y=0, r=0), dict(t=8.68, x=0, y=0, r=0)])],
# mendorong pintu dengan kaki sampai garis cahayanya habis
'B6': [Lt(mundur=(1.0, 1.0)), J_('cahaya', x=337 - 768, y=860 - 512, jari=120, warna='#ffd27a', kunci=kt((0, dict(kuat=.35)), (.9, dict(kuat=.35)), (2.4, dict(kuat=0)))), Lp('sinar', 0, piv=(337, 944), kunci=kt((0, dict(a=1)), (.9, dict(a=1)), (2.4, dict(a=0)), (5.34, dict(a=0)))), Lp('pintu', 0, piv=(520, 860), kunci=kt((0, dict(s=1)), (.9, dict(s=1)), (2.3, dict(s=1.2)), (2.42, dict(s=1.19)), (5.34, dict(s=1.19)))), Lp('kaki', 0, piv=(225, 720), kunci=kt((0, dict(x=0, r=0)), (.9, dict(x=0, r=0)), (2.3, dict(x=-15, r=2.6)), (2.42, dict(x=-14, r=2.4)), (5.34, dict(x=-14, r=2.4))))],
# saling mendekat, berbisik
'B7': [Lt(mundur=(1.0, 1.0), badan=[([(545, 728), (690, 728), (715, 790), (722, 880), (690, 1006), (610, 1006), (560, 940), (520, 860)], (560, 1010), dict(kunci=kt((0, dict(r=-1.5, x=-4)), (.7, dict(r=1, x=3)), (1.3, dict(r=.3, x=2)), (2.0, dict(r=1.2, x=4)), (2.6, dict(r=.5, x=3)), (3.66, dict(r=.8, x=3))))), ([(770, 728), (985, 728), (960, 900), (900, 985), (840, 960), (770, 900)], (880, 1010), dict(kunci=kt((0, dict(r=1.5, x=3)), (1.0, dict(r=-.5, x=-2)), (3.66, dict(r=-1, x=-3)))))])],
# mobil datang, berhenti, lalu pergi lagi
'B8': [Lt(mundur=(1.0, 1.0)), Lp('mobil', 0, kunci=kt((0, dict(x=-330, a=1)), (.35, dict(x=-330)), (2.3, dict(x=-22)), (2.55, dict(x=-24)), (3.5, dict(x=-24)), (4.2, dict(x=-8)), (6.2, dict(x=400, a=1)), (6.25, dict(x=400, a=0)), (9.67, dict(x=400, a=0))), hidup=[GETAR(.3)]), Lp('sekar', 0, piv=(1040, 1040), kunci=kt((0, dict(y=5, r=0)), (1.3, dict(y=5, r=0)), (1.9, dict(y=13, r=1.5)), (5.6, dict(y=13, r=1.5)), (6.6, dict(y=2, r=0)), (9.67, dict(y=2, r=3)))), Lp('bayu', 0, piv=(1440, 1040), kunci=kt((0, dict(y=3, r=0)), (1.5, dict(y=3, r=0)), (2.1, dict(y=11, r=-1.5)), (5.8, dict(y=11, r=-1.5)), (6.9, dict(y=2, r=0)), (9.67, dict(y=2, r=-2.5))))],
}
MALAM_ = [
 ('M1', 0, 9.09, ('gelap', .9), [(0, (240, 210, .75)), (2.4, (260, 220, .78)), (4.6, J), (9.09, J)], [], [(0, 'Malam itu tidak ada bulan.', ''), (2.63, 'Yang terlihat cuma lampu landasan, dan ujung senter Mayor Wulan.', '')]),
 ('M2', 9.09, 11.95, ('potong', 0), [(0, J), (2.86, 1.0)], [(.9, .5, .45), (1.88, .35, .35)], [(9.09, 'Ia menarik sabuk Bayu keras-keras, sampai yakin.', '')]),
 ('M3', 11.95, 20.15, ('potong', 0), [(0, (230, 800, 500)), (8.2, (220, 780, 430))], [], [(11.95, '"Malam ini kamu terbang sendirian. Tidak ada bulan, tidak ada teman."', '')]),
 ('M3b', 20.15, 25.23, ('potong', 0), [(0, (240, 790, 470)), (.9, (245, 780, 470)), (3.4, (300, 632, 480)), (5.08, (305, 622, 470))], [], [(20.15, '"Bintang juga tidak ada. Sudah dua tahun langit kita tertutup abu gunung."', '')]),
 ('M4', 25.23, 30.34, ('potong', 0), [(0, (760, 780, .9)), (1.4, (690, 810, .8)), (3.0, (690, 800, .8)), (5.11, (700, 750, .9))], [(1.5, .25, .25), (2.08, .25, .25)], [(25.23, '"Kalau ragu, percaya pada instrumenmu, jangan pada matamu."', '')]),
 ('M5', 30.34, 31.97, ('potong', 0), [(0, (1290, 750, 480)), (1.63, (1300, 750, 455))], [], [(30.34, '"Siap, Mayor."', '')]),
 ('M0', 31.97, 35.86, ('potong', 0), [(0, (472, 330, 460)), (3.89, (472, 330, 420))], [(.05, .5, 2.8)], [(31.97, 'Lampu landasan melesat lewat, lalu habis.', '')]),
 ('M9', 35.86, 42.93, ('larut', .3), [(0, (430, 255, 440)), (7.07, (430, 255, 470))], [], [(35.86, 'Hitam di atas, hitam di bawah. Garis cakrawala pun tidak ada.', '')], dict(gelap=[dict(t=0, a=0), dict(t=6.2, a=0), dict(t=7.0, a=1)])),
]
PAGI_ = [
 ('B1', 0, 7.24, ('gelap', .8), [(0, (600, 150, 400)), (3.0, (600, 150, 400)), (7.24, (560, 180, 480))], [], [(0, 'Paginya, Bayu tertidur di atas tumpukan ban di bengkel. Kacamatanya miring.', '')]),
 ('B2', 7.24, 9.98, ('potong', 0), [(0, J), (2.74, (1190, 170, .9))], [], [(7.24, 'Sekar belum tidur sama sekali.', '')]),
 ('B3', 9.98, 16.01, ('potong', 0), [(0, (353, 597, 330)), (6.03, (353, 597, 280))], [], [(9.98, 'Di layar kecilnya, rekaman terbang semalam cuma garis datar.', '')]),
 ('B1b', 16.01, 19.71, ('potong', 0), [(0, (300, 200, 520)), (1.95, (300, 200, 520)), (2.5, (480, 180, 560)), (3.7, (520, 165, 520))], [(1.0, .2, .25), (1.93, .35, .3)], [(16.01, 'Ia menendang pelan sepatu Bayu supaya bangun.', '')]),
 ('B3b', 19.71, 31.22, ('potong', 0), [(0, J), (2.6, J), (6.5, (355, 520, 480)), (8.0, (355, 510, 460)), (11.51, (355, 505, 430))], [], [(19.71, '"Tadi aku mau lihat rekaman terbangmu, penasaran sama cahaya itu. Tapi kosong.', ''), (27.8, 'Semalam penuh, nggak ada isinya."', '')]),
 ('B4', 31.22, 34.51, ('potong', 0), [(0, J), (3.29, 1.0)], [], [(31.22, '"Mungkin ikut rusak waktu listriknya mati?"', '')]),
 ('B5', 34.51, 43.19, ('potong', 0), [(0, J), (3.4, J), (5.0, (1290, 480, 380)), (8.68, (1295, 482, 340))], [], [(34.51, 'Sekar melepas kacamatanya dan mengusap mata.', ''), (39.17, 'Ia melihat ke pintu dulu, baru bicara.', '')]),
 ('B6', 43.19, 48.53, ('potong', 0), [(0, J), (3.0, J), (5.34, 1.0)], [(2.32, .5, .4)], [(43.19, '"Aku juga maunya percaya begitu. Tapi ini dihapus, Yu."', '')], dict(gelap=[dict(t=0, a=0), dict(t=.9, a=0), dict(t=2.4, a=.3), dict(t=5.34, a=.3)])),
 ('B7', 48.53, 52.19, ('potong', 0), [(0, J), (3.66, (740, 850, .92))], [], [(48.53, '"Ada orang yang sengaja menghapusnya."', '')]),
 ('B8', 52.19, 61.86, ('larut', .3), [(0, J), (5.0, J), (9.67, (1260, 850, .92))], [], [(52.19, 'Di luar, sebuah mobil dinas berhenti, lalu pergi lagi.', ''), (57.17, 'Siapa yang punya kunci ke ruang rekaman?', '')], dict(gelap=[dict(t=0, a=0), dict(t=8.4, a=0), dict(t=9.6, a=1)])),
]

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); Image.fromarray(MALAM).save(f'{L}/halaman-malam.png'); Image.fromarray(PAGI).save(f'{L}/halaman-pagi.png')
    en = {(m, q['id']): q['en'] for m in ('buka', 'tutup') for p in json.load(open(f'{D}/../../daftar-cutscene.json'))['cutscene'][f'1.4-{m}']['panel'] for q in p['subtitle']}
    for bagian, n, urut in (('buka', 'halaman-malam', MALAM_), ('tutup', 'halaman-pagi', PAGI_)):
        out = susun(n, urut, L, BENTUK, P, LAIN, H)
        for p in out:
            for q in p['subtitle']: q['en'] = en[bagian, q['id']]
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/gerak-{bagian}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(bagian, len(out), 'panel,', out[-1]['selesai'], 'detik')
