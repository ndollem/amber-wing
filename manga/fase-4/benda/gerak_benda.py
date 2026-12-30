"""Panel benda, orang, dan ruangan dari CX untuk misi 4.2 sampai 4.6: garis panel, potongan, dan geraknya. Dipakai gerak.py tiap misi.
B1 sampai B9 = halaman benda-1, C1 sampai C7 = halaman benda-2, G1 sampai G7 = benda-3, J1 sampai J6 = benda-4. g = Benda(C) sesudah semua C.waktu(); lalu H |= {'B1': g.B1('B1'), ...}"""
import importlib.util, os, sys
DB = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{DB}/..', f'{DB}/../../3d']
from campur import *
from perbaiki4 import Kuas
_q = importlib.util.spec_from_file_location('perbaiki_benda', f'{DB}/perbaiki.py'); pbd = importlib.util.module_from_spec(_q); _q.loader.exec_module(pbd); YB, XB = np.mgrid[0:1024, 0:1536]
BENTUK_B = {k: dalam(q, 5) for k, q in {'B1': [(15, 12), (541, 12), (446, 384.5), (15, 384.5)], 'B2': [(557, 12), (1141.5, 12), (1058, 384.5), (462.5, 384.5)], 'B3': [(1158, 12), (1523, 12), (1523, 384.5), (1074, 384.5)], 'B4': [(15, 403), (787, 403), (705.5, 701.5), (15, 701.5)], 'B5': [(803, 403), (1247, 403), (1170, 698), (720, 698)], 'B7': [(15, 718), (562, 718), (490, 1009.4), (15, 1009.4)], 'B8': [(580, 718), (1026, 718), (955, 1009.4), (506, 1009.4)], 'B9': [(1043, 718), (1523, 718), (1523, 1009.4), (973, 1009.4)],
 'C1': [(23.5, 22.6), (730, 22.6), (643, 344), (23.5, 344)], 'C2': [(750, 22.6), (1513, 22.6), (1513, 344), (661, 344)], 'C3': [(23.5, 359), (919.5, 359), (845, 665.6), (23.5, 665.6)], 'C4': [(939, 359), (1513, 359), (1513, 665.6), (866, 665.6)], 'C5': [(23.5, 680.5), (725, 680.5), (656, 1005), (23.5, 1005)], 'C7': [(1004, 680.5), (1513, 680.5), (1513, 1005), (946, 1005)]}.items()} | {'B6': lp.elips(1372, 547.6, 146, 149), 'C6': lp.elips(836.7, 836.7, 129, 139)}
BENTUK_B |= {k: dalam(q, 5) for k, q in {'G1': [(22, 17.5), (1004.5, 18.5), (934, 353), (22, 350)], 'G2': [(1025, 18.5), (1515.5, 18.5), (1515.5, 353), (951.6, 353)], 'G3': [(22, 369), (643.6, 370), (733, 661), (22, 662.5)], 'G4': [(665.6, 370), (1515.5, 369), (1515.5, 658), (750, 658)], 'G5': [(22, 680), (717, 677), (658, 1006), (22, 1007)], 'G7': [(1009.5, 680), (1515.5, 677), (1515.5, 1006), (950, 1005)],
 'J1': [(18.7, 14), (825, 14), (734, 353), (18.7, 353)], 'J2': [(840.6, 14), (1518, 14), (1518, 355), (750, 355)], 'J3': [(18.7, 366), (422, 366), (514, 679.6), (18.7, 690)], 'J4': [(439, 369), (1126.6, 369), (1220, 664), (533, 679.6)], 'J5': [(1145, 369), (1518, 369), (1518, 656), (1240.6, 664)], 'J6': [(18.7, 709.5), (1518, 677), (1518, 1006), (18.7, 1006)]}.items()} | {'G6': lp.elips(836, 838, 131, 142)}
HAL_B = lambda *kode: [(f'benda-{n}', f'{DB}/halaman-benda-{n}-gabungan.png', [k for k in kode if k[0] == h]) for n, h in ((1, 'B'), (2, 'C'), (3, 'G'), (4, 'J')) if any(k[0] == h for k in kode)]
def tetes_(k, L, asli, panel, tepi):
    """tetes hujan di jendela turun sendiri"""
    m = lp.poli(UK, [(153, 44), (166, 44), (170, 92), (150, 92)]) & (asli.astype(int).min(2) > 105) & (YB > 60); m = lp.gemuk(m, 2); w = kotak_(120, 60, 146, 100); return dasar(k, L, isi_bintik(asli, m, w, 8, w), panel, tetes=(asli, m))
def layar_(k, L, asli, panel, tepi):
    """Cermin yang direkam: lima kemiringan, abu-abu, di dalam layar"""
    out = dasar(k, L, asli, panel)
    for i in range(5): q = Image.open(f'{DB}/cermin-r{i}.png'); q.save(f'{L}/{k}-L-r{i}.png'); out[f'r{i}'] = (690 - q.width // 2, 806 - q.height // 2, 690 - q.width // 2 + q.width, 806 - q.height // 2 + q.height)
    return out
def lampu_(k, L, asli, panel, tepi):
    """ruangan yang sama saat lampu mejanya mati: hanya layar yang menyala dingin"""
    f = asli.astype(float); l = f.mean(2); b = f * np.array((.25, .24, .36)) + (6, 4, 12); d = np.hypot((XB - 1062) / 150., (YB - 868) / 90.); g = np.clip(1 - d, 0, 1); g = np.round(g * 7 + ((XB + YB) % 2 - .5) * .8) / 7; g = np.clip(g, 0, 1)[..., None]; b += l[..., None] * np.array((.34, .35, .37)) * g; tudung = lp.poli(UK, [(1140, 822), (1144, 812), (1192, 803), (1190, 816), (1160, 828)]) & (l > 170); b[tudung] = (52, 40, 58); s = lp.poli(UK, pbd.LAYAR9); b[s] = f[s]; return dasar(k, L, asli, panel, gelap=(np.clip(b, 0, 255).astype(np.uint8), panel))
BATU4 = [((1110, 550, 1124, 566), 52), ((1124, 566, 1141, 584), 38), ((1108, 590, 1120, 600), 18), ((1102, 600, 1113, 610), 10)]
def tongkat_(k, L, asli, panel, tepi):
    """tongkat Marsekal satu potongan yang mengetuk lantai; keempat batu kecilnya lapisan sendiri"""
    f = asli.astype(int); m = lp.poli(UK, [(1100, 548), (1130, 545), (1144, 564), (1144, 586), (1122, 612), (1100, 613)]) & (f.sum(2) > 390) & panel; m = lp.gemuk(m, 3) & (XB > 1100); w = kotak_(1150, 545, 1200, 575); c = isi_bintik(asli, lp.gemuk(m, 3) & (YB < 572), w, 10, w); w = kotak_(1146, 580, 1200, 608); q = lp.gemuk(m, 3) & (YB >= 572); c = np.where(q[..., None], isi_bintik(c, q, w, 8, w), c).astype(np.uint8)
    t = potong(asli, [(1021, 358), (1018, 400), (1011, 470), (1003, 480), (1003, 496), (1009, 504), (1002, 616), (1010, 632), (1034, 637), (1060, 634), (1068, 622), (1084, 506), (1096, 502), (1098, 486), (1095, 478), (1104, 420), (1112, 358)], 3, 3) & panel; g_ = lp.gemuk(t, 3) & panel; wd, ln = panel & kotak_(1112, 372, 1150, 540), panel & kotak_(1112, 582, 1160, 606); bw = np.zeros(UK, bool); bw[633:640, 1000:1062] = True; c = isi_bintik(c, g_ & (YB < 572), wd, 14, wd); q = g_ & (YB >= 572) & (YB < 618); c = isi_bintik(c, q, ln, 10, ln); q = g_ & (YB >= 618); c[q] = np.clip(np.array((34, 20, 44)) + ((XB + YB) % 2 * 4)[..., None], 0, 255).astype(np.uint8)[q]; b, n = terus(asli, t, panel, (.10, -1), 26)
    return dasar(k, L, c, panel, **{f'batu{i}': (asli, m & kotak_(*z)) for i, (z, _) in enumerate(BATU4)}, tongkat=(b, n))
TUTUP7 = [(1030, 770), (1040, 700), (1130, 696), (1140, 676), (1516, 676), (1516, 868), (1400, 850), (1370, 802), (1250, 806), (1180, 800)]
def tutup_(k, L, asli, panel, tepi):
    """tutup kaleng dengan tangan sipir satu potongan; meja di baliknya diteruskan"""
    m = lp.poli(UK, TUTUP7) & panel; c = asli.copy(); bk = lp.gemuk(m, 2) & panel & ~np.roll(lp.kurus(m, 1), -16, 0); w = panel & (kotak_(1150, 800, 1240, 822) | kotak_(1410, 862, 1500, 886)) & (asli.astype(int).sum(2) < 170); c = isi_bintik(c, bk, w, 12, w); return dasar(k, L, c, panel, tutup=(asli, m))
def lapangan_(k, L, asli, panel, tepi):
    """kedua pelari dengan bayangannya, lepas dari halaman beton"""
    d = lp.poli(UK, [(26, 654), (30, 640), (160, 592), (164, 530), (224, 528), (226, 560), (242, 566), (244, 512), (288, 512), (288, 580), (250, 600), (176, 634), (120, 620), (50, 656)]) & panel; w = panel & kotak_(60, 500, 420, 655) & ~lp.gemuk(d, 6); r = rendah(asli, w, 24); m = d & (np.abs(cv2.GaussianBlur(asli, (0, 0), .8).astype(int) - r).max(2) > 15); m = lp.nd.binary_fill_holes(lp.nd.binary_closing(m, np.ones((3, 3)))) & d; lab, _ = lp.nd.label(m); u = np.bincount(lab.ravel()); u[0] = 0; m = u[lab] > 60; g_ = lp.gemuk(m, 3) & panel; return dasar(k, L, isi_bintik(asli, g_, w, 16, w), panel, lari=(asli, lp.gemuk(m, 1) & panel))
def sup_(k, L, asli, panel, tepi):
    """riak di permukaan sup merambat ke luar; kentangnya diam"""
    cx, cy, R0 = 834., 828., 94.; r = np.hypot(XB - cx, (YB - cy) * .96); kentang = lp.poli(UK, [(838, 838), (846, 818), (872, 804), (898, 806), (900, 822), (884, 848), (850, 850)]) | lp.poli(UK, [(772, 890), (776, 868), (800, 862), (836, 890), (830, 906), (786, 908)]); m = (r < R0) & ~lp.gemuk(kentang, 3); f = asli.astype(np.float32); w = m & (asli[..., 0] < 215); halus = rendah(asli, w, 12); g_ = np.clip(f - halus, 0, 255); g_[~m] = 0; out = {}
    for i in range(5): s_ = (i + 1) / 6 * 14.; q = np.clip((r - s_) / np.maximum(r, 1), 0, 1); x, y = (cx + (XB - cx) * q).astype(np.float32), (cy + (YB - cy) * q).astype(np.float32); b = np.clip(halus * BUTIR + cv2.remap(g_, x, y, cv2.INTER_NEAREST) * np.clip((R0 - r) / 14, 0, 1)[..., None], 0, 255).astype(np.uint8); out[f'a{i}'] = (b, m)
    return dasar(k, L, asli, panel, **out)
def cole_lari(k, L, asli, panel, tepi):
    """kaki Cole di ambang pintu satu potongan; langit terang di baliknya diteruskan"""
    d = lp.poli(UK, [(626, 62), (650, 58), (714, 50), (714, 130), (716, 200), (712, 290), (664, 290), (648, 230), (640, 288), (598, 290), (598, 204), (632, 190), (628, 130)]); f = asli.astype(int); m = d & ~((f[..., 0] > 236) & (f[..., 1] > 178)); m = lp.nd.binary_fill_holes(lp.nd.binary_closing(m, np.ones((3, 3)))) & d; lab, _ = lp.nd.label(m); u = np.bincount(lab.ravel()); u[0] = 0; m = lab == u.argmax(); g_ = lp.gemuk(m, 3) & lp.poli(UK, [(604, 88), (640, 74), (712, 56), (722, 150), (734, 288), (591, 291), (594, 200)]); w = lp.poli(UK, [(602, 90), (636, 76), (628, 180), (604, 200)]) & (f[..., 0] > 236); return dasar(k, L, isi_bintik(asli, g_, w, 16, w), panel, cole=(asli, m))
KEPING = [(247, 444, 14, 14), (231, 516, 13, 16), (250, 554, 12, 13)]
def abu_(k, L, asli, panel, tepi):
    """tiga keping abu di atas mangkuk jatuh sendiri-sendiri"""
    c, out = asli.copy(), {}
    for i, (x, y, a, b) in enumerate(KEPING): z = kotak_(x - a, y - b, x + a, y + b); m = lp.gemuk(z & (asli.astype(int).sum(2) > 470), 1) & z; w = lp.gemuk(z, 6) & ~z & (asli.astype(int).sum(2) < 470); out[f'f{i}'] = (asli, m); c = isi_bintik(c, lp.gemuk(m, 2), w, 8, w)
    return dasar(k, L, c, panel, **out)
def pintu_(k, L, asli, panel, tepi):
    """daun pintu satu potongan; garis getarnya lapisan sendiri"""
    f = asli.astype(int).sum(2); g = (kotak_(1336, 482, 1360, 518) | kotak_(1338, 536, 1364, 564) | kotak_(1402, 434, 1428, 460)) & (f > 400); g = lp.gemuk(g, 1); w = lp.gemuk(g, 8) & ~lp.gemuk(g, 2) & (f < 400); c = isi_bintik(asli, lp.gemuk(g, 1), w, 6, w); daun = panel & lp.poli(UK, [(1200, 380), (1433, 380), (1433, 646), (1262, 633), (1200, 628)]); celah = panel & (kotak_(1432, 390, 1446, 646) | lp.poli(UK, [(1258, 632), (1446, 644), (1446, 652), (1258, 641)])) & (f > 330); gelap_ = np.clip(c * np.array((.50, .44, .62)) + (8, 3, 10), 0, 255).astype(np.uint8); lantai = panel & (YB > 634 + (XB - 1262) * .066) & (XB < 1446); kaki = np.empty_like(asli); kaki[:] = (78, 44, 62); kaki[(XB + YB) % 2 == 0] = (70, 40, 60)
    return dasar(k, L, c, panel, daun=(c, daun), getar=(asli, g), padam=(gelap_, lp.gemuk(celah, 1) & panel), kaki=(kaki, lp.poli(UK, [(1376, 632), (1398, 632), (1384, 700), (1354, 700)]) | lp.poli(UK, [(1408, 634), (1430, 634), (1420, 700), (1390, 700)])), depan=(c, panel & ~lantai))
KHUSUS_B = {'B6': pintu_, 'G3': lapangan_, 'G6': sup_, 'J1': cole_lari, 'J3': abu_, 'B1': tetes_, 'B8': layar_, 'B9': lampu_, 'C4': tongkat_, 'C7': tutup_}
def potong_b(k, L, asli, panel, tepi): return zona(k, L, KHUSUS_B[k](k, L, asli, panel, tepi) if k in KHUSUS_B else dasar(k, L, asli, panel))
def lipatan(*kode): return {k: BENTUK_B[k] for k in kode}, {k: potong_b for k in kode}
def nyalakan(daftar):
    """kunci terlihat hanya pada selang [(dari, sampai)]"""
    K = [(0, dict(a=int(any(t0 <= 0 for t0, _ in daftar))))]
    for t0, t1 in daftar: K += ([(round(t0 - .002, 3), dict(a=0, lengkung='lurus')), (round(t0, 3), dict(a=1, lengkung='lurus'))] if t0 > 0 else []) + [(round(t1, 3), dict(a=1, lengkung='lurus')), (round(t1 + .002, 3), dict(a=0, lengkung='lurus'))]
    return kt(*K)
class Benda:
    def __init__(s, C): s.A = C.A
    def o(s, k, r, T, f=0., **o): return [(q['t'], dict(r=q['r'], **{n: round(v * q['r'] / max(abs(r), .01), 2) for n, v in o.items()})) for q in AYUN(s.A[k], r, T, f)]
    def K(s, k, q, p, r, T, f=0., **o): return BD(q, p, *s.o(k, r, T, f, **o))
    def kali(s, k, *q): return [*q, (max(s.A[k], q[-1][0] + .1), q[-1][1])]
    def sinar(s, k, x, y, jari, kuat, T, dx=0, warna='#ffc65a'): return CH(x, y, jari, kuat, .1, 0, warna, kunci=kt(*[(round(t, 2), dict(kuat=round(kuat * (1 + .22 * np.sin(t * 6.283 / T + 1)), 3), x=round(x - 768 + dx * np.sin(t * 6.283 / T), 1))) for t in np.arange(0, s.A[k] + T, T / 4)]))
    def B1(s, k): return [bd(s.K(k, [(340, 12), (530, 12), (524, 104), (440, 84), (346, 60)], (450, -40), 1.6, 3.2)), s.sinar(k, 420, 330, 150, .34, 3.2, 26), Lp('tetes', 0, kunci=kt((0, dict(y=-26)), (1.1, dict(y=-22)), (1.5, dict(y=0)), (2.4, dict(y=5)), (3.0, dict(y=44, a=1)), (3.2, dict(y=58, a=0)), (max(s.A[k], 3.3), dict(y=58, a=0))))]
    def B2(s, k): return [bd(BD([(860, 190), (866, 120), (920, 88), (962, 90), (972, 190), (930, 200)], (890, 250), *s.o(k, 2.2, 3.0, y=2.)), s.K(k, [(790, 14), (866, 14), (866, 64), (790, 64)], (828, -10), 2., 3.4)), s.sinar(k, 828, 330, 130, .30, 3.4, 12)]
    def B3(s, k): return [bd(s.K(k, [(1170, 120), (1230, 30), (1300, 16), (1370, 50), (1330, 80), (1230, 100)], (1260, 130), 1.2, 3.6, x=9.)), s.sinar(k, 1400, 190, 130, .30, 3.6, -14)]
    def B4(s, k): return [bd(s.K(k, [(380, 560), (386, 500), (448, 500), (450, 560), (420, 580)], (418, 590), 2., 3.4, y=2.), s.K(k, [(436, 560), (440, 470), (478, 470), (476, 530), (456, 570)], (440, 590), 3.4, 2.1, .5), s.K(k, [(15, 700), (15, 430), (90, 410), (180, 560), (188, 650)], (60, 720), .9, 3.8, 1.), s.K(k, [(612, 640), (640, 480), (770, 430), (740, 600), (640, 660)], (700, 720), .9, 4.2, 2.))]
    def B5(s, k): return [bd(BD([(790, 680), (800, 560), (850, 480), (1000, 480), (1000, 560), (1034, 650), (900, 660)], (1024, 652), *s.kali(k, (0, d0), (.8, d0), (1.5, dict(r=3.2, y=-3)), (2.2, dict(r=3.2, y=-3)), (2.9, dict(r=0)), (4.0, dict(r=0)), (4.6, dict(r=2.4, y=-2)), (5.3, d0))), BD([(975, 668), (1000, 640), (1050, 634), (1066, 664), (1040, 676)], (985, 662), *s.kali(k, (0, d0), (1.0, d0), (1.6, dict(r=-7)), (2.3, dict(r=-6)), (3.0, d0))))]
    def B6(s, k):
        K_ = (.45, .8, 1.15); g = [(0, dict(x=0))]
        for t in K_: g += [(t, dict(x=0, lengkung='lurus')), (t + .03, dict(x=2, lengkung='lurus')), (t + .09, dict(x=-1, lengkung='lurus')), (t + .15, dict(x=0, lengkung='lurus'))]
        return [bd(), Lp('daun', 0, kunci=kt(*g, (max(s.A[k], 1.6), dict(x=0)))), Lp('getar', 0, kunci=nyalakan([(t, t + .2) for t in K_]))]
    def B6b(s, k):
        """Solheim pergi: pintunya tertutup, bayangan kakinya bergeser dari celah cahaya, langkah demi langkah"""
        T_ = s.A[k]; x = lambda t: -190 * max(0, min(1, (t - .35) / (T_ - .75))) - 6 * np.sin(max(0, t - .35) * 2 * np.pi / .5) * (.35 < t < T_ - .3); return [bd(), Lp('kaki', 0, kunci=rapat(T_, .05, x=x, y=lambda t: x(t) * .066)), Lp('padam', 0, kunci=rapat(T_, a=halus((0, .85), (.35, .85), (1.1, 0), (9, 0)))), Lp('depan', 0), Lp('padam', 0, kunci=rapat(T_, a=halus((0, .5), (.35, .5), (1.1, 0), (9, 0))))]
    def B7(s, k): return [bd(s.K(k, [(236, 870), (238, 760), (290, 746), (346, 770), (346, 870), (292, 880)], (292, 900), 1.6, 4.2, y=1.5), s.K(k, [(150, 1000), (180, 900), (400, 900), (430, 1000)], (290, 1030), .4, 4.2, 1.)), s.sinar(k, 292, 862, 150, .26, .9, 0, '#dfe2e8'), J_('debu', n=16, x=292 - 768, y=240, warna='#dcdce4', a=.5)]
    def layar(diri, k, urut, **akhir):
        out = [bd(BD([(850, 972), (858, 938), (920, 900), (990, 868), (985, 950), (910, 985)], (985, 900), *diri.kali(k, (0, dict(r=-3, y=-4)), (.35, dict(r=-3, y=-4)), (.6, dict(r=1.5, y=3)), (.95, d0))))]; T_ = diri.A[k]; g = lambda t: {q: round((1 if q == 's' else 0) + (v - (1 if q == 's' else 0)) * min(1, t / T_) ** 1.4, 3) for q, v in akhir.items()}
        for i in range(5):
            S_ = [(t, urut[j + 1][0] if j + 1 < len(urut) else T_ + 1) for j, (t, n) in enumerate(urut) if n == i]
            if S_: out.append(Lp(f'r{i}', 0, kunci=[{**q, **g(q['t'])} for q in nyalakan(S_)]))
        return out
    def B9(s, k, sel):
        """sel = [(dari, sampai, nyala)]"""
        L_ = [BD([(1140, 906), (1208, 896), (1222, 780), (1258, 790), (1254, 880), (1210, 908)], (1236, 790), *s.kali(k, *[q for a, b, on in sel for q in ((max(0, a - .22), dict(r=0)), (max(.01, a - .02), dict(r=4)), (a + .22, dict(r=0)))])), s.K(k, [(1310, 760), (1330, 736), (1370, 740), (1400, 770), (1470, 860), (1360, 870), (1340, 800)], (1400, 900), .9, 3.4, x=3.)]
        return [bd(*L_), Lp('gelap', 0, badan=L_, kunci=nyalakan([(a, b) for a, b, on in sel if not on]))]
    def C1(s, k): return [bd(BD([(40, 140), (80, 26), (160, 26), (150, 120), (60, 146)], (110, 20), *s.o(k, 7, 1.5)), BD([(136, 146), (186, 48), (250, 70), (200, 150)], (215, 50), *s.o(k, 7, 1.7, .8)), BD([(218, 154), (262, 76), (305, 90), (270, 154)], (285, 78), *s.o(k, 7, 1.4, 1.6)), BD([(298, 154), (320, 92), (364, 104), (340, 156)], (342, 94), *s.o(k, 6, 1.6, 2.4)), BD([(358, 154), (372, 104), (520, 116), (520, 162), (400, 160)], (440, 100), *s.o(k, 1.6, 1.3, 3.)), BD([(306, 232), (310, 204), (510, 152), (512, 180), (400, 220)], (410, 180), *s.o(k, 1.4, 1.5, 1.))), s.sinar(k, 596, 190, 90, .5, .8)]
    def C2(s, k): return [bd(BD([(1236, 250), (1236, 170), (1280, 134), (1320, 170), (1316, 250)], (1278, 256), *s.o(k, 5, .42, y=5.)), BD([(690, 330), (730, 130), (830, 110), (900, 170), (966, 260), (930, 310), (800, 330)], (760, 344), *s.o(k, 2.6, 1.9, x=-4.)), BD([(800, 26), (1500, 26), (1450, 150), (1130, 170), (900, 150)], (1200, 160), *s.o(k, .8, 3.8, y=3.))), s.sinar(k, 1278, 200, 170, .5, .5)]
    def C3(s, k): return [bd(BD([(110, 440), (150, 366), (225, 366), (260, 460), (210, 520), (130, 510)], (190, 540), *s.o(k, 1.6, 3.6, x=4.)), BD([(360, 470), (370, 364), (480, 364), (500, 470), (440, 480)], (430, 520), *s.o(k, 1.2, 4.2, 1., x=4.)), BD([(376, 510), (376, 466), (414, 466), (418, 510)], (396, 516), *s.o(k, 2.4, 3.0)), BD([(780, 470), (784, 370), (860, 370), (880, 460), (840, 500)], (830, 540), *s.o(k, 1.6, 3.9, 2., x=-4.)), BD([(484, 470), (490, 364), (560, 364), (570, 440), (530, 470)], (530, 520), *s.o(k, 1.2, 4.4, 3., x=-3.))), s.sinar(k, 452, 612, 190, .42, .7)]
    def C4(s, k):
        """ketukan yang tidak rata; batu kecil hanya melompat saat tongkatnya jatuh"""
        T_ = s.A[k]; KT = [t for t in (1.0, 2.35, 2.95, 3.4, 4.75) if t < T_ - .2]; r = np.random.default_rng(4); q = [(0, 0.)]
        for t in KT: q += [(t - .34, 0.), (t - .10, -9.5), (t - .07, -9.5), (t, 0.)]
        tg = titik_waktu(*q, (99, 0.)); batu = []
        for i, (_, d) in enumerate(BATU4):
            K = [(0, dict(x=0, y=d, r=0))]; x = 0.
            for n, t in enumerate(KT): h = (20 - 3 * i) * (1 - .12 * (n % 3)); x1 = x + (2 + i) * (1 if (n + i) % 2 else -1); K += [(round(t + u * .42, 3), dict(x=round(x + (x1 - x) * u, 1), y=round(d - 4 * h * u * (1 - u), 1), r=round(60 * u * (-1) ** i, 1), lengkung='lurus')) for u in (0, .2, .4, .5, .6, .8, 1)] + [(round(t + .43, 3), dict(x=round(x1, 1), y=d, r=0, lengkung='lurus'))]; x = x1
            batu.append(Lp(f'batu{i}', 0, kunci=kt(*K, (T_ + .2, dict(x=round(x, 1), y=d, r=0)))))
        return [bd(BD([(1246, 540), (1250, 420), (1300, 416), (1316, 540), (1290, 580)], (1286, 585), *s.o(k, 1.1, .9, x=1.5)), BD([(1314, 560), (1316, 430), (1362, 430), (1364, 560)], (1340, 580), *s.o(k, 1.4, .9, 1.5, x=1.5)), BD([(1366, 540), (1372, 416), (1424, 416), (1436, 540), (1400, 580)], (1400, 585), *s.o(k, 1.1, .9, 3., x=1.5))), *batu, Lp('tongkat', 0, kunci=rapat(T_, .035, y=tg, x=lambda t: .5 * np.sin(t * 41)))]
    def C5(s, k): return [bd(BD([(296, 850), (310, 760), (350, 735), (412, 770), (414, 850), (350, 870)], (355, 890), *s.o(k, 1.5, 3.8, y=2.)), BD([(456, 780), (470, 690), (530, 690), (640, 900), (640, 990), (500, 960)], (560, 690), *s.o(k, .8, 4.4, 1., x=4.))), s.sinar(k, 198, 716, 120, .32, 2.6)]
    def C6(s, k): return [bd(BD([(780, 962), (800, 900), (826, 880), (854, 896), (830, 920), (804, 962)], (800, 980), *s.kali(k, (0, dict(x=-22, y=20)), (.9, dict(x=-22, y=20)), (1.8, d0), (2.3, d0), (2.6, dict(r=9)), (3.0, dict(r=9))))), s.sinar(k, 850, 800, 90, .3, 1.8), J_('debu', n=18, x=800 - 768, y=330, warna='#ffe2a0', a=.8)]
    def C7(s, k): return [bd(), Lp('tutup', 0, kunci=kt(*s.kali(k, (0, dict(x=3, y=-13)), (1.2, dict(x=3, y=-14)), (2.3, dict(x=0, y=2)), (2.5, dict(x=0, y=0)))))]
    def abu(s, n=60, a=.7): return J_('debu', n=n, warna='#cdbfb8', a=a)
    def G1(s, k): return [bd(BD([(120, 60), (160, 26), (300, 26), (310, 150), (280, 290), (180, 346), (118, 346)], (230, 200), *s.o(k, 2.2, .62, y=7.)), BD([(320, 200), (350, 86), (452, 86), (440, 230), (420, 334), (346, 300)], (392, 210), *s.o(k, 2.4, .58, 1.4, y=6.)), BD([(476, 200), (500, 160), (600, 180), (642, 316), (590, 330), (460, 346), (456, 300)], (540, 260), *s.o(k, 2., 1.2, x=5., y=-2.)), BD([(570, 70), (690, 100), (700, 150), (670, 240), (600, 210)], (640, 160), *s.o(k, 2.4, 1.1, 1., x=6.)), BD([(644, 66), (672, 40), (706, 46), (700, 90), (676, 100)], (675, 70), *s.o(k, 13, 1.5, y=-9.))), s.sinar(k, 862, 60, 90, .4, .5)]
    def G2(s, k): return [bd(BD([(1130, 302), (1134, 288), (1236, 252), (1262, 252), (1262, 276), (1160, 304)], (1250, 264), *s.o(k, 1.8, .24))), s.sinar(k, 1196, 190, 150, .34, 1.3)]
    def G3(s, k): T_ = s.A[k]; return [bd(), Lp('lari', 0, piv=(230, 590), kunci=kt(*[(round(t, 2), dict(x=round(-34 + 128 * t / T_, 1), y=round(16 - 46 * t / T_ - 3.4 * abs(np.sin(t * 9)), 1), s=round(1.06 - .20 * t / T_, 3), lengkung='lurus')) for t in np.arange(0, T_ + .1, .09)])), s.sinar(k, 382, 430, 90, .3, 2.)]
    def G4(s, k): return [bd(BD([(1276, 470), (1300, 440), (1400, 400), (1514, 380), (1514, 610), (1420, 580), (1310, 540)], (1500, 480), *s.kali(k, (0, dict(r=-3, x=-12, y=6)), (.7, dict(r=-3, x=-12, y=6)), (1.6, dict(r=1, x=4, y=-2)), (2.2, d0))), BD([(1190, 520), (1260, 480), (1292, 500), (1290, 600), (1230, 616)], (1130, 570), *s.o(k, 1.7, 1.7)))]
    def G5(s, k): return [bd(BD([(540, 900), (548, 836), (590, 824), (604, 860), (598, 912), (560, 912)], (570, 780), *s.o(k, 6, 1.5)), BD([(604, 906), (608, 830), (644, 820), (660, 860), (650, 922), (612, 922)], (628, 776), *s.o(k, 6, 1.5, 3.1)), BD([(150, 996), (158, 940), (200, 918), (280, 920), (306, 960), (300, 1000)], (230, 1006), *s.o(k, .7, 3.2, y=-2.6)), BD([(340, 830), (346, 770), (400, 756), (430, 790), (424, 920), (356, 920)], (390, 960), *s.o(k, .8, .5, y=-3.)))]
    def G6(s, k): return [bd(), *[Lp(f'a{i - 1}', 0, kunci=nyalakan([(t0, t1) for t0, t1 in nyala(i, urutan(6, False), 11, s.A[k])]) if any(True for _ in nyala(i, urutan(6, False), 11, s.A[k])) else kt((0, dict(a=0)))) for i in range(1, 6)]]
    def G7(s, k): return [bd(BD([(1206, 884), (1212, 780), (1240, 690), (1300, 690), (1306, 800), (1250, 880)], (1228, 892), *s.o(k, 4, 3.0)), BD([(1012, 852), (1016, 806), (1046, 796), (1076, 822), (1074, 856)], (1044, 858), *s.o(k, 4, .5, y=3.))), s.sinar(k, 1044, 836, 70, .5, .55), s.sinar(k, 1440, 760, 120, .22, 4.)]
    def J1(s, k): return [bd(BD([(52, 300), (52, 40), (250, 40), (310, 150), (346, 296), (326, 326), (96, 310)], (300, 326), *s.kali(k, (0, dict(r=-3, y=-6)), (.25, dict(r=-3, y=-6)), (.62, dict(r=1.4, y=2)), (.78, dict(r=1, y=-3)), (.95, d0))), BD([(510, 290), (532, 60), (606, 80), (590, 292)], (596, 190), *s.kali(k, (0, dict(r=1.4)), (.5, dict(r=-1.2)), (1.1, dict(r=.8)), (1.7, d0)))), Lp('cole', 0, piv=(676, 60), kunci=kt(*[(round(t, 2), dict(x=round(9 * min(1, t / 2.6), 1), y=0, s=round(1 - .10 * min(1, t / 2.6) - .012 * abs(np.sin(t * 8)), 3), r=round(1.6 * np.sin(t * 8), 2), lengkung='lurus')) for t in np.arange(0, s.A[k] + .1, .1)])), s.sinar(k, 350, 190, 80, .4, .5), J_('debu', n=30, x=320 - 768, y=-200, warna='#ffe2b0', a=.8)]
    def J2(s, k): G_ = [(1008, 1072), (1074, 1128), (1132, 1180), (1184, 1238), (1242, 1328)]; return [bd(*[BD([(a, 134), (b, 128), (b, 184), (a, 196)], ((a + b) / 2, 200), *s.o(k, 1.6, .52, i * 1.4, y=-4.5)) for i, (a, b) in enumerate(G_)], BD([(1334, 70), (1332, 28), (1470, 40), (1470, 74), (1380, 76)], (1330, 50), *s.o(k, 4, 1.1))), J_('debu', n=30, x=1160 - 768, y=-330, warna='#ffe8c0', a=.7)]
    def J3(s, k): return [bd(), *[Lp(f'f{i}', 0, kunci=kt(*[q for j in range(int(s.A[k] / T) + 1) for q in ((round(j * T + f, 2), dict(a=0, x=-6, y=-58, r=0, lengkung='lurus')), (round(j * T + f + .25, 2), dict(a=1, x=-3, y=-44, r=20)), (round(j * T + f + T * .5, 2), dict(a=1, x=5, y=-10, r=-20)), (round(j * T + f + T * .85, 2), dict(a=1, x=0, y=e, r=10)), (round(j * T + f + T * .97, 2), dict(a=0, x=0, y=e, r=10)))])) for i, (T, f, e) in enumerate(((3.4, 0., 120), (3.0, .9, 70), (3.8, 1.7, 40)))], s.abu(36, .6)]
    def J4(s, k): return [bd(BD([(706, 640), (708, 540), (740, 494), (820, 494), (836, 560), (836, 640)], (770, 650), *s.o(k, 1.2, .8, y=-2.4)), BD([(876, 530), (880, 470), (940, 470), (944, 530), (910, 540)], (910, 540), *s.kali(k, (0, dict(y=-2)), (.8, dict(y=-2)), (2.2, dict(y=5, r=-2)), (3.4, dict(y=5, r=-2))))), s.abu()]
    def J5(s, k): return [bd(BD([(1250, 536), (1262, 490), (1370, 430), (1400, 380), (1424, 384), (1400, 460), (1290, 510)], (1264, 536), *s.o(k, 4, 1.4))), s.abu(40)]
    def J6(s, k): return [bd(BD([(650, 984), (650, 890), (760, 890), (770, 984)], (710, 990), *s.o(k, .5, 4.2)), BD([(770, 984), (774, 890), (896, 890), (896, 984)], (830, 990), *s.o(k, .5, 3.7, 1.))), CH(760, 770, 260, .30, .1, 0, '#ffc98a', kunci=kt((0, dict(kuat=.12)), (max(1., s.A[k] - .5), dict(kuat=.42)))), s.abu(50, .5)]
def ayun_layar(t0, *arah, d=.13):
    """0 lalu ke tiap arah (4 = kiri, 0 = kanan) dan kembali ke tengah"""
    out, t, n = [(0, 2)], t0, 2
    for a in (*arah, 2):
        while n != a: n += 1 if a > n else -1; out.append((round(t, 2), n)); t += d
        t += .30
    return out
