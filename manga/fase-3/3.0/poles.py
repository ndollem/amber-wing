"""Perbaikan gambar misi 3.0 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def lambang(a, x, y, rx, ry, dari, lipat):
    """lambang banteng ditutup kain lengan bajunya, dengan lipatan yang diteruskan"""
    t = np.linspace(0, 6.283, 30); b = pulas(a, [(x + rx * np.cos(u), y + ry * np.sin(u)) for u in t], dari)
    for P, w in lipat: b = garis(b, P, (62, 36, 78), w)
    return b
def s4(a):
    t = np.linspace(0, 6.283, 40); b = pulas(a, [(312 + 34 * np.cos(u), 164 + 32 * np.sin(u)) for u in t], [(258, 160), (278, 150), (282, 186), (262, 196)])
    for ki, ka in (([(306, 132), (304, 152), (292, 174), (278, 190)], [(278, 190), (298, 176), (311, 153), (310, 133)]), ([(328, 138), (328, 158), (318, 178), (306, 192)], [(306, 192), (324, 180), (334, 158), (333, 140)])): b = bidang(b, lengkung(ki, 20) + lengkung(ka, 20), (92, 52, 92))   # lipatan searah lengan, melebar di tengah
    b = tajam(b, lengkung([(330, 133), (341, 146), (345, 164), (342, 184)]), t=2.4)
    J = potong(lapisan('fase-3/3.4', 'U2-L-latar'), [(540, 258), (570, 240), (582, 241), (601, 268), (600, 300), (566, 303), (560, 294), (540, 274)]); lutut = poli(b, [(197, 236), (222, 238), (246, 262), (208, 262)]); return tempel(b, J, 190, 246, .62, 8, di=~lutut, petak=1)   # jam di pergelangan KIRI, sebagian di balik lututnya
POLES = {'S4-L-latar': s4}
