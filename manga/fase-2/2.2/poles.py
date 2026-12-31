"""Perbaikan gambar misi 2.2 di atas lapisannya. Dijalankan manga/gerak/poles.py. Pita Bayu amber di lengan KIRI, pita Raka merah di lengan KANAN."""
def k5(a):
    b = cat(a, poli(a, [(90, 150), (100, 144), (120, 144), (145, 164), (142, 184), (118, 172), (90, 176)]), UNGU, 160, 640); b = garis(b, [(96, 150), (112, 152), (134, 162)], (70, 42, 88), 2.)
    return b   # lengan atas kirinya hampir seluruhnya di balik gelas dan lutut; sepotong pita di sana terbaca seperti tempelan
POLES = {'L6-L-tangan': lambda a: tempel(a, potong(a, [(292, 158), (330, 170), (352, 184), (396, 224), (396, 236), (372, 242), (350, 236), (322, 214), (300, 200), (280, 182)]), 318, 172, .9, -9, cara='belakang'), 'K5-L-bayu': k5}
