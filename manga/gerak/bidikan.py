"""Alat bersama untuk gerak.py misi 3.5 dan seterusnya: susunan waktu, mulut, benda jatuh, dan potongan kotak. Pakai: from bidikan import *, lalu A = Alat(ISI, akhir, W, suara) untuk tiap cutscene"""
from bantu import *
from shapely.geometry import Polygon
NAVY = (22, 20, 46); PT, MJ, DM = ('potong', 0), [(0, J), (1, 1.0)], [(0, 1.0), (1, J)]; S0, d0 = (1.0, 1.0), dict(r=0); UAP = tiup(5, 1, -.35, .45, kibar=.6, panjang=60, tempo=.7); LAUTAN = dict(kuat=.9, panjang=70, tempo=.35)
dalam = lambda q, n=5: [(round(x, 1), round(y, 1)) for x, y in Polygon(q).buffer(-n, join_style=2).exterior.coords[:-1]]
def kotak_(x0, y0, x1, y1): m = np.zeros(UK, bool); m[y0:y1, x0:x1] = True; return m
def med(a, x0, y0, x1, y1): return tuple(int(v) for v in np.median(a[y0:y1, x0:x1].reshape(-1, 3), 0))
def petak(q, s, x0, y0): return [(x / s + x0, y / s + y0) for x, y in q]
bd = lambda *k, **o: Lt(mundur=S0, badan=list(k), **o) if k else Lt(mundur=S0, **o)
def utuh(k, L, asli, panel, tepi): return dasar(k, L, asli, panel)
def tampil(n, t0, t1=99, **o): return Lp(n, 0, kunci=kt((0, dict(a=int(t0 <= 0))), *([(round(t0 - .01, 3), dict(a=0, lengkung='lurus')), (round(t0, 3), dict(a=1, lengkung='lurus'))] if t0 > 0 else []), *([(round(t1 - .01, 3), dict(a=1, lengkung='lurus')), (round(t1, 3), dict(a=0, lengkung='lurus'))] if t1 < 90 else [])), **o)
def isi_jauh(asli, m, contoh, s=10, blok=1): return isi_bintik(asli, m, contoh, s, contoh, benih=blok)
def buat_bibir(Kuas):
    def bibir(asli, z, kulit, *garis_, isi=(), s=6):
        """mulut z menjadi kulit berbintik dari kotak kulit, lalu bentuk dan garis bibirnya digambar"""
        z = lp.poli(UK, z); w = kotak_(*kulit); b = isi_bintik(asli, z, w, s, w); ys, xs = np.nonzero(lp.gemuk(z, 6)); K = Kuas(b, (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)); [K.isi(*g) for g in isi]; [K.garis(*g) for g in garis_]; K.jadi(); return b, lp.gemuk(z, 1)
    return bibir
class Alat:
    """waktu dan suara satu cutscene. ISI = [(kode, mulai, masuk, kamera dalam pecahan lama, [nomor baris])]"""
    def __init__(s, ISI, akhir, W, suara):
        T = [x[1] for x in ISI] + [akhir]; s.W, s.suara = W, suara
        s.urut = [(k, round(a, 2), round(z, 2), masuk, [(round(t * (z - a), 2), v) for t, v in kam], [], [(round(max(a + .05, W[n]['mulai'] - .25), 2), W[n]['id'], W[n]['en']) for n in b]) for (k, _, masuk, kam, b), a, z in zip(ISI, T, T[1:])]
        s.lama = {x[0]: round(x[2] - x[1], 2) for x in s.urut}; s.mulai = {x[0]: x[1] for x in s.urut}
    def goyang(s, k, tiap, *nilai): return [(round(i * tiap, 2), nilai[i % len(nilai)]) for i in range(int(s.lama[k] / tiap) + 2)]
    def rahang(s, k, q, n, y, r=0.): return BD(q, (q[0][0], q[0][1]), *ikut_suara(s.suara, s.mulai[k], s.lama[k], [(s.W[n]['mulai'] - s.mulai[k], min(s.lama[k], s.W[n]['selesai'] - s.mulai[k]))], (0, dict(y=0)), (s.lama[k], dict(y=0)), y=y, r=r))
    def ucap(s, k, n): return bentuk_mulut(s.suara, s.mulai[k], s.lama[k], s.W[n]['mulai'], s.W[n]['selesai'])
    def mulut(s, k, n, badan=()):
        """dua lapisan mulut di atas mulut terbuka yang tergambar: 'diam' dan 'antara'"""
        u = s.ucap(k, n); return [Lp('diam', 0, badan=list(badan) or None, kunci=u[0]), Lp('antara', 0, badan=list(badan) or None, kunci=u[1])]
    def jatuh(s, n, k, awal, tiap, y0, y1, tempuh=.5, x=0):
        """benda n jatuh berulang dari geser y0 ke y1"""
        K = [(0, dict(a=0, x=x, y=y0))]; t = awal
        while t < s.lama[k]: K += [(round(t, 2), dict(a=0, x=x, y=y0, lengkung='lurus')), (round(t + .03, 2), dict(a=1, x=x, y=y0, lengkung='lurus')), (round(t + tempuh, 2), dict(a=1, x=x, y=y1, lengkung='jatuh')), (round(t + tempuh + .02, 2), dict(a=0, x=x, y=y1, lengkung='lurus'))]; t += tiap
        return Lp(n, 0, kunci=kt(*K))
