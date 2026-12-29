"""Gaya CX untuk panel 3D: dirender setengah ukuran, dither, garis luar satu piksel besar, lalu dibesarkan tepat dua kali."""
import json, subprocess
from adegan42 import *
B2 = 2   # satu piksel gambar = 2 piksel halaman
def besar(im): return np.repeat(np.repeat(im, B2, 0), B2, 1)
def kam(mata, ke, sudut, W, H, putar=0, jauh=4000): return Kamera(mata, ke, sudut, putar, W // B2, H // B2, jauh)
def bintik(im, kuat=5., benih=3):
    """dither halus di seluruh gambar, seperti anyaman piksel di halaman CX"""
    h, w = im.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; l = im.astype(np.float32).mean(2, keepdims=True); c = (((yy + xx) % 2) - .5)[..., None]; r = np.random.default_rng(benih).random((h, w, 1)) - .5; q = np.clip(1 - np.abs(l - 120) / 130, .25, 1); return np.clip(im + (c * 2 * kuat + r * kuat) * q, 0, 255).astype(np.uint8)
def jadi(a, k, latar, lampu, bahan=None, SS=3, tebal=(1.7, 1.), jarak=(400, 300), eps=.04, buang=None, mentah=False, **o_):
    o = telusuri(a, k, [(lampu[0], jarak[0]), (lampu[1], jarak[1])], SS=SS, eps=eps)
    if buang is not None: q = buang(o); o[q] = 0; o[q, 0] = -1
    BB = {n: {**b, 'butir': .022, 'ditir': .035} for n, b in {**BAHAN, **(bahan or {})}.items()}; w, m = warnai(a, o, k, BB, *lampu, SS=SS, tebal=tebal, latar=latar, **o_); im = kecilkan(w, m, SS)[0]; return (im, o[SS // 2::SS, SS // 2::SS]) if mentah else besar(bintik(im))
def potret(nama, k, jet, sudut, jauh=600):
    """jet dan benda dari model yang disetujui, kamera sama, satu piksel gambar = satu piksel"""
    json.dump({nama: dict(W=k.W, H=k.H, mata=[float(v) for v in k.mata], ke=[float(v) for v in k.mata + k.F * 50], sudut=sudut, jet=jet, jauh=jauh)}, open(S + 'gua.json', 'w')); subprocess.run(['node', S + 'fotogua.cjs', S + 'gua.json', S], check=True); q = np.array(Image.open(f'{S}{nama}.png').convert('RGBA')); return q[..., :3].astype(np.float32), q[..., 3] > 127
def tempel(im, foto, kali=(1, 1, 1), tambah=(0, 0, 0), tepi=None, arah=(0, 1)):
    """menempel hasil potret dengan garis luar biru tua dan cahaya tepi"""
    c, b = foto; w = im.astype(np.float32); w[b] = np.clip(c * np.array(kali) + np.array(tambah), 0, 255)[b]
    if tepi is not None: q = b & ~np.roll(b, (arah[1], arah[0]), (0, 1)); w[q] = w[q] * .2 + np.array(tepi) * .8
    g_ = cv2.dilate(b.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))) > 0; w[g_ & ~b] = NAVY; return w.astype(np.uint8)
AMBER = ((122, 70, 96), (176, 98, 100), (222, 132, 100), (244, 164, 100), (252, 192, 112), (255, 214, 138)); FAJAR = ((52, 34, 66), (84, 50, 82), (128, 72, 90), (178, 102, 94), (222, 140, 100), (246, 180, 116))
def langit(W, H, t=0., nada=AMBER, cakrawala=1., awan=.55, benih=5, sx=60, geser=9.):
    """langit amber berlapis: pita warna yang di-dither dan awan tipis mendatar (ukuran sudah setengah)"""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); cek = (((y + x) % 2) - .5) * .55; n = len(nada); v = np.clip(y / (H * cakrawala), 0, 1.02) * (n - 1.6) + (desau(H, W, 160, 40, benih) - .5) * .9
    xx = x + t * geser; r = np.random.default_rng(benih + 1); G = r.random((90, 260)).astype(np.float32); f = lambda a, b: cv2.remap(G, (xx / a) % 255, (y / b).astype(np.float32) % 85, cv2.INTER_CUBIC); q = f(sx, 9) * .55 + f(sx * .32, 4.2) * .3 + f(sx * .1, 2.1) * .15; v += np.where(q > awan, 1.0 + (q > awan + .10) * .8, 0) - np.where(q < .30, .5, 0); return np.array(nada, np.uint8)[np.clip(np.floor(v + cek), 0, n - 1).astype(int)]
PUTIHAN = ((74, 44, 78), (122, 70, 94), (186, 106, 100), (232, 154, 110), (252, 202, 146), (255, 230, 180)); GELAPAN = ((34, 22, 48), (48, 32, 62), (66, 42, 76), (92, 56, 88), (140, 82, 98), (246, 190, 130))
def kumulus(im, x0, x1, dasar, tinggi, benih, nada=PUTIHAN, t=0., arah=(-.62, -.78), besar_=1., puncak=None):
    """awan menggumpal yang dilukis: bulatan dari belakang ke depan, terang di sisi cahaya, larut ke bawah. Ukuran piksel gambar"""
    H, W = im.shape[:2]; r = np.random.default_rng(benih); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); w = x1 - x0; pn = puncak or [(.5, 1.)]; tepi = lambda u: max(np.exp(-((u - c) / (.17 + .10 * q)) ** 2) * q for c, q in pn); B = []
    for baris in range(6):
        for u in np.linspace(0, 1, int((26 if baris == 0 else 15) / besar_) + baris * 2): h = tinggi * tepi(u) * (1 - baris / 6.5); j = (.055 + .020 * baris) * w * besar_ * r.uniform(.7, 1.3) * (.55 + .45 * tepi(u)); B.append((baris, x0 + u * w + r.uniform(-.5, .5) * j + 1.2 * np.sin(t * .8 + u * 9 + baris), dasar - h + j * .55 + r.uniform(-.25, .25) * j, j))
    n = np.array(nada, np.uint8); cek = ((yy + xx) % 2) - .5; d_ = (desau(H, W, 7, 5, benih) - .5) * .5
    for baris, cx, cy, j in B:
        a, b, c, e = max(0, int(cy - j - 2)), min(H, int(cy + j + 2)), max(0, int(cx - j - 2)), min(W, int(cx + j + 2))
        if a >= b or c >= e: continue
        X, Y = (xx[a:b, c:e] - cx) / j, (yy[a:b, c:e] - cy) / j; q = np.hypot(X, Y); m = q + d_[a:b, c:e] * .28 < 1; v = (X * arah[0] + Y * arah[1]) * 1.55 + 2.55 - np.clip((yy[a:b, c:e] - dasar + tinggi * .55) / (tinggi * .8 + 1), 0, 1.4) * 1.9 + cek[a:b, c:e] * .7 + d_[a:b, c:e] * 1.1 - np.clip(q - .7, 0, 1) * 1.2 * (X * arah[0] + Y * arah[1] < 0); im[a:b, c:e][m] = n[np.clip(np.round(v), 0, len(n) - 1).astype(int)][m]
    return im
def dua(a): return np.repeat(np.repeat(a, 2, 0), 2, 1)
KUNCI = np.array((255, 0, 255), np.uint8)
def lepas(foto, w, h, **o):
    """potret menjadi lapisan sendiri: (gambar, topeng) ukuran halaman"""
    im = tempel(np.full((h, w, 3), KUNCI, np.uint8), foto, **o); return besar(bintik(im)), dua((im != KUNCI).any(-1))
class Simpan:
    def __init__(s, folder): s.f = folder; os.makedirs(folder, exist_ok=True)
    def __call__(s, n, im, m=None): Image.fromarray(im if m is None else np.dstack([im, m.astype(np.uint8) * 255])).save(f'{s.f}/{n}.png')
