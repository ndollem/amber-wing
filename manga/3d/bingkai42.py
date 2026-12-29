"""Bingkai dan potongan gerak panel 3D misi 4.2 -> folder g42 di folder kerja. Pakai: python3 bingkai42.py [nama ...]"""
from adegan42b import *; from adegan42b import _f; from susun3d import baris
G_ = S + 'g42/'; os.makedirs(G_, exist_ok=True)
A_, B_, C_ = (16, 456), (478, 1004), None
LETAK = dict(zip(('gua',), baris(16, 456, 1))) | dict(zip(('pos', 'hutan'), baris(478, 1004, 1, 1.06))) | dict(zip(('kosong', 'roti'), baris(16, 500, 1.25, 1))) | dict(zip(('ranjang', 'helm'), baris(520, 1004, 1.5, 1))) | dict(zip(('pulang',), baris(16, 456, 1))) | dict(zip(('kursi', 'sepatu'), baris(478, 1004, 1.5, 1)))
uk = lambda n: (LETAK[n][1][2] - LETAK[n][1][0], LETAK[n][1][3] - LETAK[n][1][1])
def simpan_(n, im, m=None): Image.fromarray(im if m is None else np.dstack([im, m.astype(np.uint8) * 255])).save(f'{G_}{n}.png')
KUNCI = np.array((255, 0, 255), np.uint8)
def awan_lepas(w, h, *isi):
    im = np.full((h, w, 3), KUNCI, np.uint8); [kumulus(im, *a, **o) for a, o in isi]; m = (im != KUNCI).any(-1); return besar(bintik(im)), np.repeat(np.repeat(m, 2, 0), 2, 1)
def rentang(n, w): return [-np.pi / 2 / w + i / (n - 1) * np.pi / w for i in range(n)]
def buat(n):
    W, H = uk(n); w, h = W // 2, H // 2
    if n == 'gua': [simpan_(f'gua-{i}', gambar_gua(W, H, i * .055)) for i in range(8)]
    elif n in ('pos', 'kosong'):
        atas = n == 'kosong'; q = 60; im = langit(w + q, h, 0, FAJAR, .75 if atas else .9, .56); sh = .45 if atas else 0
        simpan_(n + '-langit', besar(bintik(im))); g = lambda a, b, y, t, s, N, p: ((a * w, b * w, h * y, h * t, s, N), dict(besar_=.8, puncak=p))
        simpan_(n + '-gelap', *awan_lepas(w + q, h, g(-.10, .66, .92 - sh * .7, .86 - sh * .35, 11, GELAPAN, [(.30, .9), (.62, 1.)]), g(.46, 1.32, .92 - sh * .7, .74 - sh * .3, 12, GELAPAN, [(.40, .8), (.72, 1.)]))); simpan_(n + '-terang', *awan_lepas(w + q, h, g(-.15, .52, 1.0 - sh, .30, 13, PUTIHAN, [(.3, 1.), (.75, .6)]), g(.40, .85, 1.0 - sh, .16, 15, PUTIHAN, [(.5, 1.)]), g(.62, 1.36, 1.02 - sh, .32, 14, PUTIHAN, [(.35, .7), (.7, 1.)])))
        m, ke, sd, _ = KT['atas' if atas else 'luar']; k = kam(m, ke, sd, W, H, 0, 900); gambar_tebing(W, H, -9., atas); im, o, ft = _f[W, H, atas]; hs, mk = tebing_basah(im, o, 0.), (o[..., 0] >= 0); mk |= (np.abs(im.astype(int) - NAVY).sum(-1) < 9) & (cv2.dilate(mk.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0); hs = tempel(hs, ft, (.86, .72, .78), (8, 4, 14), (255, 206, 140), (-1, 1)); mk |= cv2.dilate(ft[1].astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))) > 0; b2 = lambda a: np.repeat(np.repeat(a, 2, 0), 2, 1); simpan_(n + '-tebing', besar(bintik(hs)), b2(mk))
        if atas: X, Z = o[..., 5], o[..., 7]; y, x = np.mgrid[0:h, 0:w]; [simpan_(f'{n}-bayang{i}', np.full((H, W, 3), (34, 18, 44), np.uint8), b2((o[..., 0] >= 0) & ((x + y) % 2 == 0) & (X + Z * .3 < -46 + 22 * i))) for i in range(5)]
        f = [g(-.2, .36, 1.14, .30, 21, PUTIHAN, [(.2, 1.), (.7, .5)]), g(.72, 1.35, 1.14, .34, 22, PUTIHAN, [(.7, 1.)])] if atas else [g(-.2, .44, 1.18, .30, 23, PUTIHAN, [(.25, 1.), (.8, .6)]), g(.5, 1.35, 1.20, .30, 24, PUTIHAN, [(.65, 1.)])]; simpan_(n + '-depan', *awan_lepas(w + q, h, *f))
    elif n == 'hutan': [simpan_(f'hutan-{i}', gambar_hutan(W, H, i * .12)) for i in range(8)]
    elif n == 'pulang':
        simpan_('pulang-langit', besar(bintik(langit(w + 90, h, 0, AMBER, 1., .56, 12, 80)))); k = kam((8, 4, 84), (4, 9, 0), 26, W, H, 0)
        for i, (nm, x, y, z) in enumerate((('walet', -24, 7, 4), ('zainab', -10, 13, -6), ('cole', -11, 0, 6), ('hana', 8, 18, -18), ('mateo', 7, 3.4, -8))): f = potret('pulang', k, [dict(n=nm, x=x, y=y, z=z, yaw=.62, pitch=.05, roll=.04 * (-1) ** i, tanpaRoda=True)], 26); im = tempel(np.full((h, w, 3), KUNCI, np.uint8), f, (.82, .70, .80), (8, 2, 16), (255, 220, 160), (-1, 1)); simpan_(f'pulang-{nm}', besar(bintik(im)), np.repeat(np.repeat((im != KUNCI).any(-1), 2, 0), 2, 1))
    else:
        f, N, t = dict(roti=(gambar_roti, 6, rentang(6, 2.2)), ranjang=(gambar_ranjang, 8, rentang(8, 1.9)), helm=(gambar_helm, 6, rentang(6, 1.1)), kursi=(gambar_kursi, 7, rentang(7, 1.7)), sepatu=(gambar_sepatu, 6, [i / 5 * np.pi / 3.2 for i in range(6)]))[n]; [simpan_(f'{n}-{i}', f(W, H, t[i])) for i in range(N)]
if __name__ == '__main__':
    for n in sys.argv[1:] or LETAK: t0 = time.time(); buat(n); print(n, uk(n), round(time.time() - t0, 1), flush=True)
