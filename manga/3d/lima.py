"""Mesin cutscene Fase 5 dan 6. Panel CX = halaman-NAMA.png (garisnya dikenali sendiri), panel 3D = adegan dari manga/3d/alam, satu halaman penuh per adegan.
Pakai di gerak.py: from lima import *; C = Lima(__file__, {'D': ('tepi', 10)}, {'T1': '51-padang'}, ADEGAN, KHUSUS); C.waktu(...); C.tulis(H)"""
import json, math, os, sys
DI5 = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [DI5, f'{DI5}/alam', f'{DI5}/../fase-5', f'{DI5}/../fase-4']
from campur import *
from garis_panel import panel as garis_panel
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
class Mulut:
    """mulut yang bicara. buka = tergambar terbuka: (x, y, rx, ry, putar), perkiraan letaknya; tutup = tergambar tertutup: (sudut, tengah, sudut, dalam)
    Aturan mulut tertutup (Fase 5 dan 6): garisnya dihitung dari sudut mulut CX sendiri dan hampir datar, tidak pernah melengkung seperti huruf U. tawa=True: orang yang tertawa tidak menutup mulutnya, senyumnya cuma mengecil"""
    # mungil: mulut kecil di layar; setengah terbukanya hanya merapat sedikit dan garis tepinya tidak digambar ulang, supaya tidak jadi gumpalan hitam. senyum: orang tertawa yang diamnya senyum tipis dengan kedua ujung naik sedikit
    def __init__(s, buka=None, tutup=None, bentuk=None, tawa=False, sudut=0., tipis=.36, datar=.85, luas=False, mungil=False, senyum=0.): s.l, s.k, s.y = luas, mungil, senyum; s.b, s.t, s.z, s.w, s.s, s.f, s.d = buka, tutup, bentuk, tawa, sudut, tipis, datar   # sudut: lengkung tambahan, bagian dari lebar mulut; minus = ujungnya turun
    def kecil(s, asli, bersih, m, f, datar=0., tepinya=True):
        """mulut CX yang sama, merapat ke bibir atasnya sebesar f, dengan garis tepi yang utuh. datar: lengkung bibir atasnya diluruskan sebagian"""
        ys, xs = np.nonzero(m); x0, x1 = xs.min(), xs.max(); W = x1 - x0; X = np.arange(x0 + int(W * .12), x1 - int(W * .12) + 1); at = np.array([np.nonzero(m[:, x])[0][0] if m[:, x].any() else np.nan for x in X]); ok = ~np.isnan(at); a = np.polyfit(X[ok], at[ok], 2); ref = lambda x: np.polyval(a, x); lurus = np.polyfit(X[ok], at[ok], 1); H = np.median([m[:, x].sum() for x in X]); turun = .3 * (1 - f) * H
        yy, xx = np.mgrid[ys.min() - 4:ys.max() + 6, x0 - 1:x1 + 2]; r0 = ref(xx); r1 = r0 * (1 - datar) + np.polyval(lurus, xx) * datar + turun; y = np.round(r0 + (yy - r1) / f).astype(int); y = np.clip(y, 0, 1023); mb = np.zeros(UK, bool); mb[yy, xx] = m[y, xx]; mb = lp.nd.binary_closing(mb, np.ones((3, 3))); b = bersih.copy(); t = asli.copy(); t[yy, xx] = asli[y, xx]; b[mb] = t[mb]; tepi = mb & ~lp.kurus(mb, 2 if W > 34 else 1); b[tepi & tepinya] = NV; return b, mb
    def garis_(s, bersih, m, med):
        ys, xs = np.nonzero(m); x0, x1 = xs.min(), xs.max(); W = x1 - x0; e = max(2, int(W * .07)); ya, yb = (np.median(ys[xs <= x0 + e]), np.median(ys[xs >= x1 - e])); tg = np.abs(xs - (x0 + x1) / 2) < W * .15; at, bw = ys[tg].min(), ys[tg].max(); kp = (ya + yb) / 2; lk = np.clip(at + .38 * (bw - at) - kp, -.045 * W, .03 * W) + s.s * W; ya, yb = kp + (ya - kp) * .85, kp + (yb - kp) * .85
        u = np.linspace(.05, .95, 26); P = [(x0 + W * t, ya + (yb - ya) * t + lk * 4 * t * (1 - t)) for t in u]; tb = float(np.clip(W * .056, 2., 3.6)); b = bersih.copy(); K = Kuas(b, (int(x0) - 4, int(ys.min()) - 6, int(x1) + 5, int(ys.max()) + 10)); tinta = tuple(int(v) for v in np.array(NV) * .72 + np.array(med) * .28 * .5); K.garis(P, tinta, tb * .72); K.garis(P[4:-4], tinta, tb); K.garis(P[:2], NV, tb); K.garis(P[-2:], NV, tb)
        K.jadi(); return b
    def lapis(s, asli):
        if s.b:
            x, y, rx, ry, r = s.b[:5]; m, kulit, med = bentuk_bibir(asli, s.z or elips(x, y, rx, ry, r), s.l); g = lp.gemuk(m, 2); bersih = isi_bintik(asli, g, kulit, 7, kulit); n = lp.gemuk(m, 3)
            def L_(b, mb=False): return b, n | mb | (np.abs(b.astype(int) - asli).max(2) > 0)
            if s.y: s.s = s.y; return asli, dict(diam=L_(s.garis_(bersih, m, med)), antara=L_(*s.kecil(asli, bersih, m, (1 + s.f) / 2, s.d * .45)))
            if s.k: return asli, dict(diam=L_(s.garis_(bersih, m, med)), antara=L_(*s.kecil(asli, bersih, m, .7, 0., False)))
            if s.w: return asli, dict(diam=L_(*s.kecil(asli, bersih, m, s.f, s.d)), antara=L_(*s.kecil(asli, bersih, m, (1 + s.f) / 2, s.d * .45)))
            return asli, dict(diam=L_(s.garis_(bersih, m, med)), antara=L_(*s.kecil(asli, bersih, m, .5, .5)))
        a, b, c, d = s.t; z = [(a[0] - 5, min(a[1], b[1]) - 6), (c[0] + 5, min(c[1], b[1]) - 6), (c[0] + 5, max(c[1], b[1]) + 6), (b[0], max(b[1], a[1], c[1]) + 7), (a[0] - 5, max(a[1], b[1]) + 6)]; m = lp.gemuk(lp.poli(UK, z), 1) | lp.poli(UK, [(a[0] - 3, a[1] - 4), (c[0] + 3, c[1] - 6), (c[0] + 3, c[1] + 5), (b[0], b[1] + d + 5), (a[0] - 3, a[1] + 5)]); return mulut_buka(asli, z, a, b, c, d, Kuas), dict(diam=(asli, m), antara=(mulut_buka(asli, z, a, b, c, d * .55, Kuas), m))
class Lapis:
    """isi satu panel CX: potongan yang bergerak sendiri, mulut, dan zona. potong = [(nama, poligon, dict(dalam, luar, donor, arah, tebal, isi))]"""
    def __init__(s, *potong, mulut=None, ubah=None): s.p, s.m, s.u = potong, mulut, ubah
    def __call__(s, k, L, asli, panel, tepi):
        c = asli.copy(); out = {}
        if s.u: c, tambahan = s.u(asli, panel); out |= tambahan
        sumber = c.copy()
        for nm, q, o in s.p:
            m = (P_(*q) if o.get('garis') else potong(sumber, q, o.get('dalam', 5), o.get('luar', 4))) & panel; g = lp.gemuk(m, o.get('tebal', 3)) & panel
            if not o.get('biar'): donor = panel & ~lp.gemuk(m, 6) & (P_(*o['donor']) if 'donor' in o else lp.gemuk(m, o.get('sekitar', 70))); c = tambal(c, g, donor, o.get('s', 26), dekat=o.get('dekat', 60)) if not o.get('polos') else isi_bintik(c, g, donor, 10, donor)
            b, n = ut.terus(sumber, m, panel, o['arah'], o.get('jauh', 60)) if 'arah' in o else (sumber, m); out[nm] = (b, n)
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
class Tiga2(Tiga):
    """adegan 3D dengan lapisan tambahan yang digambar di sini: plus = [(nama, fungsi -> gambar RGBA 1536x1024)]"""
    def __init__(s, folder, n, lapis, *plus): super().__init__(folder, n, lapis); s.plus = plus
    def __call__(s, k, L, *a):
        out = super().__call__(k, L, *a)
        for nm, f in s.plus: q = f(); ys, xs = np.nonzero(q[..., 3]); r = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1); Image.fromarray(q[r[1]:r[3], r[0]:r[2]]).save(f'{L}/{k}-L-{nm}.png', optimize=True); out[nm] = r
        return out
class Lima(Campur):
    def __init__(s, berkas, cx, tiga=None, adegan=None, khusus=None, luar=(), folder3='', bentuk=None):
        s.F3, s.ad, s.t3 = folder3, adegan or {}, tiga or {}; D = os.path.dirname(os.path.abspath(berkas)); os.makedirs(f'{D}/lapisan', exist_ok=True); kosong = f'{D}/lapisan/kosong.png'; Image.new('RGB', (1536, 1024), (255, 246, 230)).save(kosong); B = {}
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
        al = next(a for a in s.alat.values() if k in a.lama); return [bd(kepala, *lain), *(al.mulut(k, n, [kepala]) if n is not None else [Lp('diam', 0, badan=[kepala], kunci=kt((0, dict(a=1)), (s.A[k] + .2, dict(a=1))))])]
    def gerak_(s, k, nama, *kunci, piv=None, **f):
        """potongan dengan kunci biasa, atau fungsi x=, y=, r=, s=, a= yang dihitung rapat"""
        return Lp(nama, 0, **({'piv': piv} if piv else {}), kunci=kt(*s.kali(k, *kunci)) if kunci else rapat(s.A[k], .06, **f))
SALJU = lambda k=1., arah=1: [J_('debu', n=int(46 * k), x=0, y=100, warna='#fff0e0', a=.9)]
