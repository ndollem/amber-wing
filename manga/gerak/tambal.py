"""Perbaikan kecil di atas gambar CX, lewat kode. Gambar aslinya (halaman-*.png) tidak pernah diubah; hasilnya dipakai gerak.py. Koordinat pixel halaman 1536 x 1024.
Lihat sebelum dan sesudahnya: python3 manga/gerak/tambal.py <folder hasil>"""
import os, sys
import cv2, numpy as np
from PIL import Image
import cat, lapis as lp
UK = (1024, 1536); F1 = os.path.dirname(os.path.abspath(__file__)) + '/../fase-1'
buka = lambda p: np.array(Image.open(f'{F1}/{p}.png').convert('RGB'))
def cat_poli(a, w, *p):
    """bidang warna, digambar per 2 pixel supaya sama kotaknya dengan gambar aslinya"""
    m = np.zeros((512, 768), np.uint8); [cv2.fillPoly(m, [np.round(np.array(q) / 2).astype(np.int32)], 1) for q in p]; a[np.repeat(np.repeat(m, 2, 0), 2, 1) > 0] = w
def geser(a, kotak, dx, dy, lunak):
    """geser isi kotak dengan peralihan mulus ke nol di luarnya, tanpa lubang dan tanpa sambungan"""
    x0, y0, x1, y1 = kotak; yy, xx = np.mgrid[0:1024, 0:1536].astype(np.float32); lx0, ly0, lx1, ly1 = lunak; s = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    w = s((xx - x0 + lx0) / lx0) * s((x1 + lx1 - xx) / lx1) * s((yy - y0 + ly0) / ly0) * s((y1 + ly1 - yy) / ly1); return cv2.remap(a, xx - dx * w, yy - dy * w, cv2.INTER_NEAREST)

def periksa():
    """1.3 panel 8: ajudan tanpa sanggul, kepala bulat berambut pendek, supaya tidak terbaca sebagai Mayor Wulan. Panel 9: goresan putih di kanan hidung Marsekal dihapus"""
    a = buka('1.3/halaman-periksa'); yy, xx = np.mgrid[0:1024, 0:1536]; u, v = xx // 2 * 2, yy // 2 * 2; kepala = ((u - 414) / 28.5) ** 2 + ((v - 737) / 37.) ** 2 < 1; daerah = lp.poli(UK, [(352, 692), (424, 692), (424, 706), (416, 730), (412, 756), (404, 772), (390, 776), (376, 774), (352, 762)]); leher = lp.poli(UK, [(394, 766), (420, 766), (420, 780), (394, 780)])
    o = a.copy(); buang = lp.gemuk(daerah, 2) & ~kepala & ~leher & (yy > 693); o[buang] = (32, 29, 61); o[buang & ((xx // 2 * 7 + yy // 2 * 13) % 10 < 3)] = (34, 31, 64); r = daerah & kepala & ~leher; o[r] = (31, 27, 57)
    d = np.sqrt(((u - 432) / 28.5) ** 2 + ((v - 742) / 37.) ** 2); helai = r & (np.abs((d * 5) % 1 - .5) < .1) & (v > 706) & (v < 756); o[helai] = (46, 36, 68)  # helai pendek yang melengkung mengikuti tengkorak
    luar = r & ~(((u - 415) / 26.5) ** 2 + ((v - 738) / 35.) ** 2 < 1) & (v < 752); o[luar] = (120, 78, 88); g = lp.poli(UK, [(1364, 741), (1372, 741), (1392, 756), (1390, 764), (1366, 752)]); o[g] = np.median(a[lp.poli(UK, [(1380, 730), (1398, 740), (1398, 752), (1388, 748)])], 0); return o

def langit():
    """1.3 panel 5: loreng di kedua jet, ujung sirip Bayu amber. Panel 9: kepala Raka digeser ke tempatnya di panel 8 (sisanya dibereskan kamera)"""
    a = buka('1.3/halaman-langit'); raka = lp.poli(UK, [(540, 580), (560, 540), (600, 372), (660, 345), (636, 262), (690, 262), (735, 335), (712, 270), (750, 270), (790, 330), (870, 336), (965, 440), (1175, 527), (1100, 540), (700, 560), (620, 580)]) & ~lp.poli(UK, [(728, 400), (742, 336), (870, 338), (912, 362), (968, 446), (900, 446)])
    bayu = lp.poli(UK, [(1230, 480), (1295, 440), (1330, 300), (1508, 300), (1508, 655), (1300, 640), (1290, 500)]); a = cat.loreng(a, raka, 14, 25, 5, ambang=.15); a = cat.loreng(a, bayu, -8, 32, 8, ambang=.1); u = cat.ujung(a, [(1325, 298, 1425, 340)], cat.BAYU); m = lp.poli(UK, [(1336, 300), (1409, 300), (1418, 328), (1330, 332)]); a[m] = u[m]
    b = a.copy(); k9 = lp.kurus(lp.poli(UK, [(1163, 683), (1510, 677), (1510, 1004), (1120, 1004)]), 7); q = geser(a, (1208, 738, 1400, 925), 16, -8, (52, 22, 30, 74)); b[k9] = q[k9]; return b

def malam():
    """1.4 panel 4: satu ujung jari yang kelebihan di bawah senter dihapus"""
    a = buka('1.4/halaman-malam'); m = lp.poli(UK, [(684, 940), (706, 940), (710, 950), (709, 968), (690, 970), (684, 958)]); f = a.astype(int); m &= f[..., 0] > 60; m = lp.gemuk(m, 2) & lp.poli(UK, [(680, 938), (708, 938), (709, 972), (680, 972)]); return lp.isi_halus(a, m, lp.poli(UK, [(640, 938), (708, 942), (708, 990), (640, 990)]))

def pagi():
    """1.4 panel 8: lampu atap mobil dinas dihapus"""
    a = buka('1.4/halaman-pagi'); m = lp.poli(UK, [(1266, 798), (1290, 798), (1290, 814), (1266, 814)]); a[m] = a[np.nonzero(m)[0], np.nonzero(m)[1] - 34]; return a

def tang(a, geser=0):
    """topeng tang di tangan Gilang: gagang merah dan kepala logamnya, tanpa jari dan tanpa saku"""
    f = a.astype(int); g = lambda *q: lp.poli(UK, [(x + geser, y) for x, y in q]); d = g((236, 290), (250, 288), (262, 264), (284, 262), (294, 296), (300, 318), (296, 330), (258, 340), (246, 324), (234, 306)) & ~g((254, 341), (358, 312), (378, 365), (260, 367)); kulit = (f[..., 0] > 150) & (f[..., 1] > f[..., 0] * .42) & (f[..., 2] < f[..., 1] * .85); kulit = lp.nd.binary_opening(kulit, iterations=2)
    return d & ~lp.gemuk(kulit, 3)
def tanpa_tang(a, geser=0):
    """tangan Gilang setelah tangnya masuk saku: bekas tang diisi kain"""
    t = lp.gemuk(tang(a, geser), 1) & ~lp.poli(UK, [(254 + geser, 342), (358 + geser, 313), (378 + geser, 365), (260 + geser, 367)]); y, x = np.nonzero(t); c = a.copy(); c[y, x] = a[y - 8, x + 62]; return c

def hanggar():
    """1.5 hanggar: jari Gilang yang keluar garis dihapus dari halaman, karena tangannya bergerak sebagai lapisan sendiri"""
    a = tanpa_tang(buka('1.5/halaman-hanggar'), 453); a[695:716, 716:1106] = a[704, 690]; N = (16, 10, 58)
    # pengumuman nomor pesawat: barisnya tembus samar dari sisi depan kertas, satu baris dicoret dan diganti
    R = np.random.default_rng(5); kertas = lp.poli(UK, [(1086, 180), (1130, 190), (1200, 200), (1240, 206), (1320, 196), (1396, 180), (1384, 240), (1320, 262), (1306, 300), (1304, 356), (1140, 356), (1126, 300), (1130, 262), (1090, 236)]) & (a[..., 0] > 200) & (a[..., 2] > 130)
    for i, y in enumerate(range(212, 346, 17)):
        x = 1152 + R.integers(0, 8)
        while x < 1290:
            w = int(R.integers(8, 26)); z = np.zeros(UK, bool); z[y:y + 5, x:min(x + w, 1294)] = True; z &= kertas; a[z] = (np.array((196, 142, 126)) if i != 4 else np.array((172, 88, 92))); x += w + 6
        if i == 4: z = np.zeros(UK, bool); z[y - 5:y - 3, 1146:1298] = True; z[y + 8:y + 10, 1146:1298] = True; z[y - 5:y + 10, 1146:1148] = True; z[y - 5:y + 10, 1296:1298] = True; a[z & kertas] = (172, 88, 92)
    for p, q in (((570, 694), (1512, 686)), ((626, 716), (940, 715)), ((964, 714), (1512, 711))): cv2.line(a, p, q, N, 5)
    return a

def cermin():
    """1.5 panel 1: kedua tangan Marsekal sama-sama telanjang; syal merah tidak dipakai di seragam upacara. Cahaya jendela dari biru menjadi krem"""
    b = buka('1.5/halaman-cermin').copy()
    # sarung tangan kiri Marsekal menjadi tangan telanjang, sama dengan tangan kanannya
    sarung = lp.poli(UK, [(493, 222), (496, 210), (502, 200), (512, 193), (519, 187), (526, 184), (533, 185), (539, 190), (541, 195), (547, 197), (549, 203), (553, 208), (554, 215), (553, 222), (549, 228), (545, 233), (540, 240), (533, 245), (524, 248), (517, 247), (514, 239), (508, 231), (501, 226)]); f = b.astype(np.float32); L_ = cv2.GaussianBlur(np.minimum(f.mean(2), 72), (0, 0), .7); yy, xx = np.mgrid[0:1024, 0:1536]
    miring = np.clip(((xx - 520) * .55 + (yy - 200)) / 48, 0, 1); t = np.clip((L_ - 30) / 42 * .55 + .62 - miring * .62, 0, 1)[..., None]; w = np.where(t > .5, np.array((206, 112, 78)) + (np.array((250, 158, 104)) - (206, 112, 78)) * (t - .5) * 2, np.array((156, 78, 70)) + (np.array((206, 112, 78)) - (156, 78, 70)) * t * 2); b[sarung] = w[sarung]
    for titik, ww, tebal in (([(495, 216), (498, 209), (504, 201), (514, 195), (521, 189), (528, 187), (534, 188), (538, 192)], (255, 216, 150), 2), ([(541, 196), (535, 198), (532, 201)], (150, 74, 68), 1), ([(548, 206), (541, 207), (537, 210)], (150, 74, 68), 1), ([(543, 199), (547, 202)], (255, 206, 142), 1), ([(554, 217), (549, 228), (540, 240), (533, 245), (524, 249), (517, 248), (514, 239), (508, 231), (501, 226)], (52, 26, 52), 2)): cv2.polylines(b, [np.array(titik, np.int32)], False, ww, tebal)
    f = b.astype(np.float32); d = lp.poli(UK, [(400, 28), (757, 28), (676, 356), (520, 356)]); L_ = f.mean(2, keepdims=True); biru = np.clip((f[..., 2] - f[..., 0]) / 60 - .15, 0, 1)[..., None] * np.clip((L_ - 62) / 60, 0, 1) * d[..., None]; return np.clip(f * (1 - biru) + L_ * np.array([1.12, 1.0, .9]) * biru, 0, 255).astype(np.uint8)

def jet_hujan(a):
    """dua jet terlihat dari depan di balik lampunya: moncong, sayap, dan sirip ekor"""
    im = a[::2, ::2].copy(); n = im.shape; lampu = np.zeros(n[:2], bool); yy, xx = np.mgrid[0:n[0], 0:n[1]]
    BADAN, TERANG, TEPI = (30, 23, 56), (58, 46, 92), (128, 108, 164)
    for cx, z in ((223, 1.0), (421, 1.0)):
        P = lambda *v: np.array([((cx + x * z) / 2, y / 2) for x, y in v], 'float64').round().astype('int32')
        for q in (P((-9, 196), (-25, 160), (-17, 158), (-3, 190)), P((9, 196), (25, 160), (17, 158), (3, 190))): cv2.fillPoly(im, [q], BADAN); cv2.polylines(im, [q[1:3]], False, TEPI, 1)
        for q in (P((-12, 214), (-88, 226), (-88, 229), (-12, 226)), P((12, 214), (88, 226), (88, 229), (12, 226))): cv2.fillPoly(im, [q], BADAN); cv2.polylines(im, [q[:2]], False, TEPI, 1)
        c = tuple(int(v) for v in P((0, 212))[0]); cv2.ellipse(im, c, (11, 12), 0, 0, 360, BADAN, -1); cv2.ellipse(im, c, (11, 12), 0, 190, 350, TEPI, 1); cv2.ellipse(im, (c[0], c[1] - 5), (6, 6), 0, 180, 360, TERANG, -1); cv2.ellipse(im, (c[0], c[1] - 5), (6, 6), 0, 200, 340, (150, 130, 186), 1); cv2.ellipse(im, (c[0], c[1] + 3), (3, 3), 0, 0, 360, (16, 12, 34), -1)
        for x in (-14, 14): cv2.line(im, tuple(int(v) for v in P((x, 226))[0]), tuple(int(v) for v in P((x, 246))[0]), BADAN, 1)
    im = im.repeat(2, 0).repeat(2, 1); b = a.copy(); r = np.hypot(*[(np.mgrid[0:1024, 0:1536][i][..., None] - np.array(v)) for i, v in ((1, (204, 242, 403, 439)), (0, (229, 229, 229, 229)))]).min(-1); ubah = (np.abs(im.astype(int) - a.repeat(1, 0)).max(2) > 0) & lp.poli(UK, [(100, 150), (560, 150), (560, 250), (100, 250)]); kuat = np.clip((r - 9) / 16, 0, 1)[..., None]  # lampunya tetap di depan badan jet
    m = np.zeros(UK, bool); gambar = np.zeros((512, 768), np.uint8); beda = np.abs(im[::2, ::2].astype(int) - a[::2, ::2]).max(2) > 0; m = beda.repeat(2, 0).repeat(2, 1) & lp.poli(UK, [(100, 150), (560, 150), (560, 250), (100, 250)]); garis = (a.astype(int).sum(2) > 430) & (r > 24); m &= ~garis; b = np.where(m[..., None], a * (1 - kuat) + im * kuat, b).astype(np.uint8)
    return b

def hujan():
    """1.5 hujan: lengan Bayu yang keluar garis panel 6 dihapus dari halaman, karena tangannya bergerak sebagai lapisan sendiri"""
    a = buka('1.5/halaman-hujan'); a[356:367, 1380:1534] = a[361, 1300]; N = (16, 10, 58); cv2.line(a, (1010, 356), (1511, 350), N, 5); cv2.line(a, (1112, 376), (1511, 370), N, 5); a[344:374, 1513:] = a[361, 1300]
    t = lp.gemuk(lp.poli(UK, [(332, 506), (342, 506), (342, 536), (332, 536)], [(345, 506), (354, 506), (354, 542), (345, 542)]), 2) & (a.astype(int).sum(2) < 420) & (np.mgrid[0:1024, 0:1536][0] > 507) & (np.mgrid[0:1024, 0:1536][1] < 355); a = lp.isi_halus(a, lp.gemuk(t, 2) & (np.mgrid[0:1024, 0:1536][1] < 356), lp.poli(UK, [(300, 509), (356, 509), (356, 548), (300, 548)])); return jet_hujan(a)  # panel 4: dua penutup telinga yang terbaca seperti tetesan di depan wajah Bayu dihapus

def papan():
    """1.5 papan nilai: panel papan dari misi 1.2 tanpa Bayu, malam hari, dan lampu amber miliknya sekarang merah. Mengembalikan juga letak dua puluh lampu hijau"""
    a = buka('1.2/halaman-gudang'); k = __import__('json').load(open(f'{F1}/1.2/lapisan/G8.json'))['kotak']['latar']; g = np.array(Image.open(f'{F1}/1.2/lapisan/G8-L-latar.png').convert('RGBA')); m = g[..., 3] > 0; a[k[1]:k[3], k[0]:k[2]][m] = g[..., :3][m]
    v = a[650:820, 560:985].astype(int); h = (v[..., 1] > 190) & (v[..., 1] - v[..., 0] > 40) & (v[..., 1] - v[..., 2] > 60); lab, n = lp.nd.label(h); u = lp.nd.sum(h, lab, range(1, n + 1)); titik = sorted((round(q[1]) + 560, round(q[0]) + 650) for q, w in zip(lp.nd.center_of_mass(h, lab, range(1, n + 1)), u) if w > 25)
    f = a.astype(np.float32); yy, xx = np.mgrid[0:1024, 0:1536]; r = np.hypot(xx - 1007, yy - 690); hijau = lp.gemuk((f[..., 1] > f[..., 0] + 25) & (f[..., 1] > f[..., 2] + 25), 2); d = (np.clip((66 - r) / 22, 0, 1) * np.clip((f[..., 0] - f[..., 2] - 6) / 60, 0, 1) * ~hijau)[..., None]; L_ = f.mean(2, keepdims=True); rata = cv2.GaussianBlur(L_[..., 0], (0, 0), 11)[..., None]; L2 = np.clip((L_ - rata) * .8 + 54, 14, 100); malam = L2 * np.array([.86, .74, 1.22]); kaca = lp.poli(UK, [(300, 690), (402, 690), (402, 1003), (262, 1003)]) & (cv2.GaussianBlur(L_[..., 0], (0, 0), 2) > 112); malam[kaca] = np.array([30, 28, 66.]) + (L_[kaca] - 150) * .03; malam = np.where(kaca[..., None], __import__('rapi').hujan_diam(malam, kaca, 4, 60, -.3, (96, 92, 150)).astype(float), malam); malam = np.where(hijau[..., None], f, malam)  # sinar senja di dinding menjadi cahaya malam
    b = lp.poli(UK, [(325, 672), (1139, 647), (1063, 1003), (267, 1003)])[..., None]; f = np.where(b, malam * (1 - d) + f * [.7, .2, .26] * d, f); return np.clip(f, 0, 255).astype(np.uint8), titik

def mimbar():
    """1.5 panel bulat: barisan kadet dikaburkan menjadi satu bidang tenang, jadi hanya topi tua Bayu yang tajam"""
    return buka('1.5/halaman-mimbar')

def hormat():
    """1.5 hormat panel 3: ban amber di lengan kanan Bayu menjadi ungu seperti lengannya (bannya di lengan kiri)"""
    a = buka('1.5/halaman-hormat'); f = a.astype(int); m = lp.poli(UK, [(1318, 268), (1345, 248), (1385, 248), (1428, 262), (1428, 306), (1400, 300), (1360, 300), (1330, 316), (1318, 316)]) & (f[..., 0] > 95) & (f[..., 0] - f[..., 2] > 45); m = lp.gemuk(m, 4) & lp.poli(UK, [(1331, 230), (1412, 230), (1417, 330), (1326, 330), (1326, 280)]); d = lp.poli(UK, [(1331, 205), (1412, 205), (1417, 348), (1326, 348), (1326, 280)])
    from tetangga import tutup_garis
    a = tutup_garis(a, m, d, 'tegak', 40); return kain_sekar(np.array(a))  # kain di atas dan di bawah bannya diteruskan sampai bertemu

def kain_sekar(a):
    """jas dan dasi Sekar di halaman hormat menjadi jaket lapangan yang salah kancing, sama dengan panel 2 halaman mimbar"""
    f = a.astype(int); R = np.random.default_rng(4).integers(-3, 4, UK)[..., None]
    for q, kancing in (([(1147, 226), (1157, 230), (1163, 257), (1200, 240), (1174, 292), (1160, 312), (1146, 334), (1136, 322), (1140, 262)], [(1151, 268), (1163, 283), (1147, 305)]), ([(1232, 936), (1262, 960), (1276, 934), (1296, 926), (1286, 950), (1276, 975), (1270, 1022), (1250, 1022), (1244, 975)], [(1262, 975), (1255, 994)])):
        d = lp.poli(UK, q); baju = d & ((f[..., 2] > 140) & (f[..., 0] > 170) & (f[..., 1] > 110)); dasi = d & (f.sum(2) < 175) & lp.gemuk(baju, 14); dasi = cv2.morphologyEx(dasi.astype(np.uint8), cv2.MORPH_OPEN, lp.bulat(3)) > 0; m = lp.gemuk(baju, 1) & d | dasi; a[m] = np.clip(np.array((116, 62, 108)) + R[m] + np.where(((np.mgrid[0:1024, 0:1536].sum(0) // 2) % 2)[m][:, None] == 0, 5, -5), 0, 255)
        for x, y in kancing: cv2.circle(a, (x, y), 4, (36, 20, 52), -1); cv2.circle(a, (x, y), 3, (240, 172, 66), -1); a[y - 2:y, x - 2:x] = (255, 224, 140)
    return a

def kerah():
    """1.5 kerah di mimbar: panel 6 halaman cermin dipakai lagi di lapangan upacara, dengan langit amber di belakangnya"""
    a = buka('1.5/halaman-cermin'); f = a.astype(np.float32); p = lp.poli(UK, [(26, 699), (564, 691), (496, 1001), (26, 1002)]); w = np.median(f[715:790, 40:90].reshape(-1, 3), 0); m = p & (np.abs(f - w).max(2) < 15); lab, n = lp.nd.label(m); u = lp.nd.sum(m, lab, range(1, n + 1)); m = np.isin(lab, 1 + np.nonzero(u > 500)[0]) & ~lp.poli(UK, [(200, 780), (520, 780), (520, 1002), (200, 1002)]); m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, lp.bulat(2)) > 0
    yy = np.mgrid[0:1024, 0:1536][0]; langit = np.array([246, 196, 128.]) + (yy[..., None] - 700) / 300 * np.array([4, 6, 8.]); f[p & ~m] *= [1.06, 1.0, .92]; f[m] = langit[m]; f = np.clip(f, 0, 255).astype(np.uint8)
    tangan = p & ~m & (f[..., 0] > 190) & (f[..., 1] < 235) & lp.poli(UK, [(26, 790), (300, 790), (300, 1004), (26, 1004)]); f[m & lp.gemuk(tangan, 2)] = (34, 20, 46)  # garis tepi tangan utuh di depan langit terang
    # seragam upacara Raka: ungu bertepi emas, tanpa daun
    q = lp.poli(UK, [(256, 816), (300, 822), (326, 828), (331, 840), (350, 825), (390, 811), (430, 800), (480, 788), (540, 786), (538, 812), (512, 899), (430, 916), (350, 938), (331, 944), (312, 950), (310, 846), (256, 836)]); g = f.astype(int); merah = q & (g[..., 0] - g[..., 1] > 70) & (g[..., 1] < 125); t = np.clip((g[..., 0] - 120) / 130, 0, 1)[..., None]; f[merah] = (np.array((150, 92, 44)) * (1 - t) + np.array((250, 190, 84)) * t)[merah]
    daun = lp.poli(UK, [(374, 824), (482, 824), (482, 920), (374, 920)]) & (g[..., 0] > 150) & (g[..., 1] > 90); daun = lp.gemuk(daun, 4) & q; y, x = np.nonzero(daun); w = f[lp.poli(UK, [(355, 850), (385, 850), (385, 868), (355, 868)])].reshape(-1, 3); f[y, x] = w[(y * 7 + x * 3) % len(w)]; return f

if __name__ == '__main__':
    H = sys.argv[1]
    for n, f, src, kotak in (('ajudan', periksa, '1.3/halaman-periksa', [(310, 688, 610, 1006)]), ('langit-jet', langit, '1.3/halaman-langit', [(510, 258, 1512, 668)]), ('langit-kembar', langit, '1.3/halaman-langit', [(778, 678, 1512, 1008)]), ('senter', malam, '1.4/halaman-malam', [(560, 780, 1000, 1008)]), ('mobil', pagi, '1.4/halaman-pagi', [(1000, 725, 1518, 1008)]), ('syal', cermin, '1.5/halaman-cermin', [(25, 25, 760, 360)])):
        x0, y0, x1, y1 = kotak[0]; A, B = buka(src)[y0:y1, x0:x1], f()[y0:y1, x0:x1]; s = max(1, 900 // (x1 - x0)); g = np.full((A.shape[0], 14, 3), 255, np.uint8); Image.fromarray(np.hstack([A, g, B])).resize(((2 * (x1 - x0) + 14) * s, (y1 - y0) * s), 0).save(f'{H}/{n}.png')
