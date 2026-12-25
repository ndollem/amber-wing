#!/usr/bin/env python3
"""Gerak misi 1.3 di atas halaman manga. Pakai: python3 manga/fase-1/1.3/gerak.py
Hasilnya gerak-buka.json dan gerak-tutup.json. Kode L = halaman langit, P = halaman periksa. Gambarnya sudah melewati manga/gerak/tambal.py. Titik dalam pixel halaman."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import lapis as lp, tambal
from panel import *
from rapi import bicara, halus, polos

J, J2 = 'jauh', 'lebih jauh'
BENTUK = {
'L1': [(27, 27), (543, 27), (478, 298), (27, 306)], 'L2': [(566, 27), (988, 27), (1062, 284), (498, 297)], 'L3': [(1010, 27), (1509, 27), (1509, 273), (1084, 284)], 'L4': [(27, 331), (592, 318), (488, 667), (27, 673)], 'L5': [(614, 318), (1509, 296), (1509, 652), (510, 667)], 'L6': [(27, 697), (531, 692), (499, 770), (479, 850), (454, 1004), (27, 1004)], 'L7': lp.elips(645, 850, 145, 157), 'L8': [(794, 687), (1142, 683), (1104, 1004), (782, 1004), (800, 930), (808, 870), (806, 800)], 'L9': [(1164, 683), (1509, 678), (1509, 1004), (1120, 1004)],
'P1': [(27, 27), (647, 27), (574, 356), (27, 356)], 'P2': [(667, 27), (1077, 27), (994, 356), (594, 356)], 'P3': [(1097, 27), (1509, 27), (1509, 356), (1015, 356)], 'P4': [(27, 380), (560, 378), (493, 669), (27, 672)], 'P5': [(583, 380), (1077, 378), (1008, 667), (515, 670)], 'P6': [(1103, 378), (1509, 377), (1509, 662), (1031, 665)], 'P7': lp.elips(168, 847, 148, 155), 'P8': [(348, 690), (1052, 688), (1112, 1004), (308, 1004)], 'P9': [(1073, 688), (1509, 687), (1509, 1004), (1134, 1004)]}
BENTUK['L0'] = BENTUK['L8']  # panel yang sama, dipotong lain: hanya visornya
P = {
'L4': dict(depan=[(92, 432), (200, 414), (300, 405), (432, 408), (432, 392), (457, 394), (484, 401), (532, 414), (504, 428), (472, 434), (444, 429), (386, 437), (380, 424), (300, 424), (200, 432), (94, 444)], c=[(255, 455), (275, 450), (277, 434), (290, 433), (312, 440), (337, 446), (320, 456), (295, 460), (255, 462)], b=[(209, 463), (203, 452), (203, 437), (219, 437), (242, 445), (272, 453), (252, 467), (226, 470), (209, 469)], a=[(34, 476), (134, 460), (134, 444), (153, 444), (172, 451), (207, 461), (207, 469), (184, 474), (156, 476), (140, 473), (80, 484), (36, 488)]),
'L5': dict(raka=[(548, 580), (575, 470), (612, 362), (672, 346), (636, 264), (684, 262), (738, 334), (712, 270), (748, 270), (788, 333), (855, 338), (905, 366), (945, 408), (970, 448), (1100, 490), (1174, 527), (1100, 536), (885, 536), (870, 542), (850, 534), (720, 530), (700, 548), (645, 548), (602, 574)], bayu=[(1198, 560), (1205, 510), (1232, 488), (1235, 470), (1295, 446), (1330, 302), (1408, 300), (1462, 410), (1508, 398), (1508, 655), (1340, 650), (1250, 635), (1225, 625), (1205, 600)], asap=[[(530, 598), (700, 583), (1200, 546), (1200, 566), (900, 592), (600, 625), (520, 630)], [(640, 664), (800, 630), (1200, 583), (1200, 604), (900, 647), (720, 664)]]),
'L6': dict(tangan=[(118, 985), (122, 930), (130, 890), (150, 868), (180, 870), (180, 848), (205, 842), (262, 850), (262, 880), (275, 900), (272, 935), (255, 945), (235, 940), (232, 985), (215, 1003), (130, 1003)]),
'L9': dict(raka=[(1122, 1003), (1135, 900), (1145, 840), (1210, 800), (1240, 750), (1300, 732), (1360, 742), (1405, 790), (1414, 850), (1400, 905), (1440, 895), (1508, 890), (1508, 1003)]),
'P3': dict(kanan=[(1316, 120), (1360, 118), (1362, 150), (1400, 100), (1455, 62), (1490, 90), (1508, 130), (1508, 300), (1440, 290), (1430, 230), (1398, 170), (1395, 240), (1410, 330), (1385, 352), (1335, 350), (1320, 310)], kiri=[(1072, 238), (1072, 180), (1100, 90), (1150, 42), (1220, 36), (1262, 95), (1258, 110), (1286, 112), (1277, 220), (1270, 310), (1272, 347), (1200, 352), (1180, 330), (1160, 330), (1140, 350), (1088, 347), (1083, 310), (1120, 250), (1135, 150), (1110, 200)]),
}
LAIN = {k: dict(celah=6, garis=3) for k in BENTUK}
def latar_mata(k, L, asli, panel, tepi):
    """kelopak yang turun di balik bentuk matanya sendiri (lihat MATA). Kulitnya diteruskan dari sekeliling mata, garis bekas mata tertutup, dan pantulan visor tetap di atasnya"""
    kotak = {'latar': simpan(L, f'{k}-L-latar', asli, panel, 0)}; f = asli.astype(int); yy, xx = np.mgrid[0:1024, 0:1536] // 2 * 2
    for i, q in enumerate(MATA[k]):
        mata = lp.gemuk(lp.poli(UK, q), 7); kulit = lp.gemuk(mata, 14) & ~mata & (f[..., 0] > 236) & (f[..., 1] > 100) & (f[..., 1] < 150) & (f[..., 2] < 105); c = halus(asli, mata, kulit, 7); ada = mata.any(0); x0, x1 = np.nonzero(ada)[0][[0, -1]]; y0 = np.nonzero(mata.any(1))[0][0]
        bw = np.where(ada, 1023 - mata[::-1].argmax(0), 0).astype(np.float32); ya = np.arange(x0, x1 + 1); u = (ya - x0) / (x1 - x0); h = bw[x0:x1 + 1].max() - y0; t = np.zeros(1536, np.float32)
        if k == 'L2': t[x0:x1 + 1] = cv2.GaussianBlur(bw[None, x0:x1 + 1], (0, 0), 7, borderType=cv2.BORDER_REPLICATE)[0] - 9
        else: t[x0:x1 + 1] = np.interp(u, [0, 1], [bw[x0 + 8], bw[x1 - 8]]) - h * .28 * np.sin(np.pi * u) - 6  # menyipit: tepinya melengkung ke atas mengikuti iris
        m = (xx >= x0) & (xx <= x1) & (yy >= y0 - 80) & (yy <= t[None]); c[(m if k == 'L2' else ~mata & m)] = np.median(asli[kulit], 0); g = m & (yy > t - 16) & ((xx // 2 + yy // 2) % 2 == 0); c[g] = c[g] * .9; g = m & (yy > t - 5); c[g] = (34, 22, 44); lip = m & (np.abs(yy - (t - h * .42 + 6 * np.abs(2 * (xx - x0) / (x1 - x0) - 1) ** 2)) < 1.5) & (np.abs(2 * (xx - x0) / (x1 - x0) - 1) < .72); c[lip] = c[lip] * .72
        if k == 'L2': sinar = mata & (f[..., 1] > 214) & (xx < 645); c[sinar] = asli[sinar]
        kotak[f'kelopak{i + 1}'] = simpan(L, f'{k}-L-kelopak{i + 1}', c, m, 2)
        if k == 'L1':  # kelopak bawah ikut naik sedikit
            a = np.zeros(1536, np.float32); a[x0:x1 + 1] = np.interp(u, [0, 1], [bw[x0 + 8], bw[x1 - 8]]) - h * .1 * np.sin(np.pi * u); m = (xx >= x0) & (xx <= x1) & (yy >= a[None]) & (yy <= y0 + h + 40); c = halus(asli, mata, kulit, 7); c[~mata & m] = np.median(asli[kulit], 0); g = m & (yy < a + 4); c[g] = (60, 32, 48); kotak[f'bawah{i + 1}'] = simpan(L, f'{k}-L-bawah{i + 1}', c, m, 2)
    return kotak
VISOR = [(847, 745), (853, 738), (869, 717), (900, 701), (937, 695), (974, 698), (1005, 714), (1023, 738), (1027, 764), (1026, 778), (1010, 777), (989, 762), (953, 753), (911, 754), (879, 765), (858, 775), (848, 757)]
def latar_visor(k, L, asli, panel, tepi):
    """langit di balik visor diteruskan dari langit di sekitarnya saja; helmnya tidak disentuh"""
    v = lp.gemuk(lp.poli(UK, VISOR), 1); f = asli.astype(int); langit = panel & (f[..., 0] > 225) & (f[..., 1] > 95) & (f[..., 2] < 125) & lp.poli(UK, [(800, 690), (1140, 690), (1060, 800), (1030, 800), (1034, 700), (850, 694), (836, 720), (806, 730)]); helm = lp.poli(UK, [(836, 772), (858, 777), (879, 767), (911, 756), (953, 755), (989, 764), (1010, 779), (1030, 784), (1040, 900), (836, 900)])
    return {'latar': simpan(L, f'{k}-L-latar', halus(asli, lp.gemuk(v, 6) & ~helm & panel, langit), panel, 0), 'visor': simpan(L, f'{k}-L-visor', asli, v)}
def latar_jam(k, L, asli, panel, tepi):
    """jam dinding: jarum detiknya lapisan sendiri"""
    f = asli.astype(int); j = lp.poli(UK, [(84, 116), (92, 116), (106, 92), (104, 84), (96, 88)]) & (f[..., 0] - f[..., 1] > 40); return {'latar': simpan(L, f'{k}-L-latar', halus(asli, lp.gemuk(j, 1), lp.gemuk(j, 6) & ~lp.gemuk(j, 2)), panel, 0), 'jarum': simpan(L, f'{k}-L-jarum', asli, j)}
SUDUT = 12.1  # miringnya engsel map di gambar
def latar_meja(k, L, asli, panel, tepi):
    """meja dan kertas kosong tanpa map dan tangan. Map menjadi dua lapisan: isi, dan sampul yang diputar tegak supaya bisa membuka di engselnya"""
    kertas = lp.poli(UK, [(313, 428), (423, 413), (497, 570), (360, 593)]); tangan = lp.gemuk(lp.poli(UK, [(392, 515), (399, 493), (404, 485), (399, 471), (409, 432), (416, 426), (424, 423), (448, 414), (462, 395), (470, 391), (476, 398), (467, 414), (492, 433), (499, 433), (500, 427), (552, 407), (527, 502), (514, 504), (504, 485), (500, 474), (480, 483), (452, 482), (451, 493), (440, 496), (428, 494), (420, 483), (408, 497)]), 1) & panel | lp.poli(UK, [(394, 514), (408, 498), (421, 484), (428, 495), (451, 494), (453, 482), (480, 483), (500, 475), (514, 505), (526, 504), (522, 515), (512, 515), (502, 500), (470, 505), (428, 506), (408, 512)]) & panel  # tangan, pena, manset, dan bayangannya di meja
    sampul = lp.poli(UK, [(33, 458), (40, 454), (164, 433), (170, 440), (205, 603), (199, 608), (48, 634), (42, 628)]); isi = lp.potong(asli, lp.poli(UK, [(166, 434), (285, 408), (308, 438), (320, 500), (344, 590), (262, 604), (268, 637), (190, 652), (150, 668), (146, 640), (207, 608), (203, 600)]), panel & ~sampul, garis=8) | (lp.poli(UK, [(166, 438), (168, 431), (240, 416), (281, 408), (288, 414), (301, 455), (300, 500), (200, 560)]) & ~sampul) | (lp.poli(UK, [(164, 434), (180, 430), (222, 604), (203, 608)]) & ~sampul)
    lub = (lp.gemuk(tangan, 12) | lp.gemuk(sampul | isi, 14) | lp.poli(UK, [(385, 470), (560, 400), (560, 530), (470, 540), (380, 530)], [(340, 440), (356, 600), (300, 625), (270, 640), (150, 676), (28, 664), (28, 430)])) & panel; c = halus(asli, lub & ~kertas, panel & ~kertas & ~lub, 6); c[kertas] = np.median(asli[lp.poli(UK, [(330, 450), (380, 450), (390, 560), (360, 560)])], 0); g = np.zeros(UK, np.uint8); q = lp.poli(UK, [(424, 404), (575, 376), (520, 672), (486, 672), (500, 572)]) & panel & ~kertas; c = halus(c, q, lp.poli(UK, [(330, 390), (420, 384), (424, 402), (335, 416)]) | lp.poli(UK, [(390, 610), (480, 596), (470, 655), (390, 658)]), 8); cv2.polylines(g, [np.array([(313, 428), (423, 413), (497, 570), (360, 593)], np.int32)], True, 1, 2); c[g > 0] = (44, 36, 70)
    R = cv2.getRotationMatrix2D((187, 520), -SUDUT, 1); tegak = cv2.warpAffine(asli, R, (1536, 1024), flags=cv2.INTER_NEAREST); mt = cv2.warpAffine(sampul.astype(np.uint8), R, (1536, 1024), flags=cv2.INTER_NEAREST) > 0
    return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), 'isi': simpan(L, f'{k}-L-isi', asli, isi & ~tangan), 'sampul': simpan(L, f'{k}-L-sampul', tegak, mt), 'tangan': simpan(L, f'{k}-L-tangan', *lp.tumbuh(asli, tangan, lp.gemuk(tangan, 40) & ~panel & lp.poli(UK, [(500, 380), (700, 380), (660, 520), (500, 520)])))}
def latar_saku(k, L, asli, panel, tepi):
    """lengan kanan utuh: tangan, manset, dan lengan bawah satu lapisan yang terangkat dari siku. Bagian bawahnya, yang tadinya terpotong garis panel, dilanjutkan sebagai lengan baju dan pangkal telapak"""
    yy, xx = np.mgrid[0:1024, 0:1536]; f = asli.astype(int); tangan = lp.potong(asli, lp.poli(UK, [(772, 668), (778, 640), (830, 606), (905, 600), (930, 612), (930, 640), (890, 662), (880, 668)]), panel, garis=4, lebih=1)
    lengan = lp.poli(UK, [(580, 668), (592, 652), (612, 642), (650, 638), (692, 647), (730, 647), (757, 642), (766, 638), (784, 638), (796, 652), (800, 668)]) & panel; t = tangan | lengan; lub = (lp.gemuk(tangan, 6) | lp.gemuk(lengan, 3) & (xx > 640)) & panel
    kain = panel & (f[..., 2] > f[..., 0]) & (f.sum(2) > 215) & (f.sum(2) < 330) & lp.poli(UK, [(640, 590), (935, 596), (935, 668), (640, 668)]) & ~lub; c = halus(asli, lub, kain, 6)
    y, x = np.nonzero(lub); zx = 795 - (y - 560) * .25; n = np.ceil((y - 598) / 38).clip(0).astype(int); m = (np.abs(x - zx) < 7) & (n > 0); sy, sx = y - 38 * n, np.round(x + 9.5 * n).astype(int); c[y[m], x[m]] = asli[sy[m], sx[m]]
    a, m = asli.copy(), t.copy(); y0 = 660; baju = (yy >= y0) & (yy < 722) & (xx >= 578) & (xx < 797); cr = asli[(2 * y0 - 1 - yy).clip(0, 1023), xx]; a[baju] = cr[baju]; m |= baju & (yy < 690 + (xx - 578) * .1)
    telapak = lp.poli(UK, [(786, 655), (886, 655), (882, 664), (872, 673), (856, 681), (836, 687), (812, 690), (788, 690)]); isi = telapak & (yy >= y0); w = np.median(asli[lp.poli(UK, [(806, 650), (860, 646), (860, 658), (806, 658)]) & (f[..., 0] > 200)], 0); a[isi] = w; g = isi & ~lp.kurus(telapak, 7) & (yy > 672); a[g] = w * np.array([.88, .8, .84]); tp = telapak & ~lp.kurus(telapak, 2) & (yy > y0 + 2) & (xx > 799); a[tp] = (44, 26, 52); m |= telapak; bawah = m & ~lp.kurus(m, 2) & (yy > 676) & (xx < 797); a[bawah] = (30, 20, 48)
    return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), 'tangan': simpan(L, f'{k}-L-tangan', a, m), 'mulut': mulut_saku(L, asli)}
def latar_cermin(k, L, asli, panel, tepi):
    """ajudan saja yang dipotong; Marsekal dan bingkai jendela tetap utuh seperti gambarnya"""
    t = lp.potong(asli, lp.poli(UK, [(310, 1003), (340, 850), (335, 815), (395, 780), (382, 735), (398, 698), (432, 694), (447, 735), (437, 780), (472, 815), (477, 860), (464, 1003)]), panel, garis=4); return {'latar': simpan(L, f'{k}-L-latar', halus(asli, lp.gemuk(t, 6) & panel, panel & ~lp.gemuk(t, 7) & lp.poli(UK, [(300, 690), (560, 690), (560, 1004), (300, 1004)]), 5), panel, 0), 'ajudan': simpan(L, f'{k}-L-ajudan', *lp.tumbuh(asli, t, lp.gemuk(t, 16) & ~panel))}
KEPALA9 = [(1137, 785), (1137, 745), (1156, 697), (1192, 664), (1240, 646), (1300, 640), (1382, 648), (1410, 672), (1424, 700), (1421, 725), (1427, 760), (1422, 790), (1404, 806), (1392, 836), (1380, 856), (1345, 846), (1312, 868), (1290, 880), (1212, 873), (1190, 873), (1168, 852), (1156, 820), (1152, 800)]
def latar_marsekal(k, L, asli, panel, tepi):
    """latarnya satu warna, jadi kepala dipotong dengan pinggiran latar yang sama: tidak ada tepi yang sobek"""
    w = np.median(asli[lp.poli(UK, [(1440, 700), (1500, 700), (1500, 850), (1440, 850)])], 0); m = lp.gemuk(lp.poli(UK, KEPALA9), 5) & panel & (np.mgrid[0:1024, 0:1536][0] < 846); y = np.mgrid[0:1024, 0:1536][0]; ketat = lp.poli(UK, KEPALA9); muka = lp.gemuk(ketat, 5) & (y >= 700) & panel | ketat & (y < 700) & (asli.astype(int).sum(2) < 640)
    return {'latar': simpan(L, f'{k}-L-latar', polos(asli, m, w), panel, 0), 'muka': simpan(L, f'{k}-L-muka', asli, muka)}
SPION = dict(besar=[(575, 845), (620, 835), (602, 822), (612, 822), (635, 838), (640, 808), (650, 808), (655, 838), (680, 822), (688, 822), (672, 840), (715, 845), (672, 856), (650, 872), (636, 872), (615, 856)], kiri=[(518, 862), (545, 855), (545, 845), (556, 842), (570, 850), (590, 862), (560, 873), (548, 873)], kanan=[(697, 862), (725, 855), (725, 845), (735, 842), (748, 850), (768, 862), (740, 873), (728, 873)])
def latar_spion(k, L, asli, panel, tepi):
    """langit dan matahari di balik tiga siluet diisi dari yang terang saja; tiap siluet satu bentuk utuh tanpa serpih"""
    f = asli.astype(int); yy, xx = np.mgrid[0:1024, 0:1536] // 2 * 2; r = np.hypot(xx - 643, yy - 850); surya = r < 79; kotak, semua = {}, np.zeros(UK, bool)
    for n, q in SPION.items():
        d = lp.gemuk(lp.poli(UK, q), 5) & panel; g = d & (f.sum(2) < 360); lab, _ = lp.nd.label(g, np.ones((3, 3))); u = np.bincount(lab.ravel()); u[0] = 0; g = lp.gemuk(lab == u.argmax(), 1) & d; semua |= d; kotak[n] = simpan(L, f'{k}-L-{n}', asli, g)
    t = lp.gemuk(semua, 2) & panel; terang = panel & ~t & (f[..., 0] > 228) & (f[..., 1] > 90); c = halus(asli, t & ~surya, terang & ~lp.gemuk(surya, 3) & (r < 128)); return kotak | {'latar': simpan(L, f'{k}-L-latar', halus(c, t & surya, terang & surya), panel, 0)}
def blok(a, q, w, m=None, d=lp.poli(UK, [(0, 0), (1536, 0), (1536, 1024), (0, 1024)])):
    """bidang warna rata bertepi pixel 2 x 2"""
    t = np.zeros((512, 768), np.uint8); cv2.fillPoly(t, [np.round(np.array(q, float) / 2).astype(np.int32)], 1); t = (t.repeat(2, 0).repeat(2, 1) > 0) & d; a[t] = w
    if m is not None: m |= t
def garis_(a, q, w, tebal=1): t = np.zeros((512, 768), np.uint8); cv2.polylines(t, [np.round(np.array(q, float) / 2).astype(np.int32)], False, 1, tebal); a[t.repeat(2, 0).repeat(2, 1) > 0] = w
CERMIN = [(133, 71), (533, 71), (533, 201), (133, 201)]
def ruang_periksa():
    """halaman periksa dengan dua pembetulan: cermin memantulkan ruangannya, dan mulut Bayu tidak lagi tertawa saat bercerita hanyut"""
    a = tambal.periksa(); asal = a.copy(); f = asal.astype(int); yy, xx = np.mgrid[0:1024, 0:1536]
    kaca = lp.poli(UK, CERMIN); kaca &= (np.abs(f - np.median(asal[lp.poli(UK, [(420, 120), (520, 120), (520, 190), (420, 190)])], 0)).max(2) < 40) & (f.sum(2) < 330); kaca = lp.kurus(lp.gemuk(kaca, 2), 2); g = a.astype(np.float32)
    def pantul(kasar, pusat, kaki, z, x, y, kuat, kepala=()):
        """tokoh dipantulkan: dibalik kiri kanan, lebih kecil, dan kebiruan seperti kacanya"""
        t = lp.potong(asal, lp.poli(UK, kasar), None, garis=3) | lp.poli(UK, *[lp.elips(*q) for q in kepala]); M = np.float32([[-z, 0, x + z * pusat], [0, z, y - z * kaki]]); b = cv2.warpAffine(asal, M, (1536, 1024), flags=cv2.INTER_NEAREST)[::2, ::2].repeat(2, 0).repeat(2, 1); u = cv2.warpAffine(t.astype(np.uint8), M, (1536, 1024), flags=cv2.INTER_NEAREST)[::2, ::2].repeat(2, 0).repeat(2, 1) > 0; u &= kaca; g[u] = g[u] * (1 - kuat) + (b[u] * np.array([.62, .6, .82]) + (14, 12, 34)) * kuat
    pantul([(232, 125), (245, 100), (262, 100), (276, 116), (276, 140), (284, 200), (288, 262), (276, 272), (278, 300), (284, 310), (250, 312), (246, 266), (238, 262), (242, 205), (228, 180), (236, 150)], 258, 266, .78, 205, 226, .5, [(261, 117, 12, 15)])
    pantul([(326, 160), (330, 142), (344, 134), (358, 142), (362, 165), (374, 190), (376, 225), (384, 232), (368, 238), (366, 285), (322, 285), (320, 236), (308, 232), (316, 225), (320, 190), (328, 170)], 345, 240, .78, 418, 214, .55)
    for x in (214, 344, 474):  # lampu langit-langit
        for i in range(3): blok(g, [(x - 22 + i * 3, 74 + i * 8), (x + 22 - i * 3, 74 + i * 8), (x + 20 - i * 3, 78 + i * 8), (x - 20 + i * 3, 78 + i * 8)], (150 - i * 26, 146 - i * 26, 178 - i * 24), d=kaca)
    a = np.clip(g, 0, 255).astype(np.uint8)
    # mulut kecil yang tertutup, kepalanya sudah menunduk sedikit
    m = lp.gemuk(lp.poli(UK, [(790, 470), (793, 460), (812, 450), (828, 441), (833, 446), (830, 456), (816, 468), (800, 475)]), 4); a = halus(a, m | lp.poli(UK, [(810, 470), (826, 462), (832, 468), (814, 478)]), lp.gemuk(m, 12) & ~lp.gemuk(m, 3) & (f[..., 0] > 225), 5); garis_(a, [(800, 464), (808, 461), (818, 456), (824, 455)], (52, 26, 46)); garis_(a, [(808, 472), (816, 469)], (214, 116, 84))
    return a
def latar_bicara(k, L, asli, panel, tepi):
    """latar utuh dan satu mulut terbuka kecil yang muncul mengikuti suaranya"""
    a, m = asli.copy(), np.zeros(UK, bool); blok(a, [(830, 202), (842, 198), (856, 194), (866, 191), (862, 200), (852, 206), (840, 208)], (46, 22, 44), m); blok(a, [(840, 204), (852, 200), (858, 198), (852, 204), (842, 206)], (170, 62, 68))
    return {'latar': simpan(L, f'{k}-L-latar', asli, panel, 0), 'mulut': simpan(L, f'{k}-L-mulut', a, m)}
def mulut_saku(L, asli):
    a, m = asli.copy(), np.zeros(UK, bool); blok(a, [(800, 464), (810, 460), (820, 455), (826, 456), (822, 464), (812, 470), (804, 471)], (46, 22, 44), m); blok(a, [(806, 467), (816, 462), (818, 464), (810, 469)], (178, 66, 70)); return simpan(L, 'P5-L-mulut', a, m)
LANGIT = tambal.langit(); PERIKSA = ruang_periksa()
MATA = {k: [np.array(q, float) for q in v] for k, v in {'L1': ([(72, 238), (62, 210), (80, 190), (100, 178), (125, 173), (150, 173), (175, 182), (192, 196), (209, 211), (190, 210), (150, 211), (120, 216), (100, 225)], [(304, 200), (318, 180), (340, 156), (360, 142), (385, 134), (410, 135), (430, 145), (446, 162), (452, 175), (444, 190), (420, 186), (395, 184), (360, 189), (330, 196)]),
 'L2': ([(594, 197), (602, 180), (625, 160), (655, 148), (685, 144), (705, 150), (718, 165), (724, 185), (723, 200), (715, 206), (690, 210), (660, 217), (630, 219), (612, 212), (600, 204)], [(821, 195), (826, 178), (840, 165), (858, 158), (880, 161), (900, 172), (918, 190), (928, 210), (927, 222), (915, 234), (900, 236), (880, 228), (855, 217), (822, 212)])}.items()}
KULIT = (249, 126, 79)
for k in ('L1', 'L2'): LAIN[k] |= dict(latar=latar_mata)
GEMBUNG = lambda q: q + (q - q.mean(0)) / np.linalg.norm(q - q.mean(0), axis=1, keepdims=True) * 7
def kedip(k, i, kunci, nm='kelopak', arah=-1):
    q = MATA[k][i]; h = q[:, 1].max() - q[:, 1].min() + 22; return Lp(f'{nm}{i + 1}', 0, buka=[[round(x - 768, 1), round(y - 512, 1)] for x, y in GEMBUNG(q)], kunci=[dict(t=t, y=arah * h * (1 - v)) for t, v in kunci])
def kedipan(*t, dasar=0, lama=.09): return [(0, dasar), *[z for a in t for z in ((a - lama, dasar), (a, 1), (a + .05, 1), (a + .05 + lama * 1.5, dasar))]]

LAIN['L4'] |= dict(isi='halus', celah=6, persis=['depan', 'a', 'b', 'c'], lepas=['depan', 'a', 'b', 'c']); LAIN['L5'] |= dict(isi='halus', celah=7, matahari=(1043, 452, 55, (250, 214, 92)), keluar=[[(632, 332), (632, 256), (692, 255), (754, 262), (792, 332)]], keluar_dari='raka'); LAIN['L6'] |= dict(isi='halus', celah=2); LAIN['L7'] |= dict(isi='halus', garis=3); LAIN['L9'] |= dict(isi='halus'); LAIN['P3'] |= dict(isi='halus', celah=3)
for k, f in dict(L7=latar_spion, L0=latar_visor, P1=latar_jam, P4=latar_meja, P5=latar_saku, P8=latar_cermin, P2=latar_bicara).items(): LAIN[k] |= dict(latar=f, sendiri=True)
P['P9'] = dict(kepala=KEPALA9); LAIN['P9'] |= dict(latar=latar_marsekal, persis=['kepala'], keluar=[[(1150, 692), (1180, 662), (1290, 638), (1400, 648), (1430, 692)]], keluar_dari='kepala')
GETAR = lambda k=.8, **o: dict(jenis='gemetar', kuat=k, **o)
PUTAR = lambda kuat, tempo, fase=0: dict(jenis='putar', kuat=kuat, tempo=tempo, fase=fase)
langkah = lambda x0, x1, t1, n, b=5: [dict(t=round(t1 * i / n, 2), x=x0 + (x1 - x0) * i / n, y=-b * (i % 2)) for i in range(n + 1)]
def kaki(*q, kuat=9, tempo=.55): return [([(x - w, y0), (x + w, y0), (x + w, y1), (x - w, y1)], (x, y0), dict(r=kuat * s, tempo=tempo)) for x, y0, y1, w, s in q]
TALI6 = [([(120, 870), (125, 825), (190, 785), (222, 795), (170, 860)], (218, 782)), ([(395, 780), (430, 790), (478, 890), (430, 900), (398, 845)], (405, 785))]
KEPALA6 = [(205, 740), (240, 692), (400, 692), (430, 740), (425, 830), (385, 850), (300, 860), (235, 840)]
NAPAS6 = lambda lama, tempo, y: [dict(t=round(i * tempo / 2, 2), y=y * (i % 2), r=.4 * (-1) ** i) for i in range(int(lama / tempo * 2) + 2)]
VO = f'{D}/vo/penutup.mp3'
KEPALA5_ = ([(670, 380), (915, 380), (920, 480), (870, 490), (850, 510), (780, 505), (720, 565), (690, 500)], (830, 540), dict(kunci=kt((0, dict(r=-5, y=3)), (1.4, dict(r=-5, y=3)), (2.1, dict(r=-2, y=2)), (3.0, dict(r=0, y=0)), (7.4, dict(r=0, y=0)), (7.7, dict(r=1.5, y=-3)), (7.95, dict(r=0, y=1)), (8.2, dict(r=1.5, y=-3)), (8.45, dict(r=0, y=1)), (8.7, dict(r=1, y=-2)), (9.0, dict(r=0, y=0)), (10.31, dict(r=-2, y=2)))))
KEPALA5 = [Lt([([(720, 570), (740, 470), (790, 470), (770, 570)], (780, 480)), ([(840, 440), (860, 440), (920, 580), (850, 590)], (850, 440))], tiup(3, 1, .1, .4), mundur=(1.0, 1.0), badan=([(670, 380), (915, 380), (920, 480), (870, 490), (850, 510), (780, 505), (720, 565), (690, 500)], (830, 540), dict(kunci=kt((0, dict(r=-5, y=3)), (1.4, dict(r=-5, y=3)), (2.1, dict(r=-2, y=2)), (3.0, dict(r=0, y=0)), (7.4, dict(r=0, y=0)), (7.7, dict(r=1.5, y=-3)), (7.95, dict(r=0, y=1)), (8.2, dict(r=1.5, y=-3)), (8.45, dict(r=0, y=1)), (8.7, dict(r=1, y=-2)), (9.0, dict(r=0, y=0)), (10.31, dict(r=-2, y=2)))))), Lp('mulut', 0, badan=KEPALA5_, kunci=bicara(VO, 38.41, 2.6, 9.9, .2))]
H = {
# satu alis naik, matanya menyipit senang
'L1': [Lt(mundur=(1.0, 1.0), badan=([(300, 70), (330, 60), (420, 60), (470, 110), (440, 120), (340, 115), (300, 155), (285, 145)], (300, 150), dict(kunci=kt((0, dict(y=0, r=0)), (.7, dict(y=0, r=0)), (1.0, dict(y=-7, r=0)), (3.0, dict(y=-7)), (3.4, dict(y=-3)), (4.02, dict(y=-3)))))), kedip('L1', 0, [(0, 0), (1.3, 0), (1.75, .84), (4.02, .9)]), kedip('L1', 0, [(0, 0), (1.35, 0), (1.85, .9), (4.02, .93)], 'bawah', 1), kedip('L1', 1, [(0, 0), (1.3, 0), (1.75, .86), (4.02, .92)]), kedip('L1', 1, [(0, 0), (1.35, 0), (1.85, .88), (4.02, .92)], 'bawah', 1)],
# berkedip terlalu sering, tidak teratur
'L2': [Lt(mundur=(1.0, 1.0), badan=([(610, 80), (740, 70), (745, 110), (700, 128), (610, 128)], (745, 90), dict(kunci=kt((0, dict(y=0)), (.6, dict(y=-4)), (1.6, dict(y=1)), (2.4, dict(y=-4)), (3.5, dict(y=-1)))))), *[kedip('L2', i, kedipan(.45, .8, 1.75, 2.35, 2.62, 3.2)) for i in (0, 1)], J_('titik', x=932, y=158, jatuh=88, tiap=1.7, warna='#fff0dc')],
# tidak berkedip: hanya titik matahari di matanya yang bergeser
'L3': [Lt(mundur=(1.0, 1.0)), *[J_('cahaya', x=x - 768, y=189 - 512, jari=17, warna='#ffe07a', kunci=kt((0, dict(x=x - 768, kuat=.35)), (2.2, dict(x=x - 768 - 3, kuat=.6)), (4.01, dict(x=x - 768 - 5, kuat=.5)))) for x in (1160, 1398)]],
# satu di depan, tiga di belakang yang merapat
'L4': [Lt([([(27, 540), (560, 540), (490, 673), (27, 673)], None)], dict(kuat=1.6, panjang=70, tempo=.35), mundur=(1.0, 1.0)), kilau(40, 540, 500, 650, 34, warna='#ffe9a0'), *[Lp(n, 0, kunci=kt((0, dict(x=-a, y=a * .07)), (4.4, dict(x=-b, y=b * .07)), (8.46, dict(x=22, y=-7) if n == 'depan' else dict(x=(3 - i) * -5, y=0))), hidup=[ay(3.2 - .4 * i, .27 + .07 * i, fase=i * 1.7), ay(2.4, .19 + .05 * i, 'x', i * 2.3), PUTAR(1.1, .23 + .06 * i, i)]) for i, (n, a, b) in enumerate((('a', 60, 46), ('b', 56, 42), ('c', 52, 38), ('depan', 22, 8)))]],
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
'L0': [Lt(mundur=(1.0, 1.0)), Lp('visor', 0, piv=(852, 752), kunci=kt((0, dict(r=0, y=0)), (.06, dict(r=0, y=0)), (.17, dict(r=8, y=8)), (.33, dict(r=1.5, y=78, lengkung='jatuh')), (.6, dict(r=1.5, y=78))))],
'L9': [Lt(mundur=(1.0, 1.0)), garis(1140, 700, 1500, 900, 5, arah=1, lama=.6, kuat=.25), Lp('raka', 0, [([(1405, 895), (1508, 885), (1508, 985), (1405, 975)], (1390, 935))], tiup(9, 1, -.15, .6, kibar=.3), piv=(1310, 1000), kunci=kt((0, dict(y=4)), (.18, dict(y=-1)), (.4, dict(y=0)), (3.5, dict(y=0))), hidup=[ay(1.2, .25)])],

'P1': [Lt([([(222, 175), (262, 170), (292, 262), (262, 272), (236, 266), (236, 200)], (255, 165))], tiup(3, 1, 0, .35), mundur=(1.0, 1.0), badan=[([(322, 236), (375, 236), (375, 294), (322, 294)], (349, 236), dict(r=7, tempo=.5)), ([(222, 90), (292, 90), (292, 270), (286, 322), (240, 322), (222, 270)], (265, 322), dict(kunci=kt((0, dict(r=-1.6)), (1.2, dict(r=-1.6)), (2.2, dict(r=1.8)), (4.4, dict(r=1.8)), (5.4, dict(r=-1)), (6.4, dict(r=.8)), (7.72, dict(r=.8)))))]), Lp('jarum', 0, piv=(103, 89), kunci=[q for i in range(8) for q in (dict(t=round(i + .0, 2), r=12 * i), dict(t=round(i + .85, 2), r=12 * i), dict(t=round(i + .93, 2), r=12 * i + 14, lengkung='cepat'))])],
# menarik kepalanya menjauh dua kali: topinya tidak mau dilepas
'P2': [Lt([([(640, 350), (720, 240), (790, 235), (780, 356)], (770, 230)), ([(915, 180), (935, 200), (1000, 330), (960, 350)], (920, 200))], tiup(4, 1, .1, .4), mundur=(1.0, 1.0), badan=([(640, 27), (985, 27), (1010, 200), (1000, 300), (900, 285), (770, 285), (640, 340), (620, 200)], (830, 330), dict(kunci=kt((0, dict(r=0, x=0)), (1.0, dict(r=0, x=0)), (1.3, dict(r=-4.5, x=-6)), (1.9, dict(r=-3.5, x=-5)), (2.3, dict(r=3.5, x=5)), (2.9, dict(r=2.5, x=4)), (3.5, dict(r=0, x=0)), (7.03, dict(r=0, x=0)))))) ],
'P2b': [Lt([([(640, 350), (720, 240), (790, 235), (780, 356)], (770, 230)), ([(915, 180), (935, 200), (1000, 330), (960, 350)], (920, 200))], tiup(4, 1, .1, .4), mundur=(1.0, 1.0), badan=([(640, 27), (985, 27), (1010, 200), (1000, 300), (900, 285), (770, 285), (640, 340), (620, 200)], (830, 330), dict(kunci=kt((0, dict(x=0, r=0)), (.2, dict(x=-10, r=-1.5)), (.48, dict(x=9, r=1.5)), (.76, dict(x=-8, r=-1.2)), (1.04, dict(x=6, r=1)), (1.35, dict(x=0, r=0)), (2.0, dict(x=0, r=0)), (2.5, dict(x=0, r=3)), (3.44, dict(x=0, r=3)))))), Lp('mulut', 0, badan=([(640, 27), (985, 27), (1010, 200), (1000, 300), (900, 285), (770, 285), (640, 340), (620, 200)], (830, 330), dict(kunci=kt((0, dict(x=0, r=0)), (.2, dict(x=-10, r=-1.5)), (.48, dict(x=9, r=1.5)), (.76, dict(x=-8, r=-1.2)), (1.04, dict(x=6, r=1)), (1.35, dict(x=0, r=0)), (2.0, dict(x=0, r=0)), (2.5, dict(x=0, r=3)), (3.44, dict(x=0, r=3))))), kunci=bicara(VO, 54.53, .1, 3.3, .2))],
# pita ketiga baru datang di "tiga kali"
'P3': [Lt(mundur=(1.0, 1.0)), Lp('kiri', 0, piv=(1060, 300), kunci=kt((0, dict(y=30, r=5)), (.7, dict(y=-3, r=-.6)), (1.1, dict(y=0, r=0)), (5.0, dict(y=0, r=0)), (5.5, dict(y=-3, r=-.5)), (7.81, dict(y=-3, r=-.5))), hidup=[PUTAR(.35, .3)]), Lp('kanan', 0, piv=(1560, 300), kunci=kt((0, dict(x=210, y=20, r=6)), (4.6, dict(x=210, y=20, r=6)), (5.35, dict(x=-6, y=-2, r=-.8)), (5.8, dict(x=0, y=0, r=0)), (7.81, dict(x=0, y=0, r=0))), hidup=[PUTAR(.35, .27, 1)])],
# map jatuh berat di meja, lalu pena turun ke kertas
'P4': [Lt(mundur=(1.0, 1.0)), Lp('isi', 0, badan=([(236, 430), (282, 414), (312, 500), (330, 550), (300, 566), (262, 566)], (250, 500), dict(kunci=kt((0, dict(y=0)), (2.9, dict(y=0)), (3.25, dict(y=-7, r=-2)), (3.7, dict(y=1, r=0)), (3.9, dict(y=0)), (15.85, dict(y=0))))), kunci=kt((0, dict(x=430, y=-66)), (.08, dict(x=430, y=-66)), (.62, dict(x=-7, y=1, lengkung='cepat')), (.8, dict(x=0, y=0)), (15.85, dict(x=0, y=0)))), Lp('sampul', 0, piv=(187, 520), r=-SUDUT, kunci=kt((0, dict(x=430, y=-66, condong_y=180)), (.08, dict(x=430, y=-66, condong_y=180)), (.62, dict(x=-7, y=1, condong_y=180, lengkung='cepat')), (.8, dict(x=0, y=0, condong_y=180)), (.95, dict(x=0, y=0, condong_y=178)), (1.75, dict(x=0, y=0, condong_y=0, lengkung='jatuh')), (15.85, dict(x=0, y=0, condong_y=0)))), Lp('tangan', 0, piv=(600, 470), kunci=kt((0, dict(x=60, y=-14, r=5)), (5.9, dict(x=60, y=-14, r=5)), (6.7, dict(x=-2, y=1, r=-.5)), (7.1, dict(x=0, y=0, r=0)), *[(round(7.4 + i * .34, 2), dict(x=(i % 3) * 5 - 5, y=(i % 2) * 3 - 1, r=0)) for i in range(9)], (10.6, dict(x=0, y=-5, r=1)), (15.85, dict(x=0, y=-5, r=1))), hidup=[GETAR(.25)])],
# tangannya bergerak sendiri ke saku, lalu tertawa kecil
'P5': [*KEPALA5, Lp('tangan', 0, piv=(598, 676), kunci=kt((0, dict(r=0)), (.35, dict(r=0)), (.62, dict(r=1.2)), (1.45, dict(r=-9.2)), (1.75, dict(r=-7.6)), (2.1, dict(r=-8.2)), (10.31, dict(r=-8.2))), hidup=[PUTAR(.25, .28)])],
# mencondong cepat dan sedikit kelewatan
'P6': [Lt(mundur=(1.0, 1.0), badan=[([(1190, 378), (1505, 378), (1505, 650), (1400, 650), (1356, 580), (1290, 572), (1214, 542), (1184, 490), (1185, 440)], (1420, 700), dict(kunci=kt((0, dict(r=3.5, y=-8)), (.5, dict(r=3.5, y=-8)), (.95, dict(r=-1.4, y=5, lengkung='cepat')), (1.3, dict(r=0, y=0)), (2.9, dict(r=0, y=0)), (3.2, dict(r=-1.6, y=3)), (5.8, dict(r=-1.6, y=3))))), ([(1036, 640), (1050, 580), (1085, 540), (1100, 485), (1145, 485), (1172, 555), (1190, 590), (1180, 622), (1120, 640), (1060, 652)], (1090, 700), dict(kunci=kt((0, dict(y=0)), (1.0, dict(y=0)), (1.2, dict(y=4)), (1.6, dict(y=2)), (3.0, dict(y=2)), (3.2, dict(y=5)), (3.6, dict(y=3)), (5.8, dict(y=3)))))])],
# melirik cermin sekejap; kilat di kacamatanya
'P7': [Lt(mundur=(1.0, 1.0), badan=[([(216, 878), (264, 878), (264, 922), (216, 922)], (240, 878), dict(r=7, tempo=.5)), ([(10, 830), (30, 710), (110, 675), (166, 690), (194, 775), (192, 830), (150, 860), (128, 915), (60, 900)], (85, 940), dict(kunci=kt((0, dict(r=-4.5)), (2.3, dict(r=-4.5)), (2.6, dict(r=1, lengkung='cepat')), (2.9, dict(r=0)), (3.55, dict(r=0)), (3.95, dict(r=-4.5)), (5.11, dict(r=-4.5)))))]), J_('cahaya', x=180 - 768, y=803 - 512, jari=34, warna='#ffffff', kunci=kt((0, dict(kuat=0)), (2.55, dict(kuat=0)), (2.7, dict(kuat=.9)), (3.3, dict(kuat=.15)), (3.6, dict(kuat=0))))],
'P8': [Lt(mundur=(1.0, 1.0), badan=[([(680, 854), (710, 854), (710, 880), (680, 880)], (695, 854), dict(r=7, tempo=.5)), ([(800, 698), (890, 698), (890, 734), (864, 750), (840, 750), (824, 736), (802, 728)], (853, 756), dict(kunci=kt((0, dict(r=0)), (2.6, dict(r=0)), (3.3, dict(r=-3)), (5.2, dict(r=-3)), (6.0, dict(r=0)), (6.64, dict(r=0)))))]), Lp('ajudan', 0, hidup=[ay(.8, .22)], kunci=kt((0, dict(x=5)), (3.6, dict(x=5)), (4.4, dict(x=0)), (6.64, dict(x=0))))],
# dagunya terangkat; jarinya meremas kepala tongkat
'P9': [Lt(mundur=(1.0, 1.0), badan=([(1240, 965), (1285, 880), (1440, 868), (1470, 960), (1400, 1003), (1250, 1003)], (1335, 1010), dict(kunci=kt((0, dict(y=0)), (4.3, dict(y=0)), (4.55, dict(y=5)), (5.6, dict(y=4)), (6.47, dict(y=4)))))), Lp('muka', 0, piv=(1215, 890), kunci=kt((0, dict(r=5, y=4)), (.6, dict(r=5, y=4)), (1.7, dict(r=-.8, y=-1)), (2.1, dict(r=0, y=0)), (4.2, dict(r=0, y=0)), (4.6, dict(r=1, y=1)), (5.2, dict(r=0, y=0)), (6.47, dict(r=0, y=0))), hidup=[ay(.8, .2)])],
'P8b': [Lt(mundur=(1.0, 1.0), badan=[([(680, 854), (710, 854), (710, 880), (680, 880)], (695, 854), dict(r=7, tempo=.5)), ([(800, 698), (890, 698), (890, 734), (864, 750), (840, 750), (824, 736), (802, 728)], (853, 756), dict(kunci=kt((0, dict(r=0)), (2.6, dict(r=0)), (3.3, dict(r=-3)), (5.2, dict(r=-3)), (6.0, dict(r=0)), (6.64, dict(r=0)))))]), Lp('ajudan', 0, hidup=[ay(.8, .22)], kunci=kt((0, dict(x=5)), (3.6, dict(x=5)), (4.4, dict(x=0)), (6.64, dict(x=0))))],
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
 ('P3', 14.75, 22.56, ('potong', 0), [(0, (1190, 172, 380)), (4.3, (1188, 176, 366)), (5.4, J), (7.81, J)], [], [(14.75, '"Aneh. Kamu sudah bergerak sebelum alarmnya berbunyi.', ''), (19.35, 'Saya ulang tiga kali, hasilnya sama."', '')]),
 ('P4', 22.56, 38.41, ('larut', .3), [(0, J), (2.6, J), (5.0, (190, 520, .8)), (6.0, (210, 520, .8)), (7.4, J), (15.85, (380, 520, .85))], [(1.75, .35, .35)], [(22.56, 'Dokter membuka sebuah map. Terlalu tebal untuk kadet umur dua puluh tahun.', ''), (28.27, '"Di berkasmu ada catatan lama. Katanya, waktu kecil kamu pernah melihat cincin cahaya?"', '')]),
 ('P5', 38.41, 48.72, ('potong', 0), [(0, J), (3.4, J), (5.6, (800, 500, .85)), (10.31, (795, 480, .78))], [], [(38.41, 'Tangan Bayu bergerak sendiri ke saku dadanya.', ''), (40.99, '"Itu waktu saya hanyut, Dok. Umur saya baru enam tahun.', ''), (45.82, 'Orang bilang saya cuma mengigau."', '')]),
 ('P6', 48.72, 54.53, ('potong', 0), [(0, J), (.6, J), (1.3, 1.0), (5.81, (1290, 480, .85))], [], [(48.72, '"Kalau sekarang? Masih suka kelihatan?"', '')]),
 ('P2b', 54.53, 57.97, ('potong', 0), [(0, (815, 190, .9)), (3.44, (800, 170, .75))], [], [(54.53, '"Nggak pernah lagi, Dok. Memangnya kenapa?"', '')]),
 ('P7', 57.97, 63.08, ('potong', 0), [(0, J), (2.3, J), (5.11, 1.0)], [], [(57.97, 'Dokter tidak menjawab. Ia melirik cermin, sekejap saja.', '')]),
 ('P8', 63.08, 69.72, ('larut', .7), [(0, (690, 800, .72)), (2.6, (700, 805, .75)), (4.6, J), (6.64, J)], [], [(63.08, 'Di balik cermin itu ada ruangan gelap.', ''), (66.08, 'Dan seseorang yang sejak tadi berdiri di sana.', '')]),
 ('P9', 69.72, 76.19, ('potong', 0), [(0, J), (2.2, J), (6.47, (1290, 800, .88))], [], [(69.72, 'Dagunya terangkat. Persis seperti Raka.', ''), (73.86, '"Terus awasi anak ini."', '')]),
 ('P8b', 76.19, 82.12, ('larut', .3), [(0, J), (1.2, J), (5.93, (705, 815, 330))], [], [(76.19, '"Dan jangan sampai dia tahu kenapa dia diterima di sini."', '')], dict(gelap=[dict(t=0, a=0), dict(t=4.3, a=0), dict(t=5.7, a=1)])),
]

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); [os.remove(f'{L}/{k}.json') for k in BENTUK if LAIN[k].get('latar') and os.path.exists(f'{L}/{k}.json')]  # potongan sendiri selalu dibuat ulang
    Image.fromarray(LANGIT).save(f'{L}/halaman-langit.png'); Image.fromarray(PERIKSA).save(f'{L}/halaman-periksa.png')
    en = {(m, q['id']): q['en'] for m in ('buka', 'tutup') for p in json.load(open(f'{D}/../../daftar-cutscene.json'))['cutscene'][f'1.3-{m}']['panel'] for q in p['subtitle']}
    for bagian, n, urut in (('buka', 'halaman-langit', LANGIT_), ('tutup', 'halaman-periksa', PERIKSA_)):
        out = susun(n, urut, L, BENTUK, P, LAIN, H)
        for p in out:
            for q in p['subtitle']: q['en'] = en[bagian, q['id']]
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/gerak-{bagian}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(bagian, len(out), 'panel,', out[-1]['selesai'], 'detik')
