#!/usr/bin/env python3
"""Membetulkan halaman misi 3.2 lewat kode, tanpa CX. Pakai: python3 manga/fase-3/3.2/perbaiki.py -> halaman-fjord-gabungan.png; file asli CX tidak diubah."""
import importlib.util, os
import numpy as np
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
if __name__ == '__main__': Image.fromarray(fjord()).save(f'{D}/halaman-fjord-gabungan.png')
