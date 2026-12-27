#!/usr/bin/env python3
"""Gerak misi 3.2 "Bangkai". J = fjord (pembuka), C = cincin (paruh pertama penutup). Pakai: python3 manga/fase-3/3.2/gerak.py -> gerak-buka.json dan gerak-cincin.json
Titik dalam pixel halaman; waktu J dari vo/pembuka.mp3, waktu C dari vo/penutup.mp3. gerak-cincin.json sengaja tanpa "suara": menunggu halaman direktur."""
import functools, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak', D]
import perbaiki
from bantu import *
mulus, jembatan = perbaiki.mulus, perbaiki.jembatan
BENTUK = {
'J1': [(27, 30), (357, 30), (300, 350), (27, 350)], 'J2': [(381, 30), (810, 30), (755, 350), (322, 350)], 'J3': [(834, 30), (1508, 30), (1508, 350), (779, 350)], 'J4': [(27, 375), (942, 375), (870, 677), (27, 677)], 'J5': [(967, 372), (1508, 372), (1508, 677), (891, 677)],
'J6': [(27, 701), (409, 701), (391, 768), (379, 850), (391, 925), (413, 996), (27, 996)], 'J7': lp.elips(538, 847, 141, 148), 'J8': [(692, 701), (1032, 701), (975, 996), (692, 996)], 'J9': [(1055, 701), (1508, 701), (1508, 996), (997, 996)]}
BENTUK |= {'C1': [(27, 28), (909, 28), (829, 355), (27, 355)], 'C2': [(935, 28), (1508, 28), (1508, 355), (855, 355)], 'C3': [(27, 383), (518, 383), (455, 656), (27, 656)], 'C4': lp.elips(646, 516, 131, 141), 'C5': [(822, 383), (1508, 383), (1508, 656), (772, 656)], 'C6': [(27, 684), (1064, 684), (990, 1002), (27, 1002)], 'C7': [(1089, 684), (1508, 684), (1508, 1002), (1014, 1002)]}
P = {}
# ---------- potongan ----------
def cincin(L, k):
    """satu lingkaran riak di atas air"""
    a = np.zeros((60, 240, 4), np.uint8); y, x = np.mgrid[0:60, 0:240] // 2 * 2 + 1; j = np.hypot((x - 120) / 118, (y - 30) / 28); a[(j < 1) & (j > .93)] = (244, 206, 140, 230); Image.fromarray(a).save(f'{L}/{k}-L-riak.png'); return (72, 187, 312, 247)
def tetes(k, L, asli, panel, tepi):
    a_ = potong(asli, [(188, 104), (199, 104), (204, 140), (211, 186), (202, 206), (181, 206), (173, 186), (183, 150)], 3, 3); b_ = potong(asli, [(182, 228), (200, 228), (210, 246), (204, 280), (197, 314), (188, 314), (181, 280), (173, 246)], 3, 3); return {**dasar(k, L, jembatan(asli, lp.gemuk(a_ | b_, 4)), panel, atas=(asli, a_), bawah=(asli, b_)), 'riak': cincin(L, k)}
IKAN = {'i1': ([(478, 78), (492, 70), (493, 90), (494, 102), (495, 150), (482, 200), (470, 235), (454, 233), (448, 190), (448, 150), (462, 118), (470, 100)], (486, 66)), 'i2': ([(546, 66), (566, 58), (562, 88), (566, 130), (563, 160), (550, 200), (543, 235), (527, 232), (519, 200), (519, 150), (535, 112), (535, 92)], (556, 56)), 'i3': ([(618, 56), (636, 48), (632, 82), (639, 130), (635, 170), (612, 228), (595, 226), (591, 190), (591, 140), (606, 102), (609, 82)], (627, 48)), 'i4': ([(677, 47), (696, 40), (695, 74), (695, 110), (691, 150), (676, 205), (659, 202), (655, 170), (660, 120), (670, 94), (669, 74)], (686, 40)), 'i5': ([(739, 40), (760, 33), (763, 72), (769, 140), (767, 180), (752, 237), (735, 232), (721, 180), (719, 130), (732, 92), (733, 70)], (749, 34))}
def jemuran(k, L, asli, panel, tepi): t = {n: potong(asli, q, 3, 4) & panel for n, (q, _) in IKAN.items()}; m = np.any(list(t.values()), 0); return dasar(k, L, jembatan(asli, lp.gemuk(m, 4) & panel), panel, **{n: (asli, v) for n, v in t.items()})
ORANG = {'cole': (56, 410, 130, 560), 'zainab': (242, 410, 312, 560), 'mateo': (410, 474, 476, 560), 'hana': (628, 424, 676, 560), 'bayu': (784, 440, 874, 560)}
def kotak_(q): return (XX >= q[0]) & (XX < q[2]) & (YY >= q[1]) & (YY < q[3])
def dermaga(k, L, asli, panel, tepi): return dasar(k, L, asli, panel, **{n: (asli, kotak_(q) & panel) for n, q in ORANG.items()})
KI = [(930, 366), (1044, 366), (1053, 440), (1061, 476), (1075, 486), (1100, 480), (1150, 478), (1200, 489), (1219, 510), (1217, 540), (1205, 570), (1180, 598), (1150, 610), (1100, 610), (1074, 602), (1040, 596), (1000, 570), (975, 530), (960, 504), (934, 522), (926, 470)]
KA = [(1398, 366), (1516, 366), (1516, 522), (1482, 502), (1466, 540), (1440, 580), (1400, 600), (1370, 600), (1340, 610), (1290, 610), (1255, 592), (1232, 562), (1223, 520), (1228, 500), (1250, 487), (1300, 480), (1350, 483), (1372, 490), (1385, 470), (1397, 440), (1388, 400)]
UAP5 = [(1115, 503), (1117, 430), (1108, 400), (1140, 374), (1200, 372), (1275, 372), (1262, 398), (1302, 425), (1334, 450), (1328, 475), (1302, 505), (1284, 505), (1290, 470), (1270, 440), (1220, 408), (1212, 392), (1180, 394), (1146, 415), (1178, 440), (1172, 470), (1142, 503)]
def mangkuk(k, L, asli, panel, tepi):
    """kedua tangan dengan mangkuknya; dinding tong di belakangnya diteruskan dari sela di antara kedua mangkuk"""
    f = asli.astype(int); uap = lp.poli(UK, UAP5) & (f.sum(2) > 215) & (np.abs(f[..., 0] - f[..., 2]) < 60) & (YY < 506); uap = lp.nd.binary_opening(uap, np.ones((3, 3))); sisa = lp.poli(UK, UAP5) & (f.sum(2) > 185) & (np.abs(f[..., 0] - f[..., 2]) < 80) & (YY < 502); a = telea(asli, lp.gemuk(uap | sisa, 4), 5); ki, ka = potong(asli, KI, 8, 4) & panel, potong(asli, KA, 8, 4) & panel; m = (lp.gemuk(ki | ka, 7) | kotak_((1072, 592, 1206, 615)) | kotak_((1236, 592, 1372, 615))) & panel; c = asli.copy(); awan = kotak_((1098, 366, 1348, 566)) & panel; ys, xs = np.nonzero(m & (YY < 616)); z = np.abs((xs - 1221) % 20 - 10) + 1216; d = c.copy(); d[ys, xs] = asli[np.round(ys - 24 * ((xs - 1221) / 270) ** 2 * np.clip((600 - ys) / 25, 0, 1)).astype(int), z]; redup = np.clip(1 - .62 * (np.abs(xs - 1221) / 165.) ** 1.6, .3, 1)[:, None]; d[ys, xs] = np.clip(d[ys, xs] * redup + np.array((38, 26, 50)) * (1 - redup), 0, 255); tinggi = (m | awan) & (YY < 564 + 24 * ((XX - 1221) / 270) ** 2); polos = panel & ~lp.gemuk(m | awan, 2) & (f.sum(2) < 170) & (YY < 566); d[tinggi] = mulus(c, tinggi, polos, 9)[tinggi]; w = m & (YY >= 566) & ((XX < 1070) | (XX > 1385)); d[w] = telea(c, m, 4)[w]
    o = np.zeros((*UK, 4), np.uint8); o[..., :3] = (182, 138, 152); o[..., 3] = lp.gemuk(uap, 1) * np.clip((f.sum(2) - 130) * .8, 60, 190); ys, xs = np.nonzero(o[..., 3]); q = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1); Image.fromarray(o[q[1]:q[3], q[0]:q[2]]).save(f'{L}/{k}-L-uap.png'); return {**dasar(k, L, d, panel, kiri=(a, ki), kanan=(a, ka)), 'uap': q}
COLE6 = [(94, 744), (96, 731), (112, 725), (128, 729), (133, 742), (131, 750), (148, 756), (163, 776), (169, 790), (173, 830), (175, 858), (165, 863), (156, 860), (156, 896), (159, 912), (162, 938), (146, 939), (147, 957), (116, 957), (117, 930), (113, 915), (109, 880), (102, 858), (104, 840), (105, 814), (96, 821), (70, 807), (68, 784), (88, 782), (90, 762), (104, 752)]
def pergi(k, L, asli, panel, tepi):
    f = asli.astype(int); m = potong(asli, COLE6, 4, 4); uap = kotak_((70, 762, 94, 788)) & ~m; g = lp.gemuk(m | uap, 7) & panel; c = telea(asli, g, 5); l = g & (YY >= 900) & (XX > 92); ys, xs = np.nonzero(l); c[ys, xs] = asli[ys, 164 + np.abs((xs - 92) % 14 - 7)]; return dasar(k, L, c, panel, cole=(asli, m))
def kacamata(k, L, asli, panel, tepi):
    kotak = dasar(k, L, asli, panel)
    for n, (cx, cy, rx, ry) in LENSA.items(): x0, y0 = cx - 60, cy - 60; y, x = np.mgrid[0:120, 0:120].astype(np.float32); d = np.hypot((x - 60) / rx, (y - 60) / ry); z = np.where(d > .94, (1.88 - d) / np.maximum(d, .01), 1).astype(np.float32); q = cv2.remap(asli[y0:y0 + 120, x0:x0 + 120], 60 + (x - 60) * z, 60 + (y - 60) * z, cv2.INTER_NEAREST); Image.fromarray(q).save(f'{L}/{k}-L-{n}.png'); kotak[n] = (x0, y0, x0 + 120, y0 + 120)
    return kotak
LENSA = dict(k1=(495, 842, 42, 40), k2=(604, 818, 40, 36))
LENGAN9 = [(1226, 944), (1262, 919), (1290, 901), (1298, 880), (1302, 840), (1307, 818), (1320, 814), (1330, 796), (1342, 789), (1350, 793), (1362, 781), (1373, 785), (1371, 799), (1380, 793), (1391, 799), (1389, 813), (1364, 850), (1356, 871), (1376, 871), (1394, 867), (1400, 876), (1395, 887), (1372, 899), (1350, 915), (1326, 929), (1300, 961), (1274, 997), (1238, 997)]
def sentuh(k, L, asli, panel, tepi):
    f = asli.astype(int); m = potong(asli, LENGAN9, 5, 4) & panel; g = lp.gemuk(m, 3) & panel; g |= lp.gemuk(m, 20) & (XX > 1304) & (YY < 965) & (f.sum(2) < 285) & panel & ~(f[..., 0] > f[..., 2] + 45); g = lp.gemuk(g, 1) & panel; lambung = panel & (XX > 1290) & (f[..., 1] > 88) & (np.abs(f[..., 0] - f[..., 2]) < 70) & (XX < 1470); c = mulus(asli, g, lambung, 9); w = g & (XX < 1300 - (YY - 860) * .35); c[w] = telea(asli, g, 5)[w]; return dasar(k, L, c, panel, lengan=(asli, m))
# ---------- halaman cincin ----------
TANGAN1 = [(378, 255), (392, 243), (412, 240), (440, 250), (470, 258), (486, 280), (484, 298), (478, 301), (474, 303), (466, 304), (446, 303), (443, 296), (430, 278), (400, 270), (380, 260)]
def memutar(k, L, asli, panel, tepi):
    """tangan Sekar di papan ketik potongan sendiri"""
    m = potong(asli, TANGAN1, 3, 3); m &= (XX > 420); c = asli.copy(); g = lp.gemuk(m, 2) & (YY > 288); ys, xs = np.nonzero(g); c[ys, xs] = asli[(ys + np.round((492 - xs) * .045).astype(int)).clip(0, 1023), 490 + (xs - 414) % 10]; g = lp.gemuk(m, 2) & (YY <= 288) & (XX > 446); c[g] = telea(asli, g, 4)[g]; return dasar(k, L, c, panel, tangan=(asli, m))
KEPALA2 = [(1144, 30), (1170, 26), (1220, 26), (1240, 50), (1250, 85), (1250, 104), (1244, 138), (1234, 140), (1224, 130), (1216, 126), (1200, 134), (1178, 132), (1164, 122), (1162, 139), (1150, 138), (1146, 122), (1140, 118), (1140, 104), (1136, 90), (1140, 80), (1148, 62)]
def tertidur(k, L, asli, panel, tepi):
    kerah = lp.poli(UK, [(1146, 152), (1158, 139), (1177, 125), (1184, 131), (1190, 146), (1204, 146), (1209, 130), (1216, 125), (1238, 138), (1246, 152)]) & ~lp.poli(UK, [(1180, 100), (1214, 100), (1212, 128), (1198, 134), (1184, 129)]); m = potong(asli, KEPALA2, 4, 4) & panel & (YY < 141) & ~kerah; leher = lp.poli(UK, [(1172, 122), (1216, 122), (1213, 150), (1196, 156), (1180, 146)]); c = asli.copy(); g = lp.gemuk(m, 3) & panel & ~kerah; ys, xs = np.nonzero(g); kiri = xs < 1196; c[ys, xs] = np.where(kiri[:, None], asli[ys, 1126 - (xs - 1136) % 12], asli[ys, np.where(ys < 142, 1254 - (1250 - xs) % 2, xs)]); d = g & (YY >= 118) & (XX > 1150) & (XX < 1248); c[d] = np.array((26, 22, 46)); n = g & leher; c[n] = np.clip(np.array((206, 112, 84)) * BUTIR, 0, 255)[n]; b, q = tutup(asli, (1182, 110, 1212, 130), [(1185, 112), (1208, 112), (1207, 127), (1186, 127)], [(1191, 119), (1197, 118.4), (1203, 119)]); a = asli.copy(); a[27:30][m[27:30]] = a[30:33][m[27:30]]; return dasar(k, L, c, panel, kepala=(a, m), mulut=(b, q))
def tutup(a, kotak, isi, garis, kulit=(255, 136, 82)):
    b = a.copy(); K = perbaiki.Kuas(b, kotak); K.isi(isi, kulit); K.garis(garis, (92, 40, 48), 1.5); K.jadi(); return b, lp.poli(UK, isi)
def ke_kanan(a, m, panel, n=24):
    """diteruskan ke luar garis panel, hanya di baris yang memang terpotong garis itu"""
    b, q = terus(a, m, 'kanan', n)
    for y in np.nonzero(m.any(1))[0]:
        if y < 1024 and panel[y].any() and 1535 - m[y, ::-1].argmax() < 1535 - panel[y, ::-1].argmax() - 5: b[y], q[y] = a[y], m[y]
    return b, q
KIRI3 = [(95, 383), (270, 383), (252, 420), (236, 460), (210, 478), (212, 505), (240, 540), (238, 560), (222, 568), (196, 558), (180, 556), (164, 552), (150, 548), (130, 552), (108, 570), (84, 570), (78, 552), (58, 562), (50, 540), (62, 506), (80, 490), (98, 476), (108, 452), (92, 430), (90, 412)]
KANAN3 = [(414, 383), (522, 383), (488, 470), (470, 520), (440, 540), (428, 574), (412, 578), (396, 588), (380, 580), (360, 592), (338, 588), (322, 586), (308, 582), (300, 568), (282, 572), (272, 552), (282, 520), (298, 486), (340, 474), (368, 458), (404, 474), (402, 452), (410, 420)]
def mengetik(k, L, asli, panel, tepi):
    f = asli.astype(int); ki, ka = potong(asli, KIRI3, 6, 3) & panel, potong(asli, KANAN3, 6, 3) & panel; g = lp.gemuk(ki | ka, 4) & panel; c = mulus(asli, g, panel & (f.sum(2) < 190) & (YY < 572), 9); t = g & (YY > 566); c[t] = telea(asli, g, 4)[t]; a, ka = ke_kanan(asli, ka, panel); return dasar(k, L, c, panel, kiri=(asli, ki), kanan=(a, ka))
def layar(k, L, asli, panel, tepi):
    """isi layar: kapal musuh dan cahayanya potongan sendiri. Tidak ada cincin"""
    f = asli.astype(int); kapal = lp.poli(UK, [(1160, 430), (1168, 430), (1186, 458), (1248, 494), (1246, 502), (1200, 506), (1164, 512), (1126, 506), (1078, 501), (1076, 494), (1140, 460)]); kapal = potong(asli, [(1160, 430), (1168, 430), (1186, 458), (1248, 494), (1246, 502), (1200, 506), (1164, 512), (1126, 506), (1078, 501), (1076, 494), (1140, 460)], 3, 3); bola = lp.poli(UK, [(1156, 508), (1166, 492), (1170, 506), (1150, 560), (1122, 620), (1104, 638), (1086, 634), (1082, 612), (1100, 570)]) & (f[..., 0] > 190) & (f[..., 1] > 110); bola = lp.gemuk(lp.nd.binary_closing(bola, np.ones((5, 5))), 1); g = (lp.gemuk(kapal, 7) | lp.gemuk(bola, 13)) & panel; halus = cv2.GaussianBlur(asli.astype(np.float32), (0, 0), 5); langit = panel & (YY < 506) & (halus.sum(2) > 200) & (halus.sum(2) < 330) & (halus[..., 0] - halus[..., 2] < 22) & (XX > 960) & (XX < 1390); bintik = np.repeat(np.repeat(np.random.default_rng(3).normal(0, 1, (512, 768)), 2, 0), 2, 1)[..., None]; atas = g & (YY < 512); dekat = lp.gemuk(atas, 30) & langit & ~g; c = asli.copy(); rata = np.median(asli[dekat], 0); r2 = cv2.GaussianBlur(np.where(langit[..., None] & ~g[..., None], asli, rata).astype(np.float32), (0, 0), 22); c[atas] = np.clip(r2 * (1 + .075 * bintik), 0, 255)[atas]; w = g & (YY >= 512); ys, xs = np.nonzero(w); c[ys, xs] = asli[ys, xs + 104]; return dasar(k, L, c, panel, kapal=(asli, kapal & ~bola), bola=(asli, bola))
BAYU6 = [(322, 1003), (338, 978), (370, 970), (420, 970), (440, 976), (462, 942), (478, 938), (490, 926), (490, 900), (478, 892), (462, 910), (440, 940), (420, 966), (410, 958), (414, 936), (440, 906), (452, 878), (456, 866), (452, 836), (446, 850), (440, 826), (430, 834), (430, 800), (440, 790), (428, 776), (446, 762), (446, 752), (454, 736), (470, 706), (500, 684), (610, 684), (636, 706), (650, 740), (654, 756), (674, 754), (674, 766), (662, 774), (688, 796), (682, 830), (664, 850), (668, 870), (682, 904), (682, 926), (690, 950), (676, 958), (662, 936), (648, 928), (658, 946), (676, 974), (700, 968), (750, 974), (780, 990), (792, 1003)]
def meregang(k, L, asli, panel, tepi):
    """Bayu diam; hanggar di belakangnya lorong yang serupa di semua jarak, jadi lubangnya diisi dari lorong itu sendiri di sepanjang garis ke titik hilangnya"""
    vx, vy = 566, 886; kasar = lp.poli(UK, BAYU6); m = potong(asli, BAYU6, 7, 5) & panel; h = lp.gemuk(m | kasar, 4) | lp.gemuk(lp.poli(UK, [(424, 690), (708, 690), (700, 860), (690, 960), (400, 970), (424, 860)]), 2); c = asli.copy(); sisa = h & panel
    for z in 1.12 ** np.arange(1, 26):
        for t in (1, -1):  # kalau garisnya buntu di tepi panel, pakai sisi seberangnya
            ys, xs = np.nonzero(sisa); x, y = np.round(vx + t * (xs - vx) * z).astype(int), np.round(vy + (ys - vy) * z).astype(int); ok = (x > 30) & (x < 985) & (y > 688) & (y < 998); ok[ok] &= ~h[y[ok], x[ok]] & panel[y[ok], x[ok]]; c[ys[ok], xs[ok]] = asli[y[ok], x[ok]]; sisa[ys[ok], xs[ok]] = False
    if sisa.any(): c[sisa] = telea(c, sisa, 5)[sisa]
    a, m = terus(asli, m, 'bawah', 40); a[684:687][m[684:687]] = a[688:691][m[684:687]]
    for y in range(664, 685): m[y] = m[686] & (np.abs(XX[y] - 555) < 62 + 1.0 * (y - 664) ** .75); a[y][m[y]] = a[688][m[y]]
    return dasar(k, L, c, panel, bayu=(a, m))
TANGAN7 = [(1324, 750), (1330, 742), (1344, 740), (1380, 748), (1438, 764), (1452, 800), (1478, 842), (1494, 858), (1494, 912), (1512, 975), (1512, 1004), (1416, 1004), (1380, 984), (1352, 960), (1342, 930), (1322, 905), (1330, 880), (1358, 878), (1370, 856), (1342, 856), (1312, 868), (1296, 862), (1292, 846), (1302, 834), (1330, 820), (1366, 816), (1396, 804), (1420, 810), (1412, 798), (1378, 786), (1340, 774), (1328, 764)]
def menyentuh(k, L, asli, panel, tepi):
    """tangan potongan sendiri; bibir kacamata yang tertutup jarinya digambar utuh"""
    f = asli.astype(int); m = potong(asli, TANGAN7, 5, 4) & panel; g = lp.gemuk(m, 3) & panel; gelap = panel & (f.sum(2) < 172) & (XX > 1345); c = mulus(asli, g, gelap, 9); K = perbaiki.Kuas(c, (1255, 712, 1352, 880)); t = np.radians(np.arange(-62, 78, 4)); e = lambda rx, ry: np.stack([1276 + rx * np.cos(t), 792 + ry * np.sin(t)], 1); K.garis(e(63, 79), (22, 20, 46), 6); K.garis(e(59.5, 75), (222, 130, 72), 4.6); K.garis(e(55.6, 71), (22, 20, 46), 4); K.jadi(); d = panel & ~lp.gemuk(g, 5); c[d] = asli[d]; kaca = panel & (((XX - 1276) / 53.) ** 2 + ((YY - 792) / 68.) ** 2 < 1); q = kaca & g; c[q] = np.clip(np.array((116, 78, 110)) * BUTIR, 0, 255)[q]
    kosong = lp.poli(UK, [(1250, 778), (1314, 778), (1314, 808), (1250, 808)]); b = mulus(asli, kosong, kaca & ~lp.gemuk(kosong, 2) & (f.sum(2) < 330), 6); a, m = terus(asli, m, 'bawah', 60); a, m = ke_kanan(a, m, panel); return dasar(k, L, c, panel, tangan=(a, m), padam=(b, kosong & kaca & ~m))
KHUSUS = {'C1': memutar, 'C2': tertidur, 'C3': mengetik, 'C5': layar, 'C6': meregang, 'C7': menyentuh, 'J1': tetes, 'J2': jemuran, 'J4': dermaga, 'J5': mangkuk, 'J6': pergi, 'J7': kacamata, 'J9': sentuh}
def khusus(k, L, asli, panel, tepi): return KHUSUS.get(k, lambda *a: dasar(k, L, asli, panel))(k, L, asli, panel, tepi)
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
 ('C1b', 6.4, 9.6, ('potong', 0), [(0, (470, 262, 250)), (3.2, (470, 258, 225))], [], [c_(6.8, 1)]),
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
# ---------- isi yang bergerak ----------
SUARA = f'{D}/vo/pembuka.mp3'
AURORA = dict(kuat=5, panjang=150, tempo=.35)
def ayun(lama, r, putaran, fase): return kt(*[(round(float(t), 2), dict(r=float(r * np.sin(2 * np.pi * t / putaran + fase)))) for t in np.arange(0, lama + .3, putaran / 4)])
def riak(t0): return kt((0, dict(a=0, s=.05)), (t0 - .01, dict(a=0, s=.05)), (t0, dict(a=1, s=.08, lengkung='lurus')), (t0 + 1.6, dict(a=.55, s=.7, lengkung='cepat')), (t0 + 2.8, dict(a=0, s=1.05, lengkung='lurus')))
def taruh(x, t0): return kt((0, dict(x=x, y=-34)), (t0, dict(x=x, y=-34)), (t0 + .85, dict(x=x * .08, y=-7)), (t0 + 1.05, dict(x=0, y=0, lengkung='jatuh')), (6.1, dict(x=0, y=0)))
LANGKAH6 = kt((0, dict(x=44, y=26, s=1.2)), (.35, dict(x=44, y=26, s=1.2)), *[(round(.35 + (i + 1) * .37, 2), dict(x=44 * (1 - (i + 1) / 8), y=26 * (1 - (i + 1) / 8) - (4 if i % 2 == 0 else 0), s=1.2 - .2 * (i + 1) / 8, r=(1.2 if i % 4 < 2 else -1.2) * (i < 7))) for i in range(8)], (3.7, dict(x=0, y=0, s=1)))
def rahang9(mulai, lama, ucap): return BD([(1186, 868), (1226, 858), (1226, 910), (1170, 916), (1136, 906), (1150, 886)], (1160, 868), *ikut_suara(SUARA, mulai, lama, ucap, (0, dict(y=-2)), (lama, dict(y=-2)), y=6))
H = {
# setetes air memecah pantulan aurora, lalu airnya halus lagi
'J1': [Lt([([(27, 215), (330, 215), (300, 350), (27, 350)], None), ([(27, 30), (350, 30), (345, 80), (190, 118), (27, 128)], None)], dict(kuat=3, panjang=130, tempo=.35), mundur=(1.0, 1.0)), Lp('riak', 0, piv=(192, 217), kunci=riak(1.9)), Lp('riak', 0, piv=(192, 217), kunci=riak(2.3)), Lp('riak', 0, piv=(192, 217), kunci=riak(2.8)), Lp('atas', 0, kunci=kt((0, dict(a=1, y=-215)), (.9, dict(a=1, y=-215)), (1.88, dict(a=1, y=13, lengkung='jatuh')), (1.9, dict(a=0, y=13, lengkung='lurus')), (7.3, dict(a=0, y=13)))), Lp('bawah', 0, kunci=kt((0, dict(a=1, y=215)), (.9, dict(a=1, y=215)), (1.88, dict(a=1, y=-13, lengkung='jatuh')), (1.9, dict(a=0, y=-13, lengkung='lurus')), (7.3, dict(a=0, y=-13))))],
'J2': [Lt([([(436, 84), (770, 44), (776, 150), (640, 205), (500, 222), (440, 196)], None), ([(330, 312), (762, 312), (755, 350), (322, 350)], None)], AURORA, mundur=(1.0, 1.0)), *[Lp(n, 0, piv=v, kunci=ayun(4.3, r, 2.6 + i * .17, i * .5)) for i, ((n, (_, v)), r) in enumerate(zip(IKAN.items(), (3.4, 3.0, 3.6, 3.2, 2.8)))], *[CH(x, 278, 16, .3, .5 + i * .13, .5) for i, x in enumerate((429, 527, 618, 697))]],
# perahu berayun, sinar di patahan bangkai berdenyut pelan
'J3': [Lt([([(836, 30), (1240, 30), (1180, 110), (1090, 140), (985, 195), (860, 150)], None), ([(1120, 291), (1508, 291), (1508, 350), (1130, 350)], None)], AURORA, mundur=(1.0, 1.0), badan=BD([(770, 262), (930, 226), (982, 244), (1000, 205), (1012, 186), (1050, 188), (1060, 210), (1070, 250), (1100, 262), (1180, 356), (770, 356)], (960, 420), (0, dict(r=-1.1, y=1)), (1.7, dict(r=.9, y=-2)), (3.4, dict(r=-1.1, y=1)), (5.1, dict(r=.9, y=-2)), (6.4, dict(r=-.2)))), CH(1303, 262, 70, .3, .35, .6, '#ffb84a'), *[CH(x, 281, 18, .4, .5 + i * .2, .5, '#ffe9a0') for i, x in enumerate((1147, 1222, 1368))]],
'J3b': [Lt([([(1120, 291), (1508, 291), (1508, 350), (1130, 350)], None)], dict(kuat=2.6, panjang=60, tempo=.6), mundur=(1.0, 1.0), badan=BD([(1206, 262), (1238, 262), (1238, 300), (1206, 300)], (1222, 300), (0, dict(y=0)), (1.1, dict(y=-3)), (2.3, dict(y=1)), (3.5, dict(y=-3)), (4.9, dict(y=0)))), CH(1303, 262, 70, .3, .35, .6, '#ffb84a'), *[CH(x, 281, 18, .45, .5 + i * .2, .5, '#ffe9a0') for i, x in enumerate((1147, 1222, 1368))]],
'J4': [Lt([([(478, 430), (530, 430), (512, 520), (482, 520)], None), ([(40, 590), (890, 590), (875, 677), (30, 677)], None)], dict(kuat=2.2, panjang=48, tempo=.7), mundur=(1.0, 1.0)),
 Lp('cole', 0, badan=[BD([(76, 416), (112, 416), (112, 446), (78, 446)], (96, 450), (0, dict(r=0)), (.7, dict(r=0)), (1.2, dict(r=-7)), (5.3, dict(r=-7)))]), Lp('zainab', 0, badan=[BD([(254, 505), (300, 505), (300, 542), (252, 542)], (276, 490), (0, dict(x=0)), (.9, dict(x=3)), (1.9, dict(x=-1)), (2.9, dict(x=3)), (4.0, dict(x=0)), (5.3, dict(x=2)))]),
 Lp('mateo', 0, badan=[BD([(442, 500), (476, 500), (476, 530), (442, 530)], (438, 520), *[(round(i * .35, 2), dict(x=[0, 2.5, 0, -2.5][i % 4], y=[-1.5, 0, 1.5, 0][i % 4])) for i in range(16)])]), Lp('hana', 0, badan=[BD([(634, 428), (668, 428), (668, 456), (634, 456)], (650, 462), (0, dict(r=0)), (2.4, dict(r=0)), (2.9, dict(r=8)), (4.0, dict(r=8)), (4.5, dict(r=0)), (5.3, dict(r=0)))]),
 Lp('bayu', 0, badan=[BD([(814, 446), (850, 446), (850, 486), (814, 486)], (826, 488), (0, dict(r=-4)), (3.0, dict(r=-4)), (3.7, dict(r=6, y=2)), (5.3, dict(r=6, y=2))), BD([(842, 528), (872, 528), (872, 556), (842, 556)], (850, 530), (0, dict(r=0)), (3.2, dict(r=0)), (3.6, dict(r=-9)), (4.0, dict(r=0)), (4.4, dict(r=-9)), (4.8, dict(r=0)), (5.3, dict(r=0)))])],
# mangkuk pertama, lalu yang kedua, sengaja berdampingan; baru uapnya menyatu
'J5': [Lt(mundur=(1.0, 1.0)), Lp('kiri', 0, kunci=taruh(-58, .25)), Lp('kanan', 0, kunci=taruh(58, 1.5)), Lp('uap', 0, [([(1105, 500), (1108, 395), (1150, 372), (1280, 372), (1335, 450), (1300, 505)], (1215, 510))], tiup(10, 1, -.2, .5, kibar=.6, tempo=.7), kunci=kt((0, dict(a=0, y=16)), (2.6, dict(a=0, y=16)), (3.9, dict(a=1, y=0)), (6.1, dict(a=1, y=-2))))],
'J6': [Lt([([(292, 886), (280, 850), (284, 820), (310, 798), (298, 770), (300, 742), (330, 722), (362, 712), (358, 738), (326, 754), (324, 770), (350, 795), (346, 816), (314, 842), (320, 885)], (305, 890))], tiup(9, 1, -.2, .5, kibar=.6, tempo=.7), mundur=(1.0, 1.0)), Lp('cole', 0, piv=(138, 957), kunci=LANGKAH6), *[CH(x, y, 20, .35, .5 + i * .2, .4) for i, (x, y) in enumerate(((227, 850), (77, 880), (200, 878)))]],
'J7': [Lt(mundur=(1.0, 1.0), badan=[BD([(520, 872), (606, 868), (612, 930), (560, 960), (500, 930)], (540, 880), (0, dict(y=-7)), (.5, dict(y=-7)), (1.3, dict(y=2)), (2.4, dict(y=-2)), (3.6, dict(y=1)), (5.0, dict(y=-2)), (7.3, dict(y=0)))]), *[Lp(n, 0, lingkar=(cx, cy, rx, ry), kunci=kt((0, dict(x=-10, y=22)), (.5, dict(x=-10, y=22)), (2.6, dict(x=0, y=0)), (4.4, dict(x=3, y=-2)), (7.3, dict(x=0, y=0)))) for n, (cx, cy, rx, ry) in LENSA.items()], CH(500, 868, 26, .35, .35, .6, '#ffb84a'), CH(612, 842, 22, .35, .35, .6, '#ffb84a')],
'J8': [Lt([([(882, 884), (888, 858), (905, 836), (955, 834), (960, 815), (942, 795), (945, 768), (968, 750), (1024, 734), (1022, 764), (986, 772), (974, 790), (984, 815), (970, 847), (940, 852), (916, 864), (906, 884)], (892, 888))], tiup(8, 1, -.2, .5, kibar=.6, tempo=.7), mundur=(1.0, 1.0), badan=BD([(806, 846), (888, 838), (892, 868), (860, 882), (812, 880)], (850, 840), *ikut_suara(SUARA, 38.0, 3.3, [(.3, 2.9)], (0, dict(y=-3)), (3.3, dict(y=-3)), y=6))), CH(730, 842, 22, .5, .6, .5, '#e8f6e0')],
# tangannya mendekat, ragu, dan berhenti sejengkal dari lambung; bangkainya menjawab sekali
'J9': [Lt(mundur=(1.0, 1.0), badan=[rahang9(48.6, 5.6, [(.7, 4.9)])]), CH(1450, 960, 130, .3, .1, 0, '#ffb84a', kunci=kt((0, dict(kuat=.1)), (3.9, dict(kuat=.1)), (4.35, dict(kuat=.85)), (5.2, dict(kuat=.15)), (5.6, dict(kuat=.1)))), Lp('lengan', 0, piv=(1250, 990), kunci=kt((0, dict(x=-46, y=34, r=-9)), (.5, dict(x=-46, y=34, r=-9)), (1.8, dict(x=-20, y=14, r=-4)), (2.3, dict(x=-26, y=18, r=-5)), (3.6, dict(x=-9, y=6, r=-1.5)), (4.3, dict(x=-9, y=6, r=-1.5)), (4.55, dict(x=-15, y=10, r=-3, lengkung='cepat')), (5.6, dict(x=-11, y=8, r=-2))))],
'J9b': [Lt(mundur=(1.0, 1.0), badan=[rahang9(54.2, 4.2, [(.4, 2.7)]), BD([(1065, 705), (1228, 705), (1236, 855), (1150, 860), (1080, 850)], (1130, 900), (0, dict(r=0)), (.5, dict(r=-1.6, x=-2)), (1.6, dict(r=.4)), (2.6, dict(r=-1.2, x=-1)), (4.2, dict(r=0)))]), Lp('lengan', 0, piv=(1250, 990), kunci=kt((0, dict(x=-11, y=8, r=-2)), (4.2, dict(x=-9, y=6, r=-1.5))))],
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
BICARA = bicara_(17.4, 5.6, [(.3, 4.5)])
KEDIP = lambda *t: kt(*[(a, dict(kuat=b, lengkung='lurus')) for a, b in t])
def sekar_(k): return BD([(395, 30), (560, 30), (560, 172), (520, 185), (440, 182), (395, 150)], (520, 190), *k)
H |= {
# rekaman diputar, dihentikan, lalu diputar lagi: terlihat dari cahaya layar di wajah Sekar
'C1': [Lt(mundur=(1.0, 1.0), badan=[sekar_([(0, dict(r=0)), (2.2, dict(r=.8)), (4.4, dict(r=-.4)), (6.4, dict(r=.4))]), BD([(330, 32), (440, 32), (430, 90), (400, 210), (330, 210)], (440, 80), (0, dict(r=0)), (1.8, dict(r=-1.6)), (3.6, dict(r=.8)), (5.2, dict(r=-1.2)), (6.4, dict(r=0)))]), Lp('tangan', 0, piv=(420, 262), kunci=ketuk(6.4, 1.0, 1.4)), CH(846, 200, 90, .4, 2.1, .5, '#c9c6ff'), CH(200, 150, 70, .3, 1.7, .5, '#ffc46a'), CH(738, 172, 40, .35, .35, .6, '#ffb84a')],
'C1b': [Lt(mundur=(1.0, 1.0)), Lp('tangan', 0, piv=(420, 262), kunci=kt((0, dict(y=0)), (.42, dict(y=-3)), (.52, dict(y=3, lengkung='cepat')), (.75, dict(y=0)), (1.5, dict(y=-3)), (1.6, dict(y=3, lengkung='cepat')), (1.85, dict(y=0)), (3.2, dict(y=0)))), CH(560, 200, 190, .3, 0, 0, '#c9c6ff', kunci=KEDIP((0, .3), (.52, .3), (.54, 0), (1.6, 0), (1.62, .5), (2.0, .25), (2.3, .4), (2.7, .2), (3.2, .35)))],
'C2': [Lt(mundur=(1.0, 1.0)), Lp('kepala', 0, piv=(1196, 142), kunci=kt((0, dict(r=-3, y=1)), (1.6, dict(r=-8, y=3)), (2.4, dict(r=-7, y=2.5)), (3.1, dict(r=-10, y=4)), (3.35, dict(r=1.5, y=-1, lengkung='cepat')), (3.7, dict(r=0, y=0)), (7.8, dict(r=0, y=0)))), Lp('mulut', 0, piv=(1196, 142), kunci=kt((0, dict(r=-3, y=1)), (1.6, dict(r=-8, y=3)), (2.4, dict(r=-7, y=2.5)), (3.1, dict(r=-10, y=4)), (3.35, dict(r=1.5, y=-1, lengkung='cepat')), (3.7, dict(r=0, y=0)), (7.8, dict(r=0, y=0)))), CH(1002, 88, 80, .3, .7, .3, '#ffd27a')],
'C2b': [Lt(mundur=(1.0, 1.0)), Lp('kepala', 0, piv=(1196, 142), kunci=kt((0, dict(r=0)), (1.4, dict(r=-1.5)), (2.8, dict(r=1)), (4.2, dict(r=-1)), (5.6, dict(r=0)))), Lp('mulut', 0, piv=(1196, 142), kunci=BICARA)],
# jarinya berhenti di udara
'C3': [Lt(mundur=(1.0, 1.0)), Lp('kiri', 0, kunci=ketuk(3.0, .05, 1.2, 0, 5)), Lp('kanan', 0, kunci=ketuk(3.0, .05, 1.05, .12, 5)), CH(40, 520, 150, .3, 1.2, .3, '#d6d4ff')],
'C4': [Lt(mundur=(1.0, 1.0), badan=[BD([(520, 372), (772, 372), (772, 560), (690, 590), (600, 590), (520, 560)], (650, 610), (0, dict(r=-2.5, y=3)), (.5, dict(r=-2.5, y=3)), (.9, dict(r=1, y=-1)), (1.4, dict(r=0, y=0)), (3.0, dict(r=0, y=0)))]), J_('cahaya', x=560 - 768, y=520 - 512, jari=150, kuat=.5, denyut=0, tempo=0, warna='#d6d4ff', kunci=kt((0, dict(x=430 - 768, kuat=0)), (.3, dict(x=470 - 768, kuat=.2)), (1.0, dict(x=640 - 768, kuat=.6)), (1.7, dict(x=600 - 768, kuat=.3)), (3.0, dict(x=590 - 768, kuat=.26))))],
# malam, tebing, kapal musuh, cahaya yang datang; sesudah itu layarnya cuma malam lagi
'C5': [Lt([([(790, 594), (1505, 594), (1505, 656), (776, 656)], None), ([(878, 455), (925, 455), (932, 598), (890, 598)], None), ([(1396, 440), (1450, 440), (1436, 598), (1390, 598)], None)], dict(kuat=2.4, panjang=52, tempo=1.0), mundur=(1.0, 1.0)), Lp('kapal', 0, piv=(1163, 480), kunci=kt((0, dict(a=0, s=.12, x=-20, y=34)), (2.0, dict(a=0, s=.12, x=-20, y=34)), (2.3, dict(a=1, s=.2, x=-18, y=30)), (4.0, dict(a=1, s=1, x=0, y=0, lengkung='cepat')), (5.0, dict(a=1, s=1.02, x=2, y=-3)), (6.4, dict(a=1, s=.7, x=70, y=-24)), (7.1, dict(a=0, s=.3, x=170, y=-50)), (8.3, dict(a=0, s=.3, x=170, y=-50)))), Lp('bola', 0, piv=(1163, 500), kunci=kt((0, dict(a=0, s=.05)), (4.4, dict(a=0, s=.05)), (4.42, dict(a=1, s=.08, lengkung='lurus')), (5.3, dict(a=1, s=1.0, lengkung='jatuh')), (5.75, dict(a=1, s=3.4, lengkung='lurus')), (5.95, dict(a=0, s=5, lengkung='lurus')), (8.3, dict(a=0, s=5)))), CH(1163, 500, 60, .5, 0, 0, '#ffd27a', kunci=KEDIP((0, 0), (4.2, 0), (4.5, .8), (5.4, .5), (5.9, 0), (8.3, 0)))],
'C1c': [Lt(mundur=(1.0, 1.0), badan=[sekar_([(0, dict(r=0)), (.5, dict(r=2.5, x=3)), (2.0, dict(r=1.5, x=2)), (3.4, dict(r=3, x=4)), (5.0, dict(r=2.4, x=3))]), BD([(505, 148), (532, 146), (534, 172), (508, 174)], (520, 146), *ikut_suara(SUARA2, 37.3, 5.0, [(.3, 4.2)], (0, dict(y=0)), (5.0, dict(y=0)), y=3))]), CH(560, 130, 130, .22, .6, .3, '#c9c6ff')],
'C4b': [Lt(mundur=(1.0, 1.0)), CH(590, 520, 150, .26, .3, .2, '#d6d4ff')],
# latarnya yang menjauh, bukan kameranya: lorong itu meregang sementara Bayu diam
'C6': [('latar', dict(piv=(566, 886), kunci=kt((0, dict(s=2.1)), (.5, dict(s=2.1)), (4.2, dict(s=1.0, lengkung='halus')), (4.6, dict(s=1.0))))), Lp('bayu', 0, piv=(560, 1002), kunci=kt((0, dict(s=1.0)), (.5, dict(s=1.0)), (4.2, dict(s=1.07, lengkung='halus')), (4.6, dict(s=1.07))))],
'C7': [Lt(mundur=(1.0, 1.0), badan=[BD([(1216, 925), (1295, 920), (1296, 985), (1220, 985)], (1230, 920), gemetar=.7)]), Lp('padam', 0, kunci=kt((0, dict(a=0)), (4.2, dict(a=0)), (4.25, dict(a=1, lengkung='lurus')), (4.4, dict(a=1)), (4.45, dict(a=0, lengkung='lurus')), (4.9, dict(a=0)), (4.95, dict(a=1, lengkung='lurus')), (7.4, dict(a=1)))), Lp('tangan', 0, piv=(1460, 1000), kunci=kt((0, dict(x=70, y=230, r=14)), (.4, dict(x=70, y=230, r=14)), (2.0, dict(x=14, y=22, r=3)), (2.5, dict(x=16, y=24, r=3)), (3.1, dict(x=0, y=0, r=0)), (7.4, dict(x=0, y=0, r=0))))],
}
if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True)
    for k in BENTUK:
        if os.path.exists(f'{L}/{k}.json'): os.remove(f'{L}/{k}.json')
    for n, f in (('halaman-fjord', perbaiki.fjord), ('halaman-cincin', perbaiki.cincin)):
        g = f(); b = f'{L}/{n}.png'
        if not os.path.exists(b) or (np.array(Image.open(b)) != g).any(): Image.fromarray(g).save(b)
    for nama, hal, urut, awal in (('buka', 'halaman-fjord', URUT, '"suara":"manga/fase-3/3.2/vo/pembuka.mp3",'), ('cincin', 'halaman-cincin', URUT_C, '')):
        out = susun(hal, urut, L, BENTUK, P, LAIN, H)
        for x in out: x['halaman'].pop('keluar', None)
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/gerak-{nama}.json', 'w').write('{' + awal + '"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel sampai', out[-1]['selesai'], 'detik')
