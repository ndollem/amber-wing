"""Bersihkan bagian panel tetangga yang keluar garis. Gambar yang sengaja keluar garis hanya boleh terang di adegannya sendiri (lewat lapisannya);
kalau tetap menempel di halaman, ia ikut terang saat panel di sebelahnya disorot. Halaman yang tampil memakai hasil ini, lapisan pemiliknya memakai halaman asalnya."""
import numpy as np
import lapis as lp
UK = (1024, 1536)

def tutup_garis(a, m, boleh, arah='tegak', jauh=14):
    """isi m dari kedua sisinya, dicerminkan: tegak = dari atas dan bawah, datar = dari kiri dan kanan. Sisi di luar panel tidak dipakai"""
    if arah == 'datar': return tutup_garis(a.transpose(1, 0, 2), m.T, boleh.T, 'tegak', jauh).transpose(1, 0, 2)
    c = a.copy(); sah = boleh & ~m; H = a.shape[0]
    for x in np.nonzero(m.any(0))[0]:
        ys = np.nonzero(m[:, x])[0]
        for r in np.split(ys, np.nonzero(np.diff(ys) > 1)[0] + 1):
            y0, y1 = r[0], r[-1]; n = y1 - y0 + 1; atas = 0
            while atas < min(n, jauh) and y0 - 1 - atas >= 0 and sah[y0 - 1 - atas, x]: atas += 1
            bawah = 0
            while bawah < min(n, jauh) and y1 + 1 + bawah < H and sah[y1 + 1 + bawah, x]: bawah += 1
            if not atas and not bawah: continue
            batas = n if not bawah else 0 if not atas else n * atas // (atas + bawah)
            for i, y in enumerate(r):
                if i < batas: q = i % (2 * atas); c[y, x] = a[y0 - 1 - (q if q < atas else 2 * atas - 1 - q), x]
                else: j = n - 1 - i; q = j % (2 * bawah); c[y, x] = a[y1 + 1 + (q if q < bawah else 2 * bawah - 1 - q), x]
    return c

def bersih(a, bentuk, keluar, tambahan=(), datar=(), tebal=4, lewati=()):
    """bentuk = {kode: garis panel}, keluar = {pemilik: daftar garis yang keluar panel}, tambahan dan datar = [(panel korban, garis)], datar diisi dari samping. lewati = [(pemilik, korban)] yang garisnya ditulis sendiri di tambahan"""
    dalam = {k: lp.kurus(lp.poli(UK, v), 5) for k, v in bentuk.items()}; m = {k: np.zeros(UK, bool) for k in bentuk}
    for p, v in keluar.items():
        for k in bentuk:
            if k != p and p in bentuk and (p, k) not in lewati: m[k] |= lp.gemuk(lp.poli(UK, *v), tebal) & lp.poli(UK, bentuk[k])
    for k, v in tambahan: m[k] |= lp.poli(UK, v) & lp.poli(UK, bentuk[k])
    for k, v in datar: a = tutup_garis(a, lp.poli(UK, v) & lp.poli(UK, bentuk[k]), dalam[k] & ~m[k], 'datar')
    for k, t in m.items():
        if t.sum() > 30: a = tutup_garis(a, t, dalam[k])
    return a
