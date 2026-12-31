"""Perbaikan gambar misi 3.5 di atas lapisannya. Dijalankan manga/gerak/poles.py. Cole: lambang banteng di lengan KANAN, jam di pergelangan KIRI. Kotak penerjemah selalu di telinga KANAN."""
def ab(a):
    """telapak dan ujung lengan baju Bayu diteruskan ke bawah"""
    b = kanvas(a, 0, 60); q = [(48, 206), (106, 206), (116, 236), (118, 284), (54, 284), (50, 240)]; b = tubuh(b, poli(b, q) & (np.mgrid[0:b.shape[0], 0:b.shape[1]][0] >= 206), (236, 128, 82)); b = garis(b, [(49, 206), (52, 244), (54, 262)], t=3.); b = garis(b, [(106, 206), (115, 236), (118, 262)], t=3.); b = garis(b, [(78, 214), (84, 232)], (190, 92, 66), 2.); m = poli(b, [(44, 250), (84, 244), (128, 250), (130, 284), (42, 284)]); b = tubuh(b, m, (104, 60, 104)); return garis(garis(b, [(44, 250), (84, 244), (128, 250)], t=3.), [(44, 258), (84, 252), (128, 258)], (150, 100, 134), 2.)
KANVAS = {'AB-L-bayu': (0, 60)}
POLES = {'AB-L-bayu': ab}
