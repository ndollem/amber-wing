"""Kano dari udara: kota berlapis damar di tengah badai pasir, dan tiga kapal penjaga yang sudah menunggu. Lapisannya dari manga/3d/adegan34.py, disimpan di manga/fase-3/3.4/kano. Dipakai di 3.4 penutup dan sekilas di 4.2 penutup."""
import os
import numpy as np
from PIL import Image
DIR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../fase-3/3.4/kano')); PANEL = [(18, 90), (1518, 90), (1518, 934), (18, 934)]
LETAK = {'latar': ('kota', 18, 90), 'kapal0': ('kapal0', 396, 150), 'kapal1': ('kapal1', 900, 74), 'kapal2': ('kapal2', 20, 74), 'debu0': ('debu0', 18, 90), 'debu1': ('debu1', 18, 90)}
def halaman(ke): Image.new('RGB', (1536, 1024), (255, 246, 230)).save(ke); return ke
def lapisan(k, L, *_):
    out = {}
    for n, (f, x, y) in LETAK.items(): q = Image.open(f'{DIR}/{f}.png'); b = (0, 0, *q.size) if n == 'latar' else q.getchannel('A').getbbox(); q.crop(b).save(f'{L}/{k}-L-{n}.png', optimize=True); out[n] = (x + b[0], y + b[1], x + b[2], y + b[3])
    return out
def gerak(T, Lt, Lp, kt):
    """kapalnya melayang di tempat, pasirnya lewat di belakang dan di depannya"""
    diam = lambda P, y, x0, x1, r, f=0.: kt(*[(round(t, 2), dict(x=round(x0 + (x1 - x0) * t / T, 1), y=round(y * np.sin(2 * np.pi * t / P + f), 1), r=round(r * np.sin(2 * np.pi * t / P + f + .8), 2), lengkung='lurus')) for t in np.arange(0, T + .2, .2)]); lewat = lambda v: kt((0, dict(x=0)), (T, dict(x=-v * T, lengkung='lurus')))
    return [Lt(mundur=(1.0, 1.0)), Lp('kapal2', 0, kunci=diam(5.2, 4, 0, 14, .8, 1.)), Lp('kapal1', 0, kunci=diam(4.6, 5, 0, -18, 1., 2.)), Lp('debu0', 0, kunci=lewat(70)), Lp('kapal0', 0, kunci=diam(4., 7, -14, 14, 1.2)), Lp('debu1', 0, kunci=lewat(150))]
