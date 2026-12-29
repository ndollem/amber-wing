"""Alat bersama: tata letak halaman 3D dan perputaran bingkainya, dipakai render dan gerak.py tiap misi."""
def baris(y0, y1, *lebar, kiri=18, kanan=1518, sela=20, miring=24):
    """satu baris panel bersela miring -> [(poligon, kotak gambar)]; kotak selalu berukuran genap"""
    tot = sum(lebar); x, out = kiri, []; W = kanan - kiri - sela * (len(lebar) - 1)
    for i, l in enumerate(lebar):
        w = W * l / tot; a, b = x, x + w; m0 = miring if i else 0; m1 = miring if i < len(lebar) - 1 else 0; p = [(a + m0, y0), (b + m1, y0), (b - m1, y1), (a - m0, y1)]; X0, X1 = int(a - m0), int(b + m1 + .99); out.append((p, (X0, y0, X1 + (X1 - X0) % 2, y1))); x += w + sela
    return out
def urutan(n, bolak=True): return list(range(n)) + list(range(n - 2, 0, -1)) if bolak else list(range(n))
def nyala(i, urut, laju, lama, mulai=0.):
    """kapan bingkai ke-i terlihat: [(dari, sampai)] sepanjang bidikan"""
    T, t, j = [], mulai, 0
    while t < lama:
        if urut[j % len(urut)] == i: T.append((t, t + 1 / laju))
        t += 1 / laju; j += 1
    return T
