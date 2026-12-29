"""Bingkai bergerak untuk uji 3D 4.2. Pakai: python3 gerak42.py 1|2|3 -> folder gerak3d di folder kerja"""
import sys; from adegan42 import *; sys.path.insert(0, f'{D}/../gerak'); from rapi import keras
G3 = S + 'gerak3d/'; LAJU = 8
def lunak(t, *K):
    """nilai di antara kunci (detik, nilai) dengan mulai dan henti yang lembut"""
    T_ = [k[0] for k in K]; i = np.searchsorted(T_, t) - 1
    if i < 0: return K[0][1]
    if i >= len(K) - 1: return K[-1][1]
    u = (t - T_[i]) / (T_[i + 1] - T_[i]); u = u * u * (3 - 2 * u); return K[i][1] * (1 - u) + K[i + 1][1] * u
kedip_ = lambda t, *W_: float(any(w <= t < w + .13 for w in W_))
def satu():
    for i in range(8): Image.fromarray(panel_gua(1500, 440, t=i * .055)).save(f'{G3}p1-{i}.png'); print(i, flush=True)
def dua(lama):
    W, H = 880, 525
    for i in range(int(lama * LAJU)):
        t = i / LAJU; ay = np.sin(t * 2.1); slip = lunak(t, (0, 0), (1.6, 0), (2.4, 1), (3.0, .8), (9, 1.0)); tj = lunak(t, (0, 15), (2.3, 15), (3.0, -.6), (3.3, .6), (3.6, 0), (4.4, 0), (4.8, 1.8), (5.2, 0), (9, 0)); km = E(y=lunak(t, (0, -10), (1.2, -8), (2.4, 4), (3.2, 0), (9, 3)), x=lunak(t, (0, -5), (2.0, 6), (2.6, -4), (3.2, 0), (4.8, -4), (5.4, 1), (9, 0)) + .7 * ay, z=lunak(t, (0, -4), (2.6, 3), (9, 0)))
        an = E(y=lunak(t, (0, -20), (1.0, -18), (2.8, -14), (3.6, 0), (9, 2)), x=lunak(t, (0, 22), (1.4, 24), (3.0, 20), (3.7, -3), (4.3, 1), (9, 0)), z=lunak(t, (0, 5), (3.6, -3), (9, 0))); hm = E(z=lunak(t, (0, 5), (1.0, -5), (2.0, 4), (2.9, 0), (9, 0)))
        a = susun_panel2(km, T(1.0, .4 - .5 * slip, -1.0 - .6 * slip) @ E(z=-9 - 11 * slip, x=-9 - 11 * slip), tj, lunak(t, (0, .35), (2.4, .4), (3.0, 1.1), (4.2, .75), (4.8, 1.05), (9, .8)), an, hm, kedip_(t, 1.6, 4.4), kedip_(t, .9, 3.5, 5.6), (lunak(t, (0, .2), (3.0, .2), (3.6, .4), (9, .4)), lunak(t, (0, -.5), (3.0, -.45), (3.6, -.1), (9, -.1))), .5 * ay, lunak(t, (0, -6), (2.0, -6), (3.0, 1), (3.5, 0), (9, 0)) + .4 * ay)
        im, _ = lukis_adegan(a, bidik2(), gua(air_terjun(W, H, t * .45), W, H), buang=lambda o: (o[..., 7] < -95) & (o[..., 0] >= 0)); Image.fromarray(im).save(f'{G3}p2-{i:02d}.png'); print(i, flush=True)
def tiga(mulai, lama, ucap0, ucap1):
    v = keras(S + 'vo42.mp3')
    for i in range(int(lama * LAJU)):
        t = i / LAJU; s_ = mulai + t; q = float(np.mean([v[min(len(v) - 1, int((s_ + z) * 20))] for z in (-.03, .03, .08)])) if ucap0 <= s_ <= ucap1 else 0.; q = 0. if q < .12 else min(1., .22 + q * .8); u = t / lama
        im, _ = panel_wajah(t=t * .45, mulut=q, kedip=kedip_(t, .25, 2.3, 4.6), alis_=lunak(t, (0, .1), (.6, 1.), (1.5, .3), (2.6, .2), (3.2, 1.), (4.2, .4), (9, .6)), angguk=lunak(t, (0, 5), (.7, -3), (1.5, 2), (2.2, 0), (3.0, 4), (3.7, -3), (4.6, 1), (9, 0)) + 1.0 * q, toleh=lunak(t, (0, 6), (.9, -3), (2.2, 2), (3.1, 6), (3.8, -4), (5, 0), (9, 2)), miring=lunak(t, (0, -4), (1.0, 2), (2.6, 0), (3.6, 5), (9, 3)), tubuh=lunak(t, (0, -2), (.9, 2.4), (2.2, .4), (3.0, -1), (3.8, 2.8), (5, 1), (9, 1)) + .4 * np.sin(t * 2.4)); Image.fromarray(im).save(f'{G3}p3-{i:02d}.png'); print(i, flush=True)
L4 = ((-.5, .5, .72), (-.6, .5, -.8)); TL4 = ((-.95, -.35, 5., .95), (-.3, -.95, 4., .8))
def kepala_a(anak): kb = .80; P1 = T(-46, 41, -2) @ E(y=44); D1 = P1 @ T(0, 24, 1) @ E(x=16); return T(*titik(D1, (0, 27.5, 4.0))) @ E(y=42, x=13, z=-9)
def empat(lama):
    """sudut baru dari adegan yang sama: wajah pilot termuda, dari tempat Mateo"""
    W, H = 600, 525; c = titik(kepala_a(E()), (0, 0, 0)); k = Kamera(c + A3(62, -10, 100), c + A3(2, -5.5, 0), 21.5, putar=-5, W=W, H=H)
    for i in range(int(lama * LAJU)):
        t = i / LAJU; an = E(x=lunak(t, (0, 12), (.35, 14), (.9, -5), (1.3, -1), (9, 0)), y=lunak(t, (0, -8), (.9, 3), (9, 0)), z=lunak(t, (0, 4), (.9, -5), (9, -3))); a = susun_panel2(anak=an, kedip_a=kedip_(t, .3, 1.5), lirik_a=(lunak(t, (0, .1), (.8, .3), (9, .3)), lunak(t, (0, -.45), (.8, -.05), (9, -.05))), helm_m=E(z=lunak(t, (0, 3), (.9, 0), (9, 0)))); lt = latar3(W, H, t * .45)[:, ::-1].copy(); im, _ = lukis_adegan(a, k, lt, lampu=L4, eps=.02, tepi_layar=TL4, tebal=(3.0, 1.6), buang=lambda o: (o[..., 7] < -95) & (o[..., 0] >= 0)); Image.fromarray(im).save(f'{G3}p4-{i:02d}.png'); print(i, flush=True)
if __name__ == '__main__':
    n = sys.argv[1]; satu() if n == '1' else dua(float(sys.argv[2])) if n == '2' else tiga(*map(float, sys.argv[2:6])) if n == '3' else empat(float(sys.argv[2]))
