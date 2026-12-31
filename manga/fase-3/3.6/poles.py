"""Perbaikan gambar misi 3.6 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def pa(a):
    """kepalan yang melayang di depan sabuk dihapus"""
    b = hapus(a, [(106, 220), (150, 220), (170, 240), (168, 274), (140, 284), (124, 284), (112, 260)], 9, 2.); b = isi(b, [(100, 218), (112, 214), (116, 236), (120, 262), (122, 280), (100, 274)], (92, 54, 92)); return garis(garis(b, [(112, 210), (116, 236), (120, 262), (122, 286)], t=3.), [(100, 266), (120, 264)], t=3.)
def n7(a):
    """lengan bawah Sekar diteruskan sampai ke lengan bajunya, jadi tangannya bisa mengikuti ujung ranting tanpa lepas"""
    b = kanvas(a, 120, 130); q = [(134, 232), (190, 262), (104, 400), (30, 360)]; m = poli(b, q); b = tubuh(b, m, (118, 70, 116)); b = garis(b, [(134, 232), (30, 360)], t=3.4); b = garis(b, [(190, 262), (104, 400)], t=3.4); b = isi(b, [(130, 230), (192, 262), (186, 274), (122, 242)], (166, 114, 150)); b = garis(garis(b, [(130, 230), (192, 262)], t=3.), [(122, 242), (186, 274)], t=2.4); return garis(b, [(140, 268), (100, 330)], (70, 40, 84), 3.4)
KANVAS = {'N7-L-tangan': (120, 130)}
POLES = {'PA-L-latar': pa, 'N7-L-tangan': n7}
