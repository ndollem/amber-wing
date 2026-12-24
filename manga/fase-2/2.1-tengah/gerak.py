#!/usr/bin/env python3
"""Gerak kamera 2.1 tengah di atas halaman manga. Pakai: python3 manga/fase-2/2.1-tengah/gerak.py
Baru halaman "mendekat". Waktunya perkiraan sampai suaranya direkam; tempat yang dituju kamera disetel lagi setelah gambarnya jadi."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [D, f'{D}/../../gerak']
import jalur as j
from halaman import HAL

J = 'jauh'
# (kode, nomor panel, lama, peralihan, kamera [(detik, JAUH atau (x, y, perbesaran), putaran)], momen, subtitle)
MENDEKAT = [
 ('M1', 1, 3.4, ('gelap', .8), [(0, J), (.9, J), (3.4, (.7, .35, .85))], [], [(0, 'Jauh. Cuma setitik di langit.', 'Far away. Just a speck in the sky.')]),
 ('M2', 2, 3.6, ('larut', .3), [(0, J), (.5, J), (3.6, (.48, .7, .9))], [(1.7, .45, .6)], [(0, 'Lantai enam. Lantai delapan.', 'The sixth floor. The eighth.')]),
 ('M3', 3, 3.2, ('terbang', .55), [(0, J), (.4, J), (3.2, (.55, .45, .95))], [(1.4, .3, .9)], [(0, 'Dekat. Kaca jendela bergetar.', 'Closer. The windowpanes trembled.')]),
 ('M4', 4, 2.2, ('larut', .25), [(0, J), (2.2, (.5, .55, .95))], [(.9, .5, .5)], [(0, 'Lantai sepuluh.', 'The tenth floor.')]),
 ('M5', 5, 5.4, ('terbang', .5), [(0, J), (.5, J), (2.6, (.2, .6, .62)), (5.4, (.62, .35, .95))], [(.5, .8, .9), (2.8, .4, 1.6)], [(0, 'Makin dekat. Jet itu, dan cahaya itu, menuju balkon yang sama.', 'Closer still. The jet, and the light, headed for the same balcony.')]),
 ('M6', 6, 7.0, None, [(0, J), (1.6, J), (1.95, (.55, .5, 1.0)), (4.4, (.5, .48, .92)), (7.0, (.55, .4, .75))], [(0, .6, .5), (1.8, .5, .5)], [(0, 'Wajah Raka memucat.', "The blood drained from Raka's face."), (1.8, '"Lang, naik! Naik sekarang!"', '"Lang, climb! Climb, now!"'), (4.4, 'Suaranya pecah. "Lang... tolong."', 'His voice broke. "Lang... please."')]),
]

def susun(nama, daftar, t=0.0):
    out = []
    for kode, n, lama, tr, kam, momen, sub in daftar:
        p = j.titik(HAL[nama]['panel'][n - 1]['b']); ks = [dict(t=q[0], **(j.utuh(p) if q[1] == J else j.dekat(p, *q[1]))) for q in kam]; keluar = j.periksa(p, ks)
        if keluar: sys.exit(f'{kode}: kamera keluar dari panel di detik {keluar}')
        x = dict(kode=kode, mulai=round(t, 2), selesai=round(t + lama, 2), unit_per_meter=100, halaman=dict(bentuk=[[round(a, 1), round(b, 1)] for a, b in p]), kamera=dict(kunci=ks, hidup=[dict(jenis='ayun', kuat=1.5, tempo=.3), dict(jenis='ayun', sumbu='x', kuat=1.5, tempo=.23)]), isi=[dict(g=f'halaman-{nama}', tinggi=1024)], subtitle=[dict(mulai=round(t + a, 2), id=b, en=c) for a, b, c in sub])
        if tr: x['transisi'] = dict(jenis=tr[0], lama=tr[1])
        if momen: x['momen'] = [dict(t=a, jenis='guncang', kuat=b, lama=c) for a, b, c in momen]
        out.append(x); t += lama
    return out

if __name__ == '__main__':
    P = susun('mendekat', MENDEKAT); print('lama', P[-1]['selesai'], 'detik; lebar layar terkecil', min(k['lebar'] for x in P for k in x['kamera']['kunci']), 'pixel halaman')
    json.dump({'panel': P}, open(sys.argv[1] if len(sys.argv) > 1 else f'{D}/gerak-mendekat.json', 'w'), ensure_ascii=False)
