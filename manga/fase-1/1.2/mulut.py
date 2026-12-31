"""Letak mulut yang bicara di misi 1.2, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py (Mulut dari manga/3d/lima.py)."""
M = Mulut
SUARA = {'gerak-buka': 'pembuka', 'gerak-tutup': 'penutup'}
MULUT = {
 'A1-L-utuh': M((375, 57, 7, 5, 0)), 'A2-L-wulan': Lukis([(279, 187), (290, 182), (303, 180), (316, 182.5), (327, 189)], (2.5, 6, 11), [(273, 189), (284, 175), (300, 166), (318, 166), (329, 175), (334, 198), (328, 200), (310, 197), (280, 193)], batas=[(320, 160), (322, 172), (323, 200)], asli='terbuka', gigi=.45, bibir=((122, 44, 56), 5, (196, 84, 84), 4)), 'A7-L-gilang': M((272, 68, 12, 10, 0), tawa=True), 'A9-L-latar': M((292, 79, 13, 13, 0), tawa=True), 'K2-L-bayu': M((523, 208, 22, 9, -15)),
 'S1-L-kepala2': M((142, 124, 9, 4, -20)), 'K4-L-gilang': M((217, 188, 30, 12, -10), tawa=True, tipis=.45), 'K5-L-raka': Lukis([(185, 76), (190, 73.6), (198, 74.6), (206, 81)], (1.2, 2.4, 4.), tinta=(84, 44, 56), isi=(92, 34, 46), tebal=1.2)}
