"""Bingkai dan potongan gerak panel 3D misi 4.4 -> folder g44 di folder kerja. Pakai: python3 bingkai44.py [nama ...]"""
from adegan44 import *
s_ = Simpan(S + 'g44')
def rentang(n, w): return [-np.pi / 2 / w + i / (n - 1) * np.pi / w for i in range(n)]
def buat(n):
    W, H = uk(n); w, h = W // 2, H // 2
    if n == 'lembah':
        B = letak_balon(w, h); L = lembah(W, H); gelap = tempel_balon(L, B, 0.); s_('lembah-langit', besar(bintik(gelap))); urut = sorted(range(len(B)), key=lambda i: np.random.default_rng(i + 5).random() + (B[i][2] < 100) * .25); G_ = [urut[:1], urut[1:3], urut[3:6], *np.array_split(urut[6:], 9)]
        pemilik = np.full((h, w), -1); K0 = np.full((h, w, 3), KUNCI, np.uint8)
        for i in sorted(range(len(B)), key=lambda i: -B[i][2]): pemilik[(tempel_balon(K0, [B[i]], 0.) != KUNCI).any(-1)] = i   # balon terdepan di tiap piksel, supaya cahaya tetangga tidak menutupi balon lain
        for j, g in enumerate(G_):   # tiap kelompok menyala: hanya bagian yang berubah
            t = tempel_balon(gelap, [B[i] for i in sorted(g, key=lambda i: -B[i][2])], 1.); m = (np.abs(t.astype(int) - gelap).max(2) > 0) & (np.isin(pemilik, g) | (pemilik < 0)); s_(f'lembah-nyala{j:02d}', besar(bintik(t)), dua(m))
    elif n == 'jalan': [s_(f'jalan-{i}', jalan(W, H, i / 8 * 6.283)) for i in range(8)]
    elif n == 'isi': [s_(f'isi-{i}', mengisi(W, H, t)) for i, t in enumerate(rentang(7, 1.))]
    elif n == 'langit':
        s_('langit-langit', besar(bintik(pagi(W, H)))); [s_(f'langit-{k}', *q) for k, q in (('kiri', balon_dekat(0, W, H, -33, 2, 70)), ('kanan', balon_dekat(2, W, H, 36, -2, 78)), ('pesawat', terbang44('leyla', W, H, 60, yaw=-2.0, roll=.12, pitch=.10)), ('misil', terbang44('misil', W, H, 26, yaw=1.15, pitch=-.06)))]
    elif n == 'kertas': s_('kertas-langit', besar(bintik(langit_kertas(W, H)))); [s_(f'kertas-k{i}{j}', *kertas(i, j / 8)) for i in range(6) for j in range(8)]
    elif n == 'sidang': [s_(f'sidang-{i}', sidang(W, H, t)) for i, t in enumerate(rentang(7, 1.))]
    elif n == 'tongkat': [s_(f'tongkat-{i}', tongkat(W, H, (0, .9, -.7, .5, -1., .3, .8, -.5)[i], i / 8 * 6.283)) for i in range(8)]
if __name__ == '__main__':
    for n in sys.argv[1:] or LETAK: t0 = time.time(); buat(n); print(n, uk(n), round(time.time() - t0, 1), flush=True)
