#!/usr/bin/env python3
"""Lembar acuan kapal mereka yang kecil, dirender dari model game (`seed()` di src/story/m21/view.ts, sama dengan "Kapal mereka" di Hanggar).
Pakai: python3 manga/acuan/laguna/kapal.py -> kapal-segitiga.png (lima sudut) dan kapal-armada.png (susunan armada dari bawah, semua menghadap ke kiri).
Kapal raksasa di misi 2.1 bentuknya lain (daun panjang, manga/desain/laras-kapal.png) dan tidak memakai lembar ini."""
import os
import cv2, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); NAVY = (20, 26, 58); NADA = np.array([(24, 66, 90), (34, 92, 112), (52, 124, 138), (92, 166, 166), (170, 214, 200)], np.uint8); KERTAS = (255, 246, 230)
def model(n=150, m=90):
    """titik dan normal kapal; hidungnya di -z, sayapnya di x, atasnya di y"""
    u, v = np.meshgrid(np.linspace(0, 2 * np.pi, n), np.linspace(0, np.pi, m)); x, y, z = -np.cos(u) * np.sin(v), np.cos(v), np.sin(u) * np.sin(v); k = (z + 1) / 2; lebar = .28 + 1.5 * np.sin(np.pi * np.minimum(1, k * 1.08)).clip(0) ** 1.6
    y = y * .3 * (1.15 - .55 * k) * (1 - .35 * np.abs(x)); x = x * lebar; y = y + .2 * x * x - .12 * k; z = z * 1.35 + .42 * np.abs(x) ** 1.4; return np.stack([x, y, z], -1)
P = model()
def putar(p, yaw, pitch, roll=0.):
    a, b, c = np.radians((yaw, pitch, roll)); Ry = np.array([(np.cos(a), 0, np.sin(a)), (0, 1, 0), (-np.sin(a), 0, np.cos(a))]); Rx = np.array([(1, 0, 0), (0, np.cos(b), -np.sin(b)), (0, np.sin(b), np.cos(b))]); Rz = np.array([(np.cos(c), -np.sin(c), 0), (np.sin(c), np.cos(c), 0), (0, 0, 1)]); return p @ (Rx @ Ry @ Rz).T
def gambar(a, q, layar, terang=(-.35, .75, .55)):
    """satu kapal: q = titik di ruang kamera (z makin besar makin dekat), layar = fungsi titik ke pixel. Empat nada dan garis luar"""
    s = layar(q); c = (q[:-1, :-1] + q[1:, 1:] + q[1:, :-1] + q[:-1, 1:]) / 4; n = np.cross(q[1:, 1:] - q[:-1, :-1], q[1:, :-1] - q[:-1, 1:]); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9); tengah = q.reshape(-1, 3).mean(0); n *= np.sign(((c - tengah) * n).sum()); L = np.array(terang) / np.linalg.norm(terang); d = (n * L).sum(-1); tepi = 1 - np.abs(n[..., 2]); t = np.digitize(d + .35 * tepi, (-.45, .1, .62, 1.02)); m = np.zeros(a.shape[:2], np.uint8); w = np.zeros_like(a)
    for i in np.argsort(c[..., 2].ravel()): y, x = divmod(i, c.shape[1]); f = np.round(np.array([s[y, x], s[y, x + 1], s[y + 1, x + 1], s[y + 1, x]])).astype(np.int32); cv2.fillPoly(w, [f], tuple(map(int, NADA[t[y, x]]))); cv2.fillPoly(m, [f], 1)
    m = m > 0; g = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; a[g] = NAVY; a[m] = w[m]; return m
def lembar():
    a = np.full((440, 720, 3), KERTAS, np.uint8)
    for (x, y), k, r in (((110, 118), 58, (90, 90, 0)), ((335, 55), 58, (90, 0, 0)), ((580, 45), 58, (180, 0, 0)), ((340, 185), 60, (90, -28, 0)), ((580, 180), 60, (60, -34, 0)), ((120, 335), 60, (90, -52, 0)), ((440, 345), 60, (112, -30, 0))): gambar(a, putar(P, *r), lambda q: np.stack([x + q[..., 0] * k, y - q[..., 1] * k], -1))
    return a
def armada():
    """dari permukaan laguna, menengadah: kapal berlapis-lapis, hidungnya semua ke kiri"""
    a = np.zeros((270, 768, 3), np.uint8); a[:] = (248, 190, 124); a[236:] = (38, 104, 120); r = np.random.default_rng(7); K = []
    for z, n, tinggi in ((62, 15, 9.5), (44, 12, 9), (30, 9, 8.2), (20, 6, 7.4), (12.5, 3, 6.6), (7.6, 2, 5.0)):
        for i in range(n): lebar = z * .95; K.append((z * (1 + .1 * r.uniform(-1, 1)), -lebar + 2 * lebar * (i + .5 + .25 * r.uniform(-1, 1)) / n, tinggi * (.62 + .5 * ((i * 2 + 1) % 3) / 2)))
    for z, x, y in sorted(K, reverse=True):
        q = putar(P * 1.5, 90, -38) + (x, y - 1.2, 0); q = q + (0, 0, -z); gambar(a, q, lambda q: np.stack([384 + q[..., 0] / -q[..., 2] * 420, 236 - q[..., 1] / -q[..., 2] * 420], -1))
    return a
if __name__ == '__main__':
    for n, f in (('segitiga', lembar), ('armada', armada)): b = f(); Image.fromarray(b.repeat(2, 0).repeat(2, 1)).save(f'{D}/kapal-{n}.png')
