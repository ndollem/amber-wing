"""Letak mulut di misi 3.3, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py. Yang lain sudah bergerak lewat gerak.py; di sini hanya senyum Cole yang memudar."""
SUARA = {'gerak-tutup': 'penutup'}
BUANG = {'L5-L-antara', 'L5-L-diam'}
JADWAL = {'L5b': ('L5-L-latar', [(0, 'terbuka'), (.7, 'antara'), (.95, 'rapat'), (1.2, 'diam')])}
MULUT = {'L5-L-latar': Lukis([(119, 122), (130, 124), (141, 128), (151, 133)], (2., 5., 8.), [(114, 118), (122, 114), (140, 119), (152, 127), (152, 137), (144, 141), (132, 139), (117, 130)], asli='terbuka', kiri=True, gigi=.6, tebal=2., wajah=([(118, 136), (152, 134), (153.5, 138), (151, 142), (147, 145), (145.5, 151), (132, 151)], [(153, 134), (154, 138), (151.5, 142.5), (147.5, 145.5), (146, 149), (146.5, 153)], [(112, 133), (122, 135), (128, 148), (116, 150)]))}
