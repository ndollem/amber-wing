#!/usr/bin/env python3
"""Gerak cutscene misi 4.3 "Cermin", cara campuran. Pakai: python3 manga/fase-4/4.3/gerak.py <folder bingkai g43> -> gerak-buka.json dan gerak-tutup.json
T = panel dari model 3D (manga/3d/bingkai43.py), D dan E = halaman tokoh CX (halaman-dekat-N-gabungan.png dari perbaiki.py). Ruangan Marsekal (T7 sampai TA) masih 3D sampai gambar benda-1 dari CX datang."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../3d'))
from campur import *
LETAK = halaman_baris((16, 456, ('padang', 1)), (478, 1004, ('riak', 1), ('titik', 1.1)), (16, 500, ('sama', 1), ('hadap', 1)), (520, 1004, ('goyang', 1.15), ('bawah', 1))) | halaman_baris((16, 500, ('marsekal', 1.2), ('layar', 1)), (520, 1004, ('lampu', 1.6), ('gagang', 1)))
KODE = dict(T0='padang', T1='riak', T2='titik', T3='sama', T4='hadap', T5='goyang', T6='bawah', T7='marsekal', T8='layar', T9='lampu', TA='gagang'); HAL3 = {'3d-1': ('T0', 'T1', 'T2'), '3d-2': ('T3', 'T4', 'T5', 'T6'), '3d-3': ('T7', 'T8', 'T9', 'TA')}
R5 = tuple(f'+r{i}' for i in range(5)); SUSUN3 = dict(titik=('langit', *[f'+air{i}' for i in range(1, 6)], '+kapal'), padang=('langit', 'pantul', 'jet'), sama=('langit', 'cermin', 'alap'), hadap=('langit', 'alap', 'cermin'), goyang=('langit', *R5[:4], 'r4'), bawah=('langit', *[f'+air{i}' for i in range(1, 6)], *R5[:4], 'r4'), lampu=('terang0', *[f'+terang{i}' for i in range(1, 4)], *[f'+gelap{i}' for i in range(4)]))
# ---------- panel CX: garisnya, dan potongan yang digambar di sini ----------
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from perbaiki4 import Kuas
_q = importlib.util.spec_from_file_location('perbaiki43', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'perbaiki.py')); pb = importlib.util.module_from_spec(_q); _q.loader.exec_module(pb)
bibir = buat_bibir(Kuas); YY_, XX_ = np.mgrid[0:1024, 0:1536]
BENTUK = {k: dalam(q, 5) for k, q in {'D1': [(15.6, 14), (607, 14), (525, 341), (15.6, 341)], 'D2': [(625, 14), (1130.5, 14), (1053, 341), (539, 341)], 'D3': [(1148.5, 14), (1520, 14), (1520, 341), (1068, 341)], 'D4': [(15.6, 354.7), (676.5, 354.7), (594.5, 658.6), (15.6, 658.6)], 'D5': [(695, 354.7), (1520, 354.7), (1520, 658.6), (611, 658.6)], 'D6': [(15.6, 672), (583.6, 672), (504, 1007.8), (15.6, 1007.8)], 'D7': [(600, 672), (929, 672), (868.7, 1007.8), (519.5, 1007.8)], 'D8': [(946, 672), (1520, 672), (1520, 1007.8), (883, 1007.8)],
 'E2': [(361.7, 18), (1117, 18), (1033.6, 379.7), (272, 364)], 'E3': [(1138, 18), (1514, 18), (1514, 390.6), (1047, 379.7)], 'E4': [(22, 369.5), (594.5, 387.5), (682.8, 713), (22, 713)], 'E5': [(611, 385), (945, 394.5), (1039, 713), (698.4, 713)], 'E6': [(961, 394.5), (1514, 406), (1514, 713), (1054.7, 713)], 'E7': [(22, 726.5), (815.6, 726.5), (746, 1008), (22, 1008)], 'E8': [(833.6, 726.5), (1514, 726.5), (1514, 1008), (765.6, 1008)]}.items()} | {'E1': lp.elips(164, 192, 130, 133)}
GG = (250, 226, 204)
def bayu_tenang(k, L, asli, panel, tepi):
    z = [(256, 520), (262, 508), (280, 502), (316, 501), (340, 511), (342, 518), (312, 530), (284, 540), (264, 541)]; kulit = (348, 500, 380, 530)
    return dasar(k, L, asli, panel, diam=bibir(asli, z, kulit, ([(267, 527), (286, 517), (312, 513), (336, 517)], NAVY, 2.6), ([(284, 534), (300, 529)], (170, 86, 62), 1.8)), buka=bibir(asli, z, kulit, isi=[([(262, 526), (270, 511), (300, 505), (330, 509), (339, 517), (322, 532), (292, 543), (270, 543)], (44, 18, 40)), ([(266, 522), (272, 512), (300, 506), (330, 510), (337, 516), (306, 514), (282, 519)], GG), ([(280, 538), (304, 530), (318, 531), (296, 542)], (180, 78, 66))]))
def bayu_teriak(k, L, asli, panel, tepi):
    z = [(312, 756), (314, 748), (326, 747), (338, 751), (338, 762), (334, 771), (316, 770)]; kulit = (300, 756, 312, 768)
    return dasar(k, L, asli, panel, diam=bibir(asli, z, kulit, ([(316, 762), (324, 759), (335, 761)], NAVY, 2.2), s=4), antara=bibir(asli, z, kulit, isi=[([(315, 760), (320, 754), (330, 754), (336, 758), (333, 766), (319, 766)], (44, 18, 40)), ([(317, 758), (321, 755), (330, 755), (335, 758), (326, 758)], GG)], s=4))
def mateo_sedih(k, L, asli, panel, tepi):
    z = [(1141, 860), (1150, 850), (1176, 842), (1192, 840), (1194, 850), (1180, 860), (1150, 866)]; kulit = (1104, 850, 1126, 872)
    return dasar(k, L, asli, panel, diam=bibir(asli, z, kulit, ([(1147, 857), (1166, 853), (1189, 847)], NAVY, 2.4)), buka=bibir(asli, z, kulit, isi=[([(1144, 859), (1152, 850), (1176, 843), (1192, 842), (1191, 854), (1176, 865), (1152, 869)], (46, 18, 36)), ([(1150, 853), (1176, 845), (1190, 844), (1186, 849), (1160, 856)], GG)]), tetes=(asli, kotak_(1099, 808, 1108, 832) & (asli.astype(int).min(2) > 150)))
def solheim_tanya(k, L, asli, panel, tepi):
    z = [(1311, 459), (1314, 454), (1326, 454), (1330, 459), (1326, 466), (1314, 466)]; kulit = (1306, 464, 1312, 470)
    return dasar(k, L, asli, panel, diam=bibir(asli, z, kulit, ([(1314, 460), (1320, 459.4), (1327, 460)], (90, 40, 46), 1.8), s=3), antara=bibir(asli, z, kulit, isi=[([(1314, 459), (1320, 457), (1327, 459), (1324, 463), (1317, 463)], (60, 24, 40))], s=3))
def redup(a, m, k, warna=(.62, .56, .74)): b = a.copy(); u = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3)[..., None] * k; return np.clip(b * (1 - u) + b * np.array(warna) * u, 0, 255).astype(np.uint8)
def lampu_dash(k, L, asli, panel, tepi):
    """lampu peringatan padam saat jari menekan tombolnya"""
    q = lp.poli(UK, lp.elips(1226, 95, 34, 40)); b = asli.copy(); f = asli.astype(int); l = f.mean(2); m = q & (f[..., 0] > f[..., 2] + 34) & (l > 40); b[m] = np.stack([np.interp(l, [30, 110, 180, 240], v) for v in ((36, 66, 92, 118), (24, 44, 58, 74), (42, 56, 58, 62))], -1).astype(np.uint8)[m]; return dasar(k, L, asli, panel, mati=(b, lp.gemuk(m, 1)))
def sakelar(k, L, asli, panel, tepi):
    """sebelum ditekan: lampu mejanya belum menyala"""
    l = asli.astype(float).mean(2); b = np.clip(asli * np.array((.40, .36, .52)) + (4, 2, 10), 0, 255); tudung = lp.poli(UK, [(1334, 96), (1360, 78), (1514, 56), (1514, 122), (1440, 122), (1370, 112)]) & (l > 190); b[tudung] = (74, 56, 70); return dasar(k, L, asli, panel, gelap=(b.astype(np.uint8), panel))
def layar_tutup(k, L, asli, panel, tepi):
    """cahaya layar hilang dari wajahnya begitu ditutup"""
    b = np.clip(asli * np.array((.66, .60, .76)) + (2, 0, 6), 0, 255).astype(np.uint8); g = lp.poli(UK, [(286, 962), (300, 950), (400, 932), (520, 910), (560, 906), (560, 922), (420, 944), (290, 976)]) & (asli.astype(int).min(2) > 130); b[g] = (70, 54, 76); return dasar(k, L, asli, panel, gelap=(b, panel))
CAP = [(985, 800), (1000, 770), (1060, 726), (1240, 726), (1292, 780), (1290, 830), (1262, 878), (1244, 880), (1236, 900), (1300, 906), (1314, 912), (1314, 968), (1048, 968), (1048, 912), (1090, 900), (1030, 890), (984, 850)]
def cap(k, L, asli, panel, tepi):
    """tangan dan capnya satu potongan; tintanya baru ada sesudah ditekan"""
    f = asli.astype(int); m = lp.poli(UK, CAP) & panel; tinta = kotak_(1020, 966, 1345, 988) & panel & ((f[..., 0] > f[..., 1] + 60) & (f[..., 1] < 80)); tinta = lp.gemuk(tinta, 2) & (YY_ > 970); g_ = (lp.gemuk(m, 2) & (YY_ > 936) | tinta | kotak_(1024, 962, 1340, 986)) & panel; w = kotak_(1040, 989, 1320, 1003) & panel; b = isi_bintik(asli, g_, w, 10, w); buka = lp.gemuk(m, 2) & ~np.roll(lp.kurus(m, 1), -16, 0) & panel & (YY_ < 912); wd = kotak_(1300, 780, 1420, 880) & panel; ka, ki = buka & (XX_ > 1222), buka & (XX_ < 1130)
    b = np.where(ka[..., None], isi_bintik(b, ka, wd, 14, wd), b).astype(np.uint8); b[ki] = np.median(asli[880:900, 1040:1050].reshape(-1, 3), 0); return dasar(k, L, b, panel, tinta=(asli, lp.gemuk(tinta, 1) & panel), cap=(asli, m))
def tetes(k, L, asli, panel, tepi):
    """air mata Bayu: jalurnya tetap, butirnya jatuh"""
    f = asli.astype(int); m = lp.poli(UK, [(100, 124), (118, 124), (116, 196), (100, 196)]) & (f.min(2) > 160); n = kotak_(98, 206, 114, 236) & (f.min(2) > 150); m, n = lp.gemuk(m, 2), lp.gemuk(n, 2); w = kotak_(120, 130, 150, 230); c = isi_bintik(asli, n, w, 8, w); return dasar(k, L, c, panel, butir=(asli, n))
def berhadapan(k, L, asli, panel, tepi):
    """pilot Cermin, telapak tangannya, dan awan di kaca: tiga lapisan tembus pandang di atas kaca yang utuh"""
    r, badan, b, h, t, awan, hw = pb.cermin5(); out = dasar(k, L, r, panel)
    for n, w, m, al in (('pilot', badan, b, pb.AP), ('tangan', h, t, pb.AT), ('awan', hw, awan, pb.AA)): m = m & panel; ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; Image.fromarray(np.dstack([w, (m * al * 255).astype(np.uint8)])[y0:y1, x0:x1]).save(f'{L}/{k}-L-{n}.png'); out[n] = tuple(int(v) for v in (x0, y0, x1, y1))
    return out
KHUSUS = {'D5': berhadapan, 'D3': lampu_dash, 'D4': bayu_tenang, 'D6': bayu_teriak, 'D8': mateo_sedih, 'E1': tetes, 'E3': sakelar, 'E6': solheim_tanya, 'E7': layar_tutup, 'E8': cap}
def utuh_(k, L, asli, panel, tepi): return dasar(k, L, asli, panel)
def dengan_zona(k, L, asli, panel, tepi): return zona(k, L, KHUSUS.get(k, utuh_)(k, L, asli, panel, tepi))
C = Campur(__file__, LETAK, KODE, HAL3, SUSUN3, {'D': 'dekat-1', 'E': 'dekat-2'}, BENTUK, {k: dengan_zona for k in BENTUK}); B, E = C.baris_vo('pembuka'), C.baris_vo('penutup'); M_, N_ = lambda n: B[n]['mulai'], lambda n: E[n]['mulai']
BUKA = [('T1', 0, ('gelap', 1.2), DM, [0]), ('T0', M_(1) - .4, PT, [(0, (768, 236, 620)), (1, (768, 236, 760))], [1]), ('T0b', M_(2) - .3, PT, [(0, (768, 230, 700)), (1, (770, 236, 540))], [2]), ('D1', 12.6, PT, MJ, []), ('T2', M_(3) - .4, PT, MJ, [3]), ('T2b', 18.9, PT, [(0, (986, 780, 360)), (1, (988, 784, 250))], []), ('T3', M_(4) - .4, PT, MJ, [4]), ('T3b', M_(5) - .3, PT, [(0, (300, 220, 420)), (1, (306, 214, 360))], [5]),
 ('D2', M_(6) - .4, PT, MJ, [6, 7]), ('D3', 30.75, PT, MJ, []), ('D4', M_(8) - .35, PT, MJ, [8])]
TUTUP = [('T4', 0, ('gelap', .9), MJ, [0]), ('D5', 2.7, PT, MJ, []), ('D5b', N_(1) - .35, PT, [(0, 1.0), (1, (1215, 452, 420))], [1]), ('D5c', N_(2) - .35, PT, [(0, 1.0), (1, 1.0)], [2]), ('T5', N_(3) - .4, PT, DM, [3]), ('T6', 16.2, PT, DM, []), ('D6', N_(4) - .5, PT, MJ, [4]), ('D6b', N_(5) - .3, PT, DM, [5]), ('D8', N_(6) - .4, PT, MJ, [6]), ('D8b', N_(7) - .3, PT, DM, [7]), ('D7', 39.35, PT, MJ, []), ('E2', 41.5, PT, MJ, [8]), ('E1', 43.3, PT, MJ, []),
 ('T7', N_(9) - .5, PT, MJ, [9, 10]), ('T8', N_(11) - .45, PT, MJ, [11, 12]), ('E3', N_(13) - .3, PT, MJ, [13]), ('T9', N_(14) - .35, PT, DM, [14]), ('E4', N_(15) - .5, PT, MJ, [15]), ('TA', N_(16) - .5, PT, MJ, [16]), ('E5', 74.8, PT, MJ, []), ('E7', 77.5, PT, MJ, []), ('E6', N_(17) - .4, PT, MJ, [17]), ('E5b', N_(18) - .35, PT, DM, [18]), ('E6b', N_(19) - .4, PT, [(0, 1.0), (1, 1.0)], [19]), ('E8', N_(20) - .45, PT, MJ, [20]), ('E8b', N_(21) - .35, PT, [(0, 1.0), (1, (1150, 890, 420))], [21])]
C.waktu(BUKA, 38.2, 'pembuka', 'buka'); C.waktu(TUTUP, 102.6, 'penutup', 'tutup'); A = C.A
def nyalakan(n, daftar):
    """lapisan n terlihat hanya pada selang [(dari, sampai)]"""
    K = [(0, dict(a=int(any(t0 <= 0 for t0, _ in daftar))))]
    for t0, t1 in daftar: K += ([(round(t0 - .002, 3), dict(a=0, lengkung='lurus')), (round(t0, 3), dict(a=1, lengkung='lurus'))] if t0 > 0 else []) + [(round(t1, 3), dict(a=1, lengkung='lurus')), (round(t1 + .002, 3), dict(a=0, lengkung='lurus'))]
    return K
def guling(k, urut, **akhir):
    """bingkai guling sesuai urutan [(detik, nomor)]; akhir = geser dan skala sampai ujung bidikan"""
    out = [];
    for i in range(5):
        S_ = [(t, urut[j + 1][0] if j + 1 < len(urut) else A[k] + 1) for j, (t, n) in enumerate(urut) if n == i]
        if S_: K = nyalakan(f'r{i}', S_); g = lambda t: {q: round((1 if q == 's' else 0) + (v - (1 if q == 's' else 0)) * min(1, t / A[k]) ** 1.5, 3) for q, v in akhir.items()}; out.append(Lp(f'r{i}', 0, kunci=kt(*[(t, {**d, **g(t)}) for t, d in K])))
    return out
def ayun(t0, *arah, d=.13):
    """0 lalu ke tiap arah (4 = kiri, 0 = kanan) dan kembali ke tengah"""
    out, t, n = [(0, 2)], t0, 2
    for a in (*arah, 2):
        while n != a: n += 1 if a > n else -1; out.append((round(t, 2), n)); t += d
        t += .36
    return out
def nyala_mati():
    """nyala, mati, nyala, mati, nyala"""
    t0 = N_(14) - .35; P_ = [0, 1.1, 2.15, 3.15, 4.2]; out = [bd()]; lama = A['T9']; sel = [(P_[i], P_[i + 1] if i + 1 < 5 else lama + .1, i % 2 == 0) for i in range(5)]; urut = [0, 1, 2, 3, 2, 1]
    for nama in ('terang', 'gelap'):
        for i in range(4):
            D_ = [(max(a, t), min(b, t + .25)) for a, b, on in sel if on == (nama == 'terang') for j in range(int(lama * 4) + 2) for t in (j * .25,) if urut[j % 6] == i and min(b, t + .25) > max(a, t)]
            if (nama, i) != ('terang', 0) and D_: out.append(Lp(f'{nama}{i}', 0, kunci=kt(*nyalakan('', D_))))
    return out
ombak = lambda k: [Lp(n, 0, kunci=kt(*nyalakan('', [(t0, t1) for t0, t1 in nyala(i, urutan(6, False), 6, A[k])]))) for i, n in ((i, f'air{i}') for i in range(1, 6))]
mengambang = lambda k, n, T, y, dx=0., f=0., r=.4: Lp(n, 0, kunci=kt(*[(round(i * T / 2, 2), dict(x=round(dx * i * T / 2 / A[k], 1), y=y * (-1) ** i, r=r * (-1) ** i)) for i in range(int(A[k] / T * 2) + 2)]))
def padang_(k, x0, x1): return [Lt(mundur=S0, kunci=C.geser(k, -10, 10)), Lp('pantul', 0, kunci=kt((0, dict(x=x0, y=138)), (A[k], dict(x=x1, y=138, lengkung='lurus')))), Lp('jet', 0, kunci=kt((0, dict(x=x0, y=0)), (A[k], dict(x=x1, y=0, lengkung='lurus'))))]
def titik_(k, s0, s1):
    """satu titik di cakrawala yang tumbuh menjadi kapal ramping"""
    return [bd(), *ombak(k), Lp('kapal', 0, piv=(1148, 578), kunci=kt(*[(round(A[k] * u, 2), dict(x=-160, y=round(228 - 26 * (s0 + (s1 - s0) * u ** 2), 1), s=round(s0 + (s1 - s0) * u ** 2, 3))) for u in np.linspace(0, 1, 9)]))]
H = {'T1': C.bingkai('T1', 7, False), 'T0': [Lt(mundur=S0, kunci=C.geser('T0', -10, 10))], 'T0b': padang_('T0b', -70, 30), 'T2': titik_("T2", .08, .14), 'T2b': titik_('T2b', .16, .62),
 'T3': [Lt(mundur=S0, kunci=C.geser('T3', -16, 16)), mengambang('T3', 'cermin', 1.7, 4, 14), mengambang('T3', 'alap', 1.7, 4, 14)], 'T3b': [Lt(mundur=S0, kunci=C.geser('T3b', -6, 6)), mengambang('T3b', 'cermin', 1.7, 3, 6), mengambang('T3b', 'alap', 1.7, 3, 6)],
 'T4': [Lt(mundur=S0, kunci=C.geser('T4', 30, -30)), mengambang('T4', 'alap', 1.5, 3, 5), mengambang('T4', 'cermin', 1.5, -3, 5, r=-.4)], 'T5': [bd(), *guling('T5', ayun(N_(3) + 1.75 - C.A['T5'] * 0 - (N_(3) - .4), 4, 0, 4), s=.62, y=-60)], 'T6': [bd(), *ombak('T6'), *guling('T6', ayun(.5, 4, 0, 4), s=.7, y=40)],
 'T7': C.bingkai('T7', 5), 'T8': C.bingkai('T8', 5, False), 'T9': nyala_mati(), 'TA': [bd(), *[Lp(f'b{i}', 0, kunci=kt(*nyalakan('', D_))) for i, D_ in ((1, [(.5, .58), (.85, .93), (1.2, 1.28)]), (2, [(.58, .66), (.93, 1.01), (1.28, 1.36)]), (3, [(.66, .74), (1.01, 1.09), (1.36, 1.44)]))]]}
# jet datang dari sisi: letak tiap jet di panel 'sama'
def pindah(isi, n, x, y, s=1.): return [(m, {**o, 'kunci': [{**q, 'x': q.get('x', 0) + x, 'y': q.get('y', 0) + y, 's': s} for q in o['kunci']]}) if m == n else (m, o) for m, o in isi]
for k in ('T3', 'T3b'): H[k] = pindah(pindah(H[k], 'cermin', -118, -58), 'alap', 96, 74)
# ---------- gerak panel CX ----------
def ombak_(k, r, T, fase=0., **o): return [(q['t'], dict(r=q['r'], **{n: round(v * q['r'] / max(abs(r), .01), 2) for n, v in o.items()})) for q in AYUN(A[k], r, T, fase)]
def KEP(k, q, p, r=1.2, T=2.8, f=0., **o): return BD(q, p, *ombak_(k, r, T, f, **o))
def kali(k, *q): return [*q, (max(A[k], q[-1][0] + .1), q[-1][1])]
def muncul(k, n, *q): return Lp(n, 0, kunci=kt(*[(t, dict(a=v)) for t, v in q], (max(A[k], q[-1][0] + .1), dict(a=q[-1][1]))))
def bicara(k, bagian, n, badan):
    """mulut yang tergambar setengah terbuka: 'diam' saat hening, 'buka' saat suaranya kuat"""
    u = C.alat[bagian].ucap(k, n); T_ = np.arange(0, A[k], .17); kuat = [t for i, t in enumerate(T_) if i % 3 == 1]; W = C.baris_vo(bagian)[n]; m0 = C.alat[bagian].mulai[k]; K = [(0, dict(a=0))]
    for t in kuat:
        if W['mulai'] - m0 < t < W['selesai'] - m0 - .2: K += [(round(t - .004, 3), dict(a=0, lengkung='lurus')), (round(t, 3), dict(a=1, lengkung='lurus')), (round(t + .15, 3), dict(a=1, lengkung='lurus')), (round(t + .154, 3), dict(a=0, lengkung='lurus'))]
    return [Lp('buka', 0, badan=list(badan), kunci=kt(*K, (A[k] + .2, dict(a=0)))), Lp('diam', 0, badan=list(badan), kunci=u[0])]
K4 = [(170, 420), (200, 366), (420, 362), (510, 430), (480, 560), (330, 600), (200, 590)]; K6 = [(248, 730), (262, 694), (330, 690), (372, 730), (352, 800), (270, 800)]; K8 = [(1000, 800), (1020, 700), (1140, 676), (1206, 760), (1216, 870), (1150, 900), (1050, 870)]
def hadap5(k):
    """Bayu bernapas; di atasnya pilot itu melambai pelan, lalu telapaknya menempel di kaca dan diam"""
    T_ = A[k]; diam_ = [(0, dict(r=0, s=1.0)), (T_ + .1, dict(r=0, s=1.0))]; lambai = [(0, dict(r=-7, s=.95)), (.7, dict(r=6, s=.95)), (1.4, dict(r=-6, s=.95)), (2.1, dict(r=4, s=.96)), (2.8, dict(r=0, s=.97)), (3.2, dict(r=0, s=1.02)), (3.4, dict(r=0, s=1.0)), (max(T_, 3.5), dict(r=0, s=1.0))]
    return [bd(KEP(k, [(730, 560), (750, 470), (820, 466), (930, 500), (968, 590), (900, 620), (760, 610)], (830, 650), .9, 3.0)), Lp('pilot', 0, kunci=kt(*[(q['t'], dict(x=q['r'], y=round(-q['r'] * .5, 2))) for q in AYUN(T_, 1.6, 3.6)])), Lp('tangan', 0, piv=(1350, 505), kunci=kt(*(lambai if k == 'D5b' else diam_ if k == 'D5c' else [(t, {**q, 's': .95}) for t, q in lambai[:4]] + [(max(T_, 2.2), dict(r=0, s=.95))]))), Lp('awan', 0, kunci=C.geser(k, 0, 0))]
def teriak6(k, n=None): b = [KEP(k, K6, (300, 812), 2.4, 1.6)]; m = C.alat['penutup'].mulut(k, n, b) if n else [Lp('diam', 0, badan=b, kunci=kt((0, dict(a=0)), (99, dict(a=0))))]; return [bd(*b, KEP(k, [(130, 740), (128, 684), (220, 676), (224, 706), (186, 730), (200, 780), (150, 780)], (205, 770), 9, 1.5), KEP(k, [(408, 912), (420, 880), (480, 860), (516, 930), (470, 966), (430, 960)], (410, 900), 6, 1.2, 1.), KEP(k, [(36, 800), (44, 772), (96, 790), (140, 850), (120, 880), (70, 840)], (120, 880), 7, 1.5)), *m]
def hibur8(k, n=None): b = [KEP(k, K8, (1110, 910), 1.3, 2.7)]; m = bicara(k, 'penutup', n, b) if n else []; return [bd(*b, KEP(k, [(1128, 960), (1180, 910), (1240, 900), (1276, 930), (1230, 970), (1160, 990)], (1130, 985), 1.8, 1.9), KEP(k, [(1236, 760), (1250, 676), (1470, 676), (1476, 790), (1400, 840), (1270, 830)], (1370, 860), 1.1, 3.1, 1.)), *m, Lp('tetes', 0, badan=b, kunci=kt(*[q for i in range(int(A[k] / 1.9) + 1) for q in ((round(i * 1.9, 2), dict(a=0, y=-3, lengkung='lurus')), (round(i * 1.9 + .3, 2), dict(a=1, y=0)), (round(i * 1.9 + 1.2, 2), dict(a=1, y=24)), (round(i * 1.9 + 1.5, 2), dict(a=0, y=34)))]))]
TK = [(1130, 170), (1150, 140), (1240, 122), (1300, 126), (1400, 190), (1424, 226), (1400, 246), (1330, 220), (1270, 300), (1220, 330), (1130, 270)]
CP = [(990, 830), (1010, 770), (1100, 730), (1230, 730), (1300, 790), (1290, 880), (1320, 910), (1320, 968), (1044, 968), (1044, 910)]
H |= {'D1': [bd(KEP('D1', [(60, 60), (560, 40), (560, 250), (60, 250)], (300, 345), .5, 3.4, y=1.5), KEP('D1', [(230, 280), (400, 280), (390, 330), (240, 330)], (315, 300), .6, 3.4, y=1.5))],
 'D2': [bd(KEP('D2', [(640, 270), (670, 150), (720, 120), (764, 150), (760, 230), (700, 290)], (680, 300), 2.2, 1.6), KEP('D2', [(690, 100), (720, 30), (920, 30), (950, 130), (900, 215), (800, 200)], (830, 235), 1.1, 3.0, 1.))],
 'D3': [bd(BD([(1200, 200), (1290, 130), (1440, 70), (1466, 110), (1440, 190), (1380, 270), (1310, 270)], (1480, 110), *kali('D3', (0, dict(r=1.5, y=-3)), (.5, dict(r=1.5, y=-3)), (.95, dict(r=-4.5, y=10)), (1.35, dict(r=-4.5, y=10)), (1.8, dict(r=0, y=0))))), muncul('D3', 'mati', (0, 0), (1.0, 0), (1.08, 1))],
 'D4': [bd(KEP('D4', K4, (350, 640), 1., 3.0)), *bicara('D4', 'pembuka', 8, [KEP('D4', K4, (350, 640), 1., 3.0)])], 'D5': hadap5('D5'), 'D5b': hadap5('D5b'), 'D5c': hadap5('D5c'), 'D6': teriak6('D6'), 'D6b': teriak6('D6b', 5),
 'D7': [bd(BD([(690, 740), (700, 676), (800, 676), (800, 760), (770, 780), (720, 770)], (740, 785), *kali('D7', (0, dict(r=-2)), (.5, dict(r=-2)), (1.4, dict(r=2.5, y=3)))), BD([(680, 860), (690, 790), (740, 775), (800, 810), (796, 880), (720, 890)], (730, 895), *kali('D7', (0, dict(r=-1)), (.9, dict(r=-1)), (1.8, dict(r=3, y=2)))), BD([(690, 990), (700, 910), (760, 905), (790, 940), (784, 1000)], (730, 1004), *kali('D7', (0, d0), (1.1, d0), (2.0, dict(r=3, y=3)))))],
 'D8': hibur8('D8'), 'D8b': hibur8('D8b', 7), 'E1': [bd(KEP('E1', [(136, 150), (190, 140), (244, 160), (240, 200), (150, 200)], (190, 170), 1.6, .8)), Lp('butir', 0, kunci=kt((0, dict(a=1, y=-26, lengkung='lurus')), (.9, dict(a=1, y=6)), (1.3, dict(a=0, y=22)), (1.4, dict(a=0, y=-26)), (1.6, dict(a=1, y=-26)), (2.5, dict(a=1, y=8)), (99, dict(a=1, y=8))))],
 'E2': [bd(BD([(340, 100), (370, 30), (600, 26), (620, 140), (560, 210), (440, 260), (350, 240)], (540, 260), *kali('E2', (0, dict(r=3.5, x=5)), (.5, dict(r=3.5, x=5)), (1.3, dict(r=-1, x=-2)), (1.7, d0))), KEP('E2', [(560, 340), (570, 270), (640, 256), (700, 300), (690, 360)], (640, 370), 1.6, 2.1), KEP('E2', [(936, 170), (944, 96), (1008, 96), (1010, 170), (980, 186)], (975, 180), 2, 2.8, 1.), KEP('E2', [(890, 80), (900, 30), (960, 30), (980, 90)], (934, 24), 2, 2.6))],
 'E3': [bd(BD(TK, (1130, 230), *kali('E3', (0, dict(r=-4)), (A['E3'] - 1.35, dict(r=-3)), (A['E3'] - .95, dict(r=5.5, y=8)), (A['E3'] - .5, dict(r=5.5, y=8)), (A['E3'] - .1, dict(r=1))))), Lp('gelap', 0, badan=[BD(TK, (1130, 230), *kali('E3', (0, dict(r=-4)), (A['E3'] - 1.35, dict(r=-3)), (A['E3'] - .95, dict(r=5.5, y=8)), (A['E3'] - .5, dict(r=5.5, y=8))))], kunci=kt((0, dict(a=1)), (round(A['E3'] - .93, 2), dict(a=1, lengkung='lurus')), (round(A['E3'] - .9, 2), dict(a=0, lengkung='lurus')), (A['E3'] + .2, dict(a=0))))],
 'E4': [bd(KEP('E4', [(300, 520), (320, 440), (540, 430), (550, 560), (500, 620), (350, 600)], (420, 640), 1.5, .62, y=2.4), KEP('E4', [(30, 500), (140, 500), (190, 590), (200, 690), (30, 700)], (60, 710), 1.2, .62, 1., y=2))],
 'E5': [bd(BD([(690, 480), (710, 440), (760, 396), (850, 394), (900, 430), (940, 480), (890, 500), (850, 470), (750, 470)], (800, 560), *kali('E5', (0, dict(y=-13)), (.5, dict(y=-13)), (1.2, dict(y=1.5)), (1.6, d0))))], 'E5b': [bd(KEP('E5b', [(740, 500), (760, 410), (860, 410), (866, 500), (830, 530), (770, 530)], (800, 540), .9, 3.2))],
 'E6': [bd(KEP('E6', [(1272, 440), (1300, 406), (1340, 414), (1346, 460), (1320, 482), (1290, 470)], (1318, 490), 1.4, 2.6), KEP('E6', [(1276, 560), (1286, 516), (1326, 516), (1326, 580), (1286, 584)], (1280, 580), 1.6, 2.2)), *C.alat['penutup'].mulut('E6', 17, [KEP('E6', [(1272, 440), (1300, 406), (1340, 414), (1346, 460), (1320, 482), (1290, 470)], (1318, 490), 1.4, 2.6)])], 'E6b': [bd(KEP('E6b', [(1272, 440), (1300, 406), (1340, 414), (1346, 460), (1320, 482), (1290, 470)], (1318, 490), 1.2, 2.6)), Lp('diam', 0, badan=[KEP('E6b', [(1272, 440), (1300, 406), (1340, 414), (1346, 460), (1320, 482), (1290, 470)], (1318, 490), 1.2, 2.6)])],
 'E7': [bd(BD([(470, 920), (500, 860), (590, 826), (700, 850), (736, 920), (640, 950), (540, 940)], (720, 960), *kali('E7', (0, dict(y=-7, r=-1.5)), (.7, dict(y=-7, r=-1.5)), (1.15, dict(y=3)), (1.5, d0)))), muncul('E7', 'gelap', (0, 0), (1.0, 0), (1.18, 1))]}
H['E8'] = [bd(), muncul('E8', 'tinta', (0, 0), (1.98, 0), (2.02, 1)), Lp('cap', 0, kunci=kt(*kali('E8', (0, dict(x=0, y=-13)), (1.65, dict(x=0, y=-15)), (1.98, dict(x=0, y=1)), (2.15, dict(x=0, y=0)))))]
H['E8b'] = [bd(), Lp('tinta', 0), Lp('cap', 0, kunci=kt(*[(round(i * .16, 2), dict(x=(-1) ** i * .5, y=0)) for i in range(int(A['E8b'] / .16) + 2)]))]
if __name__ == '__main__': C.tulis(H)
