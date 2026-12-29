"""Bingkai dan potongan gerak panel 3D misi 4.5 -> folder g45 di folder kerja. Pakai: python3 bingkai45.py [nama ...]"""
from adegan45 import *
s_ = Simpan(S + 'g45')
def rentang(n, w): return [-np.pi / 2 / w + i / (n - 1) * np.pi / w for i in range(n)]
def buat(n):
    W, H = uk(n); w, h = W // 2, H // 2
    if n == 'gurun': s_('gurun-langit', besar(bintik(gurun(W, H)))); s_('gurun-sorot', besar(bintik(gurun(W, H, 1.))))
    elif n == 'kunci': [s_(f'kunci-{i}', kunci(W, H, u)) for i, u in enumerate((0, .15, .4, .7, .95, 1.))]
    elif n == 'benda': [s_(f'benda-{i}', benda3(W, H, u * u * (3 - 2 * u))) for i, u in enumerate(np.linspace(0, 1, 9))]
    elif n == 'koridor': [s_(f'koridor-{i:02d}', koridor(W, H, i / 14)) for i in range(14)]
    elif n == 'tusuk': [s_(f'tusuk-{i}', tusuk(W, H, g)) for i, g in enumerate((0, .8, -.6, .5, -.9, .3))]
    elif n == 'lapangan': [s_(f'lapangan-{i:02d}', besar(bintik(lapangan(W, H, True, i / 8, i * 14.)[0]))) for i in range(26)]
    elif n == 'hanggar': s_('hanggar-langit', hanggar(W, H))
    elif n == 'celah': s_('celah-langit', besar(bintik(celah(W, H)))); [s_(f'celah-{q}', *jet45(q, W, H, 60 if q == 'pipit' else 115, yaw=.9 if q == 'pipit' else y, roll=r)) for q, y, r in (('pipit', 0, .2), ('zainab', -2.3, -.5), ('cole', -2.2, -.45), ('mateo', -2.35, -.5))]
    elif n == 'pantai': [s_(f'pantai-{i}', pantai(W, H, t)) for i, t in enumerate(rentang(7, 1.))]
    elif n == 'isitas': [s_(f'isitas-{i}', isi_tas(W, H, t)) for i, t in enumerate(rentang(6, 1.))]
    elif n == 'samudra': [s_(f'samudra-{i}', samudra(W, H, i / 10)) for i in range(10)]
    else: [s_(f'{n}-{i}', sel(W, H, t)) for i, t in enumerate(rentang(7, 1.))]
if __name__ == '__main__':
    for n in sys.argv[1:] or LETAK: t0 = time.time(); buat(n); print(n, uk(n), round(time.time() - t0, 1), flush=True)
