"""Letak mulut yang bicara di misi 1.2, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py (Mulut dari manga/3d/lima.py)."""
M = Mulut
SUARA = {'gerak-buka': 'pembuka', 'gerak-tutup': 'penutup'}
MULUT = {
 'A1-L-utuh': M((375, 57, 7, 5, 0)), 'A2-L-wulan': M((303, 181, 29, 15, 10)), 'A7-L-gilang': M((272, 68, 12, 10, 0), tawa=True), 'A9-L-latar': M((292, 79, 13, 13, 0), tawa=True), 'K2-L-bayu': M((523, 208, 22, 9, -15)),
 'S1-L-kepala2': M((142, 124, 9, 4, -20)), 'K4-L-gilang': M((217, 188, 30, 12, -10), tawa=True, tipis=.45), 'K5-L-raka': M(tutup=((192, 76), (201, 75), (210, 82), 5.), mini=True)}
