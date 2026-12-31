"""Perbaikan gambar misi 2.3 di atas lapisannya. Dijalankan manga/gerak/poles.py. Pita Bayu amber di lengan KIRI, pita Raka merah di lengan KANAN."""
def a4b(a):
    """dinding di bekas lampu: papannya dari gambar lampu padam, lalu ambang pintunya diteruskan"""
    p = hapus(lapisan('fase-2/2.3', 'A4-L-padam'), [(226, 66), (234, 60), (246, 60), (254, 70), (256, 84), (248, 93), (238, 94), (228, 88)], 3); p = garis(p, [(202, 91), (234, 85.5)], (62, 38, 66), 2.); p = garis(p, [(202, 87), (240, 80)], (134, 98, 126), 2.4); p = garis(p, [(236, 82), (236, 100)], (134, 98, 126), 2.4); p = garis(garis(p, [(248, 66), (248, 98)], (104, 74, 106), 1.6), [(240, 62), (240, 78)], (104, 74, 106), 1.6)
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
