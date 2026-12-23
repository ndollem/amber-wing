#!/usr/bin/env python3
"""Usulan logo Amber Wing, digambar langsung di kisi pixel. Pakai: python3 manga/logo/logo.py [folder-keluaran]
Tiap usulan: logo utuh, lambang 48 x 48, dan versi satu warna. Satu pixel di sini = satu kotak di logo."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw

W_ = dict(terang='#fff3c9', kuning='#ffd766', amber='#ffb03a', jingga='#e8842a', tembaga='#a94f1c', karamel='#6b2d17', malam='#14122a', ungu='#33264f', krem='#f6e7cb', putih='#f4f0f2', abu='#bcb5c9', kelabu='#7f7996', merah='#d9363e')
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
C = {k: rgb(v) for k, v in W_.items()}

def poli(uk, *daftar, lubang=()):
    a = Image.new('L', uk); d = ImageDraw.Draw(a)
    for p in daftar: d.polygon([tuple(q) for q in p], fill=255)
    for p in lubang: d.polygon([tuple(q) for q in p], fill=0)
    return np.array(a) > 0

def tebal(m, n=1, diag=True):
    for _ in range(n):
        p = np.pad(m, 1); r = p.copy()
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if diag or dx * dy == 0: r |= np.roll(np.roll(p, dy, 0), dx, 1)
        m = r[1:-1, 1:-1]
    return m

def garis(m, bawah=1):
    """garis tepi 2 pixel yang celah sempitnya tertutup, supaya latar tidak mengintip di antara huruf"""
    t = np.pad(tebal(m, 2) | geser(tebal(m, 2), 0, bawah), 12); t = ~tebal(~tebal(t, 3), 3); t[:4] = t[-4:] = False; t[:, :4] = t[:, -4:] = False; g = Image.fromarray((t * 255).astype('uint8')).copy(); ImageDraw.floodfill(g, (0, 0), 128); return (np.array(g) != 128)[12:-12, 12:-12]  # lubang yang terkurung ikut terisi

geser = lambda m, dx, dy: np.pad(m, ((8, 8), (8, 8)))[8 - dy:8 - dy + m.shape[0], 8 - dx:8 - dx + m.shape[1]]
class Kanvas:
    def __init__(s, w, h): s.a = np.zeros((h, w, 4), 'uint8'); s.uk = (w, h)
    def cat(s, m, w): s.a[m] = (*(C[w] if isinstance(w, str) else w), 255)
    def gambar(s): return Image.fromarray(s.a)

def lapis(k, m, pita, y0, y1, atas='terang', bawah=None):
    """isi bentuk dengan pita warna mendatar bertepi dither, lalu garis terang di sisi atas dan gelap di sisi bawah"""
    H, W = m.shape; y, x = np.mgrid[0:H, 0:W]; u = np.clip((y - y0) / max(1, y1 - y0), 0, .999) * len(pita); i = u.astype(int); f = u - i
    i = np.where((f > .72) & ((x + y) % 2 == 0), np.minimum(i + 1, len(pita) - 1), i)
    for n, w in enumerate(pita): k.cat(m & (i == n), w)
    if bawah: k.cat(m & ~geser(m, 0, -1), bawah)
    if atas: k.cat(m & ~geser(m, 0, 1), atas)

# ---------- huruf ----------
def huruf_blok(c, h=24, s=7, lebar=None):
    """1: balok tebal bersudut potong, seperti bongkahan"""
    q = 3; w = lebar or {'I': 9, 'M': 27, 'W': 27}.get(c, 20); U = (w, h); R = lambda x0, y0, x1, y1: [(x0, y0), (x1 - 1, y0), (x1 - 1, y1 - 1), (x0, y1 - 1)]
    kotak = [(q, 0), (w - 1 - q, 0), (w - 1, q), (w - 1, h - 1 - q), (w - 1 - q, h - 1), (q, h - 1), (0, h - 1 - q), (0, q)]
    if c == 'A': a = poli(U, [(q + 1, 0), (w - 2 - q, 0), (w - 1, q + 2), (w - 1, h - 1), (0, h - 1), (0, q + 2)], lubang=[R(s, 6, w - s, 11), R(s, 17, w - s, h)])
    elif c == 'M': a = poli(U, [(0, 0), (s, 0), (w // 2, 9), (w - 1 - s, 0), (w - 1, 0), (w - 1, h - 1), (0, h - 1)], lubang=[[(s, 11), (w // 2 - 3, 18), (w // 2 - 3, h), (s, h)], [(w - 1 - s, 11), (w // 2 + 3, 18), (w // 2 + 3, h), (w - 1 - s, h)]])
    elif c == 'W': a = huruf_blok('M', h, s, w)[::-1]
    elif c == 'B': a = poli(U, [(0, 0), (w - 4, 0), (w - 1, 3), (w - 1, 9), (w - 3, 11), (w - 1, 13), (w - 1, h - 4), (w - 4, h - 1), (0, h - 1)], lubang=[R(s, 6, w - s, 9), R(s, 14, w - s, 18)])
    elif c == 'E': a = poli(U, R(0, 0, w - 1, h), lubang=[R(s, 6, w, 9), R(s, 15, w, 18)]); a[:, w - 4:] &= ~((np.arange(h) > 8) & (np.arange(h) < 15))[:, None]
    elif c == 'R': a = poli(U, [(0, 0), (w - 4, 0), (w - 1, 3), (w - 1, 11), (w - 4, 14), (w - 1, h - 1), (w - 9, h - 1), (w - 12, 15), (s, 15), (s, h - 1), (0, h - 1)], lubang=[R(s, 6, w - s, 10)]); a[15:, :s] = True; a[16:, s:w - 12] = False
    elif c == 'I': a = poli(U, R(1, 0, w - 1, h))
    elif c == 'N': a = poli(U, [(0, 0), (s, 0), (w - 1 - s, 11), (w - 1 - s, 0), (w - 1, 0), (w - 1, h - 1), (w - 1 - s, h - 1), (s, 12), (s, h - 1), (0, h - 1)])
    elif c == 'G': a = poli(U, kotak, lubang=[R(s, 6, w - s, 18), R(w - s, 7, w, 10)]); a[10:18, 11:w - s] = False; a[10:15, 11:] = True; a[15:h - q, w - s:] = True
    return a

def huruf_lebar(c, h=15, s=3):
    """2: lebar dan ramping, dengan celah seperti cincin yang belum tertutup"""
    w = {'I': 3, 'M': 19, 'W': 21}.get(c, 16); a = np.zeros((h, w), bool); g = 4
    def kiri(): a[:, :s] = True
    def bar(y, x0=0, x1=None): a[y:y + s, x0:x1] = True
    if c == 'A': a = poli((17, h), [(7, 0), (9, 0), (16, h - 1), (13, h - 1), (8, 5), (3, h - 1), (0, h - 1)]); a[10:12, 7:10] = True
    elif c == 'M': kiri(); a[:, -s:] = True; [a.__setitem__((slice(i, i + 4), [i + 2, w - 3 - i]), True) for i in range(0, 8)]
    elif c == 'W': a = poli((w, h), [(0, 0), (3, 0), (6, 9), (9, 2), (11, 2), (14, 9), (17, 0), (20, 0), (15, h - 1), (13, h - 1), (10, 7), (7, h - 1), (5, h - 1)])
    elif c == 'B': a[:, :s] = True; bar(0, 0, w - 2); bar(6, g + 1, w - 2); bar(h - s, 0, w - 2); a[2:7, -s:] = True; a[8:h - 2, -s:] = True
    elif c == 'E': kiri(); bar(0); bar(6, g + 1, w - 3); bar(h - s)
    elif c == 'R': kiri(); bar(0, 0, w - 2); bar(6, g + 1, w - 2); a[2:7, -s:] = True; [a.__setitem__((8 + i, slice(8 + i, 12 + i)), True) for i in range(h - 8) if 12 + i <= w + 3]
    elif c == 'I': a[:] = True
    elif c == 'N': kiri(); a[:, -s:] = True; [a.__setitem__((i, slice(min(i + 1, w - 4), min(i + 5, w))), True) for i in range(h)]
    elif c == 'G': bar(0, 2); bar(h - s, 2, w - 2); a[2:h - 2, :s] = True; a[8:h - 2, -s:] = True; bar(7, 9)
    return a

def huruf_sayap(c, w=26, h=26, s=6):
    """3: semua huruf selebar sama supaya M tepat di atas W, dengan ujung runcing seperti sayap"""
    U = (w, h); e = w - 1; b = h - 1; t = w // 2
    if c == 'M': return poli(U, [(0, b), (0, 0), (5, 0), (t - 1, 12), (t, 12), (e - 5, 0), (e, 0), (e, b), (e - s, b), (e - s, 11), (t, 22), (t - 1, 22), (s, 11), (s, b)])
    if c == 'W': return huruf_sayap('M', w, h, s)[::-1]
    if c == 'A': return poli(U, [(0, b), (t - 4, 0), (t + 3, 0), (e, b), (e - 7, b), (e - 9, 19), (9, 19), (7, b)], lubang=[[(11, 14), (t - 1, 7), (t, 7), (e - 11, 14)]])
    if c == 'B': return poli(U, [(0, 0), (e - 6, 0), (e - 1, 5), (e - 1, 9), (e - 4, 12), (e, 16), (e, 20), (e - 5, b), (0, b)], lubang=[[(s, 5), (e - 8, 5), (e - 7, 7), (e - 8, 9), (s, 9)], [(s, 15), (e - 7, 15), (e - 6, 18), (e - 8, 20), (s, 20)]])
    if c == 'E': return poli(U, [(0, 0), (e, 0), (e - 4, 5), (s, 5), (s, 10), (e - 5, 10), (e - 9, 15), (s, 15), (s, 20), (e, 20), (e - 4, b), (0, b)])
    if c == 'R': return poli(U, [(0, 0), (e - 6, 0), (e - 1, 5), (e - 1, 11), (e - 6, 16), (e, b), (e - 8, b), (t - 1, 16), (s, 16), (s, b), (0, b)], lubang=[[(s, 5), (e - 8, 5), (e - 6, 7), (e - 8, 11), (s, 11)]])
    if c == 'I': return poli(U, [(3, 0), (e - 3, 0), (e - 6, 5), (t + 3, 5), (t + 3, 20), (e - 3, 20), (e - 6, b), (3, b), (6, 20), (t - 4, 20), (t - 4, 5), (6, 5)])
    if c == 'N': return poli(U, [(0, 0), (6, 0), (e - s, 15), (e - s, 0), (e, 0), (e, b), (e - 5, b), (s, 10), (s, b), (0, b)])
    if c == 'G': return poli(U, [(5, 0), (e, 0), (e - 4, 5), (8, 5), (s, 7), (s, 18), (8, 20), (e - s, 20), (e - s, 15), (t, 15), (t + 4, 10), (e, 10), (e, b), (5, b), (0, 20), (0, 5)])

def tulis(kata, f, jarak):
    g = [f(c) for c in kata]; H = g[0].shape[0]; W = sum(x.shape[1] for x in g) + jarak * (len(g) - 1); m = np.zeros((H, W), bool); x = 0
    for q in g: m[:, x:x + q.shape[1]] |= q; x += q.shape[1] + jarak
    return m

def tempel(besar, m, x, y): b = np.zeros(besar, bool); b[y:y + m.shape[0], x:x + m.shape[1]] = m; return b

# ---------- jet ----------
def jet_atas(s=1.0, cx=24, cy=24, uk=(48, 48)):
    """jet bersirip kembar dilihat dari atas, hidung ke atas. Kembalikan badan dan kanopi"""
    kanan = [(0, -15), (1, -14), (2, -9), (3, -5), (14, 5), (14, 7), (4, 5), (4, 8), (9, 12), (9, 13), (3, 12), (3, 14), (0, 14)]
    T = lambda p: [(round(cx + x * s), round(cy + y * s)) for x, y in p]; kiri = [(-x, y) for x, y in kanan]
    return poli(uk, T(kanan), T(kiri)), poli(uk, T([(0, -10), (1, -8), (1, -4), (0, -2), (-1, -4), (-1, -8)]))

# ---------- usulan 1: jet di dalam damar ----------
def lambang1(satu=False):
    k = Kanvas(48, 48); y, x = np.mgrid[0:48, 0:48]
    tetes = poli((48, 48), [(25, 1), (28, 5), (33, 11), (39, 18), (43, 25), (44, 32), (42, 38), (37, 43), (30, 46), (19, 46), (11, 43), (6, 38), (4, 31), (5, 24), (10, 17), (16, 11), (21, 5), (23, 1)])
    dalam = tetes & geser(tetes, 1, 1) & geser(tetes, -1, -1) & geser(tetes, 1, -1) & geser(tetes, -1, 1); j, kan = jet_atas(1, 24, 29)
    if satu: k.a[tetes & ~tebal(j, 0)] = (255, 255, 255, 255); k.a[kan] = (255, 255, 255, 255); return k
    k.cat(tetes, 'malam'); d = np.hypot((x - 24) * 1.0, (y - 30) * .9)
    c = (x + y) % 2 == 0
    for r, w in ((99, 'tembaga'), (22, 'jingga'), (18, 'amber'), (12, 'kuning')): k.cat(dalam & (d < r - c * 1.6), w)
    kilap = poli((48, 48), [(22, 7), (17, 13), (11, 20), (8, 26), (8, 31), (10, 31), (11, 25), (15, 18), (20, 12), (23, 8)]); k.cat(kilap & dalam, 'terang')
    for px, py in ((36, 37), (37, 38), (12, 38), (34, 20), (35, 20)): k.a[py, px] = (*C['terang'], 255)
    k.cat(j, 'karamel'); k.cat(j & ~geser(j, 0, 1), 'malam'); k.cat(kan, 'terang'); return k

def logo1(satu=False):
    a, w = tulis('AMBER', huruf_blok, 3), tulis('WING', lambda c: huruf_blok(c, 24, 7 if c != 'I' else 9, {'W': 35, 'I': 13, 'N': 29, 'G': 30}[c]), 4); W, H = 182, 64; k = Kanvas(W, H); L = lambang1(satu).a; z = 1
    m1, m2 = tempel((H, W), a, 56, 5), tempel((H, W), w, 56, 34)
    if satu: k.a[8:56, 3:51] = L; k.a[m1 | m2] = 255; return k
    k.cat(garis(m1 | m2, 2), 'malam')
    for m, y0 in ((m1, 5), (m2, 34)):
        k.cat(geser(m, 0, 2) & ~m, 'karamel'); lapis(k, m, ['kuning', 'amber', 'jingga'] if y0 < 20 else ['krem', 'krem', 'abu'], y0, y0 + 24, 'terang' if y0 < 20 else 'putih')
    q = k.a[8:56, 3:51]; t = L[..., 3] > 0; q[t] = L[t]; return k

# ---------- usulan 2: menembus cincin ----------
def lambang2(satu=False):
    k = Kanvas(48, 48); y, x = np.mgrid[0:48, 0:48]; d = np.hypot(x - 23.5, y - 23.5)
    # jet dari belakang, sedang berguling 30 derajat
    r = np.radians(-28); T = lambda p, s=1.18: [(23.5 + (a * np.cos(r) - b * np.sin(r)) * s, 24.5 + (a * np.sin(r) + b * np.cos(r)) * s) for a, b in p]; cer = lambda p: [(-a, b) for a, b in p]
    sayap = [(3, -2), (21, 0), (21, 2), (4, 4)]; ekor = [(3, 4), (12, 7), (12, 9), (3, 7)]; sirip = [(3, -2), (8, -12), (10, -12), (6, 0)]; ujung = [(6.9, -9), (8, -12), (10, -12), (9, -9)]
    badan = [(-3, -5), (3, -5), (5, -2), (8, -1), (9, 3), (7, 6), (-7, 6), (-9, 3), (-8, -1), (-5, -2)]; u = (48, 48)
    ms = poli(u, T(sayap), T(cer(sayap)), T(ekor), T(cer(ekor))); mf = poli(u, T(sirip), T(cer(sirip))); mt = poli(u, T(ujung), T(cer(ujung))); mb = poli(u, T(badan)); kan = poli(u, T([(-2, -8), (2, -8), (3, -5), (-3, -5)]))
    ap = [np.hypot(x - a, y - b) for a, b in (T([(-4.3, 3)])[0], T([(4.3, 3)])[0])]; jet = ms | mf | mb | kan
    cincin = (d < 22.4) & (d >= 18.2); celah = tebal(jet, 2)
    if satu: k.a[(cincin & ~celah) | (jet & ~(ap[0] < 3.2) & ~(ap[1] < 3.2))] = 255; return k
    k.cat(d < 23.6, 'malam'); k.cat((d < 18.2) & ((x + y) % 2 == 0) & (y > 26), 'ungu')
    k.cat(cincin, 'amber'); k.cat(cincin & (d >= 21.2), 'jingga'); k.cat(cincin & (d < 19.6), 'kuning'); k.cat(cincin & (d < 20.6) & (x + y < 34), 'terang')
    k.cat(tebal(jet, 1), 'malam'); k.cat(ms, 'putih'); k.cat(ms & ~geser(ms, 0, -1), 'kelabu'); k.cat(mb, 'abu'); k.cat(mb & ~geser(mb, 0, 1), 'putih'); k.cat(mf, 'kelabu'); k.cat(mt, 'merah'); k.cat(kan, 'amber')
    for q in ap: k.cat(q < 4.8, 'malam'); k.cat(q < 4.1, 'merah'); k.cat(q < 3.3, 'amber'); k.cat(q < 2.3, 'terang')
    return k

def logo2(satu=False):
    a, w = tulis('AMBER', huruf_lebar, 4), tulis('WING', huruf_lebar, 5); L = lambang2(satu).a; W = a.shape[1] + w.shape[1] + 48 + 20; H = 52; k = Kanvas(W, H); m = tempel((H, W), a, 4, 19) | tempel((H, W), w, 4 + a.shape[1] + 6 + 48 + 6, 19); x0 = 4 + a.shape[1] + 6
    if satu: k.a[m] = 255
    else: k.cat(garis(m), 'malam'); k.cat(geser(m, 0, 1), 'tembaga'); lapis(k, m, ['krem', 'kuning', 'amber'], 19, 34, 'putih')
    q = k.a[2:50, x0:x0 + 48]; t = L[..., 3] > 0; q[t] = L[t]; return k

# ---------- usulan 3: M dan W yang saling mencerminkan ----------
def lambang3(satu=False):
    k = Kanvas(48, 48); u = (48, 48)
    m = poli(u, [(3, 21), (3, 3), (10, 3), (23, 15), (24, 15), (37, 3), (44, 3), (44, 21), (37, 21), (37, 13), (24, 23), (23, 23), (10, 13), (10, 21)]); w = m[::-1]
    per = poli(u, [(23, 17), (24, 17), (31, 23), (31, 24), (24, 30), (23, 30), (16, 24), (16, 23)])
    if satu: k.a[(m | w) & ~tebal(per, 1, False) | per] = 255; return k
    s = m | w; k.cat(tebal(s | per, 2), 'malam'); lapis(k, m, ['putih', 'krem', 'abu'], 3, 24, 'putih'); lapis(k, w, ['tembaga', 'jingga', 'amber'], 24, 45, None, 'kuning')
    k.cat(tebal(per, 2, False), 'malam'); lapis(k, per, ['terang', 'kuning', 'amber', 'jingga'], 17, 31, 'terang'); return k

def logo3(satu=False):
    w, h, j = 26, 26, 4; H, W = 74, 5 * w + 4 * j + 16; k = Kanvas(W, H); x0, y0 = 8, 7; S = lambda n: x0 + n * (w + j); a = np.zeros((H, W), bool); b = a.copy(); y1 = y0 + h + 6
    for n, c in enumerate('AMBER'): a |= tempel((H, W), huruf_sayap(c), S(n), y0)
    for n, c in enumerate('WING'): b |= tempel((H, W), huruf_sayap(c), S(n + 1), y1)
    # sayap menyapu keluar dari kaki kiri W, mengisi tempat kosong di bawah huruf A
    X = S(1); bulu = poli((W, H), [(X - 2, y1), (X - 26, y1), (X - 20, y1 + 5), (X - 2, y1 + 5)], [(X - 2, y1 + 8), (X - 19, y1 + 8), (X - 13, y1 + 13), (X - 2, y1 + 13)], [(X - 2, y1 + 16), (X - 12, y1 + 16), (X - 7, y1 + 20), (X - 2, y1 + 20)])
    cx = S(1) + w // 2; cy = y0 + h + 3; per = poli((W, H), [(cx - 1, cy - 9), (cx, cy - 9), (cx + 7, cy - 1), (cx + 7, cy), (cx, cy + 8), (cx - 1, cy + 8), (cx - 8, cy), (cx - 8, cy - 1)])
    if satu: k.a[(a | b | bulu) & ~tebal(per, 1, False) | per] = 255; return k
    semua = a | b | bulu | per; k.cat(garis(semua), 'malam'); lapis(k, a, ['putih', 'krem', 'abu'], y0, y0 + h, 'putih'); lapis(k, b | bulu, ['tembaga', 'jingga', 'amber', 'kuning'], y1, y1 + h, None, 'terang')
    k.cat(tebal(per, 2, False), 'malam'); lapis(k, per, ['terang', 'kuning', 'amber', 'jingga'], cy - 9, cy + 9, 'terang'); return k

SEMUA = {1: (logo1, lambang1), 2: (logo2, lambang2), 3: (logo3, lambang3)}
if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'usulan'); os.makedirs(out, exist_ok=True)
    for n, (l, e) in SEMUA.items():
        for nama, f in (('logo', l), ('lambang', e)):
            f().gambar().save(f'{out}/{n}-{nama}.png'); f(True).gambar().save(f'{out}/{n}-{nama}-satu.png'); print(n, nama, f().uk)
