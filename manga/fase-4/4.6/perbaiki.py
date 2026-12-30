#!/usr/bin/env python3
"""Halaman tokoh 4.6 yang sudah dibetulkan. Pakai: python3 manga/fase-4/4.6/perbaiki.py -> halaman-dekat-N-gabungan.png. Berkas asli CX tidak diubah."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
def satu():
    a = buka(f'{D}/halaman-dekat-1.png'); penerjemah(a, 655, 455, 24, -10); penerjemah(a, 81, 772, 12, 6); penerjemah(a, 430, 735, 9, 4); return a   # kotak di telinga kanan Cole, Hana, dan Zainab
def dua():
    a = buka(f'{D}/halaman-dekat-2.png'); asal = a.copy(); f = asal.astype(int); penerjemah(a, 239, 441, 15, -8)   # panel 4: kotak di telinga kanan Cole
    # panel 7: dilihat dari belakang, pergelangan kiri Bayu ada di kiri gambar. Kain merahnya pindah ke sana
    q = daerah([(436, 936), (470, 936), (497, 946), (496, 968), (474, 966), (436, 962)]); m = q & (f[..., 0] > 150) & (f[..., 1] < 90) & (f[..., 0] - f[..., 1] > 90); m = gemuk(m, 2) & q; ekor = daerah([(469, 938), (480, 938), (500, 944), (500, 973), (484, 973), (469, 962)]); w = daerah([(478, 906), (506, 906), (500, 936), (478, 936)]); a[ekor] = isi_bintik(a, ekor, w, 8, w)[ekor]
    K = Kuas(a, (430, 930, 476, 970)); K.isi([(439, 940), (466, 939), (467, 960), (438, 960)], (74, 42, 46)); K.isi([(441, 942), (452, 941), (451, 958), (440, 958)], (96, 56, 50)); K.garis([(438, 940), (437, 960)], NAVY, 1.8); K.garis([(467, 939), (468, 960)], NAVY, 1.8); K.garis([(438, 950), (467, 949)], (44, 26, 40), 1.4); K.jadi()
    ys, xs = np.nonzero(m); a[ys - 14, 699 - xs] = asal[ys, xs]; return a
if __name__ == '__main__': Image.fromarray(satu()).save(f'{D}/halaman-dekat-1-gabungan.png'); Image.fromarray(dua()).save(f'{D}/halaman-dekat-2-gabungan.png')
