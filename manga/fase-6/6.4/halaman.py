#!/usr/bin/env python3
"""Teks CX misi 6.4 "Longhorn". Pakai: python3 manga/fase-6/6.4/halaman.py
Dari 3D: aurora, dua jet di landasan es, tiga benang emas, dua jet di atas aurora, benih dilempar dan ditangkap kait, jet Cole mengecil, titik cahaya, benang menyatu, jet Bayu di laut yang memantulkan aurora. Dipakai lagi: hutan es dan hewan kecil (5.1), lengan Ibu yang kosong (6.1)."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama6 import *
L_AURORA = 'LIGHT ON THIS PAGE: polar night, clear dark blue sky full of AURORA: tall slow curtains of soft green, rose and gold, bright enough to read by; they throw soft coloured light on snow and faces. Uniforms stay violet, skin stays warm.'
F_EK = 'THE ICE FIELD: smooth endless snow, pale blue-violet, soft coloured shimmer. Breath is white. They wear their uniforms with a plain thick violet winter jacket open over them. PLACES: SEKAR squats in the middle at her drawing, BAYU stands at the LEFT, COLE at the RIGHT.'
F_GS = 'THE DRAWING IN THE SNOW: one large circle scratched into the snow for the earth, THREE curved lines that rise from it and lean toward each other but do NOT meet; above them an empty spot. Nothing else, no letters.'
F_CC = 'COLE\'S COCKPIT: wide, plain, blue-grey metal, big clear canopy; outside black sky with stars and the thin blue edge of the earth.'
ES = [
 ('sangat dekat, dari atas\nes di bawah sepatu Sekar', '''THEY KEPT THAT TOO. Straight down, extreme close-up: SEKAR's two canvas shoes with green edges stand on clear dark ice swept free of snow; deep down in it one faint golden glimmer; the shadow of her bent head with the ponytail lies across it, aurora colours on the ice.
MOVES: the aurora light sliding over the ice; the shadow; snow grains.'''),
 ('PANEL TERBESAR. dari atas, miring\nSekar menggambar bumi di atas salju', '''THE EARTH IN THE SNOW. The biggest panel. High camera, tilted 7 degrees: SEKAR, complete, squats beside THE DRAWING IN THE SNOW and pulls a thin dry twig in her RIGHT hand, whole hand, along the THIRD curved line; at the upper border the boots of BAYU (LEFT) and COLE (RIGHT), complete to the knees.
MOVES: SEKAR's arm with the twig, as one piece; the third line growing; snow crumbs; her breath.'''),
 ('sangat dekat, setinggi salju\nranting berhenti di titik kosong', '''ONE POINT IS MISSING. Extreme close-up at the height of the snow, tilted 5 degrees: the tip of the twig hangs still one finger's width above the empty spot where the three lines would meet; SEKAR's RIGHT hand, whole hand from the RIGHT, thumb on the side toward us, trembles a little.
MOVES: the tip of the twig; a snowflake landing exactly on the empty spot.'''),
 ('dekat, dari bawah gambarnya\nSekar tidak berani mengangkat wajah', '''HE CAN'T COME DOWN AGAIN. Close-up of SEKAR from below, past the twig: head bent, green and rose light on her hair, glasses fogged; she says it to the snow, lips hardly moving, a tear hanging on the edge of the glasses.
MOVES: her lower jaw; the tear; her breath; loose hair.'''),
 ('sangat dekat, dari samping\nbibir Bayu terbuka', '''HE IS ALREADY OPENING HIS MOUTH. Extreme close-up of BAYU from his LEFT side, tilted 6 degrees: chin raised, lips opening for one short word, breath in front of them; at the RIGHT border the fingertips of a big freckled hand come into the picture.
MOVES: his lower jaw; the fingertips coming closer; the ear flap.'''),
 ('sangat dekat, dari depan, miring, lucu\ntangan Cole menutup mulut Bayu', '''DON'T LISTEN TO HIM. Close-up from the front, tilted 9 degrees: COLE stands half behind BAYU at the RIGHT of the picture; his LEFT hand with the square watch (coming from the RIGHT side), whole hand, back of the hand toward us, fingers pointing to the LEFT, thumb up, lies over BAYU's whole mouth; BAYU's goggles stare; COLE, head beside his, MATEO'S CAP, looks calmly over him to somebody else and speaks.
MOVES: COLE's lower jaw; BAYU's head shaking under the hand, as one piece with it; both ear flaps.'''),
 ('dari samping, dekat, sangat miring\nBayu melepaskan tangan itu', '''NO. COLE, NO. Close-up, tilted 12 degrees: BAYU at the LEFT, turned to the RIGHT, has torn COLE's hand away: his RIGHT hand holds COLE's LEFT wrist just below the watch, both hands whole, high between their faces; BAYU shouts, teeth, breath; COLE at the RIGHT does not pull back.
MOVES: both hands, as one piece; BAYU's lower jaw; their breath mixing.'''),
 ('sejajar mata, dari samping, tenang\ndua tangan Cole di bahu Bayu', '''WITHOUT A SINGLE FIGURE OF SPEECH. At eye level, no tilt: LEFT BAYU, RIGHT COLE, from the hips up, same scale, facing each other: both COLE's big hands, whole hands, lie on BAYU's two shoulders, his LEFT hand with the watch on BAYU's RIGHT shoulder, nearer to us, his RIGHT hand on the far one; COLE bends down a little to be as high as he is, quiet, clear, very kind eyes; BAYU's arms hang. Aurora behind them.
MOVES: COLE's lower jaw; his hands pressing once; the curtains of light.'''),
 ('sangat dekat, dari bawah\nBayu menunduk: paham', '''UNDERSTOOD. Extreme close-up of BAYU from below, tilted 4 degrees: his head has sunk, chin on the collar, mouth twisted by crying, trying to say one word clearly; green light on the wet cheeks.
MOVES: his lower lip; tears falling toward us; his shoulders.'''),
 ('dekat, dari bawah, hangat\nCole membetulkan topi rajut, senyum miring', '''MATEO WOULD LAUGH. Close-up of COLE from slightly below, tilted 5 degrees, gold and rose sky: with thumb and forefinger of his RIGHT hand (LEFT side of the picture), whole hand, he pulls MATEO'S CAP straight; a crooked, warm smile, freckles, wet eyes that he does not hide.
MOVES: the hand with the cap, as one piece; the corner of his mouth; the cords.'''),
]
SALAM = [
 ('dekat, dari samping, bintang di luar\nCole berjanji akan bersiul', '''WHEN IT IS READY, I'LL WHISTLE. Close-up of COLE in COLE'S COCKPIT from his RIGHT side, tilted 6 degrees: MATEO'S CAP under a pushed-back plain helmet, two fingers of his RIGHT hand, whole hand, held in front of his pursed lips as if to whistle, eyebrows up, a boy with a secret; aurora far below in the glass.
MOVES: the two fingers; his cheeks; the light below.'''),
 ('sangat dekat, dari atas, miring\ntangan Bayu menarik tuas pelepas', '''THE FOURTH SEED. Extreme close-up in BAYU's dark cockpit, tilted 11 degrees: his LEFT hand with the one thin red thread, whole hand and sleeve from the lower LEFT, thumb on the RIGHT side of the picture, has closed around a plain steel ring at the end of a cable and pulls it; golden light flares up from below.
MOVES: the hand with the ring, as one piece, toward us; the golden light; the red thread.'''),
 ('dari depan, lewat kaca, sangat dekat\nCole menoleh sekali lagi', '''ONE LAST LOOK. Close-up through a big clear canopy from the front, tilted 4 degrees: COLE, from the chest up, LEFT hand with the square watch (RIGHT side of the picture) laid flat against the inside of the glass, PALM toward us, whole hand, thumb on the LEFT side; he looks at us, serious first, then grinning; reflections of green light glide over the glass.
MOVES: the hand; his face; the reflections.'''),
 ('panel bulat, sangat dekat\nBayu mendengarkan', '''FROM VERY FAR AWAY. Round panel, extreme close-up of BAYU's RIGHT ear flap with the TRANSLATOR, its tiny light glowing, and the corner of his mouth; he holds his breath to hear better. Dark, a little green light.
MOVES: the tiny light; the corner of his mouth; a strand of hair.'''),
 ('sangat dekat, dari depan, terang\nCole: siap, Bos', '''READY, BOSS. Extreme close-up of COLE straight from the front, no tilt, strong soft white-gold light growing from in front: proud, a little afraid, happiest crooked grin, saying two words in a language that is not his, terribly pronounced; MATEO'S CAP crooked.
MOVES: his lower jaw; the light growing until it is nearly white; the cords.'''),
 ('PANEL TERBESAR. dari belakang, rendah, sangat luas\nBayu di kokpit terbuka, menengadah', '''SKY ABOVE, SKY BELOW. The biggest panel. Low from behind, wide lens, no tilt: BAYU sits in an open cockpit, only its plain dark rim visible at the lower border, from the hips up, back to us, head thrown back, both arms hanging over the rim LEFT and RIGHT, whole hands; around him the sea lies like a mirror full of aurora. EMPTY STAGE: the highest point of the sky, dark and clear.
MOVES: BAYU's head; rings on the mirror; the aurora above and its mirror image, two layers.'''),
]
MISI = 'misi 6.4 "Longhorn"'
HAL = {
 'es': lembar(MISI + ', pembuka', 'Aku saja', [G_GELAP, BL, BB.replace('BAYU dengan seragam, topi putih, dan kacamata baru; COLE dengan topi rajut Mateo; dan HEWAN KECIL.', 'COLE dengan topi rajut Mateo. Bayu di lembar itu tidak dipakai.'), h.ZC.replace('ZAINAB (kiri) dan COLE (kanan)', 'COLE, orang di kanan'), h.SK], L_AURORA, [F_EK, F_GS, F_BT, F_BN, F_C5, F_S5, F_KT, F_SIDE], ES, [[24, 46, 26], [28, 26, 40], [30, 34, 20, 26]], 'Colours like a feast and the saddest sum in the world; friendship that takes over in the last second.'),
 'salam': lembar(MISI + ', penutup', 'Siap, Bos', [G_GELAP, BL, BB.replace('BAYU dengan seragam, topi putih, dan kacamata baru; COLE dengan topi rajut Mateo; dan HEWAN KECIL.', 'COLE dengan topi rajut Mateo. Bayu di lembar itu tidak dipakai.'), h.ZC.replace('ZAINAB (kiri) dan COLE (kanan)', 'COLE, orang di kanan')], L_AURORA, [F_CC, F_BT, F_BN, F_C5, F_KT, F_SIDE], SALAM, [[36, 28, 32], ['o', 76], [96]], 'A farewell that jokes until the very last word; then endless quiet.'),
}
if __name__ == '__main__': tulis5(D, HAL, MISI, ['SPOILER TERBESAR: jangan menampilkan gambar ini di tempat lain.', 'Topi rajut Mateo cuma satu, selalu di kepala Cole.'], ['manga/desain/fase-5.png'])
