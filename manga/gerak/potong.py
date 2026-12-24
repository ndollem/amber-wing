#!/usr/bin/env python3
"""Potong gambar CX berisi 9 ilustrasi utuh menjadi panel. Pakai: python3 manga/gerak/potong.py manga/fase-1/0-prolog [folder-keluaran]
utuh-1.png -> panel-1.png sampai panel-9.png, utuh-2.png -> panel-10.png sampai panel-18.png"""
import os, sys
import numpy as np
from PIL import Image

def potong(png, mulai, out):
    """9 kotak menjadi panel-<mulai> dan seterusnya, tanpa sela dan garis tepi"""
    im = np.asarray(Image.open(png).convert('RGB')).astype(int); H, W, _ = im.shape; krem = (np.abs(im - [255, 246, 230]).sum(2) < 60); gelap = im.sum(2) < 170
    for i in range(9):
        r, c = divmod(i, 3); y0, y1, x0, x1 = (int(v) for v in (r * H / 3, (r + 1) * H / 3, c * W / 3, (c + 1) * W / 3)); q = krem[y0:y1, x0:x1]; a, b = q.mean(1), q.mean(0); hy, hx = len(a), len(b)
        # masuk dari tiap sisi melewati sela krem, lalu buang garis tepinya
        def tepi(v): k = 0; j = max((n for n in range(len(v) // 4) if v[n] > .35), default=-1) + 1; return j + 7
        t, u, l, k = tepi(a), hy - tepi(a[::-1]), tepi(b), hx - tepi(b[::-1])
        Image.fromarray(im[y0 + t:y0 + u, x0 + l:x0 + k].astype('uint8')).save(f'{out}/panel-{mulai + i}.png')

def semua(d, out):
    os.makedirs(out, exist_ok=True); n = 1
    while os.path.exists(f'{d}/utuh-{n}.png'): potong(f'{d}/utuh-{n}.png', (n - 1) * 9 + 1, out); print(f'utuh-{n}: panel {n * 9 - 8} sampai {n * 9}'); n += 1

    for f in sorted(os.listdir(d)):  # halaman manga utuh tidak dipotong
        if f.startswith('halaman-') and f.endswith('.png'): Image.open(f'{d}/{f}').convert('RGB').save(f'{out}/{f}'); print(f)

if __name__ == '__main__': semua(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else f'{sys.argv[1]}/lapisan')
