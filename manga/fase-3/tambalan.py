"""Dua panel pengganti dari CX (manga/fase-3/tambalan-fase-3.png, tidak diubah): Mayor Wulan di mejanya (3.0, halaman surat panel 1) dan lima jet di geladak (3.0 dan 3.1, halaman kapten panel 1).
Lapisan geraknya memakai resolusi asli gambar CX, lebih rapat dari halamannya. Halamannya sendiri memakai salinan yang diperkecil. Titik di berkas ini dalam pixel gambar CX, kecuali disebut lain.
Pakai: surat_ke_halaman(a), jet_ke_halaman(a), KHUSUS_S1, KHUSUS_K1, S(q) dan K(q) dari titik CX ke titik halaman, dan rapatkan(out) sesudah susun()."""
import functools, os, sys
import cv2, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../gerak')
import lapis as lp
NAVY = (20, 20, 44); SS, SK = 2 / 3, 13 / 25; XS, YS, XK, YK = 207, 18, 2, 382; TB = 523 - YK  # TB = langit yang ditambahkan di atas
S = lambda *q: [(20 + (x - XS) * SS, 20 + (y - YS) * SS) for x, y in q]
K = lambda *q: [(25 + (x - XK) * SK, 25 + (y - YK) * SK) for x, y in q]
KOTAK_S, KOTAK_K = (20, 20, 660, 340), (25, 25, 857, 350)
def asli_(): return np.array(Image.open(f'{D}/tambalan-fase-3.png').convert('RGB'))
def poli(uk, *q): return lp.poli(uk, *q)
def dasar_(a, boleh, s):
    f, ok = a.astype(np.float32), boleh.astype(np.float32); d, w0 = np.zeros_like(f), np.zeros(a.shape[:2], np.float32)
    for t in (s, s * 3, s * 9, s * 22): b = cv2.GaussianBlur(ok, (0, 0), t); v = cv2.GaussianBlur(f * ok[..., None], (0, 0), t) / np.maximum(b, 1e-6)[..., None]; w = np.clip(b * 7, 0, 1) * (1 - w0); d += v * w[..., None]; w0 += w
    return d / np.maximum(w0, 1e-3)[..., None]
def isi(a, m, boleh, s=9, benih=1):
    """lubang m diisi warna sekitarnya ditambah bintik asli yang diacak per blok 8 pixel"""
    boleh = boleh & ~m; d = dasar_(a, boleh, s); r = np.clip(a - dasar_(a, boleh, 4), -30, 30); u = cv2.erode(boleh.astype(np.uint8), np.ones((8, 8), np.uint8), anchor=(0, 0), borderType=cv2.BORDER_CONSTANT, borderValue=0); ys, xs = np.nonzero(u); g = np.random.default_rng(benih); o = np.zeros_like(d)
    if len(ys):
        for y in range(0, a.shape[0] - 8, 8):
            for x in range(0, a.shape[1] - 8, 8): i = g.integers(len(ys)); o[y:y + 8, x:x + 8] = r[ys[i]:ys[i] + 8, xs[i]:xs[i] + 8]
    c = a.copy(); c[m] = np.clip(d + o, 0, 255)[m]; return c
def garis(a, q, w, t): cv2.polylines(a, [np.round(np.array(q, float) * 8).astype(np.int32)], False, w, t, cv2.LINE_8, 3)
# ---------- lima jet ----------
@functools.lru_cache(None)
def jet():
    """panel lima jet, 1600 x 625. Jetnya parkir di geladak Meridian, jadi lambung Meridian di kirinya menjadi langit dan laut lagi dan tinggal menaranya; langitnya ditambah ke atas dan sedikit ke kanan supaya kelima jet muat di bentuk panelnya"""
    a = asli_(); uk = a.shape[:2]; yy, xx = np.mgrid[0:uk[0], 0:uk[1]]
    lambung = poli(uk, [(548, 716), (584, 682), (594, 690), (570, 716)], [(540, 736), (582, 692), (574, 682), (600, 678), (678, 675), (710, 636), (752, 636), (752, 645), (778, 645), (802, 623), (843, 623), (842, 641), (858, 641), (872, 620), (915, 620), (908, 650), (1060, 650), (1060, 642), (1070, 638), (1082, 638), (1092, 646), (1096, 640), (1118, 640), (1112, 624), (1118, 613), (1131, 608), (1146, 613), (1152, 626), (1148, 639), (1180, 645), (1181, 655), (1194, 657), (1194, 736)])
    jet_ = poli(uk, [(578, 702), (606, 702), (620, 732), (720, 736), (576, 740)], [(536, 729), (712, 729), (712, 745), (536, 745)], [(748, 713), (774, 713), (800, 740), (770, 745)], [(816, 712), (840, 712), (864, 745), (816, 745)], [(1018, 711), (1048, 711), (1072, 745), (1032, 745)], [(1184, 724), (1204, 720), (1204, 745), (1184, 745)])
    buang = lp.gemuk(lambung, 4) & ~lp.gemuk(jet_, 1) & (xx < 1193) & (yy < 736) & ~((xx > 1168) & (yy < 649)); u = (xx - 530) % 500; sumber = a[yy, np.where(u < 250, 530 - u, u + 30)].astype(np.float32); cincin = lp.gemuk(buang, 22) & ~lp.gemuk(buang, 2) & (yy < 686) & (xx > 548) & (xx < 1170); selisih = a - sumber; selisih = dasar_(np.clip(selisih, -40, 40), cincin, 14); q = buang & (yy < 687); a[q] = np.clip(sumber + selisih, 0, 255)[q]; ys, xs = np.nonzero(buang & (yy >= 687)); a[ys, xs] = a[ys, np.where(ys < 727, 290 + np.abs((xs - 290) % 280 - 140), 366 + np.abs((xs - 366) % 132 - 66))]
    garis(a, [(1194, 652), (1194, 722)], NAVY, 3); garis(a, [(1172, 632), (1172, 641), (1182, 646), (1194, 648)], NAVY, 2)
    # langit tambahan: gugus awan dari langit yang bersih, disambung di garis yang selisihnya paling kecil
    lebar = 1602; SB = 19; o = np.zeros((625, lebar, 3), np.float32); o[TB:TB + 484, 17:1518] = a[523:1007, 17:1518]; o[TB + 484:] = o[TB + 483]; o[TB:, :17] = o[TB:, 17:18]; kol = 236 + np.abs((np.arange(lebar) + 170) % 900 - 450); warna = np.median(a[523:687, 480:1030].astype(np.float32), 1); warna = cv2.GaussianBlur(warna[:, None], (1, 21), 5)[:, 0]; naik = (warna[0] - warna[40]) / 40
    s = np.stack([a[524 + i, kol].astype(np.float32) - warna[1 + i] + (warna[0] + naik * .3 * (TB - i) if i < TB else warna[i - TB]) for i in range(TB + SB)]); beda = cv2.GaussianBlur(np.abs(s[TB:] - o[TB:TB + SB]).sum(2), (5, 5), 0); menara = (np.arange(lebar) > 1392) & (np.arange(lebar) < 1438); beda[1:, menara] += 9e3; biaya = beda.copy()
    for x in range(1, lebar): p = np.pad(biaya[:, x - 1], 2, constant_values=9e9); biaya[:, x] += np.min([p[i:i + SB] for i in range(5)], 0)
    t = int(biaya[:, -1].argmin())
    for x in range(lebar - 1, -1, -1):
        o[:TB + t, x] = s[:TB + t, x]
        if x: q = range(max(0, t - 2), min(SB, t + 3)); t = min(q, key=lambda i: biaya[i, x - 1])
    A = TB + 80; o[:A, 1517:] = o[:A, 1516 - np.arange(lebar - 1517)]; o[A:, 1517:] = o[A:, 1516:1517]; o = np.clip(o, 0, 255).astype(np.uint8); garis(o, [(1416, TB - 16), (1416, TB + 6)], (44, 30, 50), 2); return o[:, XK:XK + 1600].copy()
# ---------- Mayor Wulan ----------
JENDELA = [(200, 112), (214, 107), (232, 92), (262, 54), (276, 36), (286, 36), (296, 78), (308, 108), (322, 132), (340, 150), (338, 185), (334, 210), (328, 245), (322, 285), (316, 312), (311, 335), (305, 362), (302, 372), (200, 372)]
LENTERA = [(988, 14), (997, 14), (997, 24), (1005, 31), (1005, 40), (1014, 48), (1014, 57), (1019, 58), (1021, 66), (1027, 73), (1027, 84), (1024, 87), (1025, 100), (1031, 116), (1031, 132), (1023, 141), (1031, 154), (1031, 163), (1018, 169), (1012, 172), (978, 172), (964, 167), (959, 162), (959, 152), (965, 143), (956, 138), (953, 128), (953, 116), (957, 100), (959, 90), (959, 72), (964, 66), (964, 60), (969, 56), (970, 46), (978, 40), (979, 32), (988, 24)]
TANGAN = [(630, 158), (634, 151), (642, 151), (647, 160), (661, 184), (673, 196), (675, 210), (679, 226), (674, 229), (668, 220), (665, 217), (661, 229), (654, 231), (615, 230), (611, 220), (613, 209), (622, 199), (631, 186), (641, 180), (650, 182), (634, 166)]
BOLA = [(1013, 352), (1018, 340), (1030, 334), (1040, 329), (1052, 332), (1060, 342), (1070, 354), (1062, 366), (1060, 378), (1048, 385), (1034, 382), (1018, 374), (1013, 364)]
BOLA2 = [(877, 452), (883, 436), (890, 425), (906, 422), (922, 429), (935, 431), (938, 448), (935, 463), (920, 471), (900, 471), (883, 469)]
@functools.lru_cache(None)
def surat():
    """lapisan panel Wulan pada ukuran gambar CX: latar bersih, lima gambar hujan, tangan berpena, lentera, bola kertas, dan sepotong meja di depan bolanya"""
    a = asli_(); uk = a.shape[:2]; yy, xx = np.mgrid[0:uk[0], 0:uk[1]]; f = a.astype(int); m = {n: poli(uk, q) for n, q in (('lentera', LENTERA), ('tangan', TANGAN), ('bola', BOLA), ('bola2', BOLA2))}; dalam = (yy > 17) & (yy < 496) & (xx > 16) & (xx < 1520); c = a.copy()
    g = (lp.gemuk(m['bola'], 4) | poli(uk, [(1032, 254), (1060, 254), (1060, 336), (1032, 336)])) & dalam; w = poli(uk, [(1014, 262), (1100, 262), (1100, 405), (1014, 405)]) & ~g; c = isi(c, g, w, 14)
    for bawah, w in ((yy < 432, poli(uk, [(850, 400), (960, 400), (960, 431), (850, 431)])), (yy >= 432, poli(uk, [(938, 434), (962, 434), (962, 468), (938, 468)], [(850, 434), (874, 434), (874, 466), (850, 466)]))): g = lp.gemuk(m['bola2'], 2) & bawah; c = isi(c, g, w & ~lp.gemuk(m['bola2'], 3) & (f.sum(2) < 420), 8)
    g = lp.gemuk(m['lentera'], 2) & dalam; w = lp.gemuk(m['lentera'], 26) & ~lp.gemuk(m['lentera'], 4) & dalam & (f.sum(2) > 330); c = isi(c, g, w, 12); g = lp.gemuk(m['tangan'], 2); c[g] = cv2.inpaint(a, g.astype(np.uint8), 5, cv2.INPAINT_TELEA)[g]
    jen = poli(uk, JENDELA); kosong = c.copy(); kosong[jen] = cv2.medianBlur(a, 17)[jen]; c = kosong; r = np.random.default_rng(12); y0, H = 34, 340; titis = [(int(r.integers(100, 171)) * 2, int(r.integers(0, H // 2)) * 2, int(r.integers(6, 24)) * 2, int(r.choice(3, p=[.3, .4, .3]))) for _ in range(120)]; T = np.array([(238, 226, 236), (170, 160, 190), (112, 104, 142)]); hujan = []
    for i in range(5):
        o = kosong.copy()
        for x, y, l, n in titis:
            for k in range(0, l, 2):
                q = y0 + (y + k + i * H // 5) % H
                if q < 372: v = T[n] * (1 if (k // 2) % 5 else .82); o[q:q + 2, x:x + 2] = v if q < 296 else v * .5 + kosong[q, x] * .3
        hujan.append(np.where(jen[..., None], o, c))
    return dict(latar=(c, dalam), meja=(c, (yy >= 172) & (yy < 262) & (xx >= 818) & (xx < 908)), tangan=(a, m['tangan']), lentera=(a, m['lentera']), bola=(a, m['bola']), bola2=(a, m['bola2']), **{f'hujan{i}': (h, jen) for i, h in enumerate(hujan)})
def tulis(L, k, n, a, m, x0, y0, w, h):
    o = np.dstack([a, m.astype(np.uint8) * 255])[y0:y0 + h, x0:x0 + w]
    if o.shape[:2] != (h, w): o = np.pad(o, ((0, h - o.shape[0]), (0, w - o.shape[1]), (0, 0)), 'edge')
    Image.fromarray(o).save(f'{L}/{k}-L-{n}.png')
def KHUSUS_S1(k, L, asli, panel, tepi):
    for n, (a, m) in surat().items():
        if n == 'latar': a = a.copy(); a[493:499] = a[492]; m = np.ones_like(m)
        tulis(L, k, n, a, m, XS, YS, 960, 480)
    return {n: KOTAK_S for n in surat()}
def KHUSUS_K1(k, L, asli, panel, tepi): Image.fromarray(jet()).save(f'{L}/{k}-L-latar.png'); return dict(latar=KOTAK_K)
# ---------- halaman ----------
def tempel(a, b, kotak, q):
    x0, y0, x1, y1 = kotak; kecil = cv2.resize(b, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA); m = lp.poli(a.shape[:2], q)[y0:y1, x0:x1]; a[y0:y1, x0:x1][m] = kecil[m]; return a
def surat_ke_halaman(a):
    a_, q_ = asli_(), surat(); c = q_['latar'][0].copy(); c[poli(c.shape[:2], JENDELA)] = a_[poli(c.shape[:2], JENDELA)]
    for n in ('tangan', 'lentera', 'bola2'): c[q_[n][1]] = a_[q_[n][1]]
    c[493:499] = c[492]; return tempel(a, c[YS:YS + 480, XS:XS + 960], KOTAK_S, [(22, 20), (653, 20), (558, 331), (22, 338)])
def jet_ke_halaman(a): return tempel(a, jet(), KOTAK_K, [(30, 26), (846, 26), (774, 346), (30, 346)])
def rapatkan(out):
    """shader menghitung gelombang dan geseran badan dalam pixel lapisan, jadi angkanya mengikuti kerapatan lapisan itu"""
    for x in out:
        for l in x['isi']:
            r = {'S1-L-': 1 / SS, 'K1-L-': 1 / SK}.get(str(l.get('g'))[:5])
            if not r or 'peta' not in l: continue
            l['alun'] = {**l['alun'], **{n: l['alun'][n] * r for n in ('kuat', 'panjang') if n in l['alun']}}
            for b in l.get('badan', ()): b['titik'] = [v * r for v in b['titik']]; b.update({'gemetar': b['gemetar'] * r} if 'gemetar' in b else {}); [q.update({n: q[n] * r for n in ('x', 'y') if n in q}) for q in b.get('kunci', ())]
    return out
