"""Perbaikan gambar misi 3.3 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def lambang(a, x, y, rx, ry, dari, lipat):
    """lambang banteng ditutup kain lengan bajunya, dengan lipatan yang diteruskan"""
    t = np.linspace(0, 6.283, 30); b = pulas(a, [(x + rx * np.cos(u), y + ry * np.sin(u)) for u in t], dari)
    for P, w in lipat: b = garis(b, P, (62, 36, 78), w)
    return b
def r1(a, dx, dy):
    q = lambda *P: [(x + dx, y + dy) for x, y in P]; b = lambang(a, 627 + dx, 210 + dy, 30, 26, q((556, 200), (576, 190), (580, 220), (560, 228)), [(q((612, 190), (606, 212), (596, 232)), 2.6), (q((640, 188), (632, 214), (622, 234)), 2.6)])
    b = hapus(b, q((526, 137), (560, 137), (561, 154), (551, 161), (526, 160)), 6); b = pulas(b, q((536, 139), (558, 139), (560, 152), (549, 160), (538, 160)), q((536, 120), (552, 122), (556, 134), (540, 134))); return garis(garis(b, q((535, 138), (536, 150), (538, 160)), (96, 48, 44), 2.), q((546, 140), (549, 156)), (186, 88, 46), 1.8)
KOTAK = lambda: potong(lapisan('fase-3/3.3', 'L4-L-latar'), [(163, 46), (190, 46), (190, 72), (163, 72)])
def l4(a):
    b = jembatan(a, [(98, 262), (108, 236), (124, 216), (150, 200), (178, 212), (212, 230), (206, 244), (168, 286), (158, 308), (98, 308)], True); b = pulas(b, [(164, 200), (212, 200), (212, 226), (198, 222), (178, 214)], [(170, 176), (196, 176), (196, 196), (176, 196)]); b = garis(b, [(158, 206), (178, 214), (196, 222), (206, 232)], t=3.4)
    for x, y in ((116, 250), (126, 268), (138, 246), (148, 264), (122, 288)): b = garis(b, [(x, y), (x - 4, y + 12)], (196, 104, 66), 1.8)
    return b
POLES = {'R1-L-latar': lambda a: r1(a, 0, 0), 'R1-L-kanan': lambda a: r1(a, -464, -23), 'R2-L-latar': lambda a: pulas(a, [(102, 0), (148, 0), (146, 18), (126, 14), (102, 14)], [(112, 26), (134, 26), (132, 44), (112, 44)]), 'L4-L-latar': l4, 'L6-L-cole': lambda a: tempel(a, KOTAK(), 168, 100, .9, 4)}
