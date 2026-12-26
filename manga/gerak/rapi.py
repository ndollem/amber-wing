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

def bicara(mp3, mulai, awal, akhir, ambang=.32, tutup=0, buka=1):
    """kunci 'a' untuk lapisan mulut terbuka, mengikuti keras suara. mulai = detik panel di rekaman, awal..akhir = kapan ucapannya di dalam panel"""
    v = keras(mp3); k = [dict(t=0, a=tutup)]; kini, t = tutup, awal
    while t < akhir:
        i = int((mulai + t) * 20); u = buka if v[i:i + 3].mean() > ambang * (1.25 if kini == tutup else .8) and int(t / .13) % 5 != 4 else tutup
        if u != kini: k += [dict(t=round(t - .001, 3), a=kini), dict(t=round(t, 3), a=u, lengkung='lurus')]; kini = u
        t += .13
    return k + [dict(t=round(akhir, 3) - .001, a=kini), dict(t=round(akhir, 3), a=tutup, lengkung='lurus')]

def per_baris(a, lubang, contoh):
    """tiap baris lubang memakai warna tengah baris yang sama di daerah contoh: untuk langit dan tanah yang berlapis mendatar"""
    c = a.copy(); w = np.zeros((1024, 3)); ada = contoh.any(1); w[ada] = [np.median(a[y][contoh[y]], 0) for y in np.nonzero(ada)[0]]; i = np.interp(np.arange(1024), np.nonzero(ada)[0], np.nonzero(ada)[0]).round().astype(int); yy, xx = np.nonzero(lubang); c[yy, xx] = np.clip(w[i][yy] * (1 + .01 * (((xx // 2 + yy // 2) % 2) * 2 - 1))[:, None], 0, 255); return c

def hujan_diam(c, daerah, benih=1, n=26, condong=-.27, warna=(150, 138, 186)):
    """goresan hujan yang digambar tetap di latar, supaya isian di panel hujan tidak menjadi petak kosong"""
    r = np.random.default_rng(benih); ys, xs = np.nonzero(daerah); g = np.zeros((512, 768), np.float32)
    for _ in range(n): i = r.integers(len(ys)); x, y, p = xs[i], ys[i], r.integers(14, 46); cv2.line(g, (int(x / 2), int(y / 2)), (int((x + p * condong) / 2), int((y + p) / 2)), float(r.uniform(.25, .8)), 1)
    g = np.repeat(np.repeat(g, 2, 0), 2, 1) * daerah; return np.clip(c * (1 - g[..., None]) + np.array(warna) * g[..., None], 0, 255).astype(np.uint8)
def gerimis(c, daerah, benih=1, petak=(22, 34), condong=-.27, warna=(178, 166, 208), kuat=(.2, .75)):
    """seperti hujan_diam, tetapi goresannya tersebar rata: satu di tiap petak, jadi tidak ada gerombolan dan tidak ada petak kosong"""
    r = np.random.default_rng(benih); g = np.zeros((512, 768), np.float32); ys, xs = np.nonzero(daerah)
    for y in range(ys.min() - petak[1], ys.max(), petak[1]):
        for x in range(xs.min(), xs.max() + petak[0], petak[0]): u, v, p = x + r.integers(petak[0]), y + r.integers(petak[1]), r.integers(12, 48); cv2.line(g, (int(u / 2), int(v / 2)), (int((u + p * condong) / 2), int((v + p) / 2)), float(r.uniform(*kuat)), 1)
    g = np.repeat(np.repeat(g, 2, 0), 2, 1) * daerah; return np.clip(c * (1 - g[..., None]) + np.array(warna) * g[..., None], 0, 255).astype(np.uint8)
def lengan(a, m, p0, p1, arah, jenis):
    """lengan yang dilanjutkan lurus ke luar bingkai dari garis p0 ke p1: 'baju' (ungu, berlipat) atau 'kulit'"""
    p0, p1, v = (np.array(q, float) for q in (p0, p1, arah)); q = lp.poli(UK, [tuple(p0), tuple(p1), tuple(p1 + v), tuple(p0 + v)]); yy, xx = np.mgrid[0:1024, 0:1536] // 2 * 2; M = np.linalg.inv(np.stack([p1 - p0, v], 1)); d = np.stack([xx - p0[0], yy - p0[1]], -1) @ M.T; s, u = d[..., 0], d[..., 1] * np.linalg.norm(v); lebar = np.linalg.norm(p1 - p0)
    if jenis == 'baju': w = np.where((s < .16)[..., None], (128, 84, 146), (98, 62, 120)); w = np.where((s > .66)[..., None], (64, 42, 92), w); w = np.where((((u + s * 60) % 58 < 12) & (s > .2))[..., None], (72, 46, 100), w)
    else:  # kulit: warnanya diteruskan dari pinggir lengan yang digambar
        e = v / np.linalg.norm(v); T = np.linspace(0, 1, 60); prof = np.array([np.median([a[int(z[1]), int(z[0])] for z in (p0 + t * (p1 - p0) - e * k for k in range(4, 13))], 0) for t in T]); w = prof[(np.clip(s, 0, 1) * 59).astype(int)]
    w = w * np.where((xx // 2 + yy // 2) % 2 == 0, 1.02, .97)[..., None]; w = np.where(((s < 3 / lebar) | (s > 1 - 3 / lebar))[..., None], (26, 17, 46), w); q &= ~m; a[q] = np.clip(w, 0, 255)[q]; return a, m | q
def tanpa_langit(a, m, w, beda=26):
    """buang langit yang ikut terpotong: yang sewarna w (satu warna atau daftar warna) dan tersambung ke tepi potongan. Garis tepi gelap menahannya, jadi kulit yang terang tetap utuh"""
    mirip = m & (np.abs(a.astype(int) - np.array(w)).max(2) < beda); lab, n = lp.nd.label(mirip); tepi = np.unique(lab[mirip & lp.gemuk(~m, 1)]); r = m & ~np.isin(lab, tepi[tepi > 0]); lab, n = lp.nd.label(r); u = np.bincount(lab.ravel()); u[0] = 0; return lab == u.argmax()
def isian(c, o, lub, panel):
    """isian menurut daerahnya. Tiap butir: (cara, daerah, contoh atau angka). tekstur = petak tajam yang ditiru dari contoh"""
    d = lambda v: v if isinstance(v[0], list) else [v]
    for cara, q, z in o.get('isian', ()):
        r = lp.poli(UK, *d(q)) & lub
        if not r.any(): continue
        if cara == 'salin': yy, xx = np.nonzero(r); c[yy, xx] = c[yy + z[1], xx + z[0]]; continue
        if cara == 'hujan': c = hujan_diam(c, r, *z); continue
        if cara == 'gerimis': c = gerimis(c, r, *z); continue
        if cara == 'warna': yy, xx = np.nonzero(r); c[yy, xx] = np.clip(np.array(z, float) * (1 + .03 * (((xx // 2 + yy // 2) % 2) * 2 - 1))[:, None], 0, 255); continue
        s = lp.poli(UK, *d(z)) & panel & ~lp.gemuk(lub, 1); c = lp.isi_latar(c, r, r | s, K=2, batas=2500) if cara == 'tekstur' else per_baris(c, r, s) if cara == 'baris' else halus(c, r, s, 3)
    return c

def bersihkan(a, m, w, beda):
    """garis kasar yang dikosongkan dari langit dan lantai polosnya: yang sewarna w (satu warna atau daftar warna) dan tersambung ke tepi garis dibuang, garis tepi gelap menahannya"""
    mirip = m & np.any([np.abs(a.astype(int) - np.array(z)).max(2) < beda for z in (w if isinstance(w[0], (tuple, list)) else [w])], 0); lab, _ = lp.nd.label(mirip); tepi = np.unique(lab[mirip & lp.gemuk(~m, 1)]); r = m & ~np.isin(lab, tepi[tepi > 0]); r = cv2.morphologyEx(r.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)) > 0; terang = a.astype(int).sum(2) > 400
    for _ in range(2): r &= ~(terang & lp.gemuk(~r & m | mirip & ~r, 1))  # pinggiran pucat di luar garis tepi gelapnya
    lab, n = lp.nd.label(r); u = np.bincount(lab.ravel()); return r & (u[lab] > 40)
def samakan(c, a, lub, contoh, s=22, jauh=70):
    """isian per baris disamakan dengan warna di sebelahnya, supaya tidak ada sambungan tegak"""
    w = (contoh & lp.gemuk(lub, 14)).astype(np.float32); d = (a.astype(np.float32) - per_baris(a, np.ones(UK, bool), contoh)) * w[..., None]; d = cv2.GaussianBlur(d, (0, 0), s) / np.maximum(cv2.GaussianBlur(w, (0, 0), s), 1e-3)[..., None]; q = lp.nd.distance_transform_edt(lub); c = c.astype(np.float32); c[lub] += (np.clip(d, -16, 16) * np.exp(-q / jauh)[..., None])[lub]; return np.clip(c, 0, 255).astype(np.uint8)
def potong_rapi(k, L, asli, panel, tepi):
    """potongan umum: tiap benda di RAPI[k]['lapis'] (terdepan lebih dulu) dipotong utuh, dan lubangnya diisi mulus dari latar di sekitarnya, tanpa bintik.
    RAPI[k]: lapis = {nama: garis kasar atau daftar garis}, persis = nama yang garisnya sudah tepat, contoh = daerah latar yang boleh ditiru, bukan = daerah yang tidak boleh ditiru, celah, garis, lunak, inti"""
    o = RAPI[k]; daftar = lambda v: v if isinstance(v[0], list) else [v]; sudah = np.zeros(UK, bool); kotak, t = {}, {}
    for n, v in o['lapis'].items():
        ks = lp.poli(UK, *daftar(v)); t[n] = (ks if n in o.get('persis', ()) else lp.potong(asli, ks, panel & ~sudah, garis=o.get('garis', 3), dalam=o.get('dalam', 12), lebih=o.get('lebih', 1), inti=lp.poli(UK, *o['inti'][n]) if n in o.get('inti', {}) else None)) & panel & ~sudah; t[n] = lp.nd.binary_fill_holes(t[n]) & ~sudah; t[n] = t[n] & lp.gemuk(ks, o['batas'][n]) if n in o.get('batas', {}) else t[n]; t[n] = t[n] & lp.poli(UK, o['iris'][n]) if n in o.get('iris', {}) else t[n]; t[n] = t[n] | lp.gemuk(t[n], 4) & (asli.astype(int).sum(2) < 200) & panel & ~sudah if n in o.get('garis_luar', ()) else t[n]; t[n] = tanpa_langit(asli, t[n], *o['langit'][n]) if n in o.get('langit', {}) else t[n]; t[n] = cv2.morphologyEx(t[n].astype(np.uint8), cv2.MORPH_OPEN, lp.bulat(o['licin'][n])) > 0 if n in o.get('licin', {}) else t[n]; t[n] = t[n] & lp.gemuk(cv2.morphologyEx((t[n] & (asli[..., 0] > 175) & (asli[..., 1] > 90)).astype(np.uint8), cv2.MORPH_OPEN, lp.bulat(1)) > 0, 4) if n in o.get('kulit_saja', ()) else t[n]; sudah |= t[n]
    for n, z in o.get('bersih', {}).items(): t[n] = bersihkan(asli, lp.poli(UK, *daftar(o['lapis'][n])) & panel & ~np.any([np.zeros(UK, bool), *[t[q] for q in list(t)[:list(t).index(n)]]], 0), *z)
    for n, q in o.get('pasti', {}).items(): t[n] = t[n] | lp.poli(UK, q) & panel
    lub = lp.gemuk(np.any([np.zeros(UK, bool), *[m for n, m in t.items() if n not in o.get('diam_', ())]], 0), o.get('celah', 6)) & panel  # diam_ = benda yang tetap juga ada di latar
    if 'hapus' in o: lub |= lp.poli(UK, *daftar(o['hapus'])) & panel
    contoh = panel & ~lp.gemuk(lub, 1)
    if 'contoh' in o: contoh &= lp.poli(UK, *daftar(o['contoh']))
    if 'bukan' in o: contoh &= ~lp.poli(UK, *daftar(o['bukan']))
    c = o['isi'](asli, lub, contoh) if 'isi' in o else per_baris(asli, lub, contoh) if o.get('baris') else halus(asli, lub, contoh, o.get('lunak', 4))
    if o.get('samakan'): c = samakan(c, asli, lub, contoh)
    if 'dekat' in o:  # di pinggir lubang warnanya diteruskan dari pixel terdekat (baju tetap baju, rambut tetap rambut), makin ke dalam makin menjadi latar
        d, ix = lp.nd.distance_transform_edt(lub | ~panel, return_indices=True); e = cv2.medianBlur(asli[ix[0], ix[1]], 5).astype(np.float32); e = cv2.GaussianBlur(e, (0, 0), .8) if o['dekat'] < 99 else e; w = np.clip((o['dekat'] + 3 - d) / 5, 0, 1)[..., None]; c = np.where((lub & panel)[..., None], c * (1 - w) + e * w, c).astype(np.uint8)
    for q, (dx, dy) in o.get('salin', ()): yy, xx = np.nonzero(lp.poli(UK, q) & lub); c[yy, xx] = asli[yy + dy, xx + dx]  # bagian yang disalin dari tekstur di sebelahnya
    for q, w, tebal in o.get('gores', ()): g = np.zeros(UK, np.uint8); cv2.polylines(g, [np.array(q, np.int32)], False, 1, tebal); c[(g > 0) & lub] = w  # garis tepi yang tadinya tertutup
    c = isian(c, {'isian': [z for z in o.get('isian', ()) if z[0] != 'gores']}, lub, panel); [cv2.polylines(c, [np.array(q, np.int32)], False, w, t_) for _, q, (w, t_) in (z for z in o.get('isian', ()) if z[0] == 'gores')]
    for n, q in o.get('rapat', {}).items(): r_ = lub & ~t[n] & lp.gemuk(t[n], o.get('celah', 6) + 1) & lp.poli(UK, q); c[r_] = asli[r_]  # tepat di pinggir benda ini latarnya tetap gambar asli
    if 'akhir' in o: c = o['akhir'](c)  # sentuhan terakhir pada latar
    if o.get('utuh_'): kotak['utuh'] = simpan(L, f'{k}-L-utuh', asli, panel, 0)  # gambar aslinya, untuk ditampilkan begitu bendanya sampai di tempatnya
    lt = panel
    if 'atap' in o: u = lp.poli(UK, o['atap']) & ~panel; c = halus(c, u, contoh, 6); lt = panel | u  # ruang di atas garis panel, supaya kepala yang turun tidak menarik garisnya
    kotak['latar'] = simpan(L, f'{k}-L-latar', c, lt, 0); depan = np.zeros(UK, bool)
    for n, m in t.items():
        j = o.get('lanjut', 20); ke = lp.gemuk(m, j) & ~panel & lp.gemuk(m & ~lp.kurus(panel, 5), j + 1) | (lp.gemuk(m, 10) & depan if n not in o.get('lepas', ()) else False)  # lanjut ke luar garis panel, dan sedikit ke balik benda di depannya
        if n in o.get('skala', {}):  # barisan orang yang tertutup benda di depannya, atau di luar garis: orang berikutnya diperbesar menurut titik hilangnya
            q, (vx, vy), z, *paksa = o['skala'][n]; tahan = lp.gemuk(depan, 5); dalam_ = lp.kurus(panel, 5) & ~(lp.poli(UK, paksa[0]) if paksa else np.zeros(UK, bool)); perlu = lp.poli(UK, q) & (~dalam_ | tahan); yy, xx = np.nonzero(perlu); a, mm = asli.copy(), m & ~perlu; belum = np.ones(len(yy), bool)
            for i in range(1, 9):
                f = z ** -i; sx, sy = (vx + (xx - vx) * f).round().astype(int).clip(0, 1535), (vy + (yy - vy) * f).round().astype(int).clip(0, 1023); ada = belum & (dalam_ & ~tahan)[sy, sx]; a[yy[ada], xx[ada]] = asli[sy[ada], sx[ada]]; mm[yy[ada], xx[ada]] = m[sy[ada], sx[ada]]; belum &= ~ada
            kotak[n] = simpan(L, f'{k}-L-{n}', a, mm); depan |= m; continue
        if n in o.get('ulang', {}):  # barisan orang diteruskan dengan mengulang orang di sebelahnya, ke luar garis dan ke balik benda di depannya
            q, dx, *dy = o['ulang'][n]; dy = dy[0] if dy else 0; ke = lp.poli(UK, q) & ~panel | (lp.poli(UK, *daftar(o['lapis'][n])) & lp.gemuk(depan, 3) if not dy else False); a, mm = asli.copy(), m.copy(); yy, xx = np.nonzero(ke & ~m); belum = np.ones(len(yy), bool)
            for kali in range(1, 5): sx, sy = (xx + dx * kali).clip(0, 1535), (yy + dy * kali).clip(0, 1023); ada = belum & m[sy, sx]; a[yy[ada], xx[ada]] = asli[sy[ada], sx[ada]]; mm[yy[ada], xx[ada]] = True; belum &= ~ada
            kotak[n] = simpan(L, f'{k}-L-{n}', a, mm); depan |= m; continue
        if n in o.get('bawah', {}):  # bidang polos yang tertutup benda di depannya
            q = lp.poli(UK, o['bawah'][n]); u = lp.gemuk(depan, 3) & q; kotak[n] = simpan(L, f'{k}-L-{n}', halus(asli, u, m & q & ~lp.gemuk(depan, 5) & (asli.astype(int).sum(2) > 520), 3), m | u | ke & ~q & ~panel); depan |= m; continue
        if n in o.get('sejajar', {}):  # diteruskan ke luar garis menurut kemiringannya sendiri
            q, k_ = o['sejajar'][n]; ke = lp.poli(UK, q) & (~panel | lp.gemuk(~panel, 5)); inti = m & ~lp.gemuk(~panel, 5); kotak[n] = simpan(L, f'{k}-L-{n}', lp.isi_arah(asli, ke, inti | ke, lambda y, x: (1, k_), 200), inti | ke); depan |= m; continue
        if n in o.get('kertas', {}):  # selembar kertas polos: bekas jari di atasnya dibuang
            a = asli.copy(); b_ = m & lp.gemuk((asli.astype(int).sum(2) < 560) | (asli[..., 2] < 150), 1); a[b_] = o['kertas'][n]; kotak[n] = simpan(L, f'{k}-L-{n}', a, m); depan |= m; continue
        if n in o.get('gariskan', {}):  # garis tepi gelap digambar lagi di sekeliling potongan, di dalam daerah yang disebut
            a, mm = lp.tumbuh(asli, m, ke | m); g_ = m & ~lp.kurus(m, 2) & lp.poli(UK, o['gariskan'][n]); a[g_] = (34, 20, 46); kotak[n] = simpan(L, f'{k}-L-{n}', a, mm); depan |= m; continue
        if n in o.get('lengan', {}): m_ = lp.kurus(m, 1); m_ = cv2.morphologyEx((m_ | t[o['utuh'][n]]).astype(np.uint8), cv2.MORPH_CLOSE, lp.bulat(3)) > 0 if n in o.get('utuh', {}) else m_; a, mm = lengan(asli.copy(), m_, *o['lengan'][n]); kotak[n] = simpan(L, f'{k}-L-{n}', a, mm); depan |= m; continue
        if n in o.get('terus', {}): ke = lp.poli(UK, o['terus'][n]) & ~panel  # lengan yang dilanjutkan ke luar garis menurut arahnya sendiri
        kotak[n] = simpan(L, f'{k}-L-{n}', *lp.tumbuh(asli, lp.kurus(m, 1) if n in o.get('terus', {}) else m, ke | m)); depan |= m
    return kotak
RAPI = {}
