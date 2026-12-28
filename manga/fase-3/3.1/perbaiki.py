#!/usr/bin/env python3
"""Membetulkan halaman misi 3.1 lewat kode, tanpa CX. Pakai: python3 manga/fase-3/3.1/perbaiki.py
halaman-tenda-gabungan.png, halaman-api-gabungan.png, dan halaman-geladak-gabungan.png; file asli CX tidak diubah.
Kotak penerjemah dan layar di pergelangan disalin dari gambar CX itu sendiri (kotak Zainab, layar di panel 8 tenda), jadi garis dan nadanya sama."""
import importlib.util, os
import cv2, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); _s = importlib.util.spec_from_file_location('alat_gambar', f'{D}/../../fase-2/2.3-tengah/perbaiki.py'); alat = importlib.util.module_from_spec(_s); _s.loader.exec_module(alat)
Kuas, mulus, daerah = alat.Kuas, alat.mulus, alat.daerah
def tempel(a, dari, m, pangkal, tujuan, putar, skala, garis=1.3):
    """potongan m dari gambar `dari` ditempel ke a: pangkal jatuh di tujuan, diputar berlawanan jarum jam. Garis luarnya digambar di ukuran jadi, jadi tebalnya sama dengan sekitarnya"""
    k = 6; ys, xs = np.nonzero(m); h = int(np.hypot(np.ptp(xs), np.ptp(ys)) * skala) + 6; b = np.pad(a, ((h, h), (h, h), (0, 0)), 'edge'); ox, oy = int(tujuan[0]) - h, int(tujuan[1]) - h; Y, X = np.mgrid[0:2 * h * k, 0:2 * h * k]; X = (X + .5) / k + ox - tujuan[0]; Y = (Y + .5) / k + oy - tujuan[1]; r = np.radians(putar); c, s = np.cos(r) / skala, np.sin(r) / skala
    sx, sy = np.floor(c * X - s * Y + pangkal[0] + .5).astype(int).clip(0, 1535), np.floor(s * X + c * Y + pangkal[1] + .5).astype(int).clip(0, 1023); w = m[sy, sx].astype(np.uint8); e = int(round(garis * k)); luar = cv2.dilate(w, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * e + 1, 2 * e + 1))); t = b[oy + h:oy + 3 * h, ox + h:ox + 3 * h]; g = np.repeat(np.repeat(t, k, 0), k, 1); g[luar > 0] = NAVY; g[w > 0] = dari[sy, sx][w > 0]; kecil = cv2.resize(g, (2 * h, 2 * h), interpolation=cv2.INTER_AREA); u = cv2.resize(luar.astype(np.float32), (2 * h, 2 * h), interpolation=cv2.INTER_AREA) > .3; t[u] = kecil[u]; a[:] = b[h:-h, h:-h]
NAVY = (22, 20, 46)
def buka(n): return np.array(Image.open(f'{D}/halaman-{n}.png').convert('RGB'))
def tenda():
    a = buka('tenda'); asal = a.copy(); f = asal.astype(int)
    # panel 3: iris Cole yang melirik ke kanan, dan kotak penerjemah di telinga kanannya
    K = Kuas(a, (1336, 86, 1380, 114)); K.isi([(1347, 97), (1354, 97), (1361, 99), (1368, 103.4), (1364, 105.6), (1357, 104.6), (1351, 101)], (250, 226, 196)); K.isi([(1358.6, 98.2), (1362.6, 99.4), (1366, 102.6), (1365, 105.4), (1361, 105.4), (1358.4, 102.4)], (40, 34, 58)); K.garis([(1345.5, 95.6), (1352, 95.4), (1359, 97), (1364, 99.6), (1369, 104.4)], NAVY, 1.7); K.garis([(1351, 102), (1357, 105.6), (1364, 106.6)], (150, 78, 62), .9); K.isi([(1360, 99.6), (1361.4, 99.6), (1361.4, 101), (1360, 101)], (246, 232, 214)); K.jadi()
    kotak = daerah([(1052, 480), (1056, 475), (1083, 474), (1089, 478), (1090, 495), (1086, 501), (1060, 503), (1053, 498)]); tempel(a, asal, kotak, (1071, 488), (1292, 112), -6, .86)
    # panel 7: kotak di penutup telinga kanan Bayu (kiri gambar)
    tempel(a, asal, kotak, (1071, 488), (191, 792), -14, .66)
    # panel 2 dan 9: layar di pergelangan kiri Cole, disalin dari panel 8 dalam keadaan mati
    s = asal.copy(); g = daerah([(557, 815), (612, 838), (588, 877), (533, 851)]) & (f[..., 0] > 200) & (f[..., 2] > 60); s[g] = np.clip(np.array((66, 56, 80)) + (f[g].sum(1, keepdims=True) - 600) * .06, 0, 255); jam = daerah([(553, 799), (563, 799), (621, 827), (630, 838), (627, 851), (604, 890), (592, 902), (580, 900), (521, 867), (514, 857), (516, 845)])
    def pita(q, terang):  # tali jam: gelap di luar, cokelat di dalam, satu sisi kena cahaya
        K = Kuas(a, (min(x for x, _ in q) - 4, min(y for _, y in q) - 4, max(x for x, _ in q) + 5, max(y for _, y in q) + 5)); K.isi(q, (104, 58, 66)); K.garis([*q, q[0]], NAVY, 2.2); K.garis(terang, (206, 118, 78), 1.5); K.jadi()
    pita([(652, 319), (702, 317), (702, 332), (650, 334)], [(653, 321.5), (701, 319.5)]); tempel(a, s, jam, (572, 850), (677, 325.5), 24, .4)
    pita([(778, 927), (802, 935), (808, 1001), (784, 1002)], [(780.5, 929.5), (786.5, 1000)]); tempel(a, s, jam, (572, 850), (794, 965), -62, .45)
    return a
def api():
    a = buka('api'); asal = a.copy(); f = asal.astype(int); yy, xx = np.mgrid[0:1024, 0:1536]
    def hapus(a, q, terang, s=6): d = daerah(q); m = d & (f.sum(2) > terang); m = cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool); b = cv2.dilate(d.astype(np.uint8), np.ones((25, 25), np.uint8)).astype(bool) & (f.sum(2) > 110) & (f.sum(2) < 190); return mulus(a, m, b & ~m, s)
    # panel 8: jejak kaki yang melayang di langit. Panel 2: garis getar di dekat tangan Hana
    a = hapus(a, [(1362, 744), (1395, 718), (1424, 700), (1440, 688), (1480, 687), (1480, 706), (1460, 730), (1438, 764), (1406, 787), (1362, 787)], 178); a = hapus(a, [(1007, 202), (1024, 202), (1024, 228), (1007, 228)], 150, 4)
    # panel 7: baret Cole di atas peti
    baret = daerah([(1143, 862), (1149, 842), (1173, 814), (1210, 795), (1250, 779), (1290, 770), (1332, 772), (1368, 787), (1389, 810), (1390, 832), (1380, 851), (1366, 870), (1330, 873), (1290, 869), (1240, 882), (1192, 890), (1155, 888), (1144, 876)]); K = Kuas(a, (930, 832, 1002, 852)); K.isi([(940, 843), (960, 846.4), (994, 843.4), (990, 846.6), (960, 848), (940, 846)], (120, 62, 60)); K.jadi(); tempel(a, asal, baret, (1266, 884), (964, 845), 0, .25)
    # panel 5: telinga kanan Zainab tidak terlihat dari sini, jadi kotaknya hilang dan kerudungnya menutup
    K = Kuas(a, (1228, 394, 1270, 440)); K.isi([(1236, 400), (1244, 404), (1249.6, 414), (1251, 425), (1246, 426), (1240, 422), (1238, 410)], (174, 84, 60)); K.isi([(1239, 401), (1246, 398), (1262, 398), (1262, 420), (1257, 434), (1251, 430), (1250.4, 418), (1246, 406)], (226, 134, 60)); K.garis([(1236, 400.4), (1241, 403.6), (1246, 408.4), (1249.6, 415), (1251, 424), (1250, 431)], NAVY, 1.8); K.garis([(1257.6, 397), (1258.6, 408), (1257.8, 420), (1254.6, 433)], (112, 58, 52), 1.5); K.garis([(1249, 400), (1254, 409), (1254.6, 418)], (170, 92, 52), 1.1); K.jadi()
    # panel 1 dan 3: kotak di penutup telinga kanan Bayu
    kotak = daerah([(120, 783), (125, 778), (163, 778), (170, 783), (173, 792), (170, 813), (164, 819), (126, 819), (120, 812)]); tempel(a, asal, kotak, (146, 798), (478, 117), -6, .25); tempel(a, asal, kotak, (146, 798), (206, 461), 8, .55)
    return a
PERCIK = [(1176, 988), (1300, 938), (1352, 930), (1372, 926), (1410, 950), (1412, 970), (1436, 990), (1442, 1003), (1176, 1003)]
def geladak():
    """panel 9: pita amber pindah ke lengan kiri, dan bendera-bendera terpantul di kacamata. Panel 10: roda kiri hilang, sudut kotaknya turun menggesek geladak, dan percikannya di sana"""
    a = buka('geladak'); asal = a.copy(); f = asal.astype(int); yy, xx = np.mgrid[0:1024, 0:1536]; b2 = ((yy // 2 + xx // 2) % 2)[..., None] * 2 - 1
    # pita lama menjadi kain lengan
    q = daerah([(578, 793), (580, 784), (590, 776), (602, 773), (618, 773), (632, 784), (640, 797), (640, 810), (631, 822), (628, 820), (628, 806), (622, 796), (612, 790), (600, 787), (588, 789)]) & (f[..., 0] > 170) & (f[..., 0] - f[..., 2] > 95); q = cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & daerah([(582, 792), (586, 779), (602, 772), (620, 772), (642, 796), (641, 812), (630, 823), (627, 806), (610, 788)]); gelap = np.clip((xx - 612) / 34., 0, 1)[..., None]; w = np.array((142, 80, 106)) * (1 - gelap) + np.array((92, 54, 84)) * gelap; a[q] = np.clip(w * (1 + .035 * b2), 0, 255)[q]; K = Kuas(a, (572, 768, 646, 828)); K.garis([(580, 790), (584, 784), (590, 778.6), (596, 775)], (250, 166, 92), 2.6); K.garis([(606, 774), (616, 782), (622, 792)], (92, 54, 84), 1.6); K.jadi()
    # pita di lengan kirinya
    P = [(789, 773.4), (794.6, 780), (801, 789.6), (794.6, 793), (789, 798.6), (784.4, 806), (779.6, 802), (775, 796.4), (778.6, 787), (783, 779)]; K = Kuas(a, (768, 766, 810, 814)); K.isi(P, (244, 156, 40)); K.isi([(778, 789), (783, 795), (788, 800), (784.4, 806), (775, 796.4)], (206, 112, 44)); K.isi([(789, 773.4), (801, 789.6), (797.6, 791.4), (786.6, 776)], (255, 206, 84)); K.garis([(789, 773.4), (783, 779), (778.6, 787), (775, 796.4), (784.4, 806), (789, 798.6), (794.6, 793), (801, 789.6)], NAVY, 1.4); K.jadi()
    # bendera di kedua lensa
    for x0, x1, y0, dy in ((671, 691, 669.4, -2.6), (711, 728.6, 667.6, 3.4)):
        K = Kuas(a, (int(x0) - 3, 656, int(x1) + 5, 684)); W = ((204, 58, 52), (252, 232, 204), (112, 74, 134), (238, 176, 60), (88, 138, 124)); n = 5; t = lambda u: (x0 + (x1 - x0) * u, y0 + dy * u + 1.6 * 4 * u * (1 - u))
        K.garis([t(u) for u in np.linspace(0, 1, 9)], (70, 40, 56), .9)
        for i in range(n): u0, u1 = (i + .12) / n, (i + .9) / n; (ax, ay), (bx, by) = t(u0), t(u1); h = 4.6 - .3 * i; K.isi([(ax, ay), (bx, by), (bx - .4, by + h), ((ax + bx) / 2, ay + h - .8), (ax + .3, ay + h + .3)], W[i])
        K.jadi()
    # kotak alat: roda kecil dihapus, sudut depannya turun sampai geladak
    percik = daerah(PERCIK) & (f[..., 0] > 205) & (f[..., 1] > 120) & (f[..., 0] - f[..., 2] > 85) & ~((xx > 1408) & (yy < 975)); percik = cv2.dilate(percik.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool); c = asal.copy(); m = percik & (yy < 972); c[m] = np.clip(np.array((32, 24, 48)) * (1 + .02 * b2), 0, 255)[m]; lantai = lambda ys, xs: asal[ys, 1052 + np.abs((xs - 1052) % 44 - 22)]
    ys, xs = np.nonzero(percik & (yy >= 972)); c[ys, xs] = lantai(ys, xs); roda = daerah([(1172, 962), (1186, 944), (1216, 944), (1232, 956), (1230, 980), (1214, 1000), (1172, 1000)]); ys, xs = np.nonzero(roda & (yy > 948)); c[ys, xs] = lantai(ys, xs)
    ys, xs = np.nonzero(daerah([(1196, 962), (1240, 944), (1420, 930), (1412, 966), (1320, 974), (1226, 978)]) & (c.astype(int).sum(2) > 170)); c[ys, xs] = (32, 24, 48); d = c.copy()
    for x in range(1163, 1412):
        bawah = np.interp(x, [1163, 1167, 1222, 1223, 1230, 1412], [958, 961, 942, 942, 948, 903]); turun = 30 * (1 - (x - 1163) / 249.) ** 1.1; y0 = int(bawah - 62); y1 = int(round(bawah + turun)); y = np.arange(y0, y1 + 1); d[y, x] = c[np.round(y0 + (y - y0) * (bawah - y0) / max(1, y1 - y0)).astype(int), x]
    kiri = daerah([(1100, 880), (1172, 880), (1164, 962), (1100, 962)]) & (xx < 1163); d[kiri] = c[kiri]; bay = (((xx - 1205) / 62.) ** 2 + ((yy - 990) / 5.) ** 2 < 1) & (d.astype(int).sum(2) > 150) & (yy > 984); d[bay] = np.clip(d * .5, 0, 255)[bay]
    a[daerah([(1140, 860), (1420, 860), (1420, 1002), (1140, 1002)])] = d[daerah([(1140, 860), (1420, 860), (1420, 1002), (1140, 1002)])]; sisa = daerah([(1385, 975), (1442, 985), (1452, 1002), (1385, 1002)]) & (a.astype(int).sum(2) > 480); ys, xs = np.nonzero(cv2.dilate(sisa.astype(np.uint8), np.ones((3, 3), np.uint8))); a[ys, xs] = lantai(ys, xs); geladak.tanpa_percik = a.copy(); Y, X = np.nonzero(daerah([(1160, 900), (1420, 900), (1420, 1002), (1160, 1002)])); sx = np.round(1440 - (X - 1168) / .82).astype(int); sy = np.round(1000 - (990 - Y) / .9).astype(int); ok = (sx > 1160) & (sx < 1442) & (sy > 920) & (sy < 1003); Y, X, sx, sy = Y[ok], X[ok], sx[ok], sy[ok]; api = (percik & (f[..., 0] > 190) & (f[..., 0] - f[..., 2] > 70))[sy, sx]; topeng = np.zeros((1024, 1536), bool); a[Y[api], X[api]] = asal[sy[api], sx[api]]; topeng[Y[api], X[api]] = True; geladak.percik = topeng; return a
if __name__ == '__main__':
    for n, h in (('tenda', tenda), ('api', api), ('geladak', geladak)): Image.fromarray(h()).save(f'{D}/halaman-{n}-gabungan.png')
