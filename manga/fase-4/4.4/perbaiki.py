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
def dua(peta=True):
    a = buka(f'{D}/halaman-dekat-2.png'); asal = a.copy()
    # kertas Sekar: peta 17 jejak yang sama dengan di 2.2
    pasang_denah(a, [(1072, 368), (1420, 364), (1382, 658), (998, 630)], [(1078, 362), (1160, 366), (1190, 372), (1228, 379), (1262, 373), (1290, 375), (1330, 366), (1416, 364), (1409, 420), (1404, 470), (1376, 560), (1364, 600), (1352, 640), (1328, 650), (1164, 647), (1104, 634), (1008, 618), (1018, 570)], [[(1000, 380), (1056, 400), (1068, 418), (1080, 413), (1092, 418), (1097, 430), (1094, 444), (1074, 466), (1060, 496), (1050, 528), (1032, 548), (1016, 566), (980, 620), (960, 500)], [(1366, 452), (1364, 442), (1374, 434), (1390, 434), (1400, 446), (1411, 462), (1411, 420), (1500, 420), (1500, 640), (1330, 662), (1362, 606), (1370, 588), (1364, 540), (1362, 520), (1370, 484)]])
    pasang_denah(a, [(1180, 822), (1366, 862), (1394, 1016), (1182, 1008)], [(1189, 833), (1214, 828), (1240, 822), (1260, 816), (1318, 838), (1348, 861), (1364, 868), (1364, 900), (1371, 940), (1382, 980), (1386, 1001), (1189, 1001), (1194, 950), (1200, 918), (1196, 890)], [[(1246, 800), (1330, 800), (1322, 838), (1306, 847), (1292, 843), (1282, 838), (1268, 832), (1256, 828), (1246, 820)]])
    # panel 5: jam tangannya di pergelangan kiri. Potongannya dicerminkan dan diputar ke lengan satunya, lalu kulit pergelangan kanannya diteruskan
    j = gemuk(daerah([(1372, 572), (1384, 560), (1402, 554), (1430, 557), (1431, 553), (1444, 553), (1462, 568), (1466, 600), (1452, 594), (1434, 580), (1404, 581), (1384, 590), (1374, 600)]), 2); th = np.radians(28); k = .98; cs, sn = np.cos(th) * k, np.sin(th) * k; sx, sy, dx, dy = 1420, 570, 966, 556; M = np.float32([[-cs, -sn, dx + cs * sx + sn * sy], [-sn, cs, dy + sn * sx - cs * sy]]); w = cv2.warpAffine(asal, M, (1536, 1024), flags=cv2.INTER_NEAREST); m = cv2.warpAffine(j.astype(np.uint8), M, (1536, 1024), flags=cv2.INTER_NEAREST) > 0
    g = gemuk(j, 2) & daerah([(1360, 542), (1490, 542), (1490, 612), (1360, 612)]); kiri_, kanan_ = np.array([(1370, 536), (1374, 562), (1373, 582), (1364, 612)]), np.array([(1461, 536), (1464, 566), (1465, 612)]); xl, xr = np.interp(YY, kiri_[:, 1], kiri_[:, 0]), np.interp(YY, kanan_[:, 1], kanan_[:, 0]); teduh = xr - 17 - (YY - 540) * .06
    for q, w_ in ((g & (XX >= xl) & (XX < teduh), daerah([(1392, 500), (1436, 500), (1436, 540), (1392, 540)])), (g & (XX >= teduh) & (XX <= xr), daerah([(1446, 500), (1460, 500), (1458, 542), (1444, 542)])), (g & (XX > xr), daerah([(1474, 540), (1500, 540), (1500, 610), (1474, 610)])), (g & (XX < xl), daerah([(1330, 540), (1356, 540), (1356, 580), (1330, 580)]))): a[q] = isi_bintik(a, q, w_, 9, w_)[q]
    K = Kuas(a, (1354, 530, 1480, 616)); K.garis([(x + 3.6, y) for x, y in kiri_], (252, 184, 100), 3.); K.garis([tuple(v) for v in kiri_], NAVY, 2.4); K.garis([tuple(v) for v in kanan_], NAVY, 2.4); K.jadi(); a[m] = w[m]
    if peta:
        for i in range(len(MASUK)): b, n = garis_peta(a, i); a[n] = b[n]
    return a
def bara(a, dx, dy):
    """tungku api di atas meja: dipindah utuh. Mengembalikan topengnya di tempat lama"""
    f = a.astype(int); m = daerah([(480, 872), (544, 872), (541, 886), (531, 898), (491, 898), (482, 887)]) & (f.sum(2) < 330) | daerah([(486, 876), (538, 876), (536, 892), (488, 892)]) | daerah([(480, 880), (482, 850), (494, 800), (524, 800), (536, 850), (543, 880)]) & (f[..., 0] > 236) & (f[..., 1] > 164); return gemuk(m, 1) & (YY < 898)
def tiga_(api=True):
    a = buka(f'{D}/halaman-dekat-3.png'); asal = a.copy(); f = asal.astype(int); l = f.mean(2); penerjemah(a, 929, 150, 22, -8)   # panel 2: kotak di telinga kanan Cole
    # panel 7: tangan kanan Marsekal (yang jauh) tanpa sarung
    q = daerah([(748, 872), (748, 852), (755, 838), (770, 832), (780, 828), (800, 833), (809, 846), (801, 845), (786, 840), (773, 838), (763, 843), (759, 852), (759, 862), (761, 875), (752, 874)]) & (l > 48); a[q] = np.stack([np.interp(l, [50, 80, 120, 180], v) for v in ((168, 206, 240, 255), (92, 120, 152, 206), (60, 74, 92, 130))], -1).astype(np.uint8)[q]
    # panel 7: apinya pindah dari meja ke lantai
    m = bara(asal, 0, 0); g = gemuk(m, 2) & (YY < 897); w = daerah([(472, 800), (560, 800), (560, 896), (472, 896)]) & ~gemuk(m, 4); a[g] = isi_bintik(a, g, w, 14, w)[g]
    a[894:901, 484:536] = np.where((YY[894:901, 484:536] >= 898)[..., None], asal[894:901, 640:692], a[894:901, 484:536])   # tepi meja di bekas tungkunya
    if api: a = lantai_api(a, asal, m)
    return a
API = (640, 1003)
def lantai_api(a, asal, m):
    cx, cy = API; d = np.hypot((XX - cx) / 1.5, YY - (cy - 40)); u = np.round(np.clip(1 - d / 78., 0, 1) * 6 + ((XX + YY) % 2 - .5) * .6) / 6; z = daerah([(425, 902), (700, 902), (706, 944), (684, 1003), (425, 1003)]); b = np.clip(a + np.clip(u, 0, 1)[..., None] * np.array((92, 44, 12)), 0, 255); a[z] = b.astype(np.uint8)[z]
    ys, xs = np.nonzero(m); dy, dx = cy - 897, cx - 512; a[ys + dy, xs + dx] = asal[ys, xs]; return a
if __name__ == '__main__':
    for n, f in ((1, satu), (2, dua), (3, tiga_)): Image.fromarray(f()).save(f'{D}/halaman-dekat-{n}-gabungan.png')
