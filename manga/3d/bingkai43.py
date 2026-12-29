"""Bingkai dan potongan gerak panel 3D misi 4.3 -> folder g43 di folder kerja. Pakai: python3 bingkai43.py [nama ...]"""
from adegan43 import *
s_ = Simpan(S + 'g43'); GULING = (-.50, -.25, 0., .25, .50)
def rapat(n, q): s_(n, *q)
def buat(n):
    W, H = uk(n)
    if n == 'padang': s_('padang-langit', besar(bintik(padang(W, H)))); k = ((8, 4, -150), (0, 0, 0), 22); w = jet_kecil('alap', 520, 300, *k, yaw=1.9, y=1.); rapat('padang-jet', w); m = np.zeros((300, 520), bool); f, g_ = w[0][::-1].astype(np.float32) * .6 + np.array((120, 72, 84)) * .4, w[1][::-1] & ~((np.arange(300)[:, None] // 2) % 5 == 0); rapat('padang-pantul', (f.astype(np.uint8), g_))
    elif n == 'riak': [s_(f'riak-{i}', riak(W, H, i / 10)) for i in range(10)]
    elif n == 'titik': s_('titik-langit', titik_jauh(W, H, 0)); [s_(f'titik-air{i}', titik_jauh(W, H, i / 6)) for i in range(1, 6)]; rapat('titik-kapal', jet_kecil('cermin', 360, 200, (0, 3, -62), (0, 0, 0), 27, yaw=.12))
    elif n == 'sama': s_('sama-langit', besar(bintik(sama(W, H)))); [rapat(f'sama-{j}', serupa(j, W, H)) for j in ('cermin', 'alap')]
    elif n == 'hadap': s_('hadap-langit', besar(bintik(hadap(W, H)))); [rapat(f'hadap-{j}', hadap_jet(j, W, H)) for j in ('alap', 'cermin')]
    elif n == 'goyang': s_('goyang-langit', surya_besar(W, H, 0)); [rapat(f'goyang-r{i}', goyang(W, H, r)) for i, r in enumerate(GULING)]
    elif n == 'bawah': s_('bawah-langit', di_bawah(W, H, 0)); [s_(f'bawah-air{i}', di_bawah(W, H, i / 6)) for i in range(1, 6)]; [rapat(f'bawah-r{i}', pantul(W, H, r)) for i, r in enumerate(GULING)]
    elif n == 'marsekal': [s_(f'marsekal-{i}', dari_belakang(W, H, t, .4 * np.sin(t), i * 2)) for i, t in enumerate(rentang(7, 1.))]
    elif n == 'layar': [s_(f'layar-{i}', layar_dekat(W, H, r, i * 3, 1. if i == 0 else 0.)) for i, r in enumerate((*GULING, -.5, -.25))]
    elif n == 'lampu': [s_(f'lampu-{"terang" if i < 4 else "gelap"}{i % 4}', lampu_meja(W, H, rentang(4, 1.)[i % 4], i < 4)) for i in range(8)]
    elif n == 'gagang': [s_(f'gagang-{i}', gagang(W, H, b, g)) for i, (b, g) in enumerate(((1., 0), (1., 1.6), (1., -.9), (.98, .4), (.9, 0), (.8, 0)))]
def rentang(n, w): return [-np.pi / 2 / w + i / (n - 1) * np.pi / w for i in range(n)]
if __name__ == '__main__':
    for n in sys.argv[1:] or LETAK: t0 = time.time(); buat(n); print(n, uk(n), round(time.time() - t0, 1), flush=True)
