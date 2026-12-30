#!/usr/bin/env python3
"""Teks CX misi 6.5 "Siap?": pembuka, babak berpamitan, dan akhir "Penjaga" (panel 3 sampai 8 di halaman ketiga). Pakai: python3 manga/fase-6/6.5/halaman.py
Dari 3D: bumi malam yang berpendar, kepulauan akademi, Amber Wing tanpa mesin, pulau dari atas; akhir "Penjaga": Pipit terangkat, payung, bumi berputar warna, dua titik pergi, dunia lain dengan dua bulan, perahu asing. Huruf SAJAP NUSANTARA, cincin, dan tombol lewat kode."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama6 import *
F_LP6 = 'THE OLD PARADE GROUND at night: grass, small warm lamps standing in it, a clear dark blue starry sky, far behind buildings and dark red trees sleeping under a softly glowing AMBER LAYER.'
F_PP6 = 'PIPIT: one very old small round training aeroplane, faded cream and rust with many riveted patches. Only the piece a panel names is visible: nose, side wall, step, seat.'
F_MK = 'THE SMALL MOUND: a low round grave mound of earth and grass at the edge of the field; on it a short stick with the WHOLE red scarf tied around it, two halves joined by one small knot; beside it one plain wooden chair and one porch lamp with a green metal shade on a post.'
F_M65 = 'MARSHAL ADIWANGSA: his sheet, the older man on the RIGHT half, bareheaded, plain violet uniform jacket without rank, without medals, no cane; dark glove on his LEFT hand, RIGHT hand bare and old. At peace. No translator.'
F_JM = 'HANA\'S POCKET WATCH: round, silver, on a chain; one old crack in the glass, but now it is repaired and RUNS.'
F_LK = 'THE SMALL AMBER LAMP: one old round signal lamp as big as a plum with AMBER glass, glowing warm.'
PIPIT = [
 ('sangat dekat, dari samping\ntelapak Sekar melelehkan lapisan emas', '''HELLO, GRANDMA. Extreme close-up, tilted 5 degrees: SEKAR's RIGHT hand, whole hand and rolled sleeve, coming from the RIGHT, fingers up, back of the hand toward us, thumb on the LEFT side, lies flat on a wall of glowing honey resin; around it the layer melts and runs down in long golden drops; behind it a piece of old riveted cream metal appears.
MOVES: the drops, each alone; the hole growing; the golden light.'''),
 ('dekat, menyusuri badan pesawat\ndebu dan tambalan yang sama', '''THE SAME DUST, THE SAME PATCHES. Close along the side of PIPIT, tilted 7 degrees: old cream metal with rivets, square patches, dust, streaks of rust, and one wide EMPTY worn field where faded letters will be added later; last golden drops at its lower edge.
MOVES: the drops; dust falling; warm light sliding along.'''),
 ('dari depan, dekat\nSekar memeluk moncong Pipit', '''DID YOU SLEEP WELL? From the front, tilted 4 degrees: the round old nose of PIPIT fills the lower half; SEKAR lies over it with both arms spread around it, both hands whole, cheek pressed on the metal, eyes closed, smiling with a new smear of oil on her nose.
MOVES: her fingers patting; her ponytail; her cheek.'''),
 ('PANEL TERBESAR. rendah, sangat lebar\nselimut dan bantal di lapangan upacara', '''LIKE CHILDREN WHO WANT TO CAMP. The biggest panel. Low wide lens over THE OLD PARADE GROUND, tilted 3 degrees: about twenty people, complete, clear gaps, sit and stand in small groups between the lamps in the grass: blankets round shoulders, pillows under arms, a mechanic with a teddy bear, a cook handing out steaming cups; MAJOR WULAN walks between them with her clipboard. Soft laughter.
MOVES: each group, alone; steam from the cups; the small lamps; MAJOR WULAN.'''),
 ('dari samping, jauh, tenang\nMarsekal di samping gundukan kecil', '''HE SITS BESIDE HIM. Long quiet view, no tilt: THE SMALL MOUND with the red scarf at the LEFT, THE MARSHAL, complete, on the plain chair beside it, hands on his knees, the porch lamp on its post between them still DARK; grass, stars.
MOVES: the end of the scarf; his grey hair; grass.'''),
 ('rata dengan rumput, wide\nBayu berjalan ke arah kita', '''HE GOES TO EACH OF THEM. Camera flat in the grass, wide lens: BAYU, complete, walks toward us between two rows of small lamps, old uniform, old cap, slow, shoulders loose, a small serious mouth; his long soft shadows on both sides; the red thread on his LEFT wrist (RIGHT side of the picture).
MOVES: BAYU, walking; the ear flaps; the flames of the lamps.'''),
 ('dekat, dari samping, malam keemasan\nZainab di bawah pohon mangga, radio di pangkuan', '''I'M READY. In Kano at night, close from the side, tilted 3 degrees: ZAINAB leans against the trunk of the mango tree, complete to the knees, a small radio in her lap held by both hands, whole hands, two bracelets on the LEFT wrist; beside her, under the clear honey layer, the two sleeping children; she speaks into the radio, rested, almost young.
MOVES: her lower jaw; the leaves; the soft light beside her.'''),
 ('panel bulat, sangat dekat, dari atas\njam saku berdetak di dua telapak', '''IT RUNS AGAIN. Round panel, extreme close-up from above: HANA'S POCKET WATCH lies open in BAYU's RIGHT brown glove, palm up; HANA's two hands with exact cuffs, whole hands from the upper border, close his fingers around it.
MOVES: the thin second hand of the watch; HANA's fingers; the chain.'''),
 ('dekat, dari depan\nHana tersenyum, untuk pertama kali', '''DON'T BE LATE. Close-up of HANA straight from the front, tilted 3 degrees, a blanket folded exactly over her shoulders, warm lamp light: she has just risen from a tiny bow and smiles, for the first time without holding it back, a little crooked, eyes shining.
MOVES: the smile opening; her lower jaw; the fringe.'''),
]
SIAP = [
 ('sangat dekat, dari atas\nnama terakhir di papan catatan', '''HER OWN NAME. Extreme close-up from above on THE CLIPBOARD: many short plain wavy ink lines, all crossed out except the LAST one; MAJOR WULAN's RIGHT hand, whole hand from the lower RIGHT, thumb on the LEFT side, sets the pen at the beginning of this last line.
MOVES: the hand with the pen, as one piece, along the line; the wet ink.'''),
 ('sangat dekat, setinggi telapak\nlampu amber kecil', '''YOU ARE AMBER. Extreme close-up, tilted 6 degrees: MAJOR WULAN's LEFT hand, palm up, whole hand and violet cuff from the RIGHT, holds THE SMALL AMBER LAMP; its light on her fingers and on the edge of BAYU's sleeve at the LEFT.
MOVES: the glow; the fingers; a moth.'''),
 ('dekat, dari samping, hangat\ntangan Mayor Wulan sampai di bahu Bayu', '''HER HAND ARRIVES AT LAST. Close, tilted 3 degrees: LEFT BAYU from behind his RIGHT shoulder, RIGHT MAJOR WULAN facing him, a grey blanket over her uniform; her RIGHT hand, whole hand, lies firmly on his LEFT shoulder; her strict face is proud and very soft, eyes wet, mouth on one last word.
MOVES: her lower jaw; the hand pressing once; the light.'''),
 ('panel bulat, sangat dekat\njari tua di sakelar lampu teras', '''HE SWITCHES IT ON. Round panel, extreme close-up: one plain round old switch on a wooden post; the forefinger and thumb of THE MARSHAL's bare RIGHT hand, whole hand from the lower RIGHT, turn it; warm light falls on it from above.
MOVES: the fingers turning; the light.'''),
 ('PANEL TERBESAR. dari depan, rendah, tenang\nMarsekal bersandar, tangannya di atas tanah', '''SO THAT HE KNOWS HIS FATHER IS HOME. The biggest panel. Low from the front, no tilt: the porch lamp burns; its round warm light lies on the red scarf, THE SMALL MOUND and THE MARSHAL, complete, who leans back in his chair, smiling, eyes almost closed; his bare RIGHT hand (LEFT side of the picture), whole hand, rests on the grass of the mound like on a sleeping child.
MOVES: his chest breathing; the hand stroking once; the end of the scarf; moths around the lamp.'''),
 ('sangat dekat, dari samping, miring\nkunci pas memutar baut yang sudah kencang', '''IT IS ALREADY TIGHT. Extreme close-up on old cream metal, tilted 8 degrees: a spanner on one single bolt; SEKAR's RIGHT hand, whole hand with oil, from the RIGHT, pulls and pulls, knuckles pale; the bolt does not move. A tear drops on the metal.
MOVES: the hand with the spanner, as one piece, one jerk; the tear.'''),
 ('sangat dekat, dari samping\ntangan Bayu mengambil kunci pas', '''THANKS FOR TELLING ME. Extreme close-up: BAYU's LEFT hand with the red thread, whole hand from the LEFT, palm up under the spanner, lifts it gently out of SEKAR's RIGHT hand, whole hand from the RIGHT, whose fingers are just opening.
MOVES: BAYU's hand with the spanner, as one piece; SEKAR's fingers.'''),
 ('dekat, dari samping, miring\npelukan, bekas oli di punggung', '''VERY HARD. Close, tilted 6 degrees: SEKAR holds BAYU so tightly that his feet almost leave the ground; we see his back and her face over his RIGHT shoulder: laughing and crying at once, glasses pushed up; both her hands, whole hands, on his back, fingers spread, and beside them two dark hand prints of oil on the violet cloth.
MOVES: both of them rocking, as one piece; her fingers; her tears.'''),
 ('dari depan, sejajar mata, hampir lucu\nSekar berdiri tegak seperti kadet', '''...OKAY. READY. Straight from the front, no tilt, SEKAR, complete, feet together, chest out, chin up like a recruit, work apron, glasses clean but crooked again, nose red, lips pressed on a smile; behind her the round nose of PIPIT and stars.
MOVES: her chin rising; her lower jaw; the ponytail.'''),
]
CAHAYA = [
 ('PANEL TERBESAR. dari depan, sangat tenang\nSekar tersenyum di dalam cahaya', '''SHE SMILES INSIDE THE LIGHT. The biggest panel. Straight from the front, no tilt: SEKAR from the hips up, asleep inside the clear AMBER LAYER, eyes closed, a real smile; her RIGHT hand (LEFT side of the picture), whole hand, still half raised toward her crooked glasses, one finger's width before them, thumb and forefinger open; honey light, a few still bubbles.
MOVES: one soft light in her chest; light passing slowly.'''),
 ('dari belakang, jauh, sunyi\nBayu naik ke Pipit sendirian', '''NOW IT IS REALLY QUIET. From behind, long view, tilted 2 degrees: BAYU, complete, one foot on the step, both hands, whole hands, on the edge of the open cockpit of PIPIT, whose side fills the RIGHT half; LEFT the wide field with many small still golden lights where people sleep; first violet light of morning.
MOVES: BAYU climbing; the lights breathing; grass.'''),
 ('sangat dekat, dari samping\nnapas Bayu di kaca, lalu pelan', '''NOT YET. Extreme close-up of BAYU in PIPIT's cockpit from his RIGHT side, golden light from outside: his mouth, chin and the old goggles behind a pane on which his breath makes a round white fog; the lips, tight a moment ago, almost smile; he has decided.
MOVES: the fog coming and going; the corner of his mouth; his lower jaw.'''),
 ('dekat, dari samping, terang\nCole menoleh, topinya miring', '''HE SWEARS, HE LAUGHS, HE CRIES. Close-up of COLE in his cockpit wrapped in soft white-gold light, black sky with stars behind, tilted 9 degrees: he has just turned his head, MATEO'S CAP quite crooked, mouth wide open in the middle of a curse that becomes a laugh, tears floating beside his cheeks as small round drops.
MOVES: his lower jaw; the floating drops, each alone; the cords of the cap floating.'''),
 ('panel bulat, sangat dekat\nbuku jari mengetuk kaca', '''THREE KNOCKS. Round panel, extreme close-up from outside through old scratched glass: the knuckles of BAYU's LEFT hand, brown glove, whole fist and wrist with the one thin red thread, one finger's width before the pane; stars mirrored in it.
MOVES: the fist knocking, as one piece; the mirrored stars.'''),
 ('dari belakang, rendah, pantai, senja\nIbu menengadah, lengannya terangkat', '''SHE CANNOT SEE ANYTHING THERE. Low from behind on a wide quiet beach at blue dusk, GREEN palms at the edge, no tilt: THE MOTHER, complete, shawl still wrapped twice, looks up; her LEFT arm is still bent in front of her as if it held a child, her RIGHT arm is raised high, whole hand open. EMPTY STAGE: the clear sky above her.
MOVES: the raised arm, as one piece; the end of the shawl; small waves.'''),
 ('dekat, dari dalam air, menengadah\nsosok kecil asing, ketakutan', '''IN ANOTHER WORLD. From under dark green water, looking up, tilted 7 degrees: at the stormy surface a small frightened child of another people: as big as a six-year-old, soft pale lilac skin, two long soft ears like leaves plastered to its head, big round dark eyes, small mouth open, a wet woven cloth around it, small four-fingered hands paddling; two pale moons through the waves.
MOVES: the child paddling; the waves, two layers; bubbles.'''),
 ('sangat dekat, dari samping, dalam air\ntangan bening keemasan, benang merah', '''THIS TIME IT IS OUR HAND. Extreme close-up under water: from the lower LEFT one long slender RIGHT hand of clear golden glass, whole hand with four fingers and thumb, PALM up, thumb on the side toward us, a soft light inside, ONE thin red thread around the wrist, reaches toward a very small lilac hand at the upper RIGHT; two fingers' widths between them.
MOVES: the golden hand opening, as one piece; the small hand; the end of the thread; golden bubbles.'''),
]
MISI = 'misi 6.5 "Siap?"'
CL = BB.replace('BAYU dengan seragam, topi putih, dan kacamata baru; COLE dengan topi rajut Mateo; dan HEWAN KECIL.', 'COLE dengan topi rajut Mateo. Bayu di lembar itu tidak dipakai.')
PT = p6 + 'pipit-tua.png : PIPIT, warna dan tambalannya.'
LT = p6 + 'lampu-teras.png : GUNDUKAN, KURSI, dan LAMPU TERAS, bentuknya saja.'
HAL = {
 'pipit': lembar(MISI + ', pembuka dan awal babak', 'Nyenyak tidurnya?', [G_GELAP, BL, h.SK, HN, h.ZC.replace('ZAINAB (kiri) dan COLE (kanan)', 'ZAINAB, orang di kiri'), WM, IB.replace('IBU BAYU, MATA BAYU, serta AMINA dan YUSUF.', 'hanya AMINA dan YUSUF yang tidur.'), PT, LT], L_MALAM, [F_LP6, F_PP6, F_MK, F_JM, F_DM, F_BT, F_BN, F_S5, F_M65, F_WL, F_H5, F_Z5, F_KT, F_SIDE], PIPIT, [[28, 34, 34], [46, 28, 24], [36, 'o', 32]], 'The last evening of the world, and it feels like a school trip.'),
 'siap': lembar(MISI + ', babak berpamitan', 'Yang panas', [G_GELAP, BL, h.SK, WM, PT, LT], L_MALAM, [F_LP6, F_PP6, F_MK, F_LK, 'THE CLIPBOARD: old, brown, one corner broken off.', F_BT, F_BN, F_WL, F_M65, F_S5, F_KT, F_SIDE], SIAP, [[28, 28, 40], ['o', 46, 30], [28, 36, 32]], 'One goodbye after the other, each a little harder, nobody says the word.'),
 'cahaya': lembar(MISI + ', akhir babak, dan akhir "Penjaga"', 'Belum', [G_GELAP, BL, h.SK, CL, IB.replace(', MATA BAYU, serta AMINA dan YUSUF.', ', tubuh dan bajunya. Bayu dan anak-anak di lembar itu tidak dipakai.'), PT, p6 + 'perahu-asing.png : ANAK dari dunia lain, sosok kecil warna lila di perahunya, bentuk dasarnya saja.'], L_MALAM.replace(' Trees and bushes are still in dark reds.', ' Trees are dark red, except the green palms in panel 6.'), [F_DM, F_PP6, F_BT, F_BN, F_C5, F_S5, F_TI, F_KT, F_SIDE, 'IN PANEL 8 the golden glass hand belongs to BAYU, long, long after: nothing else of him is visible.'], CAHAYA, [[46, 50], [32, 40, 'o'], [32, 32, 32]], 'Silence; then a decision, a silent laugh among the stars, and the oldest question of all, asked by us.'),
}
if __name__ == '__main__': tulis5(D, HAL, MISI, ['SPOILER TERBESAR: jangan menampilkan gambar ini di tempat lain.', 'Syal merah di gundukan itu utuh. Di pergelangan KIRI Bayu hanya ada sehelai benang merah.'], ['manga/desain/fase-5.png', 'manga/desain/fase-6-ibu.png'])
