"""Panel 3D dan kode untuk tujuh perbaikan plot (docs/naskah/vo/TAMBAHAN-PLOT.md) dan cutscene "Persimpangan". SPOILER.
Pakai: KERJA3D=... python3 adegan_tambahan.py [nama ...] -> bingkai penuh <nama>-<nn>.png di folder gT di folder kerja. Bingkai 00 adalah latarnya; sisip.py hanya menyimpan daerah yang berubah."""
from adegan6 import *
import adegan43 as U43
from susun3d import baris
GT = S + 'gT/'; os.makedirs(GT, exist_ok=True); HURUF = f'{AL}/../huruf/caveat.woff'
def LETAK_(*b):
    out = {}
    for y0, y1, *n in b: out |= dict(zip([q[0] for q in n], baris(y0, y1, *[q[1] for q in n])))
    return out
LETAK = (LETAK_((16, 1004, ('foto13', 1))) | LETAK_((16, 1004, ('tapak', 1))) | LETAK_((16, 500, ('goresan', 1)), (520, 1004, ('cakrawala', 1))) | LETAK_((16, 500, ('pelat', 1)), (520, 1004, ('lepas', 1))) | LETAK_((16, 1004, ('cermin51', 1))) | LETAK_((16, 1004, ('udara', 1)))
         | LETAK_((16, 1004, ('perintah', 1))) | LETAK_((16, 1004, ('jaga', 1))) | LETAK_((16, 500, ('pantai', 1)), (520, 1004, ('alpensimpang', 1), ('gurunsimpang', 1))) | LETAK_((16, 500, ('kapur', 1), ('pelabuhan', 1.25)), (520, 1004, ('pintu', 1), ('kotaemas', 1.15))))
def uk(n): x0, y0, x1, y1 = LETAK[n][1]; return (x1 - x0) // 2, (y1 - y0) // 2
def simpan_(n, i, im): Image.fromarray(besar(im) if im.shape[0] < 600 and im.shape[0] * 2 == LETAK[n][1][3] - LETAK[n][1][1] else im).save(f'{GT}{n}-{i:02d}.png')
CEK = lambda h, w: np.mgrid[0:h, 0:w].sum(0) % 2
def proyeksi(K, w, h, P):
    """titik dunia -> piksel gambar, kamera yang sama dengan gua56.ts"""
    m, k = np.array(K['mata'], float), np.array(K['ke'], float); f = k - m; f /= np.linalg.norm(f); r = np.cross(f, (0, 1., 0)); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.radians(K.get('putar', 0)); r, u = r * math.cos(t) + u * math.sin(t), u * math.cos(t) - r * math.sin(t); d = np.array(P, float) - m; z = d @ f; q = h / 2 / math.tan(math.radians(K['sudut'] / 2)); return w / 2 + d @ r / z * q, h / 2 - d @ u / z * q
def sel_garam(X, Z, c, benih=7):
    """pola segi garam: jarak (satuan dunia) ke garis batas sel yang terdekat"""
    r = r_(benih).uniform(-.27, .27, (128, 128, 2)); R0 = np.floor(Z / (c * .866)).astype(int); d1 = np.full(X.shape, 9e9); d2 = d1.copy()
    for a in (-1, 0, 1, 2):
        b = R0 + a; C0 = np.floor(X / c - (b % 2) * .5).astype(int)
        for e in (-1, 0, 1, 2): k = C0 + e; j = r[b % 128, k % 128]; d = np.hypot(X - (k + (b % 2) * .5 + j[..., 0]) * c, Z - (b + j[..., 1]) * c * .866); d2 = np.where(d < d1, d1, np.minimum(d2, d)); d1 = np.minimum(d1, d)
    return (d2 - d1) / 2
# ---------- goresan di garam: KARAM INI RAKA, satu garis tipis tiap coretan, ditulis dengan ujung sayap. Satuannya tinggi huruf ----------
HRF = dict(K=(.72, [[(0, 0), (.03, 1.06)], [(.66, 1.02), (.02, .46), (.74, -.04)]]), A=(.78, [[(-.04, -.03), (.36, 1.05), (.80, -.05)], [(.10, .36), (.70, .33)]]), R=(.70, [[(.02, -.05), (0, 1.03), (.46, .96), (.60, .74), (.42, .54), (.02, .47), (.70, -.06)]]), M=(.94, [[(0, -.04), (.10, 1.04), (.48, .34), (.84, 1.05), (.96, -.05)]]), I=(.12, [[(.06, -.05), (.04, 1.04)]]), N=(.76, [[(0, -.05), (.03, 1.03), (.72, .0), (.74, 1.06)]]))
def goresan():
    """daftar ruas (x0, z0, x1, z1). Dipakai apa adanya di 4.3 dan 6.0"""
    r = r_(41); L = []
    for baris_, z0, x0 in (('KARAM', .0, -2.35), ('INI RAKA', 1.55, -2.75)):
        x = x0
        for h in baris_:
            if h == ' ': x += .55; continue
            w, G = HRF[h]; mir = r.uniform(-.05, .05); dy = r.uniform(-.06, .06); s = r.uniform(.94, 1.06)
            for g in G:
                P = np.array(g) * s; P = np.stack([P[:, 0] + P[:, 1] * mir + x, z0 + 1 - P[:, 1] + dy], 1); u = np.linspace(0, 1, 9)
                for a, b in zip(P, P[1:]): q = a + (b - a) * u[:, None]; n = np.array((-(b - a)[1], (b - a)[0])); q = q + n * (.028 * np.sin(u * np.pi) * r.choice((-1, 1)))[:, None]; L += [(*c, *d) for c, d in zip(q, q[1:])]
            x += w * s + .30
    return np.array(L, np.float32)
RUAS = goresan(); lipat = lambda v, n: np.abs(((v + n * 400) % (2 * n)) - n).clip(0, n - 1).astype(np.float32)   # tekstur dicerminkan, jadi tidak ada sambungan
def jarak_ruas(X, Z, R=RUAS):
    d = np.full(X.shape, 99., np.float32)
    for x0, z0, x1, z1 in R: vx, vz = x1 - x0, z1 - z0; u = np.clip(((X - x0) * vx + (Z - z0) * vz) / (vx * vx + vz * vz + 1e-9), 0, 1); d = np.minimum(d, np.hypot(X - x0 - u * vx, Z - z0 - u * vz))
    return d
def padang(w, h, mata, ke, sudut, lebar=.022, t=0., surut=0., retak=30., pantul=True):
    """padang garam berair dari mata di atas tanah. mata (x, tinggi, z), ke (x, 0, z), z ke bawah halaman. surut 0..1 = air yang mulai menutupi goresan dari kejauhan"""
    m, k = np.array(mata, float), np.array(ke, float); f = k - m; f /= np.linalg.norm(f); a = np.array((0, 0, -1.)) if abs(f[1]) > .999 else np.array((0, 1., 0)); r = np.cross(f, a); r /= np.linalg.norm(r); u = np.cross(r, f); y, x = np.mgrid[0:h, 0:w].astype(np.float32); q = math.tan(math.radians(sudut / 2)); px, py = (x - w / 2) / (h / 2) * q, (h / 2 - y) / (h / 2) * q
    D = f[None, None] + px[..., None] * r + py[..., None] * u; D /= np.linalg.norm(D, axis=-1, keepdims=True); tanah = D[..., 1] < -.004; s = np.where(tanah, -m[1] / np.minimum(D[..., 1], -.004), 0); X, Z = m[0] + D[..., 0] * s, m[2] + D[..., 2] * s; jauh = np.clip(s * abs(f[1]) / 6, 0, 1); cek = CEK(h, w)
    P = np.array(U43.SIANG, np.float32); az = np.arctan2(D[..., 0], -D[..., 2] + 1e-6); el = np.clip(np.abs(D[..., 1]), 0, 1); aw = desau(512, 1024, 90, 13, 8) * .7 + desau(512, 1024, 26, 5, 9) * .3
    U_ = (X * 26 + az * 130) if f[1] < -.7 else (az * 300); V_ = (Z * 20) if f[1] < -.7 else (el * 420 + 1.6 * np.sin(y * .9 + t * 6.283) * (1 - jauh)); tx = cv2.remap(aw.astype(np.float32), lipat(U_, 1024), lipat(V_, 512), cv2.INTER_NEAREST); nada = 3.7 - 1.3 * el ** .7 + (tx - .5) * 2.3 + (cek - .5) * .55; im = np.where(tanah[..., None], np.array(((214, 138, 112), (230, 162, 122), (244, 190, 140), (252, 210, 160), (255, 226, 184), (255, 238, 208)), np.float32)[np.clip(nada + .1, 1, 5).astype(int)], P[np.clip(nada, 1.6, 5).astype(int)])   # garam pucat, genangan yang tenang, tanpa belang gelap
    if f[1] > -.7: pass
    # pola segi garam seperti di panel sebelumnya: jelas sampai setengah jarak pandang, lalu menipis
    if retak: kaki_ = s * 2 * q / h / np.maximum(.12, np.abs(D[..., 1])) ** .5; e = sel_garam(X, Z, retak); tb = np.maximum(retak * .016, kaki_ * .5); dk = np.clip(1.5 - kaki_ / (retak * .20), 0, 1); acak_ = desau(h, w, 3, 2, 91); c1 = tanah & (e < tb) & (acak_ < dk * 1.1); c2 = tanah & (e < tb * 2.1) & ~c1 & (cek == 0) & (acak_ < dk); im[c2] = im[c2] * .6 + np.array((255, 244, 222)) * .4; im[c1] = im[c1] * .25 + np.array((255, 250, 236)) * .75; b_ = tanah & (np.roll(c1, 1, 0)) & ~c1 & ~c2; im[b_] *= (.92, .86, .86)
    # goresannya: kerak garam putih yang terangkat, bayangan di satu sisi, remah di tepinya
    d = jarak_ruas(X, Z) + (cv2.remap(desau(512, 512, 7, 5, 21).astype(np.float32), lipat(X * 170, 512), lipat(Z * 170, 512), cv2.INTER_NEAREST) - .5) * lebar * .9; kaki = s * 2 * q / h / np.maximum(.12, np.abs(D[..., 1])) ** .5; lb = np.maximum(lebar, kaki * .55); d2 = jarak_ruas(X - lebar * .9, Z - lebar * 1.1); ht = np.ones_like(d, bool)
    if surut: bt = desau(h, w, 60, 5, 33); ht = ~(tanah & (bt * .75 + np.clip((y / h - .2) * .9, 0, 1) < surut))
    by = tanah & (d2 < lb * 1.1) & ht; im[by] = im[by] * (.60, .48, .56); tp = tanah & (d < lb * 1.7) & (cek == 0); im[tp] = im[tp] * .45 + np.array((255, 240, 214)) * .55; it = tanah & (d < lb); im[it & ht] = (255, 252, 240); im[it & ~ht & (cek == 0)] = im[it & ~ht & (cek == 0)] * .6 + np.array((255, 244, 220)) * .4; im[tanah & (d < lb * .45) & ht & (tx > .55)] = (236, 208, 190)
    return np.clip(im, 0, 255).astype(np.uint8), tanah, s, (X, Z), y
def g_goresan(n='goresan'):
    w, h = uk(n); im, *_ = padang(w, h, (-2.1, .27, 1.25), (-1.28, 0, 1.73), 50, .018, retak=.11); simpan_(n, 0, bintik(im, 3.))
def g_cakrawala(n='cakrawala'):
    w, h = uk(n); N = 14; cak = int(h * .40)
    L, _ = U43.padang(w * 2, h * 2), 0; L = langit(w, h, 0, U43.SIANG, .95, .55, 15, 70); L = kumulus(L, -.05 * w, .34 * w, cak * 1.02, cak * .62, 45, PUTIHAN); L = kumulus(L, .62 * w, 1.05 * w, cak * 1.02, cak * .5, 46, PUTIHAN); L = surya(L, int(w * .47), int(cak * .46), 15, pijar=((255, 236, 170), (252, 206, 126)))
    for i in range(N):
        im, tn, s, (X, Z), y = padang(w, h, (-2.9, .17, 1.35), (-1.3, 0, 1.5), 50, .017, t=i / 7, surut=.06 + .62 * i / (N - 1), retak=.09); a = int(np.argmax(tn.any(1))); b = np.zeros_like(im); b[:] = im; b[:a] = L[cak - a:cak] if a <= cak else cv2.copyMakeBorder(L[:cak], a - cak, 0, 0, 0, cv2.BORDER_REFLECT); b[a] = (150, 86, 92); kol = np.abs(np.arange(w)[None] - w * .47 - 5 * np.sin(y * .33 + i) * np.clip((y - a) / 40, 0, 1)) < 4 + (y - a) * .09 + 3 * np.sin(y * .9 + i * 2); kl = tn & kol & (np.sin(y * 1.1 + i * 1.7 + np.arange(w)[None] * .05) > .15) & (CEK(h, w) == 0); b[kl] = (255, 246, 214); simpan_(n, i, bintik(b, 3.))
def g_udara(n='udara'):
    """foto udara dari belasan kilometer: bentuk goresan yang sama persis, seluruhnya masuk bingkai, pinggir foto arsip"""
    w, h = uk(n); y, x = np.mgrid[0:h, 0:w].astype(np.float32); sk = 7.5 / w; X, Z = (x - w / 2) * sk + .30, (y - h / 2) * sk + 1.27; cek = CEK(h, w); P = np.array(((120, 66, 84), (164, 96, 94), (206, 138, 112), (232, 176, 132), (246, 206, 160), (252, 226, 186)), np.float32); tx = desau(h, w, 120, 60, 61) * .6 + desau(h, w, 30, 12, 62) * .4; im = np.array(((206, 142, 116), (226, 166, 130), (240, 190, 148), (248, 208, 168), (253, 224, 188)), np.float32)[np.clip(2.3 + (tx - .5) * 2.4 + (desau(h, w, 11, 11, 66) - .5) * 1.2 + (cek - .5) * .5, 0, 4).astype(int)]; e = sel_garam(X, Z, .135, 9); q_ = desau(h, w, 3, 3, 68); z = (e < sk * .75) & (q_ < .60); im[z] = im[z] * .55 + np.array((255, 238, 212)) * .45; im[(e >= sk * .75) & (e < sk * 1.5) & (cek == 0) & (q_ < .42)] += 8; gen = desau(h, w, 64, 52, 69); g1 = gen > .69; im[g1] = im[g1] * .55 + np.array((250, 196, 150)) * .45
    th = jarak_ruas(X + .2 * 0, Z); bt = (desau(h, w, 9, 7, 63) - .5) * .014; aw = desau(h, w, 90, 34, 64); pass
    d2 = jarak_ruas(X - .02, Z - .024); im[d2 < .026] *= (.62, .50, .58); im[(th + bt < .036) & (cek == 0)] = (255, 240, 214); im[th + bt < .022] = (255, 252, 242)
    # kabut tipis di pinggir, tepi pantai garam di sudut, dan bayangan awan
    for cx, cz, rr_ in ((-3.5, 3.75, .8), (4.1, -1.15, .95)): e = np.hypot((X - cx) / 1.5, Z - cz) + (desau(h, w, 40, 24, int(70 + cx)) - .5) * .5; m = e < rr_; im[m] = np.array(((96, 52, 66), (128, 72, 76), (160, 96, 88)))[np.clip((desau(h, w, 12, 8, 75) * 3 + (cek - .5) * .6), 0, 2).astype(int)][m]; im[(e >= rr_) & (e < rr_ + .05)] = (250, 226, 190)
    im = bintik(np.clip(im, 0, 255).astype(np.uint8), 6.); b = 13; im[:b] = im[-b:] = (244, 236, 220); im[:, :b] = im[:, -b:] = (244, 236, 220); im[b:b + 1, b:-b] = im[-b - 1:-b, b:-b] = (120, 92, 92); im[b:-b, b:b + 1] = im[b:-b, -b - 1:-b] = (120, 92, 92)
    for X_, Y_ in ((w * .5, h * .5), (w * .25, h * .25), (w * .75, h * .25), (w * .25, h * .75), (w * .75, h * .75)): X_, Y_ = int(X_), int(Y_); im[Y_, X_ - 5:X_ + 6] = im[Y_ - 5:Y_ + 6, X_] = (96, 60, 72)
    simpan_(n, 0, im)
# ---------- butir damar di foto lama (1.3 dan 6.0) ----------
def foto_butir(w, h):
    """butir bening berwarna madu, penggaris di sampingnya, tulisan tangan di bawahnya; kertas foto yang menguning"""
    im = np.zeros((h, w, 3), np.float32); y, x = np.mgrid[0:h, 0:w].astype(np.float32); cek = CEK(h, w); q = desau(h, w, 40, 26, 7); im[:] = np.array(((222, 206, 178), (236, 222, 196), (246, 236, 214)))[np.clip(1 + (q - .5) * 4 + (cek - .5) * .5, 0, 2).astype(int)]; bx0, by0, bx1, by1 = int(w * .045), int(h * .055), int(w * .955), int(h * .735); g = np.array(((150, 138, 142), (172, 160, 162), (196, 186, 184), (214, 206, 200)))[np.clip(2.5 - np.hypot((x - w * .46) / w, (y - h * .36) / h) * 3.4 + (cek - .5) * .55 + (desau(h, w, 60, 40, 9) - .5) * 1.2, 0, 3).astype(int)]; m = (x >= bx0) & (x < bx1) & (y >= by0) & (y < by1); im[m] = g[m]
    # penggaris
    ry, rh = by1 - int(h * .125), int(h * .095); r = m & (y >= ry) & (y < ry + rh); im[r] = np.where(cek[..., None] == 0, (226, 190, 120), (232, 200, 134))[r]; im[m & (np.abs(y - ry) < 1)] = (96, 60, 60); im[m & (np.abs(y - ry - rh) < 1)] = (96, 60, 60); mm = w * .0172; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', max(9, int(h * .036)))
    for i in range(int((bx1 - bx0) / mm) + 1): X = int(bx0 + 5 + i * mm); p = rh * (.52 if i % 10 == 0 else .38 if i % 5 == 0 else .24); im[int(ry):int(ry + p), X:X + (2 if i % 10 == 0 else 1)][(np.ones((int(ry + p) - int(ry), min(2 if i % 10 == 0 else 1, w - X)), bool)) & (X < bx1)] = (70, 44, 54)
    # bayangan dan cahaya madu yang jatuh di meja, lalu butirnya
    cx, cy, R = w * .46, h * .375, mm * 8.2; sx, sy = cx + R * .34, cy + R * .92; e = np.hypot((x - sx) / (R * 1.25), (y - sy) / (R * .42)); im[m & (e < 1)] *= .62; kl = np.hypot((x - sx - R * .25) / (R * .8), (y - sy) / (R * .24)); im[m & (kl < 1) & ((kl < .6) | (cek == 0))] = (246, 190, 92); im[m & (kl < .38)] = (255, 226, 150)
    tp = 1 + .05 * np.sin(3 * np.arctan2(y - cy, x - cx) + 1) + .025 * np.sin(5 * np.arctan2(y - cy, x - cx)); d = np.hypot(x - cx, (y - cy) * 1.06) / (R * tp); nx, ny = (x - cx) / R, (y - cy) / R; H_ = np.array(((150, 74, 34), (198, 112, 38), (234, 154, 50), (250, 190, 78), (255, 218, 122), (255, 240, 180)), np.float32); nl = 2.0 + 2.6 * np.clip(nx * .55 + ny * .75, -1, 1) + .9 * (1 - d) + (desau(h, w, 34, 22, 12) - .5) * 1.1 + (cek - .5) * .55; im[d < 1] = H_[np.clip(nl, 0, 5).astype(int)][d < 1]; im[(d >= .97) & (d < 1.03)] = (70, 30, 34)
    r2 = r_(5)
    for _ in range(9): a, b = r2.uniform(0, 6.28), r2.uniform(.1, .68); u = np.hypot(x - cx - R * b * math.cos(a), y - cy - R * b * math.sin(a)); z = r2.uniform(1.4, 3.4); im[u < z] = (255, 232, 160); im[(u >= z) & (u < z + 1)] = (170, 88, 32)
    kb = np.hypot((nx + .38) * 1.5 + (ny + .46) * .8, (ny + .46) * 1.9 - (nx + .38) * .6); im[(kb < .24) & (d < .95)] = (255, 250, 228); im[(np.hypot(nx + .12, ny + .70) < .05)] = (255, 250, 228)
    o = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)); k = 3; t1 = ['digenggam anak itu', 'waktu ditemukan.']; f = ImageFont.truetype(HURUF, int(h * .125 * k)); q_ = Image.new('L', (w * k, h * k)); dr = ImageDraw.Draw(q_); [dr.text((w * k * (.08 + .05 * i), (by1 + h * (-.006 + .108 * i)) * k), s, font=f, fill=255) for i, s in enumerate(t1)]; a = np.array(q_.rotate(1.6, resample=Image.BICUBIC).resize((w, h), Image.LANCZOS)) > 96; im = np.array(o); im[a] = (52, 52, 104)
    im[:2] = im[-2:] = (120, 92, 88); im[:, :2] = im[:, -2:] = (120, 92, 88); return bintik(im, 4.)
def g_foto13(n='foto13'):
    """fotonya dijepit di halaman map: kertas map di tepinya, klip logam di atas"""
    w, h = uk(n); y, x = np.mgrid[0:h, 0:w]; cek = CEK(h, w); im = np.array(((196, 164, 130), (216, 186, 150), (232, 206, 170)))[np.clip(1 + (desau(h, w, 50, 30, 3) - .5) * 4 + (cek - .5) * .5, 0, 2).astype(int)].astype(np.uint8); d = ImageDraw.Draw(q := Image.fromarray(im))
    for i in range(22): Y = int(h * .05 + i * h * .046); d.line([(int(w * .03), Y), (int(w * (.97 - .1 * ((i * 7) % 3))), Y)], fill=(176, 142, 118))
    im = np.array(q); fw, fh = int(w * .80), int(h * .90); f = foto_butir(fw, fh); M = cv2.getRotationMatrix2D((fw / 2, fh / 2), 2.2, 1); M[:, 2] += (w / 2 - fw / 2, h * .525 - fh / 2); a = cv2.warpAffine(np.full((fh, fw), 255, np.uint8), M, (w, h)) > 127; z = cv2.warpAffine(f, M, (w, h), flags=cv2.INTER_NEAREST); by = np.roll(a, (7, 6), (0, 1)) & ~a; im[by & ((cek == 0) | (np.roll(a, (3, 3), (0, 1))))] = (112, 74, 72); im[a] = z[a]
    o = Image.fromarray(im); d = ImageDraw.Draw(o); X = int(w * .5)   # klip kertas
    for off, c in ((2, (80, 56, 66)), (0, (196, 198, 212))): d.rounded_rectangle([X - 13 + off, -30, X + 13 + off, int(h * .125) + off], 12, outline=c, width=4); d.rounded_rectangle([X - 7 + off, -30, X + 7 + off, int(h * .095) + off], 7, outline=c, width=3)
    simpan_(n, 0, bintik(np.array(o), 3.))
# ---------- kertas Fajar di antara dua pelat ----------
def kertas_gosong(w, h):
    """kertas yang sama dengan di piring Sekar: cokelat, tepinya terbakar. RGBA"""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); cek = CEK(h, w); e = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)); g = e + (desau(h, w, 11, 9, 4) - .5) * 26 + (desau(h, w, 34, 30, 6) - .5) * 30; sd = np.hypot(x - w * .97, y - h * .02); g = np.minimum(g, sd - h * .30 + (desau(h, w, 14, 11, 8) - .5) * 20); q = desau(h, w, 40, 30, 5) * .7 + desau(h, w, 8, 6, 9) * .3; P = np.array(((226, 178, 130), (246, 212, 166), (253, 228, 190), (255, 238, 208))); im = P[np.clip(2.3 + (q - .5) * 1.3 + np.clip((g - 14) / 22, -1, .5) + (cek - .5) * .4, 0, 3).astype(int)].astype(np.float32); nd_ = desau(h, w, 15, 12, 17); kc = desau(h, w, 6, 5, 18); im[(nd_ > .62) & (kc > .80) & (cek == 0)] = (232, 186, 142); im[(g < 26) & (kc > .74)] = (222, 170, 124); lp_t = np.minimum(np.abs(x - w * .36 - 3 * np.sin(y * .05)), np.abs(y - h * .52 - 3 * np.sin(x * .04))); im[(lp_t < 1) & (q > .35)] = (222, 176, 134)
    # sisi belakangnya kosong, seperti waktu tergeletak di meja; tulisannya baru terlihat saat Sekar mengangkatnya ke cahaya
    im[(g < 8)] = (150, 92, 62); im[(g < 3.4)] = (52, 30, 38); im[(g >= 8) & (g < 11) & (cek == 0)] = (196, 138, 96); return np.dstack([np.clip(im, 0, 255), np.where(g > 0, 255, 0)]).astype(np.uint8)
KTS = kertas_gosong(300, 210)
def proyek(k, P): return np.float32([k.ke(np.array(p, float))[:2] for p in P])
def alat_jepit(n, buka, basah, lepas_=0.):
    """dua pelat logam berengsel di meja kerja Sekar; buka = sudut pelat atas, basah 1..0 = tetes dan genangan, lepas_ = sudut kertas yang terangkat dari pelat bawah"""
    w, h = uk(n); k = kam((30, 46, 70), (0, 4, 1), 31, w * 2, h * 2, 3); a = Adegan(); a.tambah('kayutua', [kotak((0, -3, 0), (140, 3, 90), .5), *[kotak((0, -.02, z), (140, .12, .18), .02) for z in range(-80, 90, 20)]], nama='meja')
    B_, H_ = 30, 21; a.tambah('logam', [kotak((0, 1.0, 0), (B_, 1.0, H_), .5)], nama='bawah'); E_ = T(0, 2.3, -H_) @ E(x=-buka) @ T(0, 0, H_); a.tambah('logam', [kotak((0, 1.0, 0), (B_, .9, H_), .5), ruas((-9, 1.9, H_ - 4), (-9, 5.4, H_ - 4), .8), ruas((9, 1.9, H_ - 4), (9, 5.4, H_ - 4), .8), ruas((-9, 5.4, H_ - 4), (9, 5.4, H_ - 4), 1.0)], E_, nama='atas'); a.tambah('logam', [ruas((s * 18 - 5, 2.2, -H_ - .6), (s * 18 + 5, 2.2, -H_ - .6), 1.5) for s in (-1, 1)], nama='engsel')
    for s in (-1, 1): a.tambah('emas', [ruas((s * 25, 0, H_ - 4), (s * 25, 2.2 + 3.4, H_ - 4), 1.0), tabung((s * 25, 2.2 + 3.4, H_ - 4), 2.4, .9, .3)], E_, nama=f"sekrup{s}")
    a.tambah('handuk', [kotak((-46, .8, 16), (11, .8, 17), .8, M=E(y=14))], nama='lap'); im, o = jadi(a, k, None, ((-.35, .75, .55), (-.6, .5, -.5)), eps=.03, SS=2, mentah=True, dalam_=(2., 16.), jarak=(60, 60)); im = im.copy(); z = 2.06
    hit = o[..., 0]; kw, kh = B_ * (1.05 if buka <= .5 else 1.05), H_ * 1.10; lp_ = lepas_; Ny, Nx = 14, 20
    if buka > .5 or True:   # kertasnya: kisi yang satu sudutnya terangkat
        def titik_k(u, v): r = max(0., (u + (1 - v)) / 2 - (1 - .62 * lp_)) if lp_ else 0.; return ((u * 2 - 1) * kw - r * 9, z + .1 + 26 * r ** 1.3 * (lp_ > 0), (v * 2 - 1) * kh - r * 4)
        lap = np.zeros((h, w, 4), np.uint8); S_ = np.zeros((h, w), bool)
        for j in range(Ny):
            for i in range(Nx):
                q = [(i / Nx, j / Ny), ((i + 1) / Nx, j / Ny), ((i + 1) / Nx, (j + 1) / Ny), (i / Nx, (j + 1) / Ny)]; t = proyek(k, [titik_k(*c) for c in q]); src = np.float32([(c[0] * 299, c[1] * 209) for c in q]); x0, y0 = np.floor(t.min(0)).astype(int) - 1; x1, y1 = np.ceil(t.max(0)).astype(int) + 2; x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(w, x1), min(h, y1)
                if x1 <= x0 or y1 <= y0: continue
                M = cv2.getPerspectiveTransform(src, t - np.float32((x0, y0))); z_ = cv2.warpPerspective(KTS, M, (x1 - x0, y1 - y0), flags=cv2.INTER_NEAREST); pm = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillConvexPoly(pm, np.round((t - np.float32((x0, y0))) * 16).astype(np.int32), 1, shift=4); pm = (cv2.dilate(pm, np.ones((2, 2), np.uint8)) > 0) & (z_[..., 3] > 0); r_z = titik_k((i + .5) / Nx, (j + .5) / Ny)[1]; c_ = z_[..., :3].astype(np.float32) * (1 + min(.10, (r_z - z) * .02)); lap[y0:y1, x0:x1][pm] = np.dstack([np.clip(c_, 0, 255), z_[..., 3]])[pm].astype(np.uint8)
        pl = lap[..., 3] > 0; ats = a.bahan.index('logam')
        pl &= o[..., 6] < 2.35 if buka <= 42 else True   # yang tertutup pelat atas tidak terlihat; pinggirnya menyembul di antara keduanya
        tepi = cv2.dilate(pl.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; by = np.roll(pl, (2, 2), (0, 1)) & ~pl; im[by] = (im[by] * .6).astype(np.uint8)
    y, x = np.mgrid[0:h, 0:w]; l = np.clip(1.25 - np.hypot((x - w * .5) / (w * .46), (y - h * .46) / (h * .95)), .34, 1); l = np.round(l * 7 + (CEK(h, w) - .5) * .8) / 7; im = np.clip(im * (.90, .74, .74) * l[..., None] + (4, 2, 12), 0, 255).astype(np.uint8); im[tepi & ~pl] = (40, 24, 40); im[pl] = np.clip(lap[..., :3] * (.72 + .28 * l[..., None]) * (1., .97, .95), 0, 255).astype(np.uint8)[pl]; return im, o, k   # malam di sel: satu lampu kuning di atas meja
def g_pelat(n='pelat'):
    w, h = uk(n); im0, o, k = alat_jepit(n, 0, 1); meja = (o[..., 6] < .4) & (np.abs(im0.astype(int) - np.roll(im0, 1, 0)).sum(2) < 400); r = r_(8); N = 16; T_ = [(r.uniform(-30, 30), 25 + r.uniform(1, 9), r.uniform(.5, 1.6), r.uniform(.15, .95)) for _ in range(24)] + [(34 + r.uniform(1, 10), r.uniform(-18, 22), r.uniform(.5, 1.6), r.uniform(.15, .95)) for _ in range(14)]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); cek = CEK(h, w)
    for i in range(N):
        b = im0.copy(); u = i / (N - 1)
        for X, Z, R, akhir in T_:   # genangan dan tetes yang menyusut sampai hilang
            s = np.clip((akhir + .18 - u) / akhir, 0, 1)
            if s <= .05: continue
            c = proyek(k, [(X, .1, Z), (X + R * s, .1, Z), (X, .1, Z + R * s)]); ax = np.hypot(*(c[1] - c[0])) + .8; ay = np.hypot(*(c[2] - c[0])) * .8 + .6; d = np.hypot((x - c[0][0]) / ax, (y - c[0][1]) / ay); m = (d < 1) & meja; b[m] = np.clip(b[m] * .58 + np.array((40, 34, 62)) * .5, 0, 255).astype(np.uint8); b[(d >= .82) & m & (y > c[0][1])] = (220, 172, 140); b[(np.hypot((x - c[0][0] + ax * .35) / ax, (y - c[0][1] + ay * .35) / ay) < .26) & meja] = (255, 240, 214)
        # noda lembap di meja yang mengering terakhir
        c = proyek(k, [(0, .1, 27), (34 * (1.02 - .9 * u), .1, 27), (0, .1, 27 + 7 * (1.02 - .9 * u))]); d = np.hypot((x - c[0][0]) / max(1, np.hypot(*(c[1] - c[0]))), (y - c[0][1]) / max(1, np.hypot(*(c[2] - c[0])))) + (desau(h, w, 14, 9, 31) - .5) * .5; m = (d < 1) & meja & (cek == 0) & (b.sum(2) > 90); b[m] = (b[m] * .78).astype(np.uint8); simpan_(n, i, bintik(b, 3.))
def g_lepas(n='lepas'):
    N = 26; mulus = lambda v: v * v * (3 - 2 * v)   # pelat sudah terangkat sedikit, dibuka pelan 1,45 detik (di 9 bingkai per detik), lalu satu sudut kertasnya lepas
    for i in range(N): u = i / 9; b = 13 + 50 * mulus(min(1, u / 1.45)); l = np.clip((u - 1.35) / 1.15, 0, 1); im, *_ = alat_jepit(n, b, 0, float(mulus(l)) * .85); simpan_(n, i, bintik(im, 3.))
BAHAN |= dict(logam=dict(nada=[(58, 52, 74), (104, 98, 120), (158, 152, 168)], tepi=(244, 232, 220)), handuk=dict(nada=[(110, 70, 80), (168, 120, 112), (214, 170, 148)], tepi=(255, 220, 180)))
# ---------- Cermin di atas pantulannya ----------
def g_cermin51(n='cermin51'):
    w, h = uk(n); cak = int(h * .50); im = U43.garam(w + 40, h, cak, 7, (w * .24, h * .15, 26, 44)); Image.fromarray(besar(bintik(im, 3.))).save(f'{GT}{n}-langit.png'); F_ = potret56({'cm': dict(W=520, H=210, mata=(-19, 1.6, -27), ke=(0, 0, 0), sudut=23, isi=[dict(n="cermin", roll=.12)], waktu=.3)})['cm']; j, m = lapis(F_, (.84, .72, .80), (8, 2, 12), tepi=(255, 226, 170)); j, m = besar(j), dua(m); s = Simpan(GT); p, q = j[::-1].copy(), m[::-1].copy(); H_, W_ = q.shape; o, z = np.zeros_like(p), np.zeros_like(q)
    for y in range(0, H_, 2): g = int(round(2.4 * np.sin(y * .33))) * 2; o[y:y + 2], z[y:y + 2] = np.roll(p[y:y + 2], g, 1), np.roll(q[y:y + 2], g, 1)
    def penuh(c, z, Y): C = np.zeros((h * 2, w * 2, 3), np.uint8); Z = np.zeros((h * 2, w * 2), bool); X = w - c.shape[1] // 2; C[Y:Y + len(c), X:X + c.shape[1]] = c; Z[Y:Y + len(c), X:X + c.shape[1]] = z; return C, Z
    s(f'{n}-jet', *penuh(j, m, cak * 2 + 96 - H_)); s(f'{n}-pantul', *penuh((o.astype(np.float32) * .60 + np.array((120, 70, 84)) * .40).astype(np.uint8), z & ~((np.arange(H_)[:, None] // 2) % 6 == 0), cak * 2 - 96))
# ---------- layar perintah dan kotak sandi ----------
def g_perintah(n='perintah'):
    """baris-baris perintah yang terbuka satu per satu, lalu kotak sandinya terisi. Tidak ada kalimat yang harus diterjemahkan"""
    w, h = uk(n); F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', s); y, x = np.mgrid[0:h, 0:w]; A, T1, T2, M_ = (255, 190, 92), (142, 210, 226), (84, 140, 172), (236, 96, 84); B = ['JP-07', 'KANO-11', 'AMZ-03', 'AND-02', 'UYN-04', 'NOR-09', 'LPZ-05']; r = r_(6); tk = [[(r.uniform(0, 1), r.integers(3, 9)) for _ in range(7)] for _ in B]; N = 22
    for i in range(-1, N):
        o = Image.new('RGB', (w, h), (14, 20, 46)); d = ImageDraw.Draw(o); d.rectangle([14, 12, w - 15, 40], fill=(28, 52, 86)); d.ellipse([22, 20, 34, 32], fill=M_); [d.rectangle([44 + q * 46, 22, 44 + q * 46 + 34, 30], fill=T2) for q in range(4)]; d.rectangle([14, 46, w - 15, h - 14], outline=T2, width=2)
        for j, b in enumerate(B[:max(0, i - 7)]):
            Y = 60 + j * 36; baru = j == i - 8; d.rectangle([24, Y, w - 26, Y + 28], fill=(38, 74, 110) if baru else (20, 34, 66)); d.rectangle([24, Y, 29, Y + 28], fill=A if j < 3 else T2); d.text((40, Y + 4), b, font=F(19), fill=(255, 236, 196) if j < 3 else T1); X = 158
            for u, l in tk[j]: ww = 16 + int(u * 40); d.rectangle([X, Y + 10, min(X + ww, w - 130), Y + 17], fill=T2); X += ww + 9
            d.polygon([(w - 52, Y + 7), (w - 38, Y + 14), (w - 52, Y + 21)], fill=A); d.rectangle([w - 104, Y + 8, w - 66, Y + 20], outline=T1)
        bx, by, bw, bh = w // 2 - 190, h // 2 - 62 if i < 7 else h - 104, 380, 84   # kotak sandi: di tengah lalu turun saat terbuka
        if i >= 0: d.rectangle([bx + 5, by + 6, bx + bw + 5, by + bh + 6], fill=(8, 10, 26)); d.rectangle([bx, by, bx + bw, by + bh], fill=(30, 46, 84), outline=A, width=2); kx, ky = bx + 40, by + 44; d.arc([kx - 12, ky - 28 - (6 if i >= 7 else 0), kx + 12, ky - 2 - (6 if i >= 7 else 0)], 180, 360, fill=A, width=4); d.line([(kx - 11, ky - 15 - (6 if i >= 7 else 0)), (kx - 11, ky - 6)], fill=A, width=4); i < 7 and d.line([(kx + 11, ky - 15), (kx + 11, ky - 6)], fill=A, width=4); d.rectangle([kx - 18, ky - 8, kx + 18, ky + 18], fill=A); d.ellipse([kx - 4, ky - 1, kx + 4, ky + 7], fill=(30, 46, 84)); d.rectangle([bx + 80, by + 22, bx + bw - 20, by + 62], fill=(12, 18, 42), outline=T1)
        for q in range(8): cx = bx + 102 + q * 33 + (0 if q < 2 else 0); (0 <= i and q < min(8, i + 2)) and d.ellipse([cx - 7, by + 35, cx + 7, by + 49], fill=(255, 236, 196))
        im = np.array(o).astype(np.float32); im *= np.where((y % 3 == 0)[..., None], .86, 1.); im = im * (1.06 - .30 * np.clip(np.hypot((x - w / 2) / w, (y - h / 2) / h) * 1.3, 0, 1))[..., None]; simpan_(n, i + 1, bintik(np.clip(im, 0, 255).astype(np.uint8), 3.))
# ---------- satu titik cahaya di atas bumi yang berputar ----------
def g_jaga(n='jaga'):
    w, h = uk(n); N = 30; kamera = dict(W=w, H=h, mata=(0, 620, 1120), ke=(0, 215, 0), sudut=54, putar=-5, jauh=9000); F = potret56({f'jg{i}': {**kamera, 'isi': [dict(n='perisai#1', yaw=-i / N * 2.1, a=dict(uBiru=1))], 'waktu': .3} for i in range(N)}); D0 = np.array(latar(dict(nada=RUANG_, datar=5.9, bintang=150), w, h)); y, x = np.mgrid[0:h, 0:w].astype(np.float32); cek = CEK(h, w); _, m0 = F['jg0']; ys, xs = np.nonzero(m0); at = np.array([np.argmax(m0[:, c]) if m0[:, c].any() else h for c in range(w)]); kt = xs.mean()
    for i in range(N):
        c, m = F[f'jg{i}']; f = ((x - w * .5) / w * 1.25 + (y - ys.min()) / h * .25 - i / N * 3.0) % 1.5; gelap = np.clip(np.minimum((f - .0) / .16, (.80 - f) / .16), 0, 1); q = np.round(gelap * 5 + (cek - .5) * .7) / 5; b = c * (1 - q[..., None] * .80) + np.array((6, 10, 34)) * q[..., None] * .8; r = r_(7); im = D0.copy(); im[m] = np.clip(b, 0, 255).astype(np.uint8)[m]
        tp = m & ~np.roll(m, (2, 0), (0, 1)); im[tp] = np.array((150, 200, 236)) * (1 - .55 * q[tp][:, None]); cx, cy = int(w * .56), int(h * .22); d = np.hypot(x - cx, y - cy); dn = .5 - .5 * math.cos(i / 10 * 2 * math.pi); R_ = 13 + 7 * dn
        for a_, c_, k_ in ((1., (118, 78, 52), .30), (.72, (190, 124, 62), .55), (.46, (246, 184, 88), 1.)): z = (d < R_ * a_) & ((cek == 0) | (k_ >= 1)) & ((d < R_ * a_ * .86) | (((x + y * 3) % 4) < 2)); im[z] = im[z] * (1 - max(.5, k_)) + np.array(c_) * max(.5, k_)
        im[d < 4.6 + 1.2 * dn] = (255, 222, 140); im[d < 2.8 + .6 * dn] = (255, 250, 226)
        simpan_(n, i, bintik(im, 3.))
# ---------- Persimpangan ----------
Pj = lambda n, x, z, yaw=0., y=0.: dict(n=n, x=x, y=y, z=z, yaw=yaw)
def rangkai(n, lat, kamera, diam, gerak, N, akhir=None, kali=(1, 1, 1), tambah=(0, 0, 0), dasar_=None):
    """bingkai 00 = tempatnya saja, tanpa benda yang bergerak, jadi tidak ada sisa garis di bekas tempatnya; 01..N = dengan gerak(i)"""
    w, h = uk(n); L = bintik(latar(lat, w, h), 3.); K = dict(W=w, H=h, waktu=.3, **kamera); D = {f'{n}x': {**K, 'isi': diam}} | {f'{n}{i:02d}': {**K, 'isi': diam + gerak(i)} for i in range(N)}; F = potret56(D); gbr = lambda q: (lambda c, m: np.where(m[..., None], c, L))(*lapis(F[q], kali, tambah, True)); d0 = gbr(f'{n}x'); simpan_(n, 0, dasar_(d0) if dasar_ else d0)
    for i in range(N):
        im = gbr(f'{n}{i:02d}'); m = np.abs(F[f'{n}{i:02d}'][0] - F[f'{n}x'][0]).max(2) > 0; im = akhir(im, i, m, d0) if akhir else im; simpan_(n, i + 1, im)
def bayang_kaki(im, m, K, P, r=.55):
    """bayangan lonjong di jalan, di bawah kaki"""
    h, w = m.shape; y, x = np.mgrid[0:h, 0:w]; cx, cy = proyeksi(K, w, h, P); ax = abs(proyeksi(K, w, h, (P[0] + r, P[1], P[2]))[0] - cx) + 1; ay = max(1.5, abs(proyeksi(K, w, h, (P[0], P[1], P[2] + r))[1] - cy)); z = (np.hypot((x - cx - ax * .35) / (ax * 1.5), (y - cy) / (ay * 1.2)) < 1) & ~m; im = im.copy(); im[z] = (im[z] * .62).astype(np.uint8); return im
SUBUH = ((70, 96, 158), (120, 132, 186), (196, 158, 186), (246, 186, 160), (255, 214, 168), (255, 238, 204))
def g_pantai(n='pantai'):
    """subuh: para Penjaga keluar dari air. Di tempat kakinya masuk ada riak, dan pantulannya pendek di bawahnya"""
    N = 66; A = [(-8.5, -24, 0.0, .0), (2.5, -15.5, .35, .04), (12, -29, .7, -.04), (-20, -36, .2, .06), (22, -44, .5, -.05), (-1, -50, .9, 0), (-33, -58, .6, .05), (36, -64, .1, -.04), (7, -76, .3, 0), (-14, -80, .8, 0)]; laju = .25; K = dict(mata=(7, 3.0, 19), ke=(1.5, 4.6, -20), sudut=42, putar=2)
    def letak(i):
        out = []
        for x, z, f, yw in A: Z = z + i * laju; dy = float(np.clip((Z - 6) * .07, -5.6, 1)) if Z > -14 else -1.4 - float(np.clip((-14 - Z) / 34, 0, 1)) * 4.2; out.append((x - math.sin(yw) * i * laju, dy, Z, math.pi + yw, int(i * .7 + f * 8) % 8))
        return out
    def akhir(im, i, m, d0):
        h, w = m.shape; yy, xx = np.mgrid[0:h, 0:w]; cek = CEK(h, w); im = im.copy(); asal = im.copy(); cak = proyeksi(K, w, h, (0, 0, -900))[1]
        for X, dy, Z, *_ in sorted(letak(i), key=lambda q: q[2]):
            if Z > 5: continue
            cx, cy = proyeksi(K, w, h, (X, 0, Z)); s = abs(proyeksi(K, w, h, (X, 1, Z))[1] - cy); t0 = int(round(cy)); R = int(s * 2.4)
            for d in range(1, R):   # pantulan: makin ke bawah makin jarang
                ya, yb = t0 + d, t0 - d
                if not (0 <= yb < h and 0 <= ya < h): continue
                g_ = int(round(1.5 * math.sin(d * 1.1 + i * .9) * min(1, d / 6))); ba = np.abs(xx[ya] - cx) < s * 1.35; z = ba & np.roll(m[yb], g_) & ~m[ya] & ((cek[ya] == 0) | (d < R * .35)) & ((d + i) % 5 != 0); im[ya][z] = (np.roll(asal[yb], g_, 0)[z] * .42 + asal[ya][z] * .58).astype(np.uint8)
            k = m & (np.abs(xx - cx) < s * 1.1) & (yy > t0 - max(2, s * .32)) & (yy <= t0 + 1); z = k & (cek == 0); im[z] = (im[z] * .35 + np.array((62, 104, 168)) * .65).astype(np.uint8)   # pangkal kakinya melebur ke warna air
            for j, (a_, b_) in enumerate(((.55, .10), (.95, .17), (1.45, .25))):
                f_ = 1 + .16 * math.sin(i * .8 + j * 2.1 + X); e = np.hypot((xx - cx) / max(2, s * a_ * f_), (yy - cy - j * s * .05) / max(1, s * b_ * f_)); z = (np.abs(e - 1) < max(.10, .9 / max(2, s * b_ * 3))) & (yy >= cy - 1) & ~m & ((xx + j + i) % 7 > 1 + j); im[z] = (206, 226, 244) if j < 2 else (150, 186, 226)
        return im
    rangkai(n, dict(nada=SUBUH, cak=1.0, awan=.56, benih=131, surya=(.33, .40, 17), sw=dict(pijar=((255, 236, 190), (255, 214, 160)))), K, [dict(n='lautbiru', y=0), dict(n='pantai-landai', z=0)], lambda i: [Pj(f'penjaga-jalan#{b}', x, z, yw, dy) for x, dy, z, yw, b in letak(i)], N, akhir, kali=(.96, .90, .98), tambah=(10, 2, 4))
ORG = lambda L: [Pj(f'orang#{k}', x, z, a) for k, x, z, a in L]
def g_alpensimpang(n='alpensimpang'):
    K = dict(mata=(3.6, 1.9, 19.5), ke=(-1.6, 5.4, 0), sudut=54, putar=-3); rangkai(n, {**LB, 'kumulus': [(.0, .5, .62, .2, 141)], 'knada': AWB}, K, [Pj('alpen', -260, -760, 0, -60), Pj('simpang-salju', 0, 0), Pj('kota-salju', 0, 0), *ORG([(0, -6.4, 7.6, 2.6), (5, -7.6, 8.4, 2.4), (4, 6.9, 3.4, -2.2)])], lambda i: [Pj(f'penjaga-tunggu#{i}', -1, 0, math.pi + .14)], 8, lambda im, i, m, d0: bayang_kaki(im, m, K, (-1, 0, 0)))
def g_gurunsimpang(n='gurunsimpang'):
    K = dict(mata=(-4.2, 2.4, 20), ke=(1.4, 4.6, 0), sudut=54, putar=3); rangkai(n, {**LB, 'nada': PUCAT, 'kumulus': [(.5, 1.05, .6, .16, 142)], 'knada': AWB}, K, [Pj('simpang-gurun', 0, 0), Pj('kota-gurun', 0, 0), *ORG([(4, -6.6, 5.4, 2.0), (6, -6.1, 7.2, 2.2), (2, 7.1, 1.0, -1.9)])], lambda i: [Pj(f'penjaga-tunggu#{(i + 3) % 8}', 1.2, -1, math.pi - .10)], 8, lambda im, i, m, d0: bayang_kaki(im, m, K, (1.2, 0, -1)))
def g_tapak(n='tapak'):
    """dari dekat: kepala, inti, dan kedua telapak yang terbuka. Dirender sendiri, bukan pembesaran"""
    rangkai(n, {**LB, 'kumulus': [(.0, .5, .9, .3, 141)], 'knada': AWB}, dict(mata=(1.0, 6.2, 9.6), ke=(-1, 8.05, 0), sudut=37, putar=-3), [Pj('alpen', -260, -760, 0, -60), Pj('kota-salju', 0, 0)], lambda i: [Pj(f'penjaga-tunggu#{i}', -1, 0, math.pi + .14)], 8)
def aspal(w, h, skala=1):
    """aspal dengan warna dan bintik yang diambil dari panel CX Bayu"""
    a = np.array(Image.open(f'{AL}/../../fase-6/6.3/persimpangan.png').convert('RGB'))[700:1002, 24:752][::2, ::2].astype(int).reshape(-1, 3); l = a.sum(1); a = a[(np.abs(a[:, 0] - a[:, 2]) < 34) & (l > 220) & (l < 480)]; a = a[np.argsort(a.sum(1))]; r = r_(12); P = a[(np.linspace(.04, .97, 9) * (len(a) - 1)).astype(int)]; v = desau(h, w, 4, 2, 21) * .5 + desau(h, w, 2, 1, 22) * .35 + desau(h, w, 60, 40, 23) * .25; v = (v - v.min()) / (v.max() - v.min()); im = P[np.clip(v * 9, 0, 8).astype(int)].astype(np.uint8)
    for _ in range(int(w * h / 2600)): x, y, k = int(r.integers(4, w - 6)), int(r.integers(4, h - 6)), int(r.integers(1, 4)); im[y:y + k, x:x + k + 1] = (214, 176, 172); im[y + k, x:x + k + 1] = (62, 48, 84)
    return im
def g_kapur(n='kapur'):
    """tepat dari atas: lingkaran kapur di aspal. Seorang melangkah masuk dan lingkarannya menjawab dengan cahaya madu; dua orang tetap di luar"""
    w, h = uk(n); N = 28; K = dict(mata=(.35, 15.5, .01), ke=(.35, 0, 0), sudut=19.3); q = h / 2 / math.tan(math.radians(9.65)) / 15.5; cx, cy, R = w / 2 - .0 * q - .35 * q + .35 * q, h * .49, 1.42 * q; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); cek = CEK(h, w); a_ = np.arctan2(yy - cy, xx - cx); jr = R * (1 + .030 * np.sin(a_ * 2 + 1.1) + .016 * np.sin(a_ * 5 + .4)); d = np.hypot(xx - cx, yy - cy); tb = 3.4 + 1.1 * (desau(h, w, 7, 7, 31) - .5) * 2; D0 = aspal(w, h)
    sl = (desau(h, w, 30, 20, 33) * 60 + (w - xx) * .0 + yy * .9 + np.abs(xx - w * .02) * .55) < 58; D0[sl] = np.array(((176, 190, 226), (216, 226, 246), (246, 249, 255)), np.uint8)[np.clip(desau(h, w, 9, 6, 34) * 3.2, 0, 2).astype(int)][sl]; pg = sl & ~np.roll(sl, (-2, -1), (0, 1)); D0[pg] = (128, 132, 176)   # salju tipis di pinggir jalan
    kp = np.abs(d - jr) < tb; kp2 = (np.abs(d - jr) < tb + 1.3) & ~kp & (desau(h, w, 3, 3, 32) > .55); simpan0 = D0.copy(); simpan0[kp2] = (206, 200, 222); simpan0[kp] = (250, 248, 252); simpan0[kp & (desau(h, w, 2, 2, 35) > .74)] = (214, 208, 228); simpan_(n, 0, simpan0)
    def isi(i): u = np.clip((i - 1) / 13, 0, 1); u = u * u * (3 - 2 * u); z = 3.1 - 2.9 * u; g_ = .16 * math.sin(i * 1.5) * (0 < u < 1); return ORG([(0, .32 + .05 * math.sin(i * 1.5) * (u < 1), z, g_), (5, -2.25, -.75, 1.75), (1, -2.45, .6, 1.5)])
    F = potret56({f'kp{i}': dict(W=w, H=h, waktu=.3, **K, isi=isi(i)) for i in range(N)})
    for i in range(N):
        c, m = lapis(F[f'kp{i}'], (1.16, 1.12, 1.12), (10, 8, 12), True); im = simpan0.astype(np.float32); k = np.clip((i - 13) / 7, 0, 1)
        if k > 0: px, py = proyeksi(K, w, h, (.32, 0, .2)); dk = np.hypot(xx - px, yy - py) / R; A_ = np.clip((.60 + .28 * np.clip(1 - dk * 1.5, 0, 1)) * np.clip(k * 2.2 - dk * 1.0, 0, 1), 0, .9); A_ = np.round(A_ * 8 + (cek - .5) * .5) / 8; z = (d < jr - tb) ; im[z] = im[z] * (1 - A_[z][:, None]) + np.array((255, 206, 112)) * A_[z][:, None]; im[kp] = im[kp] * (1 - .35 * k) + np.array((255, 232, 170)) * .35 * k
        by = np.roll(m, (5, 6), (0, 1)) & ~m; im[by] *= .58; im = np.where(m[..., None], c, im); simpan_(n, i + 1, np.clip(im, 0, 255).astype(np.uint8))
def g_pelabuhan(n='pelabuhan'):
    """tepat dari atas: halaman dan dermaga, satu lingkaran untuk tiap keluarga. Orangnya digambar 2D: bahu, kepala, dan bayangan"""
    q = subprocess.run(['node', '-e', "const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']}),p=await b.newPage();await p.goto('file://" + S + "pw/dist-g56/gua56.html');await p.waitForSelector('body[data-ready]',{state:'attached'});console.log(JSON.stringify(await p.evaluate(()=>window.keluarga())));await b.close()})()"], capture_output=True, text=True); KL = json.loads(q.stdout.strip().split('\n')[-1]); r = r_(19); G = []; BJ = [(216, 84, 74), (240, 178, 76), (92, 132, 204), (246, 232, 214), (152, 92, 158), (84, 158, 142), (226, 130, 92)]; RB = [(46, 30, 44), (74, 46, 42), (36, 28, 52), (196, 192, 204)]
    for j, (x, z) in enumerate(KL): n_ = int(r.integers(2, 6)); G.append([(x + .95 * math.cos(6.28 * a / n_ + j), z + .95 * math.sin(6.28 * a / n_ + j), 6.28 * a / n_ + j, BJ[int(r.integers(0, 7))], RB[int(r.integers(0, 4))], r.random() < .3, r.random()) for a in range(n_)])
    N = 22; K = dict(mata=(-3, 50, .01), ke=(-3, 0, 0), sudut=46, putar=4); w, h = uk(n); F = potret56({k: dict(W=w, H=h, waktu=.3, **K, isi=b) for k, b in (('pla', [Pj('pelabuhan', 0, 0)]), ('plr', [Pj('rumah-pelabuhan', 0, 0)]))}); a, _ = lapis(F['pla'], garis=False); c, m = lapis(F['plr']); by = np.zeros_like(m)
    for s in range(1, 9): by |= np.roll(m, (s, s), (0, 1))
    D0 = a.copy(); z = by & ~m; D0[z] = (D0[z] * np.array((.60, .62, .74))).astype(np.uint8); D0[m] = c[m]; simpan_(n, 0, D0); yy, xx = np.mgrid[0:h, 0:w]
    for i in range(N):
        im = D0.copy(); O = []
        for j, g_ in enumerate(G):
            masuk = .15 + .75 * ((j * 7) % len(G)) / len(G); u = np.clip((i / N - masuk) / .22 + 1, 0, 1) if j % 3 == 0 else 1.; X0, Z0 = KL[j]
            for x, z, a, bj, rb, kecil, f in g_: s = 1 + (1 - u) * (2.6 + f); O.append((X0 + (x - X0) * s, Z0 + (z - Z0) * s, a, bj, rb, kecil, 0 < u < 1))
        for x, z, a, bj, rb, kecil, jln in O:
            px, py = proyeksi(K, w, h, (x, 0, z))
            if not (4 < px < w - 5 and 4 < py < h - 5) or m[int(py), int(px)]: continue
            k = .78 if kecil else 1.; px += (.5 * math.sin(i * 2 + x) if jln else 0); dx, dy = xx - px, yy - py; u, v = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a); sh = np.hypot((u - 1.6) / (2.6 * k), (v - 1.6) / (3.7 * k)) < 1; im[sh] = (im[sh] * .55).astype(np.uint8); bd_ = np.hypot(u / (1.9 * k), v / (3.3 * k)) < 1; im[bd_] = bj; im[bd_ & (v > 1.2 * k)] = [int(t * .78) for t in bj]; im[np.hypot(u + .3, v) < 1.5 * k] = rb; im[int(round(py)), int(round(px - math.cos(a) * 1.3 * k))] = (236, 168, 120)
        simpan_(n, i + 1, im)
def g_pintu(n='pintu'):
    """di depan rumah yang pintunya tertutup: menunduk, tegak lagi, berbalik, lalu berjalan terus"""
    Q = [(f'penjaga-tunduk#{k}', 0., 12.4, 0.) for k in (*[0] * 12, 0, 1, 2, 3, 4, *[5] * 10, 4, 3, 2, 1, 0)] + [(f'penjaga-tunduk#0', 0., 12.4, -a) for a in (.5, 1.05, 1.57)] + [(f'penjaga-jalan#{j % 8}', .34 * (j + 1), 12.4, -1.57) for j in range(12)]; K = dict(mata=(-11.5, 2.3, 27), ke=(1.2, 4.3, 6), sudut=45, putar=-3)
    rangkai(n, {**LB, 'kumulus': [(.55, 1.05, .5, .16, 143)], 'knada': AWB}, K, [Pj('alpen', 260, -1500, 0, -150), Pj('simpang-salju', 0, 12.4), Pj('rumah-pintu', 0, -1.6)], lambda i: [Pj(*Q[i])], len(Q), lambda im, i, m, d0: bayang_kaki(im, m, K, (Q[i][1], 0, Q[i][2])))
def g_penjagacx(n='penjagacx'):
    """Penjaga yang menunggu di belakang Bayu, untuk panel CX pertama: 8 bingkai dengan latar tembus"""
    w, h = 190, 350; F = potret56({f'pc{i}': dict(W=w, H=h, mata=(0, 1.0, 21), ke=(0, 5.2, 0), sudut=29, isi=[dict(n=f'penjaga-tunggu#{i}', yaw=math.pi - .12)], waktu=.3) for i in range(8)}); s = Simpan(GT)
    for i in range(8): c, m = lapis(F[f'pc{i}'], (.98, .98, 1.04), (10, 8, 12)); s(f'{n}-{i}', besar(c), dua(m))
def g_kotaemas(n='kotaemas'):
    """bumi malam: kota demi kota menyala keemasan, pelan"""
    w, h = uk(n); k = dict(W=w, H=h, mata=(0, 760, 1290), ke=(0, -80, 0), sudut=54, putar=7, jauh=9000); F = potret56({'ke0': {**k, 'isi': [dict(n='perisai#1', yaw=.5, a=dict(uBiru=1))], 'waktu': .3}}); c, m = F['ke0']; L = np.array(latar(dict(nada=RUANG_, datar=5.9, bintang=130), w, h)); im0 = L.copy(); im0[m] = np.clip(c * (.24, .27, .40) + (6, 8, 24), 0, 255).astype(np.uint8)[m]; tp = m & ~np.roll(m, (2, 1), (0, 1)); im0[tp] = (140, 190, 232); im0 = bintik(im0, 3.); lum = c.sum(2); drt = m & (c[..., 1] > c[..., 2] * 1.05) & (c[..., 1] > c[..., 0]); drt = cv2.erode(drt.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; drt = drt if drt.sum() > 400 else m; r = r_(23); ys, xs = np.nonzero(drt); K = []
    for _ in range(6000):
        if len(K) >= 120: break
        j = r.integers(len(ys)); y_, x_ = ys[j], xs[j]
        if all(np.hypot(y_ - a, x_ - b) > 5.5 for a, b, _ in K) and m[max(0, y_ - 6):y_ + 7, max(0, x_ - 6):x_ + 7].all(): K.append((y_, x_, r.uniform(1.0, 2.6)))
    K.sort(key=lambda q: q[1] + r.uniform(-60, 60)); N = 26; y, x = np.mgrid[0:h, 0:w]; cek = CEK(h, w) == 0
    for i in range(N):
        im = im0.copy()
        for j, (Y, X, R) in enumerate(K):
            u = np.clip(i / (N - 4) * 1.15 - j / len(K), 0, .12) / .12
            if u <= 0: continue
            a, b = slice(max(0, Y - 9), Y + 10), slice(max(0, X - 9), X + 10); d = np.hypot(x[a, b] - X, y[a, b] - Y); z = im[a, b]; z[(d < R * 2.9 * u) & cek[a, b]] = (206, 128, 62); z[d < R * 1.4 * u] = (255, 196, 96); z[d < R * .65 * u] = (255, 244, 206)
        simpan_(n, i, im)
if __name__ == '__main__':
    import time
    for n in sys.argv[1:] or [q[2:] for q in list(globals()) if q.startswith('g_')]: t0 = time.time(); [os.remove(GT + f) for f in os.listdir(GT) if f.startswith(n + '-')]; globals()['g_' + n](n); print(n, round(time.time() - t0, 1), flush=True)
