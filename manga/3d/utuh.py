"""Alat supaya benda bergerak utuh (tidak dimelarkan): mulut dari gambar CX sendiri, lengan baju yang diteruskan ke luar panel, dan gerak yang dihitung per saat."""
import cv2, numpy as np

from bidikan import UK, kotak_, isi_bintik, kt, lp
YB_, XB_ = np.mgrid[0:1024, 0:1536]
def mulut_cx(asli, z, f=0., garis=(), Kuas=None):
    """mulut z ditutup sampai habis dengan warna pipi di sekitarnya. f > 0: mulut CX yang sama, merapat sebesar f. garis = [(titik, warna, tebal)] untuk mulut tertutup"""
    z = lp.poli(UK, z); q = asli.astype(int); ring = lp.gemuk(z, 10) & ~lp.gemuk(z, 2); terang = ring & (q[..., 0] > 150) & (q[..., 0] - q[..., 2] > 50); med = np.median(asli[terang], 0); w = ring & (np.abs(q - med).max(2) < 36); z1 = lp.gemuk(z, 1); b = isi_bintik(asli, z1, w, 7, w)
    if f > 0:
        m = z & (np.abs(q - med).max(2) > 44); m = lp.nd.binary_fill_holes(lp.nd.binary_closing(m, np.ones((3, 3)))) & z; lab, _ = lp.nd.label(m, np.ones((3, 3))); u = np.bincount(lab.ravel()); u[0] = 0; m = lab == u.argmax()
        for x in np.nonzero(m.any(0))[0]: ys = np.nonzero(m[:, x])[0]; t, n = ys[0], ys[-1] - ys[0] + 1; k = min(n, max(3, int(round(n * f)))); t1 = t + int((n - k) * .3); b[t1:t1 + k, x] = asli[t + ((np.arange(k) + .5) * n / k).astype(int), x]
    if garis: ys, xs = np.nonzero(z1); K = Kuas(b, (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3)); [K.garis(*g) for g in garis]; K.jadi()
    return b, lp.gemuk(z, 1)
def lengkung_(*p):
    """garis bibir yang mulus lewat tiga titik"""
    t = np.linspace(0, 1, 14)[:, None]; a, b, c = (np.array(v, float) for v in p); m = 2 * b - (a + c) / 2; return [tuple(v) for v in (1 - t) ** 2 * a + 2 * t * (1 - t) * m + t * t * c]
def terus(asli, m, panel, arah, jauh=90):
    """potongan m yang terpotong tepi panel diteruskan ke luar searah lengannya, supaya bisa digeser"""
    b, n = asli.copy(), m.copy(); dalam_ = m & lp.kurus(panel, 5); luar = ~panel | (panel & ~lp.kurus(panel, 5)); sisa = luar.copy()
    for k in range(1, jauh):
        dx, dy = int(round(k * arah[0])), int(round(k * arah[1])); ys, xs = np.nonzero(sisa); u, v = ys - dy, xs - dx; ok = (u >= 0) & (u < 1024) & (v >= 0) & (v < 1536); ys, xs, u, v = ys[ok], xs[ok], u[ok], v[ok]; ok = dalam_[u, v]; b[ys[ok], xs[ok]] = asli[u[ok], v[ok]]; n[ys[ok], xs[ok]] = True; sisa[ys[ok], xs[ok]] = False
    return b, n
def lalu(kunci_, **f):
    """kunci tampil/hilang (a) digabung dengan gerak f(t) yang dihitung rapat"""
    T = [q['t'] for q in kunci_]; a = [q.get('a', 1) for q in kunci_]; t1 = min(T[-1], max(q for q in T if q < 90) + .2); U = sorted({round(float(t), 3) for t in [*[t for t in T if t < 90], *np.arange(0, t1 + .1, .1)]}); return kt(*[(t, dict(a=float(np.interp(t, T, a)), lengkung='lurus', **{n: round(float(g(t)), 2) for n, g in f.items()})) for t in U])
def titik_waktu(*q): T, V = zip(*q); return lambda t: float(np.interp(t, T, V))
def halus(*q):
    """seperti titik_waktu, tetapi mulai dan berhentinya lembut"""
    T, V = zip(*q)
    def f(t):
        i = max(0, min(len(T) - 2, int(np.searchsorted(T, t, 'right')) - 1)); u = min(1, max(0, (t - T[i]) / max(1e-6, T[i + 1] - T[i]))); return V[i] + (V[i + 1] - V[i]) * u * u * (3 - 2 * u)
    return f
def rapat(lama, dt=.08, **f): return kt(*[(round(float(t), 3), dict(lengkung='lurus', **{n: round(float(g(t)), 2) for n, g in f.items()})) for t in np.arange(0, lama + dt, dt)])
def mulut_buka(asli, z, a, b, c, dalam, Kuas, luar=(26, 16, 44)):
    """tokoh yang tergambar dengan mulut tertutup: garis bibirnya diganti mulut terbuka yang tepinya bulat. a, b, c = sudut, tengah, sudut"""
    q, m = mulut_cx(asli, z), None; q = q[0]; P = np.array(lengkung_(a, b, c)); t = np.sin(np.linspace(0, np.pi, len(P))) ** .6; Q = P + np.stack([np.zeros(len(P)), dalam * t], 1); r = max(1.4, dalam * .16); x0, y0 = P.min(0) - 6; x1, y1 = Q.max(0) + 6; K = Kuas(q, (int(x0), int(y0), int(x1), int(y1))); garis = lambda W: [tuple(v) for v in W]
    K.isi(garis(P) + garis(Q[::-1]), luar); K.isi(garis(P[2:-2] + (0, r * .5)) + garis((P + (Q - P) * .30)[2:-2][::-1]), (250, 224, 200)); K.isi(garis((P + (Q - P) * .66)[3:-3]) + garis((Q - (0, r * .6))[3:-3][::-1]), (196, 84, 72)); K.garis(garis(P), luar, r * 1.2); K.garis(garis(Q), luar, r); K.jadi(); return q
def batu_(asli, panel, bebas, s=34, tp=10, benih=2):
    """batu gelap berabu yang utuh, disusun dari potongan batu asli yang tepinya paling cocok"""
    r = np.random.default_rng(benih); f = asli.astype(np.float32); ys, xs = np.nonzero(panel); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; I = cv2.integral((~bebas).astype(np.uint8)); boleh = np.argwhere(I[s:, s:] - I[:-s, s:] - I[s:, :-s] + I[:-s, :-s] == 0); o = np.zeros((1024 + s, 1536 + s, 3), np.float32); w = np.zeros((1024 + s, 1536 + s), np.float32); t = np.minimum(1, (np.minimum(np.arange(s), np.arange(s)[::-1]) + 1) / tp); T = np.minimum.outer(t, t).astype(np.float32)
    for y in range(y0, y1, s - tp):
        for x in range(x0, x1, s - tp):
            ada = w[y:y + s, x:x + s] > 0; C_ = boleh[r.integers(0, len(boleh), 12)]; biaya = [np.abs(f[a:a + s, b:b + s][ada] - (o[y:y + s, x:x + s] / np.maximum(w[y:y + s, x:x + s], 1e-3)[..., None])[ada]).mean() if ada.any() else 0 for a, b in C_]; a, b = C_[int(np.argmin(biaya))]; o[y:y + s, x:x + s] += f[a:a + s, b:b + s] * T[..., None]; w[y:y + s, x:x + s] += T
    q = o / np.maximum(w, 1e-3)[..., None]; u = cv2.GaussianBlur(lp.kurus(bebas, 3).astype(np.float32), (0, 0), 2.)[..., None]; c = asli.copy(); c[panel] = (f * u + q[:1024, :1536] * (1 - u)).astype(np.uint8)[panel]; return c   # batu asli tetap di tempatnya; hanya bekas lengannya yang disusun baru
