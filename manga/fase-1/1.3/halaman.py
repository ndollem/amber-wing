#!/usr/bin/env python3
"""Halaman manga misi 1.3, dua halaman untuk 24 potongan narasi. Pakai: python3 manga/fase-1/1.3/halaman.py
Rencana gerak tiap panel ada di RENCANA-GERAK.md; baris MOVES di sini adalah bahan yang diminta ke CX untuk gerak itu."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../../tools')
from halaman_cx import bulat, baris, buat, garis

ds = 'manga/desain/'; BY = ds + 'bayu.png : BAYU. Matanya selalu tersembunyi di balik kacamata terbang.'; GL = ds + 'gilang.png : GILANG, hanya wajahnya. Di sini memakai helm.'; TG = ds + 'togar.png : TOGAR, hanya wajahnya. Di sini memakai helm.'; RK = ds + 'raka.png : RAKA. Di sini memakai helm.'; MR = ds + 'wulan-marsekal.png : MARSEKAL, separuh kanan. Mayor Wulan tidak dipakai.'
GY = 'manga/fase-1/1.2/halaman-aula.png : GAYA GAMBAR dan energi halamannya. Tempat dan tokohnya tidak dipakai.'
JT = 'manga/acuan/pesawat/empat-jet.png : BENTUK dan CAT keempat jet. Dari kiri: Bayu, Raka, Gilang, Togar.'; AL = 'manga/acuan/pesawat/alap.png : jet BAYU dari empat sisi.'
HM = 'manga/fase-2/2.1-tengah/halaman-berangkat.png : HELM dan kokpit yang harus sama. Jetnya mengikuti lembar pesawat. Di sini waktunya senja dan tidak ada cahaya emas cair.'
TGH = 'manga/fase-2/2.1-tengah/halaman-reaksi.png : helm TOGAR, panel pertama.'
F_BY = 'BAYU: patched leather cap with two hanging ear flaps, big round goggles, violet uniform, amber band on his LEFT upper arm, bare hands. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'

# ---------- halaman "periksa": ruang periksa dan balik cermin ----------
a1, b1 = garis(3, 3), garis(33, 29); a2, b2 = garis(36, 32), garis(61, 58); a3, b3 = garis(64, 61), garis(97, 97)
A, B, C = baris(a1, b1, [(40, 36), (68, 72)]), baris(a2, b2, [(34, 38), (67, 62)]), baris(a3, b3, [(72, 76)], kiri=(25, 22))
PERIKSA = [
 (A[0], 'simetris, dari langit-langit\nBayu kecil di tengah', '''THE ROOM. Camera high in the corner of the ceiling, very wide lens, looking down; the only symmetrical room of the story. White, cold, almost empty. In the exact middle BAYU sits on a high examination bed, tiny, shoulders up, both boots dangling well above the blank floor. Beside him the DOCTOR, white coat, head cut off by the TOP border. The whole back wall is one single dark mirror without reflections. A round clock without numerals.
MOVES: BAYU's two lower legs with boots (hanging free over blank floor); the DOCTOR; the second hand of the clock.'''),
 (A[1], 'sangat dekat, tepat dari depan\nkabel di sela penutup telinga', '''THE WIRES. Close-up straight at BAYU's face, lens low, tilted 6 degrees, his face large in the middle. The cap and goggles stubbornly on. Four thin wires are taped into the gap between ear flap and cheek and hang down in loose arcs past his chin, two on each side. Mouth crooked: polite, embarrassed, a little defiant. Two white lamps shine in the goggle lenses. Behind him only blank pale wall.
MOVES: his whole head with cap and flaps; each of the four wires; the lamp reflections. Leave free space on both sides of the head, so it can turn left and right.'''),
 (A[2], 'dari dada dokter, ke bawah\ntiga pita kertas yang sama', '''THREE TIMES THE SAME. Camera at the DOCTOR's chest looking down along his arms, wide lens. FRONT: his two bare hands. The left hand holds two long strips of recorder paper hanging side by side, pinched at the top between thumb and fingers. The right hand brings a third strip next to them, not yet touching. On all three strips the same jagged line with the same single tall peak at the same height. The strips curl freely at the lower end. BEHIND: only the smooth white coat. No letters, no numbers.
MOVES: the right hand with its strip, as one piece, forearm up to the right border; the left hand with its two strips, as one piece, forearm up to the left border.'''),
 (B[0], 'tegak lurus dari atas meja\nmap tebal, pena siap', '''THE FILE. Camera straight above a smooth steel table, tilted 10 degrees. LEFT: a very thick old folder lies open, stuffed with yellowed papers, a loose string beside it; its brown cover is turned fully to the left and lies flat on the empty table, complete, with all four corners visible. RIGHT: a clean blank sheet; above it the DOCTOR's right hand comes in from the RIGHT border, whole hand and forearm, holding a pen correctly between thumb, index and middle finger, the tip a finger's width above the paper. No readable text anywhere.
MOVES: the cover, hinged on its right edge; the top paper; the hand with the pen, as one piece.'''),
 (B[1], 'dari bawah, dekat\ntangan menuju saku, tawa kecil', '''ADRIFT. Camera at BAYU's belt looking up, wide lens, tilted 8 degrees. FRONT, large: his bare right hand and forearm rise across his body, open, palm toward him, fingertips one finger's width BELOW the buttoned chest pocket on his left side. The pocket is whole and uncovered. ABOVE: his face looking down and aside, a small laugh at himself, one corner of the mouth up, one shoulder pulled up; two wires swing beside his chin. Behind him blank pale wall.
MOVES: the right hand with forearm up to the elbow, as one piece, over smooth cloth; his head; the two wires.'''),
 (B[2], 'dari pangkuan Bayu, ke atas\ndokter condong terlalu cepat', '''TOO FAST. Camera in BAYU's lap looking up, extreme wide lens, tilted 14 degrees. The DOCTOR leans in from the RIGHT border and fills more than half of the panel: white coat, collar, chin and a mouth already open in the next question; the TOP border cuts his face just above the upper lip. FRONT, lower left: his other hand presses a pen onto a small clipboard, knuckles tight. Between them empty pale wall.
MOVES: the DOCTOR's upper body, as one piece; the hand with pen and clipboard, as one piece, forearm up to the bottom border.'''),
 (bulat(11.6, 81, 9.4), 'punggung dokter\nlirikan ke cermin', '''A GLANCE. Round panel. Camera close behind the DOCTOR's shoulder. FRONT: the back of his head, his ear and one white shoulder, the head turned a little to the right, just enough to show the edge of his glasses with one hard spark of light. BEHIND: the smooth dark mirror, and in it only BAYU, small, bright and alone on the bed, looking straight at us.
MOVES: the DOCTOR's head; his shoulder; the spark; BAYU's reflection.'''),
 (C[0], 'PANEL TERBESAR. dari balik cermin\nsosok gelap, ruang terang', '''BEHIND THE MIRROR. The biggest panel. We have passed through the glass: a dark, narrow, empty room. Camera low near the floor, wide lens, tilted 5 degrees. In the middle one large window without any bars; through it, far away, the bright white examination room with tiny BAYU on his bed, legs dangling, and nothing else. RIGHT, in front of the window's edge and much larger: the MARSHAL from behind, upright, peaked cap, both hands on the head of his cane, a black figure with one thin white edge of light. LEFT, half lost in the dark: the flat outline of an AIDE. The cold light falls through the window onto the floor in one long pale shape full of slow dust.
MOVES: the MARSHAL with his cane, as one piece, against plain dark wall and glass; the AIDE; BAYU's legs; the dust in the light.'''),
 (C[1], 'dari bawah dagu\nwajah terbelah cahaya', '''HIS CHIN. Tall close-up of the MARSHAL from below his chin, tilted 10 degrees. Exactly his sheet: peaked cap, grey temples, hard mouth. The light from the window cuts his face down the middle: one half white, one half black. The chin is raised, proud and cold, lips just parted, one eye glinting in the dark half. FRONT, at the bottom: his gloved right hand closes around the round metal head of the cane. Behind him plain darkness. BREAKOUT: the peak of his cap crosses the TOP border.
MOVES: the head with cap; the gloved hand with the cane, as one piece; the edge of light on the face.'''),
]
# ---------- halaman "langit": empat jet di atas selat ----------
a1, b1 = garis(3, 3), garis(26, 23); a2, b2 = garis(29, 26), garis(60, 55); a3, b3 = garis(63, 58), garis(97, 97)
A, B, C = baris(a1, b1, [(36, 32), (65, 69)]), baris(a2, b2, [(43, 47)]), baris(a3, b3, [(30, 27), (68, 68)])
C = [C[0], *[[(x + 50, 60), (x + 73.2, 60), (x + 71, 97), (x + 47.8, 97)] for x in (0, 24.8)]]  # dua panel kembar, bentuknya sama persis
MATA = "The eyes sit in the middle of the panel, wide open to the camera. Between each eyebrow and its eye there is a band of plain skin as high as the eye itself. No hair in front of the eyes."
LANGIT = [
 (A[0], 'sangat dekat\nmata Gilang, senang', f'''GILANG'S EYES. Extreme close-up through a clear helmet visor, tilted 6 degrees: only two eyes, eyebrows and the bridge of the nose. Narrowed with glee, laughter lines, one eyebrow higher than the other, orange light from the left. {MATA}
MOVES: each eyebrow; each upper lid; the curved light reflection on the visor.'''),
 (A[1], 'sangat dekat\nmata Togar, gugup', f'''TOGAR'S EYES. Extreme close-up through a clear helmet visor, tilted the other way: two round frightened eyes, thick eyebrows pushed up in the middle, one heavy drop of sweat on the temple. {MATA}
MOVES: each upper lid, he will blink very often; the drop of sweat.'''),
 (A[2], 'sangat dekat\nmata Raka, tidak berkedip', f'''RAKA'S EYES. Extreme close-up through a clear helmet visor, dead level and still: two steady dark eyes under straight eyebrows, unblinking, the low sun as one small sharp disc in each pupil. {MATA}
MOVES: the two sun discs; the light reflection on the visor.'''),
 (B[0], 'dari permukaan laut\nempat titik di langit luas', '''FOUR DOTS. Camera just above the waves, extreme wide lens. The lower third: orange sea without end, with one broad path of sunlight. Above it a huge empty amber sky, smooth, without clouds behind the aircraft. High up four small jets, all flying to the RIGHT: one alone in front, three close together well behind it. Each is a complete little silhouette with its own short vapour trail and clear sky all around.
MOVES: each of the four jets with its trail; the glitter on the water; one wave crest in front.'''),
 (B[1], 'PANEL TERBESAR. dari samping ekor\nRaka menempel di belakang Bayu', '''ON HIS TAIL. The biggest panel. Camera hangs in the air beside and below the jets, wide lens, tilted 14 degrees, everything rushing to the RIGHT. RIGHT: the tail and engine of BAYU's jet, close, cut by the RIGHT border. LEFT, enormous and almost touching it: RAKA's jet, its long nose pushed toward BAYU's engine, RAKA's helmet and red scarf small but clear under the canopy. The gap between nose and engine is one hand wide and shows only plain sky. Low sun behind them, bellies in violet shadow, edges burning orange. BREAKOUT: the tail fins of RAKA's jet cross the TOP border.
MOVES: RAKA's jet, complete; BAYU's jet; two streaming vapour trails.'''),
 (C[0], 'dari lutut Bayu, ke atas\ntangan di tuas, wajah di atasnya', '''HIS HAND TIGHTENS. Camera at BAYU's knee looking up, wide lens, tilted 8 degrees. FRONT, large: his bare right hand closed around the control stick, all four fingers in front and the thumb over the top, the forearm running to his elbow. ABOVE: his face, corners of the mouth tense, lips parted for a careful question, sunset in both goggle lenses, the two ear flap straps hanging free. BACK: smooth canopy glass and empty amber sky.
MOVES: hand, stick and forearm, as one piece; his head; the two straps; the light in the lenses.'''),
 (bulat(38.4, 79, 8.4), 'kaca spion bulat\ntiga siluet, matahari', '''THE MIRROR. Round panel, filled completely by a round cockpit mirror with a thin metal rim. In it three black jet silhouettes seen exactly from the front, one large in the middle, two smaller beside it, not touching each other, and exactly behind them the huge low sun as one smooth disc.
MOVES: each of the three silhouettes, in front of the smooth disc and plain sky.'''),
 (C[1], 'Raka, visor TERBUKA\nkembar dengan panel 9', '''VISOR UP. Close-up of RAKA in his cockpit, camera slightly below his chin. White helmet with the red band, red scarf, head leaning back, smiling with one side of his mouth, eyebrows relaxed, the sun behind his right shoulder. The dark sun visor is pushed up on the helmet, completely visible above his forehead. Two bare fingertips touch the small lever at its left end. Behind him smooth amber sky.
MOVES: the dark visor; the head; the free end of the scarf.'''),
 (C[2], 'Raka, visor TERTUTUP\nkembar dengan panel 8', '''VISOR DOWN. The TWIN of panel 8: the same panel shape and size, the same camera, the same head, helmet, scarf, fingertips, sun and sky in exactly the same place and size. Only one thing has changed: the dark visor is down. His eyes and nose are gone behind it; only the mouth shows, no longer smiling. In the curved dark visor the whole orange sea is reflected, and in its middle one tiny lonely jet.
MOVES: the reflection with the tiny jet; the free end of the scarf.'''),
]
MISI = 'misi 1.3 "Tiga Lawan Satu"'
HAL = {
 'periksa': dict(misi=MISI, judul='Ruang periksa, dan orang di balik cermin', gerak=True, acuan=[BY, MR, GY], fakta=[F_BY, 'THE DOCTOR: long white coat, thin, bare hands, thin glasses. His full face is NEVER shown: it is always cut by the border or turned away.', 'THE MARSHAL: exactly his sheet, dark uniform with red piping, peaked cap, dark glove, cane with a round metal head. Only in panels 8 and 9.', 'THE ROOM: white, cold, tidy, large blank surfaces. Violet shadows, never blue light. No posters, no machines with screens, no text, no numbers.'], panel=PERIKSA,
  suasana='Night. Silence and white light, everything a little too clean. Panels 1 to 7 are bright and cold; panels 8 and 9 are almost black. It grows more threatening the calmer it gets.', ulang='panelnya menjadi kotak-kotak rata, mata Bayu terlihat, wajah dokter terlihat utuh, tangan salah atau tidak tersambung ke badannya, atau penanya tidak dipegang.'),
 'langit': dict(misi=MISI, judul='Tiga di belakang, satu di depan', gerak=True, acuan=[GL, TG, RK, BY, JT, AL, HM, TGH, GY], fakta=[F_BY, 'GILANG, TOGAR and RAKA wear the helmets of the attached page: GILANG white with a maroon band, TOGAR plain grey, RAKA white with a red band and his red scarf. Bare hands.', 'THE JETS: all four are the same model, exactly the attached game sheets: twin-engine light fighter, long pointed nose, amber bubble canopy, square side intakes, two outward-slanted tail fins with coloured tips, one slim white missile under each wing. BAYU: grey camouflage, red fin tips. RAKA: plain light grey, red fin tips. GILANG: plain light grey, yellow fin tips. TOGAR: plain light grey, blue fin tips.', 'SUNSET over a strait: amber and orange sky, violet shadows, orange sea. No clouds behind aircraft or heads. No glowing flood, no buildings.'], panel=LANGIT,
  suasana='Sunset, wide and beautiful, and wrong. The seniors enjoy it; BAYU is alone. Panels 1 to 3 beat like a drum: eyes, eyes, eyes.', ulang='panelnya menjadi kotak-kotak rata, mata Bayu terlihat, tangan salah, panel 8 dan 9 tidak kembar, atau bentuk jetnya berbeda-beda.'),
}
if __name__ == '__main__':
    buat(D, HAL); R = 'manga/fase-1/1.3'
    open(f'{D}/KIRIM-KE-CX.txt', 'w').write(f'''Amber Wing, misi 1.3 "Tiga Lawan Satu": 2 halaman manga dinamis, 18 panel.

BRANCH: codex/manga. Gabungkan dulu perubahan terbaru dari claude/dazzling-ritchie-0w5tpo.
Kalau push ditolak karena sesi lain sudah lebih dulu, gabungkan origin/codex/manga lalu push lagi. Jangan force push. Jangan menyentuh folder misi lain.

GAMBAR 1, kerjakan ini saja: {R}/halaman-periksa-prompt.txt -> {R}/halaman-periksa.png
Lalu BERHENTI dan tunjukkan gambarnya. Tunggu penilaianku.

GAMBAR 2, SUDAH ADA, jangan dibuat ulang tanpa diminta: {R}/halaman-langit-prompt.txt -> {R}/halaman-langit.png
Dikerjakan ulang hanya kalau aku menulis "ulang langit". Bentuk dan cat pesawatnya sudah ditetapkan, lihat berkas promptnya.

ATURAN
- Satu gambar satu kali pembuatan, tanpa variasi. Aturan mengulang ada di tiap berkas.
- Baca hanya berkas ini, berkas prompt gambar yang dikerjakan, dan gambar acuannya.
''')
