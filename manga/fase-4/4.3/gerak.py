#!/usr/bin/env python3
"""Gerak cutscene misi 4.3 "Cermin", cara campuran. Pakai: python3 manga/fase-4/4.3/gerak.py <folder bingkai g43> -> gerak-buka.json dan gerak-tutup.json
T = panel dari model 3D (manga/3d/bingkai43.py), D dan E = halaman tokoh CX (halaman-dekat-N-gabungan.png dari perbaiki.py). Ruangan Marsekal (T7 sampai TA) masih 3D sampai gambar benda-1 dari CX datang."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../3d'))
from campur import *
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../benda')); from gerak_benda import *
LETAK = halaman_baris((16, 456, ('padang', 1)), (478, 1004, ('riak', 1), ('titik', 1.1)), (16, 500, ('sama', 1), ('hadap', 1)), (520, 1004, ('goyang', 1.15), ('bawah', 1))) | halaman_baris((16, 500, ('marsekal', 1.2), ('layar', 1)), (520, 1004, ('lampu', 1.6), ('gagang', 1)))
KODE = dict(T0='padang', T1='riak', T2='titik', T3='sama', T4='hadap', T5='goyang', T6='bawah'); HAL3 = {'3d-1': ('T0', 'T1', 'T2'), '3d-2': ('T3', 'T4', 'T5', 'T6')}
R5 = tuple(f'+r{i}' for i in range(5)); SUSUN3 = dict(titik=('langit', *[f'+air{i}' for i in range(1, 6)], '+kapal'), padang=('langit', 'pantul', 'jet'), sama=('langit', 'cermin', 'alap'), hadap=('langit', 'alap', 'cermin'), goyang=('langit', *R5[:4], 'r4'), bawah=('langit', *[f'+air{i}' for i in range(1, 6)], *R5[:4], 'r4'), lampu=('terang0', *[f'+terang{i}' for i in range(1, 4)], *[f'+gelap{i}' for i in range(4)]))
# ---------- panel CX: garisnya, dan potongan yang digambar di sini ----------
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from perbaiki4 import Kuas
_q = importlib.util.spec_from_file_location('perbaiki43', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'perbaiki.py')); pb = importlib.util.module_from_spec(_q); _q.loader.exec_module(pb)
bibir = buat_bibir(Kuas); YY_, XX_ = np.mgrid[0:1024, 0:1536]
BENTUK = {k: dalam(q, 5) for k, q in {'D1': [(15.6, 14), (607, 14), (525, 341), (15.6, 341)], 'D2': [(625, 14), (1130.5, 14), (1053, 341), (539, 341)], 'D3': [(1148.5, 14), (1520, 14), (1520, 341), (1068, 341)], 'D4': [(15.6, 354.7), (676.5, 354.7), (594.5, 658.6), (15.6, 658.6)], 'D5': [(695, 354.7), (1520, 354.7), (1520, 658.6), (611, 658.6)], 'D6': [(15.6, 672), (583.6, 672), (504, 1007.8), (15.6, 1007.8)], 'D7': [(600, 672), (929, 672), (868.7, 1007.8), (519.5, 1007.8)], 'D8': [(946, 672), (1520, 672), (1520, 1007.8), (883, 1007.8)],
 'E2': [(361.7, 18), (1117, 18), (1033.6, 379.7), (272, 364)], 'E3': [(1138, 18), (1514, 18), (1514, 390.6), (1047, 379.7)], 'E4': [(22, 369.5), (594.5, 387.5), (682.8, 713), (22, 713)], 'E5': [(611, 385), (945, 394.5), (1039, 713), (698.4, 713)], 'E6': [(961, 394.5), (1514, 406), (1514, 713), (1054.7, 713)], 'E7': [(22, 726.5), (815.6, 726.5), (746, 1008), (22, 1008)], 'E8': [(833.6, 726.5), (1514, 726.5), (1514, 1008), (765.6, 1008)]}.items()} | {'E1': lp.elips(164, 192, 130, 133)}
GG = (250, 226, 204)
def bayu_tenang(k, L, asli, panel, tepi):
    z = [(258, 536), (259, 524), (266, 512), (282, 505), (310, 504), (328, 507), (342, 515), (342, 521), (322, 528), (296, 535), (272, 541)]
    return dasar(k, L, asli, panel, diam=mulut_cx(asli, z, 0, [(lengkung_((267, 529), (298, 515), (335, 518)), NAVY, 2.6)], Kuas), antara=mulut_cx(asli, z, .55))
BAYU6 = [(125, 732), (137, 722), (138, 702), (173, 683), (210, 681), (214, 692), (176, 724), (220, 736), (248, 753), (256, 728), (273, 704), (300, 687), (343, 711), (354, 748), (354, 802), (371, 812), (384, 845), (410, 870), (440, 886), (467, 871), (477, 867), (478, 905), (510, 918), (503, 944), (485, 956), (463, 960), (441, 938), (451, 987), (438, 996), (417, 976), (420, 934), (397, 934), (363, 914), (347, 880), (325, 869), (316, 882), (301, 899), (308, 922), (313, 978), (304, 1012), (164, 1012), (159, 978), (169, 942), (179, 922), (206, 878), (197, 852), (203, 822), (196, 803), (147, 776), (126, 746)]
BAYANG6 = [(39, 795), (44, 778), (64, 777), (122, 811), (162, 843), (178, 888), (190, 904), (180, 924), (168, 944), (160, 978), (166, 1012), (83, 1012), (96, 940), (110, 922), (108, 890), (96, 855), (80, 830), (58, 815)]
def koridor(asli, lubang, panel):
    """dinding, langit-langit, balok, dan pintu di balik Bayu diteruskan dengan garis tegas dan bintik yang sama. (u, v) = titik di gambar tiga kali"""
    P = lambda u, v: (26 + u / 3, 684 + v / 3); f = asli.astype(int); jumlah = f.sum(2); TEPI = [P(-80, -64), P(120, 0), P(1060, 305), P(1160, 380)]; langit = YY_ < np.interp(XX_, [p[0] for p in TEPI], [p[1] for p in TEPI]); c = asli.copy(); bebas = panel & ~lubang
    kiri = lubang & (XX_ < P(1085, 0)[0]); wd = bebas & ~langit & (XX_ < 330) & (jumlah > 300) & (jumlah < 470) & (YY_ > 740) & ~kotak_(60, 690, 122, 770); wl = bebas & langit & kotak_(120, 678, 400, 730) & (jumlah > 190) & (jumlah < 330)
    for z, w in ((kiri & ~langit, wd), (kiri & langit, wl)): c[z] = np.clip(rendah(asli, w, 60) + bintik(asli, w), 0, 255).astype(np.uint8)[z]
    kanan = lubang & ~kiri; dasar_ = P(0, 845)[1]
    for x in np.nonzero(kanan.any(0))[0]:
        r = np.nonzero(kanan[:, x] & (YY_[:, x] < dasar_))[0]
        if len(r): i = np.arange(len(r)); c[r, x] = asli[np.maximum(r[0] - 2 - (i % 12), 684), x]
    for y in np.nonzero((kanan & (YY_ >= dasar_)).any(1))[0]:
        r = np.nonzero(kanan[y])[0]; ok = np.nonzero(bebas[y] & (XX_[y] > r[-1]) & (XX_[y] < 500))[0]; ok = ok if len(ok) > 3 else np.nonzero(bebas[y] & (XX_[y] < r[0]) & (XX_[y] > 330))[0]; c[y, r] = asli[y, ok[np.arange(len(r)) % len(ok)]] if len(ok) else c[y, r]
    n = c.copy(); K = Kuas(n, (20, 676, 560, 1004)); G = lambda t, *q: K.garis([P(*v) for v in q], (52, 32, 58), t); G(2.2, (120, 0), (1060, 305)); G(1.8, (585, 15), (836, 226)); G(1.8, (640, 6), (905, 250)); G(1.8, (990, 80), (1060, 160)); G(2.4, (985, 86), (566, 150)); G(1.6, (985, 102), (608, 160)); G(2.4, (1005, 280), (985, 284)); G(1.6, (385, 455), (385, 900)); G(1.6, (690, 188), (690, 900)); G(1.6, (975, 280), (975, 662)); G(1.6, (1081, 330), (1081, 760)); G(1.6, (1130, 520), (1130, 775)); G(1.8, (100, 900), (870, 900)); G(1.8, (155, 925), (870, 926)); G(1.6, (870, 840), (1122, 806)); G(1.4, (1330, 845), (1440, 845)); K.jadi(); c[lubang] = n[lubang]; return c
def bayu_teriak(k, L, asli, panel, tepi):
    """Bayu bersama bayangannya satu potongan, kedua tangannya potongan sendiri; koridor di baliknya utuh"""
    z = [(313, 767), (313, 756), (318, 749), (330, 748), (339, 752), (339, 760), (336, 770), (316, 770)]; m = potong(asli, BAYU6, 4, 3) & panel; f = asli.astype(int).sum(2); by = lp.gemuk(lp.poli(UK, BAYANG6), 3) & (cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.2) < 262) & panel; by = lp.nd.binary_fill_holes(lp.nd.binary_closing(by, np.ones((5, 5)))) & lp.gemuk(lp.poli(UK, BAYANG6), 3); by[YY_ < 776] = False
    ki = lp.gemuk(lp.poli(UK, [(130, 676), (222, 676), (222, 706), (182, 724), (170, 733), (140, 730)]), 1) & m; ka = lp.poli(UK, [(414, 884), (440, 874), (470, 856), (520, 890), (520, 966), (455, 1004), (408, 1004), (412, 936)]) & m; cakram = lambda x, y, r: np.hypot(XX_ - x, YY_ - y) < r; badan_ = (m & ~ki & ~ka) | (m & (cakram(154, 730, 9) | cakram(420, 912, 12))) | by
    lubang = (lp.gemuk(m | by, 5) | lp.gemuk(lp.poli(UK, BAYU6), 4)) & panel; c = koridor(asli, lubang, panel); b, mb = asli.copy(), badan_.copy(); b[1003:1012] = asli[1002]; mb[1003:1012] = mb[1001]; b[996:1003], mb[996:1003] = asli[995], mb[995]
    return dasar(k, L, c, panel, bayu=(b, mb), tgki=(asli, ki), tgka=(asli, ka), diam=mulut_cx(asli, z, 0, [(lengkung_((317, 763), (326, 760), (335, 761)), NAVY, 2.0)], Kuas), antara=mulut_cx(asli, z, .5))
def mateo_sedih(k, L, asli, panel, tepi):
    z = [(1144, 865), (1143, 857), (1150, 851), (1162, 845), (1178, 840.6), (1190, 840), (1195, 844), (1194, 849), (1186, 853), (1170, 858), (1152, 865)]
    return dasar(k, L, asli, panel, diam=mulut_cx(asli, z, 0, [(lengkung_((1147, 861), (1170, 849.6), (1192, 847)), NAVY, 2.4)], Kuas), antara=mulut_cx(asli, z, .55), tetes=(asli, kotak_(1099, 808, 1108, 832) & (asli.astype(int).min(2) > 150)))
def solheim_tanya(k, L, asli, panel, tepi):
    z = [(1311, 459), (1314, 454), (1326, 454), (1330, 459), (1326, 466), (1314, 466)]; kulit = (1306, 464, 1312, 470)
    return dasar(k, L, asli, panel, diam=bibir(asli, z, kulit, ([(1314, 460), (1320, 459.4), (1327, 460)], (90, 40, 46), 1.8), s=3), antara=bibir(asli, z, kulit, isi=[([(1314, 459), (1320, 457), (1327, 459), (1324, 463), (1317, 463)], (60, 24, 40))], s=3))
def redup(a, m, k, warna=(.62, .56, .74)): b = a.copy(); u = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3)[..., None] * k; return np.clip(b * (1 - u) + b * np.array(warna) * u, 0, 255).astype(np.uint8)
TANGAN3 = [(1209, 200), (1214, 187), (1238, 164), (1262, 147), (1300, 125), (1360, 91), (1460, 68), (1462, 48), (1480, 26), (1536, 20), (1536, 212), (1498, 212), (1480, 192), (1464, 190), (1440, 215), (1398, 224), (1396, 264), (1372, 278), (1352, 286), (1330, 282), (1298, 274), (1294, 222), (1312, 182), (1270, 200), (1240, 211), (1216, 213)]
def lampu_dash(k, L, asli, panel, tepi):
    """tangan utuh yang menekan tombol; lampu peringatan padam bersama cahayanya"""
    f = asli.astype(int); l = f.mean(2); tg = potong(asli, TANGAN3, 4, 3) & panel; g_ = lp.gemuk(tg, 3) & panel; atas = np.where(g_.any(0), g_.argmax(0), 1024)[None]; w1 = panel & ~lp.gemuk(tg, 5) & kotak_(1290, 20, 1520, 130) & (l > 40); w2 = panel & kotak_(1420, 236, 1510, 300) & (l < 60); c = isi_bintik(asli, g_ & (YY_ < atas + 46), w1, 14, w1); q = g_ & (YY_ >= atas + 46); c = np.where(q[..., None], isi_bintik(c, q, w2, 14, w2), c).astype(np.uint8)
    d = c.copy(); d[212:248, 1140:1202] = c[208:244, 1140:1202]; d[208:212, 1140:1202] = c[204:208, 1140:1202]; tk = kotak_(1140, 208, 1202, 248) & lp.poli(UK, lp.elips(1171, 230, 33, 24))
    sinar_ = lp.poli(UK, lp.elips(1226, 98, 78, 78)) & panel & ~g_; lm = lp.poli(UK, lp.elips(1226, 95, 28, 34)); w = panel & ~lp.gemuk(tg, 5) & ~lp.poli(UK, lp.elips(1226, 98, 80, 80)) & kotak_(1130, 20, 1300, 190) & (l > 50) & (f[..., 0] - f[..., 2] < 24); halo = sinar_ & ~lm & (f[..., 0] - f[..., 2] > 6) & (l > 44); b = isi_bintik(c, halo, w, 18, w); m = lm & (f[..., 0] > f[..., 2] + 20) & (l > 40); b[m] = np.stack([np.interp(l, [30, 110, 180, 240], v) for v in ((36, 66, 92, 118), (24, 44, 58, 74), (42, 56, 58, 62))], -1).astype(np.uint8)[m]
    ta, tm = terus(asli, tg, panel, (1, -.12), 40); return dasar(k, L, c, panel, tekan=(d, tk), mati=(b, halo | m), tangan=(ta, tm))
TANGAN_E3 = [(1416, 219), (1414, 233), (1393, 241), (1370, 237), (1349, 219), (1332, 198), (1307, 190), (1323, 221), (1324, 243), (1302, 283), (1288, 292), (1282, 288), (1271, 309), (1250, 313), (1228, 320), (1207, 309), (1206, 274), (1167, 274), (1150, 284), (1118, 332), (1040, 334), (1040, 60), (1122, 84), (1181, 117), (1201, 141), (1247, 129), (1273, 122), (1321, 146), (1361, 157), (1374, 184), (1394, 206)]
def sakelar(k, L, asli, panel, tepi):
    """tangan utuh di atas sakelar; ruangan terang dan gelap, tombol naik dan turun"""
    tg = potong(asli, TANGAN_E3, 4, 3) & panel; l0 = asli.astype(int).mean(2); g_ = lp.gemuk(tg, 3) & panel & (YY_ < 334); w = panel & ~lp.gemuk(tg, 6) & kotak_(1200, 20, 1325, 326) & (l0 > 40) & (l0 < 90); c = isi_bintik(asli, g_, w, 22, w)
    def gelapkan(a): l = a.astype(float).mean(2); b = np.clip(a * np.array((.40, .36, .52)) + (4, 2, 10), 0, 255); t = lp.poli(UK, [(1334, 96), (1360, 78), (1514, 56), (1514, 122), (1440, 122), (1370, 112)]) & (l > 190); b[t] = (74, 56, 70); return b.astype(np.uint8)
    d = c.copy(); d[254:279, 1374:1440] = c[250:275, 1374:1440]; d[250:254, 1374:1440] = c[246:250, 1374:1440]; tk = kotak_(1374, 250, 1440, 279); ta, tm = terus(asli, tg, panel, (-1, 0), 24); return dasar(k, L, c, panel, tekan=(d, tk), gelap=(gelapkan(c), panel), gelapt=(gelapkan(d), tk), tangan=(ta, tm), tangang=(gelapkan(ta), tm))
def layar_tutup(k, L, asli, panel, tepi):
    """mulutnya bicara; cahaya layar hilang dari wajahnya begitu ditutup"""
    z = [(311, 884), (314, 874), (324, 870), (340, 870), (358, 875), (372, 886), (375, 899), (364, 899), (346, 892), (326, 888)]; dm = mulut_cx(asli, z, 0, [(lengkung_((315, 883), (344, 879.6), (371, 895)), NAVY, 2.4)], Kuas); a = np.where(dm[1][..., None], dm[0], asli).astype(np.uint8)
    b = np.clip(a * np.array((.66, .60, .76)) + (2, 0, 6), 0, 255).astype(np.uint8); g = lp.poli(UK, [(286, 962), (300, 950), (400, 932), (520, 910), (560, 906), (560, 922), (420, 944), (290, 976)]) & (asli.astype(int).min(2) > 130); b[g] = (70, 54, 76); return dasar(k, L, asli, panel, diam=dm, antara=mulut_cx(asli, z, .55), gelap=(b, panel))
CAP = [(985, 800), (1000, 770), (1060, 726), (1240, 726), (1292, 780), (1290, 830), (1262, 878), (1244, 880), (1236, 900), (1300, 906), (1314, 912), (1314, 968), (1048, 968), (1048, 912), (1090, 900), (1030, 890), (984, 850)]
def cap(k, L, asli, panel, tepi):
    """tangan dan capnya satu potongan; tintanya baru ada sesudah ditekan"""
    f = asli.astype(int); m = lp.poli(UK, CAP) & panel; tinta = kotak_(1020, 966, 1345, 988) & panel & ((f[..., 0] > f[..., 1] + 60) & (f[..., 1] < 80)); tinta = lp.gemuk(tinta, 2) & (YY_ > 970); g_ = (lp.gemuk(m, 2) & (YY_ > 936) | tinta | kotak_(1024, 962, 1340, 986)) & panel; w = kotak_(1040, 989, 1320, 1003) & panel; b = isi_bintik(asli, g_, w, 10, w); buka = lp.gemuk(m, 2) & ~np.roll(lp.kurus(m, 1), -16, 0) & panel & (YY_ < 912); wd = kotak_(1300, 780, 1420, 880) & panel; ka, ki = buka & (XX_ > 1222), buka & (XX_ < 1130)
    b = np.where(ka[..., None], isi_bintik(b, ka, wd, 14, wd), b).astype(np.uint8); b[ki] = np.median(asli[880:900, 1040:1050].reshape(-1, 3), 0); return dasar(k, L, b, panel, tinta=(asli, lp.gemuk(tinta, 1) & panel), cap=(asli, m))
def tetes(k, L, asli, panel, tepi):
    """air mata Bayu: jalurnya tetap, butirnya jatuh"""
    f = asli.astype(int); m = lp.poli(UK, [(100, 124), (118, 124), (116, 196), (100, 196)]) & (f.min(2) > 160); n = kotak_(98, 206, 114, 236) & (f.min(2) > 150); m, n = lp.gemuk(m, 2), lp.gemuk(n, 2); w = kotak_(120, 130, 150, 230); c = isi_bintik(asli, n, w, 8, w); return dasar(k, L, c, panel, butir=(asli, n))
def berhadapan(k, L, asli, panel, tepi):
    """pilot Cermin, telapak tangannya, dan awan di kaca: tiga lapisan tembus pandang di atas kaca yang utuh"""
    r, badan, b, h, t, awan, hw = pb.cermin5(); out = dasar(k, L, r, panel)
    for n, w, m, al in (('pilot', badan, b, pb.AP), ('tangan', h, t, pb.AT), ('awan', hw, awan, pb.AA)): m = m & panel; ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; Image.fromarray(np.dstack([w, (m * al * 255).astype(np.uint8)])[y0:y1, x0:x1]).save(f'{L}/{k}-L-{n}.png'); out[n] = tuple(int(v) for v in (x0, y0, x1, y1))
    return out
KHUSUS = {'D5': berhadapan, 'D3': lampu_dash, 'D4': bayu_tenang, 'D6': bayu_teriak, 'D8': mateo_sedih, 'E1': tetes, 'E3': sakelar, 'E6': solheim_tanya, 'E7': layar_tutup, 'E8': cap}
def utuh_(k, L, asli, panel, tepi): return dasar(k, L, asli, panel)
def dengan_zona(k, L, asli, panel, tepi): return zona(k, L, KHUSUS.get(k, utuh_)(k, L, asli, panel, tepi))
BB, LB = lipatan(*('B7', 'B8', 'B9', 'B6')); C = Campur(__file__, LETAK, KODE, HAL3, SUSUN3, {'D': 'dekat-1', 'E': 'dekat-2'}, BENTUK | BB, {k: dengan_zona for k in BENTUK} | LB, HAL_B(*('B7', 'B8', 'B9', 'B6'))); B, E = C.baris_vo('pembuka'), C.baris_vo('penutup'); M_, N_ = lambda n: B[n]['mulai'], lambda n: E[n]['mulai']
BUKA = [('T1', 0, ('gelap', 1.2), DM, [0]), ('T0', M_(1) - .4, PT, [(0, (768, 236, 620)), (1, (768, 236, 760))], [1]), ('T0b', M_(2) - .3, PT, [(0, (768, 230, 700)), (1, (770, 236, 540))], [2]), ('D1', 12.6, PT, MJ, []), ('T2', M_(3) - .4, PT, MJ, [3]), ('T2b', 18.9, PT, [(0, (986, 780, 360)), (1, (988, 784, 250))], []), ('T3', M_(4) - .4, PT, MJ, [4]), ('T3b', M_(5) - .3, PT, [(0, (300, 220, 420)), (1, (306, 214, 360))], [5]),
 ('D2', M_(6) - .4, PT, MJ, [6, 7]), ('D3', 30.75, PT, MJ, []), ('D4', M_(8) - .35, PT, MJ, [8])]
TUTUP = [('T4', 0, ('gelap', .9), MJ, [0]), ('D5', 2.7, PT, MJ, []), ('D5b', N_(1) - .35, PT, [(0, 1.0), (1, (1215, 452, 420))], [1]), ('D5c', N_(2) - .35, PT, [(0, 1.0), (1, 1.0)], [2]), ('T5', N_(3) - .4, PT, DM, [3]), ('T6', 16.2, PT, DM, []), ('D6', N_(4) - .5, PT, MJ, [4]), ('D6b', N_(5) - .3, PT, DM, [5]), ('D8', N_(6) - .4, PT, MJ, [6]), ('D8b', N_(7) - .3, PT, DM, [7]), ('D7', 39.35, PT, MJ, [8]), ('E2', 41.5, PT, MJ, []), ('E1', 43.3, PT, MJ, []),
 ('B7', N_(9) - .5, PT, MJ, [9, 10]), ('B8', N_(11) - .45, PT, MJ, [11, 12]), ('E3', N_(13) - .3, PT, MJ, [13]), ('E3b', 62.75, PT, [(0, (1312, 214, 440)), (1, (1318, 216, 410))], [14]), ('B9', 67.55, PT, DM, []), ('E4', N_(15) - .2, PT, MJ, [15]), ('B6', N_(16) - .5, PT, MJ, [16]), ('E5', 74.8, PT, MJ, []), ('E6', N_(17) - .4, PT, MJ, [17]), ('E7', N_(18) - .35, PT, MJ, [18]), ('B6b', N_(19) - .4, PT, MJ, [19]), ('E8', N_(20) - .45, PT, MJ, [20]), ('E8b', N_(21) - .35, PT, [(0, 1.0), (1, (1150, 890, 420))], [21])]
C.waktu(BUKA, 38.2, 'pembuka', 'buka'); C.waktu(TUTUP, 102.6, 'penutup', 'tutup'); A = C.A
def nyalakan(n, daftar):
    """lapisan n terlihat hanya pada selang [(dari, sampai)]"""
    K = [(0, dict(a=int(any(t0 <= 0 for t0, _ in daftar))))]
    for t0, t1 in daftar: K += ([(round(t0 - .002, 3), dict(a=0, lengkung='lurus')), (round(t0, 3), dict(a=1, lengkung='lurus'))] if t0 > 0 else []) + [(round(t1, 3), dict(a=1, lengkung='lurus')), (round(t1 + .002, 3), dict(a=0, lengkung='lurus'))]
    return K
def guling(k, urut, **akhir):
    """bingkai guling sesuai urutan [(detik, nomor)]; akhir = geser dan skala sampai ujung bidikan"""
    out = [];
    for i in range(5):
        S_ = [(t, urut[j + 1][0] if j + 1 < len(urut) else A[k] + 1) for j, (t, n) in enumerate(urut) if n == i]
        if S_: K = nyalakan(f'r{i}', S_); g = lambda t: {q: round((1 if q == 's' else 0) + (v - (1 if q == 's' else 0)) * min(1, t / A[k]) ** 1.5, 3) for q, v in akhir.items()}; out.append(Lp(f'r{i}', 0, kunci=kt(*[(t, {**d, **g(t)}) for t, d in K])))
    return out
def ayun(t0, *arah, d=.13):
    """0 lalu ke tiap arah (4 = kiri, 0 = kanan) dan kembali ke tengah"""
    out, t, n = [(0, 2)], t0, 2
    for a in (*arah, 2):
        while n != a: n += 1 if a > n else -1; out.append((round(t, 2), n)); t += d
        t += .36
    return out
ombak = lambda k: [Lp(n, 0, kunci=kt(*nyalakan('', [(t0, t1) for t0, t1 in nyala(i, urutan(6, False), 6, A[k])]))) for i, n in ((i, f'air{i}') for i in range(1, 6))]
mengambang = lambda k, n, T, y, dx=0., f=0., r=.4: Lp(n, 0, kunci=kt(*[(round(i * T / 2, 2), dict(x=round(dx * i * T / 2 / A[k], 1), y=y * (-1) ** i, r=r * (-1) ** i)) for i in range(int(A[k] / T * 2) + 2)]))
def padang_(k, x0, x1): return [Lt(mundur=S0, kunci=C.geser(k, -10, 10)), Lp('pantul', 0, kunci=kt((0, dict(x=x0, y=138)), (A[k], dict(x=x1, y=138, lengkung='lurus')))), Lp('jet', 0, kunci=kt((0, dict(x=x0, y=0)), (A[k], dict(x=x1, y=0, lengkung='lurus'))))]
def titik_(k, s0, s1):
    """satu titik di cakrawala yang tumbuh menjadi kapal ramping"""
    return [bd(), *ombak(k), Lp('kapal', 0, piv=(1148, 578), kunci=kt(*[(round(A[k] * u, 2), dict(x=-160, y=round(228 - 26 * (s0 + (s1 - s0) * u ** 2), 1), s=round(s0 + (s1 - s0) * u ** 2, 3))) for u in np.linspace(0, 1, 9)]))]
H = {'T1': C.bingkai('T1', 7, False), 'T0': [Lt(mundur=S0, kunci=C.geser('T0', -10, 10))], 'T0b': padang_('T0b', -70, 30), 'T2': titik_("T2", .08, .14), 'T2b': titik_('T2b', .16, .62),
 'T3': [Lt(mundur=S0, kunci=C.geser('T3', -16, 16)), mengambang('T3', 'cermin', 1.7, 4, 14), mengambang('T3', 'alap', 1.7, 4, 14)], 'T3b': [Lt(mundur=S0, kunci=C.geser('T3b', -6, 6)), mengambang('T3b', 'cermin', 1.7, 3, 6), mengambang('T3b', 'alap', 1.7, 3, 6)],
 'T4': [Lt(mundur=S0, kunci=C.geser('T4', 30, -30)), mengambang('T4', 'alap', 1.5, 3, 5), mengambang('T4', 'cermin', 1.5, -3, 5, r=-.4)], 'T5': [bd(), *guling('T5', [(0, 2), (round(15.0 - N_(3) + .4, 2), 3), (round(15.13 - N_(3) + .4, 2), 4)], s=.62, y=-60)], 'T6': [bd(), *ombak('T6'), *guling('T6', [(0, 4), (.1, 3), (.23, 2), (.36, 1), (.49, 0), (1.4, 1), (1.53, 2), (1.66, 3), (1.79, 4), (2.75, 3), (2.88, 2)], s=.7, y=40)]}
# jet datang dari sisi: letak tiap jet di panel 'sama'
def pindah(isi, n, x, y, s=1.): return [(m, {**o, 'kunci': [{**q, 'x': q.get('x', 0) + x, 'y': q.get('y', 0) + y, 's': s} for q in o['kunci']]}) if m == n else (m, o) for m, o in isi]
for k in ('T3', 'T3b'): H[k] = pindah(pindah(H[k], 'cermin', -118, -58), 'alap', 96, 74)
# ---------- gerak panel CX ----------
def ombak_(k, r, T, fase=0., **o): return [(q['t'], dict(r=q['r'], **{n: round(v * q['r'] / max(abs(r), .01), 2) for n, v in o.items()})) for q in AYUN(A[k], r, T, fase)]
def KEP(k, q, p, r=1.2, T=2.8, f=0., **o): return BD(q, p, *ombak_(k, r, T, f, **o))
def kali(k, *q): return [*q, (max(A[k], q[-1][0] + .1), q[-1][1])]
def muncul(k, n, *q): return Lp(n, 0, kunci=kt(*[(t, dict(a=v)) for t, v in q], (max(A[k], q[-1][0] + .1), dict(a=q[-1][1]))))
K4 = [(170, 420), (200, 366), (420, 362), (510, 430), (480, 560), (330, 600), (200, 590)]; K6 = [(248, 730), (262, 694), (330, 690), (372, 730), (352, 800), (270, 800)]; K8 = [(1000, 800), (1020, 700), (1140, 676), (1206, 760), (1216, 870), (1150, 900), (1050, 870)]
def hadap5(k):
    """Bayu bernapas; di atasnya pilot itu melambai pelan, lalu telapaknya menempel di kaca dan diam"""
    T_ = A[k]; diam_ = [(0, dict(r=0, s=1.0)), (T_ + .1, dict(r=0, s=1.0))]; lambai = [(0, dict(r=-7, s=.95)), (.7, dict(r=6, s=.95)), (1.4, dict(r=-6, s=.95)), (2.1, dict(r=4, s=.96)), (2.8, dict(r=0, s=.97)), (3.2, dict(r=0, s=1.02)), (3.4, dict(r=0, s=1.0)), (max(T_, 3.5), dict(r=0, s=1.0))]
    return [bd(KEP(k, [(730, 560), (750, 470), (820, 466), (930, 500), (968, 590), (900, 620), (760, 610)], (830, 650), .9, 3.0)), Lp('pilot', 0, kunci=kt(*[(q['t'], dict(x=q['r'], y=round(-q['r'] * .5, 2))) for q in AYUN(T_, 1.6, 3.6)])), Lp('tangan', 0, piv=(1350, 505), kunci=kt(*(lambai if k == 'D5b' else diam_ if k == 'D5c' else [(t, {**q, 's': .95}) for t, q in lambai[:4]] + [(max(T_, 2.2), dict(r=0, s=.95))]))), Lp('awan', 0, kunci=C.geser(k, 0, 0))]
def teriak6(k, n=None):
    """mondar-mandir: beberapa langkah ke kanan, berhenti, lalu kembali. Bayangannya ikut, tangannya mengayun"""
    t0 = A['D6'] if k == 'D6b' else 0.; pola = halus(*[(i * 3.8 + a, v) for i in range(5) for a, v in ((0, -24), (1.5, 24), (1.9, 24), (3.4, -24))]); X = lambda t: pola(t + t0); jalan = lambda t: min(1, abs(pola(t + t0 + .05) - pola(t + t0 - .05)) / 3); Y = lambda t: 3.5 * abs(np.sin((t + t0) * 2 * np.pi / .75)) * jalan(t); T_ = A[k]
    putar = lambda r, p, f: lambda t: r * np.sin(2 * np.pi * (t + t0) / p + f); u = C.alat['penutup'].ucap(k, n) if n else [kt((0, dict(a=1)), (T_ + .2, dict(a=1)))]
    return [bd(), Lp('tgki', 0, piv=(154, 731), kunci=rapat(T_, x=X, y=Y, r=putar(9, 1.5, 0))), Lp('tgka', 0, piv=(420, 912), kunci=rapat(T_, x=X, y=Y, r=putar(8, 1.2, 1.))), Lp('bayu', 0, kunci=rapat(T_, x=X, y=Y)), *[Lp(m, 0, kunci=lalu(q, x=X, y=Y)) for m, q in zip(('diam', 'antara'), u)]]
def hibur8(k, n=None): b = [KEP(k, K8, (1110, 910), 1.3, 2.7)]; m = C.alat['penutup'].mulut(k, n, b) if n else [Lp('diam', 0, badan=b, kunci=kt((0, dict(a=1)), (99, dict(a=1))))]; return [bd(*b, KEP(k, [(1128, 960), (1180, 910), (1240, 900), (1276, 930), (1230, 970), (1160, 990)], (1130, 985), 1.8, 1.9), KEP(k, [(1236, 760), (1250, 676), (1470, 676), (1476, 790), (1400, 840), (1270, 830)], (1370, 860), 1.1, 3.1, 1.)), *m, Lp('tetes', 0, badan=b, kunci=kt(*[q for i in range(int(A[k] / 1.9) + 1) for q in ((round(i * 1.9, 2), dict(a=0, y=-3, lengkung='lurus')), (round(i * 1.9 + .3, 2), dict(a=1, y=0)), (round(i * 1.9 + 1.2, 2), dict(a=1, y=24)), (round(i * 1.9 + 1.5, 2), dict(a=0, y=34)))]))]
TK = [(1130, 170), (1150, 140), (1240, 122), (1300, 126), (1400, 190), (1424, 226), (1400, 246), (1330, 220), (1270, 300), (1220, 330), (1130, 270)]
CP = [(990, 830), (1010, 770), (1100, 730), (1230, 730), (1300, 790), (1290, 880), (1320, 910), (1320, 968), (1044, 968), (1044, 910)]
KLIK = [63.1, 64.2, 65.2, 66.2, 67.2]   # nyala, mati, nyala, mati, nyala: tepat di suaranya
def tekan3(k):
    m0 = C.alat['penutup'].mulai[k]; T_ = A[k]; K = [t - m0 for t in KLIK]; terang = [(K[0], K[1]), (K[2], K[3]), (K[4], 99)]; tekan = [(max(0, t - .03), t + .2) for t in K if t > -.1]; mati = [(0, K[0]), (K[1], K[2]), (K[3], K[4])]
    q = [(-99, -16), (-2.2, -16)] + [v for t in K for v in ((t - .32, 1), (t - .03, 24), (t + .2, 24), (t + .42, 2))]; Y = halus(*q); ada = lambda s_: [(max(0, a), z) for a, z in s_ if z > 0 and a < T_ + .1]
    return [bd(), Lp('tekan', 0, kunci=kt(*nyalakan('', ada(tekan)))), Lp('gelap', 0, kunci=kt(*nyalakan('', ada(mati)))), Lp('gelapt', 0, kunci=kt(*nyalakan('', ada([(max(a, c), min(b, d)) for a, b in tekan for c, d in mati if min(b, d) > max(a, c)])))), Lp('tangan', 0, kunci=rapat(T_, y=Y)), Lp('tangang', 0, kunci=lalu(kt(*nyalakan('', ada(mati))), y=Y))]
H |= {'D1': [bd(KEP('D1', [(60, 60), (560, 40), (560, 250), (60, 250)], (300, 345), .5, 3.4, y=1.5), KEP('D1', [(230, 280), (400, 280), (390, 330), (240, 330)], (315, 300), .6, 3.4, y=1.5))],
 'D2': [bd(KEP('D2', [(640, 270), (670, 150), (720, 120), (764, 150), (760, 230), (700, 290)], (680, 300), 2.2, 1.6), KEP('D2', [(690, 100), (720, 30), (920, 30), (950, 130), (900, 215), (800, 200)], (830, 235), 1.1, 3.0, 1.))],
 'D3': [bd(), Lp('tekan', 0, kunci=kt(*nyalakan('', [(.98, 1.62)]))), muncul('D3', 'mati', (0, 0), (.998, 0), (1.0, 1)), Lp('tangan', 0, kunci=rapat(A['D3'], x=halus((0, 12), (.45, 12), (.96, -27), (1.4, -27), (1.95, -4)), y=halus((0, -8), (.45, -8), (.96, 21), (1.4, 21), (1.95, 2))))],
 'D4': [bd(KEP('D4', K4, (350, 640), 1., 3.0)), *C.alat['pembuka'].mulut('D4', 8, [KEP('D4', K4, (350, 640), 1., 3.0)])], 'D5': hadap5('D5'), 'D5b': hadap5('D5b'), 'D5c': hadap5('D5c'), 'D6': teriak6('D6'), 'D6b': teriak6('D6b', 5),
 'D7': [bd(BD([(690, 740), (700, 676), (800, 676), (800, 760), (770, 780), (720, 770)], (740, 785), *kali('D7', (0, dict(r=-2)), (.5, dict(r=-2)), (1.4, dict(r=2.5, y=3)))), BD([(680, 860), (690, 790), (740, 775), (800, 810), (796, 880), (720, 890)], (730, 895), *kali('D7', (0, dict(r=-1)), (.9, dict(r=-1)), (1.8, dict(r=3, y=2)))), BD([(690, 990), (700, 910), (760, 905), (790, 940), (784, 1000)], (730, 1004), *kali('D7', (0, d0), (1.1, d0), (2.0, dict(r=3, y=3)))))],
 'D8': hibur8('D8'), 'D8b': hibur8('D8b', 7), 'E1': [bd(KEP('E1', [(136, 150), (190, 140), (244, 160), (240, 200), (150, 200)], (190, 170), 1.6, .8)), Lp('butir', 0, kunci=kt((0, dict(a=1, y=-26, lengkung='lurus')), (.9, dict(a=1, y=6)), (1.3, dict(a=0, y=22)), (1.4, dict(a=0, y=-26)), (1.6, dict(a=1, y=-26)), (2.5, dict(a=1, y=8)), (99, dict(a=1, y=8))))],
 'E2': [bd(BD([(340, 100), (370, 30), (600, 26), (620, 140), (560, 210), (440, 260), (350, 240)], (540, 260), *kali('E2', (0, dict(r=3.5, x=5)), (.5, dict(r=3.5, x=5)), (1.3, dict(r=-1, x=-2)), (1.7, d0))), KEP('E2', [(560, 340), (570, 270), (640, 256), (700, 300), (690, 360)], (640, 370), 1.6, 2.1), KEP('E2', [(936, 170), (944, 96), (1008, 96), (1010, 170), (980, 186)], (975, 180), 2, 2.8, 1.), KEP('E2', [(890, 80), (900, 30), (960, 30), (980, 90)], (934, 24), 2, 2.6))],
 'E3': tekan3('E3'), 'E3b': tekan3('E3b'),
 'E4': [bd(KEP('E4', [(300, 520), (320, 440), (540, 430), (550, 560), (500, 620), (350, 600)], (420, 640), 1.5, .62, y=2.4), KEP('E4', [(30, 500), (140, 500), (190, 590), (200, 690), (30, 700)], (60, 710), 1.2, .62, 1., y=2))],
 'E5': [bd(BD([(690, 480), (710, 440), (760, 396), (850, 394), (900, 430), (940, 480), (890, 500), (850, 470), (750, 470)], (800, 560), *kali('E5', (0, dict(y=-15)), (2.5, dict(y=-15)), (3.3, dict(y=2)), (3.6, d0))), BD([(700, 700), (720, 560), (760, 520), (880, 520), (980, 560), (1020, 700)], (850, 760), *kali('E5', (0, dict(y=5)), (4.0, dict(y=5)), (4.7, dict(y=-3)))))],
 'E6': [bd(KEP('E6', [(1272, 440), (1300, 406), (1340, 414), (1346, 460), (1320, 482), (1290, 470)], (1318, 490), 1.4, 2.6), KEP('E6', [(1276, 560), (1286, 516), (1326, 516), (1326, 580), (1286, 584)], (1280, 580), 1.6, 2.2)), *C.alat['penutup'].mulut('E6', 17, [KEP('E6', [(1272, 440), (1300, 406), (1340, 414), (1346, 460), (1320, 482), (1290, 470)], (1318, 490), 1.4, 2.6)])],
 'E7': [bd(BD([(470, 920), (500, 860), (590, 826), (700, 850), (736, 920), (640, 950), (540, 940)], (720, 960), *kali('E7', (0, dict(y=-7, r=-1.5)), (A['E7'] - .75, dict(y=-7, r=-1.5)), (A['E7'] - .45, dict(y=3)), (A['E7'] - .2, d0)))), *C.alat['penutup'].mulut('E7', 18, []), muncul('E7', 'gelap', (0, 0), (A['E7'] - .47, 0), (A['E7'] - .45, 1))]}
H['E8'] = [bd(), muncul('E8', 'tinta', (0, 0), (1.98, 0), (2.02, 1)), Lp('cap', 0, kunci=kt(*kali('E8', (0, dict(x=0, y=-13)), (1.65, dict(x=0, y=-15)), (1.98, dict(x=0, y=1)), (2.15, dict(x=0, y=0)))))]
H['E8b'] = [bd(), Lp('tinta', 0), Lp('cap', 0, kunci=kt(*[(round(i * .16, 2), dict(x=(-1) ** i * .5, y=0)) for i in range(int(A['E8b'] / .16) + 2)]))]
# ---------- ruangan Marsekal dari CX ----------
g_ = Benda(C); H |= {'B7': g_.B7('B7'), 'B8': g_.layar('B8', ayun_layar(.55, 4, 0, 4) + [(q + 3.1, n) for q, n in ayun_layar(.4, 4, 0, 4)[1:]], s=.62, y=-26, x=34), 'B9': g_.B9('B9', [(0, A['B9'] + 1, True)]), 'B6': g_.B6('B6'), 'B6b': g_.B6b('B6b')}
H['E4'] = [bd(BD([(230, 520), (250, 432), (560, 412), (548, 640), (300, 640)], (400, 690), *ombak_('E4', 1.1, .62, y=2.6)), BD([(30, 500), (140, 500), (190, 590), (200, 690), (30, 700)], (60, 710), *ombak_('E4', 1.2, .62, 1., y=2)))]
if __name__ == '__main__': C.tulis(H)
