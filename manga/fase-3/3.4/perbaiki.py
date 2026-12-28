#!/usr/bin/env python3
"""Perbaikan halaman 3.4 lewat kode. Pakai: python3 manga/fase-3/3.4/perbaiki.py -> halaman-subuh-gabungan.png; file asli CX tidak diubah.
subuh(): gelang Zainab di pergelangan kiri (panel 4), kotak penerjemah Bayu dari belakang (panel 6), langit kilas balik krem hangat (panel 9), dan kerudung utuh di sisi kiri kepala Zainab, tanpa kotak (panel 11)."""
import importlib.util, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak']
s = importlib.util.spec_from_file_location('perbaiki33', f'{D}/../3.3/perbaiki.py'); p3 = importlib.util.module_from_spec(s); s.loader.exec_module(p3)
from bantu import isi_bintik, rendah, YY, XX
Kuas, daerah, gemuk = p3.Kuas, p3.daerah, p3.gemuk; NAVY = (22, 20, 46)
def subuh():
    a = np.array(Image.open(f'{D}/halaman-subuh.png').convert('RGB')); asal = a.copy(); f = asal.astype(int); emas = [(136, 74, 34), (246, 196, 66), (255, 238, 130)]
    # panel 4: pergelangan kanan tanpa gelang, lalu dua gelang di pergelangan kiri
    z = daerah([(519, 480), (524, 470), (534, 460), (548, 454), (562, 453), (572, 462), (577, 470), (577, 475), (584, 483), (566, 483), (548, 492), (541, 506), (536, 510), (528, 506), (526, 494), (520, 490)]); kulit = daerah([(490, 425), (548, 425), (556, 450), (525, 468), (500, 455)]) & (f[..., 0] > 190) & (f[..., 2] < 120); a[z] = isi_bintik(asal, z, kulit, 14, kulit)[z]
    K = Kuas(a, (510, 440, 596, 520)); K.isi([(523, 478), (529, 490), (535, 500), (541, 511), (546, 503), (541, 494), (534, 482)], (176, 84, 60)); K.garis([(517, 478), (523, 489), (530, 501), (538, 512)], NAVY, 3.4); K.garis([(554, 444), (564.6, 454), (573.6, 464), (579.6, 474), (585, 483)], NAVY, 3.6); K.jadi()
    q = daerah([(512, 482), (521, 487), (528, 501), (537, 514), (522, 512)]) & (a[..., 0] > 120); a[q] = (34, 26, 50)
    K = Kuas(a, (326, 536, 432, 596))
    for q in ([(336, 556), (348, 554.4), (362, 556), (376, 561), (389, 568.4), (400, 578)], [(337, 546), (350, 544), (366, 545.6), (382, 551), (396, 559), (408, 569.6)]):
        K.garis([(x, y + 1) for x, y in q], NAVY, 7.4); K.garis(q, emas[1], 4.4); K.garis([(x, y + 1.5) for x, y in q], (214, 142, 40), 1.6); K.garis([(x, y - .9) for x, y in q[1:4]], emas[2], 1.6)
    K.jadi()
    # panel 6: kotak kecil di penutup telinga kanan, terlihat dari belakang
    K = Kuas(a, (1376, 466, 1402, 500)); K.isi([(1378, 474), (1387, 473), (1392, 476), (1392, 488), (1387, 491), (1378, 490)], NAVY); K.isi([(1379.6, 475.6), (1387, 474.8), (1387, 489), (1379.6, 488.4)], (120, 98, 122)); K.isi([(1387, 475), (1390.4, 477), (1390.4, 487.4), (1387, 489)], (84, 68, 98)); K.garis([(1380, 476), (1387, 475.2)], (226, 176, 150), 1.3); K.isi([(1382, 480.6), (1384.6, 480.6), (1384.6, 483.2), (1382, 483.2)], (255, 236, 160)); K.jadi()
    # panel 9: langit krem hangat, juga di sela daun
    luas = daerah([(579, 668), (914, 668), (890, 780), (880, 812), (579, 812)]); r, g, b = f[..., 0], f[..., 1], f[..., 2]; biru = luas & (b > 150) & (b > r - 14) & (g > r - 14); dekat = luas & gemuk(biru, 2) & (f.min(2) > 175) & (b > r - 46); z = biru | dekat | (daerah([(584, 736), (598, 736), (598, 760), (584, 760)]) & (f.min(2) > 150)); krem = np.array((253, 232, 192)) - np.clip((YY - 668) / 144., 0, 1)[..., None] * np.array((2, 14, 34)); w = np.clip(f.mean(2) / 236., .5, 1.03)[..., None]; a[z] = np.clip(krem * w, 0, 255)[z]
    # panel 11: ini sisi kiri kepalanya, jadi kotaknya hilang dan lipatan kerudungnya menyambung
    z = daerah([(1023, 922), (1025, 905), (1028, 893), (1034, 889), (1042, 888), (1056, 892), (1067, 897), (1068, 906), (1063, 924), (1060, 934), (1046, 940), (1028, 932)]); muka = daerah([(985, 860), (1030, 890), (1020, 930), (985, 950)]) & (f[..., 0] > 150) & (f[..., 0] < 200); kain = gemuk(z, 14) & ~gemuk(z, 1) & (r > 195) & (g > 105) & (b < 90) & (XX > 1024)
    tepi = np.interp(YY, [886, 896, 906, 916, 926, 936, 942], [1038, 1037.4, 1036, 1033.6, 1031, 1028.6, 1027.4]); q = z & (XX < tepi); a[q] = isi_bintik(asal, z, muka, 12, muka)[q]; q = z & (XX >= tepi); a[q] = isi_bintik(asal, z, kain, 12, kain)[q]
    K = Kuas(a, (1012, 876, 1082, 950)); K.garis([(1036.6, 882), (1038.4, 890), (1037.6, 900), (1035, 912), (1031.6, 924), (1028.8, 936), (1027.6, 942)], NAVY, 3.4); lipat = (62, 32, 44); K.garis([(1055.6, 884), (1056.4, 893), (1055.4, 905), (1052, 918), (1048, 930), (1044.4, 940)], lipat, 3); K.garis([(1066, 884), (1066.6, 896), (1065.6, 908), (1062, 922), (1057, 934), (1053, 942)], lipat, 3); K.jadi(); return a
if __name__ == '__main__': Image.fromarray(subuh()).save(f'{D}/halaman-subuh-gabungan.png')
