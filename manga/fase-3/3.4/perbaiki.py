#!/usr/bin/env python3
"""Perbaikan halaman 3.4 lewat kode. Pakai: python3 manga/fase-3/3.4/perbaiki.py -> halaman-subuh-gabungan.png dan halaman-sektor-gabungan.png; file asli CX tidak diubah.
subuh(): gelang Zainab di pergelangan kiri (panel 4), kotak penerjemah Bayu dari belakang (panel 6), langit kilas balik krem hangat (panel 9), dan kerudung utuh di sisi kiri kepala Zainab, tanpa kotak (panel 11).
sektor(): kerudung Zainab utuh di sisi kirinya, lengan kanan Bayu tanpa pita dan kain merah (panel 1), langit malam ungu hangat di luar hanggar (panel 3), warna tangan Zainab sama dengan wajahnya (panel 4), dan satu jam tangan Cole (panel 10)."""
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
def sektor():
    a = np.array(Image.open(f'{D}/halaman-sektor.png').convert('RGB')); asal = a.copy(); f = asal.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    # panel 1: yang terlihat sisi kiri kepala Zainab
    z = daerah([(118, 62), (124, 60), (145, 65), (147, 84), (140, 88), (126, 86), (118, 80)]); tepi = np.interp(YY, [56, 64, 74, 84, 92], [128.4, 130, 130.4, 129.4, 127.6]); muka = daerah([(80, 66), (117, 66), (117, 92), (80, 92)]) & (r > 150) & (r < 210); kain = gemuk(z, 12) & ~gemuk(z, 1) & (r > 215) & (g > 130) & (b < 110)
    q = z & (XX < tepi); a[q] = isi_bintik(asal, z, muka, 10, muka)[q]; q = z & (XX >= tepi); a[q] = isi_bintik(asal, z, kain, 8, kain)[q]; K = Kuas(a, (112, 50, 154, 98)); K.garis([(128.4, 57), (130, 64), (130.4, 74), (129.4, 84), (127.4, 92)], NAVY, 2.6); K.garis([(140.6, 58), (143, 66), (143.6, 74), (142, 83), (138.4, 91)], (128, 66, 44), 2.2); K.jadi()
    # panel 1: ini lengan kanan Bayu, jadi tanpa pita amber dan kain merah
    z = daerah([(503, 263), (520, 262), (541, 269), (540, 294), (522, 291), (503, 287)]); baju = daerah([(508, 236), (540, 236), (540, 262), (508, 260)]) & (r > 95) & (r < 160) & (b > 70); a[z] = isi_bintik(asal, z, baju, 10, baju)[z]; K = Kuas(a, (494, 254, 550, 302)); K.garis([(507, 258), (505.4, 268), (505, 278), (506, 290)], NAVY, 2.6); K.garis([(538.6, 262), (539, 276), (538, 294)], NAVY, 2.6); K.garis([(527, 262), (522, 272), (512, 282)], (70, 38, 74), 2.4); K.garis([(533, 278), (524, 287), (514, 291)], (70, 38, 74), 2); K.jadi()
    z = daerah([(484, 339), (500, 339), (512, 342), (524, 344), (524, 368), (518, 372), (486, 376)]); kulit = daerah([(500, 312), (526, 312), (526, 341), (500, 340)]) & (r > 215) & (b < 140); lengan = daerah([(501.4, 338), (524, 341), (523, 356), (520.6, 372), (495, 372), (498.6, 356)]); q = z & lengan; a[q] = isi_bintik(asal, z, kulit, 9, kulit)[q]; q = z & ~lengan & (XX < 510); belakang = daerah([(470, 330), (490, 330), (490, 380), (470, 380)]); a[q] = isi_bintik(asal, z, belakang, 9, belakang)[q]; K = Kuas(a, (484, 330, 534, 380)); K.garis([(501, 336), (498.6, 354), (495, 370)], NAVY, 2.4); K.garis([(524.6, 338), (523.6, 356), (521, 370)], NAVY, 2.4); K.jadi()
    # panel 3: langit malam di luar hanggar ungu kecokelatan seperti panel 1, bukan biru
    q = daerah([(1286, 58), (1521, 58), (1521, 300), (1286, 300)]) & (b > r + 14) & (b > g + 14); w = f.mean(2)[..., None] * np.array((1.12, .84, 1.12)); a[q] = np.clip(w + np.array((6, 0, 2)), 0, 255)[q]
    # panel 4: cokelat tua yang sama dengan wajahnya di panel 1
    z = daerah([(24, 636), (30, 640), (100, 606), (122, 588), (120, 560), (128, 540), (150, 520), (162, 513), (180, 514), (196, 522), (210, 546), (214, 556), (210, 566), (196, 580), (176, 604), (152, 616), (140, 630), (88, 700), (60, 690), (20, 650)]) & (r > 140) & (r - b > 62) & (r > g + 28) & ~daerah([(196, 562), (212, 562), (206, 600), (178, 618), (150, 622), (152, 612), (178, 602)]); cok = np.median(asal[muka], 0); dasar_ = np.median(asal[z & (r > 215) & (g < 160)], 0); w = np.clip(f * (cok / dasar_), 0, 255); a[z] = w[z]
    z = daerah([(784, 836.4), (798, 834), (798, 846), (784, 849)]); w = daerah([(776, 832), (782, 832), (782, 856), (776, 858)]) | daerah([(801, 828), (804, 828), (804, 846), (801, 848)]);  a[z] = isi_bintik(asal, z, w, 6, w)[z]; K = Kuas(a, (780, 828, 804, 854)); K.isi([(788, 837.6), (795.4, 836), (795.4, 844), (788, 845.6)], (255, 226, 140)); K.jadi()  # lampu kotak Hana: persegi biasa
    # panel 10: satu jam tangan persegi di pergelangan kiri Cole
    K = Kuas(a, (712, 828, 742, 860)); K.isi([(722, 838), (733, 836.6), (733, 846), (722, 847.4)], NAVY); K.isi([(724, 839.6), (731.4, 838.8), (731.4, 844.6), (724, 845.4)], (86, 72, 96)); K.isi([(725.6, 840.6), (730, 840.2), (730, 843.6), (725.6, 844)], (255, 226, 140)); K.jadi(); return a
if __name__ == '__main__': [Image.fromarray(g()).save(f'{D}/halaman-{n}-gabungan.png') for n, g in (('subuh', subuh), ('sektor', sektor))]
