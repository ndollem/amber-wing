"""Tutup lubang latar sesudah potong_panel, supaya yang tersingkap saat tokoh bergerak adalah latar yang menyambung, bukan petak acak.
tutup(L, k, kotak, asli, daftar): daftar cara, dikerjakan berurutan, koordinat pixel halaman. Selalu bersumber dari halaman asli, jadi aman diulang.
 ('asli', garis)                     kembalikan gambar aslinya
 ('salin', garis, (dx, dy))          salin dari sebelahnya; tempat yang sumbernya tertutup tokoh dilewati
 ('ubin', garis, (x0, y0, x1, y1))   tekstur satu petak, dicerminkan berulang
 ('baris', garis, (x0, x1))          tiap baris dari kolom x0..x1 pada baris yang sama, dicerminkan
 ('langit', garis, (x0, y0, x1, y1)[, (xa, xb)]) seperti ubin, warnanya disamakan dengan baris di kiri dan kanannya, atau dengan kolom xa..xb
 ('dekat', garis)                    diteruskan dari pixel terdekat di luar lubang; untuk celah sempit
 ('seng', garis, dinding, terang, sambung[, buang]) dinding seng: alurnya menyebar dari satu titik, dibaca dari bagian yang terlihat
  ('tambah', garis)                  bagian tokoh yang tidak ikut terpotong, diambil dari halaman asli
 ('buang', garis)                    pixel lapisan ini dihapus
 ('mulus', garis, (x0, y0, x1, y1))  warna diteruskan halus dari seluruh pinggir lubang, dengan butir dari petak contoh; untuk langit, dinding, dan lantai polos
 ('lubang', garis)                   lubang di dalam lapisan tokoh atau benda, diisi warna terdekat di lapisan itu
 ('bercak', garis, (x0, y0, x1, y1)[, benih])  bercak acak dengan warna dan ukuran bercak petak contoh, tanpa pola berulang
 ('tempel', garis sumber, matriks[, berkas])   benda dari halaman yang sama atau lain, dipindah dengan matriks
 ('kain', garis, petak contoh)       kain polos berbintik dua warna
 ('deret', garis, (dx, dy), y awal)  bagian di atas y awal diulang ke bawah tiap dy, misalnya ritsleting
 ('lembut', garis, sigma)            isian yang berbintik dilembutkan
 ('senglembut', ...)                 seperti seng, terangnya disamakan dengan dinding di sekelilingnya
 ('gores', titik, warna, tebal)      garis tepi yang diteruskan
Tambahkan '!' di belakang namanya supaya juga berlaku di luar lubang."""
import cv2, numpy as np
from PIL import Image
import lapis as lp
UK = (1024, 1536)
def cermin(n, p): q = n % (2 * p); return np.where(q < p, q, 2 * p - 1 - q)

def mulus(c, lub, contoh, tekstur):
    """isi langit yang bertepi halus: warna diteruskan dari seluruh pinggir lubang, jadi cahaya di sekitarnya menyambung tanpa bekas bentuk"""
    k = 4; h = lambda v: cv2.resize(v, (384, 256), interpolation=cv2.INTER_AREA); w = h((contoh & ~lub).astype(np.float32)); a = h(c.astype(np.float32) * (contoh & ~lub)[..., None]) / np.maximum(w, .02)[..., None]; tahu = w > .6; q = np.where(tahu[..., None], a, a[tahu].mean(0)); d = cv2.dilate(h(lub.astype(np.float32)), np.ones((3, 3))) > .05; bebas = d & ~tahu
    for _ in range(1500): b = cv2.blur(q, (3, 3)); q[bebas] = b[bebas]
    q = cv2.resize(cv2.GaussianBlur(q, (0, 0), 1), (1536, 1024), interpolation=cv2.INTER_LINEAR); x0, y0, x1, y1 = tekstur; T = c[y0:y1, x0:x1].astype(np.float32); T = T - cv2.GaussianBlur(T, (0, 0), 6); yy, xx = np.nonzero(lub); o = c.copy(); o[yy, xx] = np.clip(q[yy, xx] + T[yy % (y1 - y0), xx % (x1 - x0)], 0, 255); return o
def bercak(a, contoh, benih=1):
    x0, y0, x1, y1 = contoh; v = a[y0:y1, x0:x1].astype(np.float32); besar = cv2.GaussianBlur(v.mean(2), (0, 0), 4); w = [np.median(v[(besar >= lo) & (besar <= hi)], 0) for lo, hi in ((-1, np.percentile(besar, 40)), (np.percentile(besar, 40), np.percentile(besar, 60)), (np.percentile(besar, 60), 999))]
    r = np.random.default_rng(benih); n = lambda s: (lambda q: (q - q.mean()) / q.std())(cv2.GaussianBlur(r.normal(size=(512, 768)).astype(np.float32), (0, 0), s)); f = .7 * n(8) + .55 * n(3) + .5 * n(.8); yy, xx = np.mgrid[0:512, 0:768]; f = f + ((xx + yy) % 2 - .5) * .9; k = np.digitize(f, (-.4, .4)); return np.stack(w)[k].repeat(2, 0).repeat(2, 1).clip(0, 255).astype(np.uint8)
def luas(m, kotak): x0, y0, x1, y1 = kotak; return np.pad(m, ((y0, 1024 - y1), (x0, 1536 - x1)))
def seng(a, ada):
    """dinding seng utuh. ada = dinding yang terlihat dan terang. Titik temu alurnya dicari sendiri: yang membuat gelap terang tiap alur paling tajam"""
    f = a.astype(np.float32); L = f.mean(2); w = ada.astype(np.float32); rata = lambda v, s: cv2.GaussianBlur(v * w, (0, 0), s) / np.maximum(cv2.GaussianBlur(w, (0, 0), s), 1e-3)
    R = np.where(ada, L / np.maximum(rata(L, 9), 1), 1); yy, xx = np.nonzero(ada); pil = np.random.default_rng(1).choice(len(yy), min(60000, len(yy)), False); Y, X, V = yy[pil].astype(float), xx[pil].astype(float), R[yy, xx][pil]; ym = Y.mean()
    def nilai(vx, vy): u = vx + (X - vx) * (ym - vy) / (Y - vy); i = np.round(u - u.min()).astype(int); n = np.bincount(i); m = np.bincount(i, V) / np.maximum(n, 1); return ((m - V.mean()) ** 2 * n).sum()
    t = max((nilai(vx, vy), vx, vy) for vx in range(-200, 1800, 50) for vy in [-6000, -3000, -2000, -1500, -1200, -1000, -800, -650, -500, -400, -300, -200])
    for d in (20, 8, 3): t = max((nilai(vx, vy), vx, vy) for vx in np.arange(t[1] - 3 * d, t[1] + 3.1 * d, d) for vy in t[2] * np.linspace(.85, 1.15, 13))
    _, vx, vy = t; gy, gx = np.mgrid[0:1024, 0:1536].astype(float); u = np.round(vx + (gx - vx) * (ym - vy) / np.maximum(gy - vy, 1)).astype(int) + 3000; u = u.clip(0, 7999); prof = np.ones(8000, np.float32); v = R[ada]; q = u[ada]; o = np.argsort(q, kind='stable'); q, v = q[o], v[o]; b = np.searchsorted(q, np.arange(8001))
    for i in range(8000):
        if b[i + 1] - b[i] > 6: prof[i] = np.median(v[b[i]:b[i + 1]])
        elif i > 3000 and i < 4600: prof[i] = np.nan
    ok = np.nonzero(~np.isnan(prof) & (prof != 1))[0]; gelap = [i for i in ok if prof[i] < .82]; jarak = np.median([d for d in np.diff([g for k, g in enumerate(gelap) if k == 0 or g - gelap[k - 1] > 3]) if d < 60] or [18]); prof = np.nan_to_num(prof, nan=1.0)
    for i in np.nonzero(prof == 1)[0]:  # bagian yang tidak pernah terlihat: ulangi alur di sebelahnya
        for k in (1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8):
            j = int(round(i + k * jarak))
            if 0 <= j < 8000 and j in set_ok(ok): prof[i] = prof[j]; break
    dasar = np.stack([sum(rata(f[..., i], s) * k for s, k in ((40, .5), (90, .5))) for i in range(3)], -1); B = np.random.default_rng(2).normal(0, .022, (512, 768)).repeat(2, 0).repeat(2, 1); print('seng', [round(float(z), 1) for z in t], 'jarak', jarak)
    return np.clip(dasar * (prof[u] + B)[..., None], 0, 255).astype(np.uint8)
_ok = {}
def set_ok(ok): k = id(ok); _ok.setdefault(k, set(ok.tolist())); return _ok[k]

def tutup(L, k, kotak, asli, daftar, nama='latar'):
    x0, y0, x1, y1 = kotak; f = f'{L}/{k}-L-{nama}.png'; b = np.array(Image.open(f)); c = asli.copy(); v = c[y0:y1, x0:x1]; m = b[..., 3] > 0; v[m] = b[m][:, :3]
    lub = (np.abs(c.astype(int) - asli).max(2) > 0) & np.pad(m, ((y0, 1024 - y1), (x0, 1536 - x1))); tokoh = lp.gemuk(lub, 1)
    for cara, q, *z in daftar:
        paksa = cara.endswith('!'); cara = cara.rstrip('!')
        if cara == 'gores':
            g = np.zeros(UK, 'uint8'); cv2.polylines(g, [np.array(q, 'int32')], False, 1, z[1]); c[(g > 0) & (lub | paksa)] = z[0]; continue
        if cara == 'tambah': t = lp.poli(UK, q)[y0:y1, x0:x1]; b[t] = np.dstack([asli, np.full(UK, 255, np.uint8)])[y0:y1, x0:x1][t]; m = b[..., 3] > 0; c[y0:y1, x0:x1][t] = b[t][:, :3]; continue
        if cara == 'tempel':  # (garis sumber, matriks 2 x 3[, halaman lain])
            src = np.array(Image.open(z[1]).convert('RGB')) if len(z) > 1 else asli; M = np.float32(z[0]); t = lp.poli(UK, q).astype(np.uint8); w = cv2.warpAffine(src, M, (1536, 1024), flags=cv2.INTER_NEAREST); t = cv2.warpAffine(t, M, (1536, 1024), flags=cv2.INTER_NEAREST) > 0; t &= ~((w[..., 0] > 236) & (w[..., 1] > 226) & (w[..., 2] > 205)); c[t] = w[t]; continue
        if cara == 'lubang': t = lp.poli(UK, q)[y0:y1, x0:x1] & (b[..., 3] == 0); _, ix = lp.nd.distance_transform_edt(b[..., 3] == 0, return_indices=True); b[t] = b[ix[0], ix[1]][t]; m = b[..., 3] > 0; c[y0:y1, x0:x1][t] = b[t][:, :3]; continue
        if cara == 'buang': t = lp.poli(UK, q)[y0:y1, x0:x1]; b[t, 3] = 0; m = b[..., 3] > 0; continue
        r = lp.poli(UK, *(q if isinstance(q[0], list) else [q])) & (True if paksa else lub); yy, xx = np.nonzero(r)
        if not len(yy): continue
        if cara == 'asli': c[yy, xx] = asli[yy, xx]
        elif cara == 'salin':
            dx, dy = z[0]; sy, sx = (yy + dy).clip(0, 1023), (xx + dx).clip(0, 1535); ada = ~tokoh[sy, sx]; c[yy[ada], xx[ada]] = asli[sy[ada], sx[ada]]
        elif cara == 'warna': c[yy, xx] = np.clip(np.array(z[0], float) * (1 + .04 * (((xx // 2 + yy // 2) % 2) * 2 - 1))[:, None], 0, 255)
        elif cara == 'mulus': c = mulus(c, r & (lub if not paksa else True), luas(m, kotak) & ~tokoh & ~lp.gemuk(r, 1), z[0])
        elif cara == 'kain': a, e, d, h = z[0]; v = asli[e:h, a:d].reshape(-1, 3); g = v.sum(1); c[yy, xx] = np.where(((xx // 2 + yy // 2) % 2 == 0)[:, None], np.median(v[g <= np.median(g)], 0), np.median(v[g > np.median(g)], 0))
        elif cara == 'deret': dx, dy = z[0]; n = np.ceil((yy - z[1]) / dy).astype(int).clip(0); c[yy, xx] = asli[(yy - n * dy).clip(0), (xx + n * dx).clip(0, 1535)]
        elif cara == 'bercak': c[yy, xx] = bercak(asli, z[0], z[1] if len(z) > 1 else 1)[yy, xx]
        elif cara == 'dekat': _, ix = lp.nd.distance_transform_edt(lub | ~luas(m, kotak), return_indices=True); e = cv2.medianBlur(asli[ix[0], ix[1]], 3); c[yy, xx] = e[yy, xx]
        elif cara == 'seng': t = lp.poli(UK, z[0]) & luas(m, kotak) & (asli[..., 1].astype(int) + asli[..., 2] > z[1]); c[yy, xx] = seng(asli, lp.kurus(lp.gemuk(t, z[2]), z[2]) & ~lp.poli(UK, *z[3:]))[yy, xx]
        elif cara == 'senglembut':
            t = lp.poli(UK, z[0]) & luas(m, kotak) & (asli[..., 1].astype(int) + asli[..., 2] > z[1]); t = lp.kurus(lp.gemuk(t, z[2]), z[2]) & ~lp.poli(UK, *z[3:]); S_ = seng(asli, t).astype(np.float32); w = (t & ~lp.gemuk(lub, 1)).astype(np.float32); d = (asli.astype(np.float32).mean(2) - S_.mean(2)) * w; e = sum(cv2.GaussianBlur(d, (0, 0), q_) / np.maximum(cv2.GaussianBlur(w, (0, 0), q_), .04) for q_ in (10, 24)) / 2; c[yy, xx] = np.clip(S_ + np.clip(e, -40, 60)[..., None] * np.array((.7, 1.1, 1.05)), 0, 255)[yy, xx]
        elif cara == 'lembut': c[yy, xx] = np.clip(cv2.GaussianBlur(c.astype(np.float32), (0, 0), z[0])[yy, xx] * (1 + .015 * (((xx // 2 + yy // 2) % 2) * 2 - 1))[:, None], 0, 255)
        elif cara == 'ubin': a, e, d, h = z[0]; c[yy, xx] = asli[e + cermin(yy - e, h - e), a + cermin(xx - a, d - a)]
        elif cara == 'baris': a, d = z[0]; c[yy, xx] = asli[yy, a + cermin(xx - a, d - a)]
        elif cara == 'langit':
            a, e, d, h = z[0]; u = asli[e:h, a:d].astype(float); u = u - u.mean((0, 1)); t = {}; kol = z[1] if len(z) > 1 else None
            for y in np.unique(yy): xs = np.nonzero(r[y])[0]; ki, ka = kol or (max(0, xs.min() - 26), min(1536, xs.max() + 27)); s = asli[y, ki:ka][~tokoh[y, ki:ka] & (asli[y, ki:ka].astype(int).sum(1) > 330)]; t[y] = np.median(s, 0) if len(s) > 6 else None
            ys = [y for y in t if t[y] is not None]; w = np.stack([np.interp(np.arange(1024), ys, [t[y][i] for y in ys]) for i in range(3)], 1); w = cv2.GaussianBlur(w.astype(np.float32).reshape(1024, 1, 3), (1, 0), 0, sigmaY=4).reshape(1024, 3)
            c[yy, xx] = np.clip(w[yy] + u[cermin(yy - e, h - e), cermin(xx - a, d - a)], 0, 255)
    b[m, :3] = c[y0:y1, x0:x1][m]; Image.fromarray(b).save(f)
