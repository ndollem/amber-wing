#!/usr/bin/env python3
"""Halaman tokoh 4.6 yang sudah dibetulkan. Pakai: python3 manga/fase-4/4.6/perbaiki.py -> halaman-dekat-N-gabungan.png. Berkas asli CX tidak diubah."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
def satu():
    a = buka(f'{D}/halaman-dekat-1.png'); penerjemah(a, 655, 455, 24, -10); penerjemah(a, 81, 772, 12, 6); penerjemah(a, 430, 735, 9, 4); return a   # kotak di telinga kanan Cole, Hana, dan Zainab
def dua():
    a = buka(f'{D}/halaman-dekat-2.png'); asal = a.copy(); f = asal.astype(int); penerjemah(a, 239, 441, 15, -8)   # panel 4: kotak di telinga kanan Cole
    # panel 7: dilihat dari belakang, pergelangan kiri Bayu ada di kiri gambar. Kain merahnya pindah ke sana
    q = daerah([(436, 936), (470, 936), (497, 946), (496, 968), (474, 966), (436, 962)]); m = q & (f[..., 0] > 150) & (f[..., 1] < 90) & (f[..., 0] - f[..., 1] > 90); m = gemuk(m, 2) & q; ekor = daerah([(469, 938), (480, 938), (494, 944), (488, 972), (482, 973), (469, 962)]); w = daerah([(478, 906), (506, 906), (500, 936), (478, 936)]); a[ekor] = isi_bintik(a, ekor, w, 8, w)[ekor]
    # sarung tangan kanannya diteruskan dari bintik kulitnya sendiri, dengan garis tepi yang menyambung
    z = daerah([(438, 939), (467, 938), (468, 962), (436, 962)]); w = daerah([(442, 962), (462, 962), (464, 974), (444, 974)]) & (f.sum(2) > 150); a[z] = isi_bintik(a, z, w, 7, w)[z]; K = Kuas(a, (430, 930, 476, 970)); K.isi([(460, 941), (466, 940), (467, 961), (461, 961)], (62, 34, 44)); K.garis([(440, 941), (441, 950), (437, 962)], NAVY, 2.2); K.garis([(466, 939), (466, 950), (469, 963)], NAVY, 2.2); K.garis([(440, 941), (453, 943), (466, 940)], NAVY, 1.6); K.garis([(443, 944), (443, 952), (440, 960)], (150, 88, 58), 1.5); K.jadi()
    ys, xs = np.nonzero(m); a[ys - 14, 699 - xs] = asal[ys, xs]; return a
if __name__ == '__main__': Image.fromarray(satu()).save(f'{D}/halaman-dekat-1-gabungan.png'); Image.fromarray(dua()).save(f'{D}/halaman-dekat-2-gabungan.png')
