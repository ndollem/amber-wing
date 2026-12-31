"""Penerbangan pesawat di panel 3D Fase 6: tiap jet mengikuti lintasan melengkung yang menerus, dirender ulang FPS kali sedetik dengan hidung searah lintasan dan badan miring ke arah belok.
Pakai: KERJA3D=... python3 jalur6.py [nama adegan ...] -> <adegan>-<jalur>-J<i>.png dan <adegan>-<jalur>-J.json di folder g6p.
Titik lintasan ditulis di layar halaman: (x, y, jarak dari kamera dalam meter), dengan jeda waktu yang sama; lengkungnya dihaluskan, jadi arah dan kecepatannya berubah bertahap."""
from adegan6 import *
from scipy.interpolate import CubicSpline
FPS = 12; LEBIH = .7; Y3 = 52
def kamera(n):
    K = {**ADEGAN, **A6}[n]['kam']; m = np.array(K['mata'], float); F = np.array(K['ke'], float) - m; F /= np.linalg.norm(F); R = np.cross(F, (0, 1, 0)); R /= np.linalg.norm(R); U = np.cross(R, F); a = math.radians(K.get('putar', 0)); return m, F, R * math.cos(a) + U * math.sin(a), U * math.cos(a) - R * math.sin(a), 460 / math.tan(math.radians(K['sudut']) / 2)
def ke_dunia(n, x, y, z): m, F, R, U, f = kamera(n); return m + F * z + R * ((x - 768) / f * z) - U * ((y - Y3 - 460) / f * z)
def ke_layar(n, p): m, F, R, U, f = kamera(n); v = np.asarray(p) - m; z = v @ F; return 768 + v @ R / z * f, 460 + Y3 - v @ U / z * f, z
def lengkung(n, titik, T):
    P = np.array([ke_dunia(n, *q) for q in titik]); c = CubicSpline(np.linspace(0, T + LEBIH, len(P)), P, bc_type='natural'); return lambda t: c(t)
def putar_menara(i, fase, T, laju=.36, r=62):
    """mengitari menara: lingkaran penuh di satu ketinggian"""
    return lambda t: np.array((math.cos(fase + laju * t) * r, 384 + 5 * i + 1.5 * math.sin(t + i), math.sin(fase + laju * t) * r))
def mendekat(akhir, awal, tengah, T):
    """datang lalu pelan-pelan berhenti di samping kawannya"""
    A_, B_, C_ = (np.array(q, float) for q in (awal, tengah, akhir)); u = lambda t: (lambda w: 1 - (1 - w) ** 2.2)(min(1, max(0, t / (T + LEBIH)))); return lambda t: (1 - u(t)) ** 2 * A_ + 2 * u(t) * (1 - u(t)) * B_ + u(t) ** 2 * C_
def tangkap(n, titik, tc):
    """terbang biasa sampai tc, lalu cahaya menahannya: melambat bertahap kira-kira 0,8 detik, dan sesudahnya masih hanyut pelan"""
    P = np.array([ke_dunia(n, *q) for q in titik]); c = CubicSpline(np.linspace(0, tc + .75, len(P)), P, bc_type='natural'); w = lambda t: t if t < tc else tc + .34 * (1 - math.exp(-(t - tc) / .34)) + .035 * (t - tc); return lambda t: c(w(t))
def geser(L, dx, dy, k): return [(x + dx, y + dy, z * k) for x, y, z in L]
PERGI = [(60, 760, 34), (330, 610, 48), (610, 500, 72), (860, 440, 112), (1040, 410, 180), (1140, 398, 300)]
BENDA = lambda n, **a: dict(n=n, a=a)
# adegan -> nama jalur -> (lama bidikan, lintasan, benda, cat, miring)
J6 = {
 '60-cermin': {'cermin': (8.2, [(1560, 640, 74), (1240, 600, 58), (900, 540, 47), (560, 450, 44), (230, 330, 50), (-120, 180, 66)], BENDA('cermin'), {}, 1.)},
 '61-pergi': {q: (6.36, geser(PERGI, *g), BENDA(b, uDamar=1, uDaya=1), dict(kali=(.62, .66, .9)), 1.) for q, b, g in (('amber', 'amber-wing', (0, 0, 1.)), ('zainab', 'zainab', (270, -160, 1.1)), ('cole', 'cole', (-250, 120, 1.25)), ('hana', 'hana', (40, -250, 1.4)))},
 '61-laut': {'amber': (7.57, [(1500, 230, 92), (1270, 345, 74), (980, 430, 60), (640, 420, 56), (330, 300, 62), (60, 120, 80)], BENDA('amber-wing'), {}, 1.), 'pulang': (8.35, [(-20, 540, 64), (270, 465, 58), (560, 435, 60), (850, 400, 70), (1130, 320, 92), (1340, 230, 130)], BENDA('amber-wing'), {}, 1.)},
 '61-kejar': {f'jet{i}': (2.35, L, BENDA('pengejar6'), {}, 1.) for i, L in enumerate(([(180, 300, 92), (440, 400, 66), (820, 500, 46), (1380, 600, 31), (2150, 700, 22)], [(520, 210, 120), (720, 270, 92), (980, 340, 68), (1330, 400, 49), (1800, 440, 36)], [(-60, 420, 86), (160, 520, 66), (450, 630, 49), (860, 740, 36), (1480, 850, 26)]))},
 '61-mekar': {q: (5.17, ('tangkap', [(-40, 150, 62), (200, 330, 52), (460, 455, 44), (720, 520, 38), (960, 545, 34)], 1.25), BENDA(b), {}, .5) for q, b in (('polos', 'pengejar6'), ('emas', 'pengejar6#1'))},
 '61-mati': {'jet': (2.38, [(330, 330, 50), (560, 350, 45), (780, 440, 41), (960, 620, 38), (1080, 880, 36)], BENDA('pengejar6'), {}, .8)},
 '61-susul': {'jet': (3.3, [(640, 250, 62), (740, 400, 74), (810, 540, 92), (850, 650, 116), (870, 740, 150)], BENDA('pengejar6'), {}, .8), 'amber': (3.3, [(60, -60, 40), (330, 130, 46), (560, 330, 58), (710, 500, 78), (790, 620, 108)], BENDA('amber-wing', uDamar=1), {}, 1.)},
 '62-kunci': {'jet': (2.0, [(590, 590, 42), (680, 545, 45), (785, 520, 49), (880, 525, 54), (960, 505, 60)], BENDA('dipreteli#1'), dict(kali=(.84, .82, .88)), 1.)},
 '62-hana': {'jet': (3.0, [(1290, 230, 120), (1080, 300, 86), (850, 400, 60), (560, 540, 41), (120, 740, 28)], BENDA('hana'), {}, 1.)},
 '63-serang': {f'jet{i}': (2.7, L, BENDA('pengejar6'), {}, 1.) for i, L in enumerate(([(80, 820, 44), (330, 640, 62), (600, 480, 88), (850, 390, 124), (1060, 350, 176)], [(420, 215, 60), (620, 230, 80), (830, 245, 108), (1020, 245, 146), (1180, 225, 200)], [(-120, 470, 54), (120, 420, 72), (390, 355, 98), (650, 295, 134), (870, 225, 186)]))},
 '63-jaga': {f'jet{i}': (2.55, ('putar', i, a), BENDA('pengejar6'), {}, 1.) for i, a in enumerate((.5, 2.05, 3.6, 5.2))},
 '63-lewat': {'amber': (4.79, [(-130, 600, 76), (200, 545, 62), (570, 465, 54), (960, 400, 54), (1400, 300, 66), (1800, 180, 90)], BENDA('dipreteli#2'), {}, 1.)},
 '64-dua': {'amber': (2.88, [(-10, 910, 36), (250, 795, 42), (490, 675, 51), (700, 555, 64), (870, 445, 82)], BENDA('dipreteli#3'), dict(kali=(.7, .78, .95)), 1.), 'cole': (2.88, [(560, 640, 46), (780, 520, 53), (980, 400, 64), (1150, 290, 80), (1280, 200, 102)], BENDA('cole-orbit'), dict(kali=(.7, .78, .95)), 1.)},
 '64-lempar': {'amber': (4.33, [(290, 730, 46), (390, 680, 48), (490, 630, 51), (580, 570, 55), (650, 500, 60)], BENDA('dipreteli#4'), dict(kali=(.72, .76, .95)), 1.), 'cole': (4.33, [(900, 470, 52), (985, 425, 55), (1070, 375, 58), (1150, 320, 62), (1220, 260, 67)], BENDA('cole-orbit'), dict(kali=(.72, .76, .95)), 1.), 'lepas': (2.23, [(330, 640, 44), (570, 560, 46), (800, 580, 49), (970, 720, 53), (1060, 960, 58)], BENDA('dipreteli#4'), dict(kali=(.72, .76, .95)), 1.), 'naik': (2.23, [(980, 420, 60), (1070, 360, 68), (1150, 300, 79), (1215, 245, 93), (1265, 198, 110)], BENDA('cole-orbit'), dict(kali=(.72, .76, .95)), 1.)},
 '65-angkat': {'pipit': (6.24, [(240, 420, 34), (470, 500, 29), (690, 560, 26), (880, 580, 25), (1040, 560, 26), (1180, 510, 28)], BENDA('pipit-tua'), {}, .42), 'angkat': (4.69, [(430, 860, 25), (590, 740, 25), (760, 600, 26), (910, 440, 29), (1030, 270, 34)], BENDA('pipit-tua'), {}, .42)},
 '65-puncak': {'pipit': (4.52, ('datang', (400, 600, 62), (90, 980, 36)), BENDA('pipit-tua'), {}, .35)},
}
def lintasan(n, q):
    T, L = J6[n][q][:2]
    if L[0] == 'tangkap': return tangkap(n, L[1], L[2])
    if L[0] == 'putar': return putar_menara(L[1], L[2], T)
    if L[0] == 'datang': C_ = ke_dunia(n, *L[1]); return mendekat(C_, ke_dunia(n, *L[2]), C_ - 15 * np.array((.84, 0, -.54)), T)
    return lengkung(n, L, T)
def sikap(p, t, miring):
    """arah hidung dan kemiringan badan dari lintasannya"""
    e = .04; d = lambda t: (p(t + e) - p(t - e)) / (2 * e); v = d(t); w = np.linalg.norm(v); h = v / max(w, 1e-6); belok = np.mean([(lambda a, b: math.atan2(a[2] * b[0] - a[0] * b[2], a[0] * b[0] + a[2] * b[2]))(d(t + s - .12), d(t + s + .12)) / .24 for s in np.linspace(-.35, .35, 8)]); return math.atan2(-h[0], -h[2]), math.asin(np.clip(h[1], -1, 1)), float(np.clip(1.5 * math.tanh(belok * 1.25) * miring, -1.15, 1.15))
def rakit(nama):
    G = S + 'g6p/'
    for n in nama:
        K = {**ADEGAN, **A6}[n]['kam']; K2 = {**K, 'sudut': 2 * math.degrees(math.atan(2 * math.tan(math.radians(K['sudut']) / 2)))}
        for q, (T, _, b, cat, mr) in J6[n].items():
            p = lintasan(n, q); D = {}; I = []; N = int((T + LEBIH) * FPS) + 1
            for i in range(N): t = (i + .5) / FPS; P = p(t); y, pi, r = sikap(p, t, mr); D[f'j{i}'] = dict(W=1536, H=920, **K2, isi=[dict(b, x=float(P[0]), y=float(P[1]), z=float(P[2]), yaw=y, pitch=pi, roll=r)], waktu=.3 + t)
            for a in range(0, N, 16):
                F = potret56({f'j{i}': D[f'j{i}'] for i in range(a, min(N, a + 16))}, S + 'g56jalur')
                for i in range(a, min(N, a + 16)):
                    c, m = lapis(F[f'j{i}'], cat.get('kali', (1, 1, 1)), cat.get('tambah', (0, 0, 0))); ys, xs = np.nonzero(m)
                    if not len(ys): I.append(None); continue
                    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; g = np.dstack([c, (m * 255).astype(np.uint8)])[y0:y1, x0:x1]; Image.fromarray(np.repeat(np.repeat(g, 2, 0), 2, 1)).save(f'{G}{n}-{q}-J{i}.png', optimize=True); I.append([int(x0 * 2 - 768), int(y0 * 2 - 460 + Y3), int(x1 * 2 - 768), int(y1 * 2 - 460 + Y3)])
            json.dump(I, open(f'{G}{n}-{q}-J.json', 'w')); print(n, q, N, sum(1 for v in I if v))
def lembar(n):
    """contoh: jejak tiap jet di satu gambar, satu posisi tiap .4 detik"""
    im = Image.open(f'{S}g6p/_{n}.png').convert('RGBA') if os.path.exists(f'{S}g6p/_{n}.png') else Image.new('RGBA', (1536, 920)); im = Image.eval(im, lambda v: v // 2); im.putalpha(255); d = ImageDraw.Draw(im)
    for q in J6[n]:
        I = json.load(open(f'{S}g6p/{n}-{q}-J.json')); p = lintasan(n, q)
        for i in range(0, len(I), 5):
            if I[i]: a = Image.open(f'{S}g6p/{n}-{q}-J{i}.png'); im.alpha_composite(a.crop((max(0, -I[i][0]), max(0, -(I[i][1] - Y3)), a.width, a.height)), (max(0, I[i][0]), max(0, I[i][1] - Y3))) if I[i][0] < 1536 and I[i][1] - Y3 < 920 and I[i][2] > 0 and I[i][3] > Y3 else None
        d.line([tuple(np.array(ke_layar(n, p(t))[:2]) - (0, Y3)) for t in np.arange(0, J6[n][q][0] + LEBIH, .05)], fill=(255, 80, 80), width=2)
    d.text((8, 8), n, fill=(255, 255, 0), font_size=30); return im.convert('RGB')
if __name__ == '__main__': rakit([n for n in J6 if not sys.argv[1:] or n in sys.argv[1:]])
