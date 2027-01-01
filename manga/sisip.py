#!/usr/bin/env python3
"""Menyisipkan bagian baru dari docs/naskah/vo/TAMBAHAN-PLOT.md ke cutscene yang sudah jadi, dan menyusun cutscene "Persimpangan". SPOILER.
Pakai: KERJA3D=... python3 manga/3d/alam/adegan_tambahan.py, lalu python3 manga/sisip.py <folder kerja>/gT [nama ...]
Panel lama tidak dibuat ulang: yang sebelum sisipan tetap, yang sesudahnya hanya digeser. Berkas gerak sebelum disisipi disimpan di <misi>/dasar/; kalau gerak.py misi itu dijalankan lagi, jalankan sisip.py sesudahnya.
W.. = panel baru dari 3D dan kode, V.. = panel lama yang dipinjam (gambarnya sama, waktunya baru)."""
import copy, glob, json, math, os, re, shutil, sys
M = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{M}/3d', f'{M}/3d/alam', f'{M}/gerak', f'{M}/fase-4']
from campur import *
import adegan_tambahan as AT
L_T = AT.LETAK
def baca(f): return json.load(open(f))
def dasar_gerak(d, b):
    """isi berkas gerak sebelum disisipi"""
    J = baca(f'{M}/{d}/{b}'); s = f'{M}/{d}/dasar/{b}'
    if 'sisipan' not in J: os.makedirs(os.path.dirname(s), exist_ok=True); shutil.copy(f'{M}/{d}/{b}', s)
    return baca(s)
def geser_waktu(p, g): p = copy.deepcopy(p); p['mulai'] = round(p['mulai'] + g, 2); p['selesai'] = round(p['selesai'] + g, 2); [s.__setitem__('mulai', round(s['mulai'] + g, 2)) for s in p.get('subtitle') or []]; return p
def mundurkan(o, t):
    """semua kunci waktu di dalam satu panel dimajukan t detik, untuk panel yang dilanjutkan sesudah sisipan"""
    if isinstance(o, dict): return {k: ([{**q, 't': round(q['t'] - t, 3)} if isinstance(q, dict) and 't' in q else q for q in v] if isinstance(v, list) and v and isinstance(v[0], dict) and 't' in v[0] else mundurkan(v, t)) for k, v in o.items()}
    return [mundurkan(v, t) for v in o] if isinstance(o, list) else o
class Sisip:
    def __init__(s, d, mp3): s.d, s.mp3, s.panel = d, mp3, []; s.W = baca(f'{M}/{d}/vo/waktu-baris.json')[mp3]['baris']; s.f = f'{M}/{d}/vo/{mp3}.mp3'; s.L = f'{M}/{d}/lapisan'; os.makedirs(s.L, exist_ok=True)
    def teks(s, a, N): return [dict(mulai=round(max(a + .05, s.W[n]['mulai'] - .25), 2), id=s.W[n]['id'], en=s.W[n]['en']) for n in N]
    def baru(s, isi, akhir, gerak, hal3, susun3=None, **luar):
        """panel 3D dan kode. isi seperti tabel BUKA di gerak.py; gerak = fungsi(C) -> H"""
        kode = {k[:2]: n for k, n in s.KODE.items()}; C = Campur(f'{M}/{s.d}/x.py', {n: L_T[n] for n in kode.values()}, kode, hal3, susun3 or {}, {}, **luar); C.sisip = True; C.keluar = f'/tmp/sisip-{os.getpid()}.json'; C.waktu(isi, akhir, s.mp3, 'sisip'); H = gerak(C); C.tulis(H); P = baca(C.keluar)['panel']; os.remove(C.keluar)
        for p in P: p.pop('gelapSemua', None); p['sisip'] = 1
        for h in hal3: os.path.exists(f'{M}/{s.d}/halaman-{h}.png') and os.remove(f'{M}/{s.d}/halaman-{h}.png')   # halamannya cukup di lapisan/
        s.panel += P
    def pinjam(s, asal, b, kode, baru, a, z, N=(), bicara=None, buang=(), kamera=None, tambah=(), mulai=0., depan=None):
        """panel lama dari berkas gerak lain dengan waktu baru. bicara = nomor baris yang diucapkan tokohnya; tanpa itu mulutnya tertutup"""
        J = dasar_gerak(asal, b) if asal != s.d or os.path.exists(f'{M}/{asal}/dasar/{b}') else baca(f'{M}/{asal}/{b}'); p = copy.deepcopy(next(q for q in J['panel'] if q['kode'] == kode)); lama = z - a; sama = asal == s.d; nm = lambda g: g if sama else f'{os.path.basename(asal)}-{g}'.replace('0-prolog', 'prolog')
        p = mundurkan(p, mulai) if mulai else p; p['isi'] = [l for l in p['isi'] if not any(x in str(l.get('g', l.get('jenis'))) for x in buang)]
        for l in p['isi']:
            for k in ('g', 'peta', 'corong'):
                if isinstance(l.get(k), str):
                    if not sama: shutil.copy(f'{M}/{asal}/lapisan/{l[k]}.png', f'{s.L}/{nm(l[k])}.png')
                    l[k] = nm(l[k])
        bentuk = bentuk_mulut(s.f, a, lama, s.W[bicara]['mulai'], s.W[bicara]['selesai']) if bicara is not None else None
        for l in p['isi']:
            g = str(l.get('g', '')); m = re.search(r'-(diam|antara|rapat|terbuka)$', g)
            if not m: continue
            K = [{k: v for k, v in q.items() if k != 'a'} for q in l.get('kunci') or []]; K = [q for q in K if len(set(q) - {'t', 'lengkung'})]; a_ = [dict(t=0, a=int(m[1] == 'diam'))] if bentuk is None else {'diam': bentuk[0], 'antara': bentuk[1]}.get(m[1], [dict(t=0, a=0)]); l['kunci'] = sorted(list(a_) + K, key=lambda q: q['t'])
        if kamera: p['kamera'] = {**{k: v for k, v in p['kamera'].items() if k == 'hidup'}, 'kunci': [dict(t=round(t * lama, 2), x=x, y=y, r=0, lebar=w, isi=i) for t, x, y, w, i in kamera]}
        p['isi'] += list(tambah); p['kode'] = baru; p['mulai'], p['selesai'] = round(a, 2), round(z, 2); p['subtitle'] = s.teks(a, N); p['sisip'] = 1; [p.pop(k, None) for k in ('transisi', 'gelapSemua', 'momen')]; s.panel.append(p); return p
    def pasang(s, b, titik):
        """titik = [(awal panel lama sesudah sisipan, geser)], urut. Hasilnya ditulis ke berkas gerak"""
        J = dasar_gerak(s.d, b); out = []
        for p in J['panel']:
            q = sum(g for t, g in titik if p['mulai'] >= t - .005); ti = next(((t, g) for t, g in titik if p['mulai'] < t - .005 and p['selesai'] > t + .005), None)
            if ti:   # panel yang dibelah: bagian keduanya menerus sesudah sisipan
                t, g = ti; A_, B_ = geser_waktu(p, q), geser_waktu(p, q + g); A_['selesai'] = round(t + q, 2); B_ = mundurkan(B_, t - p['mulai']); B_['mulai'] = round(t + q + g, 2); B_['kode'] += 'z'; A_['subtitle'] = [x for x in p['subtitle'] if x['mulai'] < t]; A_['subtitle'] = [{**x, 'mulai': round(x['mulai'] + q, 2)} for x in A_['subtitle']]; B_['subtitle'] = [{**x, 'mulai': round(x['mulai'] + q + g, 2)} for x in p['subtitle'] if x['mulai'] >= t]; B_.pop('transisi', None); out += [A_, B_]
            else: out.append(geser_waktu(p, q))
        out = sorted(out + s.panel, key=lambda p: p['mulai'])
        for p, q in zip(out, out[1:]): assert abs(p['selesai'] - q['mulai']) < .015, (p['kode'], p['selesai'], q['kode'], q['mulai'])
        k = [p['kode'] for p in out]; assert len(k) == len(set(k)), k; J['sisipan'] = [[round(t, 2), g] for t, g in titik]; J['panel'] = out; s.tulis(J, b); return J
    def tulis(s, J, b):
        kepala = {k: v for k, v in J.items() if k != 'panel'}; open(f'{M}/{s.d}/{b}', 'w').write(json.dumps(kepala, ensure_ascii=False)[:-1] + (', ' if kepala else '') + '"panel":[\n' + ',\n'.join(json.dumps(p, ensure_ascii=False, default=float) for p in J['panel']) + '\n]}\n'); print(s.d, b, len(J['panel']), 'panel,', sum('sisip' in p for p in J['panel']), 'sisipan, sampai', J['panel'][-1]['selesai'])
SEKARANG = ('potong', 0); LR = ('larut', .35)
def misi_13():
    """1.3 penutup: foto butir bening di halaman map. Panel mapnya dibelah; foto kecilnya menempel di halaman itu di kedua bagiannya"""
    s = Sisip('fase-1/1.3', 'penutup'); G_ = 17.19; T0 = 28.05; s.KODE = {'W1': 'foto13'}; a = T0
    Q = Image.open(f'{s.L}/P4-L-isi.png').convert('RGBA'); w, h = Q.size; f = Image.fromarray(AT.foto_butir(300, 220)); k = 74; f = f.resize((k, int(k * 220 / 300)), Image.LANCZOS).convert('RGBA'); f = f.rotate(-7, resample=Image.BICUBIC, expand=True); z = Image.new('RGBA', f.size); z.paste((96, 58, 60, 150), (0, 0), f.getchannel('A')); cx, cy = int(w * .47), int(h * .36); Q.alpha_composite(z, (cx - f.width // 2 + 3, cy - f.height // 2 + 3)); Q.alpha_composite(f, (cx - f.width // 2, cy - f.height // 2)); d = ImageDraw.Draw(Q); d.rounded_rectangle([cx - 4, cy - f.height // 2 - 9, cx + 4, cy - f.height // 2 + 12], 4, outline=(196, 198, 212, 255), width=2); Q.save(f'{s.L}/P4-L-isi-foto.png')
    s.baru([('W1', T0 + 3.75, LR, [(0, (768, 520, 1420)), (.30, (700, 430, 900)), (.52, (700, 430, 860)), (.62, (640, 822, 860)), (1, (650, 826, 840))], [7, 8])], 42.45, lambda C: {}, {'sisip-1': ('W1',)})
    P4 = next(p for p in dasar_gerak(s.d, 'gerak-tutup.json')['panel'] if p['kode'] == 'P4'); l = next(x for x in P4['isi'] if x.get('g') == 'P4-L-isi'); s.pinjam(s.d, 'gerak-tutup.json', 'P4', 'V1', T0, T0 + 3.75, [6], buang=('tangan',), mulai=5.49, kamera=[(0, -548, 2, 377, 1), (1, -520, -18, 190, 1)])
    s.pinjam(s.d, 'gerak-tutup.json', 'T1', 'V2', 42.45, T0 + G_, [9], kamera=[(0, -404, -290, 420, 1), (1, -398, -292, 380, 1)], mulai=3.)
    J = s.pasang('gerak-tutup.json', [(T0, G_)])
    for p in J['panel']:
        for x in p['isi']:
            if x.get('g') == 'P4-L-isi': x['g'] = 'P4-L-isi-foto'
    s.tulis(J, 'gerak-tutup.json')
def misi_43():
    s = Sisip('fase-4/4.3', 'penutup'); T0, G_ = 19.52, 11.35; s.KODE = {'W1': 'goresan', 'W2': 'cakrawala'}
    s.baru([('W1', T0, SEKARANG, [(0, (540, 258, 1000)), (1, (900, 262, 960))], [4]), ('W2', 26.8, SEKARANG, [(0, (768, 762, 1010)), (1, (768, 762, 960))], [5])], T0 + G_, lambda C: {'W1': [Lt(mundur=S0, kunci=C.geser('W1', 40, -40)) if False else Lt(mundur=S0)], 'W2': C.sekali('W2', 4., .2)}, {'sisip-1': ('W1', 'W2')})
    s.pasang('gerak-tutup.json', [(T0, G_)])
def misi_45():
    s = Sisip('fase-4/4.5', 'penutup'); T0, G_ = 26.36, 11.08; s.KODE = {'W1': 'pelat', 'W2': 'lepas'}
    s.baru([('W1', T0, SEKARANG, [(0, (768, 258, 1010)), (1, (660, 262, 820))], [4, 5]), ('W2', 34.55, SEKARANG, [(0, (720, 762, 930)), (1, (760, 762, 860))], [6])], T0 + G_, lambda C: {'W1': C.sekali('W1', 2.2, .6), 'W2': C.sekali('W2', 9., .0)}, {'sisip-1': ('W1', 'W2')})
    s.pasang('gerak-tutup.json', [(T0, G_)])
def misi_51():
    s = Sisip('fase-5/5.1', 'pembuka'); T0, G_ = 45.60, 23.28; s.KODE = {'W1': 'cermin51'}; ayun = lambda k, tanda, C: kt(*[(t, dict(x=120 - 52 * t, y=tanda * 7 * math.sin(t * 1.3))) for t in [round(i * .5, 2) for i in range(int(C.A[k] * 2) + 2)]])
    s.pinjam('fase-5/5.3', 'gerak-buka.json', 'D7', 'V1', T0, 50.35, [9])
    s.baru([('W1', 50.35, SEKARANG, [(0, (768, 510, 1480)), (1, (700, 510, 1380))], [10])], 57.2, lambda C: {'W1': [Lt(mundur=S0), Lp('pantul', 0, kunci=ayun('W1', -1, C)), Lp('jet', 0, kunci=ayun('W1', 1, C))]}, {'sisip-1': ('W1',)}, {'cermin51': ('langit', 'pantul', 'jet')})
    s.pinjam('fase-5/5.3', 'gerak-buka.json', 'D7', 'V1b', 57.2, 62.6, [11], bicara=11)
    p = s.pinjam('fase-4/4.3', 'gerak-tutup.json', 'E1', 'V2', 62.6, T0 + G_, [12]); L_ = T0 + G_ - 62.6; f = f'{s.L}/4.3-E1-L-latar'; a = np.array(Image.open(f + '.png').convert('RGBA')); r = np.random.default_rng(3)   # tetes yang menggantung dan sisa garis di dagu dihapus; tetesnya jatuh satu kali
    for q in ([(58, 106), (76, 106), (77, 137), (57, 137)], [(58, 138), (74, 138), (76, 174), (56, 174)]):
        Y, X = np.nonzero(AT.cv2.fillPoly(np.zeros(a.shape[:2], np.uint8), [np.int32(q)], 1)); a[Y, X, :3] = a[Y, X + 24, :3]
    Image.fromarray(a).save(f + '-tenang.png'); l = next(x for x in p['isi'] if x.get('g') == '4.3-E1-L-latar'); l['g'] += '-tenang'; l['kunci'] = [l['kunci'][0]]; l['badan'] = [{'titik': [125., 200.], 'ikut': 0, 'kunci': [dict(t=round(t, 2), y=round(-1.5 * (.5 - .5 * math.cos(t * 2 * math.pi / 3.6)), 2), r=round(.5 * math.sin(t * 2 * math.pi / 3.6), 2)) for t in np.arange(0, L_ + .3, .2)]}]
    b_ = next(x for x in p['isi'] if x.get('g') == '4.3-E1-L-butir'); b_['kunci'] = [dict(t=0, a=0, y=-296.), dict(t=2.3, a=0, y=-296., lengkung='lurus'), dict(t=2.6, a=1, y=-292.), dict(t=3.1, a=1, y=-288.), dict(t=3.75, a=1, y=-252., lengkung='jatuh'), dict(t=3.85, a=0, y=-246., lengkung='lurus')]
    s.pasang('gerak-buka.json', [(T0, G_)])
def misi_60():
    s = Sisip('fase-6/6.0', 'pembuka'); b = 'gerak-buka.json'; s.KODE = {'W1': 'udara', 'W2': 'foto13', 'W3': 'perintah'}
    f = Image.open(f'{AT.GT}udara-00.png').convert('RGB').resize((25, 17), Image.BOX).resize((300, 198), Image.NEAREST);   # masih dimuat: petaknya kasar, tulisannya belum terbaca
    q = np.float32([(0, 8), (236, 0), (226, 166), (-12, 152)]) + np.float32((14, 4)); A_ = cv2.warpPerspective(np.dstack([np.array(f), np.full((198, 300), 255, np.uint8)]), cv2.getPerspectiveTransform(np.float32([(0, 0), (300, 0), (300, 198), (0, 198)]), q), (254, 176), flags=cv2.INTER_AREA); by = np.zeros_like(A_); A_[A_[..., 3] < 200] = 0; A_[A_[..., 3] >= 200, 3] = 255; Image.fromarray(A_).save(f'{s.L}/V1-L-foto.png'); foto = dict(g='V1-L-foto', tinggi=176, x=560, y=-4, pivot=[.5, .5], kunci=[dict(t=0, a=0, s=.1), dict(t=2.9, a=0, s=.1, lengkung='lurus'), dict(t=2.92, a=1, s=.12, lengkung='lurus'), dict(t=3.3, a=1, s=1.06), dict(t=3.45, a=1, s=1.)])
    s.pinjam(s.d, b, 'E6c', 'V1', 165.81, 174.75, [36], buang=('ttd', 'cahaya'), kamera=[(0, 554, 0, 700, 0), (.40, 554, 0, 690, 0), (1, 556, -4, 330, 1)], tambah=[foto])
    s.baru([('W1', 174.75, SEKARANG, [(0, (640, 300, 200)), (.10, (650, 300, 220)), (.40, (768, 510, 1500)), (1, (768, 510, 1440))], [37, 38]), ('W2', 290.75, LR, [(0, (768, 520, 1420)), (.35, (700, 430, 900)), (.62, (640, 822, 860)), (1, (650, 826, 840))], [62]), ('W3', 378.65, SEKARANG, [(0, (768, 510, 1200)), (.35, (768, 440, 1490)), (1, (768, 400, 1440))], [82])], 384.18, lambda C: {'W3': C.sekali('W3', 5., -.2)}, {'sisip-1': ('W1',), 'sisip-2': ('W2',), 'sisip-3': ('W3',)})
    s.panel = [p for p in s.panel]; P = {p['kode']: p for p in s.panel}
    for k, z in (('W1', 181.37), ('W2', 295.65), ('W3', 384.18)): P[k]['selesai'] = z; P[k]['kamera']['kunci'] = potong_kamera(P[k]['kamera']['kunci'], z - P[k]['mulai'])
    s.pinjam(s.d, b, 'F5b', 'V3', 274.61, 281.25, [59], bicara=59); s.pinjam('fase-1/0-prolog', 'gerak.json', 'L2P3', 'V4', 281.25, 287.45, [60], mulai=4.9); s.pinjam(s.d, b, 'F5c', 'V5', 287.45, 290.75, [61], bicara=61); s.pinjam(s.d, b, 'G1', 'V6', 295.65, 298.83, [63])
    s.pinjam('fase-4/4.2', 'gerak-tutup.json', 'D9', 'V7', 364.50, 370.75, [79], mulai=4.4); s.pinjam(s.d, b, 'F6', 'V8', 370.75, 374.7, [80]); s.pinjam(s.d, b, 'F6b', 'V9', 374.7, 378.65, [81], bicara=81)
    s.pasang(b, [(165.81, 15.56), (259.05, 24.22), (324.72, 19.68)])
def potong_kamera(K, lama):
    """kamera panel baru dihitung untuk panel yang lebih panjang: waktunya dirapatkan"""
    z = K[-1]['t'] or 1; return [{**k, 't': round(k['t'] / z * lama, 3)} for k in K]
def aurora_utuh(L):
    """latar D3 untuk panel sisipan saja: bercak di bekas tangan diganti pita aurora yang menyambung, cerminan pita hijau di sebelah kirinya"""
    a = np.array(Image.open(f'{L}/D3-L-latar.png').convert('RGBA')); H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; f = a.astype(int); z = (xx >= 170) & (xx < 262) & (yy >= 154) & (yy < 174) & (a[..., 3] > 0) & ((f[..., 0] > f[..., 2] - 8) | (f[..., :3].sum(2) < 158)) & (f[..., 1] < 120); z = lp.gemuk(z, 2) & (a[..., 3] > 0); md = AT.cv2.medianBlur(a[..., :3].copy(), 21); a[z, :3] = md[z]; b = a.copy(); cak = np.interp(np.arange(W), [0, 215, 250, 300, 396], [170, 171, 174, 179, 188]); z = (xx >= 236) & (yy >= 92) & (yy < cak[None] - 3) & (a[..., 3] > 0); q = np.abs(((xx - 236) % 188) - 94); sx = 142 + q.clip(0, 94); sy = (yy - (cak[None] - 171) * .9).round().astype(int).clip(40, H - 1); b[z] = a[sy, sx][z]
    st = AT.cv2.distanceTransform(AT.cv2.fillPoly(np.zeros((H, W), np.uint8), [np.int32([(202, 176), (236, 176), (190, 228), (160, 228)])], 1), AT.cv2.DIST_L2, 3); m = (st > 0) & (np.random.default_rng(2).random((H, W)) < st / 7); b[m] = a[yy, (xx + 40).clip(0, W - 1)][m]   # jejak tipis di salju: pinggirnya melebur, jadi tidak ada kotak
    Image.fromarray(b).save(f'{L}/V1-L-latar.png'); return b
def tangan_bersih(L):
    """salinan tangan Sekar untuk panel sisipan: sisa aurora dan salju lama di sela jari, di atas punggung tangan, dan di lengan bajunya dijadikan tembus. Lapisan D3 yang lama tidak diubah"""
    a = np.array(Image.open(f'{L}/D3-L-tangan.png').convert('RGBA')); H, W = a.shape[:2]; f = a.astype(int); r, g_, bl = f[..., 0], f[..., 1], f[..., 2]; langit = (bl > g_ + 8) & (bl > r * .58) & (r + g_ + bl > 150)
    for q in ([(136, 170), (172, 168), (172, 176), (146, 190), (110, 194), (110, 184), (136, 184)], [(158, 46), (172, 22), (222, 0), (252, 0), (252, 22), (226, 32), (200, 58), (186, 56)], [(222, 128), (252, 112), (252, 150), (222, 150)]): z = AT.cv2.fillPoly(np.zeros((H, W), np.uint8), [np.int32(q)], 1) > 0; a[z & langit] = 0
    lb, n = lp.nd.label(a[..., 3] > 0, np.ones((3, 3))); k = np.bincount(lb.ravel()); k[0] = 0; a[lb != k.argmax()] = 0; Image.fromarray(a).save(f'{L}/V1-L-tangan.png')
def misi_64():
    s = Sisip('fase-6/6.4', 'pembuka'); T0, G_ = 52.28, 15.60; b = 'gerak-buka.json'; s.KODE = {'W1': 'jaga'}
    aurora_utuh(s.L); tangan_bersih(s.L); p = s.pinjam(s.d, b, 'D3b', 'V1', T0, 61.05, [9, 10], kamera=[(0, 560, -290, 400, 0), (.3, 552, -270, 350, 0), (1, 545, -252, 300, 0)]); N = 10; RX, RY, t0, lg = 27, 9.5, 2.3, 2.6; yy, xx = np.mgrid[0:40, 0:80]; e = np.hypot((xx - 40) / RX, (yy - 18) / RY); su = (np.degrees(np.arctan2((yy - 18) / RY, (xx - 40) / RX)) % 360); arc = []
    for i in range(N):   # lingkaran kecil di salju, mengikuti ujung rantingnya
        z = (su >= i * 360 / N) & (su < (i + 1) * 360 / N); q = np.zeros((40, 80, 4), np.uint8); q[z & (np.abs(np.hypot((xx - 40) / RX, (yy - 20.5) / (RY + .5)) - 1) < .10)] = (74, 56, 120, 255); q[z & (np.abs(e - 1) < .15) & ((xx + yy) % 2 == 0)] = (255, 206, 120, 255); q[z & (np.abs(e - 1) < .085)] = (255, 244, 206, 255); Image.fromarray(q).save(f'{s.L}/V1-L-lingkar{i}.png'); t = round(t0 + lg * (i + 1) / N, 3); arc.append(dict(g=f'V1-L-lingkar{i}', tinggi=40, x=508, y=-236, pivot=[.5, .5], kunci=[dict(t=0, a=0), dict(t=round(t - .004, 3), a=0, lengkung='lurus'), dict(t=t, a=1, lengkung='lurus')]))
    next(l for l in p['isi'] if l.get('g') == 'D3-L-latar')['g'] = 'V1-L-latar'; tg = next(l for l in p['isi'] if l.get('g') == 'D3-L-tangan'); gt = lambda t: (.5 * math.sin(t * 9), .4 * math.cos(t * 7)); tg['kunci'] = [dict(t=round(t, 2), x=732 + (0 if t <= t0 else RX * (math.cos(u) - 1)) + gt(t)[0], y=-452 + (0 if t <= t0 else RY * math.sin(u)) + gt(t)[1]) for t in np.arange(0, 8.8, .06) for u in [2 * math.pi * min(1, (t - t0) / lg)]]; tg['g'] = 'V1-L-tangan'; i = p['isi'].index(tg); p['isi'][i:i] = arc
    s.baru([('W1', 61.05, LR, [(0, (768, 480, 1490)), (1, (790, 470, 1360))], [11])], T0 + G_, lambda C: {'W1': C.bingkai('W1', 4.6, False)}, {'sisip-1': ('W1',)}); s.pasang(b, [(T0, G_)])
def gerak_c1(C):
    """lengannya menutup celah terakhir, pelan, mulai di kata \"menggambarnya\""""
    t0, t1, sd = 1.75, 3.75, 7.2; P = [(0, dict(r=0)), (t0, dict(r=0)), (2.55, dict(r=-sd * .44)), (2.8, dict(r=-sd * .48)), (t1, dict(r=-sd)), (C.A['C1'], dict(r=-sd))]; u = lambda x: next(a[0] + (b[0] - a[0]) * (x - a[1]['r']) / (b[1]['r'] - a[1]['r']) for a, b in zip(P, P[1:]) if b[1]['r'] < a[1]['r'] and x >= b[1]['r'] - 1e-6)
    return [Lt(mundur=S0), *C_putar('p', 8, 2.2, C.A['C1']), *[tampil(f'g{i}', round(u(-sd * min(1, (i + .9) / 6)), 2)) for i in range(6)], Lp('lengan', 0, piv=(262, 560), kunci=kt(*P))]
def putar(C, k, laju):
    """bingkai 00 = tempatnya saja; bingkai 01..N berputar terus di atasnya"""
    N = len(glob.glob(f'{G3}/{C.kode[k[:2]]}-*.png')) - 1; out = [Lt(mundur=S0)]
    for i in range(1, N + 1):
        K = [(0, dict(a=int(i == 1)))]
        for a, b in nyala(i - 1, list(range(N)), laju, C.A[k]): K += ([(round(a - .002, 3), dict(a=0, lengkung='lurus')), (round(a, 3), dict(a=1, lengkung='lurus'))] if a > 0 else []) + [(round(b + .008, 3), dict(a=1, lengkung='lurus')), (round(b + .01, 3), dict(a=0, lengkung='lurus'))]
        out.append(Lp(f'b{i}', 0, kunci=kt(*K)))
    return out
def C_putar(n, N, laju, lama):
    out = []
    for i in range(N):
        K = [(0, dict(a=int(i == 0)))]
        for a, b in nyala(i, list(range(N)), laju, lama): K += ([(round(a - .002, 3), dict(a=0, lengkung='lurus')), (round(a, 3), dict(a=1, lengkung='lurus'))] if a > 0 else []) + [(round(b + .008, 3), dict(a=1, lengkung='lurus')), (round(b + .01, 3), dict(a=0, lengkung='lurus'))]
        out.append(Lp(f'{n}{i}', 0, kunci=kt(*K)))
    return out
def gerak_c2(C):
    """napas mereka pelan dan tidak bersamaan, dan cahaya madu naik dari tanah"""
    n = lambda q, p, f: BD(q, p, *[(round(t, 2), dict(y=-1.3 * (.5 - .5 * math.cos(t * 1.9 + f)))) for t in np.arange(0, C.A['C2'] + .3, .3)]); return [bd(n([(830, 290), (930, 290), (944, 560), (800, 560)], (870, 800), 0), n([(985, 210), (1075, 210), (1116, 520), (944, 520)], (1030, 800), 1.4), n([(1138, 330), (1220, 330), (1232, 560), (1124, 560)], (1180, 800), 2.6), n([(1250, 245), (1360, 245), (1386, 560), (1238, 560)], (1310, 800), .7), n([(1392, 395), (1476, 395), (1506, 610), (1392, 610)], (1440, 800), 2.0)), CH(1150, 824, 250, .0, .18, .3, '#ffd27a', kunci=kt((0, dict(kuat=0)), (.6, dict(kuat=0)), (3.4, dict(kuat=.55)), (C.A['C2'], dict(kuat=.6))))]
def persimpangan():
    d = 'fase-6/6.3-persimpangan'; s = Sisip(d, 'persimpangan'); s.KODE = {'W1': 'pantai', 'W2': 'alpensimpang', 'W3': 'gurunsimpang', 'W4': 'kapur', 'W5': 'pelabuhan', 'W6': 'pintu', 'W7': 'kotaemas', 'W8': 'tapak'}
    isi = [('W1', 0, ('gelap', 1.1), [(0, (768, 258, 1010)), (1, (800, 258, 900))], [0]), ('W2', 8.35, SEKARANG, [(0, J), (1, 1.0)], [1]), ('W3', 12.85, SEKARANG, [(0, J), (1, 1.0)], []), ('W8', 16.75, SEKARANG, [(0, (768, 500, 1480)), (1, (768, 440, 1300))], [2]), ('C1', 25.45, SEKARANG, [(0, 1.0), (.26, 1.0), (.46, (386, 836, 724)), (1, (380, 842, 700))], [4]), ('W4', 29.75, SEKARANG, [(0, J), (1, 1.0)], [5]), ('W5', 35.35, SEKARANG, [(0, 1.0), (1, J)], [6]), ('C2', 39.5, SEKARANG, [(0, (1150, 800, 700)), (.22, (1150, 790, 700)), (.62, 1.0), (1, 1.0)], []), ('W6', 44.1, SEKARANG, [(0, J), (1, 1.0)], [7]), ('W7', 50.95, LR, [(0, 1.0), (1, J)], [8])]
    s.baru(isi, 59.6, lambda C: {'W1': C.sekali('W1', 7.8, -1 / 7.8), 'W2': putar(C, 'W2', 2.6), 'W3': putar(C, 'W3', 2.6), 'W8': putar(C, 'W8', 2.6), 'W4': C.sekali('W4', 5.6, -1 / 5.6), 'W5': C.sekali('W5', 5.4, -1 / 5.4), 'W6': C.sekali('W6', 6.6, -1 / 6.6), 'W7': C.sekali('W7', 3.6, .2), 'C1': gerak_c1(C), 'C2': gerak_c2(C)}, {'sisip-1': ('W1', 'W2', 'W3'), 'sisip-2': ('W4', 'W5', 'W6', 'W7'), 'sisip-3': ('W8',)}, luar=[('persimpangan', HAL_CX, ('C1', 'C2'))], bentuk=BENTUK_CX, lain={'C1': bayu_kapur, 'C2': keluarga})
    P = {p['kode']: p for p in s.panel}; P['W8']['selesai'] = 21.7; P['W8']['kamera']['kunci'] = potong_kamera(P['W8']['kamera']['kunci'], 21.7 - 16.75); P['W8']['subtitle'] = s.teks(16.75, [2]); P['W3']['subtitle'] = s.teks(12.85, [1]); P['C2']['subtitle'] = s.teks(39.5, [6]); P['W7']['gelapSemua'] = TIRAI(59.6 - 50.95)['gelapSemua']
    s.pinjam('fase-6/6.3', 'gerak-tutup.json', 'F5', 'V1', 21.7, 25.45, [3]); out = sorted(s.panel, key=lambda p: p['mulai']); [p.pop('sisip') for p in out]
    for p, q in zip(out, out[1:]): assert abs(p['selesai'] - q['mulai']) < .015, (p['kode'], q['kode'])
    s.tulis(dict(suara=f'manga/{d}/vo/persimpangan.mp3', panel=out), 'gerak.json')
HAL_CX = f'{M}/fase-6/6.3/persimpangan.png'; BENTUK_CX = {'C1': [(20, 20), (756, 20), (756, 1004), (20, 1004)], 'C2': [(783, 20), (1517, 20), (1517, 1004), (783, 1004)]}
BAYU_CX = [(290, 330), (283, 300), (300, 268), (345, 252), (400, 256), (446, 276), (468, 330), (482, 388), (520, 382), (552, 398), (590, 440), (638, 458), (660, 498), (636, 560), (624, 640), (600, 700), (560, 728), (578, 850), (560, 872), (450, 870), (300, 872), (255, 806), (262, 764), (300, 680), (300, 620), (250, 700), (235, 770), (228, 850), (200, 944), (172, 944), (134, 900), (136, 850), (158, 790), (160, 720), (190, 610), (222, 520), (246, 480), (252, 440), (252, 372), (262, 366)]
ATAS_CX = [(243, 470), (300, 478), (322, 560), (313, 612), (299, 626), (283, 647), (276, 690), (272, 702), (160, 702), (173, 682), (188, 634), (207, 596), (216, 556), (215, 520), (230, 482)]
CELANA_CX = [(300, 640), (330, 640), (420, 700), (420, 880), (300, 872), (262, 830), (250, 800), (262, 740), (276, 690)]
LENGAN_CX = [(250, 478), (290, 500), (318, 560), (312, 610), (296, 640), (262, 706), (256, 780), (232, 800), (230, 850), (208, 944), (172, 946), (130, 905), (134, 846), (160, 796), (156, 726), (186, 612), (214, 524)]
def bayu_kapur(k, L, asli, panel, tepi):
    """Penjaga berdiri di belakang Bayu; lengan kanannya potongan sendiri yang berputar dari bahu, dan garis kapurnya tersambung di belakang ujung kapur"""
    yy, xx = np.mgrid[0:1024, 0:1536]; f = asli.astype(int); langit = panel & (f[..., 2] > 215) & (f[..., 2] - f[..., 0] > 40) & (yy < 560); langit = lp.nd.binary_opening(langit, np.ones((5, 5))); bayu = lp.poli(UK, BAYU_CX); tubuh_ = lp.gemuk(bayu, 6) & ~langit & panel
    # lengannya dipotong tepat di garis tepinya: kain, sarung tangan, kulit, dan kapur berwarna, aspal di sela-selanya abu-abu
    km = f.max(2) - f.min(2); w_ = lp.gemuk(lp.poli(UK, LENGAN_CX), 4) & panel & ~langit; kain = w_ & ((km > 40) | ((f.sum(2) < 250) & lp.poli(UK, LENGAN_CX))); kapur = lp.poli(UK, [(176, 892), (190, 888), (198, 938), (188, 944), (176, 940)]); kain |= kapur & (f.sum(2) > 560); m = lp.nd.binary_closing(kain, np.ones((3, 3))); m = lp.nd.binary_fill_holes(m); m = lp.nd.binary_opening(m, np.ones((3, 3))); lb, n = lp.nd.label(m); m = lb == lb[700, 210] if lb[700, 210] else m; m &= ~lp.poli(UK, CELANA_CX) & ((yy > 694) | lp.poli(UK, ATAS_CX)); m |= kapur & (f.sum(2) > 560)
    c = asli.copy(); tg = lambda y0, x0, x1: np.median(asli[y0 - 9:y0 + 10, x0:x1][asli[y0 - 9:y0 + 10, x0:x1].astype(int).sum(2) < 560], 0); g = lp.gemuk(m, 2) & panel & (yy > 560) & ~lp.poli(UK, CELANA_CX)   # yang terbuka saat lengannya bergeser: semak dan jalan dari sebelah kirinya
    for y in range(560, 1004):
        x = np.nonzero(g[y])[0]
        if not len(x): continue
        x0 = x[0]; n = np.arange(len(x)); r = max(24, x0 - 30)
        if y < 800: c[y, x] = asli[y, x0 - 2 - (n % r)]
        else: c[y, x] = asli[952 + abs((y - 800) % 96 - 48), 300 + (x - 100)]; d_ = tg(y, max(22, x0 - 60), x0 - 6) - np.median(asli[950:1000, 300:480].reshape(-1, 3), 0); c[y, x] = np.clip(c[y, x] + d_, 0, 255)
    yt_ = 934 + (xx - 180) * .145; z = (xx >= 126) & (xx < 190) & (np.abs(yy - yt_) < 4.4 + 1.4 * np.sin(xx * .9)); c[z] = (248, 244, 250); z = g & (xx >= 124) & (xx < 244) & (np.abs(yy - 853.5 + (xx - 128) * .079) < 3.4 + 1.3 * np.sin(xx * .8)); c[z] = (248, 244, 250)   # garis yang sudah jadi, di bawah tangannya
    garis_ = {}   # celah lingkaran yang disambung: dari ujung kapur ke kanan
    for i in range(6):
        a = np.zeros_like(asli); z = np.zeros(UK, bool); xa, xb = 176 + i * 11, 189 + i * 11; yt = 934 + (xx - 180) * .145; z = (xx >= xa) & (xx < xb) & (np.abs(yy - yt) < 4.4 + 1.4 * np.sin(xx * .9)) ; a[:] = (248, 244, 250); a[(xx // 2 + yy // 2) % 5 == 0] = (214, 206, 226); garis_[f'g{i}'] = (a, z)
    out = dasar(k, L, c, panel, **garis_, lengan=(asli, m)); depan = tubuh_ & ~m
    for i in range(8):   # Penjaga dipotong menurut bentuk Bayu, jadi benar-benar di belakangnya
        q = Image.open(f'{AT.GT}penjagacx-{i}.png').convert('RGBA'); X, Y = 352 - 0, 20; b = np.zeros((1024, 1536, 4), np.uint8); x0 = 560 - q.width // 2; b[Y:Y + q.height, x0:x0 + q.width] = np.array(q)[:1024 - Y]; z = (b[..., 3] > 0) & ~depan & panel & (yy < 560); out[f'p{i}'] = simpan(L, f'{k}-L-p{i}', b[..., :3], z)
    return out
def keluarga(k, L, asli, panel, tepi): return zona(k, L, dasar(k, L, asli, panel))
if __name__ == '__main__':
    D_ = {'1.3': misi_13, '4.3': misi_43, '4.5': misi_45, '5.1': misi_51, '6.0': misi_60, '6.4': misi_64, 'persimpangan': persimpangan}
    for n in sys.argv[2:] or D_: D_[n]()
