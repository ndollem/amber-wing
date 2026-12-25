"""Tutup lubang latar sesudah potong_panel, supaya yang tersingkap saat tokoh bergerak adalah latar yang menyambung, bukan petak acak.
tutup(L, k, kotak, asli, daftar): daftar cara, dikerjakan berurutan, koordinat pixel halaman. Selalu bersumber dari halaman asli, jadi aman diulang.
 ('asli', garis)                     kembalikan gambar aslinya
 ('salin', garis, (dx, dy))          salin dari sebelahnya; tempat yang sumbernya tertutup tokoh dilewati
 ('ubin', garis, (x0, y0, x1, y1))   tekstur satu petak, dicerminkan berulang
 ('baris', garis, (x0, x1))          tiap baris dari kolom x0..x1 pada baris yang sama, dicerminkan
 ('langit', garis, (x0, y0, x1, y1)[, (xa, xb)]) seperti ubin, warnanya disamakan dengan baris di kiri dan kanannya, atau dengan kolom xa..xb
 ('gores', titik, warna, tebal)      garis tepi yang diteruskan
Tambahkan '!' di belakang namanya supaya juga berlaku di luar lubang."""
import cv2, numpy as np
from PIL import Image
import lapis as lp
UK = (1024, 1536)
def cermin(n, p): q = n % (2 * p); return np.where(q < p, q, 2 * p - 1 - q)

def tutup(L, k, kotak, asli, daftar, nama='latar'):
    x0, y0, x1, y1 = kotak; f = f'{L}/{k}-L-{nama}.png'; b = np.array(Image.open(f)); c = asli.copy(); v = c[y0:y1, x0:x1]; m = b[..., 3] > 0; v[m] = b[m][:, :3]
    lub = (np.abs(c.astype(int) - asli).max(2) > 0) & np.pad(m, ((y0, 1024 - y1), (x0, 1536 - x1))); tokoh = lp.gemuk(lub, 1)
    for cara, q, *z in daftar:
        paksa = cara.endswith('!'); cara = cara.rstrip('!')
        if cara == 'gores':
            g = np.zeros(UK, 'uint8'); cv2.polylines(g, [np.array(q, 'int32')], False, 1, z[1]); c[(g > 0) & (lub | paksa)] = z[0]; continue
        r = lp.poli(UK, *(q if isinstance(q[0], list) else [q])) & (True if paksa else lub); yy, xx = np.nonzero(r)
        if not len(yy): continue
        if cara == 'asli': c[yy, xx] = asli[yy, xx]
        elif cara == 'salin':
            dx, dy = z[0]; sy, sx = (yy + dy).clip(0, 1023), (xx + dx).clip(0, 1535); ada = ~tokoh[sy, sx]; c[yy[ada], xx[ada]] = asli[sy[ada], sx[ada]]
        elif cara == 'ubin': a, e, d, h = z[0]; c[yy, xx] = asli[e + cermin(yy - e, h - e), a + cermin(xx - a, d - a)]
        elif cara == 'baris': a, d = z[0]; c[yy, xx] = asli[yy, a + cermin(xx - a, d - a)]
        elif cara == 'langit':
            a, e, d, h = z[0]; u = asli[e:h, a:d].astype(float); u = u - u.mean((0, 1)); t = {}; kol = z[1] if len(z) > 1 else None
            for y in np.unique(yy): xs = np.nonzero(r[y])[0]; ki, ka = kol or (max(0, xs.min() - 26), min(1536, xs.max() + 27)); s = asli[y, ki:ka][~tokoh[y, ki:ka] & (asli[y, ki:ka].astype(int).sum(1) > 330)]; t[y] = np.median(s, 0) if len(s) > 6 else None
            ys = [y for y in t if t[y] is not None]; w = np.stack([np.interp(np.arange(1024), ys, [t[y][i] for y in ys]) for i in range(3)], 1); w = cv2.GaussianBlur(w.astype(np.float32).reshape(1024, 1, 3), (1, 0), 0, sigmaY=4).reshape(1024, 3)
            c[yy, xx] = np.clip(w[yy] + u[cermin(yy - e, h - e), cermin(xx - a, d - a)], 0, 255)
    b[m, :3] = c[y0:y1, x0:x1][m]; Image.fromarray(b).save(f)
