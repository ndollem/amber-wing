"""Letak mulut yang bicara di misi 1.1, dalam piksel lapisannya. Dibaca manga/gerak/ucap.py (Mulut dari manga/3d/lima.py)."""
M = Mulut
SUARA = {'gerak-buka': 'pembuka', 'gerak-tutup': 'penutup'}
JADWAL = {'L1P2': ('L1P2-L-kepala', [(0, 'antara'), (.9, 'rapat'), (1.3, 'antara'), (2.0, 'rapat'), (2.35, 'antara'), (2.6, 'rapat'), (2.85, 'diam')])}   # bersenandung, lalu berhenti
MULUT = {
 'L1P2-L-kepala': M((153, 170, 25, 10, 5), bentuk=[(127, 165), (140, 161), (155, 160), (168, 164), (178, 171), (165, 176), (148, 181), (142, 180)]), 'L5P2-L-kaca1': Lukis([(72, 65.5), (74.5, 64.4), (77.5, 66)], (1.2, 2.6, 4.), [(70, 69), (71, 63), (75, 61.5), (79.5, 65), (79, 71), (74, 72)], asli='terbuka', tinta=(92, 46, 62), tebal=1.2), 'L5P2-L-kaca2': Lukis([(72.5, 75), (75, 73.8), (78, 75.5)], (1.2, 2.6, 4.), [(70.5, 78.5), (71.5, 73), (75, 71.4), (80, 75), (79.5, 81), (74.5, 82)], asli='terbuka', tinta=(92, 46, 62), tebal=1.2),
 'L2P1-L-raka': M(tutup=((234, 120), (248, 124.6), (262, 129), 5.)), 'L2P3-L-gilang': M((230, 121, 25, 26, 0), tawa=True), 'L3P3-L-raka': M((143, 202, 21, 14, 38)), 'L3P4-L-gilang': M((245, 163, 6, 15, 0)),
 'L3P6-L-bayu': M((250, 192, 15, 7, 20)), 'L4P3-L-bayu': M((232, 191, 8, 5, -20)), 'L4P5-L-sekar': M((176, 83, 12, 10, 0)), 'L4P6-L-latar': M((195, 118, 11, 7, -10)), 'L4P7-L-sekar': M(tutup=((196, 197), (210, 206), (226, 211), 7.)),
 'L5P1-L-sekar': M((248, 228, 13, 15, 0)), 'L5P4-L-sekar': M((129, 87, 6, 6, 0)), 'L5P5-L-sekar': M((253, 157, 20, 12, -12))}
