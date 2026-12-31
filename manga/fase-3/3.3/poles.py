"""Perbaikan gambar misi 3.3 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def lambang(a, x, y, rx, ry, dari, lipat):
    """lambang banteng ditutup kain lengan bajunya, dengan lipatan yang diteruskan"""
    t = np.linspace(0, 6.283, 30); b = pulas(a, [(x + rx * np.cos(u), y + ry * np.sin(u)) for u in t], dari)
    for P, w in lipat: b = garis(b, P, (62, 36, 78), w)
    return b
def r1(a, dx, dy):
    q = lambda *P: [(x + dx, y + dy) for x, y in P]; b = lambang(a, 627 + dx, 210 + dy, 30, 26, q((556, 200), (576, 190), (580, 220), (560, 228)), [(q((612, 190), (606, 212), (596, 232)), 2.6), (q((640, 188), (632, 214), (622, 234)), 2.6)])
    flap = lengkung(q((533, 137), (530, 146), (530, 157), (532, 164))) + lengkung(q((532, 164), (540, 165), (547, 160), (551, 152)))
    b = tubuh(b, poli(b, flap + q((552, 144), (544, 138), (538, 135), (533, 136))), (238, 118, 62)); b = bidang(b, lengkung(q((531, 163), (540, 160), (546, 154), (549, 147))) + q((552, 152), (546, 161), (540, 165), (532, 165)), (196, 84, 52))
    for P in (((537, 141), (536, 150), (537, 161)), ((543, 143), (543, 151), (543, 158))): b = tajam(b, lengkung(q(*P)), (196, 88, 48), 1.)
    b = tajam(b, lengkung(q((532, 164), (540, 165), (547, 161), (552, 154))), (120, 48, 44), 1.4)
    b = tajam(b, lengkung(q((533, 136), (539, 137), (547, 140), (554, 145))), (150, 60, 44), 1.2); return tajam(b, lengkung(q((533, 137), (530, 146), (530, 157), (532, 164))), (70, 32, 50), 1.6)   # penutup telinga topinya, menyambung ke pinggiran topi
KOTAK = lambda: potong(lapisan('fase-3/3.3', 'L4-L-latar'), [(163, 46), (190, 46), (190, 72), (163, 72)])
def l4(a):
    """jam di tangan KANAN Cole hilang: kulit dan bulu lengannya disalin dari lengan di sebelah kirinya"""
    q = [(98, 262), (106, 238), (122, 216), (146, 200), (166, 205), (186, 210), (206, 220), (208, 230), (197, 243), (180, 266), (168, 286), (158, 308), (98, 308)]; b = a.copy(); X = np.mgrid[0:a.shape[0], 0:a.shape[1]][1]; m = poli(a, q)
    Y = np.mgrid[0:a.shape[0], 0:a.shape[1]][0]
    for x0, x1, dx in ((90, 138, -40), (138, 178, -80), (178, 212, -112)):
        for y0, y1, dy in ((190, 226, 0 if x0 < 130 else 14), (226, 320, 0)): c = salin(a, [(x0, y0), (x1, y0), (x1, 310), (x0, 310)], dx, dy); z = m & (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1); b[z] = c[z]
    b = salin(b, [(158, 200), (208, 200), (208, 222), (196, 215), (184, 209), (166, 205)], 0, -20); return tajam(b, lengkung([(143, 201), (164, 205), (186, 211), (205, 223), (212, 229)]), t=2.6)
POLES = {'R1-L-latar': lambda a: r1(a, 0, 0), 'R1-L-kanan': lambda a: r1(a, -464, -23), 'R2-L-latar': lambda a: pulas(a, [(102, 0), (148, 0), (146, 18), (126, 14), (102, 14)], [(112, 26), (134, 26), (132, 44), (112, 44)]), 'L4-L-latar': l4, 'L6-L-cole': lambda a: tempel(a, KOTAK(), 168, 100, .9, 4)}
