"""Merapikan bingkai 3D yang sudah jadi, sebelum dipasang di halaman: bukit Kapadokia (4.4), atap hanggar, dan baju Sekar di pantai (4.5). Semuanya boleh dijalankan berulang."""
import cv2, numpy as np
from PIL import Image
NV = (30, 18, 46)
def _isi(a, q, w): cv2.fillPoly(a, [np.round(np.array(q)).astype(np.int32)], w)
def _acak(W, H, sel, benih): r = np.random.default_rng(benih); return cv2.resize(r.random((H // sel + 2, W // sel + 2)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
def bukit(berkas):
    """tanah dan menara batu Kapadokia: sisi terang jingga tua, sisi gelap ungu, kabut tipis di cakrawala"""
    a = np.array(Image.open(berkas).convert('RGB')); H, W = a.shape[:2]; y, x = np.mgrid[0:H, 0:W]; hz = 200 + x * .2125; m = y > hz; d = np.clip((y - hz) / 230., 0, 1); dt = ((x // 2 + y // 2) % 2 * 2 - 1); n = _acak(W, H, 34, 3)
    u = np.clip(d * 1.25 + (n - .5) * .34 + dt * .05, 0, .999); pal = np.array([(206, 124, 96), (178, 98, 84), (150, 80, 78), (126, 66, 76), (104, 54, 72)]); g = pal[(u * 5).astype(int)]; a[m] = g[m]; r = np.random.default_rng(8); C = []
    for i in range(46): t = (i / 46) ** 1.4; bx = r.uniform(-10, W + 10); C.append((t, bx, 200 + bx * .2125 + 10 + t * 215 + r.uniform(-6, 6), 20 + 104 * t + r.uniform(-3, 8), r.uniform(.30, .42)))
    for t, bx, by, h, l in C:
        tx, ty = -.205, -.979; ax, ay = bx - tx * -h, by + ty * h; px, py = .979, .2; w = h * l; kabut = 1 - min(1, t * 1.7); warna = lambda c: tuple(int(v * (1 - kabut * .55) + k * kabut * .55) for v, k in zip(c, (206, 124, 96)))
        P = lambda u, v: (bx + px * u * w + (ax - bx) * v, by + py * u * w + (ay - by) * v); goyang = lambda s: [P(s * (1 - v) ** .86 * (1 + .10 * np.sin(v * 17 + bx)), v) for v in np.linspace(0, .9, 8)]
        _isi(a, [P(.1, 0), P(1., 0), P(2.7, -.10), P(2.2, -.16)], warna((84, 44, 68)))
        ki, ka = goyang(-1), goyang(1); _isi(a, [*ki, P(0, 1), *ka[::-1]], warna((222, 132, 78))); tg = [P(-.12 + .16 * np.sin(v * 9 + bx), v) for v in np.linspace(0, .94, 7)]; _isi(a, [*tg, P(0, 1), *ka[::-1]], warna((112, 62, 88)))
        for v in (.18, .36, .55, .72): p, q = P(-(1 - v) ** .86 * .95, v), P((1 - v) ** .86 * .9, v + .02); cv2.line(a, tuple(map(int, p)), tuple(map(int, P(-.1, v + .015))), warna((184, 98, 68)), 1); cv2.line(a, tuple(map(int, P(.02, v + .01))), tuple(map(int, q)), warna((86, 46, 76)), 1)
        _isi(a, [P(-.19, .84), P(-.20, .90), P(-.10, .99), P(.08, 1.0), P(.20, .91), P(.19, .85)], warna((78, 42, 66))); _isi(a, [P(-.19, .85), P(-.19, .90), P(-.09, .98), P(-.03, .87)], warna((150, 80, 70)))
        if t > .12: cv2.polylines(a, [np.round(np.array([*ki, P(-.20, .90), P(-.10, .99), P(.08, 1.0), P(.20, .91), *ka[::-1]])).astype(np.int32)], True, NV if t > .35 else warna(NV), 1 if t < .5 else 2)
        if t > .4: q = P(-.3, .3); cv2.ellipse(a, tuple(map(int, q)), (max(2, int(h * .035)), max(3, int(h * .06))), 0, 0, 360, (58, 30, 52), -1)
    k = np.clip(1 - np.abs(y - hz - 5) / 15., 0, 1) * (y > hz - 3); k = np.round(np.clip(k + dt * .10, 0, 1) * 4) / 4 * .8; a = a * (1 - k[..., None]) + np.array((232, 158, 112)) * k[..., None]; Image.fromarray(a.astype(np.uint8)).save(berkas)
def hanggar(berkas, halaman):
    """atap seng gelap dengan rangka, dan satu lampu gantung yang sama dengan di panel berikutnya"""
    a = np.array(Image.open(berkas).convert('RGB')); H, W = a.shape[:2]; y, x = np.mgrid[0:H, 0:W]; at = np.zeros((H, W), np.uint8); _isi(at, [(0, 0), (816, 0), (816, 8), (530, 125), (444, 123), (0, 93)], 1); at = at > 0; vx, vy = 166., 306.; s = np.degrees(np.arctan2(y - vy, x - vx)); g = (s * 1.0) % 2.6; dt = (x // 2 + y // 2) % 2
    c = np.zeros((H, W, 3), int); c[:] = (52, 32, 56); c[g > 1.3] = (42, 26, 50); c[(g > 2.2)] = (30, 18, 42); k = np.clip(1 - np.hypot(x - 318, (y - 70) * 1.5) / 230., 0, 1); k = np.round(np.clip(k * 5 + dt * .7 - .35, 0, 5)) / 5; c = np.clip(c + k[..., None] * np.array((74, 34, 10)), 0, 255); a[at] = c.astype(np.uint8)[at]; b = a.copy()
    for d in (0, 34, 66): p, q = (0, 93 - d), (816, int(142 - d * 1.35)); cv2.line(b, p, q, (24, 14, 34), 7); cv2.line(b, (p[0], p[1] + 3), (q[0], q[1] + 3), (120, 66, 56), 1)
    for p, q in (((50, 0), (85, 95)), ((245, 0), (214, 107)), ((432, 0), (335, 114)), ((610, 0), (442, 122)), ((800, 0), (520, 124))): cv2.line(b, p, q, (20, 12, 30), 9); cv2.line(b, (p[0] - 3, p[1]), (q[0] - 3, q[1]), (134, 74, 58), 1)
    a[at] = b[at]; L = np.array(Image.open(halaman).convert('RGB'))[16:132, 74:178]; lm = (L.astype(int).max(2) > 96); lm[70:] = False; lm = cv2.morphologyEx(lm.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0; X0, Y0 = 268, 0; z = a[Y0:Y0 + 116, X0:X0 + 104]; z[lm] = np.maximum(z, L)[lm]; return a
def pantai(berkas):
    a = np.array(Image.open(berkas).convert('RGB')); f = a.astype(int); l = f.mean(2); m = np.zeros(l.shape, np.uint8); _isi(m, [(188, 394), (212, 380), (236, 382), (250, 392), (260, 402), (256, 418), (240, 412), (232, 418), (212, 418), (208, 408), (188, 406)], 1); m = (m > 0) & (l < 100)
    t = np.clip((l - 14) / 34., 0, 1)[..., None]; y, x = np.mgrid[0:l.shape[0], 0:l.shape[1]]; w = np.array((172, 134, 142)) * (1 - t) + np.array((252, 222, 192)) * t; w = np.where(((x < 222) | (y < 390))[..., None], np.maximum(w, (236, 200, 176)), w); a[m] = w.astype(np.uint8)[m]; return a
