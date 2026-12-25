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

def cermin():
    """1.5 panel 1: syal merah Raka, diambil dari panel 4 dan dikecilkan, di balik kedua tangan ayahnya. Cahaya jendela dari biru menjadi krem"""
    a = buka('1.5/halaman-cermin'); b = a.copy(); z = .54; sx, sy, tx, ty = 810, 640, 486, 232; m = lp.poli(UK, [(636, 642), (690, 598), (744, 588), (760, 612), (800, 634), (822, 634), (858, 608), (872, 588), (926, 602), (968, 642), (960, 654), (900, 644), (828, 660), (792, 660), (720, 644)])
    f = a.astype(int); m &= lp.gemuk(cv2.morphologyEx((m & (f[..., 0] > f[..., 1] * 1.7) & (f[..., 0] > f[..., 2] * 1.25)).astype(np.uint8), cv2.MORPH_CLOSE, lp.bulat(5)) > 0, 2) & ~((f[..., 1] > f[..., 2] * 1.3) & (f[..., 0] > 170))
    yy, xx = np.mgrid[0:1024, 0:1536].astype(np.float32); mx, my = (xx - tx) / z + sx, (yy - ty) / z + sy; kecil = cv2.GaussianBlur(a, (0, 0), .8); c = cv2.remap(kecil, mx, my, cv2.INTER_LINEAR); t = cv2.remap(m.astype(np.uint8), mx, my, cv2.INTER_NEAREST) > 0
    tangan = lp.poli(UK, [(350, 185), (402, 178), (420, 168), (455, 172), (464, 186), (450, 192), (446, 206), (408, 204), (410, 236), (350, 260)], [(498, 218), (500, 200), (520, 184), (536, 188), (542, 184), (554, 200), (550, 220), (538, 236), (524, 262), (360, 352), (350, 270), (480, 238)]); kerah = lp.poli(UK, [(456, 180), (512, 180), (510, 214), (490, 222), (456, 214)])
    t &= ~tangan & ~kerah & lp.poli(UK, [(27, 27), (757, 27), (675, 356), (27, 356)]); b[t] = c[t]; tepi = lp.gemuk(t, 1) & ~t & ~tangan & ~kerah; b[tepi] = (24, 16, 40)
    f = b.astype(np.float32); d = lp.poli(UK, [(400, 28), (757, 28), (676, 356), (520, 356)]); L_ = f.mean(2, keepdims=True); biru = np.clip((f[..., 2] - f[..., 0]) / 60 - .15, 0, 1)[..., None] * np.clip((L_ - 62) / 60, 0, 1) * d[..., None]; return np.clip(f * (1 - biru) + L_ * np.array([1.12, 1.0, .9]) * biru, 0, 255).astype(np.uint8)

if __name__ == '__main__':
    H = sys.argv[1]
    for n, f, src, kotak in (('ajudan', periksa, '1.3/halaman-periksa', [(310, 688, 610, 1006)]), ('langit-jet', langit, '1.3/halaman-langit', [(510, 258, 1512, 668)]), ('langit-kembar', langit, '1.3/halaman-langit', [(778, 678, 1512, 1008)]), ('senter', malam, '1.4/halaman-malam', [(560, 780, 1000, 1008)]), ('mobil', pagi, '1.4/halaman-pagi', [(1000, 725, 1518, 1008)]), ('syal', cermin, '1.5/halaman-cermin', [(25, 25, 760, 360)])):
        x0, y0, x1, y1 = kotak[0]; A, B = buka(src)[y0:y1, x0:x1], f()[y0:y1, x0:x1]; s = max(1, 900 // (x1 - x0)); g = np.full((A.shape[0], 14, 3), 255, np.uint8); Image.fromarray(np.hstack([A, g, B])).resize(((2 * (x1 - x0) + 14) * s, (y1 - y0) * s), 0).save(f'{H}/{n}.png')
