"""Perbaikan gambar misi 3.6 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def pa(a):
    """kepalan yang melayang di depan sabuk dihapus"""
    b = hapus(a, [(106, 220), (150, 220), (170, 240), (168, 274), (140, 284), (124, 284), (112, 260)], 9, 2.); b = isi(b, [(100, 218), (112, 214), (116, 236), (120, 262), (122, 280), (100, 274)], (92, 54, 92)); return garis(garis(b, [(112, 210), (116, 236), (120, 262), (122, 286)], t=3.), [(100, 266), (120, 264)], t=3.)
def n7(a):
    """lengan bawah Sekar diteruskan sampai ke lengan bajunya, jadi tangannya bisa mengikuti ujung ranting tanpa lepas"""
    b = kanvas(a, 120, 130); atas = lengkung([(137, 238), (124, 258), (100, 284), (66, 322), (24, 352)]); bawah = lengkung([(186, 264), (180, 290), (158, 326), (130, 366), (104, 404)]); m = poli(b, atas + bawah[::-1]); b = tubuh(b, m, (144, 80, 116)); di = m
    for ki, ka in (([(150, 262), (134, 288), (104, 316), (66, 346)], [(66, 346), (112, 322), (142, 294), (154, 266)]), ([(166, 286), (152, 314), (128, 344), (100, 372)], [(100, 372), (138, 350), (164, 316), (172, 290)]), ([(128, 262), (112, 282), (92, 298)], [(92, 298), (116, 288), (132, 266)])): b = bidang(b, lengkung(ki, 24) + lengkung(ka, 24), (92, 52, 88))
    b = tajam(b, [(x + 3, y + 2) for x, y in atas], (240, 132, 112), 2.6, di); b = tajam(b, atas, t=3.); b = tajam(b, bawah, t=3.)
    ujung = lengkung([(132, 236), (150, 234), (174, 245), (191, 264)]); pangkal = lengkung([(123, 250), (142, 249), (166, 260), (182, 279)]); b = tubuh(b, poli(b, ujung + pangkal[::-1]), (170, 118, 152)); b = tajam(b, [(x - 1, y + 3) for x, y in ujung], (244, 160, 140), 2.); b = tajam(b, pangkal, t=2.4); b = tajam(b, ujung, t=2.8); return tajam(tajam(b, [ujung[0], pangkal[0]], t=2.6), [ujung[-1], pangkal[-1]], t=2.6)
KANVAS = {'N7-L-tangan': (120, 130)}
POLES = {'PA-L-latar': pa, 'N7-L-tangan': n7}
