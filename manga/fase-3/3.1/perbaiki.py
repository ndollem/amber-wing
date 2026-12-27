#!/usr/bin/env python3
"""Membetulkan halaman misi 3.1 lewat kode, tanpa CX. Pakai: python3 manga/fase-3/3.1/perbaiki.py
halaman-tenda-gabungan.png dan halaman-api-gabungan.png; file asli CX tidak diubah.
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
if __name__ == '__main__':
    for n, h in (('tenda', tenda), ('api', api)): Image.fromarray(h()).save(f'{D}/halaman-{n}-gabungan.png')
