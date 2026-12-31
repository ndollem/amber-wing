"""Letak mulut yang bicara di misi 2.4, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py (Mulut dari manga/3d/lima.py)."""
M = Mulut
SUARA = {'gerak-buka': 'pembuka', 'gerak-tutup': 'penutup'}
MULUT = {'M7-L-latar': M((241, 105, 15, 11, -10)), 'M9-L-latar': M((231, 120, 24, 14, 0)), 'MX-L-raka': M((291, 167, 20, 10, 25), tawa=True, tipis=.5), 'T9-L-latar': M((280, 127, 23, 15, 0)), 'P3-L-bayu': Lukis([(352, 151), (358, 152.6), (364, 153.6)], (1., 2., 3.4), [(347, 140), (353, 136), (363, 136), (367, 143), (366, 149), (361, 152.6), (350, 153)], asli=None, kiri=True, tinta=(50, 26, 46), tebal=1.6), 'P7-L-latar': M((259, 45, 7, 5, 0), dua=True)}
