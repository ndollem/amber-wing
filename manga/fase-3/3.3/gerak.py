#!/usr/bin/env python3
"""Gerak cutscene misi 3.3 "Topan". Pakai: python3 manga/fase-3/3.3/gerak.py -> gerak-buka.json (ruang rapat) dan gerak-tutup.json (lorong)
R = halaman rapat, L = halaman lorong. Titik dalam pixel halaman; waktu mulai tiap baris dari vo/waktu-baris.json. petak() = salinan kotak halaman yang sama persis, supaya satu panel bisa punya lebih dari dua gerak badan."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak', D]
import perbaiki
from bantu import *
from shapely.geometry import Polygon
Kuas, L_ = perbaiki.Kuas, f'{D}/lapisan'; NAVY = (22, 20, 46); SUARA = {'R': f'{D}/vo/pembuka.mp3', 'L': f'{D}/vo/penutup.mp3'}
dalam = lambda q, n=5: [(round(x, 1), round(y, 1)) for x, y in Polygon(q).buffer(-n, join_style=2).exterior.coords[:-1]]
BENTUK = {'R1': dalam([(20, 15), (742, 15), (645, 400), (20, 400)]), 'R2': dalam([(757, 15), (1184, 15), (1090, 400), (660, 400)]), 'R3': dalam([(1199, 15), (1520, 15), (1520, 400), (1104, 400)]), 'R4': dalam([(18, 415), (497, 415), (437, 664), (18, 664)]), 'R5': lp.elips(590, 540, 111, 121),
'R6': dalam([(688, 415), (1158, 415), (1101, 665), (676, 665), (695, 625), (711, 585), (718, 540), (717, 500), (706, 450)]), 'R7': dalam([(1173, 415), (1521, 415), (1521, 666), (1117, 666)]), 'R8': dalam([(18, 680), (497, 680), (435, 1005), (18, 1005)]), 'R9': dalam([(513, 680), (772, 680), (712, 1006), (452, 1006)]),
'RA': dalam([(787, 680), (1199, 680), (1147, 1006), (729, 1006)]), 'RB': dalam([(1214, 680), (1520, 680), (1520, 1006), (1161, 1006)]),
'L1': dalam([(18, 15), (533, 15), (462, 334), (18, 330)]), 'L2': dalam([(549, 15), (821, 15), (747, 337), (475, 335)]), 'L3': lp.elips(936, 172, 141, 150), 'L4': dalam([(1045, 15), (1519, 15), (1519, 344), (1037, 342), (1072, 270), (1086, 180), (1080, 110)]), 'L5': dalam([(18, 347), (394, 350), (324, 642), (18, 642)]), 'L6': dalam([(409, 347), (831, 352), (739, 643), (337, 643)]),
'L7': dalam([(846, 353), (1152, 355), (1092, 643), (753, 643)]), 'L8': dalam([(1167, 354), (1519, 357), (1519, 643), (1106, 643)]), 'L9': dalam([(18, 657), (356, 657), (290, 1005), (18, 1005)]), 'LA': dalam([(371, 657), (967, 657), (943, 690), (922, 740), (914, 800), (915, 850), (928, 910), (961, 1005), (306, 1005)]), 'LB': lp.elips(1057, 821, 121, 149), 'LC': dalam([(1209, 657), (1519, 657), (1519, 1005), (1147, 1005), (1182, 900), (1198, 800)])}
P = {}
bahan = lambda n: np.array(Image.open(f'{L_}/{n}.png').convert('RGB'))
def kotak_(x0, y0, x1, y1): m = np.zeros(UK, bool); m[y0:y1, x0:x1] = True; return m
def merem(b, mata):
    """kelopak menutup: bukaan mata dan garis bulu mata atasnya menjadi kulit, lalu satu garis di bawah"""
    ys = [q for m, _, _ in mata for q in m]; K = Kuas(b, (int(min(x for x, _ in ys)) - 8, int(min(y for _, y in ys)) - 8, int(max(x for x, _ in ys)) + 9, int(max(y for _, y in ys)) + 14))
    for m, kulit, g in mata:
        teduh = tuple(int(v * .8) for v in kulit); K.isi(m, kulit); x0, x1 = g[0][0], g[-1][0]; t = max(y for _, y in m) - min(y for _, y in m)
        K.garis([(x, y - t * (.34 + .22 * np.sin(np.pi * (x - x0) / (x1 - x0)))) for x, y in g], teduh, 1.6); K.garis(g, NAVY, 3); [K.garis([(x, y), (x + dx, y + 4)], NAVY, 1.4) for (x, y), dx in ((g[0], -4), (g[1], -2.4), (g[-2], 2.4), (g[-1], 4))]
    K.jadi(); z = np.any([lp.poli(UK, m) for m, _, _ in mata], 0) & (b.astype(int).sum(2) > 230); b[z] = np.clip(b * (1 + 2 * (BUTIR - 1)), 0, 255)[z]; return b
def bibir(b, asli, z, *garis_, s=6):
    """mulut z menjadi kulit berbintik, lalu garis bibirnya digambar: (titik, warna, tebal)"""
    z = lp.poli(UK, z); f = asli.astype(int); w = lp.gemuk(z, 11) & ~lp.gemuk(z, 2) & (f[..., 0] > 195) & (f[..., 0] - f[..., 2] > 70) & (f[..., 1] > 95); b = isi_bintik(b, z, w, s, w); ys, xs = np.nonzero(lp.gemuk(z, 6)); K = Kuas(b, (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)); [K.garis(*g) for g in garis_]; K.jadi(); return b, lp.gemuk(z, 2)
med = lambda a, x0, y0, x1, y1: tuple(int(v) for v in np.median(a[y0:y1, x0:x1].reshape(-1, 3), 0))
# ---------- potongan ruang rapat ----------
def meja_rapat(k, L, asli, panel, tepi): return dasar(k, L, asli, panel, hana=(asli, kotak_(290, 100, 456, 268)), kanan=(asli, kotak_(500, 70, 720, 262)))
def peta_laut(k, L, asli, panel, tepi):
    """laut tanpa kapal, topan yang berputar (18 gambar, makin ke tengah makin jauh), lima kapal, dan lembah yang menggelap"""
    c = bahan('bahan-rapat'); m = potong_beda(asli, c, lp.poli(UK, [(960, 270), (1110, 270), (1110, 398), (960, 398)]), 14, 30); X, Y = XX.astype(np.float32), YY.astype(np.float32); ox, oy, rx, ry = 986., 256., 128., 102.; u, v = (X - ox) / rx, (Y - oy) / ry; rho = np.hypot(u, v); t = {}
    for i in range(18): w = np.radians(3.2 * i) * np.clip(1 - rho, 0, 1) ** .8; q = cv2.remap(c, (ox + rx * (u * np.cos(w) - v * np.sin(w))).astype(np.float32), (oy + ry * (u * np.sin(w) + v * np.cos(w))).astype(np.float32), cv2.INTER_NEAREST); t[f'p{i}'] = (q, (rho < 1) & panel)
    kotak = dasar(k, L, c, panel, **t, kapal=(asli, m)); w = .72 * np.exp(-((XX - 1018) / 88.) ** 2 - ((YY - 98) / 36.) ** 2) * np.clip((rho - 1) / .22, 0, 1); w = np.floor(w * 9 + ((YY // 2 + XX // 2) % 2) * .5) / 9.; a = np.clip(c * (1 - w[..., None]) + c * np.array((.34, .28, .50)) * w[..., None], 0, 255).astype(np.uint8); kotak['gelap'] = simpan(L, f'{k}-L-gelap', a, panel & (YY < 200) & (XX > 850)); return kotak
def layar(k, L, asli, panel, tepi):
    """Solheim potongan sendiri di depan layarnya yang kosong; bingkai bawahnya di depan dia"""
    c = bahan('bahan-rapat'); m = potong_beda(asli, c, panel & kotak_(1150, 45, 1510, 365), 12, 60); m = lp.nd.binary_opening(m, np.ones((2, 2))); m = lp.gemuk(m, 1) & kotak_(1150, 45, 1510, 365); f = c.astype(int).sum(2); bingkai = panel & (YY > 330) & (f < 330); a, m = asli.copy(), m & ~bingkai
    for x in np.nonzero(m.any(0))[0]:  # badannya diteruskan ke balik bingkai bawah; telunjuknya tidak
        y = 1023 - m[::-1, x].argmax()
        if x > 1282 and y > 325: a[y - 1:y + 14, x] = a[y - 2, x]; m[y - 1:y + 14, x] = True
    return dasar(k, L, c, panel, sol=(a, m), diam=bibir(asli.copy(), asli, [(1350, 111), (1362, 109.6), (1377, 114), (1378, 121), (1372, 125), (1358, 122), (1350, 117)], ([(1351.5, 114), (1357, 117.4), (1364, 118.8), (1371, 118.6), (1376.6, 116.6)], (52, 26, 44), 1.8)), bingkai=(c, bingkai))
def melirik(k, L, asli, panel, tepi):
    """kedua bola mata putih utuh, bola hitamnya bergeser di balik kelopak"""
    f = asli.astype(int); E = [[(98, 598), (108, 578), (126, 558), (150, 547), (176, 544), (196, 549), (208, 562), (211, 582), (180, 590), (140, 600), (118, 603)], [(305, 550), (312, 528), (326, 511), (344, 503), (366, 504), (384, 512), (396, 526), (400, 542), (396, 551), (360, 554), (318, 560)]]
    I = [lp.poli(UK, lp.elips(182, 566, 28.5, 27)), lp.poli(UK, lp.elips(370, 525, 25, 26))]; c = asli.copy(); t = {}
    for i, (e, r) in enumerate(zip(E, I)): e = lp.poli(UK, e); r = r & e; putih = e & ~lp.gemuk(r, 2) & (f[..., 0] > 195) & (f[..., 1] > 150); g = lp.gemuk(r, 2) & e; c[g] = isi_bintik(asli, g, putih, 8, putih)[g]; t[f'i{i}'] = (asli, r & ((f.sum(2) < 640) | lp.kurus(r, 3)))
    atas = kotak_(90, 490, 412, 612) & ~lp.poli(UK, E[0]) & ~lp.poli(UK, E[1])
    t['kelopak'] = (asli, atas);  return dasar(k, L, c, panel, **t)
def ke_tepi(a, m, panel, arah, n=24):
    """diteruskan ke luar garis panel, hanya di baris yang memang terpotong garis itu"""
    if arah == 'kiri': b, q = ke_tepi(a[:, ::-1], m[:, ::-1], panel[:, ::-1], 'kanan', n); return b[:, ::-1].copy(), q[:, ::-1].copy()
    b, q = terus(a, m, 'kanan', n)
    for y in np.nonzero(m.any(1))[0]:
        if not panel[y].any() or 1535 - m[y, ::-1].argmax() < 1535 - panel[y, ::-1].argmax() - 5: b[y], q[y] = a[y], m[y]
    return b, q
def menutup(k, L, asli, panel, tepi):
    """tangan dan tutup jam potongan sendiri; tutupnya berputar di engselnya, jaket di baliknya diteruskan dari atas"""
    tangan = potong(asli, [(505, 545), (520, 515), (545, 482), (570, 470), (598, 456), (610, 457), (630, 466), (645, 475), (655, 487), (664, 500), (669, 508), (667, 517), (660, 521), (653, 527), (640, 527), (625, 521), (610, 517), (600, 516), (590, 519), (568, 531), (560, 550), (550, 568), (540, 584), (537, 594), (537, 612), (512, 627), (492, 598), (478, 560), (490, 548)], 3, 3); tutup = (lp.poli(UK, [(560, 566), (564, 548), (572, 530), (590, 517), (612, 516), (640, 526), (668, 522), (669, 532), (664, 541), (650, 546), (640, 543), (610, 549), (585, 558), (562, 568)])) & ~tangan
    c = asli.copy(); g = lp.gemuk(tangan | tutup, 3) & panel & ~((YY > 548 + (668 - XX) * .06) & (XX > 562) & (YY > 545)); top = np.where(g.any(0), g.argmax(0), 0)
    ys, xs = np.nonzero(g); c[ys, xs] = asli[np.maximum(424, top[xs] - 3 - np.minimum(ys - top[xs], 30)), xs]; a, t = ke_tepi(asli, tangan, panel, 'kiri', 26); b = asli.copy(); K = Kuas(b, (552, 536, 676, 584)); T = [(559, 565), (563, 556), (575, 549.6), (592, 546), (615, 545), (640, 547), (657, 552.6), (667, 560), (668.4, 566), (660, 571.4), (640, 576), (613, 578), (585, 576), (566, 571)]; K.isi(T, (160, 136, 144)); K.isi([(560, 566), (580, 569), (613, 571), (645, 569), (668, 563), (668.4, 566), (660, 571.4), (640, 576), (613, 578), (585, 576), (566, 571)], (128, 104, 120)); K.isi([(570, 556), (592, 549), (616, 548), (640, 550.4), (612, 553.6), (586, 556.6)], (218, 198, 194)); K.garis(T[:9], NAVY, 2.2); K.garis([*T[8:], T[0]], NAVY, 2.2); K.jadi(); rapat_ = lp.gemuk(lp.poli(UK, T), 1); z = lp.poli(UK, T) & (b.sum(2) > 250); b[z] = np.clip(b * (1 + 2.4 * (BUTIR - 1)), 0, 255)[z]; mahkota = lp.poli(UK, [(607, 567), (620, 567), (625, 580), (624, 597), (601, 597), (601, 580)])
    sisa = tangan & lp.gemuk(tutup, 14) & lp.poli(UK, [(566, 560), (568, 526), (590, 510), (640, 516), (668, 520), (650, 540)]); w = np.clip(np.array((120, 100, 116)) * BUTIR, 0, 255); d1 = asli.copy(); d1[sisa] = w[sisa]; return dasar(k, L, c, panel, tutup=(d1, tutup | sisa), rapat=(b, rapat_), mahkota=(asli, mahkota), tangan=(a, t))
def zainab6(k, L, asli, panel, tepi): return dasar(k, L, asli, panel, diam=bibir(asli.copy(), asli, [(944, 526), (953, 523), (967, 525.6), (977, 531), (977, 540), (969, 543), (952, 537), (944, 532)], ([(948, 530.6), (955, 531.6), (962, 533.4), (969, 536), (974, 537)], (52, 26, 40), 2)), jari=(asli, kotak_(735, 606, 990, 664)))
def hana7(k, L, asli, panel, tepi):
    """mulut tertutup di latar, mulut terbukanya potongan sendiri; keringat dan kelopak juga"""
    c = asli.copy(); mulut = lp.poli(UK, [(1334, 538), (1368, 538), (1368, 556), (1334, 556)]); kulit = lp.gemuk(mulut, 10) & ~lp.gemuk(mulut, 1) & (asli[..., 0] > 200) & (YY < 566); c[mulut] = isi_bintik(asli, mulut, kulit, 6, kulit)[mulut]; K = Kuas(c, (1330, 534, 1372, 562)); K.garis([(1341, 548.6), (1346, 547.6), (1351.5, 548.4), (1357, 547.6), (1362, 548.6)], (52, 30, 50), 2.2); K.jadi(); air = lp.poli(UK, [(1302, 521), (1307, 521), (1311, 536), (1309, 542), (1302, 542), (1300, 536)]); g = lp.gemuk(air, 1); c[g] = isi_bintik(c, g, lp.gemuk(air, 8) & ~lp.gemuk(air, 2) & (asli[..., 0] > 200), 5)[g]; k_ = med(asli, 1330, 500, 1345, 520)
    b = merem(c.copy(), [([(1290, 482), (1300, 478), (1326, 479), (1332, 490), (1328, 496), (1296, 495)], k_, [(1292, 489), (1304, 494), (1318, 495), (1331, 491)]), ([(1366, 491), (1372, 480), (1396, 478), (1406, 484), (1402, 495), (1370, 496)], k_, [(1367, 491), (1380, 495), (1394, 494), (1405, 488)])]); return dasar(k, L, c, panel, bicara=(asli, mulut), air=(asli, potong_beda(asli, c, lp.gemuk(air, 1), 14, 3)), kedip=(b, kotak_(1286, 474, 1412, 500)))
def bangkit(k, L, asli, panel, tepi): return dasar(k, L, asli, panel, bayu=(asli, kotak_(356, 742, 482, 880)))
def pamit(k, L, asli, panel, tepi):
    """kedua lengan bawah Cole berayun dari sikunya"""
    ki = potong(asli, [(491, 799), (507, 799), (511, 784), (515, 784), (521, 793), (533, 803), (535, 813), (548, 829), (545, 833), (533, 841), (529, 850), (523, 817), (501, 815), (491, 803)], 2, 3); ka = potong(asli, [(640, 847), (642, 841), (657, 829), (671, 823), (693, 809), (694, 801), (711, 784), (716, 786), (714, 797), (735, 795), (737, 801), (719, 819), (703, 821), (681, 855), (657, 865), (647, 864), (640, 856)], 2, 3); badan = lp.poli(UK, [(530, 838), (548, 830), (560, 800), (580, 770), (660, 765), (672, 822), (640, 846), (640, 866), (656, 868), (650, 900), (570, 900), (530, 876)]); c = asli.copy()
    for m, y0, miring in ((ki, 750, .174), (ka, 752, 0)):  # daun pintu dan kusennya diteruskan dari atas menurut miringnya
        g = lp.gemuk(m, 4) & panel & ~badan; ys, xs = np.nonzero(g); sy = y0 + ys % 24; c[ys, xs] = asli[sy, (xs + (ys - sy) * miring).astype(int)]; q = lp.gemuk(m, 6) & lp.gemuk(badan, 2) & ~g & (asli.min(2) > 160) & (asli[..., 1] > 185) & (YY > 826); c[q] = NAVY
    return dasar(k, L, c, panel, diam=bibir(asli.copy(), asli, [(636, 741.6), (641, 740.6), (651, 743.6), (652, 745), (652, 751), (648, 754), (640, 752), (636, 748)], ([(639, 746.4), (645, 748.4), (652.4, 748)], (44, 24, 40), 1.6), s=4), ki=(asli, ki), ka=(asli, ka))
def kosong(k, L, asli, panel, tepi):
    """empat lampu, masing-masing punya gambar padamnya sendiri"""
    a = asli.astype(np.float32); low = cv2.GaussianBlur(a, (0, 0), 7); dinding = np.median(asli[745:765, 830:846].reshape(-1, 3), 0); t = {}
    for i, (x, y, w) in enumerate(((888, 737, 24), (945, 727, 21), (989, 719, 18), (1025, 714, 16))):
        z = lp.poli(UK, [(x - w, y - 4), (x + w, y - 4), (x + w, y + 5), (x + w * .72, y + 66), (x - w * .72, y + 66), (x - w, y + 5)]) & panel; b = np.clip(a * np.clip(dinding / np.maximum(low, 1), .25, 1), 0, 255); bohlam = z & (asli[..., 0] > 190) & (YY < y + 8); b[lp.gemuk(bohlam, 1)] = (78, 58, 74); lunak = np.clip(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 3) * 1.6, 0, 1)[..., None]; t[f'm{i}'] = (np.clip(a * (1 - lunak) + b * lunak, 0, 255).astype(np.uint8), lp.gemuk(z, 5) & (YY < 770) & panel)
    return dasar(k, L, asli, panel, **t)
TELAPAK = [(1230, 920), (1230, 895), (1240, 880), (1238, 868), (1230, 860), (1230, 835), (1238, 822), (1256, 818), (1268, 826), (1262, 856), (1260, 868), (1276, 860), (1296, 850), (1300, 828), (1308, 806), (1314, 786), (1320, 768), (1334, 754), (1350, 754), (1354, 764), (1348, 784), (1336, 800), (1332, 822), (1354, 822), (1358, 806), (1372, 782), (1382, 760), (1396, 746), (1410, 746), (1415, 756), (1406, 774), (1388, 796), (1374, 822), (1384, 830), (1400, 828), (1402, 812), (1420, 794), (1432, 770), (1446, 760), (1460, 764), (1460, 776), (1440, 800), (1420, 822), (1410, 842), (1424, 856), (1438, 854), (1446, 842), (1468, 826), (1484, 812), (1500, 814), (1502, 828), (1490, 844), (1464, 862), (1438, 884), (1414, 914), (1392, 942), (1382, 956), (1360, 966), (1344, 976), (1310, 972), (1292, 964), (1274, 950), (1250, 948), (1238, 938)]
def menguap(k, L, asli, panel, tepi):
    """bekas telapak tangan menyusut dari tepinya, enam belas tahap berbutir: titik air dulu, lalu jari, lalu telapaknya"""
    f = asli.astype(int); q = lp.gemuk(lp.poli(UK, TELAPAK), 7); meja_ = panel & (YY > 762 - (XX - 1200) * .13); titik = meja_ & (f.min(2) > np.array(cv2.GaussianBlur(asli.astype(np.float32), (0, 0), 6)).min(2) + 26) & (YY < 985) & (YY > 770) & ~((XX > 1430) & (YY > 930)); titik = lp.gemuk(titik & ~q, 5) & ~lp.gemuk(kotak_(1335, 976, 1345, 1006), 1); noda = lp.gemuk(q, 16) & (f.sum(2) < cv2.GaussianBlur(asli.astype(np.float32), (0, 0), 5).sum(2) - 50); g = (q | titik | lp.gemuk(noda, 2)) & meja_; c = isi_bintik(asli, g, meja_ & ~lp.gemuk(g, 2), 16); m = potong_beda(asli, c, g, 9, 5); r = np.random.default_rng(4); n = np.repeat(np.repeat(cv2.GaussianBlur(r.random((512, 768)).astype(np.float32), (0, 0), 2.2), 2, 0), 2, 1); n = (n - n[g].min()) / np.ptp(n[g]); d = cv2.distanceTransform(lp.kurus(q, 5).astype(np.uint8), cv2.DIST_L2, 5) / 46.; v = np.where(lp.kurus(q, 5), .10 + np.clip(d, 0, 1) ** .8 * .66 + n * .24, .02 + n * .2); z = lp.kurus(q, 5) & m; u = np.sort(v[z]); v[z] = .12 + .88 * np.searchsorted(u, v[z]) / len(u); v = np.clip(v, 0, .999); t = {f'u{i}': (asli, m & ((v > i / 16.) if i else True)) for i in range(16)}; return dasar(k, L, c, panel, **t)
# ---------- potongan lorong ----------
def gelapkan(asli, m, kunci, sisa=.22, kuat=1.):
    """garis cahaya dan pantulannya diredupkan ke warna lantai: hanya bagian yang terang yang berubah, jadi tidak ada tepi tempelan"""
    f = asli.astype(float); d = np.array(kunci, float); t = np.clip((f[..., 0] - d[0] - 8) / 40., 0, 1) * m * kuat; return np.clip(f + t[..., None] * (1 - sisa) * (d - f), 0, 255).astype(np.uint8)
def lorong1(k, L, asli, panel, tepi):
    """tetes air, riaknya, dan bayangan kaki yang lewat di balik pintu"""
    c = asli.copy(); air = lp.poli(UK, [(161, 77), (165, 76), (169, 86), (174, 95), (173, 104), (167, 108), (161, 105), (157, 97), (159, 87)]); g = lp.gemuk(air, 3); c[g] = isi_bintik(asli, g, lp.gemuk(air, 12) & ~lp.gemuk(air, 4), 6)[g]; f = asli.astype(int); riak = lp.poli(UK, lp.elips(167, 293, 49, 9)) & ((f.sum(2) < 170) | (f[..., 0] > 200)); s = lp.poli(UK, [(280, 248), (320, 248), (320, 328), (278, 328)]) | lp.poli(UK, [(460, 252), (478, 252), (474, 272), (460, 272)]); return dasar(k, L, c, panel, air=(asli, lp.gemuk(air, 1)), riak=(asli, riak), gelap=(gelapkan(asli, s, med(asli, 230, 300, 262, 322)), s & panel))
KAKI = [640 + 24 * np.sin(2 * np.pi * i / 20.) for i in range(20)]
def gagang(k, L, asli, panel, tepi):
    """dua bayangan kaki berjalan di sepanjang celah cahaya, di belakang sepatu"""
    f = asli.astype(int); garis_ = lambda x: 268 + (x - 573) * .243; kotak = dasar(k, L, asli, panel, sepatu=(asli, lp.poli(UK, [(558, 334), (566, 302), (582, 286), (602, 283), (616, 292), (619, 316), (628, 298), (640, 293), (656, 294), (668, 306), (672, 334)]) & panel))
    z = lp.poli(UK, [(566, 256), (712, 290), (712, 326), (566, 300)])
    for i, x in enumerate(KAKI): w = np.max([np.clip(1.35 - np.abs(XX - q - (YY - garis_(XX)) * .1) / 9., 0, 1) for q in (x - 13, KAKI[i - 2] + 14)], 0); w = np.floor(w * 5 + ((YY // 2 + XX // 2) % 2) * .5) / 5.; kotak[f'k{i}'] = simpan(L, f'{k}-L-k{i}', gelapkan(asli, z, (74, 44, 56), .12, np.clip(w, 0, 1)), z & panel, 0)
    return kotak
RODA = {'g1': (983.5, 77.5, 34), 'g2': (1022.5, 134, 25), 'g3': (857, 262, 26)}
def pegas(k, L, asli, panel, tepi):
    f = asli.astype(int); gelap = np.median(asli[30:44, 900:960].reshape(-1, 3), 0); beda = np.abs(f - gelap).max(2) > 26; Q = {**{n: lp.elips(x, y, r, r) for n, (x, y, r) in RODA.items()}, 'b1': [(858, 56), (884, 56), (892, 90), (890, 100), (880, 100), (860, 80)], 'b2': [(930, 276), (954, 280), (954, 300), (924, 314), (914, 308), (916, 300)], 'patah': [(1026, 218), (1044, 220), (1042, 230), (1000, 268), (990, 264), (992, 252)]}
    t = {}; pakai = np.zeros(UK, bool)
    for n, q in Q.items(): z = lp.poli(UK, q); m = lp.gemuk(z & beda, 1) & z; t[n] = (asli, m); pakai |= lp.gemuk(z, 3)
    m = beda & lp.poli(UK, [(810, 130), (840, 115), (890, 116), (912, 118), (912, 98), (940, 98), (985, 130), (1000, 185), (995, 225), (965, 255), (930, 256), (870, 240), (820, 190)]) & ~pakai; m = lp.gemuk(lp.nd.binary_opening(m, np.ones((2, 2))), 1); ekor = m & lp.poli(UK, [(905, 92), (945, 92), (990, 125), (1008, 184), (1000, 226), (986, 236), (979, 228), (983, 212), (985, 187), (979, 163), (965, 144), (946, 125), (929, 117), (906, 122)]); m = m & ~ekor; c = asli.copy(); w = np.clip(gelap * (1 + 2 * (BUTIR - 1)), 0, 255); z = lp.poli(UK, lp.elips(936, 172, 139, 148)); c[z] = w[z]; return dasar(k, L, c, panel, pegas=(asli, m), ekor=(asli, ekor), **t)
def tetesan(c, asli, q, s=5):
    z = lp.poli(UK, q); g = lp.gemuk(z, 1); c[g] = isi_bintik(c, g, lp.gemuk(z, 7) & ~lp.gemuk(z, 2), s)[g]; return asli, z
def kaleng4(k, L, asli, panel, tepi): c = asli.copy(); t = tetesan(c, asli, [(1310, 176), (1314, 176), (1319, 186), (1317, 193), (1310, 194), (1306, 189)]); return dasar(k, L, c, panel, tetes=t)
def mengetuk(k, L, asli, panel, tepi):
    """lengan bawah dengan kepalannya potongan sendiri; pintu di baliknya diteruskan dari atas. Mulut tertutup potongan sendiri. Bayangan lengannya ikut lengannya"""
    f = asli.astype(int); q = [(170, 571), (195, 552), (215, 538), (232, 512), (236, 500), (229, 480), (231, 460), (242, 444), (250, 428), (262, 421), (276, 421), (294, 411), (312, 420), (330, 427), (341, 440), (350, 446), (353, 470), (349, 486), (338, 496), (330, 497), (320, 520), (300, 537), (292, 545), (280, 590), (264, 642), (219, 642), (205, 610), (190, 594), (175, 586)]; m = potong(asli, q, 3, 3) & panel; c = asli.copy(); g = lp.gemuk(m, 3) & panel & ((XX > 172) & (YY < 640)); g &= ~lp.poli(UK, [(20, 640), (20, 560), (130, 552), (155, 556), (174, 572), (174, 586), (190, 594), (206, 612), (218, 642)]); teduh = panel & (f.sum(2) < 235) & lp.poli(UK, [(284, 545), (322, 522), (342, 500), (368, 480), (368, 642), (262, 642)]) & ~m; teduh = lp.nd.binary_closing(teduh, np.ones((3, 3))) & ~m; g |= lp.gemuk(teduh, 5) & panel & ~lp.poli(UK, [(20, 640), (20, 560), (130, 552), (155, 556), (174, 572), (174, 586), (190, 594), (206, 612), (218, 642)]); ys, xs = np.nonzero(g); c[ys, xs] = np.where((xs < 218)[:, None], asli[472 + ys % 24, xs], asli[372 + ys % 34, np.where((xs > 352) & (xs < 376), xs - 30, xs)]); w = g & (XX < 196); ys, xs = np.nonzero(w); c[ys, xs] = asli[514 + ys % 22, 180 + xs % 12]
    m |= teduh; wajah = lp.poli(UK, [(144, 474), (152, 474), (164, 478), (182, 487), (188, 489), (184.6, 493.6), (181, 495.4), (182, 499), (179.6, 503), (175.6, 507), (170, 504), (160, 499), (148, 491), (144, 484)]); w = lp.gemuk(wajah, 13) & ~lp.gemuk(wajah, 2) & (f[..., 0] > 225) & (f[..., 1] > 120) & (XX < 182); dekat = lp.poli(UK, [(141, 471), (153, 471), (166, 476), (188, 485), (192, 490), (186, 497), (185, 502), (179, 509), (172, 508), (158, 501), (145, 493), (141, 485)]); mulut = {}
    for n in ('antara', 'diam'):
        b = asli.copy(); b[wajah] = isi_bintik(asli, wajah, w, 8, w)[wajah]; K = Kuas(b, (138, 466, 196, 514)); turun = 2 if n == 'antara' else 0; K.garis([(190.4, 484), (189, 488.6), (185.4, 492.6), (181.6, 494.8)], NAVY, 2); K.garis([(181.6, 494.8 + turun * .6), (182.6, 498.6 + turun), (180, 502.6 + turun), (176.4, 506.4)], NAVY, 2)
        if n == 'antara': K.isi([(155, 485), (166, 486), (181.6, 493.4), (181, 497), (168, 495.6), (157, 490)], (28, 18, 38)); K.isi([(160, 486.6), (168, 488), (178, 493), (172, 492.6), (162, 489.4)], (236, 206, 180))
        else: K.garis([(155.6, 495.6), (161, 493.4), (169, 492.8), (176, 494), (181.6, 495)], (44, 24, 40), 2.2)
        K.garis([(166, 501 + turun * .5), (173, 501.6 + turun * .5)], (206, 112, 76), 1.5); K.jadi(); mulut[n] = (b, dekat)
    a, m = terus(asli, m, 'bawah', 40); return dasar(k, L, c, panel, **mulut, lengan=(a, m))
def bersandar(k, L, asli, panel, tepi):
    """Cole di depan potongan sendiri, dinding gelap di baliknya utuh"""
    q = [(409, 352), (546, 352), (560, 364), (565, 378), (560, 394), (552, 404), (538, 408), (537, 428), (526, 440), (525, 460), (514, 484), (540, 502), (556, 524), (566, 556), (576, 580), (576, 610), (588, 640), (337, 642)]; m = potong(asli, q, 4, 4) & panel; c = asli.copy(); g = lp.gemuk(m, 4) & panel; f = asli.astype(int); c[g] = isi_bintik(asli, g, panel & ~lp.gemuk(m, 5) & (XX < 640) & (YY < 620) & (f.sum(2) < 200), 16)[g]; a, m = terus(asli, m, 'bawah', 12); return dasar(k, L, c, panel, cole=(a, m), zainab=(asli, kotak_(630, 356, 790, 640)))
def cole7(k, L, asli, panel, tepi):
    """mulut yang terbuka lebih lebar, bergantian dengan mulut aslinya"""
    b = asli.copy(); K = Kuas(b, (986, 510, 1034, 538)); K.isi([(993, 521), (999, 517), (1015, 515.6), (1026.4, 518.6), (1022, 527), (1014, 531), (1002, 530), (996, 526)], (24, 18, 40)); K.isi([(1001, 519), (1015, 518), (1021, 519.4), (1014, 521), (1003, 521.4)], (236, 206, 180)); K.isi([(1002, 527.6), (1010, 526.4), (1017, 527.6), (1012, 530), (1004, 529.6)], (178, 60, 58)); K.jadi(); return dasar(k, L, asli, panel, buka=(b, lp.poli(UK, [(990, 512), (1028, 512), (1027, 524), (1020, 534), (998, 534), (990, 526)])))
def zainab8(k, L, asli, panel, tepi):
    kiri, kanan_ = med(asli, 1290, 450, 1310, 470), med(asli, 1375, 455, 1395, 475); b = merem(asli.copy(), [([(1264, 417), (1280, 415), (1316, 417), (1325, 432), (1300, 435), (1276, 431)], kiri, [(1266, 421), (1280, 430), (1300, 434), (1324, 432)]), ([(1364, 438), (1376, 425), (1400, 423), (1421, 431), (1408, 442), (1380, 443)], kanan_, [(1366, 437), (1384, 442), (1404, 441), (1420, 433)])]); return dasar(k, L, asli, panel, kedip=(b, kotak_(1260, 411, 1330, 440) | kotak_(1360, 419, 1426, 448)))
def menaruh(k, L, asli, panel, tepi):
    """lengan Cole dan kalengnya turun ke lantai; pintu, dinding, dan celah gelap di baliknya utuh"""
    lengan = potong(asli, [(18, 656), (70, 656), (90, 670), (92, 682), (100, 694), (126, 727), (170, 734), (184, 748), (198, 766), (200, 800), (194, 806), (193, 905), (184, 912), (138, 912), (130, 905), (130, 806), (122, 785), (100, 778), (84, 762), (60, 750), (24, 736), (18, 736)], 3, 3) & panel; c = asli.copy(); g = lp.gemuk(lengan, 3) & panel; paha = lp.poli(UK, [(18, 742), (50, 744), (82, 760), (100, 790), (104, 820), (90, 850), (18, 880)]) & ~lp.gemuk(lengan, 1); g &= ~paha; ys, xs = np.nonzero(g); gelap_ = asli[:, 200:207].astype(float).mean((1, 2)); gelap_ = cv2.GaussianBlur(gelap_[None].astype(np.float32), (0, 0), 6)[0]; banding = np.clip(gelap_ / gelap_[664:690].mean(), .6, 1.05); w = np.clip(asli[664 + ys % 22, np.where(xs < 100, 100 + xs % 16, xs)] * banding[ys][:, None], 0, 255); bawah = ys >= 898; w[bawah] = asli[ys[bawah], 197 + xs[bawah] % 8]; c[ys, xs] = w; a = asli.copy(); tetes = tetesan(a, asli, [(179, 883), (183, 883), (183.6, 892), (179, 892)]); return dasar(k, L, c, panel, lengan=(a, lengan), tetes=tetes)
def duduk(k, L, asli, panel, tepi): return dasar(k, L, asli, panel, bayu=(asli, kotak_(533, 712, 653, 834)), mateo=(asli, kotak_(653, 734, 780, 880)))
def seruling(k, L, asli, panel, tepi): return dasar(k, L, asli, panel, ka=(asli, kotak_(1062, 806, 1168, 874)))
def menyala(k, L, asli, panel, tepi): return dasar(k, L, asli, panel, terang=(bahan('bahan-lorong'), panel))
KHUSUS = {'R1': meja_rapat, 'R2': peta_laut, 'R3': layar, 'R4': melirik, 'R5': menutup, 'R6': zainab6, 'R7': hana7, 'R8': bangkit, 'R9': pamit, 'RA': kosong, 'RB': menguap, 'L1': lorong1, 'L2': gagang, 'L3': pegas, 'L4': kaleng4, 'L5': mengetuk, 'L6': bersandar, 'L7': cole7, 'L8': zainab8, 'L9': menaruh, 'LA': duduk, 'LB': seruling, 'LC': menyala}
def utuh(k, L, asli, panel, tepi): return dasar(k, L, asli, panel)
def khusus(k, L, asli, panel, tepi): return KHUSUS.get(k, utuh)(k, L, asli, panel, tepi)
LAIN = {k: dict(celah=6, garis=3, isi='halus', latar=khusus, sendiri=True) for k in BENTUK}
# ---------- waktu ----------
W_ = json.load(open(f'{D}/vo/waktu-baris.json')); B, C = W_['pembuka']['baris'], W_['penutup']['baris']; M_, N_ = lambda n: B[n]['mulai'], lambda n: C[n]['mulai']; PT, MJ, DM = ('potong', 0), [(0, J), (1, 1.0)], [(0, 1.0), (1, J)]
RAPAT = [
 ('R1', 0, ('gelap', .8), MJ, [0]), ('R2', M_(1) - .3, PT, MJ, [1]), ('R1b', M_(2) - .3, PT, [(0, (360, 210, 640)), (.5, (358, 200, 420)), (1, (358, 192, 330))], [2]),
 ('R3', M_(3) - .3, PT, MJ, [3]), ('R2b', M_(4) - .3, PT, [(0, (1010, 128, 300)), (1, (1016, 112, 215))], [4]), ('R4', M_(5) - .35, PT, MJ, [5]), ('R5', M_(5) + 3.6, PT, MJ, [5]),
 ('R6', M_(6) - .35, PT, MJ, [6]), ('R7', M_(7) - .5, PT, MJ, [7]), ('R7b', M_(8) - .3, PT, [(0, (1350, 520, 300)), (1, (1350, 516, 250))], [8]), ('R8', M_(9) - .35, PT, MJ, [9]), ('R1c', M_(9) + 2.3, PT, [(0, (358, 190, 330)), (1, (366, 208, 600))], [9]),
 ('R7c', M_(10) - .35, PT, [(0, (1350, 530, 230)), (1, (1350, 528, 185))], [10]), ('R9', M_(11) - .35, PT, MJ, [11]), ('RA', M_(12) - .4, PT, DM, [12]), ('RB', M_(13) - .4, PT, [(0, (1370, 850, 235)), (1, 1.0)], [13]), ('RBb', M_(14) - .35, PT, DM, [14])]
LORONG = [
 ('L1', 0, ('gelap', .8), MJ, [0]), ('L1b', 4.75, PT, [(0, (372, 204, 330)), (1, (386, 226, 215))], [0]), ('L2', N_(1) - .35, PT, MJ, [1]), ('L3', N_(2) - .3, PT, MJ, [2]), ('L3b', N_(3) - .4, PT, DM, [3]),
 ('L4', N_(4) - .4, PT, MJ, [4]), ('L5', N_(4) + 3.35, PT, MJ, [4]), ('L5b', N_(5) - .3, PT, [(0, (190, 458, 300)), (1, (154, 466, 262))], [5]), ('L6', N_(6) - .3, PT, [(0, J), (.4, 1.0), (1, (690, 432, 320))], [6]),
 ('L7', N_(7) - .4, PT, MJ, [7]), ('L8', N_(8) - .4, PT, MJ, [8]), ('L8b', N_(9) - .35, PT, [(0, (1335, 482, 300)), (1, (1335, 480, 262))], [9]), ('L9', N_(10) - .45, PT, MJ, [10]), ('L9b', N_(10) + 3.75, PT, [(0, (195, 838, 330)), (1, (200, 842, 290))], [10]),
 ('LA', N_(11) - .4, PT, [(0, (445, 742, 185)), (.3, (445, 742, 185)), (.55, (512, 785, 300)), (1, (518, 788, 300))], [11]), ('LAb', N_(11) + 3.0, PT, DM, [11]), ('LB', N_(11) + 5.0, PT, MJ, [11]), ('LC', N_(12) - .3, PT, [(0, J), (.5, 1.0), (.7, 1.0), (1, (1370, 912, 250))], [12, 13])]
def susun_waktu(ISI, B, akhir): T = [x[1] for x in ISI] + [akhir]; return [(k, round(a, 2), round(z, 2), masuk, [(round(t * (z - a), 2), v) for t, v in kam], [], [(round(max(a + .05, B[n]['mulai'] - .25), 2), B[n]['id'], B[n]['en']) for n in b]) for (k, _, masuk, kam, b), a, z in zip(ISI, T, T[1:])]
URUT, URUT_L = susun_waktu(RAPAT, B, 62.3), susun_waktu(LORONG, C, 67.45); LAMA = {x[0]: round(x[2] - x[1], 2) for x in URUT + URUT_L}; MULAI = {x[0]: x[1] for x in URUT + URUT_L}
# ---------- gerak ----------
S0 = (1.0, 1.0)
def suara_(k, garis_, poros, *K, ucap=None, y=0., r=0.): a, z = ucap or (0, 99); return BD(garis_, poros, *ikut_suara(SUARA[k[0]], MULAI[k], LAMA[k], [(a - MULAI[k], min(LAMA[k], z - MULAI[k]))], *(K or ((0, dict(y=0)), (LAMA[k], dict(y=0)))), y=y, r=r))
def goyang(k, tiap, *nilai): return [(round(i * tiap, 2), nilai[i % len(nilai)]) for i in range(int(LAMA[k] / tiap) + 2)]
def mulut_(k, awal, akhir, ambang=.3):
    """kunci a untuk mulut terbuka: 1 waktu suaranya keras, hanya di antara awal dan akhir (detik cutscene); tiap bukaan paling sedikit 0,3 detik"""
    v = keras(SUARA[k[0]]); out = [(0, dict(a=0))]; kini = 0; T = np.arange(0, LAMA[k], .1); buka = np.array([v[min(len(v) - 1, int((MULAI[k] + t) * 20))] > ambang for t in T]) & (T >= awal - MULAI[k] - .05) & (T < akhir - MULAI[k]); lab, n = lp.nd.label(buka)
    for i in range(1, n + 1):
        w = np.nonzero(lab == i)[0]
        if len(w) < 3: buka[max(0, w[0] - 1):w[0] + 2] = True
    for t, a in zip(T, buka.astype(int)):
        if a != kini: out += [(round(float(t) - .01, 2), dict(a=kini, lengkung='lurus')), (round(float(t), 2), dict(a=a, lengkung='lurus'))]; kini = a
    return kt(*out, (LAMA[k] + .1, dict(a=kini, lengkung='lurus')))
def tampil(n, t0, t1=99, **o): return Lp(n, 0, kunci=kt((0, dict(a=int(t0 <= 0))), *([(round(t0 - .01, 3), dict(a=0, lengkung='lurus')), (round(t0, 3), dict(a=1, lengkung='lurus'))] if t0 > 0 else []), *([(round(t1 - .01, 3), dict(a=1, lengkung='lurus')), (round(t1, 3), dict(a=0, lengkung='lurus'))] if t1 < 90 else [])), **o)
def kedip(k, *t): return Lp('kedip', 0, kunci=kt((0, dict(a=0)), *[q for z in t for q in ((z - .01, dict(a=0, lengkung='lurus')), (z, dict(a=1, lengkung='lurus')), (z + .13, dict(a=1, lengkung='lurus')), (z + .14, dict(a=0, lengkung='lurus')))], (LAMA[k] + .1, dict(a=0))))
def diam_(k, n, W): return [{**q, 'a': 1 - q['a']} for q in mulut_(k, W[n]['mulai'], W[n]['selesai'])]
bd = lambda *k: Lt(mundur=S0, badan=list(k)) if k else Lt(mundur=S0)
def topan(k, awal=0): n = 18; dt = LAMA[k] / n; return [Lp('p0', 0), *[tampil(f'p{i}', i * dt) for i in range(1, n)]]
KEP = dict(zainab=([(22, 74), (100, 66), (132, 100), (130, 190), (90, 200), (22, 200)], (66, 236)), bayu=([(140, 128), (176, 130), (204, 168), (198, 214), (150, 236), (134, 220)], (150, 244)), hana=([(322, 104), (386, 104), (392, 170), (398, 236), (312, 236), (320, 170)], (356, 262)), sol=([(402, 128), (444, 128), (444, 172), (402, 172)], (424, 184)), mateo=([(512, 136), (598, 136), (590, 216), (556, 236), (514, 214)], (552, 246)), cole=([(604, 82), (712, 82), (708, 190), (640, 206), (606, 178)], (668, 224)))
def orang(k, z, b, h, s, m, c): kp = lambda n, K: BD(*KEP[n], *K, (LAMA[k] + .1, K[-1][1])); return [bd(kp('zainab', z), kp('bayu', b)), Lp('hana', 0, badan=[kp('hana', h), kp('sol', s)]), Lp('kanan', 0, badan=[kp('mateo', m), kp('cole', c)]), CH(360, 330, 210, .12, .5, .3, '#ffe2a0')]
d0 = dict(r=0)
JW3, JW6, JW7, JW9, JW71, JW8 = [(1338, 119), (1388, 119), (1384, 141), (1354, 145), (1336, 134)], [(925, 532), (1000, 530), (1000, 556), (966, 570), (930, 558)], [(1326, 548), (1376, 548), (1378, 574), (1351, 590), (1322, 574)], [(630, 749), (656, 750), (655, 768), (624, 766)], [(980, 521), (1034, 519), (1030, 542), (1004, 549), (974, 536)], [(1306, 509), (1382, 509), (1384, 544), (1345, 568), (1300, 546)]
def rahang(k, q, n, y, W): return suara_(k, q, (q[0][0], q[0][1]), ucap=(W[n]['mulai'], W[n]['selesai']), y=y)
R7J = lambda k, n: rahang(k, JW7, n, 2.4, B)
def sol3(k): return [bd(), Lp('sol', 0, badan=[rahang(k, JW3, 3, 2.2, B), BD([(1196, 250), (1240, 190), (1262, 158), (1306, 166), (1304, 230), (1292, 300), (1272, 340), (1200, 362)], (1290, 176), (0, dict(y=-13, r=3)), (1.0, dict(y=-13, r=3)), (1.3, dict(y=-15, r=3.4)), (2.85, dict(y=-15, r=3.4)), (3.02, dict(y=1, r=0, lengkung='cepat')), (3.3, dict(y=-3, r=.5)), (3.5, dict(y=0, r=0)), (LAMA[k], dict(y=0, r=0)))]), Lp('diam', 0, badan=[rahang(k, JW3, 3, 2.2, B)], kunci=diam_(k, 3, B)), Lp('bingkai', 0), CH(1330, 200, 230, .08, .4, .5, '#fff0dc')]
KETUK = lambda t0, t1, r1, tiap=.42: [q for i in range(int((t1 - t0) / tiap)) for q in ((round(t0 + i * tiap, 2), dict(r=r1 * i)), (round(t0 + i * tiap + .24, 2), dict(r=r1 * i)), (round(t0 + i * tiap + .36, 2), dict(r=r1 * (i + 1))))]
def lontar(n, x, y, r, t=.42, dari=(936, 172)):
    if n in RODA: K = [(0, dict(x=0, y=0, r=0)), (t, dict(x=0, y=0, r=0, lengkung='lurus')), (t + .3, dict(x=x * 1.25, y=y * 1.25, r=r * .7, lengkung='cepat')), (t + .7, dict(x=x, y=y, r=r * .85)), (LAMA['L3b'] + .1, dict(x=x + 2, y=y - 2, r=r))]; return Lp(n, 0, piv=RODA[n][:2], kunci=kt(*K))
    dx, dy = dari[0] - PUS[n][0], dari[1] - PUS[n][1]; return Lp(n, 0, piv=PUS[n], kunci=kt((0, dict(a=0, x=dx, y=dy, r=0, s=.6)), (t, dict(a=0, x=dx, y=dy, r=0, s=.6, lengkung='lurus')), (t + .02, dict(a=1, x=dx, y=dy, r=0, s=.6, lengkung='lurus')), (t + .4, dict(a=1, x=-dx * .06, y=-dy * .06, r=r, s=1, lengkung='cepat')), (t + .8, dict(a=1, x=0, y=0, r=r * .8)), (LAMA['L3b'] + .1, dict(a=1, x=2, y=-3, r=r * .8 + 6))))
PUS = dict(b1=(876, 78), b2=(935, 295), patah=(1017, 243))
def tetes_(n, k, t0, t1, y): return Lp(n, 0, kunci=kt((0, dict(y=0)), (t0, dict(y=0)), (t0 + (t1 - t0) * .4, dict(y=y * .3)), (t0 + (t1 - t0) * .6, dict(y=y * .35)), (t1, dict(y=y)), (LAMA[k] + .1, dict(y=y))))
def menetes(k, tiap=1.7, awal=.5):
    A, R = [(0, dict(a=0, y=-20, s=.6))], [(0, dict(a=0, s=.3))]; t = awal
    while t < LAMA[k]: A += [(t, dict(a=0, y=-22, s=.5, lengkung='lurus')), (t + .05, dict(a=1, y=-22, s=.6, lengkung='lurus')), (t + .6, dict(a=1, y=-14, s=1)), (t + 1.02, dict(a=1, y=192, s=1, lengkung='jatuh')), (t + 1.04, dict(a=0, y=192, s=1, lengkung='lurus'))]; R += [(t + 1.02, dict(a=0, s=.25, lengkung='lurus')), (t + 1.05, dict(a=1, s=.35, lengkung='lurus')), (t + 1.6, dict(a=0, s=1.25))]; t += tiap
    return [Lp('air', 0, piv=(163, 92), kunci=kt(*A)), Lp('riak', 0, piv=(167, 293), kunci=kt(*R))]
lewat = lambda k, *t: Lp('gelap', 0, kunci=kt((0, dict(a=0)), *[q for z in t for q in ((z, dict(a=0)), (z + .25, dict(a=.85)), (z + .6, dict(a=.85)), (z + .85, dict(a=0)))], (LAMA[k] + .1, dict(a=0))))
DUD = lambda k: [Lp('bayu', 0, badan=[BD([(538, 714), (622, 714), (622, 800), (596, 808), (552, 800), (538, 770)], (584, 810), (0, dict(y=-7, r=-3)), (.9, dict(y=-7, r=-3)), (1.35, dict(y=1, r=0)), (2.0, dict(y=0, r=2)), (LAMA[k] + .1, dict(y=0, r=3))) if k == 'LA' else BD([(538, 714), (622, 714), (622, 800), (596, 808), (552, 800), (538, 770)], (584, 810), (0, dict(r=3)), (LAMA[k], dict(r=-1)))])]
UAP = [0] + [56.2 + 5.7 * (i / 16.) ** .85 for i in range(1, 17)]
def menguap_(k): return [tampil(f'u{i}', UAP[i] - MULAI[k], UAP[i + 1] - MULAI[k]) for i in range(16) if UAP[i + 1] > MULAI[k] and UAP[i] < MULAI[k] + LAMA[k]]
Z6 = lambda: [rahang('R6', JW6, 6, 2.8, B), BD([(868, 416), (1052, 416), (1054, 500), (1010, 522), (900, 522), (868, 480)], (950, 575), (0, dict(r=-1.6)), (.5, dict(r=-1.6)), (1.1, dict(r=1)), (2.2, dict(r=.4)), (LAMA['R6'], dict(r=1.2)))]
C9 = lambda: [BD([(578, 700), (662, 700), (662, 742), (620, 764), (584, 758)], (612, 776), *goyang('R9', .7, dict(r=-1), dict(r=3), dict(r=0), dict(r=2))), rahang('R9', JW9, 11, 2.4, B)]
C7 = lambda: [rahang('L7', JW71, 7, 1.6, C), BD([(884, 354), (1112, 354), (1112, 470), (1050, 516), (960, 510), (890, 470)], (960, 560), (0, dict(r=1.5, y=-2)), (1.0, dict(r=1.5, y=-2)), (1.8, dict(r=-1.2, y=1)), (LAMA['L7'], dict(r=-1.6, y=2)))]
H = {
'R1': orang('R1', [(0, d0), (1.2, d0), (1.9, dict(r=2))], [(0, d0), (.6, d0), (1.2, dict(r=-2.5))], [(0, dict(y=1)), (1.3, dict(y=-1)), (2.6, dict(y=0))], [(0, d0), (1.6, dict(r=2))], [(0, d0), (.8, dict(r=2)), (2.2, d0)], [(0, dict(r=1)), (1.8, dict(r=-2))]),
'R1b': orang('R1b', [(0, d0), (1.0, dict(r=2.4))], [(0, d0), (.7, d0), (1.4, dict(r=2.5))], [(0, dict(r=0)), (1.2, dict(r=1.4)), (2.4, dict(r=-1.2)), (3.6, d0)], [(0, d0), (2.0, dict(r=-3)), (3.2, dict(r=2))], [(0, d0), (1.0, dict(r=-2.6))], [(0, d0), (.6, dict(r=-2.4))]),
'R1c': orang('R1c', [(0, dict(r=1)), (1.0, dict(r=2.4))], [(0, d0), (.9, dict(r=2.8))], [(0, d0), (1.1, dict(r=-1.6, y=1)), (2.2, dict(r=-1, y=1))], [(0, d0), (1.2, dict(r=3))], [(0, dict(r=-1)), (1.2, dict(r=-3))], [(0, dict(r=-1)), (.8, dict(r=1.6)), (1.8, dict(r=-1))]),
'R2': [bd(), *topan('R2'), Lp('kapal', 0, kunci=kt((0, dict(x=24, y=11)), (LAMA['R2'], dict(x=-5, y=-2.4, lengkung='lurus'))))],
'R2b': [bd(), Lp('gelap', 0, kunci=kt((0, dict(a=0)), (.5, dict(a=0)), (LAMA['R2b'] - .3, dict(a=1, lengkung='lurus')), (LAMA['R2b'], dict(a=1)))), *topan('R2b'), *[CH(x, y, 13, .9, 1.1, .3, '#ffd070', kunci=kt((0, dict(kuat=.9)), (t, dict(kuat=.9)), (t + .08, dict(kuat=.3)), (t + .16, dict(kuat=.7)), (t + .24, dict(kuat=0)), (LAMA['R2b'], dict(kuat=0)))) for t, (x, y) in zip((1.9, 1.35, .85), ((999, 111), (1018, 108), (1036, 106)))]],
'R3': sol3('R3'),
'R4': [bd(), *[Lp(f'i{i}', 0, kunci=kt((0, dict(x=-22, y=5 if not i else 2)), (.75, dict(x=-22, y=5 if not i else 2)), (.95, dict(x=0, y=0, lengkung='cepat')), (2.35, dict(x=0, y=0)), (2.6, dict(x=-20, y=5 if not i else 2, lengkung='cepat')), (LAMA['R4'], dict(x=-21, y=5 if not i else 2)))) for i in (0, 1)], Lp('kelopak', 0), CH(51, 640, 34, .5, .8, .5, '#ffe9a8')],
'R5': [bd(), Lp('tutup', 0, piv=(561, 566), kunci=kt((0, dict(a=1, r=-3)), (.7, dict(a=1, r=-3)), (1.9, dict(a=1, r=14)), (1.92, dict(a=0, r=14, lengkung='lurus')), (LAMA['R5'], dict(a=0, r=14)))), Lp('rapat', 0, kunci=kt((0, dict(a=0, y=-2)), (1.89, dict(a=0, y=-2)), (1.91, dict(a=1, y=-2, lengkung='lurus')), (2.15, dict(a=1, y=.6)), (2.3, dict(a=1, y=0)), (LAMA['R5'], dict(a=1, y=0)))), Lp('mahkota', 0), Lp('tangan', 0, piv=(520, 590), kunci=kt((0, dict(y=-3, r=-1)), (.7, dict(y=-3, r=-1)), (2.3, dict(y=17, r=5)), (2.55, dict(y=19, r=5)), (LAMA['R5'], dict(y=18, r=5)))), CH(612, 556, 60, .2, .5, .4, '#ffe9c0', kunci=kt((0, dict(kuat=.25)), (2.2, dict(kuat=0)), (LAMA['R5'], dict(kuat=0))))],
'R6': [bd(*Z6()), Lp('diam', 0, badan=Z6(), kunci=diam_('R6', 6, B)), Lp('jari', 0, badan=[BD([(765, 610), (965, 610), (980, 655), (765, 655)], (800, 600), (0, dict(y=-3)), (.35, dict(y=-3)), (.5, dict(y=1, lengkung='cepat')), (LAMA['R6'], dict(y=0)), gemetar=.5)]), CH(904, 468, 34, .5, .8, .5, '#ffe9a8')],
'R7': [bd(R7J('R7', 7)), Lp('bicara', 0, badan=[R7J('R7', 7)], kunci=mulut_('R7', M_(7), B[7]['selesai'])), Lp('air', 0, kunci=kt((0, dict(y=-4)), (LAMA['R7'], dict(y=0)))), kedip('R7', .3), CH(1274, 512, 30, .22, .8, .5, '#ffe9a8')],
'R7b': [bd(R7J('R7b', 8)), Lp('bicara', 0, badan=[R7J('R7b', 8)], kunci=mulut_('R7b', M_(8), B[8]['selesai'])), Lp('air', 0, kunci=kt((0, dict(y=0)), (LAMA['R7b'], dict(y=4)))), kedip('R7b', 1.2, 2.6), CH(1274, 512, 30, .22, .8, .5, '#ffe9a8')],
'R7c': [bd(BD([(1312, 606), (1390, 606), (1400, 664), (1300, 664)], (1350, 664), (0, d0), (1.5, dict(y=0)), (1.75, dict(y=-2.5)), (2.1, dict(y=0)), (LAMA['R7c'], dict(y=0)))), Lp('bicara', 0, kunci=kt((0, dict(a=1)), (.95, dict(a=1)), (.96, dict(a=0, lengkung='lurus')), (LAMA['R7c'], dict(a=0)))), Lp('air', 0, kunci=kt((0, dict(y=4)), (LAMA['R7c'], dict(y=8)))), kedip('R7c', .85, 2.0), CH(1274, 512, 30, .22, .8, .5, '#ffe9a8')],
'R8': [bd(BD([(60, 688), (350, 688), (346, 830), (300, 880), (180, 900), (60, 830)], (200, 1000), (0, dict(r=-3, y=9)), (.35, dict(r=-3, y=9)), (.8, dict(r=1, y=-3, lengkung='cepat')), (1.2, dict(r=0, y=0)), (LAMA['R8'], dict(r=.5, y=-1))), BD([(18, 838), (136, 838), (136, 948), (18, 948)], (90, 1000), gemetar=1.1)), Lp('bayu', 0, badan=[BD([(364, 752), (420, 756), (424, 830), (392, 866), (362, 846)], (384, 876), (0, d0), (.7, d0), (1.2, dict(r=-4)), (LAMA['R8'], dict(r=-3)))])],
'R9': [bd(*C9()), Lp('diam', 0, badan=C9(), kunci=diam_('R9', 11, B)), Lp('ki', 0, piv=(541, 846), kunci=kt((0, dict(r=-11)), (.25, dict(r=-11)), (.65, dict(r=3)), (1.0, dict(r=0)), (2.0, dict(r=-7)), (2.6, dict(r=2)), (3.6, dict(r=-2)), (LAMA['R9'], dict(r=-9)))), Lp('ka', 0, piv=(652, 852), kunci=kt((0, dict(r=10)), (.25, dict(r=10)), (.65, dict(r=-3)), (1.0, dict(r=0)), (2.0, dict(r=7)), (2.6, dict(r=-2)), (3.6, dict(r=2)), (LAMA['R9'], dict(r=9))))],
'RA': [bd(BD([(1022, 886), (1132, 886), (1134, 984), (1022, 990)], (1084, 984), (0, dict(r=-5)), (.3, dict(r=4)), (.6, dict(r=-3)), (.9, dict(r=2)), (1.2, dict(r=-1)), (1.5, d0), (LAMA['RA'], d0)), BD([(1092, 786), (1156, 786), (1154, 846), (1092, 850)], (1122, 866), (0, dict(x=5)), (.6, dict(x=-4)), (1.2, dict(x=2)), (1.8, dict(x=0)), (LAMA['RA'], dict(x=0)))), *[tampil(f'm{i}', .75 + .36 * (3 - i)) for i in range(4)], CH(930, 860, 200, .08, .4, .4, '#ffe2a0')],
'RB': [bd(), *menguap_('RB')],
'RBb': [bd(), *menguap_('RBb')],
'L1': [bd(), *menetes('L1'), lewat('L1', 2.2), CH(68, 168, 70, .4, 1.3, .4, '#ffb648')],
'L1b': [bd(), *menetes('L1b'), lewat('L1b', 1.2, 3.2), CH(390, 262, 90, .1, .4, .4, '#ffb648')],
'L2': [bd(), Lp('k0', 0), *[tampil(f'k{i}', i * LAMA['L2'] / 20) for i in range(1, 20)], Lp('sepatu', 0), CH(640, 284, 90, .2, .6, .3, '#ffb648')],
'L3': [bd(), Lp('g1', 0, piv=RODA['g1'][:2], kunci=kt(*KETUK(0, LAMA['L3'], 14))), Lp('g2', 0, piv=RODA['g2'][:2], kunci=kt(*KETUK(0, LAMA['L3'], -19))), Lp('g3', 0, piv=RODA['g3'][:2], kunci=kt(*KETUK(0, LAMA['L3'], 19))), *[Lp(n, 0, piv=(905, 178), kunci=kt(*[(t, dict(s=1.06 - .0022 * v['r'], r=v['r'] * .13)) for t, v in KETUK(0, LAMA['L3'], 10)])) for n in ('pegas', 'ekor')]],
'L3b': [bd(), lontar('g1', -30, -10, 120), lontar('g2', 8, 16, -140), lontar('g3', -4, 5, -130), Lp('pegas', 0, piv=(905, 178), kunci=kt((0, dict(s=.86, r=10)), (.2, dict(s=.85, r=11)), (.42, dict(s=.84, r=12)), (.5, dict(s=1.08, r=-8, lengkung='cepat')), (.62, dict(s=.95, r=4)), (.76, dict(s=1.03, r=-4)), (.92, dict(s=.98, r=2)), (1.1, dict(s=1.0, r=-1)), (1.4, dict(s=1, r=0)), (LAMA['L3b'], dict(s=1.0, r=1)))), Lp('ekor', 0, piv=(905, 178), kunci=kt((0, dict(a=1, s=.86, r=10)), (.2, dict(a=1, s=.85, r=11)), (.42, dict(a=1, s=.84, r=12)), (.43, dict(a=0, s=.84, r=12, lengkung='lurus')), (LAMA['L3b'], dict(a=0)))),
 Lp('ekor', 0, piv=(984, 228), kunci=kt((0, dict(a=0, r=8, x=-12, y=-8)), (.42, dict(a=0, r=8, x=-12, y=-8, lengkung='lurus')), (.43, dict(a=1, r=8, x=-12, y=-8, lengkung='lurus')), (.56, dict(a=1, r=52, x=16, y=-6, lengkung='cepat')), (.72, dict(a=1, r=24, x=12, y=-6)), (.9, dict(a=1, r=44, x=14, y=-6)), (1.1, dict(a=1, r=32, x=13, y=-6)), (1.4, dict(a=1, r=38, x=13, y=-6)), (LAMA['L3b'], dict(a=1, r=36, x=13, y=-6)))), lontar('b1', 0, 0, -30), lontar('b2', 0, 0, 34), lontar('patah', 0, 0, 40, dari=(986, 232)), CH(975, 225, 90, 0, 0, 0, '#fff0c0', kunci=kt((0, dict(kuat=0)), (.42, dict(kuat=0)), (.47, dict(kuat=.8)), (.75, dict(kuat=0)), (LAMA['L3b'], dict(kuat=0))))],
'L4': [bd(BD([(1178, 16), (1366, 16), (1366, 110), (1322, 148), (1240, 130), (1180, 112)], (1250, 170), *goyang('L4', .42, dict(r=-2.4, y=0), dict(r=2.2, y=-2))), BD([(1190, 250), (1260, 150), (1360, 136), (1490, 140), (1500, 338), (1190, 338)], (1200, 330), *goyang('L4', .42, dict(y=0, r=0), dict(y=-5, r=-1)))), tetes_('tetes', 'L4', .6, 3.0, 13), CH(1208, 260, 40, .3, .6, .4, '#fff2a0')],
'L5': [bd(BD([(20, 352), (225, 352), (215, 470), (178, 540), (90, 520), (20, 480)], (60, 560), (0, dict(x=-5, r=-1)), (1.0, dict(x=0, r=0)), (LAMA['L5'], dict(x=1, r=.5)))), Lp('lengan', 0, piv=(230, 640), kunci=kt((0, dict(y=66, r=-5)), (.3, dict(y=66, r=-5)), (1.25, dict(y=0, r=0)), (1.6, dict(y=-3, r=-4)), (1.85, dict(y=0, r=2, lengkung='cepat')), (LAMA['L5'], dict(y=0, r=1.4))))],
'L5b': [bd(BD([(138, 370), (200, 370), (200, 402), (138, 402)], (150, 420), (0, d0), (.7, dict(y=0)), (1.2, dict(y=3, r=3)), (LAMA['L5b'], dict(y=3, r=3)))), tampil('antara', .75, 1.12), tampil('diam', 1.1), Lp('lengan', 0, piv=(230, 640), kunci=kt((0, dict(y=0, r=1.4)), (1.1, dict(y=0, r=1.4)), (LAMA['L5b'], dict(y=24, r=-3))))],
'L6': [bd(), Lp('zainab', 0, badan=[BD([(688, 354), (748, 354), (752, 392), (700, 400)], (716, 402), (0, dict(r=-4)), (1.6, dict(r=-4)), (2.3, dict(r=2)), (LAMA['L6'], dict(r=2)))]), Lp('cole', 0, kunci=kt((0, dict(x=0)), (.9, dict(x=-2)), (LAMA['L6'], dict(x=-46))), badan=[BD([(409, 350), (566, 350), (566, 420), (520, 480), (409, 450)], (470, 490), (0, dict(r=-1)), (.8, dict(r=2)), (LAMA['L6'], dict(r=2)))])],
'L7': [bd(*C7()), Lp('buka', 0, badan=C7(), kunci=mulut_('L7', N_(7), C[7]['selesai'], .42)), CH(926, 434, 32, .4, .8, .5, '#ffe9a8')],
'L8': [bd(), kedip('L8', .7, 2.1), CH(1234, 463, 36, .3, .8, .5, '#ffe9a8')],
'L8b': [bd(rahang('L8b', JW8, 9, 3.2, C)), kedip('L8b', 2.6), CH(1234, 463, 40, .5, .8, .6, '#ffe9a8')],
'L9': [bd(BD([(18, 750), (90, 760), (106, 820), (80, 880), (18, 900)], (20, 960), (0, dict(y=-8)), (1.2, dict(y=1)), (1.6, dict(y=0)), (LAMA['L9'], dict(y=0)))), Lp('lengan', 0, kunci=kt((0, dict(x=-20, y=-60, r=-3)), (1.3, dict(x=-14, y=-46, r=-2)), (2.7, dict(x=0, y=-3, r=0)), (3.0, dict(x=0, y=0, lengkung='jatuh')), (LAMA['L9'], dict(x=0, y=0)))), tampil('tetes', 3.0)],
'L9b': [bd(), Lp('lengan', 0), tetes_('tetes', 'L9b', .5, 3.0, 7)],
'LA': [bd(BD([(400, 676), (512, 676), (512, 748), (470, 772), (424, 766)], (428, 776), (0, dict(r=2)), (1.2, dict(r=2)), (1.7, dict(r=-2)), (2.4, dict(r=0)), (LAMA['LA'], dict(r=1)))), *DUD('LA'), Lp('mateo', 0), CH(747, 737, 60, .3, 1.3, .4, '#ffb648')],
'LAb': [bd(BD([(400, 676), (512, 676), (512, 748), (470, 772), (424, 766)], (428, 776), (0, dict(r=1)), (LAMA['LAb'], dict(r=-1)))), *DUD('LAb'), Lp('mateo', 0, badan=[BD([(655, 744), (722, 744), (722, 806), (760, 870), (735, 878), (700, 830), (660, 806)], (690, 836), *goyang('LAb', .7, dict(r=-2), dict(r=2)))]), CH(747, 737, 70, .4, 1.3, .4, '#ffb648')],
'LB': [bd(BD([(996, 856), (1052, 862), (1056, 884), (996, 878)], (976, 868), *goyang('LB', .36, dict(r=0), dict(r=-9), dict(r=-9), dict(r=0))), BD([(996, 880), (1044, 884), (1048, 904), (996, 900)], (976, 894), *goyang('LB', .3, dict(r=-9), dict(r=0), dict(r=0)))), Lp('ka', 0, badan=[BD([(1064, 824), (1120, 816), (1120, 838), (1068, 846)], (1136, 826), *goyang('LB', .33, dict(r=13), dict(r=0), dict(r=0), dict(r=13))), BD([(1068, 848), (1120, 842), (1120, 860), (1070, 864)], (1136, 850), *goyang('LB', .41, dict(r=0), dict(r=12)))])],
'LC': [bd(), Lp('terang', 0, kunci=kt((0, dict(a=0)), (3.3, dict(a=0)), (3.32, dict(a=.7, lengkung='lurus')), (3.38, dict(a=.7)), (3.4, dict(a=.1, lengkung='lurus')), (3.52, dict(a=.1)), (3.54, dict(a=1, lengkung='lurus')), (LAMA['LC'], dict(a=1)))), CH(1378, 944, 120, 0, .4, .25, '#ffc060', kunci=kt((0, dict(kuat=0)), (3.5, dict(kuat=0)), (3.7, dict(kuat=.4)), (LAMA['LC'], dict(kuat=.22))))],
}
if __name__ == '__main__':
    L = L_; os.makedirs(L, exist_ok=True)
    for k in BENTUK:
        if os.path.exists(f'{L}/{k}.json'): os.remove(f'{L}/{k}.json')
    sidik = str(os.path.getmtime(perbaiki.__file__)); cap = f'{L}/bahan.txt'
    if not os.path.exists(cap) or open(cap).read() != sidik:
        for n, g in (('halaman-rapat', perbaiki.rapat), ('halaman-lorong', lambda: perbaiki.lorong(False)), ('bahan-rapat', lambda: perbaiki.rapat(False, False)), ('bahan-lorong', perbaiki.lorong)): Image.fromarray(g()).save(f'{L}/{n}.png')
        open(cap, 'w').write(sidik)
    for nama, hal, urut, mp3 in (('buka', 'halaman-rapat', URUT, 'pembuka'), ('tutup', 'halaman-lorong', URUT_L, 'penutup')):
        out = susun(hal, urut, L, BENTUK, P, LAIN, H)
        for x in out: x['halaman'].pop('keluar', None)
        if nama == 'buka':  # lampu ruang rapat tetap padam di panel sebelahnya
            g = bahan('halaman-rapat'); K = json.load(open(f'{L}/RA.json'))['kotak']
            for i in range(4): x0, y0, x1, y1 = K[f'm{i}']; q = np.array(Image.open(f'{L}/RA-L-m{i}.png')); z = q[..., 3] > 0; g[y0:y1, x0:x1][z] = q[..., :3][z]
            Image.fromarray(g).save(f'{L}/halaman-rapat-padam.png')
            for x in out:
                if x['kode'][:2] == 'RB': x['isi'][0]['g'] = 'halaman-rapat-padam'
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/gerak-{nama}.json', 'w').write('{"suara":"manga/fase-3/3.3/vo/' + mp3 + '.mp3","panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel sampai', out[-1]['selesai'], 'detik')
