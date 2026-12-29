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
    K = Kuas(a, (990, 402, 1036, 436)); K.isi([(997, 422), (1001, 416.6), (1008, 414.4), (1013, 415.6), (1018, 413.6), (1025, 414.4), (1029, 418), (1025, 419), (1018, 418.4), (1012, 419.6), (1004, 420.6), (1000, 424)], (34, 22, 40)); K.garis([(1002, 417.4), (1009, 415.8)], (88, 54, 58), 1.2); K.jadi(); kotak_kecil(a, 981, 437, .85, condong=-.2)
    # panel 10: baretnya sudah di kepala, jadi tangan kirinya mengepal kosong
    kepal = daerah([(462, 938), (464, 929), (472, 926), (488, 926), (502, 930), (508, 940), (510, 958), (500, 972), (486, 974), (466, 966)]); z = gemuk(daerah([(447, 936), (449, 916), (458, 904), (478, 897), (500, 895), (522, 897), (536, 906), (544, 922), (546, 938), (534, 951), (512, 949), (500, 930), (470, 926), (461, 936), (459, 946), (450, 950)]), 5) & ~kepal & (YY > 896)
    baju = daerah([(400, 905), (442, 908), (440, 930), (400, 925)]) & (f.sum(2) > 200); malam = daerah([(545, 880), (600, 880), (600, 930), (550, 930)]); badan = XX < np.interp(YY, [890, 910, 940, 960], [455, 459, 463, 464]); q = z & badan; a[q] = np.clip(isi_bintik(asal, z, baju, 12, baju) * np.array((.70, .66, .78)), 0, 255)[q]; q = z & ~badan; sekitar = daerah([(464, 860), (600, 860), (600, 975), (516, 975), (512, 950), (464, 925)]) & (f.sum(2) < 250); a[q] = isi_bintik(asal, z, sekitar, 14, malam)[q]
    K = Kuas(a, (440, 885, 520, 980)); K.garis([(453, 897), (458, 910), (462.4, 926), (463, 936)], NAVY, 2.4); K.garis([(461, 936), (468, 928.6), (480, 926.4), (494, 927.6), (503, 930), (506, 938)], NAVY, 2.4); K.jadi(); kotak_kecil(a, 445, 729, 1.5, condong=.05); kotak_kecil(a, 677, 798, 1., condong=.15)
    # panel 12: ini lengan kanannya, jadi tanpa jam
    z = daerah([(1334, 872), (1345, 867), (1362, 869), (1374, 883), (1377, 905), (1372, 914), (1356, 917), (1350, 908), (1340, 888)]); kulit = daerah([(1290, 880), (1334, 876), (1340, 900), (1300, 910)]) & (r > 225) & (b < 140); luar = daerah([(1343, 862), (1384, 868), (1384, 874), (1360, 871)]); lengan = daerah([(1330, 878), (1348, 868), (1358, 866), (1382, 866), (1382, 904), (1362, 905), (1350, 911), (1334, 914)]); q = z & lengan; a[q] = isi_bintik(asal, z, kulit, 9, kulit)[q]; q = z & ~lengan; bw = daerah([(1340, 916), (1352, 914), (1352, 926), (1340, 926)]) | daerah([(1376, 912), (1386, 910), (1386, 922), (1376, 922)]); a[q] = isi_bintik(asal, z, bw, 7, bw)[q]
    K = Kuas(a, (1326, 858, 1386, 922)); K.garis([(1330, 877), (1342, 872), (1354, 867), (1360, 862)], NAVY, 2.4); K.garis([(1336, 913), (1350, 910), (1362, 905.6), (1374, 905)], NAVY, 2.4); K.jadi(); kotak_kecil(a, 1163, 759, 1.35, condong=.2); return a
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
