"""Panel 3D Fase 5. Pakai: KERJA3D=... python3 adegan5.py [nama ...] -> folder g5 di folder kerja, dan lembar contoh. Nama adegan = misi-isi."""
from adegan56 import *
jalur = lambda z: 150 * math.sin(z * .0042) + 60 * math.sin(z * .0117 + 1)
punggung = lambda z: 150 + 55 * math.sin(z * .0071 + .6) + 26 * math.sin(z * .017)
def tembok(z0, z1, dekat=0, tiap=9):
    """ruas 24 m yang mengikuti punggung bukit, dengan menara tiap beberapa ruas"""
    out, menara, z = [], [], z0; k = 0
    while z > z1:
        x = jalur(z); dx = (jalur(z - 6) - jalur(z + 6)) / 12; c = 24 / math.sqrt(1 + dx * dx); zb = z - c; xa, xb, ya, yb = x, jalur(zb), punggung(z), punggung(zb); yaw = math.atan2(xa - xb, z - zb)
        out.append(dict(n='tembokjauh' if k > 14 else 'tembok', x=(xa + xb) / 2, y=(ya + yb) / 2, z=(z + zb) / 2, yaw=yaw, unik=True, a=dict(uTanjak=ya - yb)))
        if k % tiap == 4: menara.append([xb, yb + 1, zb, yaw, 1.35])
        z = zb; k += 1
    return out + [dict(n='tembok#1', ulang=menara)], menara
W_, M_ = tembok(560, -1100)
def proyeksi(K, uk, p):
    k = Kamera(np.array(K['mata'], float), np.array(K['ke'], float), K['sudut'], 0, 200, 200, 9999); v = np.array(p, float) - k.mata; z = v @ k.F; f = 1 / math.tan(math.radians(K['sudut']) / 2); R = np.cross(k.F, (0, 1, 0)); R /= np.linalg.norm(R); U_ = np.cross(R, k.F); return .5 + .5 * (v @ R) / z * f / (uk[0] / uk[1]), .5 - .5 * (v @ U_) / z * f, z
def deret(n, x0, z0, dz, m, yaw=0., s=1., dx=0., y=0.): return dict(n=n, y=y, ulang=[[x0 + dx * i, 0, z0 + dz * i, yaw, s] for i in range(m)])
KM = dict(mata=(120, 250, 640), ke=(20, 190, 0), sudut=52); KT = dict(mata=(0, 26, 215), ke=(0, -48, 0), sudut=58)
TERJUN = [dict(n='terjun', ulang=[[i * 90, 0, 0, 3.1416, 1.02] for i in range(-6, 7)], y=-108)]
AMBARMALAM = dict(kali=(.62, .5, .66), tambah=(4, 0, 12))
def armada(n, benih, dx=60, dy=40, dz=70, s=1.):
    r = r_(benih); return [[float(r.uniform(-1, 1) * dx), float(r.uniform(-1, 1) * dy), float(-i * dz * .35 - r.uniform(0, 1) * dz), float(r.uniform(-.04, .04)), s] for i in range(n)]
def jejak(L, warna=(255, 244, 222)):
    """jejak putih dari jet ke bawah: [(x, y, x bawah, y bawah, tebal)] dalam bagian gambar"""
    def f(im, W, H):
        yy, xx = np.mgrid[0:H, 0:W]; cek = ((yy + xx) % 2) == 0
        for x, y, u, v, t in L: a = np.clip((yy / H - y) / (v - y), 0, 1); c = x + (u - x) * a + .004 * np.sin(yy * .2 + x * 40); w = t * (.25 + a * 1.9); d = np.abs(xx / W - c) * W; m = (yy / H > y) & (yy / H < v); im[m & (d < w) & cek] = warna; im[m & (d < w * .55)] = warna
        return im
    return f
def kabut_bawah(y0, warna, kuat=1.): 
    def f(im, W, H):
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); q = np.clip((yy / H - y0) / (1 - y0), 0, 1) * kuat + (desau(H, W, 40, 12, 7) - .5) * .5 * np.clip((yy / H - y0 + .1) * 6, 0, 1); B_ = ((np.mgrid[0:H, 0:W].sum(0) % 2) * .5 + (np.mgrid[0:H, 0:W][0] % 2) * .25) * .8; m = q > B_ + .12; im[m] = warna; return im
    return f
def seri(*f):
    def g(im, W, H):
        for q in f: im = q(im, W, H)
        return im
    return g
def emas(y0=.35, kuat=.75):
    """cahaya damar yang naik dari bawah"""
    def f(im, W, H):
        yy = np.mgrid[0:H, 0:W][0] / H; q = np.clip((yy - y0) / (1 - y0), 0, 1); q = np.floor(q * 6 + ((np.mgrid[0:H, 0:W].sum(0) % 2) * .6)) / 6 * kuat; l = im.astype(np.float32).mean(2, keepdims=True) / 255; e = np.array((255, 196, 84)) * (.45 + .75 * l); return np.clip(im * (1 - q[..., None]) + e * q[..., None], 0, 255).astype(np.uint8)
    return f
JET4 = ('amber-wing', 'zainab', 'cole', 'hana')
def ke_arah(a, b):
    """yaw dan pitch supaya hidung benda di titik a tepat menghadap titik b"""
    d = np.array(b, float) - np.array(a, float); return dict(yaw=math.atan2(-d[0], -d[2]), pitch=math.asin(d[1] / np.linalg.norm(d)))
MASUK = [('amber-wing', -190, -84, -2290, (0, 0, -1262)), ('zainab', -215, -76, -2320, (-26, 14, -1262)), ('cole', -170, -94, -2330, (26, -8, -1262)), ('hana', -196, -104, -2345, (0, -26, -1262))]; MISIL = ((-4, 0, 2), (7, 1.6, -34))
LG = dict(nada=AMBER); LUARA = dict(nada=RUANG_, datar=5.9, bintang=150)
LOR = [dict(n='kapal-utama#1', ulang=[[0, 0, 40 - 60 * i, 0, 1] for i in range(16)]), dict(n='penjagajauh', ulang=[[s * (62 if s > 0 else 62), y + .2, 0 - 60 * i, (1.35 if s < 0 else -1.35), 1.5] for i in range(9) for s in (-1, 1) for y in (-18, 22)])]
RJ = [dict(n='jantung#1'), dict(n='jantung')]
def sebar(q):
    """noda biru yang menyebar seperti tinta di dalam air: tiap tahap hanya cincin tambahannya"""
    def f(c, m, W, H):
        y, x = np.mgrid[0:H, 0:W]; d = np.hypot(x - W * .5, (y - H * .62) * 1.5) / W + (desau(H, W, 34, 34, 9) - .5) * .22 + (desau(H, W, 9, 9, 11) - .5) * .06; R = (.045, .10, .17, .25, .34, .45, .58, .74, 2.); return c, m & (d < R[q]) & (d >= (R[q - 1] - .004 if q else -9))
    return f
ADEGAN = {
 '51-padang': dict(uk=(1100, 620), latar=dict(nada=AMBER, awan=.6, kumulus=[(.55, 1.05, .62, .16, 11)]), kam=dict(mata=(0, 26, 300), ke=(-30, 34, 0), sudut=54, putar=2), lapis=[dict(nama='es', isi=[dict(n='salju')], garis=False)]),
 '51-retakan': dict(uk=(1300, 760), latar=dict(nada=AMBER, awan=.58, benih=8, cak=.5), kam=dict(mata=(0, 62, 190), ke=(0, -40, -260), sudut=60, putar=-3), lapis=[dict(nama='es', isi=[dict(n='retakan')], garis=False)]),
 '51-dalam': dict(uk=(760, 820), latar=dict(nada=UNGU), kam=dict(mata=(14, 30, 40), ke=(0, -230, -60), sudut=58, putar=6), lapis=[dict(nama='es', isi=[dict(n='retakan')], garis=False)]),
 '51-inti': dict(uk=(1000, 720), latar=dict(nada=AMBER, cak=.6, awan=.6), kam=dict(mata=(-26, 4, 60), ke=(6, 14, -10), sudut=46, putar=4), lapis=[dict(nama='es', isi=[dict(n='retakan')], garis=False), dict(nama='camar', isi=[dict(n='camar-kutub', x=3, y=15, z=-4, yaw=.9, a=dict(uTegak=1, uInti=1, uCakar=1, uTua=.6, uPutar=.8))])]),
 '51-hutan': dict(uk=(1200, 700), latar=dict(nada=((14, 28, 48), (18, 36, 60), (24, 46, 74), (30, 58, 88), (38, 70, 102), (50, 86, 118)), awan=.6), kam=dict(mata=(-5, 1, -31), ke=(1, 4, 0), sudut=54, putar=3), lapis=[dict(nama='es', isi=[dict(n='hutan-es'), dict(n='hutan-es#1', x=-44, y=3), dict(n='hutan-es#2', x=44, y=-3), dict(n='hutan-es#1', x=20, y=29), dict(n='hutan-es#2', x=-25, y=-29)], garis=False)]),
 '52-tembok': dict(uk=(1200, 720), latar=dict(nada=UNGU, awan=.6, bintang=60), kam=KM, lapis=[dict(nama='bukit', isi=[dict(n='bukit'), *W_], garis=False, **AMBARMALAM)], akhir=lambda im, W, H: titik_cahaya([(x, y, max(1.6, 900 / z)) for x, y, z in (proyeksi(KM, (W, H), (m[0], m[1] + 24, m[2])) for m in M_) if z > 0])(im, W, H)),
 '52-toska': dict(uk=(900, 720), latar=dict(nada=UNGU, awan=.5, benih=12, bintang=40), kam=dict(mata=(jalur(300) + 40, punggung(300) + 14, 360), ke=(jalur(200), punggung(200) + 40, 180), sudut=54, putar=-5), lapis=[dict(nama='kapal', isi=[dict(n='penjagakecil', ulang=[[jalur(200) + x, 270 + y, z, 0, 9] for x, y, z in ((-70, 0, 60), (-20, 34, 0), (40, 6, 30), (86, 44, -40), (-120, 50, -80), (10, 70, -160), (120, 10, -120), (-60, 82, -240))])], kali=(.9, 1.05, 1.05)), dict(nama='bukit', isi=[dict(n='bukit'), *W_], garis=False, **AMBARMALAM)]),
 '52-terjun': dict(uk=(1200, 700), latar=dict(nada=AMBER, cak=.5, awan=.52, benih=14), kam=KT, lapis=[dict(nama='air', isi=TERJUN, garis=False, bingkai=5, dt=.10), dict(nama='laras', isi=[dict(n='laras', x=-20, y=-30, z=70, yaw=-1.9, roll=.1)], kali=(.55, .45, .6), tambah=(70, 46, 36), garis=False)], akhir=kabut_bawah(.55, (252, 222, 178))),
 '52-pelangi': dict(uk=(1100, 700), latar=dict(nada=AMBER, cak=.7, awan=.5, benih=15), kam=dict(mata=(30, -36, 165), ke=(-4, -34, 0), sudut=50, putar=-6), lapis=[dict(nama='air', isi=[{**q, 'n': 'terjun-duduk'} for q in TERJUN], garis=False, bingkai=5, dt=.10), dict(nama='pelangi', isi=[dict(n='terjun#1', x=-10, y=-74, z=54, s=1.15)], garis=False), dict(nama='laras', isi=[dict(n='laras', x=2, y=-26, z=92, yaw=2.45, roll=-.14, pitch=.06)])]),
 '52-tembokemas': dict(uk=(1100, 700), latar=dict(nada=UNGU, awan=.5, benih=16), kam=dict(mata=(-160, 280, 560), ke=(20, 180, 60), sudut=50, putar=5), lapis=[dict(nama='bukit', isi=[dict(n='bukit'), *W_], garis=False, **AMBARMALAM)], akhir=emas(.18, .85)),
 '52-terjunemas': dict(uk=(1000, 700), latar=dict(nada=AMBER, cak=.5, awan=.52, benih=17), kam=dict(mata=(-60, 10, 190), ke=(10, -60, 0), sudut=56, putar=6), lapis=[dict(nama='air', isi=TERJUN, garis=False, bingkai=5, dt=.10), dict(nama='laras', isi=[dict(n='laras', x=26, y=-40, z=60, yaw=-2.2)], kali=(.7, .55, .5), tambah=(60, 40, 10), garis=False)], akhir=seri(kabut_bawah(.42, (255, 214, 120)), emas(.2, .8))),
 '52-laut': dict(uk=(1200, 560), latar=dict(nada=AMBARLUAR, cak=1.1, awan=.45, benih=18), kam=dict(mata=(0, 15, 200), ke=(0, 22, 0), sudut=46), lapis=[dict(nama='laut', isi=[dict(n='lautabu')], garis=False, bingkai=4, dt=.55, kali=(.8, .72, .8))]),
 '53-geladak': dict(uk=(1300, 700), latar=dict(nada=AMBER, cak=.75, surya=(.62, .47, 22), awan=.6, benih=21), kam=dict(mata=(-3, 3.4, 24), ke=(2, 3.2, -20), sudut=58, putar=-3), lapis=[dict(nama='laut', isi=[dict(n='lautamber', y=-24)], garis=False, bingkai=4, dt=.55), dict(nama='jauh', isi=[dict(n='meridian', ulang=[[-420, -24, -1100, .5, 1], [330, -24, -1300, -.3, 1], [40, -24, -1700, .1, 1]])]), dict(nama='geladak', isi=[dict(n='geladak', z=-180), deret('zainab', -15, 0, -21, 14, 2.35, y=2.6), deret('hana', 15, -4, -20, 14, -2.35, y=2.6), deret('cole', -36, -14, -22, 13, 2.35, y=2.8), deret('mateo', 35, -12, -21, 13, -2.35, y=2.6)])]),
 '53-armada': dict(uk=(1300, 640), latar=dict(nada=AMBER, cak=.5, awan=.55, benih=22, kumulus=[(-.1, .45, .42, .2, 31), (.6, 1.1, .4, .15, 32)]), kam=dict(mata=(-90, 74, 300), ke=(20, 6, -80), sudut=50, putar=4), lapis=[dict(nama='laut', isi=[dict(n='lautamber', y=-26)], garis=False, bingkai=4, dt=.55), dict(nama='kapal', isi=[dict(n='meridian', y=-26, ulang=[[0, 0, 0, .35, 1], [-260, 0, -330, .3, 1], [270, 0, -300, .4, 1], [60, 0, -640, .35, 1], [-420, 0, -860, .3, 1], [420, 0, -900, .3, 1]])])]),
 '53-amberwing': dict(uk=(1300, 720), latar=dict(nada=AMBER, cak=.95, surya=(.2, .72, 26), awan=.57, benih=23, kumulus=[(.5, 1.1, .8, .24, 33)]), kam=dict(mata=(-15.5, 2.0, -21), ke=(-.3, 4.0, -1), sudut=44, putar=-4), lapis=[dict(nama='geladak', isi=[dict(n='geladak')], garis=False), dict(nama='jet', isi=[dict(n='amber-wing#1', y=2.6, yaw=0, a=dict(uRoda=1, uDamar=1, uDenyut=.6))])]),
 '53-lambung': dict(uk=(1000, 700), latar=dict(nada=AMBER), kam=dict(mata=(-7.4, .9, -5.9), ke=(0, 0, -5.9), sudut=19, putar=4), lapis=[dict(nama='jet', isi=[dict(n='amber-wing', a=dict(uDamar=1))])]),
 '54-naik': dict(uk=(1200, 760), latar=dict(nada=AMBER, cak=1.1, awan=.55, benih=41, kumulus=[(-.1, .5, 1.02, .3, 41), (.45, 1.1, 1.05, .26, 42)]), kam=dict(mata=(0, -30, 90), ke=(0, 26, -120), sudut=60), lapis=[dict(nama='armada', isi=[dict(n=q, pitch=.95, ulang=armada(16, 50 + i, 130, 90, 60)) for i, q in enumerate(('zainab', 'cole', 'hana', 'mateo', 'pengejar6'))])], bawah=lambda im, W, H: jejak([(x, y, .5 + (x - .5) * .8, 1.05, max(.7, 90 / z)) for i in range(5) for x, y, z in [proyeksi(dict(mata=(0, -30, 90), ke=(0, 26, -120), sudut=60), (W, H), p[:3]) for p in armada(16, 50 + i, 130, 90, 60)] if z > 0 and y < 1])(im, W, H)),
 '54-belok': dict(uk=(1000, 700), latar=dict(nada=AMBER, cak=1.3, awan=.6, benih=43), kam=dict(mata=(0, 6, 60), ke=(0, 2, 0), sudut=50, putar=-8), lapis=[dict(nama='tiga', isi=[dict(n='pengejar6', x=-21, y=9, z=-30, yaw=1.0, roll=1.1, pitch=.1)]), dict(nama='angkut', isi=[dict(n='laras#1', x=24, y=12, z=-50, yaw=-.9, roll=-.5, pitch=.05)]), dict(nama='amber', isi=[dict(n='amber-wing', x=2, y=-2, z=6, yaw=.12, pitch=.34, a=dict(uDamar=1, uDaya=1))])]),
 '54-empat': dict(uk=(1200, 640), latar=dict(nada=AMBARLUAR, bintang=90, batas=.7, awan=2), kam=dict(mata=(-20, -7, 46), ke=(2, 4, -4), sudut=44, putar=-7), lapis=[dict(nama=q, isi=[dict(n=q, x=x, y=y, z=z, yaw=-.55, pitch=.42, a=dict(uDamar=1, uDaya=1))]) for q, x, y, z in (('zainab', -26, 12, -26), ('cole', 32, -7, -14), ('hana', 24, 17, -40), ('amber-wing', -3, -1, 6))]),
 '54-selaput': dict(uk=(1300, 700), latar=LUARA, kam=dict(mata=(0, 300, 1500), ke=(-120, 170, 0), sudut=46, putar=-9), lapis=[dict(nama='bumi', isi=[dict(n='perisai#1', y=-160, s=1.1)], garis=False), dict(nama='selaput', isi=[dict(n='perisai', y=120, s=[2.6, 1.6, 2.6])], garis=False)]),
 '54-inti': dict(uk=(900, 700), latar=dict(nada=AMBARLUAR, bintang=60, awan=2), kam=dict(mata=(-9, 8, 15), ke=(0, .6, 3), sudut=42, putar=8), lapis=[dict(nama='jet', isi=[dict(n='amber-wing', a=dict(uDamar=1, uDaya=1, uDenyut=1))], kali=(.86, .8, .92))]),
 '54-tirai': dict(uk=(1100, 760), latar=LUARA, kam=dict(mata=(0, -150, 60), ke=(0, 0, -10), sudut=70, putar=4), lapis=[*[dict(nama=f'selaput{i}', isi=[dict(n='perisai', a=dict(uBuka=v))], waktu=.3 + i * .3, garis=False) for i, v in enumerate((0, .12, .28, .45, .62, .76, .85))], *[dict(nama=q, isi=[dict(n=q, x=x, y=y, z=z, pitch=1.15, s=1.3, a=dict(uDamar=1, uDaya=1))]) for q, x, y, z in (('zainab', -36, -72, 30), ('cole', 34, -76, 32), ('hana', 0, -84, 50), ('amber-wing', 0, -52, 14))]]),
 '54-surya': dict(uk=(1000, 720), latar=LUARA, kam=dict(mata=(0, 0, 420), ke=(-30, 0, 0), sudut=52, putar=0), lapis=[dict(nama='surya', isi=[dict(n='perisai#2', a=dict(uMarah=.9), s=1.25)], garis=False), dict(nama='jet', isi=[dict(n='amber-wing', x=26, y=-16, z=360, yaw=.9, pitch=.15)], kali=(.34, .28, .46))]),
 '54-mulut': dict(uk=(1200, 760), latar=LUARA, kam=dict(mata=(-260, -120, -2500), ke=(20, 10, -400), sudut=46, putar=6), lapis=[dict(nama='kapal', isi=[dict(n='kapal-utama')]), *[dict(nama=q, isi=[dict(n=q, x=x, y=y, z=z, s=1.6, a=dict(uDamar=1, uDaya=1), **ke_arah((x, y, z), m))]) for q, x, y, z, m in MASUK]]),
 '54-lorong': dict(uk=(1300, 760), latar=dict(nada=AMBARLUAR), kam=dict(mata=(0, -10, 30), ke=(0, 0, -300), sudut=74), lapis=[dict(nama='dinding', isi=LOR, garis=False), dict(nama='jantung', isi=[dict(n='jantung', z=-920, s=1.2)], garis=False), dict(nama='jet', isi=[dict(n=q, x=x, y=y, z=z, a=dict(uDamar=1, uDaya=1)) for q, x, y, z in (('amber-wing', 0, -22, -50), ('zainab', -20, -20, -66), ('cole', 21, -24, -70), ('hana', 2, -12, -92))])]),
 '54-jantung': dict(uk=(1300, 760), latar=dict(nada=AMBARLUAR), kam=dict(mata=(-40, -40, 230), ke=(6, 6, 0), sudut=62, putar=-4), lapis=[dict(nama='ruang', isi=RJ, garis=False), dict(nama='cermin', isi=[dict(n='cermin', x=-20, y=-24, z=150, yaw=3.4, roll=-.12, a=dict(uKulit=0))])]),
 '54-papas': dict(uk=(1100, 640), latar=dict(nada=AMBARLUAR), kam=dict(mata=(0, 4, 44), ke=(0, 0, 0), sudut=46, putar=14), lapis=[dict(nama='ruang', isi=[dict(n='jantung#1')], garis=False, kam=dict(mata=(0, 4, 200))), dict(nama='cermin', isi=[dict(n='cermin', x=-9, y=5, z=-2, yaw=-1.45, roll=.6)]), dict(nama='amber', isi=[dict(n='amber-wing', x=9, y=-6, z=6, yaw=1.65, roll=.75, a=dict(uDamar=1, uDaya=1))])]),
 '54-bentang': dict(uk=(1200, 760), latar=dict(nada=AMBARLUAR), kam=dict(mata=(0, -13, 104), ke=(0, 0, 0), sudut=46), lapis=[dict(nama='ruang', isi=[dict(n='jantung#1'), dict(n='jantung', yaw=.55, a=dict(uBuka=1))], garis=False), dict(nama='cermin', isi=[dict(n='cermin', x=0, y=-8, z=62, yaw=3.14159, pitch=.1, s=1.7)])]),
 '54-misil': dict(uk=(1100, 560), latar=dict(nada=AMBARLUAR), kam=dict(mata=(-7, 2.2, 10), ke=(3, 0, -30), sudut=40, putar=-5), lapis=[dict(nama='ruang', isi=[dict(n='jantung#1'), dict(n='jantung', yaw=.55, a=dict(uBuka=1))], garis=False, kam=dict(mata=(-14, 3, 160), ke=(0, 0, -30))), dict(nama='cermin', isi=[dict(n='cermin', x=7, y=1.5, z=-34, yaw=3.05)]), dict(nama='misil', isi=[dict(n='misil-dingin', x=-4, y=0, z=2, s=1.4, **ke_arah(*MISIL))])]),
 '54-jatuh': dict(uk=(1000, 760), latar=LUARA, kam=dict(mata=(0, 26, 40), ke=(0, 0, 0), sudut=48, putar=10), lapis=[dict(nama='bumi', isi=[dict(n='perisai#1', y=-900, s=.6)], garis=False, kam=dict(mata=(0, 500, 300), ke=(0, -900, -100), jauh=9000)), dict(nama='cermin', isi=[dict(n='cermin-patah', x=0, y=2, z=0, yaw=.9, roll=.9, pitch=-.5)])]),
 '54-retak': dict(uk=(900, 760), latar=dict(nada=AMBARLUAR), kam=dict(mata=(20, -10, 105), ke=(0, 0, 0), sudut=52, putar=-6), lapis=[dict(nama='ruang', isi=[dict(n='jantung#1')], garis=False), *[dict(nama=f'jantung{i}', isi=[dict(n='jantung', a=dict(uBuka=1, uRetak=v))], waktu=.3 + i * .2) for i, v in enumerate((0, .25, .5, .8))]]),
 '54-robek': dict(uk=(1200, 760), latar=LUARA, kam=dict(mata=(0, 190, 430), ke=(0, -60, 0), sudut=56, putar=-7), lapis=[dict(nama='bumi', isi=[dict(n='perisai#1', y=-420, s=.8)], garis=False, kam=dict(jauh=9000)), *[dict(nama=f'selaput{i}', isi=[dict(n='perisai', a=dict(uBuka=.7, uRobek=v))], waktu=.3 + i * .3, garis=False) for i, v in enumerate((.12, .3, .48, .64, .8))], dict(nama='jet', isi=[dict(n=q, x=x, y=y, z=z, pitch=-.9, yaw=.2, s=3, a=dict(uDamar=1, uDaya=1)) for q, x, y, z in (('amber-wing', 0, 60, 120), ('zainab', -46, 84, 110), ('cole', 48, 88, 96), ('hana', 8, 112, 70))])]),
 '54-titik': dict(uk=(1200, 760), latar=LUARA, kam=dict(mata=(0, 900, 900), ke=(0, 0, -100), sudut=56, putar=0, jauh=9000), lapis=[dict(nama='amber', isi=[dict(n='perisai#1', a=dict(uBiru=0))], garis=False), *[dict(nama=f'biru{q}', isi=[dict(n='perisai#1', a=dict(uBiru=1))], garis=False, olah=sebar(q)) for q in range(9)]]),
 '54-biru': dict(uk=(1300, 760), latar=dict(nada=BIRU, cak=.7, awan=2, kumulus=[(-.05, .5, .72, .26, 61), (.5, 1.1, .68, .2, 62), (.2, .75, .78, .1, 63)], knada=((120, 168, 208), (164, 200, 226), (204, 226, 238), (236, 244, 248), (250, 252, 252), (255, 255, 255))), kam=dict(mata=(4, 78, 176), ke=(-4, 60, 80), sudut=52, putar=2), lapis=[dict(nama='laut', isi=[dict(n='lautbiru')], garis=False, bingkai=4, dt=.55), dict(nama='jet', isi=[dict(n=q, x=x, y=y, z=z, yaw=-.7, pitch=-.12, a=dict(uDamar=1, uDaya=1)) for q, x, y, z in (('amber-wing', -8, 62, 130), ('zainab', -36, 72, 110), ('cole', 20, 76, 104), ('hana', -10, 86, 84))])]),
 '54-langit': dict(uk=(1300, 760), latar=dict(nada=BIRU, cak=1.15, awan=2, benih=64, kumulus=[(-.1, .42, .98, .40, 64), (.55, 1.12, 1.0, .34, 65), (.30, .66, 1.03, .20, 66)], knada=((120, 168, 208), (164, 200, 226), (204, 226, 238), (236, 244, 248), (250, 252, 252), (255, 255, 255))), kam=dict(mata=(0, 0, 10), ke=(0, 0, 0), sudut=40), lapis=[]),
 '54-surya2': dict(uk=(1000, 760), latar=dict(nada=PUCAT, cak=1.2, awan=2, surya=(.5, .46, 62), sw=dict(pijar=((255, 250, 222), (255, 240, 190)))), kam=dict(mata=(0, 0, 10), ke=(0, 0, 0), sudut=40), lapis=[]),
}
if __name__ == '__main__':
    if '--penuh' in sys.argv: sys.argv.remove('--penuh'); ADEGAN = {n: {**a, 'uk': (1536, 920)} for n, a in ADEGAN.items()}; S5 = S + 'g5p'
    else: S5 = S + 'g5'
    N = [n for n in ADEGAN if not sys.argv[1:] or any(n.startswith(a) for a in sys.argv[1:])]; o = rakit_adegan(ADEGAN, S5, N); lembar_contoh(o, S + 'contoh5.png', 4, 480)
