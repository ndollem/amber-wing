"""Perbaikan gambar misi 2.3 di atas lapisannya. Dijalankan manga/gerak/poles.py. Pita Bayu amber di lengan KIRI, pita Raka merah di lengan KANAN."""
def a4b(a):
    """dinding di bekas lampu: papannya dari gambar lampu padam, lalu ambang pintunya diteruskan"""
    p = lapisan('fase-2/2.3', 'A4-L-padam'); asl = p.copy(); r = lambda y0, y1: asl[y0:y1, 240:254, :3].reshape(-1, 3).mean(0); k0 = r(92, 98) / r(126, 132); p = salin(p, [(236, 54), (247, 54), (250, 66), (254, 78), (254, 91), (236, 91)], 0, 34); m = poli(p, [(236, 54), (247, 54), (250, 66), (254, 78), (254, 91), (236, 91)]); Y = np.mgrid[0:p.shape[0], 0:p.shape[1]][0]; t = np.clip((Y - 52) / 38, 0, 1)[..., None]; p[m, :3] = np.clip(p[..., :3] * ((1 - t) * np.array((.60, .50, .56)) + t * k0), 0, 255).astype(np.uint8)[m]
    p = salin(p, [(220, 56), (240, 56), (240, 84), (220, 87)], -20, 3); p = salin(p, [(220, 80), (240, 77), (240, 92), (220, 95)], -18, 4); p = salin(p, [(233, 88), (238, 87), (238, 97), (233, 97)], 0, 11)
    b = a.copy(); z = poli(a, [(196, 50), (270, 50), (270, 156), (196, 156)]); b[z] = p[z]; return b
def kain(a):
    """syal utuhnya memakai rajutan kedua sobekannya: tusukan berbentuk V"""
    Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]] // 2; s = np.random.default_rng(3).random((a.shape[0] // 8 + 1, a.shape[1] // 16 + 1)).repeat(8, 0).repeat(16, 1)[:a.shape[0], :a.shape[1]]; r = np.where((Y + np.abs(X % 8 - 4)) % 4 < 1, .72, np.where(X % 8 == 0, .82, 1.06)) + (s - .5) * .1; b = a.copy(); m = a[..., 3] > 0; f = cv2.GaussianBlur(a[..., :3], (0, 0), 3).astype(float); b[m, :3] = np.clip(f * .96 * r[..., None], 0, 255).astype(np.uint8)[m]; return b
POLES = {'A4-L-cabut': a4b, 'A5-L-kain': kain, 
 'D8-L-bayu': lambda a: cat(a, poli(a, [(100, 176), (126, 168), (146, 180), (154, 200), (152, 222), (136, 234), (130, 226), (136, 206), (122, 192), (100, 194)]), UNGU, 160, 640),
 'D5-L-raka': lambda a: pita(a, [(112, 126), (134, 116), (150, 176), (132, 188)], tepi=((0, 3), (1, 2))),
 'A7-L-latar': lambda a: pita(a, [(348, 118), (364, 122), (358, 138), (342, 136)]),
 'A8-L-latar': lambda a: pita(a, [(26, 138), (88, 108), (94, 130), (40, 164)]),
 'A9-L-raka': lambda a: pita(a, [(54, 176), (84, 180), (118, 196), (108, 220), (80, 206), (54, 202)], tepi=((0, 1, 2), (3, 4, 5)))}
