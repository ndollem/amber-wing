#!/usr/bin/env python3
"""Halaman manga misi 2.3, pembuka dan penutup: dua halaman, 19 panel. Pakai: python3 manga/fase-2/2.3/halaman.py
Urutannya sama dengan daftar Gambar di docs/naskah/vo/2.3.md. Yang tidak diminta ke CX karena dibuat lewat kode dari gambar yang ada:
tiga goyangan Raka (panel 5 halaman dermaga diputar kiri, kanan, kiri), rumah yang gelap dan lampunya yang dicabut (panel 4 halaman api), dan langit malam tanpa bintang."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../../tools')
from halaman_cx import bulat, baris, buat, garis

ds = 'manga/desain/'; BY = ds + 'bayu.png : BAYU. Matanya selalu tersembunyi di balik kacamata terbang.'; RK = ds + 'raka.png : RAKA.'
WT = 'manga/acuan/pesawat/walet.png : JET pelampung, dari empat sisi. Ini milik BAYU. Milik RAKA sama persis, hanya warna aksen ambernya menjadi merah.'
GY = 'manga/fase-2/2.2/halaman-laras.png : GAYA GAMBAR dan energi halamannya. Tempat dan tokohnya tidak dipakai.'
MLM = 'manga/fase-2/2.2/halaman-kopi.png : GAYA GAMBAR, malam yang hangat, dan rupa RAKA serta BAYU yang lelah. Tempatnya tidak dipakai.'
F_BY = 'BAYU: patched leather cap with two hanging ear flaps, big round goggles, violet flight uniform with amber collar edge, amber band on his LEFT upper arm. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'
F_RK = 'RAKA: exactly his sheet, violet flight uniform, messy hair, bare hands. No scar on his face.'
F_WT = 'THE JETS: exactly the aircraft of the sheet: slim, long pointed nose, dark blue back with a zigzag lower edge, two white floats under the belly, no missiles. BAYU accent colour amber, RAKA accent colour red. No letters, no numbers.'
F_PL = 'THE ISLANDS: Raja Ampat, hundreds of steep pale-grey stone islands like teeth, tops covered with crimson leaves, never green. Smooth clear teal water. Smooth warm amber morning sky without clouds, never blue.'
F_MB = 'THE BEACH AT NIGHT: a tiny pale sand beach between two black rocks. Smooth golden-brown night sky without a single star. The only light is a small campfire behind a half ring of stones, warm from below. Never a blue sky, never green plants.'

a1, b1 = garis(3, 3), garis(34, 31); a2, b2 = garis(37, 34), garis(66, 63); a3, b3 = garis(69, 66), garis(97, 97)
A, B, C = baris(a1, b1, [(27, 23), (72, 76)]), baris(a2, b2, [(26, 30), (68, 64)]), baris(a3, b3, [(34, 30), (61, 65)]); C[1] = bulat(47, 83, 8.6)
DERMAGA = [
 (A[0], 'setengah di bawah air\nikan di bawah, pulau di atas', '''HALF UNDER WATER. Camera exactly at the water line, wide lens. The LOWER half is under water: three small silver-violet fish in FRONT, separate from each other, and the smooth white float of a jet hanging down from above, clear teal water behind. The UPPER half is above water: two steep stone islands with crimson tops, plain amber sky. One wavy clean line of water runs across the middle.
MOVES: each fish, over plain water; the float; the water line.'''),
 (A[1], 'PANEL TERBESAR. dari ujung dermaga\ndua jet terapung', '''TOO PEACEFUL. The biggest panel. Camera low at the end of a wooden pier, wide lens. The planks run from the lower border into the depth. At the end, LEFT and RIGHT of the pier, float the two slim jets on their floats, each complete: LEFT the red one, RIGHT the amber one, noses toward the open water. Behind them a gate of stone islands with crimson tops. The amber sky lies as one smooth mirror on the teal water. Nobody there.
MOVES: each jet, complete, over smooth water; its reflection below it.'''),
 (A[2], 'tepat dari atas\ntangan Raka menggambar dengan arang', '''THE CHARCOAL MAP. Camera straight above the pale planks. RAKA's bare right hand with forearm comes in from the RIGHT border, a stub of charcoal between thumb and two fingers. On the wood: one long winding black line between small rough ovals and, at its end, three circles; the charcoal touches the third circle, which is not quite closed. No letters, no numbers. One end of the red scarf hangs in at the upper corner.
MOVES: the hand with charcoal and forearm, as one piece, over smooth wood; the scarf end.'''),
 (B[0], 'dekat, dari samping bawah\nubi rebus menunjuk peta', '''HE POINTS WITH HIS BREAKFAST. Camera close to the planks, looking up, tilted 8 degrees. In FRONT, large: BAYU's bare right hand holds a half eaten violet sweet potato like a pointer, its tip one finger's width above the drawing, hand and forearm complete, two crumbs falling. ABOVE it BAYU's face, cheeks full, one side of the mouth chewing, a crumb on the amber collar edge, honestly puzzled. Plain amber sky.
MOVES: the hand with the potato, as one piece; his head with cap; his jaw, so keep smooth skin around the mouth; the two ear flaps.'''),
 (B[1], 'dari bawah, Raka di kiri bingkai\nlengan terbentang, matahari di balik bahu', '''I'M HERE. This composition returns later in the story, so follow it exactly. Camera on the planks looking up, wide lens, NOT tilted. RAKA stands LEFT of the centre, facing us, seen down to the knees, both arms stretched out straight to the sides like the wings of an airplane, hands flat and open, both arms complete from shoulder to fingertips. The low sun stands directly behind his right shoulder, which is the shoulder on OUR left. Red scarf blowing to our right. Half a grin, a little embarrassed. The whole right half behind his arm is plain amber sky.
MOVES: RAKA, complete, with both arms and scarf as one piece, he will tilt left, right, left; the scarf end.'''),
 (B[2], 'sangat dekat, sejajar mata\nwajahnya tiba-tiba serius', '''SUDDENLY SERIOUS. Extreme close-up of RAKA, straight from the front, forehead to chin. The grin is gone. Steady eyes looking directly at us, eyebrows slightly raised in the middle, lips just closing after a promise. Wind in three strands of hair. Red scarf at the lower border. Plain amber sky.
MOVES: his head; the three strands of hair; his lower jaw.'''),
 (C[0], 'tepat dari atas\ndua bayangan di papan', '''THE WRONG WAY. Camera above the planks, looking down at the ground only. Two long clean violet shadows of two people with outstretched arms lie side by side on the pale smooth wood, both complete, with a clear gap between them: the LEFT one with messy hair and a scarf leans to the left, the RIGHT one with a cap and two flaps leans to the right. At the lower border only the tips of two pairs of boots.
MOVES: each shadow, complete, over smooth wood.'''),
 (C[1], 'panel bulat\nRaka meluruskan lengan Bayu', '''LIKE THIS. Round panel, close, from slightly below. RAKA, biting back a laugh, cheeks puffed, eyes narrow, taps BAYU's outstretched arm from below with his flat bare right hand, whole hand and forearm, one finger's width before the touch. BAYU, arms still spread, head turned to him, mouth a small offended line. Plain amber sky between them.
MOVES: RAKA's hand with forearm, as one piece; RAKA's head; BAYU's outstretched arm, as one piece from the shoulder; BAYU's head.'''),
 (C[2], 'sangat jauh, tenang\ndua orang di ujung dermaga', '''TWO AIRPLANES. Very far, level, calm. The thin line of the pier over the wide smooth water; at its end, tiny and complete, two people with outstretched arms, now both tilted the same way, and beside them the two jets. Huge stone islands with crimson tops left and right, much plain amber sky.
MOVES: each of the two tiny people, over plain sky; the two jets; the ripples around the floats.'''),
]
a1, b1 = garis(3, 3), garis(32, 29); a2, b2 = garis(35, 32), garis(64, 61); a3, b3 = garis(67, 64), garis(97, 97)
A, B, C = baris(a1, b1, [(30, 34), (64, 60)]), baris(a2, b2, [(25, 21), (45, 49), (72, 69)]), baris(a3, b3, [(30, 34), (59, 56)]); B[1] = bulat(34.8, 48.6, 9)
API = [
 (A[0], 'dari udara, rendah\npantai kecil dan satu titik api', '''A BEACH AS BIG AS A VOLLEYBALL COURT. Camera in the air, rather low, looking steeply down. Between black rocks one small pale beach like a coin; on it one tiny point of fire behind stones, two tiny people beside it, and at the edge of the water BAYU's slim jet with amber accents on its floats. Black smooth water all around.
MOVES: the point of fire with its glow, over plain sand; the jet; one line of foam along the beach.'''),
 (A[1], 'dekat, sejajar tangan\nair minum di atas luka', '''THEIR LAST WATER. Close-up at the height of the hands. BAYU's LEFT hand, palm up, a cut across the palm with a little blood, whole hand and forearm from the LEFT border. From the RIGHT RAKA's bare hand tilts a dented metal bottle; one clean thin stream of water falls into the palm. Firelight from below on skin and metal. Plain dark behind.
MOVES: RAKA's hand with the bottle, as one piece; the stream; BAYU's hand, as one piece; three drops.'''),
 (A[2], 'sangat dekat, mata Raka\napi di dalamnya', '''HE REMEMBERS. Extreme close-up of RAKA's eyes and the bridge of his nose, turned a little to the LEFT, hair hanging in front. In both eyes the same small flame is mirrored. Lids slightly lowered, a sad softness; the skin warm from below. Plain dark behind.
MOVES: the flame in each eye, over the plain dark iris; two strands of hair; his head.'''),
 (B[0], 'kilas balik hangat\nrumah di atas bukit, lampu teras', '''COME HOME. A memory in warmer, softer colours. Camera below a hill at dusk, looking up a narrow path. On top one simple wooden house with a red tiled roof, dark violet against a plain orange-brown evening sky. Beside its door one single bright porch lamp on a small bracket, round and complete, the brightest thing in the picture, its light lying on the wall and the steps. In FRONT, small, from behind, a boy of eight with messy hair who has stopped running. No other light, no person in the door.
MOVES: the lamp with its light, it will be switched off and on, so keep the wall around it plain; the boy, complete.'''),
 (B[1], 'panel bulat\nkain merah robek', '''THE TEAR. Round panel, extreme close-up. RAKA's two bare hands, whole hands with wrists, pull a red woollen scarf apart in the middle; the tear is half way through, a jagged gap of plain dark between the halves, seven single threads still stretched across it, two already snapped. Firelight from below.
MOVES: the left half with hand, as one piece; the right half with hand, as one piece; the threads.'''),
 (B[2], 'dekat, dari sudut Raka\nBayu menarik tangannya', '''DON'T. Camera at RAKA's eyes, looking at BAYU across the fire, tilted 9 degrees. BAYU pulls his wounded LEFT hand back to his chest, whole hand and forearm, fingers curled; the other hand is raised against us, palm open. Mouth open, shoulders up, really shocked. Firelight fills both goggle lenses; his eyes are NOT visible. Plain dark behind him.
MOVES: the raised hand with forearm, as one piece; the wounded hand with forearm, as one piece; his head with cap; the ear flaps.'''),
 (B[3], 'sejajar bahu\ndua potong merah', '''TWO HALVES. Medium two-shot across the campfire, camera low, wide lens. LEFT BAYU, his LEFT hand wrapped in one half of the red scarf, his right fingers just pulling the knot straight, both hands complete. RIGHT RAKA, sitting cross-legged, ties the other half, now short, around his own neck with both hands, looking down at it with half a smile. Between them the small fire behind stones, plain dark above it.
MOVES: BAYU's right hand at the knot, as one piece; RAKA's two hands with the scarf ends; each head; the fire.'''),
 (C[0], 'tepat dari atas\nRaka berbaring di pasir', '''EASIER TO SAY TO THE SKY. Camera straight above. RAKA lies on his back in the pale sand, seen from the waist up, both hands under his head, elbows wide, short red scarf half on the sand, eyes open and looking straight up past us, unguarded, lips parted in the middle of a confession. Warm firelight only from the RIGHT border, where two stones and the edge of the fire are visible. Smooth sand around him.
MOVES: his head; his chest, breathing; his lower jaw; the firelight at the edge.'''),
 (C[1], 'dekat, dari samping bawah\nRaka menahan tawa', '''NOT SO LOUD. Close two-shot, tilted 7 degrees. RIGHT RAKA has sat up and presses his own bare hand over his mouth, whole hand and forearm, eyes squeezed shut, tears of laughter, shoulders shaking. LEFT BAYU laughs too, quiet and crooked, chin down, his bandaged red LEFT hand held against his ribs. Firelight on both, plain dark between and behind them.
MOVES: RAKA's head with the hand, as one piece; RAKA's shoulders; BAYU's head with cap; BAYU's shoulders.'''),
 (C[2], 'sangat tinggi, tenang, tanpa miring\ntitik api, dilihat dari jauh sekali', '''SOMETHING SEES THEM. The last picture. Camera extremely high, looking straight down, perfectly level and still, everything bathed in calm translucent amber. A dark smooth sea with many black islands like crumbs; in the exact centre one pale speck of beach with one tiny warm point of fire and two dots beside it. Beautiful and very cold. Nothing explains who is watching: no object, no shadow, no frame.
MOVES: the point of fire; two thin flat veils of haze, which will drift over the sea.'''),
]
MISI = 'misi 2.3 "Labirin Batu"'; UL = 'panelnya menjadi kotak-kotak rata, tangan atau kaki salah atau tidak tersambung ke badannya, mata Bayu terlihat, '
HAL = {
 'dermaga': dict(misi=MISI, judul='Goyang tiga kali', gerak=True, acuan=[RK, BY, WT, GY], fakta=[F_PL, F_RK + ' Complete long red scarf.', F_BY + ' Bare hands, no bandage.', F_WT], panel=DERMAGA,
  suasana='A quiet morning between two friends in the middle of a war. Light, funny, open; only panel 6 is serious.', ulang=UL + 'di panel 5 Raka tidak di kiri atau mataharinya tidak di balik bahu yang di kiri kita, atau langitnya biru.'),
 'api': dict(misi=MISI, judul='Syal yang dibelah dua', gerak=True, acuan=[RK, BY, WT, MLM], fakta=[F_MB + ' Panel 4 is the only exception: a memory at dusk.', F_RK + ' Red scarf complete until panel 5; from panel 7 on only a SHORT half of it around his neck.', F_BY + ' Bare hands. The wound is in his LEFT palm; from panel 7 on the LEFT hand is wrapped in the other half of the red scarf.', F_WT + ' Only panel 1, tiny.'], panel=API,
  suasana='A campfire talk at the end of a dangerous day: low voices, warm faces, much darkness. The last picture is calm and cold.', ulang=UL + 'balutan merahnya di tangan kanan Bayu, ada bintang di langit, atau ada benda yang mengintip di panel terakhir.'),
}
if __name__ == '__main__':
    from halaman_cx import kirim
    buat(D, HAL); kirim(D, HAL, 'misi 2.3 "Labirin Batu", pembuka dan penutup')
