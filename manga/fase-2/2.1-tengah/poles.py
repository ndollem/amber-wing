"""Perbaikan gambar adegan Gilang di atas lapisannya. Dijalankan manga/gerak/poles.py. Jetnya model Alap yang sama dengan M3 dan R4: Gilang kuning, Raka merah, Togar biru, Bayu jingga."""
R = lambda n: lapisan('fase-2/2.1-tengah', n)
def ekor(a, w):
    """warna ujung ekor jet merah diganti"""
    f = a[..., :3].astype(int); m = (f[..., 0] > 130) & (f[..., 0] - f[..., 1] > 70) & (f[..., 2] - f[..., 1] > -40) & (a[..., 3] > 0); m[:, a.shape[1] * 6 // 10:] = False; return cat(a, m, w, 120, 460, 0)
KUNING = ((150, 90, 30), (250, 190, 50), (255, 236, 130)); JINGGA = ((140, 60, 24), (244, 128, 40), (255, 190, 100))
def tiga(a): b = np.zeros_like(a); b = tempel(b, R('R4-L-jet2'), 104, 58, .5, 26, cara='bebas'); b = tempel(b, ekor(R('R4-L-jet2'), JINGGA), 208, 52, .34, 26, cara='bebas'); return tempel(b, R('R4-L-jet1'), 166, 122, .56, 30, True, cara='bebas')
def jet(a): return tempel(np.zeros_like(a), ekor(R('R4-L-jet2'), KUNING), 168, 168, 1.16, 88, cara='bebas')
def n4(a):
    """tangan yang melambai ada di balik kaca, di depan wajahnya"""
    q = [(58, 8), (112, 8), (113, 40), (122, 45), (112, 56), (96, 64), (84, 60), (58, 48)]; c = potong(a, q); b = buang(a, q); k = poli(a, [(106, 64), (122, 52), (140, 44), (146, 62), (140, 84), (124, 76)]); b = tempel(b, c, 126, 63, .7, 12, di=k, petak=1); b = garis(b, [(114, 60), (124, 74)], (255, 226, 140), 2.); return garis(b, [(120, 55), (134, 78)], (255, 206, 110), 1.6)
def n4l(a): m = poli(a, [(550, 352), (560, 344), (584, 344), (594, 356), (601, 386), (590, 398), (572, 396), (558, 388), (546, 374)]); b = a.copy(); ys, xs = np.nonzero(m); b[ys, xs] = a[ys - 54, xs - 6]; return b
POLES = {'A6-L-asap': np.zeros_like, 'N4-L-latar': n4l, 'A6-L-tiga': tiga, 'A6-L-jet': jet, 'N4-L-jet': n4}
