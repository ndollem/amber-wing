"""Bagian yang dipakai bersama teks CX misi 4.2 sampai 4.6: fakta tokoh, aturan tempat kosong untuk pesawat, proporsi badan (pelajaran 4.1), dan susunan panel."""
import importlib.util, os, sys
A4 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{A4}/../fase-3')
from bersama import *
_s = importlib.util.spec_from_file_location('hal41', f'{A4}/4.1/halaman.py'); q41 = importlib.util.module_from_spec(_s); _s.loader.exec_module(q41)
p4, F_MS, F_GL, F_PN = q41.p4, q41.F_MS, q41.F_GL, q41.F_PN
MH = ds + 'mateo-hana-solheim.png : '; LR = ds + 'leyla-rosa.png : '
MS = ds + 'wulan-marsekal.png : MARSEKAL ADIWANGSA, separuh kanan. Mayor Wulan tidak dipakai.'
G_RUANG = 'manga/fase-3/3.3/halaman-rapat-gabungan.png : GAYA GAMBAR, dan ruang rapat Meridian. Orangnya tidak dipakai.'
G_MALAM = 'manga/fase-3/3.1/halaman-api-gabungan.png : GAYA GAMBAR dan cahaya malam. Salju dan tempatnya tidak dipakai.'
G_LUAR = 'manga/fase-3/3.4/halaman-subuh-gabungan.png : GAYA GAMBAR dan cahaya amber di luar ruangan. Tempat dan orangnya tidak dipakai.'
F_KO = 'NO AIRCRAFT AT ALL: never draw an aircraft, a missile or any part of one, not even small or in the distance, except where a panel explicitly asks for a cockpit seen from inside. They are added later. Where a panel says EMPTY STAGE, that area stays completely free: only the calm background described there, in full detail, with correct light and floor, and nothing hinting that something is missing. No outline, no shadow, no placeholder.'
F_PR = 'BODIES: natural adult proportions in every panel. The head is one seventh to one eighth of the body height; the shoulders are two and a half heads wide; a hand is as long as the face from chin to hairline. Neck, shoulders and both arms join naturally. Wrists are straight continuations of the forearm, never bent back or twisted; each hand has the thumb on the correct side. Two people side by side stand at the same scale.'
F_SX = 'SEKAR wears NO translator.'; F_SL = 'DIRECTOR SOLHEIM: exactly her sheet: tall, short silver hair combed back, long plain grey coat-suit closed to the neck, a glass of water full to the brim. No translator.'
F_MT4 = F_MT + ' TRANSLATOR on his RIGHT ear.'; F_SIDE = 'TRANSLATOR SIDE: always the person\'s own RIGHT ear. When a face is turned so that only the LEFT ear is visible, there is no box. Nobody ever has two.'
F_LG4 = F_LG + ' Trees and bushes are always in reds, rust and dark violet.'
F_WK = 'NAMED OBJECTS: every object named in a panel is there, whole, and only as often as the text says.'
DASAR = [F_ST, F_LG4, F_KO, F_PR, F_WK]
ATURAN = UMUM + ['TIDAK ADA PESAWAT di gambar mana pun, juga tidak kecil di kejauhan. Pesawatnya dipasang lewat kode dari model 3D. Panel yang menulis EMPTY STAGE harus benar-benar kosong di tempat itu, dengan latar dan lantai yang lengkap.', 'Proporsi badan wajar: kepala sepertujuh sampai seperdelapan tinggi badan, bahu selebar dua setengah kepala, tangan sepanjang wajah, dan pergelangan tangan lurus.', 'Alat penerjemah hanya di telinga KANAN tokohnya. Kalau yang terlihat telinga kiri, tidak ada kotaknya. Sekar, Solheim, Marsekal, Leyla, dan Mamá Rosa tidak memakainya.', 'Garis damar di sarung tangan Bayu setipis rambut dan tidak menyala.']
def tiga(*isi, y=((34, 38), (68, 64)), miring=(5, -5, 4)):
    """tiga baris panel; y = garis bawah baris satu dan dua (kiri, kanan)"""
    a, b = y; s = 2.4; return baris((2, 2), a, isi[0], miring[0]) + baris((a[0] + s, a[1] + s), b, isi[1], miring[1]) + baris((b[0] + s, b[1] + s), (98, 98), isi[2], miring[2])
def halaman(letak, isi): assert len(letak) == len(isi), (len(letak), len(isi)); return [(b, c, t) for b, (c, t) in zip(letak, isi)]
# ---------- cara campuran (keputusan pemilik game, 2026-12-29): CX hanya menggambar tokoh dari dekat; tempat, benda, pesawat, dan adegan lebar dari model 3D ----------
def pilih(daftar, *nomor):
    """panel nomor sekian (mulai dari 1) dari daftar lengkap, tanpa sebutan 'panel terbesar'"""
    out = []
    for n in nomor:
        _, c, t = daftar[n - 1]
        for x in ('PANEL TERBESAR. ', 'The biggest panel, extreme', 'The biggest panel, comic. ', 'The biggest panel, very wide strip, ', 'The biggest panel. '): c = c.replace(x, ''); t = t.replace(x, 'Extreme' if x.endswith('extreme') else '')
        out.append((c, t))
    return out
def tata(isi, *baris_, y=((34, 38), (67, 63)), miring=(5, -5, 4)):
    """tiga baris panel dari lebar relatif; panel bulat ditulis 'o' dan harus cocok dengan teksnya"""
    urut = [w for b in baris_ for w in b]; assert len(urut) == len(isi), (len(urut), len(isi))
    for w, (c, t) in zip(urut, isi): assert (w == 'o') == ('Round panel' in t), (w, c)
    return halaman(tiga(*baris_, y=y, miring=miring), isi)
CAMPUR = ['Gambar ini hanya berisi TOKOH DARI DEKAT. Tempat, benda, pesawat, dan pemandangan lebar dibuat dari model 3D, jadi jangan ditambahkan.', 'Latar di belakang tokoh sederhana dan tenang, persis yang ditulis di panelnya.']
F_DK = 'THIS PAGE SHOWS ONLY PEOPLE FROM CLOSE UP. The background of every panel is simple and calm, only what its text says. Hair, cloth and skin have the same rich pixel shading, dithering and warm rim light as the attached manga page.'
