"""Perbaikan gambar misi 3.3 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def lambang(a, x, y, rx, ry, dari, lipat):
    """lambang banteng ditutup kain lengan bajunya, dengan lipatan yang diteruskan"""
    t = np.linspace(0, 6.283, 30); b = pulas(a, [(x + rx * np.cos(u), y + ry * np.sin(u)) for u in t], dari)
    for P, w in lipat: b = garis(b, P, (62, 36, 78), w)
    return b
def r1(a, dx, dy):
    q = lambda *P: [(x + dx, y + dy) for x, y in P]; b = lambang(a, 627 + dx, 210 + dy, 30, 26, q((556, 200), (576, 190), (580, 220), (560, 228)), [(q((612, 190), (606, 212), (596, 232)), 2.6), (q((640, 188), (632, 214), (622, 234)), 2.6)])
    tepi = poli(a, q((659, 168), (643.5, 236), (697, 236), (697, 168))); b[tepi] = a[tepi]   # bingkai panelnya tidak ikut tertutup
    # hanya bidang kotaknya yang diganti: rajutan dari tepi topi turun, menyempit, lalu menyambung ke talinya; pipi, pelipis, dan matanya tetap gambar CX
    b = salin(b, q((522, 151), (533, 151), (533, 159), (522, 159)), -9, 2); isi_ = q((530, 139), (540, 139), (548, 142), (552, 147), (551, 156), (542, 158), (533, 158), (531, 150)); m = poli(b, isi_); Y = np.mgrid[0:b.shape[0], 0:b.shape[1]][0] - dy; X = np.mgrid[0:b.shape[0], 0:b.shape[1]][1] - dx
    t = np.clip((Y - 142) / 16, 0, 1)[..., None] * (X < 542)[..., None]; w = np.array((241, 120, 64)) * (1 - t) + np.array((250, 142, 62)) * t + np.random.default_rng(4).integers(-5, 6, Y.shape)[..., None]; b[m, :3] = np.clip(w, 0, 255).astype(np.uint8)[m]
    b = tajam(b, q((543, 142), (542.6, 150), (542, 158)), (178, 82, 58), 1.); b = tajam(b, q((537.5, 147), (537.5, 152)), (206, 98, 54), 1.); b = tajam(b, q((530, 138), (540, 139.5), (547, 142), (553, 146.5)), (112, 48, 52), 1.2)
    return tajam(b, q((529.6, 138), (530, 145), (531.5, 151), (532.4, 157), (532.4, 161)), t=1.6)
KOTAK = lambda: potong(lapisan('fase-3/3.3', 'L4-L-latar'), [(163, 46), (190, 46), (190, 72), (163, 72)])
def l4(a):
    """jam di tangan KANAN Cole hilang: kulit dan bulu lengannya disalin dari lengan di sebelah kirinya"""
    q = [(98, 262), (106, 238), (122, 216), (146, 200), (166, 205), (186, 210), (206, 220), (208, 230), (197, 243), (180, 266), (168, 286), (158, 308), (98, 308)]; b = a.copy(); X = np.mgrid[0:a.shape[0], 0:a.shape[1]][1]; m = poli(a, q)
    Y = np.mgrid[0:a.shape[0], 0:a.shape[1]][0]
    for x0, x1, dx in ((90, 138, -40), (138, 178, -80), (178, 212, -112)):
        for y0, y1, dy in ((190, 226, 0 if x0 < 130 else 14), (226, 320, 0)): c = salin(a, [(x0, y0), (x1, y0), (x1, 310), (x0, 310)], dx, dy); z = m & (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1); b[z] = c[z]
    b = salin(b, [(158, 200), (208, 200), (208, 222), (196, 215), (184, 209), (166, 205)], 0, -20); return tajam(b, lengkung([(143, 201), (164, 205), (186, 211), (205, 223), (212, 229)]), t=2.6)
POLES = {'R1-L-latar': lambda a: r1(a, 0, 0), 'R1-L-kanan': lambda a: r1(a, -453, -28), 'R2-L-latar': lambda a: pulas(a, [(102, 0), (148, 0), (146, 18), (126, 14), (102, 14)], [(112, 26), (134, 26), (132, 44), (112, 44)]), 'L4-L-latar': l4, 'L6-L-cole': lambda a: tempel(a, KOTAK(), 168, 100, .9, 4)}
