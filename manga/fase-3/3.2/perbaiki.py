#!/usr/bin/env python3
"""Membetulkan halaman misi 3.2 lewat kode, tanpa CX. Pakai: python3 manga/fase-3/3.2/perbaiki.py -> halaman-fjord-, halaman-cincin-, dan halaman-direktur-gabungan.png; file asli CX tidak diubah."""
import importlib.util, os
import cv2, numpy as np
from PIL import Image
from shapely.geometry import Polygon
D = os.path.dirname(os.path.abspath(__file__)); _s = importlib.util.spec_from_file_location('alat_31', f'{D}/../3.1/perbaiki.py'); alat = importlib.util.module_from_spec(_s); _s.loader.exec_module(alat)
Kuas, mulus, daerah, tempel, jembatan, NAVY = alat.Kuas, alat.mulus, alat.daerah, alat.tempel, alat.alat.jembatan, alat.NAVY
def kulit(a, q, gelap=1.):
    """topi oranye menjadi kulit cokelat seperti di lembar Bayu: terang gelapnya tetap, hanya warnanya yang diganti"""
    f = a.astype(float); m = daerah(q) & (f[..., 0] > 110) & (f[..., 0] - f[..., 2] > 45); t = f.sum(2)[m] / gelap; a[m] = np.clip(np.stack([np.interp(t, (200, 330, 430, 520, 600), v) for v in ((58, 104, 128, 170, 232), (34, 54, 68, 98, 160), (50, 62, 70, 78, 92))], 1) * gelap, 0, 255)
def fjord():
    a = np.array(Image.open(f'{D}/halaman-fjord.png').convert('RGB')); asal = a.copy()
    # panel 4: topi Bayu dari kulit cokelat, kain merah di pergelangannya, dan pantulan keduanya
    kulit(a, [(815, 448), (847, 448), (847, 463), (826, 463), (824, 470), (824, 485), (818, 485), (816, 462)]); kulit(a, [(841, 474), (846, 474), (846, 484), (841, 484)]); kulit(a, [(820, 647), (827, 647), (828, 662), (848, 662), (848, 676), (820, 676)], .8)
    K = Kuas(a, (816, 494, 836, 520)); K.isi([(822.4, 500.4), (827.4, 499.6), (828.6, 508.6), (823.4, 509.4)], (196, 44, 46)); K.isi([(823.6, 508.6), (826.8, 508.4), (825.6, 515.6), (822.6, 513)], (150, 32, 44)); K.garis([(822.6, 500.6), (827.2, 499.8)], (240, 104, 70), 1); K.garis([(822, 500.4), (823, 509), (822.2, 513.2), (825.6, 516.2), (827.4, 509)], NAVY, .8); K.jadi()
    K = Kuas(a, (820, 622, 840, 646)); K.isi([(825.6, 631.6), (830, 632.4), (829.4, 639), (825.2, 638.4)], (136, 38, 48)); K.isi([(826, 632), (828.8, 632), (827.4, 626.4), (825.2, 628)], (108, 30, 46)); K.jadi()
    # panel 6: kaki kanan Cole yang sedang melangkah, sebelumnya hilang di bayangan
    K = Kuas(a, (132, 838, 166, 946)); K.isi([(138, 846), (153.6, 846), (153, 872), (155, 890), (155.4, 903), (143, 905), (141, 890), (138.6, 872)], (84, 50, 78)); K.isi([(138, 846), (144, 846), (145, 872), (146, 904), (143, 905), (141, 890), (138.6, 872)], (52, 34, 62)); K.isi([(148, 862), (152.4, 856), (152, 870)], (60, 38, 66)); K.garis([(147, 882), (153.6, 879)], (56, 36, 64), 1.2)
    K.isi([(142.4, 902), (155.8, 900), (157.4, 912), (143.4, 914.6)], (124, 70, 72)); K.garis([(143.4, 906), (156.4, 903.8)], (156, 90, 78), 1.2); K.isi([(144.4, 914), (156.4, 912), (156.4, 925), (160, 931), (160, 937), (143.6, 937), (143.6, 924)], (70, 44, 58)); K.isi([(143.6, 933.6), (160, 933.6), (160, 937), (143.6, 937)], (30, 22, 44)); K.garis([(147, 919), (155.6, 918)], (44, 30, 50), 1); K.garis([(147, 924), (155.6, 923)], (44, 30, 50), 1)
    K.garis([(154, 846), (153.6, 872), (155.8, 890), (156.2, 900), (157.9, 912), (157, 924.6), (160.8, 930.6), (160.8, 937.6), (143.2, 937.6), (143, 914)], NAVY, 1.6); K.garis([(143, 902), (156, 899.8)], NAVY, 1.4); K.garis([(143.4, 914.8), (157.4, 912.4)], NAVY, 1.3); K.garis([(152.2, 850), (151.8, 872), (153.8, 890)], (150, 84, 82), 1); K.garis([(155.8, 903), (156, 910.6)], (232, 146, 82), 1.2); K.garis([(155.2, 915), (155.2, 924.8), (158.6, 930.4)], (206, 118, 74), 1.1); K.jadi()
    # panel 8: Mateo melirik ke kiri, ke arah Cole pergi; lampu penerjemahnya menyala
    for q, (x, y), kotak in (([(780, 806.4), (790, 801.4), (802, 796.6), (812, 792.4), (815, 793.6), (813, 799), (804, 803.6), (791, 806.8)], (787.4, 802.6), (774, 786, 820, 812)), ([(845.6, 785.6), (853, 781), (862, 778.6), (873, 777.4), (873.6, 782), (866, 786.4), (850, 788.4)], (853.4, 783.6), (840, 772, 880, 794))):
        P = Polygon(q); K = Kuas(a, kotak); K.isi(q, (250, 206, 172)); t = np.radians(np.arange(0, 360, 15)); b = P.intersection(Polygon(np.stack([x + 5.2 * np.cos(t), y + 6 * np.sin(t)], 1))); K.isi(list(b.exterior.coords), (36, 24, 44)); K.isi([(x - 2.4, y - 1.8), (x - .6, y - 1.8), (x - .6, y), (x - 2.4, y)], (240, 216, 190)); K.jadi()
    K = Kuas(a, (716, 830, 742, 854)); K.isi([(720.4, 835.4), (736, 834), (738.6, 850), (722.6, 850.4)], (120, 91, 107)); t = np.radians(np.arange(0, 360, 20)); K.isi(np.stack([730.4 + 4.6 * np.cos(t), 842.6 + 4.9 * np.sin(t)], 1), (94, 70, 92)); K.isi(np.stack([730.4 + 3.7 * np.cos(t), 842.6 + 4 * np.sin(t)], 1), (226, 230, 198)); K.jadi()
    # panel 9: ujung tali jala diteruskan sampai ke luar garis panel, melilit lambung
    m = daerah([(1318, 722), (1330, 712), (1343, 707.6), (1348, 711), (1343, 719), (1330, 728), (1321, 734), (1316, 730)]); ys, xs = np.nonzero(m); y, x = ys - 14, xs + 17; ok = y >= 701; a[y[ok], x[ok]] = asal[ys[ok], xs[ok]]; K = Kuas(a, (1332, 699, 1362, 724)); K.garis([(1341, 712.6), (1349, 706.4)], (214, 136, 60), 4); K.garis([(1343, 717.4), (1352, 710)], (70, 40, 54), 1.6); K.jadi(); a[695:701] = asal[695:701]
    return a
def kain(a, q, w, terang=None, tepi=(250, 178, 84)):
    """satu bidang kain seragam: warna rata berbintik seperti sekitarnya, garis luar, dan tepi yang kena cahaya"""
    xs, ys = zip(*q); K = Kuas(a, (int(min(xs)) - 4, int(min(ys)) - 4, int(max(xs)) + 5, int(max(ys)) + 5)); K.isi(q, w); K.garis([*q, q[0]], NAVY, 2.2)
    if terang: K.garis(terang, tepi, 2.6)
    K.jadi(); m = daerah(q); yy, xx = np.mgrid[0:1024, 0:1536]; m &= np.abs(a.astype(int) - np.array(w)).max(2) < 14; b = ((yy // 2 + xx // 2) % 2)[..., None] * 2 - 1; a[m] = np.clip(a * (1 + .045 * b), 0, 255)[m]
UNGU, GELAP = (116, 70, 104), (66, 42, 76)
def cincin():
    a = np.array(Image.open(f'{D}/halaman-cincin.png').convert('RGB')); asal = a.copy(); f = asal.astype(int); lain = np.array(Image.open(f'{D}/../3.1/halaman-api.png').convert('RGB'))
    # panel 1: anak kunci diganti papan ketik di pangkuan Sekar, jarinya di atas tombol
    d = daerah([(459, 300), (482, 300), (482, 340), (460, 340)]) & (f.sum(2) > 150); d = cv2.dilate(d.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; a[d] = (30, 22, 50)
    K = Kuas(a, (396, 284, 548, 330)); K.isi([(414, 296), (524, 291), (538, 311), (402, 317)], (92, 70, 92)); K.isi([(402, 317), (538, 311), (537, 317.4), (403, 323.6)], (52, 38, 62))
    for r in range(3):
        for c in range(11):
            P = lambda u, v: ((414 - 12 * v) + (110 + 26 * v) * u, (296 + 21 * v) + (-5 - 1 * v) * u); u0, v0 = .025 + c * .0875, .1 + r * .29; K.isi([P(u0, v0), P(u0 + .068, v0), P(u0 + .068, v0 + .2), P(u0, v0 + .2)], (136, 104, 120)); K.garis([P(u0, v0), P(u0 + .068, v0)], (196, 142, 120), .7)
    K.garis([(414, 296), (524, 291), (538, 311), (537, 317.8), (403, 324), (402, 317), (414, 296)], NAVY, 1.8); K.garis([(402, 317), (538, 311)], NAVY, 1.1); K.garis([(415, 297), (404, 315.6)], (246, 176, 84), 1.4); K.jadi()
    cincin.papan = a.copy()  # papan ketik tanpa jari, untuk latar di balik tangannya
    t = daerah([(425, 262), (470, 258), (486, 280), (484, 298), (478, 300), (476, 297), (469, 299), (466, 303), (457, 303), (446, 302), (444, 297), (436, 285)]); a[t] = asal[t]; K = Kuas(a, (462, 288, 480, 306)); K.isi([(467.6, 291), (474.6, 291), (474, 299.6), (470.8, 301.4), (467.6, 299.6)], (232, 122, 78)); K.garis([(467.2, 290), (467.4, 299.6), (470.8, 302), (474.6, 299.8), (475.2, 291)], NAVY, 1.1); K.jadi()
    # panel 2: kotak penerjemah di penutup telinga kanan; sisa tiang di atas topi dihapus
    kotak = daerah([(120, 783), (125, 778), (163, 778), (170, 783), (173, 792), (170, 813), (164, 819), (126, 819), (120, 812)]); tempel(a, lain, kotak, (146, 798), (1156, 116), 0, .34); a[28:33, 1180:1216] = np.where((np.arange(1180, 1216) < 1208)[None, :, None], asal[28:33, 1160:1161], asal[28:33, 1222:1223])
    # panel 4 dan 6: syal krem menjadi kerah seragam yang terbuka, seperti di lembar Bayu
    bulat = ((np.mgrid[0:1024, 0:1536][1] - 646) / 131.) ** 2 + ((np.mgrid[0:1024, 0:1536][0] - 516) / 141.) ** 2 < 1; b = a.copy()
    kain(b, [(566, 640), (600, 604), (712, 606), (736, 640), (720, 662), (580, 662)], GELAP); K = Kuas(b, (600, 584, 706, 660)); K.isi([(607, 600), (697, 604), (697, 616), (657, 651), (651, 651), (608, 612)], (214, 118, 88)); K.isi([(607, 600), (618, 602), (640, 641), (608, 612)], (240, 152, 124)); K.jadi()
    kain(b, [(582, 609), (596, 602), (607, 604), (654, 650), (633, 664), (598, 652), (578, 634)], UNGU, [(583, 611), (596, 604), (606, 606)], (240, 200, 210)); kain(b, [(697, 606), (712, 604), (726, 612), (731, 632), (708, 654), (676, 664), (654, 650)], UNGU, [(699, 608), (712, 606.4), (724, 613)]); K = Kuas(b, (570, 596, 736, 668)); [K.garis(q, (78, 48, 82), 1.8) for q in ([(592, 618), (606, 632), (622, 644)], [(604, 612), (616, 624)], [(716, 616), (706, 632), (690, 646)], [(700, 614), (690, 626)])]; K.jadi(); K = Kuas(b, (644, 644, 666, 664)); K.garis([(654.4, 651), (655, 663)], NAVY, 5); K.garis([(654.4, 651), (655, 663)], (232, 158, 82), 2.4); K.jadi(); g = bulat & (np.mgrid[0:1024, 0:1536][0] > 598); leher = daerah([(600, 560), (706, 560), (706, 603), (690, 612), (610, 604), (600, 604)]); a[g & ~leher] = b[g & ~leher]
    b = a.copy(); kain(b, [(476, 950), (500, 930), (626, 930), (650, 960), (640, 1001), (470, 1001)], GELAP); K = Kuas(b, (500, 910, 626, 1000)); K.isi([(515, 920), (611, 920), (612, 938), (566, 984), (556, 984), (514, 942)], (206, 112, 84)); K.isi([(515, 920), (526, 920), (545, 972), (514, 942)], (246, 150, 108)); K.jadi()
    kain(b, [(479, 940), (490, 929), (506, 927), (514, 936), (561, 985), (534, 1004), (490, 1004), (476, 966)], UNGU, [(478, 944), (490, 931), (506, 929)], (255, 206, 104)); kain(b, [(612, 936), (622, 927), (637, 931), (648, 944), (652, 968), (636, 1004), (588, 1004), (561, 985)], UNGU, [(614, 936), (623, 929), (637, 933), (646, 944)]); K = Kuas(b, (470, 920, 660, 1004)); [K.garis(q, (78, 48, 82), 2.6) for q in ([(490, 948), (500, 970), (516, 990)], [(502, 940), (520, 960), (534, 972)], [(640, 948), (630, 970), (612, 990)], [(620, 944), (604, 962), (592, 972)])]; K.jadi(); K = Kuas(b, (548, 978, 576, 1004)); K.garis([(561, 987), (561, 1003)], NAVY, 7); K.garis([(561, 987), (561, 1003)], (232, 158, 82), 3.4); K.jadi(); g = daerah([(474, 924), (512, 924), (516, 940), (558, 968), (612, 936), (616, 922), (654, 930), (656, 1002), (468, 1002)]); a[g] = b[g]
    a[1002:] = asal[1002:]; return a
def direktur():
    """panel 2: Solheim hanya tersenyum tipis. Panel 5 dan 8: kotak penerjemah Bayu dan Cole. Panel 8: syal merah Bayu menjadi kerah seragam"""
    a = np.array(Image.open(f'{D}/halaman-direktur.png').convert('RGB')); asal = a.copy(); f = asal.astype(int); lain = np.array(Image.open(f'{D}/halaman-cincin.png').convert('RGB')); kotak = daerah([(1113, 906), (1120, 901), (1149, 904), (1153, 911), (1151, 951), (1145, 955), (1110, 949)])
    K = Kuas(a, (764, 74, 788, 92)); K.isi([(768.4, 80.4), (782.6, 80.4), (782.4, 87.4), (778, 88.4), (772, 88.4), (768.6, 86.6)], (252, 158, 108)); K.garis([(769.8, 82.4), (772, 84), (775.4, 84.8), (778.8, 84), (781, 82.2)], (116, 50, 52), 1.2); K.garis([(773.4, 87.4), (777.4, 87.4)], (226, 126, 88), .9); K.jadi()
    tempel(a, lain, kotak, (1131, 928), (751, 566), 4, .82)
    q = daerah([(820, 882), (822, 866), (830, 856), (842, 848), (852, 841), (874, 843), (888, 854), (902, 872), (880, 870), (850, 876)]) & (f[..., 0] - f[..., 1] > 62) & (f[..., 1] < 92) & (f[..., 0] > 96); t = f.sum(2)[q][:, None] / 330.; a[q] = np.clip(np.array(UNGU) * (.45 + .62 * t), 0, 255)
    K = Kuas(a, (816, 836, 906, 886)); K.garis([(836, 862), (850, 858), (868, 859), (884, 865)], (66, 42, 76), 1.8); K.jadi(); tempel(a, lain, kotak, (1131, 928), (779, 792), -6, .3, 1.1); tempel(a, lain, kotak, (1131, 928), (905, 850), 4, .28, 1.1); return a
if __name__ == '__main__':
    for n, h in (('fjord', fjord), ('cincin', cincin), ('direktur', direktur)): Image.fromarray(h()).save(f'{D}/halaman-{n}-gabungan.png')
