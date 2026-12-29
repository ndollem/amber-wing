#!/usr/bin/env python3
"""Gerak cutscene misi 4.4 "Konferensi", cara campuran. Pakai: python3 manga/fase-4/4.4/gerak.py <folder bingkai g44> -> gerak-buka.json dan gerak-tutup.json
T = panel dari model 3D (manga/3d/bingkai44.py), D, E, F = halaman CX dekat-1 sampai dekat-3. Selama gambar CX belum ada, panelnya diisi kotak penanda."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../3d'))
from campur import *
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../benda')); from gerak_benda import *
LETAK = halaman_baris((16, 520, ('lembah', 1)), (540, 1004, ('jalan', 1), ('isi', 1.25)), (16, 470, ('langit', 1.6), ('kertas', 1)), (490, 1004, ('sidang', 1.45), ('tongkat', 1)))
KODE = dict(T1='lembah', T4='langit', T5='kertas'); HAL3 = {'3d-1': ('T1',), '3d-2': ('T4', 'T5')}; NB = 12
SUSUN3 = dict(lembah=('langit', *[f'+nyala{i:02d}' for i in range(NB)]), langit=('langit', 'kiri', 'kanan', 'pesawat', '+misil'), kertas=('langit', *[f'+k{i}{j}' for i in range(5, -1, -1) for j in range(8)]))
BB, LB = lipatan(*('C1', 'C2', 'C3', 'C4')); C = Campur(__file__, LETAK, KODE, HAL3, SUSUN3, {'D': 'dekat-1', 'E': 'dekat-2', 'F': 'dekat-3'}, BB, LB, HAL_B(*('C1', 'C2', 'C3', 'C4'))); B, E = C.baris_vo('pembuka'), C.baris_vo('penutup'); M_, N_ = lambda n: B[n]['mulai'], lambda n: E[n]['mulai']
BUKA = [('T1', 0, ('gelap', 1.4), [(0, (560, 300, 620)), (1, (640, 290, 720))], [0]), ('T1b', M_(1) - .5, PT, [(0, (560, 200, 460)), (.35, (640, 220, 620)), (1, (768, 262, 860))], [1]), ('C1', M_(2) - .45, PT, MJ, [2]), ('C2', 21.0, PT, MJ, []), ('D1', M_(3) - .5, PT, MJ, [3]), ('D2', 28.3, PT, MJ, []), ('D3', M_(4) - .4, PT, MJ, [4]), ('D2b', M_(5) - .4, PT, DM, [5]), ('D4', M_(6) - .4, PT, MJ, [6]),
 ('D5', M_(7) - .35, PT, MJ, [7]), ('D6', M_(8) - .35, PT, MJ, [8]), ('D6b', 51.2, PT, DM, []), ('D7', M_(9) - .45, PT, MJ, [9]), ('T1c', M_(10) - .55, PT, [(0, (1000, 230, 520)), (1, (960, 240, 640))], [10])]
TUTUP = [('T4', 0, ('gelap', .7), DM, [0]), ('T5', 3.75, ('kilat', .7), MJ, []), ('E1', N_(1) - .4, PT, MJ, [1]), ('C3', N_(2) - .4, PT, MJ, [2]), ('E2', N_(3) - .3, PT, MJ, [3]), ('E4', N_(4) - .4, PT, MJ, [4]), ('E4b', N_(5) - .3, PT, DM, [5]), ('C3b', N_(6) - .35, PT, [(0, (420, 560, 400)), (1, (410, 556, 320))], [6]), ('E3', N_(7) - .4, PT, MJ, [7]), ('E5', N_(8) - .35, PT, MJ, [8]), ('E6', N_(9) - .45, PT, MJ, [9]), ('E6b', N_(10) - .4, PT, DM, [10]),
 ('E7', N_(11) - .4, PT, MJ, [11]), ('E7b', N_(12) - .35, PT, DM, [12]), ('F1', N_(13) - .4, PT, MJ, [13]), ('F2', N_(14) - .5, PT, MJ, [14]), ('F3', N_(15) - .5, PT, MJ, [15]), ('F4', N_(16) - .4, PT, MJ, [16]), ('F4b', N_(17) - .3, PT, DM, [17]), ('F5', N_(18) - .4, PT, MJ, [18]), ('E4c', N_(19) - .4, PT, DM, [19]), ('F6', N_(20) - .5, PT, MJ, [20]), ('F7', 97.0, PT, MJ, []), ('F8', N_(21) - .4, PT, MJ, [21]), ('C4', N_(22) - .55, PT, MJ, [22])]
C.waktu(BUKA, 62.4, 'pembuka', 'buka'); C.waktu(TUTUP, 109.4, 'penutup', 'tutup'); A = C.A
def menyala(k, t0, jeda): return [bd(), *[Lp(f'nyala{i:02d}', 0, kunci=kt((0, dict(a=int(t0 + i * jeda <= 0))), *([(round(t0 + i * jeda, 2), dict(a=0)), (round(t0 + i * jeda + .22, 2), dict(a=1))] if t0 + i * jeda > 0 else []), (max(A[k], t0 + i * jeda + .3), dict(a=1)))) for i in range(NB)]]
mengambang = lambda k, n, T, y, dx=0., r=.4: Lp(n, 0, kunci=kt(*[(round(i * T / 2, 2), dict(x=round(dx * i * T / 2 / A[k], 1), y=y * (-1) ** i, r=r * (-1) ** i)) for i in range(int(A[k] / T * 2) + 2)]))
JT = [(.36, .60, 1.5, .9), (.75, .28, 1.1, 1.1), (.14, .22, 1.2, 1.), (.82, .74, 1.0, .9), (.10, .86, 1.3, 1.2), (.52, .12, 1.1, 1.)]
def kertas_():
    """enam lembar terbakar berputar turun, masing-masing dengan laju sendiri"""
    x0, y0, x1, y1 = LETAK['kertas'][1]; out = [Lt(mundur=S0, kunci=kt((0, dict(y=0)), (A['T5'], dict(y=-60, lengkung='lurus'))))]; lama = A['T5']; laju = 9
    for i in range(5, -1, -1):
        X, Y, v, putar = JT[i]; X = x0 + X * (x1 - x0); Y = y0 + Y * (y1 - y0); W = (x0 + x1) // 2; g = lambda t: dict(x=round(X - W + 16 * np.sin(t * 2 + i), 1), y=round(Y - y0 - 170 - 90 + 70 * v * t, 1))
        for j in range(8):
            D_ = [t for t in (q / (laju * putar) for q in range(int(lama * laju * putar) + 1)) if int(round(t * laju * putar)) % 8 == j]; K = [(0, dict(a=int(j == 0), **g(0)))]
            for t in D_:
                u = t + 1 / (laju * putar)
                if t > 0: K += [(round(t - .002, 3), dict(a=0, lengkung='lurus', **g(t))), (round(t, 3), dict(a=1, lengkung='lurus', **g(t)))]
                K += [(round(u, 3), dict(a=1, lengkung='lurus', **g(u))), (round(u + .002, 3), dict(a=0, lengkung='lurus', **g(u)))]
            out.append(Lp(f'k{i}{j}', 0, kunci=kt(*K)))
    return out
H = {'T1': menyala('T1', 99, .1)[:1], 'T1b': menyala('T1b', .55, .52), 'T1c': menyala('T1c', -9, .1), 
 'T4': [Lt(mundur=S0), mengambang('T4', 'kiri', 3.4, 4, -10, .8), mengambang('T4', 'kanan', 3.0, 4, 12, .8), Lp('pesawat', 0, kunci=kt((0, dict(x=-300, y=60)), (A['T4'], dict(x=50, y=-10, lengkung='lurus')))), Lp('misil', 0, kunci=kt((0, dict(x=700, y=90, s=.35)), (2.1, dict(x=560, y=70, s=.35, lengkung='lurus')), (A['T4'] - .1, dict(x=60, y=-6, s=.35, lengkung='lurus')), (A['T4'], dict(x=50, y=-8, s=.35, lengkung='lurus'))))],
 'T5': kertas_()}
# ---------- panel benda dari CX ----------
g_ = Benda(C); H |= {'C1': g_.C1('C1'), 'C2': g_.C2('C2'), 'C3': g_.C3('C3'), 'C3b': g_.C3('C3b'), 'C4': g_.C4('C4')}
if __name__ == '__main__': C.tulis(H)
