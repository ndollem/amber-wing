#!/usr/bin/env python3
"""Cari tambalan latar yang terlihat saat cutscene diputar. Tiap pixel latar yang berbeda dari halaman aslinya diwarnai magenta, lalu halaman uji dibuat dengan bahan itu.
Pakai: python3 manga/gerak/cek_tambal.py gerak.json folder-lapisan folder-uji   lalu bangun.py --uji=gerak.json --lapisan=folder-uji"""
import json, os, sys
import numpy as np
from PIL import Image
g, L, U = sys.argv[1:4]; os.makedirs(U, exist_ok=True)
for f in os.listdir(L):
    t = f'{U}/{f}'
    if os.path.lexists(t): os.remove(t)
    if f.endswith('.png'): os.symlink(os.path.abspath(f'{L}/{f}'), t)
for p in json.load(open(g))['panel']:
    dasar = p['isi'][0].get('g', '')
    if not dasar.startswith('lembar'): continue
    a = np.array(Image.open(f'{L}/{dasar}.png').convert('RGB')).astype(int)
    for l in p['isi']:
        n = l.get('g', '')
        if not n.endswith('-latar'): continue
        b = np.array(Image.open(f'{L}/{n}.png').convert('RGBA')); h, w = b.shape[:2]; x0, y0 = round(l.get('x', 0) + 768 - l.get('pivot', [.5, .5])[0] * w), round(l.get('y', 0) + 512 - l.get('pivot', [.5, .5])[1] * h)
        H, W = min(h, 1024 - y0), min(w, 1536 - x0); v = b[max(0, -y0):H, max(0, -x0):W]; beda = np.abs(v[..., :3].astype(int) - a[max(0, y0):y0 + H, max(0, x0):x0 + W]).max(2) > 14; q = [(u + 768 - x0, z + 512 - y0) for u, z in p['halaman']['bentuk']]
        from PIL import ImageDraw
        m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon(q, fill=1); beda &= (np.array(m) > 0)[max(0, -y0):H, max(0, -x0):W]; v[beda, :3] = (255, 0, 255); os.remove(f'{U}/{n}.png'); Image.fromarray(b).save(f'{U}/{n}.png')
