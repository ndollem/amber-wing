"""Mesin cara campuran: halaman panel 3D + halaman CX menjadi gerak-buka.json dan gerak-tutup.json. Tiap misi hanya menulis letak, urutan, dan geraknya.
Pakai di gerak.py: C = Campur(__file__, letak, kode, hal3, susun3, {'D': 'dekat-1'}); a = C.waktu(BUKA, akhir, 'pembuka'); C.tulis(H)"""
import glob, importlib.util, json, os, sys
DI = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [f'{DI}/../gerak', f'{DI}/..', f'{DI}/../fase-4', f'{DI}/../../tools']
from bidikan import *
from susun3d import *
from utuh import *
from PIL import ImageDraw, ImageFont
G3 = sys.argv[1] if len(sys.argv) > 1 else ''
def halaman_baris(*b):
    """[(y0, y1, (nama, lebar), ...)] -> letak tiap panel"""
    out = {}
    for y0, y1, *n in b: out |= dict(zip([q[0] for q in n], baris(y0, y1, *[q[1] for q in n])))
    return out
TIRAI = lambda T_, a=1.1, b=.1: dict(gelapSemua=[dict(t=0, a=0), dict(t=round(T_ - a, 2), a=0), dict(t=round(T_ - b, 2), a=1)])
def teruskan(urut, W):
    """kalimat yang masih diucapkan saat panel berganti: subtitelnya ikut ke panel berikutnya"""
    out = []
    for u in urut: sisa = [q for q in W if q['mulai'] < u[1] - .1 and q['selesai'] > u[1] + .35 and all(s[1] != q['id'] for s in u[6])]; out.append((*u[:6], [*[(u[1], q['id'], q['en']) for q in sisa], *u[6]], *u[7:]))
    return out
ZONA = {}
def zona(k, L, kotak):
    """lapisan z: salinan latar di sekitar gerak badannya, tepinya di tempat yang tidak bergerak"""
    if k not in ZONA: return kotak
    x0, y0, x1, y1 = kotak['latar']; a = np.zeros((*UK, 3), np.uint8); a[y0:y1, x0:x1] = np.array(Image.open(f'{L}/{k}-L-latar.png').convert('RGB'))[:y1 - y0, :x1 - x0]; pn = np.zeros(UK, bool); pn[y0:y1, x0:x1] = np.array(Image.open(f'{L}/{k}-L-latar.png').convert('RGBA'))[..., 3][:y1 - y0, :x1 - x0] > 0
    for i, q in enumerate(ZONA[k]): m = np.zeros(UK, bool); [m.__ior__(lp.gemuk(lp.poli(UK, p), 24)) for p in q]; kotak[f'z{i + 1}'] = simpan(L, f'{k}-L-z{i + 1}', a, m & pn)
    return kotak
class Campur:
    def __init__(s, berkas, letak, kode, hal3, susun3, dekat, bentuk=None, lain=None, luar=None):
        s.D = os.path.dirname(os.path.abspath(berkas)); s.misi = os.path.basename(s.D); s.L, s.letak, s.kode, s.hal3, s.susun3, s.dekat = f'{s.D}/lapisan', letak, kode, hal3, susun3, dekat; s.KE = {k: h for h, v in hal3.items() for k in v}; s.BENTUK = {k: dalam(letak[n][0], 4) for k, n in kode.items()}; s.JUDUL, s.A, s.bagian, s.LAIN = {}, {}, [], {k: dict(latar=s.tiga, sendiri=True) for k in kode}
        if not dekat: s.BENTUK |= bentuk or {}; s.luar = {h: f for h, f, _ in luar or []}; s.KE |= {k: h for h, _, ks in luar or [] for k in ks}; s.LAIN |= {k: dict(latar=f, sendiri=True) for k, f in (lain or {}).items()}; return
        q_ = importlib.util.spec_from_file_location('hal', f'{s.D}/halaman.py'); hm = importlib.util.module_from_spec(q_); q_.loader.exec_module(hm)
        for huruf, h in dekat.items():
            for i, p in enumerate(hm.HAL[h]['panel']): q = p[0]; k = f'{huruf}{i + 1}'; s.BENTUK[k] = lp.elips(q['bulat'][0] * 15.36, q['bulat'][1] * 10.24, q['bulat'][2] * 15.36, q['bulat'][2] * 15.36) if isinstance(q, dict) else dalam([(x * 15.36, y * 10.24) for x, y in q]); s.JUDUL[k] = p[1].split('\n')[-1]; s.KE[k] = h
        s.luar = {h: f for h, f, _ in luar or []}; s.KE |= {k: h for h, _, ks in luar or [] for k in ks}   # halaman CX bersama: (nama, berkas, kode panelnya)
        s.BENTUK |= bentuk or {}; s.LAIN |= {k: dict(latar=f, sendiri=True) for k, f in (lain or {}).items()}   # garis panel CX yang sebenarnya, dan potongannya
    def baris_vo(s, n): f = f'{s.D}/vo/waktu-baris-dasar.json'; return json.load(open(f if os.path.exists(f) and not getattr(s, 'sisip', False) else f'{s.D}/vo/waktu-baris.json'))[n]['baris']   # -dasar = sebelum bagian sisipan (manga/sisip.py)
    def waktu(s, isi, akhir, n, nama):
        W = s.baris_vo(n); a = Alat(isi, akhir, W, f'{s.D}/vo/{n}.mp3'); a.urut = teruskan(a.urut, W); a.urut[-1] = (*a.urut[-1], TIRAI(a.lama[a.urut[-1][0]])); s.A |= a.lama; s.bagian.append((nama, a.urut, n)); s.alat = getattr(s, 'alat', {}) | {n: a}; return a
    def halaman_(s):
        os.makedirs(s.L, exist_ok=True)
        for h, ks in s.hal3.items():
            a = np.full((1024, 1536, 3), (255, 246, 230), np.uint8)
            for k in ks:
                n = s.kode[k]; x0, y0, x1, y1 = s.letak[n][1]; m = lp.poli(UK, s.BENTUK[k]); q = np.zeros_like(a)
                if n in s.susun3: im = s.tumpuk(n)
                else: im = np.array(Image.open(sorted(glob.glob(f'{G3}/{n}-*.png'))[0]).convert('RGB'))
                q[y0:y1, x0:x1] = im; g = lp.gemuk(m, 5) & ~m; a[m] = q[m]; a[g] = (16, 14, 44)
            Image.fromarray(a).save(f'{s.L}/halaman-{h}.png'); Image.fromarray(a).save(f'{s.D}/halaman-{h}.png')
        for h, b in s.luar.items(): Image.open(b).convert('RGB').save(f'{s.L}/halaman-{h}.png')
        f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
        for huruf, h in s.dekat.items():
            ada = [q for q in (f'{s.D}/halaman-{h}-gabungan.png', f'{s.D}/halaman-{h}.png') if os.path.exists(q)]
            if ada: Image.open(ada[0]).convert('RGB').save(f'{s.L}/halaman-{h}.png'); continue
            im = Image.new('RGB', (1536, 1024), (255, 246, 230)); d = ImageDraw.Draw(im)
            for k in [k for k in s.BENTUK if k[0] == huruf]:
                d.polygon([tuple(p) for p in s.BENTUK[k]], fill=(58, 40, 72), outline=(16, 14, 44)); xs, ys = zip(*s.BENTUK[k]); kt_, br = s.JUDUL[k].split(), ['']
                for w in ['menunggu', 'CX:'] + kt_: br = br[:-1] + [f'{br[-1]} {w}'.strip()] if d.textlength(f'{br[-1]} {w}', font=f) < (max(xs) - min(xs)) * .62 else br + [w]
                for i, t in enumerate(br): d.text(((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2 + (i - len(br) / 2) * 26), t, font=f, fill=(255, 214, 150), anchor='mm')
            im.save(f'{s.L}/halaman-{h}.png')
    def tumpuk(s, n):
        w, h = s.letak[n][1][2] - s.letak[n][1][0], s.letak[n][1][3] - s.letak[n][1][1]; o = Image.new('RGBA', (w, h))
        for q in [q for q in s.susun3[n] if q[0] != '+']: im = Image.open(f'{G3}/{n}-{q}.png').convert('RGBA'); g = (im.width - w) // 2; o.alpha_composite(im.crop((g, 0, g + w, h)))
        return np.array(o.convert('RGB'))
    def tiga(s, k, L, asli, panel, tepi):
        """lapisan panel 3D: bingkai penuh, atau potongan yang bergerak sendiri"""
        n = s.kode[k]; x0, y0, x1, y1 = s.letak[n][1]; out = {}
        if n in s.susun3:
            for i, q in enumerate(q.lstrip('+') for q in s.susun3[n]):
                im = Image.open(f'{G3}/{n}-{q}.png'); g = (im.width - (x1 - x0)) // 2; kx = (0, 0, im.width, im.height) if i == 0 else im.convert('RGBA').getchannel('A').getbbox() or (0, 0, 2, 2); im.crop(kx).save(f'{L}/{k}-L-{"latar" if i == 0 else q}.png', optimize=True); out['latar' if i == 0 else q] = (x0 - g + kx[0], y0 + kx[1], x0 - g + kx[2], y0 + kx[3])
            return out
        B0 = None
        for i, f in enumerate(sorted(glob.glob(f'{G3}/{n}-*.png'))):   # bingkai berikutnya hanya menyimpan daerah yang berubah
            a = np.array(Image.open(f).convert('RGB'))
            if i == 0: B0 = a; Image.fromarray(a).save(f'{L}/{k}-L-latar.png', optimize=True); out['latar'] = (x0, y0, x1, y1); continue
            m = np.abs(a.astype(int) - B0).max(2) > 0
            if not m.any(): m[:2, :2] = True
            ys, xs = np.nonzero(m); r = (xs.min() // 2 * 2, ys.min() // 2 * 2, xs.max() + 1, ys.max() + 1); q = np.dstack([a, (m * 255).astype(np.uint8)])[r[1]:r[3], r[0]:r[2]]; q[q[..., 3] == 0] = 0; Image.fromarray(q).save(f'{L}/{k}-L-b{i}.png', optimize=True); out[f'b{i}'] = (x0 + int(r[0]), y0 + int(r[1]), x0 + int(r[2]), y0 + int(r[3]))
        return out
    def bingkai(s, k, laju, bolak=True):
        """bingkai 0 selalu di bawah; bingkai lain dinyalakan bergantian"""
        n = len(glob.glob(f'{G3}/{s.kode[k[:2]]}-*.png')) if G3 else len(glob.glob(f'{s.L}/{k[:2]}-L-b*.png')) + 1; out = [Lt(mundur=S0)]; lama = s.A[k]
        for i in range(1, n):
            K = [(0, dict(a=0))]
            for t0, t1 in nyala(i, urutan(n, bolak), laju, lama): K += [(round(t0 - .002, 3), dict(a=0, lengkung='lurus')), (round(t0, 3), dict(a=1, lengkung='lurus')), (round(t1 + .008, 3), dict(a=1, lengkung='lurus')), (round(t1 + .01, 3), dict(a=0, lengkung='lurus'))]
            if len(K) > 1: out.append(Lp(f'b{i}', 0, kunci=kt(*K)))
        return out
    def sekali(s, k, laju, t0=0.):
        """bingkai diputar satu kali mulai t0, lalu berhenti di bingkai terakhir"""
        n = len(glob.glob(f'{G3}/{s.kode[k[:2]]}-*.png')) if G3 else len(glob.glob(f'{s.L}/{k[:2]}-L-b*.png')) + 1; out = [Lt(mundur=S0)]
        for i in range(1, n):
            a, z = round(t0 + i / laju, 3), round(t0 + (i + 1) / laju + .01, 3) if i < n - 1 else 999
            if a < s.A[k]: out.append(Lp(f'b{i}', 0, kunci=kt((0, dict(a=int(a <= 0))), *([(round(a - .002, 3), dict(a=0, lengkung='lurus')), (a, dict(a=1, lengkung='lurus'))] if a > 0 else []), *([(z, dict(a=1, lengkung='lurus')), (round(z + .002, 3), dict(a=0, lengkung='lurus'))] if z < 900 else []))))
        return out
    def geser(s, k, x0, x1, y=0.): return kt((0, dict(x=x0, y=0)), (s.A[k], dict(x=x1, y=y, lengkung='lurus')))
    def bagi(s, H):
        """satu lapisan hanya memuat dua gerak badan: sisanya pindah ke lapisan z1, z2, ... dari gambar yang sama"""
        out = {}; ZONA.clear()
        for k, isi in H.items():
            nm, o = isi[0]; q = o.get('badan') or []
            if nm == 'latar' and len(q) > 2: g = [q[i:i + 2] for i in range(0, len(q), 2)]; ZONA[k[:2]] = [[b[0] for b in x] for x in g[1:]]; isi = [(nm, {**o, 'badan': g[0]}), *[Lp(f'z{i + 1}', 0, badan=x) for i, x in enumerate(g[1:])], *isi[1:]]
            out[k] = isi
        return out
    def tulis(s, H):
        H = s.bagi({k: [bd()] for k in s.A} | H); s.halaman_(); [os.remove(f'{s.L}/{k}.json') for k in s.BENTUK if os.path.exists(f'{s.L}/{k}.json')]
        for nama, urut, mp3 in s.bagian:
            out = sorted((x for h in dict.fromkeys(s.KE.values()) if (u := [x for x in urut if s.KE[x[0][:2]] == h]) for x in susun(f'halaman-{h}', u, s.L, s.BENTUK, {}, s.LAIN, H)), key=lambda x: x['mulai'])
            for x in out: x['halaman'].pop('keluar', None)
            for p, q in zip(out, out[1:]): assert abs(p['selesai'] - q['mulai']) < .01, (p['kode'], q['kode'])
            open(getattr(s, 'keluar', f'{s.D}/gerak-{nama}.json'), 'w').write('{"suara":"' + os.path.relpath(s.D, f'{DI}/../..') + '/vo/' + mp3 + '.mp3","panel":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, default=float) for x in out) + '\n]}\n'); print(nama, len(out), 'panel sampai', out[-1]['selesai'], 'detik')
