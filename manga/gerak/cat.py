"""Menyamakan cat jet di gambar manga dengan ketetapan (docs/pesawat/README.md di branch game): warna ujung sirip per pilot dan badan polos untuk jet senior.
Hanya warna yang berubah. Garis, bentuk, dan cahaya gambarnya tetap, jadi potongan lapisan dan gerakannya juga tetap."""
import cv2, numpy as np

RAKA, GILANG, TOGAR, ABU = (224, 52, 31), (242, 194, 48), (63, 147, 201), (176, 160, 196)

def ujung(a, kotak, warna):
    """cat merah di dalam tiap kotak (x0, y0, x1, y1) menjadi warna pilotnya, terang gelapnya mengikuti gambar"""
    a = a.copy(); w = np.array(warna, float)
    for x0, y0, x1, y1 in kotak:
        p = a[y0:y1, x0:x1].astype(float); r, g, b = p[..., 0], p[..., 1], p[..., 2]; m = (r > g * 1.45 + 8) & (r > b * 1.12 + 6) & (r > 62)
        k = np.clip(r / 205, .3, 1.12)[..., None]; p[m] = np.clip(w * k ** (np.array([.8, 1.1, 1.1]) if warna != BAYU else np.array([.7, 1.0, 1.0])), 0, 255)[m]; a[y0:y1, x0:x1] = p.astype(np.uint8)
    return a

def polos(a, m, jari=26, kecuali=None):
    """loreng di dalam topeng m diratakan ke warna abu yang terang di sekitarnya. Garis gelap, tepi emas, dan arsiran cahaya dibiarkan"""
    f = a.astype(np.float32); t = f @ np.array([.3, .59, .11], np.float32); abu = m & (t > 62) & (f[..., 2] > f[..., 0] * .84) & (f[..., 2] > f[..., 1] * 1.04)
    if kecuali is not None: abu &= ~kecuali
    kabur = lambda v, w, s=jari: cv2.GaussianBlur(v * (w[..., None] if v.ndim == 3 else w), (0, 0), s) / np.maximum(cv2.GaussianBlur(w, (0, 0), s) if v.ndim == 2 else cv2.GaussianBlur(w, (0, 0), s)[..., None], 1e-4)
    w = abu.astype(np.float32); rata = kabur(t, w); terang = abu & (t > rata); gelap = abu & ~terang
    A, B = kabur(f, terang.astype(np.float32)), kabur(f, gelap.astype(np.float32)); tengah = (A * .55 + B * .45); o = f.copy()
    o[terang] = (f - (A - tengah))[terang]; o[gelap] = (f + (tengah - B))[gelap]
    o = np.clip(o, 0, 255).astype(np.uint8); med = cv2.medianBlur(o, 5); batas = cv2.dilate(terang.astype(np.uint8), np.ones((3, 3))) & cv2.dilate(gelap.astype(np.uint8), np.ones((3, 3)))
    sisa = m & (batas > 0) & (t > 48) & (f[..., 2] > f[..., 0] * .84) & (med.astype(int).sum(2) - o.astype(int).sum(2) > 14); o[sisa] = med[sisa]  # garis tipis bekas batas loreng
    return o

def ke_lapisan(L, kode, lama, baru):
    """catnya dipasang ke lapisan yang sudah dipotong dari gambar lama, jadi bentuk tiap lapisan tidak bergeser sedikit pun. Aman diulang"""
    import json; from PIL import Image
    for k in kode:
        for n, (x0, y0, x1, y1) in json.load(open(f'{L}/{k}.json'))['kotak'].items():
            b = f'{L}/{k}-L-{n}.png'; g = Image.open(b); p = np.array(g); A, B = lama[y0:y1, x0:x1], baru[y0:y1, x0:x1]
            if p.shape[:2] != A.shape[:2]: raise SystemExit(f'ukuran {b} tidak cocok')
            m = (p[..., :3] == A).all(2) & (A != B).any(2)
            if m.any(): p[..., :3][m] = B[m]; Image.fromarray(p, g.mode).save(b)

def ujung_ikut(L, k, jet, kotak, baru):
    """ujung sirip yang tertinggal di lapisan latar dipindahkan ke lapisan jetnya, supaya ikut terbang. baru = halaman yang sudah dicat"""
    import json; from PIL import Image
    K = json.load(open(f'{L}/{k}.json'))['kotak']; b, c = f'{L}/{k}-L-{jet}.png', f'{L}/{k}-L-latar.png'; J, T = np.array(Image.open(b)), np.array(Image.open(c)); (jx, jy, *_), (tx, ty, *_) = K[jet], K['latar']
    for x0, y0, x1, y1 in kotak:
        p = baru[y0:y1, x0:x1].astype(int); langit = np.median(p[:3].reshape(-1, 3), 0); m = cv2.dilate((np.abs(p - langit).max(2) > 38).astype(np.uint8), np.ones((3, 3))) > 0
        j = J[y0 - jy:y1 - jy, x0 - jx:x1 - jx]; pasang = m & (j[..., 3] < 128); j[pasang] = np.dstack([p, np.full(m.shape, 255)]).astype(np.uint8)[pasang]
        t = T[y0 - ty:y1 - ty, x0 - tx:x1 - tx]; t[..., :3][cv2.dilate(m.astype(np.uint8), np.ones((3, 3))) > 0] = langit
    Image.fromarray(J).save(b); Image.fromarray(T).save(c)

BAYU = (245, 130, 32)

def loreng(a, m, arah=0., besar=26, benih=3, tua=(.6, .64, .78), muda=(1.14, 1.16, 1.2), panjang=2.2, ambang=.0):
    """loreng abu Alap di atas badan polos: bercak gelap dan terang yang memanjang searah badan (arah dalam derajat). Garis gelap, tepi emas, kaca, dan ujung sirip tidak tersentuh"""
    f = a.astype(np.float32); t = f @ np.array([.3, .59, .11], np.float32); abu = m & (t > 58) & (f[..., 2] > f[..., 0] * .8) & (f[..., 2] > f[..., 1] * 1.02); g = np.random.default_rng(benih); yy, xx = np.mgrid[0:a.shape[0] // 2, 0:a.shape[1] // 2].astype(np.float32) * 2; r = np.radians(arah); u, v = (xx * np.cos(r) + yy * np.sin(r)) / (besar * panjang), (-xx * np.sin(r) + yy * np.cos(r)) / besar; n = 0
    for k, w in ((1, 1.), (2.1, .55), (4.3, .25)):  # derau bertingkat, dibaca per 2 pixel supaya tepinya tetap kotak
        q = g.normal(size=(64, 64)).astype(np.float32); n = n + w * cv2.remap(q, ((u * k + 7 * k) % 62).astype(np.float32), ((v * k + 11 * k) % 62).astype(np.float32), cv2.INTER_CUBIC)
    n = np.repeat(np.repeat(n, 2, 0), 2, 1); o = f.copy(); o[abu & (n > ambang)] *= tua; o[abu & (n <= ambang)] *= muda; return np.clip(o, 0, 255).astype(np.uint8)
