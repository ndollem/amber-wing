#!/usr/bin/env python3
"""Halaman tokoh 4.4 yang sudah dibetulkan. Pakai: python3 manga/fase-4/4.4/perbaiki.py -> halaman-dekat-N-gabungan.png. Berkas asli CX tidak diubah."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
def satu():
    a = buka(f'{D}/halaman-dekat-1.png'); K = Kuas(a, (644, 478, 690, 512))   # panel 4: kain merah di pergelangan kiri Bayu
    K.isi([(645, 489), (651, 486), (663, 490.6), (674, 486), (676.6, 496), (665, 502), (650, 499)], NAVY); K.isi([(647, 490), (652, 488), (663, 492.4), (673, 488.4), (674.6, 495), (664.6, 500), (651.6, 497)], (196, 46, 50)); K.garis([(650, 491.6), (663, 495.6), (673.6, 491)], (236, 92, 70), 1.4); K.isi([(671, 496), (677, 495), (682, 508), (676, 506), (673, 510)], (176, 38, 48)); K.jadi(); return a
MASUK = [[(826, 100), (900, 128), (1000, 120), (1090, 156), (1141, 184)], [(842, 230), (930, 206), (1030, 222), (1100, 200), (1140, 198)], [(860, 320), (940, 270), (1040, 262), (1110, 222), (1143, 208)], [(960, 334), (1040, 306), (1080, 250), (1130, 232), (1149, 216)], [(1130, 322), (1120, 290), (1150, 262), (1156, 240), (1159, 224)], [(1300, 310), (1262, 276), (1220, 268), (1196, 236), (1178, 216)], [(960, 58), (1010, 100), (1080, 104), (1130, 146), (1149, 170)], [(1110, 48), (1100, 84), (1140, 110), (1146, 140), (1156, 158)], [(1230, 40), (1206, 74), (1180, 96), (1182, 130), (1168, 156)], [(1420, 288), (1350, 262), (1290, 238), (1230, 236), (1182, 210)]]
def garis_peta(a, i, u=1.):
    """garis serangan ke-i di peta, dari tepi ke bidak; u = bagian yang sudah tergambar. Mengembalikan gambar dan topengnya"""
    f = a.astype(int); kertas = daerah([(816, 74), (1296, 30), (1426, 292), (1060, 340), (844, 340)]) & (f[..., 0] > 150) & (f[..., 0] - f[..., 2] > 60) & ~daerah([(1142, 176), (1156, 158), (1174, 158), (1184, 190), (1184, 222), (1142, 222)]) & ~daerah([(1174, 196), (1186, 160), (1236, 98), (1330, 66), (1360, 110), (1310, 164), (1250, 200), (1190, 208)])
    b = a.copy(); q = np.array(MASUK[i], float); t = np.linspace(0, 1, 60); T_ = np.linspace(0, 1, len(q)); c = np.stack([np.interp(t, T_, q[:, k]) for k in (0, 1)], 1); c = np.stack([np.convolve(np.pad(c[:, k], 5, 'edge'), np.ones(11) / 11, 'valid') for k in (0, 1)], 1); c = c[:max(2, int(60 * u))]; K = Kuas(b, (812, 26, 1430, 342)); K.garis([tuple(p) for p in c], (150, 34, 44), 3.)
    if u >= 1: v = c[-1] - c[-8]; v /= np.linalg.norm(v); n = np.array((-v[1], v[0])); e = c[-1] + v * 2; K.isi([tuple(e), tuple(e - v * 11 + n * 6), tuple(e - v * 11 - n * 6)], (150, 34, 44))
    K.jadi(); return b, kertas & (np.abs(b.astype(int) - a).max(2) > 8)
def pesawat(a, x, y, s, r):
    """pesawat kecil Bayu di tengah lingkaran, seperti di gambar Sekar yang asli (2.2)"""
    K = Kuas(a, (int(x - s * 1.4), int(y - s * 1.4), int(x + s * 1.4) + 1, int(y + s * 1.4) + 1)); c, d = np.cos(np.radians(r)), np.sin(np.radians(r)); P = lambda *q: [(x + (u * c - v * d) * s, y + (u * d + v * c) * s) for u, v in q]; K.isi(P(*[(1.15 * np.cos(t), 1.15 * np.sin(t)) for t in np.linspace(0, 6.283, 20)]), (250, 204, 134)); K.garis(P((0, -.8), (0, .8)), NAVY, s * .26); K.garis(P((-.8, .1), (0, -.18), (.8, .1)), NAVY, s * .22); K.garis(P((-.36, .74), (0, .58), (.36, .74)), NAVY, s * .18); K.jadi()
def dua(peta=True):
    a = buka(f'{D}/halaman-dekat-2.png'); asal = a.copy(); pesawat(a, 1259, 485.6, 9.4, 34); pesawat(a, 1296.6, 922, 6.4, 34)
    # panel 5: jam tangannya di pergelangan kiri. Potongannya dicerminkan dan diputar ke lengan satunya, lalu kulit pergelangan kanannya diteruskan
    j = gemuk(daerah([(1372, 572), (1384, 560), (1402, 554), (1430, 557), (1431, 553), (1444, 553), (1462, 568), (1466, 600), (1452, 594), (1434, 580), (1404, 581), (1384, 590), (1374, 600)]), 2); th = np.radians(28); k = .98; cs, sn = np.cos(th) * k, np.sin(th) * k; sx, sy, dx, dy = 1420, 570, 966, 556; M = np.float32([[-cs, -sn, dx + cs * sx + sn * sy], [-sn, cs, dy + sn * sx - cs * sy]]); w = cv2.warpAffine(asal, M, (1536, 1024), flags=cv2.INTER_NEAREST); m = cv2.warpAffine(j.astype(np.uint8), M, (1536, 1024), flags=cv2.INTER_NEAREST) > 0
    g = gemuk(j, 2) & daerah([(1360, 542), (1490, 542), (1490, 612), (1360, 612)]); kiri_, kanan_ = np.array([(1370, 536), (1374, 562), (1373, 582), (1364, 612)]), np.array([(1461, 536), (1464, 566), (1465, 612)]); xl, xr = np.interp(YY, kiri_[:, 1], kiri_[:, 0]), np.interp(YY, kanan_[:, 1], kanan_[:, 0]); teduh = xr - 17 - (YY - 540) * .06
    for q, w_ in ((g & (XX >= xl) & (XX < teduh), daerah([(1392, 500), (1436, 500), (1436, 540), (1392, 540)])), (g & (XX >= teduh) & (XX <= xr), daerah([(1446, 500), (1460, 500), (1458, 542), (1444, 542)])), (g & (XX > xr), daerah([(1474, 540), (1500, 540), (1500, 610), (1474, 610)])), (g & (XX < xl), daerah([(1330, 540), (1356, 540), (1356, 580), (1330, 580)]))): a[q] = isi_bintik(a, q, w_, 9, w_)[q]
    K = Kuas(a, (1354, 530, 1480, 616)); K.garis([(x + 3.6, y) for x, y in kiri_], (252, 184, 100), 3.); K.garis([tuple(v) for v in kiri_], NAVY, 2.4); K.garis([tuple(v) for v in kanan_], NAVY, 2.4); K.jadi(); a[m] = w[m]
    if peta:
        for i in range(len(MASUK)): b, n = garis_peta(a, i); a[n] = b[n]
    return a
def tiga_(): return buka(f'{D}/halaman-dekat-3.png')
if __name__ == '__main__':
    for n, f in ((1, satu), (2, dua), (3, tiga_)): Image.fromarray(f()).save(f'{D}/halaman-dekat-{n}-gabungan.png')
