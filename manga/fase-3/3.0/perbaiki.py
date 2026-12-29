#!/usr/bin/env python3
"""Membetulkan gambar cutscene 3.0 "Surat Mayor Wulan" lewat kode, tanpa CX. Pakai: python3 manga/fase-3/3.0/perbaiki.py -> halaman-surat-gabungan.png; file asli CX tidak diubah.
surat(): kotak penerjemah di foto Zainab dan Mateo dihapus (surat ini sebelum mereka memakainya), dan pita amber di lengan KANAN Bayu dihapus.
kapten(), geladak(), pinjaman(): halaman lama yang dipakai ulang; hanya lapisannya yang disimpan di folder ini."""
import importlib.util, os, sys
import cv2, numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import tambalan
D = os.path.dirname(os.path.abspath(__file__)); _s = importlib.util.spec_from_file_location('perbaiki31', f'{D}/../3.1/perbaiki.py'); lama = importlib.util.module_from_spec(_s); _s.loader.exec_module(lama)
Kuas, mulus, daerah, tempel, NAVY = lama.Kuas, lama.mulus, lama.daerah, lama.tempel, lama.NAVY
YY, XX = np.mgrid[0:1024, 0:1536]; B2 = ((YY // 2 + XX // 2) % 2)[..., None] * 2 - 1
def surat():
    a = np.array(Image.open(f'{D}/halaman-surat.png').convert('RGB')); asal = a.copy(); f = asal.astype(int)
    # Zainab: kerudungnya menutup telinga
    K = Kuas(a, (962, 120, 1000, 164)); K.isi([(974, 128), (985, 124), (987, 132), (987.4, 142), (990, 151), (995, 158), (984, 157), (976, 151), (971, 142), (971, 134)], (250, 166, 60)); K.garis([(974, 124), (975, 134), (979, 146), (986, 155)], (150, 84, 50), 1.5); K.garis([(985.6, 122), (986.4, 132), (987.4, 142), (990.4, 150), (996, 157)], NAVY, 2); K.jadi()
    # Mateo: telinganya sendiri, disalin dari foto Cole
    K = Kuas(a, (1258, 118, 1294, 156)); K.isi([(1263, 126), (1287, 123), (1290, 134), (1286, 141), (1276, 138), (1266, 141)], (44, 28, 40)); K.isi([(1262, 134), (1267, 136), (1268, 150), (1262, 150)], (236, 128, 52)); K.jadi(); telinga = daerah([(1127, 141), (1131, 136.6), (1139, 136.6), (1145, 142), (1147, 151), (1141, 155), (1134, 154), (1129, 149)]); gelap = np.clip(asal * np.array((.95, .87, .8)), 0, 255).astype(np.uint8); tempel(a, gelap, telinga, (1137, 146), (1278, 139), -6, 1.0, .9)
    # Bayu: lengan yang dekat kita lengan kanannya, tanpa pita
    q = daerah([(424, 876), (470, 878), (500, 886), (518, 894), (525, 906), (522, 924), (513, 942), (500, 930), (470, 920), (440, 921), (424, 928)]); lengan = daerah([(430, 840), (520, 850), (530, 880), (528, 960), (424, 970), (424, 860)]) & ~cv2.dilate(q.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & (f.sum(2) > 200) & (f[..., 0] < 160) & (f[..., 2] > 70); q &= (f[..., 0] - f[..., 2] > 60) | cv2.dilate(((f[..., 0] > 200) & (f[..., 2] < 120) & q).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
    q &= XX > 491 - (YY - 643) * .2033 + 5; a = mulus(a, q, lengan, 9); a[q] = np.clip(a * (1 + .022 * B2), 0, 255)[q]; K = Kuas(a, (424, 872, 528, 946)); K.isi([(508, 890), (520, 896), (522, 912), (514, 938), (508, 930), (512, 910)], (66, 42, 76)); K.garis([(521, 890), (523, 906), (519, 924), (512, 942)], NAVY, 2.2); K.garis([(452, 900), (472, 906), (490, 918)], (72, 46, 80), 2.4); K.jadi(); K = Kuas(a, (438, 866, 462, 934)); K.garis([(451.6, 870), (447.6, 890), (445, 908), (443.4, 928)], (244, 150, 80), 2.4); K.jadi(); return tambalan.surat_ke_halaman(a)  # panel 1: gambar pengganti dari CX, badan Wulan yang wajar
def kapten():
    a = lama.kapten(); K = Kuas(a, (1248, 40, 1276, 72)); K.isi([(1255, 50), (1262, 46), (1269, 47), (1269.4, 60), (1266, 63), (1258, 61), (1254, 56)], (246, 160, 60)); K.garis([(1258, 50), (1260, 56), (1265, 61)], (176, 100, 54), 1.4); K.garis([(1269.6, 45), (1269.8, 60), (1273, 66)], NAVY, 1.8); K.garis([(1256, 48), (1253.4, 54), (1254, 61)], NAVY, 1.4); K.jadi(); return a
def geladak(): return lama.geladak()
def pinjaman():
    """lampu Bayu di papan nilai, sudah amber seperti di akhir 2.4"""
    a = np.array(Image.open(f'{D}/../../fase-2/2.4/halaman-pinjaman-gabungan.png').convert('RGB')); m = np.hypot((XX - 1375.5) / 68, (YY - 836.7) / 74.5) < 1; t = np.clip((a.astype(float) @ np.array([.45, .4, .15]) - 26) / 170, 0, 1); W = np.array([(44, 24, 30), (176, 84, 22), (244, 150, 36), (255, 206, 92), (255, 246, 206)], float); a[m] = np.stack([np.interp(t, [0, .25, .5, .8, 1], W[:, i]) for i in range(3)], -1)[m]; return a
if __name__ == '__main__': Image.fromarray(surat()).save(f'{D}/halaman-surat-gabungan.png')
