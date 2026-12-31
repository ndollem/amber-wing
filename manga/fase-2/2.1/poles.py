"""Perbaikan gambar misi 2.1 di atas lapisannya. Dijalankan manga/gerak/poles.py. Pita Bayu amber di lengan KIRI, pita Raka merah di lengan KANAN."""
def raka(a):
    b = cat(a, poli(a, [(160, 126), (180, 126), (180, 144), (160, 146)]), UNGU, 60, 460); return pita(b, [(112, 98), (126, 100), (122, 128), (106, 130)], tepi=((0, 3), (1, 2)), t=1.8)
def k6(a):
    """lengan baju Raka diteruskan sampai melewati bingkai"""
    b = lebarkan(a, 100); q = [(0, 24), (60, 34), (122, 38), (124, 60), (150, 156), (140, 158), (90, 172), (0, 172)]; c = ada(b, q); k = poli(b, q) & (b[..., 3] == 0); d = isi(c, q, (100, 62, 110)); d = isi(d, [(20, 40), (70, 48), (40, 90), (0, 110), (0, 60)], (74, 44, 92)); d = isi(d, [(70, 90), (108, 80), (120, 110), (60, 172), (20, 172)], (74, 44, 92)); d = garis(d, [(0, 24), (60, 34), (122, 38)], t=3.); b[k] = d[k]; return b
def l8(a):
    b = hapus(a, [(76, 143), (100, 143), (118, 143), (138, 139), (168, 128), (150, 148), (126, 168), (76, 168)], 6); return hapus(b, [(88, 126), (114, 126), (114, 133), (108, 139), (94, 139)], 3)
KANVAS = {'K6-L-tangan': (100, 0)}
POLES = {'K6-L-tangan': k6, 'L8-L-latar': l8, 'K7-L-raka': raka, 'K7-L-lengan': lambda a: cat(a, poli(a, [(14, 40), (30, 28), (46, 30), (46, 40), (18, 54)]), UNGU, 60, 460, 60)}
