"""Letak mulut di misi 3.3, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py. Yang lain sudah bergerak lewat gerak.py; di sini hanya senyum Cole yang memudar."""
SUARA = {'gerak-tutup': 'penutup'}
BUANG = {'L5-L-antara', 'L5-L-diam'}
JADWAL = {'L5b': ('L5-L-latar', [(0, 'terbuka'), (.7, 'antara'), (.95, 'rapat'), (1.2, 'diam')])}
MULUT = {'L5-L-latar': Lukis([(119, 122), (130, 124), (141, 128), (151, 133)], (2., 5., 8.), [(114, 118), (122, 114), (140, 119), (152, 127), (152, 137), (144, 141), (132, 139), (117, 130)], asli='terbuka', kiri=True, gigi=.6, tebal=2.)}
