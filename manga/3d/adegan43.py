"""Panel 3D misi 4.3 "Cermin": padang garam Uyuni, kapal Cermin, dan ruangan Marsekal. python3 adegan43.py [nama ...] -> contoh d43-*.png; bingkai dibuat lewat bingkai43.py"""
from orang import *; from susun3d import *; import adegan42b
SIANG = ((150, 86, 98), (204, 118, 100), (240, 158, 104), (250, 190, 118), (255, 214, 146), (255, 236, 190))
def matahari(im, cx, cy, r, cincin=0, warna=(255, 246, 218), kabut=1.):
    h, w = im.shape[:2]; y, x = np.mgrid[0:h, 0:w]; d = np.hypot(x - cx, y - cy); c = (x + y) % 2 == 0; f = im.astype(np.float32)
    for q, a in ((r * 2.6, .22), (r * 1.9, .34), (r * 1.45, .5)): m = (d < q) & (c | (d < q * .93)); f[m] = f[m] * (1 - a * kabut) + np.array((255, 226, 160)) * a * kabut
    if cincin: m = (np.abs(d - cincin) < 2) & c; f[m] = f[m] * .5 + np.array((255, 232, 180)) * .5
    f[d < r] = warna; m = (d >= r) & (d < r + 1.5); f[m] = (255, 214, 140); return f.astype(np.uint8)
def garam(w, h, cak, benih=5, surya=None, awan=True, geser=0):
    """langit dan cerminannya. cak = baris cakrawala"""
    n = max(cak, h - cak) + 8; L = langit(w, n, 0, SIANG, .95, .55, benih, 70)
    if awan: kumulus(L, -.05 * w, .42 * w, n * 1.02, n * .20, benih + 40, PUTIHAN, besar_=.45, puncak=[(.3, 1.), (.75, .5)]); kumulus(L, .55 * w, 1.05 * w, n * 1.02, n * .16, benih + 41, PUTIHAN, besar_=.45, puncak=[(.4, .6), (.8, 1.)])
    if surya: L = matahari(L, surya[0], n - surya[1], surya[2], surya[3] if len(surya) > 3 else 0)
    im = np.zeros((h, w, 3), np.uint8); im[:cak] = L[n - cak:]; b = h - cak; s_ = L[::-1][:b].astype(np.float32); y = np.arange(b); g_ = np.round(1.2 * np.sin(y * 1.3) * np.clip(y / 40, 0, 1) + (y % 9 == 0)).astype(int); s_ = np.stack([np.roll(s_[i], g_[i], 0) for i in range(b)]); yy, xx = np.mgrid[0:b, 0:w]; s_ = s_ * (.90, .82, .86) + (4, 0, 8); m = (desau(b, w, 26, 2.2, 9) > .80) & ((xx + yy) % 2 == 0); s_[m] = s_[m] * .5 + np.array((255, 236, 200)) * .5; im[cak:] = np.clip(s_, 0, 255); im[cak] = (255, 238, 196); im[cak + 1] = (150, 88, 96); return im
def getar(im, cak, fase, tinggi=16, kuat=1.6):
    """udara panas di atas cakrawala"""
    o = im.copy()
    for y in range(max(0, cak - tinggi), min(im.shape[0], cak + tinggi)): a = 1 - abs(y - cak) / tinggi; o[y] = np.roll(im[y], int(round(kuat * a * np.sin(y * .9 + fase))), 0)
    return o
def padang(W, H): return garam(W // 2 + 60, H // 2, H // 4, 5)
def jet_kecil(n, W, H, mata, ke, sudut, **j): k = kam(mata, ke, sudut, W, H); return lepas(potret('x', k, [dict(n=n, tanpaRoda=True, **{**dict(x=0, y=0, z=0, yaw=0), **j})], sudut), W // 2, H // 2, kali=(.80, .68, .78), tambah=(6, 2, 14), tepi=(255, 226, 170), arah=(-1, 1))
# ---------- riak pertama ----------
def riak(W, H, u, N=3):
    """u 0..1 berputar mulus: cincin menyebar dari satu kristal garam dan membengkokkan pantulan"""
    w, h = W // 2, H // 2; y, x = np.mgrid[0:h, 0:w].astype(np.float32); cx, cy = w * .44, h * .66; z = 1 / (.30 + y / h * .9); X, Y = (x - cx) * z, (y - cy) * z * 3.0; d = np.hypot(X, Y) / w; L = langit(w, h * 2, 0, SIANG, .8, .52, 8, 60); L = L[::-1]
    g_ = np.zeros((h, w), np.float32); garis_ = np.zeros((h, w), np.float32)
    for i in range(N): R_ = (i + u) / N * .62 + .02; a = np.clip(1.2 - R_ / .62, 0, 1); q = (d - R_) / (.012 + R_ * .05); g_ += np.exp(-q ** 2) * q * a * 9; garis_ = np.maximum(garis_, np.exp(-((d - R_) / (.004 + R_ * .012)) ** 2) * a)
    im = cv2.remap(L, x + g_ * np.sign(X) * .8, np.clip(y * 1.35 + g_ * 2.4 + 1.2 * np.sin(y * .7), 0, 2 * h - 1), cv2.INTER_NEAREST, borderMode=cv2.BORDER_REFLECT).astype(np.float32); im = im * (.86, .78, .84) + (4, 0, 8); c = (x + y) % 2 == 0; m = (garis_ > .55) | (garis_ > .22) & c; im[m] = im[m] * .3 + np.array((255, 244, 214)) * .7; m = (np.roll(garis_, 2, 0) > .5) & ~m; im[m] *= .62
    k = kam((0, 4.6, 17), (0, 1.0, 0), 34, W, H); a = Adegan(); r = np.random.default_rng(5); a.tambah('garam', [kotak((0, .55, 0), (.95, .95, .95), .05, M=E(y=28, x=24, z=16)), kotak((1.15, .1, .5), (.55, .55, .55), .04, M=E(y=-20, x=30, z=8)), kotak((-1.0, .15, .55), (.5, .6, .5), .04, M=E(y=50, x=-20, z=12)), kotak((.2, -.1, 1.2), (.4, .4, .4), .04, M=E(y=10, x=40))], nama='kristal'); wt, o = jadi(a, k, None, ((-.5, .7, .5), (.6, .5, -.6)), eps=.01, mentah=True, jarak=(8, 8)); m = (o[..., 0] >= 0) & (o[..., 6] > 0); ys, xs = np.nonzero(m); gx, gy = int(cx - xs.mean()), int(cy - ys.max() + 3); big = np.zeros((h, w), bool)
    big[np.clip(ys + gy, 0, h - 1), np.clip(xs + gx, 0, w - 1)] = True; im[np.clip(ys + gy, 0, h - 1), np.clip(xs + gx, 0, w - 1)] = wt[ys, xs]; t_ = cv2.dilate(big.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; im[t_ & ~big] = NAVY; pd = np.zeros((h, w), bool); yb = ys.max() + gy; pd[np.clip(2 * yb - (ys + gy), 0, h - 1), np.clip(xs + gx, 0, w - 1)] = True; pd &= ~t_ & c; im[pd] = im[pd] * .35 + np.array((240, 206, 190)) * .65; return besar(bintik(np.clip(im, 0, 255).astype(np.uint8)))
BAHAN |= dict(garam=dict(nada=[(170, 116, 122), (232, 184, 164), (255, 232, 206)], tepi=(255, 250, 232)))
# ---------- satu titik di cakrawala ----------
def titik_jauh(W, H, u): w, h = W // 2, H // 2; return besar(bintik(getar(garam(w, h, int(h * .64), 6, (w * .66, 34, 26), awan=False), int(h * .64), u * 6.283)))
# ---------- terbang persis sama ----------
def sama(W, H): w, h = W // 2 + 30, H // 2; im = garam(w, h, int(h * .90), 7, (w * .74, h * .62, 40, 66)); return im
def serupa(n, W, H): return jet_kecil(n, W, H, (0, -14, 52), (0, 0, 0), 36, yaw=-2.2, pitch=.10, roll=.52)
# ---------- kokpit berhadapan ----------
def hadap(W, H): w, h = W // 2 + 40, H // 2; return garam(w, h, int(h * .80), 9, (w * .30, 44, 34))
def hadap_jet(n, W, H): return jet_kecil(n, W, H, (30, 3, -9), (0, 0, 1), 34, **(dict(roll=np.pi, y=3.6) if n == 'cermin' else dict(y=-3.4)))
# ---------- kiri, kanan, kiri ----------
def surya_besar(W, H, u): w, h = W // 2, H // 2; im = langit(w, h, 0, SIANG, 1.0, .60, 14, 80); im = matahari(im, w * .5, h * .98, h * .56, 0, kabut=.8); y, x = np.mgrid[0:h, 0:w]; m = (desau(h, w, 60, 3.2, 15) > .66) & (y > h * .45); im[m & ((x + y) % 3 > 0)] = (255, 206, 128); im[h - 7:] = (150, 84, 92); im[h - 8] = (255, 232, 180); return besar(bintik(getar(im, h - 10, u * 6.283, 30, 2.)))
def goyang(W, H, roll): return jet_kecil('cermin', W, H, (0, -2.5, 46), (0, 0, 0), 27, yaw=0, roll=roll)
def di_bawah(W, H, u):
    """melihat ke bawah ke cermin garam: cakram cahaya yang pecah dan retakan sarang lebah"""
    w, h = W // 2, H // 2; y, x = np.mgrid[0:h, 0:w].astype(np.float32); P_ = np.random.default_rng(7); G1 = [(cx * 34 + (r % 2) * 17 + P_.uniform(-6, 6), r * 27 + P_.uniform(-5, 5)) for r in range(-1, h // 27 + 3) for cx in range(-1, w // 34 + 3)]; D_ = np.sort(np.stack([np.hypot(x - a, (y - b) * 1.15) for a, b in G1]), 0); tp = D_[1] - D_[0]; X = x + 3 * np.sin(y * .22 + u * 6.283) + 1.5 * np.sin(y * .61 - u * 6.283); d = np.hypot(X - w * .5, (y - h * .5) * 1.05) / h + ((x + y) % 2) * .03 + (desau(h, w, 9, 3, 16) - .5) * .10; n = np.array(((255, 246, 216), (255, 224, 160), (252, 192, 122), (236, 154, 108), (206, 122, 104), (170, 98, 102)), np.uint8); im = n[np.clip(np.floor((d - .20) * 9), 0, 5).astype(int)].astype(np.float32); m = (tp < 2.0); im[m] = im[m] * .55 + np.array((255, 248, 226)) * .45; m = (tp >= 2.0) & (tp < 3.6) & ((x + y) % 2 == 0); im[m] *= .86
    for i in range(3): R_ = ((i + u) / 3) * .75; q = np.abs(np.hypot(x - w * .2, (y - h * .85) * 1.6) / h - R_); m = (q < .006) & (R_ < .7); im[m] = im[m] * .4 + np.array((255, 250, 230)) * .6
    return besar(bintik(np.clip(im, 0, 255).astype(np.uint8)))
def pantul(W, H, roll):
    im, m = goyang(W, H, roll); im, m = im[::-1].copy(), m[::-1].copy(); h, w = m.shape; o, q = np.zeros_like(im), np.zeros_like(m)
    for y in range(0, h, 2): s_ = int(round(2.2 * np.sin(y * .33))) * 2; o[y:y + 2], q[y:y + 2] = np.roll(im[y:y + 2], s_, 1), np.roll(m[y:y + 2], s_, 1)
    f = o.astype(np.float32); f = f * .62 + np.array((120, 70, 84)) * .38; return f.astype(np.uint8), q & ~((np.arange(h)[:, None] // 2) % 7 == 0)
# ---------- ruangan Marsekal ----------
DINGIN = ((26, 24, 32), (60, 58, 68), (112, 110, 118), (176, 174, 176), (224, 222, 220), (246, 245, 242))
def rekaman(w, h, roll, garis_=0, kecil=1.):
    """yang diputar di layar: padang kosong, matahari pucat, dan Cermin yang bergoyang; putih dingin, tidak pernah biru"""
    im = garam(w, h, int(h * .74), 6, (w * .64, h * .26, h * .13), awan=False); W, H = w * 2, h * 2; j, m = jet_kecil('cermin', W, H, (0, -2.5, 60 / kecil), (0, 4.5, 0), 27, roll=roll); j, m = j[::2, ::2], m[::2, ::2]; im[m] = (j[m] * .5).astype(np.uint8); l = im.astype(np.float32).mean(2); y, x = np.mgrid[0:h, 0:w]; i = np.clip((l - 70) / 185 * 5.6 + ((x + y) % 2 - .5) * .6, 0, 5).astype(int); o = np.array(DINGIN, np.float32)[i]; o[(np.arange(h) + garis_) % 5 == 0] *= .80; o[np.abs((np.arange(h) - garis_ * 9) % h) < 3] *= 1.12; return np.clip(o, 0, 255).astype(np.uint8)
BAHAN |= dict(kayutua=Bh((34, 20, 32), (58, 34, 42), (92, 54, 52), (118, 72, 62), (244, 170, 106)), dindingruang=dict(nada=[(24, 18, 34), (38, 28, 48), (56, 40, 60), (18, 13, 26)], garis=False, batas=(.40, .62)), komputer=dict(nada=[(44, 40, 54), (74, 68, 82), (116, 110, 120)], tepi=(236, 232, 226)), kasurlampu=dict(nada=[(46, 40, 38), (78, 66, 54), (120, 100, 70)], tepi=(255, 220, 150)))
def meja_kerja(a, layar=True):
    a.tambah('kayutua', [kotak((0, 74, 0), (86, 2.6, 40), 1), kotak((-60, 36, 0), (22, 36, 36), 1), kotak((60, 36, 0), (22, 36, 36), 1), *[kotak((s * 60, 18 + 22 * i, 36.4), (18, 8.6, .8), .4) for s in (-1, 1) for i in range(3)]], nama='meja')
def komputer(a, M):
    a.tambah('komputer', [kotak((0, 2.4, 6), (19, 2.4, 13), 1.2), kotak((0, 19, -7.6), (19, 14.4, 1.6), 1.4, M=E(x=-12))], M, nama='komputer'); a.tambah('layar', [kotak((0, 19.2, -5.7), (16.6, 12.0, .3), .1, M=E(x=-12))], M, nama='layar'); a.tambah('kasurlampu', [tabung((13, 5.0, 12), 2.1, .7, .3)], M, nama='tombol')
BAHAN |= dict(layar=dict(nada=[(226, 224, 220), (236, 234, 230), (246, 245, 242)]))
def pasang_layar(im, o, a, k, M, isi):
    """menempel rekaman di layar komputer lewat keempat sudutnya"""
    h, w = isi.shape[:2]; L = M @ T(0, 19.2, -5.7) @ E(x=-12) @ T(0, 0, .3); q = np.float32([k.ke(titik(L, p))[:2] for p in ((-16.4, 11.8, 0), (16.4, 11.8, 0), (16.4, -11.8, 0), (-16.4, -11.8, 0))]); t = cv2.warpPerspective(isi, cv2.getPerspectiveTransform(np.float32([(0, 0), (w, 0), (w, h), (0, h)]), q), (im.shape[1], im.shape[0]), flags=cv2.INTER_NEAREST); m = o[..., 0] == a.bahan.index('layar'); im = im.copy(); im[m] = t[m]; return im
def sinar_dingin(im, o, pusat, jari, warna=(226, 224, 222), kuat=.5, dasar_=.55, pucat=0.):
    h, w = im.shape[:2]; y, x = np.mgrid[0:h, 0:w]; d = np.sqrt(sum((o[..., 5 + i] - pusat[i]) ** 2 for i in range(3))) / jari; f = np.clip(1.15 - d, 0, 1) ** 1.3; f = np.round(f * 9 + ((x + y) % 2) - .5) / 9; f = np.where(o[..., 0] < 0, 0, np.clip(f, 0, 1))[..., None]; l = im.astype(np.float32); l = l * (1 - pucat) + (l.mean(-1, keepdims=True) * (1.0, .97, 1.04)) * pucat; return np.clip(l * dasar_ + l * f * 1.0 + np.array(warna) * f * kuat * .30, 0, 255).astype(np.uint8)
def dari_belakang(W, H, t, roll=0., g=0):
    """Marsekal sendirian di depan layar"""
    k = kam((58, 150, 218), (6, 100, 0), 31, W, H); a = Adegan(); a.tambah('dindingruang', [bidang((0, 0, 0)), kotak((0, 140, -130), (400, 200, 5), 1), *[ruas((x, 0, -124), (x, 320, -124), 3) for x in (-170, -110, 110, 170)]], nama='ruang'); A = T(0, 0, -36); b = Adegan(); meja_kerja(a); M = T(0, 76.6, -4) @ S_(1.25); komputer(a, M); a.tambah('kasurlampu', [tabung((-58, 78, 6), 9, 1.4, 1), ruas((-58, 78, 6), (-62, 108, -4), 1.1), corong((-54, 104, 4), (-64, 112, -6), 13, 4, .8)], nama='lampu meja')
    n = np.sin(t); P_ = T(0, 58, 74) @ E(y=180); a.tambah('kayutua', [kotak((0, 74, 98), (25, 22, 3.4), 3), *[ruas((s * 24, 0, 98), (s * 24, 98, 99), 2.6) for s in (-1, 1)], kotak((0, 52, 76), (26, 4, 24), 3)], nama='kursi'); D_ = P_ @ T(0, 27 + .5 * n, 0) @ E(x=5); B, H_, L = badan(a, P_, D_, 'seragam', 1.0, .95); epolet(a, D_, 1.0); kerah(a, D_, 'seragam', 1.0); kp = T(*titik(D_, (0, 29.4, 3.0))) @ E(y=180 + 2 * n, x=10 + 3 * n); leher(a, L, titik(kp, (0, -6, -2)), 'kulit2', 5); kepala_marsekal(a, kp); [lengan(a, B[i], A3(-s * 24, 80, 34), A3(-s, -.7, .3), A3(0, -1, 0), s, LEPAS, 'seragam', False, 1., A3(s * .3, 0, -1), None, 'sarung' if s > 0 else 'kulit2') for i, s in ((0, -1), (1, 1))]
    im, o = jadi(a, k, None, ((.0, .35, -.9), (0, .55, -.95)), eps=.05, SS=2, mentah=True, dalam_=(2.5, 14.), jarak=(3, 120), tepi_layar=((-.85, -.5, 1.7, .9), (.85, -.5, 1.7, .9))); im = sinar_dingin(im, o, (0, 100, 10), 120, kuat=.6, dasar_=.50, pucat=.35); im = pasang_layar(im, o, a, k, M, rekaman(150, 108, roll, g)); y, x = np.mgrid[0:H // 2, 0:W // 2];  return besar(bintik(im))
def layar_dekat(W, H, roll, g, tekan=0.):
    """layar kecil dari dekat, ibu jari tua di tombol"""
    k = kam((8, 36, 60), (3.2, 10.5, 0), 34, W, H, 6); a = Adegan(); a.tambah('kayutua', [bidang((0, 0, 0))], nama='meja'); a.tambah('dindingruang', [kotak((0, 60, -60), (200, 100, 4), 1)], nama='dinding'); M = np.eye(4); komputer(a, M); u = A3(10.6, 6.6 - tekan * .8, 13.0); tangan(a, arahkan(u + A3(8.5, 4.4, 9.5), u + A3(-1.5, -.6, -3), (-.35, -.9, .25)), 1, dict(jari=[(46, 60, 34), (52, 64, 36), (56, 66, 36), (58, 62, 34)], jempol=(26, 8, 10)), 'kulit2', .92); a.tambah('seragam', [ruas(u + A3(10, 5, 11), u + A3(30, 12, 34), 4.6, 6.4)], nama='lengan'); a.tambah('emas', [gelang((0, 6, 0), 5.0, .7)], arahkan(u + A3(10, 5, 11), u + A3(30, 12, 34)), nama='pita lengan')
    im, o = jadi(a, k, None, ((-.2, .55, .3), (-.6, .6, -.4)), eps=.02, SS=2, mentah=True, jarak=(20, 30), dalam_=(1.2, 9.), tepi_layar=((-.8, -.6, 1.7, .9),)); im = sinar_dingin(im, o, (0, 14, 2), 40, kuat=.45, dasar_=.46, pucat=.4); return besar(bintik(pasang_layar(im, o, a, k, M, rekaman(190, 137, roll, g, 1.5))))
def lampu_meja(W, H, t, nyala_=True):
    """dari sudut langit-langit: seluruh ruangan, terang atau gelap"""
    n = np.sin(t); k = kam((172, 246, 196), (-10, 62, -14), 36, W, H, 6); a = Adegan(); a.tambah('dindingruang', [bidang((0, 0, 0)), kotak((0, 150, -136), (420, 200, 6), 1), kotak((-190, 150, 0), (6, 200, 420), 1)], nama='ruang'); a.tambah('kayutua', [kotak((-120, 100, -129), (30, 100, 2.4), 1), kotak((-120, 100, -128), (23, 38, 3), 1, op=1)], nama='pintu'); a.tambah('emas', [bulat((-96, 96, -124), 3)], nama='gagang'); meja_kerja(a); M = T(26, 76.6, -6) @ E(y=-16); komputer(a, M); a.tambah('kasurlampu', [tabung((-44, 78, 2), 9, 1.4, 1), ruas((-44, 78, 2), (-50, 110, -6), 1.1), corong((-40, 104, 4), (-52, 114, -8), 14, 4, .8)], nama='lampu meja')
    if nyala_: a.tambah('lampu2', [bulat((-42, 105, 2), 6)], nama='bohlam')
    a.tambah('karet', [kotak((58, 77.2, 14), (9, .5, 12), .2, M=E(y=24))], nama='foto telungkup'); a.tambah('kayutua', [kotak((22, 52, 74), (24, 3, 23), 2), kotak((26, 84, 98), (24, 32, 3), 3, M=E(y=14)), *[ruas((x, 0, z), (x, 52, z), 2) for x in (2, 42) for z in (56, 94)]], nama='kursi')
    P_ = T(-32, 92, 60) @ E(y=186, x=10); D_ = P_ @ T(0, 26, 2) @ E(x=30 + n); B, H_, L = badan(a, P_, D_, 'seragam', 1.0, .92); epolet(a, D_, 1.0); kerah(a, D_, 'seragam', 1.0); kp = T(*titik(D_, (0, 29, 5))) @ E(y=186, x=36 + 2 * n); leher(a, L, titik(kp, (0, -6, -2)), 'kulit2', 5); kepala_marsekal(a, kp)
    for i, s in ((0, -1), (1, 1)): kaki(a, H_[i], H_[i] * (1, 0, 1) + A3(-s * 6, 9, 6), A3(0, .2, -1), A3(-s * .2, 0, -1), 'seragam', 1.05)
    lengan(a, B[0], A3(-40, 82, 14), (1, -.6, .4), (0, -1, 0), -1, TUNJUK, 'seragam', False, 1., A3(-.2, -.6, -1), None, 'kulit2'); lengan(a, B[1], A3(-70, 79, 24), (-1, -.4, .4), (0, -1, 0), 1, LEPAS, 'seragam', False, 1., A3(.2, -.1, -1), None, 'sarung')
    if nyala_: im, o = jadi(a, k, None, ((-.10, .42, -.62) if False else (.05, .75, -.35), (-.2, .6, -.7)), eps=.06, SS=2, mentah=True, dalam_=(2.5, 14.), jarak=(260, 200))
    else: im, o = jadi(a, k, None, ((.3, .5, -.6), (.2, .6, -.7)), eps=.06, SS=2, mentah=True, dalam_=(2.5, 14.), jarak=(5, 200))
    h, w = im.shape[:2]; y, x = np.mgrid[0:h, 0:w]
    if nyala_:
        Lp_ = A3(-42, 100, 2); X = o[..., 5:8] - Lp_; d = np.linalg.norm(X, axis=-1) / 260; f = np.clip(1.25 - d, 0, 1) ** 1.1; f = np.round(f * 11 + ((x + y) % 2) - .5) / 11; im = np.clip(im * (.72 + 1.25 * f)[..., None] + np.array((44, 24, 4)) * f[..., None], 0, 255)
        # bayangan besar Marsekal di dinding belakang dan lantai: proyeksi dari titik lampu
        org = [(titik(kp, (0, 1, 0)), 11), (titik(D_, (0, 8, 0)), 17), (titik(D_, (-14, 8, 0)), 9), (titik(D_, (14, 8, 0)), 9), (titik(P_, (0, 4, 0)), 15), (titik(P_, (0, -22, 0)), 13), (A3(-32, 40, 62), 11)]; nd = X / (np.linalg.norm(X, axis=-1, keepdims=True) + 1e-6); jr = np.linalg.norm(X, axis=-1); bay = np.zeros((h, w), bool)
        for c, r in org: v = c - Lp_; p_ = nd @ v; bay |= (np.linalg.norm(v - nd * p_[..., None], axis=-1) < r) & (p_ > 0) & (jr > p_ + r)
        q = bay & (o[..., 0] == a.bahan.index('dindingruang')); im[q] = im[q] * (.42, .36, .46)
    else: im = sinar_dingin(im, o, (26, 96, 10), 120, kuat=.5, dasar_=.30, pucat=.55)
    return besar(bintik(pasang_layar(im.astype(np.uint8), o, a, k, M, rekaman(80, 58, 0.))))
def gagang(W, H, bay=0., getar_=0.):
    """ketukan di pintu: gagang, celah cahaya, dan bayangan orang di luar"""
    k = kam((-20, 16, 60), (2, 2, 0), 34, W, H, 4); a = Adegan(); G2 = T(getar_ * .5, 0, 0); a.tambah('kayutua', [kotak((-40, 0, -4), (60, 90, 4), .6), kotak((-44, 26, .2), (44, 22, 1.4), 1, op=1), kotak((-44, -40, .2), (44, 34, 1.4), 1, op=1)], G2, 2, (.35, .08), nama='daun pintu'); a.tambah('baja', [tabung((4, 0, .6), 6.2, .8, .4, M=R('x', 90)), ruas((4, 0, 0), (4, 0, 7), 1.9), bulat((4, 0, 11), (5.6, 5.6, 4.4), 1)], G2, nama='gagang'); a.tambah('dindingruang', [kotak((50, 0, -2), (22, 90, 6), 1)], nama='kusen')
    im, o = jadi(a, k, None, ((-.5, .6, .55), (.9, .2, -.1)), eps=.02, mentah=True, jarak=(26, 20), tepi_layar=((.95, -.2, 2.2, .95),)); h, w = im.shape[:2]; y, x = np.mgrid[0:h, 0:w]; m = (o[..., 0] < 0); Yv = (h / 2 - y) / h; g_ = np.array((255, 214, 140)); gelap = np.abs(Yv - .06 + .0 * x) < .02; im = im.astype(np.float32); im[m] = g_; b = m & (np.abs(x - x[m].mean() if m.any() else 0) >= 0) & ((Yv < .28 * bay + .02 * np.sin(y * .1)) & (Yv > -.40)) & (bay > .05); im[b] = (92, 52, 60); im *= .74; im[m & ~b] = g_; return besar(bintik(np.clip(im, 0, 255).astype(np.uint8)))
LETAK = dict(zip(('padang',), baris(16, 456, 1))) | dict(zip(('riak', 'titik'), baris(478, 1004, 1, 1.1))) | dict(zip(('sama', 'hadap'), baris(16, 500, 1, 1))) | dict(zip(('goyang', 'bawah'), baris(520, 1004, 1.15, 1))) | dict(zip(('marsekal', 'layar'), baris(16, 500, 1.2, 1))) | dict(zip(('lampu', 'gagang'), baris(520, 1004, 1.6, 1)))
uk = lambda n: (LETAK[n][1][2] - LETAK[n][1][0], LETAK[n][1][3] - LETAK[n][1][1])
def satukan(im, *lap):
    im = besar(bintik(im)) if im.shape[0] < 330 else im.copy()
    for j, m in lap: q = (im.shape[1] - j.shape[1]) // 2; im[:, q:q + j.shape[1]][m] = j[m]
    return im
CONTOH = dict(padang=lambda W, H: satukan(padang(W, H)), riak=lambda W, H: riak(W, H, .4), titik=lambda W, H: titik_jauh(W, H, 0), sama=lambda W, H: satukan(sama(W, H), (np.roll(serupa('cermin', W, H)[0], -130, 1), np.roll(serupa('cermin', W, H)[1], -130, 1)), (np.roll(serupa('alap', W, H)[0], (110, 110), (0, 1)), np.roll(serupa('alap', W, H)[1], (110, 110), (0, 1)))), hadap=lambda W, H: satukan(hadap(W, H), hadap_jet('alap', W, H), hadap_jet('cermin', W, H)), goyang=lambda W, H: satukan(surya_besar(W, H, 0), goyang(W, H, .45)), bawah=lambda W, H: satukan(di_bawah(W, H, 0), pantul(W, H, .45)), marsekal=lambda W, H: dari_belakang(W, H, 0), layar=lambda W, H: layar_dekat(W, H, .4, 0), lampu=lambda W, H: lampu_meja(W, H, 0), gelap=lambda W, H: lampu_meja(W, H, 0, False), gagang=lambda W, H: gagang(W, H, 1.))
if __name__ == '__main__':
    for n in sys.argv[1:] or CONTOH: t0 = time.time(); im = CONTOH[n](*uk('lampu' if n == 'gelap' else n)); Image.fromarray(im).save(f'{S}d-{n}.png'); print(n, im.shape[1::-1], round(time.time() - t0, 1), flush=True)
