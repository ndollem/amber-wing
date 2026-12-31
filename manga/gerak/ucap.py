#!/usr/bin/env python3
"""Gerak mulut untuk cutscene Fase 1 sampai 3 yang dibuat sebelum ada mesin mulut. Dijalankan sesudah gerak.py misi itu:
  python3 manga/gerak/ucap.py manga/fase-1/1.2
Tabelnya di <misi>/mulut.py: MULUT = {lapisan: Mulut(...)} dengan letak mulut dalam piksel lapisan itu, dan DIAM = {(kode panel, awal kalimat)} untuk ucapan orang yang tidak terlihat.
Tiap lapisan wajah mendapat tiga salinan yang isinya cuma mulut (diam, rapat, setengah). Letak, goyangan, dan lengkungnya sama dengan lapisan wajahnya, jadi mulut tidak pernah lepas dari wajah."""
import copy, cv2, glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image
A = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{A}/../3d', A]
import lima
from lima import Mulut, UK, suku_kata
import lapis as lp
Mulut_ = Mulut; TP = 40   # jarak lapisan dari tepi kanvas kerja
class Lukis:
    """mulut yang digambar sendiri, untuk mulut CX yang terkatup, terlalu kecil, atau kulit di sekitarnya terbelah bayangan.
    garis = bibir atas dari kiri ke kanan; buka = dalamnya (rapat, setengah, terbuka); hapus = daerah mulut lama; batas = garis tempat warna kulitnya berganti;
    asli = bentuk yang memakai gambar CX apa adanya ('diam' atau 'terbuka'); gigi = bagian atas bukaan, 1 = semuanya gigi; dulu = sebelum bicara tetap gambar CX"""
    def __init__(s, garis, buka, hapus=None, batas=None, asli='diam', tinta=(40, 22, 44), tebal=1.6, isi=(96, 30, 44), gigi=0., lidah=False, bibir=None, lancip=.6, diam=None, dulu=False, kiri=False, kanan=False, wajah=None): s.kr = kiri; s.kn = kanan; s.wj = wajah; s.g, s.bk, s.h, s.bt, s.a, s.tn, s.tb, s.i, s.gg, s.ld, s.bb, s.lc, s.dm, s.dulu = garis, buka, hapus, batas, asli, tinta, tebal, isi, gigi, lidah, bibir, lancip, diam, dulu
    def pindah(s, d): m = copy.copy(s); q = lambda P: [(x + d, y + d) for x, y in P] if P else P; m.g, m.h, m.bt = q(s.g), q(s.h), q(s.bt); m.wj = tuple(q(v) for v in s.wj) if s.wj else None; return m
    def bersih(s, a):
        b = a.copy()
        if not s.h: return b
        z = lp.poli(UK, s.h)
        for y in np.nonzero(z.any(1))[0]:
            x = np.nonzero(z[y])[0]; x0, x1 = x[0], x[-1]; ki, ka = np.median(a[max(0, y - 1):y + 2, x0 - 5:x0 - 1].reshape(-1, 3), 0), np.median(a[max(0, y - 1):y + 2, x1 + 2:x1 + 6].reshape(-1, 3), 0); X = np.arange(x0, x1 + 1); ka = ki if s.kr else ka; ki = ka if s.kn else ki   # kiri = kulitnya hanya dicontoh dari kiri, kalau di kanannya tepi wajah
            if s.bt: xb = np.interp(y, [q[1] for q in s.bt], [q[0] for q in s.bt]); w = (X > xb).astype(float)
            else: w = (X - x0) / max(1, x1 - x0)
            b[y, x0:x1 + 1] = np.clip(ki * (1 - w[:, None]) + ka * w[:, None] + ((X // 2 + y // 2) % 2 * 4 - 2)[:, None], 0, 255)
        b[~z] = a[~z]; return b
    def satu(s, a, dl):
        b = s.bersih(a)
        if s.wj:   # wajah dari samping: (kulit yang menutup celah mulut terbuka, garis tepi wajahnya dari bibir ke dagu, tempat mencontoh warna kulitnya)
            z = lp.poli(UK, s.wj[0]); b[z] = np.clip(np.median(a[lp.poli(UK, s.wj[2])], 0)[:3] + (np.add(*np.mgrid[0:UK[0], 0:UK[1]]) % 2 * 6 - 3)[..., None], 0, 255).astype(np.uint8)[z]; K = lima.Kuas(b, (min(x for x, _ in s.wj[1]) - 6, min(y for _, y in s.wj[1]) - 6, max(x for x, _ in s.wj[1]) + 7, max(y for _, y in s.wj[1]) + 7)); K.garis(s.wj[1], NV_, 1.8); K.jadi()
        P = np.array(s.g, float); u = np.linspace(0, 1, len(P)); U = np.linspace(0, 1, 33); k = min(3, len(P) - 1); at = np.stack([np.polyval(np.polyfit(u, P[:, i], k), U) for i in (0, 1)], 1); n = P[-1] - P[0]; n = np.array((-n[1], n[0])) / np.hypot(*n); bw = at + n * (dl * np.clip(np.sin(np.pi * U), 0, 1) ** s.lc)[:, None]; K = lima.Kuas(b, (int(P[:, 0].min()) - 8, int(P[:, 1].min()) - 10, int(P[:, 0].max()) + 9, int(max(P[:, 1].max(), bw[:, 1].max())) + 12)); T = lambda q: [tuple(v) for v in q]
        if s.bb: c1, t1, c2, t2 = s.bb; K.isi(T(at - n * (t1 * np.sin(np.pi * U) ** .7)[:, None]) + T(at)[::-1], c1); K.isi(T(bw) + T(bw + n * (t2 * np.sin(np.pi * U) ** .7)[:, None])[::-1], c2)
        if dl > .6:
            K.isi(T(at) + T(bw)[::-1], s.i)
            if s.gg: K.isi(T(at[2:-2]) + T(at + (bw - at) * s.gg)[2:-2][::-1], (250, 228, 206))
            if s.ld and dl > 4: K.isi(T(at + (bw - at) * .68)[7:-7] + T(at + (bw - at) * .98)[7:-7][::-1], (198, 84, 80))
            K.garis(T(bw), s.tn, s.tb * .85)
        K.garis(T(at), s.tn, s.tb); K.jadi(); return b
    def lapis(s, a):
        r, t, o = s.bk; G = dict(diam=s.satu(a, s.dm or 0.), rapat=s.satu(a, r), antara=s.satu(a, t), terbuka=s.satu(a, o))
        if s.a: G[s.a] = a.copy()
        m = lp.gemuk(np.any([np.abs(v.astype(int) - a).max(2) > 0 for v in G.values()], 0), 1); return G.pop('terbuka'), {k: (v, m) for k, v in G.items()}
NV_ = (22, 16, 48)
class Pipih(Lukis):
    """mulut CX yang bagus tetapi terkatup: gambarnya sendiri yang dipipihkan. atas, bawah = tepi luar mulutnya; k = tinggi (rapat paling tertutup, tengah, hampir penuh).
    Ujungnya tetap di tempat, tebal garis tepinya tetap, dan kulit yang terbuka digeser dari kulit di atas dan di bawahnya"""
    def __init__(s, atas, bawah, k=(.28, .5, .75)): s.at, s.bw, s.k = atas, bawah, k
    def pindah(s, d): q = lambda P: [(x + d, y + d) for x, y in P]; return Pipih(q(s.at), q(s.bw), s.k)
    def satu(s, a, k):
        b = a.copy()
        for x in range(int(s.at[0][0]), int(s.at[-1][0]) + 1):
            y0, y1 = (int(round(np.interp(x, *zip(*P)))) for P in (s.at, s.bw)); h = y1 - y0; n = max(5, round(h * k))
            if n >= h: continue
            u = y0 + round((h - n) * .5); v = u + n; b[y0:u, x] = a[2 * y0 - u:y0, x]; b[v:y1, x] = a[y1:2 * y1 - v, x]; b[u:u + 3, x] = a[y0:y0 + 3, x]; b[v - 2:v, x] = a[y1 - 2:y1, x]
            if n > 5: b[u + 3:v - 2, x] = cv2.resize(a[y0 + 3:y1 - 2, x:x + 1], (1, n - 5), interpolation=cv2.INTER_AREA).reshape(-1, a.shape[2])
        return b
    def lapis(s, a): G = dict(zip(('diam', 'rapat', 'antara'), (s.satu(a, k) for k in s.k))); m = lp.gemuk(np.any([np.abs(v.astype(int) - a).max(2) > 0 for v in G.values()], 0), 1); return a.copy(), {k: (v, m) for k, v in G.items()}
def bentuk(D, g, m):
    """tiga gambar mulut seukuran lapisannya; di luar mulut bening. Mulut yang digambar CX tertutup juga mendapat gambar terbuka"""
    g, tanda = (g.split('#') + [''])[:2]; tanda = tanda and tanda + '-'; f = f'{D}/lapisan/{g}.png'; a = np.array(Image.open(f).convert('RGBA')); h, w = a.shape[:2]; k = getattr(m, 'skala', 1); besar = np.zeros((*UK, 3), np.uint8); alfa = np.zeros(UK, bool)
    y0, x0 = getattr(m, 'geser', (0, 0)); hh, ww = min(h - y0, UK[0] - TP * 2), min(w - x0, UK[1] - TP * 2); besar[TP:TP + hh, TP:TP + ww] = a[y0:y0 + hh, x0:x0 + ww, :3]; alfa[TP:TP + hh, TP:TP + ww] = a[y0:y0 + hh, x0:x0 + ww, 3] > 128
    lima.Lima.longgar = True; t, B = m.lapis(besar); B = dict(B); out = {}
    if (np.abs(t.astype(int) - besar).max(2) > 0).any(): B['terbuka'] = (t, B['diam'][1])
    for n, (b, z) in B.items():
        o = np.zeros_like(a); q = z & alfa; o[y0:y0 + hh, x0:x0 + ww, :3] = b[TP:TP + hh, TP:TP + ww]; o[y0:y0 + hh, x0:x0 + ww, 3] = q[TP:TP + hh, TP:TP + ww] * 255; o[o[..., 3] == 0] = 0; nm = f'{g}-u-{tanda}{n}'; Image.fromarray(o).save(f'{D}/lapisan/{nm}.png', optimize=True); out[n] = nm
    return out
def geser_(m, d=TP):
    """letak mulut di tabel dalam piksel lapisan; kanvas kerjanya bergeser TP"""
    if isinstance(m, Lukis): return m.pindah(d)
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
    sp = importlib.util.spec_from_file_location('mulut_', f'{D}/mulut.py'); M = importlib.util.module_from_spec(sp); M.Mulut, M.Lukis, M.Pipih = Mulut, Lukis, Pipih; sp.loader.exec_module(M); A_ = lambda n, k=(): getattr(M, n, k); [os.remove(f) for f in glob.glob(f'{D}/lapisan/*-u-*.png')]; G = {g: bentuk(D, g, geser_(m)) for g, m in M.MULUT.items()}; TAMPIL = set()
    for berkas, mp3 in M.SUARA.items():
        J = json.load(open(f'{D}/{berkas}.json')); P = J['panel']; tanpa = 'mulai' not in P[0]
        if tanpa: W = {p['kode']: p for p in json.load(open(f'{A}/../daftar-cutscene.json'))['cutscene'][os.path.basename(D)]['panel']}; [p.update({k: W[p['kode']][k] for k in ('mulai', 'selesai', 'subtitle')}) for p in P]
        U = [u for u in ucapan(P) if not any(u[0] == q and u[3].startswith(s) for q, s in A_('DIAM'))]; mp3 = [(mp3, 0)] if isinstance(mp3, str) else mp3
        for p in P:
            kd = p['kode']; p['isi'] = [l for l in p['isi'] if '-u-' not in str(l.get('g', ''))]; u = A_('UCAP', {}).get(kd) or [(a, b) for k, a, b, t in U if k == kd]; isi = []; lama = p['selesai'] - p['mulai']
            for l in p['isi'] + [dict(g=q, _bayang=1) for q in ([A_('TAMBAH', {})[kd]] if kd in A_('TAMBAH', {}) else [])]:
                g = l.get('g')
                if l.get('_bayang'): x0, y0, x1, y1 = json.load(open(f"{D}/lapisan/{g.split('-L-')[0]}.json"))['kotak'][g.split('-L-')[1]]; l = dict(g=g, tinggi=y1 - y0, x=(x0 + x1) / 2 - 768, y=(y0 + y1) / 2 - 512, pivot=[.5, .5])
                else: isi.append(l)
                for q in [q for q in G if q.split('#')[0] == g]:
                    siapa = A_('SIAPA', {}).get(kd); pakai = u if siapa is None and '#' not in q or siapa == q else []; jd = A_('JADWAL', {}).get(kd)
                    if jd and jd[0] == q:
                        urut = jd[1]; L = {n: [dict(t=t, a=int(s == n), lengkung='lurus') for t, s in urut] for n in {s for _, s in urut}}; L = {n: [z for a_, b_ in zip([None] + v, v) for z in ([dict(t=round(b_['t'] - .002, 3), a=a_['a'], lengkung='lurus')] if a_ and a_['a'] != b_['a'] else []) + [b_]] for n, v in L.items()}
                    elif pakai:
                        rek, o = [r for r in mp3 if r[1] <= p['mulai'] + .01][-1]; t0, t1 = min(a for a, _ in pakai), max(b for _, b in pakai); L = dict(zip(('diam', 'rapat', 'antara'), suku_kata(f'{D}/vo/{rek}.mp3', p['mulai'] - o, lama, t0 - o, t1 - o)))
                        if 'terbuka' in G[q]: ts = sorted({z['t'] for v in L.values() for z in v}); L['terbuka'] = [dict(t=t, a=max(0, 1 - sum(nilai(v, t) for v in L.values())), lengkung='lurus') for t in ts]
                        if getattr(M.MULUT[q], 'dulu', False): tm = max(0, t0 - p['mulai'] - .15); L = {n: [dict(t=0, a=0, lengkung='lurus'), dict(t=round(tm, 3), a=0, lengkung='lurus')] + [dict(t=round(tm + .002, 3), a=nilai(v, tm), lengkung='lurus')] + [z for z in v if z['t'] > tm + .002] for n, v in L.items()}
                    elif kd in A_('TUTUP'): L = dict(diam=[dict(t=0, a=1)])
                    else: continue   # kalau bukan gilirannya bicara, mulutnya tetap seperti gambar CX
                    for n, ka in L.items():
                        if n not in G[q] or all(z['a'] == 0 for z in ka): continue
                        c = copy.deepcopy(l); c['g'] = G[q][n]; c['kunci'] = sorted([dict(z) for z in l.get('kunci', []) if set(z) - {'t', 'a', 'lengkung'}] + [dict(z) for z in ka], key=lambda z: z['t']); isi.append(c); TAMPIL.add(kd)
            if any('-u-' in str(l.get('g', '')) for l in isi): isi = [l for l in isi if l.get('g') not in A_('BUANG')]   # mulut lama diganti hanya di bidikan yang mendapat mulut baru
            p['isi'] = isi
            if tanpa: [p.pop(k) for k in ('mulai', 'selesai', 'subtitle')]
        json.dump(J, open(f'{D}/{berkas}.json', 'w'), ensure_ascii=False)
    print(os.path.basename(D), 'mulut bergerak:', ' '.join(sorted(TAMPIL)))
def nilai(v, t):
    q = [x for x in v if x['t'] <= t]; return q[-1]['a'] if q else v[0]['a']
if __name__ == '__main__': jalankan(os.path.abspath(sys.argv[1]))
