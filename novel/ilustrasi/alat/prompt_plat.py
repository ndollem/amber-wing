#!/usr/bin/env python3
"""Menulis prompt CX untuk gambar novel ke manga/novel/. Ubah di sini, lalu: python3 novel/ilustrasi/alat/prompt_plat.py
Tiap berkas hasil lengkap sendiri, jadi bisa ditempel satu per satu."""
import os
AKAR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')
GAYA = 'manga/novel/cover-v3-retro.png'
HEMAT = 'jangan buang2 token dengan generate gambar yg sebelumnya sudah ada sumber dan referensinya. Pakai secara bijak untuk keperluan yg penting saja.'

STYLE = """STYLE: exactly the print style of the first attached picture (the book cover): a large vintage screen-printed poster, like the finest aviation and expedition posters of the middle of the last century. Only FIVE flat inks: near-black plum, dull violet, dark sea green, tea amber and warm cream paper. No smooth gradients: every transition is made from big cut shapes, stepped bands of light, or coarse dry-brush and grain texture. Bold monumental simplification: few huge shapes, strong dark silhouettes with cream and amber edges, and only the details that identify a person or a machine. Skin is made from the same inks: amber and cream in the light, plum in the shade. Light paper grain and tiny printing irregularities. Epic, dramatic, quiet, timeless.
%s
Take ONLY the inks, the grain, the edges and the way of simplifying from the cover. Do NOT repeat its composition, its wave or its pose. All the other attached pictures show WHO or WHAT somebody or something is: shape, clothes, markings, proportions. Their own drawing style (pixels, outlines, soft shading, cream background, several views side by side) is never copied.
Avoid: comic or manga look, outlines around every shape, fine realistic detail, photographic texture, a 3D look, pixels, a cute toy mood, folds or a mock-up of a poster on a wall."""
SPOT = "ONE small extra ink, dull brick red, is allowed in this picture, ONLY for: %s. Nothing else is red."
NOSPOT = "There is no sixth colour in this picture."

RULES = """PAGE: ONE single upright picture, 2:3, that fills the whole image to all four edges. No panels, no border, no frame, no paper margin, no collage. No lettering, numbers, signs, emblem with letters, logo or signature anywhere, also not on machines, papers or screens.
PRINT: the picture is printed only 11 cm wide and 16.5 cm high. So: ONE clear main shape that is understood at first sight, large calm areas, and no important thing in the outer 5 percent of the picture.
BLACK AND WHITE: it must be just as strong printed in grey. The main figures stand out from what is behind them by LIGHT against DARK, never only by colour.
HANDS: LEFT and RIGHT hand always mean the person's OWN hand. Somebody who faces us has the own RIGHT hand on the LEFT side of the picture; somebody seen from behind has the own LEFT hand on the LEFT side of the picture. Every visible hand has four fingers and one thumb, the thumb on the correct side, whole fingers, and a straight wrist that runs into its own forearm.
BODIES: natural adult proportions, a head is one seventh to one eighth of the body height. Exactly the people named here and nobody else.
MOUTHS: natural and simple, never one closed line curved like the letter U.
CLOTH: plain everyday cloth in flat ink. No batik, no ornament, no printed pattern, also where a reference sheet shows one."""
NOEYES = "EYES OF BAYU: never visible. His round goggles sit ON his eyes, and their glass shows only a flat reflection."
JETS = "AEROPLANES: each one has the shape, the proportions and the markings of its own reference sheet, in correct perspective, drawn in the flat inks. The nose points exactly along its direction of flight. No pilot, weapon, wing or engine is added."
# dari Agus, 2 Januari: mulut udara berisi bilah ventilasi, bukan baling-baling. Dua gambar pertama sudah jadi, promptnya dibiarkan.
UDARA = " AIR INTAKES and every other opening of an engine that is seen from the front: a plain dark opening with a few STRAIGHT PARALLEL vent blades across it, like a ventilation grille. Inside such an opening there is never a fan, a turbine wheel, a round hub or blades that stand around a centre, also where a reference sheet shows something like that."
# dari Agus, 2 Januari: badan dan ekor jet tidak boleh terlihat melengkung
LURUS = " THE BODY OF EVERY JET IS PERFECTLY STRAIGHT, as if drawn along a ruler, from the tip of the nose to the exhaust: cockpit, back, engine housings and the roots of the tail fins all lie on ONE straight axis. Perspective makes the far end of the body smaller, but it never bends it. The body never curves, sags or turns aside toward the tail, and the left and the right half stay mirror images of each other along this axis."
CEK_JET = 'badan setiap jet LURUS seperti penggaris dari ujung hidung sampai knalpot, dengan kokpit, punggung, rumah mesin, dan pangkal sirip di satu sumbu, tidak melengkung; mulut udara yang terlihat dari depan hanya berisi bilah lurus sejajar, bukan kipas; '
JADI = {'plat-01-prolog', 'plat-02-awan-abu'}
# gambar ulang: (nama baru untuk gambar yang sekarang, awalan untuk percobaan pertama yang gagal, alasannya)
ULANG = {'plat-03-balkon': ('v3', 'v4', 'dengan SUDUT BARU. {p}.png yang sekarang memakai sudut lama, dari atas. Jangan dipakai sebagai acuan.'),
         'plat-13-dua-lingkaran': ('v2', 'v3', 'dengan POSE BARU untuk Penjaga. Di {p}.png yang sekarang lengannya tumbuh dari pinggul, dan di versi sebelumnya kepalanya tampak terputus dari badan. Keduanya jangan dipakai sebagai acuan; yang dipakai hanya lembar gabungan di bawah.')}
BAYU = "BAYU, twenty years old, slim: patched dark red-brown leather flying cap with fleece-lined ear flaps that hang down, round brass goggles, messy dark hair under the cap, patched violet flight uniform, ONE plain amber band around his LEFT upper arm, brown belt, trousers tucked into brown laced boots."

LAYOUT = """GREY LAYOUT: one attached picture (tata-letak) is a plain grey layout of exactly this scene, built by code in REAL METRES from the true shapes of the machines. It is BINDING for: the place and the steep angle of the camera, the tilt of the horizon, how big every person, machine and building is against the others, where the big shapes lie, and where it is light and where it is dark. It is NOT a style and NOT a model for details: its grey, its noise, its smooth plastic surfaces, its doll bodies without faces, its stiff poses and its simple hands must not be seen in the result. Never move the camera to eye level, never make the people bigger, never place the scene sideways like on a stage. Where the layout and the words below differ in a pose, a hand or a small object, the words decide.
REAL MEASURES: %s"""

def tulis(nama, judul, acuan, scene, cek, spot=None, jets=True, bayu='tertutup', extra='', ukuran=None):
    p = f'manga/novel/{nama}'
    if ukuran: acuan = [f'manga/novel/tata-letak/{nama[:7]}.png : TATA LETAK abu-abu dengan ukuran asli. MENGIKAT untuk sudut kamera, ukuran, letak, serta terang dan gelap. Rupa abu-abunya dan bonekanya TIDAK ditiru.'] + acuan
    a = '\n'.join(f'- {x}' for x in [f'{GAYA} : GAYA CETAK saja: lima tinta, butir kertas, tepi, cara menyederhanakan. Komposisinya TIDAK ditiru.'] + acuan)
    assert len(acuan) <= 4, nama  # bersama sampul paling banyak lima acuan: batas CX. Gabungkan dengan acuan_gabung.py
    aturan = RULES + ('\n' + JETS + ('' if nama in JADI else UDARA + LURUS) if jets else '') + ('\n' + NOEYES if bayu == 'tertutup' else '')
    if extra: aturan = extra + '\n\n' + aturan
    if jets and nama not in JADI: cek = CEK_JET + cek
    if ukuran: aturan = LAYOUT % ukuran + '\n\n' + aturan; cek = 'sudut kamera, kemiringan, dan perbandingan ukuran orang, mesin, dan bangunan sama dengan tata letaknya; tidak ada rupa boneka abu-abu; ' + cek
    periksa = f'CEK DULU: kalau {p}.png sudah ada di branch codex/manga dan aku tidak meminta perbaikan, berhenti.'
    if nama in ULANG:
        lama, baru, sebab = ULANG[nama]
        periksa = f'INI GAMBAR ULANG {sebab.format(p=p)} Ganti namanya menjadi {p}-{lama}.png supaya tetap tersimpan, lalu simpan yang baru dengan nama aslinya. Semua berkas {p}-... yang lain dibiarkan. Kalau {p}-{lama}.png sudah ada, pekerjaan ini sudah selesai: berhenti.'
    t = f"""Novel Amber Wing, gambar satu halaman penuh: {judul}

Buat SATU gambar dengan alat pembuat gambar (image generation) bawaanmu, bukan lewat kode. Kalau alat itu tidak tersedia, berhenti dan katakan.
{periksa}
UKURAN: tegak 2:3, mutu tertinggi, ukuran asli TERBESAR yang bisa dibuat alatnya (paling kecil 1024x1536). Sebutkan ukuran yang keluar. Jangan memperbesar, mengecilkan, atau memotong sendiri.

GAMBAR ACUAN (sertakan semua, jangan dibuat ulang):
{a}

PROMPT GAMBAR:
\"\"\"
{STYLE % (SPOT % spot if spot else NOSPOT)}

{aturan}

{scene.strip()}
\"\"\"

{HEMAT}
HEMAT: satu kali pembuatan, tanpa variasi. Setelah jadi, lihat gambarnya besar-besar dan periksa: gaya dan tintanya sama dengan sampul; tidak ada panel, bingkai, atau tulisan; {cek} Kalau ada yang salah, buat ulang SATU kali saja, simpan yang pertama sebagai {p}-{ULANG[nama][1] + "-" if nama in ULANG else ""}versi-1.png, dan sebutkan apa yang kamu perbaiki. Kalau sesudah itu masih ada yang kurang, sebutkan saja, jangan dibuat lagi.
SIMPAN hasil asli tanpa diubah ke {p}.png. Commit dan push ke branch codex/manga. Jangan mengubah berkas lain. Jangan buat PR.
"""
    with open(os.path.join(AKAR, p + '-prompt.txt'), 'w') as f: f.write(t)

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'adegan_plat.py')).read())
