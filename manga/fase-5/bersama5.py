"""Bagian yang dipakai bersama teks CX Fase 5 dan 6: tampilan baru tokoh, aturan tangan (pelajaran 4.6), aturan langit per halaman, dan penyusun halaman.
Orang, benda, dan ruangan dari CX; hanya jet, langit, dan bentang alam dari model 3D."""
import os, sys
A5 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{A5}/../fase-4')
from bersama4 import *
import bersama as _b3
p5, p6 = 'manga/acuan/fase-5/', 'manga/acuan/fase-6/'
# ---------- lembar tokoh baru ----------
BB = ds + 'fase-5.png : BAYU dengan seragam, topi putih, dan kacamata baru; COLE dengan topi rajut Mateo; dan HEWAN KECIL.'
BL = h.BY.replace('BAYU.', 'BAYU dengan topi dan kacamata tuanya.')
TG = ds + 'togar.png : TOGAR.'; LK = ds + 'laras-kapal.png : KAPTEN LARAS, orang di tengah. Kapal dan anak di lembar itu tidak dipakai.'
WM = ds + 'wulan-marsekal.png : MAYOR WULAN (kiri) dan MARSEKAL ADIWANGSA (kanan).'; WL = ds + 'wulan-marsekal.png : MAYOR WULAN, separuh kiri. Marsekal tidak dipakai.'
HS = MH + 'HANA dan DIREKTUR SOLHEIM. Mateo tidak dipakai.'; HN = MH + 'HANA. Mateo dan Solheim tidak dipakai.'; SL = MH + 'DIREKTUR SOLHEIM. Mateo dan Hana tidak dipakai.'
RS = LR + 'MAMA ROSA, separuh kanan. Dr. Leyla tidak dipakai.'
RK = ds + 'fase-6-raka.png : RAKA di dalam baju kaca, dan syal merah yang sobek.'; IB = ds + 'fase-6-ibu.png : IBU BAYU, MATA BAYU, serta AMINA dan YUSUF.'
G_GELAP = 'manga/fase-4/benda/halaman-benda-1-gabungan.png : GAYA GAMBAR dan cahaya lampu di ruang gelap. Orang dan tempatnya tidak dipakai.'
G_DEKAT = 'manga/fase-4/4.6/halaman-dekat-2-gabungan.png : GAYA GAMBAR, cara menggambar wajah, dan garisnya. Tempat dan abunya tidak dipakai.'
# ---------- aturan tangan ----------
F_TG = 'HANDS: LEFT hand and RIGHT hand always mean the person\'s OWN hand. THE THUMB RULE: when we see the BACK of a hand with the fingers pointing up, a LEFT hand has its thumb on the RIGHT side of the picture and a RIGHT hand has its thumb on the LEFT side; when we see the PALM it is the other way round. If the hand points sideways or down, turn the picture until the fingers point up and use the same rule. Every forearm runs straight back to its owner: whoever stands at the LEFT of the picture reaches in from the LEFT. A person who faces us has the own LEFT hand on the RIGHT side of the picture. Check every single hand against this before you finish.'
F_CD = 'NO RING OF LIGHT: never draw a glowing circle, a halo or a target around anybody or around the sun. If the story needs one, it is added later.'
F_TL = 'EMPTY SCREENS AND PAPERS: every screen, page, sign and label is blank or carries only plain unreadable strokes, exactly as its text says. Words are added later.'
F_BB = 'BAYU IN THIS PHASE: exactly the attached new sheet: the same slim young man, now in a NEW crisp violet flight uniform without a single patch, cream piping, closed collar with three small gold buttons, polished brown boots, a WHITE leather flight cap with two hanging ear flaps, and shining new goggles with silver rims. Amber band on his LEFT upper arm. THE PIN on the LEFT side of his chest. A strip of red cloth tied around his LEFT wrist, over the brown glove. No red scarf. His eyes are NEVER visible, not even as a shadow behind the glass; his feelings show in his mouth, chin, shoulders and hands. Clean skin, no stubble.'
F_BT = 'BAYU: exactly his old sheet: patched dark red-brown leather cap with two hanging ear flaps, scratched old round goggles, patched violet flight uniform with open collar, amber band on his LEFT upper arm, THE PIN on the LEFT side of his chest, thin brown gloves. No scarf. His eyes are NEVER visible, not even as a shadow behind the glass; his feelings show in his mouth, chin, shoulders and hands. Clean skin, no stubble.'
F_BN = 'HIS LEFT WRIST: the red cloth is gone for ever. Only ONE single thin red thread is tied around his LEFT wrist, over the glove.'
F_C5 = 'COLE IN THIS PHASE: his sheet, but he never wears the blue beret any more. On his head he wears MATEO\'S CAP, the faded orange knitted cap with ear flaps, two short cords and one darker stripe, a little too small for him, brown hair sticking out in front. Big broad man, freckles, light stubble, violet uniform with rolled sleeves, round patch with the head of a longhorn bull. Exactly ONE watch, small and square, on his LEFT wrist. TRANSLATOR on his RIGHT ear, below the edge of the cap.'
F_H5 = 'HANA: exactly her sheet: exact chin-length black bob with fringe, high off-white collar and exact off-white cuffs, violet uniform. TRANSLATOR on her RIGHT ear.'
F_Z5 = F_ZN + ' TRANSLATOR on her RIGHT ear, over the scarf.'
F_S5 = F_SK + ' ' + F_SX
F_WL = 'MAJOR WULAN: exactly her sheet: slim, very upright, about forty, black hair in a tight bun, plain violet dress uniform with gold buttons and tie, trousers, black shoes. HER CLIPBOARD is the old brown one, one corner is broken off. No translator.'
F_M5 = 'MARSHAL ADIWANGSA IN THIS PHASE: his sheet, the older man on the RIGHT half, but he is STOOPED and thin, hollow cheeks, dark rings under his eyes, he has not slept for weeks. Peaked cap with a golden eagle, grey temples, violet uniform with dark red piping. A dark glove on his LEFT hand only; his RIGHT hand is bare, old, with clear knuckles. The black cane with golden handle is in his LEFT hand. No translator.'
F_TO = 'TOGAR: exactly his sheet: the biggest of all, very broad, short neck, very short dark hair, soft brown round face, violet uniform. On his head sits GILANG\'S CAP: a dark red baseball cap worn backwards, much too small for him. TRANSLATOR on his RIGHT ear.'
F_LA = 'CAPTAIN LARAS: exactly her sheet: about fifty, strong and slim, dark curly hair with grey streaks tied low, grey-violet work overalls with rolled sleeves, deep laugh lines. No translator.'
F_PJ6 = 'THE GUARDIANS: tall, very slender figures of smooth clear teal glass, nine heads high, completely without a face, long arms with long five-fingered hands (four fingers and a thumb), one soft warm amber light inside the chest. They look careful, never threatening.'
F_DM = 'THE AMBER LAYER: smooth clear honey-gold resin, about a hand thick, like thick glass with soft light inside. Whoever is inside simply SLEEPS, unhurt, eyes closed, calm. Never a corpse, never pain.'
# ---------- langit ----------
L_AMBER = F_LG4
L_BIRU = 'SKY AND COLOUR ON THIS PAGE: for the first time in the whole story the sky is really BLUE: a clear, deep, friendly blue, pure white clouds, blue sea, cool blue-grey shadows, bright white-gold sunlight. It must feel like opening a window. Uniforms stay violet, skin stays warm. Trees and bushes are still in dark reds.'
L_PUTIH = 'SKY AND COLOUR ON THIS PAGE: a real blue sky, but too bright: pale blue, almost white near the sun, hard short shadows, everything a little overexposed and dry. Uniforms stay violet, skin stays warm. Trees and bushes are still in dark reds.'
L_MALAM = 'LIGHT ON THIS PAGE: a real night: the sky is clear dark blue with sharp stars, no amber haze any more; warm light only where a lamp or the amber layer is named. Uniforms stay violet, skin stays warm. Trees and bushes are still in dark reds.'
L_HIJAU = 'SKY AND COLOUR ON THIS PAGE: a soft light blue ordinary sky with ordinary white clouds, and for the first time in the whole story everything that grows is GREEN: wet, deep, many greens, moss, ferns, giant trees. Warm sunlight through leaves. This is the happiest colour of the story.'
_LARANG = 'Never a blue sky, never green trees.'
BOLEH = {L_AMBER: _LARANG, L_BIRU: 'The sky is blue on this page; trees are never green.', L_PUTIH: 'The sky is pale blue on this page; trees are never green.', L_MALAM: 'Trees are never green.', L_HIJAU: 'The sky is blue and all plants are green on this page.'}
F_KO5 = 'NO AIRCRAFT AT ALL: never draw an aircraft, a spaceship, a missile or any part of one, not even small or in the distance, except the exact piece a panel asks for (a cockpit seen from inside, a plain wing to sit on, a plain metal surface). They are added later from the game. Where a panel says EMPTY STAGE, that area shows only the calm background described there, in full detail, with nothing hinting that something is missing.'
def dasar(langit): return [F_ST, langit, F_KO5, F_CD, F_PR, F_TG, F_WK, F_TL]
UL = 'mata Bayu terlihat, ada tangan yang kiri dan kanannya tertukar atau jumlah jarinya salah, ada pesawat atau kapal yang tidak diminta, ada tulisan, warna langitnya salah, wajah tokohnya tidak sama dengan lembarnya, atau panelnya kurang.'
ATURAN5 = ['Setiap tangan yang disebut KIRI atau KANAN dicek dengan aturan ibu jari di berkas promptnya.', 'Jangan menggambar cincin cahaya, lingkaran, atau halo. Dipasang lewat kode.', 'Kotak penerjemah hanya di telinga KANAN pilot. Untuk Bayu di penutup telinga kanan topinya. Sekar, Solheim, Marsekal, Mayor Wulan, Laras, Raka, dan Mamá Rosa tidak memakainya.', 'Tidak ada tulisan, angka, atau lambang di mana pun, juga tidak di layar dan kertas. Dipasang lewat kode.', 'Tidak ada pesawat atau kapal di gambar mana pun, kecuali bagian kecil yang ditulis di panelnya. Dipasang lewat kode dari model 3D.', 'Tidak ada bagian yang diburamkan, dan tidak ada panel yang mengulang gambar panel lain.']
def lembar(misi, judul, acuan, langit, fakta, isi, baris_, suasana, ulang=UL, **k): return dict(misi=misi, judul=judul, gerak=True, acuan=acuan, fakta=[*dasar(langit), *fakta], panel=tata(isi, *baris_, **k), suasana=suasana, ulang=ulang, langit=langit)
def tulis5(folder, HAL, MISI, aturan=(), cek=()):
    """seperti tulis(), dengan aturan langit per halaman dan pemeriksaan lembar acuan baru"""
    if '--tulis-ulang' not in sys.argv: sys.exit('Teks CX sudah dikoreksi langsung di berkas .txt (commit 113b14e3, dipakai CX). Menulis ulang akan membatalkan koreksinya. Kalau memang perlu: --tulis-ulang')
    tulis(folder, HAL, MISI, [*[f'CEK DULU: kalau {c} belum ada di branch codex/manga, berhenti dan katakan kepadaku.' for c in cek], *aturan, *ATURAN5])
    for n, x in HAL.items():
        f = f'{folder}/halaman-{n}-prompt.txt'; t = open(f).read(); assert t.count(_LARANG) == 1; t = t.replace(_LARANG, BOLEH.get(x['langit'], 'Never a blue sky; green only where the text says it.'))
        assert t.count(HEMAT) == 1; open(f, 'w').write(t)
