"""Ruang 3D untuk panel manga: bentuk halus (SDF) disusun di Python, ditelusuri sinar.cpp, lalu diwarnai dengan gaya halaman manga: nada datar, garis tepi biru tua, cahaya tepi hangat.
Satuan cm. y ke atas. Tokoh menghadap +z; kanannya di -x."""
import ctypes, os, subprocess, tempfile
import cv2, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); NAVY = np.array((22, 18, 42), np.float32)
def _mesin():
    so = f'{tempfile.gettempdir()}/sinar-{int(os.path.getmtime(D + "/sinar.cpp"))}.so'
    if not os.path.exists(so): subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', f'{D}/sinar.cpp', '-o', so], check=True)
    return ctypes.CDLL(so)
MESIN = _mesin()
PRIM = np.dtype([('jenis', 'i4'), ('op', 'i4'), ('sub', 'i4'), ('_', 'i4'), ('k', 'f4'), ('q', 'f4', 7), ('m', 'f4', 12), ('s', 'f4', 3), ('lip', 'f4')]); BAG = np.dtype([('mulai', 'i4'), ('n', 'i4'), ('bahan', 'i4'), ('ubah', 'i4'), ('c', 'f4', 3), ('r', 'f4'), ('m', 'f4', 12), ('u', 'f4', 8)])
A3 = lambda *v: np.array(v, float)
def T(x=0, y=0, z=0): m = np.eye(4); m[:3, 3] = (x, y, z); return m
def R(sumbu, der):
    a = np.radians(der); k = {'x': A3(1, 0, 0), 'y': A3(0, 1, 0), 'z': A3(0, 0, 1)}[sumbu] if isinstance(sumbu, str) else np.array(sumbu, float) / np.linalg.norm(sumbu); K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); m = np.eye(4); m[:3, :3] = np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K; return m
def E(x=0, y=0, z=0): return R('y', y) @ R('x', x) @ R('z', z)   # menoleh, mengangguk, miring
def S_(x, y=None, z=None): return np.diag((x, x if y is None else y, x if z is None else z, 1.))
def titik(M, p): return (M @ np.append(np.asarray(p, float), 1))[:3]
def arahkan(a, b, muka=(0, 0, 1)):
    """rangka di a dengan sumbu y ke b dan z sedekat mungkin ke arah muka"""
    a, b = np.asarray(a, float), np.asarray(b, float); y = b - a; y /= np.linalg.norm(y) + 1e-9; z = np.asarray(muka, float) - y * np.dot(muka, y)
    if np.linalg.norm(z) < 1e-3: z = np.cross(y, (1, 0, 0.01))
    z /= np.linalg.norm(z); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = np.cross(y, z), y, z, a; return m
# --- bentuk dasar; semuanya di rangka bagiannya
def _p(jenis, q, M, k=0., sub=0, op=0, s=(1, 1, 1), jari=1.): return dict(jenis=jenis, q=q, M=M, k=k, sub=sub, op=op, s=s, jari=jari)
def bulat(c, r, k=0., sub=0, op=0, M=None): r = (r,) * 3 if np.isscalar(r) else r; return _p(0, r, T(*c) @ (np.eye(4) if M is None else M), k, sub, op, jari=max(r))
def ruas(a, b, r1, r2=None, k=0., sub=0, op=0, pipih=1., muka=(0, 0, 1)): h = float(np.linalg.norm(np.subtract(b, a))); r2 = r1 if r2 is None else r2; return _p(1, (r1, r2, h), arahkan(a, b, muka), k, sub, op, (1, 1, pipih), max(r1, r2) + h)
def kotak(c, h, r=.3, k=0., sub=0, op=0, M=None): return _p(2, (*h, r), T(*c) @ (np.eye(4) if M is None else M), k, sub, op, jari=float(np.linalg.norm(h)))
def gelang(c, R_, r, k=0., sub=0, op=0, M=None, s=(1, 1, 1)): return _p(3, (R_, r), T(*c) @ (np.eye(4) if M is None else M), k, sub, op, s, (R_ + r) * max(s))
def tabung(c, r, h, rr=.2, k=0., sub=0, op=0, M=None, s=(1, 1, 1)): return _p(4, (r, h, rr), T(*c) @ (np.eye(4) if M is None else M), k, sub, op, s, (r + h) * max(s))
def bidang(c, M=None, op=0, k=0., sub=0): return _p(5, (0,), T(*c) @ (np.eye(4) if M is None else M), k, sub, op, jari=1e4 if op == 0 else 0)
def corong(a, b, r1, r2, tebal=.3, k=0., sub=0, op=0, muka=(0, 0, 1), s=(1, 1, 1)): h = float(np.linalg.norm(np.subtract(b, a))); return _p(6, (r1, r2, h, tebal), arahkan(a, b, muka), k, sub, op, s, (h + max(r1, r2)) * max(s))
class Adegan:
    def __init__(s): s.b, s.p, s.bahan, s.catatan = [], [], [], []
    def tambah(s, bahan, prims, M=np.eye(4), ubah=0, u=(), nama='', lukis=None):
        """satu bagian: satu bahan, satu garis tepi. lukis = kanvas (fungsi x, y, z lokal -> RGBA) yang digambar di permukaannya"""
        i = len(s.p); C, J = [], []
        for q in prims:
            W = M @ q['M']; s.p.append((q['jenis'], q['op'], q['sub'], 0, q['k'], tuple(q['q']) + (0,) * (7 - len(q['q'])), np.linalg.inv(W)[:3].ravel(), q['s'], min(q['s'])))
            if q['op'] == 0: C.append(W[:3, 3]); J.append(q['jari'])
        c = np.mean(C, 0); r = max(np.linalg.norm(a - c) + j for a, j in zip(C, J)) + 1.5
        if bahan not in s.bahan: s.bahan.append(bahan)
        s.b.append((i, len(prims), s.bahan.index(bahan), ubah, c, r, np.linalg.inv(M)[:3].ravel(), tuple(u) + (0,) * (8 - len(u)))); s.catatan.append((nama or bahan, lukis)); return len(s.b) - 1
class Kamera:
    def __init__(s, mata, ke, sudut=30, putar=0, W=640, H=427, jauh=4000, geser=(0, 0)):
        F = np.subtract(ke, mata).astype(float); F /= np.linalg.norm(F); Rk = np.cross(F, (0, 1, 0)); Rk /= np.linalg.norm(Rk); U = np.cross(Rk, F); a = np.radians(putar); s.mata, s.F = np.array(mata, float), F; s.R, s.U = Rk * np.cos(a) + U * np.sin(a), U * np.cos(a) - Rk * np.sin(a); s.W, s.H, s.f, s.jauh, s.geser = W, H, H / 2 / np.tan(np.radians(sudut) / 2), jauh, geser
    def ke(s, p): d = np.asarray(p, float) - s.mata; z = d @ s.F; return s.W / 2 + s.geser[0] + s.f * (d @ s.R) / z, s.H / 2 + s.geser[1] - s.f * (d @ s.U) / z, z
def telusuri(a, kam, lampu, SS=2, eps=.02):
    """penyangga gambar SS kali lebih rapat. lampu = [(arah ke lampu, jarak bayangan)] paling banyak dua"""
    W, H = kam.W * SS, kam.H * SS; B, P = np.array(a.b, BAG), np.array(a.p, PRIM); L = np.array([(*(np.array(d, float) / np.linalg.norm(d)), j) for d, j in lampu], np.float32); c = np.array([*kam.mata, *kam.R, *kam.U, *kam.F, kam.f * SS, W / 2 + kam.geser[0] * SS, H / 2 + kam.geser[1] * SS, kam.jauh], np.float32); o = np.zeros((H, W, 16), np.float32)
    f = lambda q, t: q.ctypes.data_as(ctypes.POINTER(t)); MESIN.lukis(f(B, ctypes.c_void_p), len(B), f(P, ctypes.c_void_p), f(c, ctypes.c_float), W, H, f(L, ctypes.c_float), len(L), f(o, ctypes.c_float), ctypes.c_float(eps)); return o
def _garis(o, SS, tebal, dalam_, sudut, halus):
    """garis tepi: ganti benda atau lompatan jarak = tebal; ganti ruas dan lipatan tajam = tipis"""
    b, sub, z, n = o[..., 12] * (o[..., 0] >= 0) - (o[..., 0] < 0), o[..., 1], np.where(o[..., 0] < 0, 1e5, o[..., 8]), o[..., 2:5]; luar, dlm = np.zeros(b.shape, bool), np.zeros(b.shape, bool)
    for ax in (0, 1):
        g = lambda q: np.roll(q, -1, ax); dz = np.abs(g(z) - z); d2 = np.abs(g(z) - 2 * z + np.roll(z, 1, ax)); beda = g(b) != b; l = beda & (dz > dalam_[0]) | (np.minimum(dz, d2) > dalam_[1]); d = (beda & ((g(o[..., 0]) != o[..., 0]) | (dz > .55)) | (g(sub) != sub) & (dz > .12)) & ~l; d |= (np.abs(g(n) - n).sum(-1) > sudut) & ~l & ~halus; luar |= l; dlm |= d
    k = lambda t: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (t, t)); return cv2.dilate(luar.astype(np.uint8), k(max(1, round(tebal[0] * SS)))) > 0, cv2.dilate(dlm.astype(np.uint8), k(max(1, round(tebal[1] * SS)))) > 0
def warnai(a, o, kam, bahan, kunci, tepi, SS=2, tebal=(2.2, 1.3), dalam_=(1.2, 6.), sudut=1.1, latar=None, celah=.55, garis_warna=None, tepi_layar=()):
    """bahan = {nama: dict(nada=[gelap, sedang, terang], tepi=warna cahaya tepi, batas=(b1, b2), kuat_tepi)}. kunci, tepi = arah cahaya utama dan cahaya tepi"""
    H, W = o.shape[:2]; K = np.array(kunci, float) / np.linalg.norm(kunci); Tp = np.array(tepi, float) / np.linalg.norm(tepi); n = o[..., 2:5]; w = np.zeros((H, W, 3), np.float32) if latar is None else cv2.resize(latar, (W, H), interpolation=cv2.INTER_NEAREST).astype(np.float32); yy, xx = np.mgrid[0:H, 0:W]; cek = ((yy // SS + xx // SS) % 2) * 2 - 1
    mata = np.stack([o[..., 5 + i] - kam.mata[i] for i in range(3)], -1); mata /= np.linalg.norm(mata, axis=-1, keepdims=True) + 1e-9; pinggir = 1 + (n * mata).sum(-1); t = (n @ K).astype(np.float32) * .5 + .5; ada = (o[..., 0] >= 0).astype(np.float32); hl = lambda q, r: cv2.GaussianBlur(q * ada, (0, 0), r * SS) / np.maximum(cv2.GaussianBlur(ada, (0, 0), r * SS), 1e-3); bay = hl(o[..., 9], .9); t = np.where(bay < .5, np.minimum(t, .40), t) - celah * hl(o[..., 11], 1.6) * .5; rt = (n @ Tp).astype(np.float32) + pinggir * .55; lit2 = o[..., 10] > .5
    for i, nm in enumerate(a.bahan):
        m = o[..., 0] == i
        if not m.any(): continue
        B = bahan[nm]; b1, b2 = B.get('batas', (.42, .64)); N = [np.array(q, np.float32) for q in B['nada']]; tt = t + cek * B.get('ditir', .012); c = np.where((tt < b1)[..., None], N[0], np.where((tt < b2)[..., None], N[1], N[2])); 
        if len(N) > 3: c = np.where((tt < b1 - B.get('pekat', .16))[..., None], N[3], c)
        if 'tepi' in B: q = (rt > B.get('ambang', .82)) & lit2; c = np.where(q[..., None], np.array(B['tepi'], np.float32), c); q2 = (rt > B.get('ambang', .82) - .16) & lit2 & ~q; c = np.where(q2[..., None], c * .5 + np.array(B['tepi'], np.float32) * .5, c)
        w[m] = (c * (1 + B.get('butir', .012) * cek[..., None]))[m]
    for i, (nm, lk) in enumerate(a.catatan):
        if lk is None: continue
        m = (o[..., 12] == i) & (o[..., 0] >= 0)
        if m.any():
            M = np.array(a.b[i][6]).reshape(3, 4)[:, :3]; q = lk(o[m][:, 13:16], n[m] @ (M.T / np.linalg.norm(M, axis=1))); gel = np.clip((t[m] - .2) / .4, .55, 1)[:, None]; al = q[:, 3:4]; w[m] = w[m] * (1 - al) + q[:, :3] * (.35 + .65 * gel) * al
    z = np.where(o[..., 0] < 0, 1e5, o[..., 8]); rim = np.zeros((H, W), np.float32)   # cahaya tepi: sisi yang di arah itu langsung berbatasan dengan yang jauh di belakang
    for dx, dy, tb, kt_ in tepi_layar:
        for u in np.linspace(.35, 1, 5): q = np.roll(z, (-round(dy * tb * SS * u), -round(dx * tb * SS * u)), (0, 1)) > z + 9; rim = np.maximum(rim, q * kt_)
    if len(tepi_layar):
        for i, nm in enumerate(a.bahan):
            m = (o[..., 0] == i) & (rim > 0)
            if m.any() and 'tepi' in bahan[nm]: r_ = (rim * bahan[nm].get('kuat', 1.))[m][:, None]; w[m] = w[m] * (1 - r_) + np.array(bahan[nm]['tepi'], np.float32) * r_
    luar, dlm = _garis(o, SS, tebal, dalam_, sudut, np.isin(o[..., 0], [i for i, q in enumerate(a.bahan) if not bahan[q].get('garis', True)])); gw = NAVY if garis_warna is None else np.array(garis_warna, np.float32); w[dlm] = w[dlm] * .12 + gw * .88; w[luar] = gw; return w, (o[..., 0] >= 0) | luar
def kecilkan(w, m, SS): H, W = w.shape[0] // SS, w.shape[1] // SS; return np.clip(cv2.resize(w, (W, H), interpolation=cv2.INTER_AREA), 0, 255).astype(np.uint8), cv2.resize(m.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA)
