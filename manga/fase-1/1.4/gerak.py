#!/usr/bin/env python3
"""Gerak misi 1.4 di atas halaman manga. Pakai: python3 manga/fase-1/1.4/gerak.py
Hasilnya gerak-buka.json dan gerak-tutup.json. Kode M = halaman malam, B = halaman pagi (bengkel). M0 dan M9 dibuat dengan kode: landasan yang melesat dan langit hitam. Titik dalam pixel halaman."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import lapis as lp, tambal
from panel import *
from rapi import bicara as ucap, halus, keras, redup

J, J2 = 'jauh', 'lebih jauh'
BENTUK = {
'M1': [(24, 24), (835, 24), (710, 485), (24, 485)], 'M2': [(856, 24), (1511, 24), (1511, 485), (732, 485)], 'M3': [(24, 510), (552, 510), (433, 1004), (24, 1004)], 'M4': [(574, 510), (1065, 510), (947, 1004), (456, 1004)], 'M5': [(1086, 510), (1511, 510), (1511, 1004), (970, 1004)],
'B1': [(24, 24), (820, 24), (722, 368), (24, 368)], 'B2': [(842, 24), (1514, 24), (1514, 368), (745, 368)], 'B3': [(24, 392), (700, 392), (667, 470), (646, 546), (602, 706), (24, 706)], 'B4': lp.elips(818, 546, 155, 159), 'B5': [(962, 392), (1514, 392), (1514, 705), (1038, 705)], 'B6': [(24, 728), (524, 728), (460, 1006), (24, 1006)], 'B7': [(543, 728), (986, 726), (932, 1006), (480, 1006)], 'B8': [(1007, 728), (1514, 728), (1514, 1006), (952, 1006)]}
BENTUK['M0'] = BENTUK['M9'] = BENTUK['M1']
P = {
'M1': dict(sinar=[(252, 218), (258, 206), (300, 222), (480, 320), (480, 344), (340, 352), (306, 340)]),
'M5': dict(tangan=[(1078, 862), (1092, 848), (1112, 850), (1118, 775), (1155, 745), (1170, 700), (1198, 700), (1195, 758), (1228, 765), (1226, 850), (1190, 865), (1150, 905), (1120, 898)]),
'B1': dict(kaki=[(24, 24), (172, 24), (180, 80), (165, 125), (152, 150), (147, 185), (160, 200), (230, 258), (285, 280), (297, 303), (293, 326), (80, 342), (70, 300), (90, 260), (80, 200), (70, 165), (30, 160), (24, 150)]),
'B3': dict(layar=[(148, 600), (165, 560), (205, 555), (212, 505), (478, 503), (486, 555), (520, 566), (547, 600), (542, 655), (530, 692), (512, 706), (195, 706), (192, 690), (165, 690), (150, 655)]),
'B4': dict(tangan=[(716, 706), (715, 690), (700, 640), (718, 615), (740, 560), (765, 547), (784, 556), (775, 582), (764, 612), (800, 610), (814, 640), (810, 682), (790, 706)]),
'B5': dict(tangan=[(1018, 618), (1040, 570), (1180, 490), (1250, 468), (1277, 500), (1264, 532), (1230, 552), (1190, 556), (1110, 622), (1042, 695), (1034, 695)]),
'B8': dict(bayu=[(1290, 1006), (1300, 996), (1342, 980), (1340, 930), (1360, 880), (1363, 842), (1390, 800), (1450, 778), (1514, 784), (1514, 1006)], sekar=[(952, 1006), (978, 790), (1000, 772), (1070, 785), (1108, 825), (1112, 862), (1152, 900), (1180, 960), (1184, 1006)]),
}
LAIN = {k: dict(celah=6, garis=3) for k in BENTUK}
MALAM = tambal.malam(); PAGI = tambal.pagi()
def latar_landasan(k, L, asli, panel, tepi):
    """landasan malam tanpa lampu: warnanya diambil dari baris gambar aslinya. M9 = langit hitam saja"""
    c = asli.copy(); yy, xx = np.mgrid[0:1024, 0:1536] // 2 * 2; baris = np.median(asli[:, 420:660].astype(float), 1); baris = cv2.GaussianBlur(baris[:, None], (0, 0), 14)[:, 0]; baris[348:] = baris[330] * .8 if k == 'M0' else baris[200]
    if k == 'M9': baris[:] = baris[200]
    c[panel | tepi] = (baris[yy] * (1 + .05 * (((xx + yy) // 2) % 2))[..., None])[panel | tepi].clip(0, 255); return {'latar': simpan(L, f'{k}-L-latar', c, panel | tepi, 0)}
def latar_panel(k, L, asli, panel, tepi):
    """panel instrumen: hanya kedua jarumnya yang bergerak, angka di dial tetap. Tangan dan senter dipotong, dial di baliknya diisi mulus"""
    f = asli.astype(int); terang = (f[..., 1] > 120) & (f[..., 0] > 95); j1 = lp.gemuk(lp.poli(UK, [(634, 684), (644, 690), (614, 738), (578, 786), (562, 808), (552, 802), (570, 776), (598, 736)]) & terang, 1); j2 = lp.gemuk(lp.poli(UK, [(716, 729), (757, 729), (757, 745), (716, 745)]) & terang, 1); hijau = panel & (f[..., 1] < 95) & (f[..., 1] > f[..., 0] * 1.15) & (f[..., 1] > f[..., 2])
    t = lp.potong(asli, lp.poli(UK, [(600, 850), (622, 805), (660, 798), (722, 830), (790, 820), (900, 868), (990, 836), (945, 1003), (905, 1003), (903, 980), (832, 975), (832, 1000), (800, 1002), (712, 972), (700, 942), (680, 932), (640, 917), (605, 902)]), panel, garis=3); t &= ~lp.gemuk(lp.poli(UK, [(657, 780), (720, 780), (720, 813), (690, 813), (657, 800)]) & (f[..., 1] > f[..., 0] * 1.1) & (f[..., 1] > 60), 1); c = halus(asli, lp.gemuk(j1 | j2, 2), hijau, 2); dial = lp.poli(UK, lp.elips(596, 742, 74, 118)); lub = lp.gemuk(t, 5) & panel
    c = halus(c, lub & dial, hijau & dial & ~lub, 3); c = halus(c, lub & ~dial, panel & ~lub & ~lp.gemuk(dial, 4) & (f.sum(2) < 260) & (f[..., 1] < f[..., 2]), 4)
    # tepi dial yang tertutup senter diteruskan: lengkung halus yang menyambung garis jingga di kiri dan tepi hijau di kanan, warna menurut jaraknya dari lengkung itu
    from scipy.interpolate import splprep, splev
    tk, _ = splprep(np.array([(527, 690), (527, 735), (534, 765), (548, 798), (569, 832), (587, 847), (602, 857), (618, 864), (633, 864), (647, 857), (659, 842), (669, 818), (678, 790), (687, 745), (688, 700), (678, 650), (652, 608), (605, 592), (562, 614), (537, 650), (527, 690)], float).T, s=3, per=True); g = np.zeros(UK, np.uint8); cv2.fillPoly(g, [np.stack(splev(np.linspace(0, 1, 400), tk), 1).round().astype(np.int32)], 1)
    jr = np.where(g > 0, -cv2.distanceTransform(g, cv2.DIST_L2, 5), cv2.distanceTransform(1 - g, cv2.DIST_L2, 5)); yy, xx = np.mgrid[0:1024, 0:1536] // 2 * 2; kanan = xx > 640
    dalam = lub & (jr < -7); c = halus(c, dalam, hijau & dial & ~lub, 3); luar = lub & (jr >= 18); c = halus(c, luar, panel & ~lub & (jr > 20) & (jr < 60) & (yy > 760) & (f.sum(2) < 260) & (f[..., 1] < f[..., 2]), 4)
    for a_, b_, w in ((-7, -1, (19, 14, 43)), (-1, 1.5, (165, 119, 80)), (1.5, 18, (82, 54, 80)), (18, 28, (18, 12, 44))): c[lub & (jr >= a_) & (jr < b_)] = w
    r = lub & (jr >= 2) & (jr < 18) & ((xx // 2 + yy // 2) % 2 == 0); c[r] = (76, 50, 76); c[lub & (jr >= -2) & (jr < 2.5) & kanan] = (60, 42, 66); c[lub & (jr >= -11) & (jr < -5) & kanan & (yy < 836)] = (110, 205, 46)
    return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), 'jarum1': simpan(L, f'{k}-L-jarum1', asli, j1), 'jarum2': simpan(L, f'{k}-L-jarum2', asli, j2), 'tangan': simpan(L, f'{k}-L-tangan', *lp.tumbuh(asli, t, lp.gemuk(t, 40) & ~panel & lp.poli(UK, [(930, 800), (1040, 800), (1040, 1020), (930, 1020)])))}
def latar_pintu(k, L, asli, panel, tepi):
    """lantai dan celah pintu punya dua keadaan: terang (lapisan sinar) dan gelap dengan tekstur papan yang sama. Kaki dan pintu dipotong utuh"""
    f = asli.astype(int); lantai = lp.poli(UK, [(24, 1006), (24, 992), (322, 936), (354, 943), (366, 962), (470, 975), (460, 1006)]) & panel; celah = lp.poli(UK, [(298, 728), (356, 728), (354, 947), (316, 945)]) & panel
    kaki = lp.potong(asli, lp.poli(UK, [(190, 728), (285, 728), (304, 780), (329, 805), (345, 792), (366, 765), (398, 768), (402, 795), (378, 872), (352, 866), (338, 838), (300, 842), (232, 802), (185, 748)]), panel, garis=4, lebih=1); nyala = lp.poli(UK, [(320, 728), (352, 728), (357, 794), (343, 801), (331, 790), (316, 766)]) & (f[..., 0] > 225) & (f[..., 1] > 165) & (f[..., 2] < 175) | lp.poli(UK, [(334, 776), (362, 766), (367, 784), (352, 806), (338, 806)]) & (f[..., 0] > 190) & (f[..., 1] > 110) & (f[..., 2] < 150); kaki &= ~lp.gemuk(nyala, 1)
    pintu = lp.poli(UK, [(351, 728), (524, 728), (464, 966), (350, 946)]) & panel; c = redup(asli, celah, (54, 38, 58), 5); c = redup(c, lantai & ~lp.poli(UK, [(24, 900), (166, 900), (166, 950), (24, 1000)]), (62, 42, 58), 9)
    lub = lp.gemuk(kaki, 7) & panel; dinding = panel & ~lub & ~pintu & lp.poli(UK, [(170, 728), (360, 728), (360, 940), (236, 940), (225, 800), (170, 790)]) & (c.astype(int).sum(2) < 330); c = halus(c, lub, dinding, 5)
    d = halus(asli, lp.gemuk(kaki, 6) & pintu, pintu & ~lp.gemuk(kaki, 7), 4); s = halus(asli, lp.gemuk(kaki, 5) & celah, celah & ~lp.gemuk(kaki, 6), 2); lebar = lp.poli(UK, [(346, 728), (412, 728), (410, 957), (344, 946)]); yy, xx = np.nonzero(lp.gemuk(kaki, 6) & celah); s[yy, xx] = asli[np.minimum(yy + 66, 930), xx]; yy, xx = np.nonzero(lebar); s[yy, xx] = np.clip(np.array((255, 236, 158)) + (((xx // 2 + yy // 2) % 2) * 6 - 3)[:, None] + (xx > 400)[:, None] * np.array((-6, -20, -26)), 0, 255); ambang = lebar & (np.mgrid[0:1024, 0:1536][0] > 942 + (np.mgrid[0:1024, 0:1536][1] - 344) * .17); s[ambang] = (255, 214, 120); a = (lantai | lp.gemuk(celah, 4) | lebar) & panel & ~lp.poli(UK, [(24, 900), (166, 900), (166, 950), (24, 1000)])
    return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), 'sinar': simpan(L, f'{k}-L-sinar', s, a & (~pintu | lebar), 0), 'pintu': simpan(L, f'{k}-L-pintu', *lp.tumbuh(d, pintu, lp.gemuk(pintu, 16) & ~panel)), 'kaki': simpan(L, f'{k}-L-kaki', *lp.tumbuh(asli, kaki, lp.gemuk(kaki, 16) & ~panel & (np.mgrid[0:1024, 0:1536][0] < 736)))}
def latar_jendela(k, L, asli, panel, tepi):
    """jendela berkabut, mobil dinas utuh sebagai lapisan sendiri, dan dua kepala di depannya. Moncong mobil yang tertutup topi Bayu dibuat dari cermin bagian belakangnya"""
    t = {n: lp.potong(asli, lp.poli(UK, P[k][n]), panel, garis=8) for n in P[k]}; mobil = lp.poli(UK, [(1139, 881), (1136, 862), (1143, 845), (1199, 837), (1223, 812), (1318, 812), (1356, 835), (1386, 842), (1386, 896), (1376, 902), (1336, 904), (1328, 896), (1230, 896), (1224, 903), (1194, 903), (1186, 892), (1152, 886)])
    a = asli.copy(); m = mobil.copy(); m[:, 1351:] = False; x = np.arange(1351, 1424); a[:, x] = asli[:, 2 * 1205 - x + 145]; m[:, x] = mobil[:, 2 * 1205 - x + 145]; f = a.astype(int); merah = m & (np.arange(1536)[None] > 1400) & (f[..., 0] - f[..., 1] > 78) & (np.arange(1024)[:, None] < 872); a[merah] = (246, 214, 158); m = lp.kurus(m, 1); 
    im = a[::2, ::2].copy(); cv2.fillPoly(im, [np.array([(576, 444), (700, 444), (698, 451), (578, 451)], np.int32)], (62, 36, 54))  # kolong mobil dan dua roda yang tadinya memudar di kabut
    for x in (604, 676): cv2.circle(im, (x, 443), 9, (40, 26, 50), -1); cv2.circle(im, (x, 443), 5, (150, 112, 112), -1); cv2.circle(im, (x, 443), 3, (84, 58, 74), -1); cv2.circle(im, (x, 443), 1, (190, 150, 132), -1)
    im = im.repeat(2, 0).repeat(2, 1); roda = lp.poli(UK, [(1152, 886), (1400, 886), (1396, 902), (1156, 902)], lp.elips(1209, 887, 19), lp.elips(1353, 887, 19)); a[roda] = im[roda]; tetap_ = a.copy()
    v = a.astype(np.float32); u = np.clip((v.sum(2) - 260) / 260, 0, 1)[..., None]; v = (v * np.array([.36, .34, .52]) + (6, 2, 20)) * (1 - u) + v * .97 * u; a[m] = v[m]; a[roda] = tetap_[roda]; m = m | roda; teduh = lp.poli(UK, lp.elips(1272, 905, 156, 8)) & ~m; a[teduh] = (92, 56, 62); m = m | teduh
    kepala = np.any(list(t.values()), 0); c = halus(asli, (lp.gemuk(mobil, 7) | lp.gemuk(kepala, 16)) & panel & lp.poli(UK, [(1072, 742), (1448, 742), (1448, 966), (1072, 966)]), panel & ~lp.gemuk(mobil, 8) & ~lp.gemuk(kepala, 17) & lp.poli(UK, [(1072, 742), (1448, 742), (1448, 960), (1072, 960)]), 5)
    kotak = {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), 'mobil': simpan(L, f'{k}-L-mobil', a, m)}
    b = np.array(Image.open(f'{L}/{k}-L-latar.png')); by, bx = np.mgrid[0:b.shape[0], 0:b.shape[1]]; by += kotak['latar'][1]; bx += kotak['latar'][0]; jalan = lp.poli(UK, [(1072, 899), (1448, 899), (1448, 961), (1072, 961)])[by, bx] & (b[..., :3].astype(int).sum(2) > 330); b[jalan, :3] = np.clip(b[jalan, :3] * np.array([.74, .66, .72]), 0, 255); g = jalan & (by < 902); b[g, :3] = (132, 84, 78); Image.fromarray(b).save(f'{L}/{k}-L-latar.png')  # jalan di depan bengkel
    for n in P[k]: kotak[n] = simpan(L, f'{k}-L-{n}', *lp.tumbuh(asli, t[n], lp.gemuk(t[n], 16) & ~panel))
    return kotak
for k, f in dict(M0=latar_landasan, M9=latar_landasan, M4=latar_panel, B6=latar_pintu).items(): LAIN[k] |= dict(latar=f, sendiri=True)
LAIN['B8'] |= dict(latar=latar_jendela)
P['B1'] |= dict(sepatu=[(268, 192), (278, 152), (304, 131), (336, 129), (358, 148), (376, 190), (384, 240), (392, 280), (402, 305), (398, 336), (380, 349), (320, 347), (304, 322), (298, 290), (290, 250), (273, 216)], lengan=[(688, 190), (706, 184), (736, 188), (742, 230), (738, 290), (722, 310), (700, 306), (686, 270)])
LAIN['M1'] |= dict(isi='halus', celah=3, persis=['sinar']); LAIN['M5'] |= dict(isi='halus', tutup=[('lembut', [(1060, 690), (1240, 690), (1240, 900), (1160, 910), (1060, 840)], 3)]); LAIN['B1'] |= dict(isi='halus', celah=5); LAIN['B3'] |= dict(isi='halus', sambung=['layar']); LAIN['B4'] |= dict(isi='halus', celah=2); LAIN['B5'] |= dict(isi='halus', celah=4)
GETAR = lambda k=.8, **o: dict(jenis='gemetar', kuat=k, **o)
PUTAR = lambda kuat, tempo, fase=0: dict(jenis='putar', kuat=kuat, tempo=tempo, fase=fase)
SAPU = [(0, -7), (1.6, -7), (3.2, 3), (4.2, 1), (6.2, -5), (7.6, 0), (9.09, 0)]
def lampu(sisi, t0, T=.95):
    """satu lampu landasan: berpangkal di titik hilang di cakrawala, bergerak lurus, makin dekat makin cepat. Saat dekat ia berekor, jadi terlihat sebagai goresan"""
    X, Y = 472 - 768, 348 - 512; Q = (0, .2, .4, .55, .68, .78, .87, .94, 1); hasil = []
    for ekor, warna, k, kuat in ((0, '#ffab3a', 1.7, .7), (0, '#fff2c8', .5, 1), *[(e * .011, '#ffc566', .42, .85 - .12 * e) for e in range(1, 6)]):
        z = lambda q: np.exp(4.4 * q); mulai = .6 if ekor else 0
        hasil.append(J_('cahaya', x=X, y=Y, jari=3, warna=warna, kunci=[dict(t=0, x=X, y=Y, jari=2, kuat=0), dict(t=round(t0 + ekor + T * mulai + .001, 3), x=X + sisi * 4.6 * z(mulai), y=Y + 1.55 * z(mulai), jari=2, kuat=0)] + [dict(t=round(t0 + ekor + .01 + T * q, 3), x=X + sisi * 4.6 * z(q), y=Y + 1.55 * z(q), jari=k * (2 + .7 * z(q)), kuat=kuat * min(1, .4 + q), lengkung='lurus') for q in Q if q >= mulai] + [dict(t=round(t0 + ekor + T + .05, 3), x=X + sisi * 640, y=Y + 216, jari=k * 60, kuat=0)]))
    return hasil
LAMPU_ = [(244, 371), (710, 371), (298, 377), (642, 377), (330, 380), (604, 380), (356, 383), (576, 382)]
DIAM = [([(100, 60), (600, 60), (600, 120), (100, 120)], None)]  # latar buatan harus punya peta supaya tidak dilewati
SUARA = keras(f'{D}/vo/pembuka.mp3')
def bicara(mulai, lama, kepala, tutup=15):
    """dua daerah kaku: kepala, dan rahang yang ikut kepala tetapi naik menutup saat suaranya reda"""
    t = np.round(np.arange(0, lama + .01, .07), 2); a = {n: np.interp(t, [q['t'] for q in kepala], [q.get(n, 0) for q in kepala]) for n in 'xyr'}; k = np.ones(5) / 5
    for n in a: a[n] = np.convolve(np.pad(a[n], 2, 'edge'), k, 'valid')
    v = np.array([SUARA[min(len(SUARA) - 1, int((mulai + q) * 20))] for q in t]); buka = np.clip((v - .1) * 1.7, 0, 1); buka = np.convolve(np.pad(buka, 1, 'edge'), [.25, .5, .25], 'valid'); g = lambda dy: [dict(t=float(q), x=float(x), y=float(y), r=float(r), lengkung='lurus') for q, x, y, r in zip(t, a['x'], a['y'] + dy, a['r'])]
    return [(WAJAH3, (190, 940), dict(kunci=g(0))), (RAHANG3, (190, 940), dict(kunci=g(-tutup * (1 - buka))))]
WAJAH3 = [(30, 640), (345, 640), (350, 810), (300, 895), (235, 900), (150, 890), (100, 905), (30, 880)]
RAHANG3 = [(243, 802), (262, 806), (286, 815), (298, 806), (323, 798), (320, 832), (302, 872), (284, 888), (244, 886), (222, 862), (220, 836)]
VOT, VOB = f'{D}/vo/penutup.mp3', f'{D}/vo/pembuka.mp3'
H = {
# senter menyapu, lampu landasan berdenyut satu per satu
'M1': [Lt(mundur=(1.0, 1.0), badan=([(206, 172), (268, 188), (268, 232), (206, 222)], (206, 196), dict(kunci=[dict(t=t, r=r) for t, r in SAPU]))), Lp('sinar', 0, piv=(206, 196), kunci=[dict(t=t, r=r) for t, r in SAPU], hidup=[dict(jenis='gemetar', kuat=.25)]), *[J_('cahaya', x=x - 768, y=y - 512, jari=34 - 3 * (i // 2), warna='#ffc04e', kunci=kt((0, dict(kuat=.1)), (2.7 + i * .16, dict(kuat=.1)), (2.95 + i * .16, dict(kuat=.75)), (3.6 + i * .16, dict(kuat=.3)), (9.09, dict(kuat=.3)))) for i, (x, y) in enumerate(LAMPU_)]],
# sabuk disentak dua kali; badan Bayu ikut tersentak
'M2': [Lt(mundur=(1.0, 1.0), badan=[([(930, 335), (1000, 310), (1060, 325), (1140, 300), (1232, 290), (1246, 330), (1190, 380), (1090, 405), (1040, 425), (960, 400)], (1000, 520), dict(kunci=kt((0, dict(x=4, y=-3)), (.75, dict(x=5, y=-4)), (.92, dict(x=-10, y=6, lengkung='jatuh')), (1.35, dict(x=-7, y=4)), (1.75, dict(x=-3, y=1)), (1.9, dict(x=-9, y=5, lengkung='jatuh')), (2.86, dict(x=-7, y=4))))), ([(1205, 85), (1445, 85), (1450, 235), (1400, 262), (1300, 285), (1215, 262)], (1330, 330), dict(kunci=kt((0, dict(r=1.5)), (.85, dict(r=2)), (1.02, dict(r=-7, x=-8, y=4, lengkung='jatuh')), (1.4, dict(r=-2, x=-2)), (1.85, dict(r=-1.5)), (2.0, dict(r=-5, x=-5, y=2, lengkung='jatuh')), (2.5, dict(r=-1, x=-1)), (2.86, dict(r=-1)))))])],
# bicara tegas; cahaya senter naik turun di wajahnya
'M3': [Lt(mundur=(1.0, 1.0), badan=bicara(11.95, 8.2, kt((0, dict(r=0)), (.5, dict(r=2, y=2)), (1.1, dict(r=0)), (2.0, dict(r=1.6, y=2)), (2.6, dict(r=0)), (4.6, dict(r=0)), (5.0, dict(r=-2, x=-3)), (5.6, dict(r=1.2, x=2)), (6.2, dict(r=-.8)), (6.9, dict(r=0)), (8.2, dict(r=0))))), J_('cahaya', x=292 - 768, y=915 - 512, jari=95, kuat=.22, denyut=.35, tempo=.4, warna='#ffbe5c')],
'M3b': [Lt([([(24, 510), (560, 510), (520, 680), (370, 760), (330, 640), (24, 620)], None)], dict(kuat=3, panjang=170, tempo=.1), mundur=(1.0, 1.0), badan=bicara(20.15, 5.08, kt((0, dict(r=0)), (.4, dict(r=0)), (1.3, dict(r=-5, x=-3)), (5.08, dict(r=-5, x=-3))))), J_('cahaya', x=292 - 768, y=915 - 512, jari=95, kuat=.22, denyut=.35, tempo=.4, warna='#ffbe5c')],
# mengetuk kaca dua kali; jarumnya melonjak lalu tenang
'M4': [Lt(mundur=(1.0, 1.0)), Lp('jarum1', 0, piv=(600, 746), kunci=kt((0, dict(r=0)), (1.5, dict(r=0)), (1.58, dict(r=16)), (1.75, dict(r=-10)), (1.95, dict(r=4)), (2.08, dict(r=0)), (2.16, dict(r=18)), (2.36, dict(r=-11)), (2.6, dict(r=5)), (2.9, dict(r=0)), (5.1, dict(r=0)))), Lp('jarum2', 0, piv=(746, 738), kunci=kt((0, dict(r=0)), (1.55, dict(r=0)), (1.65, dict(r=-18)), (1.85, dict(r=9)), (2.15, dict(r=0)), (2.25, dict(r=-18)), (2.5, dict(r=8)), (2.8, dict(r=0)))), *[J_('cahaya', x=x - 768, y=y - 512, jari=r, kuat=.16, denyut=.3, tempo=.5, warna='#7dff5a') for x, y, r in ((602, 747, 90), (735, 737, 55), (815, 757, 38))], Lp('tangan', 0, piv=(1010, 930), kunci=kt((0, dict(x=34, y=14, r=1)), (.9, dict(x=26, y=10, r=1.5)), (1.35, dict(x=30, y=12, r=2)), (1.5, dict(x=0, y=0, r=0, lengkung='jatuh')), (1.72, dict(x=18, y=7, r=1.2)), (1.95, dict(x=20, y=8, r=1.4)), (2.08, dict(x=0, y=0, r=0, lengkung='jatuh')), (2.4, dict(x=14, y=6, r=.8)), (3.2, dict(x=26, y=12, r=1.5)), (5.1, dict(x=26, y=12, r=1.5))))],
# jempol naik, lalu mengangguk
'M5': [Lt(mundur=(1.0, 1.0), badan=([(1218, 565), (1511, 565), (1511, 800), (1440, 830), (1330, 815), (1240, 855), (1238, 715), (1218, 695)], (1400, 900), dict(kunci=kt((0, dict(r=-1)), (.55, dict(r=-1)), (.78, dict(r=3, y=4)), (1.05, dict(r=0, y=0)), (1.63, dict(r=0)))))), Lp('tangan', 0, piv=(1070, 960), kunci=kt((0, dict(y=46, x=-14, r=-12)), (.1, dict(y=46, x=-14, r=-12)), (.38, dict(y=-7, x=2, r=2, lengkung='cepat')), (.55, dict(y=0, x=0, r=0)), (1.63, dict(y=0, x=0, r=0)))), J_('cahaya', x=1390 - 768, y=700 - 512, jari=120, kuat=.12, denyut=.3, tempo=.6, warna='#7dff5a')],
# di dalam gelap itu hanya pantulan panel di kacamata Bayu yang hidup
'M5b': [Lt(mundur=(1.0, 1.0), badan=([(1218, 565), (1511, 565), (1511, 800), (1440, 830), (1330, 815), (1240, 855), (1238, 715), (1218, 695)], (1400, 900), dict(kunci=[dict(t=round(i * 1.15, 2), r=.5 * (-1) ** i, y=1.8 * (i % 2)) for i in range(6)]))), *[J_('cahaya', x=x - 768, y=y - 512, jari=r, warna='#8dff5a', kunci=[dict(t=round(i * .42, 2), kuat=k * (1, .55, .9, .4, 1.1, .7, .95, .5, 1, .6, .9, .5)[i]) for i in range(12)]) for x, y, r, k in ((1383, 690, 34, .42), (1299, 705, 26, .42))]],
'M0': [Lt(DIAM, dict(kuat=.01), mundur=(1.0, 1.0)), *[x for q in range(17) for z in (-1, 1) for x in lampu(z, round(.155 * q, 3))]],
'M9': [Lt(DIAM, dict(kuat=.01), mundur=(1.0, 1.0)), *[J_('cahaya', x=420 - 768, y=262 - 512, jari=j, warna=w, kunci=[dict(t=round(q * 1.15 + d, 2), x=420 - 768 + 8 * q * 1.15, y=262 - 512 - 2 * q, jari=max(3, j * (1 - .1 * q)), kuat=k * v, lengkung='lurus') for q in range(7) for d, v in ((0, 0), (.1, 1), (.5, 1), (.62, 0))]) for j, w, k in ((30, '#ff2a1e', .55), (7, '#ffb09a', 1))]],
# tidur: dadanya naik turun, tangannya menggantung
'B1': [Lt(mundur=(1.0, 1.0), badan=[([(582, 18), (722, 18), (735, 105), (694, 122), (640, 110), (590, 112)], (662, 134), dict(kunci=kt((0, dict(r=-3)), (2.2, dict(r=2)), (3.4, dict(r=4.5)), (3.9, dict(r=3.8)), (5.6, dict(r=1.5)), (7.24, dict(r=4.5))))), ([(588, 122), (690, 126), (688, 186), (640, 214), (586, 190)], (640, 230), dict(kunci=[dict(t=round(i * 1.35, 2), y=-3.2 * (i % 2)) for i in range(7)]))]), Lp('sepatu', 0), Lp('kaki', 0, kunci=kt((0, dict(x=-330)),)), Lp('lengan', 0, piv=(712, 192), hidup=[PUTAR(2.4, .22)])],
# tendangan pelan dua kali; sepatunya tersentak, lalu orangnya
'B1b': [Lt(mundur=(1.0, 1.0), badan=([(582, 18), (722, 18), (735, 105), (694, 122), (640, 110), (590, 112)], (662, 134), dict(kunci=kt((0, dict(r=6, y=2)), (1.05, dict(r=6, y=2)), (1.25, dict(r=3)), (1.6, dict(r=5, y=1)), (2.02, dict(r=5, y=1)), (2.2, dict(r=-9, y=-5, lengkung='cepat')), (2.5, dict(r=-6, y=-3)), (2.9, dict(r=-7, y=-3)), (3.7, dict(r=-7, y=-3)))))), Lp('sepatu', 0, piv=(360, 348), kunci=kt((0, dict(r=0)), (1.0, dict(r=0)), (1.1, dict(r=6)), (1.4, dict(r=-1)), (1.6, dict(r=0)), (1.9, dict(r=0)), (2.0, dict(r=9)), (2.35, dict(r=-2)), (2.6, dict(r=0)), (3.7, dict(r=0)))), Lp('kaki', 0, piv=(110, -120), kunci=kt((0, dict(x=-20, r=4)), (.5, dict(x=22, r=3)), (.85, dict(x=18, r=4.5)), (1.02, dict(x=67, r=-1, lengkung='jatuh')), (1.35, dict(x=34, r=2)), (1.72, dict(x=26, r=5)), (1.92, dict(x=64, r=-1.5, lengkung='jatuh')), (2.3, dict(x=40, r=1)), (2.7, dict(x=20, r=1)), (3.7, dict(x=0, r=1)))), Lp('lengan', 0, piv=(712, 192), kunci=kt((0, dict(r=0)), (2.02, dict(r=0)), (2.25, dict(r=-9)), (2.6, dict(r=3)), (3.0, dict(r=-1)), (3.7, dict(r=0))))],
# kepalanya merosot di kepalan, lalu tersentak
'B2': [Lt([([(1180, 268), (1200, 268), (1200, 270), (1180, 270)], None)], dict(kuat=.01), mundur=(1.0, 1.0), badan=([(884, 34), (1100, 30), (1340, 30), (1412, 100), (1350, 196), (1312, 222), (1295, 262), (1230, 262), (1130, 230), (1085, 190), (1062, 150), (960, 235), (884, 235)], (1270, 340), dict(kunci=kt((0, dict(r=0)), (.4, dict(r=0)), (1.45, dict(r=-2.8, y=2)), (1.65, dict(r=-3.1, y=2)), (1.85, dict(r=1.2, y=-1, lengkung='cepat')), (2.2, dict(r=0)), (2.74, dict(r=0))))))],
# garis datar yang tidak pernah naik: titiknya berjalan terus
'B3': [Lt(mundur=(1.0, 1.0)), Lp('layar', 0), *[J_('cahaya', x=250 - 768, y=597 - 512, jari=j, warna=w, kunci=[z for q in range(4) for z in (dict(t=round(q * 1.6 + .01, 2), x=252 - 768, y=597 - 512, kuat=0), dict(t=round(q * 1.6 + .08, 2), x=257 - 768, y=597 - 512, kuat=k), dict(t=round(q * 1.6 + 1.5, 2), x=450 - 768, y=602 - 512, kuat=k, lengkung='lurus'), dict(t=round(q * 1.6 + 1.58, 2), x=452 - 768, y=602 - 512, kuat=0))]) for j, w, k in ((26, '#8dff4a', .7), (7, '#f2ffd8', 1))]],
# memutar layarnya ke arah kita; menggeleng di "nggak ada isinya"
# Bayu sudah bangun: melihat garis datar itu, kacamatanya masih miring
'B4f': [Lt(mundur=(1.0, 1.0), badan=([(690, 500), (770, 470), (850, 440), (940, 440), (968, 480), (960, 540), (900, 545), (840, 572), (770, 585), (695, 562)], (900, 510), dict(kunci=kt((0, dict(r=-4, y=7)), (.8, dict(r=-4, y=7)), (1.2, dict(r=-2, y=4)), (2.2, dict(r=-4, y=7)))))), Lp('tangan', 0, piv=(760, 760), kunci=kt((0, dict(y=8, r=1)),), hidup=[ay(.8, .3)])],
# satu jari mendorong kacamatanya sampai lurus
'B4': [Lt(mundur=(1.0, 1.0), badan=([(690, 500), (770, 470), (850, 440), (940, 440), (968, 480), (960, 540), (900, 545), (840, 572), (770, 585), (695, 562)], (900, 510), dict(kunci=kt((0, dict(r=-4, y=7)), (.85, dict(r=-4, y=7)), (1.25, dict(r=.8, y=-2)), (1.5, dict(r=0, y=0)), (3.29, dict(r=0, y=0)))))), Lp('tangan', 0, piv=(760, 760), kunci=kt((0, dict(y=8, r=1)), (.75, dict(y=6, r=.6)), (.85, dict(y=6, r=.6)), (1.25, dict(y=-4, r=-.5)), (1.5, dict(y=0, r=0)), (2.0, dict(y=0, r=0)), (2.7, dict(y=4, r=.6)), (3.29, dict(y=4, r=.6))))],
# mengusap mata, lalu matanya bergeser ke pintu
'B5': [Lt(mundur=(1.0, 1.0), badan=[([(1303, 452), (1336, 452), (1336, 492), (1303, 492)], (1318, 470), dict(kunci=kt((0, dict(x=-7, y=3)), (4.5, dict(x=-7, y=3)), (4.72, dict(x=1, y=0, lengkung='cepat')), (8.68, dict(x=0, y=0))))), ([(1205, 632), (1290, 625), (1385, 592), (1392, 690), (1215, 700)], (1372, 588), dict(r=2.4, tempo=.4))]), Lp('tangan', 0, piv=(1020, 700), kunci=[*[dict(t=round(.3 + i * .24, 2), x=(5, 1, -4, 0)[i % 4], y=(0, 5, 1, -4)[i % 4], r=(1, 0, -1, 0)[i % 4]) for i in range(16)], dict(t=4.4, x=0, y=0, r=0), dict(t=8.68, x=0, y=0, r=0)])],
# mendorong pintu dengan kaki sampai garis cahayanya habis
'B6': [Lt(mundur=(1.0, 1.0)), J_('cahaya', x=337 - 768, y=860 - 512, jari=130, warna='#ffd27a', kunci=kt((0, dict(kuat=.45)), (.9, dict(kuat=.45)), (2.3, dict(kuat=.04)), (2.4, dict(kuat=0)))), Lp('sinar', 0, piv=(325, 944), kunci=kt((0, dict(a=1, condong_y=0)), (.9, dict(a=1, condong_y=0)), (1.7, dict(condong_y=52)), (2.3, dict(a=1, condong_y=80)), (2.36, dict(a=0, condong_y=80)), (5.34, dict(a=0, condong_y=80)))), Lp('pintu', 0, piv=(505, 850), kunci=kt((0, dict(s=1, condong_y=47)), (.9, dict(s=1, condong_y=47)), (1.05, dict(s=1.01, condong_y=44)), (1.7, dict(s=1.1, condong_y=30)), (2.3, dict(s=1.26, condong_y=0, lengkung='jatuh')), (2.42, dict(s=1.25, condong_y=0)), (5.34, dict(s=1.25, condong_y=0)))), Lp('kaki', 0, piv=(225, 720), kunci=kt((0, dict(x=10, r=-2)), (.9, dict(x=10, r=-2)), (1.7, dict(x=2, r=0)), (2.3, dict(x=-15, r=2.6, lengkung='jatuh')), (2.42, dict(x=-14, r=2.4)), (5.34, dict(x=-14, r=2.4))))],
# saling mendekat, berbisik
'B7': [Lt(mundur=(1.0, 1.0), badan=[([(545, 728), (690, 728), (715, 790), (722, 880), (690, 1006), (610, 1006), (560, 940), (520, 860)], (560, 1010), dict(kunci=kt((0, dict(r=-1.5, x=-4)), (.7, dict(r=1, x=3)), (1.3, dict(r=.3, x=2)), (2.0, dict(r=1.2, x=4)), (2.6, dict(r=.5, x=3)), (3.66, dict(r=.8, x=3))))), ([(770, 728), (985, 728), (960, 900), (900, 985), (840, 960), (770, 900)], (880, 1010), dict(kunci=kt((0, dict(r=1.5, x=3)), (1.0, dict(r=-.5, x=-2)), (3.66, dict(r=-1, x=-3)))))])],
# mobil datang, berhenti, lalu pergi lagi
'B8': [Lt(mundur=(1.0, 1.0)), Lp('mobil', 0, kunci=kt((0, dict(x=-330, a=1)), (.35, dict(x=-330)), (2.3, dict(x=-22)), (2.55, dict(x=-24)), (3.5, dict(x=-24)), (4.2, dict(x=-8)), (6.2, dict(x=400, a=1)), (6.25, dict(x=400, a=0)), (9.67, dict(x=400, a=0))), hidup=[GETAR(.3)]), Lp('sekar', 0, piv=(1040, 1040), kunci=kt((0, dict(y=5, r=0)), (1.3, dict(y=5, r=0)), (1.9, dict(y=13, r=1.5)), (5.6, dict(y=13, r=1.5)), (6.6, dict(y=2, r=0)), (9.67, dict(y=2, r=3)))), Lp('bayu', 0, piv=(1440, 1040), kunci=kt((0, dict(y=3, r=0)), (1.5, dict(y=3, r=0)), (2.1, dict(y=11, r=-1.5)), (5.8, dict(y=11, r=-1.5)), (6.9, dict(y=2, r=0)), (9.67, dict(y=2, r=-2.5))))],
}
# enam wajah dari CX (tambahan/tambahan-2.png), satu ekspresi satu gambar
def wajah_cx(): return np.array(Image.open(f'{D}/../tambahan/tambahan-2.png').convert('RGB'))
BENTUK |= {'W1': [(21, 19), (507, 19), (507, 501), (21, 501)], 'W2': [(527, 19), (1011, 19), (1011, 501), (527, 501)]}
LAIN |= {'W1': dict(isi='halus'), 'W2': dict(isi='halus')}
RAMBUT_W2 = [([(590, 90), (680, 50), (680, 210), (600, 190)], (700, 110)), ([(870, 70), (920, 100), (915, 210), (870, 200)], (860, 90))]
KEPALA_W2 = [(690, 24), (880, 24), (885, 180), (862, 215), (838, 246), (772, 246), (738, 215), (700, 185)]
KEPALA_W1 = [(50, 60), (372, 60), (372, 290), (300, 335), (165, 335), (50, 325)]
H |= {
# rahangnya terkatup rapat; hanya napas dan cahaya senter yang hidup
'W1': [Lt(mundur=(1.0, 1.0), badan=(KEPALA_W1, (230, 420), dict(kunci=kt((0, dict(r=1.2, y=2)), (.45, dict(r=-.6, y=-1)), (1.05, dict(r=-.8, y=-1)))))), J_('cahaya', x=340 - 768, y=380 - 512, jari=90, kuat=.2, denyut=.35, tempo=.4, warna='#ffbe5c')],
# lelah, matanya setengah tertutup; kepalanya naik turun mengikuti kalimatnya
'W2': [Lt(RAMBUT_W2, tiup(3, -1, 0, .35), mundur=(1.0, 1.0), badan=(KEPALA_W2, (800, 300), dict(kunci=kt((0, dict(r=0)), (.7, dict(r=1.6, y=2)), (1.2, dict(r=0)), (2.0, dict(r=-1.6, y=2)), (2.7, dict(r=.6)), (3.6, dict(r=0)))))), J_('cahaya', x=768 - 768, y=372 - 512, jari=100, kuat=.16, denyut=.4, tempo=.6, warna='#8dff4a')],
'W2b': [Lt(RAMBUT_W2, tiup(3, -1, 0, .35), mundur=(1.0, 1.0), badan=(KEPALA_W2, (800, 300), dict(kunci=kt((0, dict(r=0)), (.35, dict(r=0)), (.65, dict(r=-3, x=-4)), (1.05, dict(r=3, x=4)), (1.45, dict(r=-2.4, x=-3)), (1.85, dict(r=1, x=1)), (2.3, dict(r=0, y=3)), (3.42, dict(r=0, y=4)))))), J_('cahaya', x=768 - 768, y=372 - 512, jari=100, kuat=.16, denyut=.4, tempo=.6, warna='#8dff4a')],
}
WAJAH_ = dict(buka=[('W1', 17.95, 19.0, ('potong', 0), [(0, (264, 210, 474)), (1.05, (264, 210, 470))], [], [(17.95, '"Malam ini kamu terbang sendirian. Tidak ada bulan, tidak ada teman."', '')])],
 tutup=[('W2', 19.71, 23.3, ('potong', 0), [(0, (768, 260, 1.0)), (1.4, (768, 260, 1.0)), (3.59, (768, 175, .78))], [], [(19.71, '"Tadi aku mau lihat rekaman terbangmu, penasaran sama cahaya itu. Tapi kosong.', '')]),
  ('W2b', 27.8, 31.22, ('potong', 0), [(0, (775, 160, .78)), (3.42, (775, 160, .68))], [], [(27.8, 'Semalam penuh, nggak ada isinya."', '')])])
MALAM_ = [
 ('M1', 0, 9.09, ('gelap', .9), [(0, (240, 210, .75)), (2.4, (260, 220, .78)), (4.6, J), (9.09, J)], [], [(0, 'Malam itu tidak ada bulan.', ''), (2.63, 'Yang terlihat cuma lampu landasan, dan ujung senter Mayor Wulan.', '')]),
 ('M2', 9.09, 11.95, ('potong', 0), [(0, J), (2.86, 1.0)], [(.9, .5, .45), (1.88, .35, .35)], [(9.09, 'Ia menarik sabuk Bayu keras-keras, sampai yakin.', '')]),
 ('M3', 11.95, 17.95, ('potong', 0), [(0, (230, 800, 500)), (6.0, (210, 772, 390))], [], [(11.95, '"Malam ini kamu terbang sendirian. Tidak ada bulan, tidak ada teman."', '')]),
 ('M3c', 19.0, 20.15, ('potong', 0), [(0, (210, 772, 388)), (1.15, (212, 774, 400))], [], [(19.0, '"Malam ini kamu terbang sendirian. Tidak ada bulan, tidak ada teman."', '')]),
 ('M3b', 20.15, 25.23, ('potong', 0), [(0, (212, 774, 400)), (.9, (225, 776, 430)), (3.4, (300, 632, 480)), (5.08, (305, 622, 470))], [], [(20.15, '"Bintang juga tidak ada. Sudah dua tahun langit kita tertutup abu gunung."', '')]),
 ('M4', 25.23, 30.34, ('potong', 0), [(0, (760, 780, .9)), (1.4, (690, 810, .8)), (3.0, (690, 800, .8)), (5.11, (700, 750, .9))], [(1.5, .25, .25), (2.08, .25, .25)], [(25.23, '"Kalau ragu, percaya pada instrumenmu, jangan pada matamu."', '')]),
 ('M5', 30.34, 31.97, ('potong', 0), [(0, (1290, 750, 480)), (1.63, (1300, 750, 455))], [], [(30.34, '"Siap, Mayor."', '')]),
 ('M0', 31.97, 35.86, ('potong', 0), [(0, (472, 330, 460)), (3.89, (472, 330, 420))], [(.05, .5, 2.8)], [(31.97, 'Lampu landasan melesat lewat, lalu habis.', '')]),
 ('M9', 35.86, 38.3, ('larut', .3), [(0, (430, 255, 440)), (2.44, (430, 255, 455))], [], [(35.86, 'Hitam di atas, hitam di bawah. Garis cakrawala pun tidak ada.', '')]),
 ('M5b', 38.3, 42.93, ('larut', .5), [(0, (1352, 672, 330)), (4.63, (1346, 668, 270))], [], [(38.3, 'Hitam di atas, hitam di bawah. Garis cakrawala pun tidak ada.', '')], dict(gelap=[dict(t=0, a=.42), dict(t=3.7, a=.42), dict(t=4.6, a=1)])),
]
PAGI_ = [
 ('B1', 0, 7.24, ('gelap', .8), [(0, (600, 128, 470)), (2.6, (600, 128, 460)), (4.2, (640, 122, 400)), (7.24, (640, 121, 380))], [], [(0, 'Paginya, Bayu tertidur di atas tumpukan ban di bengkel. Kacamatanya miring.', '')]),
 ('B2', 7.24, 9.98, ('potong', 0), [(0, J), (2.74, (1190, 170, .9))], [], [(7.24, 'Sekar belum tidur sama sekali.', '')]),
 ('B3', 9.98, 16.01, ('potong', 0), [(0, (353, 597, 330)), (6.03, (353, 597, 280))], [], [(9.98, 'Di layar kecilnya, rekaman terbang semalam cuma garis datar.', '')]),
 ('B1b', 16.01, 19.71, ('potong', 0), [(0, (358, 215, 490)), (1.95, (358, 215, 490)), (2.6, (480, 180, 560)), (3.7, (520, 165, 520))], [(1.0, .2, .25), (1.93, .35, .3)], [(16.01, 'Ia menendang pelan sepatu Bayu supaya bangun.', '')]),
 ('B4f', 23.3, 25.5, ('potong', 0), [(0, J), (2.2, 1.0)], [], [(23.3, '"Tadi aku mau lihat rekaman terbangmu, penasaran sama cahaya itu. Tapi kosong.', '')]),
 ('B3c', 25.5, 27.8, ('potong', 0), [(0, (353, 597, 320)), (2.3, (353, 597, 270))], [], [(25.5, '"Tadi aku mau lihat rekaman terbangmu, penasaran sama cahaya itu. Tapi kosong.', '')]),
 ('B4', 31.22, 34.51, ('potong', 0), [(0, J), (3.29, 1.0)], [], [(31.22, '"Mungkin ikut rusak waktu listriknya mati?"', '')]),
 ('B5', 34.51, 43.19, ('potong', 0), [(0, J), (3.4, J), (5.0, (1290, 480, 380)), (8.68, (1295, 482, 340))], [], [(34.51, 'Sekar melepas kacamatanya dan mengusap mata.', ''), (39.17, 'Ia melihat ke pintu dulu, baru bicara.', '')]),
 ('B6', 43.19, 48.53, ('potong', 0), [(0, J), (3.0, J), (5.34, 1.0)], [(2.32, .5, .4)], [(43.19, '"Aku juga maunya percaya begitu. Tapi ini dihapus, Yu."', '')], dict(gelap=[dict(t=0, a=0), dict(t=.9, a=0), dict(t=2.4, a=.3), dict(t=5.34, a=.3)])),
 ('B7', 48.53, 52.19, ('potong', 0), [(0, J), (3.66, (740, 850, .92))], [], [(48.53, '"Ada orang yang sengaja menghapusnya."', '')]),
 ('B8', 52.19, 61.86, ('larut', .3), [(0, J), (5.0, J), (9.67, (1260, 850, .92))], [], [(52.19, 'Di luar, sebuah mobil dinas berhenti, lalu pergi lagi.', ''), (57.17, 'Siapa yang punya kunci ke ruang rekaman?', '')], dict(gelap=[dict(t=0, a=0), dict(t=8.4, a=0), dict(t=9.6, a=1)])),
]

H['B3c'] = H['B3']; H['M3c'] = [Lt(mundur=(1.0, 1.0), badan=bicara(19.0, 1.15, kt((0, dict(r=-.8)), (.6, dict(r=0)), (1.15, dict(r=0))))), H['M3'][1]]
if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); [os.remove(f'{L}/{k}.json') for k in BENTUK if LAIN[k].get('latar') and os.path.exists(f'{L}/{k}.json')]  # potongan sendiri selalu dibuat ulang
    Image.fromarray(MALAM).save(f'{L}/halaman-malam.png'); Image.fromarray(PAGI).save(f'{L}/halaman-pagi.png'); Image.fromarray(wajah_cx()).save(f'{L}/halaman-wajah.png')
    en = {(m, q['id']): q['en'] for m in ('buka', 'tutup') for p in json.load(open(f'{D}/../../daftar-cutscene.json'))['cutscene'][f'1.4-{m}']['panel'] for q in p['subtitle']}
    for bagian, n, urut in (('buka', 'halaman-malam', MALAM_), ('tutup', 'halaman-pagi', PAGI_)):
        out = sorted(susun(n, urut, L, BENTUK, P, LAIN, H) + susun('halaman-wajah', WAJAH_[bagian], L, BENTUK, P, LAIN, H), key=lambda p: p['mulai'])
        if bagian == 'buka':  # ujung sorot senter memudar, tidak terpotong
            g = Image.open(f'{L}/M1-L-sinar.png'); x = np.array(g); x0, y0 = json.load(open(f'{L}/M1.json'))['kotak']['sinar'][:2]; yy, xx = np.mgrid[0:x.shape[0], 0:x.shape[1]]; d = np.hypot(xx + x0 - 255, yy + y0 - 212); x[..., 3][(d - 120) / 110 > ((xx // 2 * 5 + yy // 2 * 3) % 8 + .5) / 8] = 0; Image.fromarray(x).save(f'{L}/M1-L-sinar.png')
        for p in out:
            for q in p['subtitle']: q['en'] = en[bagian, q['id']]
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/gerak-{bagian}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(bagian, len(out), 'panel,', out[-1]['selesai'], 'detik')
