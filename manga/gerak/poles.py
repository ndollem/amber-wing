#!/usr/bin/env python3
"""Perbaikan gambar di atas lapisan cutscene yang sudah jadi: pita lengan, lambang, jam, kotak penerjemah, bekas tambalan.
  python3 manga/gerak/poles.py manga/fase-2/2.3        (sesudah gerak.py, sebelum ucap.py)
Daftarnya di <misi>/poles.py: POLES = {lapisan: fungsi(a) -> a}, a = gambar RGBA lapisannya, titiknya dalam piksel lapisan itu.
Gambar sebelum dipoles disimpan di <misi>/lapisan-asal/, jadi boleh dijalankan berkali-kali."""
import glob, hashlib, importlib.util, json, os, shutil, sys
import numpy as np
from PIL import Image
A = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{A}/../3d', A]
import cv2
from scipy import ndimage as nd
NV = (22, 20, 46); MERAH = ((92, 18, 40), (216, 48, 52), (248, 112, 88)); AMBER = ((122, 60, 34), (240, 156, 44), (255, 206, 96)); UNGU = ((40, 24, 62), (110, 64, 106), (146, 92, 128))
def poli(a, q): m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.round(np.array(q, float) * 16).astype(np.int32)], 1, shift=4); return m > 0
def tangga(l, w, lo=60., hi=430.):
    """warna bertingkat dari gelap ke terang menurut terang aslinya, jadi lipatan dan bayangan kainnya tetap"""
    t = np.clip((l - lo) / (hi - lo), 0, 1)[..., None]; g, m, c = (np.array(q, float) for q in w); return np.where(t < .5, g + (m - g) * t * 2, m + (c - m) * (t * 2 - 1))
def cat(a, m, w, lo=60., hi=430., tinta=130):
    """bagian m diberi ramp warna w; garis tintanya tidak berubah"""
    f = a[..., :3].astype(float); l = f.sum(2); z = m & (l > tinta) & (a[..., 3] > 0); b = a.copy(); b[z, :3] = np.clip(tangga(l, w, lo, hi), 0, 255).astype(np.uint8)[z]; return b
def garis(a, P, w=NV, t=2., di=None):
    """garis di petak 2x2, hanya di atas gambar yang ada (di = daerahnya)"""
    h, wd = a.shape[:2]; k = 4; m = np.zeros((h // 2 * k + k, wd // 2 * k + k), np.uint8); cv2.polylines(m, [np.round(np.array(P, float) * k / 2 * 8).astype(np.int32)], False, 255, max(1, round(t * k / 2)), cv2.LINE_8, 3); m = cv2.resize(m, (wd // 2 + 1, h // 2 + 1), interpolation=cv2.INTER_AREA) > 100; m = m.repeat(2, 0).repeat(2, 1)[:h, :wd] & (a[..., 3] > 0); m = m & di if di is not None else m; b = a.copy(); b[m, :3] = w; return b
def isi(a, q, w): b = a.copy(); m = poli(a[::2, ::2], [(x / 2, y / 2) for x, y in q]).repeat(2, 0).repeat(2, 1)[:a.shape[0], :a.shape[1]] & (a[..., 3] > 0); c = (np.add(*np.mgrid[0:a.shape[0], 0:a.shape[1]] // 2) % 2)[..., None] * 4; b[m, :3] = np.clip(np.array(w) + c, 0, 255).astype(np.uint8)[m]; return b
def lengkung(P, n=40):
    """titik-titik garis lengkung yang mulus lewat P"""
    from scipy.interpolate import CubicSpline
    P = np.array(P, float); s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; return [tuple(q) for q in CubicSpline(s, P)(np.linspace(0, s[-1], n))]
def salin(a, q, dx, dy, k=1.):
    """daerah q disalin apa adanya dari tempat yang berjarak (dx, dy): bulu lengan, papan dinding. k = gelap terangnya"""
    Y, X = np.nonzero(poli(a, q) & (a[..., 3] > 0)); b = a.copy(); b[Y, X, :3] = np.clip(a[np.clip(Y + dy, 0, a.shape[0] - 1), np.clip(X + dx, 0, a.shape[1] - 1), :3] * k, 0, 255).astype(np.uint8); return b
def tajam(a, P, w=NV, t=2., di=None):
    """garis seperti garis(), tetapi setajam titik gambarnya sendiri, untuk lapisan yang tidak berpetak 2x2"""
    k = 4; m = np.zeros((a.shape[0] * k, a.shape[1] * k), np.uint8); cv2.polylines(m, [np.round(np.array(P, float) * k * 8).astype(np.int32)], False, 255, max(1, round(t * k)), cv2.LINE_8, 3); m = (cv2.resize(m, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_AREA) > 110) & (a[..., 3] > 0); m = m & di if di is not None else m; b = a.copy(); b[m, :3] = w; return b
def bidang(a, q, w): return tubuh(a, poli(a, q) & (a[..., 3] > 0), w)
def pita(a, q, w=MERAH, lo=70., hi=420., tepi=((0, 1), (2, 3)), t=2.2):
    """pita lengan: segi empat q (atas kiri, atas kanan, bawah kanan, bawah kiri; boleh lebih, tepi menunjuk ruas yang jadi garis tepinya)"""
    m = poli(a, q); b = cat(a, m, w, lo, hi)
    for r in tepi: b = garis(b, [q[i] for i in r], t=t)
    return b
def pulas(a, q, dari, benih=5):
    """daerah q diisi kain, kulit, atau dinding yang diambil dari daerah dari (petak 2x2, pola caturnya tetap)"""
    m, s = poli(a, q) & (a[..., 3] > 0), poli(a, dari) & (a[..., 3] > 0); f = a[..., :3].astype(int); dk = np.abs(f - np.median(f[s], 0)).max(2); s &= dk < 24; p = np.add(*np.mgrid[0:a.shape[0], 0:a.shape[1]] // 2) % 2; r = np.random.default_rng(benih).integers(-3, 4, (a.shape[0] // 2 + 1, a.shape[1] // 2 + 1)).repeat(2, 0).repeat(2, 1)[:a.shape[0], :a.shape[1]]; b = a.copy()
    for i in (0, 1): w = np.median(f[s & (p == i)] if (s & (p == i)).any() else f[s], 0); z = m & (p == i); b[z, :3] = np.clip(w + r[..., None], 0, 255).astype(np.uint8)[z]
    return b
def tempel(a, c, x, y, s=1., r=0., balik=False, di=None, cara='atas', petak=2):
    """gambar RGBA c dengan tengahnya di (x, y), diperbesar s dan diputar r derajat, di petak 2x2. cara: atas = di atas gambar yang ada; belakang = hanya di tempat yang masih kosong; bebas = di mana saja"""
    im = Image.fromarray(c); im = im.transpose(Image.FLIP_LEFT_RIGHT) if balik else im; im = im.resize((max(1, round(im.width * s / petak)), max(1, round(im.height * s / petak))), Image.LANCZOS).rotate(-r, resample=Image.BICUBIC, expand=True); q = np.array(im); q = q.repeat(petak, 0).repeat(petak, 1); h, w = q.shape[:2]; x0, y0 = round((x - w / 2) / 2) * 2, round((y - h / 2) / 2) * 2; b = a.copy()
    ys, xs = np.nonzero(q[..., 3] > 128); Y, X = ys + y0, xs + x0; ok = (Y >= 0) & (Y < a.shape[0]) & (X >= 0) & (X < a.shape[1]); ys, xs, Y, X = ys[ok], xs[ok], Y[ok], X[ok]; ada = a[Y, X, 3] > 0; ok = {'atas': ada, 'belakang': ~ada, 'bebas': ada | True}[cara] & (di[Y, X] if di is not None else True); b[Y[ok], X[ok], :3] = q[ys[ok], xs[ok], :3]; b[Y[ok], X[ok], 3] = 255; return b
def buang(a, q): b = a.copy(); b[poli(a, q)] = 0; return b
def lebarkan(a, n): b = np.zeros((a.shape[0], a.shape[1] + 2 * n, 4), np.uint8); b[:, n:-n] = a; return b   # kedua sisi, jadi letak tengahnya tetap
def kanvas(a, px, py): b = np.zeros((a.shape[0] + 2 * py, a.shape[1] + 2 * px, 4), np.uint8); b[py:py + a.shape[0], px:px + a.shape[1]] = a; return b   # letaknya disesuaikan lewat KANVAS di berkas poles.py misi itu
def tubuh(a, m, w): b = a.copy(); c = (np.add(*np.mgrid[0:a.shape[0], 0:a.shape[1]] // 2) % 2)[..., None] * 5; b[m, :3] = np.clip(np.array(w) + c, 0, 255).astype(np.uint8)[m]; b[m, 3] = 255; return b   # daerah m diisi warna w, juga di tempat yang kosong
def ada(a, q): b = a.copy(); b[poli(a, q), 3] = 255; return b
def jembatan(a, q, kiri=False):
    """daerah q diisi sambungan warna dari tepi kiri dan kanannya di baris yang sama: latar kabur, papan lantai"""
    m = poli(a, q) & (a[..., 3] > 0); f = cv2.GaussianBlur(a[..., :3], (0, 0), 1.2).astype(float); b = a.copy(); R = []
    for y in np.nonzero(m.any(1))[0]: x = np.nonzero(m[y])[0]; x0, x1 = max(x[0], 9), min(x[-1], a.shape[1] - 10); R.append((y, x0, x1, f[y, x0 - 8:x0 - 2].mean(0), f[y, x1 + 3:x1 + 9].mean(0)))
    KI, KA = (nd.gaussian_filter1d(np.array([r[i] for r in R]), 5, axis=0) for i in (3, 4))
    for (y, x0, x1, _, _), ki, ka in zip(R, KI, KA):
        ka = ki if kiri else ka; X = np.arange(x0, x1 + 1); w = (X - x0) / max(1, x1 - x0); w = (w * w * (3 - 2 * w))[:, None]; b[y, x0:x1 + 1, :3] = np.clip(ki * (1 - w) + ka * w + ((X // 2 + y // 2) % 2 * 4 - 2)[:, None], 0, 255)
    b[~m] = a[~m]; return b
def hapus(a, q, j=5, kabur=0.):
    """benda kecil di daerah q dihapus: warnanya diteruskan dari sekelilingnya, dengan bintik catur yang sama"""
    m = poli(a, q) & (a[..., 3] > 0); k = a[::2, ::2, :3].copy(); z = m[::2, ::2]; b = cv2.inpaint(k, z.astype(np.uint8) * 255, j, cv2.INPAINT_TELEA); b = cv2.GaussianBlur(b, (0, 0), kabur) if kabur else b; h, w = a.shape[:2]; y, x = np.mgrid[0:b.shape[0], 0:b.shape[1]]; b = np.clip(b.astype(int) + ((x + y) % 2 * 6 - 3)[..., None], 0, 255).repeat(2, 0).repeat(2, 1)[:h, :w]; c = a.copy(); c[m, :3] = b[m]; return c
def lapisan(misi, g): return np.array(Image.open(f'{A}/../{misi}/lapisan/{g}.png').convert('RGBA'))
def potong(a, q): m = poli(a, q); ys, xs = np.nonzero(m); b = a.copy(); b[..., 3] = np.where(m, a[..., 3], 0); return b[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def jalankan(D):
    sp = importlib.util.spec_from_file_location('poles_', f'{D}/poles.py'); M = importlib.util.module_from_spec(sp); M.__dict__.update({k: v for k, v in globals().items() if not k.startswith('__')}); M.D = D; sp.loader.exec_module(M); O = f'{D}/lapisan-asal'; os.makedirs(O, exist_ok=True); cap = lambda f: hashlib.md5(np.array(Image.open(f).convert('RGBA')).tobytes()).hexdigest(); J = json.load(open(f'{O}/cap.json')) if os.path.exists(f'{O}/cap.json') else {}
    for g, fn in M.POLES.items():
        f = f'{D}/lapisan/{g}.png'
        if J.get(g) != cap(f): shutil.copy(f, f'{O}/{g}.png')   # lapisannya baru dibuat lagi oleh gerak.py
        Image.fromarray(fn(np.array(Image.open(f'{O}/{g}.png').convert('RGBA')))).save(f, optimize=True); J[g] = cap(f)
    if getattr(M, 'KANVAS', None):   # lapisan yang diperlebar: tinggi dan porosnya dihitung lagi, jadi gambarnya tetap di tempat yang sama
        for q in sorted(glob.glob(f'{D}/gerak*.json')):
            K = json.load(open(q))
            for l in [l for p in K['panel'] for l in p['isi'] if l.get('g') in M.KANVAS and not l.get('_kanvas')]: px, py = M.KANVAS[l['g']]; w, h = Image.open(f"{O}/{l['g']}.png").size; u = l['tinggi'] / h; pv = l.get('pivot', [.5, .5]); l['tinggi'] = u * (h + 2 * py); l['pivot'] = [round((pv[0] * w + px) / (w + 2 * px), 5), round((pv[1] * h + py) / (h + 2 * py), 5)]; l['_kanvas'] = 1
            json.dump(K, open(q, 'w'), ensure_ascii=False)
    json.dump(J, open(f'{O}/cap.json', 'w'), indent=1); print(os.path.basename(D), 'dipoles:', ' '.join(M.POLES))
if __name__ == '__main__': jalankan(os.path.abspath(sys.argv[1]))
