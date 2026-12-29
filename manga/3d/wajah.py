"""Lukisan di permukaan wajah: mata, alis, mulut, garis hidung. Digambar datar dari depan (cm, y ke atas), lalu ditempel ke kepala."""
import cv2, numpy as np
from PIL import Image, ImageDraw
P = 48; X0, X1, Y0, Y1 = -11., 11., -15., 13.
G = (26, 16, 34)
def lengkung(q, n=14):
    """kurva halus lewat titik-titik q"""
    q = np.array(q, float); p = np.vstack([2 * q[0] - q[1], q, 2 * q[-1] - q[-2]]); out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = p[i - 1:i + 3]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return [tuple(z) for z in out] + [tuple(q[-1])]
class Kanvas:
    def __init__(s): s.w, s.h = int((X1 - X0) * P), int((Y1 - Y0) * P); s.im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
    def q(s, L): return [((x - X0) * P, (Y1 - y) * P) for x, y in L]
    def isi(s, L, w): s.d.polygon(s.q(L), fill=(*w, 255))
    def sapuan(s, L, w, t0, t1=None, tm=None):
        """garis kuas: tebalnya t0 di awal, tm di tengah, t1 di ujung (cm)"""
        L = lengkung(L); n = len(L); t1 = t0 if t1 is None else t1; tm = max(t0, t1) if tm is None else tm
        for i, (x, y) in enumerate(L): u = i / max(1, n - 1); t = (t0 + (tm - t0) * u * 2 if u < .5 else tm + (t1 - tm) * (u * 2 - 1)) / 2; s.d.ellipse([*s.q([(x - t, y + t)])[0], *s.q([(x + t, y - t)])[0]], fill=(*w, 255))
        for a, b in zip(L, L[1:]): pass
    def lukis(s):
        a = np.asarray(s.im).astype(np.float32).copy(); a[..., :3] *= a[..., 3:] / 255.; a = cv2.GaussianBlur(a, (0, 0), .8)
        def f(p, n):
            u, v = (p[:, 0] - X0) * P, (Y1 - p[:, 1]) * P; N = -(-len(u) // 4096) * 4096; g = lambda z: np.pad(z, (0, N - len(z))).astype(np.float32).reshape(-1, 4096); q = cv2.remap(a, g(u), g(v), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT).reshape(-1, 4)[:len(u)]; al = q[:, 3] / 255.; c = q[:, :3] / np.maximum(al, .02)[:, None]; return np.column_stack([np.clip(c, 0, 255), al * (n[:, 2] > .05)])
        return f
def mata(K, s, x, y, lebar=2.9, buka=1., lirik=(0., 0.), senyum=0., iris=(70, 36, 30), putih=(250, 230, 208), bawah=.45, tebal=.34, sudut_=.25, bulu=0., bola=.98):
    """satu mata. s = sisi (-1 atau 1), buka 0..1, senyum 0..1 menaikkan kelopak bawah"""
    w = lebar / 2; T0 = lambda u: y + (1.05 * buka + .1) * (1 - abs(u) ** 2.2) + sudut_ * u * .6; B0 = lambda u: y - (bawah * buka - senyum * .75) * (1 - abs(u) ** 2.4) + sudut_ * u * .6 ; U = np.linspace(-1, 1, 25); atas = [(x + s * w * u, T0(u)) for u in U]; baw = [(x + s * w * u, B0(u)) for u in U]
    if buka < .12:
        K.sapuan([(x - s * w, y - .25), (x - s * w * .3, y + .45 * senyum - .05), (x + s * w * .4, y + .5 * senyum), (x + s * w * 1.05, y - .2)], G, .16, .2, tebal * 1.2); K.sapuan([(x + s * w * .75, y - .1), (x + s * w * 1.15, y - .55)], G, .16, .06, .14); return
    K.isi(atas + baw[::-1], putih); m = Image.new('L', (K.w, K.h), 0); ImageDraw.Draw(m).polygon(K.q(atas + baw[::-1]), fill=255); L = Kanvas(); r = bola; cx, cy = x + lirik[0], y + .28 * buka + lirik[1]; e = lambda q, a, b, c: L.d.ellipse([*L.q([(cx + a - q, cy + b + q)])[0], *L.q([(cx + a + q, cy + b - q)])[0]], fill=(*c, 255))
    e(r + .12, 0, 0, G); e(r, 0, 0, iris); e(r * .55, 0, .02, G); L.isi([(x - 3, y + 3), (x + 3, y + 3), (x + 3, cy + .45), (x - 3, cy + .45)], (0, 0, 0)) if False else None; e(.30, -.36, .40, (255, 248, 232)); e(.13, .38, -.36, (230, 150, 96)); K.im.paste(L.im, (0, 0), Image.fromarray(np.minimum(np.asarray(m), np.asarray(L.im)[..., 3]))); K.d = ImageDraw.Draw(K.im)
    sh = [(a, b - .34) for a, b in atas]; lp = Image.new('RGBA', (K.w, K.h), (0, 0, 0, 0)); ImageDraw.Draw(lp).polygon(K.q(atas + sh[::-1]), fill=(60, 30, 40, 110)); lp.putalpha(Image.fromarray(np.minimum(np.asarray(lp)[..., 3], np.asarray(m)))); K.im.alpha_composite(lp); K.d = ImageDraw.Draw(K.im)
    K.sapuan([(x - s * w * 1.02, T0(-1) - .1), *[(x + s * w * u, T0(u)) for u in (-.6, -.1, .45, .8)], (x + s * w * 1.12, T0(1) + .02 + bulu)], G, .2, .16, tebal); K.sapuan([(x + s * w * u, B0(u)) for u in (-.5, 0, .5, .95)], (110, 52, 44), .06, .12, .13); K.sapuan([(x + s * w * u, T0(u) + .62) for u in (-.55, 0, .6, 1.02)], (128, 60, 48), .05, .08, .13)
def alis(K, s, x, y, bentuk=(0., .5, .1), lebar=3.6, tebal=.95, warna=G):
    """bentuk = tinggi di pangkal, tengah, ujung"""
    a, b, c = bentuk; w = lebar / 2; q = [(x - s * w, y + a), (x - s * w * .2, y + b), (x + s * w * .55, y + (b + c) / 2 + .12), (x + s * w * 1.1, y + c)]; L = lengkung(q); n = len(L); up = [(p[0], p[1] + tebal * .5 * (1 - (i / n) ** 2.2)) for i, p in enumerate(L)]; dn = [(p[0], p[1] - tebal * .5 * (1 - (i / n) ** 1.6)) for i, p in enumerate(L)]; K.isi(up + dn[::-1], warna)
