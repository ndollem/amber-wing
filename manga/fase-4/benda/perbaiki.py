#!/usr/bin/env python3
"""Halaman benda Fase 4 yang sudah dibetulkan. Pakai: python3 manga/fase-4/benda/perbaiki.py -> halaman-benda-N-gabungan.png. Berkas asli CX tidak diubah."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from perbaiki4 import *
LAYAR8, LAYAR9 = [(587, 764), (883, 737), (903, 896), (613, 937)], [(1017, 842), (1064, 831), (1075, 879), (1029, 893)]
def dingin(a, m):
    """layar komputer lapangan: abu-abu dan putih dingin, tidak pernah biru"""
    l = a.astype(float).mean(2); a[m] = np.stack([np.interp(l, [70, 130, 180, 215, 240], v) for v in ((58, 112, 178, 214, 246), (58, 112, 178, 215, 247), (64, 118, 182, 218, 246))], -1).astype(np.uint8)[m]
def satu():
    a = buka(f'{D}/halaman-benda-1.png'); asal = a.copy()
    # panel 2: dua ranjang terjauh hilang, jadi tinggal enam. Dinding diteruskan dari atasnya, papan bawah dan lantai dari tengah lorong
    for q, sumbu in (([(716, 124), (790, 124), (790, 240), (751, 240), (751, 211), (766, 204), (768, 176), (759, 156), (738, 142.6), (716, 141)], 789), ([(845, 124), (883, 124), (881, 137), (872, 140.6), (868.6, 150), (866.6, 165), (865.6, 218), (845, 218)], 845)):
        m = daerah(q); ys, xs = np.nonzero(m); at = ys < 179; kr = (xs > 790 - (ys - 60) * .257) & (xs < 859 + (ys - 60) * .30); a[ys[at], xs[at]] = np.where(kr[at][:, None], asal[ys[at], np.clip(2 * sumbu - xs[at], 791, 843)], asal[126 - (ys[at] - 126) % 26, xs[at]]); bw = ~at; tj = np.clip(2 * sumbu - xs[bw], 793, 841); a[ys[bw], xs[bw]] = np.clip(asal[ys[bw], tj] * (.90, .86, .94), 0, 255)
    K = Kuas(a, (740, 196, 772, 214)); K.jadi()
    # panel 4: kotak penerjemah Bayu hanya di telinga kanannya
    m = daerah([(439, 530), (448, 530), (448, 550), (439, 550)]) & (a.astype(int).sum(2) > 360); a[m] = np.where(((XX + YY) % 2 == 0)[m][:, None], (104, 58, 62), (92, 48, 58))
    # panel 8 dan 9: layarnya putih dingin; panel 9: fotonya telungkup
    dingin(a, daerah(LAYAR8)); dingin(a, daerah(LAYAR9)); K = Kuas(a, (1126, 886, 1200, 930)); K.isi([(1134, 902.6), (1175, 893.6), (1190.6, 909), (1154, 921)], (232, 194, 146)); K.isi([(1137, 903.4), (1174, 895.4), (1187, 908.4), (1154.6, 918.6)], (216, 172, 124)); K.garis([(1144, 905), (1176, 898)], (226, 184, 136), 1.4); K.garis([(1152, 913), (1182, 906)], (202, 156, 112), 1.4); K.jadi(); return a
def dua():
    a = buka(f'{D}/halaman-benda-2.png'); asal = a.copy(); f = asal.astype(int); l = f.mean(2)
    ungu = lambda m: np.stack([np.interp(l, [40, 110, 180], v) for v in ((58, 98, 128), (34, 54, 70), (62, 86, 98))], -1)[m]
    m = daerah([(406, 524), (421, 524), (421, 538), (406, 538)]) & (f[..., 0] > 150) & (f[..., 0] - f[..., 2] > 70); a[m] = np.where((XX[m] > 417.5)[:, None], (250, 178, 92), (112, 62, 96)); m = daerah([(1350, 473), (1361, 473), (1361, 485), (1350, 485)]) & (f[..., 0] > 120) & (f[..., 0] - f[..., 2] > 50) & (l < 200); a[m] = (108, 58, 82)
    # panel 3: Bayu bersarung tangan cokelat, kain merah di pergelangan kirinya
    q = daerah([(363, 553), (381, 553), (381, 578), (363, 578)]) | daerah([(407, 553), (422, 553), (422, 578), (407, 578)]); q &= (f[..., 0] > 140) & (f[..., 0] - f[..., 2] > 50); a[q] = np.stack([np.interp(l, [90, 150, 200], v) for v in ((92, 130, 214), (50, 74, 140), (46, 54, 80))], -1).astype(np.uint8)[q]; K = Kuas(a, (362, 548, 382, 562)); K.garis([(366, 554.6), (377, 555.6)], (196, 48, 50), 3.4); K.jadi(); return a
def rekaman_cermin(folder):
    """lima bingkai Cermin yang bergoyang untuk layar di panel 8, dari model 3D (folder = hasil bingkai43.py)"""
    P = [np.array(Image.open(f'{folder}/goyang-r{i}.png').convert('RGBA')) for i in range(5)]; al = np.max([p[..., 3] for p in P], 0); ys, xs = np.nonzero(al); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; k = 150 / (x1 - x0)
    for i, p in enumerate(P):
        q = p[y0:y1, x0:x1].astype(np.float32); m = q[..., 3:] / 255; w, h = 150, round((y1 - y0) * k); c = cv2.resize(q[..., :3] * m, (w, h), interpolation=cv2.INTER_AREA); u = cv2.resize(m[..., 0], (w, h), interpolation=cv2.INTER_AREA); g = np.clip(c.mean(2) / np.maximum(u, .05) * .62, 20, 150); Image.fromarray(np.dstack([g, g, g + 4, (u > .42) * 255]).astype(np.uint8)).save(f'{D}/cermin-r{i}.png')
if __name__ == '__main__':
    if len(sys.argv) > 1: rekaman_cermin(sys.argv[1])
    Image.fromarray(satu()).save(f'{D}/halaman-benda-1-gabungan.png'); Image.fromarray(dua()).save(f'{D}/halaman-benda-2-gabungan.png')
