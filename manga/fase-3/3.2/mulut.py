"""Letak mulut yang bicara di misi 3.2, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py (Mulut dari manga/3d/lima.py)."""
M = Mulut
SUARA = {'gerak-buka': 'pembuka', 'gerak-tutup': 'penutup'}
BUANG = {'C2-L-mulut', 'C1-L-buka', 'D2-L-buka'}
TUTUP = {'D2'}
SIAPA = {'C2': ''}   # Sekar yang bertanya
MULUT = {'C1-L-latar': Lukis([(481.5, 125.5), (485.5, 121.4), (492, 119.6)], (1.2, 2.6, 4.4), tinta=(52, 26, 46), tebal=1.4), 'D2-L-solheim': Lukis([(61, 46.4), (67, 47.4), (73.5, 46)], (1., 2.4, 4.), [(59, 43.4), (76, 43.4), (75, 51), (60, 51)], asli=None, kiri=True, tinta=(88, 48, 58), tebal=1.2), 'J8-L-latar': M((152, 144, 37, 19, -15), bentuk=[(118, 150), (134, 143), (158, 131), (182, 126), (186, 134), (178, 149), (156, 158), (134, 162), (122, 157)], utuh=[(94, 152), (108, 128), (140, 112), (192, 110), (194, 124), (182, 124), (158, 128), (134, 140), (114, 150)], tawa=True, tipis=.4), 'J9-L-latar': M((201, 162, 14, 17, 20)), 'C2-L-kepala': M((70, 101, 11, 9, 0))}
