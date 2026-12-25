"""Bahan untuk potongan panel yang dibuat sendiri (pilihan 'latar' di LAIN, dengan sendiri=True): isian tanpa butir, penerusan arah, dan simpan lapisan."""
import cv2, numpy as np, subprocess
import lapis as lp
from panel import UK, simpan

def halus(a, lubang, contoh, lunak=3.):
    """isi lubang dengan peralihan mulus dari pixel contoh saja, tanpa bintik, dengan arsiran kotak yang nyaris tak terlihat"""
    o = lp.isi_halus(a, lubang, contoh | lubang); b = cv2.GaussianBlur(o.astype(np.float32), (0, 0), lunak); yy, xx = np.nonzero(lubang); c = a.copy(); c[yy, xx] = np.clip(b[yy, xx] * (1 + .012 * (((xx // 2 + yy // 2) % 2) * 2 - 1))[:, None], 0, 255); return c
def polos(a, lubang, w):
    c = a.copy(); yy, xx = np.nonzero(lubang); c[yy, xx] = np.clip(np.array(w, float) * (1 + .02 * (((xx // 2 + yy // 2) % 2) * 2 - 1))[:, None], 0, 255); return c
def redup(a, daerah, w, tepi=6, kuat=90):
    """bidang terang menjadi gelap tanpa kehilangan teksturnya: warna dasar w, serat dari gambar aslinya, tepi menyebar"""
    f = a.astype(np.float32); L = f.mean(2); hp = L - cv2.GaussianBlur(L, (0, 0), 8); g = np.array(w, np.float32) * (1 + np.clip(hp / kuat, -.45, .5))[..., None]; m = cv2.GaussianBlur(daerah.astype(np.float32), (0, 0), tepi)[..., None] if tepi else daerah[..., None] * 1.; m = np.maximum(m, daerah[..., None] * 1.); return np.clip(f * (1 - m) + g * m, 0, 255).astype(np.uint8)
def keras(mp3):
    """keras suara 0..1, 20 angka per detik, sama dengan bangun.py"""
    v = np.abs(np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True, check=True).stdout, '<i2').astype(float)); v = v[:len(v) // 400 * 400].reshape(-1, 400).mean(1); v = np.convolve(v, [.25, .5, .25], 'same'); return np.clip(v / max(1, np.percentile(v, 97)), 0, 1)

def per_baris(a, lubang, contoh):
    """tiap baris lubang memakai warna tengah baris yang sama di daerah contoh: untuk langit dan tanah yang berlapis mendatar"""
    c = a.copy(); w = np.zeros((1024, 3)); ada = contoh.any(1); w[ada] = [np.median(a[y][contoh[y]], 0) for y in np.nonzero(ada)[0]]; i = np.interp(np.arange(1024), np.nonzero(ada)[0], np.nonzero(ada)[0]).round().astype(int); yy, xx = np.nonzero(lubang); c[yy, xx] = np.clip(w[i][yy] * (1 + .01 * (((xx // 2 + yy // 2) % 2) * 2 - 1))[:, None], 0, 255); return c

def potong_rapi(k, L, asli, panel, tepi):
    """potongan umum: tiap benda di RAPI[k]['lapis'] (terdepan lebih dulu) dipotong utuh, dan lubangnya diisi mulus dari latar di sekitarnya, tanpa bintik.
    RAPI[k]: lapis = {nama: garis kasar atau daftar garis}, persis = nama yang garisnya sudah tepat, contoh = daerah latar yang boleh ditiru, bukan = daerah yang tidak boleh ditiru, celah, garis, lunak, inti"""
    o = RAPI[k]; daftar = lambda v: v if isinstance(v[0], list) else [v]; sudah = np.zeros(UK, bool); kotak, t = {}, {}
    for n, v in o['lapis'].items():
        ks = lp.poli(UK, *daftar(v)); t[n] = (ks if n in o.get('persis', ()) else lp.potong(asli, ks, panel & ~sudah, garis=o.get('garis', 3), dalam=o.get('dalam', 12), lebih=o.get('lebih', 1), inti=lp.poli(UK, *o['inti'][n]) if n in o.get('inti', {}) else None)) & panel & ~sudah; t[n] = lp.nd.binary_fill_holes(t[n]) & ~sudah; t[n] = t[n] & lp.gemuk(ks, o['batas'][n]) if n in o.get('batas', {}) else t[n]; sudah |= t[n]
    lub = lp.gemuk(sudah, o.get('celah', 6)) & panel
    if 'hapus' in o: lub |= lp.poli(UK, *daftar(o['hapus'])) & panel
    contoh = panel & ~lp.gemuk(lub, 1)
    if 'contoh' in o: contoh &= lp.poli(UK, *daftar(o['contoh']))
    if 'bukan' in o: contoh &= ~lp.poli(UK, *daftar(o['bukan']))
    c = o['isi'](asli, lub, contoh) if 'isi' in o else per_baris(asli, lub, contoh) if o.get('baris') else halus(asli, lub, contoh, o.get('lunak', 4))
    if 'dekat' in o:  # di pinggir lubang warnanya diteruskan dari pixel terdekat (baju tetap baju, rambut tetap rambut), makin ke dalam makin menjadi latar
        d, ix = lp.nd.distance_transform_edt(lub | ~panel, return_indices=True); e = cv2.GaussianBlur(cv2.medianBlur(asli[ix[0], ix[1]], 5).astype(np.float32), (0, 0), .8); w = np.clip((o['dekat'] + 3 - d) / 5, 0, 1)[..., None]; c = np.where((lub & panel)[..., None], c * (1 - w) + e * w, c).astype(np.uint8)
    for q, (dx, dy) in o.get('salin', ()): yy, xx = np.nonzero(lp.poli(UK, q) & lub); c[yy, xx] = asli[yy + dy, xx + dx]  # bagian yang disalin dari tekstur di sebelahnya
    for q, w, tebal in o.get('gores', ()): g = np.zeros(UK, np.uint8); cv2.polylines(g, [np.array(q, np.int32)], False, 1, tebal); c[(g > 0) & lub] = w  # garis tepi yang tadinya tertutup
    kotak['latar'] = simpan(L, f'{k}-L-latar', c, panel, 0); depan = np.zeros(UK, bool)
    for n, m in t.items():
        j = o.get('lanjut', 20); ke = lp.gemuk(m, j) & ~panel & lp.gemuk(m & ~lp.kurus(panel, 5), j + 1) | (lp.gemuk(m, 10) & depan if n not in o.get('lepas', ()) else False)  # lanjut ke luar garis panel, dan sedikit ke balik benda di depannya
        if n in o.get('ulang', {}):  # barisan orang diteruskan dengan mengulang orang di sebelahnya, ke luar garis dan ke balik benda di depannya
            q, dx = o['ulang'][n]; ke = lp.poli(UK, q) & ~panel | lp.poli(UK, *daftar(o['lapis'][n])) & lp.gemuk(depan, 3); a, mm = asli.copy(), m.copy(); yy, xx = np.nonzero(ke & ~m); belum = np.ones(len(yy), bool)
            for kali in range(1, 5): sx = (xx + dx * kali).clip(0, 1535); ada = belum & m[yy, sx]; a[yy[ada], xx[ada]] = asli[yy[ada], sx[ada]]; mm[yy[ada], xx[ada]] = True; belum &= ~ada
            kotak[n] = simpan(L, f'{k}-L-{n}', a, mm); depan |= m; continue
        if n in o.get('bawah', {}):  # bidang polos yang tertutup benda di depannya
            q = lp.poli(UK, o['bawah'][n]); u = lp.gemuk(depan, 3) & q; kotak[n] = simpan(L, f'{k}-L-{n}', halus(asli, u, m & q & ~lp.gemuk(depan, 5) & (asli.astype(int).sum(2) > 520), 3), m | u | ke & ~q & ~panel); depan |= m; continue
        if n in o.get('terus', {}): ke = lp.poli(UK, o['terus'][n]) & ~panel  # lengan yang dilanjutkan ke luar garis menurut arahnya sendiri
        kotak[n] = simpan(L, f'{k}-L-{n}', *lp.tumbuh(asli, lp.kurus(m, 1) if n in o.get('terus', {}) else m, ke | m)); depan |= m
    return kotak
RAPI = {}
