#!/usr/bin/env python3
"""Perbaikan halaman 3.5 lewat kode. Pakai: python3 manga/fase-3/3.5/perbaiki.py -> halaman-tenda-gabungan.png dan halaman-api-gabungan.png; file asli CX tidak diubah.
tenda(): kulit Mateo (panel 4, 6, 9, 11), kotak penerjemah Bayu dan Zainab (panel 4), kain merah tidak di pergelangan kanan Bayu (panel 8), teh jatuh ke dalam gelas (panel 11).
api(): jet Cole tanpa tanduk (panel 2 dan 7), kotak penerjemah Cole (panel 1, 6, 12) dan Bayu (panel 12), jaket di jemuran tanpa lencana elang karena lencana itu cuma satu (panel 2), langit di foto krem hangat (panel 5), pita amber Bayu di lengan kirinya (panel 12)."""
import importlib.util, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak']
s = importlib.util.spec_from_file_location('perbaiki33', f'{D}/../3.3/perbaiki.py'); p3 = importlib.util.module_from_spec(s); s.loader.exec_module(p3)
from bantu import isi_bintik, YY, XX
Kuas, daerah, gemuk, tempel = p3.Kuas, p3.daerah, p3.gemuk, p3.tempel; NAVY = (22, 20, 46)
def kotak_kecil(a, x, y, s, terang=(232, 208, 196), badan=(140, 122, 140), sisi=(84, 68, 98), condong=0.):
    """kotak penerjemah sederhana, pusatnya di (x, y), lebarnya kira-kira 10 x s pixel"""
    P = lambda q: [(x + u * s - v * s * condong, y + v * s + u * s * condong) for u, v in q]; K = Kuas(a, (int(x - 8 * s), int(y - 8 * s), int(x + 8 * s) + 1, int(y + 8 * s) + 1))
    K.isi(P([(-5.4, -4.6), (3.6, -5.2), (5.8, -3.6), (5.8, 3.8), (3.4, 5.2), (-5.4, 4.6)]), NAVY); K.isi(P([(-4.2, -3.4), (3, -3.9), (3, 3.9), (-4.2, 3.4)]), badan); K.isi(P([(3, -3.9), (4.8, -2.6), (4.8, 3.1), (3, 3.9)]), sisi); K.garis(P([(-4.2, -3.2), (3, -3.7)]), terang, .9 * s); K.garis(P([(-4, -3), (-4, 3.2)]), terang, .7 * s); K.isi(P([(-.6, -1.2), (1.6, -1.3), (1.6, 1.1), (-.6, 1.2)]), (255, 238, 176)); K.jadi()
MATEO = {'terpal': [[(757, 520), (765, 512), (780, 508), (795, 508), (806, 519), (814, 535), (820, 549), (814, 561), (802, 572), (813, 574), (813, 587), (789, 587), (775, 570), (765, 558), (757, 545)], [(811, 645), (825, 629), (840, 626), (856, 630), (863, 650), (859, 669), (811, 669)]],
'bulat': [[(1358, 500), (1351, 535), (1322, 534), (1317, 542), (1319, 553), (1328, 560), (1330, 575), (1340, 589), (1420, 623), (1440, 606), (1455, 575), (1460, 545), (1465, 505), (1459, 480), (1440, 468), (1420, 462), (1395, 455), (1370, 480)], [(1375, 606), (1403, 619), (1392, 646), (1381, 640)]],
'masuk': [[(752, 772), (758, 752), (770, 744), (790, 741), (812, 755), (822, 765), (827, 780), (826, 800), (815, 819), (800, 823), (770, 809), (747, 798), (746, 782)], [(765, 811), (809, 826), (800, 847), (786, 857), (770, 830)], [(540, 790), (558, 764), (590, 749), (615, 746), (634, 767), (656, 795), (653, 816), (640, 823), (628, 823), (600, 839), (570, 843), (544, 826)], [(739, 904), (752, 910), (760, 924), (772, 908), (781, 928), (795, 918), (801, 933), (832, 919), (832, 935), (812, 951), (785, 961), (755, 951), (741, 936)]],
'tuang': [[(1311, 745), (1314, 735), (1320, 722), (1345, 738), (1357, 741), (1356, 756), (1347, 769), (1331, 773), (1326, 781), (1318, 770)], [(1260, 756), (1275, 749), (1290, 759), (1308, 764), (1314, 778), (1309, 791), (1295, 791), (1277, 779), (1260, 769)]]}
def kulit_mateo(a):
    """kulit Mateo menjadi cokelat hangat seperti lembarnya; bayangannya ikut turun sama banyak"""
    f = a.astype(int)
    for q in MATEO.values():
        inti = np.any([daerah(z) for z in q], 0); m = (inti | gemuk(inti, 8) & (f[..., 2] > 80) & (f[..., 2] < 140) & (f[..., 1] < 172)) & (f[..., 0] > 160) & (f[..., 0] - f[..., 2] > 55) & (f[..., 0] - f[..., 1] > 40); a[m] = np.clip(f * (np.array((218, 125, 85)) / np.median(f[m], 0)), 0, 255)[m]
def tenda(teh=True):
    a = np.array(Image.open(f'{D}/halaman-tenda.png').convert('RGB')); asal = a.copy(); f = asal.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    kulit_mateo(a)
    # panel 4: kotak yang sama untuk Bayu dan Zainab
    kotak_kecil(a, 569, 545, 1.7, condong=.05); kotak_kecil(a, 852, 520, 1.55, condong=-.12)
    # panel 8: ini tangan kanan Bayu, jadi pergelangannya kosong
    kain = daerah([(322, 936), (330, 926), (344, 911), (352, 906), (366, 909), (380, 916), (392, 928), (392, 944), (386, 954), (386, 984), (372, 988), (364, 976), (366, 960), (354, 950), (340, 944), (326, 948)]); lengan = daerah([(351, 904), (366, 907), (390, 922), (376, 948), (369, 966), (365, 984), (300, 984), (331, 944), (340, 930)]); kulit = daerah([(300, 960), (330, 946), (362, 962), (358, 1000), (300, 1000)]) & (r > 215) & (b < 150)
    q = kain & lengan; a[q] = isi_bintik(asal, kain, kulit, 12, kulit)[q]; q = kain & ~lengan; a[q] = isi_bintik(asal, kain, daerah([(392, 936), (404, 922), (412, 930), (396, 976), (388, 1000)]) & (f.sum(2) < 330), 8)[q]
    K = Kuas(a, (296, 900, 400, 1004)); K.garis([(352, 912), (341, 928), (331, 943), (322, 954)], NAVY, 2.6); K.garis([(388, 928), (380, 940), (373.6, 954), (368.6, 968), (365, 984)], NAVY, 2.6); K.isi([(386, 930), (379, 940), (372.4, 954), (367, 968), (363.6, 982), (359, 982), (364, 964), (371, 948), (379, 931)], (206, 108, 74)); K.jadi()
    # panel 11: teh jatuh tepat ke gelas kanan
    z = daerah([(1322, 806), (1334, 806), (1342, 820), (1342, 882), (1332, 882), (1332, 830), (1322, 822)]) & ((r > 150) | (f.sum(2) < 120)) & ~daerah([(1300, 800), (1323, 800), (1323, 816), (1300, 860)]); z = gemuk(z, 1) & (XX > 1323) & (XX < 1343) & ~daerah([(1341.6, 862), (1350, 862), (1350, 890), (1341.6, 890)]); jaket = daerah([(1304, 836), (1330, 836), (1330, 862), (1304, 862)]) & (f.sum(2) < 230); a[z] = isi_bintik(asal, z, jaket, 8, jaket)[z]; q = z & (YY >= 878); a[q] = asal[np.minimum(YY, 1023), np.clip(XX - 44, 0, 1535)][q]
    if not teh: return a
    K = Kuas(a, (1318, 800, 1366, 892)); T = [(1324, 811), (1331, 811), (1338, 816), (1344, 826), (1348.6, 840), (1351, 856), (1352, 872), (1352, 884)]; K.garis(T, NAVY, 5); K.garis(T, (236, 150, 48), 3); K.garis([(x - .6, y - .4) for x, y in T], (255, 214, 120), 1.2); K.jadi(); return a
def api():
    a = np.array(Image.open(f'{D}/halaman-api.png').convert('RGB')); asal = a.copy(); f = asal.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    kotak_kecil(a, 377, 99, 1.45, condong=.1)
    # panel 2: jaket tanpa lencana
    z = daerah([(707, 177), (744, 176), (744, 184), (734, 194), (716, 194), (707, 186)]); w = daerah([(706, 164), (744, 164), (744, 174), (706, 174)]) | daerah([(712, 196), (742, 196), (742, 200), (712, 200)]); a[z] = isi_bintik(asal, z, w, 8, w)[z]
    # panel 2 dan 7: jet Cole tanpa tanduk, seperti model 3D-nya (manga/acuan/fase-3/cole.png); yang tersisa garis krem yang dicat di badannya
    z = daerah([(823, 53), (843, 53), (843, 72), (848, 77), (850, 79), (847, 84), (845.6, 92), (844.4, 104), (834, 104), (823, 92)]) | daerah([(929, 25), (944, 25), (962, 30), (962, 56), (957, 62.4), (946, 62.8), (939.4, 62), (936, 58.4), (931, 54), (929, 50), (940, 44), (938, 36), (929, 31)]); w = daerah([(800, 60), (820, 60), (820, 100), (800, 92)]) | daerah([(870, 26), (926, 26), (920, 46), (880, 50)]); a[z] = isi_bintik(asal, z, w, 12, w)[z]
    K = Kuas(a, (836, 44, 972, 116)); K.garis([(853.6, 73), (850.6, 79), (848.6, 85), (847, 92), (845.4, 100), (844.6, 107)], NAVY, 2); K.garis([(922, 52.4), (930, 55), (937, 60), (942.6, 66)], NAVY, 2); K.garis([(940, 63.4), (950, 63.6), (961, 64.2)], NAVY, 1.8); K.jadi()
    from bantu import salin
    z = daerah([(1111, 440), (1115, 432), (1127, 427), (1134, 429), (1133, 444), (1131, 447.4), (1126.6, 451.6), (1121.6, 455.4), (1118, 458), (1111, 456)]); w = daerah([(1096, 424), (1110, 424), (1110, 452), (1100, 448)]) | daerah([(1134, 420), (1160, 420), (1158, 440), (1136, 440)]); a[z] = isi_bintik(asal, z, w, 9, w)[z]; z = daerah([(1164, 440), (1173, 440), (1183, 454), (1183, 469), (1176, 474), (1174, 470), (1171, 462), (1167, 455.6), (1164, 451)]); a = salin(a, z, [(22, -4), (28, -5)])
    K = Kuas(a, (1112, 436, 1184, 486)); K.isi([(1158.6, 452), (1162, 452), (1167, 456.4), (1169, 461), (1160, 461), (1157.6, 458.6)], (251, 204, 164)); K.isi([(1161, 460), (1166.6, 455.4), (1170.6, 461), (1173.4, 468), (1174, 474), (1171, 474), (1167, 468.6), (1163.4, 465)], (250, 202, 162)); K.isi([(1168, 463), (1171, 462), (1173.4, 468), (1174, 474), (1171, 474), (1169, 470)], (226, 156, 138)); K.garis([(1156, 461.8), (1161.6, 462.4), (1165.4, 466.6), (1168.4, 470.6)], NAVY, 1.7); K.garis([(1118.6, 460), (1122.4, 456.8), (1127, 453), (1131, 449.4), (1135, 447)], NAVY, 1.9); K.garis([(1157, 447.4), (1162, 450.8), (1167, 455.4), (1170.8, 460.8), (1173.4, 467), (1174.6, 475)], NAVY, 1.9); K.jadi()
    # panel 5: langit di foto krem hangat
    foto = daerah([(334, 416), (584, 388), (618, 420), (614, 520), (590, 526), (340, 530)]); q = foto & (b > g + 12) & (f.sum(2) > 440); q |= foto & gemuk(q, 1) & (b > g + 3) & (f.sum(2) > 380); w = f.mean(2)[..., None] / 186.; a[q] = np.clip(np.array((248, 202, 152)) * w, 0, 255)[q]
    # panel 6: kotak penerjemah milik Zainab di telinga kanan Cole
    m = daerah([(76, 437), (108, 436), (111, 440), (110, 460), (106, 464), (77, 461), (75, 456)]); tempel(a, asal, m, (94, 450), (683, 533), -4, 1.12)
    # panel 12: ini lengan kanan Bayu, pitanya di lengan yang satu lagi
    z = daerah([(1314, 864), (1322, 860), (1328, 850), (1334, 851), (1333, 868), (1324, 878), (1315, 881)]); w = daerah([(1300, 826), (1318, 826), (1318, 850), (1300, 850)]) | daerah([(1318, 884), (1328, 880), (1328, 892), (1318, 892)]); w &= (f.sum(2) > 200); a[z] = isi_bintik(asal, z, w, 8, w)[z]; K = Kuas(a, (1306, 840, 1346, 890)); K.garis([(1326.6, 838), (1328.4, 850), (1331, 862), (1333.6, 874)], (246, 162, 66), 2.4); K.garis([(1328.8, 838), (1330.8, 850), (1333.4, 862), (1336, 874)], NAVY, 2); K.garis([(1317, 850), (1315.4, 866), (1315, 884)], NAVY, 2.2); K.jadi()
    # pitanya melingkari lengan: melengkung, gelap di kedua sisinya, dan separuh tertutup lengan Cole
    K = Kuas(a, (1200, 850, 1266, 922)); xs = np.linspace(1240, 1255.4, 15); lk = lambda x: 857 + 4.4 * np.sin(np.pi * np.clip((x - 1237.5) / 19., 0, 1)); K.garis([(x, lk(x) - .6) for x in xs], NAVY, 2.4); K.garis([(x, lk(x) + 12.8) for x in xs], NAVY, 2.4)
    for x, z in zip(xs, xs[1:]): t = float(np.clip(1.12 - ((x - 1249) / 7.2) ** 2, .42, 1)); K.isi([(x, lk(x)), (z + .1, lk(z)), (z + .1, lk(z) + 12), (x, lk(x) + 12)], tuple(int(v * t + u * (1 - t)) for v, u in zip((246, 154, 50), (92, 40, 52))))
    K.garis([(x, lk(x) + 1.4) for x in xs[5:12]], (255, 206, 104), 1.2); K.isi([(1236, 852), (1242.4, 852), (1243.6, 866), (1241.4, 867.6), (1241.4, 874), (1236, 874)], (166, 116, 124)); K.isi([(1234, 867.8), (1241.6, 867.8), (1241.6, 876), (1234, 876)], (232, 120, 76)); K.garis([(1242.6, 851), (1243.6, 866.4), (1241.8, 868), (1242.4, 880)], NAVY, 2.2)
    # lengan kanan Cole menjulur ke depan, ujungnya di balik pahanya
    K.jadi(); paha = daerah([(1211, 896), (1221, 889), (1233, 886), (1243, 885.4), (1242, 910), (1213, 910)]) & ((f.sum(2) < 215) | (r > 175)); w = daerah([(1212, 908), (1240, 906), (1238, 940), (1216, 940)]) & (r > 95) & (r < 150); a[paha] = isi_bintik(asal, paha, w, 9, w)[paha]; K = Kuas(a, (1200, 876, 1256, 922)); K.garis([(1217, 903), (1228, 896), (1241, 893)], (150, 84, 112), 1.8); K.garis([(1210, 894.6), (1221, 888.4), (1233, 885), (1244, 884.4)], NAVY, 2.8); K.jadi()
    # panel 9: jam tangan Cole di pergelangan kirinya; talinya melingkar, layarnya di sisi luar
    K = Kuas(a, (206, 920, 312, 1004)); D_ = [(224, 939), (238, 945), (253, 956), (266, 973), (274, 990), (276.4, 1000)]; L_ = [(240, 928.6), (255, 937), (271, 951), (284, 970), (292, 988), (294.6, 1000)]; K.isi([*D_, *L_[::-1]], (72, 54, 76)); tg = [((u[0] * .45 + v[0] * .55), (u[1] * .45 + v[1] * .55)) for u, v in zip(D_, L_)]; K.garis(tg, (104, 80, 98), 4); K.garis([((u[0] * .22 + v[0] * .78), (u[1] * .22 + v[1] * .78)) for u, v in zip(D_, L_)][:5], (156, 116, 118), 1.8); K.garis(D_, NAVY, 2.8); K.garis(L_, NAVY, 2.8)
    K.isi([(219, 936), (230, 923), (246, 929), (236, 945)], NAVY); K.isi([(222.6, 935.4), (231, 926), (242, 930), (235, 941.6)], (124, 104, 118)); K.isi([(227, 934), (232, 928.6), (238.4, 931), (234, 937.6)], (255, 222, 132)); K.jadi()
    kotak_kecil(a, 1304, 797, .95, badan=(120, 98, 122)); kotak_kecil(a, 1206, 777, .9, badan=(120, 98, 122)); return a
if __name__ == '__main__': [Image.fromarray(g()).save(f'{D}/halaman-{n}-gabungan.png') for n, g in (('tenda', tenda), ('api', api))]
