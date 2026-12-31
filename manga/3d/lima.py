"""Mesin cutscene Fase 5 dan 6. Panel CX = halaman-NAMA.png (garisnya dikenali sendiri), panel 3D = adegan dari manga/3d/alam, satu halaman penuh per adegan.
Pakai di gerak.py: from lima import *; C = Lima(__file__, {'D': ('tepi', 10)}, {'T1': '51-padang'}, ADEGAN, KHUSUS); C.waktu(...); C.tulis(H)"""
import json, math, os, sys
DI5 = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [DI5, f'{DI5}/alam', f'{DI5}/../fase-5', f'{DI5}/../fase-4']
from campur import *
from garis_panel import panel as garis_panel
from rapi import keras
from perbaiki4 import Kuas
import utuh as ut
NV = (22, 20, 46); PANEL3 = [(64, 92), (1500, 92), (1472, 934), (36, 934)]; UK3 = (1536, 920); Y3 = 52; KODE_ = '123456789ABCDEFG'
def penuh3(ADEGAN):
    """semua adegan dirender seukuran halaman penuh"""
    return {n: {**a, 'uk': UK3} for n, a in ADEGAN.items()}
def P_(*q): return lp.poli(UK, q)
def elips(x, y, rx, ry, r=0.): c, s = math.cos(math.radians(r)), math.sin(math.radians(r)); return [(x + rx * math.cos(t) * c - ry * math.sin(t) * s, y + rx * math.cos(t) * s + ry * math.sin(t) * c) for t in np.linspace(0, 6.283, 22)[:-1]]
def tambal(a, g, boleh, s=26, tp=8, benih=3, dekat=60):
    """bekas potongan g diisi potongan latar di sekitarnya yang tepinya paling cocok, diambil dari ketinggian yang hampir sama (langit berawan tetap berpita)"""
    r = np.random.default_rng(benih); f = a.astype(np.float32); boleh = boleh & ~g; I = cv2.integral((~boleh).astype(np.uint8)); ok = I[s:, s:] - I[:-s, s:] - I[s:, :-s] + I[:-s, :-s] == 0; calon = np.argwhere(ok)
    if len(calon) < 30: return isi_bintik(a, g, boleh, 10, boleh)
    ys, xs = np.nonzero(g); y0, y1, x0, x1 = max(0, ys.min() - tp), min(1024 - s, ys.max() + 1), max(0, xs.min() - tp), min(1536 - s, xs.max() + 1); o = f.copy(); isi_ = ~g; w1 = np.minimum(1, (np.minimum(np.arange(s), np.arange(s)[::-1]) + 1) / tp); T = np.minimum.outer(w1, w1)[..., None].astype(np.float32)
    for y in range(y0, y1 + 1, s - tp):
        dk = calon[np.abs(calon[:, 0] - y) < dekat]; dk = dk if len(dk) > 30 else calon
        for x in range(x0, x1 + 1, s - tp):
            t = g[y:y + s, x:x + s]
            if not t.any(): continue
            ada = isi_[y:y + s, x:x + s]; C_ = dk[r.integers(0, len(dk), 40)]; b = [np.abs(f[p:p + s, q:q + s][ada] - o[y:y + s, x:x + s][ada]).mean() if ada.any() else 0 for p, q in C_]; p, q = C_[int(np.argmin(b))]; blok = f[p:p + s, q:q + s]; w = np.where(ada[..., None], T, 1.); n = o[y:y + s, x:x + s] * (1 - w) + blok * w; o[y:y + s, x:x + s] = np.where(t[..., None], n, o[y:y + s, x:x + s]); isi_[y:y + s, x:x + s] = True
    return np.clip(o, 0, 255).astype(np.uint8)
def bentuk_bibir(asli, z, luas=False):
    """bentuk mulut yang benar-benar tergambar: bagian yang bukan kulit di sekitar perkiraan z, lengkap sampai kedua sudutnya. Garis pipi dan dagu yang menyambung ke luar tidak ikut"""
    z = lp.poli(UK, z); q = asli.astype(int); ys, xs = np.nonzero(z); W = np.ptp(xs) + 1; ring = lp.gemuk(z, 10) & ~lp.gemuk(z, 2); terang = ring & (q[..., 0] > 150) & (q[..., 0] - q[..., 2] > 50); med = np.median(asli[terang], 0) if terang.sum() > 20 else np.median(asli[ring], 0); beda = np.abs(q - med).max(2); dekat = lp.gemuk(z, max(3, int(W * .16))); tepi = dekat & ~lp.kurus(dekat, 1); lab, n = lp.nd.label(dekat & (beda > 44), np.ones((3, 3))); m = np.zeros(UK, bool)
    for i in range(1, n + 1):
        c = lab == i; dl = (c & z).sum()
        if not (c & (q.sum(2) < 235)).any(): continue   # bayangan di bawah bibir bukan mulut
        if dl >= max(4, .35 * c.sum()) and not (c & tepi).any(): m |= c
        elif dl >= 4: m |= c & z
    if luas:   # Fase 6: perkiraan letaknya boleh meleset. Mulut utuh dicari di daerah yang lebih lebar, asal tidak menyambung ke garis lain
        dekat2 = lp.gemuk(z, max(6, int(W * .55))); tepi2 = dekat2 & ~lp.kurus(dekat2, 1); lab, n = lp.nd.label(dekat2 & (beda > 40)); m2 = np.zeros(UK, bool)
        for i in range(1, n + 1):
            c = lab == i
            if (c & z).sum() >= 4 and not (c & tepi2).any() and (c & (q.sum(2) < 260)).any() and c.sum() < 3.2 * z.sum(): m2 |= c
        if m2.sum() > .4 * m.sum() and m2.sum() > 12: m = m2
    m = lp.nd.binary_fill_holes(lp.nd.binary_closing(m, np.ones((3, 3)))); kulit = lp.gemuk(m | z, 12) & ~lp.gemuk(m, 3) & (np.abs(q - med).max(2) < 40); return m, kulit, med
def suku_kata(mp3, mulai, lama, awal, akhir):
    """empat bentuk mulut (diam, rapat, setengah, terbuka) menurut keras suaranya. Mulut membuka dan menutup selangkah demi selangkah mengikuti suku kata, tidak pernah melompat dari menganga ke tertutup; ia benar-benar diam hanya di jeda antarkalimat"""
    v = keras(mp3); dt = .05; T = np.arange(0, lama + dt, dt); s = np.array([v[min(len(v) - 1, int(round((mulai + t) * 20)))] for t in T]); ada = (T >= awal - mulai - .02) & (T < akhir - mulai); b = s[ada & (s > .10)]; pk = np.percentile(b, 88) if len(b) else 1.; sm = np.convolve(np.pad(s, 1, 'edge'), (.25, .5, .25), 'valid'); r_ = sm / max(pk, .05); mau = np.select([~ada | (s <= .08), r_ < .42, r_ < .82], [0, 1, 2], 3); lab, n = lp.nd.label(ada & (mau == 0))
    for i in range(1, n + 1):
        w = np.nonzero(lab == i)[0]
        if len(w) * dt < .30 and T[w[-1]] < akhir - mulai - .08: mau[w] = 1
    kini = 0; tunggu = 0; urut = []
    for t, m in zip(T, mau):
        if tunggu <= 0 and m != kini: kini += 1 if m > kini else -1; tunggu = 1 if m != kini else 2
        else: tunggu -= 1
        urut.append(kini)
    out = [[(0, dict(a=int(urut[0] == q)))] for q in range(3)]
    for i in range(1, len(T)):
        for q in range(3):
            if (urut[i - 1] == q) != (urut[i] == q): out[q] += [(round(float(T[i]) - .002, 3), dict(a=int(urut[i - 1] == q), lengkung='lurus')), (round(float(T[i]), 3), dict(a=int(urut[i] == q), lengkung='lurus'))]
    return [kt(*o, (lama + .2, dict(a=int(urut[-1] == q), lengkung='lurus'))) for q, o in enumerate(out)]
class Mulut:
    """mulut yang bicara. buka = tergambar terbuka: (x, y, rx, ry, putar), perkiraan letaknya; tutup = tergambar tertutup: (sudut, tengah, sudut, dalam)
    Aturan mulut tertutup (Fase 5 dan 6): garisnya dihitung dari sudut mulut CX sendiri dan hampir datar, tidak pernah melengkung seperti huruf U. tawa=True: orang yang tertawa tidak menutup mulutnya, senyumnya cuma mengecil"""
    # mungil: mulut kecil di layar; setengah terbukanya hanya merapat sedikit dan garis tepinya tidak digambar ulang, supaya tidak jadi gumpalan hitam. senyum: orang tertawa yang diamnya senyum tipis dengan kedua ujung naik sedikit
    def __init__(s, buka=None, tutup=None, bentuk=None, tawa=False, sudut=0., tipis=.36, datar=.85, luas=False, mungil=False, senyum=0., darah=None, dua=False, tumpul=False, arah=0., rapat=None, bibir=False, mini=False, utuh=(), segaris=False): s.sg = segaris; s.mn = mini; s.ut = utuh; s.ar, s.rp, s.bb = arah, rapat, bibir; s.tp = tumpul; s.dd = dua; s.l, s.k, s.y, s.d2 = luas, mungil, senyum, darah; s.b, s.t, s.z, s.w, s.s, s.f, s.d = buka, tutup, bentuk, tawa, sudut, tipis, datar   # sudut: lengkung tambahan, bagian dari lebar mulut; minus = ujungnya turun
    # segaris = mulut yang menganga lebar pun diamnya satu garis tipis
    # utuh = daerah garis wajah di ujung mulut yang tidak pernah diganti
    def kecil(s, asli, bersih, m, f, datar=0., tepinya=True):
        """mulut CX yang sama, merapat ke bibir atasnya sebesar f, dengan garis tepi yang utuh. datar: lengkung bibir atasnya diluruskan sebagian. Merapatnya tegak lurus garis bibir (s.ar derajat), jadi mulut di wajah yang miring tidak penyok"""
        a0 = math.radians(s.ar); c_, s_ = math.cos(a0), math.sin(a0); ys, xs = np.nonzero(m); ox, oy = xs.mean(), ys.mean(); u_ = (xs - ox) * c_ + (ys - oy) * s_; v_ = -(xs - ox) * s_ + (ys - oy) * c_; u0, u1 = u_.min(), u_.max(); W = u1 - u0; X = np.linspace(u0 + W * .12, u1 - W * .12, 24); at = np.array([v_[np.abs(u_ - x) < 1.6].min() if (np.abs(u_ - x) < 1.6).any() else np.nan for x in X]); bw = np.array([v_[np.abs(u_ - x) < 1.6].max() if (np.abs(u_ - x) < 1.6).any() else np.nan for x in X]); ok = ~np.isnan(at); a = np.polyfit(X[ok], at[ok], 2); lurus = np.polyfit(X[ok], at[ok], 1); H = np.nanmedian(bw - at); turun = .3 * (1 - f) * H
        pad = 5; yy, xx = np.mgrid[ys.min() - pad:ys.max() + pad + 1, xs.min() - 2:xs.max() + 3]; U = (xx - ox) * c_ + (yy - oy) * s_; V = -(xx - ox) * s_ + (yy - oy) * c_; r0 = np.polyval(a, U); r1 = r0 * (1 - datar) + np.polyval(lurus, U) * datar + turun; V2 = r0 + (V - r1) / f; sx = np.clip(np.round(ox + U * c_ - V2 * s_).astype(int), 0, 1535); sy = np.clip(np.round(oy + U * s_ + V2 * c_).astype(int), 0, 1023); mb = np.zeros(UK, bool); mb[yy, xx] = m[sy, sx]; mb = lp.nd.binary_closing(mb, np.ones((3, 3))); b = bersih.copy(); t = asli.copy(); t[yy, xx] = asli[sy, sx]
        # sisi yang menempel di garis profil wajah tetap menempel di sana
        b[mb] = t[mb]; tepi = mb & ~lp.kurus(mb, 2 if W > 34 else 1); b[tepi & tepinya] = NV; return b, mb
    def garis_(s, bersih, m, med):
        ys, xs = np.nonzero(m); x0, x1 = xs.min(), xs.max(); W = x1 - x0; e = max(2, int(W * .07)); ya, yb = (np.median(ys[xs <= x0 + e]), np.median(ys[xs >= x1 - e])); tg = np.abs(xs - (x0 + x1) / 2) < W * .15; at, bw = ys[tg].min(), ys[tg].max(); kp = (ya + yb) / 2; lk = np.clip(at + .38 * (bw - at) - kp, -.045 * W, .03 * W) + s.s * W; ya, yb = kp + (ya - kp) * .85, kp + (yb - kp) * .85
        u = np.linspace(.05, .95, 26); P = [(x0 + W * t, ya + (yb - ya) * t + lk * 4 * t * (1 - t)) for t in u]; tb = float(np.clip(W * .056, 2., 3.6)); b = bersih.copy(); K = Kuas(b, (int(x0) - 4, int(ys.min()) - 6, int(x1) + 5, int(ys.max()) + 10)); tinta = tuple(int(v) for v in np.array(NV) * .72 + np.array(med) * .28 * .5); K.garis(P, tinta, tb * .72); K.garis(P[4:-4], tinta, tb); K.garis(P[:2], NV, tb); K.garis(P[-2:], NV, tb)
        K.jadi(); return b
    def lapis(s, asli):
        if s.b:
            x, y, rx, ry, r = s.b[:5]; m, kulit, med = bentuk_bibir(asli, s.z or elips(x, y, rx, ry, r), s.l); g = lp.gemuk(m, 2); bersih = isi_bintik(asli, g, kulit, 7, kulit); n = lp.gemuk(m, 3)
            def L_(b, mb=False):
                if s.ut: b = b.copy(); z_ = P_(*s.ut); b[z_] = asli[z_]
                if s.d2:   # garis darah di gambar CX disambung sampai ke bibir yang sudah berpindah
                    x, y = s.d2; kol = [v for v in range(y - 1, y - 40, -1) if ((b[v, x - 2:x + 3].astype(int).sum(1) < 240) & (b[v, x - 2:x + 3, 0] < 100)).any()]; b = b.copy()
                    if kol: K = Kuas(b, (x - 8, kol[0] - 2, x + 9, y + 4)); K.garis([(x, kol[0] + 1), (x, y + 2)], (150, 30, 44), 4.); K.garis([(x - .6, kol[0] + 1), (x - .6, y + 2)], (206, 50, 52), 2.); K.jadi()
                return b, n | mb | (np.abs(b.astype(int) - asli).max(2) > 0)
            if Lima.longgar:   # Fase 6: empat bentuk, dari diam sampai terbuka. Mulut yang digambar menganga (rahangnya turun) tidak pernah jadi garis: diamnya bibir yang sedikit terbuka
                ya_, xa_ = np.nonzero(m); W_, H_ = np.ptp(xa_) + 1, np.median([m[:, x].sum() for x in np.unique(xa_)]); lebar = s.bb or H_ / W_ > .42; tp_ = not (s.k or s.dd); K_ = lambda f, d=0.: L_(*s.kecil(asli, bersih, m, f, d, tp_))
                if s.w: return asli, dict(diam=K_(s.f, s.d), rapat=K_(s.f + (1 - s.f) * .36, s.d * .7), antara=K_(s.f + (1 - s.f) * .7, s.d * .3))
                if s.y: s.s = s.y
                q = s.rp or max(.30, min(.55, 7. / max(H_, 1))); return asli, dict(diam=K_(q, .55) if lebar and not s.sg else L_(s.garis_(bersih, m, med)), rapat=K_(q + (1 - q) * .22, .4), antara=K_(q + (1 - q) * .62, .2))
            if s.dd: return asli, dict(diam=L_(s.garis_(bersih, m, med)), antara=(asli, n))   # mulut yang cuma beberapa piksel: terbuka atau tertutup saja
            if s.y: s.s = s.y; return asli, dict(diam=L_(s.garis_(bersih, m, med)), antara=L_(*s.kecil(asli, bersih, m, (1 + s.f) / 2, s.d * .45)))
            if s.k: return asli, dict(diam=L_(s.garis_(bersih, m, med)), antara=L_(*s.kecil(asli, bersih, m, .7, 0., False)))
            if s.w: return asli, dict(diam=L_(*s.kecil(asli, bersih, m, s.f, s.d)), antara=L_(*s.kecil(asli, bersih, m, (1 + s.f) / 2, s.d * .45)))
            return asli, dict(diam=L_(s.garis_(bersih, m, med)), antara=L_(*s.kecil(asli, bersih, m, .5, .5)))
        a, b, c, d = s.t
        if s.tp or Lima.longgar:   # wajah yang digambar CX dengan bibir terkatup: garisnya dihapus, lalu mulut terbuka yang lebih pendek, ujungnya tumpul, isinya merah tua dengan gigi
            # garis mulut asli CX tetap jadi bibir atas; di bawahnya bibir bawah turun sedikit, tipis, dan berhenti sebelum ujung garisnya
            v = np.linspace(0, 1, 60); A_, B_, C_ = (np.array(q, float) for q in (a, b, c)); ctl = 2 * B_ - (A_ + C_) / 2; L = np.outer((1 - v) ** 2, A_) + np.outer(2 * v * (1 - v), ctl) + np.outer(v ** 2, C_); W = float(np.hypot(*(C_ - A_))); t_ = np.zeros(UK, np.uint8); cv2.polylines(t_, [np.round(L).astype(np.int32)], False, 1, max(9, int(W * .16))); dk = (t_ > 0) & (asli.astype(int).sum(2) < 330); xs = np.arange(int(A_[0]), int(C_[0]) + 1); yl = np.array([np.nonzero(dk[:, x])[0].max() if dk[:, x].any() else np.nan for x in xs]); ok = ~np.isnan(yl); yl = np.interp(xs, xs[ok], yl[ok]); yl = np.convolve(np.pad(yl, 3, 'edge'), np.ones(7) / 7, 'valid')
            def buka(tg):
                w = (xs - xs[0]) / max(1, xs[-1] - xs[0]); pr = np.clip(np.sin(np.clip((w - .14) / .80, 0, 1) * math.pi), 0, 1) ** .62; bw = yl + pr * tg; b_ = asli.copy(); K = Kuas(b_, (int(xs[0]) - 6, int(yl.min()) - 6, int(xs[-1]) + 7, int(bw.max()) + 8)); ps = (w > .14) & (w < .94); atas = list(zip(xs[ps], yl[ps] - 1)); bwh = list(zip(xs[ps], bw[ps])); K.isi(atas + bwh[::-1], (98, 30, 44))
                if tg > 5 and W > 30: K.isi(atas[4:-4] + list(zip(xs[ps], yl[ps] + (bw[ps] - yl[ps]) * .36))[4:-4][::-1], (250, 226, 204))
                if tg > 7 and W > 30: K.isi(list(zip(xs[ps], yl[ps] + (bw[ps] - yl[ps]) * .70))[6:-6] + list(zip(xs[ps], yl[ps] + (bw[ps] - yl[ps]) * .97))[6:-6][::-1], (196, 84, 78))
                K.garis(bwh, NV, max(1.2, min(2.2, W * .028))); K.garis(atas, NV, max(1.2, min(2.4, W * .03))); K.jadi(); return b_
            if s.mn:   # mulut yang cuma beberapa piksel: digambar per petak 2x2, dengan gigi dan lidah, di tengah garis bibirnya
                X0, Y0 = (a[0] + c[0]) / 2, b[1]; med = np.median(asli[int(b[1]) + 5:int(b[1]) + 11, int(a[0]):int(c[0])].reshape(-1, 3), 0); xq = np.mgrid[0:1024, 0:1536][1]; gm = lp.gemuk(dk & (xq >= a[0] - 4) & (xq <= c[0] + 4), 1); kl_ = lp.gemuk(gm, 5) & ~gm & (np.abs(asli.astype(int) - med).max(2) < 30); dasar_ = isi_rata(asli, gm, kl_); GR = (104, 48, 44)
                def buka(tg):
                    if tg < d * .5: return asli.copy()   # rapat = garis bibir CX sendiri
                    b_ = dasar_.copy(); K = Kuas(b_, (int(X0) - 14, int(Y0) - 8, int(X0) + 15, int(Y0) + 14)); w = np.linspace(-1, 1, 25); L_ = 6.6 if tg > d * .8 else 6.0; T_ = 6.4 if tg > d * .8 else 4.; at = [(X0 + L_ * u, Y0 - 1.4 + .5 * u * u) for u in w]; bw = [(X0 + L_ * u, Y0 - 1.4 + .5 * u * u + T_ * (1 - abs(u) ** 2.6) ** .75) for u in w]; K.isi(at + bw[::-1], (112, 40, 48)); K.isi(at[2:-2] + [(x, y + T_ * .42 * (1 - abs(u) ** 4)) for (x, y), u in zip(at, w)][2:-2][::-1], (250, 228, 208))
                    if tg > d * .8: K.isi([(X0 + 3.6 * math.cos(q), Y0 + 3.6 + 1.3 * math.sin(q)) for q in np.linspace(0, 6.28, 14)], (208, 96, 86))
                    K.garis(at, GR, 1.5); K.garis(bw, GR, 1.4); K.jadi(); return b_
            t1, t2, t3 = buka(d), buka(d * .66), buka(d * .34); m = lp.gemuk((np.abs(t1.astype(int) - asli).max(2) > 0) | (np.abs(t2.astype(int) - asli).max(2) > 0), 1); return t1, dict(diam=(asli, m), rapat=(t3, m), antara=(t2, m))
        z = [(a[0] - 5, min(a[1], b[1]) - 6), (c[0] + 5, min(c[1], b[1]) - 6), (c[0] + 5, max(c[1], b[1]) + 6), (b[0], max(b[1], a[1], c[1]) + 7), (a[0] - 5, max(a[1], b[1]) + 6)]; m = lp.gemuk(lp.poli(UK, z), 1) | lp.poli(UK, [(a[0] - 3, a[1] - 4), (c[0] + 3, c[1] - 6), (c[0] + 3, c[1] + 5), (b[0], b[1] + d + 5), (a[0] - 3, a[1] + 5)]); return mulut_buka(asli, z, a, b, c, d, Kuas), dict(diam=(asli, m), antara=(mulut_buka(asli, z, a, b, c, d * .55, Kuas), m))
def isi_garis(a, g, boleh, tegak=False, maks=70):
    """lubang g diisi pantulan gambar asli di kiri dan kanannya (atau atas dan bawahnya): lantai, dinding, dan cahaya pintu tetap menyambung"""
    if tegak: return isi_garis(a.transpose(1, 0, 2), g.T, boleh.T, False, maks).transpose(1, 0, 2)
    c = a.copy(); r = np.random.default_rng(5)
    for y in np.nonzero(g.any(1))[0]:
        b = np.flatnonzero(np.diff(np.pad(g[y].astype(np.int8), 1)))
        for x0, x1 in zip(b[::2], b[1::2]):
            n = x1 - x0; ki = ka = 0
            while ki < maks and x0 - ki - 1 >= 0 and boleh[y, x0 - ki - 1] and not g[y, x0 - ki - 1]: ki += 1
            while ka < maks and x1 + ka < g.shape[1] and boleh[y, x1 + ka] and not g[y, x1 + ka]: ka += 1
            ki, ka = (ki if ki > 3 else 0), (ka if ka > 3 else 0)
            if not ki and not ka: c[y, x0:x1] = c[y - 1, x0:x1]; continue
            i = np.arange(n); pp = lambda d, L: np.where(d % (2 * L) < L, d % (2 * L), 2 * L - 1 - d % (2 * L)); w = np.clip((i + .5) / n, 0, 1); w = np.clip((w - .5) * 2.2 + .5, 0, 1); k = (r.random(n) < w) if ki and ka else np.full(n, not ki); L = a[y, x0 - 1 - pp(i, max(ki, 1))] if ki else 0; R = a[y, np.minimum(x1 + pp(n - 1 - i, max(ka, 1)), a.shape[1] - 1)] if ka else 0; c[y, x0:x1] = np.where(k[:, None], R, L)
    return c
def isi_rata(c, z, w, benih=3):
    """bidang rata: z diisi petak 2x2 yang diambil acak dari contoh w, dengan pola catur yang tetap"""
    r = np.random.default_rng(benih); w = w & (np.abs(c.astype(int) - np.median(c[w], 0)).max(2) < 34); yy, xx = np.nonzero(w[::2, ::2] & w[1::2, ::2] & w[::2, 1::2] & w[1::2, 1::2]); par = (yy + xx) % 2; Y, X = np.nonzero(z[::2, ::2] | z[1::2, ::2] | z[::2, 1::2] | z[1::2, 1::2]); b = c.copy()
    for p in (0, 1):
        i = np.flatnonzero(par == p); k = (Y + X) % 2 == p; j = r.choice(i, k.sum())
        for dy in (0, 1):
            for dx in (0, 1): b[Y[k] * 2 + dy, X[k] * 2 + dx] = c[yy[j] * 2 + dy, xx[j] * 2 + dx]
    o = c.copy(); o[z] = b[z]; return o
def isi_lunak(c, z, boleh):
    """lubang di latar yang warnanya berangsur (cahaya, kabin gelap): warnanya diteruskan lembut dari tepi lubang, lalu diberi bintik catur seperti sekitarnya"""
    a = c[::2, ::2].copy(); m = lp.gemuk(z, 2)[::2, ::2]; a[~boleh[::2, ::2] & ~m] = 0; tahan = m | ~boleh[::2, ::2]; b = cv2.inpaint(a, (tahan * 255).astype(np.uint8), 4, cv2.INPAINT_TELEA); b = np.where(m[..., None], cv2.GaussianBlur(b, (0, 0), 5), b).astype(np.int16); yy, xx = np.mgrid[0:512, 0:768]; r = np.random.default_rng(4); b += (((xx + yy) % 2) * 6 - 3)[..., None].astype(np.int16) + r.integers(-3, 4, (512, 768, 1)).astype(np.int16); b = np.repeat(np.repeat(np.clip(b, 0, 255).astype(np.uint8), 2, 0), 2, 1); o = c.copy(); o[z] = b[z]; return o
def ratakan(c, g, panel, s=46):
    """warna dasar isian g disamakan dengan sekelilingnya, bintik dan garisnya tetap: tidak ada bercak gelap atau terang di bekas benda"""
    f = c.astype(np.float32); gl = lambda a: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s); luar = (panel & ~lp.gemuk(g, 3)).astype(np.float32); w = gl(luar); dasar = np.stack([gl(f[..., i] * luar) for i in range(3)], 2) / np.maximum(w, 1e-4)[..., None]; dl = g.astype(np.float32); kini = np.stack([gl(f[..., i] * dl) for i in range(3)], 2) / np.maximum(gl(dl), 1e-4)[..., None]; b = c.copy(); b[g] = np.clip(f + dasar - kini, 0, 255).astype(np.uint8)[g]; return b
def topeng(asli, panel, q, o):
    """bentuk satu benda di dalam garis kasar q. cara: 'terang' = benda terang di ruang gelap; 'beda' = berbeda dari warna dasar o['dasar'] (atau tengah dari tepinya); 'poli' = garisnya sendiri; selain itu tepinya dicari dari gambar"""
    p = P_(*q) & panel; f = asli.astype(int); cara = o.get('cara')
    if cara == 'poli': return p
    if cara == 'bukan':   # semua di dalam q kecuali warna latarnya; warna = [(rgb terendah, rgb tertinggi)]
        lt = p & np.any([(f >= np.array(a)).all(2) & (f <= np.array(b)).all(2) for a, b in o['warna']], 0); lt = lp.nd.binary_closing(np.pad(lt, 6), np.ones((3, 3)))[6:-6, 6:-6] & p; lab, _ = lp.nd.label(lt); tp = P_(*q) & ~lp.kurus(P_(*q), 3); m = p & ~np.isin(lab, np.setdiff1d(np.unique(lab[tp & lt]), [0])); m = lp.nd.binary_opening(m, np.ones((3, 3))); lab, _ = lp.nd.label(m); u = np.bincount(lab.ravel()); u[0] = 0; return u[lab] >= 900
    if cara in ('luar', 'warna'):   # tepat di garis luarnya. luar: latar diisi dari tepi q, berhenti di garis tinta; warna: titik yang k.rgb-nya di atas ambang
        s = f.sum(2)
        if cara == 'luar':
            bebas = p & (s >= o.get('tinta', 170)); tt = panel & (s < o.get('tinta', 170)); sempit = bebas & ~lp.gemuk(tt, o.get('celah', 1)); lab, _ = lp.nd.label(sempit); tp = P_(*q) & ~lp.kurus(P_(*q), 4) & lp.kurus(panel, 3); lr = np.isin(lab, np.setdiff1d(np.unique(lab[tp & sempit]), [0])); lr = lp.gemuk(lr, o.get('celah', 1) + 1) & bebas; inti = bebas & ~lr
            for x_, y_ in o.get('isi_', ()): inti |= lp.gemuk(lab == lab[y_, x_], 2) & bebas   # titik yang pasti bagian bendanya
            for x_, y_ in o.get('buang', ()): inti &= ~lp.gemuk(lab == lab[y_, x_], 2)   # titik yang pasti latarnya
        else: inti = p & np.any([(f * np.array(k_)).sum(2) > am for k_, am in o['k']], 0)   # k = [(bobot rgb, ambang)], salah satunya terpenuhi
        lab, _ = lp.nd.label(inti, np.ones((3, 3))); u = np.bincount(lab.ravel()); u[0] = 0; inti = u[lab] >= o.get('kecil', 200); tb = o.get('garis_', 3); m = inti | (lp.gemuk(inti, tb) & (s < o.get('tinta', 170) + 40)); m = lp.nd.binary_closing(np.pad(m, 6), np.ones((3, 3)), iterations=2)[6:-6, 6:-6]; m = lp.nd.binary_fill_holes(m) if o.get('penuh', True) else m; assert m.any(), ('kosong', q[:2]); return m & p
    if cara in ('terang', 'beda'):
        if cara == 'terang': m = f.sum(2) > o.get('ambang', 190)
        else: ds = np.array(o['dasar']) if 'dasar' in o else np.median(asli[p & ~lp.kurus(p, 5)], 0); m = np.abs(f - ds).max(2) > o.get('ambang', 34)
        m &= p; m = lp.nd.binary_closing(np.pad(m, 6), np.ones((3, 3)), iterations=o.get('rapat', 2))[6:-6, 6:-6] & p if o.get('rapat', 2) else m; lab, _ = lp.nd.label(m, np.ones((3, 3))); u = np.bincount(lab.ravel()); u[0] = 0; m = u[lab] >= o.get('kecil', 60); m = lp.nd.binary_fill_holes(m) if o.get('penuh', True) else m; return lp.gemuk(m, o.get('garis_', 2)) & p
    return potong(asli, q, o.get('dalam', 5), o.get('luar', 4)) & panel
class Lapis:
    """isi satu panel CX: potongan yang bergerak sendiri, mulut, dan zona. potong = [(nama, poligon, dict(dalam, luar, donor, arah, tebal, isi))]"""
    def __init__(s, *potong, mulut=None, ubah=None, akhir=None): s.p, s.m, s.u, s.k = potong, mulut, ubah, akhir   # akhir(latar, asli, panel, potongan) -> (latar, lapisan tambahan)
    def __call__(s, k, L, asli, panel, tepi):
        c = asli.copy(); out = {}
        if s.u: c, tambahan = s.u(asli, panel); out |= tambahan
        sumber = c.copy()
        dulu = np.zeros(UK, bool)
        for nm, q, o in s.p:   # isi: 'baris' atau 'kolom' = pantulan searah itu; belah = y, di atasnya kolom dan di bawahnya baris; sisa: tidak mengambil benda yang sudah dipotong; habis: seluruh daerah q di latar dibersihkan; tambah dan kecuali = poligon; tanpa = daerah yang tidak boleh jadi contoh
            m = topeng(sumber, panel, q, o) if 'cara' in o else (P_(*q) if o.get('garis') else potong(sumber, q, o.get('dalam', 5), o.get('luar', 4))) & panel; kc = np.any([P_(*z) for z in (o['kecuali'] if isinstance(o['kecuali'][0][0], (tuple, list)) else [o['kecuali']])], 0) if 'kecuali' in o else np.zeros(UK, bool); m = m & ~kc; m = m | (P_(*o['tambah']) & panel) if 'tambah' in o else m; m = m & ~lp.gemuk(dulu, 2) if o.get('sisa') else m; g = (lp.gemuk(m, o.get('tebal', 3)) | (P_(*q) if o.get('habis') else False) | (P_(*o['sapu']) if 'sapu' in o else False)) & panel & ~kc; g = P_(*o['lubang']) & panel if 'lubang' in o else g
            if not o.get('biar'):
                donor = panel & ~lp.gemuk(g if o.get('habis') or 'sapu' in o else m, 6) & (P_(*o['donor']) if 'donor' in o else lp.gemuk(m, o.get('sekitar', 70))); donor = donor & ~P_(*o['tanpa']) if 'tanpa' in o else donor
                if o.get('lunak'): c = isi_lunak(c, g, lp.kurus(panel, 3) & (~P_(*o['tanpa']) if 'tanpa' in o else True))
                elif o.get('bidang'): c = isi_rata(c, g, donor)
                elif 'isi' in o or 'belah' in o: ok = lp.kurus(panel, 2) & ~g & (~P_(*o['tanpa']) if 'tanpa' in o else True); at = np.mgrid[0:1024, 0:1536][0] < o.get('belah', 0 if o.get('isi') == 'baris' else 9999); mk = o.get('maks', 70); c = isi_garis(isi_garis(c, g & at, ok, True, mk), g & ~at, ok, False, mk); c = np.where((g | dulu)[..., None], cv2.medianBlur(c, 3) if o.get('halus_') else c, c).astype(np.uint8)
                else: c = tambal(c, g, donor, o.get('s', 26), dekat=o.get('dekat', 60)) if not o.get('polos') else isi_bintik(c, g, donor, o.get('lebar', 10), donor)
                c = ratakan(c, g, panel & (~P_(*o['tanpa']) if 'tanpa' in o else True) & ~np.any([np.zeros(UK, bool)] + [P_(*z) for z in o.get('rtanpa', ())], 0), o.get('rs', 40)) if o.get('rata') else c
            dulu = dulu | m
            b, n = ut.terus(sumber, m & P_(*o['sambung']) if 'sambung' in o else m, panel, o['arah'], o.get('jauh', 60)) if 'arah' in o else (sumber, m); n = n | m;   # sambung = hanya bagian ini yang diteruskan ke luar panel
            out[nm] = (b, n)
        if s.k: c, x = s.k(c, asli, panel, out); out |= x
        if s.m: c2, x = s.m.lapis(c); c = c2; out |= x
        return zona(k, L, dasar(k, L, c, panel, **out))
class Kepala(Lapis):
    """kepala yang menoleh sebagai potongan utuh. Langit di belakangnya diisi bersih, dan leher di daerah pangkal tetap tergambar supaya sendinya tidak bolong"""
    def __init__(s, q, pangkal, baju=()): s.q, s.k, s.j = q, pangkal, baju   # baju = daerah kerah dan bahu yang tidak boleh ikut dibersihkan
    def __call__(s, k, L, asli, panel, tepi):
        m = P_(*s.q) & panel; p = asli.astype(int); langit = panel & ~lp.gemuk(m, 8) & lp.gemuk(m, 70) & (p[..., 2] > p[..., 0] + 14) & (p.sum(2) > 330); g = lp.gemuk(m, 7) & panel & ~P_(*s.k); g &= ~P_(*s.j); return zona(k, L, dasar(k, L, isi_bintik(asli, g, langit, 18, langit), panel, kepala=(asli, m)))
class Tiga:
    """adegan 3D: langit, lalu tiap lapisannya, dari folder bingkai"""
    def __init__(s, folder, n, lapis): s.f, s.n, s.l = folder, n, [(l['nama'], l.get('bingkai', 1)) for l in lapis]
    def __call__(s, k, L, *_):
        out = {}; F = [('latar', f'{s.n}-langit')] + [(q + ('' if i == 0 else f'_{i}'), f'{s.n}-{q}' + ('' if i == 0 else f'_{i}')) for q, jm in s.l for i in range(jm)]
        for nm, f in F: q = Image.open(f'{s.f}/{f}.png'); b = (0, 0, *q.size) if nm == 'latar' else (q.getchannel('A').getbbox() or (0, 0, 2, 2)); q.crop(b).save(f'{L}/{k}-L-{nm}.png', optimize=True); out[nm] = (b[0], b[1] + Y3, b[2], b[3] + Y3)
        return out
class Terbang:
    """bingkai pesawat dari alam/jalur6.py: satu gambar tiap 1/12 detik, hidungnya searah lintasan"""
    def __init__(s, folder, n, *jalur): s.f, s.n, s.j = folder, n, jalur
    def __call__(s, L, k):
        out = {}
        for q in s.j:
            for i, b in enumerate(json.load(open(f'{s.f}/{s.n}-{q}-J.json'))):
                if b and b[0] < 1536 and b[2] > 0 and b[1] < 1024 and b[3] > 0: Image.open(f'{s.f}/{s.n}-{q}-J{i}.png').save(f'{L}/{k}-L-{q}J{i}.png', optimize=True); out[f'{q}J{i}'] = tuple(b)
        return out
class Titik:
    """serombongan titik cahaya kecil di atas lapisan 3D yang ada; g = nomor rombongan, satu = letak titik yang ditentukan"""
    def __init__(s, berkas, g, n, kotak, satu=None): s.b, s.g, s.n, s.k, s.s = berkas, g, n, kotak, satu
    def __call__(s):
        q = np.zeros((512, 768, 4), np.uint8); a = np.array(Image.open(f'{s.b}.png').convert('RGBA'))[::2, ::2, 3] > 0; m = np.zeros((512, 768), bool); m[Y3 // 2:Y3 // 2 + a.shape[0]] = a; r = np.random.default_rng(40 + s.g); x0, y0, x1, y1 = (v // 2 for v in s.k); L_ = [(s.s[0] // 2, s.s[1] // 2)] if s.s else []
        while len(L_) < s.n:
            x, y = int(r.integers(x0, x1)), int(r.integers(y0, y1))
            if m[y, x]: L_.append((x, y))
        for x, y in L_: b = 1 + (s.s is not None); q[y - b - 1:y + b + 2, x - b - 1:x + b + 2][((np.add.outer(np.arange(2 * b + 3), np.arange(2 * b + 3))) % 2) == 0] = (240, 164, 74, 255); q[y - b + 1:y + b, x - b:x + b + 1] = q[y - b:y + b + 1, x - b + 1:x + b] = (255, 214, 120, 255); q[y, x] = (255, 252, 230, 255)
        return np.repeat(np.repeat(q, 2, 0), 2, 1)
class Tiga2(Tiga):
    """adegan 3D dengan lapisan tambahan yang digambar di sini: plus = [(nama, fungsi -> gambar RGBA 1536x1024)]"""
    def __init__(s, folder, n, lapis, *plus): super().__init__(folder, n, lapis); s.plus = plus
    def __call__(s, k, L, *a):
        out = super().__call__(k, L, *a)
        for nm, f in s.plus:
            if isinstance(f, Terbang): out |= f(L, k); continue
            q = f(); ys, xs = np.nonzero(q[..., 3]); r = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1); Image.fromarray(q[r[1]:r[3], r[0]:r[2]]).save(f'{L}/{k}-L-{nm}.png', optimize=True); out[nm] = r
        return out
class Lima(Campur):
    longgar = False
    def __init__(s, berkas, cx, tiga=None, adegan=None, khusus=None, luar=(), folder3='', bentuk=None):
        s.F3, s.ad, s.t3 = folder3, adegan or {}, tiga or {}; s.f3 = folder3; D = os.path.dirname(os.path.abspath(berkas)); os.makedirs(f'{D}/lapisan', exist_ok=True); kosong = f'{D}/lapisan/kosong.png'; Image.new('RGB', (1536, 1024), (255, 246, 230)).save(kosong); B = {}
        for h, (n, jm) in cx.items(): f = next(q for q in (f'{D}/halaman-{n}-gabungan.png', f'{D}/halaman-{n}.png') if os.path.exists(q)); B |= {f'{h}{KODE_[i]}': (bentuk or {}).get(f'{h}{KODE_[i]}') or dalam(q, 5) for i, q in enumerate(garis_panel(f, jm))}
        LF = [(f'3d-{k}', kosong, [k]) for k in s.t3] + [(h, f or kosong, ks) for h, f, ks in luar]; super().__init__(berkas, {}, {}, {}, {}, {h: n for h, (n, _) in cx.items()}, B | {k: dalam(PANEL3, 5) for k in s.t3} | (bentuk or {}), {k: Tiga(folder3, n, s.ad[n]['lapis']) for k, n in s.t3.items()} | {k: Lapis() for k in B} | (khusus or {}), LF)
        for h, (n, jm) in cx.items():
            for i in range(jm): s.KE[f'{h}{KODE_[i]}'] = n
    # ---------- gerak di dunia 3D ----------
    def titik3(s, n, p, kam=None):
        """titik dunia -> (x, y di halaman, jarak)"""
        K = {**s.ad[n]['kam'], **(kam or {})}; m = np.array(K['mata'], float); F_ = np.array(K['ke'], float) - m; F_ /= np.linalg.norm(F_); R = np.cross(F_, (0, 1, 0)); R /= np.linalg.norm(R); U = np.cross(R, F_); a = math.radians(K.get('putar', 0)); R, U = R * math.cos(a) + U * math.sin(a), U * math.cos(a) - R * math.sin(a); v = np.array(p, float) - m; z = v @ F_; f = UK3[1] / 2 / math.tan(math.radians(K['sudut']) / 2); return UK3[0] / 2 + v @ R / z * f, UK3[1] / 2 - v @ U / z * f + Y3, z
    def baris_vo(s, n):
        c = f'{s.D}/vo/waktu-cabang.json'; q = json.load(open(c)) if os.path.exists(c) else {}; return q[n]['baris'] if n in q else super().baris_vo(n)
    def benda3(s, k, nama): return next(l for l in s.ad[s.t3[k[:2]]]['lapis'] if l['nama'] == nama)
    def terbang(s, k, nama, dari, ke, i=0, goyang=.6, lengkung=lambda u: u, r=None, a=None, T=None, geser=None):
        """pesawat maju searah hidungnya sendiri: dari dan ke dalam meter dari letaknya di adegan. Letak dan besarnya di layar dihitung dari kamera"""
        n = s.t3[k[:2]]; l = s.benda3(k, nama); o = l['isi'][i]; y, p = o.get('yaw', 0), o.get('pitch', 0); h = np.array((-math.cos(p) * math.sin(y), math.sin(p), -math.cos(p) * math.cos(y))); o0 = np.array((o.get('x', 0), o.get('y', 0), o.get('z', 0)), float); kam = l.get('kam'); X, Y, Z = s.titik3(n, o0, kam); T = T or s.A[k]; K = []
        for t in np.arange(0, s.A[k] + .1, .1):
            u = lengkung(min(1, t / T)); q = o0 + h * (dari + (ke - dari) * u) + (np.array(geser(u)) if geser else 0); x1, y1, z1 = s.titik3(n, q, kam); K.append((round(float(t), 2), dict(x=round(float(x1 - X), 1), y=round(float(y1 - Y + goyang * math.sin(t * 2.1 + len(nama))), 1), s=round(float(Z / max(z1, 1)), 4), r=round(float(r(t)) if r else .35 * math.sin(t * 1.3 + len(nama)), 2), lengkung='lurus', **({'a': round(float(a(t)), 3)} if a else {}))))
        return Lp(nama, 0, piv=(X, Y), kunci=kt(*K))
    def jalur(s, k, q, bagian=None, waktu=(0, 99)):
        """pesawat q di sepanjang lintasannya: tiap bingkai digeser mengikuti lintasan sampai bingkai berikutnya, jadi letaknya menerus. bagian(jarak) = bingkai mana yang ikut (untuk di depan atau di belakang benda lain)"""
        import jalur6 as jl
        n = s.t3[k[:2]]; p = jl.lintasan(n, q); I = json.load(open(f'{s.f3}/{n}-{q}-J.json')); F = 1 / jl.FPS; out = []; ak = len(I) - 1
        for i, b in enumerate(I):
            if not b or b[0] >= 1536 or b[2] <= 0 or b[1] >= 1024 or b[3] <= 0: continue
            if not waktu[0] <= (i + .5) * F < waktu[1]: continue
            X, Y, Z = jl.ke_layar(n, p((i + .5) * F))
            if bagian and not bagian(Z): continue
            g_ = lambda t: (lambda c: dict(x=round(float(c[0] - X), 2), y=round(float(c[1] - Y), 2), s=round(float(Z / c[2]), 4)))(jl.ke_layar(n, p(t))); t0, t1 = i * F, (i + 1) * F; K = [(0, dict(a=0))] if i else []
            K += [(round(t0 - .001, 3), dict(a=0, lengkung='lurus'))] if i else []; K += [(round(t0, 3), dict(**g_(t0), a=1, lengkung='lurus')), (round((t0 + t1) / 2, 3), dict(**g_((t0 + t1) / 2), a=1, lengkung='lurus')), (round(t1, 3), dict(**g_(t1), a=1, lengkung='lurus')), (round(t1 + .001, 3), dict(a=0, lengkung='lurus'))]
            out.append(Lp(f'{q}J{i}', 0, piv=(float(X), float(Y)), kunci=kt(*K)))
        return out
    def letak3(s, k, q, t):
        """letak pesawat q di halaman pada detik t: (x, y, jarak)"""
        import jalur6 as jl
        n = s.t3[k[:2]]; return jl.ke_layar(n, jl.lintasan(n, q)(t))
    def hidup(s, k, nama, laju=4., bolak=False):
        """lapisan berbingkai (air, kabut): bingkai 0 selalu di bawah"""
        l = s.benda3(k, nama); n = l.get('bingkai', 1); out = [Lp(nama, 0)]; U = [*range(n), *(range(n - 2, 0, -1) if bolak else ())]
        for i in range(1, n):
            K = [(0, dict(a=0))]; t = 0.; j = 0
            while t < s.A[k] + .3:
                if U[j % len(U)] == i: K += [(round(max(0, t - .002), 3), dict(a=0, lengkung='lurus')), (round(t, 3), dict(a=1, lengkung='lurus')), (round(t + 1 / laju, 3), dict(a=1, lengkung='lurus')), (round(t + 1 / laju + .002, 3), dict(a=0, lengkung='lurus'))]
                t += 1 / laju; j += 1
            out.append(Lp(f'{nama}_{i}', 0, kunci=kt(*K)))
        return out
    def langit(s, k, x0=14, x1=-14, y0=0, y1=0): return Lt(mundur=S0, kunci=kt((0, dict(x=x0, y=y0)), (s.A[k], dict(x=x1, y=y1, lengkung='lurus'))))
    def diam3(s, k, *n): return [Lp(q, 0) for q in n]
    # ---------- gerak panel CX ----------
    def o(s, k, r, T, f=0., **o): return [(q['t'], dict(r=q['r'], **{n: round(v * q['r'] / max(abs(r), .01), 2) for n, v in o.items()})) for q in AYUN(s.A[k], r, T, f)]
    def ay(s, k, q, p, r=1.2, T=3., f=0., **o): return BD(q, p, *s.o(k, r, T, f, **o))
    def kali(s, k, *q): return [*q, (max(s.A[k], q[-1][0] + .1), q[-1][1])]
    def sekali_(s, k, q, p, *kunci): return BD(q, p, *s.kali(k, *kunci))
    def tutur(s, k, n, kepala, *lain):
        """n = nomor baris yang diucapkan tokohnya (atau None: mulutnya tertutup). kepala = badan() yang juga menggerakkan mulutnya"""
        al = next(a for a in s.alat.values() if k in a.lama)
        if n is not None and getattr(s, 'longgar', False):   # Fase 6: n = nomor baris, (awal, akhir), atau ('t', mulai, selesai). Mulut bergerak sampai suaranya benar-benar habis
            if isinstance(n, tuple) and n[0] == 't': t0, t1 = n[1:]
            else: a, b = n if isinstance(n, tuple) else (n, n); t0 = al.W[a]['mulai']; t1 = max(al.W[b]['selesai'], al.W[b + 1]['mulai'] - .12 if b + 1 < len(al.W) else al.W[b]['selesai'] + .8)
            u = suku_kata(al.suara, al.mulai[k], al.lama[k], t0, t1); return [bd(kepala, *lain), *[Lp(nm, 0, badan=[kepala], kunci=q) for nm, q in zip(('diam', 'rapat', 'antara'), u)]]
        return [bd(kepala, *lain), *(al.mulut(k, n, [kepala]) if n is not None else [Lp('diam', 0, badan=[kepala], kunci=kt((0, dict(a=1)), (s.A[k] + .2, dict(a=1))))])]
    def gerak_(s, k, nama, *kunci, piv=None, **f):
        """potongan dengan kunci biasa, atau fungsi x=, y=, r=, s=, a= yang dihitung rapat"""
        return Lp(nama, 0, **({'piv': piv} if piv else {}), kunci=kt(*s.kali(k, *kunci)) if kunci else rapat(s.A[k], .06, **f))
SALJU = lambda k=1., arah=1: [J_('debu', n=int(46 * k), x=0, y=100, warna='#fff0e0', a=.9)]
