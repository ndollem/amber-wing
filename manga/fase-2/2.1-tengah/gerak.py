#!/usr/bin/env python3
"""Gerak 2.1 tengah di atas halaman manga, mengikuti narasi 73 detik. Pakai: python3 manga/fase-2/2.1-tengah/gerak.py
Empat halaman: berangkat (A, bagian 1-4), mendekat (M, 5-6), puncak (N, 7-8), reaksi (R, 9-10). Hasilnya satu gerak.json. Titik pandang dalam pixel halaman."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import cat, jalur as j, lapis as lp
from panel import *

J, J2 = 'jauh', 'lebih jauh'
BENTUK = {
'M1': [(27, 27), (487, 27), (414, 421), (27, 449)], 'M2': [(506, 27), (940, 27), (1036, 411), (432, 441)], 'M3': [(960, 27), (1508, 27), (1508, 399), (1060, 416)],
'M4': lp.elips(196, 607, 158), 'M5': [(404, 466), (1508, 421), (1508, 1003), (524, 1003)], 'M6': [(27, 787), (447, 758), (502, 1002), (27, 1002)]}
# garis kasar tiap tokoh dan benda, terdepan lebih dulu
P = {
'M1': dict(ibu=[(27, 85), (60, 78), (110, 66), (190, 72), (225, 105), (248, 150), (240, 180), (232, 230), (200, 280), (232, 330), (242, 385), (215, 440), (27, 449)], jet=[(360, 88), (408, 88), (408, 106), (360, 106)]),
'M2': dict(pot=[(583, 306), (600, 312), (616, 304), (628, 322), (640, 338), (642, 366), (618, 378), (608, 350), (586, 344)], damar=[(432, 441), (455, 370), (520, 310), (600, 300), (640, 290), (690, 240), (760, 270), (800, 255), (850, 235), (900, 190), (980, 130), (1036, 411)]),
'M3': dict(tangan=[(1030, 300), (1050, 230), (1100, 210), (1160, 222), (1190, 240), (1232, 270), (1225, 295), (1190, 300), (1165, 350), (1205, 365), (1210, 395), (1180, 405), (1050, 414)], jet=[(1078, 162), (1148, 145), (1165, 138), (1152, 112), (1132, 88), (1144, 88), (1164, 118), (1180, 134), (1186, 117), (1204, 117), (1212, 132), (1220, 132), (1229, 82), (1241, 82), (1235, 138), (1301, 145), (1301, 153), (1248, 157), (1240, 172), (1214, 172), (1205, 190), (1198, 190), (1184, 175), (1160, 176), (1148, 163), (1080, 167)]),
'M5': dict(pot=[(948, 890), (1000, 860), (1000, 825), (1050, 825), (1065, 860), (1110, 850), (1180, 870), (1185, 900), (1245, 900), (1278, 960), (1270, 1000), (1110, 1000), (1105, 960), (1060, 985), (1000, 960), (955, 975)], ibu=[(478, 690), (490, 640), (540, 625), (600, 640), (600, 690), (625, 700), (650, 740), (690, 725), (700, 690), (728, 685), (725, 715), (700, 750), (650, 760), (650, 775), (720, 770), (765, 815), (720, 880), (670, 890), (655, 950), (682, 970), (670, 985), (605, 985), (605, 960), (560, 950), (560, 968), (518, 965), (530, 900), (515, 885), (545, 830), (540, 760), (515, 810), (520, 840), (488, 830), (500, 770), (530, 700)], handuk=[(420, 535), (490, 480), (515, 425), (560, 412), (610, 430), (632, 478), (612, 484), (590, 465), (560, 485), (490, 530), (440, 560), (422, 556)], jet=[(338, 460), (390, 448), (600, 456), (850, 500), (950, 478), (1010, 490), (1045, 520), (1055, 445), (1080, 455), (1090, 540), (1180, 565), (1270, 600), (1385, 495), (1398, 502), (1330, 625), (1508, 668), (1508, 695), (1330, 680), (1230, 705), (1190, 790), (1130, 800), (950, 750), (840, 745), (780, 690), (600, 610), (420, 535)]),
'A1': dict(depan=[[(27, 60), (100, 42), (170, 48), (215, 90), (230, 160), (212, 235), (235, 262), (300, 225), (390, 212), (480, 225), (560, 262), (590, 270), (566, 328), (27, 352)], [(515, 19), (562, 19), (598, 240), (570, 262)], [(210, 95), (300, 19), (345, 19), (235, 140)]]),
'A2': dict(tangan=[(703, 284), (730, 270), (785, 262), (775, 240), (800, 226), (858, 260), (862, 272), (800, 294), (720, 298)], berdua=[(640, 180), (690, 150), (655, 140), (640, 115), (690, 80), (730, 45), (790, 45), (820, 80), (825, 115), (860, 115), (885, 140), (892, 180), (885, 220), (925, 260), (915, 300), (840, 330), (720, 325), (650, 270)]),
'A4': dict(lampu=[(27, 690), (27, 640), (75, 490), (105, 445), (140, 420), (195, 426), (197, 450), (165, 462), (115, 455), (92, 520), (52, 690)], mobil=[(285, 612), (298, 585), (325, 560), (380, 548), (425, 555), (422, 600), (330, 640), (300, 648)], damar=[(27, 440), (110, 400), (200, 440), (240, 520), (290, 545), (330, 420), (380, 440), (470, 420), (395, 679), (27, 690)]),
'A5': dict(kepalan=[(450, 585), (445, 520), (470, 478), (530, 452), (600, 458), (642, 510), (648, 550), (618, 600), (600, 610), (460, 608)], gilang=[(560, 350), (705, 344), (705, 380), (680, 430), (725, 480), (710, 600), (650, 610), (560, 470), (500, 460), (500, 410)]),
'A6': dict(atap=[(715, 670), (720, 610), (780, 590), (800, 520), (755, 490), (870, 440), (900, 455), (830, 510), (830, 590), (940, 585), (1070, 658)], jet=[(930, 283), (945, 278), (1010, 312), (1060, 335), (1090, 385), (1110, 355), (1100, 395), (1140, 445), (1170, 435), (1160, 465), (1245, 580), (1160, 530), (1100, 495), (1090, 540), (1060, 520), (1010, 450), (965, 420), (1000, 425)], tiga=[(1255, 402), (1300, 372), (1350, 350), (1412, 338), (1490, 348), (1494, 360), (1410, 390), (1490, 412), (1470, 430), (1400, 472), (1305, 462), (1290, 412)], asap=[[(918, 430), (945, 398), (966, 352), (988, 400), (975, 440), (1005, 480), (1055, 520), (1115, 578), (1040, 548), (975, 490), (950, 440)], [(1010, 322), (1060, 300), (1120, 306), (1168, 345), (1190, 418), (1175, 420), (1150, 365), (1115, 385), (1108, 335), (1030, 334)], [(1165, 496), (1212, 496), (1245, 530), (1262, 602), (1244, 592), (1226, 545), (1180, 510)]]),
'A9': dict(bayu=[(1010, 1006), (1020, 930), (1070, 890), (1055, 800), (1040, 740), (1070, 700), (1100, 670), (1390, 670), (1395, 760), (1390, 810), (1440, 820), (1508, 890), (1508, 1006)]),
'M6': dict(tangan=[(330, 912), (345, 900), (365, 910), (395, 880), (420, 880), (425, 915), (450, 890), (480, 890), (502, 1002), (330, 1002)], raka=[(27, 830), (60, 800), (100, 782), (200, 772), (270, 772), (310, 810), (328, 860), (320, 920), (300, 965), (285, 1002), (27, 1002)]),
'N2': dict(tangan=[(96, 610), (102, 594), (118, 598), (126, 560), (142, 556), (150, 580), (160, 545), (180, 542), (186, 570), (200, 552), (218, 556), (222, 600), (214, 650), (240, 660), (262, 650), (272, 660), (240, 705), (200, 740), (110, 742), (98, 690)]),
'N5': dict(ibu=[(501, 1003), (520, 890), (545, 870), (580, 865), (550, 800), (580, 735), (690, 728), (748, 760), (725, 830), (712, 880), (650, 900), (620, 945), (700, 945), (770, 850), (798, 803), (812, 812), (770, 905), (670, 1003)], gilang=[(812, 832), (828, 812), (845, 830), (858, 850), (868, 836), (886, 838), (895, 890), (940, 965), (965, 905), (940, 800), (985, 735), (1113, 705), (1050, 1003), (820, 1003)]),
'R1': dict(togar=[(27, 40), (140, 29), (380, 29), (425, 120), (400, 200), (385, 330), (375, 370), (480, 430), (660, 505), (27, 571)]),
'R2': dict(tangan=[(1252, 250), (1262, 234), (1288, 240), (1312, 295), (1330, 215), (1345, 140), (1378, 98), (1402, 108), (1400, 150), (1428, 112), (1450, 122), (1440, 180), (1462, 156), (1478, 168), (1462, 240), (1488, 262), (1500, 275), (1470, 330), (1445, 375), (1285, 386), (1262, 320)], raka=[(715, 428), (740, 290), (790, 270), (760, 200), (770, 100), (830, 0), (1290, 0), (1310, 60), (1240, 180), (1235, 330), (1160, 398)]),
}
LAIN = {
'M1': dict(celah=8, garis=2), 'M2': dict(garis=1, lebih=1, tetap=['damar'], warna=dict(damar='damar'), celah=6, tanpa=[[(600, 180), (830, 180), (830, 320), (600, 320)]]),
'M3': dict(persis=['jet'], polos=True, celah=3, garis=2  , tanpa=[[(1260, 27), (1508, 27), (1508, 414), (1180, 414)]]),
'M5': dict(keluar=[[(338, 440), (640, 452), (640, 475), (440, 545), (420, 530)], [(480, 500), (520, 418), (560, 410), (625, 440), (632, 480), (420, 560)]], keluar_dari=['handuk', 'jet'], inti=dict(jet=[[(1058, 450), (1078, 460), (1086, 530), (1052, 530)], [(1384, 500), (1394, 504), (1330, 610), (1290, 612)]]), celah=6, garis=2, penuh=['jet'], tanpa=[[(780, 740), (1508, 690), (1508, 1003), (780, 1003)]]),
'M6': dict(celah=6, garis=3),
}
KAIN = tiup(13, .8, -.6, .6, .35, 100, 1.1); NAIK = tiup(12, 0, -1, .6, .3, 90, 1.2)  # NAIK: udara panas dari damar
DAMAR = dict(kuat=3.2, panjang=120, tempo=.8)
def cipratan(x, y, lebar, n=26, naik=190, **o): return J_('serpih', x=x, y=y, n=n, lebar=lebar, sebar=90, naik=naik, berat=260, lama=1.1, besar=3, warna='#ffd873', **o)
GETAR = lambda k=.8: dict(jenis='gemetar', kuat=k)
H = {
# jet cuma setitik, tetapi terus membesar; rambut ibu mulai tertiup
'M1': [Lt(mundur=(1.05, 1.0)), Lp('jet', 0, piv=(384, 95), kunci=kt((0, dict(s=.45, x=20, y=-14)), (3.3, dict(s=1.25, x=0, y=0, lengkung='jatuh')))), Lp('ibu', .16, [([(60, 60), (260, 70), (255, 175), (215, 175), (200, 100), (80, 110)], (150, 150))], RAMBUT, badan=([(60, 60), (255, 60), (265, 175), (225, 240), (120, 245), (40, 200)], (175, 240), dict(kunci=kt((0, dict(r=5)), (1.1, dict(r=5)), (1.9, dict(r=0)), (3.3, dict(r=-1.5))))), maju=1.05, hidup=NAPAS)],
# damar menerjang ke arah kamera
'M2': [Lt([([(570, 100), (700, 110), (690, 205), (570, 200)], (630, 100)), ([(700, 50), (890, 40), (880, 120), (820, 165), (700, 165)], (790, 50))], KAIN, mundur=(1.0, 1.0)), Lp('damar', 0, [([(430, 230), (1040, 100), (1040, 445), (430, 445)], None)], DAMAR, piv=(740, 440), kunci=kt((0, dict(s=1.0)), (1.05, dict(s=1.09, lengkung='jatuh')))), cipratan(560, 330, 160), cipratan(880, 290, 220), Lp('pot', 0, piv=(612, 340), kunci=kt((0, dict(x=-8, y=22, r=-16)), (.55, dict(x=0, y=-34, r=8)), (1.05, dict(x=7, y=-20, r=30))))],
# jet jauh lebih besar, handuk mulai terangkat
'M3': [Lt([([(960, 27), (1190, 27), (1175, 80), (1070, 120), (1000, 165), (960, 100)], (960, 27))], tiup(9, 1, .3, .6, .4), mundur=(1.0, 1.0), badan=([(1318, 158), (1420, 118), (1440, 135), (1400, 300), (1370, 414), (1265, 414)], (1350, 270), dict(gemetar=3.6, kunci=[dict(t=0, gemetar=.25), dict(t=2, gemetar=1.3)]))), Lp('jet', 0, piv=(1200, 150), kunci=kt((0, dict(s=.42, y=-22)), (2.1, dict(s=1.12, y=4, lengkung='jatuh'))), hidup=[dict(jenis='putar', kuat=1.6, tempo=.8)]), Lp('tangan', 0, hidup=[GETAR(.9)])],
# lurus ke bawah: damar mendidih tepat di bawah kaki
'M4': [Lt([([(40, 450), (350, 450), (350, 620), (300, 600), (150, 610), (60, 640), (40, 620)], None)], dict(kuat=3.6, panjang=110, tempo=.9), hanya='damar', mundur=(1.0, 1.12)), cipratan(200, 590, 190, 22, 150)],
# hidung jet melintas di atas ibu
'M5': [Lt([([(780, 760), (1508, 690), (1508, 1003), (790, 1003), (520, 960), (640, 880), (760, 880)], None)], DAMAR, hanya='damar', mundur=(1.0, 1.0)), cipratan(1200, 800, 520, 40, 230), Lp('jet', 0, piv=(1500, 640), kunci=kt((0, dict(x=360, y=-60, s=.84, r=-2)), (.8, dict(x=0, y=0, s=1.0, r=0, lengkung='cepat')), (1.9, dict(x=-14, y=3, s=1.015, r=.2))), hidup=[GETAR(.8)]), Lp('ibu', 0, [([(640, 760), (770, 765), (765, 830), (700, 900), (650, 890)], (640, 790))], NAIK), Lp('pot', 0, piv=(1190, 960), kunci=kt((0, dict(r=7, x=16)), (.9, dict(r=-2, x=0)), (1.9, dict(r=-5, x=-6)))), Lp('handuk', 0, [([(410, 440), (560, 410), (632, 440), (632, 490), (500, 560), (420, 560)], (600, 450))], tiup(9, -1, .1, .6, .4), piv=(580, 450), kunci=kt((0, dict(x=-22, y=196, r=38, s=.8)), (.42, dict(x=-22, y=196, r=38, s=.8)), (.62, dict(x=4, y=74, r=20, s=.92)), (.82, dict(x=-2, y=0, r=0, s=1)), (1.9, dict(x=-14, y=2, r=-4, s=1.01))), hidup=[GETAR(.8)])],
# Raka berteriak, telapaknya menghantam kaca
'M6': [Lt(mundur=(1.0, 1.03)), J_('cahaya', x=-376, y=310, jari=95, kuat=.3, denyut=.6, tempo=1.3, warna='#ffb03a'), Lp('raka', .06, hidup=[GETAR(.9), ay(1.5, .9)]), Lp('tangan', .16, piv=(430, 1010), kunci=kt((0, dict(s=.94, x=26, y=30, r=9)), (.14, dict(s=1.02, x=0, y=-2, r=-1, lengkung='jatuh')), (.32, dict(s=1.0, x=0, y=0, r=0)), (3.7, dict(s=1.0, x=0, y=0, r=0)), (4.25, dict(s=.96, x=14, y=16, r=5)), (4.4, dict(s=1.02, x=0, y=-2, r=-1, lengkung='jatuh')), (4.65, dict(s=1.0, x=0, y=0, r=0))), hidup=[GETAR(.8)])],
}
# (kode, mulai, selesai, peralihan, kamera [(detik, J atau (x, y, perbesaran))], guncangan [(detik, kuat, lama)], subtitle)
URUT = [
 ('M1', 28.52, 31.78, ('potong', 0), [(0, (150, 180, 1.0)), (1.5, J), (2.1, J), (3.26, (390, 110, .8))], [], [(28.52, 'Di balkon, ibunya mendongak.', 'On the balcony, his mother looked up.'), (30.6, 'Jet itu jauh. Cuma setitik.', 'The jet was far away. Just a speck.')]),
 ('M2', 31.78, 32.8, ('potong', 0), [(0, J), (1.02, (720, 320, 1.0))], [(0, .6, 1.0)], [(31.78, 'Lantai enam!', 'The sixth floor!')]),
 ('M3', 32.8, 34.75, ('potong', 0), [(0, J), (.3, J), (1.95, (1200, 170, .95))], [(.6, .35, 1.3)], [(32.8, 'Dekat. Kaca jendela bergetar.', 'Closer. The windows shook.')]),
 ('M4', 34.75, 35.6, ('potong', 0), [(0, J), (.85, (196, 610, 1.0))], [(0, .6, .8)], [(34.75, 'Lantai delapan!', 'The eighth floor!')]),
 ('M5', 35.6, 37.49, ('kilat', .25), [(0, J), (1.0, J), (1.89, (700, 640, .8))], [(.15, 1.0, 1.6)], [(35.8, 'Makin dekat!', 'Closer still!')]),
 ('M6', 37.49, 42.63, ('potong', 0), [(0, J), (.5, (230, 870, .95)), (2.15, (230, 870, .92)), (2.45, (420, 840, .72)), (3.05, (420, 840, .72)), (3.5, (230, 880, .85)), (5.14, (215, 890, .72))], [(.1, .9, .6), (2.2, .5, .6), (4.35, .6, .5)], [(37.49, '"Lang, naik! Naik sekarang!"', '"Lang, climb! Climb, now!"'), (39.72, 'Lantai sepuluh!', 'The tenth floor!'), (40.7, 'Suara Raka pecah. "Lang, tolong!"', 'Raka\'s voice broke. "Lang, please!"')]),
]

# ---------- halaman berangkat, puncak, reaksi ----------
BENTUK |= {
'A1': [(27, 19), (664, 19), (566, 328), (27, 352)], 'A2': lp.elips(792, 168, 160), 'A3': [(936, 19), (1508, 19), (1508, 276), (1014, 301)], 'A4': [(27, 374), (487, 352), (395, 679), (27, 690)], 'A5': [(504, 352), (757, 342), (697, 671), (414, 680)], 'A6': [(774, 341), (1508, 297), (1508, 646), (715, 670)], 'A7': [(27, 711), (479, 697), (530, 1006), (27, 1006)], 'A8': [(498, 697), (996, 682), (932, 1006), (551, 1006)], 'A9': [(1016, 681), (1508, 667), (1508, 1006), (951, 1006)],
'N1': [(27, 27), (549, 27), (443, 465), (341, 475), (300, 452), (250, 438), (200, 434), (150, 440), (27, 463)], 'N2': lp.elips(210, 604, 159), 'N3': [(27, 766), (105, 761), (150, 773), (210, 780), (270, 766), (308, 745), (540, 733), (483, 1003), (27, 1003)], 'N4': [(555, 27), (1508, 27), (1508, 663), (400, 718)], 'N5': [(560, 732), (1113, 705), (1050, 1003), (501, 1003)], 'N6': [(1132, 703), (1508, 687), (1508, 1003), (1069, 1003)],
'R1': [(27, 29), (770, 29), (664, 512), (27, 571)], 'R2': [(803, 29), (1508, 29), (1508, 371), (715, 428)], 'R3': lp.elips(197, 803, 179), 'R4': [(419, 563), (684, 542), (711, 459), (1508, 399), (1508, 999), (357, 999)]}
P |= {
'A7': dict(syal=[(300, 948), (350, 908), (420, 895), (500, 935), (530, 1006), (360, 1006), (315, 965)], raka=[(27, 720), (150, 698), (280, 698), (335, 740), (348, 800), (335, 880), (305, 930), (350, 1006), (27, 1006)], jet=[(402, 796), (420, 798), (468, 816), (435, 850), (402, 838)]),
'N1': dict(lengan=[(338, 90), (345, 72), (372, 85), (395, 95), (408, 60), (416, 30), (434, 30), (436, 60), (456, 30), (474, 36), (462, 72), (492, 52), (502, 64), (480, 98), (516, 102), (512, 116), (470, 132), (436, 160), (408, 172), (396, 225), (372, 285), (340, 300), (322, 285), (330, 245), (365, 180), (368, 135)], ibu=[(65, 360), (100, 330), (95, 295), (140, 270), (100, 240), (90, 150), (140, 110), (240, 98), (300, 130), (325, 190), (320, 230), (310, 260), (360, 235), (388, 270), (385, 310), (330, 360), (310, 405), (200, 392), (140, 398), (70, 378)]),
'N4': dict(jet=[(893, 396), (955, 400), (950, 370), (985, 375), (1020, 383), (1090, 392), (1190, 440), (1508, 518), (1508, 663), (990, 690)], bawah=[(385, 652), (392, 600), (435, 545), (450, 480), (560, 470), (760, 485), (800, 560), (860, 470), (930, 500), (990, 690), (400, 718)], atas=[(422, 300), (430, 225), (540, 130), (560, 0), (1420, 0), (1508, 27), (1508, 520), (1180, 440), (1040, 370), (1130, 310), (1210, 210), (1100, 100), (900, 90), (800, 100), (640, 250), (520, 230)]),
'R4': dict(jet1=[(778, 464), (850, 492), (895, 486), (906, 496), (890, 530), (962, 568), (900, 606), (742, 576), (800, 540)], jet2=[(1336, 436), (1330, 480), (1290, 530), (1352, 570), (1240, 590), (1180, 606), (1088, 566), (1180, 530), (1165, 510), (1205, 462), (1220, 500)], jet3=[(962, 656), (1005, 645), (992, 612), (1024, 635), (1034, 618), (1050, 638), (1078, 610), (1068, 645), (1098, 656), (1036, 678)], damar=[(306, 695), (312, 640), (350, 600), (400, 600), (450, 625), (500, 740), (560, 720), (620, 600), (650, 720), (720, 830), (860, 840), (870, 740), (960, 740), (960, 810), (1130, 830), (1180, 690), (1240, 670), (1250, 740), (1400, 690), (1508, 600), (1508, 999), (357, 999), (420, 720)]),
}
ANAK = {'A9': dict(kaca1=('bayu', lp.elips(1101, 746, 36)), kaca2=('bayu', lp.elips(1208, 714, 40))), 'R3': dict(kaca1=('panel', lp.elips(103, 776, 42)), kaca2=('panel', lp.elips(225, 746, 47)))}
LAIN |= {
'A1': dict(celah=6, garis=2, tanpa=[[(395, 19), (520, 19), (520, 300), (395, 300)]]), 'A2': dict(celah=6), 'A4': dict(celah=6, garis=2, lebih=1, warna=dict(damar='damar')), 'A5': dict(celah=6, penuh=['gilang']), 'A6': dict(celah=6, garis=2, keluar=[[(931, 284), (945, 279), (1012, 313), (1050, 336), (958, 342)]], keluar_dari='jet', warna=dict(asap='terang')), 'A7': dict(celah=6, garis=3), 'A9': dict(celah=6, garis=3, anak=ANAK['A9']),
'N1': dict(celah=7, garis=2), 'N2': dict(celah=6, tanpa=[[(222, 520), (372, 520), (372, 660), (222, 660)], [(150, 440), (372, 440), (372, 530), (150, 530)]]), 'N3': dict(celah=6, garis=3), 'N4': dict(celah=6, garis=2, lebih=1, warna=dict(atas='damar', bawah='damar'), tetap=['atas', 'bawah', 'jet'], keluar=[[(424, 300), (430, 225), (500, 170), (545, 60), (570, 0), (1405, 0), (1405, 34), (560, 34), (490, 245)], [(384, 655), (392, 600), (435, 540), (446, 546), (425, 630)]], keluar_dari='atas', tanpa=[[(620, 100), (1060, 100), (1060, 480), (620, 480)]]),
'N5': dict(celah=6), 'R1': dict(celah=6), 'R2': dict(celah=6, keluar=[[(745, 290), (752, 180), (800, 30), (825, 0), (1290, 0), (1305, 34), (800, 34), (748, 300)]], keluar_dari='raka'), 'R3': dict(celah=6, anak=ANAK['R3']), 'R4': dict(celah=6, garis=2, lebih=1, tetap=['damar'], warna=dict(damar='damar'), keluar=[[(305, 698), (310, 645), (345, 602), (400, 598), (425, 610), (415, 660), (345, 645), (318, 698)]], keluar_dari='damar'),
}
tetes = lambda x, y, jatuh, tiap=1.5, **o: J_('titik', x=x, y=y, jatuh=jatuh, tiap=tiap, warna='#f3e9ff', **o)
H |= {
# gedung biru melesat mendekat lewat kaca kokpit
'A1': [Lt(mundur=(1.0, 1.1)), garis(240, 30, 640, 220, 8, arah=1, lama=.5, kuat=.4), Lp('depan', .12, hidup=[GETAR(1.1)])],
# kenangan: tertawa bersama, tangannya terbang seperti jet kecil
'A2': [Lt(mundur=(1.06, 1.02)), J_('cahaya', x=128, y=-418, jari=80, kuat=.3, denyut=.2, tempo=.5, warna='#ffd98a'), Lp('berdua', .1, [([(630, 100), (700, 80), (700, 150), (630, 150)], (705, 110))], tiup(7), maju=1.04, hidup=[GELAK(3)]), Lp('tangan', .2, piv=(880, 285), kunci=kt((0, dict(x=6, y=4, r=-9)), (1.2, dict(x=0, y=-3, r=6)), (2.4, dict(x=-4, y=0, r=-4)), (3.6, dict(x=-8, y=-6, r=9)), (4.75, dict(x=-14, y=-8, r=3))))],
'A3': [Lt(mundur=(1.0, 1.05), hidup=[GETAR(.35)]), tetes(1064, 250, 34, 1.4)],
# damar naik lantai demi lantai: satu, tiga, lima
'A4': [Lt([([(120, 475), (225, 485), (245, 560), (290, 560), (290, 690), (60, 690)], None), ([(345, 400), (470, 430), (440, 545), (335, 540)], None)], DAMAR, hanya='damar', mundur=(1.0, 1.0)), Lp('damar', 0, [([(27, 380), (487, 380), (487, 690), (27, 690)], None)], DAMAR, piv=(230, 700), kunci=kt((0, dict(s=1)), (2.6, dict(s=1.01)), (2.95, dict(s=1.04, lengkung='cepat')), (3.7, dict(s=1.04)), (4.05, dict(s=1.08, lengkung='cepat')), (4.65, dict(s=1.08)), (5.0, dict(s=1.13, lengkung='cepat')), (5.75, dict(s=1.14)))), cipratan(150, 600, 220, 30, 260), cipratan(400, 600, 150, 24, 260), Lp('mobil', 0, piv=(360, 610), kunci=kt((0, dict(y=4, r=-3)), (1.4, dict(y=-3, r=2)), (2.8, dict(y=3, r=-2)), (4.0, dict(y=-9, r=5)), (5.0, dict(y=-20, r=10)), (5.75, dict(y=-24, r=13)))), Lp('lampu', 0)],
# kepalan mendorong tuas tepat di "tidak ada waktu"
'A5': [Lt(mundur=(1.0, 1.0)), Lp('gilang', 0, hidup=[GETAR(.9)]), Lp('kepalan', 0, piv=(545, 615), kunci=kt((0, dict(s=.99, y=-3)), (1.35, dict(s=.985, y=-5)), (1.68, dict(s=1.07, y=14, lengkung='jatuh')), (1.95, dict(s=1.055, y=11)), (2.67, dict(s=1.06, y=12))), hidup=[GETAR(1.1)])],
# satu jet patah dari barisan
'A6': [Lt([([(900, 520), (1508, 400), (1508, 646), (900, 650)], None)], DAMAR, hanya='damar', mundur=(1.0, 1.0)), cipratan(1330, 560, 300, 30, 200), Lp('tiga', 0, kunci=kt((0, dict(x=-30, y=17)), (1.93, dict(x=26, y=-15)))), Lp('asap', 0, kunci=kt((0, dict(a=0)), (.75, dict(a=0)), (1.3, dict(a=1)), (1.93, dict(a=1)))), Lp('jet', 0, piv=(1080, 430), kunci=kt((0, dict(x=150, y=-6, s=.62, r=22)), (.4, dict(x=136, y=-14, s=.64, r=22)), (1.15, dict(x=0, y=0, s=1.0, r=0)), (1.93, dict(x=-20, y=-14, s=1.05, r=-3)))), Lp('atap', 0)],
'A7': [Lt(mundur=(1.0, 1.0)), garis(300, 700, 520, 900, 6, arah=1, lama=.5, kuat=.4), Lp('jet', 0, piv=(435, 822), kunci=kt((0, dict(s=1.25, x=-8, y=4)), (1.65, dict(s=.75, x=12, y=-8)))), Lp('raka', 0, piv=(180, 1006), maju=1.05, kunci=kt((0, dict(r=-3.5)), (.3, dict(r=1, lengkung='cepat')), (.6, dict(r=0))), hidup=[GETAR(.7)]), Lp('syal', 0, [([(310, 890), (530, 890), (530, 1006), (330, 1006)], (320, 960))], tiup(12, 1, -.2, .6, .5, 100, 1.2), maju=1.05)],
'A8': [Lt(mundur=(1.0, 1.05), hidup=[GETAR(.45)]), tetes(613, 896, 90, 1.7), tetes(856, 938, 60, 2.1)],
# jet mengecil di kedua kaca; tangannya mencengkeram saku
'A9': [Lt([([(1400, 740), (1508, 740), (1508, 860), (1400, 860)], None)], DAMAR, hanya='damar', mundur=(1.06, 1.02)), Lp('bayu', .1, [([(1000, 810), (1090, 800), (1090, 910), (1000, 910)], (1080, 800))], tiup(6), maju=1.03, hidup=[GETAR(.6), ay(1.4, .5)]), Lp('kaca1', .1, lingkar=(1101, 746, 35), piv=(1101, 746), maju=1.03, kunci=kt((0, dict(s=1.35)), (4.4, dict(s=1.03))), hidup=[GETAR(.6), ay(1.4, .5)]), Lp('kaca2', .1, lingkar=(1208, 714, 39), piv=(1208, 714), maju=1.03, kunci=kt((0, dict(s=1.35)), (4.4, dict(s=1.03))), hidup=[GETAR(.6), ay(1.4, .5)])],
# ibu melambai dari siku, lebar dan tidak tergesa
'N1': [Lt(mundur=(1.12, 1.02)), cipratan(230, 470, 420, 26, 330), Lp('ibu', .14, [([(85, 100), (190, 95), (185, 160), (150, 260), (85, 260)], (185, 170))], tiup(11, -1, -.5), maju=1.06, hidup=[ay(1.5, .5)]), Lp('lengan', .14, piv=(348, 288), maju=1.06, kunci=kt((0, dict(r=11)), (.25, dict(r=13)), (.65, dict(r=-7)), (1.1, dict(r=7)), (1.55, dict(r=-6)), (2.0, dict(r=5)), (2.72, dict(r=0))), hidup=[ay(1.5, .5)])],
# telapaknya menempel ke kaca
'N2': [Lt(mundur=(1.0, 1.0)), Lp('tangan', 0, piv=(170, 752), kunci=kt((0, dict(s=.97, y=44, r=-11)), (.15, dict(s=.97, y=44, r=-11)), (.6, dict(s=1.01, y=-2, r=1.5, lengkung='cepat')), (.85, dict(s=1.0, y=0, r=0)), (1.45, dict(s=1.0, y=0, r=0))), hidup=[GETAR(.4)])],
'N3': [Lt(mundur=(1.0, 1.0))],
# damar menutup dari atas dan bawah
'N4': [Lt(mundur=(1.0, 1.05)), Lp('atas', .2, [([(420, 0), (1508, 0), (1508, 520), (420, 520)], None)], DAMAR, piv=(1000, 0), kunci=kt((0, dict(s=1)), (2.35, dict(s=1.01)), (2.95, dict(s=1.1, lengkung='jatuh')), (3.75, dict(s=1.3)))), Lp('bawah', .26, [([(385, 460), (1000, 460), (1000, 718), (385, 718)], None)], DAMAR, piv=(700, 718), kunci=kt((0, dict(s=1)), (2.35, dict(s=1.01)), (2.95, dict(s=1.1, lengkung='jatuh')), (3.75, dict(s=1.35)))), cipratan(700, 640, 500, 46, 380), Lp('jet', 0)],
# senyap: semuanya tertahan, hanya dua cahaya kecil yang berdenyut
'N5': [Lt(mundur=(1.0, 1.0)), Lp('ibu', 0, piv=(560, 1003), kunci=kt((0, dict(x=-9, r=-1.2)), (4.35, dict(x=0, r=0)))), Lp('gilang', 0, piv=(1050, 1003), kunci=kt((0, dict(x=8, r=1)), (4.35, dict(x=0, r=0)))), J_('cahaya', x=-112, y=428, jari=46, kuat=.4, denyut=.5, tempo=.45, warna='#ffe08a'), J_('cahaya', x=247, y=450, jari=52, kuat=.4, denyut=.5, tempo=.45, warna='#ffe08a')],
'N6': [Lt([([(1069, 760), (1508, 760), (1508, 1003), (1069, 1003)], None)], dict(kuat=1, panjang=70, tempo=.3), hanya='damar', mundur=(1.1, 1.0)), J_('cahaya', x=520, y=338, jari=34, kuat=.4, denyut=.4, tempo=.4, warna='#ffd873')],
'R1': [Lt([([(420, 40), (720, 40), (680, 512), (440, 440)], None)], dict(DAMAR, kuat=2), hanya='damar', mundur=(1.05, 1.02)), Lp('togar', .1, badan=([(215, 205), (330, 180), (380, 215), (370, 260), (220, 265)], (300, 235), dict(gemetar=2.2, kunci=[dict(t=0, gemetar=.25), dict(t=5.2, gemetar=.3), dict(t=6.0, gemetar=1)])), maju=1.04, hidup=[GETAR(.4), ay(1.6, .5)]), tetes(133, 222, 150, 2.2, dalam=.1)],
'R2': [Lt(mundur=(1.05, 1.02)), Lp('raka', .1, [([(750, 0), (900, 0), (880, 120), (870, 280), (750, 290)], (900, 150))], tiup(9), hidup=[GETAR(.7), ay(1.5, .7)]), tetes(1104, 352, 60, .9, dalam=.1), Lp('tangan', .2, piv=(1370, 386), kunci=kt((0, dict(y=-7, r=-1)), (1.78, dict(y=20, r=2.5))), hidup=[GETAR(.5)])],
'R3': [Lt(mundur=(1.0, 1.0), hidup=[GETAR(.8), ay(1.4, .7)]), Lp('kaca1', 0, lingkar=(103, 776, 41), piv=(103, 776), kunci=kt((0, dict(s=1.35, x=-9)), (1.5, dict(s=1.35, x=9))), hidup=[GETAR(.8), ay(1.4, .7)]), Lp('kaca2', 0, lingkar=(225, 746, 46), piv=(225, 746), kunci=kt((0, dict(s=1.35, x=-10)), (1.5, dict(s=1.35, x=10))), hidup=[GETAR(.8), ay(1.4, .7)]), tetes(107, 912, 60, 1.1), tetes(259, 912, 60, 1.3)],
'R4': [Lt(mundur=(1.0, 1.04)), *[Lp(f'jet{i}', .05, kunci=kt((0, dict(y=16, s=.94)), (1.5, dict(y=0, s=1))), hidup=[ay(2, .4, fase=i)]) for i in (3, 1, 2)], Lp('damar', .22, [([(305, 590), (1508, 590), (1508, 999), (305, 999)], None)], DAMAR, piv=(900, 999), kunci=kt((0, dict(s=1.0)), (1.5, dict(s=1.02)))), cipratan(900, 800, 1000, 40, 200)],
# "Sekarang!": jet melesat lewat di atas kita, damar mengejar
'R4b': [Lt(mundur=(1.0, 1.08)), *[Lp(f'jet{i}', .1, piv=q, kunci=kt((0, dict(s=1, x=0, y=0)), (2.0, dict(s=1.08, x=a * .1, y=-6)), (3.7, dict(s=2.3, x=a, y=b, lengkung='jatuh'))), hidup=[ay(2, .4, fase=i)]) for i, q, a, b in ((3, (1030, 655), 0, -190), (1, (850, 550), -330, -300), (2, (1230, 540), 330, -300))], Lp('damar', .22, [([(305, 590), (1508, 590), (1508, 999), (305, 999)], None)], DAMAR, piv=(900, 999), kunci=kt((0, dict(s=1)), (1.9, dict(s=1.02)), (3.7, dict(s=1.14, lengkung='jatuh')))), cipratan(900, 780, 1000, 60, 340)],
}
BERANGKAT = [
 ('A1', 0, 3.37, ('gelap', .3), [(0, J), (1.7, J), (3.37, (480, 150, .9))], [(0, .5, 3)], [(0, 'Gedung biru. Lantai dua belas.', 'The blue building. The twelfth floor.'), (2.2, 'Ibunya di sana!', 'His mother was in there!')]),
 ('A2', 3.37, 8.12, ('larut', .3), [(0, J), (4.75, (802, 132, 440))], [], [(3.37, 'Dan Gilang pernah berjanji.', 'And Gilang had made a promise.'), (4.9, '"Kalau aku lulus, Bu, aku terbang lewat depan jendela."', '"When I graduate, Mom, I\'ll fly right past your window."')]),
 ('A3', 8.12, 9.45, ('potong', 0), [(0, J), (1.33, (1240, 160, .85))], [], [(8.12, 'Hari ini, ia lulus.', 'Today, he had graduated.')]),
 ('A4', 9.45, 15.2, ('potong', 0), [(0, (170, 610, .8)), (2.6, (190, 590, .8)), (3.1, (250, 540, .8)), (3.9, (250, 540, .8)), (4.3, (290, 470, .75)), (5.75, (300, 440, .75))], [(.1, .8, 1.4), (2.75, .5, .6), (3.95, .5, .6), (4.8, .8, .8)], [(9.45, 'Cahaya itu menyembur dari jalanan.', 'The light burst up from the street.'), (12.2, 'Lantai satu. Tiga. Lima!', 'The first floor. The third. The fifth!')]),
 ('A5', 15.2, 17.87, ('potong', 0), [(0, (612, 455, 520)), (1.45, (612, 455, 510)), (1.75, (590, 487, 560)), (2.67, (590, 487, 545))], [(1.6, .7, .9)], [(15.35, 'Tidak ada tempat mendarat.', 'Nowhere to land.'), (16.8, 'Tidak ada waktu.', 'No time.')]),
 ('A6', 17.87, 19.8, ('potong', 0), [(0, (1330, 410, .7)), (.5, (1330, 410, .7)), (1.1, (1090, 440, .85)), (1.93, J)], [(.6, .8, 1.0)], [(17.95, 'Jet Gilang patah dari barisan!', "Gilang's jet broke from the formation!")]),
 ('A7', 19.8, 21.45, ('kilat', .2), [(0, J), (.4, J), (1.65, (240, 830, .9))], [(.3, .5, .6)], [(20.1, '"Lang, mau ke mana?!"', '"Lang, where are you going?!"')]),
 ('A8', 21.45, 24.13, ('potong', 0), [(0, J), (2.68, (770, 800, .9))], [], [(21.6, '"Sekali ini saja, Ka. Biar Ibu tahu aku di sini."', '"Just this once, Raka. So she knows I\'m here."')]),
 ('A9', 24.13, 28.52, ('potong', 0), [(0, (1170, 760, .85)), (1.6, (1170, 760, .8)), (2.9, J), (3.2, J), (4.39, (1230, 910, .85))], [], [(24.2, '"Karam, soal foto itu... maaf, ya!"', '"Karam, about that photo... I\'m sorry, okay!"'), (27.0, 'Bayu tidak sempat menjawab.', 'Bayu had no time to answer.')]),
]
PUNCAK = [
 ('N1', 42.63, 45.38, ('larut', .3), [(0, (220, 230, .95)), (.9, J), (2.75, J)], [], [(42.63, 'Ibunya tidak lari. Ia melambai!', "His mother didn't run. She waved!")]),
 ('N2', 45.38, 46.82, ('potong', 0), [(0, (150, 610, .9)), (.5, (150, 610, .85)), (1.44, J)], [], [(45.42, 'Gilang mengangkat tangan.', 'Gilang raised his hand.')]),
 ('N4', 46.82, 50.55, ('potong', 0), [(0, (925, 365, 660)), (1.85, (930, 370, 600)), (2.35, J), (3.73, J)], [(0, .35, 1.9), (2.2, 1.4, 1.5)], [(46.86, 'Tepat di depan balkon.', 'Right in front of the balcony.'), (48.85, 'Lalu cahaya itu menerjang!', 'Then the light struck!')]),
 ('N6', 50.55, 53.5, ('kilat', .9), [(0, (1290, 850, .9)), (2.95, J)], [], [(51.64, 'Tidak ada ledakan.', 'No explosion.')]),
 ('N5', 53.5, 57.85, ('larut', .7), [(0, J), (2.0, J), (4.35, (840, 870, .85))], [], [(53.68, 'Ibu dan anak, berhadapan.', 'Mother and son, face to face.'), (55.95, 'Tangan mereka masih terangkat.', 'Their hands still raised.')]),
]
REAKSI = [
 ('R1', 57.85, 64.78, ('larut', .5), [(0, (560, 200, .9)), (1.1, (560, 200, .88)), (2.3, J), (3.2, J), (6.93, (240, 200, .8))], [], [(57.9, '"Lang?" Suara Togar mengecil.', '"Lang?" Togar\'s voice was shrinking.'), (61.2, '"Lang, sudah, jangan bercanda. Lang...?"', '"Lang, come on, quit joking. Lang...?"')]),
 ('R2', 64.78, 66.56, ('potong', 0), [(0, J), (1.78, (1130, 220, .9))], [], [(64.85, 'Air mata Raka jatuh.', "Raka's tears fell.")]),
 ('R4', 66.56, 68.02, ('potong', 0), [(0, J), (1.46, (960, 640, .95))], [], [(66.56, 'Di barisan, satu tempat kosong.', 'In the formation, one empty place.')]),
 ('R3', 68.02, 69.5, ('potong', 0), [(0, J), (1.48, (170, 780, 1.0))], [], [(68.05, 'Tapi cahaya itu belum berhenti.', 'But the light had not stopped.')]),
 ('R4b', 69.5, 73.2, ('potong', 0), [(0, (930, 720, .9)), (1.6, J), (3.7, J)], [(1.9, .9, 1.8)], [(69.55, 'Mereka harus terus terbang. Sekarang!', 'They had to keep flying. Now!')]),
]
# cat jet menurut ketetapan: semua loreng, ujung sirip Gilang kuning, Togar biru, Raka merah, Bayu amber. Kotak dan garis dalam pixel halaman
def cat_berangkat(a):
    a = cat.loreng(cat.loreng(a, lp.poli(UK, P['A6']['jet']), 52, 15, 6), lp.poli(UK, *(P['A6']['tiga'] if isinstance(P['A6']['tiga'][0], list) else [P['A6']['tiga']])), -22, 6, 4)
    for k, w in (([(1092, 350, 1112, 374), (1152, 432, 1176, 455), (410, 794, 427, 808), (1095, 727, 1106, 737), (1200, 690, 1212, 706)], cat.GILANG), ([(1358, 421, 1373, 433)], cat.TOGAR), ([(1300, 361, 1316, 373)], cat.BAYU)): a = cat.ujung(a, k, w)
    return a
def cat_puncak(a): return a  # jet Gilang di panel ini memang sudah loreng
def cat_mendekat(a): return cat.ujung(cat.loreng(a, lp.poli(UK, P['M3']['jet']), 0, 8, 3), [(1126, 85, 1150, 107), (1227, 80, 1243, 101), (1053, 444, 1088, 488), (1350, 492, 1398, 528)], cat.GILANG)
def cat_reaksi(a):
    for q, r in (('jet1', 50), ('jet2', -45), ('jet3', 90)): a = cat.loreng(a, lp.poli(UK, P['R4'][q]), r, 9, 7 + r % 5)
    for k, w in (([(608, 146, 624, 184), (576, 180, 590, 214), (661, 585, 675, 612), (633, 594, 648, 618)], cat.GILANG), ([(886, 480, 912, 508)], cat.TOGAR), ([(988, 606, 1006, 632), (1062, 604, 1082, 632)], cat.BAYU), ([(735, 560, 756, 582), (948, 560, 970, 582), (1082, 552, 1104, 574), (1338, 560, 1360, 582), (956, 644, 974, 664), (1086, 644, 1104, 664)], cat.ABU)): a = cat.ujung(a, k, w)
    return a

def berangkat():
    """panel Raka berteriak (A7): dua helai rambut yang menembus kaca helmnya dihapus, kacanya tetap utuh"""
    a = np.array(Image.open(f'{D}/halaman-berangkat.png').convert('RGB')); f = a.astype(int); m = lp.poli(UK, [(334, 766), (362, 766), (372, 800), (372, 832), (352, 842), (346, 812), (342, 805), (340, 790), (336, 778)]) & (f[..., 0] - f[..., 2] > 8); m = lp.gemuk(m, 1) & (np.mgrid[0:1024, 0:1536][1] > 334); return Image.fromarray(lp.isi_halus(a, m, lp.gemuk(m, 9) & (f[..., 0] < 90) | m))

def puncak():
    """panel hening (N5): di gambar CX dua jari Gilang menembus kaca. Jari di luar kaca diganti amber di sekitarnya, jadi seluruh tangannya ada di dalam"""
    a = np.array(Image.open(f'{D}/halaman-puncak.png').convert('RGB')); luar = lp.poli(UK, [(808, 850), (818, 822), (824, 806), (842, 806), (852, 838), (850, 851), (845, 866), (839, 884), (833, 902), (828, 920), (823, 939), (816, 938), (814, 900)]); daerah = lp.poli(UK, [(806, 730), (890, 730), (870, 790), (853, 842), (838, 890), (822, 942), (812, 990), (800, 990), (806, 900)]) | luar
    return Image.fromarray(lp.isi_latar(a, luar, daerah, tegak=.4, K=2))

def miring_jet(y, x): return 1, np.interp(y, [440, 560], [.06, .42])  # mengikuti badan jet di bawah handuk
for k, v in {'A1': dict(isi='halus'), 'A2': dict(isi='halus'), 'A4': dict(tetap=['damar'], penuh=[]), 'A5': dict(isi='halus', celah=4, sambung=['gilang']), 'A6': dict(isi='halus', celah=8), 'A7': dict(isi='halus'), 'A9': dict(isi='halus'), 'M1': dict(isi='halus'), 'M5': dict(isi='halus', sambung=['jet'], penuh=[], sambung_arah=dict(jet=miring_jet)), 'M6': dict(isi='halus'), 'N2': dict(isi='halus'), 'N5': dict(isi='halus'), 'R2': dict(isi='halus')}.items(): LAIN[k] |= v

HALAMAN = [('halaman-berangkat', BERANGKAT), ('halaman-mendekat', URUT), ('halaman-puncak', PUNCAK), ('halaman-reaksi', REAKSI)]

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); Image.open(f'{D}/../../contoh-gerak/lapisan/daun.png').save(f'{L}/daun.png'); out = []
    CAT = {'halaman-berangkat': cat_berangkat, 'halaman-mendekat': cat_mendekat, 'halaman-puncak': cat_puncak, 'halaman-reaksi': cat_reaksi}
    for n, urut in HALAMAN:
        g = puncak() if n == 'halaman-puncak' else berangkat() if n == 'halaman-berangkat' else Image.open(f'{D}/{n}.png').convert('RGB'); g.save(f'{L}/{n}.png'); out += susun(n, urut, L, BENTUK, P, LAIN, H)
        lama = np.array(g); baru = CAT[n](lama); cat.ke_lapisan(L, sorted({u[0].rstrip('b') for u in urut}), lama, baru); Image.fromarray(baru).save(f'{L}/{n}.png')
        if n == 'halaman-reaksi': cat.ujung_ikut(L, 'R4', 'jet1', [(888, 480, 912, 508)], baru); cat.ujung_ikut(L, 'R4', 'jet2', [(1198, 458, 1220, 486), (1160, 497, 1186, 526), (1236, 456, 1266, 500)], baru)
    for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
    open(f'{D}/gerak.json', 'w').write('{"suara":"manga/fase-2/2.1-tengah/vo/tengah.mp3","panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(len(out), 'panel,', out[0]['mulai'], 'sampai', out[-1]['selesai'])
