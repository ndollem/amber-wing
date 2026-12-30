"""Perender panel 3D Fase 5 dan 6: jet, langit, dan bentang alam dari model desain, tiap benda bergerak menjadi lapisan sendiri.
Pakai: KERJA3D=... python3 adegan5.py [nama ...]. Ukuran, kamera, dan bendanya ada di kamus ADEGAN; kalau desain diganti, cukup jalankan lagi."""
import json, math, os, subprocess, sys
AL = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{AL}/..')
from gaya import *
from PIL import ImageDraw, ImageFont
r_ = np.random.default_rng
BIRU = ((38, 98, 168), (62, 132, 196), (98, 168, 218), (142, 200, 232), (190, 226, 242), (232, 246, 248)); PUCAT = ((112, 164, 206), (150, 192, 220), (188, 214, 228), (216, 230, 232), (238, 242, 234), (252, 250, 236))
MALAM = ((10, 12, 40), (15, 20, 54), (22, 32, 72), (32, 48, 92), (48, 70, 114), (74, 98, 134)); UNGU = ((26, 18, 42), (38, 26, 56), (54, 36, 70), (76, 48, 82), (106, 62, 88), (146, 84, 90)); JELAGA = ((150, 148, 152), (176, 174, 176), (198, 196, 196), (214, 212, 210), (228, 226, 222), (238, 236, 230)); SENJA = ((44, 60, 118), (84, 84, 142), (150, 106, 146), (214, 136, 126), (246, 180, 122), (255, 220, 156)); RUANG_ = ((6, 5, 16), (8, 7, 20), (11, 9, 26), (14, 12, 32), (18, 15, 38), (24, 20, 46)); AMBARLUAR = ((14, 10, 30), (24, 16, 40), (44, 28, 54), (84, 50, 66), (148, 86, 74), (222, 144, 84))
LAUTDALAM = ((8, 24, 40), (10, 32, 50), (13, 42, 62), (17, 54, 74), (22, 68, 88), (32, 88, 104))
def bintang(im, n=140, benih=4, batas=1.):
    H, W = im.shape[:2]; r = r_(benih)
    for _ in range(n): x, y, q = int(r.integers(1, W - 1)), int(r.integers(1, max(2, int(H * batas) - 1))), r.random(); im[y, x] = (255, 244, 214) if q > .3 else (170, 160, 190); im[y, x + 1 if q > .9 else x] = (255, 244, 214) if q > .9 else im[y, x]
    return im
def aurora(im, t=0., benih=3, dasar=.72, kuat=1.):
    """tirai aurora hijau, mawar, dan emas"""
    H, W = im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); f = im.astype(np.float32); cek = (((y + x) % 2) - .5) * .16
    for k, (c, p, q) in enumerate(((((88, 224, 150)), .0, 1.), ((232, 120, 170), 1.7, .75), ((250, 206, 110), 3.1, .7), ((70, 190, 190), 4.4, .8))):
        g = H * (dasar - .10 * k) + H * .11 * np.sin(x / W * 5.2 + p + t * .5) + H * .05 * np.sin(x / W * 13 + p * 2 - t * .8); d = (g - y) / (H * (.42 - .04 * k)); s1 = r_(benih + k).random((1, 64)).astype(np.float32); u_ = (x + 9 * np.sin(y * .02 + p) + t * 6 + 40 * k); lajur = lambda b: cv2.remap(s1, ((u_ / b) % 62).astype(np.float32), np.zeros_like(u_), cv2.INTER_CUBIC); tirai = .30 + .55 * lajur(13) + .35 * lajur(4.3); a = np.where((d > 0) & (d < 1), np.clip(1 - d, 0, 1) ** 1.4 * np.clip(d * 14, 0, 1), 0) * tirai * q * kuat; a = np.clip(np.floor((a + cek) * 5) / 5, 0, .85)[..., None]; f = f * (1 - a) + np.array(c, np.float32) * a
    return f.astype(np.uint8)
def surya(im, x, y, r, warna=(255, 250, 226), pijar=((255, 236, 170), (252, 212, 132))):
    H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; d = np.hypot(xx - x, yy - y); cek = ((yy + xx) % 2) * .14; im[d < r * (1.75 + cek)] = pijar[1]; im[d < r * (1.32 + cek * .7)] = pijar[0]; im[d < r] = warna; return im
def latar(L, W, H, t=0.):
    """L = dict(nada, cak, awan, bintang, surya=(x, y, r), aurora, kumulus=[(x0, x1, dasar, tinggi, benih)])"""
    im = langit(W, H, t, L['nada'], L.get('cak', 1.), L.get('awan', .55), L.get('benih', 5), L.get('sx', 60), L.get('geser', 6.))
    if 'datar' in L: im = np.array(L['nada'], np.uint8)[np.clip((np.mgrid[0:H, 0:W][0] / H * L['datar'] + ((np.mgrid[0:H, 0:W].sum(0) % 2) - .5) * .5).astype(int), 0, 5)]
    if L.get('bintang'): im = bintang(im, L['bintang'], batas=L.get('batas', 1.))
    if L.get('aurora'): im = aurora(im, t, kuat=L['aurora'])
    if 'surya' in L: im = surya(im, L['surya'][0] * W, L['surya'][1] * H, L['surya'][2], **L.get('sw', {}))
    for x0, x1, d, ti, bn in L.get('kumulus', []): im = kumulus(im, x0 * W, x1 * W, d * H, ti * H, bn, L.get('knada', PUTIHAN), t)
    return im
def potret56(D, ke=S + 'g56mentah'):
    """D = nama -> parameter foto; hasilnya (warna, topeng) per nama"""
    os.makedirs(ke, exist_ok=True); json.dump(D, open(S + 'g56.json', 'w')); q = subprocess.run(['node', f'{AL}/foto56.cjs', S + 'g56.json', ke], capture_output=True, text=True, env={**os.environ, 'KERJA3D': S.rstrip('/')}); assert not q.returncode and 'ERR' not in q.stdout, q.stdout + q.stderr; print(q.stdout[:600], end='')
    out = {}
    for n in D: a = np.array(Image.open(f'{ke}/{n}.png').convert('RGBA')); out[n] = a[..., :3].astype(np.float32), a[..., 3] > 127
    return out
def lapis(foto, kali=(1, 1, 1), tambah=(0, 0, 0), garis=True, tepi=None):
    c, b = foto; w = np.clip(c * np.array(kali) + np.array(tambah), 0, 255); m = b.copy()
    if tepi is not None: q = b & ~np.roll(b, (1, 0), (0, 1)); w[q] = w[q] * .3 + np.array(tepi) * .7
    if garis: g_ = cv2.dilate(b.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))) > 0; w[g_ & ~b] = NAVY; m = g_
    return bintik(w.astype(np.uint8), 3.), m
def olah_(l, c, im):
    """warna dipudarkan, atau muka air memantulkan langit di atasnya"""
    H = c.shape[0]; m = np.ones(c.shape[:2], bool) if not l.get('cermin') else l['_m']
    if l.get('pudar'): a_ = c.astype(np.float32).mean(2, keepdims=True); c = np.clip(c * (1 - l['pudar']) + a_ * l['pudar'], 0, 255).astype(np.uint8)
    if l.get('cermin'): y0 = int(np.argmax(m.any(1))); q_ = np.zeros_like(im); z_ = im[max(0, 2 * y0 - H):y0][::-1]; q_[y0:y0 + len(z_)] = z_[:H - y0]; g_ = (np.sin(np.arange(H) * 1.3) * np.linspace(0, 3, H)).round().astype(int); q_ = np.stack([np.roll(r1, s1_, 0) for r1, s1_ in zip(q_, g_)]); c = np.clip(c * (1 - l['cermin']) + q_ * l['cermin'], 0, 255).astype(np.uint8)
    return c
def rakit_adegan(ADEGAN, folder, nama=None, simpan=True):
    """setiap adegan: dict(uk=(W, H), latar, kam=dict(mata, ke, sudut, putar), lapis=[dict(nama, isi, kali, tambah, garis, kam)], akhir=fungsi). Hasil: gambar utuh per adegan, dan lapisannya di folder"""
    os.makedirs(folder, exist_ok=True); s_ = Simpan(folder); D, out = {}, {}; N = nama or list(ADEGAN)
    for n in N:
        a = ADEGAN[n]; W, H = a['uk'][0] // 2, a['uk'][1] // 2
        for k, l in enumerate(a['lapis']): [D.__setitem__(f'{n}_{l.get("nama", k)}{"" if i == 0 else f"_{i}"}', dict(W=W, H=H, **{**a['kam'], **l.get('kam', {})}, isi=l['isi'], waktu=l.get('waktu', .3) + i * l.get('dt', .35))) for i in range(l.get('bingkai', 1))]
    F = potret56(D)
    for n in N:
        a = ADEGAN[n]; W, H = a['uk'][0] // 2, a['uk'][1] // 2; im = bintik(latar(a['latar'], W, H), 3.); im = a['bawah'](im, W, H) if a.get('bawah') else im; simpan and s_(f'{n}-langit', besar(im))
        for k, l in enumerate(a['lapis']):
            c, m = lapis(F[f'{n}_{l.get("nama", k)}'], l.get('kali', (1, 1, 1)), l.get('tambah', (0, 0, 0)), l.get('garis', True), l.get('tepi')); ol = l.get('olah')
            if ol: c, m = ol(c, m, W, H)
            l['_m'] = m; c = olah_(l, c, im)
            simpan and s_(f'{n}-{l.get("nama", k)}', besar(c), dua(m))
            for i in range(1, l.get('bingkai', 1)):
                c2, m2 = lapis(F[f'{n}_{l.get("nama", k)}_{i}'], l.get('kali', (1, 1, 1)), l.get('tambah', (0, 0, 0)), l.get('garis', True), l.get('tepi')); c2 = olah_(l, c2, im); simpan and s_(f'{n}-{l.get("nama", k)}_{i}', besar(c2), dua(m2 & ((np.abs(c2.astype(int) - c).max(2) > 0) | ~m)))
            im = np.where(m[..., None], c, im)
        if a.get('akhir'): im = a['akhir'](im, W, H)
        out[n] = besar(im); Image.fromarray(out[n]).save(f'{folder}/_{n}.png')
    return out
def lembar_contoh(out, keluar, kolom=4, lebar=480, judul=None):
    F_ = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15); K = []
    for n, im in out.items(): h = int(im.shape[0] * lebar / im.shape[1]); q = Image.new('RGB', (lebar, h + 22), (255, 246, 230)); q.paste(Image.fromarray(im).resize((lebar, h), Image.LANCZOS), (0, 0)); ImageDraw.Draw(q).text((4, h + 2), (judul or {}).get(n, n), font=F_, fill=(28, 30, 57)); K.append(q)
    B = [K[i:i + kolom] for i in range(0, len(K), kolom)]; T = [max(q.height for q in b) + 8 for b in B]; o = Image.new('RGB', (kolom * (lebar + 8), sum(T)), (255, 246, 230)); y = 0
    for b, t in zip(B, T): [o.paste(q, (i * (lebar + 8), y)) for i, q in enumerate(b)]; y += t
    o.save(keluar)
def titik_cahaya(L, warna=(255, 214, 120), inti=(255, 250, 226)):
    """L = [(x, y, r)] dalam bagian gambar; api kecil atau lampu dengan pijar bertitik"""
    def f(im, W, H):
        yy, xx = np.mgrid[0:H, 0:W]; cek = ((yy + xx) % 2) == 0
        for x, y, r in L: d = np.hypot(xx - x * W, yy - y * H); im[(d < r * 2.4) & cek] = np.array(warna) * .75; im[d < r * 1.5] = warna; im[d < r * .8] = inti
        return im
    return f
