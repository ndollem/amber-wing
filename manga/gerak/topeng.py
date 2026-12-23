#!/usr/bin/env python3
"""Topeng gerak dari topeng.json: peta gelombang, dan potongan depan yang menutupi hujan atau ombak di belakangnya.
Pakai: python3 manga/gerak/topeng.py manga/fase-1/0-prolog   (sudah termasuk potong.py)"""
import json, os, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import potong

def isi(ukuran, poli, nilai=255):
    a = Image.new('L', ukuran); ImageDraw.Draw(a).polygon([tuple(q[:2]) for q in poli], fill=nilai); return a

def air(ukuran, poli):
    """kekuatan gelombang di dalam poligon, dibaurkan dari nilai tiap sudutnya (angka ketiga)"""
    w, h = ukuran; y, x = np.mgrid[0:h, 0:w]; q = np.array(poli, float); b = 1 / ((x[..., None] - q[:, 0]) ** 2 + (y[..., None] - q[:, 1]) ** 2 + 60) ** 1.2
    return Image.fromarray((np.array(isi(ukuran, poli)) / 255 * (b * q[:, 2]).sum(-1) / b.sum(-1) * 255).astype('uint8'))

def buat(d):
    L = f'{d}/lapisan'; potong.semua(d, L)  # selalu mulai dari gambar asli, supaya aman dijalankan berulang
    for n, s in json.load(open(f'{d}/topeng.json')).items():
        if n == '_': continue
        if 'hijau' in s:  # benda dari lembar latar hijau; lampunya dipadamkan
            v = np.array(Image.open(f'{d}/{s["hijau"]}').convert('RGB').crop(s['kotak'])).astype(int); r, g, b = v[..., 0], v[..., 1], v[..., 2]; m = ~((g - np.maximum(r, b) > 45) & (g > 90)); v[..., 1] = np.minimum(g, np.maximum(r, b))
            v[(r > 150) & (g > 95) & (r - b > 60)] = (34, 28, 54); v = v * np.array([.8, .76, 1]); Image.fromarray(np.dstack([v, m * 255]).astype('uint8')).save(f'{L}/{n}.png'); continue
        if 'dari' in s:
            with tempfile.TemporaryDirectory() as t: potong.potong(f'{d}/{s["dari"]}', 1, t); a = Image.open(f'{t}/panel-{s["kotak"]}.png').convert('RGB')
            if 'sampai' in s:  # puncak ombak: di atas buih paling atas tiap kolom menjadi tembus
                a = a.crop((0, 0, a.width, s['sampai'])); v = np.array(a).astype(int); buih = v.sum(2) > 330
                atas = np.where(buih[:45].any(0), buih[:45].argmax(0), 34); atas = np.array([atas[max(0, i - 4):i + 5].min() for i in range(len(atas))]); m = np.arange(a.height)[:, None] >= atas[None] - 1; a.putalpha(Image.fromarray((m * 255).astype('uint8')))
            if 'peta' in s:  # laut dari cakrawala ke bawah
                y = np.mgrid[0:a.height, 0:a.width][0]; m = (np.clip((y - s['cakrawala']) / 60, 0, 1) * 255).astype('uint8'); Image.merge('RGB', [Image.fromarray(m), *[Image.new('L', a.size)] * 2]).save(f'{L}/peta-{n}.png')
            a.save(f'{L}/{n}.png'); continue
        a = Image.open(f'{L}/{n}.png').convert('RGB'); u = a.size
        if s.get('cermin'): a = a.transpose(Image.FLIP_LEFT_RIGHT); a.save(f'{L}/{n}.png')  # gambar CX terbalik kiri kanan
        if 'hapus' in s:  # gelembung yang tergambar diam diganti latar di dekatnya
            v = np.array(a); H, W = v.shape[:2]
            for x, y, r in s['hapus']:
                pilih = []
                for dx, dy in [(q * c, q * e) for q in (2.4 * r + 4, 3.4 * r + 6) for c, e in ((1, 0), (-1, 0), (0, 1), (0, -1), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7))]:
                    X, Y = int(x + dx), int(y + dy)
                    if X - r >= 0 and Y - r >= 0 and X + r < W and Y + r < H: pilih.append((v[Y - r:Y + r + 1, X - r:X + r + 1].astype(int).sum(2).max(), X, Y))
                _, X, Y = min(pilih); gy, gx = np.mgrid[-r:r + 1, -r:r + 1]; m = (gx ** 2 + gy ** 2 <= r * r) & (y + gy >= 0) & (y + gy < H) & (x + gx >= 0) & (x + gx < W); v[y + gy[m], x + gx[m]] = v[Y + gy[m], X + gx[m]]
            a = Image.fromarray(v); a.save(f'{L}/{n}.png')
        if 'peta' in s:
            p = s['peta']; k = [Image.new('L', u) for _ in 'rgb']; kabur = lambda x, r: x.filter(ImageFilter.GaussianBlur(r))
            for q in p.get('air', []): k[0] = air(u, q)
            k[0] = kabur(k[0], p.get('pudar_air', 5))
            if 'kaku' in p: k[1] = kabur(isi(u, p['kaku']), p['pudar_kaku'])
            if 'kedua' in p: k[2] = kabur(isi(u, p['kedua']), p.get('pudar_kedua', p.get('pudar_kaku', 8)))
            if 'speaker' in p: k[2] = kabur(isi(u, p['speaker']), p['pudar_speaker'])
            Image.merge('RGB', k).save(f'{L}/peta-{n[6:]}.png')
        if 'depan' in s: b = a.copy(); b.putalpha(isi(u, s['depan'])); b.save(f'{L}/depan-{n[6:]}.png')
        if 'potong' in s:  # tepi tokoh dicari dari warna hangatnya, lubangnya diisi, lalu ditambah satu garis tepi
            v = np.array(a).astype(int); m = Image.fromarray((((v[..., 0] - v[..., 2] > 4) & (v.sum(2) > 90) & (np.array(isi(u, s['potong']['tokoh'])) > 0)) * 255).astype('uint8'))
            m = m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)); luar = Image.new('L', (u[0] + 2, u[1] + 2)); luar.paste(m, (1, 1)); ImageDraw.floodfill(luar, (0, 0), 128); m = luar.crop((1, 1, u[0] + 1, u[1] + 1)).point(lambda x: 0 if x == 128 else 255)
            m = m.filter(ImageFilter.MaxFilter(3)); g = ImageDraw.Draw(m)
            if 'penuh' in s['potong']: g.polygon([tuple(q) for q in s['potong']['penuh']], fill=255)
            for x0, y0, x1, y1 in s['potong']['kotak']: g.rectangle((x0, y0, x1 - 1, y1 - 1), fill=255)
            b = a.copy(); b.putalpha(m); b.save(f'{L}/depan-{n[6:]}.png')
    print('topeng:', ', '.join(sorted(x[:-4] for x in os.listdir(L) if not x.startswith('panel-'))))

if __name__ == '__main__': buat(sys.argv[1])
