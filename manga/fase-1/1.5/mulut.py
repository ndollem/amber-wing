"""Letak mulut yang bicara di misi 1.5, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py (Mulut dari manga/3d/lima.py)."""
M = Mulut
SUARA = {'gerak-buka': 'pembuka', 'gerak-tutup': [('penutup-1', 0), ('penutup-2', 73.18)]}
SIAPA = {'C2': 'C2-L-ayah', 'C2k': 'C2-L-ayah', 'C2b': 'C2-L-latar'}
S1_, B3_ = M((321, 125, 31, 32, 10)), M((284, 161, 16, 11, 0))
MULUT = {
 'W3-L-ayah': M((110, 221, 26, 11, -5)), 'C2-L-ayah': M(tutup=((83, 181), (115, 165), (150, 174), 10.)), 'C2-L-latar': M((227, 209, 33, 19, 15)), 'HA-L-latar': M((218, 113, 44, 37, -5), tawa=True), 'H3-L-latar': M((311, 96, 26, 11, 0)),
 'J5-L-latar': M((274, 201, 42, 10, 0)), 'J8-L-latar': M(tutup=((285, 68), (300, 63), (313, 53), 7.)), 'B3-L-latar': B3_, 'B3-L-utuh': B3_, 'W4-L-latar': M((225, 187, 14, 4, -8)), 'W5-L-latar': M((232, 187, 21, 7, -12)),
 'B4-L-latar': M((331, 107, 19, 15, 0)), 'H8-L-marsekal': M(tutup=((146, 74), (156, 69), (166, 75), 5.)), 'B6-L-latar': M((271, 102, 23, 9, 10)), 'S1-L-latar': S1_, 'S1-L-utuh': S1_, 'S8-L-latar': M((118, 168, 14, 14, 0))}
