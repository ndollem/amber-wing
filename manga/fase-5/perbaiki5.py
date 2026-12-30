#!/usr/bin/env python3
"""Perbaikan gambar CX Fase 5 lewat kode. Pakai: python3 manga/fase-5/perbaiki5.py -> halaman-NAMA-gabungan.png di folder misinya. Gambar asli CX tidak diubah.
5.2 hujan panel 10: jari keenam di kiri kepalan tangan KANAN Cole dibuang; ibu jarinya tetap yang di kanan gambar (jari ke bawah).
5.3 kancing panel 2: tangan Marsekal yang membuka kancing menjadi tangan KANAN (ibu jari di kiri gambar), datang dari kanan bawah karena ia berdiri menghadap Bayu."""
import os, sys
A5 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{A5}/../fase-4')
from perbaiki4 import *
import cv2, numpy as np
from PIL import Image
NV = (16, 14, 44); buka = lambda f: np.array(Image.open(f'{A5}/{f}').convert('RGB')); simpan_ = lambda f, a: Image.fromarray(a).save(f'{A5}/{f}')
def poli_(q): m = np.zeros((1024, 1536), np.uint8); cv2.fillPoly(m, [np.round(np.array(q, float)).astype(np.int32)], 1); return m > 0
def hujan():
    a = buka('5.2/halaman-hujan.png'); c = a.copy(); y, x = np.mgrid[0:1024, 0:1536]
    z = poli_([(1217, 878), (1222, 870), (1236, 866), (1236.5, 874), (1234.5, 880), (1232.5, 890), (1231.5, 901), (1233.5, 908), (1217, 908)]); c[z] = a[np.where(y < 893, y - 62, y)[z], np.clip(2 * 1217 - x[z], 0, 1535)]   # hujan dan pagar di kiri kepalan, dicerminkan ke tempat jari itu
    K = Kuas(c, (1210, 855, 1250, 925)); K.garis([(1241, 860), (1237.6, 868), (1236, 877), (1234, 888), (1233, 900), (1235, 910), (1238, 919)], NV, 2.4); K.jadi(); simpan_('5.2/halaman-hujan-gabungan.png', c)
TANGAN = [(650, 339), (759, 339), (762, 322), (775, 300), (790, 285), (793, 262), (800, 245), (811, 228), (816, 214), (822, 212), (825, 203), (821, 193), (812, 189), (806, 189), (800, 181), (790, 173), (775, 168), (757, 165), (748, 169), (738, 181), (728, 184), (712, 183), (702, 189), (696, 201), (680, 205), (667, 214), (664, 235), (650, 248), (646, 262), (647, 280), (654, 305), (658, 325)]
PANEL2 = [(623, 13), (993, 13), (967, 336), (562, 336)]
def kain(a, benih=4):
    """kain seragam polos: potongan bersih dari dada kanan, disusun acak supaya tidak berulang"""
    r = np.random.default_rng(benih); o = np.zeros_like(a); P = a[242:270, 858:884]
    for v in range(0, 1024, 28):
        for u in range(0, 1536, 26): q = P[:, ::-1] if r.random() > .5 else P; q = q[::-1] if r.random() > .5 else q; o[v:v + 28, u:u + 26] = q[:min(28, 1024 - v), :min(26, 1536 - u)]
    return o
def kancing(skala=.95, putar=4., px=812., py=202.):
    a = buka('5.3/halaman-kancing.png'); m = poli_(TANGAN); y, x = np.mgrid[0:1024, 0:1536]; c = a.copy(); kn = kain(a); panel = poli_(PANEL2)
    # ---- seragam di balik tangan yang lama, termasuk bayangannya
    kerah = poli_([(722, 158), (800, 166), (812, 178), (830, 196), (822, 214), (816, 226), (780, 222), (745, 212), (722, 199), (709, 187), (715, 180)]); dada = poli_([(700, 186), (712, 193), (740, 210), (780, 224), (815, 232), (815, 336), (640, 336), (640, 240), (676, 201)])
    g = (cv2.dilate(m.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0) | poli_([(757, 337), (775, 300), (793, 262), (811, 228), (816, 222), (815, 337)]) | poli_([(796, 180), (836, 196), (826, 214), (815, 226), (800, 226)]); g &= panel & (x < 836); c[g & (kerah | dada)] = kn[g & (kerah | dada)]; sisa = g & ~kerah & ~dada; c[sisa & (y < 200)] = kn[sisa & (y < 200)]
    T = lambda q: tuple(int(v) for v in np.median(a[poli_(q)], 0)); gelap = T([(612, 270), (640, 270), (630, 290), (600, 290)]); magenta = T([(590, 250), (630, 246), (630, 258), (592, 262)]); krem = (247, 190, 152)
    K = Kuas(c, (560, 140, 850, 340)); K.isi([(630, 244), (652, 243), (672, 240), (690, 233), (680, 246), (664, 256), (644, 266), (636, 266)], magenta); K.isi([(640, 270), (654, 262), (676, 255), (706, 238), (690, 262), (670, 280), (656, 300), (640, 306)], gelap); K.isi([(772, 336), (786, 314), (806, 296), (800, 318), (794, 336)], gelap)   # lipatan kainnya diteruskan
    K.isi([(654, 211), (690, 200), (712, 203), (692, 212), (668, 222), (654, 228)], gelap); K.isi([(658, 200), (688, 188.5), (703, 184), (712, 190), (728, 201), (750, 210), (782, 219), (819, 225), (819, 234), (780, 229), (746, 220), (722, 210), (703, 195), (690, 198.5), (658, 210.5)], krem); K.garis([(700, 181), (711, 187), (729, 198), (751, 207), (783, 216), (818, 222)], NV, 2.2); K.isi([(664, 196), (688, 186), (702, 179), (712, 174), (718, 178), (712, 184), (703, 184), (688, 189)], NV); K.garis([(818, 235), (780, 231), (745, 222), (720, 211), (704, 198), (690, 201), (660, 212)], (58, 32, 74), 1.6)
    K.isi([(719, 176), (725, 176), (723, 184), (713, 191), (705, 187), (713, 184)], (240, 128, 88)); K.isi([(829, 190), (833, 196), (827, 210), (822, 222), (816, 222), (820, 208)], gelap); K.jadi()
    q = g & (np.abs(c.astype(int) - a).max(2) > 0); s = (((x // 2 + y // 2) % 2) * 6 - 3)[..., None]; c = np.where(q[..., None], np.clip(c + s * (c.astype(int).sum(2) > 150)[..., None], 0, 255), c).astype(np.uint8)   # anyaman yang sama dengan kain di sekitarnya
    # ---- tangan kanan: dicerminkan di sumbu kancing, sedikit diperkecil dan diputar supaya muat di panel
    t = np.radians(putar); co, si = np.cos(t) * skala, np.sin(t) * skala; S_ = 3; M = np.float32([[-co * S_, -si * S_, (px + co * px + si * py) * S_], [-si * S_, co * S_, (py + si * px - co * py) * S_]]); w = cv2.warpAffine(np.dstack([a, m.astype(np.uint8) * 255]), M, (1536 * S_, 1024 * S_), flags=cv2.INTER_NEAREST).astype(np.float32); b = w[..., 3:] / 255; e = cv2.resize(b, (1536, 1024), interpolation=cv2.INTER_AREA); h = cv2.resize(w[..., :3] * b, (1536, 1024), interpolation=cv2.INTER_AREA) / np.maximum(e, 1e-3)[..., None]; n = (e > .5) & panel
    by = (np.roll(n, (9, 7), (0, 1)) | np.roll(n, (4, 3), (0, 1))) & panel & ~n; c[by] = np.where(((x + y) % 2 == 0)[by][:, None], (30, 20, 56), (38, 25, 62)); tp = (cv2.dilate(n.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~n & panel; c[tp] = NV; c[n] = h[n].astype(np.uint8); simpan_('5.3/halaman-kancing-gabungan.png', c)
def lampu():
    """5.4 lampu: jam Cole pindah ke pergelangan KIRI, ban amber dan kain merah Bayu di lengan KIRI (dilihat dari belakang = kiri gambar), kotak penerjemah di telinga KANAN Bayu"""
    a = buka('5.4/halaman-lampu.png'); c = a.copy(); z = poli_([(800, 582), (811, 576), (842, 589), (843, 600), (832, 616), (822, 617), (804, 603)]); w = poli_([(760, 604), (796, 596), (806, 606), (800, 622), (764, 626)]); c[z] = isi_bintik(a, z, w, 8, w)[z]   # pergelangan kanan tanpa jam
    u1, u2 = poli_([(797, 578), (815, 572), (814, 577), (809, 583), (803, 588), (798, 591)]), poli_([(825, 620), (832, 611), (840, 601), (848, 597), (848, 604), (836, 620)]); c[u1] = a[570:590, 792:798].reshape(-1, 3).mean(0); c[u2] = (46, 27, 70)
    K = Kuas(c, (790, 565, 860, 630)); K.garis([(796, 592.5), (803, 589), (809, 584), (814, 577), (815, 572)], NV, 2.4); K.garis([(824, 619), (832, 610), (839, 601), (844, 596)], NV, 2.4); K.garis([(816, 585), (824, 591), (834, 595)], (196, 112, 78), 1.6); K.jadi()
    K = Kuas(c, (850, 590, 890, 625)); K.isi([(863.5, 603), (882, 604), (880.6, 613.6), (864.6, 612.6)], NV); K.isi([(865, 604.6), (880.6, 605.6), (879.6, 612), (866, 611)], (74, 54, 70)); K.isi([(866.4, 600.6), (877.4, 601.4), (876.6, 615.6), (866.8, 614.8)], NV); K.isi([(868, 602.4), (875.8, 603), (875.2, 613.8), (868.4, 613.2)], (112, 92, 110)); K.isi([(869.6, 604.2), (874.2, 604.6), (873.8, 612), (869.8, 611.6)], (244, 214, 176)); K.jadi()
    K = Kuas(c, (1190, 510, 1235, 605)); K.isi([(1210, 517.4), (1224.6, 521), (1223.6, 532.6), (1208.8, 529.6)], NV); K.isi([(1211, 519), (1223.4, 522.2), (1222.6, 531), (1210, 528.2)], (236, 158, 52)); K.isi([(1210.6, 519), (1213.6, 519.6), (1212.6, 528.8), (1209.8, 528.2)], (255, 214, 118)); K.isi([(1218.6, 521), (1223.4, 522.2), (1222.6, 531), (1218, 530)], (196, 112, 44))
    K.isi([(1204, 583), (1196, 588), (1191.6, 597), (1197, 595.6), (1198.6, 600), (1203.6, 592), (1207, 588)], NV); K.isi([(1203.6, 584.6), (1197.4, 588.8), (1194.2, 594.4), (1198, 593.4), (1199, 596.4), (1203, 590.4)], (198, 46, 48)); K.isi([(1202, 578), (1220.6, 579.6), (1220, 589), (1202.6, 588)], NV); K.isi([(1203.4, 579.6), (1219, 581), (1218.6, 587.4), (1203.8, 586.4)], (206, 50, 50)); K.isi([(1203.4, 579.6), (1207, 580), (1207, 586.6), (1203.8, 586.4)], (244, 110, 84)); K.garis([(1206, 583), (1218.6, 584.2)], (146, 28, 44), 1.2); K.jadi()
    penerjemah(c, 632, 152, 24, 8.); penerjemah(c, 377.4, 517, 12.6, 6.); simpan_('5.4/halaman-lampu-gabungan.png', c)
if __name__ == '__main__':
    for f in sys.argv[1:] or ('hujan', 'kancing', 'lampu'): globals()[f]()
