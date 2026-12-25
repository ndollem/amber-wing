#!/usr/bin/env python3
"""Gerak 1.1 di atas halaman manganya. Pakai: python3 manga/fase-1/1.1/gerak.py   -> gerak-buka.json, gerak-tutup.json, lapisan/
Titik pandang ditulis dalam pixel halaman (1536 x 1024). J = panel utuh dengan garis miringnya. Waktu dari manga/daftar-cutscene.json."""
import json, os, sys
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); M = f'{D}/../..'; sys.path.insert(0, f'{M}/gerak')
import jalur as j
J, J2, J3 = 'jauh', 'lebih jauh', 'termasuk yang keluar garis'
# kode: (peralihan, [(detik, J atau (x, y, perbesaran))], tambahan)
daun = lambda n, upm: dict(jenis='daun', n=n, unit=upm)
sinar = lambda x, y, r, k=.22: dict(jenis='cahaya', x=x - 768, y=y - 512, jari=r, kuat=k, denyut=.25, tempo=.2, warna='#ffd766')
G = {
'L1P1': (('gelap', 1.0), [(0, J), (1.2, J), (5.6, (270, 170, .92)), (9.2, (270, 168, .88))], {}),
'L1P2': (('larut', .8), [(0, (770, 80, .85)), (1.2, (770, 80, .85)), (3.6, (715, 122, 1.0)), (7.5, (715, 122, .97))], {}),
'L1P3': (('terbang', .7), [(0, J), (1.4, J), (4.3, (1210, 240, .8))], {}),
'L1P4': (('larut', .8), [(0, J), (1.6, J), (6, (450, 510, .6))], dict(isi=[daun(7, 65), sinar(597, 416, 90)])),
'L1P5': (('potong', 0), [(0, J), (1.2, J), (5, (1160, 500, .72))], dict(isi=[daun(4, 90)])),
'L1P6': (('larut', .6), [(0, (330, 880, .95)), (3, (285, 790, .92)), (4.6, (285, 780, .85)), (7.7, J)], dict(isi=[sinar(378, 830, 120)])),
'L1P7': (('terbang', .55), [(0, J), (.8, J), (4.4, (792, 735, .84))], {}),
'L1P8': (('terbang', .55), [(0, J), (.5, J), (2.9, (1240, 750, .92))], {}),
'L2P1': (('larut', .8), [(0, J), (1.4, J), (3, (400, 130, .5)), (4.8, (400, 130, .5)), (8.4, (1400, 340, .42)), (10, (1410, 345, .38))], dict(isi=[sinar(250, 205, 150)])),
'L2P2': (('larut', .6), [(0, J), (2.2, J), (4.6, (190, 780, .95)), (9.4, (250, 800, .72))], {}),
'L2P3': (('potong', 0), [(0, J), (1, J), (5, (650, 710, .9)), (7.2, (650, 710, .85)), (10.4, (860, 640, .8))], {}),
'L2P4': (('larut', .5), [(0, J), (1.3, J), (5.6, (1300, 560, .72))], {}),
'L3P1': (('larut', .9), [(0, J), (1.8, J), (6.3, (290, 270, .78))], {}),
'L3P2': (('potong', 0), [(0, J2), (3.7, J)], dict(momen=[(.25, .7, .5)])),
'L3P3': (('larut', .4), [(0, (1150, 170, .95)), (4.4, (1190, 180, .82)), (7.4, (1370, 210, .72))], {}),
'L3P4': (('potong', 0), [(0, J), (2, J), (7.6, (270, 460, .85))], {}),
'L3P5': (('terbang', .6), [(0, J2), (4.1, J)], dict(isi=[daun(6, 200)])),
'L3P6': (('larut', .4), [(0, J), (.7, J), (4, (1370, 440, .82))], dict(isi=[daun(3, 300)])),
'L3P7': (('potong', 0), [(0, J), (1, J), (3.9, (200, 790, .82))], {}),
'L3P8': (('larut', .5), [(0, (690, 850, .8)), (3.7, J)], {}),
'L3P9': (('larut', .7), [(0, (1130, 860, .7)), (.8, (1130, 860, .7)), (4.4, J)], dict(isi=[daun(4, 105), sinar(1017, 770, 80)])),
'L4P1': (('larut', .7), [(0, (280, 90, .8)), (1.6, (280, 90, .8)), (4.8, (290, 260, .92))], {}),
'L4P2': (('larut', .4), [(0, J), (.8, J), (3.7, (730, 158, .98))], {}),
'L4P3': (('larut', .4), [(0, J), (1.5, J), (5.8, (1190, 140, .85))], {}),
'L4P4': (('potong', 0), [(0, J2), (.5, J), (3.4, J)], dict(momen=[(.1, .4, .5)])),
'L4P5': (('larut', .4), [(0, J), (1.4, J), (3.6, (630, 505, .82)), (7.2, (630, 520, .8))], {}),
'L4P6': (('larut', .4), [(0, J), (1.2, J), (4.8, (980, 450, .85))], {}),
'L4P7': (('larut', .5), [(0, J), (1.4, J), (5.1, (1360, 490, .9))], {}),
'L4P8': (('gelap', 1.0), [(0, J), (1, J), (4.1, (380, 830, .72))], dict(isi=[daun(3, 110)])),
'L4P9': (('larut', .8), [(0, (780, 790, .72)), (3, (790, 790, .72)), (6.8, J)], {}),
'L4P10': (('larut', .8), [(0, J), (2.4, J), (4.8, (1170, 800, .8)), (7.3, (1262, 806, .86))], {}),
'L5P1': (('potong', 0), [(0, J), (2, J), (6.7, (290, 180, .85))], {}),
'L5P2': (('larut', .5), [(0, (690, 160, .8)), (3, (700, 170, .8)), (6.5, J)], {}),
'L5P3': (('larut', .4), [(0, (1260, 170, .85)), (1.2, (1260, 170, .85)), (2.6, J3), (5.3, J3)], {}),
'L5P4': (('larut', .5), [(0, J), (1.4, J), (3.4, (240, 490, .8)), (5.1, (420, 480, .75))], {}),
'L5P5': (('larut', .4), [(0, J), (1.4, J), (4.5, (715, 500, .98))], {}),
'L5P6': (('terbang', .5), [(0, J), (1, J), (4.2, (1230, 590, .92))], {}),
'L5P7': (('potong', 0), [(0, J2), (2.1, J)], {}),
'L5P8': (('larut', .8), [(0, (690, 860, .8)), (1.6, (690, 860, .8)), (6.6, J)], dict(isi=[sinar(825, 770, 90)])),
'L5P9': (('larut', 1.4), [(0, (1270, 930, .5)), (3, (1270, 930, .5)), (9.5, J)], dict(gelap=[dict(t=0, a=0), dict(t=9.2, a=0), dict(t=10.3, a=1)])),
}
# bagian tokoh yang melewati garis panelnya, dalam pixel halaman. Warna sela krem dibuang otomatis
KELUAR = {
'L1P3': [[(1080, 0), (1262, 0), (1262, 34), (1080, 34)], [(1000, 312), (1192, 318), (1195, 345), (1180, 362), (1060, 372), (1008, 352)], [(1195, 318), (1398, 318), (1396, 362), (1350, 386), (1300, 392), (1266, 386), (1240, 350)]],
'L1P6': [[(245, 626), (345, 626), (345, 664), (245, 664)], [(490, 851), (499, 844), (505, 839), (520, 834), (537, 833), (552, 834), (571, 841), (590, 857), (611, 888), (606, 889), (590, 879), (571, 872), (550, 869), (530, 874), (520, 878), (505, 890), (490, 906), (482, 912)]],
'L2P1': [[(285, 5), (455, 5), (455, 33), (285, 33)], [(306, 505), (516, 480), (512, 560), (482, 700), (462, 850), (472, 1022), (352, 1022), (362, 940), (374, 850), (338, 700), (308, 580)]],
'L2P3': [[(980, 700), (1020, 704), (1020, 738), (980, 748)]],
'L3P2': [[(585, 0), (728, 0), (728, 34), (585, 34)], [(890, 70), (1022, 110), (1016, 126), (930, 112), (890, 118)]],
'L3P5': [[(714, 655), (792, 655), (786, 720), (714, 720)], [(886, 655), (988, 655), (982, 708), (900, 708)]],
'L4P4': [[(440, 578), (497, 578), (492, 632), (440, 692), (400, 692)], [(303, 678), (357, 678), (357, 697), (303, 697)]],
'L4P8': [[(490, 872), (552, 887), (547, 902), (490, 910)]],
'L5P3': [[(1056, 335), (1254, 335), (1248, 440), (1214, 472), (1108, 470), (1092, 392), (1066, 366)]],
}

# tambalan.png: empat kotak pengganti. kode: (kotak di tambalan, geser tegak 0 = atas .. 1 = bawah, geser mendatar)
TAMBAL = {'L1P1': ((31, 32, 752, 497), .35, .5), 'L5P5': ((785, 32, 1505, 497), .5, .35), 'L5P6': ((31, 528, 752, 993), .9, .5), 'L5P7': ((785, 528, 1505, 993), .75, .5)}

ASAL = {}  # halaman sebelum bagian yang keluar garis dibersihkan, untuk lapisan pemiliknya
SISA_TETANGGA = [('L3P8', [(710, 690), (777, 690), (777, 712), (752, 718), (712, 721)]), ('L1P7', [(508, 824), (546, 824), (577, 836), (602, 860), (618, 893), (606, 896), (575, 880), (550, 875), (508, 888)]), ('L3P3', [(936, 68), (960, 68), (988, 80), (1007, 107), (1030, 110), (1028, 124), (1000, 128), (973, 124), (950, 112), (936, 110)]),
 ('L1P5', [(1000, 362), (1102, 362), (1086, 372), (1060, 379), (1035, 380), (1010, 375)]), ('L1P5', [(1250, 362), (1400, 362), (1396, 378), (1372, 392), (1345, 398), (1300, 396), (1268, 396), (1254, 382)])]
SISA_DATAR = [('L4P9', [(496, 832), (520, 838), (528, 850), (528, 878), (496, 878)]), ('L4P5', [(470, 576), (485, 576), (497, 600), (495, 626), (486, 652), (470, 662)])]
def halaman(n, panel):
    """halaman dengan panel tangan yang sudah diganti. Lembar aslinya tidak diubah"""
    a = Image.open(f'{D}/lembar-{n}.png').convert('RGB'); t = Image.open(f'{D}/tambalan.png').convert('RGB'); b = {k: [(x * 15.36, y * 10.24) for x, y in v] for k, v in panel.items() if k[1] == str(n)}
    def topeng(q, tepi=0): m = Image.new('L', a.size); d = ImageDraw.Draw(m); d.polygon(q, fill=255); tepi and d.line(q + q[:2], fill=255, width=tepi, joint='curve'); return np.array(m) > 0
    if n == 5:  # bekas jari lama yang keluar garis: sela kembali krem, langit panel 8 disalin dari sebelahnya
        v = np.array(a); a.paste(a.crop((950, 712, 1010, 730)), (890, 712)); v = np.array(a); semua = np.any([topeng(q, 7) for q in b.values()] + [topeng(q) for q in KELUAR['L5P3']], 0); m = np.zeros_like(semua); m[355:712, 780:1040] = True; v[m & ~semua] = (254, 246, 230); a = Image.fromarray(v)
    if n == 3:  # kaki Sekar di kolong Pipit dihapus: ia baru muncul saat meluncur keluar di lembar 4
        v = np.array(a); yy, xx = np.mgrid[0:1024, 0:1536]; asal = v.copy(); m = np.zeros((1024, 1536), bool); m[904:951, 1276:1333] = True; m &= ~((xx < 1282) & (yy < 938)); d = (xx - 1333) % 24; sx = 1333 + np.where(d < 12, d, 23 - d); v[m] = asal[yy, sx][m]; g = m & (yy < 906); v[g] = (52, 34, 66); a = Image.fromarray(v)
    for k, (kotak, gy, gx) in TAMBAL.items():
        if k not in b: continue
        q = b[k]; xs, ys = zip(*q); w, h = round(max(xs) - min(xs)), round(max(ys) - min(ys)); p = t.crop(kotak); z = max(w / p.width, h / p.height); p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS); x, y = round((p.width - w) * gx), round((p.height - h) * gy)
        a.paste(p.crop((x, y, x + w, y + h)), (round(min(xs)), round(min(ys))), Image.fromarray((topeng(q) * 255).astype('uint8')).crop((round(min(xs)), round(min(ys)), round(min(xs)) + w, round(min(ys)) + h)))
    if n < 5:
        import tetangga; ASAL[n] = a.copy(); v = np.array(a); kena = [(k, q) for k, q in SISA_TETANGGA if k in b]
        w = tetangga.bersih(v, b, {k: q for k, q in KELUAR.items() if k in b}, kena, [(k, q) for k, q in SISA_DATAR if k in b], lewati=(('L2P1', 'L2P2'), ('L3P5', 'L3P8'), ('L4P4', 'L4P5'))); w = np.array(w)
        if n == 1: w[362:396, 1316:1343] = w[362:396, 1236:1263]  # sela di antara dua kaki tertutup celana, tidak melebar ke atas
        a = Image.fromarray(w)
    d = ImageDraw.Draw(a)
    for k in [k for k in b if k in TAMBAL or k == 'L5P8']: d.line(b[k] + b[k][:2], fill=(28, 20, 78), width=5, joint='curve')
    return a


# ---------- isi panel yang bergerak ----------
sys.path.insert(0, D)
import potongan as pt, lapis as lp, cv2
from panel import *
from tutup import tutup
UK = (1024, 1536)

def latar_pipa(k, L, asli, panel, tepi):
    """L5P1: latar yang terlihat hanya langit di dalam pipa; pipanya sendiri menjadi lapisan terdepan"""
    kotak = {}; lub = lp.poli(UK, lp.elips(253, 184, 133, 141)); jari = (asli[..., 0] > 150) & lp.poli(UK, [(160, 262), (225, 262), (225, 325), (160, 325)], [(285, 290), (335, 290), (335, 335), (285, 335)]); pipa = panel & ~(lub & ~lp.gemuk(jari, 2)); c, m = lp.tumbuh(asli, pipa, lp.gemuk(panel, 60) & ~panel); kotak['pipa'] = simpan(L, f'{k}-L-pipa', c, m, 0); c = asli.copy(); yy, xx = np.mgrid[0:1024, 0:1536]; u, v = xx % 120, yy % 130; c[:] = asli[36 + np.where(v < 65, v, 129 - v), 862 + np.where(u < 60, u, 119 - u)]; m = panel | tepi; kotak['latar'] = simpan(L, f'{k}-L-latar', c, m, 0); return kotak

# panel yang latarnya hanya diganti serapat mungkin di sekeliling tokohnya, lalu lubangnya ditutup menurut TUTUP
RAPAT = ('L2P3', 'L2P4', 'L3P1', 'L3P3', 'L3P4', 'L3P5', 'L3P8', 'L4P1', 'L4P4', 'L4P6', 'L4P9', 'L5P4', 'L5P5', 'L5P6', 'L5P8')
TUTUP = {
'L3P5': [('mulus!', [(898, 606), (922, 606), (922, 632), (898, 632)], (1000, 640, 1020, 655))],
'L3P3': [('baris', [(1195, 199), (1275, 199), (1275, 275), (1195, 275)], (1236, 1262)), ('salin', [(1200, 150), (1290, 150), (1290, 199), (1200, 199)], (46, 6)), ('mulus!', [(1296, 60), (1338, 60), (1338, 108), (1296, 108)], (1400, 60, 1430, 90)), ('salin!', [(1250, 188), (1282, 188), (1282, 206), (1250, 206)], (52, -8))],
'L5P6': [('bercak', [(966, 512), (1000, 496), (1100, 500), (1236, 470), (1300, 440), (1470, 440), (1504, 540), (1504, 600), (1262, 632), (1180, 628), (966, 616)], (1300, 440, 1400, 500))],
'L2P3': [('baris', [(560, 560), (724, 560), (724, 692), (560, 692)], (713, 731)), ('ubin', [(560, 692), (735, 692), (735, 770), (560, 770)], (712, 700, 726, 716)), ('ubin', [(905, 690), (1000, 690), (1000, 800), (905, 800)], (950, 714, 972, 724)), ('mulus!', [(707, 658), (718, 658), (718, 682), (707, 682)], (700, 585, 712, 597)), ('mulus!', [(488, 896), (628, 896), (628, 948), (482, 948)], (560, 860, 580, 880)), ('mulus!', [(622, 886), (780, 886), (780, 984), (622, 984)], (640, 850, 660, 870)), ('mulus!', [(570, 722), (603, 722), (603, 742), (570, 742)], (560, 700, 575, 715)), ('warna!', [(692, 757), (772, 757), (772, 784), (692, 784)], (148, 104, 138))],
'L4P4': [('ubin', [(28, 484), (510, 484), (510, 692), (28, 692)], (365, 262, 465, 312)), ('asli', [(366, 476), (414, 476), (412, 589), (380, 590), (372, 556), (366, 540)]), ('tempel', [(884, 624), (905, 628), (918, 652), (942, 658), (966, 652), (980, 664), (976, 682), (930, 704), (908, 702), (896, 672), (884, 648)], ((-.82, .36, 885), (.36, .82, -260)), f'{D}/lapisan/lembar-3.png')],
'L4P1': [('salin', [(258, 170), (290, 170), (290, 192), (258, 192)], (-34, 0)), ('salin', [(258, 188), (296, 188), (296, 246), (258, 246)], (38, 0)), ('salin', [(296, 150), (475, 150), (475, 204), (296, 204)], (0, 9))],
'L4P6': [('asli', [(760, 340), (1230, 340), (1230, 700), (760, 700)]), ('ubin', [(1000, 406), (1080, 406), (1080, 514), (1018, 520), (1017, 487), (1000, 484)], (1064, 462, 1082, 500))],
'L4P9': [('langit', [(650, 740), (1052, 700), (1052, 824), (650, 824)], (700, 712, 860, 742), (630, 662)), ('salin', [(664, 740), (790, 740), (790, 806), (664, 806)], (-122, 0)), ('salin', [(790, 740), (880, 740), (880, 806), (790, 806)], (-245, 0))],
'L5P4': [('ubin', [(258, 474), (342, 474), (342, 550), (258, 550)], (300, 512, 345, 524)), ('ubin', [(334, 470), (372, 470), (372, 560), (334, 560)], (300, 512, 345, 524)), ('ubin', [(258, 452), (300, 462), (300, 474), (258, 474)], (300, 512, 345, 524))],
'L3P8': [('baris', [(480, 780), (610, 780), (610, 850), (480, 850)], (606, 640)), ('baris', [(765, 780), (900, 780), (900, 850), (765, 850)], (745, 770))],
}

BETUL = {k: dict(garis_luar=v) for k, v in dict(L3P3=['raka', 'bayu'], L3P4=['gilang'], L4P9=['pipit']).items()}
BETUL['L3P3'] |= dict(ikut=dict(raka=([[(1262, 100), (1311, 100), (1311, 148), (1290, 166), (1262, 172)]], 330)), ikut2=dict(raka=([[(1290, 60), (1334, 60), (1334, 106), (1290, 106)], [(1236, 176), (1302, 176), (1302, 226), (1236, 226)], [(1284, 130), (1316, 130), (1316, 172), (1284, 172)]], 215)))
BETUL['L3P3'] |= dict(tambah=dict(raka=[(1097, 82), (1138, 82), (1140, 142), (1107, 142), (1097, 112)]), ikut3=dict(raka=([(1080, 56), (1106, 56), (1106, 92), (1080, 92)], 330)))
BETUL['L1P7'] = dict(tambah=dict(gilang=[(613, 996), (620, 976), (627, 950), (640, 928), (652, 915), (690, 905), (712, 901), (740, 900), (812, 900), (840, 925), (860, 940), (880, 951), (890, 968), (900, 996)]), tutup_=dict(gilang=[('gores!', [(841, 764), (838, 774), (836, 784)], (40, 20, 46), 2), ('gores!', [(835, 792), (838, 802), (842, 810)], (40, 20, 46), 2), ('buang', [(842, 750), (900, 750), (900, 832), (843, 832), (843, 808), (838, 798), (837, 786), (839, 774), (842, 764)])]))
BETUL['L5P1'] = dict(tambah=dict(sekar=[(70, 145), (160, 125), (178, 200), (168, 245), (130, 240), (70, 240)]), tutup_=dict(sekar=[('buang', [(190, 10), (310, 10), (310, 44), (190, 44)]), ('buang', [(60, 120), (133, 120), (126, 150), (122, 184), (126, 225), (134, 245), (60, 245)]), ('lubang', [(72, 190), (90, 168), (112, 154), (133, 140), (126, 150), (122, 184), (134, 245), (165, 295), (215, 322), (215, 345), (72, 345)]), ('warna!', [(60, 130), (121, 130), (124, 150), (120, 184), (124, 225), (132, 246), (60, 246)], (42, 24, 58))]))
BETUL['L2P3'] = dict(tambah=dict(togar=[(717, 745), (775, 745), (775, 770), (764, 784), (735, 785), (717, 776)]), kurang=dict(gilang=[(484, 866), (500, 866), (500, 892), (484, 892)]))
BETUL['L4P1'] = dict(kurang=dict(perut=[(261, 168), (290, 168), (290, 192), (261, 192)]))
BETUL['L3P4'] |= dict(tambah=dict(gilang=[(80, 592), (87, 583), (89, 569), (93, 563), (101, 552), (106, 542), (111, 536), (131, 531), (139, 523), (147, 518), (148, 511), (153, 500), (160, 489), (167, 478), (180, 478), (166, 512), (150, 536), (120, 552), (104, 590)]))
BETUL['L4P9'] |= dict(tambah=dict(pipit=[[(667, 797), (675, 788), (690, 781), (706, 777), (722, 775), (722, 792), (690, 806), (676, 804)], [(720, 778), (729, 767), (741, 759), (757, 757), (757, 774)], [(823, 779), (848, 745), (857, 745), (838, 779)]]), ikut=dict(pipit=([(670, 779), (694, 779), (694, 797), (670, 797)], 330)))
BETUL['L3P5'] = dict(tanpa_tanah=dict(bayu=[[(690, 650), (800, 650), (800, 725), (690, 725)], [(870, 650), (1000, 650), (1000, 725), (870, 725)]]))
BETUL['L4P6'] = dict(tambah=dict(sekar=[(981, 499), (986, 491), (995, 487), (1004, 490), (1009, 495), (1014, 506), (1017, 519), (1017, 536), (1008, 546), (992, 546), (990, 520)]))
BETUL['L4P4'] = dict(kurang=dict(sekar=[[(371, 476), (414, 476), (412, 588), (402, 591), (384, 591), (378, 560), (370, 545)], [(495, 560), (560, 560), (560, 710), (446, 710), (446, 684), (464, 658), (480, 641), (492, 623), (495, 600)]]))
import tempfile
ASALI = os.path.join(tempfile.gettempdir(), 'amber-1.1-asal'); os.makedirs(ASALI, exist_ok=True)
def pilihan(k, L, bentuk):
    o = dict(k=k, L=L, gambar=f'{L}/lembar-{k[1]}.png', bentuk=[(x * 15.36, y * 10.24) for x, y in bentuk], P=pt.P.get(k, {}), inti=pt.INTI.get(k, {}), anak=pt.ANAK.get(k, {}), celah=6 if k in ('L5P5', 'L3P4', 'L5P6', 'L5P4') else 4 if k in RAPAT else 5 if k == 'L4P2' else 7 if k == 'L4P10' else 12, lebih=1 if k in ('L2P3', 'L1P7', 'L2P1', 'L5P4') else 2)
    for a, d in (('keluar', KELUAR), ('hapus', pt.HAPUS), ('tanpa', pt.TANPA), ('matahari', pt.MATAHARI), ('keluar_dari', pt.KELUAR_DARI)):
        if k in d: o[a] = d[k]
    if k == 'L4P9': o['inti'] = dict(o['inti'], perahu=[pt.P[k]['perahu'][0]])
    if k in pt.PERSIS: o['persis'] = pt.PERSIS[k]
    if k in pt.PENUH: o['penuh'] = pt.PENUH[k]; o['kain_badan'] = True
    if k == 'L5P3': o['asli'] = f'{D}/lembar-5.png'
    elif k in KELUAR: o['asli'] = f'{ASALI}/lembar-{k[1]}.png'
    o |= BETUL.get(k, {})
    if k == 'L5P1': o['latar'] = latar_pipa
    return o

def foto_panel(L):
    """L1P1 dari tambalan.png pada ukuran aslinya: tanah, foto, dan dua tangan"""
    t = np.array(Image.open(f'{D}/tambalan.png').convert('RGB'))[32:497, 31:752]; H, W = t.shape[:2]; g = lambda *v: np.array([(x - 31, y - 32) for x, y in v], 'int32')
    def pol(*v): m = np.zeros((H, W), 'uint8'); [cv2.fillPoly(m, [x], 1) for x in v]; return m > 0
    semua = np.ones((H, W), bool); ki = pol(g((240, 300), (275, 285), (305, 300), (302, 345), (265, 385), (268, 440), (240, 445), (190, 497), (30, 497), (30, 465), (85, 440), (100, 350), (115, 300), (200, 262), (245, 255), (248, 300))); ka = pol(g((505, 300), (535, 282), (565, 295), (570, 255), (640, 265), (695, 310), (725, 440), (752, 465), (752, 497), (610, 497), (580, 460), (530, 450), (515, 410), (545, 390), (510, 345)))
    mk = lp.potong(t, ki, semua, dalam=12); mn = lp.potong(t, ka, semua, dalam=12); f = lp.potong(t, pol(g((232, 95), (255, 82), (350, 72), (440, 58), (545, 46), (552, 110), (575, 300), (572, 390), (440, 412), (270, 434), (262, 380), (240, 230))), ~(mk | mn), dalam=14)
    daun = pol(g((36, 40), (225, 50), (225, 140), (60, 140)), g((625, 85), (752, 80), (752, 168), (625, 168))); lub = lp.gemuk(mk | mn | f | daun, 4); c = lp.isi_latar(t, lub, semua, tegak=.5); w = Image.fromarray(c); w.save(f'{L}/L1P1-L-tanah.png')
    def s(nm, m, c): ys, xs = np.nonzero(m); y0, y1, x0, x1 = max(0, ys.min() - 14), min(H, ys.max() + 15), max(0, xs.min() - 14), min(W, xs.max() + 15); Image.fromarray(np.dstack([c, m * 255]).astype('uint8')[y0:y1, x0:x1]).save(f'{L}/L1P1-L-{nm}.png'); return (x0, y0, x1, y1)
    f |= (cv2.morphologyEx((mk | mn | f).astype('uint8'), cv2.MORPH_CLOSE, lp.bulat(9)) > 0) & ~(mk | mn) & lp.gemuk(f, 12)  # garis tepi di sela foto dan tangan ikut, jadi tidak ada celah
    c, m = lp.tumbuh(t, f, lp.gemuk(f, 16) & (mk | mn)); return dict(foto=s('foto', m, c), kiri=s('kiri', mk, t), kanan=s('kanan', mn, t)), (W, H)

RAMBUT_46 = [([(828, 380), (890, 380), (890, 440), (870, 510), (828, 510)], (900, 430))]
H = {
'L1P2': [Lt(mundur=(1.13, 1.02)), daun(480, 60, 980, 300, 5, 24, 90), Lp('kepala', .1, [([(605, 190), (690, 130), (690, 262), (655, 328), (600, 328)], (668, 135)), ([(545, 28), (602, 28), (602, 130), (560, 130)], (604, 70))], TALI, maju=1.05, hidup=[ay(2, .22)])],
'L1P3': [Lt(mundur=(1.13, 1.02)), daun(930, 60, 1500, 300, 7, 17, 90), garis(930, 60, 1500, 300, 5), Lp('bayu', .16, [([(1080, 130), (1115, 130), (1118, 225), (1080, 225)], (1105, 130)), ([(1215, 135), (1250, 135), (1250, 200), (1210, 200)], (1235, 135)), ([(1072, 80), (1105, 80), (1105, 135), (1072, 135)], (1108, 90))], TALI, maju=1.07, hidup=NAPAS)],
'L1P4': [Lt([([(335, 385), (392, 395), (392, 432), (335, 425)], (338, 400))], dict(kuat=2.4, panjang=36, tempo=.8), mundur=(1.05, 1.02)), kilau(430, 453, 800, 472, 34), kilau(560, 455, 640, 478, 16), daun(40, 540, 800, 625, 6, 11, 80)],
'L1P5': [Lt(), kilau(1095, 526, 1138, 548, 9), kilau(1180, 526, 1215, 548, 8), daun(830, 560, 1500, 615, 3, 13, 110), Lp('bot', .3)],
'L1P6': [Lt(mundur=(1.14, 1.02)), garis(40, 640, 600, 900, 8, kuat=.65, tebal=2.2), daun(40, 660, 600, 960, 7, 22, 110), Lp('raka', .16, [([(120, 640), (300, 625), (385, 660), (390, 760), (350, 775), (330, 700), (240, 700), (235, 835), (140, 800)], (285, 740)), ([(60, 815), (220, 828), (215, 870), (60, 895)], (225, 850)), ([(395, 868), (620, 825), (620, 940), (450, 940)], (385, 880))], dict(SYAL, kuat=11), maju=1.08, hidup=NAPAS)],
'L1P7': [Lt(mundur=(1.13, 1.02)), Lp('gilang', .14, [([(838, 690), (860, 690), (860, 730), (835, 730)], (836, 705)), ([(715, 830), (752, 830), (752, 855), (715, 855)], (735, 828))], dict(RAMBUT, kuat=5), maju=1.07, hidup=NAPAS), Lp('balon', .14, piv=(836, 788), maju=1.07, kunci=kt((0, dict(s=.42)), (.9, dict(s=.42)), (2.0, dict(s=.8)), (2.5, dict(s=.72)), (4.3, dict(s=1.18))), hidup=NAPAS)],
'L1P8': [Lt(mundur=(1.14, 1.02)), daun(1020, 680, 1500, 860, 4, 20, 80), Lp('togar', .16, maju=1.08, hidup=[dict(jenis='napas', kuat=.7, tempo=.3), ay(1.5, .3)])],
'L2P1': [Lt(mundur=(1.06, 1.0)), garis(40, 60, 1500, 420, 9), daun(40, 180, 1500, 450, 10, 14, 120), Lp('berdua', .06, [([(645, 118), (668, 118), (668, 160), (645, 160)], (648, 135))], dict(RAMBUT, kuat=4), hidup=[ay(1, .27, fase=2)]), Lp('raka', .12, [([(270, 5), (475, 5), (475, 110), (440, 60), (350, 70), (345, 160), (275, 130)], (400, 90)), ([(178, 155), (345, 160), (345, 200), (265, 225), (178, 285)], (350, 185))], dict(SYAL, kuat=12), hidup=NAPAS)],
'L2P2': [Lt(mundur=(1.03, 1.01)), Lp('kaca', 0, lingkar=(222, 795, 99), kunci=kt((0, dict(x=-9, s=1.06)), (9.4, dict(x=9, s=1.06))), hidup=[ay(1.5, .2)])],
'L2P3': [Lt([([(488, 612), (560, 612), (562, 690), (560, 740), (488, 740)], None), ([(712, 612), (775, 612), (775, 720), (712, 720)], None), ([(928, 622), (1000, 622), (1000, 735), (925, 735)], None)], TAWA, mundur=(1.03, 1.0)), Lp('togar', .03, maju=1.02, hidup=[ay(1.4, .5, fase=1)]), Lp('gilang', .06, maju=1.02, hidup=[GELAK(5), dict(jenis='putar', kuat=.6, tempo=.35)])],
'L2P4': [Lt([([(1035, 605), (1078, 605), (1078, 740), (1035, 740)], None), ([(1058, 645), (1115, 645), (1115, 760), (1058, 760)], None), ([(1118, 608), (1165, 608), (1165, 740), (1118, 740)], None), ([(1360, 600), (1412, 600), (1412, 740), (1360, 740)], None), ([(1435, 612), (1495, 612), (1495, 740), (1435, 740)], None)], dict(TAWA, kuat=3.6, kunci=kt((0, dict(q=1)), (3.4, dict(q=1)), (4.6, dict(q=.2)))), mundur=(1.0, 1.05)), Lp('togar', .16, piv=(1285, 970), hidup=[dict(jenis='napas', kuat=.5, tempo=.25)])],
'L3P1': [Lt([([(28, 95), (92, 95), (98, 260), (28, 300)], None), ([(82, 145), (158, 145), (158, 300), (100, 300)], None), ([(352, 135), (428, 135), (425, 290), (372, 290)], None), ([(425, 95), (505, 95), (505, 300), (430, 300)], None)], dict(TAWA, kuat=5.5), mundur=(1.13, 1.02)), Lp('bayu', .16, [([(178, 160), (205, 160), (205, 240), (178, 240)], (198, 165)), ([(318, 140), (350, 140), (350, 218), (318, 218)], (335, 145))], dict(TALI, kuat=4), maju=1.09, hidup=NAPAS)],
'L3P2': [Lt(mundur=(1.13, 1.02)), garis(500, 30, 920, 320, 5, arah=1), daun(500, 30, 920, 320, 7, 14, 130, arah=1), Lp('berdua', .16, [([(715, 50), (1030, 45), (1030, 140), (715, 130)], (712, 85)), ([(565, 0), (735, 0), (735, 70), (700, 50), (600, 90), (565, 90)], (655, 65))], tiup(13, 1, -.15, .7, .4, 120), kunci=kt((0, dict(y=-3)), (.2, dict(y=-3)), (.3, dict(y=10, lengkung='jatuh')), (.85, dict(y=0))), hidup=NAPAS)],
'L3P3': [Lt(mundur=(1.12, 1.01)), daun(1200, 180, 1500, 310, 4, 14, 70), Lp('raka', .1, [([(1200, 30), (1318, 30), (1318, 140), (1262, 190), (1255, 90)], (1215, 90))], dict(RAMBUT, kuat=5), maju=1.05, hidup=[ay(1.3, .3, fase=1)]), Lp('bayu', .24, maju=1.05, hidup=NAPAS)],
'L3P4': [Lt([([(28, 505), (92, 505), (92, 600), (28, 620)], None), ([(400, 495), (442, 495), (442, 560), (420, 560)], None), ([(442, 482), (510, 482), (505, 600), (446, 600)], None)], dict(TAWA, kuat=5), mundur=(1.13, 1.02)), Lp('gilang', .16, piv=(260, 650), maju=1.07, hidup=[dict(jenis='putar', kuat=1.4, tempo=.32), ay(1.5, .4)])],
'L3P5': [Lt(mundur=(1.05, 1.02), kunci_x=(16, -16)), garis(500, 370, 1110, 650, 15, kuat=.8, tebal=2.6), daun(500, 370, 1110, 580, 18, 21, 170), daun(500, 600, 1110, 672, 12, 17, 210, turun=.02), Lp('bayu', .05, [([(822, 385), (850, 385), (850, 428), (818, 428)], (848, 390))], dict(TALI, kuat=7), piv=(850, 700), kunci=kt(*[(round(i * .29, 2), dict(x=-26 + i * 3.7, y=-3.5 * (i % 2), r=.5 * (-1) ** (i // 2))) for i in range(15)])), daun(500, 380, 1110, 690, 6, 44, 300, dalam=.3, terang=.85)],
'L3P6': [Lt(mundur=(1.13, 1.02)), garis(1090, 360, 1500, 680, 9, kuat=.75, tebal=2.4), daun(1090, 370, 1500, 680, 8, 25, 130), Lp('bayu', .15, [([(1130, 480), (1215, 480), (1215, 560), (1130, 560)], (1215, 500)), ([(1365, 520), (1412, 520), (1412, 612), (1365, 612)], (1385, 520)), ([(1395, 400), (1445, 400), (1445, 480), (1395, 480)], (1398, 440))], dict(TALI, kuat=9), maju=1.08, hidup=NAPAS), daun(1090, 400, 1500, 690, 2, 44, 230, dalam=.3, terang=.8)],
'L3P7': [Lt(mundur=(1.13, 1.02)), Lp('gilang', .16, [([(235, 700), (278, 700), (278, 790), (235, 790)], (238, 740))], dict(RAMBUT, kuat=4), maju=1.08, hidup=[ay(1, .3)])],
'L3P8': [Lt(mundur=(1.0, 1.06)), daun(480, 860, 720, 985, 5, 9, 70), Lp('togar', .2, hidup=NAPAS), Lp('gilang', .2, [([(585, 760), (606, 760), (606, 805), (585, 805)], (586, 780))], dict(RAMBUT, kuat=4), hidup=[ay(1.4, .3, fase=2)])],
'L3P9': [Lt([([(930, 805), (1500, 805), (1500, 845), (930, 845)], None)], LAUT, mundur=(1.05, 1.02)), kilau(985, 808, 1062, 870, 30), kilau(935, 808, 1100, 842, 18), daun(940, 930, 1500, 985, 4, 13, 90), Lp('pipit', .1)],
'L4P1': [Lt([([(30, 222), (480, 222), (480, 256), (30, 256)], None)], LAUT), kilau(150, 224, 480, 254, 34), Lp('perut', .05), J_('titik', x=274, y=168, jatuh=92, tiap=1.5, dalam=.05, lonjong=True, besar=1.25), Lp('ember', .08)],
'L4P2': [Lt(mundur=(1.03, 1.01)), J_('serpih', x=745, y=225, n=26, lebar=34, sebar=50, berat=170, lama=1.1, besar=2.4, warna='#8d7564'), Lp('kepala', .16, [([(605, 110), (640, 110), (640, 160), (605, 160)], (608, 135))], dict(RAMBUT, kuat=4)), Lp('lengan', .16, piv=(560, 330), kunci=kt((0, dict(x=-12, y=5, r=2)), (.25, dict(x=-15, y=6, r=2.6)), (1.0, dict(x=11, y=-4, r=-1.4)), (1.25, dict(x=11, y=-4, r=-1.4)), (1.95, dict(x=-11, y=5, r=1.8)), (2.1, dict(x=-12, y=5, r=2)), (2.95, dict(x=13, y=-5, r=-1.7)), (3.8, dict(x=10, y=-4, r=-1.3))))],
'L4P3': [Lt([([(910, 192), (1400, 192), (1400, 236), (910, 236)], None)], LAUT, mundur=(1.12, 1.02)), kilau(950, 195, 1060, 232, 16), kilau(1320, 195, 1390, 232, 8), Lp('bayu', .15, [([(1040, 270), (1100, 270), (1100, 318), (1040, 318)], (1080, 268)), ([(1238, 200), (1268, 200), (1268, 262), (1238, 262)], (1252, 200))], dict(TALI, kuat=5), maju=1.06, hidup=NAPAS), Lp('tangan', .15, piv=(1342, 306), maju=1.06, kunci=kt((0, dict(r=9)), (.35, dict(r=10)), (1.15, dict(r=-2)), (1.5, dict(r=0)), (3.3, dict(r=0)), (3.8, dict(r=3.5)), (4.4, dict(r=-1)), (4.8, dict(r=0))), hidup=NAPAS)],
'L4P4': [Lt([([(130, 452), (480, 452), (480, 480), (130, 480)], None)], LAUT, mundur=(1.03, 1.02)), kilau(160, 454, 350, 478, 20), Lp('sekar', .14, [([(20, 475), (130, 475), (150, 520), (90, 600), (20, 610)], (150, 530))], RAMBUT, kunci=kt((0, dict(x=-300)), (.45, dict(x=14, lengkung='cepat')), (.9, dict(x=0))))],
'L4P5': [Lt(mundur=(1.12, 1.02)), daun(480, 380, 800, 680, 3, 17, 50), Lp('sekar', .14, [([(500, 480), (620, 470), (600, 540), (510, 605), (500, 600)], (612, 520))], dict(RAMBUT, kuat=5), maju=1.06, hidup=NAPAS), Lp('lengan', .14, piv=(726, 548), maju=1.06, kunci=kt((0, dict(r=0)), (.5, dict(r=4)), (.95, dict(r=-7)), (1.25, dict(r=-5)), (2.0, dict(r=-5)), (2.3, dict(r=2)), (2.65, dict(r=-6)), (3.0, dict(r=-4.5)), (4.4, dict(r=-1)), (4.75, dict(r=3)), (5.2, dict(r=-5)), (5.6, dict(r=-3)), (7.2, dict(r=0))), hidup=NAPAS)],
'L4P6': [Lt(RAMBUT_46, dict(RAMBUT, kuat=8), mundur=(1.0, 1.0), badan=[([(890, 385), (975, 385), (978, 480), (930, 482), (890, 470)], (930, 500), dict(kunci=kt((0, dict(r=0)), (.95, dict(r=-1.5)), (1.13, dict(r=1, y=1)), (1.5, dict(r=0)), (1.9, dict(r=-1.5)), (2.07, dict(r=1, y=1)), (2.5, dict(r=0)), (4.8, dict(r=1.5))))), ([(1108, 372), (1200, 372), (1205, 545), (1150, 545), (1110, 480)], (1170, 570), dict(kunci=kt((0, dict(r=0)), (1.4, dict(r=0)), (2.2, dict(r=1.6)), (3.4, dict(r=1.6)), (4.2, dict(r=0)))))]), Lp('lengan', 0, piv=(1008, 506), kunci=kt((0, dict(r=0)), (.55, dict(r=0)), (.95, dict(r=-10, s=1.04)), (1.13, dict(r=1, s=.99, lengkung='jatuh')), (1.35, dict(r=0, s=1)), (1.6, dict(r=0)), (1.9, dict(r=-8, s=1.03)), (2.07, dict(r=1, s=.99, lengkung='jatuh')), (2.3, dict(r=0, s=1)), (3.0, dict(r=0)), (4.8, dict(r=2.4, y=4))))],
'L4P7': [Lt(mundur=(1.08, 1.01)), Lp('sekar', .1, [([(1195, 350), (1290, 350), (1270, 480), (1195, 520)], (1290, 420)), ([(1430, 370), (1490, 370), (1490, 480), (1440, 480)], (1435, 420)), ([(1275, 480), (1305, 480), (1320, 570), (1285, 570)], (1290, 480))], dict(RAMBUT, kuat=5), hidup=[ay(1.2, .2)])],
'L4P8': [Lt(), J_('cahaya', x=-668, y=284, jari=62, kuat=.2, denyut=.35, tempo=.7, warna='#ffd24a'), daun(40, 925, 480, 985, 4, 13, 70), Lp('pipit', .1)],
'L4P9': [Lt([([(515, 850), (1000, 850), (1000, 985), (515, 985)], None)], dict(kuat=2.4, panjang=80, tempo=.4), mundur=(1.03, 1.02)), kilau(600, 852, 960, 890, 34), kilau(700, 850, 860, 868, 14), J_('asap', x=860, y=797, dx=190, dy=-46, n=15, besar=15, tempo=.16, bulat=True), Lp('pipit', .1, kunci=kt((0, dict(x=14)), (6.8, dict(x=-20))), hidup=[ay(3.5, .55), dict(jenis='gemetar', kuat=.7), dict(jenis='putar', kuat=1.2, tempo=.4)]), Lp('perahu2', .1, hidup=[ay(3, .42, fase=1), dict(jenis='putar', kuat=1.8, tempo=.33)]), Lp('perahu', .22, [([(700, 885), (740, 885), (740, 920), (700, 920)], (700, 900))], dict(kuat=3, panjang=40, tempo=.9), hidup=[ay(4.5, .36), dict(jenis='putar', kuat=1.4, tempo=.29)])],
'L4P10': [Lt(), Lp('sekar', .14, [([(1040, 710), (1140, 710), (1135, 750), (1100, 850), (1040, 850)], (1140, 745)), ([(1235, 740), (1270, 740), (1270, 800), (1235, 800)], (1238, 770))], dict(RAMBUT, kuat=5), hidup=NAPAS), J_('serpih', x=1266, y=884, n=20, lebar=16, sebar=50, naik=105, berat=420, lama=.9, besar=3, warna='#b5561f', dalam=.14), J_('uap', x=1192, y=896, tinggi=32, dalam=.14)],
'L5P1': [Lt(mundur=(1.05, 1.02)), Lp('sekar', .08, [([(145, 45), (260, 45), (225, 110), (175, 210), (145, 200)], (255, 85)), ([(335, 90), (390, 90), (390, 180), (345, 180)], (340, 130))], dict(RAMBUT, kuat=3), kunci=kt((0, dict(s=.92, y=8)), (1.2, dict(s=.92, y=8)), (2.6, dict(s=1.05, y=-1)), (6.7, dict(s=1.07, y=-2))), hidup=NAPAS), Lp('pipa', .26)],
'L5P2': [Lt(), daun(480, 40, 930, 330, 3, 24, 100), Lp('bayu', .12, [([(550, 215), (605, 215), (605, 348), (550, 348)], (580, 215)), ([(845, 215), (885, 215), (885, 290), (845, 290)], (862, 215)), ([(535, 120), (580, 120), (580, 240), (535, 240)], (585, 170))], dict(TALI, kuat=4)), Lp('kaca1', .12, lingkar=(652, 187, 42), piv=(652, 187), kunci=kt((0, dict(s=1.05)), (6.5, dict(s=1.22))), hidup=[ay(1.6, .3, 'x')]), Lp('kaca2', .12, lingkar=(774, 139, 44), piv=(774, 139), kunci=kt((0, dict(s=1.05)), (6.5, dict(s=1.22))), hidup=[ay(1.6, .3, 'x')])],
'L5P3': [Lt([([(910, 212), (1050, 212), (1050, 300), (910, 300)], None)], LAUT), kilau(915, 215, 1010, 292, 14), Lp('sekar', .12, [([(965, 28), (1080, 28), (1060, 120), (1035, 310), (965, 310)], (1080, 90)), ([(1320, 40), (1360, 40), (1360, 160), (1320, 160)], (1322, 90))], dict(RAMBUT, kuat=5), hidup=NAPAS), Lp('gelas', .2, piv=(1080, 318), kunci=kt((0, dict(s=.97)), (1.6, dict(s=.97)), (2.3, dict(s=1.12, lengkung='pegas')), (5.3, dict(s=1.14))), hidup=NAPAS), J_('uap', x=1196, y=314, tinggi=52, besar=1.5, dalam=.2)],
'L5P4': [Lt(mundur=(1.03, 1.0)), kilau(30, 462, 95, 484, 8), Lp('bayu', .05, hidup=NAPAS), Lp('sekar', .05, [([(140, 395), (215, 395), (215, 430), (190, 520), (140, 520)], (212, 425))], RAMBUT, hidup=[ay(1.2, .3)]), Lp('telapak', .05, piv=(276, 542), kunci=kt((0, dict(r=6)), (.3, dict(r=9)), (.8, dict(r=-7)), (1.1, dict(r=-5)), (2.2, dict(r=-4)), (2.6, dict(r=5)), (3.1, dict(r=-9)), (3.45, dict(r=-7)), (5.2, dict(r=-5))), hidup=[ay(1.2, .3)]), J_('uap', x=405, y=510, tinggi=30, dalam=.12)],
'L5P5': [Lt(mundur=(1.13, 1.02)), Lp('sekar', .12, [([(520, 368), (640, 368), (620, 440), (585, 560), (520, 560)], (640, 420)), ([(805, 390), (845, 390), (845, 540), (812, 540)], (808, 440))], RAMBUT, maju=1.06, hidup=NAPAS), Lp('tangan', .2, piv=(588, 612), maju=1.06, kunci=kt((0, dict(s=1.0, r=0, x=0, y=0)), (.3, dict(s=1.0, r=0, x=0, y=0)), (1.15, dict(s=1.07, r=-2.5, x=1, y=-1)), (1.55, dict(s=1.03, r=0, x=0, y=0)), (4.6, dict(s=1.08, r=0, x=0, y=0))), hidup=NAPAS)],
'L5P6': [Lt(mundur=(1.12, 1.02)), daun(960, 370, 1500, 480, 3, 20, 60), Lp('tangan', .16, piv=(985, 550), kunci=kt((0, dict(x=-70, y=10, r=5)), (1.0, dict(x=6, y=-3, r=-2)), (1.4, dict(x=0, y=0, r=0)), (2.9, dict(x=2, y=0, r=0)), (4.2, dict(x=14, y=-1, r=-1))), hidup=[ay(1.4, .3)]), Lp('sarung', .16, piv=(1500, 620), kunci=kt((0, dict(x=120, y=13, r=-5)), (1.1, dict(x=120, y=13, r=-5)), (1.95, dict(x=34, y=2, r=1.5)), (2.3, dict(x=42, y=5, r=0)), (2.85, dict(x=44, y=5, r=-.5)), (3.8, dict(x=-6, y=-2, r=1)), (4.2, dict(x=-9, y=-2, r=1))), hidup=[ay(1.1, .34, fase=2)])],
'L5P7': [Lt(mundur=(1.07, 1.02)), Lp('jabat', .14, piv=(270, 850), kunci=kt((0, dict(y=2, s=1)), (.2, dict(y=2, s=1.025)), (.5, dict(y=-9, r=-1.1, s=1.02)), (.85, dict(y=7, r=.9, s=1.02)), (1.2, dict(y=-4, r=-.5, s=1.015)), (1.55, dict(y=2, r=.2, s=1.01)), (1.9, dict(y=0, r=0, s=1.01))), hidup=[ay(.8, .4)])],
'L5P8': [Lt([([(500, 782), (1020, 782), (1020, 985), (500, 985)], None)], LAUT, mundur=(1.0, 1.0)), kilau(680, 786, 830, 985, 40), kilau(790, 782, 862, 900, 34), Lp('bayu', 0, hidup=[dict(jenis='napas', kuat=.6, tempo=.22, fase=2)]), Lp('sekar', 0, [([(540, 760), (612, 760), (605, 800), (590, 890), (540, 890)], (612, 790))], dict(RAMBUT, kuat=5), hidup=[dict(jenis='napas', kuat=.7, tempo=.24)]), J_('uap', x=708, y=842, tinggi=26, dalam=0), J_('uap', x=855, y=848, tinggi=26, dalam=0)],
'L5P9': [Lt([([(1000, 755), (1300, 755), (1150, 830), (1180, 870), (1000, 940)], None)], dict(kuat=1.4, panjang=36, tempo=.35), mundur=(1.03, 1.01)), kilau(1120, 758, 1185, 850, 26, warna='#ffcf6a', terang='#ffe09a'), kilau(1025, 762, 1125, 915, 34, warna='#ffb652', terang='#ffcf6a')],
}

def isi_foto(L, b):
    """L1P1: semua gerak dari contoh yang disetujui"""
    kotak, (W, H_) = foto_panel(L); xs, ys = zip(*b); X, Y = min(xs), min(ys); z = max((max(xs) - X) / W, (max(ys) - Y) / H_); ox, oy = X + ((max(xs) - X) - W * z) * .5, Y + ((max(ys) - Y) - H_ * z) * .35; pus = (X + 239, Y + 150)
    def l(nm, piv, **o): x0, y0, x1, y1 = kotak[nm]; return dict(g=f'L1P1-L-{nm}', tinggi=(y1 - y0) * z, x=piv[0], y=piv[1], pivot=[((piv[0] - ox) / z - x0) / (x1 - x0), ((piv[1] - oy) / z - y0) / (y1 - y0)], **o)
    maju = [dict(t=0, s=.985), dict(t=4.4, s=1.0), dict(t=8.6, s=1.2)]; gelap = [dict(t=0, terang=1), dict(t=5.9, terang=1), dict(t=6.6, terang=.72), dict(t=8.5, terang=.72), dict(t=9.2, terang=1)]
    goyang = [dict(jenis='putar', kuat=.7, tempo=.127), ay(3, .1, 'x'), ay(1.6, .247)]; bk = [[X, Y - 40], [X + 440, Y - 40], *[[u, v] for u, v in b][2:]]
    return [dict(g='L1P1-L-tanah', tinggi=H_ * z, x=pus[0], y=pus[1], pivot=[(pus[0] - ox) / z / W, (pus[1] - oy) / z / H_], kunci=[dict(t=0, s=1.5), dict(t=7.4, s=1.04)] + [], hidup=[dict(jenis='putar', kuat=.6, tempo=.127, fase=3.1), ay(1.5, .1, 'x', 3.1)], terang=.95),
        dict(jenis='daun', kotak=[X, Y + 10, X + 479, Y + 230], n=7, besar=20, laju=62, terang=.72), dict(jenis='debu', n=34, kuat=1, warna='#ffd473'),
        # foto dan kedua tangan satu benda: titik tumpu, besar, dan ayunannya sama persis, jadi ibu jari tidak pernah bergeser terhadap foto
        l('foto', pus, buka=bk, hidup=goyang, basah=0) | dict(kunci=maju + [dict(t=6.05, basah=.0011), dict(t=6.06, basah=.002), dict(t=8.95, basah=1, lengkung='lurus')]),
        *[l(nm, pus, kunci=maju, hidup=goyang) for nm in ('kiri', 'kanan')],
        dict(jenis='gelembung', t=5.9, lama=2.8, n=26, kotak=[X + 40, Y - 5, X + 440, Y + 285])]

if __name__ == '__main__':
    from multiprocessing import Pool
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); c = json.load(open(f'{M}/daftar-cutscene.json'))['cutscene']
    bentuk = json.load(open(f'{D}/bentuk.json'))  # garis tiap panel, persen lebar dan tinggi halaman
    bentuk['L2P2'] = [[round(x / 15.36, 3), round(y / 10.24, 3)] for x, y in lp.elips(200, 802, 166)]  # tepat di dalam garis lingkarannya, supaya kaki Raka di sebelahnya tidak ikut
    for i in range(1, 6): halaman(i, bentuk).save(f'{L}/lembar-{i}.png')
    for i, a in ASAL.items(): a.save(f'{ASALI}/lembar-{i}.png')
    Image.open(f'{M}/contoh-gerak/lapisan/daun.png').save(f'{L}/daun.png')
    with Pool(4) as po: lapis = {k: (a, b) for k, a, b in po.map(potong_sekali, [pilihan(k, L, bentuk[k]) for k in H], chunksize=1)}
    for k, v in TUTUP.items(): tutup(L, k, lapis[k][0]['latar'], np.array(Image.open(f'{L}/lembar-{k[1]}.png').convert('RGB')), v)
    for nama in ('buka', 'tutup'):
        out = []
        for p in c[f'1.1-{nama}']['panel']:
            k = p['kode']; tr, kam, lain = G[k]; b = j.titik([(x, y) for x, y in bentuk[k]]); lama = p['selesai'] - p['mulai']; xs, ys = zip(*b); ks = []
            for t, *q in kam:
                q = q[0]; ks.append(dict(t=t, **(j.utuh(b + [(u - 768, v - 512) for z in KELUAR[k] for u, v in z], 0, 1.18) if q == J3 else j.utuh(b, 0, 1.05 if q == J else 1.24) if q in (J, J2) else j.dekat(b, (q[0] - 768 - min(xs)) / (max(xs) - min(xs)), (q[1] - 512 - min(ys)) / (max(ys) - min(ys)), q[2], 0))))
            keluar = j.periksa(b, ks)
            if keluar: sys.exit(f'{k}: kamera keluar dari panel di detik {keluar}')
            if ks[-1]['t'] > lama + .3: print(k, 'kamera lebih lama dari panelnya', ks[-1]['t'], round(lama, 2))
            u = j.utuh(b); isi = [dict(x) for x in lain.get('isi', []) if x['jenis'] != 'daun']; [x.pop('unit', 0) for x in isi]
            isi = isi_foto(L, b) if k == 'L1P1' else (lambda q: q[:1] + isi + q[1:])(isi_panel(H, k, L, *lapis[k], lama))
            x = dict(kode=k, mulai=p['mulai'], selesai=p['selesai'], unit_per_meter=100, halaman=dict(bentuk=[[round(u, 1), round(v, 1)] for u, v in b], pusat=[u['x'], u['y'], u['lebar']]), kamera=dict(kunci=ks, hidup=[dict(jenis='ayun', kuat=1, tempo=.17), dict(jenis='ayun', sumbu='x', kuat=1.2, tempo=.13)]), isi=[dict(g=f'lembar-{k[1]}', tinggi=1024), *isi], subtitle=p['subtitle'])
            if k == 'L5P8': yb = max(v for _, v in x['halaman']['bentuk']); x['halaman']['bentuk'] = [[u, min(v, yb - 11)] for u, v in x['halaman']['bentuk']]
            if tr[0] != 'potong': x['transisi'] = dict(jenis=tr[0], lama=tr[1])
            if 'momen' in lain: x['momen'] = [dict(t=a, jenis='guncang', kuat=u, lama=v) for a, u, v in lain['momen']]
            for z in ('catatan', 'gelap'):
                if z in lain: x[z] = lain[z]
            out.append(x)
        if nama == 'buka' and next(x for x in out if x['kode'] == 'L2P4')['mulai'] < 80:  # wajah Togar yang ikut tertawa ditahan sampai kata "setengah detik", baru ia menunduk
            a, b = [next(x for x in out if x['kode'] == q) for q in ('L2P3', 'L2P4')]; a['selesai'] = 80.84; a['subtitle'] = a['subtitle'] + b['subtitle'][:1]; b['subtitle'] = [dict(b['subtitle'][0], mulai=a['selesai']), *b['subtitle'][1:]]; b['mulai'] = a['selesai']
        open(f'{D}/gerak-{nama}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel')
