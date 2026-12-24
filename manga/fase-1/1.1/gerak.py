#!/usr/bin/env python3
"""Gerak 1.1 di atas halaman manganya. Pakai: python3 manga/fase-1/1.1/gerak.py   -> gerak-buka.json, gerak-tutup.json, lapisan/
Titik pandang ditulis dalam pixel halaman (1536 x 1024). J = panel utuh dengan garis miringnya. Waktu dari manga/daftar-cutscene.json."""
import json, os, sys
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); M = f'{D}/../..'; sys.path.insert(0, f'{M}/gerak')
import jalur as j
J, J2, J3 = 'jauh', 'lebih jauh', 'termasuk yang keluar garis'
# kode: (peralihan, [(detik, J atau (x, y, perbesaran))], tambahan)
daun = lambda n, upm: dict(jenis='daun', n=n, unit=upm)
sinar = lambda x, y, r, k=.22: dict(jenis='cahaya', x=x - 768, y=y - 512, jari=r, kuat=k, denyut=.25, tempo=.2, warna='#ffd766')
G = {
'L1P1': (('gelap', 1.0), [(0, J), (1.5, J), (8, (270, 170, .92))], {}),
'L1P2': (('larut', .8), [(0, (770, 80, .85)), (3, (770, 80, .85)), (7.5, (700, 190, .8))], {}),
'L1P3': (('terbang', .7), [(0, J), (1.4, J), (4.3, (1210, 240, .8))], {}),
'L1P4': (('larut', .8), [(0, J), (1.6, J), (6, (450, 510, .6))], dict(isi=[daun(7, 65), sinar(597, 416, 90)])),
'L1P5': (('potong', 0), [(0, J), (1.2, J), (5, (1160, 500, .72))], dict(isi=[daun(4, 90)])),
'L1P6': (('larut', .6), [(0, (330, 880, .95)), (3, (285, 790, .92)), (4.6, (285, 780, .85)), (7.7, J)], dict(isi=[sinar(378, 830, 120)])),
'L1P7': (('terbang', .55), [(0, J), (.8, J), (4.4, (800, 775, .98))], {}),
'L1P8': (('terbang', .55), [(0, J), (.5, J), (2.9, (1240, 750, .92))], {}),
'L2P1': (('larut', .8), [(0, J), (1.4, J), (3, (400, 130, .5)), (4.8, (400, 130, .5)), (8.4, (1400, 340, .42)), (10, (1410, 345, .38))], dict(isi=[sinar(250, 205, 150)])),
'L2P2': (('larut', .6), [(0, J), (2.2, J), (4.6, (190, 780, .95)), (9.4, (250, 800, .72))], {}),
'L2P3': (('potong', 0), [(0, J), (1, J), (5, (650, 710, .9)), (7.2, (650, 710, .85)), (10.4, (860, 640, .8))], {}),
'L2P4': (('larut', .5), [(0, J), (3.4, J), (8.6, (1300, 560, .72))], {}),
'L3P1': (('larut', .9), [(0, J), (1.8, J), (6.3, (290, 270, .78))], {}),
'L3P2': (('potong', 0), [(0, J), (1.2, J), (4.2, (800, 260, .95))], dict(momen=[(.25, .7, .5)])),
'L3P3': (('larut', .4), [(0, (1150, 170, .95)), (4.4, (1190, 180, .82)), (7.4, (1370, 210, .72))], {}),
'L3P4': (('potong', 0), [(0, J), (2, J), (7.6, (270, 460, .85))], {}),
'L3P5': (('terbang', .6), [(0, J2), (4.1, J)], dict(isi=[daun(6, 200)])),
'L3P6': (('larut', .4), [(0, J), (.7, J), (4, (1370, 440, .82))], dict(isi=[daun(3, 300)])),
'L3P7': (('potong', 0), [(0, J), (1, J), (3.9, (200, 790, .82))], {}),
'L3P8': (('larut', .5), [(0, (690, 850, .8)), (3.7, J)], {}),
'L3P9': (('larut', .7), [(0, (1130, 860, .7)), (.8, (1130, 860, .7)), (4.4, J)], dict(isi=[daun(4, 105), sinar(1017, 770, 80)])),
'L4P1': (('larut', .7), [(0, (280, 90, .8)), (1.6, (280, 90, .8)), (4.8, (290, 260, .92))], {}),
'L4P2': (('larut', .4), [(0, J), (.8, J), (3.7, (770, 150, .88))], {}),
'L4P3': (('larut', .4), [(0, J), (1.5, J), (5.8, (1190, 140, .85))], {}),
'L4P4': (('potong', 0), [(0, J2), (.5, J), (3.4, J)], dict(momen=[(.1, .4, .5)])),
'L4P5': (('larut', .4), [(0, J), (1.4, J), (3.6, (630, 505, .82)), (7.2, (630, 520, .8))], {}),
'L4P6': (('larut', .4), [(0, J), (1.2, J), (4.8, (980, 450, .85))], {}),
'L4P7': (('larut', .5), [(0, J), (1.4, J), (5.1, (1360, 490, .9))], {}),
'L4P8': (('gelap', 1.0), [(0, J), (1, J), (4.1, (380, 830, .72))], dict(isi=[daun(3, 110)])),
'L4P9': (('larut', .8), [(0, (780, 790, .72)), (3, (790, 790, .72)), (6.8, J)], {}),
'L4P10': (('larut', .8), [(0, J), (2.4, J), (4.8, (1170, 800, .8)), (7.3, (1330, 850, .8))], {}),
'L5P1': (('potong', 0), [(0, J), (2, J), (6.7, (290, 180, .85))], {}),
'L5P2': (('larut', .5), [(0, (690, 160, .8)), (3, (700, 170, .8)), (6.5, J)], {}),
'L5P3': (('larut', .4), [(0, (1260, 170, .85)), (1.2, (1260, 170, .85)), (2.6, J3), (5.3, J3)], {}),
'L5P4': (('larut', .5), [(0, J), (1.4, J), (3.4, (240, 490, .8)), (5.1, (420, 480, .75))], {}),
'L5P5': (('larut', .4), [(0, J), (1.4, J), (4.5, (715, 500, .98))], {}),
'L5P6': (('terbang', .5), [(0, J), (1, J), (4.2, (1230, 590, .92))], {}),
'L5P7': (('potong', 0), [(0, J2), (2.1, J)], {}),
'L5P8': (('larut', .8), [(0, (690, 860, .8)), (1.6, (690, 860, .8)), (6.6, J)], dict(isi=[sinar(825, 770, 90)])),
'L5P9': (('larut', 1.4), [(0, (1270, 930, .5)), (3, (1270, 930, .5)), (9.5, J)], dict(gelap=[dict(t=0, a=0), dict(t=9.2, a=0), dict(t=10.3, a=1)])),
}
# bagian tokoh yang melewati garis panelnya, dalam pixel halaman. Warna sela krem dibuang otomatis
KELUAR = {
'L1P3': [[(1080, 0), (1262, 0), (1262, 34), (1080, 34)], [(1000, 312), (1192, 318), (1195, 345), (1180, 362), (1060, 372), (1008, 352)], [(1195, 318), (1398, 318), (1396, 362), (1350, 386), (1300, 392), (1266, 386), (1240, 350)]],
'L1P6': [[(245, 626), (345, 626), (345, 664), (245, 664)], [(476, 832), (524, 830), (608, 884), (602, 886), (558, 866), (520, 880), (476, 908)]],
'L2P1': [[(285, 5), (455, 5), (455, 33), (285, 33)], [(306, 505), (516, 480), (512, 560), (482, 700), (462, 850), (472, 1022), (352, 1022), (362, 940), (374, 850), (338, 700), (308, 580)]],
'L2P3': [[(980, 700), (1020, 704), (1020, 738), (980, 748)]],
'L3P2': [[(585, 0), (728, 0), (728, 34), (585, 34)], [(890, 70), (1022, 110), (1016, 126), (930, 112), (890, 118)]],
'L3P5': [[(714, 655), (792, 655), (786, 720), (714, 720)], [(886, 655), (988, 655), (982, 708), (900, 708)]],
'L4P4': [[(440, 578), (497, 578), (492, 632), (440, 692), (400, 692)], [(303, 678), (357, 678), (357, 697), (303, 697)]],
'L4P8': [[(490, 872), (552, 887), (547, 902), (490, 910)]],
'L5P3': [[(1056, 335), (1254, 335), (1248, 440), (1214, 472), (1108, 470), (1092, 392), (1066, 366)]],
}

# tambalan.png: empat kotak pengganti. kode: (kotak di tambalan, geser tegak 0 = atas .. 1 = bawah, geser mendatar)
TAMBAL = {'L1P1': ((31, 32, 752, 497), .35, .5), 'L5P5': ((785, 32, 1505, 497), .5, .35), 'L5P6': ((31, 528, 752, 993), .9, .5), 'L5P7': ((785, 528, 1505, 993), .75, .5)}

def halaman(n, panel):
    """halaman dengan panel tangan yang sudah diganti. Lembar aslinya tidak diubah"""
    a = Image.open(f'{D}/lembar-{n}.png').convert('RGB'); t = Image.open(f'{D}/tambalan.png').convert('RGB'); b = {k: [(x * 15.36, y * 10.24) for x, y in v] for k, v in panel.items() if k[1] == str(n)}
    def topeng(q, tepi=0): m = Image.new('L', a.size); d = ImageDraw.Draw(m); d.polygon(q, fill=255); tepi and d.line(q + q[:2], fill=255, width=tepi, joint='curve'); return np.array(m) > 0
    if n == 5:  # bekas jari lama yang keluar garis: sela kembali krem, langit panel 8 disalin dari sebelahnya
        v = np.array(a); a.paste(a.crop((950, 712, 1010, 730)), (890, 712)); v = np.array(a); semua = np.any([topeng(q, 7) for q in b.values()] + [topeng(q) for q in KELUAR['L5P3']], 0); m = np.zeros_like(semua); m[355:712, 780:1040] = True; v[m & ~semua] = (254, 246, 230); a = Image.fromarray(v)
    for k, (kotak, gy, gx) in TAMBAL.items():
        if k not in b: continue
        q = b[k]; xs, ys = zip(*q); w, h = round(max(xs) - min(xs)), round(max(ys) - min(ys)); p = t.crop(kotak); z = max(w / p.width, h / p.height); p = p.resize((round(p.width * z), round(p.height * z)), Image.LANCZOS); x, y = round((p.width - w) * gx), round((p.height - h) * gy)
        a.paste(p.crop((x, y, x + w, y + h)), (round(min(xs)), round(min(ys))), Image.fromarray((topeng(q) * 255).astype('uint8')).crop((round(min(xs)), round(min(ys)), round(min(xs)) + w, round(min(ys)) + h)))
    d = ImageDraw.Draw(a)
    for k in [k for k in b if k in TAMBAL or k == 'L5P8']: d.line(b[k] + b[k][:2], fill=(28, 20, 78), width=5, joint='curve')
    return a


# ---------- isi panel yang bergerak ----------
sys.path.insert(0, D)
import potongan as pt, lapis as lp, cv2
UK = (1024, 1536)

def simpan(L, nama, a, m, pad=16):
    ys, xs = np.nonzero(m); y0, y1, x0, x1 = max(0, ys.min() - pad), min(1024, ys.max() + 1 + pad), max(0, xs.min() - pad), min(1536, xs.max() + 1 + pad)
    Image.fromarray(np.dstack([a, m * 255]).astype('uint8')[y0:y1, x0:x1]).save(f'{L}/{nama}.png'); return (x0, y0, x1, y1)

def potong_sekali(a_):
    """potong_panel, tetapi dilewati kalau gambar, garis kasar, dan kodenya belum berubah"""
    import hashlib, inspect; k, L, b = a_; c = f'{L}/{k}.json'; sidik = hashlib.md5(repr([b, KELUAR.get(k), *[getattr(pt, x).get(k) for x in ('P', 'ANAK', 'HAPUS', 'TANPA', 'INTI', 'MATAHARI')], inspect.getsource(potong_panel), inspect.getsource(lp)]).encode() + open(f'{L}/lembar-{k[1]}.png', 'rb').read()).hexdigest()
    if os.path.exists(c) and (o := json.load(open(c)))['sidik'] == sidik: return k, o['kotak'], o['buka']
    cv2.setNumThreads(1); k, kotak, buka = potong_panel(a_); json.dump(dict(sidik=sidik, kotak={q: [int(z) for z in v] for q, v in kotak.items()}, buka=buka), open(c, 'w')); return k, kotak, buka

def potong_panel(a_):
    """lapisan satu panel: latar yang lubangnya terisi, dan tiap tokoh. Mengembalikan kotak tiap lapisan dan garis bukaannya"""
    k, L, bentuk = a_; n = k[1]; hal = np.array(Image.open(f'{L}/lembar-{n}.png').convert('RGB')); asli = np.array(Image.open(f'{D}/lembar-{n}.png').convert('RGB')) if k == 'L5P3' else hal
    q = [(x * 15.36, y * 10.24) for x, y in bentuk]; panel = lp.kurus(lp.poli(UK, q), 6); boleh = panel.copy(); krem = (asli[..., 0] > 236) & (asli[..., 1] > 226) & (asli[..., 2] > 205); K = KELUAR.get(k)
    KP = lp.poli(UK, *K) if K else np.zeros(UK, bool)
    if K: boleh |= (cv2.morphologyEx((panel | KP).astype('uint8'), cv2.MORPH_CLOSE, lp.bulat(12)) > 0) & lp.gemuk(KP, 14) & ~krem & (KP | panel | lp.gemuk(KP, 3) & lp.poli(UK, q))
    P = pt.P.get(k, {}); topeng, sudah = {}, np.zeros(UK, bool)
    for nm, v in P.items():
        v = v if isinstance(v[0], list) else [v]; ks = lp.poli(UK, *v); topeng[nm] = (ks & boleh) if nm == 'kaca' else lp.potong(asli, ks, boleh & ~sudah, dalam=16 if ks.sum() > 9000 else 6, lebih=1 if k in ('L2P3', 'L1P7', 'L2P1', 'L5P4') else 2, inti=lp.poli(UK, v[0]) if k == 'L4P9' and nm == 'perahu' else lp.poli(UK, *pt.INTI[k][nm]) if nm in pt.INTI.get(k, {}) else None)
        if K and nm == pt.KELUAR_DARI.get(k, list(P)[0]):  # bagian yang keluar garis diambil utuh, tanpa garis panel dan sela kremnya
            garis = lp.poli(UK, q) & ~lp.kurus(lp.poli(UK, q), 7) | lp.gemuk(lp.poli(UK, q), 3) & ~lp.poli(UK, q); navy = (asli.astype(int).sum(2) < 200) & (asli[..., 2] > asli[..., 0]); t = KP & ~krem & ~(garis & navy); t = cv2.morphologyEx(t.astype('uint8'), cv2.MORPH_OPEN, lp.bulat(2)) > 0; mm = topeng[nm] & ~(lp.gemuk(KP, 16) & ~panel) | t & ~sudah
            mm = (cv2.morphologyEx(mm.astype('uint8'), cv2.MORPH_CLOSE, lp.bulat(5)) > 0) & (panel | lp.gemuk(KP, 2)) & ~krem & ~sudah; lab, n_ = lp.nd.label(mm); u = lp.nd.sum(mm, lab, range(1, n_ + 1)); topeng[nm] = np.isin(lab, 1 + np.nonzero(u > 350)[0])
        sudah |= topeng[nm]
    kotak = {}; lubang = sudah.copy(); tepi = lp.gemuk(panel, 16) & ~panel
    if k in pt.HAPUS: lubang |= lp.poli(UK, *pt.HAPUS[k])
    if k == 'L5P1':  # latar yang terlihat hanya langit di dalam pipa; pipanya sendiri menjadi lapisan terdepan
        lub = lp.poli(UK, lp.elips(253, 184, 133, 141)); jari = (asli[..., 0] > 150) & lp.poli(UK, [(160, 262), (225, 262), (225, 325), (160, 325)], [(285, 290), (335, 290), (335, 335), (285, 335)]); pipa = panel & ~(lub & ~lp.gemuk(jari, 2)); c, m = lp.tumbuh(asli, pipa, tepi); kotak['pipa'] = simpan(L, f'{k}-L-pipa', c, m, 0); c = asli.copy(); yy, xx = np.mgrid[0:1024, 0:1536]; u, v = xx % 120, yy % 130; c[:] = asli[36 + np.where(v < 65, v, 129 - v), 862 + np.where(u < 60, u, 119 - u)]; m = panel | tepi; kotak['latar'] = simpan(L, f'{k}-L-latar', c, m, 0)  # langitnya dipinjam dari panel sebelah
    else:
        lubang = lp.gemuk(lubang, 5 if k in ('L4P2', 'L4P1') else 7 if k in ('L4P10', 'L5P4', 'L4P6') else 12) & panel if 'kaca' not in P else np.zeros(UK, bool); c = lp.isi_latar(hal, lubang, panel, lp.poli(UK, *pt.TANPA[k]) if k in pt.TANPA else None)
        if k in pt.MATAHARI: x, y, r, w = pt.MATAHARI[k]; yy, xx = np.mgrid[0:1024, 0:1536] // 3 * 3 + 1; c[lubang & (np.hypot(xx - x, yy - y) < r)] = w
        c, m = lp.tumbuh(c, panel, tepi); kotak['latar'] = simpan(L, f'{k}-L-latar', c, m, 0)
    depan = np.zeros(UK, bool)
    for nm, m in topeng.items():
        # sambung ke bawah lapisan di depannya, dan sedikit melewati garis panel supaya tidak ada celah saat bergerak
        ke = (lp.gemuk(m, 14) & depan) | (lp.gemuk(m, 16) & ~panel & ~boleh & ~lp.gemuk(KP, 22) & lp.gemuk(m & panel & ~lp.kurus(panel, 5), 17)) if nm != 'kaca' else lp.gemuk(m, 14)
        c, mm = lp.tumbuh(asli, m, ke); kotak[nm] = simpan(L, f'{k}-L-{nm}', c, mm); depan |= m
    for nm, (induk, v) in pt.ANAK.get(k, {}).items():
        m = lp.poli(UK, v) & topeng[induk]; c, mm = lp.tumbuh(asli, m, lp.gemuk(m, 8)) if nm.startswith('kaca') else (asli, m); kotak[nm] = simpan(L, f'{k}-L-{nm}', c, mm)
    buka = None
    if K: m = lp.poli(UK, q) | lp.gemuk(lp.poli(UK, *K), 12); g, _ = cv2.findContours(m.astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_TC89_L1); g = cv2.approxPolyDP(max(g, key=cv2.contourArea), 1.2, True)[:, 0]; buka = [[float(x - 768), float(y - 512)] for x, y in g]
    return k, kotak, buka

def foto_panel(L):
    """L1P1 dari tambalan.png pada ukuran aslinya: tanah, foto, dan dua tangan"""
    t = np.array(Image.open(f'{D}/tambalan.png').convert('RGB'))[32:497, 31:752]; H, W = t.shape[:2]; g = lambda *v: np.array([(x - 31, y - 32) for x, y in v], 'int32')
    def pol(*v): m = np.zeros((H, W), 'uint8'); [cv2.fillPoly(m, [x], 1) for x in v]; return m > 0
    semua = np.ones((H, W), bool); ki = pol(g((240, 300), (275, 285), (305, 300), (302, 345), (265, 385), (268, 440), (240, 445), (190, 497), (30, 497), (30, 465), (85, 440), (100, 350), (115, 300), (200, 262), (245, 255), (248, 300))); ka = pol(g((505, 300), (535, 282), (565, 295), (570, 255), (640, 265), (695, 310), (725, 440), (752, 465), (752, 497), (610, 497), (580, 460), (530, 450), (515, 410), (545, 390), (510, 345)))
    mk = lp.potong(t, ki, semua, dalam=12); mn = lp.potong(t, ka, semua, dalam=12); f = lp.potong(t, pol(g((232, 95), (255, 82), (350, 72), (440, 58), (545, 46), (552, 110), (575, 300), (572, 390), (440, 412), (270, 434), (262, 380), (240, 230))), ~(mk | mn), dalam=14)
    daun = pol(g((36, 40), (225, 50), (225, 140), (60, 140)), g((625, 85), (752, 80), (752, 168), (625, 168))); lub = lp.gemuk(mk | mn | f | daun, 4); c = lp.isi_latar(t, lub, semua, tegak=.5); w = Image.fromarray(c); w.save(f'{L}/L1P1-L-tanah.png')
    def s(nm, m, c): ys, xs = np.nonzero(m); y0, y1, x0, x1 = max(0, ys.min() - 14), min(H, ys.max() + 15), max(0, xs.min() - 14), min(W, xs.max() + 15); Image.fromarray(np.dstack([c, m * 255]).astype('uint8')[y0:y1, x0:x1]).save(f'{L}/L1P1-L-{nm}.png'); return (x0, y0, x1, y1)
    c, m = lp.tumbuh(t, f, lp.gemuk(f, 16) & (mk | mn)); return dict(foto=s('foto', m, c), kiri=s('kiri', mk, t), kanan=s('kanan', mn, t)), (W, H)

ay = lambda kuat, tempo, sumbu='y', fase=0: dict(jenis='ayun', kuat=kuat, tempo=tempo, sumbu=sumbu, fase=fase)
def Lt(kain=(), alun=None, mundur=(1.09, 1.02), **o): return ('latar', dict(kain=kain, alun=alun, mundur=mundur, **o))
def Lp(nm, dalam=.14, kain=(), alun=None, **o): return (nm, dict(dalam=dalam, kain=kain, alun=alun, **o))
RAMBUT = dict(kuat=4, panjang=70, tempo=.55); SYAL = dict(kuat=8, panjang=130, tempo=.75); TAWA = dict(kuat=3.2, panjang=150, tempo=1.7); LAUT = dict(kuat=.8, panjang=60, tempo=.4); TALI = dict(kuat=3, panjang=90, tempo=.5)
NAPAS = [ay(1.4, .24)]; J_ = lambda jenis, **o: (None, dict(jenis=jenis, **o))
daun = lambda x0, y0, x1, y1, n=4, besar=15, laju=70: J_('daun', kotak=[x0, y0, x1, y1], n=n, besar=besar, laju=laju)
kilau = lambda x0, y0, x1, y1, n=30, **o: J_('kilau', kotak=[x0, y0, x1, y1], n=n, **o)
kt = lambda *v: [dict(t=t, **o) for t, o in v]
H = {
'L1P2': [Lt(), daun(480, 60, 980, 300, 4, 26, 110), Lp('kepala', .1, [([(605, 190), (690, 130), (690, 262), (655, 328), (600, 328)], (668, 135)), ([(545, 28), (602, 28), (602, 130), (560, 130)], (604, 70))], dict(TALI, kuat=4), hidup=[ay(2, .22)])],
'L1P3': [Lt(), daun(930, 60, 1500, 300, 5, 17, 90), Lp('bayu', .16, [([(1080, 130), (1115, 130), (1118, 225), (1080, 225)], (1105, 130)), ([(1215, 135), (1250, 135), (1250, 200), (1210, 200)], (1235, 135)), ([(1072, 80), (1105, 80), (1105, 135), (1072, 135)], (1108, 90))], TALI, hidup=NAPAS)],
'L1P4': [Lt([([(335, 385), (392, 395), (392, 432), (335, 425)], (338, 400)), ([(425, 452), (830, 452), (830, 474), (425, 474)], None)], dict(kuat=2.4, panjang=36, tempo=.8), mundur=(1.05, 1.02)), kilau(430, 453, 800, 472, 34), kilau(560, 455, 640, 478, 16), daun(40, 540, 800, 625, 6, 11, 80)],
'L1P5': [Lt(), kilau(1095, 526, 1138, 548, 9), kilau(1180, 526, 1215, 548, 8), daun(830, 560, 1500, 615, 3, 13, 110), Lp('bot', .3)],
'L1P6': [Lt(), daun(40, 680, 540, 960, 4, 22, 130), Lp('raka', .16, [([(120, 640), (300, 625), (385, 660), (390, 760), (350, 775), (330, 700), (240, 700), (235, 835), (140, 800)], (285, 740)), ([(60, 815), (220, 828), (215, 870), (60, 895)], (225, 850)), ([(395, 868), (620, 825), (620, 940), (450, 940)], (385, 880))], SYAL, hidup=NAPAS)],
'L1P7': [Lt(), Lp('gilang', .14, [([(838, 690), (860, 690), (860, 730), (835, 730)], (836, 705)), ([(715, 830), (752, 830), (752, 855), (715, 855)], (735, 828))], dict(RAMBUT, kuat=3), hidup=NAPAS), Lp('balon', .14, piv=(836, 788), kunci=kt((0, dict(s=.42)), (.9, dict(s=.42)), (2.0, dict(s=.8)), (2.5, dict(s=.72)), (4.3, dict(s=1.18))), hidup=NAPAS)],
'L1P8': [Lt(), daun(1020, 680, 1500, 860, 3, 22, 90), Lp('togar', .16, hidup=[dict(jenis='napas', kuat=.7, tempo=.3), ay(1.5, .3)])],
'L2P1': [Lt(mundur=(1.03, 1.0)), daun(40, 200, 1500, 450, 7, 14, 110), Lp('berdua', .06, [([(645, 118), (668, 118), (668, 160), (645, 160)], (648, 135))], RAMBUT, hidup=[ay(1, .27, fase=2)]), Lp('raka', .12, [([(270, 5), (475, 5), (475, 110), (440, 60), (350, 70), (345, 160), (275, 130)], (400, 90)), ([(178, 155), (345, 160), (345, 200), (265, 225), (178, 285)], (350, 185))], dict(SYAL, kuat=7), hidup=NAPAS)],
'L2P2': [Lt(mundur=(1.03, 1.01)), Lp('kaca', 0, lingkar=(222, 795, 99), kunci=kt((0, dict(x=-9, s=1.06)), (9.4, dict(x=9, s=1.06))), hidup=[ay(1.5, .2)])],
'L2P3': [Lt([([(495, 600), (565, 600), (565, 760), (495, 760)], None), ([(715, 610), (780, 610), (780, 720), (715, 720)], None), ([(930, 620), (1000, 620), (1000, 720), (930, 720)], None)], TAWA), Lp('togar', .1, hidup=[ay(1.6, 2.1, fase=1)]), Lp('gilang', .2, hidup=[ay(2.4, 2.4), dict(jenis='putar', kuat=.5, tempo=1.2)])],
'L2P4': [Lt([([(1035, 600), (1175, 600), (1175, 760), (1035, 760)], None), ([(1360, 600), (1500, 600), (1500, 760), (1360, 760)], None)], dict(TAWA, kunci=kt((0, dict(q=1)), (3.4, dict(q=1)), (4.6, dict(q=.15))))), Lp('togar', .16, piv=(1285, 970), hidup=[dict(jenis='napas', kuat=.5, tempo=.25)])],
'L3P1': [Lt([([(30, 100), (150, 100), (150, 330), (30, 330)], None), ([(350, 100), (505, 100), (505, 330), (350, 330)], None)], TAWA), Lp('bayu', .16, [([(178, 160), (205, 160), (205, 240), (178, 240)], (198, 165)), ([(318, 140), (350, 140), (350, 218), (318, 218)], (335, 145))], dict(TALI, kuat=2), hidup=NAPAS)],
'L3P2': [Lt(), daun(500, 30, 920, 320, 4, 14, 120), Lp('berdua', .16, [([(715, 50), (1030, 45), (1030, 140), (715, 130)], (712, 85)), ([(565, 0), (735, 0), (735, 70), (700, 50), (600, 90), (565, 90)], (655, 65))], SYAL, kunci=kt((0, dict(y=0)), (.18, dict(y=0)), (.28, dict(y=9)), (.7, dict(y=-1)), (1, dict(y=0))), hidup=NAPAS)],
'L3P3': [Lt(mundur=(1.07, 1.01)), daun(1200, 200, 1500, 310, 2, 14, 60), Lp('raka', .1, [([(1200, 30), (1318, 30), (1318, 140), (1262, 190), (1255, 90)], (1215, 90))], RAMBUT, hidup=[ay(1.3, .3, fase=1)]), Lp('bayu', .24, hidup=NAPAS)],
'L3P4': [Lt([([(30, 495), (100, 495), (100, 640), (30, 640)], None), ([(395, 480), (510, 480), (510, 650), (395, 650)], None)], TAWA), Lp('gilang', .16, piv=(260, 650), hidup=[dict(jenis='putar', kuat=1.3, tempo=.6), ay(1.5, 1.2)])],
'L3P5': [Lt(mundur=(1.03, 1.01)), daun(500, 400, 1110, 500, 6, 20, 150), daun(500, 590, 1110, 660, 4, 18, 170), Lp('bayu', .05)],
'L3P6': [Lt(), daun(1090, 370, 1500, 680, 6, 28, 150), Lp('bayu', .15, [([(1130, 480), (1215, 480), (1215, 560), (1130, 560)], (1215, 500)), ([(1365, 520), (1412, 520), (1412, 612), (1365, 612)], (1385, 520)), ([(1395, 400), (1445, 400), (1445, 480), (1395, 480)], (1398, 440))], dict(TALI, kuat=5), hidup=NAPAS)],
'L3P7': [Lt(), Lp('gilang', .16, [([(235, 700), (278, 700), (278, 790), (235, 790)], (238, 740))], RAMBUT, hidup=[dict(jenis='gemetar', kuat=.35), ay(1, .3)])],
'L3P8': [Lt(mundur=(1.0, 1.06)), daun(480, 880, 720, 985, 3, 9, 60), Lp('togar', .2, hidup=NAPAS), Lp('gilang', .2, [([(585, 760), (606, 760), (606, 805), (585, 805)], (586, 780))], RAMBUT, hidup=[ay(1.4, .3, fase=2)])],
'L3P9': [Lt([([(930, 805), (1500, 805), (1500, 845), (930, 845)], None)], LAUT, mundur=(1.05, 1.02)), kilau(985, 808, 1062, 870, 30), kilau(935, 808, 1100, 842, 18), daun(940, 930, 1500, 985, 4, 13, 90), Lp('pipit', .1)],
'L4P1': [Lt([([(30, 222), (480, 222), (480, 256), (30, 256)], None)], LAUT), kilau(150, 224, 480, 254, 34), Lp('perut', .12), J_('titik', x=273, y=168, jatuh=96, tiap=1.5, dalam=.12), Lp('ember', .2)],
'L4P2': [Lt(mundur=(1.03, 1.01)), J_('serpih', x=745, y=225, n=26, lebar=34, sebar=50, berat=170, lama=1.1, besar=2.4, warna='#8d7564'), Lp('kepala', .16, [([(605, 110), (640, 110), (640, 160), (605, 160)], (608, 135))], RAMBUT), Lp('lengan', .16, piv=(560, 330), hidup=[ay(7, .62, 'x'), ay(4, .62, fase=.6), dict(jenis='putar', kuat=1, tempo=.62)])],
'L4P3': [Lt([([(910, 192), (1400, 192), (1400, 236), (910, 236)], None)], LAUT), kilau(950, 195, 1060, 232, 16), kilau(1320, 195, 1390, 232, 8), Lp('bayu', .15, [([(1040, 270), (1100, 270), (1100, 318), (1040, 318)], (1080, 268)), ([(1238, 200), (1268, 200), (1268, 262), (1238, 262)], (1252, 200))], dict(TALI, kuat=3), hidup=NAPAS)],
'L4P4': [Lt([([(130, 452), (480, 452), (480, 480), (130, 480)], None)], LAUT, mundur=(1.03, 1.02)), kilau(160, 454, 350, 478, 20), Lp('bayu', .08, kunci=kt((0, dict(y=0)), (.42, dict(y=0)), (.6, dict(y=-20)), (.85, dict(y=0)))), Lp('sekar', .14, [([(20, 475), (130, 475), (150, 520), (90, 600), (20, 610)], (150, 530))], RAMBUT, kunci=kt((0, dict(x=-520)), (.62, dict(x=16, lengkung='cepat')), (1.1, dict(x=0))))],
'L4P5': [Lt(), daun(480, 380, 800, 680, 3, 17, 50), Lp('sekar', .14, [([(500, 480), (620, 470), (600, 540), (510, 605), (500, 600)], (612, 520))], dict(RAMBUT, kuat=3), badan=([(655, 400), (730, 400), (735, 520), (700, 535), (665, 480)], (725, 545), dict(r=2.6, tempo=.7)), hidup=NAPAS)],
'L4P6': [Lt(), Lp('sekar', .12, [([(828, 380), (930, 380), (925, 420), (890, 510), (828, 510)], (925, 420))], dict(RAMBUT, kuat=5), badan=([(1005, 405), (1080, 405), (1080, 480), (1040, 520), (1005, 500)], (1010, 510), dict(r=2.4, tempo=1.1)), hidup=NAPAS), Lp('bayu', .3)],
'L4P7': [Lt(mundur=(1.04, 1.01)), Lp('sekar', .1, [([(1195, 350), (1290, 350), (1270, 480), (1195, 520)], (1290, 420)), ([(1430, 370), (1490, 370), (1490, 480), (1440, 480)], (1435, 420)), ([(1275, 480), (1305, 480), (1320, 570), (1285, 570)], (1290, 480))], dict(RAMBUT, kuat=3), hidup=[ay(1.2, .2)])],
'L4P8': [Lt(), J_('cahaya', x=-668, y=284, jari=62, kuat=.2, denyut=.35, tempo=.7, warna='#ffd24a'), daun(40, 925, 480, 985, 4, 13, 70), Lp('pipit', .1)],
'L4P9': [Lt([([(515, 850), (1000, 850), (1000, 985), (515, 985)], None)], dict(kuat=2.4, panjang=80, tempo=.4), mundur=(1.03, 1.02)), kilau(600, 852, 960, 890, 34), kilau(700, 850, 860, 868, 14), J_('asap', x=858, y=796, dx=180, dy=-34, n=16, besar=13, tempo=.2), Lp('pipit', .1, kunci=kt((0, dict(x=14)), (6.8, dict(x=-20))), hidup=[ay(3.5, .55), dict(jenis='gemetar', kuat=.7), dict(jenis='putar', kuat=1.2, tempo=.4)]), Lp('perahu2', .1, hidup=[ay(3, .42, fase=1), dict(jenis='putar', kuat=1.8, tempo=.33)]), Lp('perahu', .22, [([(700, 885), (740, 885), (740, 920), (700, 920)], (700, 900))], dict(kuat=3, panjang=40, tempo=.9), hidup=[ay(4.5, .36), dict(jenis='putar', kuat=1.4, tempo=.29)])],
'L4P10': [Lt(), Lp('sekar', .14, [([(1040, 710), (1140, 710), (1135, 750), (1100, 850), (1040, 850)], (1140, 745)), ([(1235, 740), (1270, 740), (1270, 800), (1235, 800)], (1238, 770))], dict(RAMBUT, kuat=5), hidup=NAPAS), J_('serpih', x=1266, y=884, n=20, lebar=16, sebar=50, naik=105, berat=420, lama=.9, besar=3, warna='#b5561f', dalam=.14), J_('uap', x=1192, y=896, tinggi=32, dalam=.14)],
'L5P1': [Lt(mundur=(1.05, 1.02)), Lp('sekar', .08, [([(145, 45), (260, 45), (225, 110), (175, 210), (145, 200)], (255, 85)), ([(335, 90), (390, 90), (390, 180), (345, 180)], (340, 130))], dict(RAMBUT, kuat=3), kunci=kt((0, dict(s=.92, y=8)), (1.2, dict(s=.92, y=8)), (2.6, dict(s=1.05, y=-1)), (6.7, dict(s=1.07, y=-2))), hidup=NAPAS), Lp('pipa', .26)],
'L5P2': [Lt(), daun(480, 40, 930, 330, 3, 24, 100), Lp('bayu', .12, [([(550, 215), (605, 215), (605, 348), (550, 348)], (580, 215)), ([(845, 215), (885, 215), (885, 290), (845, 290)], (862, 215)), ([(535, 120), (580, 120), (580, 240), (535, 240)], (585, 170))], dict(TALI, kuat=4)), Lp('kaca1', .12, lingkar=(652, 187, 42), piv=(652, 187), kunci=kt((0, dict(s=1.05)), (6.5, dict(s=1.22))), hidup=[ay(1.6, .3, 'x')]), Lp('kaca2', .12, lingkar=(774, 139, 44), piv=(774, 139), kunci=kt((0, dict(s=1.05)), (6.5, dict(s=1.22))), hidup=[ay(1.6, .3, 'x')])],
'L5P3': [Lt([([(910, 212), (1050, 212), (1050, 300), (910, 300)], None)], LAUT), kilau(915, 215, 1010, 292, 14), Lp('sekar', .12, [([(965, 28), (1080, 28), (1060, 120), (1035, 310), (965, 310)], (1080, 90)), ([(1320, 40), (1360, 40), (1360, 160), (1320, 160)], (1322, 90))], dict(RAMBUT, kuat=5), hidup=NAPAS), Lp('gelas', .2, piv=(1080, 318), kunci=kt((0, dict(s=.97)), (1.6, dict(s=.97)), (2.3, dict(s=1.12, lengkung='pegas')), (5.3, dict(s=1.14))), hidup=NAPAS), J_('uap', x=1196, y=314, tinggi=52, besar=1.5, dalam=.2)],
'L5P4': [Lt(mundur=(1.05, 1.02)), kilau(30, 462, 95, 484, 8), Lp('bayu', .12, hidup=NAPAS), Lp('sekar', .12, [([(140, 395), (215, 395), (215, 430), (190, 520), (140, 520)], (212, 425))], dict(RAMBUT, kuat=5), badan=([(288, 470), (345, 470), (345, 520), (300, 545), (285, 520)], (292, 545), dict(r=6, tempo=.8)), hidup=[ay(1.6, .5)]), J_('uap', x=405, y=510, tinggi=30, dalam=.12)],
'L5P5': [Lt(mundur=(1.07, 1.02)), Lp('sekar', .12, [([(520, 368), (640, 368), (620, 440), (585, 560), (520, 560)], (640, 420)), ([(805, 390), (845, 390), (845, 540), (812, 540)], (808, 440))], dict(RAMBUT, kuat=5), hidup=NAPAS), Lp('tangan', .2, piv=(600, 600), kunci=kt((0, dict(s=.86, x=-6)), (.5, dict(s=.86, x=-6)), (1.3, dict(s=1.05, x=0, lengkung='pegas')), (4.5, dict(s=1.1, x=2))), hidup=NAPAS)],
'L5P6': [Lt(mundur=(1.06, 1.02)), daun(960, 370, 1500, 480, 2, 24, 60), Lp('tangan', .16, kunci=kt((0, dict(x=-70)), (.9, dict(x=0)), (4.2, dict(x=6))), hidup=[ay(1.6, .3)]), Lp('sarung', .16, kunci=kt((0, dict(x=120)), (1.3, dict(x=120)), (2.3, dict(x=16)), (2.8, dict(x=26)), (4.2, dict(x=-6))), hidup=[ay(1.2, .34, fase=2), dict(jenis='gemetar', kuat=.45)])],
'L5P7': [Lt(mundur=(1.04, 1.02)), Lp('jabat', .14, kunci=kt((0, dict(y=0)), (.25, dict(y=-15)), (.5, dict(y=13)), (.75, dict(y=-10)), (1.0, dict(y=8)), (1.3, dict(y=-3)), (1.6, dict(y=0))), hidup=[ay(.8, .4)])],
'L5P8': [Lt([([(500, 782), (1020, 782), (1020, 985), (500, 985)], None)], LAUT, mundur=(1.04, 1.02)), kilau(680, 786, 830, 985, 40), kilau(790, 782, 862, 900, 34), Lp('bayu', .12, hidup=[ay(1.2, .22, fase=2)]), Lp('sekar', .12, [([(540, 760), (612, 760), (605, 800), (590, 890), (540, 890)], (612, 790))], dict(RAMBUT, kuat=5), hidup=NAPAS), J_('uap', x=708, y=842, tinggi=26, dalam=.12), J_('uap', x=855, y=848, tinggi=26, dalam=.12)],
'L5P9': [Lt([([(1000, 755), (1300, 755), (1150, 830), (1180, 870), (1000, 940)], None)], dict(kuat=1.4, panjang=36, tempo=.35), mundur=(1.03, 1.01)), kilau(1120, 758, 1185, 850, 26, warna='#ffcf6a', terang='#ffe09a'), kilau(1025, 762, 1125, 915, 34, warna='#ffb652', terang='#ffcf6a')],
}

def peta(L, nama, kotak, kain, badan):
    x0, y0, x1, y1 = kotak; m = np.zeros((2, 1024, 1536), 'float32'); yy, xx = np.mgrid[0:1024, 0:1536]
    for v, akar in kain:
        q = lp.poli(UK, v)
        if akar: d = np.hypot(xx - akar[0], yy - akar[1]); w = np.clip(d / max(1, d[q].max()), 0, 1) ** 1.2 * q
        else: w = q * 1.
        m[0] = np.maximum(m[0], cv2.GaussianBlur(w.astype('float32'), (0, 0), 5))
    if badan: m[1] = cv2.GaussianBlur(lp.poli(UK, badan[0]).astype('float32'), (0, 0), 4)
    Image.merge('RGB', [Image.fromarray((np.clip(x, 0, 1) * 255).astype('uint8')[y0:y1, x0:x1]) for x in m] + [Image.new('L', (x1 - x0, y1 - y0))]).save(f'{L}/peta-{nama}.png')

def isi_panel(k, L, kotak, buka, lama):
    out = []
    for nm, o in H[k]:
        o = dict(o)
        if nm is None:
            for a, b in (('x', 768), ('y', 512)):
                if a in o and o['jenis'] != 'cahaya': o[a] -= b
            if 'kotak' in o: x0, y0, x1, y1 = o['kotak']; o['kotak'] = [x0 - 768, y0 - 512, x1 - 768, y1 - 512]
            out.append(o); continue
        x0, y0, x1, y1 = kotak[nm]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; px, py = o.pop('piv', None) or ((cx, cy) if nm == 'latar' else (cx, y1)); g = f'{k}-L-{nm}'; l = dict(g=g, tinggi=y1 - y0, x=px - 768, y=py - 512, pivot=[round((px - x0) / (x1 - x0), 4), round((py - y0) / (y1 - y0), 4)])
        mundur, kain, alun, badan, ling = o.pop('mundur', None), o.pop('kain', ()), o.pop('alun', None), o.pop('badan', None), o.pop('lingkar', None); ks = o.pop('kunci', None)
        if mundur: ks = [dict(t=0, s=mundur[0]), dict(t=round(lama, 2), s=mundur[1], lengkung='lurus')]
        if ks: l['kunci'] = [{**q, **({'x': q['x'] + l['x']} if 'x' in q else {}), **({'y': q['y'] + l['y']} if 'y' in q else {})} for q in ks]
        if kain and alun or badan:
            peta(L, g, kotak[nm], kain if alun else (), badan); l['peta'] = f'peta-{g}'; l['alun'] = alun or dict(kuat=0)
            if badan: l['badan'] = [dict(titik=[badan[1][0] - x0, badan[1][1] - y0], ikut=0, ayun=badan[2])]
        if o.get('dalam') == 0: o.pop('dalam')
        if ling: l['buka'] = [[round(x - 768, 1), round(y - 512, 1)] for x, y in lp.elips(*ling)]
        elif buka and nm != 'latar' and nm not in ('berdua',) or buka and k == 'L3P2' and nm != 'latar': l['buka'] = buka
        out.append({**l, **o})
    return out

def isi_foto(L, b):
    """L1P1: semua gerak dari contoh yang disetujui"""
    kotak, (W, H_) = foto_panel(L); xs, ys = zip(*b); X, Y = min(xs), min(ys); z = max((max(xs) - X) / W, (max(ys) - Y) / H_); ox, oy = X + ((max(xs) - X) - W * z) * .5, Y + ((max(ys) - Y) - H_ * z) * .35; pus = (X + 239, Y + 150)
    def l(nm, piv, **o): x0, y0, x1, y1 = kotak[nm]; return dict(g=f'L1P1-L-{nm}', tinggi=(y1 - y0) * z, x=piv[0], y=piv[1], pivot=[((piv[0] - ox) / z - x0) / (x1 - x0), ((piv[1] - oy) / z - y0) / (y1 - y0)], **o)
    maju = [dict(t=0, s=1), dict(t=7.4, s=1.2)]; gelap = [dict(t=0, terang=1), dict(t=5.9, terang=1), dict(t=6.6, terang=.72), dict(t=8.5, terang=.72), dict(t=9.2, terang=1)]
    goyang = [dict(jenis='putar', kuat=.7, tempo=.127), ay(3, .1, 'x'), ay(1.6, .247)]; bk = [[X, Y - 40], [X + 440, Y - 40], *[[u, v] for u, v in b][2:]]
    ki, ka = (X + 30, Y + 287), (X + 450, Y + 287)
    return [dict(g='L1P1-L-tanah', tinggi=H_ * z, x=pus[0], y=pus[1], pivot=[(pus[0] - ox) / z / W, (pus[1] - oy) / z / H_], kunci=[dict(t=0, s=1.5), dict(t=7.4, s=1.04)] + [], hidup=[dict(jenis='putar', kuat=.6, tempo=.127, fase=3.1), ay(1.5, .1, 'x', 3.1)], terang=.95),
        dict(jenis='daun', kotak=[X, Y + 10, X + 479, Y + 230], n=7, besar=20, laju=62, terang=.72), dict(jenis='debu', n=34, kuat=1, warna='#ffd473'),
        l('foto', pus, buka=bk, kunci=maju, lengkung=.55, hidup=[*goyang, dict(jenis='condong', sumbu='x', kuat=2.6, tempo=.143), dict(jenis='condong', sumbu='y', kuat=5, tempo=.111)], basah=0) | dict(kunci=maju + [dict(t=6.05, basah=.0011), dict(t=6.06, basah=.002), dict(t=8.95, basah=1, lengkung='lurus')]),
        *[l(nm, p, kunci=[dict(t=0, s=1.0, r=0), dict(t=2.6, r=0), dict(t=2.95, r=q), dict(t=3.4, r=q), dict(t=4.1, r=0), dict(t=7.4, s=1.17)], hidup=[ay(1.6, .247), ay(3, .1, 'x'), dict(jenis='putar', kuat=.45 * q / abs(q), tempo=.247, fase=.6)]) for nm, p, q in (('kiri', ki, 1.4), ('kanan', ka, -1.4))],
        dict(jenis='gelembung', t=5.9, lama=2.8, n=26, kotak=[X + 40, Y - 5, X + 440, Y + 285])]

if __name__ == '__main__':
    from multiprocessing import Pool
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True); c = json.load(open(f'{M}/daftar-cutscene.json'))['cutscene']
    bentuk = {p['kode']: p['bentuk'] for m in ('buka', 'tutup') for p in c[f'1.1-{m}']['panel']}
    for i in range(1, 6): halaman(i, bentuk).save(f'{L}/lembar-{i}.png')
    Image.open(f'{M}/contoh-gerak/lapisan/daun.png').save(f'{L}/daun.png')
    with Pool(4) as po: lapis = {k: (a, b) for k, a, b in po.map(potong_sekali, [(k, L, bentuk[k]) for k in H], chunksize=1)}
    for nama in ('buka', 'tutup'):
        out = []
        for p in c[f'1.1-{nama}']['panel']:
            k = p['kode']; tr, kam, lain = G[k]; b = j.titik([(x, y) for x, y in p['bentuk']]); lama = p['selesai'] - p['mulai']; xs, ys = zip(*b); ks = []
            for t, *q in kam:
                q = q[0]; ks.append(dict(t=t, **(j.utuh(b + [(u - 768, v - 512) for z in KELUAR[k] for u, v in z], 0, 1.18) if q == J3 else j.utuh(b, 0, 1.05 if q == J else 1.24) if q in (J, J2) else j.dekat(b, (q[0] - 768 - min(xs)) / (max(xs) - min(xs)), (q[1] - 512 - min(ys)) / (max(ys) - min(ys)), q[2], 0))))
            keluar = j.periksa(b, ks)
            if keluar: sys.exit(f'{k}: kamera keluar dari panel di detik {keluar}')
            if ks[-1]['t'] > lama + .3: print(k, 'kamera lebih lama dari panelnya', ks[-1]['t'], round(lama, 2))
            u = j.utuh(b); isi = [dict(x) for x in lain.get('isi', []) if x['jenis'] != 'daun']; [x.pop('unit', 0) for x in isi]
            isi = isi_foto(L, b) if k == 'L1P1' else (lambda q: q[:1] + isi + q[1:])(isi_panel(k, L, *lapis[k], lama))
            x = dict(kode=k, mulai=p['mulai'], selesai=p['selesai'], unit_per_meter=100, halaman=dict(bentuk=[[round(u, 1), round(v, 1)] for u, v in b], pusat=[u['x'], u['y'], u['lebar']]), kamera=dict(kunci=ks, hidup=[dict(jenis='ayun', kuat=1, tempo=.17), dict(jenis='ayun', sumbu='x', kuat=1.2, tempo=.13)]), isi=[dict(g=f'lembar-{k[1]}', tinggi=1024), *isi], subtitle=p['subtitle'])
            if tr[0] != 'potong': x['transisi'] = dict(jenis=tr[0], lama=tr[1])
            if 'momen' in lain: x['momen'] = [dict(t=a, jenis='guncang', kuat=u, lama=v) for a, u, v in lain['momen']]
            for z in ('catatan', 'gelap'):
                if z in lain: x[z] = lain[z]
            out.append(x)
        open(f'{D}/gerak-{nama}.json', 'w').write('{"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel')
