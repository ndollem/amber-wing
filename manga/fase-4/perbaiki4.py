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
