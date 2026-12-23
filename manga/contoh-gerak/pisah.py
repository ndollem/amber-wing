#!/usr/bin/env python3
"""Pisahkan panel foto (1.1 gambar 1 panel 1) menjadi lapisan untuk contoh gerak. Hanya contoh teknik: hasil akhirnya memakai lapisan dari CX."""
import os, random
from PIL import Image, ImageChops, ImageDraw, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); random.seed(5)
im = Image.open(f'{D}/../fase-1/1.1/lembar-1.png').convert('RGB').crop((20, 20, 520, 330)); W, H = im.size; px = im.load()
def poli(*p):  # titik dibaca dari pembesaran 3x
    m = Image.new('L', (W * 3, H * 3)); ImageDraw.Draw(m).polygon(p, fill=255); return m.resize((W, H), Image.NEAREST)
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
kali, buang = ImageChops.multiply, lambda a, b: ImageChops.multiply(a, ImageChops.invert(b))
panel = poli((33, 33), (1282, 33), (1465, 893), (33, 855))
foto = poli((402, 172), (418, 160), (500, 148), (628, 126), (645, 140), (662, 112), (740, 98), (835, 98), (850, 82), (1005, 55), (1026, 68), (1034, 100), (1030, 128), (1048, 190), (1072, 285), (1078, 360), (1100, 425), (1100, 470), (1112, 742), (1000, 758), (800, 800), (630, 826), (535, 856), (512, 800), (505, 740), (450, 500), (436, 340), (420, 275), (405, 210))
jempol = [poli((455, 478), (485, 456), (522, 447), (562, 455), (598, 483), (616, 522), (614, 584), (598, 642), (568, 694), (532, 738), (508, 762), (503, 800), (470, 832), (440, 868), (28, 866), (28, 770), (90, 728), (150, 700), (250, 680), (298, 664), (346, 610), (383, 578), (420, 520)),
          poli((971, 545), (968, 508), (988, 472), (1030, 448), (1082, 448), (1122, 468), (1162, 503), (1212, 543), (1272, 578), (1312, 628), (1372, 663), (1424, 688), (1475, 900), (1202, 890), (1178, 832), (1132, 742), (1118, 730), (1066, 702), (1008, 654), (982, 602))]
depan = ImageChops.lighter(*jempol); foto = buang(foto, depan)
# jari belakang: semua yang bukan tanah di luar foto dan jempol
kasar = ImageChops.lighter(poli((28, 575), (100, 505), (185, 395), (330, 325), (445, 295), (470, 500), (520, 760), (640, 815), (770, 800), (770, 880), (28, 870)), poli((1060, 290), (1180, 305), (1370, 390), (1390, 480), (1480, 900), (905, 880), (905, 770), (1110, 730), (1090, 470)))
jari = Image.new('L', (W, H)); q = jari.load(); k = kasar.load()
for y in range(H):
    for x in range(W):
        c = px[x, y]
        if k[x, y] and (lum(c) < 62 or c[0] > c[2] + 8): q[x, y] = 255
# lubang kecil di dalam sarung tangan ikut jari; tanah sungguhan selalu tersambung ke bagian atas panel
luar = Image.new('L', (W, H), 255); ImageDraw.Draw(luar).bitmap((0, 0), ImageChops.invert(kasar), fill=128); l = luar.load()
for y in range(H):
    for x in range(W):
        l[x, y] = 0 if q[x, y] else 1 if k[x, y] else 2
antre = [(x, y) for y in range(1, H - 1) for x in range(1, W - 1) if l[x, y] == 1 and 2 in (l[x + 1, y], l[x - 1, y], l[x, y + 1], l[x, y - 1]) and not foto.getpixel((x, y)) and not depan.getpixel((x, y)) and (y < 200 or y > 262)]
while antre:
    x, y = antre.pop()
    if l[x, y] != 1: continue
    l[x, y] = 3; antre += [(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 < x + i < W - 1 and 0 < y + j < H - 1]
for y in range(H):
    for x in range(W):
        if l[x, y] == 1: q[x, y] = 255
jari = buang(kali(jari.filter(ImageFilter.MedianFilter(3)), panel), ImageChops.lighter(foto, depan))
daun = [poli((98, 55), (118, 48), (140, 80), (170, 88), (225, 78), (298, 98), (275, 125), (330, 165), (366, 198), (300, 208), (255, 200), (240, 218), (180, 188), (150, 160), (133, 105)), poli((1150, 190), (1200, 165), (1235, 128), (1300, 122), (1312, 214), (1270, 218), (1230, 200))]
def tumbuh(isi, topeng, langkah):
    """lanjutkan warna tepi lapisan ke bawah lapisan di depannya, supaya tidak ada lubang saat bergeser"""
    a, m = isi.copy(), topeng.copy()
    for _ in range(langkah):
        p, t = a.load(), m.load(); baru = []
        for y in range(H):
            for x in range(W):
                if not t[x, y]:
                    n = [(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + i < W and 0 <= y + j < H and t[x + i, y + j]]
                    if n: baru.append((x, y, p[random.choice(n)]))
        if not baru: break
        for x, y, c in baru: p[x, y] = c; t[x, y] = 255
    return a, m
def simpan(nama, isi, m): o = isi.convert('RGBA'); o.putalpha(m); o.save(f'{D}/lapisan/{nama}.png')
# tanah: lubangnya diisi potongan mendatar dari tanah yang terlihat
semua = depan
for m in (foto, jari, *[d.filter(ImageFilter.MaxFilter(7)) for d in daun]): semua = ImageChops.lighter(semua, m)
bersih = buang(poli((36, 38), (1275, 38), (1458, 888), (36, 850)), semua.filter(ImageFilter.MaxFilter(5))); tanah = im.copy(); t = tanah.load(); b = bersih.load()
petak = [(100, 13, 78, 24), (14, 74, 86, 26), (352, 13, 66, 24), (358, 74, 62, 22), (150, 14, 48, 22)]  # bagian tanah yang bersih
for y0 in range(0, H, 16):
    x0 = -random.randrange(40)
    while x0 < W:
        a, c, w, h = random.choice(petak); balik = random.random() < .5
        for y in range(h):
            for x in range(w):
                X, Y = x0 + x, y0 + y
                tepi = min(x, w - 1 - x, y, h - 1 - y)
                if 0 <= X < W and 0 <= Y < H and not b[X, Y] and (tepi > 5 or random.random() < (tepi + 1) / 7): t[X, Y] = px[a + (w - 1 - x if balik else x), c + y]
        x0 += w - 14
tanah.save(f'{D}/lapisan/tanah.png')
a, m = tumbuh(im, jari, 12); simpan('jari', a, kali(m, ImageChops.lighter(jari, ImageChops.lighter(foto, depan)))); a, m = tumbuh(im, foto, 12); simpan('foto', a, kali(m, ImageChops.lighter(foto, depan.filter(ImageFilter.MaxFilter(3)))))
for n, j in zip(('kiri', 'kanan'), jempol): simpan(f'jempol-{n}', im, kali(j, panel))
o = im.convert('RGBA'); o.putalpha(daun[0]); o = o.crop(daun[0].getbbox()); w = o.convert('RGB').quantize(7).convert('RGBA'); w.putalpha(o.getchannel('A').point(lambda v: 255 * (v > 127))); w.save(f'{D}/lapisan/daun.png')
