#!/usr/bin/env python3
"""Gerak cutscene misi 4.2 "Tamu Tak Diundang", cara campuran. Pakai: python3 manga/fase-4/4.2/gerak.py <folder bingkai g42> -> gerak-buka.json dan gerak-tutup.json
T = panel dari model 3D (manga/3d/bingkai42.py), D = halaman CX dekat-1, E = halaman CX dekat-2. Selama gambar CX belum ada, panelnya diisi kotak penanda."""
import glob, json, os, sys, importlib.util
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak', f'{D}/../../3d', f'{D}/../..', f'{D}/..', f'{D}/../../../tools']
from bidikan import *
from susun3d import *
from PIL import ImageDraw, ImageFont
G3, L_ = sys.argv[1] if len(sys.argv) > 1 else '', f'{D}/lapisan'; B, C = (json.load(open(f'{D}/vo/waktu-baris.json'))[k]['baris'] for k in ('pembuka', 'penutup'))
if isinstance(B, dict): B = B['baris']
EN = json.load(open(f'{D}/en/vo/waktu-baris.json'))
LETAK = dict(zip(('gua',), baris(16, 456, 1))) | dict(zip(('pos', 'hutan'), baris(478, 1004, 1, 1.06))) | dict(zip(('kosong', 'roti'), baris(16, 500, 1.25, 1))) | dict(zip(('ranjang', 'helm'), baris(520, 1004, 1.5, 1))) | dict(zip(('pulang',), baris(16, 456, 1))) | dict(zip(('kursi', 'sepatu'), baris(478, 1004, 1.5, 1)))
KODE = dict(T0='gua', T1='pos', T2='hutan', T3='kosong', T4='roti', T5='ranjang', T6='helm', T7='pulang', T8='kursi', T9='sepatu'); HAL3 = {'3d-1': ('T0', 'T1', 'T2'), '3d-2': ('T3', 'T4', 'T5', 'T6'), '3d-3': ('T7', 'T8', 'T9')}; KE = {k: h for h, v in HAL3.items() for k in v}
s_ = importlib.util.spec_from_file_location('h42', f'{D}/halaman.py'); hm = importlib.util.module_from_spec(s_); s_.loader.exec_module(hm)
BENTUK = {k: dalam(LETAK[n][0], 4) for k, n in KODE.items()}; JUDUL = {}
for huruf, h in (('D', 'dekat-1'), ('E', 'dekat-2')):
    for i, p in enumerate(hm.HAL[h]['panel']): q = p[0]; k = f'{huruf}{i + 1}'; BENTUK[k] = lp.elips(q['bulat'][0] * 15.36, q['bulat'][1] * 10.24, q['bulat'][2] * 15.36, q['bulat'][2] * 15.36) if isinstance(q, dict) else dalam([(x * 15.36, y * 10.24) for x, y in q]); JUDUL[k] = p[1].split('\n')[-1]; KE[k] = h
def halaman_():
    os.makedirs(L_, exist_ok=True)
    for h, ks in HAL3.items():
        a = np.full((1024, 1536, 3), (255, 246, 230), np.uint8)
        for k in ks:
            n = KODE[k]; x0, y0, x1, y1 = LETAK[n][1]; m = lp.poli(UK, BENTUK[k]); q = np.zeros_like(a)
            if n in SUSUN3: im = tumpuk(n)
            else: im = np.array(Image.open(f'{G3}/{n}-0.png').convert('RGB'))
            q[y0:y1, x0:x1] = im; g = lp.gemuk(m, 5) & ~m; a[m] = q[m]; a[g] = (16, 14, 44)
        Image.fromarray(a).save(f'{L_}/halaman-{h}.png'); Image.fromarray(a).save(f'{D}/halaman-{h}.png')
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
    for huruf, h in (('D', 'dekat-1'), ('E', 'dekat-2')):
        ada = [q for q in (f'{D}/halaman-{h}-gabungan.png', f'{D}/halaman-{h}.png') if os.path.exists(q)]
        if ada: Image.open(ada[0]).convert('RGB').save(f'{L_}/halaman-{h}.png'); continue
        im = Image.new('RGB', (1536, 1024), (255, 246, 230)); d = ImageDraw.Draw(im)
        for k in [k for k in BENTUK if k[0] == huruf]:
            d.polygon([tuple(p) for p in BENTUK[k]], fill=(58, 40, 72), outline=(16, 14, 44)); xs, ys = zip(*BENTUK[k]); kt_, br = JUDUL[k].split(), ['']
            for w in ['menunggu', 'CX:'] + kt_: br = br[:-1] + [f'{br[-1]} {w}'.strip()] if d.textlength(f'{br[-1]} {w}', font=f) < (max(xs) - min(xs)) * .62 else br + [w]
            for i, t in enumerate(br): d.text(((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2 + (i - len(br) / 2) * 26), t, font=f, fill=(255, 214, 150), anchor='mm')
        im.save(f'{L_}/halaman-{h}.png')
SUSUN3 = dict(pos=('langit', 'gelap', 'terang', 'tebing', 'depan'), kosong=('langit', 'gelap', 'terang', 'tebing', 'depan'), pulang=('langit', 'mateo', 'hana', 'cole', 'zainab', 'walet'))
def tumpuk(n):
    w, h = LETAK[n][1][2] - LETAK[n][1][0], LETAK[n][1][3] - LETAK[n][1][1]; o = Image.new('RGBA', (w, h))
    for q in SUSUN3[n]: im = Image.open(f'{G3}/{n}-{q}.png').convert('RGBA'); g = (im.width - w) // 2; o.alpha_composite(im.crop((g, 0, g + w, h)))
    return np.array(o.convert('RGB'))
def tiga(k, L, asli, panel, tepi):
    """lapisan panel 3D: bingkai penuh, atau potongan yang bergerak sendiri"""
    n = KODE[k]; x0, y0, x1, y1 = LETAK[n][1]; out = {}
    if n in SUSUN3:
        for i, q in enumerate(SUSUN3[n] + tuple(f'bayang{j}' for j in range(5) if n == 'kosong')):
            im = Image.open(f'{G3}/{n}-{q}.png'); g = (im.width - (x1 - x0)) // 2; kx = (0, 0, im.width, im.height) if i == 0 else im.convert('RGBA').getchannel('A').getbbox(); im.crop(kx).save(f'{L}/{k}-L-{"latar" if i == 0 else q}.png', optimize=True); out['latar' if i == 0 else q] = (x0 - g + kx[0], y0 + kx[1], x0 - g + kx[2], y0 + kx[3])
        return out
    B0 = None
    for i, f in enumerate(sorted(glob.glob(f'{G3}/{n}-*.png'))):   # bingkai berikutnya hanya menyimpan daerah yang berubah
        a = np.array(Image.open(f).convert('RGB'))
        if i == 0: B0 = a; Image.fromarray(a).save(f'{L}/{k}-L-latar.png', optimize=True); out['latar'] = (x0, y0, x1, y1); continue
        m = np.abs(a.astype(int) - B0).max(2) > 0
        if not m.any(): m[:2, :2] = True
        ys, xs = np.nonzero(m); r = (xs.min() // 2 * 2, ys.min() // 2 * 2, xs.max() + 1, ys.max() + 1); q = np.dstack([a, (m * 255).astype(np.uint8)])[r[1]:r[3], r[0]:r[2]]; q[q[..., 3] == 0] = 0; Image.fromarray(q).save(f'{L}/{k}-L-b{i}.png', optimize=True); out[f'b{i}'] = (x0 + int(r[0]), y0 + int(r[1]), x0 + int(r[2]), y0 + int(r[3]))
    return out
P, LAIN = {}, {k: dict(latar=tiga, sendiri=True) for k in KODE}
M_, N_ = lambda n: B[n]['mulai'], lambda n: C[n]['mulai']; TT = lambda k, *q: [(t, (*v, z)) for t, v, z in q]
BUKA = [('T0', 0, ('gelap', 1.2), [(0, (768, 238, 620)), (1, (768, 246, 800))], [0]), ('T0b', M_(1) - .35, PT, [(0, (768, 246, 800)), (.55, (330, 262, 620)), (1, (320, 262, 580))], [1]), ('D1', M_(2) - .35, PT, MJ, [2]), ('D2', M_(3) - .4, PT, MJ, [3]), ('D4', 18.75, PT, MJ, []), ('D4b', M_(4) - .3, PT, [(0, 1.0), (1, (330, 520, 380))], [4]), ('D3', M_(5) - .4, PT, MJ, [5]),
 ('T1', M_(6) - .4, PT, DM, [6]), ('D5', M_(7) - .4, PT, MJ, [7]), ('D7', M_(8) - .35, PT, MJ, [8]), ('D6', 40.3, PT, MJ, []), ('T2', M_(9) - .45, PT, [(0, 1.0), (1, (1160, 700, 560))], [9])]
TUTUP = [('T3', 0, ('gelap', .9), MJ, [0]), ('T7', N_(1) - .5, PT, [(0, (560, 236, 620)), (1, (700, 236, 800))], [1]), ('T5', N_(2) - .5, PT, [(0, (430, 760, 640)), (1, 1.0)], [2]), ('T4', 13.75, PT, MJ, []), ('D8', N_(3) - .4, PT, MJ, [3]), ('T6', 20.35, PT, MJ, []), ('D9', N_(4) - .4, PT, MJ, [4]), ('D9b', N_(5) - .4, PT, [(0, 1.0), (1, (1240, 850, 330))], [5]), ('E1', 33.6, PT, MJ, []),
 ('E2', N_(6) - .3, PT, MJ, [6]), ('E3', N_(7) - .4, PT, MJ, [7]), ('E4', 41.6, PT, MJ, []), ('E5', N_(8) - .3, PT, MJ, [8]), ('E6', N_(9) - .5, PT, MJ, [9]), ('T8', N_(10) - .5, PT, [(0, 1.05), (1, (470, 730, 640))], [10]), ('E7', N_(11) - .4, PT, MJ, [11]), ('T9', N_(12) - .5, PT, MJ, [12]), ('E8', N_(13) - .6, PT, MJ, [13])]
a, b = Alat(BUKA, 50.4, B, f'{D}/vo/pembuka.mp3'), Alat(TUTUP, 76.0, C, f'{D}/vo/penutup.mp3'); A_ = a.lama | b.lama
for z in (a, b): T_ = z.lama[z.urut[-1][0]]; z.urut[-1] = (*z.urut[-1], dict(gelapSemua=[dict(t=0, a=0), dict(t=round(T_ - 1.1, 2), a=0), dict(t=round(T_ - .1, 2), a=1)]))
def bingkai(k, laju, bolak=True):
    """bingkai 0 selalu di bawah; bingkai lain dinyalakan bergantian"""
    n = len(glob.glob(f'{G3}/{KODE[k[:2]]}-*.png')) if G3 else len(glob.glob(f'{L_}/{k[:2]}-L-b*.png')) + 1; out = [Lt(mundur=S0)]; lama = A_[k]
    for i in range(1, n):
        K = [(0, dict(a=0))]
        for t0, t1 in nyala(i, urutan(n, bolak), laju, lama): K += [(round(t0 - .002, 3), dict(a=0, lengkung='lurus')), (round(t0, 3), dict(a=1, lengkung='lurus')), (round(t1 + .008, 3), dict(a=1, lengkung='lurus')), (round(t1 + .01, 3), dict(a=0, lengkung='lurus'))]
        if len(K) > 1: out.append(Lp(f'b{i}', 0, kunci=kt(*K)))
    return out
def geser(k, x0, x1, y=0.): return kt((0, dict(x=x0, y=0)), (A_[k], dict(x=x1, y=y, lengkung='lurus')))
def awan(k, bayang=False): return [Lt(mundur=S0, kunci=geser(k, 0, -10)), Lp('gelap', 0, kunci=geser(k, 12, -22)), Lp('terang', 0, kunci=geser(k, 24, -30)), Lp('tebing', 0), *([Lp(f'bayang{i}', 0, kunci=kt((0, dict(a=0)), (.5 + i * .95, dict(a=0)), (1.3 + i * .95, dict(a=.55)), (max(A_[k], 1.4 + i * .95), dict(a=.55)))) for i in range(5)] if bayang else []), Lp('depan', 0, kunci=geser(k, 40, -48))]
def terbang(n, T, y, f, dx): K = [(round(i * T / 2 + f, 2), dict(x=round(dx * (i * T / 2 + f) / A_['T7'], 1), y=y * (-1) ** i, r=.5 * (-1) ** i)) for i in range(int(A_['T7'] / T * 2) + 2)]; return Lp(n, 0, kunci=kt((0, dict(x=0, y=0, r=0)), *K))
H = {k: [bd()] for k in A_} | {'T0': bingkai('T0', 9, False), 'T0b': bingkai('T0b', 9, False), 'T1': awan('T1'), 'T2': bingkai('T2', 7, False), 'T3': awan('T3', True), 'T4': bingkai('T4', 6), 'T5': bingkai('T5', 6), 'T6': bingkai('T6', 4), 'T8': bingkai('T8', 5), 'T9': bingkai('T9', 5),
 'T7': [Lt(mundur=S0, kunci=geser('T7', -40, 60)), *[terbang(n, T, y, f, dx) for n, T, y, f, dx in (('mateo', 2.6, 3, .4, -14), ('hana', 2.9, 3, .9, -10), ('cole', 3.1, 4, .2, -22), ('zainab', 2.7, 3, .7, -18), ('walet', 2.4, 4, .5, -28))]]}
if __name__ == '__main__':
    halaman_(); L = L_; [os.remove(f'{L}/{k}.json') for k in BENTUK if os.path.exists(f'{L}/{k}.json')]
    for nama, urut, mp3 in (('buka', a.urut, 'pembuka'), ('tutup', b.urut, 'penutup')):
        out = sorted((x for h in dict.fromkeys(KE.values()) if (u := [x for x in urut if KE[x[0][:2]] == h]) for x in susun(f'halaman-{h}', u, L, BENTUK, P, LAIN, H)), key=lambda x: x['mulai'])
        for x in out: x['halaman'].pop('keluar', None)
        for p, q in zip(out, out[1:]): assert abs(p['selesai'] - q['mulai']) < .01, (p['kode'], q['kode'])
        open(f'{D}/gerak-{nama}.json', 'w').write('{"suara":"manga/fase-4/4.2/vo/' + mp3 + '.mp3","panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel sampai', out[-1]['selesai'], 'detik')
