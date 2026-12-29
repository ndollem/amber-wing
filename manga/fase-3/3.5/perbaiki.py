#!/usr/bin/env python3
"""Perbaikan halaman 3.5 lewat kode. Pakai: python3 manga/fase-3/3.5/perbaiki.py -> halaman-tenda-gabungan.png dan halaman-api-gabungan.png; file asli CX tidak diubah.
tenda(): kotak penerjemah Bayu dan Zainab (panel 4), kain merah tidak di pergelangan kanan Bayu (panel 8), teh jatuh ke dalam gelas (panel 11).
api(): kotak penerjemah Cole (panel 1, 6, 12) dan Bayu (panel 12), jaket di jemuran tanpa lencana elang karena lencana itu cuma satu (panel 2), langit di foto krem hangat (panel 5), pita amber Bayu di lengan kirinya (panel 12)."""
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
def tenda(teh=True):
    a = np.array(Image.open(f'{D}/halaman-tenda.png').convert('RGB')); asal = a.copy(); f = asal.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    # panel 4: kotak yang sama untuk Bayu dan Zainab
    kotak_kecil(a, 560, 547, 1.7, condong=.05); kotak_kecil(a, 843, 524, 1.55, condong=-.12)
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
    # panel 5: langit di foto krem hangat
    foto = daerah([(334, 416), (584, 388), (618, 420), (614, 520), (590, 526), (340, 530)]); q = foto & (b > g + 12) & (f.sum(2) > 440); q |= foto & gemuk(q, 1) & (b > g + 3) & (f.sum(2) > 380); w = f.mean(2)[..., None] / 186.; a[q] = np.clip(np.array((248, 202, 152)) * w, 0, 255)[q]
    # panel 6: kotak penerjemah milik Zainab di telinga kanan Cole
    m = daerah([(76, 437), (108, 436), (111, 440), (110, 460), (106, 464), (77, 461), (75, 456)]); tempel(a, asal, m, (94, 450), (683, 533), -4, 1.12)
    # panel 12: ini lengan kanan Bayu, pitanya di lengan yang satu lagi
    z = daerah([(1314, 864), (1322, 860), (1328, 850), (1334, 851), (1333, 868), (1324, 878), (1315, 881)]); w = daerah([(1300, 826), (1318, 826), (1318, 850), (1300, 850)]) | daerah([(1318, 884), (1328, 880), (1328, 892), (1318, 892)]); w &= (f.sum(2) > 200); a[z] = isi_bintik(asal, z, w, 8, w)[z]; K = Kuas(a, (1306, 840, 1346, 890)); K.garis([(1326.6, 838), (1328.4, 850), (1331, 862), (1333.6, 874)], (246, 162, 66), 2.4); K.garis([(1328.8, 838), (1330.8, 850), (1333.4, 862), (1336, 874)], NAVY, 2); K.garis([(1317, 850), (1315.4, 866), (1315, 884)], NAVY, 2.2); K.jadi()
    K = Kuas(a, (1236, 850, 1266, 888)); B_ = [(1243, 860), (1248, 859.6), (1255, 863), (1254, 877), (1248, 874.4), (1243.4, 874)]; K.garis([*B_, B_[0]], NAVY, 3); K.isi(B_, (250, 158, 48)); K.isi([(1251, 861.4), (1255, 863), (1254, 877), (1250.6, 875.4)], (206, 112, 52)); K.jadi()
    kotak_kecil(a, 1304, 797, .95, badan=(120, 98, 122)); kotak_kecil(a, 1206, 777, .9, badan=(120, 98, 122)); return a
if __name__ == '__main__': [Image.fromarray(g()).save(f'{D}/halaman-{n}-gabungan.png') for n, g in (('tenda', tenda), ('api', api))]
