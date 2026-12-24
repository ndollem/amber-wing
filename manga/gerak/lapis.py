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
    """topeng benda yang dikenali dari warnanya di dalam satu daerah. w = 'damar', 'merah' (rumput), 'gelap' (siluet), atau 'terang' (asap di langit malam)"""
    r, g, b = (a[..., i].astype(int) for i in range(3)); m = daerah & {'damar': (r > 120) & (r - b > 70) & (g > 45), 'merah': (r - g > 32) & (r - b > 12), 'gelap': r + g + b < 290, 'terang': (r + g + b > 330) & (r > 105)}[w]; m = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, bulat(4)) > 0; lab, n = nd.label(m & daerah); u = nd.sum(m, lab, range(1, n + 1)) if n else []; return np.isin(lab, 1 + np.nonzero(np.array(u) > 400)[0])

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

def isi_halus(a, lubang, panel):
    """isi lubang dengan peralihan warna yang mulus, untuk latar yang kabur: uap, langit, cahaya. Diberi sedikit butir supaya tetap seperti pixel"""
    ys, xs = np.nonzero(panel); k = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; A = a[k].astype('float32'); L_ = (lubang | ~panel)[k]; h, w = L_.shape; isi = None
    for f in (16, 8, 4, 2, 1):
        H, W = max(2, h // f), max(2, w // f); t = cv2.resize((~L_).astype('float32'), (W, H), interpolation=cv2.INTER_AREA); B = cv2.resize(A * (~L_)[..., None], (W, H), interpolation=cv2.INTER_AREA) / np.maximum(t, 1e-3)[..., None]; tahu = t > .5
        if not tahu.any(): continue
        if isi is None: i = nd.distance_transform_edt(~tahu, return_distances=False, return_indices=True); isi = B[i[0], i[1]]
        else: isi = cv2.resize(isi, (W, H), interpolation=cv2.INTER_LINEAR)
        for _ in range(60 if f > 2 else 12): isi[tahu] = B[tahu]; isi = cv2.blur(isi, (3, 3), borderType=cv2.BORDER_REPLICATE)
    r = np.random.default_rng(3).normal(0, 3.5, (h // 2 + 1, w // 2 + 1)); isi = isi + np.kron(r, np.ones((2, 2)))[:h, :w, None]; o = a.copy(); q = (lubang & panel)[k]; o[k][q] = np.clip(isi, 0, 255)[q]; return o

def isi_searah(a, lubang, panel, tanpa=None, alur=None):
    """isi lubang di dinding beralur: warna diteruskan sepanjang alurnya dari atas dan bawah lubang. Kemiringan alur di kiri dan kanan dicari sendiri"""
    H, W = lubang.shape; tahu = panel & ~lubang & (~tanpa if tanpa is not None else True); g = a.astype('float32').sum(2); g = g - cv2.GaussianBlur(g, (0, 0), 9); ys, xs = np.nonzero(panel); xa, xb = xs.min(), xs.max(); y, x = np.nonzero(kurus(tahu, 3)); p = np.random.default_rng(2).choice(len(y), min(9000, len(y)), replace=False); y, x = y[p], x[p]; u = (x - xa) / (xb - xa); best = (1e9, 0, 0)
    for m0 in np.arange(-.6, .61, .04):
        for m1 in np.arange(-.6, .61, .04):
            m = m0 + (m1 - m0) * u; e = 0; n = 0
            for d in (10, 22): Y, X = y + d, np.round(x + m * d).astype(int); ok = (Y < H) & (X >= 0) & (X < W); ok[ok] &= tahu[Y[ok], X[ok]]; e += np.abs(g[Y[ok], X[ok]] - g[y[ok], x[ok]]).sum(); n += ok.sum()
            if n > 500 and e / n < best[0]: best = (e / n, m0, m1)
    _, m0, m1 = best; o = a.astype('float32').copy(); y, x = np.nonzero(lubang & panel); m = m0 + (m1 - m0) * (x - xa) / (xb - xa); hasil = []
    for arah in (-1, 1):
        jauh = np.full(len(y), 999.); w = np.zeros((len(y), 3), 'float32'); aktif = np.ones(len(y), bool)
        for d in range(1, 420):
            Y = y + arah * d; X = np.round(x + m * arah * d).astype(int); ok = aktif & (Y >= 0) & (Y < H) & (X >= 0) & (X < W); i = np.nonzero(ok)[0]; i = i[tahu[Y[i], X[i]]]
            Y2 = np.clip(Y[i] + arah * 2, 0, H - 1); w[i] = a[Y2, np.clip(np.round(X[i] + m[i] * arah * 2).astype(int), 0, W - 1)]; jauh[i] = d; aktif[i] = False
            if not aktif.any(): break
        hasil.append((jauh, w))
    (da, wa), (db, wb) = hasil; t = (da / (da + db))[:, None]; o[y, x] = wa * (1 - t) + wb * t; o = o.astype('uint8'); buta = np.zeros_like(lubang); buta[y, x] = (da > 900) & (db > 900)  # yang alurnya tidak menemukan contoh diisi mulus dari samping
    if not buta.any(): return o
    o = isi_halus(o, buta, panel)
    if alur:  # alur dinding digambar lagi: jarak, tebal, kemiringan di tepi kiri dan kanan, gelapnya
        jr, tb, k0, k1, gl = alur; y, x = np.nonzero(buta); y3, x3 = y // 2 * 2, x // 2 * 2; m = k0 + (k1 - k0) * (x3 - xa) / (xb - xa); u = (x3 - m * (y3 - ys.min())) % jr; o[y[u < tb], x[u < tb]] = o[y[u < tb], x[u < tb]] * gl
    return o

def isi_arah(a, lubang, panel, arah, jauh=500):
    """isi lubang dengan meneruskan warna di sepanjang satu arah dari kedua sisinya. arah(y, x) mengembalikan (dx, dy); (1, kemiringan) untuk rel, papan, dan lantai, (0, 1) untuk lengan yang tertutup"""
    H, W = lubang.shape; tahu = panel & ~lubang; y, x = np.nonzero(lubang & panel); dx, dy = (np.broadcast_to(np.asarray(v, 'float32'), y.shape) for v in arah(y, x)); hasil = []; o = a.copy()
    for t in (-1, 1):
        d_ = np.full(len(y), 9999.); w = np.zeros((len(y), 3), 'float32'); aktif = np.ones(len(y), bool)
        for d in range(1, jauh):
            i = np.nonzero(aktif)[0]
            if not len(i): break
            Y, X = np.round(y[i] + t * d * dy[i]).astype(int), np.round(x[i] + t * d * dx[i]).astype(int); ok = (Y >= 0) & (Y < H) & (X >= 0) & (X < W); aktif[i[~ok]] = False; i, Y, X = i[ok], Y[ok], X[ok]; k = tahu[Y, X]; i, Y, X = i[k], Y[k], X[k]
            Y2, X2 = np.round(Y + t * 2 * dy[i]).astype(int).clip(0, H - 1), np.round(X + t * 2 * dx[i]).astype(int).clip(0, W - 1); b = tahu[Y2, X2]; w[i] = np.where(b[:, None], a[Y2, X2], a[Y, X]); d_[i] = d; aktif[i] = False
        hasil.append((d_, w))
    (da, wa), (db, wb) = hasil; t = (da / (da + db))[:, None]; ada = np.minimum(da, db) < 9999; o[y[ada], x[ada]] = (wa * (1 - t) + wb * t)[ada]; return o

def pulih_bayangan(a, bayang, dinding, lubang, panel):
    """dinding beralur di balik bayangan: warnanya diteruskan mulus dari dinding yang terang, alurnya dibaca dari garis samar di dalam bayangan itu sendiri"""
    L_ = a.astype('float32').sum(2); luas = lambda g: cv2.GaussianBlur(g.astype('float32'), (0, 0), 11); inti = kurus(bayang, 6); w = luas(inti); L_d = np.minimum(L_, np.median(L_[inti]) + 10); rata = luas(np.where(inti, L_d, 0)) / np.maximum(w, 1e-3); garis = inti & (L_ < rata - 9)
    bersih = dinding & ~gemuk(bayang, 9) & ~lubang; w = luas(bersih); rt = luas(np.where(bersih, L_, 0)) / np.maximum(w, 1e-3); terang = bersih & (L_ > rt - 12); c = isi_halus(a, dinding & ~terang, dinding); o = a.copy(); isi = lubang & dinding; o[isi] = c[isi]
    g = np.where(garis, .66, 1.)[..., None]; o[isi] = (o * g)[isi].astype('uint8'); sela = isi & gemuk(bayang, 9) & ~inti; return isi_searah(o, sela, panel & dinding)

def tumbuh(a, m, ke):
    """lanjutkan warna lapisan belakang ke bawah lapisan di depannya"""
    i = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); o = a.copy(); q = ke & ~m; o[q] = a[i[0][q], i[1][q]]; return o, m | ke
