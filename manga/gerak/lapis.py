#!/usr/bin/env python3
"""Pisahkan panel halaman manga menjadi lapisan depan, tengah, dan latar. Butuh: pip install opencv-python-headless scipy
Garis kasar per tokoh dalam pixel halaman; tepi persisnya dicari GrabCut. Lubang di latar diisi dari baris yang sama di sebelahnya."""
import numpy as np, cv2
from scipy import ndimage as nd

def poli(uk, *daftar):
    m = np.zeros(uk, 'uint8')
    for p in daftar: cv2.fillPoly(m, [np.array(p, 'int32')], 1)
    return m > 0
def elips(cx, cy, rx, ry=None): return [(cx + rx * np.cos(a), cy + (ry or rx) * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 60, endpoint=False)]
bulat = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * n + 1, 2 * n + 1))
gemuk = lambda m, n: cv2.dilate(m.astype('uint8'), bulat(n)) > 0 if n else m
kurus = lambda m, n: cv2.erode(m.astype('uint8'), bulat(n)) > 0 if n else m

def potong(a, kasar, boleh=None, luar=9, dalam=20, inti=None, buang=None, lebih=2, garis=14):
    """topeng tokoh. boleh = daerah yang boleh dipakai (panel dan bagian yang keluar garis)"""
    boleh = np.ones(kasar.shape, bool) if boleh is None else boleh; ys, xs = np.nonzero(gemuk(kasar, luar + 26)); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; k = np.s_[y0:y1, x0:x1]
    q = cv2.bilateralFilter(cv2.medianBlur(a[k][..., ::-1].copy(), 5), 9, 40, 9); t = np.full(q.shape[:2], cv2.GC_BGD, 'uint8'); ks = (kasar & boleh)[k]; t[gemuk(ks, luar) & boleh[k]] = cv2.GC_PR_BGD; t[ks] = cv2.GC_PR_FGD; t[kurus(ks, dalam)] = cv2.GC_FGD
    if inti is not None: t[(inti & boleh)[k]] = cv2.GC_FGD
    if buang is not None: t[buang[k]] = cv2.GC_BGD
    # di luar panel (sela krem) bukan contoh latar yang jujur
    c = t.copy(); c[~boleh[k]] = cv2.GC_BGD; cv2.setRNGSeed(3); cv2.grabCut(q, c, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK); m = (c == 1) | (c == 3); m &= boleh[k]
    m = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_OPEN, bulat(1)) > 0; lab, n = nd.label(m)
    if n: u = nd.sum(m, lab, range(1, n + 1)); m = np.isin(lab, 1 + np.nonzero(u > .02 * u.max())[0])
    h, n = nd.label(~m)
    if n: u = nd.sum(~m, h, range(1, n + 1)); m |= np.isin(h, 1 + np.nonzero(u < 160)[0])
    # garis tepi gelap tokohnya ikut lapisan, bukan tertinggal di latar
    gelap = a[k].astype(int).sum(2) < 210
    for _ in range(garis): m |= gemuk(m, 1) & gelap & boleh[k] & gemuk(ks, luar + 10)
    m = gemuk(m, lebih) & boleh[k]  # sedikit lebih gemuk: tepinya berwarna latar di tempat yang sama, jadi tidak terlihat, dan garisnya tidak pernah bolong
    out = np.zeros(kasar.shape, bool); out[k] = m; return out

def sewarna(a, daerah, w):
    """topeng benda yang dikenali dari warnanya di dalam satu daerah. w = 'damar', 'merah' (rumput), atau 'gelap' (siluet)"""
    r, g, b = (a[..., i].astype(int) for i in range(3)); m = daerah & {'damar': (r > 120) & (r - b > 70) & (g > 45), 'merah': (r - g > 32) & (r - b > 12), 'gelap': r + g + b < 290}[w]; m = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, bulat(4)) > 0; lab, n = nd.label(m & daerah); u = nd.sum(m, lab, range(1, n + 1)) if n else []; return np.isin(lab, 1 + np.nonzero(np.array(u) > 400)[0])

def isi_latar(a, lubang, panel, tanpa=None, K=3, tegak=2.2, batas=None):
    """isi lubang dari petak latar yang paling mirip, kasar dulu lalu halus. Petak dipilih yang setinggi (tegak), jadi langit tetap langit dan laut tetap laut.
    tanpa = bagian yang tidak boleh ditiru, misalnya tokoh kecil atau tulisan"""
    ys, xs = np.nonzero(panel); y0, x0 = ys.min(), xs.min(); h, w = (ys.max() + 1 - y0) // K, (xs.max() + 1 - x0) // K; k = np.s_[y0:y0 + h * K, x0:x0 + w * K]
    kecil = lambda m, f: m.reshape(h, K, w, K).transpose(0, 2, 1, 3).reshape(h, w, -1); A = np.median(a[k].astype('float32').reshape(h, K, w, K, 3).transpose(0, 2, 1, 3, 4).reshape(h, w, -1, 3), 2)
    lub = kecil(lubang[k], 0).any(2) | ~kecil(panel[k], 0).all(2); larang = lub | (kecil(tanpa[k], 0).any(2) if tanpa is not None else False); isi = lub & kecil(panel[k], 0).any(2); src = None
    for f in (4, 2, 1):
        H, W = h // f, w // f; B = cv2.resize(A, (W, H), interpolation=cv2.INTER_AREA); L_ = cv2.resize(lub.astype('uint8') * 255, (W, H), interpolation=cv2.INTER_AREA) > 0; T = cv2.resize(larang.astype('uint8') * 255, (W, H), interpolation=cv2.INTER_AREA) > 0
        if src is None: i = nd.distance_transform_edt(L_, return_distances=False, return_indices=True); B = B[i[0], i[1]]
        else: g = cv2.resize(src.astype('float32'), (W, H), interpolation=cv2.INTER_NEAREST) * 2; g[..., 0] += np.arange(H)[:, None] % 2; g[..., 1] += np.arange(W)[None] % 2; g = g.astype(int); g[..., 0] = g[..., 0].clip(0, H - 1); g[..., 1] = g[..., 1].clip(0, W - 1); B[L_] = B[g[L_][:, 0], g[L_][:, 1]]
        R = 2; tepi = np.zeros((H, W), bool); tepi[R:H - R, R:W - R] = True; ok = tepi & ~gemuk(T, 1) if (tepi & ~gemuk(T, 1)).sum() > 60 else tepi & ~T; Sy, Sx = np.nonzero(ok)
        if not len(Sy): continue  # latarnya terlalu sedikit di ukuran ini, coba yang lebih halus
        if batas and len(Sy) > batas: q = np.sort(np.random.default_rng(1).choice(len(Sy), batas, replace=False)); Sy, Sx = Sy[q], Sx[q]  # cukup sebagian petak contoh, jauh lebih cepat
        hy, hx = np.nonzero(L_)
        def fitur(C, y, x): P = np.pad(C, ((R, R), (R, R), (0, 0)), 'edge'); d = np.stack([P[y + R + u, x + R + v] for u in range(-R, R + 1) for v in range(-R, R + 1)], 1).reshape(len(y), -1); return np.concatenate([d / 5, (y * f * K * tegak)[:, None].astype('float32') / 2, (x * f * K * .12)[:, None].astype('float32')], 1).astype('float32')
        FS = fitur(B, Sy, Sx); n2 = (FS ** 2).sum(1); src = np.stack(np.mgrid[0:H, 0:W], 2)
        for _ in range(4 if f > 1 else 2):
            Q = fitur(B, hy, hx); best = np.empty(len(hy), int)
            for q in range(0, len(hy), 2048): best[q:q + 2048] = (n2[None] - 2 * Q[q:q + 2048] @ FS.T).argmin(1)
            src[hy, hx] = np.stack([Sy[best], Sx[best]], 1)
            # tiap titik memilih di antara usul tetangganya, supaya petaknya menyambung dan tidak berbintik
            jml = np.zeros((H, W, 3), 'float32'); byk = np.zeros((H, W, 1), 'float32')
            for u in range(-1, 2):
                for v in range(-1, 2): Y, X = (hy + u).clip(0, H - 1), (hx + v).clip(0, W - 1); np.add.at(jml, (Y, X), B[(Sy[best] + u).clip(0, H - 1), (Sx[best] + v).clip(0, W - 1)]); np.add.at(byk, (Y, X), 1)
            B[hy, hx] = (jml / np.maximum(byk, 1))[hy, hx]
    if src is None: i = nd.distance_transform_edt(lubang | ~panel, return_distances=False, return_indices=True); return np.where((lubang & panel)[..., None], a[i[0], i[1]], a)
    # hasil akhir selalu pixel asli dari petak sumbernya, jadi tetap tajam
    o = a.copy(); y, x = np.nonzero(isi)
    for u in range(K):
        for v in range(K): Y, X = y0 + y * K + u, x0 + x * K + v; m = lubang[Y, X]; o[Y[m], X[m]] = a[y0 + src[y, x, 0][m] * K + u, x0 + src[y, x, 1][m] * K + v]
    return o

def tumbuh(a, m, ke):
    """lanjutkan warna lapisan belakang ke bawah lapisan di depannya"""
    i = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); o = a.copy(); q = ke & ~m; o[q] = a[i[0][q], i[1][q]]; return o, m | ke
