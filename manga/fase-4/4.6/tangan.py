"""Lima lengan yang bersatu di 4.6 penutup ("Demi Mateo"), dari halaman-tangan.png (CX, 2026-12-30). Satu panel sehalaman.
Tiap lengan hanya DIPUTAR, tidak pernah dicerminkan: Zainab KIRI, Hana KANAN, Sekar KANAN, Cole KIRI, Bayu KIRI. Yang datang belakangan ada di atas."""
import os
import cv2, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); PANEL = [(18, 90), (1518, 90), (1518, 934), (18, 934)]; PUSAT = (768., 505.); NAVY = (16, 14, 44)
# nama: kotak di lembar CX, tengah punggung tangan di lembar, arah pemiliknya dari tengah batu (derajat, 0 = kanan, 90 = bawah), jarak punggung tangan dari tengah
LENGAN = {'zainab': ((20, 50, 312, 1024), (158, 300), 21, 120), 'hana': ((300, 110, 570, 1024), (455, 330), 171, 120), 'sekar': ((595, 170, 840, 1024), (732, 372), -140, 92), 'cole': ((845, 50, 1185, 1024), (1000, 300), -42, 186), 'bayu': ((1205, 60, 1515, 1024), (1342, 310), 98, 122)}
URUT = list(LENGAN)
BATAS = dict(zainab=520, hana=550, sekar=628, cole=674, bayu=440)   # di bawah baris ini lengan bajunya
NADA = dict(zainab=(1.24, 1.30, 1.22), bayu=(.80, .78, .84))   # kulit Zainab dan sarung tangan Bayu disamakan dengan halaman-dekat-2
def arah(n): a = np.radians(LENGAN[n][2]); return np.cos(a), np.sin(a)
def letak(n): (x, y), j = arah(n), LENGAN[n][3]; return PUSAT[0] + x * j, PUSAT[1] + y * j
def halaman(ke): Image.new('RGB', (1536, 1024), (255, 246, 230)).save(ke); return ke
def ambil(n):
    """satu lengan dari lembar: latar krem yang menyambung ke tepi dibuang, dan sisa krem di garis luarnya digelapkan"""
    a = np.array(Image.open(f'{D}/halaman-tangan.png').convert('RGB')); latar = (np.abs(a.astype(int) - np.median(a[:40, :600].reshape(-1, 3), 0)).max(2) < 34).astype(np.uint8); jm, lb, st, _ = cv2.connectedComponentsWithStats(1 - latar, connectivity=4)
    x0, y0, x1, y1 = LENGAN[n][0]; q = lb[y0:y1, x0:x1]; k = np.bincount(q[q > 0]).argmax(); m = lb == k; asli = a.copy(); f = a.astype(int); terang = (f.sum(2) > 330) & (f.max(2) - f.min(2) < 95)
    jaga = np.zeros_like(m); jaga[470:560, 385:520] = n == 'hana'
    for _ in range(4): luar = cv2.dilate((~m).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; m &= ~(luar & terang & ~jaga)   # serpih krem di luar garis
    _, l2, s2, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8), connectivity=4); kecil = np.isin(l2, [i for i in range(1, len(s2)) if s2[i][4] < 60]); a = a.copy(); a[kecil & ~m & terang] = NAVY; m |= kecil; d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5); a[(d > 0) & (d <= 2.2)] = NAVY; a[jaga & m] = asli[jaga & m]; y = np.mgrid[0:1024, 0:1536][0]; a = np.where(((y < BATAS[n]) & m & (a.astype(int).sum(2) < 430))[..., None], np.clip(a * np.array(NADA.get(n, (1, 1, 1))), 0, 255), a).astype(np.uint8); return a, m
def abu(c, m, n, benih, batas=None):
    """abu yang sama dengan di halaman sebelumnya: menempel di sisi atas lengan baju, dalam gumpalan kecil"""
    r = np.random.default_rng(benih); d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5); f = c.astype(int); baju = m & (batas if batas is not None else m) & (f[..., 2] > f[..., 1] * 1.25) & (f[..., 0] < 170); atas = np.zeros_like(m); atas[26:] = ~m[:-26]; z = baju & atas & (d > 5); ys, xs = np.nonzero(z); o = c.copy()
    for i in r.integers(0, max(1, len(ys)), len(ys) // 70):
        y, x = ys[i] // 2 * 2, xs[i] // 2 * 2
        for _ in range(int(r.integers(1, 6))):
            u, v = y + 2 * int(r.integers(-1, 2)), x + 2 * int(r.integers(-2, 3))
            if 0 <= u < 1022 and 0 <= v < 1534 and (m[u:u + 2, v:v + 2]).all() and d[u, v] > 4: o[u:u + 2, v:v + 2] = ((238, 206, 202), (206, 172, 182))[int(r.random() > .6)]
    return o
_s = {}
def lengan(n):
    """lengan yang sudah diputar di tempatnya di halaman: (gambar, topeng)"""
    if n in _s: return _s[n]
    a, m = ambil(n); (hx, hy), (X, Y) = LENGAN[n][1], letak(n); t = np.radians(LENGAN[n][2] - 90); c, s = np.cos(t), np.sin(t); K = 3; M = np.float32([[c * K, -s * K, (X - c * hx + s * hy) * K], [s * K, c * K, (Y - s * hx - c * hy) * K]]); uk = (1536 * K, 1024 * K)
    w = cv2.warpAffine(np.dstack([a, m.astype(np.uint8) * 255]), M, uk, flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT).astype(np.float32); b = w[..., 3:] / 255; e = cv2.resize(b, (1536, 1024), interpolation=cv2.INTER_AREA); q = cv2.resize(w[..., :3] * b, (1536, 1024), interpolation=cv2.INTER_AREA) / np.maximum(e, 1e-3)[..., None]; m2 = e > .5
    q = q * np.array((.95, .90, .95)); yb = np.mgrid[0:1024, 0:1536]; batas = (-(yb[1] - X) * s + (yb[0] - Y) * c) + hy > BATAS[n] + 8; q = abu(np.clip(q, 0, 255).astype(np.uint8), m2, n, 7 + URUT.index(n), batas); _s[n] = (q, m2); return _s[n]
def simpan(L, nm, a, m): ys, xs = np.nonzero(m); r = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1); q = np.dstack([a, m.astype(np.uint8) * 255 if m.dtype == bool else m])[r[1]:r[3], r[0]:r[2]]; Image.fromarray(q).save(f'{L}/{nm}.png', optimize=True); return r
def lapisan(k, L, batu):
    """batu = fungsi() -> gambar batu berabu satu halaman"""
    y, x = np.mgrid[0:1024, 0:1536]; b = batu().astype(np.float32); d = np.hypot((x - PUSAT[0]) / 760, (y - PUSAT[1]) / 470) + ((x // 2 + y // 2) % 2) * .05; b *= np.where(d < .55, 1.06, np.where(d < .85, .98, np.where(d < 1.15, .86, .74)))[..., None]; out = {'latar': simpan(L, f'{k}-L-latar', np.clip(b, 0, 255).astype(np.uint8), (x >= 0))}
    for n in URUT: a, m = lengan(n); out[n + '-b'] = simpan(L, f'{k}-L-{n}-b', np.full((1024, 1536, 3), (18, 11, 36), np.uint8), m.astype(np.uint8) * 150); out[n] = simpan(L, f'{k}-L-{n}', a, m)
    return out
def gerak(k, T, masuk, Lt, Lp, kt, latar=None):
    """masuk = {nama: detik mulai masuk, None = sudah di tempat}; nama yang tidak disebut belum terlihat. Lengannya meluncur di sepanjang arahnya sendiri, turun, lalu menekan; tangan di bawahnya ikut tertekan sebentar"""
    LAMA = 1.15; tiba = {n: t + LAMA for n, t in masuk.items() if t is not None}; out = [Lt(mundur=(1., 1.))]; sm = lambda u: u * u * u * (u * (6 * u - 15) + 10)
    for i, n in enumerate(URUT):
        if n not in masuk: out += [Lp(q, 0, kunci=kt((0, dict(a=0)), (99, dict(a=0)))) for q in (n + '-b', n)]; continue
        ax, ay = arah(n); P = letak(n); jauh = 760 if n != 'bayu' else 560; K, B = [], []
        for t in np.arange(0, T + .06, .05):
            t0 = masuk[n]; u = 0. if t0 is None else 1 - sm(min(1, max(0, (t - t0) / LAMA))); angkat = 0. if t0 is None else 1 - sm(min(1, max(0, (t - t0 - LAMA * .62) / (LAMA * .38)))); s = 1 + .055 * angkat; q = 0.
            if t0 is not None and t > t0 + LAMA: v = t - t0 - LAMA; q = np.exp(-v * 5) * np.sin(v * 13) * .9
            x, y = ax * jauh * u, ay * jauh * u
            for m, tb in tiba.items():
                if URUT.index(m) > i and t > tb - .04: v = t - tb + .04; w = np.exp(-v * 4.2) * np.sin(min(3.2, v * 9)); bx, by = arah(m); x -= bx * 5 * w; y -= by * 5 * w - 2 * w; s -= .012 * w   # tertekan oleh tangan yang baru datang
            nafas = np.sin(t * 1.5 + i * 1.3) * .7; r = q + 2.2 * u * (1 if i % 2 else -1); x += ax * nafas; y += ay * nafas; b_ = 7 + 26 * angkat
            K.append((round(float(t), 2), dict(x=round(float(x), 1), y=round(float(y), 1), r=round(float(r), 2), s=round(float(s), 4), lengkung='lurus'))); B.append((round(float(t), 2), dict(x=round(float(x - b_ * .35), 1), y=round(float(y + b_), 1), r=round(float(r), 2), s=round(float(s), 4), a=round(1 - .35 * float(angkat), 2), lengkung='lurus')))
        out += [Lp(n + '-b', 0, piv=P, kunci=kt(*B)), Lp(n, 0, piv=P, kunci=kt(*K))]
    return out
