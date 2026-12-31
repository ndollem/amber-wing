"""Perbaikan gambar misi 3.1 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def lambang(a, x, y, rx, ry, dari, lipat):
    """lambang banteng ditutup kain lengan bajunya, dengan lipatan yang diteruskan"""
    t = np.linspace(0, 6.283, 30); b = pulas(a, [(x + rx * np.cos(u), y + ry * np.sin(u)) for u in t], dari)
    for P, w in lipat: b = garis(b, P, (62, 36, 78), w)
    return b
def l5(a):
    LG = (250, 200, 128); b = pulas(a, [(256, 164), (270, 162), (296, 148), (308, 146), (314, 180), (322, 230), (296, 240), (268, 240), (256, 208)], [(226, 178), (252, 178), (250, 206), (226, 206)]); b = isi(b, [(258, 226), (290, 222), (322, 212), (324, 230), (296, 240), (260, 242)], (206, 112, 78)); b = isi(b, [(262, 168), (284, 160), (306, 147), (310, 156), (288, 168), (264, 176)], (250, 172, 118)); b = isi(b, [(244, 152), (262, 164), (282, 157), (302, 143), (300, 132), (270, 140)], LG); b = isi(b, [(268, 244), (300, 238), (324, 228), (330, 236), (300, 250)], LG)
    for P in ([(270, 178), (292, 172), (306, 166)], [(272, 226), (296, 220), (312, 212)]): b = garis(b, P, (206, 112, 72), 2.)
    return garis(garis(b, [(248, 158), (264, 166), (282, 159), (304, 145)], t=3.), [(254, 242), (278, 240), (300, 236), (324, 226)], t=3.)
def l6(a):
    b = lambang(a, 754, 137, 55, 52, [(690, 140), (702, 120), (706, 170), (690, 186)], [([(716, 96), (708, 130), (704, 176)], 4.), ([(742, 92), (736, 130), (722, 186)], 4.), ([(768, 110), (762, 150)], 4.)])
    for x, y in ((724, 104), (730, 102), (748, 112), (756, 110)): b = isi(b, [(x - 5, y - 3), (x + 5, y - 3), (x + 6, y + 3), (x - 6, y + 3)], (244, 216, 210))
    return b
POLES = {'L5-L-latar': l5, 'L6-L-latar': l6}
