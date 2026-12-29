#!/usr/bin/env python3
"""Gerak cutscene misi 4.6 "Fajar", cara campuran. Pakai: python3 manga/fase-4/4.6/gerak.py <folder bingkai g46> -> gerak-buka.json dan gerak-tutup.json
T dan U = panel dari model 3D (manga/3d/bingkai46.py), D dan E = halaman CX dekat-1 dan dekat-2. Selama gambar CX belum ada, panelnya diisi kotak penanda."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../3d'))
from campur import *
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../benda')); from gerak_benda import *
LETAK = halaman_baris((16, 470, ('andes', 1)), (490, 1004, ('lutut', 1.25), ('kosong', 1)), (16, 490, ('riaksup', 1), ('jatuh', 1.35)), (510, 1004, ('angkut', 1.3), ('sekolah', 1)), (16, 490, ('roda', 1), ('putih', 1)), (510, 1004, ('abusup', 1), ('punggung', 1.3)), (16, 490, ('suling', 1), ('malam', 1.4)), (510, 1004, ('lembah', 1)))
KODE = dict(T1='andes', T6='angkut', T8='roda', T9='putih', U4='malam'); HAL3 = {'3d-1': ('T1',), '3d-2': ('T6',), '3d-3': ('T8', 'T9'), '3d-4': ('U4',)}
BB, LB = lipatan(*('G5', 'G6', 'G7', 'J1', 'J2', 'J3', 'J4', 'J5', 'J6')); C = Campur(__file__, LETAK, KODE, HAL3, dict(andes=('langit', *[f'+asap{i}' for i in range(8)], 'atap'), angkut=('langit', 'rajawali'), roda=('langit', 'jet', *[f'+jerami{i}' for i in range(8)]), malam=('langit',), lembah=('langit',)), {'D': 'dekat-1', 'E': 'dekat-2'}, BB, LB, HAL_B(*('G5', 'G6', 'G7', 'J1', 'J2', 'J3', 'J4', 'J5', 'J6'))); B, E = C.baris_vo('pembuka'), C.baris_vo('penutup'); M_, N_ = lambda n: B[n]['mulai'], lambda n: E[n]['mulai']
BUKA = [('T1', 0, ('gelap', 1.3), [(0, (560, 210, 640)), (1, (700, 236, 800))], [0]), ('D1', M_(1) - .4, PT, MJ, [1]), ('G5', M_(2) - .45, PT, MJ, [2]), ('D2', M_(3) - .4, PT, MJ, [3]), ('G7', M_(4) - .5, PT, MJ, [4]), ('D3', M_(5) - .4, PT, MJ, [5]), ('D3b', M_(6) - .35, PT, DM, [6]), ('D4', M_(7) - .4, PT, MJ, [7]), ('D5', M_(8) - .45, PT, MJ, [8]), ('G6', M_(9) - .4, PT, DM, [9]), ('D5b', 49.4, PT, DM, []), ('J1', M_(10) - .25, PT, MJ, [10])]
TUTUP = [('T6', 0, ('gelap', .8), MJ, [0]), ('D6', N_(1) - .4, PT, MJ, [1]), ('J2', N_(2) - .35, PT, MJ, [2]), ('T8', N_(3) - .35, PT, DM, [3]), ('T9', N_(4) - .45, PT, [(0, 1.0), (1, (1150, 250, 430))], [4]), ('U4', N_(5) - .55, ('larut', .7), DM, [5]), ('D7', N_(6) - .4, PT, MJ, [6]), ('D7b', N_(7) - .35, PT, DM, [7]), ('J3', N_(8) - .4, PT, DM, [8]), ('D8', 30.6, PT, MJ, [9]), ('D9', N_(10) - .5, PT, MJ, [10]), ('J4', N_(11) - .4, PT, DM, [11]), ('E1', N_(12) - .4, PT, MJ, [12]), ('J5', 47.6, PT, MJ, []),
 ('E2', N_(13) - .5, PT, MJ, [13]), ('E2b', N_(14) - .4, PT, DM, [14]), ('E3', N_(15) - .4, PT, MJ, [15]), ('E4', N_(16) - .45, PT, MJ, [16]), ('E4b', N_(17) - .35, PT, DM, [17]), ('E5', N_(18) - .4, PT, MJ, [18]), ('E6', N_(19) - .35, PT, MJ, [19, 20]), ('E8', N_(21) - .5, PT, MJ, [21]), ('E8b', N_(22) - .35, PT, DM, [22]), ('E8c', N_(23) - .4, PT, DM, [23]), ('E7', N_(24) - .5, PT, MJ, [24]), ('E7b', N_(25) - .4, PT, DM, [25]), ('E7c', N_(26) - .35, PT, DM, [26]), ('J6', N_(27) - .55, PT, [(0, (760, 890, 460)), (1, 1.0)], [27]), ('E9', N_(28) - .4, PT, MJ, [28])]
C.waktu(BUKA, 57.0, 'pembuka', 'buka'); C.waktu(TUTUP, 130.8, 'penutup', 'tutup'); A = C.A
def putar(k, nama, n, laju, **o): return [Lp(f'{nama}{i}', 0, kunci=kt(*[q for t0, t1 in nyala(i, urutan(n, False), laju, A[k]) for q in ((round(max(0, t0 - .002), 3), dict(a=0, lengkung='lurus')), (round(t0 + .001, 3), dict(a=1, lengkung='lurus')), (round(t1, 3), dict(a=1, lengkung='lurus')), (round(t1 + .002, 3), dict(a=0, lengkung='lurus')))] or [(0, dict(a=0))])) for i in range(n)]
ABU = lambda n=60, a=.7: J_('debu', n=n, warna='#cdbfb8', a=a)
H = {'T1': [Lt(mundur=S0, kunci=C.geser('T1', 8, -8)), *putar('T1', 'asap', 8, 7), Lp('atap', 0)], 
 'T6': [bd(), Lp('rajawali', 0, kunci=kt((0, dict(y=-120)), (1.9, dict(y=-14)), (2.4, dict(y=0)), (A['T6'], dict(y=0))))], 
 'T8': [bd(), Lp('jet', 0, kunci=kt((0, dict(x=30, y=120, r=5)), (.5, dict(x=20, y=100, r=4)), (A['T8'], dict(x=-60, y=-20, r=-2)))), *putar('T8', 'jerami', 8, 12)], 'T9': C.sekali('T9', 8, .15),
 'U4': [bd(), ABU(80)]}
# ---------- panel benda dari CX ----------
g_ = Benda(C); H |= {k: getattr(g_, k)(k) for k in ('G5', 'G6', 'G7', 'J1', 'J2', 'J3', 'J4', 'J5', 'J6')}
if __name__ == '__main__': C.tulis(H)
