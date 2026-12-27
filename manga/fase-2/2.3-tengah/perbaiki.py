#!/usr/bin/env python3
"""Membetulkan halaman cutscene laguna 2.3 lewat kode, tanpa CX. Pakai: python3 manga/fase-2/2.3-tengah/perbaiki.py
halaman-desa-gabungan.png dan halaman-armada-gabungan.png; file asli CX tidak diubah.
Panel 3: titik gelap di antara jari anak dihapus. Panel 8: tangan anak yang terangkat menjadi lima jari (bentuknya dari tangan yang sama di panel 3),
tangan terulur sosok kaca mendapat ibu jari, dan lengan dekatnya mendapat telapak yang bertumpu di lutut, dari gambar tangan CX itu sendiri.
Halaman armada: cahaya di pipi Raka (panel 1), anak yang melompat di kedua lensa Bayu (panel 2, dari halaman desa), dan pantulan ceruk di kepala sosok yang tidak lagi mirip mata (panel 6)."""
import os
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)); K = 6
def daerah(q): m = np.zeros((1024, 1536), np.uint8); cv2.fillPoly(m, [np.round(np.array(q)).astype(np.int32)], 1); return m > 0
def butir(): y, x = np.mgrid[0:1024, 0:1536]; return (((y // 2 + x // 2) % 2) * 2 - 1)[..., None]
class Kuas:
    """menggambar enam kali lebih rapat di kotak kecil, lalu diperkecil, supaya tepinya sehalus gambar aslinya"""
    def __init__(k, a, kotak): k.a = a; k.x0, k.y0, x1, y1 = kotak; k.w, k.h = x1 - k.x0, y1 - k.y0; k.c = np.repeat(np.repeat(a[k.y0:y1, k.x0:x1], K, 0), K, 1).astype(np.uint8).copy(); k.asli = k.c.copy()
    def P(k, q): return np.round((np.array(q, float) - (k.x0, k.y0) + .5) * K).astype(np.int32)
    def isi(k, q, w): cv2.fillPoly(k.c, [k.P(q)], w)
    def garis(k, q, w, t, tutup=False): cv2.polylines(k.c, [k.P(q)], tutup, w, max(1, round(t * K)), cv2.LINE_8)
    def jadi(k):
        ubah = (k.c != k.asli).any(2); k.c = np.where(ubah[..., None], k.c, k.asli); s = cv2.resize(k.c, (k.w, k.h), interpolation=cv2.INTER_AREA); m = cv2.resize(ubah.astype(np.float32), (k.w, k.h), interpolation=cv2.INTER_AREA) > 0; t = k.a[k.y0:k.y0 + k.h, k.x0:k.x0 + k.w]; t[m] = s[m]
def tangan(t, d):
    """hanya kaca dan garis tepinya di dalam d: pinggiran terang di luar garis gelapnya dikupas"""
    f = t.astype(int); m = d & ((f[..., 2] >= f[..., 0] - 14) | (f[..., 2] > 162)); lab, _ = nd.label(m); u = np.bincount(lab.ravel()); u[0] = 0; m = nd.binary_fill_holes(lab == u.argmax())
    for _ in range(3): m &= ~(nd.binary_dilation(~m) & (f.sum(2) > 330))
    lab, _ = nd.label(m); u = np.bincount(lab.ravel()); u[0] = 0; return lab == u.argmax()
def tempel(a, dari, m, pangkal, tujuan, putar, skala, cermin=False):
    """potongan m dari gambar `dari` ditempel ke a: titik pangkal jatuh di tujuan, diputar berlawanan jarum jam"""
    ys, xs = np.nonzero(m); x0, y0, x1, y1 = xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3; r = np.radians(putar); c, s = np.cos(r) * skala, np.sin(r) * skala; k = 4; h = int(np.hypot(x1 - x0, y1 - y0) * skala) + 4; ox, oy = int(tujuan[0]) - h, int(tujuan[1]) - h; Y, X = np.mgrid[0:2 * h * k, 0:2 * h * k]; X = (X + .5) / k + ox - tujuan[0]; Y = (Y + .5) / k + oy - tujuan[1]; u = (c * X - s * Y) / skala ** 2; v = (s * X + c * Y) / skala ** 2; v = -v if cermin else v; sx, sy = np.floor(u + pangkal[0] + .5).astype(int).clip(0, 1535), np.floor(v + pangkal[1] + .5).astype(int).clip(0, 1023)
    w = m[sy, sx].astype(np.float32); g = dari[sy, sx].astype(np.float32) * w[..., None]; bentuk = lambda z: z.reshape(2 * h, k, 2 * h, k, -1).mean((1, 3)); A = bentuk(w)[..., 0]; G_ = bentuk(g); t = a[oy:oy + 2 * h, ox:ox + 2 * h].astype(np.float32); A2 = np.clip(A * 1.35, 0, 1)[..., None]; c = t * (1 - A2) + G_ / np.maximum(A, 1e-3)[..., None] * A2; tepi = nd.binary_dilation(A > .5) & (A <= .5); c[tepi] = (12, 32, 62); a[oy:oy + 2 * h, ox:ox + 2 * h] = np.clip(c, 0, 255)
def mulus(a, m, boleh, s=6):
    """daerah m diisi dari pixel boleh di sekitarnya, menyatu tanpa sambungan"""
    ok = (boleh & ~m).astype(np.float32); f = a.astype(np.float32); d, w0 = np.zeros_like(f), np.zeros(m.shape, np.float32)
    for t in (s, s * 3, s * 9): b = cv2.GaussianBlur(ok, (0, 0), t); v = cv2.GaussianBlur(f * ok[..., None], (0, 0), t) / np.maximum(b, 1e-6)[..., None]; w = np.clip(b * 7, 0, 1) * (1 - w0); d += v * w[..., None]; w0 += w
    c = a.copy(); c[m] = np.clip(d / np.maximum(w0, 1e-3)[..., None] * (1 + .012 * butir()), 0, 255)[m]; return c
def armada():
    a = np.array(Image.open(f'{D}/halaman-armada.png').convert('RGB')); asal = a.copy(); f = asal.astype(int); yy, xx = np.mgrid[0:1024, 0:1536]
    # panel 1: cahaya toska hanya di tepi rahang, memudar dengan butiran
    m = daerah([(160, 168), (200, 168), (202, 200), (186, 226), (176, 246), (162, 236)]) & (f[..., 2] > 150) & (f[..., 1] > 190); m = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (f.sum(2) > 330); kiri = np.where(m.any(1), m.argmax(1), 0)[:, None]; d = (xx // 2 * 2 - kiri) + 2 * np.sin(yy / 5.); b = ((yy // 2 + xx // 2) % 2) == 0; kulit = np.array((248, 160, 106)); teduh = np.array((214, 134, 104)); sinar = np.array((170, 196, 176)); w = np.where((d < 2)[..., None], sinar, np.where(((d < 5) & b)[..., None], sinar, np.where(((d < 8) | (d < 13) & b)[..., None], teduh, kulit))); a[m] = w[m]
    # panel 2: anak yang sedang melompat, dicerminkan karena ini pantulan
    s = desa(); g = s.astype(int); luar = daerah([(24, 676), (252, 676), (252, 915), (24, 915)]); mirip = luar & (np.abs(g - np.array((253, 200, 134))).max(2) < 17); lab, _ = nd.label(mirip); u = np.unique(np.concatenate([lab[676], lab[914], lab[676:915, 24], lab[676:915, 251]])); anak = luar & ~np.isin(lab, u[u > 0]); lab, _ = nd.label(anak); u = np.bincount(lab.ravel()); u[0] = 0; anak = nd.binary_fill_holes(lab == u.argmax()); sc = s[676:915, 24:252][:, ::-1]; am = anak[676:915, 24:252][:, ::-1]
    for cx, x0, x1 in ((728, 700, 756), (1037, 1008, 1064)):
        q = daerah([(x0, 92), (x1, 92), (x1, 192), (x0, 192)]) & (np.hypot(xx - (672 if cx < 800 else 981), yy - 160) < 97); a = mulus(a, q, (np.hypot(xx - (672 if cx < 800 else 981), yy - 160) < 97) & (np.abs(xx - cx) < 60) & (f[..., 0] > 180) & (f[..., 0] - f[..., 2] > 40)); k = .335; W, Hh = int(228 * k), int(239 * k); wm = cv2.resize(am.astype(np.float32), (W, Hh), interpolation=cv2.INTER_AREA); c = cv2.resize(sc.astype(np.float32) * am[..., None], (W, Hh), interpolation=cv2.INTER_AREA) / np.maximum(wm, 1e-3)[..., None]; X, Y = cx - W // 2 + 4, 148 - Hh // 2; t = a[Y:Y + Hh, X:X + W]; w = (wm > .45)[..., None]; t[:] = np.where(w, np.clip(c * .94 + np.array((236, 176, 110)) * .06, 0, 255), t)
    # panel 6: kepala kaca polos, ceruknya tinggal pantulan kecil di satu sisi
    kepala = ((xx - 1283) / 68.) ** 2 + ((yy - 470) / 93.) ** 2 < 1; q = kepala & (yy > 392) & (yy < 548) & (np.abs(xx - 1283) < 66); a = mulus(a, q, (((xx - 1283) / 78.) ** 2 + ((yy - 470) / 108.) ** 2 < 1) & (f[..., 2] > f[..., 0] + 8) & (f[..., 0] < 150), 8)
    # yang terpantul sekarang sabit tipis di tepi kiri kepalanya: tebing, ceruk gelap, dan air. Bukan dua jet berjajar di tengah
    dalam = ((xx - 1283) / 61.) ** 2 + ((yy - 470) / 90.) ** 2 < 1; sabit = dalam & (((xx - 1283 - 30) / 61.) ** 2 + ((yy - 474) / 104.) ** 2 >= 1) & (yy > 408) & (yy < 544); n = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 3)
    for y in range(408, 544):
        x = np.nonzero(sabit[y])[0]
        if not len(x): continue
        t = np.arange(len(x)) / 30.; sx = np.round(640 + t * 210).astype(int).clip(0, 1535); sy = int(round(np.interp(y, [408, 470, 512, 544], [380, 500, 566, 615]))); o = (.62 * np.clip((1.05 - t) * 3, 0, 1) * min(1, (y - 408) / 14, (544 - y) / 12))[:, None]; a[y, x] = np.clip(n[y, x] * (1 - o) + (asal[sy, sx] * .8 + np.array((46, 98, 112)) * .2) * o, 0, 255)
    kilau = kepala & (f.min(2) > 196) & (xx > 1296) & (yy < 440); kilau = nd.binary_dilation(kilau); a[kilau] = asal[kilau]
    return a
def desa():
    a = np.array(Image.open(f'{D}/halaman-desa.png').convert('RGB')); asal = a.copy(); b = butir()
    for x in range(1387, 1393): r = np.arange(15, 23); r = r[(asal[r, x].astype(int).sum(1) < 590) & (np.hypot(x - 1389.5, r - 19.2) < 4.6)]; a[r, x] = asal[r, 1386]  # titik gelap di antara jarinya
    # tangan anak di panel 8
    lama = daerah([(196, 712), (197, 690), (201, 688), (206, 691), (207, 698), (212, 690), (215, 683), (222, 683), (223, 690), (219, 697), (227, 692), (232, 695), (232, 702), (224, 705), (233, 705), (233, 713), (221, 716), (216, 722), (205, 723), (199, 719)]); isi = daerah([(197, 700), (198, 689), (209, 689), (214, 686), (225, 686), (228, 693), (234, 699), (233, 708), (226, 715), (214, 724), (199, 716)]) & ~cv2.dilate(lama.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (asal.astype(int).sum(2) > 470); w = np.median(asal[isi], 0); a[lama] = np.clip(w + 3 * b, 0, 255)[lama]
    H = np.array([(1364, 66), (1366, 57), (1363, 44), (1361, 38), (1356, 31), (1357, 28), (1360, 27), (1363, 30), (1366, 36), (1369, 39), (1373, 36), (1376, 28), (1378, 19), (1381, 15), (1384, 18), (1382, 28), (1381, 36), (1385, 36), (1389, 29), (1393, 20), (1397, 19), (1400, 22), (1397, 29), (1391, 40), (1393, 41), (1399, 36), (1406, 30), (1410, 32), (1408, 36), (1401, 43), (1396, 47), (1404, 47), (1410, 45), (1412, 48), (1409, 51), (1401, 53), (1397, 53), (1390, 61), (1384, 65), (1379, 68)], float)
    r = np.radians(9); R = np.array([(np.cos(r), -np.sin(r)), (np.sin(r), np.cos(r))]); T = lambda q: (np.array(q, float) - (1371, 65)) @ R.T * .67 + (201.5, 718.5); k = Kuas(a, (188, 680, 240, 734)); h = [(195.5, 720), *T(H[1:-1]), (205.5, 722)]; k.isi(h, (222, 112, 72)); k.isi([(197, 717), (206, 720), (205, 723), (194, 721)], (214, 112, 76)); k.isi(T([(1368, 60), (1365, 46), (1360, 34), (1358, 30), (1361, 30), (1368, 42), (1376, 50), (1376, 60)]), (246, 142, 92)); k.isi(T([(1385, 40), (1392, 44), (1392, 52), (1384, 58), (1380, 50)]), (236, 128, 84)); k.garis(h, (60, 28, 36), 1.4); k.garis(T([(1371, 41), (1376, 47), (1378, 54)]), (120, 58, 48), .9); k.jadi()
    # sosok kaca: ibu jari, dari jari keempatnya sendiri, disambung ke pangkal telapak
    jari = daerah([(266, 868), (266, 861), (276, 855), (286, 850), (291, 851), (292, 857), (286, 861), (276, 868)]); jari = tangan(asal, jari); tempel(a, asal, jari, (291, 855), (311, 861.5), 14, 1.12); q = daerah([(304, 852), (314, 853), (316, 860), (310, 864.5), (304, 859)]); ys, xs = np.nonzero(q); a[ys, xs] = asal[ys - 6, xs]
    # telapak di lutut: tangan yang sama, dicerminkan dan diputar mengikuti lengannya
    t = a.copy(); d = daerah([(254, 834), (262, 816), (288, 822), (306, 832), (327, 849), (327, 866), (312, 868), (292, 882), (280, 880), (264, 868), (257, 854)]); m = tangan(t, d); tempel(a, t, m, (325, 857), (445, 899), 62, .94, cermin=True); return a

if __name__ == '__main__':
    for n, h in (('desa', desa), ('armada', armada)): Image.fromarray(h()).save(f'{D}/halaman-{n}-gabungan.png')
