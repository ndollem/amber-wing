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
def andes(folder, asal):
    """punggung bukit terdepan menjadi lapisan sendiri, supaya asap dapurnya naik dari baliknya"""
    a = np.array(Image.open(f'{asal}/andes-langit.png').convert('RGB')); m = np.zeros(a.shape[:2], np.uint8); _isi(m, [(800, 460), (800, 398), (850, 396), (900, 395), (925, 392), (950, 385), (1000, 381), (1015, 379), (1080, 377), (1100, 375), (1140, 370), (1200, 376), (1250, 367), (1250, 460)], 255); Image.fromarray(np.dstack([a, m])).save(f'{folder}/andes-bukit.png')
    r = np.random.default_rng(21)   # tiga gumpal asap dapur
    for i in range(3):
        y, x = np.mgrid[0:70, 0:80]; B = [(40 + r.uniform(-15, 15), 36 + r.uniform(-12, 12), r.uniform(10, 17)) for _ in range(6)]; d = np.max([q - np.hypot(x - u, y - v) for u, v, q in B], 0) + _acak(80, 70, 6, 60 + i) * 5 - 2.5; w = np.zeros((70, 80, 4), np.uint8); w[..., :3] = np.where((d > 6)[..., None] & (y < 40)[..., None], (244, 208, 178), (214, 166, 150)); w[..., 3] = np.where(d > 0, 255, 0); w = np.repeat(np.repeat(w[::2, ::2], 2, 0), 2, 1); q = np.zeros((*a.shape[:2], 4), np.uint8); q[330:400, 960:1040] = w; Image.fromarray(q).save(f'{folder}/andes-uap{i}.png')
def serpih(W, H, n, benih, besar):
    """serpih abu miring seukuran di gambar CX; bersambung ke atas dan ke bawah supaya bisa jatuh terus-menerus"""
    r = np.random.default_rng(benih); o = np.zeros((H, W, 4), np.uint8)
    for _ in range(n):
        x, y, p = int(r.integers(0, W)), int(r.integers(0, H)), int(r.integers(1, besar + 1)); w = [(214, 184, 186), (176, 146, 156), (140, 114, 130)][int(r.integers(0, 3))]
        for i in range(-p, p + 1):
            for j in range(-1, 2): u, v = x - i * 2 // 2 + j, y + i; o[(v // 2 * 2) % H:(v // 2 * 2) % H + 2, (u // 2 * 2) % W:(u // 2 * 2) % W + 2] = (*w, 255)
    return o
def malam(folder, asal):
    """malam di lembah: awan yang memudar sampai cakrawala, desa di bukit yang gelap, dan dua lapis abu yang turun"""
    a = np.array(Image.open(f'{asal}/malam-langit.png').convert('RGB')); H, W = a.shape[:2]; y, x = np.mgrid[0:H, 0:W]; dt = ((x // 2 + y // 2) % 2 * 2 - 1); f = a.astype(float); tanah = np.interp(x[0], [0, 60, 120, 190, 250, 310, 420, 530, 560, 620, 680, 740, 800, 888], [147, 149, 155, 164, 161, 160, 160, 160, 158, 150, 136, 127, 124, 124]); langit = y < tanah[None] - 1
    c = f.copy(); jauh = np.clip((y - 60) / 120., 0, 1); awan = f[np.clip(np.where(y < 104, y, 206 - y), 2, 103), x]; kabut = np.array((74, 58, 76)); u = np.round(np.clip(jauh * 5 + dt * .45, 0, 5)) / 5 * .8; z = awan * (1 - u[..., None]) + kabut * u[..., None]; c[langit] = z[langit]
    # desa di punggung bukit: siluet satu warna, landai di kedua sisi, kakinya larut ke kabut. Tidak ada lampu: desanya sudah kosong
    xs = np.arange(0, W, 2); punggung = 158 - 40 * np.exp(-((xs - 400) / 170.) ** 2) - 14 * np.exp(-((xs - 610) / 90.) ** 2) + 1.6 * np.sin(xs * .045) + 1.2 * np.sin(xs * .11 + 1); m = np.zeros((H, W), np.uint8); _isi(m, [(0, 300), *zip(xs, punggung), (W, 300)], 1); Yp = lambda q: float(np.interp(q, xs, punggung))
    for q, l, t, at in ((318, 26, 9, 11), (352, 22, 8, 9), (398, 32, 11, 13), (446, 24, 8, 10), (478, 26, 9, 11)): d_ = Yp(q) + 5; a_ = Yp(q) - t; _isi(m, [(q - l / 2, d_), (q - l / 2, a_), (q + l / 2, a_), (q + l / 2, d_)], 1); _isi(m, [(q - l / 2 - 4, a_ + 1), (q, a_ - at), (q + l / 2 + 4, a_ + 1)], 1)
    m = np.repeat(np.repeat(m[::2, ::2], 2, 0), 2, 1)[:H, :W] > 0; m &= langit; cerah = np.clip(1 - np.hypot((x - 390) / 330., (y - 104) / 66.), 0, 1); cr = np.round(np.clip(cerah * 4 + dt * .4, 0, 4)) / 4 * .42; z = c * (1 - cr[..., None]) + np.array((128, 98, 104)) * cr[..., None]; c[langit] = z[langit]; v = np.clip((y - 116) / 44., 0, 1); v = np.round(np.clip(v * 5 + dt * .4, 0, 5)) / 5 * .85; sil = np.array((40, 29, 52)) * (1 - v[..., None]) + kabut * v[..., None]; c[m] = sil[m]; Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).save(f'{folder}/malam-langit.png')
    for i, (jml, bs, bn) in enumerate(((120, 2, 3), (60, 4, 9))): s = serpih(W, H, jml, bn, bs); Image.fromarray(np.vstack([s, s])).save(f'{folder}/malam-abu{i}.png')
def roda(folder, asal, n=5):
    """debu lepas landas: gumpal bergerigi di belakang jet; helai jeraminya tetap"""
    for i in range(8):
        a = np.array(Image.open(f'{asal}/roda-jerami{i}.png').convert('RGBA')); k, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype(np.uint8), connectivity=8); besar = np.isin(lab, [j for j in range(1, k) if st[j, 2] > 34 or st[j, 4] > 70]); besar[330:] = True; a[besar] = 0; a[0, 0] = (255, 214, 150, 1); Image.fromarray(a).save(f'{folder}/roda-jerami{i}.png')
    r = np.random.default_rng(12)
    for i in range(n):
        o = np.zeros((90, 130, 4), np.uint8); y, x = np.mgrid[0:90, 0:130]; B = [(65 + r.uniform(-34, 34), 54 + r.uniform(-16, 14), r.uniform(12, 23)) for _ in range(8)]; d = np.max([rr - np.hypot(x - bx, (y - by) * 1.15) for bx, by, rr in B], 0); g = _acak(130, 90, 6, 40 + i) * 7 - 3.5; d = d + g; at = np.min([by - rr * .5 for bx, by, rr in B]); w = np.zeros((90, 130, 3)); w[:] = (222, 178, 138); w[(y > at + 26) | (d < 3)] = (182, 132, 112); w[(y > at + 40)] = (150, 102, 96); w[(d > 7) & (y < at + 16)] = (246, 210, 160); o[..., :3] = w; o[..., 3] = np.where(d > 0, 255, 0); o = np.repeat(np.repeat(o[::2, ::2], 2, 0), 2, 1); q = np.zeros((474, 764, 4), np.uint8); q[330:420, 420:550] = o; Image.fromarray(q).save(f'{folder}/roda-debu{i}.png')
