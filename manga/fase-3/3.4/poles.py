"""Perbaikan gambar misi 3.4 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def lambang(a, x, y, rx, ry, dari, lipat):
    """lambang banteng ditutup kain lengan bajunya, dengan lipatan yang diteruskan"""
    t = np.linspace(0, 6.283, 30); b = pulas(a, [(x + rx * np.cos(u), y + ry * np.sin(u)) for u in t], dari)
    for P, w in lipat: b = garis(b, P, (62, 36, 78), w)
    return b
KOTAK = lambda: potong(lapisan('fase-3/3.4', 'T1-L-latar'), [(484, 127), (497, 123), (501, 126), (502, 135), (488, 140), (485, 137)])   # kotak Bayu di gambar yang sama, jadi sama halusnya
def tetes(a):
    b = np.zeros_like(a); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; m = ((x - 21) / (1.1 + .5 * np.clip((y - 28) / 5, 0, 1))) ** 2 + ((y - 31) / 3.6) ** 2 < 1; b[m] = (232, 184, 126, 255); b[m & (y > 31) & (x < 21)] = (255, 232, 190, 255); return b
def t3(a): return hapus(hapus(a, [(156, 146), (174, 146), (172, 180), (172, 214), (158, 214), (160, 180)], 5), [(178, 148), (196, 148), (192, 180), (190, 230), (178, 230), (180, 180)], 5)
POLES = {'U2-L-latar': lambda a: lambang(a, 718, 120, 42, 36, [(650, 130), (664, 104), (668, 150), (650, 166)], [([(700, 86), (694, 116), (684, 150)], 3.4), ([(734, 88), (730, 118), (722, 152)], 3.4)]),
 'T1-L-latar': lambda a: tempel(a, KOTAK(), 398, 157, .66, 6, cara='bebas', petak=1), 'T1-L-mateo': lambda a: tempel(a, KOTAK(), 25, 53, .66, 6, cara='bebas', petak=1), 'T3-L-latar': t3, 'T3-L-tetes': tetes}
