#!/usr/bin/env python3
"""Gerak misi 3.1 "Siap". T = tenda, F = api unggun. Pakai: python3 manga/fase-3/3.1/gerak.py -> gerak-tenda.json dan gerak-api.json
Titik dalam pixel halaman; waktu T dari vo/tenda.mp3, waktu F dari vo/penutup.mp3. gerak-api.json sengaja tanpa "suara": ia paruh kedua penutup dan menunggu halaman menggali salju."""
import functools, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D}/../../gerak', D]
import cv2, perbaiki, lapis as lp
from shapely.geometry import Polygon
from panel import *
from rapi import keras
J = 'jauh'; YY, XX = np.mgrid[0:1024, 0:1536]; BUTIR = (1 + .012 * (((YY // 2 + XX // 2) % 2) * 2 - 1))[..., None]; mulus = perbaiki.mulus; Kuas = perbaiki.Kuas
def BD(garis, poros, *k, **o): return (garis, poros, dict(kunci=kt(*k), **o) if k else o)
def telea(a, m, r=3): return cv2.inpaint(a, m.astype(np.uint8), r, cv2.INPAINT_TELEA)
def ikut_suara(mp3, mulai, lama, ucap, *dasar, y=0., r=0., dt=.1):
    """kunci dasar ditambah gerak yang mengikuti keras suara, hanya selama ucapan tokoh itu (detik panel)"""
    v = keras(f'{D}/vo/{mp3}.mp3'); t = np.arange(0, lama + dt, dt); a = np.convolve(np.pad([v[min(len(v) - 1, int((mulai + z) * 20))] for z in t], 1, 'edge'), [.25, .5, .25], 'valid') * np.any([(t >= p) & (t <= q) for p, q in ucap], 0); K = kt(*dasar); T = [q['t'] for q in K]; w = lambda s: np.interp(t, T, [q.get(s, 0) for q in K])
    return [(round(float(q), 2), dict(x=float(i), y=float(j + y * b), r=float(h + r * b), lengkung='lurus')) for q, i, j, h, b in zip(t, w('x'), w('y'), w('r'), a)]
def potong(a, q, dalam=8, luar=5, garis=130):
    """tokoh di dalam garis kasar q, tepinya dicari dari gambarnya (grabCut), lalu garis luar gelapnya diikutkan"""
    p = lp.poli(UK, q); b = lp.gemuk(p, luar); ys, xs = np.nonzero(b); y0, y1, x0, x1 = max(0, ys.min() - 30), min(1024, ys.max() + 30), max(0, xs.min() - 30), min(1536, xs.max() + 30); m = np.where(lp.kurus(p, dalam), 1, np.where(p, 3, np.where(b, 2, 0))).astype(np.uint8)[y0:y1, x0:x1].copy(); cv2.setRNGSeed(1); cv2.grabCut(a[y0:y1, x0:x1][..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); r = np.zeros(UK, bool); r[y0:y1, x0:x1] = (m == 1) | (m == 3)
    r = lp.nd.binary_opening(r, np.ones((3, 3))); r |= lp.gemuk(r, 3) & b & (a.astype(int).sum(2) < garis); lab, _ = lp.nd.label(r); u = np.bincount(lab.ravel()); u[0] = 0; return lp.nd.binary_fill_holes(lab == u.argmax())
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

BENTUK = {
'T1': [(25, 27), (530, 27), (433, 390), (25, 390)], 'T2': [(552, 27), (1088, 27), (1005, 393), (458, 393)], 'T3': [(1112, 27), (1511, 27), (1511, 391), (1019, 391)], 'T4': [(25, 411), (562, 411), (509, 661), (25, 661)], 'T5': [(587, 411), (967, 411), (913, 662), (530, 662)], 'T6': [(991, 411), (1511, 411), (1511, 661), (935, 661)],
'T7': [(25, 684), (486, 684), (432, 1003), (25, 1003)], 'T8': [(510, 684), (779, 684), (718, 1003), (458, 1003)], 'T9': [(802, 684), (1249, 684), (1221, 1003), (742, 1003)], 'TX': lp.elips(1390, 848, 134, 148),
'F1': [(27, 27), (724, 27), (642, 338), (27, 338)], 'F2': [(750, 27), (1508, 27), (1508, 338), (670, 338)], 'F3': [(27, 366), (539, 366), (483, 659), (27, 659)], 'F4': lp.elips(668, 505, 135, 145), 'F5': [(840, 366), (1508, 366), (1508, 659), (795, 659)], 'F6': [(27, 686), (349, 686), (402, 1002), (27, 1002)], 'F7': [(377, 686), (1100, 686), (1035, 1002), (431, 1002)], 'F8': [(1128, 686), (1508, 686), (1508, 1002), (1064, 1002)]}
P, H = {}, {}

# ---------- potongan halaman tenda ----------
def dasar(k, L, c, panel, **t): return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), **{n: simpan(L, f'{k}-L-{n}', a, m) for n, (a, m) in t.items()}}
def badai(k, L, asli, panel, tepi):
    """salju yang ditiup angin dan tali yang lepas"""
    f = asli.astype(int); atas = lp.poli(UK, [(20, 20), (535, 20), (460, 290), (400, 294), (330, 306), (250, 318), (150, 336), (90, 322), (20, 330)]); s = atas & (f.sum(2) > 610) & (f[..., 2] > 150); s = lp.gemuk(s, 1) & atas; lab, _ = lp.nd.label(s); u = np.bincount(lab.ravel()); u[0] = 0; s = (u[lab] > 5) & (u[lab] < 260); tali = lp.poli(UK, [(36, 100), (60, 96), (62, 102), (100, 106), (130, 108), (152, 118), (176, 142), (205, 153), (236, 148), (243, 155), (222, 163), (200, 163), (172, 150), (146, 126), (124, 117), (96, 118), (52, 140), (36, 126)]) & ((f[..., 0] > 120) | (f.sum(2) < 120)); tali = lp.nd.binary_closing(tali & lp.gemuk(tali & (f[..., 0] > 150), 2)); tali &= ~s; c = telea(asli, lp.gemuk(s, 1) | lp.gemuk(tali, 2)); kotak = dasar(k, L, c, panel, tali=(asli, lp.gemuk(tali, 1)))
    b = np.dstack([asli, s * 255]).astype(np.uint8)[27:340, 27:490]; b = np.concatenate([b, b[:, ::-1][::-1], b, b[::-1]], 1); Image.fromarray(b).save(f'{L}/{k}-L-salju.png'); kotak['salju'] = (27, 27, 27 + b.shape[1], 340); return kotak
def pengarahan(k, L, asli, panel, tepi):
    lengan = lp.poli(UK, [(838, 158), (840, 151), (850, 149), (880, 155), (893, 162), (905, 163), (914, 178), (921, 202), (934, 226), (952, 252), (959, 283), (972, 298), (979, 318), (978, 345), (970, 366), (968, 393), (897, 393), (880, 376), (848, 366), (850, 360), (864, 350), (861, 332), (866, 306), (880, 292), (889, 285), (890, 254), (886, 228), (868, 224), (842, 212), (838, 203), (842, 199), (856, 201), (848, 184)]); bayang = (np.roll(lengan, (13, -22), (0, 1)) | np.roll(lengan, (7, -11), (0, 1))) & (YY < 345); m = lengan | bayang | lp.poli(UK, [(819, 168), (850, 166), (880, 222), (890, 290), (860, 340), (852, 330), (846, 262), (828, 220)]); f = asli.astype(int); g = lp.gemuk(m, 3) & panel; c = telea(asli, g, 4); kertas_ = lp.poli(UK, [(678, 82), (1026, 118), (1000, 328), (640, 318)]); q = g & kertas_ & (YY < 324); c[q] = mulus(asli, g, kertas_ & (f.sum(2) > 470) & (XX > 760), 7)[q]; a, l2 = terus(asli, lengan, 'bawah', 40); o = np.zeros((*UK, 4), np.uint8); o[..., :3] = (62, 36, 58); o[..., 3] = bayang * 135; ys, xs = np.nonzero(bayang); kb = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1); Image.fromarray(o[kb[1]:kb[3], kb[0]:kb[2]]).save(f'{L}/{k}-L-bayang.png'); return {**dasar(k, L, c, panel, lengan=(a, l2)), 'bayang': kb}
LAMPU = [(1147, 20), (1168, 20), (1163, 60), (1160, 82), (1171, 92), (1177, 118), (1178, 132), (1171, 172), (1164, 178), (1160, 196), (1150, 202), (1122, 199), (1103, 190), (1105, 178), (1093, 172), (1094, 160), (1112, 118), (1122, 112), (1128, 94), (1142, 82), (1146, 60)]
def cole(k, L, asli, panel, tepi):
    m = lp.poli(UK, LAMPU); a, m2 = asli.copy(), m.copy(); a[:28, 1140:1175] = a[34:62, 1140:1175]; f = asli.astype(int); c = mulus(asli, lp.gemuk(m, 3) & panel, panel & (XX < 1240) & (YY < 270) & (f[..., 0] > 110) & (f[..., 0] - f[..., 2] > 40) & ~lp.poli(UK, [(1110, 300), (1130, 240), (1160, 190), (1190, 140), (1250, 135), (1250, 300)]), 10); return dasar(k, L, c, panel, lampu=(a, m2))
KERTAS = {'pintu': [(35, 463), (182, 424), (188, 470), (190, 560), (184, 628), (46, 651), (40, 600)], 'kursi': [(236, 446), (356, 480), (345, 560), (322, 648), (194, 616), (210, 540)], 'pistol': [(358, 492), (506, 459), (526, 520), (527, 566), (378, 630), (368, 560)]}
def khayal(k, L, asli, panel, tepi):
    f = asli.astype(int); t = {}
    for n, q in KERTAS.items(): m = potong(asli, q, 12, 5, 0); t[n] = (asli, m)
    m = np.any([v[1] for v in t.values()], 0); s = panel & ~lp.gemuk(m, 3) & (f.sum(2) > 300); s = lp.gemuk(s, 1); t['sobek'] = (asli, s); polos = panel & (f.sum(2) < 200) & (f.sum(2) > 112); return dasar(k, L, mulus(asli, lp.gemuk(m | s, 8) & panel, polos, 12), panel, **t)
def kacamata(k, L, asli, panel, tepi):
    """pantulan peta di kedua lensa bisa bergeser: gambarnya dicerminkan ke luar tepi lensa"""
    kotak = dasar(k, L, asli, panel)
    for n, (cx, cy, r) in dict(k1=(677, 513, 63), k2=(851, 512, 63)).items(): x0, y0 = cx - 84, cy - 84; y, x = np.mgrid[0:168, 0:168].astype(np.float32); d = np.hypot(x - 84, y - 84); z = np.where(d > r - 3, (2 * (r - 3) - d) / np.maximum(d, 1), 1).astype(np.float32); q = cv2.remap(asli[y0:y0 + 168, x0:x0 + 168], 84 + (x - 84) * z, 84 + (y - 84) * z, cv2.INTER_NEAREST); Image.fromarray(q).save(f'{L}/{k}-L-{n}.png'); kotak[n] = (x0, y0, x0 + 168, y0 + 168)
    return kotak
def mengangguk(k, L, asli, panel, tepi): return dasar(k, L, asli, panel, tentara=(asli, panel & (XX > 1340)))
BAYU7 = [(126, 1003), (118, 940), (132, 890), (150, 866), (198, 856), (206, 842), (168, 838), (146, 860), (130, 858), (132, 842), (172, 816), (180, 802), (177, 784), (184, 760), (190, 720), (206, 700), (232, 687), (280, 686), (310, 704), (320, 730), (331, 750), (331, 778), (343, 806), (352, 830), (371, 850), (368, 862), (354, 860), (330, 842), (324, 846), (330, 860), (362, 870), (378, 900), (384, 935), (394, 965), (392, 1003)]
def tutup_mulut(a, kotak, isi, garis, kulit):
    b = a.copy(); K = Kuas(b, kotak); K.isi(isi, kulit); K.garis(garis, (92, 40, 48), 1.6); K.jadi(); return b, lp.poli(UK, isi)
def siap(k, L, asli, panel, tepi):
    m = potong(asli, BAYU7, 12, 6); f = asli.astype(int); c = mulus(asli, lp.gemuk(m, 4) & panel, panel & (f.sum(2) > 150) & (f.sum(2) < 260), 10); a, m = terus(asli, m & panel, 'bawah', 40); b, q = tutup_mulut(asli, (244, 774, 284, 804), [(247, 778), (281, 778), (282, 799), (246, 799)], [(256, 790), (263, 789), (271, 790.5)], (250, 154, 100)); return dasar(k, L, c, panel, bayu=(a, m), mulut=(b, q))
HURUF = dict(U='1001 1001 1001 1001 1001 0110', N='1001 1101 1101 1011 1011 1001', D='1110 1001 1001 1001 1001 1110', E='1111 1000 1110 1000 1000 1111', R='1110 1001 1001 1110 1010 1001', S='0111 1000 0110 0001 0001 1110', T='1111 0110 0110 0110 0110 0110', O='0110 1001 1001 1001 1001 0110')
def jam(k, L, asli, panel, tepi):
    """layar yang masih mati, dan satu kata yang menyala. Kata itu digambar empat kali lebih rapat supaya terbaca waktu didekati"""
    f = asli.astype(int); g = lp.poli(UK, [(554, 811), (616, 836), (589, 880), (529, 852)]) & (f[..., 0] > 200) & (f[..., 2] > 60); d = asli.copy(); d[g] = np.clip(np.array((58, 50, 74)) + (f[g].sum(1, keepdims=True) - 600) * .05, 0, 255); kotak = dasar(k, L, asli, panel, mati=(d, g)); t = np.zeros((6, 49), np.uint8)
    for i, h in enumerate('UNDERSTOOD'): t[:, i * 5:i * 5 + 4] = [[int(z) for z in b] for b in HURUF[h].split()]
    r = 4; x0, y0, x1, y1 = 528, 808, 620, 884; M = cv2.getAffineTransform(np.float32([(0, 0), (49, 0), (0, 6)]), np.float32([((x - x0) * r, (y - y0) * r) for x, y in ((549.5, 833.8), (599, 854), (545.8, 839.6))])); q = cv2.warpAffine(t * 255, M, ((x1 - x0) * r, (y1 - y0) * r), flags=cv2.INTER_NEAREST); Image.fromarray(np.dstack([np.full_like(q, 58), np.full_like(q, 34), np.full_like(q, 54), q])).save(f'{L}/{k}-L-kata.png'); kotak['kata'] = (x0, y0, x1, y1); return kotak
DEPAN9 = [(735, 906), (757, 911), (800, 934), (812, 920), (830, 903), (860, 896), (892, 898), (922, 908), (934, 930), (936, 951), (1034, 939), (1056, 910), (1084, 902), (1110, 897), (1140, 903), (1156, 921), (1196, 915), (1214, 928), (1230, 960), (1230, 1010), (735, 1010)]
KIRI9 = [(790, 680), (842, 680), (846, 692), (878, 718), (890, 744), (897, 780), (896, 838), (888, 868), (880, 896), (870, 905), (735, 920)]; KANAN9 = [(1185, 680), (1255, 680), (1230, 930), (1160, 925), (1108, 898), (1106, 850), (1112, 800), (1130, 760), (1166, 730), (1172, 700)]
PEJAM = ((1002, 1016, 746), (1028, 1040, 746))
def gulung(k, L, asli, panel, tepi):
    depan = lp.poli(UK, DEPAN9) & panel; ki, ka = potong(asli, KIRI9, 10, 5) & panel & ~depan, potong(asli, KANAN9, 10, 5) & panel & ~depan; f = asli.astype(int); kain = panel & ~depan & ~lp.poli(UK, [(925, 690), (1080, 690), (1080, 945), (925, 945)]) & (f[..., 0] > 74) & (f[..., 0] - f[..., 2] > 12); c = mulus(asli, lp.gemuk(ki | ka, 4) & panel, kain & ~lp.gemuk(ki | ka, 6), 10); out = {}
    for n, m, s in (('kiri', ki, 'kiri'), ('kanan', ka, 'kanan')): a, q = terus(asli, m, 'bawah', 34, semua=872); a, q = terus(a, q, s, 110); out[n] = (a, q)
    b = asli.copy(); K = Kuas(b, (996, 736, 1052, 762))
    for x0, x1, y in PEJAM: K.isi([(x0 - 1, y - 3.4), (x1 + 1, y - 3.4), (x1 + 1, y + 4), (x0 - 1, y + 4)], (240, 160, 116)); K.garis([(x0, y + 1.6), ((x0 + x1) / 2, y + 3.4), (x1, y + 2)], (40, 26, 46), 1.8)
    K.jadi(); return dasar(k, L, c, panel, **out, depan=(asli, depan), pejam=(b, lp.poli(UK, [(948, 690), (1068, 690), (1068, 800), (948, 800)])))
def bibir(k, L, asli, panel, tepi):
    f = asli.astype(int); q = lp.poli(UK, [(1272, 868), (1310, 856), (1345, 856), (1382, 862), (1384, 880), (1350, 908), (1310, 922), (1280, 908)]); uap = q & (f[..., 0] > 118) & (np.abs(f[..., 0] - f[..., 2]) < 46) & (f[..., 0] < 215); uap = lp.nd.binary_opening(uap, np.ones((3, 3))); c = mulus(asli, lp.gemuk(uap, 5) & (XX < 1374) & ~(f[..., 0] - f[..., 2] > 90), lp.gemuk(uap, 24) & (f.sum(2) < 215), 5); b, m = tutup_mulut(asli, (1374, 854, 1424, 886), [(1381, 860), (1396, 859), (1417, 866), (1416, 877), (1396, 878), (1385, 872)], [(1383, 866), (1396, 868.5), (1412, 869)], (246, 150, 104)); return dasar(k, L, c, panel, uap=(asli, uap), mulut=(b, m))
# ---------- potongan halaman api ----------
def bunga(k, L, asli, c, q, kotak, batas=420):
    """bunga api yang tergambar dipindahkan ke lapisannya sendiri"""
    f = asli.astype(int); s = lp.poli(UK, q) & (f[..., 0] > 150) & (f[..., 0] - f[..., 2] > 70); s = lp.gemuk(s, 1); lab, _ = lp.nd.label(s); u = np.bincount(lab.ravel()); u[0] = 0; s = (u[lab] > 3) & (u[lab] < batas); kotak['bunga'] = simpan(L, f'{k}-L-bunga', asli, s); return mulus(c, lp.gemuk(s, 3), lp.gemuk(s, 14) & (f.sum(2) < 230), 4)
def malam(k, L, asli, panel, tepi):
    kotak = {}; c = bunga(k, L, asli, asli, [(100, 32), (330, 32), (330, 252), (246, 252), (228, 200), (215, 150), (190, 152), (150, 210), (100, 230)], kotak); kotak |= nyala(k, L, c, 'api', (112, 140, 262, 286)); return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), **kotak}
ATAS2 = [(898, 142), (906, 122), (925, 92), (950, 68), (984, 58), (1040, 58), (1064, 66), (1090, 62), (1112, 70), (1130, 100), (1133, 140), (1118, 172), (1104, 190), (1080, 184), (1052, 148), (1042, 122), (1030, 140), (1022, 176), (1011, 190), (1004, 214), (990, 220), (982, 206), (976, 220), (960, 220), (950, 205), (950, 182), (930, 172), (914, 168), (908, 160)]
def membungkuk(k, L, asli, panel, tepi):
    f = asli.astype(int); m = potong(asli, ATAS2, 6, 4); gelap = panel & (f.sum(2) > 105) & (f.sum(2) < 175) & (XX > 860) & (XX < 1240) & (YY < 270); c = mulus(asli, lp.gemuk(m, 4), gelap & ~lp.poli(UK, [(900, 60), (1140, 60), (1140, 200), (1010, 270), (915, 270)]), 9); kaki = lp.poli(UK, [(914, 160), (1003, 160), (1003, 262), (926, 262)]); t = lp.gemuk(m, 2) & kaki; c2 = asli.copy(); ys, xs = np.nonzero(t); c2[ys, xs] = asli[224 + (ys - 160) % 32, xs]; c[t] = c2[t]
    kotak = {'atas': simpan(L, f'{k}-L-atas', asli, m)}; c = bunga(k, L, c, c, [(742, 90), (862, 90), (862, 310), (842, 310), (836, 260), (800, 246), (770, 190), (742, 190)], kotak); kotak |= nyala(k, L, c, 'api', (660, 176, 856, 340), 1.5); return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), **kotak}
def menahan(k, L, asli, panel, tepi): return {**dasar(k, L, asli, panel, kepala=(asli, panel & (XX > 140) & (XX < 366) & (YY < 486))), **nyala(k, L, asli, 'm', (240, 400, 266, 431), .35), **nyala(k, L, asli, 'n', (292, 393, 313, 420), .35)}
ZAINAB5 = [(1093, 585), (1100, 578), (1140, 574), (1147, 558), (1156, 520), (1170, 482), (1180, 442), (1188, 426), (1200, 419), (1204, 416), (1194, 404), (1196, 388), (1214, 366), (1256, 366), (1272, 386), (1276, 412), (1287, 422), (1310, 434), (1326, 470), (1341, 515), (1334, 528), (1358, 540), (1400, 585), (1422, 608), (1434, 659), (1194, 659), (1200, 620), (1192, 596), (1170, 590), (1120, 592)]
def bergeser(k, L, asli, panel, tepi):
    f = asli.astype(int); m = potong(asli, ZAINAB5, 9, 4); c = mulus(asli, lp.gemuk(m, 8) & panel & ((XX > 1196) | (YY < 560)), panel & (XX > 1130) & (f.sum(2) > 105) & (f.sum(2) < 180), 12); c2 = telea(asli, lp.gemuk(m, 3) & (XX <= 1200), 4); s = (XX <= 1196) & (YY > 570); c[s] = c2[s]; a, m = terus(asli, m & panel, 'bawah', 30); return dasar(k, L, c, panel, zainab=(a, m))
BAYU7F = [(440, 858), (440, 832), (448, 806), (462, 780), (490, 768), (474, 756), (484, 728), (500, 716), (524, 716), (540, 732), (546, 762), (560, 778), (570, 806), (568, 832), (560, 850), (576, 862), (577, 886), (566, 900), (520, 908), (460, 906), (440, 896)]
def dua_punggung(k, L, asli, panel, tepi):
    f = asli.astype(int); m = potong(asli, BAYU7F, 9, 4); c = mulus(asli, lp.gemuk(m, 4), panel & (YY < 860) & (f.sum(2) > 105) & (f.sum(2) < 180) & (XX < 760), 10); t = lp.gemuk(m, 4) & (YY > 862); peti = t & (YY > 892); c[t] = np.clip(np.median(asli[868:884, 720:764].reshape(-1, 3), 0) * BUTIR, 0, 255)[t]; c[peti] = np.clip(np.array((168, 122, 128)) * BUTIR, 0, 255)[peti]; kotak = {'bayu': simpan(L, f'{k}-L-bayu', asli, m)}; c = bunga(k, L, c, c, [(770, 696), (870, 696), (876, 850), (862, 850), (842, 830), (828, 804), (812, 806), (800, 822), (770, 850)], kotak); kotak |= nyala(k, L, c, 'api', (780, 796, 868, 882), .7); return {'latar': simpan(L, f'{k}-L-latar', c, panel, 0), **kotak}
def baret(k, L, asli, panel, tepi):
    f = asli.astype(int); q = lp.poli(UK, [(1060, 1010), (1078, 880), (1100, 876), (1110, 940), (1150, 960), (1178, 922), (1212, 930), (1232, 906), (1262, 906), (1268, 950), (1252, 1010)]); t = q & (f[..., 0] > 205) & (f[..., 0] - f[..., 2] > 95) & panel; t = lp.nd.binary_closing(t, np.ones((5, 5))); return {**dasar(k, L, asli, panel), **nyala(k, L, asli, 'api', (1062, 872, 1276, 1004), 1.3, topeng=t)}
KHUSUS = {'T1': badai, 'T2': pengarahan, 'T3': cole, 'T4': khayal, 'T5': kacamata, 'T6': mengangguk, 'T7': siap, 'T8': jam, 'T9': gulung, 'TX': bibir, 'F1': malam, 'F2': membungkuk, 'F3': menahan, 'F5': bergeser, 'F7': dua_punggung, 'F8': baret}
def utuh(k, L, asli, panel, tepi): return dasar(k, L, asli, panel)
def khusus(k, L, asli, panel, tepi): return KHUSUS.get(k, utuh)(k, L, asli, panel, tepi)
LAIN = {k: dict(celah=6, garis=3, isi='halus', latar=khusus, sendiri=True) for k in BENTUK}

# ---------- waktu ----------
S = {
't1': ('Pagi berikutnya, di kaki gunung. Angin memukul-mukul tenda.', 'The next morning, at the foot of the mountain. The wind beat against the tent.'), 't2': ('Cole memimpin pengarahan. Bukan karena disuruh, tapi karena ia yang paling dulu berdiri.', 'Cole led the briefing. Not because he was told to, but because he stood up first.'), 't3': ('"Karam, kamu jaga pintu belakang. Jangan bergerak sampai aku bersiul."', '"Karam, you\'ve got the back door. Sit tight till I whistle."'), 't4': ('"Kalau kamu maju duluan, gunungnya rontok ke atas konvoi. Paham?"', '"Jump the gun, and that mountain comes down on the convoy. We clear?"'),
't5': ('Tapi inilah yang sampai ke telinga Bayu.', "But this is what reached Bayu's ear."), 't6': ('"Karam, kamu punya pintu belakang. Duduk ketat sampai saya bersiul. Lompati pistolnya, dan..."', '"Karam, you possess the rear door. Sit tightly until I whistle. Leap over the gun, and..."'), 't7': ('Lalu angin menelan sisanya.', 'Then the wind swallowed the rest.'), 't8': ('Bayu menatap peta itu. Tidak ada pintu di situ.', 'Bayu stared at the map. There was no door on it.'), 't9': ('Ia melihat ke kiri, lalu ke kanan. Semua orang tampak paham.', 'He looked left, then right. Everyone seemed to understand.'),
't10': ('"Siap."', '"Ready."'), 't11': ('Di layar kecil di pergelangan Cole, muncul satu kata.', "On the small screen on Cole's wrist, a single word appeared."), 't12': ('"Mengerti."', '"Understood."'), 't13': ('Cole mengangguk, dan menggulung petanya.', 'Cole nodded, and rolled up the map.'), 't14': ('Cuma satu orang yang masih melihat Bayu. Hana.', 'Only one person was still looking at Bayu. Hana.'), 't15': ('Bibirnya terbuka sedikit. Lalu tertutup lagi.', 'Her lips parted slightly. Then closed again.'), 't16': ('Ia menunduk, dan memeriksa jam sakunya.', 'She lowered her head, and checked her pocket watch.'),
'f1': ('Malamnya, di samping api, Hana berdiri di depan Bayu.', 'That night, beside the fire, Hana stood before Bayu.'), 'f2': ('Ia membungkuk. Jauh lebih dalam daripada waktu mereka berkenalan.', 'She bowed. Far more deeply than on the day they met.'), 'f3': ('"Saya tahu Anda tidak paham waktu itu."', '"I noticed that you didn\'t understand."'), 'f4': ('"Saya tidak mengatakannya. Maafkan saya."', '"I said nothing. I am so sorry."'), 'f5': ('Zainab menunggu sampai Hana pergi. Lalu ia menggeser duduknya, supaya ada tempat.', 'Zainab waited until Hana had gone. Then she shifted over, to make room.'), 'f6': ('"Di skuadron ini, \'saya tidak paham\' adalah kalimat orang berani."', '"In this squadron, \'I don\'t understand\' is what brave people say."'), 'f7': ('"Belajarlah mengucapkannya, Karam. Sebelum besok."', '"Learn to say it, Karam. Before tomorrow."'), 'f8': ('Bayu duduk. Di seberang api, di tempat Cole seharusnya, cuma ada baretnya.', 'Bayu sat down. Across the fire, where Cole should have been, there was only his beret.'), 'f9': ('Berapa lama tim ini bisa bertahan?', 'How long could this team hold together?')}
s_ = lambda t, n: (t, *S[n])
URUT_T = [
 ('T1', 0, 4.2, ('gelap', .8), [(0, J), (4.2, 1.0)], [(.6, .3, .5), (2.4, .4, .6)], [s_(.1, 't1')]),
 ('T2', 4.2, 9.7, ('potong', 0), [(0, J), (5.5, 1.0)], [], [s_(4.5, 't2')]),
 ('T3', 9.7, 14.6, ('potong', 0), [(0, J), (4.9, 1.0)], [], [s_(10.2, 't3')]),
 ('T2b', 14.6, 17.7, ('potong', 0), [(0, (790, 190, 330)), (3.1, (800, 185, 290))], [], [s_(14.9, 't4')]),
 ('T3b', 17.7, 19.4, ('potong', 0), [(0, (1330, 125, 300)), (1.7, (1332, 125, 280))], [], [s_(17.7, 't4')]),
 ('T7b', 19.4, 22.9, ('potong', 0), [(0, (240, 775, 290)), (3.5, (212, 786, 170))], [], [s_(19.75, 't5')]),
 ('T4', 22.9, 36.0, ('larut', .3), [(0, J), (13.1, 1.0)], [(10.1, .5, .6)], [s_(23.1, 't6'), s_(33.0, 't7')]),
 ('T5', 36.0, 41.1, ('potong', 0), [(0, J), (5.1, 1.0)], [], [s_(36.05, 't8')]),
 ('T6', 41.1, 48.1, ('potong', 0), [(0, J), (7.0, 1.0)], [], [s_(41.3, 't9')]),
 ('T7', 48.1, 50.9, ('potong', 0), [(0, J), (2.8, J)], [], [s_(49.35, 't10')]),
 ('T8', 50.9, 56.4, ('potong', 0), [(0, J), (1.0, J), (3.0, (574, 846, 180)), (5.5, (574, 846, 165))], [], [s_(51.0, 't11'), s_(54.6, 't12')]),
 ('T9', 56.4, 64.4, ('potong', 0), [(0, J), (3.4, J), (8.0, (1010, 800, .62))], [], [s_(56.55, 't13'), s_(60.2, 't14')]),
 ('TX', 64.4, 69.6, ('potong', 0), [(0, J), (5.2, 1.0)], [], [s_(64.6, 't15')]),
 ('T9b', 69.6, 74.4, ('potong', 0), [(0, (1015, 796, 262)), (4.8, (1017, 800, 236))], [], [s_(70.15, 't16')]),
]
URUT_F = [
 ('F1', 61.2, 67.6, ('larut', .8), [(0, J), (6.4, 1.0)], [], [s_(61.95, 'f1')]),
 ('F2', 67.6, 74.4, ('potong', 0), [(0, J), (6.8, 1.0)], [], [s_(68.3, 'f2')]),
 ('F3', 74.4, 78.1, ('potong', 0), [(0, J), (3.7, 1.0)], [], [s_(75.1, 'f3')]),
 ('F2b', 78.1, 82.4, ('potong', 0), [(0, (1020, 176, 340)), (4.3, (1016, 178, 300))], [], [s_(78.45, 'f4')]),
 ('F4', 82.4, 85.7, ('larut', .5), [(0, J), (3.3, 1.0)], [], [s_(82.95, 'f5')]),
 ('F5', 85.7, 88.9, ('potong', 0), [(0, J), (3.2, 1.0)], [], [s_(85.7, 'f5')]),
 ('F6', 88.9, 98.2, ('potong', 0), [(0, J), (9.3, (210, 830, .8))], [], [s_(89.15, 'f6'), s_(94.95, 'f7')]),
 ('F7', 98.2, 101.2, ('potong', 0), [(0, J), (3.0, J)], [], [s_(98.65, 'f8')]),
 ('F8', 101.2, 104.5, ('potong', 0), [(0, J), (3.3, 1.0)], [], [s_(101.2, 'f8')]),
 ('F7b', 104.5, 110.0, ('larut', .6), [(0, 1.0), (5.5, 1.0)], [], [s_(104.6, 'f9')]),
]
# ---------- isi yang bergerak ----------
AYUN = lambda lama, r, putaran=2.6, fase=0: kt(*[(round(t, 2), dict(r=float(r * np.sin(2 * np.pi * t / putaran + fase)))) for t in np.arange(0, lama + .3, putaran / 4)])
def coles(lama, *k): return kt(*[(min(t, lama), dict(r=r, x=x, y=y)) for t, r, x, y in k])
SAPU = coles(5.5, (0, 5, 8, 6), (.5, 5, 8, 6), (1.1, -3, -4, 0), (1.7, 3, 6, 3), (2.4, -4, -6, -2), (3.1, 0, 0, 0), (3.9, 4, 7, 4), (4.6, -2, -3, 0), (5.5, 0, 0, 0)); SAPU2 = coles(3.1, (0, -1, -2, 0), (.5, 2, 4, 2), (.8, 6, 10, 10), (1.0, -5, -8, -3), (1.6, 0, 0, 0), (3.1, 1, 1, 1))
def cole_(kode, mulai, lama, ucap, *k): return [Lt(mundur=(1.0, 1.0), badan=[BD([(1222, 30), (1420, 30), (1420, 195), (1340, 195), (1290, 170), (1222, 150)], (1310, 200), *k), BD([(1352, 146), (1420, 142), (1420, 175), (1392, 194), (1362, 192), (1330, 172)], (1318, 150), *ikut_suara('tenda', mulai, lama, ucap, (0, dict(y=-3)), (lama, dict(y=-3)), y=6))]), Lp('lampu', 0, piv=(1157, 0), kunci=AYUN(lama, 3.6)), CH(1140, 150, 90, .22, .6, .3)]
def bayu_(k): return dict(piv=(262, 1010), kunci=k)
TEGAK = kt((0, dict(y=17, s=.985)), (.6, dict(y=18, s=.985)), (.86, dict(y=-6, s=1.004, lengkung='cepat')), (1.1, dict(y=0, s=1)), (2.8, dict(y=-1, s=1))); DIAM = kt((0, dict(y=17, s=.985)), (1.6, dict(y=15.5, s=.985)), (3.5, dict(y=17, s=.985)))
def kertas(datang, x, y, r, pergi): return kt((0, dict(a=0, x=0, y=-26, r=r * .5)), (datang, dict(a=0, x=0, y=-26, r=r * .5)), (datang + .12, dict(a=1, x=0, y=-20, r=r * .4, lengkung='lurus')), (datang + .55, dict(a=1, x=0, y=0, r=0, lengkung='cepat')), (datang + 2.2, dict(a=1, y=-3, r=.8)), (pergi, dict(a=1, y=0, r=0)), (pergi + .3, dict(a=1, x=-10, y=5, r=-r * .2)), (pergi + 1.25, dict(a=1, x=x, y=y, r=r, lengkung='jatuh')), (13.1, dict(a=0, x=x, y=y, r=r)))
def pergi(x, jeda, langkah): return kt((0, dict(x=x, y=0)), (jeda, dict(x=x, y=0)), *[(jeda + (i + 1) * .42, dict(x=x * (1 - (i + 1) / langkah), y=-3 if i % 2 == 0 else 0)) for i in range(langkah)], (8.0, dict(x=0, y=0)))
TUNDUK = BD([(950, 692), (1066, 692), (1066, 782), (1040, 792), (990, 792), (950, 785)], (1018, 802), (0, dict(r=0)), (.5, dict(r=0)), (1.4, dict(y=8, r=5)), (4.8, dict(y=9, r=6)))
H |= {
'T1': [Lt([([(98, 204), (240, 156), (368, 106), (392, 150), (408, 288), (300, 300), (160, 322), (100, 318)], None)], dict(kuat=3.4, panjang=120, tempo=1.5), mundur=(1.0, 1.0)), Lp('tali', 0, [([(30, 90), (150, 96), (250, 140), (250, 168), (170, 160), (30, 146)], (246, 150))], tiup(20, -1, -.1, .5, kibar=.9, tempo=1.5)), CH(290, 230, 120, .2, .8, .4), Lp('salju', 0, piv=(27, 180), kunci=kt((0, dict(x=-1330, y=-6)), (4.2, dict(x=0, y=6, lengkung='lurus')))), Lp('salju', 0, piv=(27, 180), kunci=kt((0, dict(x=-760, y=20, s=.75, a=.7)), (4.2, dict(x=-60, y=26, s=.75, a=.7, lengkung='lurus'))))],
'T2': [Lt(mundur=(1.0, 1.0)), Lp('bayang', 0, piv=(880, 420), kunci=SAPU), Lp('lengan', 0, piv=(930, 430), kunci=SAPU)], 'T2b': [Lt(mundur=(1.0, 1.0)), Lp('bayang', 0, piv=(880, 420), kunci=SAPU2), Lp('lengan', 0, piv=(930, 430), kunci=SAPU2)],
'T3': cole_('T3', 9.7, 4.9, [(.4, 4.6)], (0, dict(r=-3, x=-3)), (.5, dict(r=-3, x=-3)), (1.3, dict(r=1, x=1)), (2.6, dict(r=-1, x=0)), (3.4, dict(r=2, x=3)), (4.9, dict(r=1, x=2))), 'T3b': cole_('T3b', 17.7, 1.7, [(0, 1.4)], (0, dict(r=-2)), (.5, dict(r=2, y=3)), (1.1, dict(r=0)), (1.7, dict(r=0))),
'T7b': [Lt(mundur=(1.0, 1.0)), Lp('bayu', 0, **bayu_(DIAM)), Lp('mulut', 0, **bayu_(DIAM)), CH(192, 806, 26, .7, 0, 0, '#e8f6e0', kunci=kt(*[(t, dict(kuat=v, lengkung='lurus')) for t, v in ((0, 0), (.5, 0), (.52, .9), (.7, .9), (.72, .1), (1.0, .1), (1.02, .9), (1.1, .9), (1.12, .1), (1.5, .1), (1.52, .8), (2.1, .8), (2.12, .1), (2.3, .1), (2.32, .9), (2.4, .9), (2.42, .1), (2.8, .1), (2.82, .9), (3.5, .7))]))],
# tiap gambar muncul saat katanya diucapkan, lalu semuanya tersapu angin
'T4': [Lt(mundur=(1.0, 1.0)), Lp('sobek', 0, kunci=kt((0, dict(a=0)), (10.05, dict(a=0)), (10.1, dict(a=1, x=-60, lengkung='lurus')), (11.0, dict(a=1, x=470, y=-60, r=30, lengkung='lurus')), (13.1, dict(a=0, x=470, y=-60, r=30)))), Lp('pintu', 0, piv=(112, 540), kunci=kertas(1.0, 620, -150, 40, 11.3)), Lp('kursi', 0, piv=(276, 548), kunci=kertas(3.7, 520, -190, -55, 10.75)), Lp('pistol', 0, piv=(442, 545), kunci=kertas(6.8, 420, -140, 70, 10.08))],
'T5': [Lt(mundur=(1.0, 1.0), badan=[BD([(715, 606), (830, 606), (830, 655), (715, 655)], (770, 600), gemetar=1.0)]), *[Lp(n, 0, lingkar=(cx, cy, 62, 62), kunci=kt((0, dict(x=9, y=2)), (.8, dict(x=9, y=2)), (1.5, dict(x=-8, y=-3)), (2.3, dict(x=-8, y=-3)), (2.9, dict(x=7, y=5)), (3.7, dict(x=7, y=5)), (4.3, dict(x=0, y=-2)), (5.1, dict(x=0, y=0)))) for n, cx, cy in (('k1', 677, 513), ('k2', 851, 512))]],
'T6': [Lt(mundur=(1.0, 1.0), badan=[BD([(975, 405), (1200, 405), (1205, 500), (1160, 575), (1090, 580), (1010, 530), (970, 500)], (1060, 600), (0, dict(r=0)), (.7, dict(r=0)), (1.2, dict(r=4, y=5)), (1.8, dict(r=0)), (2.2, dict(r=2.5, y=3)), (2.8, dict(r=0)), (7.0, dict(r=0))), BD([(1192, 462), (1332, 462), (1332, 560), (1300, 590), (1240, 585), (1192, 560)], (1250, 610), (0, dict(r=0)), (2.7, dict(r=0)), (3.2, dict(r=4, y=5)), (3.7, dict(r=-1)), (4.1, dict(r=3, y=4)), (4.7, dict(r=0)), (7.0, dict(r=0)))]), Lp('tentara', 0, badan=[BD([(1354, 512), (1455, 512), (1455, 600), (1420, 606), (1380, 580), (1354, 565)], (1420, 620), (0, dict(r=0)), (4.6, dict(r=0)), (5.1, dict(r=4, y=4)), (5.7, dict(r=0)), (6.1, dict(r=2, y=3)), (7.0, dict(r=0)))])],
'T7': [Lt(mundur=(1.0, 1.0)), Lp('bayu', 0, **bayu_(TEGAK)), Lp('mulut', 0, **bayu_([{**q, 'a': v} for q, v in zip(kt((0, dict(y=17, s=.985)), (.6, dict(y=18, s=.985)), (.86, dict(y=-6, s=1.004, lengkung='cepat')), (1.1, dict(y=0, s=1)), (1.22, dict(y=0, s=1)), (1.23, dict(y=0, s=1)), (1.72, dict(y=-.3, s=1)), (1.73, dict(y=-.3, s=1)), (2.8, dict(y=-1, s=1))), (1, 1, 1, 1, 1, 0, 0, 1, 1))]))],
'T8': [Lt(mundur=(1.0, 1.0)), Lp('kata', 0, kunci=kt(*[(t, dict(a=v, lengkung='lurus')) for t, v in ((0, 0), (3.3, 0), (3.31, 1), (3.4, 1), (3.41, 0), (3.5, 0), (3.51, 1), (5.5, 1))])), Lp('mati', 0, kunci=kt(*[(t, dict(a=v, lengkung='lurus')) for t, v in ((0, 1), (.9, 1), (.91, 0), (1.0, 0), (1.01, 1), (1.12, 1), (1.13, 0), (5.5, 0))])), CH(572, 847, 70, .4, .5, .2, '#fff0b0', kunci=kt((0, dict(kuat=0)), (1.1, dict(kuat=0)), (1.15, dict(kuat=.45, lengkung='lurus')), (5.5, dict(kuat=.35))))],
# punggung-punggung itu pergi, dan yang tinggal cuma Hana
'T9': [Lt(mundur=(1.0, 1.0)), Lp('kiri', 0, kunci=pergi(84, 2.0, 4)), Lp('kanan', 0, kunci=pergi(-76, 2.5, 4)), Lp('depan', 0, piv=(990, 1010), kunci=kt((0, dict(x=-10, y=-2)), (.5, dict(x=6, y=1)), (1.0, dict(x=-6, y=-2)), (1.5, dict(x=5, y=1)), (2.1, dict(x=0, y=0)), (8.0, dict(x=0, y=0))))],
'TX': [Lt(mundur=(1.0, 1.0)), Lp('uap', 0, piv=(1380, 872), kunci=kt((0, dict(a=0, s=.4)), (1.5, dict(a=0, s=.4)), (2.1, dict(a=.9, s=.85, x=-6)), (3.4, dict(a=.6, s=1.1, x=-26, y=-10)), (4.3, dict(a=0, s=1.2, x=-40, y=-18)), (5.2, dict(a=0, s=1.2)))), Lp('mulut', 0, kunci=kt((0, dict(a=1)), (1.29, dict(a=1)), (1.3, dict(a=0, lengkung='lurus')), (3.39, dict(a=0)), (3.4, dict(a=1, lengkung='lurus')), (5.2, dict(a=1))))],
'T9b': [Lt(mundur=(1.0, 1.0), badan=[TUNDUK]), Lp('pejam', 0, badan=[TUNDUK], kunci=kt((0, dict(a=0)), (.75, dict(a=0)), (.76, dict(a=1, lengkung='lurus')), (4.8, dict(a=1)))), Lp('kiri', 0), Lp('kanan', 0), CH(1036, 852, 20, .5, 0, 0, '#fff4d0', kunci=kt((0, dict(kuat=0)), (3.2, dict(kuat=0)), (3.3, dict(kuat=.9)), (3.7, dict(kuat=0)), (4.8, dict(kuat=0)))), Lp('depan', 0)],
# ---------- api unggun ----------
'F1': [Lt(mundur=(1.0, 1.0), badan=[BD([(455, 35), (560, 35), (610, 150), (600, 200), (470, 200), (455, 110)], (530, 215), (0, dict(y=0)), (1.6, dict(y=-2)), (3.2, dict(y=.5)), (4.8, dict(y=-2)), (6.4, dict(y=0)))]), *NY('api', 6.4), Lp('bunga', 0, kunci=NAIK(6.4)), Lp('bunga', 0, kunci=NAIK(6.4, 1.2, x=-10)), CH(190, 240, 190, .35, 1.7, .35, '#ff9a3c')],
'F2': [Lt(mundur=(1.0, 1.0)), Lp('atas', 0, piv=(928, 164), badan=[BD([(1040, 100), (1140, 100), (1140, 195), (1040, 195)], (1090, 80), (0, dict(r=-8)), (1.0, dict(r=-8)), (2.4, dict(r=7)), (3.2, dict(r=-4)), (4.0, dict(r=2)), (4.8, dict(r=0)), (6.8, dict(r=0)))], kunci=kt((0, dict(r=-13)), (.8, dict(r=-13)), (2.6, dict(r=1)), (3.2, dict(r=0)), (6.8, dict(r=0)))), *NY('api', 6.8), Lp('bunga', 0, kunci=NAIK(6.8)), CH(760, 280, 200, .3, 1.7, .35, '#ff9a3c')],
'F2b': [Lt(mundur=(1.0, 1.0)), Lp('atas', 0, badan=[BD([(948, 184), (1008, 184), (1008, 222), (948, 222)], (980, 175), gemetar=1.3), BD([(1040, 120), (1140, 120), (1140, 195), (1040, 195)], (1090, 90), (0, dict(r=0)), (1.4, dict(r=1.6)), (2.9, dict(r=-1.2)), (4.3, dict(r=.6)))]), *NY('api', 4.3), CH(860, 200, 200, .2, 1.7, .4, '#ff9a3c')],
'F3': [Lt(mundur=(1.0, 1.0), badan=[BD([(98, 482), (245, 482), (255, 630), (98, 630)], (150, 640), (0, dict(y=26, r=-8)), (.35, dict(y=26, r=-8)), (.8, dict(y=-3, r=1.5, lengkung='cepat')), (1.3, dict(y=0, r=0)), (2.2, dict(y=4, r=-2)), (3.7, dict(y=1, r=0))), BD([(362, 445), (512, 445), (512, 570), (440, 600), (362, 575)], (395, 600), (0, dict(y=22, r=9)), (.5, dict(y=22, r=9)), (.95, dict(y=-3, r=-2, lengkung='cepat')), (1.4, dict(y=0, r=0)), (2.4, dict(y=3, r=2)), (3.7, dict(y=0, r=0)))]), Lp('kepala', 0, badan=[BD([(265, 440), (310, 440), (312, 482), (268, 482)], (285, 436), gemetar=.8)]), *NY('m', 3.7), *NY('n', 3.7), CH(300, 640, 200, .16, 1.7, .5, '#ff9a3c')],
'F4': [Lt(mundur=(1.0, 1.0), badan=[BD([(610, 385), (720, 385), (712, 478), (650, 480), (600, 440)], (600, 400), (0, dict(y=0)), (.7, dict(y=5, x=3, r=1.5)), (1.4, dict(y=0, x=0)), (2.1, dict(y=5, x=3, r=1.5)), (2.8, dict(y=0)), (3.3, dict(y=2))), BD([(690, 455), (762, 455), (762, 552), (690, 552)], (725, 500), (0, dict(r=0)), (.75, dict(r=5)), (1.45, dict(r=0)), (2.15, dict(r=5)), (2.85, dict(r=0)), (3.3, dict(r=2)))]), CH(725, 500, 40, .35, .9, .9, '#ffe08a')],
'F5': [Lt(mundur=(1.0, 1.0)), CH(980, 575, 150, .3, 1.7, .3, '#ff9a3c'), Lp('zainab', 0, piv=(1290, 659), kunci=kt((0, dict(x=-108, y=0)), (.55, dict(x=-108, y=0)), (.8, dict(x=-92, y=-5, r=.6)), (1.05, dict(x=-54, y=0, r=0)), (1.3, dict(x=-54, y=0)), (1.55, dict(x=-34, y=-5, r=.6)), (1.85, dict(x=0, y=0, r=0)), (3.2, dict(x=0, y=0))))],
'F6': [Lt(mundur=(1.0, 1.0), badan=[BD([(60, 680), (360, 680), (350, 860), (270, 945), (180, 900), (80, 860)], (190, 950), (0, dict(r=-1.5)), (1.6, dict(r=.5)), (3.4, dict(r=-.8)), (5.4, dict(r=0)), (6.0, dict(r=0)), (6.6, dict(r=2, y=3)), (7.6, dict(r=.5)), (9.3, dict(r=0))), BD([(232, 872), (320, 872), (312, 910), (268, 945), (228, 925)], (190, 880), *ikut_suara('penutup', 88.9, 9.3, [(.2, 5.2), (6.0, 9.0)], (0, dict(y=-3.5)), (9.3, dict(y=-3.5)), y=7))]), CH(330, 900, 150, .3, 1.7, .5, '#ff9a3c'), CH(152, 798, 20, .4, .5, .4, '#e8f6e0')],
'F7': [Lt(mundur=(1.0, 1.0)), Lp('bayu', 0, piv=(508, 906), kunci=kt((0, dict(x=-8, y=-13, s=1.015)), (.45, dict(x=-8, y=-13, s=1.015)), (1.05, dict(x=0, y=3, s=.995, lengkung='jatuh')), (1.4, dict(x=0, y=0, s=1)), (3.0, dict(x=0, y=0, s=1)))), *NY('api', 3.0), Lp('bunga', 0, kunci=NAIK(3.0, tinggi=60)), CH(822, 850, 130, .35, 1.7, .35, '#ff9a3c')],
'F7b': [Lt(mundur=(1.0, 1.0)), Lp('bayu', 0), *NY('api', 5.5), Lp('bunga', 0, kunci=NAIK(5.5, tinggi=60)), Lp('bunga', 0, kunci=NAIK(5.5, 1.3, tinggi=60, x=-7)), CH(822, 850, 130, .35, 1.7, .35, '#ff9a3c')],
'F8': [Lt(mundur=(1.0, 1.0), badan=[BD([(1300, 765), (1396, 775), (1396, 860), (1350, 872), (1310, 850)], (1270, 880), (0, dict(r=0)), (.6, dict(r=0)), (1.0, dict(r=-2.5)), (1.5, dict(r=0)), (1.8, dict(r=-1.8)), (2.4, dict(r=0)), (3.3, dict(r=0)))]), J_('titik', x=1204 - 768, y=906 - 512, jatuh=60, tiap=1.5, warna='#f4d9b8', lonjong=True, besar=1.0), *NY('api', 3.3), CH(1160, 950, 170, .3, 1.7, .4, '#ff9a3c')],
}
if __name__ == '__main__':
    L = f'{D}/lapisan'; os.makedirs(L, exist_ok=True)
    for k in BENTUK:
        if os.path.exists(f'{L}/{k}.json'): os.remove(f'{L}/{k}.json')
    for n, f in (('halaman-tenda', perbaiki.tenda), ('halaman-api', perbaiki.api)):
        g = f(); b = f'{L}/{n}.png'
        if not os.path.exists(b) or (np.array(Image.open(b)) != g).any(): Image.fromarray(g).save(b)
    for nama, hal, urut, awal in (('tenda', 'halaman-tenda', URUT_T, '"suara":"manga/fase-3/3.1/vo/tenda.mp3",'), ('api', 'halaman-api', URUT_F, '')):
        out = susun(hal, urut, L, BENTUK, P, LAIN, H)
        for x in out: x['halaman'].pop('keluar', None)
        for a, b in zip(out, out[1:]): assert abs(a['selesai'] - b['mulai']) < .01, (a['kode'], b['kode'])
        open(f'{D}/gerak-{nama}.json', 'w').write('{' + awal + '"panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel,', out[0]['mulai'], 'sampai', out[-1]['selesai'], 'detik')
