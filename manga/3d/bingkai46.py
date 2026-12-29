"""Bingkai dan potongan gerak panel 3D misi 4.6 -> folder g46 di folder kerja. Pakai: python3 bingkai46.py [nama ...]"""
from adegan46 import *
s_ = Simpan(S + 'g46')
def rentang(n, w): return [-np.pi / 2 / w + i / (n - 1) * np.pi / w for i in range(n)]
def buat(n):
    W, H = uk(n); w, h = W // 2, H // 2
    if n == 'andes':
        s_('andes-langit', besar(bintik(andes(W, H)))); im, m, c = atap(W, H); s_('andes-atap', im, m)
        for i in range(8): q = asap(w, h, i / 8, c[0], c[1] + 4, 6, 110); s_(f'andes-asap{i}', besar(np.full((h, w, 3), (246, 214, 186), np.uint8)), dua(q))
    elif n == 'lutut': [s_(f'lutut-{i}', lutut(W, H, t)) for i, t in enumerate(rentang(8, 1.))]
    elif n == 'kosong': [s_(f'kosong-{i}', kosong(W, H, i / 8)) for i in range(8)]
    elif n == 'riaksup': [s_(f'riaksup-{i}', riak_sup(W, H, i / 6)) for i in range(6)]
    elif n == 'abusup': [s_(f'abusup-{i}', riak_sup(W, H, i / 12, True)) for i in range(12)]
    elif n == 'jatuh': [s_(f'jatuh-{i:02d}', jatuh(W, H, u)) for i, u in enumerate(np.linspace(0, 1, 16))]
    elif n == 'angkut': s_('angkut-langit', besar(bintik(angkut(W, H)))); s_('angkut-rajawali', *rajawali(W, H))
    elif n == 'sekolah': [s_(f'sekolah-{i}', sekolah(W, H, i / 8 * 3.1416)) for i in range(8)]
    elif n == 'roda': s_('roda-langit', besar(bintik(teras_roda(W, H)))); s_('roda-jet', *mateo_terbang(W, H)); [s_(f'roda-jerami{i}', *jerami_terbang(W, H, i / 8)) for i in range(8)]
    elif n == 'putih': [s_(f'putih-{i:02d}', menjadi_putih(W, H, u)) for i, u in enumerate(np.linspace(0, 1, 16))]
    elif n == 'punggung': [s_(f'punggung-{i}', punggung(W, H, t)) for i, t in enumerate(rentang(7, 1.))]
    elif n == 'suling': [s_(f'suling-{i}', suling(W, H, i / 9)) for i in range(10)]
    elif n == 'malam': s_('malam-langit', lembah_abu(W, H, False, False))
    elif n == 'lembah': s_('lembah-langit', lembah_abu(W, H, True))
if __name__ == '__main__':
    for n in sys.argv[1:] or LETAK: t0 = time.time(); buat(n); print(n, uk(n), round(time.time() - t0, 1), flush=True)
