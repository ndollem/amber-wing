#!/usr/bin/env python3
"""Membetulkan halaman desa cutscene laguna 2.3 lewat kode, tanpa CX. Pakai: python3 manga/fase-2/2.3-tengah/perbaiki.py -> halaman-desa-gabungan.png
Panel 3: titik gelap di antara jari anak dihapus. Panel 8: tangan anak yang terangkat menjadi lima jari (bentuknya dari tangan yang sama di panel 3),
tangan terulur sosok kaca mendapat ibu jari, dan lengan dekatnya mendapat telapak yang bertumpu di lutut. File asli CX tidak diubah."""
import os
import cv2, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); K = 6
def daerah(q): m = np.zeros((1024, 1536), np.uint8); cv2.fillPoly(m, [np.round(np.array(q)).astype(np.int32)], 1); return m > 0
def butir(): y, x = np.mgrid[0:1024, 0:1536]; return (((y // 2 + x // 2) % 2) * 2 - 1)[..., None]
class Kuas:
    """menggambar enam kali lebih rapat di kotak kecil, lalu diperkecil, supaya tepinya sehalus gambar aslinya"""
    def __init__(k, a, kotak): k.a = a; k.x0, k.y0, x1, y1 = kotak; k.w, k.h = x1 - k.x0, y1 - k.y0; k.c = np.repeat(np.repeat(a[k.y0:y1, k.x0:x1], K, 0), K, 1).astype(np.uint8).copy(); k.asli = k.c.copy()
    def P(k, q): return np.round((np.array(q, float) - (k.x0, k.y0) + .5) * K).astype(np.int32)
    def isi(k, q, w): cv2.fillPoly(k.c, [k.P(q)], w)
    def garis(k, q, w, t, tutup=False): cv2.polylines(k.c, [k.P(q)], tutup, w, max(1, round(t * K)), cv2.LINE_8)
    def bulat(k, x, y, r, w): cv2.circle(k.c, tuple(map(int, k.P([(x, y)])[0])), round(r * K), w, -1)
    def ruas(k, q, r, w): [cv2.circle(k.c, tuple(map(int, k.P([p])[0])), round(z * K), w, -1) for p, z in halus(q, r)]
    def jadi(k):
        ubah = (k.c != k.asli).any(2); k.c = np.where(ubah[..., None], k.c, k.asli); s = cv2.resize(k.c, (k.w, k.h), interpolation=cv2.INTER_AREA); m = cv2.resize(ubah.astype(np.float32), (k.w, k.h), interpolation=cv2.INTER_AREA) > 0; t = k.a[k.y0:k.y0 + k.h, k.x0:k.x0 + k.w]; t[m] = s[m]
def halus(q, r, n=40):
    """titik sepanjang jari yang melengkung, dengan jari-jarinya"""
    q = np.array(q, float); u = np.linspace(0, 1, len(q)); t = np.linspace(0, 1, n); f = np.polyfit(u, q, min(2, len(q) - 1)); return [(np.array([np.polyval(f[:, 0], z), np.polyval(f[:, 1], z)]), np.interp(z, np.linspace(0, 1, len(r)), r)) for z in t]
NAVY, KACA, KACA2, TERANG = (6, 30, 66), (62, 118, 134), (104, 152, 152), (250, 246, 214)
def jari_kaca(k, q, r, ruas=.52):
    """satu jari kaca: garis luar gelap, isi toska, kilau di sisi atas, dan satu manik di ruasnya"""
    k.ruas(q, [z + 1.5 for z in r], NAVY); k.ruas(q, r, KACA); T = halus(q, r); v = np.array(T[-1][0]) - T[0][0]; n = np.array((v[1], -v[0])) / np.hypot(*v); n = n if n[1] < 0 else -n
    for p, z in T[5:-3]: k.bulat(*(p + n * z * .42), z * .34, KACA2)
    for p, z in T[8:-6]: k.bulat(*(p + n * z * .55), z * .2, TERANG)
    p, z = T[int(len(T) * ruas)]; s = v / np.hypot(*v); m = np.array((-s[1], s[0])); k.garis([p + m * z, p - m * z], NAVY, .8)

def desa():
    a = np.array(Image.open(f'{D}/halaman-desa.png').convert('RGB')); asal = a.copy(); b = butir()
    for x in range(1387, 1393): r = np.arange(15, 23); r = r[(asal[r, x].astype(int).sum(1) < 590) & (np.hypot(x - 1389.5, r - 19.2) < 4.6)]; a[r, x] = asal[r, 1386]  # titik gelap di antara jarinya
    # tangan anak di panel 8
    lama = daerah([(196, 712), (197, 690), (201, 688), (206, 691), (207, 698), (212, 690), (215, 683), (222, 683), (223, 690), (219, 697), (227, 692), (232, 695), (232, 702), (224, 705), (233, 705), (233, 713), (221, 716), (216, 722), (205, 723), (199, 719)]); isi = daerah([(197, 700), (198, 689), (209, 689), (214, 686), (225, 686), (228, 693), (234, 699), (233, 708), (226, 715), (214, 724), (199, 716)]) & ~cv2.dilate(lama.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (asal.astype(int).sum(2) > 470); w = np.median(asal[isi], 0); a[lama] = np.clip(w + 3 * b, 0, 255)[lama]
    H = np.array([(1364, 66), (1366, 57), (1363, 44), (1361, 38), (1356, 31), (1357, 28), (1360, 27), (1363, 30), (1366, 36), (1369, 39), (1373, 36), (1376, 28), (1378, 19), (1381, 15), (1384, 18), (1382, 28), (1381, 36), (1385, 36), (1389, 29), (1393, 20), (1397, 19), (1400, 22), (1397, 29), (1391, 40), (1393, 41), (1399, 36), (1406, 30), (1410, 32), (1408, 36), (1401, 43), (1396, 47), (1404, 47), (1410, 45), (1412, 48), (1409, 51), (1401, 53), (1397, 53), (1390, 61), (1384, 65), (1379, 68)], float)
    r = np.radians(9); R = np.array([(np.cos(r), -np.sin(r)), (np.sin(r), np.cos(r))]); T = lambda q: (np.array(q, float) - (1371, 65)) @ R.T * .67 + (201.5, 718.5); k = Kuas(a, (188, 680, 240, 734)); h = [(195.5, 720), *T(H[1:-1]), (205.5, 722)]; k.isi(h, (222, 112, 72)); k.isi([(197, 717), (206, 720), (205, 723), (194, 721)], (214, 112, 76)); k.isi(T([(1368, 60), (1365, 46), (1360, 34), (1358, 30), (1361, 30), (1368, 42), (1376, 50), (1376, 60)]), (246, 142, 92)); k.isi(T([(1385, 40), (1392, 44), (1392, 52), (1384, 58), (1380, 50)]), (236, 128, 84)); k.garis(h, (60, 28, 36), 1.4); k.garis(T([(1371, 41), (1376, 47), (1378, 54)]), (120, 58, 48), .9); k.jadi()
    # sosok kaca: ibu jari di tangan yang terulur
    k = Kuas(a, (276, 850, 326, 892)); jari_kaca(k, [(309, 859), (299, 869), (285, 875)], [3.4, 3.1, 2.3]); k.isi([(300, 852), (316, 855), (316, 861), (308, 862), (301, 858)], KACA); k.garis([(311, 862.5), (314, 863), (320, 864)], NAVY, 1.6); k.jadi()
    # sosok kaca: pergelangan dan telapak yang bertumpu di lutut
    k = Kuas(a, (392, 884, 470, 976))
    jari_kaca(k, [(441, 918), (451, 929), (453, 943)], [3.4, 3.1, 2.3])
    for q in ([(424, 924), (411, 934), (403, 950)], [(427, 929), (416, 944), (412, 962)], [(432, 931), (425, 948), (424, 966)], [(438, 930), (436, 946), (437, 963)]): jari_kaca(k, q, [3.6, 3.2, 2.3])
    t = [(438, 898), (449, 902), (447, 914), (443, 930), (434, 935), (424, 931), (421, 922), (428, 910)]; k.isi(t, KACA); k.isi([(438, 903), (442, 904), (434, 920), (427, 927), (424, 923), (431, 911)], KACA2); k.garis([(438, 902), (430, 912), (425, 922)], TERANG, 1.2); k.garis([(421, 922), (428, 910), (437, 898)], NAVY, 1.7); k.garis([(449, 902), (447, 912), (443, 919)], NAVY, 1.7); k.bulat(443.5, 901, 5.4, NAVY); k.bulat(443.5, 901, 4, KACA2); k.bulat(442, 899.5, 1.4, TERANG); k.jadi(); return a

if __name__ == '__main__': Image.fromarray(desa()).save(f'{D}/halaman-desa-gabungan.png')
