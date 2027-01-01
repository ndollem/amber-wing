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
LETAK = (LETAK_((16, 1004, ('foto13', 1))) | LETAK_((16, 500, ('goresan', 1)), (520, 1004, ('cakrawala', 1))) | LETAK_((16, 500, ('pelat', 1)), (520, 1004, ('lepas', 1))) | LETAK_((16, 1004, ('cermin51', 1))) | LETAK_((16, 1004, ('udara', 1)))
         | LETAK_((16, 1004, ('perintah', 1))) | LETAK_((16, 1004, ('jaga', 1))) | LETAK_((16, 500, ('pantai', 1)), (520, 1004, ('alpensimpang', 1), ('gurunsimpang', 1))) | LETAK_((16, 500, ('kapur', 1), ('pelabuhan', 1.25)), (520, 1004, ('pintu', 1), ('kotaemas', 1.15))))
def uk(n): x0, y0, x1, y1 = LETAK[n][1]; return (x1 - x0) // 2, (y1 - y0) // 2
def simpan_(n, i, im): Image.fromarray(besar(im) if im.shape[0] < 600 and im.shape[0] * 2 == LETAK[n][1][3] - LETAK[n][1][1] else im).save(f'{GT}{n}-{i:02d}.png')
CEK = lambda h, w: np.mgrid[0:h, 0:w].sum(0) % 2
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
    U_ = (X * 26 + az * 130) if f[1] < -.7 else (az * 300); V_ = (Z * 20) if f[1] < -.7 else (el * 420 + 1.6 * np.sin(y * .9 + t * 6.283) * (1 - jauh)); tx = cv2.remap(aw.astype(np.float32), lipat(U_, 1024), lipat(V_, 512), cv2.INTER_NEAREST); nada = 3.6 - (1.2 if f[1] < -.7 else 2.6 * el ** .7) + (tx - .5) * 5.2 + (cek - .5) * .55; im = P[np.clip(nada, 0, 5).astype(int)]
    if f[1] > -.7: im = np.where(tanah[..., None], im * (.93, .87, .90), im)
    # retakan sarang lebah garam, hanya di dekat
    if retak: gx, gz = X * retak, Z * retak * 1.1; q1 = np.minimum.reduce([np.abs(np.sin(gx + .4 * np.sin(gz * 1.3))), np.abs(np.sin(gx * .5 + gz * .87 + .3 * np.sin(gx))), np.abs(np.sin(gx * .5 - gz * .87 + .5))]); dk = np.clip(1.4 - s / (m[1] * 3.2), 0, 1); c_ = tanah & (q1 < .07 * dk) & (cek == 0); im[c_] = im[c_] * .55 + np.array((255, 236, 206)) * .45
    # goresannya: kerak garam putih yang terangkat, bayangan di satu sisi, remah di tepinya
    d = jarak_ruas(X, Z) + (cv2.remap(desau(512, 512, 7, 5, 21).astype(np.float32), lipat(X * 170, 512), lipat(Z * 170, 512), cv2.INTER_NEAREST) - .5) * lebar * .9; kaki = s * 2 * q / h / np.maximum(.12, np.abs(D[..., 1])) ** .5; lb = np.maximum(lebar, kaki * .55); d2 = jarak_ruas(X - lebar * .9, Z - lebar * 1.1); ht = np.ones_like(d, bool)
    if surut: bt = desau(h, w, 60, 5, 33); ht = ~(tanah & (bt * .75 + np.clip((y / h - .2) * .9, 0, 1) < surut))
    by = tanah & (d2 < lb * 1.1) & ht; im[by] = im[by] * (.72, .62, .68); tp = tanah & (d < lb * 1.7) & (cek == 0); im[tp] = im[tp] * .45 + np.array((255, 240, 214)) * .55; it = tanah & (d < lb); im[it & ht] = (255, 252, 240); im[it & ~ht & (cek == 0)] = im[it & ~ht & (cek == 0)] * .6 + np.array((255, 244, 220)) * .4; im[tanah & (d < lb * .45) & ht & (tx > .55)] = (236, 208, 190)
    return np.clip(im, 0, 255).astype(np.uint8), tanah, s, (X, Z), y
def g_goresan(n='goresan'):
    w, h = uk(n); im, *_ = padang(w, h, (1.62, .40, 1.02), (.95, 0, 1.56), 52, .013, retak=46.); simpan_(n, 0, bintik(im, 3.))
def g_cakrawala(n='cakrawala'):
    w, h = uk(n); N = 14; cak = int(h * .40)
    L, _ = U43.padang(w * 2, h * 2), 0; L = langit(w, h, 0, U43.SIANG, .95, .55, 15, 70); L = kumulus(L, -.05 * w, .34 * w, cak * 1.02, cak * .62, 45, PUTIHAN); L = kumulus(L, .62 * w, 1.05 * w, cak * 1.02, cak * .5, 46, PUTIHAN); L = surya(L, int(w * .47), int(cak * .46), 15, pijar=((255, 236, 170), (252, 206, 126)))
    for i in range(N):
        im, tn, s, (X, Z), y = padang(w, h, (-2.1, .17, .25), (-.6, .0, .62), 50, .013, t=i / 7, surut=.06 + .62 * i / (N - 1), retak=0); a = int(np.argmax(tn.any(1))); b = np.zeros_like(im); b[:] = im; b[:a] = L[cak - a:cak] if a <= cak else cv2.copyMakeBorder(L[:cak], a - cak, 0, 0, 0, cv2.BORDER_REFLECT); b[a] = (150, 86, 92); kol = np.abs(np.arange(w) - w * .47)[None] < 5 + (y - a) * .10; kl = tn & kol & (np.sin(y * 1.1 + i * 1.7 + np.arange(w)[None] * .05) > .15) & (CEK(h, w) == 0); b[kl] = (255, 246, 214); simpan_(n, i, bintik(b, 3.))
def g_udara(n='udara'):
    """foto udara dari belasan kilometer: bentuk goresan yang sama persis, seluruhnya masuk bingkai, pinggir foto arsip"""
    w, h = uk(n); y, x = np.mgrid[0:h, 0:w].astype(np.float32); sk = 7.5 / w; X, Z = (x - w / 2) * sk + .30, (y - h / 2) * sk + 1.27; cek = CEK(h, w); P = np.array(((120, 66, 84), (164, 96, 94), (206, 138, 112), (232, 176, 132), (246, 206, 160), (252, 226, 186)), np.float32); tx = desau(h, w, 120, 60, 61) * .6 + desau(h, w, 30, 12, 62) * .4; im = P[np.clip(3.1 + (tx - .5) * 2.1 + (desau(h, w, 14, 3, 66) - .5) * 1.1 + (cek - .5) * .5, 0, 5).astype(int)]
    th = jarak_ruas(X + .2 * 0, Z); bt = (desau(h, w, 9, 7, 63) - .5) * .014; aw = desau(h, w, 90, 34, 64); im[(desau(h, w, 46, 3, 67) > .74) & (cek == 0)] = (250, 222, 180)
    d2 = jarak_ruas(X - .02, Z - .024); im[d2 < .024] *= (.70, .60, .66); im[(th + bt < .036) & (cek == 0)] = (255, 240, 214); im[th + bt < .022] = (255, 252, 242)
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
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); cek = CEK(h, w); e = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)); g = e + (desau(h, w, 11, 9, 4) - .5) * 26 + (desau(h, w, 34, 30, 6) - .5) * 30; sd = np.hypot(x - w * .97, y - h * .02); g = np.minimum(g, sd - h * .30 + (desau(h, w, 14, 11, 8) - .5) * 20); q = desau(h, w, 40, 30, 5) * .7 + desau(h, w, 8, 6, 9) * .3; P = np.array(((166, 116, 78), (198, 150, 102), (222, 180, 128), (236, 200, 150))); im = P[np.clip(1.6 + (q - .5) * 5 + np.clip((g - 20) / 30, -1, .6) + (cek - .5) * .5, 0, 3).astype(int)].astype(np.float32)
    # sisi belakangnya kosong, seperti waktu tergeletak di meja; tulisannya baru terlihat saat Sekar mengangkatnya ke cahaya
    im[(g < 11)] = (92, 50, 42); im[(g < 6)] = (44, 26, 34); im[(g >= 11) & (g < 14) & (cek == 0)] = (132, 78, 54); return np.dstack([np.clip(im, 0, 255), np.where(g > 0, 255, 0)]).astype(np.uint8)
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
        pl &= o[..., 6] < 2.35 if buka <= 12 else True   # yang tertutup pelat atas tidak terlihat; pinggirnya menyembul di antara keduanya
        tepi = cv2.dilate(pl.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; by = np.roll(pl, (2, 2), (0, 1)) & ~pl; im[by] = (im[by] * .6).astype(np.uint8); im[tepi & ~pl] = (40, 24, 40); im[pl] = lap[..., :3][pl]
    y, x = np.mgrid[0:h, 0:w]; l = np.clip(1.25 - np.hypot((x - w * .5) / (w * .46), (y - h * .46) / (h * .95)), .34, 1); l = np.round(l * 7 + (CEK(h, w) - .5) * .8) / 7; im = np.clip(im * (.90, .74, .74) * l[..., None] + (4, 2, 12), 0, 255).astype(np.uint8); return im, o, k   # malam di sel: satu lampu kuning di atas meja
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
    N = 22
    for i in range(N): u = i / (N - 1); b = 62 * (1 - (1 - min(1, u / .62)) ** 2.2) + .6; l = np.clip((u - .55) / .45, 0, 1); im, *_ = alat_jepit(n, b, 0, float(l * l * (3 - 2 * l)) * .85); simpan_(n, i, bintik(im, 3.))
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
    for i in range(N):
        o = Image.new('RGB', (w, h), (14, 20, 46)); d = ImageDraw.Draw(o); d.rectangle([14, 12, w - 15, 40], fill=(28, 52, 86)); d.ellipse([22, 20, 34, 32], fill=M_); [d.rectangle([44 + q * 46, 22, 44 + q * 46 + 34, 30], fill=T2) for q in range(4)]; d.rectangle([14, 46, w - 15, h - 14], outline=T2, width=2)
        for j, b in enumerate(B[:max(0, i - 7)]):
            Y = 60 + j * 36; baru = j == i - 8; d.rectangle([24, Y, w - 26, Y + 28], fill=(38, 74, 110) if baru else (20, 34, 66)); d.rectangle([24, Y, 29, Y + 28], fill=A if j < 3 else T2); d.text((40, Y + 4), b, font=F(19), fill=(255, 236, 196) if j < 3 else T1); X = 158
            for u, l in tk[j]: ww = 16 + int(u * 40); d.rectangle([X, Y + 10, min(X + ww, w - 130), Y + 17], fill=T2); X += ww + 9
            d.polygon([(w - 52, Y + 7), (w - 38, Y + 14), (w - 52, Y + 21)], fill=A); d.rectangle([w - 104, Y + 8, w - 66, Y + 20], outline=T1)
        bx, by, bw, bh = w // 2 - 190, h // 2 - 62 if i < 7 else h - 104, 380, 84   # kotak sandi: di tengah lalu turun saat terbuka
        if i < 7 or True: d.rectangle([bx + 5, by + 6, bx + bw + 5, by + bh + 6], fill=(8, 10, 26)); d.rectangle([bx, by, bx + bw, by + bh], fill=(30, 46, 84), outline=A, width=2); kx, ky = bx + 40, by + 44; d.arc([kx - 12, ky - 28 - (6 if i >= 7 else 0), kx + 12, ky - 2 - (6 if i >= 7 else 0)], 180, 360, fill=A, width=4); d.line([(kx - 11, ky - 15 - (6 if i >= 7 else 0)), (kx - 11, ky - 6)], fill=A, width=4); i < 7 and d.line([(kx + 11, ky - 15), (kx + 11, ky - 6)], fill=A, width=4); d.rectangle([kx - 18, ky - 8, kx + 18, ky + 18], fill=A); d.ellipse([kx - 4, ky - 1, kx + 4, ky + 7], fill=(30, 46, 84)); d.rectangle([bx + 80, by + 22, bx + bw - 20, by + 62], fill=(12, 18, 42), outline=T1)
        for q in range(8): cx = bx + 102 + q * 33 + (0 if q < 2 else 0); (q < min(8, i + 2)) and d.ellipse([cx - 7, by + 35, cx + 7, by + 49], fill=(255, 236, 196))
        im = np.array(o).astype(np.float32); im *= np.where((y % 3 == 0)[..., None], .86, 1.); im = im * (1.06 - .30 * np.clip(np.hypot((x - w / 2) / w, (y - h / 2) / h) * 1.3, 0, 1))[..., None]; simpan_(n, i, bintik(np.clip(im, 0, 255).astype(np.uint8), 3.))
# ---------- satu titik cahaya di atas bumi yang berputar ----------
def g_jaga(n='jaga'):
    w, h = uk(n); N = 30; kamera = dict(W=w, H=h, mata=(0, 620, 1120), ke=(0, 215, 0), sudut=54, putar=-5, jauh=9000); F = potret56({f'jg{i}': {**kamera, 'isi': [dict(n='perisai#1', yaw=-i / N * 2.1, a=dict(uBiru=1))], 'waktu': .3} for i in range(N)}); D0 = np.array(latar(dict(nada=RUANG_, datar=5.9, bintang=150), w, h)); y, x = np.mgrid[0:h, 0:w].astype(np.float32); cek = CEK(h, w); _, m0 = F['jg0']; ys, xs = np.nonzero(m0); at = np.array([np.argmax(m0[:, c]) if m0[:, c].any() else h for c in range(w)]); kt = xs.mean()
    for i in range(N):
        c, m = F[f'jg{i}']; f = ((x - w * .5) / w * 1.25 + (y - ys.min()) / h * .25 - i / N * 3.0) % 1.5; gelap = np.clip(np.minimum((f - .0) / .16, (.80 - f) / .16), 0, 1); q = np.round(gelap * 5 + (cek - .5) * .7) / 5; b = c * (1 - q[..., None] * .80) + np.array((6, 10, 34)) * q[..., None] * .8; r = r_(7); im = D0.copy(); im[m] = np.clip(b, 0, 255).astype(np.uint8)[m]
        tp = m & ~np.roll(m, (2, 0), (0, 1)); im[tp] = np.array((150, 200, 236)) * (1 - .55 * q[tp][:, None]); cx, cy = int(w * .56), int(h * .22); d = np.hypot(x - cx, y - cy); im[(d < 20) & (cek == 0) & ((d * 1.).astype(int) % 5 < 2)] = (120, 92, 70); im[d < 7] = (255, 206, 108); im[d < 4] = (255, 250, 226)
        for L_ in (13 + (i % 4 == 0),): im[cy - L_:cy + L_ + 1, cx] = (255, 226, 150); im[cy, cx - L_:cx + L_ + 1] = (255, 226, 150)
        simpan_(n, i, bintik(im, 3.))
# ---------- Persimpangan ----------
Pj = lambda n, x, z, yaw=0., y=0.: dict(n=n, x=x, y=y, z=z, yaw=yaw)
def rangkai(n, lat, kamera, isi, N, akhir=None, kali=(1, 1, 1), tambah=(0, 0, 0), dasar_=None):
    """N bingkai penuh: isi(i) = benda di bingkai i; dasar_ = benda diam yang digambar sekali tanpa garis tepi"""
    w, h = uk(n); L = bintik(latar(lat, w, h), 3.); K = dict(W=w, H=h, waktu=.3, **kamera); D = {f'{n}{i:02d}': {**K, 'isi': isi(i)} for i in range(N)}; F = potret56(D); cek = CEK(h, w)
    for i in range(N):
        c, m = lapis(F[f'{n}{i:02d}'], kali, tambah, True); im = np.where(m[..., None], c, L); im = akhir(im, i, F[f'{n}{i:02d}'][1]) if akhir else im; simpan_(n, i, im)
SUBUH = ((70, 96, 158), (120, 132, 186), (196, 158, 186), (246, 186, 160), (255, 214, 168), (255, 238, 204))
def g_pantai(n='pantai'):
    """subuh: para Penjaga keluar dari air. Kakinya baru terlihat di air dangkal"""
    N = 46; A = [(-8.5, -24, 0.0, .0), (2.5, -15.5, .35, .04), (12, -29, .7, -.04), (-20, -36, .2, .06), (22, -44, .5, -.05), (-1, -50, .9, 0), (-33, -58, .6, .05), (36, -64, .1, -.04), (7, -76, .3, 0), (-14, -80, .8, 0)]; laju = .36
    def isi(i):
        out = [dict(n='lautbiru', y=0), dict(n='pantai-landai', z=0)]
        for x, z, f, yw in A: Z = z + i * laju; dy = float(np.clip((Z - 6) * .07, -5.6, 1)) if Z > -14 else -1.4 - float(np.clip((-14 - Z) / 34, 0, 1)) * 4.2; out.append(Pj(f'penjaga-jalan#{int(i + f * 8) % 8}', x - math.sin(yw) * i * laju, Z, math.pi + yw, dy))
        return out
    def akhir(im, i, m):
        h, w = m.shape; y, x = np.mgrid[0:h, 0:w]; return im
    rangkai(n, dict(nada=SUBUH, cak=1.0, awan=.56, benih=131, surya=(.33, .40, 17), sw=dict(pijar=((255, 236, 190), (255, 214, 160)))), dict(mata=(7, 3.0, 19), ke=(1.5, 4.6, -20), sudut=42, putar=2), isi, N, akhir, kali=(.96, .90, .98), tambah=(10, 2, 4))
ORG = lambda L: [Pj(f'orang#{k}', x, z, a) for k, x, z, a in L]
def g_alpensimpang(n='alpensimpang'):
    rangkai(n, {**LB, 'kumulus': [(.0, .5, .62, .2, 141)], 'knada': AWB}, dict(mata=(3.6, 1.9, 19.5), ke=(-1.6, 5.4, 0), sudut=54, putar=-3), lambda i: [Pj('alpen', -260, -760, 0, -60), Pj('simpang-salju', 0, 0), Pj('kota-salju', 0, 0), Pj(f'penjaga-tunggu#{i}', -1, 0, math.pi + .14), *ORG([(0, -6.4, 7.6, 2.6), (5, -7.6, 8.4, 2.4), (3, 6.9, 3.4, -2.2)])], 8)
def g_gurunsimpang(n='gurunsimpang'):
    rangkai(n, {**LB, 'nada': PUCAT, 'kumulus': [(.5, 1.05, .6, .16, 142)], 'knada': AWB}, dict(mata=(-4.2, 2.4, 20), ke=(1.4, 4.6, 0), sudut=54, putar=3), lambda i: [Pj('simpang-gurun', 0, 0), Pj('kota-gurun', 0, 0), Pj(f'penjaga-tunggu#{(i + 3) % 8}', 1.2, -1, math.pi - .10), *ORG([(4, -6.6, 5.4, 2.0), (6, -6.1, 7.2, 2.2), (2, 7.1, 1.0, -1.9)])], 8)
def g_kapur(n='kapur'):
    """tepat dari atas: seorang melangkah masuk ke lingkaran, seorang lagi tetap di luar"""
    N = 24
    def isi(i): u = np.clip((i - 2) / 11, 0, 1); z = 6.2 - 5.7 * u; return [Pj('simpang-kapur', 0, 0), *ORG([(0, .25, z, 0), (5, -4.3, -1.2, 1.9), (1, -4.9, .4, 1.6)])]
    def akhir(im, i, m):
        if i < 15: return im
        h, w = m.shape; y, x = np.mgrid[0:h, 0:w]; d = np.hypot(x - w / 2, y - h / 2) / (h * .292); k = min(1, (i - 14) / 6); z = (d < .94) & ((x + y) % 2 == 0) & (d < .1 + k * .9); im = im.copy(); im[z] = (im[z] * .55 + np.array((255, 206, 112)) * .45).astype(np.uint8); return im
    rangkai(n, LB, dict(mata=(0, 21, .01), ke=(0, 0, 0), sudut=25), isi, N, akhir)
def g_pelabuhan(n='pelabuhan'):
    """tepat dari atas: halaman dan dermaga, satu lingkaran untuk tiap keluarga"""
    import re as _re; q = subprocess.run(['node', '-e', "const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']}),p=await b.newPage();await p.goto('file://" + S + "pw/dist-g56/gua56.html');await p.waitForSelector('body[data-ready]',{state:'attached'});console.log(JSON.stringify(await p.evaluate(()=>window.keluarga())));await b.close()})()"], capture_output=True, text=True); K = json.loads(q.stdout.strip().split('\n')[-1]); r = r_(19); G = []
    for j, (x, z) in enumerate(K): n_ = int(r.integers(2, 5)); G.append([(int(r.choice((0, 1, 2, 4, 5, 6))), x + .85 * math.cos(6.28 * q_ / n_ + j), z + .85 * math.sin(6.28 * q_ / n_ + j), -6.28 * q_ / n_ - j + 4.7, r.random()) for q_ in range(n_)])
    N = 20
    def isi(i):
        O = []
        for j, g in enumerate(G):
            masuk = .15 + .75 * ((j * 7) % len(G)) / len(G); u = np.clip((i / N - masuk) / .22 + 1, 0, 1) if j % 3 == 0 else 1.
            for k, x, z, a, f in g: cx, cz = K[j]; s = 1 + (1 - u) * (3.0 + f); O.append((k, cx + (x - cx) * s, cz + (z - cz) * s, a))
        return [Pj('pelabuhan', 0, 0), Pj('rumah-pelabuhan', 0, 0), *ORG(O)]
    rangkai(n, LB, dict(mata=(-4, 62, .01), ke=(-4, 0, 0), sudut=46, putar=4), isi, N)
def g_pintu(n='pintu'):
    """di depan rumah yang pintunya tertutup: menunduk, tegak lagi, berbalik, lalu berjalan terus"""
    Q = [(f'penjaga-tunduk#{k}', 0., 12.4, 0.) for k in (*[0] * 12, 0, 1, 2, 3, 4, *[5] * 10, 4, 3, 2, 1, 0)] + [(f'penjaga-tunduk#0', 0., 12.4, -a) for a in (.5, 1.05, 1.57)] + [(f'penjaga-jalan#{j % 8}', .34 * (j + 1), 12.4, -1.57) for j in range(12)]
    def akhir(im, i, m): return im
    rangkai(n, {**LB, 'kumulus': [(.55, 1.05, .5, .16, 143)], 'knada': AWB}, dict(mata=(-11.5, 2.3, 27), ke=(1.2, 4.3, 6), sudut=45, putar=-3), lambda i: [Pj('alpen', 260, -1500, 0, -150), Pj('simpang-salju', 0, 12.4), Pj('rumah-pintu', 0, -1.6), Pj(*[Q[i][j] for j in (0, 1, 2, 3)])], len(Q))
def g_penjagacx(n='penjagacx'):
    """Penjaga yang menunggu di belakang Bayu, untuk panel CX pertama: 8 bingkai dengan latar tembus"""
    w, h = 190, 350; F = potret56({f'pc{i}': dict(W=w, H=h, mata=(0, 1.0, 21), ke=(0, 5.2, 0), sudut=29, isi=[dict(n=f'penjaga-tunggu#{i}', yaw=math.pi - .12)], waktu=.3) for i in range(8)}); s = Simpan(GT)
    for i in range(8): c, m = lapis(F[f'pc{i}'], (.98, .98, 1.04), (10, 8, 12)); s(f'{n}-{i}', besar(c), dua(m))
def g_kotaemas(n='kotaemas'):
    """bumi malam: kota demi kota menyala keemasan, pelan"""
    w, h = uk(n); k = dict(W=w, H=h, mata=(0, 760, 1290), ke=(0, -80, 0), sudut=54, putar=7, jauh=9000); F = potret56({'ke0': {**k, 'isi': [dict(n='perisai#1', yaw=.5, a=dict(uBiru=1))], 'waktu': .3}}); c, m = F['ke0']; L = np.array(latar(dict(nada=RUANG_, datar=5.9, bintang=130), w, h)); im0 = L.copy(); im0[m] = np.clip(c * (.34, .40, .66) + (4, 6, 20), 0, 255).astype(np.uint8)[m]; tp = m & ~np.roll(m, (2, 1), (0, 1)); im0[tp] = (140, 190, 232); im0 = bintik(im0, 3.); lum = c.sum(2); drt = m & (c[..., 1] > c[..., 2] * 1.05) & (c[..., 1] > c[..., 0]); drt = cv2.erode(drt.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; drt = drt if drt.sum() > 400 else m; r = r_(23); ys, xs = np.nonzero(drt); K = []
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
