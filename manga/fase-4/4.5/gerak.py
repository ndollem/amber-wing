#!/usr/bin/env python3
"""Gerak cutscene misi 4.5 "Tanpa Cincin", cara campuran. Pakai: python3 manga/fase-4/4.5/gerak.py <folder bingkai g45> -> gerak-buka.json dan gerak-tutup.json
T = panel dari model 3D (manga/3d/bingkai45.py), D dan E = halaman CX dekat-1 dan dekat-2. Selama gambar CX belum ada, panelnya diisi kotak penanda."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../3d'))
from campur import *
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../benda')); from gerak_benda import *
LETAK = halaman_baris((16, 470, ('gurun', 1.9), ('kunci', 1)), (490, 1004, ('sel', 1.25), ('benda', 1)), (16, 480, ('koridor', 1.35), ('tusuk', 1)), (500, 1004, ('lapangan', 1), ('hanggar', 1.15)), (16, 480, ('celah', 1.2), ('isitas', 1)), (500, 1004, ('pantai', 1.4), ('samudra', 1)))
KODE = dict(T1='gurun', T8='hanggar', T9='celah', TA='pantai', TC='samudra'); HAL3 = {'3d-1': ('T1',), '3d-2': ('T8',), '3d-3': ('T9', 'TA', 'TC')}
BB, LB = lipatan(*('C7', 'C5', 'C6', 'G1', 'G2', 'G3', 'G4')); C = Campur(__file__, LETAK, KODE, HAL3, dict(gurun=('langit', '+sorot'), hanggar=('langit',), celah=('langit', 'zainab', 'mateo', 'cole', 'pipit')), {'D': 'dekat-1', 'E': 'dekat-2'}, BB, LB, HAL_B(*('C7', 'C5', 'C6', 'G1', 'G2', 'G3', 'G4'))); B, E = C.baris_vo('pembuka'), C.baris_vo('penutup'); M_, N_ = lambda n: B[n]['mulai'], lambda n: E[n]['mulai']
BUKA = [('T1', 0, ('gelap', 1.2), DM, [0]), ('C7', M_(1) - .4, PT, MJ, [1]), ('C5', M_(2) - .4, PT, MJ, [2]), ('D1', 12.3, PT, MJ, []), ('C6', M_(3) - .35, PT, MJ, [3]), ('D2', 18.1, PT, MJ, []), ('D3', M_(4) - .35, PT, MJ, [4, 5]), ('D2b', M_(6) - .4, PT, DM, [6, 7]), ('D4', M_(8) - .5, PT, MJ, [8]), ('D4b', M_(9) - .4, PT, DM, [9]), ('D5', M_(10) - .4, PT, MJ, [10]), ('D5b', M_(11) - .4, PT, DM, [11]), ('D5c', M_(12) - .35, PT, MJ, [12]),
 ('D6', M_(13) - .4, PT, MJ, [13]), ('D7', 61.3, PT, MJ, []), ('G1', M_(14) - .4, PT, [(0, (270, 178, 510)), (.28, (276, 178, 496)), (.36, (585, 190, 400)), (.62, (590, 186, 380)), (.70, (835, 180, 340)), (1, (845, 176, 300))], [14]), ('G2', M_(15) - .4, PT, MJ, [15]), ('D8', M_(16) - .35, PT, MJ, [16, 17]), ('G3', M_(18) - .4, PT, MJ, [18]), ('T8', M_(19) - .4, PT, DM, [19]), ('E1', M_(20) - .4, PT, MJ, [20]), ('T1b', M_(21) - .2, PT, [(0, 1.0), (1, (560, 262, 700))], [21]), ('E2', 94.4, PT, MJ, [])]
TUTUP = [('T9', 0, ('gelap', .9), DM, [0]), ('TA', N_(1) - .45, PT, [(0, 1.0), (1, (330, 862, 420))], [1]), ('G4', N_(2) - .45, PT, MJ, [2]), ('G4b', N_(3) - .35, PT, [(0, 1.0), (1, (1195, 552, 360))], [3]), ('E3', N_(4) - .4, PT, MJ, [4]), ('E3b', N_(5) - .4, PT, DM, [5]), ('E3c', N_(6) - .35, PT, DM, [6]), ('E4', N_(7) - .4, PT, MJ, [7]), ('E4b', N_(8) - .4, PT, DM, [8]), ('E5', N_(9) - .4, PT, MJ, [9]), ('E5b', N_(10) - .35, PT, DM, [10]),
 ('E6', N_(11) - .45, PT, MJ, [11]), ('E6b', N_(12) - .35, PT, DM, [12]), ('TC', N_(13) - .4, PT, DM, [13]), ('E7', N_(14) - .45, PT, MJ, [14]), ('E8', N_(15) - .45, PT, MJ, [15])]
C.waktu(BUKA, 96.6, 'pembuka', 'buka'); C.waktu(TUTUP, 79.8, 'penutup', 'tutup'); A = C.A
def terbang(k, n, x0, y0, x1, y1, s0=1., s1=1.): return Lp(n, 0, kunci=kt((0, dict(x=x0, y=y0, s=s0)), *[(round(A[k] * u, 2), dict(x=round(x0 + (x1 - x0) * u, 1), y=round(y0 + (y1 - y0) * u + 4 * np.sin(u * 11 + x0), 1), s=round(s0 + (s1 - s0) * u, 3), lengkung='lurus')) for u in np.linspace(.08, 1, 12)]))
H = {'T1': [bd()], 'T1b': [bd(), Lp('sorot', 0, kunci=kt(*[(round(i * .3 + d, 3), dict(a=v, lengkung='lurus')) for i in range(6) for d, v in ((0, 1), (.2, 1), (.202, .35), (.298, .35))]))], 
 'T8': [bd(), J_('debu', n=26, x=470, y=200, warna='#e8b896', a=.6)], 'T9': [Lt(mundur=S0, kunci=C.geser('T9', 20, -20)), terbang('T9', 'zainab', 90, -90, 520, -190, .9, .55), terbang('T9', 'mateo', 200, -20, 640, -110, .9, .55), terbang('T9', 'cole', 40, -20, 470, -120, .9, .55), terbang('T9', 'pipit', -10, 60, -170, 20, 1.1, .8)],
 'TA': C.bingkai('TA', 5), 'TC': C.bingkai('TC', 7, False)}
# ---------- panel benda dari CX ----------
g_ = Benda(C); H |= {'C5': g_.C5('C5'), 'C6': g_.C6('C6'), 'C7': g_.C7('C7')}
H |= {'G1': g_.G1('G1'), 'G2': g_.G2('G2'), 'G3': g_.G3('G3'), 'G4': g_.G4('G4'), 'G4b': g_.G4('G4b')}
if __name__ == '__main__': C.tulis(H)
