#!/usr/bin/env python3
"""Usulan logo Amber Wing sebagai bentuk vektor halus, dari ide "menembus cincin". Pakai: python3 manga/logo/vektor.py [folder]
Butuh: pip install shapely. Semua huruf dan jet digambar di sini, tanpa font. Tiap usulan: logo, lambang, dan satu warna, dalam SVG."""
import math, os, sys
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import unary_union as U
from shapely import affinity as A

def lengkung(*t, n=24):
    """garis dari titik dan busur: (x, y) atau ('q', kendali, tujuan) atau ('c', k1, k2, tujuan)"""
    o = []
    for p in t:
        if p[0] == 'q': a, b, c = o[-1], p[1], p[2]; o += [tuple((1 - u) ** 2 * a[i] + 2 * u * (1 - u) * b[i] + u * u * c[i] for i in (0, 1)) for u in [k / n for k in range(1, n + 1)]]
        elif p[0] == 'c': a, b, c, d = o[-1], *p[1:]; o += [tuple((1 - u) ** 3 * a[i] + 3 * u * (1 - u) ** 2 * b[i] + 3 * u * u * (1 - u) * c[i] + u ** 3 * d[i] for i in (0, 1)) for u in [k / n for k in range(1, n + 1)]]
        else: o.append(p)
    return o
bidang = lambda *t: Polygon(lengkung(*t)).buffer(0)
cermin = lambda g, x=0: A.scale(g, -1, 1, origin=(x, 0))
geser, putar, skala = A.translate, (lambda g, d, o=(0, 0): A.rotate(g, d, origin=o)), (lambda g, s, o=(0, 0): A.scale(g, s, s, origin=o))
gores = lambda t, w: LineString(lengkung(*t)).buffer(w / 2, cap_style=2, join_style=2, mitre_limit=8)
cincin = lambda x, y, r, w: Point(x, y).buffer(r, 128).difference(Point(x, y).buffer(r - w, 128))

# ---------- huruf: tinggi 100 ----------
def huruf(c, w=22, l=1.0):
    """w = tebal, l = pelebaran. Mengembalikan (bentuk, lebar)"""
    h = w / 2; W = {'A': 96, 'M': 112, 'B': 80, 'E': 74, 'R': 84, 'W': 138, 'I': w, 'N': 90, 'G': 88}[c] * (l if c != 'I' else 1); K = box(-50, 0, W + 50, 100); m = W / 2; r = W - h
    if c == 'A': kaki = U([Polygon([(0, 100), (m - w * .62, 0), (m + w * .62, 0), (W, 100), (W - w * 1.12, 100), (m, w * .95), (w * 1.12, 100)])]); g = U([kaki, Polygon([(m - W * .27, 62), (m + W * .27, 62), (m + W * .34, 62 + w * .8), (m - W * .34, 62 + w * .8)]).intersection(Polygon([(0, 100), (m - w * .62, 0), (m + w * .62, 0), (W, 100)]))])
    elif c == 'M': g = U([box(0, 0, w, 100), box(W - w, 0, W, 100), Polygon([(0, 0), (w * 1.05, 0), (m, 58), (W - w * 1.05, 0), (W, 0), (W, 12), (m, 58 + w * 1.35), (0, 12)])])
    elif c == 'W' and w < 19: g = gores([(h * .72 - 3, -14), (W * .27, 100 - w * .62), (m, 14 + w * .9), (W * .73, 100 - w * .62), (W - h * .72 + 3, -14)], w)
    elif c == 'W': a = w * 1.04; g = U([Polygon([(0, 0), (a, 0), (W * .285, 66), (m - w * .5, 14), (m + w * .5, 14), (W * .715, 66), (W - a, 0), (W, 0), (W * .79, 100), (W * .655, 100), (m, 46), (W * .345, 100), (W * .21, 100)])])
    elif c == 'B': g = U([box(0, 0, w, 100), gores([(0, h), (r - 24, h), ('c', (r + 2, h), (r + 2, 50), (r - 24, 50)), (0, 50)], w), gores([(0, 50), (r - 20, 50), ('c', (r + 7, 50), (r + 7, 100 - h), (r - 20, 100 - h)), (0, 100 - h)], w)])
    elif c == 'E': g = U([box(0, 0, w, 100), Polygon([(0, 0), (W, 0), (W - w * .55, w), (0, w)]), Polygon([(0, 50 - w * .46), (W * .86, 50 - w * .46), (W * .86 - w * .5, 50 + w * .46), (0, 50 + w * .46)]), Polygon([(0, 100 - w), (W, 100 - w), (W - w * .55, 100), (0, 100)])])
    elif c == 'R': g = U([box(0, 0, w, 100), gores([(0, h), (r - 26, h), ('c', (r + 4, h), (r + 4, 60), (r - 26, 60)), (0, 60)], w), Polygon([(W * .36, 56), (W * .36 + w * 1.3, 56), (W, 100), (W - w * 1.35, 100)])])
    elif c == 'I': g = box(0, 0, w, 100)
    elif c == 'N': g = U([box(0, 0, w, 100), box(W - w, 0, W, 100), Polygon([(0, 0), (w * 1.1, 0), (W, 86), (W, 100), (W - w * 1.1, 100), (0, 14)])])
    elif c == 'G': k = 30; g = U([gores([(r - 1, 31), ('c', (r - 4, h + 2), (r - 14, h), (r - 28, h)), (h + k, h), ('q', (h, h), (h, h + k)), (h, 100 - h - k), ('q', (h, 100 - h), (h + k, 100 - h)), (W - w, 100 - h)], w).difference(box(r - 40, 31, W + 20, 45)), Polygon([(W - w, 47), (W, 47), (W, 100), (W - w, 100)]), Polygon([(W * .5, 47), (W, 47), (W, 47 + w * .86), (W * .5 + w * .5, 47 + w * .86)])])
    return g.intersection(K).buffer(0), W

RAPAT = {('A', 'M'): -4, ('E', 'R'): 1, ('W', 'I'): -3}
def kata(t, w=22, jarak=12, l=1.0):
    x = 0; o = []
    for n, c in enumerate(t): g, W = huruf(c, w, l); x += RAPAT.get((t[n - 1], c), 0) if n else 0; o.append(geser(g, x, 0)); x += W + jarak
    return o, x - jarak

# ---------- jet yang sama dengan di game: hidung panjang, badan ramping, dua sirip miring berujung merah ----------
def jet_depan():
    """dari depan, sayap 200 satuan, pusat di (0, 0)"""
    s = {}
    sy = bidang((8, 2), (22, -3), (100, 5), (100, 8.5), (30, 15), (8, 16)); s['sayap'] = U([sy, cermin(sy)])
    si = bidang((14, -4), (31, -50), (38, -52), (30, -2)); s['sirip'] = U([si, cermin(si)]); uj = si.intersection(box(0, -60, 60, -39)); s['ujung'] = U([uj, cermin(uj)])
    b = bidang((0, -13), ('c', (10, -13), (15, -8), (22, -4)), (33, 0), (31, 13), (19, 20), ('c', (12, 25), (6, 27), (0, 27))); s['badan'] = U([b, cermin(b)])
    i = bidang((14, 3.5), (30, 3.5), (28, 11.5), (17, 16.5)); s['lubang'] = U([i, cermin(i)])
    hd = bidang((0, -4), ('c', (8, -4), (12, 2), (12, 9)), ('c', (12, 18), (6, 26), (0, 27))); s['hidung'] = U([hd, cermin(hd)])
    ka = bidang((0, -19), ('c', (6, -19), (9, -12), (10, -3)), ('q', (5, 1), (0, 1))); s['kanopi'] = U([ka, cermin(ka)]); return s
def jet_atas():
    """dari atas, hidung ke atas, panjang 200, pusat di (0, 0)"""
    s = {}
    b = bidang((0, -100), ('c', (6, -84), (9, -62), (11, -38)), (17, -22), (18, 60), (13, 78), (0, 74)); s['badan'] = U([b, cermin(b)])
    sy = bidang((12, -30), (22, -12), (84, 34), (84, 46), (40, 44), (18, 50), (12, 50)); s['sayap'] = U([sy, cermin(sy)])
    ek = bidang((14, 52), (48, 80), (48, 90), (22, 84), (12, 74)); s['ekor'] = U([ek, cermin(ek)])
    si = bidang((17, 34), (25, 62), (25, 78), (17, 70)); s['sirip'] = U([si, cermin(si)]); uj = si.intersection(box(0, 64, 60, 100)); s['ujung'] = U([uj, cermin(uj)])
    ka = bidang((0, -66), ('c', (6, -58), (6.5, -40), (4.5, -28)), ('q', (0, -22), (0, -22))); s['kanopi'] = U([ka, cermin(ka)]); return s
ubah = lambda s, f: {k: f(v) for k, v in s.items()}
utuh = lambda s: U(list(s.values())).buffer(.01)

# ---------- SVG ----------
def d(g):
    q = [g] if g.geom_type == 'Polygon' else [x for x in getattr(g, 'geoms', []) if x.geom_type == 'Polygon']
    return ''.join('M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in r.coords[:-1]) + 'Z' for p in q for r in (p.exterior, *p.interiors))
class Gambar:
    n = 0
    def __init__(s): s.isi, s.defs, s.geo = [], [], []
    def warna(s, w, k):
        if isinstance(w, str): return w
        Gambar.n += 1; i = f'g{Gambar.n}'; x0, y0, x1, y1 = k; sd = w[0]; ar = dict(tegak=(x0, y0, x0, y1), datar=(x0, y0, x1, y0), miring=(x0, y0, x1, y1))[sd]
        s.defs.append(f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{ar[0]:.1f}" y1="{ar[1]:.1f}" x2="{ar[2]:.1f}" y2="{ar[3]:.1f}">' + ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in w[1:]) + '</linearGradient>'); return f'url(#{i})'
    def cat(s, g, w, kotak=None):
        if g.is_empty: return
        s.geo.append(g.envelope); s.isi.append(f'<path fill="{s.warna(w, kotak or g.bounds)}" fill-rule="evenodd" d="{d(g)}"/>')
    def svg(s, pad=6, kotak=None):
        x0, y0, x1, y1 = kotak or U(s.geo).bounds; x0 -= pad; y0 -= pad; w, h = x1 + pad - x0, y1 + pad - y0
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {w:.1f} {h:.1f}" role="img" aria-label="Amber Wing"><defs>{"".join(s.defs)}</defs>{"".join(s.isi)}</svg>'

AMBER_T = ('tegak', (0, '#f5a623'), (.5, '#e98a17'), (1, '#c95a0c')); AMBER = ('tegak', (0, '#ffe08a'), (.45, '#ffb52e'), (1, '#ee7c1b')); KREM = ('tegak', (0, '#ffffff'), (1, '#ffe9c4')); MALAM = ('tegak', (0, '#3a2a63'), (1, '#1a1636'))
def nada(latar): return dict(gelap=dict(amber=AMBER, tulis=KREM, alas='#0d0c18', garis='#0d0c18', logam=('tegak', (0, '#ffffff'), (1, '#b9b4cf')), tua='#6c6690', dalam='#1a1636'), terang=dict(amber=AMBER_T, tulis=MALAM, alas='#f6ecd6', garis='#f6ecd6', logam=('tegak', (0, '#5b4c8c'), (1, '#2a2150')), tua='#1a1636', dalam='#f6ecd6'))[latar]

def warnai_depan(g, s, n, celah):
    g.cat(s['sirip'], n['tua']); g.cat(s['ujung'], '#e23a3f'); g.cat(s['sayap'], n['logam']); g.cat(s['badan'], n['logam']); g.cat(s['lubang'], n['dalam'] if n['dalam'] != '#f6ecd6' else '#120f26'); g.cat(s['hidung'].buffer(1.6).intersection(s['badan']), n['tua']); g.cat(s['hidung'], n['logam']); g.cat(s['kanopi'], AMBER)

# ---------- 2A: jet berguling menembus cincin; satu sayap di depan, satu di belakang ----------
def lambang_a(latar='gelap', satu=None):
    g = Gambar(); n = nada(latar); s = ubah(jet_depan(), lambda q: putar(skala(q, 1.12), -27)); J = utuh(s); R = cincin(0, 0, 74, 13)
    # cincin yang menutup: ujungnya meruncing di kanan atas
    baji = bidang((0, 0), (150, -118), (150, -62)); R = R.difference(baji)
    kiri = putar(box(-200, -200, 0, 200), -27); celah = J.buffer(5, join_style=2)
    if satu: a = U([R.difference(celah.intersection(putar(box(-200, -200, 200, 200), 0))), U([s['sayap'], s['sirip'], s['badan'], s['kanopi']]).difference(s['lubang']).difference(s['kanopi'].buffer(2.2).difference(s['kanopi']))]); g.cat(a, satu); return g
    depan = J.intersection(putar(box(0, -200, 200, 200), -27)); g.cat(R, n['amber'])
    # sayap kiri lewat di belakang cincin, sayap kanan dan badannya di depan
    dalam = Point(0, 0).buffer(61, 128); potong = {k: v if k in ('badan', 'lubang', 'hidung', 'kanopi') else U([v.difference(kiri), v.intersection(kiri).difference(R.buffer(4))]) for k, v in s.items()}
    G = Gambar(); G.cat(R.difference(depan.buffer(5, join_style=2)), n['amber'], R.bounds); warnai_depan(G, potong, n, celah); return G

def teks(g, daftar, w):
    a = U(daftar); g.cat(a, w, (0, a.bounds[1], 1, a.bounds[3]))
def logo_a(latar='gelap', satu=None):
    n = nada(latar); g = lambang_a(latar, satu); a, wa = kata('AMBER', 21, 13); b, wb = kata('WING', 21, 13); s = .92; geo = lambda q, x: [geser(skala(z, s), x, -46) for z in q]
    kiri, kanan = geo(a, -112 - wa * s), geo(b, 118); teks(g, kiri, satu or n['amber']); teks(g, kanan, satu or n['tulis']); return g

# ---------- 2B: jet melesat naik keluar dari cincin yang miring; tulisan dua baris condong ----------
def miring(g, sd=-13): return A.skew(g, xs=sd, origin=(0, 100))
def lambang_b(latar='gelap', satu=None):
    g = Gambar(); n = nada(latar); s = ubah(jet_atas(), lambda q: putar(skala(q, 1.0), 38)); s = ubah(s, lambda q: geser(q, 10, -14)); J = utuh(s)
    luar = putar(A.scale(Point(0, 0).buffer(1, 128), 98, 50), 38 - 0); luar = putar(A.scale(Point(0, 0).buffer(1, 128), 98, 47), -52 + 90); lub = putar(A.scale(geser(Point(0, 0).buffer(1, 128), 0, 0), 84, 34), 38); lub = geser(lub, -3, 4); R = luar.difference(lub)
    sb = putar(box(-300, -300, 300, 0), 38); belakang, depan = R.intersection(sb), R.difference(sb)
    if satu: c = J.buffer(4.5, join_style=2); w = U([s['badan'], s['sayap'], s['ekor']]).difference(s['kanopi']); f = depan.buffer(4.5); g.cat(U([belakang.difference(c), w.difference(f), depan]), satu); return g
    g.cat(belakang.difference(J.buffer(4, join_style=2)), ('tegak', (0, '#d9671a'), (1, '#a8430f')), R.bounds); f = depan.buffer(4)
    bayang = putar(box(0, -300, 300, 300), 38, (0, 0)); bayang = geser(bayang, 10, -14)
    for k, w in (('ekor', n['tua']), ('sayap', n['logam']), ('badan', n['logam'])): g.cat(s[k].difference(f), w)
    g.cat(U([s['sayap'], s['badan'], s['ekor']]).intersection(bayang).difference(f), n['tua'] if latar == 'gelap' else '#15112c'); g.cat(s['sirip'].difference(f), n['dalam'] if latar == 'gelap' else '#8b7fc0'); g.cat(s['ujung'].difference(f), '#e23a3f'); g.cat(s['kanopi'].difference(f), n['amber']); g.cat(depan, n['amber'], R.bounds); return g
def logo_b(latar='gelap', satu=None):
    n = nada(latar); g = lambang_b(latar, satu); a, wa = kata('AMBER', 25, 11, 1.02); b, wb = kata('WING', 25, 11, 1.02); lebar = 420; x = 118
    A1 = [miring(geser(skala(z, lebar / wa), x, 0)) for z in a]; h = 100 * lebar / wa; k2 = lebar / wb; B1 = [miring(geser(A.scale(z, k2, h / 100 * .86, origin=(0, 0)), x, 0)) for z in b]
    A1 = [geser(z, 0, -h - 7) for z in A1]; B1 = [geser(z, -26, 9) for z in B1]; teks(g, A1, satu or n['amber']); teks(g, B1, satu or n['tulis']); return g

# ---------- 2C: siluet jet memotong cakram damar yang padat; paling sederhana ----------
def lambang_c(latar='gelap', satu=None):
    g = Gambar(); n = nada(latar); s = ubah(jet_atas(), lambda q: geser(putar(skala(q, .98), 45), 8, -8)); sl = bidang((0, -100), ('c', (6, -84), (9, -62), (12, -36)), (22, -14), (86, 36), (86, 49), (24, 50), (52, 78), (52, 90), (14, 80), (0, 72)); J = geser(putar(skala(U([sl, cermin(sl)]), .98), 45), 8, -8)
    C = Point(0, 0).buffer(92, 128); dalam = Point(0, 0).buffer(72, 128); R = C.difference(Point(0, 0).buffer(80, 128)); 
    isi = dalam.difference(J.buffer(6, join_style=2)); cel = J.buffer(6, join_style=2)
    q = U([R.difference(cel), isi]); q = U([z for z in q.geoms if z.area > 330]); g.cat(q, satu or n['amber'], C.bounds); g.cat(J.difference(s['kanopi'].buffer(.5)), satu or n['tulis']); 
    if not satu: g.cat(s['kanopi'], '#ffb52e')
    return g
def logo_c(latar='gelap', satu=None):
    n = nada(latar); g = lambang_c(latar, satu); a, wa = kata('AMBER', 18, 20, 1.1); x = 122; t = .8
    lb, le = 1.0, 2.2  # huruf WING dilebarkan sampai sepanjang AMBER, tebal garisnya tetap
    for _ in range(30): lt = (lb + le) / 2; b, wb = kata('WING', 18, 26, lt); lb, le = (lt, le) if wb < wa else (lb, lt)
    f = lambda q, y: [geser(A.scale(z, t, t, origin=(0, 0)), x, y) for z in q]; teks(g, f(a, -87), satu or n['tulis']); teks(g, f(b, 7), satu or n['amber']); return g

SEMUA = {'A': (logo_a, lambang_a), 'B': (logo_b, lambang_b), 'C': (logo_c, lambang_c)}
if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vektor'); os.makedirs(out, exist_ok=True)
    for n, (l, e) in SEMUA.items():
        for nama, f in (('logo', l), ('lambang', e)):
            for v, a in (('gelap', ('gelap',)), ('terang', ('terang',)), ('putih', ('gelap', '#ffffff')), ('hitam', ('terang', '#14122a'))): open(f'{out}/2{n}-{nama}-{v}.svg', 'w').write(f(*a).svg())
    print(len(os.listdir(out)), 'berkas')
