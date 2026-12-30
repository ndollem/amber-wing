"""Panel 3D misi 3.4: Kano berlapis damar di tengah harmattan, dan kapal penjaga yang sudah menunggu di atasnya.
Kotanya disusun dari blok pasar yang disetujui (fase6/kano.ts), kapalnya kapal penjaga yang sama dengan di misi 3.4. KERJA3D=... python3 manga/3d/adegan34.py -> manga/fase-3/3.4/kano/*.png"""
from gaya import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../fase-3/3.4/kano'); W, H = 1500, 844; PASIR = ((70, 42, 56), (106, 62, 64), (150, 88, 72), (190, 120, 82), (222, 156, 98), (244, 192, 122))
def kabut(im, u, warna, n=6):
    """kabut bertingkat dengan dither: u = 0 jernih, 1 tertutup"""
    h, w = u.shape; y, x = np.mgrid[0:h, 0:w]; q = np.clip(np.round(u * n + ((x + y) % 2 - .5) * .8), 0, n)[..., None] / n; return (im * (1 - q) + np.array(warna, np.float32) * q).astype(np.uint8)
def kota():
    w, h = W // 2, H // 2; r = np.random.default_rng(5); J = [dict(n='pasar', x=i * 52 + r.uniform(-3, 3), y=0, z=-j * 64 + r.uniform(-4, 4), yaw=float(r.choice([0, np.pi])), tanpaRoda=True) for i in range(-9, 10) for j in range(-1, 11)]; c, b = potret('kano', kam((0, 104, 150), (0, 0, -150), 46, W, H), J, 46, 3000); y, x = np.mgrid[0:h, 0:w].astype(np.float32); cak = 78.
    im = langit(w, h, 0, PASIR, .30, .60, 21, 90); im = kabut(im, np.full((h, w), .45), (196, 128, 86)); d = np.hypot(x - w * .70, y - 44); im = kabut(im, np.clip(1 - (d - 16) / 46, 0, 1) * .55, (250, 214, 150)); im[d < 17] = (255, 236, 190); t = y > cak; tn = desau(h, w, 60, 7, 4) * .6 + desau(h, w, 16, 3, 5) * .4; im[t] = np.array(((132, 78, 54), (168, 102, 62), (204, 134, 72), (232, 168, 92)), np.uint8)[np.clip(tn * 4.2, 0, 3).astype(int)][t]
    g = c * np.array((1.0, .86, .72)); damar = desau(h, w, 44, 13, 8) * .7 + desau(h, w, 12, 5, 9) * .3; l = c.mean(2); m = b & (damar > .52); g[m] = np.stack([np.interp(l, [20, 90, 170, 230], v) for v in ((52, 176, 244, 255), (30, 88, 160, 226), (40, 26, 44, 132))], -1)[m]; im[b] = np.clip(g, 0, 255).astype(np.uint8)[b]
    jauh = np.clip(1 - (y - cak) / (h * .50), 0, 1) ** 1.35; pita = desau(h, w, 150, 16, 12); u = np.clip(np.where(y > cak, jauh * .98, 1 - np.clip((cak - y) / 34, 0, 1)) + (pita - .5) * .34 * (y > cak - 10), 0, 1); im = kabut(im, u, (206, 138, 88)); return besar(bintik(im))
def kapal(i, yaw, jarak, u, gelap):
    """siluet kapal penjaga di balik pasir; u = tebalnya kabut"""
    k = kam((0, -3.2, jarak), (0, 0, 0), 30, 600, 300); c, b = potret(f'pj{i}', k, [dict(n='penjagakecil', x=0, y=0, z=0, yaw=yaw, pitch=.05, tanpaRoda=True)], 30); l = c.mean(2); im = np.stack([np.interp(l, [30, 130, 240], v) for v in ((34, 62, 104), (40, 74, 112), (62, 92, 112))], -1); im = kabut(im, np.full(l.shape, u), (196, 130, 90)); tepi = b & ~np.roll(b, 1, 0); im[tepi] = (255, 206, 138) if u < .4 else (232, 168, 112); g = cv2.dilate(b.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; im[g & ~b] = gelap; return np.dstack([dua(im), dua(g) * 255]).astype(np.uint8)
def debu(benih, ambang, warna, a):
    """selubung pasir yang bisa digeser mendatar tanpa sambungan"""
    w, h = W // 2, H // 2; y, x = np.mgrid[0:h, 0:w].astype(np.float32); r = np.random.default_rng(benih); G = r.random((64, 16)).astype(np.float32); G = np.hstack([G, G[:, :4]]); f = lambda a_, b_: cv2.remap(G, (x / w * a_) % 16, ((y + 12 * np.sin(x / w * 6.283)) / b_) % 60, cv2.INTER_CUBIC); v = f(16, 17) * .6 + f(16, 7) * .4; cek = ((x + y) % 2 - .5) * .12; m = (v + cek > ambang); o = np.zeros((h, w, 4), np.uint8); o[..., :3] = warna; o[..., 3] = m * a; o = dua(o); return np.hstack([o, o])
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); Image.fromarray(kota()).save(f'{OUT}/kota.png', optimize=True)
    for i, q in enumerate(((.35, 5.4, .16, (22, 18, 40)), (-.5, 12, .36, (74, 48, 66)), (.9, 17, .52, (120, 78, 74)))): Image.fromarray(kapal(i, *q)).save(f'{OUT}/kapal{i}.png', optimize=True)
    Image.fromarray(debu(3, .62, (226, 162, 104), 150)).save(f'{OUT}/debu0.png', optimize=True); Image.fromarray(debu(4, .66, (246, 194, 130), 120)).save(f'{OUT}/debu1.png', optimize=True)
