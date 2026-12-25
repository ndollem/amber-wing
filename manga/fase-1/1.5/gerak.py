#!/usr/bin/env python3
"""Gerak misi 1.5 di atas halaman manga. Pakai: python3 manga/fase-1/1.5/gerak.py [buka] [tutup]
Hasilnya gerak-buka.json dan gerak-tutup.json. Kode C = cermin, H = hanggar, J = hujan, G = papan nilai dari misi 1.2, B = mimbar, S = hormat. Titik dalam pixel halaman.
Kode yang memakai panel yang sama dengan potongan lain memakai huruf kedua: HA = H1 tanpa potongan."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../gerak')
import lapis as lp, tambal
from panel import *
from rapi import RAPI, halus, keras, polos, potong_rapi

J, J2 = 'jauh', 'lebih jauh'
BENTUK, P, LAIN, H = {}, {}, {}, {}
GETAR = lambda k=.8, **o: dict(jenis='gemetar', kuat=k, **o)
PUTAR = lambda kuat, tempo, fase=0: dict(jenis='putar', kuat=kuat, tempo=tempo, fase=fase)
DIAM = ([([(-9, -9), (-8, -9), (-8, -8)], None)], dict(kuat=.01))
def BD(garis, poros, *k, **o): return (garis, poros, dict(kunci=kt(*k), **o) if k else o)  # satu daerah kaku di dalam gambar
def bergetar(k0, k1, lama, n=9): return [(round(i * lama / n, 2), k0 + (k1 - k0) * i / n) for i in range(n + 1)]
from halaman_cermin import *
from halaman_hanggar import *
from halaman_hujan import *
from halaman_upacara import *

if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); minta = sys.argv[1:] or ['buka', 'tutup']; [LAIN.setdefault(k, dict(celah=6, garis=3)) for k in BENTUK]
    for k in RAPI: LAIN[k] |= dict(latar=potong_rapi, sendiri=True)
    for k in BENTUK:
        if LAIN[k].get('latar') and os.path.exists(f'{L}/{k}.json'): os.remove(f'{L}/{k}.json')
    en = {(m, q['id']): q['en'] for m in ('buka', 'tutup') for p in json.load(open(f'{D}/../../daftar-cutscene.json'))['cutscene'][f'1.5-{m}']['panel'] for q in p['subtitle']}
    SUSUN = dict(buka=[('halaman-cermin', tambal.cermin, CERMIN), ('halaman-hanggar', tambal.hanggar, HANGGAR)], tutup=[('halaman-hujan', tambal.hujan, HUJAN), ('halaman-cermin', tambal.cermin, DIAM_), ('halaman-papan', lambda: PAPAN_G, PAPAN), ('halaman-mimbar', tambal.mimbar, MIMBAR), ('halaman-hanggar', tambal.hanggar, WAJAH), ('halaman-kerah', tambal.kerah, KERAH), ('halaman-hormat', tambal.hormat, HORMAT)])
    for bagian in minta:
        out = []
        for n, f, urut in SUSUN[bagian]: g = f(); Image.fromarray(g).save(f'{L}/{n}.png') if not os.path.exists(f'{L}/{n}.png') or (np.array(Image.open(f'{L}/{n}.png')) != g).any() else 0; out += susun(n, urut, L, BENTUK, P, LAIN, H)
        out.sort(key=lambda p: p['mulai'])
        for p in out:
            for q in p['subtitle']: q['en'] = en[bagian, q['id']]
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/gerak-{bagian}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(bagian, len(out), 'panel,', out[-1]['selesai'], 'detik')
