"""Tokoh 3D: kepala, badan, lengan, tangan. Semuanya bagian dengan bahan sendiri, diatur lewat rangka."""
import numpy as np
from ruang import *
from wajah import *
def kepala_mateo(a, M, ekspresi, topi=E(), rahang=0., pipi=0.):
    """M = pusat tengkorak. ekspresi(K) melukis wajahnya. rahang = cm bukaan mulut, pipi = terangkat saat tersenyum"""
    j = rahang; g = lambda s: [bulat((s * 4.7, -3.4 + pipi * .9, 5.4 + pipi * .4), (2.9 + pipi * .3, 2.4, 2.5), 2.6)]
    K = Kanvas(); ekspresi(K)
    a.tambah('kulit', [bulat((0, 2.2, -1.4), (8.4, 9.4, 9.6)), bulat((0, -2.2, 1.2), (7.6, 7.2, 7.3), 3), bulat((0, -6.4 - j * .55, 1.9), (6.3, 4.4 + j * .2, 5.6), 3.0), *[bulat((s * 5.7, -6.2 - j * .45, -.4), (1.8, 2.5, 2.8), 2.4) for s in (-1, 1)], bulat((0, -9.7 - j, 5.0), (3.5, 1.9, 2.5), 2.2), *g(-1), *g(1), ruas((-3.6, 2.7, 6.6), (3.6, 2.7, 6.6), 1.5, k=2.4), bulat((-3.5, .1, 9.6), (2.2, 1.3, 1.5), 1.6, op=1), bulat((3.5, .1, 9.6), (2.2, 1.3, 1.5), 1.6, op=1),
        ruas((0, 1.6, 7.7), (0, -2.5, 10.5), .95, 1.35, 1.2), bulat((0, -2.9, 10.8), (1.9, 1.45, 1.5), .8), bulat((-1.75, -3.4, 9.3), (1.1, .95, 1.3), .6), bulat((1.75, -3.4, 9.3), (1.1, .95, 1.3), .6), bulat((0, -7.0 - j * .4, 7.2), (3.2, 1.7, 1.3), 1.8)], M, lukis=K.lukis(), nama='wajah')
    for s in (-1, 1): a.tambah('kulit', [bulat((s * 8.5, -1.4, -.6), (1.0, 2.9, 1.9), M=E(y=s * 22)), bulat((s * 9.0, -1.2, .1), (.7, 1.9, 1.1), .5, op=1, M=E(y=s * 22)), bulat((s * 8.6, -3.6, .1), (.8, .9, .8), .6)], M, nama='telinga')
    helai = []
    for s in (-1, 1):
        for i, (x0, y0, x1, y1, z1) in enumerate(((.3, -4.55, 3.4, -5.35, 8.5), (.9, -4.7, 4.9, -6.2, 7.1), (.2, -5.0, 4.2, -6.35, 7.6), (.5, -5.4, 3.0, -6.25, 8.4), (.1, -5.5, 1.6, -6.15, 9.0), (2.4, -5.2, 5.7, -6.9, 6.2))): u = pipi * .55 * min(1, x1 / 4.9); m_ = (s * (x0 + x1) * .5, (y0 + y1) * .5 + .28 + u * .5, (9.75 + z1) * .5 + .35); helai += [ruas((s * x0, y0, 9.75 - x0 * .25), m_, .62, .6, .22, sub=i + 6 * (s > 0)), ruas(m_, (s * x1, y1 + u, z1), .6, .16, .15, sub=i + 6 * (s > 0))]
    a.tambah('rambut', helai, M, nama='kumis')
    r = np.random.default_rng(4); garis_r = [(np.sin(t) * 8.4, 7.6 - 6.2 * abs(np.sin(t)) ** 3 + r.uniform(-.5, .5), np.cos(t) * 8.3 - 1.0) for t in np.linspace(-1.75, 1.75, 17)]; ikal = [bulat((0, 3.0, -2.0), (8.7, 8.9, 9.2)), bulat((0, -.4, 10.4), (8.2, 8.0, 9.8), 1.0, op=1)] + [bulat(p, (q_, q_ * .92, q_), .22, sub=20 + n_, M=E(z=r.uniform(-40, 40))) for n_, p in enumerate(garis_r) for q_ in (r.uniform(1.35, 2.05),)] + [bulat((p[0] * 1.02 + r.uniform(-.6, .6), p[1] - 1.1, p[2] * 1.03 + .3), r.uniform(.7, 1.1), .2, sub=60 + n_) for n_, p in enumerate(garis_r) if n_ % 2] + [bulat((s * (8.2 + r.uniform(-.3, .5)), y, -2.6 - r.uniform(0, 2.4)), r.uniform(1.3, 1.9), .5) for s in (-1, 1) for y in np.linspace(-4.6, 2, 7)] + [bulat((x, y, -8.6 - r.uniform(0, 1)), r.uniform(1.6, 2.4), .6) for x in np.linspace(-6, 6, 6) for y in np.linspace(-5, 1, 4)]
    a.tambah('rambut', ikal, M, 4, (.18, 5), nama='ikal'); C = M @ T(0, 2, -1.2) @ topi @ T(0, -2, 1.2)
    a.tambah('topi', [bulat((0, 4.4, -1.3), (9.7, 9.3, 10.6)), bidang((0, 5.6, 0), M=R('x', 172), op=2, k=.6), gelang((0, 6.0, -1.3), 9.1, .95, .5, M=R('x', -8), s=(1, 1.7, 1.08))], C, 1, (.3, 17, .55), nama='topi'); a.tambah('topi2', [gelang((0, 9.0, -1.4), 8.45, .34, M=R('x', -8), s=(1, 1.6, 1.08))], C, nama='garis topi')
    ujung = titik(C, (9.3, 3.4, -1.6)); turun = np.linalg.inv(C); b_ = lambda y, x=0, z=0: titik(turun, ujung + (titik(C, (1, 0, 0)) - titik(C, (0, 0, 0))) * x + A3(0, y, 0) + (titik(C, (0, 0, 1)) - titik(C, (0, 0, 0))) * z)   # penutup telinga dan talinya selalu jatuh lurus ke bawah
    a.tambah('topi', [ruas(b_(1), b_(-4.4, .5), 2.6, 1.9, pipih=1., k=1), ruas(b_(-4.4, .5), b_(-7.2, .7, .3), 1.7, .7, 1.2)], C, 7, (.3, .5, .3, 1), nama='penutup'); a.tambah('topi', [ruas(b_(-6.8, .7, .3), b_(-11.5, 1.1, .8), .42, .4), ruas(b_(-11.5, 1.1, .8), b_(-15.4, .8, 1.0), .4, .4, .2), bulat(b_(-16.2, .8, 1.0), (.95, 1.3, .95), .3)], C, nama='tali'); a.tambah('topi', [bulat((-9.7, 4.6, -2.2), (.8, 2.4, 2.9), M=E(z=-8))], C, 7, (.3, .5, .3, 1), nama='penutup lipat')
    a.tambah('alat', [kotak((-9.9, -1.0, .9), (.9, 1.9, 1.9), .35, M=E(y=-14))], M, nama='kotak'); a.tambah('lampu', [bulat((-11.05, -1.0, 1.1), (.25, .55, .55))], M, nama='lampu kotak')

# ---------- tangan ----------
JARI = dict(dasar=[(3.0, 8.0), (1.05, 8.5), (-.95, 8.2), (-2.75, 7.4)], ruas=[(3.7, 2.4, 2.0), (4.1, 2.7, 2.1), (3.8, 2.5, 2.0), (2.9, 1.9, 1.8)], jari=[(1.0, .9, .82, .7), (1.05, .95, .85, .72), (1.0, .9, .82, .7), (.88, .8, .74, .64)])
TUNJUK = dict(jari=[(2, 6, 4), (72, 92, 55), (78, 96, 58), (82, 96, 58)], jempol=(4, 62, 52)); PEGANG = dict(jari=[(38, 42, 26), (40, 46, 28), (44, 46, 28), (48, 44, 28)], jempol=(52, 20, 24)); LEPAS = dict(jari=[(14, 20, 14), (18, 24, 16), (22, 26, 18), (28, 28, 18)], jempol=(44, 14, 16)); TERBUKA = dict(jari=[(4, 8, 6), (4, 9, 6), (6, 10, 8), (10, 12, 8)], jempol=(58, 6, 8))
def tangan(a, M, sisi, pose, bahan='kulit', k=1.):
    """M = pergelangan: y ke jari, z ke arah telapak. sisi: -1 kanan, 1 kiri"""
    M = M @ S_(k); f = lambda x: -sisi * x   # jempol di sisi dalam: +x untuk tangan kanan
    prims = [bulat((0, 4.0, 0), (4.0, 4.7, 1.55)), bulat((f(-2.4), 3.2, .7), (1.7, 3.4, 1.5), 1.2), bulat((0, .4, 0), (2.7, 2.2, 1.9), 1.6)]
    for i in range(4):
        x, y = JARI['dasar'][i]; J = M_ = T(f(x), y, 0) @ R('z', -f((1.2 - i) * 3.2)); p0 = titik(J, (0, 0, 0)); r = JARI['jari'][i]
        for n, (l, c) in enumerate(zip(JARI['ruas'][i], pose['jari'][i])): J = J @ R('x', c); p1 = titik(J, (0, l, 0)); prims.append(ruas(p0, p1, r[n], r[n + 1], .45 if n else .9, sub=i + 1)); J = J @ T(0, l, 0); p0 = p1
    s_, b1, b2 = pose['jempol']; J = T(f(2.7), 1.9, .6) @ R('z', -f(s_)) @ R('x', b1 * .6); p0 = titik(J, (0, 0, 0)); p1 = titik(J, (0, 3.9, 0)); J2 = J @ T(0, 3.9, 0) @ R('z', f(b2 * .5)) @ R('x', b2 * .7); p2 = titik(J2, (0, 3.0, 0)); prims += [ruas(p0, p1, 1.45, 1.05, 1.1, sub=5), ruas(p1, p2, 1.02, .8, .5, sub=5)]
    return a.tambah(bahan, prims, M, nama='tangan')
def siku(bahu, tuju, l1, l2, kutub):
    """dua ruas dengan panjang tetap: letak siku atau lutut"""
    b, t = np.asarray(bahu, float), np.asarray(tuju, float); v = t - b; d = np.linalg.norm(v); d2 = min(d, (l1 + l2) * .995); v /= d; t = b + v * d2; x = (l1 ** 2 - l2 ** 2 + d2 ** 2) / (2 * d2); h = np.sqrt(max(0, l1 ** 2 - x ** 2)); k = np.asarray(kutub, float); k = k - v * np.dot(k, v); k /= np.linalg.norm(k); return b + v * x + k * h, t
def lengan(a, bahu, tuju, kutub, telapak, sisi, pose, bahan='baju', gulung=True, k=1., arah_jari=None, manset=None, sarung=None):
    s, t = siku(bahu, tuju, 27 * k, 24 * k, kutub); bahu = np.asarray(bahu, float); u = s + (t - s) * (.36 if gulung else .93)
    a.tambah(bahan, [ruas((0, 0, 0), titik(np.linalg.inv(arahkan(bahu, s)), s), 6.0 * k, 4.9 * k), bulat((0, 0, 0), 6.6 * k, 2)], arahkan(bahu, s), 6, (2.6 * k, 27 * k, .55, 5.2, 1.1, bahu[0] % 7, 1.), nama='lengan atas')
    F = arahkan(s, t); iF = np.linalg.inv(F); L = np.linalg.norm(t - s); m = titik(iF, u)[1]
    a.tambah(bahan, [bulat((0, 0, 0), 5.0 * k), ruas((0, 0, 0), (0, m, 0), 5.0 * k, 4.3 * k, 1)], F, 6, (2.4 * k, max(m, 14), 1., 4.6, -1.0, bahu[1] % 5, .8), nama='lengan bawah')
    a.tambah(manset or bahan, [gelang((0, m, 0), 4.0 * k, 1.15 * k, s=(1, 1.35, 1))], F, 7, (.7, .5, .3, 1), nama='manset')
    if gulung: a.tambah(sarung or 'kulit', [ruas((0, m - 1, 0), (0, L * .72, 0), 3.9 * k, 3.3 * k), ruas((0, L * .72, 0), (0, L, 0), 3.3 * k, 2.6 * k, 1, pipih=.86)], F, nama='lengan kulit')
    H = arahkan(t, t + (t - s if arah_jari is None else np.asarray(arah_jari, float)), telapak); tangan(a, H, sisi, pose, sarung or 'kulit', k * .98); return H
def kaki(a, pinggul, mata_kaki, kutub, depan, bahan='baju', k=1.):
    s, t = siku(pinggul, mata_kaki, 41 * k, 39 * k, kutub); p = np.asarray(pinggul, float); d = np.asarray(depan, float) / np.linalg.norm(depan)
    a.tambah(bahan, [ruas((0, 0, 0), (0, np.linalg.norm(s - p), 0), 9.6 * k, 7.6 * k)], arahkan(p, s), 6, (3.4 * k, 41 * k, 1., 7.0, 1.0, p[0] % 6, .9), nama='paha'); u = s + (t - s) * .62
    a.tambah(bahan, [bulat((0, 0, 0), 7.6 * k), ruas((0, 0, 0), (0, np.linalg.norm(u - s), 0), 7.4 * k, 6.6 * k, 1.5)], arahkan(s, t), 6, (3.0 * k, 26 * k, .9, 6.0, -.9, p[0] % 5, 1.1), nama='betis')
    F = arahkan(t, t + A3(0, -1, 0), d); a.tambah('bot', [ruas(titik(np.linalg.inv(F), u + (t - s) * .02), (0, 0, 0), 5.3 * k, 4.7 * k), bulat((0, 4.5 * k, 3.5 * k), (4.6 * k, 4.2 * k, 7.0 * k), 3), bulat((0, 5.0 * k, 10 * k), (4.7 * k, 3.3 * k, 5.2 * k), 3)], F, 7, (.9, .22, .16, 4), nama='bot')
    a.tambah('sol', [kotak((0, 8.3 * k, 4.6 * k), (4.9 * k, 1.1 * k, 11 * k), 1.0)], F, nama='sol'); a.tambah('bot2', [ruas((-1.9 * k, -2.2 * k - i * 2.7 * k, 4.6 * k), (1.9 * k, -1.2 * k - i * 2.7 * k, 4.6 * k), .42) for i in range(4)], F, nama='tali bot'); return s
def lukis_baju(M, k, garis_, gelap_, logam):
    """ritsleting, dua saku dada berpenutup, dan jahitan bahu; M = rangka pinggul ke rangka dada"""
    K = Kanvas(); e = lambda L: [(x * .5, y * .5) for x, y in L]; K.sapuan(e([(0, 17), (.4, 6), (0, -6), (.3, -22)]), garis_, .16); K.sapuan(e([(.9, 17), (1.3, 6), (.9, -6), (1.2, -22)]), gelap_, .1); K.isi(e([(.0, 12.4), (.9, 12.4), (.8, 10.9), (.1, 10.9)]), logam)
    for s in (-1, 1): x0, x1 = s * 4.2, s * 12.4; K.isi(e([(x0, 6.6), (x1, 7.0), (x1, 4.6), ((x0 + x1) / 2, 3.6), (x0, 4.3)]), gelap_); [K.sapuan(e(q), garis_, .13) for q in ([(x0, 6.8), (x1, 7.2)], [(x0, 6.8), (x0, -3.6), (x1, -3.2), (x1, 7.2)], [(x0, 4.3), ((x0 + x1) / 2, 3.5), (x1, 4.6)])]
    f = K.lukis(); Ri = M[:3, :3]; return lambda p, n: f((p @ Ri.T + M[:3, 3]) / k * .5, n @ Ri.T)
def badan(a, pinggul, dada, bahan='baju', k=1., gendut=1., warna=((24, 16, 36), (66, 34, 64), (206, 170, 150))):
    """pinggul dan dada = rangka (y ke atas, z ke depan). Mengembalikan bahu kiri kanan, pangkal paha, dan pangkal leher"""
    iP = np.linalg.inv(pinggul); c = iP @ dada; g = gendut; a.tambah(bahan, [bulat((0, 2, 0), (15.5 * k * g, 11 * k, 11.5 * k * g)), _pindah(bulat((0, -9 * k, 1.5), (14.5 * k * g, 11 * k, 11.5 * k * g), 7), c), _pindah(bulat((0, 3 * k, 0), (16.5 * k, 14 * k, 11 * k * (.6 + .4 * g)), 7), c), _pindah(ruas((-13 * k, 11 * k, -.5), (13 * k, 11 * k, -.5), 6.4 * k, k=5), c), _pindah(ruas((0, 12 * k, 0), (0, 19 * k, 1), 6.6 * k, 5.2 * k, 4), c)], pinggul, 7, (2.6, .10, .045, 2), nama='badan', lukis=lukis_baju(np.linalg.inv(dada) @ pinggul, k, *warna))
    a.tambah('sabuk', [gelang((0, 6.5 * k, .3), 14.3 * k * g, 1.0, s=(1, 2.0, .8))], pinggul, nama='sabuk')
    return [titik(dada, (s * 17 * k, 10.5 * k, -.5)) for s in (-1, 1)], [titik(pinggul, (s * 8.2 * k, -2 * k, 0)) for s in (-1, 1)], titik(dada, (0, 17 * k, 1))
def _pindah(p, M): p = dict(p); p['M'] = M @ p['M']; return p
def kerah(a, dada, bahan='baju', k=1.):
    for s in (-1, 1): a.tambah(bahan, [kotak((s * 5.4 * k, 15.4 * k, 6.2 * k), (4.6 * k, .7, 3.4 * k), .6, M=E(y=s * 38, x=38, z=-s * 26)), ruas((s * 6.4 * k, 17.6 * k, 2 * k), (s * 4.8 * k, 18.6 * k, -5.4 * k), 1.5, 1.4, 2)], dada, nama='kerah')
    a.tambah(bahan, [ruas((-4.8 * k, 18.6 * k, -5.4 * k), (4.8 * k, 18.6 * k, -5.4 * k), 1.4, k=1)], dada, nama='kerah belakang')
# ---------- pilot termuda ----------
def kepala_anak(a, M, ekspresi, rahang=0., pipi=0.):
    j = rahang; K = Kanvas(); ekspresi(K)
    a.tambah('kulit2', [bulat((0, 2.4, -1.2), (7.9, 9.2, 9.2)), bulat((0, -2.4, 1.4), (7.1, 7.4, 7.0), 3), bulat((0, -6.8 - j * .5, 2.4), (5.6, 4.2 + j * .2, 5.2), 3.2), bulat((0, -9.4 - j, 4.8), (2.5, 1.8, 2.2), 2.6), *[bulat((s * 4.2, -3.2 + pipi * .8, 5.4), (2.5, 2.2, 2.3), 2.4) for s in (-1, 1)], ruas((-3.4, 2.7, 6.6), (3.4, 2.7, 6.6), 1.2, k=2.2), bulat((-3.4, .1, 9.4), (2.2, 1.3, 1.4), 1.6, op=1), bulat((3.4, .1, 9.4), (2.2, 1.3, 1.4), 1.6, op=1), ruas((0, .6, 7.6), (0, -2.2, 9.1), .6, .8, 1.4), bulat((0, -2.5, 9.3), (1.15, .95, 1.1), .8), bulat((0, -6.6 - j * .4, 6.9), (2.8, 1.5, 1.2), 1.6)], M, lukis=K.lukis(), nama='wajah')
    for s in (-1, 1): a.tambah('kulit2', [bulat((s * 8.9, -.6, -.8), (.9, 3.6, 2.5), M=E(y=s * 42)), bulat((s * 9.4, -.3, .1), (.7, 2.4, 1.5), .5, op=1, M=E(y=s * 42)), bulat((s * 8.6, -3.5, -.2), (.8, 1.1, .9), .7)], M, nama='telinga')
    a.tambah('rambut2', [bulat((0, 3.0, -1.7), (8.5, 9.5, 9.6)), bidang((0, 7.6, 6.0), M=R('x', 124), op=2, k=1.6), bulat((0, 1.4, 9.5), (7.0, 6.2, 6.4), 1.6, op=1), *[bulat((x, 8.3 - abs(x) * .22, 6.0 - abs(x) * .25), (1.1, .9, 1.0), .35, sub=n_ + 1) for n_, x in enumerate((-5.6, -3.9, -2.0, .1, 2.2, 4.1, 5.7))]], M, 4, (.10, 9), nama='rambut'); a.tambah('alat', [kotak((-9.7, -1.0, 1.6), (.8, 1.7, 1.7), .35, M=E(y=-20))], M, nama='kotak'); a.tambah('lampu', [bulat((-10.5, -1.0, 1.9), (.25, .5, .5))], M, nama='lampu kotak')
def leher(a, dari, ke, bahan, r=5.4): a.tambah(bahan, [ruas(dari, ke, r, r * .92)], nama='leher')
