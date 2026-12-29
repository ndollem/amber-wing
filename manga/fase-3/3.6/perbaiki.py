#!/usr/bin/env python3
"""Perbaikan halaman 3.6 lewat kode. Pakai: python3 manga/fase-3/3.6/perbaiki.py -> halaman-{ngarai,pesta,sepatu}-gabungan.png; file asli CX tidak diubah.
ngarai(): tidak ada yang diubah.
pesta(): kumis dan kotak penerjemah Mateo (panel 7), Cole hanya punya satu baret dan memakai kotak penerjemah (panel 10 dan 12), lengan kanannya tanpa jam (panel 12).
sepatu(): bangkai Lumbung tanpa keling (panel 1), sepatunya kering (panel 5)."""
import importlib.util, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak']
s = importlib.util.spec_from_file_location('perbaiki35', f'{D}/../3.5/perbaiki.py'); p5 = importlib.util.module_from_spec(s); s.loader.exec_module(p5)
from bantu import isi_bintik, YY, XX
Kuas, daerah, gemuk, kotak_kecil = p5.Kuas, p5.daerah, p5.gemuk, p5.kotak_kecil; NAVY = (22, 20, 46)
buka = lambda n: np.array(Image.open(f'{D}/halaman-{n}.png').convert('RGB'))
def ngarai(): return buka('ngarai')
def pesta():
    a = buka('pesta'); asal = a.copy(); f = asal.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    # panel 7: kumis tebal dan kotak penerjemah Mateo
    K = Kuas(a, (990, 402, 1036, 436)); K.isi([(997, 422), (1001, 416.6), (1008, 414.4), (1013, 415.6), (1018, 413.6), (1025, 414.4), (1029, 418), (1025, 419), (1018, 418.4), (1012, 419.6), (1004, 420.6), (1000, 424)], (34, 22, 40)); K.garis([(1002, 417.4), (1009, 415.8)], (88, 54, 58), 1.2); K.jadi(); kotak_kecil(a, 981, 437, .85, condong=-.2)
    # panel 10: baretnya sudah di kepala, jadi tangan kirinya mengepal kosong
    kepal = daerah([(462, 938), (464, 929), (472, 926), (488, 926), (502, 930), (508, 940), (510, 958), (500, 972), (486, 974), (466, 966)]); z = gemuk(daerah([(447, 936), (449, 916), (458, 904), (478, 897), (500, 895), (522, 897), (536, 906), (544, 922), (546, 938), (534, 951), (512, 949), (500, 930), (470, 926), (461, 936), (459, 946), (450, 950)]), 5) & ~kepal & (YY > 896)
    baju = daerah([(400, 905), (442, 908), (440, 930), (400, 925)]) & (f.sum(2) > 200); malam = daerah([(545, 880), (600, 880), (600, 930), (550, 930)]); badan = XX < np.interp(YY, [890, 910, 940, 960], [455, 459, 463, 464]); q = z & badan; a[q] = isi_bintik(asal, z, baju, 12, baju)[q]; q = z & ~badan; a[q] = isi_bintik(asal, z, malam, 14, malam)[q]
    K = Kuas(a, (440, 885, 520, 980)); K.garis([(453, 897), (458, 910), (462.4, 926), (463, 936)], NAVY, 2.4); K.garis([(461, 936), (468, 928.6), (480, 926.4), (494, 927.6), (503, 930), (506, 938)], NAVY, 2.4); K.jadi(); kotak_kecil(a, 445, 729, 1.5, condong=.05)
    # panel 12: ini lengan kanannya, jadi tanpa jam
    z = daerah([(1334, 872), (1345, 867), (1362, 869), (1374, 883), (1377, 905), (1372, 914), (1356, 917), (1350, 908), (1340, 888)]); kulit = daerah([(1290, 880), (1334, 876), (1340, 900), (1300, 910)]) & (r > 225) & (b < 140); luar = daerah([(1343, 862), (1384, 868), (1384, 874), (1360, 871)]); lengan = daerah([(1330, 878), (1348, 868), (1358, 866), (1382, 866), (1382, 904), (1362, 905), (1350, 911), (1334, 914)]); q = z & lengan; a[q] = isi_bintik(asal, z, kulit, 9, kulit)[q]; q = z & ~lengan; bw = daerah([(1340, 916), (1352, 914), (1352, 926), (1340, 926)]) | daerah([(1376, 912), (1386, 910), (1386, 922), (1376, 922)]); a[q] = isi_bintik(asal, z, bw, 7, bw)[q]
    K = Kuas(a, (1326, 858, 1386, 922)); K.garis([(1330, 877), (1342, 872), (1354, 867), (1360, 862)], NAVY, 2.4); K.garis([(1336, 913), (1350, 910), (1362, 905.6), (1374, 905)], NAVY, 2.4); K.jadi(); kotak_kecil(a, 1163, 759, 1.35, condong=.2); return a
def sepatu():
    a = buka('sepatu'); asal = a.copy()
    for x, y, rx, ry in ((907, 146, 9, 14), (870, 168, 9, 13), (750, 79, 11, 12), (767, 47, 9, 11), (711, 80, 8, 13)): d = np.hypot((XX - x) / rx, (YY - y) / ry); m = d < 1; w = (d > 1.15) & (d < 2.3) & (asal.astype(int).sum(2) > 170); a[m] = isi_bintik(asal, m, w, 6, w)[m]
    for q, w in (([(1241, 428), (1249, 428), (1252, 450), (1251, 463), (1240, 463), (1238, 450)], [(1226, 446), (1237, 442), (1237, 462), (1226, 464)]), ([(1256, 436), (1264, 436), (1264, 448), (1256, 448)], [(1266, 440), (1274, 440), (1274, 456), (1266, 456)]), ([(1160, 595), (1170, 595), (1170, 627), (1160, 627)], [(1140, 602), (1158, 602), (1158, 622), (1140, 622)]), ([(1262, 552), (1274, 550), (1274, 594), (1264, 594)], [(1276, 556), (1292, 552), (1292, 580), (1276, 584)])):
        z, w = daerah(q), daerah(w); f = asal.astype(int); m = gemuk(z & (f[..., 2] > 96), 1) & gemuk(z, 1); a[m] = isi_bintik(asal, m, w, 5, w)[m]
    return a
if __name__ == '__main__': [Image.fromarray(g()).save(f'{D}/halaman-{n}-gabungan.png') for n, g in (('ngarai', ngarai), ('pesta', pesta), ('sepatu', sepatu))]
