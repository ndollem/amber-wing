#!/usr/bin/env python3
"""Gerak misi 1.2 di atas halaman manga. Pakai: python3 manga/fase-1/1.2/gerak.py
Hasilnya gerak-buka.json dan gerak-tutup.json. Kode G = halaman gudang, A = halaman aula, K = halaman loker. Titik dalam pixel halaman."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import lapis as lp
from panel import *
from scipy import ndimage as nd

def gudang():
    """halaman gudang dengan satu koreksi: ban lengan Bayu pindah ke lengan kirinya. Mengembalikan juga letak dua puluh lampu hijaunya"""
    a = np.array(Image.open(f'{D}/halaman-gudang.png').convert('RGB')); f = a.astype(int); asal = a.copy()
    ban = lp.poli(UK, [(726, 822), (743, 817), (745, 830), (728, 837)]) & (f[..., 0] > 170) & (f[..., 2] < 110); ys, xs = np.nonzero(ban)
    hy, hx = np.nonzero(lp.gemuk(ban, 2) & (f[..., 0] - f[..., 2] > 25)); a[hy, hx] = asal[hy + 15, np.minimum(hx, 741)]; a[ys, 1429 - xs] = asal[ys, xs]
    y0, x0 = 650, 560; v = f[y0:820, x0:985]; m = (v[..., 1] > 190) & (v[..., 1] - v[..., 0] > 40) & (v[..., 1] - v[..., 2] > 60); lab, n = nd.label(m); u = nd.sum(m, lab, range(1, n + 1)); c = sorted((round(q[1]) + x0, round(q[0]) + y0) for q, w in zip(nd.center_of_mass(m, lab, range(1, n + 1)), u) if w > 25); assert len(c) == 20, (len(c), c)
    return Image.fromarray(a), c

BENTUK = {
'G1': [(27, 27), (474, 27), (394, 362), (27, 374)], 'G2': [(490, 27), (1000, 27), (1092, 336), (410, 362)], 'G3': [(1019, 27), (1508, 27), (1508, 323), (1113, 336)], 'G4': [(27, 397), (466, 380), (396, 645), (27, 656)], 'G5': [(484, 380), (1082, 357), (1023, 628), (411, 648)], 'G6': [(1103, 357), (1508, 344), (1508, 615), (1041, 629)], 'G7': lp.elips(160, 838, 153), 'G8': [(325, 672), (1139, 647), (1063, 1003), (267, 1003)], 'G9': [(1158, 647), (1508, 636), (1508, 1003), (1086, 1003)],
'A1': [(27, 27), (650, 27), (575, 356), (27, 356)], 'A2': [(670, 27), (1077, 27), (990, 354), (595, 356)], 'A3': [(1097, 27), (1508, 27), (1508, 345), (1012, 354)], 'A4': [(27, 383), (563, 378), (489, 670), (27, 675)], 'A5': [(583, 380), (1091, 375), (1024, 660), (510, 670)], 'A6': [(1113, 372), (1508, 368), (1508, 653), (1045, 660)], 'A7': [(27, 696), (632, 690), (546, 1003), (27, 1003)], 'A8': lp.elips(754, 848, 151), 'A9': [(889, 683), (1508, 673), (1508, 1003), (960, 1003)]}
P = {
'G6': dict(kiri=[(1132, 400), (1208, 392), (1190, 450), (1170, 500), (1170, 545), (1185, 550), (1190, 505), (1210, 505), (1208, 555), (1160, 585), (1122, 550), (1140, 470)], kanan=[(1408, 346), (1482, 344), (1475, 405), (1495, 480), (1492, 552), (1450, 570), (1412, 530), (1418, 483), (1440, 490), (1440, 535), (1455, 520), (1450, 440), (1412, 405)], ),
'G9': dict(bayu=[(1090, 1003), (1088, 960), (1180, 925), (1205, 860), (1185, 800), (1205, 700), (1265, 640), (1400, 638), (1455, 720), (1495, 860), (1508, 960), (1508, 1003)]),
'A2': dict(wulan=[(595, 356), (605, 302), (690, 292), (645, 250), (665, 60), (745, 27), (880, 27), (948, 105), (948, 180), (905, 292), (870, 335), (885, 356)]),
'A5': dict(handuk=[(530, 668), (558, 465), (590, 468), (640, 520), (700, 610), (745, 664)], bayu=[(650, 664), (665, 500), (705, 480), (700, 380), (895, 380), (915, 480), (945, 520), (960, 565), (940, 605), (900, 645), (760, 664)]),
}
BENTUK |= {
'K1': [(27, 27), (650, 27), (563, 378), (27, 362)], 'K2': [(670, 27), (1508, 27), (1508, 353), (582, 380)], 'K3': [(27, 386), (614, 402), (532, 700), (27, 714)], 'K4': lp.elips(747, 548, 150), 'K5': [(955, 394), (1508, 374), (1508, 1003), (850, 1003)], 'K6': [(27, 735), (509, 725), (443, 1003), (27, 1003)], 'K7': [(527, 725), (873, 716), (830, 1003), (460, 1003)]}
P |= {
'K4': dict(gilang=[(605, 590), (650, 545), (650, 470), (690, 415), (770, 405), (835, 430), (868, 500), (845, 560), (820, 620), (760, 640), (765, 700), (640, 660), (720, 610), (680, 605), (612, 608)]),
}
LAIN = {k: dict(celah=6, garis=3) for k in BENTUK}
for k in ('G2', 'G4', 'G5', 'G6'): LAIN[k] |= dict(garis=1, celah=9)
LAIN['G1'] |= dict(warna=dict(rumput='merah')); LAIN['G2'] |= dict(tanpa=[[(480, 27), (780, 27), (700, 75), (560, 130), (440, 270), (410, 362)], [(700, 235), (1092, 200), (1092, 336), (410, 362)]]); LAIN['K2'] |= dict(keluar=[[(820, 34), (835, 10), (870, 1), (908, 6), (908, 34)], [(945, 34), (965, 10), (1000, 1), (1022, 6), (1020, 34)]], keluar_dari='tangan', penuh=['bayu']); LAIN['K6'] |= dict(penuh=['foto']); LAIN['K7'] |= dict(penuh=['bayu'], kain_badan=True, lebih=4); LAIN['K3'] |= dict(penuh=['raka']); LAIN['K5'] |= dict(penuh=['raka']); LAIN['G3'] |= dict(garis=1, inti=dict(misil=[[(1215, 95), (1275, 120), (1325, 165), (1338, 230), (1318, 255), (1260, 200)]])); LAIN['A6'] |= dict(keluar=[[(1400, 372), (1430, 348), (1488, 348), (1462, 372)]], keluar_dari='tangan'); LAIN['A3'] |= dict(tanpa=[[(1130, 354), (1180, 262), (1290, 190), (1430, 150), (1508, 27), (1508, 354)]], inti=dict(tangan=[[(1190, 135), (1250, 108), (1310, 150), (1270, 170), (1190, 208), (1110, 245), (1085, 245), (1112, 195)]])); LAIN['A8'] |= dict(penuh=['foto'], garis=0, lebih=5);  LAIN['A9'] |= dict(penuh=['gilang'], inti=dict(gilang=[[(1288, 694), (1318, 686), (1322, 720), (1292, 726)]]))
NEON = lambda x, y, jari=70, kuat=.32: J_('cahaya', x=x - 768, y=y - 512, jari=jari, warna='#7ff5e6', kunci=[dict(t=t, kuat=kuat * q, lengkung='lurus') for t, q in ((0, 1), (.9, 1), (.94, .1), (1.02, .8), (1.08, .15), (1.2, 1), (3.1, 1), (3.14, .05), (3.3, .9), (3.36, .2), (3.5, 1), (7, 1), (7.05, .1), (7.2, 1))])
LAMPU = lambda x, y, jari, kuat=.25, **o: J_('cahaya', x=x - 768, y=y - 512, jari=jari, kuat=kuat, denyut=.18, tempo=.4, warna='#ffc966', **o)
langkah = lambda x0, x1, t1, n, b=5: [dict(t=round(t1 * i / n, 2), x=x0 + (x1 - x0) * i / n, y=-b * (i % 2)) for i in range(n + 1)]
H = {
'G1': [Lt(mundur=(1.0, 1.0)), NEON(297, 85, 60)],
# bayangan kurus mengendap masuk; bayangan besar baru muncul saat disebut
'G2': [Lt(mundur=(1.0, 1.0)), NEON(630, 68, 90, .3)],
# menekan sebentar, lalu mengangkat
'G3': [Lt(mundur=(1.0, 1.0))],
# yang besar gemetar memeluk misilnya
'G4': [Lt(mundur=(1.0, 1.0))],
# berjingkat, lalu berhenti dan terkikik
'G5': [Lt(mundur=(1.0, 1.0))],
'G5b': [Lt(mundur=(1.0, 1.0))],
# dua kait kosong masih berayun
'G6': [Lt(mundur=(1.0, 1.0)), NEON(1310, 378, 60, .3), Lp('kiri', 0, piv=(1172, 398), hidup=[dict(jenis='putar', kuat=1.3, tempo=.42)]), Lp('kanan', 0, piv=(1446, 348), hidup=[dict(jenis='putar', kuat=1.1, tempo=.37, fase=1.4)])],
'G7': [Lt(mundur=(1.0, 1.0))],
'G8': [],  # diisi setelah letak lampunya diketahui
'G9': [Lt(mundur=(1.13, 1.02)), Lp('bayu', .15, [([(1195, 790), (1235, 790), (1240, 940), (1180, 940)], (1220, 790)), ([(1450, 760), (1500, 760), (1500, 960), (1465, 960)], (1465, 770))], tiup(5), maju=1.08, hidup=NAPAS), J_('cahaya', x=1267 - 768, y=748 - 512, jari=44, kuat=.3, denyut=.5, tempo=.45, warna='#ffb52e', dalam=.15), J_('cahaya', x=1373 - 768, y=722 - 512, jari=48, kuat=.3, denyut=.5, tempo=.45, warna='#ffb52e', dalam=.15)],
'A1': [Lt(mundur=(1.0, 1.0))],
'A2': [Lt(mundur=(1.12, 1.02)), J_('cahaya', x=1012 - 768, y=130 - 512, jari=70, kuat=.25, denyut=.2, tempo=.5, warna='#8dff7a'), Lp('wulan', .14, maju=1.07, hidup=NAPAS)],
# hampir menepuk, tertahan di udara, lalu ditarik kembali
'A3': [Lt(mundur=(1.0, 1.0))],
'A4': [Lt(mundur=(1.0, 1.0)), J_('cahaya', x=430 - 768, y=500 - 512, jari=120, kuat=.14, denyut=.3, tempo=.3, warna='#fff0b8')],
'A5': [Lt(mundur=(1.13, 1.02)), J_('uap', x=960, y=440, tinggi=46, besar=2.2), Lp('bayu', .14, maju=1.07, hidup=NAPAS), Lp('handuk', .3)],
# tangan menyambar dari atas; Bayu terlambat meraih
'A6': [Lt(mundur=(1.0, 1.0))],
'A7': [Lt(mundur=(1.0, 1.0)), LAMPU(438, 712, 90), LAMPU(546, 855, 50)],
'A8': [Lt(mundur=(1.0, 1.0))],
'A9': [Lt(mundur=(1.0, 1.0)), LAMPU(1412, 730, 60)],
'K1': [Lt(mundur=(1.0, 1.0)), LAMPU(392, 72, 45)],
# tangan terulur, gemetar
'K2': [Lt(mundur=(1.0, 1.0)), LAMPU(1378, 90, 70)],
# menarik tali sepatu dua kali, lalu tangannya berhenti
'K3': [Lt(mundur=(1.0, 1.0))],
'K4': [Lt(mundur=(1.12, 1.02)), Lp('gilang', .14, maju=1.06, hidup=[ay(1.6, .4), dict(jenis='putar', kuat=.6, tempo=.28)])],
# Raka berdiri, tangannya menagih
'K5': [Lt(mundur=(1.0, 1.0)), LAMPU(1373, 425, 60), J_('titik', x=1424, y=722, jatuh=253, tiap=1.7, warna='#f3e9ff')],
# foto berpindah tangan; Raka tidak menoleh
'K6': [Lt(mundur=(1.0, 1.0))],
# menekan sakunya dua kali
'K7': [Lt(mundur=(1.0, 1.0)), LAMPU(772, 745, 40)],
}
J, J2 = 'jauh', 'lebih jauh'
GUDANG = [
 ('G1', 0, 5.75, ('gelap', .8), [(0, (110, 295, .95)), (1.9, (110, 295, .92)), (4.2, J), (5.75, J)], [], [(0, 'Tengah malam, di hanggar senjata. Satu lampu neon berkedip.', '')]),
 ('G2', 5.75, 15.23, ('larut', .4), [(0, (600, 215, .8)), (5.4, (625, 215, .8)), (7.6, (870, 180, .85)), (9.48, J)], [], [(5.75, 'Di dinding seng ada dua bayangan. Yang satu kurus, topinya terbalik.', ''), (12.46, 'Yang satu lagi besar sekali.', '')]),
 ('G3', 15.23, 20.94, ('potong', 0), [(0, (1160, 170, .85)), (2.4, (1290, 185, .8)), (5.71, J)], [], [(15.23, '"Ambil dua saja, jangan semua. Biar kelihatannya dia yang salah hitung."', '')]),
 ('G4', 20.94, 26.16, ('potong', 0), [(0, J), (1.4, J), (5.22, (300, 490, .85))], [], [(20.94, '"Lang, kalau ketahuan gimana? Ini misil, lho, bukan sandal."', '')]),
 ('G5', 26.16, 31.1, ('potong', 0), [(0, (650, 560, .75)), (2.0, (760, 470, .85)), (3.2, (760, 430, .75)), (4.94, (760, 430, .7))], [], [(26.16, 'Yang kurus berhenti. Terdengar tawa kecil, lewat hidung.', '')]),
 ('G5b', 31.1, 35.71, ('potong', 0), [(0, (780, 460, .9)), (4.61, J)], [], [(31.1, '"Ketahuan sama siapa? Memangnya ada yang mau percaya omongan Karam?"', '')]),
 ('G6', 35.71, 42.9, ('larut', .5), [(0, J), (2.2, J), (7.19, (1300, 510, .85))], [], [(35.71, 'Tinggal bayangan yang besar. Lama ia berdiri di depan rak yang kosong dua.', '')]),
 ('G7', 42.9, 47.37, ('larut', .3), [(0, J), (1.7, (165, 830, 1.0)), (4.47, (165, 830, 1.0))], [], [(42.9, 'Lalu ia mematikan lampu.', '')], dict(gelap=[dict(t=0, a=0), dict(t=1.8, a=0), dict(t=1.86, a=.93), dict(t=3.2, a=1)])),
]
PAPAN = [
 ('G8', 0, 6.58, ('gelap', .6), [(0, (700, 760, .8)), (3.4, (850, 730, .8)), (4.9, (960, 720, .8)), (6.58, J)], [], [(0, 'Senja itu, di papan nilai, dua puluh lampu hijau menyala sebaris penuh.', ''), (5.08, 'Dan satu lampu amber.', '')]),
 ('G9', 6.58, 12.27, ('potong', 0), [(0, (1320, 740, .85)), (1.6, (1320, 740, .85)), (4.2, J), (5.69, J)], [], [(6.58, 'Yang amber itu miliknya.', '')]),
]
AULA = [
 ('A1', 12.27, 19.04, ('larut', .4), [(0, (190, 220, .9)), (1.6, J), (3.2, J), (6.77, (420, 140, .85))], [], [(12.27, '"Mayor, sasarannya kena semua. Dengan misil yang kurang dua. Kenapa masih amber?"', '')]),
 ('A2', 19.04, 32.13, ('potong', 0), [(0, J), (2.6, J), (7.5, (850, 165, 1.0)), (13.09, (850, 165, .92))], [], [(19.04, 'Mayor Wulan berhenti. Yang ia tatap lampunya, bukan Bayu.', ''), (24.75, '"Hijau itu untuk pilot yang bisa saya tebak. Kamu, saya belum tahu kamu ini apa."', '')]),
 ('A3', 32.13, 39.12, ('potong', 0), [(0, (1160, 200, .8)), (2.6, (1330, 140, .75)), (4.3, (1340, 140, .7)), (6.99, J)], [], [(32.13, 'Tangannya hampir menepuk bahu Bayu.', ''), (35.04, 'Berhenti di udara, lalu masuk kembali ke saku.', '')]),
 ('A4', 39.12, 42.73, ('larut', .3), [(0, J), (3.61, (420, 480, .8))], [], [(39.12, '"Itu bukan hinaan, Karam. Istirahat sana."', '')]),
 ('A5', 42.73, 49.82, ('larut', .5), [(0, J), (2.6, J), (7.09, (840, 560, .9))], [], [(42.73, 'Malamnya, di ruang loker, Bayu memandangi sesuatu yang kecil di telapak tangannya.', '')]),
 ('A6', 49.82, 53.31, ('potong', 0), [(0, (1210, 560, .75)), (.35, (1210, 560, .75)), (.75, (1320, 440, .75)), (3.49, J)], [(.45, .9, .6)], [(49.82, 'Sebuah tangan menyambarnya dari atas.', '')]),
 ('A7', 53.31, 62.67, ('potong', 0), [(0, J), (2.4, J), (5.6, (420, 745, .8)), (9.36, (430, 740, .75))], [], [(53.31, '"Wah, apa ini, disimpan-simpan segala? Ada tulisannya. \'Baju, enam tahun.\'"', '')]),
 ('A8', 62.67, 67.22, ('larut', .4), [(0, J), (4.55, (757, 845, 1.0))], [], [(62.67, 'Tulisan tangan yang rapi, sedikit miring.', '')]),
 ('A9', 67.22, 75.92, ('potong', 0), [(0, (1200, 780, .85)), (2.4, J), (5.1, J), (8.7, (1230, 800, .9))], [], [(67.22, '"Baju ukuran enam tahun! Ya ampun, ini label pakaian!', ''), (72.34, 'Kamu dulu dibuang bareng cucian, ya?"', '')]),
]
LOKER = [
 ('K1', 75.92, 78.72, ('potong', 0), [(0, J), (2.8, (440, 200, .75))], [(.05, .6, .8)], [(75.92, 'Seisi ruangan meledak oleh tawa.', '')]),
 ('K2', 78.72, 91.31, ('larut', .3), [(0, (850, 200, .85)), (2.4, J), (6.0, J), (9.0, (1200, 170, .8)), (12.59, (1200, 170, .75))], [], [(78.72, 'Bayu sudah berdiri. Tangannya terulur, terbuka, dan sedikit gemetar.', ''), (85.02, '"Kembalikan, Lang. Aku serius. Cuma itu yang aku punya."', '')]),
 ('K3', 91.31, 101.89, ('larut', .4), [(0, J), (1.4, J), (4.6, (420, 480, .8)), (10.58, (425, 475, .68))], [], [(91.31, 'Di ujung ruangan, Raka sedang mengikat tali sepatu. Tangannya berhenti.', ''), (97.84, '"Lang, sudah. Kembalikan fotonya."', '')]),
 ('K4', 101.89, 107.52, ('potong', 0), [(0, J), (5.63, (770, 510, .95))], [], [(101.89, '"Yah, Ka, kan cuma bercanda. Biasanya kamu juga ikut ketawa."', '')]),
 ('K5', 107.52, 110.94, ('potong', 0), [(0, J), (1.2, J), (3.42, (1180, 470, .95))], [], [(107.52, '"Aku nggak ketawa sekarang. Kembalikan."', '')]),
 ('K6', 110.94, 115.45, ('larut', .3), [(0, (330, 790, .8)), (1.4, J), (4.51, (255, 900, .8))], [], [(110.94, 'Ia menyerahkan foto itu ke Bayu, tanpa melihat wajahnya.', '')]),
 ('K7', 115.45, 124.81, ('larut', .4), [(0, (610, 900, .9)), (4.2, (610, 900, .8)), (6.2, J), (9.36, (770, 850, .8))], [], [(115.45, 'Bayu menyimpannya, lalu menekan saku itu. Dua kali.', ''), (120.14, 'Kenapa kali ini Raka tidak ikut tertawa?', '')], dict(gelap=[dict(t=0, a=0), dict(t=8.5, a=0), dict(t=9.36, a=1)])),
]

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); g, titik = gudang(); g.save(f'{L}/halaman-gudang.png'); [Image.open(f'{D}/{n}.png').convert('RGB').save(f'{L}/{n}.png') for n in ('halaman-aula', 'halaman-loker')]
    # dua puluh lampu menyala berurutan, lalu yang amber
    H['G8'] = [Lt(mundur=(1.0, 1.0)), *[J_('cahaya', x=x - 768, y=y - 512, jari=22, warna='#9dff6a', kunci=kt((0, dict(kuat=0)), (round(.7 + i * .13, 2), dict(kuat=0)), (round(.8 + i * .13, 2), dict(kuat=.75)), (round(1.4 + i * .13, 2), dict(kuat=.16)), (6.6, dict(kuat=.16)))) for i, (x, y) in enumerate(titik)], J_('cahaya', x=1007 - 768, y=690 - 512, jari=95, warna='#ffb02e', kunci=kt((0, dict(kuat=0)), (4.95, dict(kuat=0)), (5.15, dict(kuat=.8)), (5.8, dict(kuat=.4)), (6.6, dict(kuat=.45))))]
    en = {(m, q['id']): q['en'] for m in ('buka', 'tutup') for p in json.load(open(f'{D}/../../daftar-cutscene.json'))['cutscene'][f'1.2-{m}']['panel'] for q in p['subtitle']}
    for bagian, nama, urutan in (('buka', 'gerak-buka', [('halaman-gudang', GUDANG)]), ('tutup', 'gerak-tutup', [('halaman-gudang', PAPAN), ('halaman-aula', AULA), ('halaman-loker', LOKER)])):
        out = []
        for n, urut in urutan: out += susun(n, urut, L, BENTUK, P, LAIN, H)
        for p in out:
            for q in p['subtitle']: q['en'] = en[bagian, q['id']]
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/{nama}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel,', out[-1]['selesai'], 'detik')
