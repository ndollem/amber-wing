"""Letak mulut yang bicara di misi 3.6, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py (Mulut dari manga/3d/lima.py)."""
M = Mulut
SUARA = {'gerak-buka': 'pembuka', 'gerak-tutup': 'penutup'}
TUTUP = {'PAb', 'PAc', 'PAd'}
SIAPA = {'PAc': '', 'PAd': ''}   # Cole yang bicara, mulutnya potongan sendiri
BUANG = {'PA-L-bdiam', 'PA-L-bantara', 'S7-L-diam', 'S7-L-antara', 'N3-L-diam', 'N3-L-antara', 'N8-L-diam', 'N8-L-antara'}
MULUT = {'PA-L-latar': Lukis([(340, 90), (346, 91.4), (352, 93)], (1.6, 4., 8.), [(338, 85), (342, 82), (350, 82), (355, 90), (354, 99), (348, 101), (341, 98)], asli='terbuka', tebal=1., gigi=.3, kanan=True), 'S7-L-latar': M((251, 161, 18, 15, 0)), 'N3-L-latar': M((200, 81, 22, 12, 15)), 'N8-L-latar': M((206, 143, 22, 15, -20), tawa=True, tipis=.42)}
