"""Bagian yang dipakai bersama teks CX misi 3.5 dan 3.6: fakta tokoh (diambil dari 3.1 dan 3.4 supaya tidak ada dua versi), penyusun baris panel, dan permintaan hemat pemilik game."""
import importlib.util, os, sys
AS = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{AS}/../../tools')
from halaman_cx import bulat, buat, kirim
def muat(m): s = importlib.util.spec_from_file_location('hal' + m.replace('.', ''), f'{AS}/{m}/halaman.py'); q = importlib.util.module_from_spec(s); s.loader.exec_module(q); return q
h, a = muat('3.1'), muat('3.4'); pf, ds = 'manga/acuan/fase-3/', 'manga/desain/'
HEMAT, F_ST, F_KT, F_CL, F_ZN, F_HN, F_BY, F_MT, F_SK, F_LG = a.HEMAT, a.F_ST, a.F_KT, a.F_CL, a.F_ZN, a.F_HN, h.F_BY, h.F_MT, h.F_SK, h.F_LG
def baris(atas, bawah, isi, miring=4, sela=1.7):
    """satu baris panel. atas dan bawah = (y di kiri, y di kanan); isi = lebar tiap panel dalam persen, atau 'o' untuk panel bulat; miring = condongnya sekat"""
    total = sum(17.6 if w == 'o' else w for w in isi) + sela * (len(isi) - 1); k = (96 - sum(17.6 for w in isi if w == 'o') - sela * (len(isi) - 1)) / sum(w for w in isi if w != 'o'); x = 2.; out = []; Y = lambda q, x: q[0] + (q[1] - q[0]) * (x - 2) / 96
    for n, w in enumerate(isi):
        l = 17.6 if w == 'o' else w * k; r = x + l; d = miring / 2.
        if w == 'o': cx = (x + r) / 2; out.append(bulat(round(cx, 1), round((Y(atas, cx) + Y(bawah, cx)) / 2, 1), 8.6))
        else: xa, xb, ra, rb = (x if n == 0 else x + d), (x if n == 0 else x - d), (r if n == len(isi) - 1 else r + d), (r if n == len(isi) - 1 else r - d); out.append([(round(u, 1), round(Y(q, u), 1)) for u, q in ((xa, atas), (ra, atas), (rb, bawah), (xb, bawah))])
        x = r + sela
    return out
def tulis(folder, HAL, MISI, aturan):
    buat(folder, HAL); kirim(folder, HAL, MISI)
    for k in HAL:
        f = f'{folder}/halaman-{k}-prompt.txt'; t = open(f).read(); p = 'HEMAT: satu kali pembuatan'; q = 'slanted borders, one round panel.'; assert t.count(p) == 1 and t.count(q) == 1; n = sum(isinstance(b, dict) for b, _, _ in HAL[k]['panel'])
        open(f, 'w').write(t.replace(q, 'slanted borders' + ('.' if not n else ', one round panel.' if n == 1 else f', {n} round panels.')).replace(p, HEMAT + '\n' + p))
    f = f'{folder}/KIRIM-KE-CX.txt'; t = open(f).read(); p = 'ATURAN\n'; assert t.count(p) == 1
    # pemilik game ingin memeriksa hasil akhirnya saja (28 Desember 2026), jadi CX tidak berhenti di tiap gambar
    for lama, baru in ((', kerjakan ini saja:', ':'), ('Lalu BERHENTI dan tunjukkan gambarnya. Tunggu penilaianku.\n\n', ''), ('Gambar berikutnya satu per satu, dan berhenti lagi sesudah tiap gambar:\n', ''), (', setelah aku menulis "lanjut"', '')): assert lama in t, lama; t = t.replace(lama, baru)
    t = t.replace(p, 'Kerjakan semuanya berurutan tanpa menunggu jawabanku. Push setiap gambar begitu jadi, lalu tunjukkan semuanya di akhir.\n\n' + p)
    open(f, 'w').write(t.replace(p, p + '- ' + HEMAT + '\n') + ''.join(f'- {x}\n' for x in aturan))
UMUM = ['Kotak penerjemah digambar di telinga kanan setiap pilot, bentuknya sama dengan milik Zainab. Untuk Bayu letaknya di penutup telinga kanan topinya.', 'Cole memakai satu jam tangan saja, di pergelangan KIRI. Gelang Zainab hanya di pergelangan KIRI.', 'Tidak ada tulisan, angka, atau lambang di mana pun. Tulisan dipasang lewat kode.', 'Tidak ada bagian yang diburamkan, dan tidak ada panel yang mengulang gambar panel lain.']
