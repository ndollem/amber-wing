#!/usr/bin/env python3
"""Perbaikan halaman 3.6 lewat kode. Pakai: python3 manga/fase-3/3.6/perbaiki.py -> halaman-{ngarai,pesta,sepatu}-gabungan.png; file asli CX tidak diubah.
ngarai(): rambut dan alis Cole pirang kemerahan seperti lembarnya (panel 3 dan 4), pipi anak itu pucat halus tanpa noda (panel 4).
pesta(): kumis dan kotak penerjemah Mateo (panel 7), Cole hanya punya satu baret dan memakai kotak penerjemah (panel 10 dan 12), kotak Bayu di penutup telinga kanannya (panel 10), lengan kanannya tanpa jam (panel 12).
sepatu(): bangkai Lumbung tanpa baut (panel 1 dan 3), sepatunya kering (panel 5 dan 7)."""
import importlib.util, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak']
s = importlib.util.spec_from_file_location('perbaiki35', f'{D}/../3.5/perbaiki.py'); p5 = importlib.util.module_from_spec(s); s.loader.exec_module(p5)
from bantu import isi_bintik, YY, XX
Kuas, daerah, gemuk, kotak_kecil = p5.Kuas, p5.daerah, p5.gemuk, p5.kotak_kecil; NAVY = (22, 20, 46)
buka = lambda n: np.array(Image.open(f'{D}/halaman-{n}.png').convert('RGB'))
def cat_rambut(a, m, tangga):
    """warna rambut diganti menurut terangnya; bentuk helai dan garis luarnya tetap"""
    l = a[m].astype(float).mean(1); x = [t[0] for t in tangga]; a[m] = np.stack([np.interp(l, x, [t[1][i] for t in tangga]) for i in range(3)], 1).astype(np.uint8)
def ngarai():
    a = buka('ngarai'); asal = a.copy(); f = asal.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]; t = f.sum(2)
    rambut = daerah([(60, 362), (246, 362), (246, 372), (262, 376), (288, 410), (272, 440), (262, 436), (250, 404), (240, 392), (226, 378), (216, 372), (172, 368), (156, 386), (156, 428), (148, 430), (144, 420), (112, 432), (106, 456), (118, 464), (126, 484), (110, 514), (60, 514)]) & (t < 420) & (t > 118); cat_rambut(a, rambut, [(38, (26, 20, 46)), (50, (60, 32, 48)), (66, (132, 62, 50)), (86, (190, 94, 56)), (104, (224, 124, 68)), (128, (246, 164, 90))])
    alis = daerah([(170, 393), (178, 382), (192, 376), (208, 380), (228, 389), (229, 397), (212, 397), (196, 388), (184, 389), (176, 395)]) | daerah([(232, 398), (240, 397), (256, 407), (256, 413), (246, 411), (233, 408)]); alis &= t < 230; a[alis] = np.clip(f[alis] * .45 + np.array((112, 56, 34)), 0, 255)
    # panel 4
    rambut = daerah([(516, 420), (528, 406), (544, 394), (560, 389), (586, 391), (610, 397), (618, 411), (627, 421), (629, 436), (641, 446), (641, 456), (630, 480), (614, 488), (604, 484), (607, 473), (598, 471), (600, 462), (590, 465), (594, 453), (580, 460), (566, 459), (553, 459), (553, 468), (552, 450), (546, 444), (537, 446), (531, 456), (518, 446)]) & (t < 455) & (t > 128); cat_rambut(a, rambut, [(42, (30, 22, 46)), (54, (92, 48, 50)), (64, (168, 82, 54)), (76, (198, 102, 60)), (110, (232, 136, 74)), (150, (250, 182, 102))])
    z = daerah([(548, 477), (558, 470), (571, 473), (584, 483), (582, 495), (566, 492), (548, 489)]) & ~((t < 230) & (XX > 569)) & ((r < 232) | (g > r - 62)); z = gemuk(z, 1) & ~((t < 230) & (XX > 569)); kulit = daerah([(552, 488), (570, 494), (576, 502), (556, 502)]) & (r > 236); w = isi_bintik(asal, z, kulit, 10, kulit); halus = np.clip(1 - np.hypot((XX - 566) / 20., (YY - 482) / 13.), 0, 1)[..., None] * .35; a[z] = np.clip(w * (1 - halus) + np.array((244, 208, 160)) * halus, 0, 255)[z]; return a
def pesta():
    a = buka('pesta'); asal = a.copy(); f = asal.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    # panel 7: kumis tebal dan kotak penerjemah Mateo
    K = Kuas(a, (992, 408, 1030, 434)); K.isi([(995.6, 429.4), (997, 423), (999.6, 418.8), (1004, 416.6), (1009, 415.2), (1013, 416.2), (1017, 415.8), (1020.6, 416.6), (1023, 419.4), (1023.4, 424), (1021.6, 421), (1016, 419.6), (1010, 420), (1005, 421.6), (1001.6, 425)], (34, 22, 40)); K.garis([(999.6, 421.6), (1002, 419.4), (1006, 417.6), (1009.6, 417)], (118, 70, 66), 1.3); K.jadi(); kotak_kecil(a, 981, 437, .85, condong=-.2)
    # panel 10: baretnya sudah di kepala, jadi tangan kirinya mengepal kosong
    kepal = daerah([(460, 941), (465, 930), (475, 925), (490, 925), (499, 930), (504, 940), (505, 948), (511, 950), (511, 960), (505, 971), (496, 975), (480, 977), (470, 969), (463, 958), (459, 950)]); bawah = np.interp(XX, [446, 462, 474, 486, 500, 520, 550], [904, 902.6, 901, 897.4, 892.4, 886.4, 886]); z = daerah([(444, 958), (443, 930), (450, 908), (464, 890), (520, 884), (540, 896), (550, 916), (548, 940), (534, 956), (510, 957), (505, 951), (462, 951), (458, 958)]) & ~kepal & (YY > bawah)
    tepi = np.interp(YY, [900, 912, 926, 940, 960], [455, 460, 464, 467, 468]); q = z & (XX < tepi) & (YY < 941); ys, xs = np.nonzero(q); a[ys, xs] = asal[ys, 886 - xs]  # seragam: lipatannya diteruskan dari sisi kirinya
    q = daerah([(446, 940), (468, 940), (468, 966), (449, 966)]) & ~kepal & (z | (f.sum(2) < 190)); w = daerah([(420, 948), (437, 950), (437, 963), (420, 961)]); a[q] = isi_bintik(asal, q, w, 6, w)[q]; q = z & (XX >= tepi); w = daerah([(520, 892), (600, 892), (600, 935), (556, 935), (552, 900)]) & (f.sum(2) < 260); a[q] = isi_bintik(asal, z & (XX >= tepi - 3), daerah([(470, 880), (600, 880), (600, 975), (508, 975)]) & (f.sum(2) < 270) & (r < 130), 12, w)[q]
    K = Kuas(a, (440, 892, 522, 984)); K.garis([(440, 942.6), (452, 944), (462, 944.6)], NAVY, 2.6); K.garis([(440, 968), (452, 969.4), (466, 972)], NAVY, 2.6); K.garis([(455, 900), (460, 912), (464, 926), (465, 931)], NAVY, 2.4); K.garis([(460, 950), (460.6, 941), (465, 930.6), (475, 925.6), (489, 925.6), (498.4, 930.4), (503.6, 940), (504.4, 949), (511, 951), (510.6, 960), (504.6, 970.6)], NAVY, 2.2); K.jadi(); kotak_kecil(a, 445, 729, 1.5, condong=.05); kotak_kecil(a, 677, 798, 1., condong=.15)
    # panel 12: ini lengan kanannya, jadi tanpa jam
    z = daerah([(1334, 872), (1345, 867), (1362, 869), (1374, 883), (1377, 905), (1372, 914), (1356, 917), (1350, 908), (1340, 888)]); kulit = daerah([(1290, 880), (1334, 876), (1340, 900), (1300, 910)]) & (r > 225) & (b < 140); lengan = daerah([(1330, 878), (1348, 868), (1358, 866), (1382, 866), (1382, 904), (1362, 905), (1350, 911), (1334, 914)]); q = z & lengan; a[q] = isi_bintik(asal, z, kulit, 9, kulit)[q]; q = z & ~lengan; bw = daerah([(1340, 916), (1352, 914), (1352, 926), (1340, 926)]) | daerah([(1376, 912), (1386, 910), (1386, 922), (1376, 922)]); a[q] = isi_bintik(asal, z, bw, 7, bw)[q]
    q = daerah([(1326, 902), (1351, 902), (1349, 912), (1326, 916)]) | daerah([(1374, 896), (1385, 896), (1385, 903.6), (1374, 903.6)]); w = daerah([(1296, 884), (1326, 882), (1326, 898), (1300, 900)]) & (r > 225) & (b < 140); a[q] = isi_bintik(asal, q | z, w, 9, w)[q]; K = Kuas(a, (1322, 848, 1392, 930)); K.isi([(1350.6, 912), (1360, 907), (1370, 905.4), (1384, 905.4), (1384, 912), (1366, 919), (1350, 918)], (26, 20, 44)); K.isi([(1338, 866), (1349, 862), (1350, 867.4), (1338, 872.6)], (26, 20, 44)); K.garis([(1326, 878.4), (1338, 874), (1348, 868.6), (1352.4, 865)], NAVY, 2.4); K.garis([(1345, 917), (1350.6, 912), (1360, 906.6), (1370, 904.8), (1384, 904.8)], NAVY, 2.4); K.jadi(); kotak_kecil(a, 1163, 759, 1.35, condong=.2); return a
def sepatu():
    a = buka('sepatu'); asal = a.copy()
    for x, y, rx, ry in ((907, 146, 9, 14), (870, 168, 9, 13), (750, 79, 11, 12), (767, 47, 9, 11), (711, 80, 8, 13), (846, 210, 9, 11), (835, 248, 6, 7), (483, 393, 9, 10), (467, 433, 11, 13), (425, 629, 14, 14)): d = np.hypot((XX - x) / rx, (YY - y) / ry); m = d < 1; t = asal.astype(int); w = (d > 1.15) & (d < 2.3) & (t.sum(2) > 130) & (t[..., 0] < t[..., 1] + 26) & ((y < 560) | (t.sum(2) < 210)); a[m] = isi_bintik(asal, m, w, 6, w)[m]
    f = asal.astype(int)
    for q, w in (([(1239, 431), (1254, 431), (1254, 466), (1238, 466)], [(1206, 442), (1235, 438), (1235, 462), (1206, 466)]), ([(1255, 433), (1267, 433), (1267, 450), (1255, 450)], [(1206, 442), (1235, 438), (1235, 462), (1206, 466)]), ([(1159, 603), (1171, 601), (1171, 628), (1159, 628)], [(1130, 608), (1157, 606), (1157, 624), (1130, 624)]), ([(1262, 561), (1275, 558), (1275, 596), (1262, 596)], [(1277, 560), (1292, 556), (1292, 580), (1277, 586)]),
                 ([(941, 773), (955, 773), (955, 788), (941, 788)], [(956, 776), (970, 774), (970, 786), (956, 788)]), ([(964, 856), (972, 855), (972, 880), (964, 880)], [(974, 856), (986, 853), (986, 872), (974, 876)]), ([(884, 887), (902, 886), (902, 893), (884, 894)], [(850, 888), (880, 888), (880, 896), (850, 896)])):
        z, w = daerah(q), daerah(w) & (f.sum(2) < 330); a[z] = isi_bintik(asal, z, w, 5, w)[z]
    for q in ([(1158, 594), (1164, 593.6), (1172, 592.6)], [(1260, 555.6), (1268, 552.6), (1276, 550)], [(886, 883), (893, 882), (901, 880.6)]): K = Kuas(a, (int(q[0][0]) - 6, int(q[2][1]) - 8, int(q[2][0]) + 8, int(q[0][1]) + 10)); K.garis(q, (196, 104, 52), 4); K.jadi()
    return a
if __name__ == '__main__': [Image.fromarray(g()).save(f'{D}/halaman-{n}-gabungan.png') for n, g in (('ngarai', ngarai), ('pesta', pesta), ('sepatu', sepatu))]
