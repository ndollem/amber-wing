#!/usr/bin/env python3
"""Uji 3D 4.2: menyusun bingkai hasil manga/3d/gerak42.py menjadi satu halaman manga bergerak. Pakai: python3 manga/fase-4/4.2/uji-3d/gerak.py <folder bingkai> -> lapisan/ dan gerak.json"""
import glob, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../../gerak']
from bidikan import *
G3, L = sys.argv[1], f'{D}/lapisan'; os.makedirs(L, exist_ok=True); LAJU = 8
KOTAK = {'U1': (18, 16, 1518, 456), 'U2': (18, 478, 898, 1003), 'U3': (918, 478, 1518, 1003), 'U4': (918, 478, 1518, 1003)}
BENTUK = {'U1': [(18, 16), (1518, 16), (1518, 440), (18, 456)], 'U2': [(18, 478), (898, 468 + 10), (846, 1003), (18, 1003)], 'U3': [(918, 478), (1518, 478), (1518, 1003), (866 + 52, 1003)], 'U4': [(918, 478), (1518, 478), (1518, 1003), (918, 1003)]}
BENTUK = {k: dalam(q, 4) for k, q in BENTUK.items()}
N = {k: sorted(glob.glob(f'{G3}/p{k[1]}-*.png')) for k in KOTAK}
hal = np.full((1024, 1536, 3), (255, 246, 230), np.uint8)
for k in ('U1', 'U2', 'U3'): x0, y0, x1, y1 = KOTAK[k]; m = lp.poli(UK, BENTUK[k]); q = np.zeros((1024, 1536, 3), np.uint8); q[y0:y1, x0:x1] = np.array(Image.open(N[k][min(len(N[k]) - 1, 26 if k == 'U2' else 16)]).convert('RGB')); t = lp.gemuk(m, 5) & ~m; hal[m] = q[m]; hal[t] = (16, 14, 44)
Image.fromarray(hal).save(f'{L}/halaman-uji.png'); Image.fromarray(hal).save(f'{D}/halaman-uji.png')
def bingkai(k, L_, asli, panel, tepi):
    for i, f in enumerate(N[k]): Image.open(f).convert('RGB').save(f'{L_}/{k}-L-{"latar" if i == 0 else f"b{i}"}.png')
    return {('latar' if i == 0 else f'b{i}'): KOTAK[k] for i in range(len(N[k]))}
P, LAIN = {}, {k: dict(latar=bingkai, sendiri=True) for k in BENTUK}
B = json.load(open(f'{D}/waktu.json')); M_ = lambda n: B[n]['mulai']
ISI = [('U1', 0, ('gelap', 1.2), [(0, (768, 222, 700)), (1, (768, 236, 800))], [0]), ('U1b', M_(1) - .3, ('potong', 0), [(0, (768, 236, 800)), (.55, (330, 250, 640)), (1, (1190, 250, 640))], [1, 2]), ('U2', M_(3) - .4, ('potong', 0), [(0, (450, 730, 830)), (1, (450, 742, 720))], [3]), ('U3', 20.85, ('potong', 0), [(0, 1.0), (1, 1.0)], [4]), ('U4', 25.5, ('potong', 0), [(0, 1.0), (1, 1.0)], [5])]
A = Alat(ISI, 27.55, B, sys.argv[2])
def putar(k, ulang=False):
    n, lama = len(N[k[:2]]), A.lama[k]; out = [Lt(mundur=(1.0, 1.0))]
    for i in range(1, n):
        if ulang: K = [(0, dict(a=0))]; T = np.arange(i / LAJU, lama, n / LAJU)
        else: K = [(0, dict(a=0))]; T = [i / LAJU] if i / LAJU < lama else []; akhir = i == n - 1 or (i + 1) / LAJU >= lama
        for t in T: K += [(round(t - .002, 3), dict(a=0, lengkung='lurus')), (round(t, 3), dict(a=1, lengkung='lurus'))] + ([(round(t + 1 / LAJU + .01, 3), dict(a=1, lengkung='lurus')), (round(t + 1 / LAJU + .012, 3), dict(a=0, lengkung='lurus'))] if ulang or not akhir else [])
        if len(K) > 1: out.append(Lp(f'b{i}', 0, kunci=kt(*K)))
    return out
H = {k: putar(k, k[:2] == 'U1') for k in A.lama}
if __name__ == '__main__':
    [os.remove(f) for f in glob.glob(f'{L}/*.json')]; out = susun('halaman-uji', A.urut, L, BENTUK, P, LAIN, H)
    for x in out: x['halaman'].pop('keluar', None)
    open(f'{D}/gerak.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(len(out), 'bidikan', out[-1]['selesai'])
