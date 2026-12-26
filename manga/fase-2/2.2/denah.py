#!/usr/bin/env python3
"""Denah buatan Sekar di halaman ikan misi 2.2, panel 5: peta kaldera dengan tiga pesawat angkut, tiga jet, dan tujuh belas jalur musuh yang semuanya membelok ke satu titik.
Dipakai perbaiki.py (gambar jadi) dan gerak.py (jalurnya tergambar satu per satu). Titik dalam pixel halaman; digambar dua kali lebih rapat supaya angkanya tajam. Tanpa kata, jadi tidak perlu diterjemahkan."""
import cv2, numpy as np
X0, Y0, W, H, K = 80, 726, 392, 282, 2
TITIK = (348, 868)
PENSIL, TIPIS, KUNING, MERAH, BIRU, TOSKA = (38, 32, 56), (168, 132, 122), (214, 128, 22), (190, 44, 48), (54, 92, 150), (50, 128, 142)
KERTAS = [(90, 735), (140, 736), (160, 741), (200, 741), (240, 746), (272, 748), (300, 743), (340, 742), (385, 739), (405, 735), (461, 735), (462, 760), (458, 810), (456, 834), (450, 834), (440, 832), (430, 836), (425, 846), (427, 862), (434, 882), (434, 890), (429, 905), (428, 926), (436, 950), (433, 986), (428, 997), (400, 997), (360, 992), (320, 990), (250, 987), (200, 991), (175, 987), (155, 981), (130, 986), (103, 988), (100, 984), (101, 946), (111, 926), (114, 905), (112, 890), (115, 873), (123, 863), (130, 848), (131, 836), (121, 829), (110, 830), (99, 844), (96, 848), (97, 820), (91, 780), (89, 755)]
MUSUH = {  # kelompok: jalur dari pangkalnya sampai dekat titik temu; semuanya melewati pesawat lain lebih dulu
 'a': [[(178, 752), (206, 776), (238, 804), (292, 818), (328, 846)], [(236, 760), (250, 782), (296, 800), (334, 838)], [(296, 754), (322, 778), (322, 806), (343, 840)], [(342, 752), (374, 784), (360, 814), (352, 840)], [(393, 747), (386, 778), (398, 808), (366, 846)]],
 'b': [[(450, 792), (418, 796), (408, 828), (374, 855)], [(449, 818), (422, 832), (402, 846), (372, 862)], [(420, 868), (404, 878), (388, 864), (374, 868)], [(423, 908), (402, 888), (384, 896), (366, 880)], [(426, 944), (398, 926), (394, 906), (362, 888)]],
 'c': [[(396, 984), (394, 952), (366, 936), (362, 896)], [(344, 981), (358, 950), (336, 924), (344, 894)], [(288, 979), (290, 952), (322, 932), (332, 892)], [(236, 978), (250, 950), (296, 938), (318, 888)]],
 'd': [[(122, 930), (160, 944), (206, 930), (262, 912), (318, 879)], [(128, 896), (166, 878), (226, 886), (284, 866), (322, 870)], [(142, 856), (184, 862), (232, 842), (288, 852), (324, 862)]]}
JAM = {'a': ['05:41', '05:41', '05:42', '05:42', '05:43'], 'b': ['05:44', '05:44', '05:46', '05:47', '05:47'], 'c': ['05:49', '05:50', '05:50', '05:52'], 'd': ['05:53', '05:55', '05:55']}
GESER = {('a', 1): (6, -9), ('a', 4): (-23, -2), ('b', 0): (-21, 5), ('b', 1): (-12, -11), ('b', 2): (-20, -11), ('b', 3): (-23, 4), ('b', 4): (-21, 5), ('d', 0): (4, -10), ('d', 2): (4, -10)}  # letak jam supaya tidak menimpa jalurnya
ANGKUT = [[(100, 800), (180, 796), (270, 778), (360, 770), (458, 756)], [(100, 812), (180, 809), (270, 791), (360, 783), (457, 770)], [(102, 824), (180, 822), (270, 804), (360, 796), (456, 784)]]
JET = [(MERAH, [(98, 784), (170, 778), (250, 768), (330, 764), (406, 764)]), (BIRU, [(112, 768), (190, 764), (262, 760), (340, 774), (408, 780)]), (KUNING, [(108, 834), (150, 836), (206, 826), (262, 828), (312, 842), (348, 868)])]
HURUF = {'0': ('111', '101', '101', '101', '111'), '1': ('010', '110', '010', '010', '111'), '2': ('111', '001', '111', '100', '111'), '3': ('111', '001', '111', '001', '111'), '4': ('101', '101', '111', '001', '001'), '5': ('111', '100', '111', '001', '111'), '6': ('111', '100', '111', '101', '111'), '7': ('111', '001', '010', '010', '010'), '8': ('111', '101', '111', '101', '111'), '9': ('111', '101', '111', '001', '111'), ':': ('000', '010', '000', '010', '000'), '/': ('001', '001', '010', '100', '100'), '=': ('000', '111', '000', '111', '000'), '?': ('111', '001', '011', '000', '010'), '+': ('000', '010', '111', '010', '000'), '-': ('000', '000', '111', '000', '000'), ' ': ('000',) * 5}

def daerah(q, k=1, x0=0, y0=0, ukuran=(1024, 1536)): m = np.zeros(ukuran, np.uint8); cv2.fillPoly(m, [np.round([((x - x0) * k, (y - y0) * k) for x, y in q]).astype(np.int32)], 1); return m > 0
def lengkung(q, n=26):
    """garis mulus lewat semua titiknya, dengan goyangan tangan yang kecil"""
    p = np.array([2 * np.array(q[0]) - np.array(q[1]), *q, 2 * np.array(q[-1]) - np.array(q[-2])], float); o = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n, endpoint=False): a, b, c, d = p[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    o = np.array([*o, p[-2]]); s = np.arange(len(o)); o[:, 0] += .35 * np.sin(s * .9 + q[0][0]); o[:, 1] += .35 * np.sin(s * .7 + q[0][1]); return o
class Kanvas:
    def __init__(k): k.a = np.zeros((H * K, W * K, 4), np.uint8)
    def P(k, q): return np.round([((x - X0) * K, (y - Y0) * K) for x, y in q]).astype(np.int32)
    def garis(k, q, w, t=2, putus=0, tembus=255):
        p = k.P(q)
        for i in range(len(p) - 1):
            if not putus or (i // putus) % 2 == 0: cv2.line(k.a, tuple(map(int, p[i])), tuple(map(int, p[i + 1])), (*w, tembus), t)
    def tulis(k, x, y, s, w=PENSIL, b=2):
        px, py = int((x - X0) * K), int((y - Y0) * K)
        for h in s:
            for j, r in enumerate(HURUF[h]):
                for i, v in enumerate(r):
                    if v == '1': k.a[py + j * b:py + j * b + b, px + i * b:px + i * b + b] = (*w, 255)
            px += (3 if h == ':' else 4) * b
    def bulat(k, x, y, r, w, t=1, putus=0, awal=0, akhir=360, gepeng=1.): s = np.radians(np.arange(awal, akhir + 4, 4)); k.garis(np.stack([x + r * np.cos(s), y + r * gepeng * np.sin(s)], 1), w, t, putus)
    def isi(k, q, w): cv2.fillPoly(k.a, [k.P(q)], (*w, 255))
def tebing(k, cx, cy, rx, ry, w, t, sisir=0, benih=1):
    s = np.radians(np.arange(0, 363, 3)); g = 1 + .045 * np.sin(s * 3 + benih) + .03 * np.sin(s * 7 + benih * 2) + .018 * np.sin(s * 13); q = np.stack([cx + rx * g * np.cos(s), cy + ry * g * np.sin(s)], 1); k.garis(q, w, t)
    if sisir:
        for i in range(0, len(q) - 1, 2): v = np.array((cx, cy)) - q[i]; v = v / np.hypot(*v); k.garis([q[i], q[i] + v * (sisir if i % 4 else sisir * .6)], w, 1)
def pesawat(k, q, i, w, besar=1., gemuk=False):
    """bentuk pesawat kecil dari atas, menghadap arah jalurnya"""
    a, b = q[max(0, i - 2)], q[min(len(q) - 1, i + 2)]; v = (b - a) / np.hypot(*(b - a)); n = np.array((-v[1], v[0])); c = q[i]; T = lambda *z: [c + v * u * besar + n * s * besar for u, s in z]
    k.isi(T((6, 0), (2, 1.3 if gemuk else .9), (1, 6 if gemuk else 4), (-1.4, 6 if gemuk else 4.4), (-1.4, 1.3 if gemuk else 1.2), (-5, 1), (-6, 2.8), (-6, -2.8), (-5, -1), (-1.4, -1.3 if gemuk else -1.2), (-1.4, -6 if gemuk else -4.4), (1, -6 if gemuk else -4), (2, -1.3 if gemuk else -.9)), PENSIL)
    if not gemuk: k.isi(T((-3.6, .9), (-6, 2.8), (-6, -2.8), (-3.6, -.9)), w)
def lambang(k, x, y, r=3.4):
    """lambang musuh: belah ketupat toska dengan inti"""
    k.isi([(x, y - r - 1.2), (x + r + 1.2, y), (x, y + r + 1.2), (x - r - 1.2, y)], PENSIL); k.isi([(x, y - r), (x + r, y), (x, y + r), (x - r, y)], TOSKA); k.isi([(x, y - 1.2), (x + 1.2, y), (x, y + 1.2), (x - 1.2, y)], (250, 206, 120))
def panah(k, q, i, w=PENSIL, r=4.6, t=2):
    v = q[i] - q[i - 2]; v = v / np.hypot(*v); n = np.array((-v[1], v[0])); k.garis([q[i] - v * r + n * r * .55, q[i], q[i] - v * r - n * r * .55], w, t)

def dasar():
    k = Kanvas(); x, y = TITIK
    for u in range(100, 470, 20): k.garis([(u, 730), (u + 1, 1000)], TIPIS, 1, tembus=120)
    for v in range(748, 1000, 20): k.garis([(84, v), (466, v + 1)], TIPIS, 1, tembus=120)
    cv2.ellipse(k.a, tuple(map(int, k.P([(398, 958)])[0])), (20, 15), 20, 0, 360, (150, 104, 84, 120), -1); cv2.ellipse(k.a, tuple(map(int, k.P([(409, 966)])[0])), (7, 5), 0, 0, 360, (150, 104, 84, 120), -1)  # noda oli
    tebing(k, 276, 868, 156, 104, (120, 88, 96), 2, 6, 2); tebing(k, 278, 868, 140, 91, TIPIS, 1, 0, 2.3)  # dinding kaldera
    for r, b in ((21, 1), (16, 2), (11, 3), (6, 4)): tebing(k, 214, 906, r, r * .8, (120, 88, 96), 1, 3 if r > 20 else 0, b)  # kawah yang mengepul
    for i in range(3): k.garis(lengkung([(212 + i * 3, 902), (208 + i * 4, 894), (215 + i * 3, 886), (210 + i * 5, 878)]), TIPIS, 2)
    tebing(k, 250, 924, 10, 8, (120, 88, 96), 1, 4, 5)
    r = np.random.default_rng(3)
    for _ in range(150): s, d = r.uniform(0, 6.28), r.uniform(.35, .82); u, v = 276 + 140 * d * np.cos(s), 868 + 90 * d * np.sin(s); k.garis([(u, v), (u + 1, v)], TIPIS, 1)  # lautan pasir
    for i, d in enumerate((26, 48, 72)): k.bulat(x, y, d, (150, 96, 96), 1, 2); k.tulis(x + d * .72 + 1, y - d * .72 - 5, str((i + 1) * 2), (150, 96, 96))
    for s in range(0, 360, 30): c, n = np.cos(np.radians(s)), np.sin(np.radians(s)); k.garis([(x + 69 * c, y + 69 * n), (x + 75 * c, y + 75 * n)], (150, 96, 96), 1)
    k.garis([(104, 768), (104, 746)], PENSIL, 2); k.isi([(104, 742), (108, 751), (104, 748), (100, 751)], PENSIL); k.garis([(99, 760), (109, 760)], PENSIL, 1)  # utara
    k.garis([(184, 984), (224, 984)], PENSIL, 2); [k.garis([(184 + i * 10, 981), (184 + i * 10, 986)], PENSIL, 1) for i in range(5)]; k.isi([(184, 982), (194, 982), (194, 984), (184, 984)], PENSIL); k.isi([(204, 982), (214, 982), (214, 984), (204, 984)], PENSIL); k.tulis(182, 974, '0'); k.tulis(221, 974, '4')
    # tabel kecil: jam, arah, jumlah
    bx, by = 106, 948; k.isi([(bx, by), (bx + 68, by), (bx + 68, by + 32), (bx, by + 32)], (250, 207, 172))
    for i in range(5): k.garis([(bx, by + i * 8), (bx + 68, by + i * 8)], PENSIL, 1)
    for u in (0, 26, 46, 68): k.garis([(bx + u, by), (bx + u, by + 32)], PENSIL, 1)
    for i, (j, d, n) in enumerate((('05:41', '184', 5), ('05:44', '262', 5), ('05:49', '011', 4), ('05:53', '078', 3))):
        k.tulis(bx + 3, by + 2 + i * 8, j); k.tulis(bx + 30, by + 2 + i * 8, d)
        for z in range(min(n, 4)): k.garis([(bx + 50 + z * 3, by + 1.5 + i * 8), (bx + 50 + z * 3, by + 6.5 + i * 8)], PENSIL, 1)
        if n == 5: k.garis([(bx + 48, by + 6 + i * 8), (bx + 62, by + 2 + i * 8)], PENSIL, 1)
    k.tulis(118, 850, '3+3', (120, 88, 96)); k.tulis(192, 862, '360/17', TIPIS); k.tulis(192, 869, '=21', TIPIS); k.garis([(190, 873), (218, 863)], TIPIS, 2)  # hitungan yang salah, dicoret
    return k
def kawan():
    k = Kanvas()
    for i, q in enumerate(ANGKUT): g = lengkung(q); k.garis(g, (110, 84, 92), 2, 3); pesawat(k, g, 44 - i * 5, None, 1.25, True)
    for w, q in JET:
        g = lengkung(q); k.garis(g[:-8] if w == KUNING else g, w, 3)
        for i in range(14, len(g) - 12, 16): v = g[i + 1] - g[i - 1]; v = v / np.hypot(*v); k.garis([g[i] + (-v[1] * 2.6, v[0] * 2.6), g[i] - (-v[1] * 2.6, v[0] * 2.6)], w, 2)  # tanda tiap menit
        pesawat(k, g, {MERAH: 40, BIRU: 74, KUNING: 62}[w], w, 1.3)
    # sketsa bentuk musuh dengan ukurannya
    sx, sy = 434, 757; k.isi([(414, 741), (455, 741), (454, 782), (414, 782)], (250, 207, 172)); k.garis([(414, 741), (455, 741), (454, 782), (414, 782), (414, 741)], PENSIL, 1); k.isi([(sx, sy - 12), (sx + 4, sy - 2), (sx + 15, sy + 6), (sx + 4, sy + 5), (sx, sy + 12), (sx - 4, sy + 5), (sx - 15, sy + 6), (sx - 4, sy - 2)], (250, 207, 172)); k.garis([(sx, sy - 12), (sx + 4, sy - 2), (sx + 15, sy + 6), (sx + 4, sy + 5), (sx, sy + 12), (sx - 4, sy + 5), (sx - 15, sy + 6), (sx - 4, sy - 2), (sx, sy - 12)], TOSKA, 2); k.bulat(sx, sy + 1, 2, KUNING, 2); k.garis([(sx - 15, sy + 15), (sx + 15, sy + 15)], PENSIL, 1); k.tulis(sx - 4, sy + 17, '11')
    k.bulat(164, 797, 9, TIPIS, 2, gepeng=.8); k.garis([(156, 789), (172, 805)], TIPIS, 3); k.garis([(172, 789), (156, 805)], TIPIS, 3); k.tulis(174, 782, '?', TIPIS, 3)  # dugaan pertama: pesawat angkut yang diincar. Dicoret
    return k
def jalur(kelompok, i, n=5):
    """potongan ke-i dari n untuk satu kelompok jalur: pangkalnya putus-putus (baru dugaan), sesudah itu utuh"""
    k = Kanvas()
    for j, q in enumerate(MUSUH[kelompok]):
        g = lengkung(q); m = len(g); a, b = int(m * i / n), min(m, int(m * (i + 1) / n) + 1); s = int(m * .22); k.garis(g[a:min(b, s + 1)], PENSIL, 2, 2) if a < s else None; k.garis(g[max(a, s):b], PENSIL, 3) if b > s else None
        for u in (.5, 1.): t = min(m - 1, int(m * u) - 1); a <= t < max(b, a + 1) and panah(k, g, t)
        if i == 0:
            x, y = q[0]; lambang(k, x, y); dx, dy = GESER.get((kelompok, j), (6, -2)); k.tulis(x + dx, y + dy, JAM[kelompok][j], (84, 66, 84))
    return k
def titik():
    """jet Bayu, tepat di titik temu"""
    k = Kanvas(); x, y = TITIK; q = np.array([(x - 8, y - 6), (x - 4, y - 3), (x, y), (x + 4, y + 3), (x + 8, y + 6)], float); pesawat(k, q, 2, KUNING, 1.75); return k
def lingkaran(i):
    """tiga putaran pensil merah yang tidak persis sama"""
    k = Kanvas(); x, y = TITIK; r, dx, dy, g, a = ((17, 0, 0, .86, -70), (19, 1.2, -.8, .92, 40), (16, -1, 1.2, .95, 150))[i]; k.bulat(x + dx, y + dy, r, MERAH, 4, awal=a, akhir=a + 372, gepeng=g)
    if i == 2: k.tulis(240, 892, '17/17', MERAH, 3); k.garis([(239, 902), (269, 901)], MERAH, 2)  # hitungannya baru ditulis sesudah semua jalur ada
    return k

LAPIS = {'dasar': dasar, 'kawan': kawan, 'titik': titik, **{f'{g}{i}': (lambda g=g, i=i: jalur(g, i)) for g in 'abcd' for i in range(5)}, **{f'o{i}': (lambda i=i: lingkaran(i)) for i in range(3)}}
def lembar(nama):
    """satu lapisan gambar, hanya di atas kertas (tidak menimpa ibu jari)"""
    a = LAPIS[nama]().a; m = cv2.erode(daerah(KERTAS, K, X0, Y0, (H * K, W * K)).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0; a[~m] = 0; return a
def bersih(a):
    """kertasnya tanpa panah lama; lipatan dan bayangan ibu jari tetap"""
    f = a.astype(np.float32); m = daerah(KERTAS); g = f.sum(2); gelap = m & (g < 520) & (f[..., 0] - f[..., 2] < 75); gelap |= m & (np.hypot(np.mgrid[0:1024, 0:1536][1] - 348, np.mgrid[0:1024, 0:1536][0] - 868) < 22); gelap = cv2.dilate(gelap.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; ok = (m & ~gelap).astype(np.float32); r = lambda s: cv2.GaussianBlur(f * ok[..., None], (0, 0), s) / np.maximum(cv2.GaussianBlur(ok, (0, 0), s), 1e-6)[..., None]; w = np.clip(cv2.GaussianBlur(ok, (0, 0), 4) * 6, 0, 1)[..., None]; d = r(4) * w + r(14) * (1 - w); yy, xx = np.mgrid[0:1024, 0:1536]; q = gelap & m; a = a.copy(); a[q] = np.clip(d + 3.2 * (((yy // 2 + xx // 2) % 2) * 2 - 1)[..., None], 0, 255)[q]; return a
def tempel(a):
    """gambar jadi di atas halaman, untuk tampilan diam"""
    a = bersih(a).astype(np.float32); t = np.repeat(np.repeat(a[Y0:Y0 + H, X0:X0 + W], K, 0), K, 1)
    for n in LAPIS: v = lembar(n).astype(np.float32); w = v[..., 3:] / 255; t = t * (1 - w) + v[..., :3] * w
    a[Y0:Y0 + H, X0:X0 + W] = cv2.resize(t, (W, H), interpolation=cv2.INTER_AREA); return np.clip(a, 0, 255).astype(np.uint8)
