#!/usr/bin/env python3
"""Halaman manga misi 1.4, dua halaman untuk 17 potongan narasi. Pakai: python3 manga/fase-1/1.4/halaman.py
Rencana gerak tiap panel ada di RENCANA-GERAK.md; baris MOVES di sini adalah bahan yang diminta ke CX untuk gerak itu."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../../tools')
from halaman_cx import bulat, baris, buat, garis

ds = 'manga/desain/'; BY = ds + 'bayu.png : BAYU. Matanya selalu tersembunyi di balik kacamata terbang.'; SK = ds + 'sekar.png : SEKAR.'; WL = ds + 'wulan-marsekal.png : MAYOR WULAN, separuh kiri. Marsekal tidak dipakai.'
GY = 'manga/fase-1/1.2/halaman-aula.png : GAYA GAMBAR dan energi halamannya. Tempatnya tidak dipakai.'
F_BY = 'BAYU: patched leather cap with two hanging ear flaps, big round goggles, violet uniform, amber band on his LEFT upper arm, bare hands. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'
F_SK = "SEKAR: exactly her sheet, round glasses, yesterday's work clothes, oil on her hands, dark rings under her eyes. Her glasses are on her nose in every panel except panel 5."

a1, b1 = garis(3, 3), garis(40, 35); a2, b2 = garis(43, 38), garis(97, 97)
A, B = baris(a1, b1, [(60, 55)]), baris(a2, b2, [(24, 28), (62, 58)])
MALAM = [
 (A[0], 'PANEL TERBESAR. dari ujung landasan\ndua baris lampu, satu senter', '''NO MOON. The biggest panel. Camera low on the runway, extreme wide lens, looking straight down it. Almost everything is black. Two rows of small amber runway lamps run away from us and meet in one point in the middle. LEFT, near us: a narrow boarding ladder stands in the dark, lit only by the beam of one small flashlight; the aircraft it leans on is completely swallowed by the night, no shape of it can be seen. MAYOR WULAN, small, stands on the ladder with the flashlight.
MOVES: WULAN with her flashlight, against plain black; the beam; the lamps (each a separate round point of light on plain black).'''),
 (A[1], 'dari pangkuan Bayu\nsabuk ditarik keras', '''SHE PULLS IT TIGHT. Camera in BAYU's lap looking up, wide lens, tilted 10 degrees. FRONT, large: WULAN's two bare hands reach in from the TOP border, forearms complete, both fists closed around the two ends of his shoulder harness and yanking them toward her. BEHIND the hands BAYU's chest is pulled forward, shoulders up, chin tucked in, mouth squeezed in surprise. A cold light from the flashlight above, darkness around.
MOVES: both hands with forearms and strap ends, as one piece, over his smooth uniform; BAYU's head and shoulders.'''),
 (B[0], 'TINGGI. Wulan di bawah\nlangit kosong di atasnya', '''NOT ONE STAR. Tall panel. In the lower half: close-up of WULAN's face from below, lit from underneath by her flashlight, tight bun, strict, in the middle of a sentence, and under the strictness worried; she glances up. The whole upper half is nothing but enormous empty sky: dull violet-black, smooth, not one star, only a faint veil of ash.
MOVES: her head; the light on her face; the veil of ash, on the empty sky.'''),
 (B[1], 'sangat dekat, panel instrumen\nujung senter hampir mengetuk', '''TRUST THESE. Extreme close-up along the instrument panel, camera almost touching the glass, tilted 12 degrees. Five round dials glow soft green, each with one white needle and simple tick marks, no numbers, no letters. From the RIGHT border comes WULAN's bare hand, wrist and forearm complete, holding a metal flashlight by its body; its round end is one finger's width in front of the largest dial. Everything else black.
MOVES: the hand with the flashlight, as one piece, over plain dark metal; each needle.'''),
 (B[2], 'dari luar kaca kokpit\njempol, cahaya hijau', '''READY. Close-up of BAYU through the closed canopy glass, camera just outside and slightly below. Green light of the dials from below on his chin, one green spark in each goggle lens. His bare right hand is held up beside his face, thumb up, whole hand and forearm visible, not touching the face. Mouth brave and small. Around him only black; of the aircraft nothing but one curved edge of glass.
MOVES: the hand with forearm, as one piece, over plain black; his head; the reflection on the glass.'''),
]
a1, b1 = garis(3, 3), garis(36, 32); a2, b2 = garis(39, 35), garis(68, 64); a3, b3 = garis(71, 67), garis(97, 97)
A, B, C = baris(a1, b1, [(58, 63)]), baris(a2, b2, [(48, 43), (70, 70)]), baris(a3, b3, [(30, 34), (64, 60)])
B = [B[0], bulat(58.2, 51.6, 9.2), baris(a2, b2, [(71, 71)])[1]]
PAGI = [
 (A[0], 'dari lantai, sol sepatu di depan\nBayu tidur di tumpukan ban', '''WAKE UP. Camera on the workshop floor, wide lens. FRONT, large: the soles of BAYU's two brown boots, side by side, clearly at the end of his own stretched legs. From the LEFT border comes SEKAR's leg up to the knee; the toe of her canvas sneaker is one finger's width away from his nearer sole. BACK, smaller but sharp: BAYU asleep on a pile of tyres, mouth a little open, cap crooked, goggles tilted but still covering his eyes, one arm hanging down. Slanted amber morning light, dust.
MOVES: SEKAR's leg with sneaker, as one piece, over the plain floor; BAYU's boots; his head; his hanging arm.'''),
 (A[1], 'dari balik tiga gelas kopi\nSekar belum tidur', '''SHE NEVER SLEPT. Camera on the workbench between three empty coffee cups, very large and cut by the border in FRONT. BEHIND them SEKAR's face, close, chin heavy on her fist, elbow on the bench, forearm complete; eyelids half down, mouth pulled crooked by the fist, a pale green light from the right on her cheek. Behind her plain dark wall.
MOVES: her head with fist and forearm, as one piece; each eyelid (leave a band of plain skin between eyebrow and eye); one loose strand of hair.'''),
 (B[0], 'PANEL TERBESAR. layar menghadap kita\nSekar memutarnya', '''EMPTY. The biggest panel. Camera where BAYU sits, wide lens, tilted 6 degrees. FRONT, large: a small old round-cornered monitor; on its dark screen one single perfectly flat green line, nothing else, no text, no numbers. SEKAR stands behind it and holds it with both hands, one on each side, thumbs in front, turning it toward us; her face above it, not joking this time, tired, straight at us. Behind her soft dusty light on a plain wall.
MOVES: the monitor with both hands and forearms, as one piece, over her smooth shirt; her head; the green line on the empty screen.'''),
 (B[1], 'kacamata Bayu\ngaris datar di dua kaca', '''HOPE. Round panel. BAYU's face very close, leaning in. In each goggle lens the same flat green line. One bare index finger is one finger's width below the rim of the right lens, about to push the goggles straight, hand and wrist complete, coming from below. Mouth half open, hopeful.
MOVES: the hand with wrist, as one piece; his head; the line in each lens.'''),
 (B[2], 'miring, kacamatanya dilepas\nmatanya ke arah pintu', '''THE DOOR FIRST. Close-up of SEKAR from slightly above, tilted 10 degrees. Her glasses hang from the fingers of her left hand, low in FRONT. With the back of her oily right hand she rubs one eye; the other eye is wide awake and looks sideways, out of the panel to the LEFT. Shoulders high. Behind her plain shadow.
MOVES: the rubbing hand with forearm; the left hand with the glasses, as one piece; her head.'''),
 (C[0], 'dari lantai\npintu didorong dengan kaki', '''SHUT IT. Camera flat on the floor, wide lens, tilted 8 degrees. RIGHT: a tall plain metal door, one smooth slab, half closed. SEKAR from behind the knee down: standing on one leg, the other leg stretched backward, sole of the sneaker flat against the door. A long bright strip of sunlight falls through the gap over the smooth empty floor toward us and grows narrower.
MOVES: the door, hinged on its right edge; the stretched leg with sneaker; the strip of light.'''),
 (C[1], 'kepala berdekatan\nberbisik dalam gelap', '''SOMEBODY DID IT. Very close two-shot from slightly below, heads almost touching, dim light, one thin line of sun across both faces. LEFT: SEKAR whispering behind her raised hand, eyes frightened behind the round glasses. RIGHT: BAYU listening, goggles dark, mouth no longer hopeful. A clear gap of plain darkness between the two heads.
MOVES: SEKAR's head with raised hand, as one piece; BAYU's head; the line of light.'''),
 (C[2], 'dari dalam, lewat jendela berdebu\nmobil dinas di kabut', '''WHO HAS THE KEY? Camera inside the dark workshop behind two heads. FRONT: the black outlines of SEKAR and BAYU from behind, left and right, close, cut by the bottom border. Between them one large dusty window without bars. Outside: pale amber mist, and in it an official black car seen from the side, complete, on plain misty ground, dark windows, nobody visible.
MOVES: the car, complete, in front of plain mist; each of the two outlines; dust in the light.'''),
]
MISI = 'misi 1.4 "Malam Tanpa Lampu"'; UL = 'panelnya menjadi kotak-kotak rata, mata Bayu terlihat, tangan atau kaki salah atau tidak tersambung ke badannya, '
HAL = {
 'malam': dict(misi=MISI, judul='Malam tanpa bulan', gerak=True, acuan=[WL, BY, GY], fakta=['MAYOR WULAN: exactly her sheet, dark violet uniform, very tight bun, bare hands.', F_BY, 'NO AIRCRAFT SHAPE: the aircraft is never shown from outside, not even as a silhouette. Only a ladder, a harness, dials and one edge of glass.', 'DARKNESS: large areas of plain violet-black. No moon, no stars, no clouds, no city lights.'], panel=MALAM,
  suasana='A moonless, starless night, damp and silent. The only light is a flashlight, small amber runway lamps and green dials. Strict words that hide a worry.', ulang=UL + 'ada bintang atau bulan, atau bentuk pesawatnya terlihat.'),
 'pagi': dict(misi=MISI, judul='Rekaman yang kosong', gerak=True, acuan=[SK, BY, GY], fakta=[F_SK, F_BY, 'THE WORKSHOP: small, cluttered at the edges only; behind faces, hands and moving things plain dusty wall or shadow. Tyres, three empty coffee cups, one old monitor. No text, no numbers, no posters.'], panel=PAGI,
  suasana='Early morning, slanted amber sunlight full of dust, sleepy and warm. From panel 5 on the warmth leaves: they are whispering, and somebody may be listening.', ulang=UL + 'garis di layarnya tidak datar, atau ada tulisan.'),
}
if __name__ == '__main__':
    buat(D, HAL); R = 'manga/fase-1/1.4'
    open(f'{D}/KIRIM-KE-CX.txt', 'w').write(f'''Amber Wing, misi 1.4 "Malam Tanpa Lampu": 2 halaman manga dinamis, 13 panel. Tidak ada bentuk pesawat di dalamnya, jadi tidak perlu menunggu apa pun.

BRANCH: codex/manga. Gabungkan dulu perubahan terbaru dari claude/dazzling-ritchie-0w5tpo.
Kalau push ditolak karena sesi lain sudah lebih dulu, gabungkan origin/codex/manga lalu push lagi. Jangan force push. Jangan menyentuh folder misi lain.

GAMBAR 1, kerjakan ini saja: {R}/halaman-malam-prompt.txt -> {R}/halaman-malam.png
Lalu BERHENTI dan tunjukkan gambarnya. Tunggu penilaianku.

GAMBAR 2, setelah aku menulis "lanjut": {R}/halaman-pagi-prompt.txt -> {R}/halaman-pagi.png
Lalu BERHENTI.

ATURAN
- Satu gambar satu kali pembuatan, tanpa variasi. Aturan mengulang ada di tiap berkas.
- Baca hanya berkas ini, berkas prompt gambar yang dikerjakan, dan gambar acuannya.
''')
