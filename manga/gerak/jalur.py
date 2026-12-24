#!/usr/bin/env python3
"""Jalur kamera di atas halaman manga utuh. Dipakai oleh gerak.py tiap cutscene.
Panel ditulis sebagai sudut dalam persen halaman, atau {"bulat": [x, y, jari-jari]} (jari-jari dalam persen lebar)."""
import math
W, H, RASIO = 1536, 1024, 844 / 390

def titik(b):
    if isinstance(b, dict): x, y, r = b['bulat']; r = r * W / 100; return [(x * W / 100 + r * math.cos(a / 24 * math.pi) - W / 2, y * H / 100 + r * math.sin(a / 24 * math.pi) - H / 2) for a in range(48)]
    return [(x * W / 100 - W / 2, y * H / 100 - H / 2) for x, y in b]

def dalam(p, q):
    x, y = q; c = False
    for (a, b), (d, e) in zip(p, p[1:] + p[:1]):
        if (b > y) != (e > y) and x < (d - a) * (y - b) / (e - b) + a: c = not c
    return c

def layar(x, y, w, r):
    """tepi layar selebar w pixel halaman; r = putaran kamera, jadi layarnya berputar ke arah sebaliknya di halaman"""
    c, s = math.cos(math.radians(-r)), math.sin(math.radians(-r)); h = w / RASIO
    return [(x + u * c - v * s, y + u * s + v * c) for u, v in [(k * w / 8, t * h / 2) for k in range(-4, 5) for t in (-1, 1)] + [(t * w / 2, k * h / 4) for k in (-1, 0, 1) for t in (-1, 1)]]

aman = lambda p, x, y, w, r, m=4: all(dalam(p, q) for q in layar(x, y, w + 2 * m, r))

def muat(p, r=None):
    """layar terbesar yang seluruhnya di dalam panel: (lebar, x, y, putaran)"""
    xs, ys = zip(*p); best = (0, 0, 0, 0)
    for sd in ([r] if r is not None else range(-9, 10, 3)):
        for i in range(2, 19):
            for j in range(2, 19):
                x, y = min(xs) + (max(xs) - min(xs)) * i / 20, min(ys) + (max(ys) - min(ys)) * j / 20
                if not aman(p, x, y, best[0] + 5, sd): continue
                lo, hi = best[0] + 5, W
                while hi - lo > 4: m = (lo + hi) / 2; lo, hi = (m, hi) if aman(p, x, y, m, sd) else (lo, m)
                best = (lo, x, y, sd)
    return best

def utuh(p, r=0, longgar=1.05):
    """panel terlihat lengkap dengan garis miringnya"""
    c, s = math.cos(math.radians(r)), math.sin(math.radians(r)); q = [(x * c - y * s, x * s + y * c) for x, y in p]; xs, ys = zip(*q); X, Y = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    return dict(x=round(X * c + Y * s, 1), y=round(-X * s + Y * c, 1), r=r, lebar=round(max(max(xs) - min(xs), (max(ys) - min(ys)) * RASIO) * longgar, 1), isi=0)

def dekat(p, fx, fy, skala=1, r=None):
    """mendekat ke titik (fx, fy) panel, 0 sampai 1. Kalau layarnya keluar panel, digeser ke arah tempat yang aman"""
    w, X, Y, sd = muat(p, r); w *= skala; xs, ys = zip(*p); x, y = min(xs) + (max(xs) - min(xs)) * fx, min(ys) + (max(ys) - min(ys)) * fy; lo, hi = 0, 1
    if not aman(p, x, y, w, sd):
        while hi - lo > .02: m = (lo + hi) / 2; lo, hi = (lo, m) if aman(p, x + (X - x) * m, y + (Y - y) * m, w, sd) else (m, hi)
        x, y = x + (X - x) * hi, y + (Y - y) * hi
    return dict(x=round(x, 1), y=round(y, 1), r=sd, lebar=round(w, 1), isi=1)

def periksa(p, kunci):
    """kunci dekat berurutan harus tetap di dalam panel di sepanjang jalannya; mengembalikan daftar detik yang keluar"""
    out = []
    for a, b in zip(kunci, kunci[1:]):
        if a['isi'] < 1 or b['isi'] < 1: continue
        for i in range(21):
            u = i / 20; m = lambda s: a[s] + (b[s] - a[s]) * u; w = math.exp(math.log(a['lebar']) + (math.log(b['lebar']) - math.log(a['lebar'])) * u)
            if not aman(p, m('x'), m('y'), w, m('r'), 0): out.append(round(a['t'] + (b['t'] - a['t']) * u, 2))
    return out
