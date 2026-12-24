#!/usr/bin/env python3
"""Gerak 2.1 tengah di atas halaman manga, mengikuti narasi 73 detik. Pakai: python3 manga/fase-2/2.1-tengah/gerak.py
Empat halaman: berangkat (A, bagian 1-4), mendekat (M, 5-6), puncak (N, 7-8), reaksi (R, 9-10). Hasilnya satu gerak.json. Titik pandang dalam pixel halaman."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import jalur as j, lapis as lp
from panel import *

J, J2 = 'jauh', 'lebih jauh'
BENTUK = {
'M1': [(27, 27), (487, 27), (414, 421), (27, 449)], 'M2': [(506, 27), (940, 27), (1036, 411), (432, 441)], 'M3': [(960, 27), (1508, 27), (1508, 399), (1060, 416)],
'M4': lp.elips(196, 607, 158), 'M5': [(404, 466), (1508, 421), (1508, 1003), (524, 1003)], 'M6': [(27, 787), (447, 758), (502, 1002), (27, 1002)]}
# garis kasar tiap tokoh dan benda, terdepan lebih dulu
P = {
'M1': dict(jet=[(360, 88), (408, 88), (408, 106), (360, 106)]),
'M2': dict(damar=[(432, 441), (455, 370), (520, 310), (600, 300), (640, 290), (690, 240), (760, 270), (800, 255), (850, 235), (900, 190), (980, 130), (1036, 411)]),
'M3': dict(jet=[(1078, 162), (1148, 145), (1165, 138), (1152, 112), (1132, 88), (1144, 88), (1164, 118), (1180, 134), (1186, 117), (1204, 117), (1212, 132), (1220, 132), (1229, 82), (1241, 82), (1235, 138), (1301, 145), (1301, 153), (1248, 157), (1240, 172), (1214, 172), (1205, 190), (1198, 190), (1184, 175), (1160, 176), (1148, 163), (1080, 167)]),
'M5': dict(ibu=[(478, 690), (490, 640), (540, 625), (600, 640), (600, 690), (625, 700), (650, 740), (690, 725), (700, 690), (728, 685), (725, 715), (700, 750), (650, 760), (650, 775), (720, 770), (765, 815), (720, 880), (670, 890), (655, 950), (682, 970), (670, 985), (605, 985), (605, 960), (560, 950), (560, 968), (518, 965), (530, 900), (515, 885), (545, 830), (540, 760), (515, 810), (520, 840), (488, 830), (500, 770), (530, 700)], jet=[[(420, 535), (490, 480), (515, 425), (560, 412), (610, 430), (632, 478), (612, 484), (590, 465), (560, 485), (490, 530), (440, 560), (422, 556)], [(338, 460), (390, 448), (600, 456), (850, 500), (950, 478), (1010, 490), (1045, 520), (1055, 445), (1080, 455), (1090, 540), (1180, 565), (1270, 600), (1385, 495), (1398, 502), (1330, 625), (1508, 668), (1508, 695), (1330, 680), (1230, 705), (1190, 790), (1130, 800), (950, 750), (840, 745), (780, 690), (600, 610), (420, 535)]]),
}
LAIN = {
'M1': dict(celah=8, garis=2), 'M2': dict(garis=1, lebih=1, tetap=['damar'], warna=dict(damar='damar'), celah=6, tanpa=[[(600, 180), (830, 180), (830, 320), (600, 320)]]),
'M3': dict(polos=True, persis=['jet'], celah=3, garis=2  , tanpa=[[(1260, 27), (1508, 27), (1508, 414), (1180, 414)]]),
'M5': dict(keluar=[[(338, 440), (640, 452), (640, 475), (440, 545), (420, 530)], [(480, 500), (520, 418), (560, 410), (625, 440), (632, 480), (420, 560)]], keluar_dari='jet', inti=dict(jet=[[(1058, 450), (1078, 460), (1086, 530), (1052, 530)], [(1384, 500), (1394, 504), (1330, 610), (1290, 612)]]), celah=6, garis=2, penuh=['jet'], tanpa=[[(780, 740), (1508, 690), (1508, 1003), (780, 1003)]]),
'M6': dict(celah=6, garis=3),
}
KAIN = tiup(13, .8, -.6, .6, .35, 100, 1.1); NAIK = tiup(12, 0, -1, .6, .3, 90, 1.2)  # NAIK: udara panas dari damar
DAMAR = dict(kuat=3.2, panjang=120, tempo=.8)
def cipratan(x, y, lebar, n=26, naik=190, **o): return J_('serpih', x=x, y=y, n=n, lebar=lebar, sebar=90, naik=naik, berat=260, lama=1.1, besar=3, warna='#ffd873', **o)
GETAR = lambda k=.8: dict(jenis='gemetar', kuat=k)
H = {
# jet cuma setitik, tetapi terus membesar; rambut ibu mulai tertiup
'M1': [Lt(mundur=(1.0, 1.0)), Lp('jet', 0, piv=(384, 95), kunci=kt((0, dict(s=.45, x=20, y=-14)), (3.3, dict(s=1.25, x=0, y=0, lengkung='jatuh'))))],
# damar menerjang ke arah kamera
'M2': [Lt([([(570, 100), (700, 110), (690, 205), (570, 200)], (630, 100)), ([(700, 50), (890, 40), (880, 120), (820, 165), (700, 165)], (790, 50))], KAIN, mundur=(1.0, 1.0)), Lp('damar', 0, [([(430, 230), (1040, 100), (1040, 445), (430, 445)], None)], DAMAR, piv=(740, 440), kunci=kt((0, dict(s=1.0)), (1.05, dict(s=1.09, lengkung='jatuh')))), cipratan(560, 330, 160), cipratan(880, 290, 220)],
# jet jauh lebih besar, handuk mulai terangkat
'M3': [Lt(mundur=(1.0, 1.0), badan=([(1318, 158), (1420, 118), (1440, 135), (1400, 300), (1370, 414), (1265, 414)], (1350, 270), dict(gemetar=3.2))), Lp('jet', 0, piv=(1200, 150), kunci=kt((0, dict(s=.42, y=-22)), (2.1, dict(s=1.12, y=4, lengkung='jatuh'))), hidup=[dict(jenis='putar', kuat=1.6, tempo=.8)])],
# lurus ke bawah: damar mendidih tepat di bawah kaki
'M4': [Lt([([(40, 450), (350, 450), (350, 620), (300, 600), (150, 610), (60, 640), (40, 620)], None)], dict(kuat=3.6, panjang=110, tempo=.9), hanya='damar', mundur=(1.0, 1.12)), cipratan(200, 590, 190, 22, 150)],
# hidung jet melintas di atas ibu
'M5': [Lt([([(780, 760), (1508, 690), (1508, 1003), (790, 1003), (520, 960), (640, 880), (760, 880)], None)], DAMAR, hanya='damar', mundur=(1.0, 1.0)), cipratan(1200, 800, 520, 40, 230), Lp('jet', 0, piv=(1500, 640), kunci=kt((0, dict(x=130, y=-22, s=.94, r=-.8)), (.8, dict(x=0, y=0, s=1.0, r=0, lengkung='cepat')), (1.9, dict(x=-14, y=3, s=1.015, r=.2))), hidup=[GETAR(.8)]), Lp('ibu', 0, [([(640, 760), (770, 765), (765, 830), (700, 900), (650, 890)], (640, 790))], NAIK)],
# Raka berteriak, telapaknya menghantam kaca
'M6': [Lt(mundur=(1.0, 1.0)), J_('cahaya', x=-376, y=310, jari=95, kuat=.3, denyut=.6, tempo=1.3, warna='#ffb03a')],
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
'A7': dict(jet=[(402, 796), (420, 798), (468, 816), (435, 850), (402, 838)]),
'N1': dict(lengan=[(338, 90), (345, 72), (372, 85), (395, 95), (408, 60), (416, 30), (434, 30), (436, 60), (456, 30), (474, 36), (462, 72), (492, 52), (502, 64), (480, 98), (516, 102), (512, 116), (470, 132), (436, 160), (408, 172), (396, 225), (372, 285), (340, 300), (322, 285), (330, 245), (365, 180), (368, 135)], ibu=[(65, 360), (100, 330), (95, 295), (140, 270), (100, 240), (90, 150), (140, 110), (240, 98), (300, 130), (325, 190), (320, 230), (310, 260), (360, 235), (388, 270), (385, 310), (330, 360), (310, 405), (200, 392), (140, 398), (70, 378)]),
'N4': dict(jet=[(893, 396), (955, 400), (950, 370), (985, 375), (1020, 383), (1090, 392), (1190, 440), (1508, 518), (1508, 663), (990, 690)], bawah=[(385, 652), (392, 600), (435, 545), (450, 480), (560, 470), (760, 485), (800, 560), (860, 470), (930, 500), (990, 690), (400, 718)], atas=[(422, 300), (430, 225), (540, 130), (560, 0), (1420, 0), (1508, 27), (1508, 520), (1180, 440), (1040, 370), (1130, 310), (1210, 210), (1100, 100), (900, 90), (800, 100), (640, 250), (520, 230)]),
'R4': dict(jet1=[(778, 464), (850, 492), (895, 486), (906, 496), (890, 530), (962, 568), (900, 606), (742, 576), (800, 540)], jet2=[(1336, 436), (1330, 480), (1290, 530), (1352, 570), (1240, 590), (1180, 606), (1088, 566), (1180, 530), (1165, 510), (1205, 462), (1220, 500)], jet3=[(962, 656), (1005, 645), (992, 612), (1024, 635), (1034, 618), (1050, 638), (1078, 610), (1068, 645), (1098, 656), (1036, 678)], damar=[(306, 695), (312, 640), (350, 600), (400, 600), (450, 625), (500, 740), (560, 720), (620, 600), (650, 720), (720, 830), (860, 840), (870, 740), (960, 740), (960, 810), (1130, 830), (1180, 690), (1240, 670), (1250, 740), (1400, 690), (1508, 600), (1508, 999), (357, 999), (420, 720)]),
}
ANAK = {'A9': dict(kaca1=('panel', lp.elips(1101, 746, 36)), kaca2=('panel', lp.elips(1208, 714, 40))), 'R3': dict(kaca1=('panel', lp.elips(103, 776, 42)), kaca2=('panel', lp.elips(225, 746, 47)))}
LAIN |= {
'A1': dict(celah=6, garis=2, tanpa=[[(395, 19), (520, 19), (520, 300), (395, 300)]]), 'A2': dict(celah=6), 'A4': dict(celah=6, garis=2, lebih=1, warna=dict(damar='damar')), 'A5': dict(celah=6, penuh=['gilang']), 'A6': dict(celah=6, garis=2, keluar=[[(931, 284), (945, 279), (1012, 313), (1050, 336), (958, 342)]], keluar_dari='jet', warna=dict()), 'A7': dict(celah=6, garis=3), 'A9': dict(celah=6, garis=3, anak=ANAK['A9']),
'N1': dict(celah=7, garis=2), 'N2': dict(celah=6, tanpa=[[(222, 520), (372, 520), (372, 660), (222, 660)], [(150, 440), (372, 440), (372, 530), (150, 530)]]), 'N3': dict(celah=6, garis=3), 'N4': dict(celah=6, garis=2, lebih=1, warna=dict(atas='damar', bawah='damar'), tetap=['atas', 'bawah', 'jet'], keluar=[[(424, 300), (430, 225), (500, 170), (545, 60), (570, 0), (1405, 0), (1405, 34), (560, 34), (490, 245)], [(384, 655), (392, 600), (435, 540), (446, 546), (425, 630)]], keluar_dari='atas', tanpa=[[(620, 100), (1060, 100), (1060, 480), (620, 480)]]),
'N5': dict(celah=6), 'R1': dict(celah=6), 'R2': dict(celah=6, keluar=[[(745, 290), (752, 180), (800, 30), (825, 0), (1290, 0), (1305, 34), (800, 34), (748, 300)]], keluar_dari='raka'), 'R3': dict(celah=6, anak=ANAK['R3']), 'R4': dict(celah=6, garis=2, lebih=1, tetap=['damar'], warna=dict(damar='damar'), keluar=[[(305, 698), (310, 645), (345, 602), (400, 598), (425, 610), (415, 660), (345, 645), (318, 698)]], keluar_dari='damar'),
}
tetes = lambda x, y, jatuh, tiap=1.5, **o: J_('titik', x=x, y=y, jatuh=jatuh, tiap=tiap, warna='#f3e9ff', **o)
H |= {
# gedung biru melesat mendekat lewat kaca kokpit
'A1': [Lt(mundur=(1.0, 1.0)), garis(240, 30, 640, 220, 8, arah=1, lama=.5, kuat=.4)],
# kenangan: tertawa bersama, tangannya terbang seperti jet kecil
'A2': [Lt(mundur=(1.0, 1.0)), J_('cahaya', x=128, y=-418, jari=80, kuat=.3, denyut=.2, tempo=.5, warna='#ffd98a')],
'A3': [Lt(mundur=(1.0, 1.05), hidup=[GETAR(.35)]), tetes(1064, 250, 34, 1.4)],
# damar naik lantai demi lantai: satu, tiga, lima
'A4': [Lt([([(120, 475), (225, 485), (245, 560), (290, 560), (290, 690), (60, 690)], None), ([(345, 400), (470, 430), (440, 545), (335, 540)], None)], DAMAR, hanya='damar', mundur=(1.0, 1.0)), cipratan(150, 600, 220, 30, 260), cipratan(400, 600, 150, 24, 260)],
# kepalan mendorong tuas tepat di "tidak ada waktu"
'A5': [Lt(mundur=(1.0, 1.0))],
# satu jet patah dari barisan
'A6': [Lt([([(900, 520), (1508, 400), (1508, 646), (900, 650)], None)], DAMAR, hanya='damar', mundur=(1.0, 1.0)), cipratan(1330, 560, 300, 30, 200)],
'A7': [Lt(mundur=(1.0, 1.0)), garis(300, 700, 520, 900, 6, arah=1, lama=.5, kuat=.4), Lp('jet', 0, piv=(435, 822), kunci=kt((0, dict(s=1.25, x=-8, y=4)), (1.65, dict(s=.75, x=12, y=-8))))],
'A8': [Lt(mundur=(1.0, 1.05), hidup=[GETAR(.45)]), tetes(613, 896, 90, 1.7), tetes(856, 938, 60, 2.1)],
# jet mengecil di kedua kaca; tangannya mencengkeram saku
'A9': [Lt([([(1400, 740), (1508, 740), (1508, 860), (1400, 860)], None)], DAMAR, hanya='damar', mundur=(1.0, 1.0)), Lp('kaca1', 0, lingkar=(1101, 746, 35), piv=(1101, 746), kunci=kt((0, dict(s=1.35)), (4.4, dict(s=1.03)))), Lp('kaca2', 0, lingkar=(1208, 714, 39), piv=(1208, 714), kunci=kt((0, dict(s=1.35)), (4.4, dict(s=1.03))))],
# ibu melambai dari siku, lebar dan tidak tergesa
'N1': [Lt(mundur=(1.12, 1.02)), cipratan(230, 470, 420, 26, 330), Lp('ibu', .14, [([(85, 100), (190, 95), (185, 160), (150, 260), (85, 260)], (185, 170))], tiup(11, -1, -.5), maju=1.06, hidup=[ay(1.5, .5)]), Lp('lengan', .14, piv=(348, 288), maju=1.06, kunci=kt((0, dict(r=6)), (.25, dict(r=7)), (.65, dict(r=-7)), (1.1, dict(r=6)), (1.55, dict(r=-6)), (2.0, dict(r=5)), (2.72, dict(r=0))), hidup=[ay(1.5, .5)])],
# telapaknya menempel ke kaca
'N2': [Lt(mundur=(1.0, 1.0))],
'N3': [Lt(mundur=(1.0, 1.0))],
# damar menutup dari atas dan bawah
'N4': [Lt(mundur=(1.0, 1.05)), Lp('atas', .2, [([(420, 0), (1508, 0), (1508, 520), (420, 520)], None)], DAMAR, piv=(1000, 0), kunci=kt((0, dict(s=1)), (2.35, dict(s=1.01)), (2.95, dict(s=1.1, lengkung='jatuh')), (3.75, dict(s=1.3)))), Lp('bawah', .26, [([(385, 460), (1000, 460), (1000, 718), (385, 718)], None)], DAMAR, piv=(700, 718), kunci=kt((0, dict(s=1)), (2.35, dict(s=1.01)), (2.95, dict(s=1.1, lengkung='jatuh')), (3.75, dict(s=1.35)))), cipratan(700, 640, 500, 46, 380), Lp('jet', 0)],
# senyap: semuanya tertahan, hanya dua cahaya kecil yang berdenyut
'N5': [Lt(mundur=(1.0, 1.0)), J_('cahaya', x=-112, y=428, jari=46, kuat=.4, denyut=.5, tempo=.45, warna='#ffe08a'), J_('cahaya', x=247, y=450, jari=52, kuat=.4, denyut=.5, tempo=.45, warna='#ffe08a')],
'N6': [Lt([([(1069, 760), (1508, 760), (1508, 1003), (1069, 1003)], None)], dict(kuat=1, panjang=70, tempo=.3), hanya='damar', mundur=(1.1, 1.0)), J_('cahaya', x=520, y=338, jari=34, kuat=.4, denyut=.4, tempo=.4, warna='#ffd873')],
'R1': [Lt([([(420, 40), (720, 40), (680, 512), (440, 440)], None)], dict(DAMAR, kuat=2), hanya='damar', mundur=(1.0, 1.0)), tetes(133, 222, 150, 2.2)],
'R2': [Lt(mundur=(1.0, 1.0)), tetes(1104, 352, 60, .9)],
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
def puncak():
    """panel hening (N5): di gambar CX dua jari Gilang menembus kaca. Jari di luar kaca diganti amber di sekitarnya, jadi seluruh tangannya ada di dalam"""
    a = np.array(Image.open(f'{D}/halaman-puncak.png').convert('RGB')); luar = lp.poli(UK, [(808, 850), (818, 822), (824, 806), (842, 806), (852, 838), (850, 851), (845, 866), (839, 884), (833, 902), (828, 920), (823, 939), (816, 938), (814, 900)]); daerah = lp.poli(UK, [(806, 730), (890, 730), (870, 790), (853, 842), (838, 890), (822, 942), (812, 990), (800, 990), (806, 900)]) | luar
    return Image.fromarray(lp.isi_latar(a, luar, daerah, tegak=.4, K=2))

HALAMAN = [('halaman-berangkat', BERANGKAT), ('halaman-mendekat', URUT), ('halaman-puncak', PUNCAK), ('halaman-reaksi', REAKSI)]

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); Image.open(f'{D}/../../contoh-gerak/lapisan/daun.png').save(f'{L}/daun.png'); out = []
    for n, urut in HALAMAN: (puncak() if n == 'halaman-puncak' else Image.open(f'{D}/{n}.png').convert('RGB')).save(f'{L}/{n}.png'); out += susun(n, urut, L, BENTUK, P, LAIN, H)
    for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
    open(f'{D}/gerak.json', 'w').write('{"suara":"manga/fase-2/2.1-tengah/vo/tengah.mp3","panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(len(out), 'panel,', out[0]['mulai'], 'sampai', out[-1]['selesai'])
