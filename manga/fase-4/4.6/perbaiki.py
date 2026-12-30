#!/usr/bin/env python3
"""Halaman tokoh 4.6 yang sudah dibetulkan. Pakai: python3 manga/fase-4/4.6/perbaiki.py -> halaman-dekat-N-gabungan.png. Berkas asli CX tidak diubah."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
def dingin(a):
    """panel 8: supnya sudah dingin, seperti di halaman benda 4: tanpa uap, kelabu, dan bibir mangkuknya berabu"""
    f = a.astype(int); uap = daerah([(996, 888), (984, 872), (979, 852), (986, 838), (991, 832), (981, 822), (981, 806), (994, 796), (1014, 793), (1012, 779), (999, 772), (995, 758), (1006, 747), (1020, 742), (1020, 727), (1034, 730), (1037, 748), (1027, 757), (1020, 766), (1032, 769), (1043, 782), (1044, 802), (1030, 813), (1011, 819), (1015, 832), (1018, 848), (1008, 858), (1012, 884)]); batas = np.interp(XX, [950, 1000, 1020, 1064], [812, 781, 769, 746]); lg, gl = uap & (YY < batas), uap & (YY >= batas) & (YY < 851)
    w1 = daerah([(965, 745), (996, 735), (990, 775), (962, 792)]); w2 = daerah([(930, 820), (978, 805), (978, 848), (930, 850)]); a[lg] = isi_bintik(a, lg, w1, 9, w1)[lg]; a[gl] = isi_bintik(a, gl, w2, 9, w2)[gl]
    for x in range(978, 1016): a[851:873, x] = a[851:873, 1016 + (x - 978) % 14]
    f = a.astype(int); l = f.mean(2); sup = daerah([(938, 886), (958, 877), (985, 872), (1036, 871), (1032, 893), (1000, 891), (962, 889)]) & (f[..., 0] > 118); a[sup] = np.clip(np.stack([np.interp(l, [70, 130, 190], v) for v in ((78, 116, 152), (56, 88, 122), (60, 84, 112))], -1), 0, 255).astype(np.uint8)[sup]; r = np.random.default_rng(4); pn = daerah([(604, 680), (1080, 680), (1012, 1003), (532, 1003)])
    for q in ([(914, 879), (922, 868), (940, 861), (965, 856), (1000, 853), (1040, 854)], [(914, 879), (926, 887), (945, 892), (972, 896), (1005, 898), (1032, 897)]):
        t = np.array(q, float)
        for u in np.linspace(0, len(t) - 1.01, 150):
            i = int(u); x, y = t[i] + (t[i + 1] - t[i]) * (u - i) + r.normal(0, (1.2, 1.3)); x, y = int(x) // 2 * 2, int(y) // 2 * 2
            if pn[y, x + 1] and r.random() < .86: a[y:y + 2, x:x + 2] = ((222, 190, 188), (196, 160, 164), (166, 130, 142))[int(r.integers(0, 3))]
def satu():
    a = buka(f'{D}/halaman-dekat-1.png'); penerjemah(a, 655, 455, 24, -10); dingin(a); return a   # kotak di telinga kanan Cole. Telinga Hana dan Zainab tertutup rambut dan kerudung di sudut ini
def cerminkan(a, dalam_, sumbu, tambal=None):
    """isi panel dicerminkan terhadap garis tegak x = sumbu / 2: tangan kanan menjadi tangan kiri. tambal: sudut yang tidak punya cermin diisi malam di sebelahnya"""
    asal = a.copy(); xb = np.clip(sumbu - XX, 0, 1535); ada = dalam_ & dalam_[YY, xb]; a[ada] = asal[YY, xb][ada]; k = dalam_ & ~ada
    if tambal and k.any():   # malam di sebelahnya dipantulkan pada garis tepi itu
        for y in np.nonzero(k.any(1))[0]: xs = np.nonzero(k[y])[0]; a[y, xs] = a[y, np.clip(2 * xs[0] - 5 - xs, 0, 1535)]
def dua():
    a = buka(f'{D}/halaman-dekat-2.png'); asal = a.copy(); f = asal.astype(int); penerjemah(a, 239, 441, 15, -8)   # panel 4: kotak di telinga kanan Cole
    # panel 7: dilihat dari belakang, pergelangan kiri Bayu ada di kiri gambar. Kain merahnya pindah ke sana
    q = daerah([(436, 936), (470, 936), (497, 946), (496, 968), (474, 966), (436, 962)]); m = q & (f[..., 0] > 150) & (f[..., 1] < 90) & (f[..., 0] - f[..., 1] > 90); m = gemuk(m, 2) & q; ekor = daerah([(469, 938), (480, 938), (494, 944), (488, 972), (482, 973), (469, 962)]); w = w0 = daerah([(478, 906), (506, 906), (500, 936), (478, 936)]); a[ekor] = isi_bintik(a, ekor, w, 8, w)[ekor]
    # sarung tangan kanannya diteruskan dari bintik kulitnya sendiri, dengan garis tepi yang menyambung
    z = daerah([(438, 939), (467, 938), (468, 962), (436, 962)]); w = daerah([(442, 962), (462, 962), (464, 974), (444, 974)]) & (f.sum(2) > 150); a[z] = isi_bintik(a, z, w, 7, w)[z]; K = Kuas(a, (430, 930, 476, 970)); K.garis([(440, 941), (441, 950), (437, 962)], NAVY, 2.2); K.garis([(466, 939), (466, 950), (469, 963)], NAVY, 2.2); K.garis([(440, 941), (453, 943), (466, 940)], NAVY, 1.6); K.garis([(443, 944), (443, 952), (440, 960)], (150, 88, 58), 1.5); K.jadi()
    g = a.astype(int); sisa = daerah([(466, 936), (500, 940), (498, 976), (466, 970)]) & ((g[..., 0] > g[..., 1] + 62) & (g[..., 0] > 110) | (XX > 474) & (g.sum(2) < 110)); sisa = gemuk(sisa, 1) & (XX > 467); a[sisa] = isi_bintik(a, sisa, w0, 8, w0)[sisa]
    ttk = daerah([(468, 942), (471, 942), (471, 951), (468, 951)]); a[ttk] = np.median(a[w0], 0)
    ys, xs = np.nonzero(m); a[ys - 14, 699 - xs] = asal[ys, xs]
    # panel 1: Bayu duduk di kanan Cole, jadi yang memegang lehernya tangan KIRI (berkain merah), datang dari kanan. Telinga yang terlihat menjadi telinga kanan Cole: diberi kotak penerjemah
    elips = ((XX - 146) / 137.5) ** 2 + ((YY - 155) / 141.5) ** 2 < 1; cerminkan(a, elips, 292); kotak = a.copy(); penerjemah(kotak, 232, 66, 21, 10); a[elips] = kotak[elips]
    # panel 9: tangan yang menjatuhkan abu juga tangan KIRI
    cerminkan(a, daerah([(1190, 669), (1513, 669), (1513, 1005), (1136, 1005)]), 2650, True)
    return a
if __name__ == '__main__': Image.fromarray(satu()).save(f'{D}/halaman-dekat-1-gabungan.png'); Image.fromarray(dua()).save(f'{D}/halaman-dekat-2-gabungan.png')
