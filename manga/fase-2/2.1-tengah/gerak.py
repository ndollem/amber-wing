#!/usr/bin/env python3
"""Gerak 2.1 tengah di atas halaman manga, mengikuti narasi 73 detik. Pakai: python3 manga/fase-2/2.1-tengah/gerak.py
Baru halaman "mendekat" (bagian B5 dan B6), halaman pertama yang dipilih pemilik game. Titik pandang dalam pixel halaman."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import jalur as j, lapis as lp
from panel import *
from multiprocessing import Pool

J, J2 = 'jauh', 'lebih jauh'
BENTUK = {
'M1': [(27, 27), (487, 27), (414, 421), (27, 449)], 'M2': [(506, 27), (940, 27), (1036, 411), (432, 441)], 'M3': [(960, 27), (1508, 27), (1508, 399), (1060, 416)],
'M4': lp.elips(196, 607, 158), 'M5': [(404, 466), (1508, 421), (1508, 1003), (524, 1003)], 'M6': [(27, 787), (447, 758), (502, 1002), (27, 1002)]}
# garis kasar tiap tokoh dan benda, terdepan lebih dulu
P = {
'M1': dict(ibu=[(27, 85), (60, 78), (110, 66), (190, 72), (225, 105), (248, 150), (240, 180), (232, 230), (200, 280), (232, 330), (242, 385), (215, 440), (27, 449)], jet=[(360, 88), (408, 88), (408, 106), (360, 106)]),
'M2': dict(pot=[(583, 306), (600, 312), (616, 304), (628, 322), (640, 338), (642, 366), (618, 378), (608, 350), (586, 344)], damar=[(432, 441), (455, 370), (520, 310), (600, 300), (640, 290), (690, 240), (760, 270), (800, 255), (850, 235), (900, 190), (980, 130), (1036, 411)]),
'M3': dict(tangan=[(1030, 300), (1050, 230), (1100, 210), (1160, 222), (1190, 240), (1232, 270), (1225, 295), (1190, 300), (1165, 350), (1205, 365), (1210, 395), (1180, 405), (1050, 414)], handuk=[(960, 27), (1185, 27), (1175, 70), (1150, 75), (1130, 55), (1095, 60), (1070, 115), (1030, 145), (1000, 160)], jet=[(1080, 158), (1140, 140), (1150, 125), (1134, 95), (1146, 88), (1165, 120), (1185, 120), (1200, 118), (1222, 125), (1230, 84), (1240, 84), (1236, 130), (1246, 145), (1306, 146), (1306, 152), (1240, 172), (1210, 188), (1195, 188), (1165, 172), (1085, 166)]),
'M5': dict(pot=[(948, 890), (1000, 860), (1000, 825), (1050, 825), (1065, 860), (1110, 850), (1180, 870), (1185, 900), (1245, 900), (1278, 960), (1270, 1000), (1110, 1000), (1105, 960), (1060, 985), (1000, 960), (955, 975)], ibu=[(478, 690), (490, 640), (540, 625), (600, 640), (600, 690), (625, 700), (650, 740), (690, 725), (700, 690), (728, 685), (725, 715), (700, 750), (650, 760), (650, 775), (720, 770), (765, 815), (720, 880), (670, 890), (655, 950), (682, 970), (670, 985), (605, 985), (605, 960), (560, 950), (560, 968), (518, 965), (530, 900), (515, 885), (545, 830), (540, 760), (515, 810), (520, 840), (488, 830), (500, 770), (530, 700)], handuk=[(420, 535), (490, 480), (515, 425), (560, 412), (610, 430), (632, 478), (612, 484), (590, 465), (560, 485), (490, 530), (440, 560), (422, 556)], jet=[(338, 460), (390, 448), (600, 456), (850, 500), (950, 478), (1010, 490), (1045, 520), (1055, 445), (1080, 455), (1090, 540), (1180, 565), (1270, 600), (1385, 495), (1398, 502), (1330, 625), (1508, 668), (1508, 695), (1330, 680), (1230, 705), (1190, 790), (1130, 800), (950, 750), (840, 745), (780, 690), (600, 610), (420, 535)]),
'M6': dict(tangan=[(330, 912), (345, 900), (365, 910), (395, 880), (420, 880), (425, 915), (450, 890), (480, 890), (502, 1002), (330, 1002)], raka=[(27, 830), (60, 800), (100, 782), (200, 772), (270, 772), (310, 810), (328, 860), (320, 920), (300, 965), (285, 1002), (27, 1002)]),
}
LAIN = {
'M1': dict(celah=8, garis=2), 'M2': dict(garis=1, lebih=1, penuh=['damar'], warna=dict(damar='damar'), celah=6, tanpa=[[(600, 180), (830, 180), (830, 320), (600, 320)]]),
'M3': dict(celah=8, garis=2, penuh=['jet'], tanpa=[[(1260, 27), (1508, 27), (1508, 414), (1180, 414)]]),
'M5': dict(keluar=[[(338, 440), (640, 452), (640, 475), (440, 545), (420, 530)], [(480, 500), (520, 418), (560, 410), (625, 440), (632, 480), (420, 560)]], keluar_dari='jet', inti=dict(jet=[[(1058, 450), (1078, 460), (1086, 530), (1052, 530)], [(1384, 500), (1394, 504), (1330, 610), (1290, 612)]]), celah=6, garis=2, penuh=['jet'], tanpa=[[(780, 740), (1508, 690), (1508, 1003), (780, 1003)]]),
'M6': dict(celah=6, garis=3),
}
KAIN = tiup(13, .8, -.6, .6, .35, 100, 1.1); NAIK = tiup(12, 0, -1, .6, .3, 90, 1.2)  # NAIK: udara panas dari damar
DAMAR = dict(kuat=3.2, panjang=120, tempo=.8)
def cipratan(x, y, lebar, n=26, naik=190, **o): return J_('serpih', x=x, y=y, n=n, lebar=lebar, sebar=90, naik=naik, berat=260, lama=1.1, besar=3, warna='#ffd873', **o)
H = {
# jet cuma setitik, tetapi terus membesar; rambut ibu mulai tertiup
'M1': [Lt(mundur=(1.06, 1.0)), Lp('jet', 0, piv=(384, 95), kunci=kt((0, dict(s=.45, x=20, y=-14)), (3.3, dict(s=1.25, x=0, y=0, lengkung='jatuh')))), Lp('ibu', .22, [([(60, 60), (260, 70), (255, 175), (215, 175), (200, 100), (80, 110)], (150, 150))], RAMBUT, maju=1.06, hidup=NAPAS)],
# damar menerjang ke arah kamera
'M2': [Lt([([(570, 100), (700, 110), (690, 205), (570, 200)], (630, 100)), ([(700, 50), (890, 40), (880, 120), (820, 165), (700, 165)], (790, 50))], KAIN, mundur=(1.0, 1.05)), Lp('damar', .3, [([(430, 230), (1040, 100), (1040, 445), (430, 445)], None)], DAMAR, piv=(740, 440), kunci=kt((0, dict(s=1.02, y=165)), (1.15, dict(s=1.16, y=0, lengkung='jatuh')))), cipratan(560, 330, 160), cipratan(880, 290, 220), Lp('pot', .4, piv=(612, 340), kunci=kt((0, dict(y=60, r=-20, s=.8)), (1.15, dict(y=-46, r=24, s=1.25))))],
# jet jauh lebih besar, handuk mulai terangkat
'M3': [Lt(mundur=(1.03, 1.0), hidup=[dict(jenis='gemetar', kuat=.6)]), Lp('jet', .1, piv=(1200, 150), kunci=kt((0, dict(s=.42, y=-22)), (2.1, dict(s=1.32, y=4, lengkung='jatuh'))), hidup=[dict(jenis='putar', kuat=1.6, tempo=.8)]), Lp('tangan', .2, hidup=[dict(jenis='gemetar', kuat=.8)]), Lp('handuk', .3, [([(960, 27), (1190, 27), (1180, 80), (1070, 120), (1000, 165), (960, 100)], (960, 27))], KAIN)],
# lurus ke bawah: damar mendidih tepat di bawah kaki
'M4': [Lt([([(40, 450), (350, 450), (350, 620), (300, 600), (150, 610), (60, 640), (40, 620)], None)], dict(kuat=3.6, panjang=110, tempo=.9), hanya='damar', mundur=(1.0, 1.12)), cipratan(200, 590, 190, 22, 150)],
# hidung jet melintas di atas ibu
'M5': [Lt([([(780, 760), (1508, 690), (1508, 1003), (790, 1003), (520, 960), (640, 880), (760, 880)], None)], DAMAR, hanya='damar', mundur=(1.0, 1.04)), cipratan(1200, 800, 520, 40, 230), Lp('jet', .12, piv=(1500, 640), kunci=kt((0, dict(x=560, y=-90, s=.74, r=-3)), (.95, dict(x=-16, y=4, s=1.02, r=.4, lengkung='cepat')), (1.9, dict(x=-34, y=8, s=1.05, r=.6))), hidup=[dict(jenis='gemetar', kuat=.8)]), Lp('ibu', .2, [([(470, 620), (610, 620), (590, 660), (540, 640), (520, 700), (470, 700)], (570, 660)), ([(640, 760), (770, 765), (765, 830), (700, 900), (650, 890)], (640, 790))], NAIK, hidup=[dict(jenis='gemetar', kuat=.5)]), Lp('handuk', .2, [([(410, 400), (640, 400), (640, 490), (410, 570)], (560, 470))], KAIN, piv=(540, 480), kunci=kt((0, dict(x=60, y=300, r=40, s=.8)), (.8, dict(x=0, y=0, r=0, s=1, lengkung='cepat')), (1.9, dict(x=-14, y=-8, r=-6)))), Lp('pot', .34, [([(940, 820), (1200, 820), (1190, 980), (940, 985)], (1130, 940))], dict(NAIK, kuat=7), piv=(1190, 960), kunci=kt((0, dict(r=10, x=30)), (1.0, dict(r=-3, x=0)), (1.9, dict(r=-6, x=-8))))],
# Raka berteriak, telapaknya menghantam kaca
'M6': [Lt(mundur=(1.0, 1.05)), J_('cahaya', x=-376, y=310, jari=95, kuat=.3, denyut=.6, tempo=1.3, warna='#ffb03a'), Lp('raka', .1, hidup=[dict(jenis='gemetar', kuat=.9), ay(1.5, .9)]), Lp('tangan', .3, piv=(430, 1002), kunci=kt((0, dict(s=.55, y=50)), (.13, dict(s=1.14, y=-4, lengkung='jatuh')), (.3, dict(s=1.03, y=0)), (4.3, dict(s=1.03, y=0)), (4.42, dict(s=1.12, y=-3)), (4.7, dict(s=1.03, y=0))), hidup=[dict(jenis='gemetar', kuat=.8)])],
}
# (kode, mulai, selesai, peralihan, kamera [(detik, J atau (x, y, perbesaran))], guncangan [(detik, kuat, lama)], subtitle)
URUT = [
 ('M1', 28.52, 31.78, ('potong', 0), [(0, (150, 180, 1.0)), (1.5, J), (2.1, J), (3.26, (390, 110, .8))], [], [(28.52, 'Di balkon, ibunya mendongak.', 'On the balcony, his mother looked up.'), (30.6, 'Jet itu jauh. Cuma setitik.', 'The jet was far away. Just a speck.')]),
 ('M2', 31.78, 32.8, ('potong', 0), [(0, J), (1.02, (720, 320, 1.0))], [(0, .6, 1.0)], [(31.78, 'Lantai enam!', 'The sixth floor!')]),
 ('M3', 32.8, 34.75, ('potong', 0), [(0, J), (.3, J), (1.95, (1200, 170, .95))], [(.6, .35, 1.3)], [(32.8, 'Dekat. Kaca jendela bergetar.', 'Closer. The windows shook.')]),
 ('M4', 34.75, 35.6, ('potong', 0), [(0, J), (.85, (196, 610, 1.0))], [(0, .6, .8)], [(34.75, 'Lantai delapan!', 'The eighth floor!')]),
 ('M5', 35.6, 37.49, ('kilat', .25), [(0, J), (1.0, J), (1.89, (700, 640, .8))], [(.15, 1.0, 1.6)], [(35.8, 'Makin dekat!', 'Closer still!')]),
 ('M6', 37.49, 42.63, ('potong', 0), [(0, J), (1.2, (230, 870, .95)), (2.15, (230, 870, .95)), (2.45, (420, 840, .72)), (3.05, (420, 840, .72)), (3.5, (230, 880, .85)), (5.14, (215, 890, .72))], [(.1, .9, .6), (2.2, .5, .6), (4.35, .6, .5)], [(37.49, '"Lang, naik! Naik sekarang!"', '"Lang, climb! Climb, now!"'), (39.72, 'Lantai sepuluh!', 'The tenth floor!'), (40.7, 'Suara Raka pecah. "Lang, tolong!"', 'Raka\'s voice broke. "Lang, please!"')]),
]

def susun(gambar, urut, L):
    with Pool(4) as po: lapis = {k: (a, b) for k, a, b in po.map(potong_sekali, [dict(k=k, L=L, gambar=f'{L}/{gambar}.png', bentuk=BENTUK[k], P=P.get(k, {}), **LAIN.get(k, {})) for k, *_ in urut], chunksize=1)}
    out = []
    for k, m, s, tr, kam, guncang, sub in urut:
        b = [(x - 768, y - 512) for x, y in BENTUK[k]]; xs, ys = zip(*b); ks = []
        for t, q in kam: ks.append(dict(t=t, **(j.utuh(b, 0, 1.05 if q == J else 1.24) if q in (J, J2) else j.dekat(b, (q[0] - 768 - min(xs)) / (max(xs) - min(xs)), (q[1] - 512 - min(ys)) / (max(ys) - min(ys)), q[2], 0))))
        keluar = j.periksa(b, ks)
        if keluar: sys.exit(f'{k}: kamera keluar dari panel di detik {keluar}')
        u = j.utuh(b); x = dict(kode=k, mulai=m, selesai=s, unit_per_meter=100, halaman=dict(bentuk=[[round(x, 1), round(y, 1)] for x, y in b], pusat=[u['x'], u['y'], u['lebar']]), kamera=dict(kunci=ks), isi=[dict(g=gambar, tinggi=1024), *isi_panel(H, k, L, *lapis[k], s - m)], subtitle=[dict(mulai=t, id=a, en=c) for t, a, c in sub])
        if tr[0] != 'potong': x['transisi'] = dict(jenis=tr[0], lama=tr[1])
        if guncang: x['momen'] = [dict(t=a, jenis='guncang', kuat=c, lama=d) for a, c, d in guncang]
        out.append(x)
    return out

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); Image.open(f'{D}/halaman-mendekat.png').convert('RGB').save(f'{L}/halaman-mendekat.png')
    out = susun('halaman-mendekat', URUT, L); open(f'{D}/gerak-mendekat.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(len(out), 'panel,', out[0]['mulai'], 'sampai', out[-1]['selesai'])
