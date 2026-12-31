"""Perbaikan gambar misi 3.6 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def pa(a):
    """kepalan yang melayang di depan sabuk dihapus"""
    b = hapus(a, [(106, 220), (150, 220), (170, 240), (168, 274), (140, 284), (124, 284), (112, 260)], 9, 2.); b = isi(b, [(100, 218), (112, 214), (116, 236), (120, 262), (122, 280), (100, 274)], (92, 54, 92)); return garis(garis(b, [(112, 210), (116, 236), (120, 262), (122, 286)], t=3.), [(100, 266), (120, 264)], t=3.)
def n7(a):
    """lengan bawah Sekar diteruskan lurus dari pergelangannya; pangkalnya masuk ke balik manset yang digulung (N7-L-depan)"""
    b = kanvas(a, 120, 130); K = lambda P: [(x + 120, y + 130) for x, y in P]; b = buang(b, K([(-40, 104), (30, 96), (64, 104), (90, 120), (60, 172), (-40, 172)])); kiri = K([(36, 92), (28, 101), (18, 111), (-40, 188), (-94, 260)]); kanan = K([(67, 98), (62, 106), (55, 117), (0, 192), (-52, 262)])
    kr, kn = lengkung(kiri), lengkung(kanan); m = poli(b, kr + kn[::-1]); b = tubuh(b, m, (252, 160, 98)); b = bidang(b, kn + [(x - 9, y - 5) for x, y in kn[::-1]][:-6] + [kn[0]], (222, 116, 74)); b = tajam(b, [(x + 2, y + 1) for x, y in kr[4:]], (255, 196, 128), 2., m); b = tajam(b, kr, t=2.2); b = tajam(b, kn, t=2.2)
    s = poli(b, [(x + 26 * min(1, i / 9) ** .6, y + 14 * min(1, i / 9) ** .6) for i, (x, y) in enumerate(kn)] + kn[::-1]) & (b[..., 3] == 0); b[s] = (92, 50, 74, 190); return b   # bayangan di tanah ikut lengannya
KANVAS = {'N7-L-tangan': (120, 130)}
POLES = {'PA-L-latar': pa, 'N7-L-tangan': n7}
