#!/usr/bin/env python3
"""Potong lembar CX menjadi lapisan siap gerak. Pakai: python3 manga/gerak/potong.py manga/fase-1/0-prolog [folder-keluaran]
latar-N.png  : 9 kotak -> latar-1.png ... latar-18.png (garis tepinya dibuang)
potongan-N.png: benda di atas hijau polos -> dinamai menurut potongan.json, dari kiri ke kanan di tiap sel
"turunan" di potongan.json: potongan dari lapisan lain, kotak [kiri, atas, kanan, bawah] dari 0 sampai 1.
Mencetak yang perlu dilihat mata: sel yang jumlah bendanya tidak cocok, benda yang menyentuh tepi, dan sisa hijau."""
import json, os, sys
import numpy as np
from PIL import Image

def label(m):
    """beri nomor tiap gugus yang tersambung"""
    h, w = m.shape; n = 0; out = np.zeros((h, w), int)
    for y0, x0 in zip(*np.nonzero(m)):
        if out[y0, x0]: continue
        n += 1; antre = [(y0, x0)]; out[y0, x0] = n
        while antre:
            y, x = antre.pop()
            for i, j in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1), (y + 1, x + 1), (y - 1, x - 1), (y + 1, x - 1), (y - 1, x + 1)):
                if 0 <= i < h and 0 <= j < w and m[i, j] and not out[i, j]: out[i, j] = n; antre.append((i, j))
    return out, n

def latar(png, mulai, out):
    im = np.asarray(Image.open(png).convert('RGB')).astype(int); H, W, _ = im.shape; krem = (np.abs(im - [255, 246, 230]).sum(2) < 60); gelap = im.sum(2) < 170
    for i in range(9):
        r, c = divmod(i, 3); y0, y1, x0, x1 = (int(v) for v in (r * H / 3, (r + 1) * H / 3, c * W / 3, (c + 1) * W / 3)); q = krem[y0:y1, x0:x1]; a, b = q.mean(1), q.mean(0); hy, hx = len(a), len(b)
        # masuk dari tiap sisi melewati sela krem, lalu buang garis tepinya
        def tepi(v): k = 0; j = max((n for n in range(len(v) // 4) if v[n] > .35), default=-1) + 1; return j + 7
        t, u, l, k = tepi(a), hy - tepi(a[::-1]), tepi(b), hx - tepi(b[::-1])
        Image.fromarray(im[y0 + t:y0 + u, x0 + l:x0 + k].astype('uint8')).save(f'{out}/latar-{mulai + i}.png')

def potongan(png, nama, out):
    im = np.asarray(Image.open(png).convert('RGB')).astype(int); H, W, _ = im.shape; r, g, b = im[..., 0], im[..., 1], im[..., 2]; hijau = (g - np.maximum(r, b) > 45) & (g > 90); isi = ~hijau
    k = 4; kecil = isi[:H // k * k, :W // k * k].reshape(H // k, k, W // k, k).mean((1, 3)) > .3; lab, n = label(kecil); gugus = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(ys) >= 24: gugus.append((i, xs.min() * k, ys.min() * k, (xs.max() + 1) * k, (ys.max() + 1) * k, len(ys)))
    besar = np.kron(lab, np.ones((k, k), int)); besar = np.pad(besar, ((0, H - besar.shape[0]), (0, W - besar.shape[1])))
    # serpihan kecil ikut benda terdekat di selnya
    sel = {}
    for q in gugus: sel.setdefault(min(2, int((q[2] + q[4]) / 2 / (H / 3))) * 3 + min(2, int((q[1] + q[3]) / 2 / (W / 3))), []).append(q)
    peringatan = []
    for s, daftar in enumerate(nama):
        ada = sorted(sel.get(s, []), key=lambda q: -q[5]); utama = sorted(ada[:len(daftar)], key=lambda q: q[1])
        if len(ada) != len(daftar): peringatan.append(f'sel {s + 1}: ada {len(ada)} benda, seharusnya {len(daftar)} ({", ".join(daftar)})')
        for nm, q in zip(daftar, utama):
            ikut = [q[0]] + [z[0] for z in ada[len(daftar):] if min(utama, key=lambda v: abs((v[1] + v[3]) - (z[1] + z[3])) + abs((v[2] + v[4]) - (z[2] + z[4]))) is q]
            m = isi & np.isin(np.maximum.reduce([np.roll(np.roll(besar, dy, 0), dx, 1) for dy in (-k, 0, k) for dx in (-k, 0, k)]), ikut); ys, xs = np.nonzero(m)
            if xs.min() < 3 or ys.min() < 3 or xs.max() > W - 4 or ys.max() > H - 4: peringatan.append(f'{nm}: menyentuh tepi gambar, mungkin terpotong')
            y0, y1, x0, x1 = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3; y0, x0 = max(0, y0), max(0, x0); p = im[y0:y1, x0:x1].copy(); a = m[y0:y1, x0:x1]
            # pantulan hijau hanya dibersihkan di 2 pixel terluar, supaya buih dan laut kehijauan tidak berubah
            dalam = a.copy()
            for _ in range(2): dalam &= np.roll(dalam, 1, 0) & np.roll(dalam, -1, 0) & np.roll(dalam, 1, 1) & np.roll(dalam, -1, 1)
            lebih = p[..., 1] > np.maximum(p[..., 0], p[..., 2]) + 12; tepi = a & ~dalam & lebih; p[tepi, 1] = np.maximum(p[..., 0], p[..., 2])[tepi]
            if (p[..., 1] - np.maximum(p[..., 0], p[..., 2]) > 40)[dalam].sum() > .02 * a.sum(): peringatan.append(f'{nm}: banyak warna hijau di dalam benda, periksa')
            Image.fromarray(np.dstack([p, a * 255]).astype('uint8')).save(f'{out}/{nm}.png')
    return peringatan

if __name__ == '__main__':
    d = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else f'{d}/lapisan'; os.makedirs(out, exist_ok=True); daftar = json.load(open(f'{d}/potongan.json')); nama = daftar['sel']
    for n in (1, 2):
        if os.path.exists(f'{d}/latar-{n}.png'): latar(f'{d}/latar-{n}.png', (n - 1) * 9 + 1, out); print(f'latar-{n}: 9 latar')
        if os.path.exists(f'{d}/potongan-{n}.png'):
            for x in potongan(f'{d}/potongan-{n}.png', nama[n - 1], out) or ['semua cocok']: print(f'potongan-{n}: {x}')
    for n, t in daftar.get('turunan', {}).items():
        f = f'{out}/{t["dari"]}.png'
        if os.path.exists(f): a = Image.open(f); k = t['kotak']; a.crop([round(v * (a.width, a.height)[i % 2]) for i, v in enumerate(k)]).save(f'{out}/{n}.png')
