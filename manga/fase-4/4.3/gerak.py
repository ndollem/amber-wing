#!/usr/bin/env python3
"""Gerak cutscene misi 4.3 "Cermin", cara campuran. Pakai: python3 manga/fase-4/4.3/gerak.py <folder bingkai g43> -> gerak-buka.json dan gerak-tutup.json
T = panel dari model 3D (manga/3d/bingkai43.py), D = halaman CX dekat-1, E = halaman CX dekat-2. Selama gambar CX belum ada, panelnya diisi kotak penanda."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../3d'))
from campur import *
LETAK = halaman_baris((16, 456, ('padang', 1)), (478, 1004, ('riak', 1), ('titik', 1.1)), (16, 500, ('sama', 1), ('hadap', 1)), (520, 1004, ('goyang', 1.15), ('bawah', 1))) | halaman_baris((16, 500, ('marsekal', 1.2), ('layar', 1)), (520, 1004, ('lampu', 1.6), ('gagang', 1)))
KODE = dict(T0='padang', T1='riak', T2='titik', T3='sama', T4='hadap', T5='goyang', T6='bawah', T7='marsekal', T8='layar', T9='lampu', TA='gagang'); HAL3 = {'3d-1': ('T0', 'T1', 'T2'), '3d-2': ('T3', 'T4', 'T5', 'T6'), '3d-3': ('T7', 'T8', 'T9', 'TA')}
R5 = tuple(f'+r{i}' for i in range(5)); SUSUN3 = dict(titik=('langit', *[f'+air{i}' for i in range(1, 6)], '+kapal'), padang=('langit', 'pantul', 'jet'), sama=('langit', 'cermin', 'alap'), hadap=('langit', 'alap', 'cermin'), goyang=('langit', *R5[:4], 'r4'), bawah=('langit', *[f'+air{i}' for i in range(1, 6)], *R5[:4], 'r4'), lampu=('terang0', *[f'+terang{i}' for i in range(1, 4)], *[f'+gelap{i}' for i in range(4)]))
C = Campur(__file__, LETAK, KODE, HAL3, SUSUN3, {'D': 'dekat-1', 'E': 'dekat-2'}); B, E = C.baris_vo('pembuka'), C.baris_vo('penutup'); M_, N_ = lambda n: B[n]['mulai'], lambda n: E[n]['mulai']
BUKA = [('T1', 0, ('gelap', 1.2), DM, [0]), ('T0', M_(1) - .4, PT, [(0, (768, 236, 620)), (1, (768, 236, 760))], [1]), ('T0b', M_(2) - .3, PT, [(0, (768, 230, 700)), (1, (770, 236, 540))], [2]), ('D1', 12.6, PT, MJ, []), ('T2', M_(3) - .4, PT, MJ, [3]), ('T2b', 18.9, PT, [(0, (986, 780, 360)), (1, (988, 784, 250))], []), ('T3', M_(4) - .4, PT, MJ, [4]), ('T3b', M_(5) - .3, PT, [(0, (300, 220, 420)), (1, (306, 214, 360))], [5]),
 ('D2', M_(6) - .4, PT, MJ, [6, 7]), ('D3', 30.75, PT, MJ, []), ('D4', M_(8) - .35, PT, MJ, [8])]
TUTUP = [('T4', 0, ('gelap', .9), MJ, [0]), ('D5', 2.7, PT, MJ, []), ('D5b', N_(1) - .35, PT, DM, [1]), ('D5c', N_(2) - .35, PT, [(0, 1.0), (1, 1.0)], [2]), ('T5', N_(3) - .4, PT, DM, [3]), ('T6', 16.2, PT, DM, []), ('D6', N_(4) - .5, PT, MJ, [4]), ('D6b', N_(5) - .3, PT, DM, [5]), ('D8', N_(6) - .4, PT, MJ, [6]), ('D8b', N_(7) - .3, PT, DM, [7]), ('D7', 39.35, PT, MJ, []), ('E2', 41.5, PT, MJ, [8]), ('E1', 43.3, PT, MJ, []),
 ('T7', N_(9) - .5, PT, MJ, [9, 10]), ('T8', N_(11) - .45, PT, MJ, [11, 12]), ('E3', N_(13) - .3, PT, MJ, [13]), ('T9', N_(14) - .35, PT, DM, [14]), ('E4', N_(15) - .5, PT, MJ, [15]), ('TA', N_(16) - .5, PT, MJ, [16]), ('E7', 74.6, PT, MJ, []), ('E5', 77.4, PT, MJ, []), ('E6', N_(17) - .4, PT, MJ, [17]), ('E5b', N_(18) - .35, PT, DM, [18]), ('E6b', N_(19) - .4, PT, [(0, 1.0), (1, 1.0)], [19]), ('E8', N_(20) - .45, PT, MJ, [20]), ('E8b', N_(21) - .35, PT, DM, [21])]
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
if __name__ == '__main__': C.tulis(H)
