"""Alat gerak yang dipakai bersama sejak Fase 3: potongan tokoh, api, bunga api, dan gerak yang mengikuti suara. Pakai: from bantu import *"""
import cv2, numpy as np
from PIL import Image
import lapis as lp
from panel import *
from rapi import keras
J = 'jauh'; YY, XX = np.mgrid[0:1024, 0:1536]; BUTIR = (1 + .012 * (((YY // 2 + XX // 2) % 2) * 2 - 1))[..., None]
def BD(garis, poros, *k, **o): return (garis, poros, dict(kunci=kt(*k), **o) if k else o)
def telea(a, m, r=3): return cv2.inpaint(a, m.astype(np.uint8), r, cv2.INPAINT_TELEA)
def ikut_suara(mp3, mulai, lama, ucap, *dasar, y=0., r=0., dt=.1):
    """kunci dasar ditambah gerak yang mengikuti keras suara, hanya selama ucapan tokoh itu (detik panel)"""
    v = keras(mp3); t = np.arange(0, lama + dt, dt); a = np.convolve(np.pad([v[min(len(v) - 1, int((mulai + z) * 20))] for z in t], 1, 'edge'), [.25, .5, .25], 'valid') * np.any([(t >= p) & (t <= q) for p, q in ucap], 0); K = kt(*dasar); T = [q['t'] for q in K]; w = lambda s: np.interp(t, T, [q.get(s, 0) for q in K])
    return [(round(float(q), 2), dict(x=float(i), y=float(j + y * b), r=float(h + r * b), lengkung='lurus')) for q, i, j, h, b in zip(t, w('x'), w('y'), w('r'), a)]
def potong(a, q, dalam=8, luar=5, garis=130):
    """tokoh di dalam garis kasar q, tepinya dicari dari gambarnya (grabCut), lalu garis luar gelapnya diikutkan"""
    p = lp.poli(UK, q); b = lp.gemuk(p, luar); ys, xs = np.nonzero(b); y0, y1, x0, x1 = max(0, ys.min() - 30), min(1024, ys.max() + 30), max(0, xs.min() - 30), min(1536, xs.max() + 30); m = np.where(lp.kurus(p, dalam), 1, np.where(p, 3, np.where(b, 2, 0))).astype(np.uint8)[y0:y1, x0:x1].copy(); cv2.setRNGSeed(1); cv2.grabCut(a[y0:y1, x0:x1][..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); r = np.zeros(UK, bool); r[y0:y1, x0:x1] = (m == 1) | (m == 3)
    r = lp.nd.binary_opening(r, np.ones((3, 3))); r |= lp.gemuk(r, 3) & b & (a.astype(int).sum(2) < garis); lab, _ = lp.nd.label(r); u = np.bincount(lab.ravel()); u[0] = 0; return lp.nd.binary_fill_holes(lab == u.argmax())
def potong_beda(a, c, daerah, ambang=26, kecil=6, isi=True):
    """yang berbeda dari latar terisi c di dalam daerah: tepi, helai rambut, dan tali tipis ikut utuh"""
    m = daerah & (np.abs(a.astype(int) - c.astype(int)).max(2) > ambang); m = lp.nd.binary_closing(m, np.ones((3, 3))) & daerah; m = lp.nd.binary_fill_holes(m) if isi else m; lab, _ = lp.nd.label(m, np.ones((3, 3))); u = np.bincount(lab.ravel()); u[0] = 0; return u[lab] >= kecil
def rendah(a, boleh, s):
    """warna dasar dari pixel boleh saja, melebar bertahap sampai semua lubang terisi"""
    f = a.astype(np.float32); d, w0 = np.zeros_like(f), np.zeros(UK, np.float32); ok = boleh.astype(np.float32)
    for t in (s, s * 3, s * 9, s * 22): b = cv2.GaussianBlur(ok, (0, 0), t); v = cv2.GaussianBlur(f * ok[..., None], (0, 0), t) / np.maximum(b, 1e-6)[..., None]; w = np.clip(b * 7, 0, 1) * (1 - w0); d += v * w[..., None]; w0 += w
    return d / np.maximum(w0, 1e-3)[..., None]
def bintik(a, contoh, blok=12, benih=1):
    """bintik asli dari daerah contoh, disusun acak per blok supaya tidak ada bentuk yang berulang"""
    r = a.astype(np.float32) - rendah(a, contoh, 4); out = np.zeros((*UK, 3), np.float32)
    for blok in (blok, 8, 6, 4, 2):  # contoh yang sempit memakai blok yang lebih kecil
        u = cv2.erode(contoh.astype(np.uint8), np.ones((blok, blok), np.uint8), anchor=(0, 0), borderType=cv2.BORDER_CONSTANT, borderValue=0); u[1024 - blok:] = 0; u[:, 1536 - blok:] = 0; ys, xs = np.nonzero(u); k = (ys % 2 == 0) & (xs % 2 == 0); ys, xs = ys[k], xs[k]
        if len(ys) >= 12:  # hanya blok yang tenang: tepi benda tidak ikut
            e = cv2.boxFilter(np.abs(r).max(2) ** 2, -1, (blok, blok), anchor=(0, 0))[ys, xs]; k = e <= np.quantile(e, .45); ys, xs = ys[k], xs[k]; break
    if not len(ys): return out
    r = np.clip(r, -26, 26)
    g = np.random.default_rng(benih)
    for y in range(0, 1024 - blok, blok):
        for x in range(0, 1536 - blok, blok): i = g.integers(len(ys)); out[y:y + blok, x:x + blok] = r[ys[i]:ys[i] + blok, xs[i]:xs[i] + blok]
    return out
def isi_bintik(a, m, boleh, s=9, contoh=None, benih=1):
    """lubang m diisi warna dasar sekitarnya ditambah bintik asli"""
    boleh = boleh & ~m; c = a.copy(); c[m] = np.clip(rendah(a, boleh, s) + bintik(a, boleh if contoh is None else contoh & ~m, benih=benih), 0, 255)[m]; return c
def isi_miring(a, m, naik, contoh=None):
    """lubang diteruskan dari kiri dan kanannya menurut garis miring (naik = pixel tegak per pixel mendatar), misalnya pita aurora dan punggung gunung"""
    x0 = np.arange(1536); peta = lambda t: (np.broadcast_to(x0.astype(np.float32), UK).copy(), (np.arange(1024)[:, None] + t * naik * (x0 - 768)[None]).astype(np.float32)); b = cv2.remap(a, *peta(1), cv2.INTER_NEAREST).astype(np.float32); q = cv2.remap(m.astype(np.uint8), *peta(1), cv2.INTER_NEAREST) > 0; o = b.copy()
    for y in np.nonzero(q.any(1))[0]:
        xs = np.nonzero(q[y])[0]
        for r in np.split(xs, np.nonzero(np.diff(xs) > 1)[0] + 1):
            ki = b[max(0, y - 1):y + 2, max(0, r[0] - 9):r[0]][~q[max(0, y - 1):y + 2, max(0, r[0] - 9):r[0]]]; ka = b[max(0, y - 1):y + 2, r[-1] + 1:r[-1] + 10][~q[max(0, y - 1):y + 2, r[-1] + 1:r[-1] + 10]]; k = np.median(ki, 0) if len(ki) else np.median(ka, 0); n = np.median(ka, 0) if len(ka) else k; w = np.linspace(0, 1, len(r) + 2)[1:-1, None]; w = w * w * (3 - 2 * w); o[y, r] = k * (1 - w) + n * w
    o = cv2.remap(o, *peta(-1), cv2.INTER_NEAREST); c = a.copy(); c[m] = np.clip(o + (bintik(a, contoh & ~m) if contoh is not None else 0), 0, 255)[m]; return c
def bayangan(L, nama, m, warna, kuat):
    """bayangan lembut berbentuk m, lapisan sendiri"""
    ys, xs = np.nonzero(m); y0, y1, x0, x1 = max(0, ys.min() - 8), min(1024, ys.max() + 9), max(0, xs.min() - 8), min(1536, xs.max() + 9); a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.6)[y0:y1, x0:x1] * kuat; o = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); o[..., :3] = warna; o[..., 3] = a * 255; Image.fromarray(o).save(f'{L}/{nama}.png'); return (int(x0), int(y0), int(x1), int(y1))
def terus(a, m, arah, n=30, semua=0):
    """lapisan diteruskan n pixel ke luar tepinya: 'bawah', 'kiri' (dicerminkan), atau 'kanan'"""
    a, m = a.copy(), m.copy(); ujung = np.nonzero(m.any(1))[0][-1]
    if arah == 'bawah':  # hanya kolom yang terpotong garis panel, kecuali semua = batas y terendahnya
        for x in np.nonzero(m[semua:].any(0) if semua else m[ujung - 3:ujung + 1].any(0))[0]: y = 1023 - m[::-1, x].argmax(); z = min(1024, y + 1 + n); a[y:z, x] = a[max(0, y - 2), x]; m[y:z, x] = True
    else:
        for y in np.nonzero(m.any(1))[0]:
            x = m[y].argmax() if arah == 'kiri' else 1535 - m[y, ::-1].argmax(); i = np.arange(1, n + 1); s, t = (x + 3 + i, x + 2 - i) if arah == 'kiri' else (x - 3 - i, x - 2 + i); k = (t >= 0) & (t < 1536); a[y, t[k]] = a[y, s[k].clip(0, 1535)]; m[y, t[k]] = True
    return a, m
def salin(c, m, geser):
    o = c.copy(); sisa = m.copy()
    for dx, dy in geser: ys, xs = np.nonzero(sisa); y, x = (ys + dy).clip(0, 1023), (xs + dx).clip(0, 1535); ok = ~m[y, x]; o[ys[ok], xs[ok]] = c[y[ok], x[ok]]; sisa[ys[ok], xs[ok]] = False
    return telea(o, sisa) if sisa.any() else o
def simpan_besar(L, nama, o, kotak): Image.fromarray(o).save(f'{L}/{nama}.png'); return kotak
def nyala(k, L, asli, nama, kotak, tinggi=1., n=5, topeng=None):
    """n gambar api: tiap baris digeser makin besar ke ujung lidahnya, dasarnya diam"""
    x0, y0, x1, y1 = kotak; h, w = y1 - y0, x1 - x0; y, x = np.mgrid[0:h, 0:w].astype(np.float32); u = 1 - y / h; tepi = np.clip(np.minimum(x, w - 1 - x) / 8, 0, 1) * np.clip(y / 8, 0, 1); out = {}
    for i in range(n):
        f = 2 * np.pi * i / n; dx = tinggi * tepi * u * (5 * np.sin(y / 11 + f) + 2.5 * np.sin(x / 9 - 2 * f)); dy = tinggi * tepi * u * 6 * np.sin(x / 13 + f); q = cv2.remap(asli[y0:y1, x0:x1], x + dx, y + dy, cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE)
        if topeng is not None: t = cv2.remap(topeng[y0:y1, x0:x1].astype(np.uint8), x + dx, y + dy, cv2.INTER_NEAREST); q = np.dstack([q, t * 255])
        Image.fromarray(q).save(f'{L}/{k}-L-{nama}{i}.png'); out[f'{nama}{i}'] = kotak
    return out
def NY(nama, lama, dt=.12, n=5):
    """api yang berganti gambar terus; gambar pertama selalu di bawah supaya tidak ada kedipan kosong"""
    out = [Lp(f'{nama}0', 0)]
    for i in range(1, n):
        K = [(0, dict(a=0))]; t = i * dt
        while t < lama: K += [(round(t - .005, 3), dict(a=0, lengkung='lurus')), (round(t, 3), dict(a=1, lengkung='lurus')), (round(t + dt, 3), dict(a=1, lengkung='lurus')), (round(t + dt + .005, 3), dict(a=0, lengkung='lurus'))]; t += n * dt
        out.append(Lp(f'{nama}{i}', 0, kunci=kt(*K)))
    return out
def NAIK(lama, awal=0., putaran=2.4, tinggi=90, x=8):
    """bunga api yang naik dan padam, berulang"""
    K = [(0, dict(a=0, x=0, y=30))]; t = awal
    while t < lama: K += [(round(t + .01, 2), dict(a=0, x=0, y=34, lengkung='lurus')), (round(t + .4, 2), dict(a=1, x=x * .3, y=14, lengkung='lurus')), (round(t + putaran * .7, 2), dict(a=.9, x=x, y=34 - tinggi * .75, lengkung='lurus')), (round(t + putaran, 2), dict(a=0, x=x * .6, y=34 - tinggi, lengkung='lurus'))]; t += putaran + .02
    return kt(*K)
CH = lambda x, y, jari, kuat, tempo=.4, denyut=.4, warna='#ffc65a', **o: J_('cahaya', x=x - 768, y=y - 512, jari=jari, kuat=kuat, denyut=denyut, tempo=tempo, warna=warna, **o)
def dasar(k, L, c, panel, **t): return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), **{n: simpan(L, f'{k}-L-{n}', a, m) for n, (a, m) in t.items()}}
AYUN = lambda lama, r, putaran=2.6, fase=0: kt(*[(round(t, 2), dict(r=float(r * np.sin(2 * np.pi * t / putaran + fase)))) for t in np.arange(0, lama + .3, putaran / 4)])
def bentuk_mulut(mp3, mulai, lama, awal, akhir, diam=.10, tahan=.17):
    """kunci a untuk tiga bentuk mulut: [tertutup, setengah, terbuka], menurut keras suara di antara awal dan akhir (detik cutscene). Tiap bentuk bertahan paling sedikit `tahan` detik,
    mulut menutup hanya di jeda suara, dan bentuknya berganti langsung tanpa memudar"""
    v = keras(mp3); dt = .05; T = np.arange(0, lama + dt, dt); s = np.array([v[min(len(v) - 1, int(round((mulai + t) * 20)))] for t in T]); ada = (T >= awal - mulai - .03) & (T < akhir - mulai); bunyi = s[ada & (s > diam)]; batas = np.median(bunyi) if len(bunyi) else 1; mau = np.where(~ada, 0, np.where(s <= diam, 0, np.where(s > batas, 2, 1)))
    lab, n = lp.nd.label(ada & (mau == 0))
    for i in range(1, n + 1):
        w = np.nonzero(lab == i)[0]
        if len(w) * dt < tahan - .01 and T[w[-1]] < akhir - mulai - .1: mau[w] = 1  # jeda yang terlalu pendek: mulutnya cukup setengah
    out, kini, sejak = [[(0, dict(a=int(mau[0] == b)))] for b in range(3)], mau[0], 0.
    for t, m in zip(T, mau):
        if m != kini and (t - sejak >= tahan - .01 or not (awal - mulai - .03 <= t < akhir - mulai)):
            for b in range(3):
                if (kini == b) != (m == b): out[b] += [(round(float(t) - .002, 3), dict(a=int(kini == b), lengkung='lurus')), (round(float(t), 3), dict(a=int(m == b), lengkung='lurus'))]
            kini, sejak = m, t
    return [kt(*o, (lama + .2, dict(a=int(kini == b), lengkung='lurus'))) for b, o in enumerate(out)]
