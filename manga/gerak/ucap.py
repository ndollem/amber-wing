#!/usr/bin/env python3
"""Gerak mulut untuk cutscene Fase 1 sampai 3 yang dibuat sebelum ada mesin mulut. Dijalankan sesudah gerak.py misi itu:
  python3 manga/gerak/ucap.py manga/fase-1/1.2
Tabelnya di <misi>/mulut.py: MULUT = {lapisan: Mulut(...)} dengan letak mulut dalam piksel lapisan itu, dan DIAM = {(kode panel, awal kalimat)} untuk ucapan orang yang tidak terlihat.
Tiap lapisan wajah mendapat tiga salinan yang isinya cuma mulut (diam, rapat, setengah). Letak, goyangan, dan lengkungnya sama dengan lapisan wajahnya, jadi mulut tidak pernah lepas dari wajah."""
import copy, glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image
A = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{A}/../3d', A]
import lima
from lima import Mulut, UK, suku_kata
import lapis as lp
Mulut_ = Mulut; TP = 40   # jarak lapisan dari tepi kanvas kerja
def bentuk(D, g, m):
    """tiga gambar mulut seukuran lapisannya; di luar mulut bening. Mulut yang digambar CX tertutup juga mendapat gambar terbuka"""
    f = f'{D}/lapisan/{g}.png'; a = np.array(Image.open(f).convert('RGBA')); h, w = a.shape[:2]; k = getattr(m, 'skala', 1); besar = np.zeros((*UK, 3), np.uint8); alfa = np.zeros(UK, bool)
    y0, x0 = getattr(m, 'geser', (0, 0)); hh, ww = min(h - y0, UK[0] - TP * 2), min(w - x0, UK[1] - TP * 2); besar[TP:TP + hh, TP:TP + ww] = a[y0:y0 + hh, x0:x0 + ww, :3]; alfa[TP:TP + hh, TP:TP + ww] = a[y0:y0 + hh, x0:x0 + ww, 3] > 128
    lima.Lima.longgar = True; t, B = m.lapis(besar); B = dict(B); out = {}
    if (np.abs(t.astype(int) - besar).max(2) > 0).any(): B['terbuka'] = (t, B['diam'][1])
    for n, (b, z) in B.items():
        o = np.zeros_like(a); q = z & alfa; o[y0:y0 + hh, x0:x0 + ww, :3] = b[TP:TP + hh, TP:TP + ww]; o[y0:y0 + hh, x0:x0 + ww, 3] = q[TP:TP + hh, TP:TP + ww] * 255; o[o[..., 3] == 0] = 0; nm = f'{g}-u-{n}'; Image.fromarray(o).save(f'{D}/lapisan/{nm}.png', optimize=True); out[n] = nm
    return out
def geser_(m, d=TP):
    """letak mulut di tabel dalam piksel lapisan; kanvas kerjanya bergeser TP"""
    m = copy.deepcopy(m); y0, x0 = getattr(m, 'geser', (0, 0)); q = lambda p: (p[0] + d - x0, p[1] + d - y0, *p[2:]); m.b = q(m.b) if m.b else None; m.z = [q(p) for p in m.z] if m.z else None; m.t = (*[q(p) for p in m.t[:3]], *m.t[3:]) if m.t else None; m.ut = [q(p) for p in m.ut] if m.ut else (); m.d2 = q(m.d2) if m.d2 else None; return m
def ucapan(P):
    """(awal, akhir) tiap ucapan berkutip, diteruskan lintas panel yang teksnya sama"""
    S = []; dalam = False
    for i, p in enumerate(P):
        su = p.get('subtitle') or []
        for j, s in enumerate(su):
            t1 = su[j + 1]['mulai'] if j + 1 < len(su) else p['selesai']; t = s['id'].strip(); baru = '"' in t
            if baru or dalam: S.append((p['kode'], s['mulai'], t1, t))
            n = t.count('"'); dalam = (dalam + n) % 2 == 1 if n else dalam
    return S
def jalankan(D):
    sp = importlib.util.spec_from_file_location('mulut_', f'{D}/mulut.py'); M = importlib.util.module_from_spec(sp); M.Mulut = Mulut; sp.loader.exec_module(M); MULUT, DIAM, SUARA = M.MULUT, getattr(M, 'DIAM', ()), M.SUARA; [os.remove(f) for f in glob.glob(f'{D}/lapisan/*-u-*.png')]; G = {g: bentuk(D, g, geser_(m)) for g, m in MULUT.items()}; TAMPIL = set()
    for berkas, mp3 in SUARA.items():
        J = json.load(open(f'{D}/{berkas}.json')); P = J['panel']; U = ucapan(P); mp3 = [(mp3, 0)] if isinstance(mp3, str) else mp3
        for p in P:
            p['isi'] = [l for l in p['isi'] if '-u-' not in str(l.get('g', ''))]; u = [(a, b) for k, a, b, t in U if k == p['kode'] and not any(k == q and t.startswith(s) for q, s in DIAM)]; isi = []
            for l in p['isi']:
                isi.append(l); g = l.get('g')
                if g not in G or l.get('_ucap') is False: continue
                lama = p['selesai'] - p['mulai']; pakai = u if getattr(M, 'SIAPA', {}).get(p['kode'], g) == g else []
                if pakai: rek, o = [q for q in mp3 if q[1] <= p['mulai'] + .01][-1]; K = suku_kata(f'{D}/vo/{rek}.mp3', p['mulai'] - o, lama, min(a for a, _ in pakai) - o, max(b for _, b in pakai) - o)
                else: K = [[dict(t=0, a=1)], [dict(t=0, a=0)], [dict(t=0, a=0)]]
                if not pakai and p['kode'] not in getattr(M, 'TUTUP', ()): continue   # kalau bukan gilirannya bicara, mulutnya tetap seperti gambar CX
                L = dict(zip(('diam', 'rapat', 'antara'), K))
                if 'terbuka' in G[g] and pakai:
                    ts = sorted({q['t'] for v in K for q in v}); L['terbuka'] = [dict(t=t, a=max(0, 1 - sum(nilai(v, t) for v in K)), lengkung='lurus') for t in ts]
                for n, ka in L.items():
                    if n not in G[g] or all(q['a'] == 0 for q in ka): continue
                    c = copy.deepcopy(l); c['g'] = G[g][n]; c['kunci'] = sorted([dict(q) for q in l.get('kunci', []) if set(q) - {'t', 'a', 'lengkung'}] + [dict(q) for q in ka], key=lambda q: q['t']); isi.append(c); TAMPIL.add((p['kode'], g))
            if any('-u-' in str(l.get('g', '')) for l in isi): isi = [l for l in isi if l.get('g') not in getattr(M, 'BUANG', ())]   # mulut lama diganti hanya di bidikan yang mendapat mulut baru
            p['isi'] = isi
        json.dump(J, open(f'{D}/{berkas}.json', 'w'), ensure_ascii=False)
    print(D.split('/')[-1], 'mulut bergerak:', ' '.join(f'{k}' for k, _ in sorted(TAMPIL)))
def nilai(v, t):
    q = [x for x in v if x['t'] <= t]; return q[-1]['a'] if q else v[0]['a']
if __name__ == '__main__': jalankan(os.path.abspath(sys.argv[1]))
