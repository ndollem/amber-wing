"""Letak mulut yang bicara di misi 3.6, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py (Mulut dari manga/3d/lima.py)."""
M = Mulut
SUARA = {'gerak-buka': 'pembuka', 'gerak-tutup': 'penutup'}
BUANG = {'S7-L-diam', 'S7-L-antara', 'N3-L-diam', 'N3-L-antara', 'N8-L-diam', 'N8-L-antara'}
MULUT = {'S7-L-latar': M((251, 161, 18, 15, 0)), 'N3-L-latar': M((200, 81, 22, 12, 15)), 'N8-L-latar': M((206, 143, 22, 15, -20), tawa=True, tipis=.42)}
