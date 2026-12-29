"""Panel 3D misi 4.4 "Konferensi": lembah Kapadokia, balon, sidang. python3 adegan44.py [nama ...]"""
from orang import *; from susun3d import *; import adegan42b
from adegan43 import satukan, matahari
MALAM = ((28, 20, 44), (40, 28, 56), (58, 38, 68), (88, 52, 78), (140, 76, 84), (226, 138, 92))
BAHAN |= dict(cadas=dict(nada=[(58, 38, 66), (92, 60, 82), (150, 96, 92), (36, 24, 48)], tepi=(255, 188, 116), batas=(.44, .68), garis=False), cadas2=dict(nada=[(30, 20, 44), (44, 30, 58), (66, 44, 72), (20, 14, 32)], tepi=(226, 138, 92), batas=(.44, .70), garis=False), cadaspagi=dict(nada=[(150, 90, 96), (212, 144, 118), (246, 198, 150), (104, 62, 82)], tepi=(255, 232, 186), batas=(.42, .62), garis=False), batuaula=dict(nada=[(44, 28, 50), (76, 48, 66), (128, 82, 80), (28, 18, 36)], tepi=(255, 196, 120), batas=(.42, .66), garis=False), kain1=dict(nada=[(182, 140, 120), (232, 196, 158), (252, 228, 190)]), kain2=dict(nada=[(126, 52, 44), (178, 82, 56), (214, 116, 72)]), kain3=dict(nada=[(166, 92, 36), (230, 148, 52), (255, 194, 92)]), kain4=dict(nada=[(62, 34, 66), (98, 54, 88), (138, 82, 112)]), bara=dict(nada=[(240, 104, 40), (255, 162, 60), (255, 214, 116)]), balonkrem=dict(nada=[(206, 124, 84), (248, 182, 110), (255, 222, 156), (148, 78, 70)], tepi=(255, 240, 196), batas=(.36, .60), garis=False), balonmerah=dict(nada=[(150, 46, 48), (212, 76, 58), (244, 124, 78), (100, 32, 46)], tepi=(255, 200, 130), batas=(.36, .60), garis=False), anyam=dict(nada=[(70, 42, 40), (118, 74, 54), (170, 114, 74)], tepi=(255, 200, 126)))
def cadas(a, r, n, zona, bahan, benih, tinggi=(10, 26)):
    g_ = np.random.default_rng(benih)
    for i in range(n):
        x, z = g_.uniform(*zona[0]), g_.uniform(*zona[1]); h = g_.uniform(*tinggi) * r; b = h * g_.uniform(.28, .42); P = [ruas((x, -2, z), (x + g_.uniform(-.1, .1) * h, h, z), b, b * .10, 0), ruas((x + b * .5, -2, z + b * .4), (x + b * .5, h * .62, z + b * .4), b * .7, b * .10, b * .3)]
        if i % 3 == 0: P.append(bulat((x + g_.uniform(-.1, .1) * h, h * 1.0, z), (b * .26, b * .16, b * .26), b * .05))
        a.tambah(bahan, P, ubah=5, u=(b * .10, 2.6 / b), nama='cadas')
_b = {}
def balon(i, jarak, nyala_):
    """satu balon dari model yang disetujui, sebagai potongan kecil"""
    if (i, jarak, nyala_) not in _b: k = kam((0, 0, jarak), (0, 0, 0), 46.06, 440, 520); f = potret('balon', k, [dict(n=f'balon{i}', yaw=i * .7, x=0, y=0, z=0, tanpaRoda=True, a=dict(uNyala=nyala_))], 46.06); im = tempel(np.full((260, 220, 3), KUNCI, np.uint8), f, *(((1.02, .92, .80), (22, 8, 0)) if nyala_ else ((.26, .22, .34), (16, 10, 26))), (255, 226, 160) if nyala_ else (150, 84, 88), (0, 1) if not nyala_ else (0, -1)); m = (im != KUNCI).any(-1); ys, xs = np.nonzero(m); _b[i, jarak, nyala_] = (im[ys.min():ys.max() + 1, xs.min():xs.max() + 1], m[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return _b[i, jarak, nyala_]
def letak_balon(w, h):
    r = np.random.default_rng(21); out = []
    for jarak, n, y0, y1 in ((330, 46, .20, .60), (170, 22, .14, .62), (84, 7, .10, .52)):
        for i in range(n):
            for _ in range(60):
                x, y = r.uniform(.02, .98) * w, r.uniform(y0, y1) * h; s = 2300 / jarak
                if all(np.hypot(x - q[0], y - q[1]) > (s + q[3]) * .62 for q in out): out.append((x, y, jarak, s, int(r.integers(0, 6)))); break
    return out
def lembah(W, H):
    w, h = W // 2, H // 2; k = kam((0, 74, 250), (0, 34, 0), 30, W, H, 0, 4000); a = Adegan(); a.tambah('cadas2', [bidang((0, 0, 0))], ubah=3, u=(3, .03), nama='tanah'); cadas(a, 1.0, 34, ((-190, 190), (20, 130)), 'cadas2', 1); cadas(a, 1.5, 34, ((-330, 330), (-160, 0)), 'cadas2', 2); cadas(a, 2.4, 26, ((-620, 620), (-560, -240)), 'cadas2', 3)
    L = langit(w, h, 0, MALAM, .50, .62, 23, 90); im, o = jadi(a, k, L, ((-.2, .35, -.9), (.1, .3, -1)), eps=.12, SS=2, mentah=True, dalam_=(12, 60.), tebal=(1., .01), sudut=9); z = o[..., 8] * (o[..., 0] >= 0); y, x = np.mgrid[0:h, 0:w]; kb = np.clip((z - 160) / 900, 0, .8); n = desau(h, w, 60, 5, 24); kb = np.clip(kb + (n > .60) * (z > 210) * .22, 0, .85); kb = np.round((kb + ((x + y) % 2 - .5) * .10) * 7) / 7; return (im * (1 - kb[..., None]) + np.array((120, 70, 88)) * kb[..., None]).astype(np.uint8)
def tempel_balon(im, daftar, nyala_, halo=True):
    h, w = im.shape[:2]; im = im.copy(); y, x = np.mgrid[0:h, 0:w]
    for bx, by, jarak, s, i in sorted(daftar, key=lambda q: -q[2]):
        p, m = balon(i, jarak, nyala_); a, b = p.shape[:2]; X, Y = int(bx - b / 2), int(by - a / 2)
        if nyala_ and halo: d = np.hypot(x - bx, y - by) / (a * .85); g_ = (d < 1) & ((x + y) % 2 == 0) | (d < .72) & ((x + y) % 2 == 1) & (d > .3); q = g_ & (im != KUNCI).any(-1); im[q] = np.clip(im[q] * .72 + np.array((96, 54, 20)), 0, 255)
        y0, x0 = max(0, -Y), max(0, -X); y1, x1 = min(a, h - Y), min(b, w - X); im[Y + y0:Y + y1, X + x0:X + x1][m[y0:y1, x0:x1]] = p[y0:y1, x0:x1][m[y0:y1, x0:x1]]
    return im
def jalan(W, H, t=0.):
    """jalan batu bertangga ke pintu terang, panji polos melintang"""
    k = kam((-8, 22, 150), (2, 62, -60), 40, W, H, 9); a = Adegan()
    for i in range(16): a.tambah('cadaspagi' if False else 'cadas', [kotak((0, i * 5 - 4, 90 - i * 16), (46, 5, 9), 1.2)], ubah=3, u=(.8, .2), nama=f'tangga{i}')
    for s in (-1, 1): a.tambah('cadas', [kotak((s * 92, 70, 0), (44, 130, 190), 6), bulat((s * 60, 30, 60), (26, 50, 30), 12), bulat((s * 58, 96, -60), (24, 60, 40), 12)], ubah=5, u=(5, .06), nama='dinding'); a.tambah('kayutua2', [kotak((s * 47.4, 52, 40), (2, 9, 7), .5), kotak((s * 47.4, 96, -20), (2, 8, 6), .5)], nama='jendela')
    a.tambah('cadas', [kotak((0, 130, -186), (120, 120, 14), 4), kotak((0, 96, -170), (17, 26, 30), 8, op=1)], ubah=5, u=(4, .07), nama='muka batu'); a.tambah('lampu2', [kotak((0, 92, -184), (18, 30, 3), 1)], nama='cahaya pintu')
    for j, (z, y, c) in enumerate(((60, 82, 0), (18, 104, 1), (-34, 126, 2), (-88, 146, 3))):
        P0, P1 = A3(-50, y + 8, z), A3(50, y + 6, z); L = [P0 + (P1 - P0) * u + A3(0, -12 * 4 * u * (1 - u), 0) for u in np.linspace(0, 1, 12)]; a.tambah('rambut', [ruas(p, q, .5) for p, q in zip(L, L[1:])], nama='tali')
        for i in range(10): p = (L[i] + L[i + 1]) / 2; g_ = 16 * np.sin(t + i * .9 + j * 1.7); a.tambah(f'kain{(i + c) % 4 + 1}', [kotak((0, -6.6, 0), (3.6, 6.4, .25), .1), kotak((3.6, -13, 0), (3.2, 3.2, 1), .1, op=1, M=E(z=45)), kotak((-3.6, -13, 0), (3.2, 3.2, 1), .1, op=1, M=E(z=45))], T(*p) @ E(x=g_, y=6 * np.sin(t * 1.0 + i)), nama='panji')
    im, o = jadi(a, k, langit(W // 2, H // 2, 0, MALAM, .7, .6, 25), ((.1, .5, -.8), (-.3, .6, -.7)), eps=.05, SS=2, mentah=True, dalam_=(3, 22.), jarak=(60, 80)); return besar(bintik(cahaya_titik(im, o, (0, 92, -160), 260, (60, 30, 6), .62, .9)))
BAHAN |= dict(kayutua2=dict(nada=[(22, 14, 30), (34, 20, 38), (60, 34, 48)]))
def mengisi(W, H, t=0.):
    """balon raksasa yang setengah terisi, menyala dari dalam"""
    n = np.sin(t); k = kam((-30, 6, 150), (8, 58, 0), 44, W, H, 7); a = Adegan(); C_ = T(26, 74, -30) @ E(z=-26 + 1.5 * n); s = 1 + .02 * n; r = 58 * s; a.tambah('balonkrem', [bulat((0, 14, 0), (r, r * .96, r)), ruas((0, 0, 0), (0, -66, 0), r * .80, 11, 16)], C_, 0, nama='balon', lukis=corak_balon(C_))
    a.tambah('anyam', [kotak((-8, 9, 34), (13, 9, 10), 2), *[ruas((-20 + i * 6, 18.5, 44.6), (-17 + i * 6, .5, 44.6), .6) for i in range(5)]], ubah=7, u=(.4, .5, .1, 1), nama='keranjang'); a.tambah('rambut', [ruas((-20, 18, 26), titik(C_, (-9, -62, 6)), .5), ruas((4, 18, 26), titik(C_, (9, -62, 6)), .5), ruas((-20, 18, 42), titik(C_, (-9, -62, 9)), .5), ruas((4, 18, 42), titik(C_, (9, -62, 9)), .5)], nama='tali')
    f = titik(C_, (0, -74, 3)); u = titik(C_, (0, -44, 0)) - f; a.tambah('bara', [ruas(f, f + u * (.8 + .16 * np.sin(t * 7)), 3.4, .5), bulat(f, 3.6, 2)], nama='api'); a.tambah('baja', [ruas(f + (0, -9, 0), f, 2.2)], nama='pembakar'); a.tambah('cadas', [bidang((0, 0, 0))], ubah=3, u=(1.4, .08), nama='tanah'); cadas(a, 2.2, 10, ((-320, 320), (-420, -200)), 'cadas2', 8)
    im, o = jadi(a, k, langit(W // 2, H // 2, 0, MALAM, .8, .6, 26), ((-.3, -.5, .5), (.4, .6, -.6)), eps=.05, SS=2, mentah=True, dalam_=(1.6, 14.), jarak=(1, 60)); u_ = .30; b = Adegan(); K2 = Kamera(k.mata / u_, k.mata / u_ + k.F * 50, 44, 7, W // 2, H // 2, 9000)
    q = berdiri(b, -222, 74, 58, kepala_warga, E(x=-20 + 4 * n, y=-14), 'kain2', 'kulit', condong=-13 + 3 * n, tangan_=[(-3, 50 + 3 * n, 34), (3, 34 + 3 * n, 40)], pose=[PEGANG, PEGANG], gulung=True, langkah=-.55, gendut=.9); g1, g2 = titik(q['tangan'][0], (0, 6.5, 2.4)), titik(q['tangan'][1], (0, 6.5, 2.4)); p1 = titik(C_, (-r * .80, -6, 34)) / u_
    b.tambah('tali', [ruas(p1, g1, 1.7), ruas(g1, g2, 1.7), ruas(g2, g2 + A3(-16, -48, 6), 1.7, k=2), ruas(g2 + A3(-16, -48, 6), A3(-250, 3, 118), 1.7), gelang((-262, 3, 126), 13, 1.8), gelang((-259, 6, 124), 11, 1.8)], nama='tali tarik'); i2, o2 = jadi(b, K2, None, ((.75, .35, .5), (.5, .6, -.6)), eps=.05, SS=2, mentah=True, dalam_=(2.4, 14.), jarak=(200, 60), tepi_layar=((.9, -.3, 1.6, .9),)); ada = o2[..., 0] >= 0; ada |= (np.abs(i2.astype(int) - NAVY).sum(-1) < 9) & (cv2.dilate(ada.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0); im = cahaya_titik(im, o, f, 150, (60, 30, 6), .60, .75); im[ada] = np.clip(i2[ada].astype(np.float32) * (.98, .90, .92), 0, 255); return besar(bintik(im))
def kepala_warga(a, M):
    """penarik tali: laki-laki tua berkumis dengan topi pet datar"""
    a.tambah('kulit2', [bulat((0, 1.4, -1), (7.6, 9, 8.8)), bulat((0, -4, 1.6), (6.6, 6.8, 6.4), 3), bulat((0, -1.6, 9.4), (1.5, 1.7, 2.0), 1.4)], M, nama='wajah'); [a.tambah('kulit2', [bulat((s_ * 8.2, -.6, -.6), (1.2, 2.9, 2.0))], M, nama='telinga') for s_ in (-1, 1)]; a.tambah('rambut2', [bulat((0, 1.6, -2.6), (8.3, 8.2, 8.2)), bulat((0, -1, 9), (8.6, 9, 9), .6, op=1)], M, nama='rambut'); a.tambah('ubanan', [ruas((0, -4.6, 8.4), (s_ * 5, -6.2, 6.4), 1.3, .5) for s_ in (-1, 1)], M, nama='kumis'); a.tambah('rambut', [bulat((s_ * 3.2, 1.4, 7.9), (.9, 1.0, .7)) for s_ in (-1, 1)], M, nama='mata'); a.tambah('gelapabu', [bulat((0, 8.0, -1.2), (10.4, 3.6, 10.8)), bulat((0, 6.0, 8.6), (6.8, .9, 4.6), 1)], M @ E(x=-6), nama='topi pet')
BAHAN |= dict(tali=dict(nada=[(92, 54, 46), (150, 98, 66), (214, 156, 96)], tepi=(255, 220, 150)))
def corak_balon(C_):
    def f(p, n):
        a = np.arctan2(p[:, 0], p[:, 2]); i = np.floor((a + np.pi) / (np.pi / 7)).astype(int) % 2; jr = np.abs(((a + np.pi) / (np.pi / 7)) % 1 - .5) > .47; o = np.zeros((len(p), 4)); o[:] = (*(214, 78, 56), 0); o[i == 0, 3] = .92; o[jr] = (150, 60, 56, .9); return o
    return f
# ---------- pesawat Leyla dan misil ----------
def pagi(W, H):
    w, h = W // 2, H // 2; k = kam((0, 60, 260), (0, 78, 0), 34, W, H, 12, 3000); a = Adegan(); cadas(a, 2.0, 40, ((-420, 420), (-420, -40)), 'cadaspagi', 5); a.tambah('cadas', [bidang((0, 0, 0))], nama='tanah'); L = langit(w, h, 0, AMBER, 1.0, .56, 27, 90); im, o = jadi(a, k, L, ((.6, .5, .3), (-.4, .5, -.7)), eps=.12, SS=2, mentah=True, dalam_=(12, 80.), tebal=(1., .01), sudut=9); z = o[..., 8] * (o[..., 0] >= 0); y, x = np.mgrid[0:h, 0:w]; kb = np.round((np.clip((z - 250) / 700, 0, .72) + ((x + y) % 2 - .5) * .10) * 7) / 7; return (im * (1 - kb[..., None]) + np.array((236, 160, 116)) * kb[..., None]).astype(np.uint8)
def balon_dekat(i, W, H, x, y, jarak): k = kam((0, 0, jarak), (0, 0, 0), 34, W, H); return lepas(potret('bd', k, [dict(n=f'balon{i}', x=x, y=y, z=0, yaw=.5, tanpaRoda=True)], 34), W // 2, H // 2, kali=(.98, .86, .82), tambah=(4, 0, 4), tepi=(255, 232, 186), arah=(-1, 1))
def terbang44(n, W, H, jarak, **j): k = kam((0, -6, jarak), (0, 0, 0), 34, W, H); return lepas(potret('t4', k, [dict(n=n, tanpaRoda=True, **{**dict(x=0, y=0, z=0), **j})], 34), W // 2, H // 2, kali=(.92, .82, .84), tambah=(4, 0, 8), tepi=(255, 236, 190), arah=(-1, 1))
KERTAS = [(-9, 4, 0, 1.0, 20, 30, 10), (15, 26, -30, 1.0, -30, 60, 40), (-26, 30, -40, .9, 60, -20, 70), (22, -14, -10, .8, 24, -50, 100), (-30, -22, -30, .9, -40, 30, 160), (6, 50, -60, 1., 15, 10, 200)]
def kertas(i, u):
    """satu lembar terbakar yang berputar jatuh; u 0..1"""
    x, y, z, s, rx, ry, rz = KERTAS[i]; k = kam((0, 0, 70), (0, 0, 0), 40, 340, 340); a = Adegan(); sc = 1.5 if i == 0 else .62; M = E(x=rx + 40 * np.sin(u * 6.283), y=ry + 360 * u, z=rz) @ S_(sc); g_ = np.random.default_rng(i); gig = [bulat((g_.uniform(2, 9), -11 + j * 3.4 + g_.uniform(-1, 1), 0), (g_.uniform(3, 5), g_.uniform(2.4, 4), 3), .3, op=1) for j in range(7)]
    a.tambah('kertasbakar', [kotak((-1, 0, 0), (8.5, 11.5, .22), .1), *gig], M, 7, (.10, .14, .1, i), nama='kertas'); im, o = jadi(a, k, None, ((-.4, .6, .6), (.4, .5, -.6)), eps=.02, SS=3, mentah=True, jarak=(1, 1)); m = o[..., 0] >= 0; mk = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; p = np.linalg.inv(M); L_ = np.einsum('ij,hwj->hwi', p[:3, :3], o[..., 5:8]) + p[:3, 3]; d = np.full(m.shape, 9.)
    for q in gig: c, rr = q['M'][:3, 3], q['q']; d = np.minimum(d, (np.hypot((L_[..., 0] - c[0]) / rr[0], (L_[..., 1] - c[1]) / rr[1]) - 1) * 4)
    im[m & (d < 2.2)] = (74, 38, 40); im[m & (d < 1.3)] = (232, 96, 40); im[m & (d < .7)] = (255, 196, 90); return besar(bintik(im)), dua(mk)
BAHAN |= dict(kertasbakar=dict(nada=[(170, 122, 100), (222, 180, 138), (250, 222, 176)], tepi=(255, 240, 206), garis=False))
def langit_kertas(W, H): return langit(W // 2, H // 2 + 60, 0, AMBER, 1.0, .58, 28, 70)
# ---------- sidang di aula batu ----------
LAMPU = (44, 12, 52)
def aula(a):
    a.tambah('batuaula', [bidang((0, 0, 0))], ubah=3, u=(1.6, .05), nama='lantai'); a.tambah('batuaula', [tabung((0, 160, -20), 420, 240, 10), tabung((0, 170, -20), 330, 210, 20, 6, op=1), kotak((60, 260, 420), (420, 300, 420), 4, 6, op=1)], ubah=5, u=(6, .045), nama='dinding'); [a.tambah('batuaula', [ruas((np.sin(s) * 285, -4, -20 - np.cos(s) * 285), (np.sin(s) * 285, 330, -20 - np.cos(s) * 285), 27, 22)], ubah=5, u=(3, .07), nama='pilar') for s in np.radians((-78, -46, -14, 18, 50, 80))]
def sidang(W, H, t=0.):
    n = np.sin(t); k = kam((120, 330, 430), (0, 70, -40), 37, W, H, 5); a = Adegan(); aula(a); Q = []; a.tambah('batuaula', [kotak((0, 70, -150), (150, 7, 30), 3), kotak((-100, 32, -150), (14, 32, 22), 3), kotak((100, 32, -150), (14, 32, 22), 3)], ubah=3, u=(1.4, .1), nama='meja batu'); a.tambah('kertas', [kotak((10, 77.6, -146), (40, .5, 20), .2)], nama='peta')
    Q += [berdiri(a, -14, 78, 186, kepala_bayu, E(x=12 + 4 * n), bayu=True, tangan_=[(-20, -6, 6), (20, -6, 6)], condong=7)['bola']]
    for x, z, y_, kp, o_ in ((-46, -200, 0, kepala_solheim, dict(mantel='jas', kulit_='kulit2')), (56, -200, 0, lambda a_, M: (kepala_marsekal(a_, M), topi_marsekal(a_, M)), dict(bahan='seragam')), (-196, -40, 74, kepala_cole, {}), (-214, 66, 100, kepala_zainab, dict(kulit_='kulit', mantel='gelapabu')), (196, -56, -70, kepala_hana, dict(k=.94)), (222, 40, -92, kepala_mateo_, dict(kulit_='kulit', k=.94, gendut=1.15)), (186, 138, -124, kepala_sekar, dict(k=.94))): Q += [berdiri(a, x, z, y_, kp, E(y=3 * n, x=6), **o_)['bola']]
    a.tambah('lampu2', [bulat(LAMPU, (8, 9, 8))], nama='lampu'); a.tambah('kasurlampu2', [tabung((44, 2, 52), 9, 2, .6), *[ruas((44 + np.cos(s) * 8, 2, 52 + np.sin(s) * 8), (44 + np.cos(s) * 7, 24, 52 + np.sin(s) * 7), .7) for s in np.linspace(0, 6.28, 6)], tabung((44, 25, 52), 8.6, 1.2, .6)], nama='lentera')
    im, o = jadi(a, k, None, ((0, .30, .2), (0, .5, -.6)), eps=.08, SS=2, mentah=True, dalam_=(2.5, 14.), jarak=(1, 1)); di = np.isin(o[..., 0], [a.bahan.index('batuaula')]); b = np.zeros(di.shape, bool); Lm = A3(*LAMPU) + (3 * n, 0, 0)
    for q in Q: b |= bayang_titik(o, Lm, q, di)
    im = cahaya_titik(im, o, Lm, 400, (52, 24, 0), .30, .78); y, x = np.mgrid[0:H // 2, 0:W // 2]; im[b] = im[b] * (.36, .33, .46) + (5, 2, 9); return besar(bintik(im))
def kepala_mateo_(a, M): kepala_mateo(a, M, lambda K: None)
BAHAN |= dict(kasurlampu2=dict(nada=[(40, 26, 34), (78, 50, 46), (140, 92, 60)], tepi=(255, 220, 150)), tongkat=dict(nada=[(20, 14, 28), (34, 24, 42), (66, 50, 70)], tepi=(236, 170, 120)))
def tongkat(W, H, g=0., t=0.):
    """hanya ujung tongkat Marsekal yang bergetar; Bayu dan pengawal berjalan pergi jauh di belakang"""
    k = kam((-7, 7.0, 40), (2.4, 8.2, 0), 30, W, H, 1); a = Adegan(); a.tambah('batuaula', [bidang((0, 0, 0))], ubah=3, u=(.28, .5), nama='lantai'); a.tambah('batuaula', [gelang((0, .05, 0), 3.1, .35)], ubah=3, u=(.2, .8), nama='bekas'); G2 = T(g * .22, max(0, g) * .12, 0) @ E(z=-4 + g * .7, x=2); a.tambah('emas', [ruas((0, 1.0, 0), (0, 5.6, 0), 1.35, 1.6), gelang((0, 5.8, 0), 1.6, .4)], G2, nama='ujung emas'); a.tambah('tongkat', [ruas((0, 6, 0), (0, 60, 0), 1.35, 1.7)], G2, nama='tongkat')
    for i, (x, z) in enumerate(((3.6, 1.6), (-3.2, 2.2), (4.8, -1.4))): a.tambah('kerak', [bulat((x, .25 + abs(g) * (1.1 + i * .5), z), .28)], nama='debu')
    s = .36
    for x, z, kp, f, o_ in ((66, -900, kepala_bayu, 0., dict(bayu=True, k=.94)), (12, -884, kepala_pengawal, .5, dict(mantel='gelapabu', k=1.06)), (118, -890, kepala_pengawal, .5, dict(mantel='gelapabu', k=1.06))): m = np.sin(t + f * 6.283); berdiri(a, x, z, 180, kp, E(x=14 if o_.get('bayu') else 0), condong=6, langkah=.8 * m, tinggi=2 * abs(np.cos(t)), **o_)
    im, o = jadi(a, k, None, ((.35, .42, -.75), (-.2, .5, -.8)), eps=.015, SS=2, mentah=True, dalam_=(1.2, 14.), jarak=(40, 60), tepi_layar=((-.85, -.4, 1.7, .9),)); h, w = im.shape[:2]; y, x = np.mgrid[0:h, 0:w]; bg = o[..., 0] < 0; im[bg] = (40, 26, 48); c = k.ke((66, 100, -1000)); hz = k.ke((0, 0, -4000))[1]; bw = bg & (y > hz); im[bw] = (52, 34, 50); im[bw & (np.abs(x - c[0]) < 44)] = (226, 160, 96); bg &= ~bw; pt = bg & (np.abs(x - c[0]) < 44) & (y > c[1] - 92); im[pt] = (255, 214, 140); im[pt & (np.abs(np.abs(x - c[0]) - 44) < 2)] = (232, 150, 90); lt = (o[..., 0] == a.bahan.index('batuaula')); jl = np.abs(o[..., 5] - 66 * (-o[..., 7]) / 1000) < 30 + (-o[..., 7]) * .09; im = im.astype(np.float32); im[lt] *= .52; q = lt & (o[..., 7] < -14) & jl & ((x + y) % 2 == 0) | lt & (o[..., 7] < -120) & jl; im[q] = np.clip(im[q] * 1.3 + (70, 40, 14), 0, 255); jauh_ = (y > hz) & (y < hz + 26) & ((o[..., 0] < 0) | lt | (np.abs(im - NAVY).sum(-1) < 12) & (o[..., 8] > 90)); jauh_ &= ~((np.abs(im - (236, 160, 116)).sum(-1) < 1)); lin = np.abs(x - c[0]) < 46 + (y - hz) * 2.2; im[jauh_ & lin] = np.where(((x + y) % 2 == 0)[jauh_ & lin][:, None], (216, 152, 92), (196, 134, 86)); im[jauh_ & ~lin] = np.where(((x + y) % 2 == 0)[jauh_ & ~lin][:, None], (92, 64, 54), (78, 54, 52)); im = im.astype(np.uint8); return besar(bintik(im))
LETAK = dict(zip(('lembah',), baris(16, 520, 1))) | dict(zip(('jalan', 'isi'), baris(540, 1004, 1, 1.25))) | dict(zip(('langit', 'kertas'), baris(16, 470, 1.6, 1))) | dict(zip(('sidang', 'tongkat'), baris(490, 1004, 1.45, 1)))
uk = lambda n: (LETAK[n][1][2] - LETAK[n][1][0], LETAK[n][1][3] - LETAK[n][1][1])
def contoh_kertas(W, H):
    im = besar(bintik(langit_kertas(W, H)[:H // 2])); h, w = im.shape[:2]
    for i, (x, y) in enumerate(((.36, .60), (.75, .28), (.14, .22), (.82, .74), (.10, .86), (.52, .12))):
        p, m = kertas(i, .1 * i); X, Y = int(x * w) - 170, int(y * h) - 170; a, b = max(0, -Y), max(0, -X); c, d = min(340, h - Y), min(340, w - X); im[Y + a:Y + c, X + b:X + d][m[a:c, b:d]] = p[a:c, b:d][m[a:c, b:d]]
    return im
CONTOH = dict(lembah=lambda W, H: besar(bintik(tempel_balon(lembah(W, H), letak_balon(W // 2, H // 2), 0.))), nyala=lambda W, H: besar(bintik(tempel_balon(lembah(W, H), letak_balon(W // 2, H // 2), 1.))), jalan=lambda W, H: jalan(W, H), isi=lambda W, H: mengisi(W, H), langit=lambda W, H: satukan(pagi(W, H), terbang44('leyla', W, H, 60, yaw=-2.0, roll=.12, pitch=.10), balon_dekat(0, W, H, -33, 2, 70), balon_dekat(2, W, H, 36, -2, 78)), kertas=contoh_kertas, sidang=lambda W, H: sidang(W, H), tongkat=lambda W, H: tongkat(W, H, .3, .8))
if __name__ == '__main__':
    for n in sys.argv[1:] or CONTOH: t0 = time.time(); im = CONTOH[n](*uk('lembah' if n == 'nyala' else n)); Image.fromarray(im).save(f'{S}d-{n}.png'); print(n, im.shape[1::-1], round(time.time() - t0, 1), flush=True)
