"""Gambar 15: ujung depan dua pendorong di punggung jet Cole ditutup.

CX menggambarnya seperti pipa yang terbuka di depan. Pendorong roket tertutup di
depan dan terbuka di belakang. Dua lubang itu diisi bidang ungu dan krem dari
tinta tabungnya sendiri; piksel lain tidak disentuh.

    python3 rapi_tutup_pendorong.py <gambar CX> <hasil>
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S, X0, Y0, W, H = 4, 520, 240, 350, 190
KANAN = [(600, 612), (588, 530), (605, 440), (650, 350), (720, 260), (800, 185), (880, 142), (960, 130),
         (1050, 145), (1140, 185), (1220, 250), (1280, 330), (1310, 420), (1310, 500), (1292, 575), (1262, 645),
         (1180, 752), (1050, 700), (900, 655), (750, 625)]
KIRI = [(135, 420), (150, 330), (200, 240), (270, 160), (370, 102), (440, 135), (500, 200), (550, 280), (582, 350),
        (592, 410), (582, 480), (584, 540), (596, 610), (500, 620), (400, 643), (268, 688), (225, 650), (165, 540), (135, 460)]
KREM, UNGU, GELAP = (246, 203, 152), (106, 69, 88), (46, 30, 44)


def isi(poli, pusat, jari, acak):
    """Kubah pendek: terang di kiri atas, ungu di tengah, gelap di kanan bawah."""
    m = Image.new('L', (W * S, H * S)); ImageDraw.Draw(m).polygon(poli, fill=255)
    m = np.asarray(m.filter(ImageFilter.GaussianBlur(3)).resize((W, H), Image.BOX)) / 255.0
    y, x = np.mgrid[0:H, 0:W] * S + S / 2
    t = ((x - pusat[0]) * 0.62 + (y - pusat[1]) * 0.78) / jari
    butir = acak.normal(0, 1, (H, W))
    kasar = np.asarray(Image.fromarray((acak.random((H // 5 + 1, W // 5 + 1)) * 255).astype('uint8')).resize((W, H), 3)) / 255 - .5
    t = t + butir * .045 + kasar * .10
    w = np.where((t < -.52)[..., None], KREM, np.where((t < .62)[..., None], UNGU, GELAP)).astype(float)
    return w + butir[..., None] * 5, m


a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float).copy()
k = a[Y0:Y0 + H, X0:X0 + W]
acak = np.random.default_rng(15)
for poli, pusat, jari in ((KIRI, (360, 400), 300), (KANAN, (950, 450), 360)):
    w, m = isi(poli, pusat, jari, acak)
    w = np.asarray(Image.fromarray(w.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.5))).astype(float)
    # garis sambungan tipis di tepi tutup
    d = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))) / 255.0
    w = np.where((d < .78)[..., None], GELAP, w)
    k[:] = k * (1 - m[..., None]) + w * m[..., None]
Image.fromarray(a.clip(0, 255).astype('uint8')).save(sys.argv[2])
