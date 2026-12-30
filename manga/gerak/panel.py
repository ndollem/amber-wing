#!/usr/bin/env python3
"""Lapisan dan gerak isi panel untuk halaman manga, dipakai gerak.py tiap misi. Semua koordinat pixel halaman 1536 x 1024.
Pilihan potong_panel (dict): k, L (folder lapisan), gambar, bentuk, P (garis kasar tiap tokoh, terdepan lebih dulu), dan bila perlu
keluar (bagian yang melewati garis), asli, inti, warna (tokoh yang dicari dari warnanya, misalnya damar), hapus, tanpa, matahari, anak, celah, lebih, latar, diam (latar yang tidak digeser: berhenti di dalam garis panel, tidak ditumbuhkan),
isi ('halus' untuk uap dan latar kabur, 'searah' untuk dinding beralur), lepas (tanpa sambungan di luar garis, untuk tokoh yang terangkat), sambung (seperti penuh, tetapi diisi mulus), dinding + bayangan (dinding seng di balik bayangan, dipulihkan), arah (daftar garis dan arah penerusan warna), kabur (melunakkan hasil arah), sambung_arah, rapi, bibir (lebar bukaan di luar garis), polos (lubangnya diisi satu warna, untuk langit), garis (langkah mengambil garis tepi gelap; kecil untuk malam hari), garis_luar, ikut, tambah, kurang (membetulkan potongan tokoh tertentu), tutup (daftar cara menutup lubang latar, lihat tutup.py), tetap (juga dibiarkan di latar, untuk damar yang bergerak di atas dirinya sendiri), persis (garisnya sudah tepat, dipakai apa adanya), penuh (tokoh yang disambung utuh di balik lapisan depannya)."""
import hashlib, inspect, json, os
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import cv2, numpy as np
from PIL import Image
import lapis as lp
cv2.setNumThreads(1)  # kalau tidak, pembagian proses untuk halaman berikutnya bisa macet
UK = (1024, 1536)

def simpan(L, nama, a, m, pad=16):
    ys, xs = np.nonzero(m); y0, y1, x0, x1 = max(0, ys.min() - pad), min(1024, ys.max() + 1 + pad), max(0, xs.min() - pad), min(1536, xs.max() + 1 + pad)
    Image.fromarray(np.dstack([a, m * 255]).astype('uint8')[y0:y1, x0:x1]).save(f'{L}/{nama}.png'); return (x0, y0, x1, y1)

def asal(f):
    """teks asal pemotong panel, untuk sidik jarinya: fungsi biasa, atau objek dengan isinya"""
    try: return inspect.getsource(f)
    except TypeError: return inspect.getsource(type(f)) + repr({k: v for k, v in getattr(f, '__self__', f).__dict__.items() if not hasattr(v, '__dict__')})
def potong_sekali(o):
    """potong_panel, tetapi dilewati kalau gambar, garis kasar, dan kodenya belum berubah"""
    c = f"{o['L']}/{o['k']}.json"; sidik = hashlib.md5(repr([{a: v for a, v in o.items() if a not in ('L', 'gambar', 'asli', 'latar', 'arah', 'sambung_arah')}, inspect.getsource(potong_panel), inspect.getsource(lp), [(p_, inspect.getsource(f_)) for p_, f_ in [*o.get('arah', ()), *o.get('sambung_arah', {}).items()]], asal(o['latar']) if o.get('latar') else '']).encode() + open(o['gambar'], 'rb').read()).hexdigest()
    if os.path.exists(c) and (q := json.load(open(c)))['sidik'] == sidik: return o['k'], q['kotak'], q['buka']
    cv2.setNumThreads(1); k, kotak, buka = potong_panel(o); 
    if 'tutup' in o or 'tutup_' in o:
        from tutup import tutup
        tutup(o['L'], k, kotak['latar'], np.array(Image.open(o['gambar']).convert('RGB')), o.get('tutup', []))
        for n, v in o.get('tutup_', {}).items(): tutup(o['L'], k, kotak[n], np.array(Image.open(o['gambar']).convert('RGB')), v, n)  # lapisan tokoh atau benda
    if 'lapis_' in o:  # lapisan tambahan yang digambar kode, misalnya mulut: {nama: fungsi(L, halaman asli[, kotak]) -> kotak}
        for n, f in o['lapis_'].items(): kotak[n] = f(o['L'], np.array(Image.open(o['gambar']).convert('RGB')), *([kotak] if 'kotak' in getattr(f, '__code__', f.func.__code__ if hasattr(f, 'func') else None).co_varnames else []))
    json.dump(dict(sidik=sidik, kotak={q: [int(z) for z in v] for q, v in kotak.items()}, buka=buka), open(c, 'w')); return k, kotak, buka

def potong_panel(o):
    """lapisan satu panel: latar yang lubangnya terisi, dan tiap tokoh. Mengembalikan kotak tiap lapisan dan garis bukaannya"""
    k, L, q = o['k'], o['L'], o['bentuk']; hal = np.array(Image.open(o['gambar']).convert('RGB')); asli = np.array(Image.open(o['asli']).convert('RGB')) if 'asli' in o else hal
    panel = lp.kurus(lp.poli(UK, q), 6); boleh = panel.copy(); krem = (asli[..., 0] > 236) & (asli[..., 1] > 226) & (asli[..., 2] > 205); K = o.get('keluar')
    KP = lp.poli(UK, *K) if K else np.zeros(UK, bool)
    if K: boleh |= (cv2.morphologyEx((panel | KP).astype('uint8'), cv2.MORPH_CLOSE, lp.bulat(12)) > 0) & lp.gemuk(KP, 14) & ~krem & (KP | panel | lp.gemuk(KP, 3) & lp.poli(UK, q))
    P = o.get('P', {}); inti = o.get('inti', {}); warna = o.get('warna', {}); topeng, sudah = {}, np.zeros(UK, bool)
    for nm, v in P.items():
        v = v if isinstance(v[0], list) else [v]; ks = lp.poli(UK, *v); topeng[nm] = (ks & boleh) if nm == 'kaca' else lp.sewarna(asli, ks & boleh & ~sudah, warna[nm]) if nm in warna else lp.gemuk(ks, 1) & boleh & ~sudah if nm in o.get('persis', ()) else lp.potong(asli, ks, boleh & ~sudah, dalam=16 if ks.sum() > 9000 else 6, lebih=o.get('lebih', 2), garis=o.get('garis', 14), inti=lp.poli(UK, *inti[nm]) if nm in inti else None)
        kd = o.get('keluar_dari', list(P)[0])
        if K and (nm in kd if isinstance(kd, list) else nm == kd):  # bagian yang keluar garis diambil utuh, tanpa garis panel dan sela kremnya
            garis = lp.poli(UK, q) & ~lp.kurus(lp.poli(UK, q), 7) | lp.gemuk(lp.poli(UK, q), 3) & ~lp.poli(UK, q); navy = (asli.astype(int).sum(2) < 200) & (asli[..., 2] > asli[..., 0]); t = KP & ~krem & ~(garis & navy)
            if isinstance(kd, list): t &= lp.gemuk(ks, 4)  # tiap tokoh hanya mengambil bagiannya sendiri
            if nm in warna: t &= asli[..., 0].astype(int) - asli[..., 2] > 25  # langit di sela damar tidak ikut keluar garis
            t = cv2.morphologyEx(t.astype('uint8'), cv2.MORPH_OPEN, lp.bulat(2)) > 0; mm = topeng[nm] & ~(lp.gemuk(KP, 16) & ~panel) | t & ~sudah
            mm = (cv2.morphologyEx(mm.astype('uint8'), cv2.MORPH_CLOSE, lp.bulat(5)) > 0) & (panel | lp.gemuk(KP, 2)) & ~krem & ~sudah; lab, n_ = lp.nd.label(mm); u = lp.nd.sum(mm, lab, range(1, n_ + 1)); topeng[nm] = np.isin(lab, 1 + np.nonzero(u > 350)[0])
        t = topeng[nm]
        if nm in o.get('garis_luar', ()): t = t | lp.gemuk(t, 4) & (asli.astype(int).sum(2) < 215) & boleh & ~sudah  # garis tepi gelapnya ikut, tidak tertinggal di latar
        for v, terang in [o[z_][nm] for z_ in ('ikut', 'ikut2', 'ikut3') if nm in o.get(z_, {})]: t = t | lp.poli(UK, *(v if isinstance(v[0], list) else [v])) & (asli.astype(int).sum(2) < terang) & boleh & ~sudah  # helai rambut dan bagian gelap lain di daerah ini
        if nm in o.get('tambah', {}): v = o['tambah'][nm]; t = t | lp.poli(UK, *(v if isinstance(v[0], list) else [v])) & boleh & ~sudah
        if nm in o.get('kurang', {}): v = o['kurang'][nm]; t = t & ~lp.poli(UK, *(v if isinstance(v[0], list) else [v]))
        if nm in o.get('tanpa_tanah', {}): v = o['tanpa_tanah'][nm]; f_ = asli.astype(int); t = t & ~(lp.poli(UK, *(v if isinstance(v[0], list) else [v])) & (f_.sum(2) > 330) & (f_[..., 2] > f_[..., 0] * .72))  # tanah ungu di sela sepatu tidak ikut
        topeng[nm] = t; sudah |= topeng[nm]
    kotak = {}; lubang = sudah.copy()
    for nm in o.get('tetap', ()): lubang &= ~topeng[nm]
    if o.get('tetap'): lubang = lp.gemuk(np.any([topeng[n] for n in topeng if n not in o['tetap']], 0), 1) if len(topeng) > len(o['tetap']) else lubang
    tepi = lp.gemuk(panel, 16) & ~panel
    if 'hapus' in o: lubang |= lp.poli(UK, *o['hapus'])
    if o.get('latar'): kotak |= o['latar'](k, L, asli, panel, tepi)
    else:
        lubang = lp.gemuk(lubang, o.get('celah', 12)) & panel if 'kaca' not in P else np.zeros(UK, bool); tp = lp.poli(UK, *o['tanpa']) if 'tanpa' in o else None; c = lp.isi_halus(hal, lubang, panel) if o.get('isi') == 'halus' else lp.isi_searah(hal, lubang, panel, tp, o.get('alur')) if o.get('isi') == 'searah' else lp.isi_latar(hal, lubang, panel, tp, batas=o.get('batas'))
        if o.get('polos'): c[lubang] = np.median(hal[lp.gemuk(lubang, 8) & panel & ~lubang], 0)  # langit polos: satu warna, tanpa bekas bendanya
        if 'dinding' in o: by = np.any([topeng[n] for n in o['bayangan']], 0); c = lp.pulih_bayangan(hal, by, lp.poli(UK, *o['dinding']) & panel & ~np.any([topeng[n] for n in topeng if n not in o['bayangan']], 0), lp.gemuk(by, 12) & panel, panel)
        for pl, ar in o.get('arah', ()): q3 = lubang & lp.poli(UK, pl); d3 = lp.isi_arah(hal, lubang, panel, ar); d3 = cv2.GaussianBlur(d3, (0, 0), o['kabur']) if 'kabur' in o else d3; c[q3] = d3[q3]  # bagian lubang yang diteruskan menurut arah bendanya
        if 'matahari' in o: x, y, r, w = o['matahari']; yy, xx = np.mgrid[0:1024, 0:1536] // 3 * 3 + 1; c[lubang & (np.hypot(xx - x, yy - y) < r)] = w
        if 'rapat' in o: r_ = lubang & ~sudah & lp.poli(UK, *o['rapat']); c[r_] = hal[r_]  # tepat di pinggir tokoh ini latarnya tetap gambar asli
        c, m = (c, panel) if o.get('diam') else lp.tumbuh(c, panel, tepi); kotak['latar'] = simpan(L, f'{k}-L-latar', c, m, 0)
    depan = np.zeros(UK, bool)
    for nm, m in topeng.items():
        # sambung ke bawah lapisan di depannya, dan sedikit melewati garis panel supaya tidak ada celah saat bergerak
        ke = (lp.gemuk(m, 14) & depan) | (lp.gemuk(m, 16) & ~panel & ~boleh & ~lp.gemuk(KP, 22) & lp.gemuk(m & panel & ~lp.kurus(panel, 5), 17)) if nm != 'kaca' else lp.gemuk(m, 14)
        if nm in o.get('penuh', ()): v = P[nm]; ke |= lp.poli(UK, *(v if isinstance(v[0], list) else [v])) & lp.gemuk(depan, 3)  # terus utuh di balik lapisan depannya
        if nm in o.get('lepas', ()): ke &= False  # tokoh yang terangkat dari tepi panel: tanpa sambungan di luar garis
        if nm in o.get('tetap', ()): ke &= False  # masih ada di latar, jadi tidak perlu disambung
        c, mm = lp.tumbuh(asli, m, ke)
        if nm in o.get('sambung', ()):  # bagian yang tertutup lapisan depannya diisi mulus dari warna tokoh itu sendiri
            v = P[nm]; ke |= lp.poli(UK, *(v if isinstance(v[0], list) else [v])) & lp.gemuk(depan, 3); inti_ = lp.kurus(m, 3); c = lp.isi_halus(asli, (ke | m) & ~inti_, ke | m); c[m] = asli[m]; mm = m | ke
            if nm in o.get('rapi', ()): mm &= m | lp.gemuk(lp.poli(UK, *(v if isinstance(v[0], list) else [v])), 1)
            if nm in o.get('sambung_arah', {}): d3 = lp.isi_arah(asli, ke & ~m, ke | m, o['sambung_arah'][nm]); c[ke & ~m] = d3[ke & ~m]
        if nm in o.get('penuh', ()) and 'kain_badan' in o: q = asli.astype(int); s = m & (q[..., 0] < 150) & (q.sum(2) > 260) & (q[..., 2] > q[..., 1] + 20); d, _ = lp.tumbuh(asli, s, ke); c[ke & ~m] = d[ke & ~m]  # yang tertutup lengan diisi warna bajunya saja
        kotak[nm] = simpan(L, f'{k}-L-{nm}', c, mm); depan |= m
    for nm, (induk, v) in o.get('anak', {}).items():
        m = lp.poli(UK, v) & topeng.get(induk, panel); c, mm = lp.tumbuh(asli, m, lp.gemuk(m, 8)) if nm.startswith('kaca') else (asli, m); kotak[nm] = simpan(L, f'{k}-L-{nm}', c, mm)
    buka = None
    if K: m = lp.poli(UK, q) | lp.gemuk(lp.poli(UK, *K), o.get('bibir', 12)); g, _ = cv2.findContours(m.astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_TC89_L1); g = cv2.approxPolyDP(max(g, key=cv2.contourArea), 1.2, True)[:, 0]; buka = [[float(x - 768), float(y - 512)] for x, y in g]
    return k, kotak, buka

def peta(L, nama, kotak, kain, badan, hanya=None, gaya=None, utuh=False):
    x0, y0, x1, y1 = kotak; giliran = np.zeros(UK, 'float32'); lunak = {'tiup': 8, 'tawa': 9}.get(gaya, 5); m = np.zeros((2, 1024, 1536), 'float32'); yy, xx = np.mgrid[0:1024, 0:1536]
    for i, (v, akar) in enumerate(kain):
        q = lp.poli(UK, v); giliran[lp.gemuk(q, 20) & (m[0] < .05)] = (.13 + i * .37) % 1
        if akar: d = np.hypot(xx - akar[0], yy - akar[1]); w = np.clip(d / max(1, d[q].max()), 0, 1) ** (1.7 if gaya == 'tiup' else 1.2) * q
        else: w = q * 1.
        m[0] = np.maximum(m[0], cv2.GaussianBlur(w.astype('float32'), (0, 0), lunak))
    if hanya: a = np.array(Image.open(f'{L}/{nama}.png').convert('RGB')); d = np.zeros(UK, bool); d[y0:y1, x0:x1] = (a[..., 0] > 130) & (a[..., 0].astype(int) - a[..., 2] > 75); m[0] *= cv2.GaussianBlur((cv2.morphologyEx(d.astype('uint8'), cv2.MORPH_OPEN, lp.bulat(2)) * 1.).astype('float32'), (0, 0), 2.5)  # hanya yang berwarna damar
    if isinstance(badan, list): m = np.stack([m[0] * (1 if utuh else 0), *[cv2.GaussianBlur(lp.poli(UK, b[0]).astype('float32'), (0, 0), 7) for b in badan]])
    elif badan: m[1] = cv2.GaussianBlur(lp.poli(UK, badan[0]).astype('float32'), (0, 0), 4)
    Image.merge('RGB', [Image.fromarray((np.clip(x, 0, 1) * 255).astype('uint8')[y0:y1, x0:x1]) for x in (m if len(m) == 3 else (*m, giliran if gaya == 'tawa' else m[0] * 0))]).save(f'{L}/peta-{nama}.png')

def isi_panel(H, k, L, kotak, buka, lama, kode=None):
    """pilihan lapisan utuh=True: kain tetap bergerak walau panelnya juga punya gerak badan, dan petanya milik bidikan ini sendiri (tanpa itu, bidikan lain dari panel yang sama menimpanya)"""
    out = []; besar = [kotak[n] for n, o in H[k] if n and 'maju' in o]; pus = None
    if besar: x0, y0, x1, y1 = max(besar, key=lambda q: (q[2] - q[0]) * (q[3] - q[1])); pus = ((x0 + x1) / 2 - 768, y0 + (y1 - y0) * .8 - 512)  # titik tumpu bersama semua lapisan yang maju
    for nm, o in H[k]:
        o = dict(o)
        if nm and 'maju' in o: o['maju'] = dict(s=o['maju'], lama=round(lama, 2), x=pus[0], y=pus[1])
        if nm is None:
            for a, b in (('x', 768), ('y', 512)):
                if a in o and o['jenis'] != 'cahaya': o[a] -= b
            if 'batas' in o: o['batas'] = [o['batas'][0] - 768, o['batas'][1] - 512, *o['batas'][2:]]
            if 'kotak' in o: x0, y0, x1, y1 = o['kotak']; o['kotak'] = [x0 - 768, y0 - 512, x1 - 768, y1 - 512]
            out.append(o); continue
        x0, y0, x1, y1 = kotak[nm]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; px, py = o.pop('piv', None) or ((cx, cy) if nm == 'latar' else (cx, y1)); g = f'{k}-L-{nm}'; l = dict(g=g, tinggi=y1 - y0, x=px - 768, y=py - 512, pivot=[round((px - x0) / (x1 - x0), 4), round((py - y0) / (y1 - y0), 4)])
        mundur, kain, alun, badan, ling = o.pop('mundur', None), o.pop('kain', ()), o.pop('alun', None), o.pop('badan', None), o.pop('lingkar', None); ks = o.pop('kunci', None)
        gx = o.pop('kunci_x', (0, 0)); utuh = o.pop('utuh', False); gp = f'{kode}-L-{nm}' if utuh and kode else g
        if mundur: ks = [dict(t=0, s=mundur[0], x=gx[0], y=0), dict(t=round(lama, 2), s=mundur[1], x=gx[1], y=0, lengkung='lurus')]
        if ks: l['kunci'] = [{**q, **({'x': q['x'] + l['x']} if 'x' in q else {}), **({'y': q['y'] + l['y']} if 'y' in q else {})} for q in ks]
        if kain and alun or badan:
            peta(L, gp, kotak[nm], kain if alun else (), badan, o.pop('hanya', None), (alun or {}).get('gaya'), utuh); l['peta'] = f'peta-{gp}'; l['alun'] = alun or dict(kuat=0)
            if badan: l['badan'] = [dict(titik=[b[1][0] - x0, b[1][1] - y0], ikut=0, **(b[2] if b[2].keys() & {'gemetar', 'kunci'} else dict(ayun=b[2]))) for b in (badan if isinstance(badan, list) else [badan])]
        if o.get('dalam') == 0: o.pop('dalam')
        if ling: l['buka'] = [[round(x - 768, 1), round(y - 512, 1)] for x, y in lp.elips(*ling)]
        elif buka and nm != 'latar' and nm not in ('berdua',) or buka and k == 'L3P2' and nm != 'latar': l['buka'] = buka
        out.append({**l, **o})
    return out

# nada gerak yang sering dipakai
ay = lambda kuat, tempo, sumbu='y', fase=0: dict(jenis='ayun', kuat=kuat, tempo=tempo, sumbu=sumbu, fase=fase)
def Lt(kain=(), alun=None, mundur=(1.09, 1.02), **o): return ('latar', dict(kain=kain, alun=alun, mundur=mundur, **o))
def Lp(nm, dalam=.14, kain=(), alun=None, **o): return (nm, dict(dalam=dalam, kain=kain, alun=alun, **o))
def tiup(kuat, arah=-1, naik=-.12, lambat=.5, kibar=0, panjang=110, tempo=.8): return dict(gaya='tiup', kuat=kuat, arah=[arah, naik], lambat=lambat, kibar=kibar, panjang=panjang, tempo=tempo)
RAMBUT, SYAL, TALI = tiup(8), tiup(15, kibar=.4, lambat=.7), tiup(6, naik=0, lambat=.35); TAWA = dict(gaya='tawa', kuat=4.5); LAUT = dict(kuat=.8, panjang=60, tempo=.4); GELAK = lambda kuat, fase=0: dict(jenis='tawa', kuat=kuat, tempo=2.3, fase=fase)
NAPAS = [ay(1.4, .24)]; J_ = lambda jenis, **o: (None, dict(jenis=jenis, **o))
daun = lambda x0, y0, x1, y1, n=4, besar=15, laju=70, **o: J_('daun', kotak=[x0, y0, x1, y1], n=n, besar=besar, laju=laju, **o)
garis = lambda x0, y0, x1, y1, n=7, **o: J_('angin', kotak=[x0, y0, x1, y1], n=n, **o)
kilau = lambda x0, y0, x1, y1, n=30, **o: J_('kilau', kotak=[x0, y0, x1, y1], n=n, **o)
kt = lambda *v: [dict(t=t, **o) for t, o in v]

def susun(gambar, urut, L, BENTUK, P, LAIN, H, batas=6000):
    """satu halaman: potong semua panelnya, lalu rangkai kamera, lapisan, dan subtitle. urut = (kode, mulai, selesai, peralihan, kamera, guncangan, subtitle[, tambahan]). Kode dengan huruf tambahan (R4b) memakai potongan panel yang sama.
    Kamera: J, J2, angka (panel utuh dengan kelonggaran itu), (x, y, <= 9) = perbesaran yang selalu di dalam panel, (x, y, lebar) = bingkai bebas dalam pixel halaman"""
    from multiprocessing import Pool
    import sys, jalur as j
    J, J2 = 'jauh', 'lebih jauh'
    with Pool(4) as po: lapis = {k: (a, b) for k, a, b in po.map(potong_sekali, [dict(k=k, L=L, gambar=f'{L}/{gambar}.png', bentuk=BENTUK[k], P=P.get(k, {}), batas=batas, **(dict(diam=True) if all(q[1].get('mundur') in (None, (1.0, 1.0)) for kk in H if kk[:2] == k for q in H[kk][:1]) else {}), **LAIN.get(k, {})) for k in {k[:2] for k, *_ in urut}], chunksize=1)}
    out = []
    for k, m, s, tr, kam, guncang, sub, *lain in urut:
        q2 = k[:2]; b = [(x - 768, y - 512) for x, y in BENTUK[q2]]; xs, ys = zip(*b); ks = []
        for t, q in kam: ks.append(dict(t=t, **(dict(x=q[0] - 768, y=q[1] - 512, r=0, lebar=q[2], isi=0) if q not in (J, J2) and not isinstance(q, float) and q[2] > 9 else j.utuh(b, 0, q) if isinstance(q, float) else j.utuh(b, 0, 1.05 if q == J else 1.24) if q in (J, J2) else j.dekat(b, (q[0] - 768 - min(xs)) / (max(xs) - min(xs)), (q[1] - 512 - min(ys)) / (max(ys) - min(ys)), q[2], 0))))
        keluar = j.periksa(b, ks)
        if keluar: sys.exit(f'{k}: kamera keluar dari panel di detik {keluar}')
        u = j.utuh(b); x = dict(kode=k, mulai=m, selesai=s, unit_per_meter=100, halaman=dict(bentuk=[[round(x, 1), round(y, 1)] for x, y in b], pusat=[u['x'], u['y'], u['lebar']]), kamera=dict(kunci=ks), isi=[dict(g=gambar, tinggi=1024), *isi_panel({q2: H[k]}, q2, L, *lapis[q2], s - m, k)], subtitle=[dict(mulai=t, id=a, en=c) for t, a, c in sub])
        if tr[0] != 'potong': x['transisi'] = dict(jenis=tr[0], lama=tr[1])
        if guncang: x['momen'] = [dict(t=a, jenis='guncang', kuat=c, lama=d) for a, c, d in guncang]
        K = LAIN.get(q2, {}).get('keluar')
        if K and not P.get(q2):  # gambar utuh: bagian yang melewati garis ikut terang, tanpa sela kremnya
            h = np.array(Image.open(f'{L}/{gambar}.png').convert('RGB')); dalam = lp.kurus(lp.poli(UK, BENTUK[q2]), 9); m = lp.poli(UK, *K) & ~dalam & ~((h[..., 0] > 236) & (h[..., 1] > 226) & (h[..., 2] > 205)); m = lp.kurus(m, 1); g, _ = cv2.findContours(m.astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_TC89_L1)
            x['halaman']['keluar'] = [[[float(u - 768), float(v - 512)] for u, v in cv2.approxPolyDP(c, .8, True)[:, 0]] for c in g if cv2.contourArea(c) > 60]
        if not P.get(q2) or H[k][0][1].get('mundur') == (1.0, 1.0):  # topeng sedikit lebih kecil, supaya sela krem di tepi miring tidak ikut
            from shapely.geometry import Polygon
            x['halaman']['bentuk'] = [[round(u, 1), round(v, 1)] for u, v in Polygon(b).buffer(-6, join_style=2).exterior.coords[:-1]]
        if not P.get(q2) and len(x['isi']) > 1 and x['isi'][1].get('g', '').endswith('-L-latar') and 'peta' not in x['isi'][1] and not LAIN.get(q2, {}).get('sendiri'): x['isi'].pop(1)  # gambar utuh: halaman aslinya sudah cukup
        if lain: x |= lain[0]
        out.append(x)
    return out
