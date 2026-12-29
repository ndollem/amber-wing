#!/usr/bin/env python3
"""Halaman tokoh 4.2 yang sudah dibetulkan. Pakai: python3 manga/fase-4/4.2/perbaiki.py -> halaman-dekat-1-gabungan.png dan halaman-dekat-2-gabungan.png. Berkas asli CX tidak diubah."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
MATEO4 = [(192, 508), (196, 488), (224, 467), (250, 452), (288, 442), (300, 452), (306, 520), (394, 520), (397, 470), (426, 480), (443, 508), (458, 535), (455, 562), (444, 582), (451, 610), (445, 640), (437, 675), (262, 675), (260, 650), (248, 616), (230, 592), (236, 574), (256, 560), (288, 556), (262, 522), (236, 540), (238, 500)]
def satu():
    a = buka(f'{D}/halaman-dekat-1.png'); penerjemah(a, 355, 126, 15, -6)   # pilot berkepala plontos
    seragam(a, MATEO4); seragam(a, [(508, 691), (972, 691), (958, 750), (944, 800), (930, 826), (905, 802), (880, 796), (858, 802), (846, 820), (838, 842), (826, 848), (790, 842), (745, 837), (700, 825), (660, 815), (620, 807), (585, 791), (565, 783), (545, 761), (520, 756), (500, 762), (490, 740)], [(478, 796), (499, 796), (494, 840), (508, 873), (484, 876), (476, 850)])
    seragam(a, [(1046, 640), (1060, 632), (1086, 638), (1102, 676), (1056, 676)], [(1100, 652), (1521, 652), (1521, 676), (1100, 676)], [(1438, 556), (1521, 550), (1521, 676), (1438, 676)], [(1450, 440), (1474, 414), (1521, 408), (1521, 566), (1488, 572), (1438, 520), (1444, 502)])
    penerjemah(a, 1371, 477, 19, 42)   # Cole: telinga kanannya di kiri bawah, seperti Hana
    # gelang di tangan kanan Zainab dihapus: punggung tangan dan pergelangannya diteruskan
    z = gemuk(daerah([(874, 446), (897, 431), (904, 436), (918, 482), (909, 498), (897, 502), (890, 480), (882, 462)]), 2) & ~daerah([(904, 400), (960, 400), (960, 470), (926, 446), (908, 434)]); kulit = daerah([(846, 470), (878, 458), (894, 494), (880, 512), (850, 505)]) & ~gemuk(z, 3); a[z] = isi_bintik(a, z, kulit, 9, kulit)[z]
    batu = daerah([(840, 400), (884, 400), (884, 432), (852, 452), (836, 452)]); lu = daerah([(864, 440), (890, 424), (906, 424), (906, 433.6), (890, 443), (878, 450.4), (866, 457)]); a[lu] = isi_bintik(a, lu, batu, 8, batu)[lu]; K = Kuas(a, (860, 424, 932, 506)); K.garis([(866, 460), (878, 453.5), (890, 446), (907, 436.6)], (255, 206, 92), 3.); K.garis([(864, 459), (878, 451), (890, 443.4), (907, 433.6)], NAVY, 1.7); K.garis([(897, 503), (906, 493), (914, 487.4), (924, 484)], NAVY, 2.4); K.isi([(888, 494), (897, 488), (908, 482), (922, 474), (924, 482), (912, 487), (898, 499)], (150, 70, 56)); K.jadi()
    return a
def dua():
    a = buka(f'{D}/halaman-dekat-2.png'); asal = a.copy(); penerjemah(a, 1178, 103, 33, -10); penerjemah(a, 766, 511, 12, -4); penerjemah(a, 834, 533, 8, 0)   # Cole di depan; Cole dan Mateo di kejauhan
    # panel 4: kotak di telinga kiri Bayu hilang, kulit topinya diteruskan
    z = gemuk(daerah([(1350, 505), (1388, 488), (1402, 500), (1403, 522), (1384, 542), (1356, 542), (1350, 530)]), 1); topi = daerah([(1384, 470), (1440, 464), (1440, 500), (1404, 548), (1392, 578), (1382, 578), (1384, 545), (1406, 526), (1406, 494)]); a[z] = isi_bintik(a, z, topi, 9, topi)[z]
    K = Kuas(a, (1340, 480, 1412, 552)); K.garis([(1352, 503), (1356, 520), (1358, 541)], NAVY, 2.4); K.garis([(1362, 500), (1378, 494), (1396, 489)], (60, 30, 52), 2.); K.garis([(1366, 508), (1382, 501), (1398, 496)], (176, 98, 84), 1.2); K.jadi()
    # panel 6: dicerminkan, supaya tangannya tangan kiri
    m = ((XX - 487) / 119.) ** 2 + ((YY - 837) / 137.) ** 2 < 1; x0, x1 = 360, 614; b = asal.copy(); b[:, x0:x1 + 1] = asal[:, x0:x1 + 1][:, ::-1]; m &= ((XX - 487) / 114.) ** 2 + ((YY - 837) / 131.) ** 2 < 1; a[m] = b[m]
    # tiga lingkaran Cole masih ada di papan di belakangnya
    papan = (asal.astype(int).sum(2) > 560) & daerah([(1335, 24), (1482, 18), (1506, 292), (1400, 240), (1330, 150)]); g = a.copy(); K = Kuas(g, (1330, 14, 1512, 250))
    for x, y, r in ((1392, 72, 27), (1452, 124, 25), (1392, 178, 24)): K.garis([(x + r * np.cos(t) * (1 + .03 * np.sin(3 * t)), y + r * np.sin(t)) for t in np.linspace(-1.9, 4.6, 46)], (74, 44, 72), 3.4)
    K.jadi(); a[papan] = g[papan]; return a
if __name__ == '__main__': Image.fromarray(satu()).save(f'{D}/halaman-dekat-1-gabungan.png'); Image.fromarray(dua()).save(f'{D}/halaman-dekat-2-gabungan.png')
