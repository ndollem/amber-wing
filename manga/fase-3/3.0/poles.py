"""Perbaikan gambar misi 3.0 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def lambang(a, x, y, rx, ry, dari, lipat):
    """lambang banteng ditutup kain lengan bajunya, dengan lipatan yang diteruskan"""
    t = np.linspace(0, 6.283, 30); b = pulas(a, [(x + rx * np.cos(u), y + ry * np.sin(u)) for u in t], dari)
    for P, w in lipat: b = garis(b, P, (62, 36, 78), w)
    return b
POLES = {'S4-L-latar': lambda a: lambang(a, 312, 164, 34, 32, [(258, 160), (278, 150), (282, 186), (262, 196)], [([(296, 140), (290, 162), (278, 186)], 3.), ([(318, 138), (322, 160), (316, 184)], 3.), ([(334, 150), (336, 176)], 3.)])}
