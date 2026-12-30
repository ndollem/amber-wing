#!/usr/bin/env python3
"""Halaman benda Fase 4 yang sudah dibetulkan. Pakai: python3 manga/fase-4/benda/perbaiki.py -> halaman-benda-N-gabungan.png. Berkas asli CX tidak diubah."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
sys.path.insert(0, f"{D}/../../gerak"); import lapis as lp; from PIL import ImageDraw
NAVY_ = (22, 20, 46)
LAYAR8, LAYAR9 = [(587, 764), (883, 737), (903, 896), (613, 937)], [(1017, 842), (1064, 831), (1075, 879), (1029, 893)]
def dingin(a, m):
    """layar komputer lapangan: abu-abu dan putih dingin, tidak pernah biru"""
    l = a.astype(float).mean(2); a[m] = np.stack([np.interp(l, [70, 130, 180, 215, 240], v) for v in ((58, 112, 178, 214, 246), (58, 112, 178, 215, 247), (64, 118, 182, 218, 246))], -1).astype(np.uint8)[m]
def satu():
    a = buka(f'{D}/halaman-benda-1.png'); asal = a.copy()
    # panel 2: dua ranjang terjauh hilang, jadi tinggal enam. Dinding diteruskan dari atasnya, papan bawah dan lantai dari tengah lorong
    for q, sumbu in (([(716, 124), (790, 124), (790, 240), (751, 240), (751, 211), (766, 204), (768, 176), (759, 156), (738, 142.6), (716, 141)], 789), ([(845, 124), (883, 124), (881, 137), (872, 140.6), (868.6, 150), (866.6, 165), (865.6, 218), (845, 218)], 845)):
        m = daerah(q); ys, xs = np.nonzero(m); at = ys < 179; kr = (xs > 790 - (ys - 60) * .257) & (xs < 859 + (ys - 60) * .30); a[ys[at], xs[at]] = np.where(kr[at][:, None], asal[ys[at], np.clip(2 * sumbu - xs[at], 791, 843)], asal[126 - (ys[at] - 126) % 26, xs[at]]); bw = ~at; tj = np.clip(2 * sumbu - xs[bw], 793, 841); a[ys[bw], xs[bw]] = np.clip(asal[ys[bw], tj] * (.90, .86, .94), 0, 255)
    K = Kuas(a, (740, 196, 772, 214)); K.jadi()
    # panel 4: kotak penerjemah Bayu hanya di telinga kanannya
    m = daerah([(439, 530), (448, 530), (448, 550), (439, 550)]) & (a.astype(int).sum(2) > 360); a[m] = np.where(((XX + YY) % 2 == 0)[m][:, None], (104, 58, 62), (92, 48, 58))
    # panel 8 dan 9: layarnya putih dingin; panel 9: fotonya telungkup
    dingin(a, daerah(LAYAR8)); dingin(a, daerah(LAYAR9)); K = Kuas(a, (1126, 886, 1200, 930)); K.isi([(1134, 902.6), (1175, 893.6), (1190.6, 909), (1154, 921)], (232, 194, 146)); K.isi([(1137, 903.4), (1174, 895.4), (1187, 908.4), (1154.6, 918.6)], (216, 172, 124)); K.garis([(1144, 905), (1176, 898)], (226, 184, 136), 1.4); K.garis([(1152, 913), (1182, 906)], (202, 156, 112), 1.4); K.jadi(); return a
def dua():
    a = buka(f'{D}/halaman-benda-2.png'); asal = a.copy(); f = asal.astype(int); l = f.mean(2)
    ungu = lambda m: np.stack([np.interp(l, [40, 110, 180], v) for v in ((58, 98, 128), (34, 54, 70), (62, 86, 98))], -1)[m]
    m = daerah([(406, 524), (421, 524), (421, 538), (406, 538)]) & (f[..., 0] > 150) & (f[..., 0] - f[..., 2] > 70); a[m] = np.where((XX[m] > 417.5)[:, None], (250, 178, 92), (112, 62, 96)); m = daerah([(1350, 473), (1361, 473), (1361, 485), (1350, 485)]) & (f[..., 0] > 120) & (f[..., 0] - f[..., 2] > 50) & (l < 200); a[m] = (108, 58, 82)
    # panel 3: Bayu bersarung tangan cokelat, kain merah di pergelangan kirinya
    q = daerah([(363, 553), (381, 553), (381, 578), (363, 578)]) | daerah([(407, 553), (422, 553), (422, 578), (407, 578)]); q &= (f[..., 0] > 140) & (f[..., 0] - f[..., 2] > 50); a[q] = np.stack([np.interp(l, [90, 150, 200], v) for v in ((92, 130, 214), (50, 74, 140), (46, 54, 80))], -1).astype(np.uint8)[q]; K = Kuas(a, (362, 548, 382, 562)); K.garis([(366, 554.6), (377, 555.6)], (196, 48, 50), 3.4); K.jadi(); return a
KAYU = lambda l: np.stack([np.interp(l, [70, 120, 160, 205], v) for v in ((78, 128, 176, 226), (36, 60, 90, 140), (32, 44, 56, 84))], -1)
SEPATU36 = [(977, 583), (984, 574), (992, 572), (994, 556), (1000, 542), (1010, 528), (1022, 518), (1045, 510), (1059, 504), (1059, 494), (1070, 485), (1085, 479), (1098, 474), (1078, 479), (1071, 476), (1071, 467), (1084, 456), (1093, 451), (1079, 446), (1074, 436), (1076, 420), (1087, 407), (1104, 402), (1121, 404), (1138, 415), (1142, 407), (1152, 403), (1169, 402), (1173, 395), (1195, 387), (1215, 382), (1250, 380), (1268, 384), (1282, 393), (1288, 402), (1288, 440), (1284, 452), (1285, 470), (1291, 490), (1293, 530), (1300, 532), (1300, 578), (1285, 588), (1250, 598), (1200, 612), (1170, 622), (1130, 629), (1080, 631), (1040, 626), (1000, 619), (984, 613), (976, 606)]
def sepatu_kulit(a):
    """sepatu anak di atas jaket sama dengan yang ditemukan Sekar di 3.6: kulit cokelat, bersol tebal. Gambarnya diambil dari halaman CX 3.6"""
    lama = daerah([(796, 566), (816, 552), (840, 544), (848, 530), (882, 516), (882, 498), (900, 494), (924, 498), (930, 510), (960, 508), (980, 508), (990, 540), (996, 560), (996, 598), (930, 610), (800, 606)]); w = lp.gemuk(lama, 26) & ~lp.gemuk(lama, 3) & (a.astype(int)[..., 0] < 150) & (a.astype(int).sum(2) > 200); c = isi_bintik(a, lama, w, 16, w)
    q = Image.open(f'{D}/../../fase-3/3.6/halaman-sepatu.png').convert('RGB'); m = Image.new('L', q.size, 0); ImageDraw.Draw(m).polygon(SEPATU36, fill=255); k = (970, 374, 1306, 638); s = .64; u = (round((k[2] - k[0]) * s), round((k[3] - k[1]) * s)); q, m = q.crop(k).resize(u, Image.LANCZOS), np.array(m.crop(k).resize(u, Image.LANCZOS)) > 127; q = np.clip(np.array(q).astype(float) * (1.16, 1.12, 1.1) + (6, 3, 2), 0, 255).astype(np.uint8); x, y = 792, 612 - u[1]
    by = np.zeros(a.shape[:2], bool); by[y + 9:y + 9 + u[1], x + 7:x + 7 + u[0]] = m; by &= np.mgrid[0:1024, 0:1536][0] > 575; c[by] = (30, 20, 52); t = c[y:y + u[1], x:x + u[0]]; t[m] = q[m]; tp = lp.gemuk(m, 1) & ~m; t[tp] = NAVY_; return c
def tiga_():
    a = buka(f'{D}/halaman-benda-3.png'); f = a.astype(int); l = f.mean(2)
    # panel 1, irisan kedua: serpihan putih hilang, kotak penerjemah di telinga kanan Bayu
    m = daerah([(543, 122), (556, 118), (574, 124), (576, 134), (568, 140), (552, 138), (542, 132)]); w = daerah([(520, 96), (572, 96), (574, 116), (520, 118)]); a[m] = isi_bintik(a, m, w, 9, w)[m]; penerjemah(a, 522, 208, 11, -14)
    # panel 5: tangan Zainab sewarna wajahnya
    m = daerah([(84, 766), (120, 766), (146, 764), (156, 770), (154, 784), (146, 800), (136, 822), (116, 822), (108, 800), (86, 792)]) & (f[..., 0] > 128) & (f[..., 0] - f[..., 2] > 70) & (f[..., 1] < 172) & ~((f[..., 1] > 140) & (f[..., 2] < 90)); a[m] = np.clip(f * np.array((.76, .70, .80)), 0, 255).astype(np.uint8)[m]
    # panel 7: sendoknya dari kayu, sama dengan di malam hari
    m = daerah([(1274, 992), (1326, 958), (1332, 946), (1350, 944), (1366, 950), (1370, 960), (1362, 970), (1336, 972), (1296, 1000), (1276, 1000)]) & (l > 74) & ((f[..., 2] > 84) | daerah([(1326, 950), (1340, 946), (1368, 954), (1364, 968), (1334, 970)])); a[m] = np.clip(KAYU(l), 0, 255).astype(np.uint8)[m]; return sepatu_kulit(a)
def empat_():
    a = buka(f'{D}/halaman-benda-4.png'); asal = a.copy(); f = asal.astype(int)
    # panel 2: anak kesebelas di ujung kanan, bergandengan dengan yang terakhir: anak kedua yang dicerminkan, jadi kakinya berlawanan
    m = daerah([(1043, 156), (1050, 146), (1066, 146), (1072, 152), (1072, 166), (1066, 172), (1064, 184), (1056, 192), (1048, 192), (1048, 172)]) & (f.sum(2) < 400); ys, xs = np.nonzero(m); a[ys - 11, 1295 + 1071 - xs] = asal[ys, xs]
    # panel 6: tali celemek Sekar hijau
    m = daerah([(850, 924), (886, 924), (886, 962), (858, 962), (858, 978), (850, 978)]) & (f[..., 0] > 118) & (f[..., 0] - f[..., 2] > 44); m &= ~daerah([(848, 922), (858, 922), (856, 950), (848, 952)]); l = f.mean(2); a[m] = np.stack([np.interp(l, [70, 120, 180], v) for v in ((66, 110, 164), (92, 146, 200), (56, 74, 104))], -1).astype(np.uint8)[m]; return a
def rekaman_cermin(folder):
    """lima bingkai Cermin yang bergoyang untuk layar di panel 8, dari model 3D (folder = hasil bingkai43.py)"""
    P = [np.array(Image.open(f'{folder}/goyang-r{i}.png').convert('RGBA')) for i in range(5)]; al = np.max([p[..., 3] for p in P], 0); ys, xs = np.nonzero(al); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; k = 150 / (x1 - x0)
    for i, p in enumerate(P):
        q = p[y0:y1, x0:x1].astype(np.float32); m = q[..., 3:] / 255; w, h = 150, round((y1 - y0) * k); c = cv2.resize(q[..., :3] * m, (w, h), interpolation=cv2.INTER_AREA); u = cv2.resize(m[..., 0], (w, h), interpolation=cv2.INTER_AREA); g = np.clip(c.mean(2) / np.maximum(u, .05) * .62, 20, 150); Image.fromarray(np.dstack([g, g, g + 4, (u > .42) * 255]).astype(np.uint8)).save(f'{D}/cermin-r{i}.png')
if __name__ == '__main__':
    if len(sys.argv) > 1: rekaman_cermin(sys.argv[1])
    Image.fromarray(satu()).save(f'{D}/halaman-benda-1-gabungan.png'); Image.fromarray(dua()).save(f'{D}/halaman-benda-2-gabungan.png'); Image.fromarray(tiga_()).save(f'{D}/halaman-benda-3-gabungan.png'); Image.fromarray(empat_()).save(f'{D}/halaman-benda-4-gabungan.png')
