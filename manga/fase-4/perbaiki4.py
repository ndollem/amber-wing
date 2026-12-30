"""Alat bersama untuk membetulkan halaman tokoh CX Fase 4 (4.2 dan seterusnya). Berkas asli CX tidak pernah diubah."""
import importlib.util, os, sys
import cv2, numpy as np
from PIL import Image
D4 = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{D4}/../gerak', f'{D4}/../fase-3']
_s = importlib.util.spec_from_file_location('perbaiki33', f'{D4}/../fase-3/3.3/perbaiki.py'); p3 = importlib.util.module_from_spec(_s); _s.loader.exec_module(p3)
from tambalan import dasar_, isi
from bantu import isi_bintik
Kuas, daerah, gemuk = p3.Kuas, p3.daerah, p3.gemuk; NAVY = (20, 16, 40); YY, XX = np.mgrid[0:1024, 0:1536]
def buka(f): return np.array(Image.open(f).convert('RGB'))
UNGU = ([14, 46, 74, 100, 128, 160, 196], [(20, 34, 62, 92, 122, 150, 176), (14, 22, 34, 48, 62, 80, 104), (40, 50, 68, 88, 104, 122, 138)])
def seragam(a, *q):
    """kain kelabu di dalam daerah q menjadi ungu skuadron: terang gelap dan bintiknya tetap, garis tepi, kulit, dan cahaya tepi tidak ikut"""
    f = a.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]; d = np.zeros(XX.shape, bool)
    for p in q: d |= daerah(p)
    l = f.mean(2); h = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.6); kain = d & ((r - b < 58) & (g - b < 14) | (h[..., 0] - h[..., 2] < 56) & (r - b < 84) & (g - b < 34)) & (l > 34) & (l < 205); L = cv2.GaussianBlur(l.astype(np.float32), (0, 0), .4); w = np.stack([np.interp(L * .94, UNGU[0], c) for c in UNGU[1]], -1); a[kain] = np.clip(w + (l - L)[..., None] * .8, 0, 255).astype(np.uint8)[kain]
def penerjemah(a, x, y, s, r=0., miring=.28):
    """kotak kecil abu-abu dengan satu lampu bulat pucat. (x, y) = tengah, s = lebar, r = putaran derajat"""
    c, d = np.cos(np.radians(r)), np.sin(np.radians(r)); P = lambda *q: [(x + (u * c - v * d) * s, y + (u * d + v * c) * s) for u, v in q]; K = Kuas(a, (int(x - s * 1.1), int(y - s * 1.1), int(x + s * 1.1) + 1, int(y + s * 1.1) + 1)); t = max(1.6, s * .07); k = miring
    K.isi(P((-.5, -.42), (.36, -.5), (.5, -.36), (.5, .36), (.36, .5), (-.5, .46)), NAVY); m = t / s * .9; K.isi(P((-.5 + m, -.42 + m), (.36 - k * .3, -.5 + m), (.36 - k * .3, .5 - m), (-.5 + m, .46 - m)), (140, 128, 148)); K.isi(P((.36 - k * .3, -.5 + m), (.5 - m, -.36 + m * .4), (.5 - m, .36 - m * .4), (.36 - k * .3, .5 - m)), (84, 74, 104))
    K.isi(P((-.5 + m, -.42 + m), (.36 - k * .3, -.5 + m), (.36 - k * .3, -.5 + m * 2.1), (-.5 + m * 2, -.42 + m * 2.1), (-.5 + m * 2, .46 - m), (-.5 + m, .46 - m)), (206, 192, 196)); q = np.linspace(0, 6.283, 14); K.isi(P(*[(-.10 + .13 * np.cos(v), .02 + .13 * np.sin(v)) for v in q]), (255, 236, 170)); K.jadi()
def denah_sekar():
    """peta 17 jejak Sekar yang disetujui di 2.2 (denah.py): semua lapisan tintanya, tanpa kertas, dua kali lebih rapat"""
    q = importlib.util.spec_from_file_location('denah', f'{D4}/../fase-2/2.2/denah.py'); dn = importlib.util.module_from_spec(q); q.loader.exec_module(dn); t = np.zeros((dn.H * dn.K, dn.W * dn.K, 4), np.float32)
    for n in dn.LAPIS: v = dn.lembar(n).astype(np.float32); w = v[..., 3:] / 255; al = t[..., 3:] / 255; t[..., :3] = (v[..., :3] * w + t[..., :3] * al * (1 - w)) / np.maximum(w + al * (1 - w), 1e-6); t[..., 3:] = (w + al * (1 - w)) * 255
    return t, dn
def pasang_denah(a, sudut, kertas, tangan_=(), kali=(.98, .84, .80), kuat=.94):
    """menggambar ulang kertas di halaman CX menjadi peta 17 jejak. sudut = letak pojok peta 2.2 (kiri atas, kanan atas, kanan bawah, kiri bawah); kertas = daerah kertasnya; tangan_ = daerah jari di depannya"""
    f = a.astype(int); m = daerah(kertas)
    for t in tangan_: m &= ~daerah(t)
    asli_ = a.copy(); tepi_ = m & ~daerah(kertas) if False else m & (cv2.erode(daerah(kertas).astype(np.uint8), np.ones((11, 11), np.uint8)) == 0) & (f.sum(2) < 300)   # garis tepi kertasnya sendiri tetap
    tinta = m & ((f.sum(2) < 400) | (f[..., 0] - f[..., 1] > 78) & (f[..., 1] < 132) | (f[..., 0] < 190)); tinta = gemuk(tinta, 2) & m; w = m & ~gemuk(tinta, 1); a[tinta] = isi_bintik(a, tinta, w, 7, w)[tinta]   # garis, lingkaran, dan bintang buatan CX hilang; lipatan dan cahayanya tetap
    t, dn = denah_sekar(); asal = np.float32([((x - dn.X0) * 2, (y - dn.Y0) * 2) for x, y in ((88, 732), (464, 732), (436, 1000), (96, 1000))]); K_ = 4; M = cv2.getPerspectiveTransform(asal, np.float32([(x * K_, y * K_) for x, y in np.float32(sudut) - np.float32(sudut).min(0) + 2])); x0, y0 = np.float32(sudut).min(0) - 2; u, v = (np.float32(sudut).max(0) - np.float32(sudut).min(0) + 6).astype(int)
    p = t.copy(); p[..., :3] *= p[..., 3:] / 255; b = cv2.resize(cv2.warpPerspective(p, M, (int(u) * K_, int(v) * K_), flags=cv2.INTER_LINEAR), (int(u), int(v)), interpolation=cv2.INTER_AREA); x0, y0 = int(round(x0)), int(round(y0)); L = np.zeros((1024 + 400, 1536 + 400, 4), np.float32); L[y0 + 200:y0 + 200 + v, x0 + 200:x0 + 200 + u] = b; L = L[200:1224, 200:1736]
    al = np.clip(L[..., 3:] / 255 * 1.15, 0, 1) * kuat; warna = L[..., :3] / np.maximum(L[..., 3:] / 255, 1e-3) * np.array(kali); c = a * (1 - al) + warna * al; a[m] = np.clip(c, 0, 255).astype(np.uint8)[m]; a[tepi_] = asli_[tepi_]; return a
