#!/usr/bin/env python3
"""Teks CX misi 5.3 "Pintu Langit". Pakai: python3 manga/fase-5/5.3/halaman.py
Dari 3D: geladak dengan ratusan jet sampai cakrawala, Amber Wing dari bawah, lukisan Sekar di lambungnya, armada naik. Nama di papan Mayor Wulan lewat kode."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama5 import *
F_GD = 'THE DECK AT SUNRISE: a wide clean iron flight deck, very low amber sun, long soft violet shadows, wet spots, hazy honey sky, a light wind. No aircraft are drawn; where the text says EMPTY STAGE they are added later.'
F_BR = 'THE RANK: the pilots stand in one straight row, facing us. From LEFT to RIGHT of the picture: ZAINAB, HANA, COLE, one EMPTY PLACE as wide as a person, BAYU. This order never changes. Empty deck behind them.'
F_PP = 'ON THE CLIPBOARD: one cream sheet with six short handwritten lines that are only plain wavy ink strokes, no readable letter.'
F_11 = 'THE SAME PICTURE AS THE FIRST DAY: panels that say HERO SHOT copy the composition of RAKA on the attached page of misi 1.1: the camera at the height of the boots, the boots huge in front, the body towering, the sun behind the RIGHT shoulder, chin raised. The person is BAYU.'
GELADAK = [
 ('dekat, dari bawah, miring\nbendera basah diikat di satu tali', '''ONE ROPE. Close from below, tilted 9 degrees: on one single thick rope across the picture hang more than ten plain flags knotted together, soaking wet, crumpled, wrapped around each other, dull red, ochre, cream, violet and rust, all plain without any sign, dripping. Honey sky behind.
MOVES: each flag end, alone, heavy; drops; the rope.'''),
 ('sangat dekat, dari samping\ntangan Sekar di logam putih, belum mau lepas', '''SHE DOES NOT LET GO. Extreme close-up, tilted 5 degrees: a big smooth curved surface of plain white metal with one violet edge fills the RIGHT half; SEKAR, in profile from her RIGHT side, leans her forehead against it, eyes closed; her RIGHT hand, whole hand and rolled sleeve, lies flat on the metal beside her face, back of the hand toward us, fingers up, thumb on the LEFT side. Warm light from the RIGHT on her nose.
MOVES: her fingers stroking once; the ponytail; her eyelids.'''),
 ('dekat, sedikit dari bawah\nSekar berpidato, oli di pipinya', '''TWENTY-THREE THOUSAND BOLTS. Close-up of SEKAR from slightly below, tilted 6 degrees, plain white metal behind her: chin up, proud, talking fast to hide that she is about to cry, eyes shining, a smear of oil across her cheek, glasses crooked; she counts on the spread fingers of her LEFT hand (on the RIGHT side of the picture), palm toward us, thumb on the LEFT side.
MOVES: her lower jaw; the counting hand with forearm, as one piece; the loose hair.'''),
 ('dari samping, sejajar mata\ntangan Bayu di kepala Sekar', '''LIKE RAKA USED TO. Close, tilted 3 degrees: at the LEFT BAYU, from the chest up, three-quarter view from his RIGHT side, a soft half smile under the silver goggles; his RIGHT hand, whole glove and sleeve, reaches from the LEFT and lies flat on the crown of SEKAR's head at the RIGHT, fingers in her hair, thumb toward us; SEKAR has pulled up her shoulders and closed her eyes for a moment.
MOVES: BAYU's hand ruffling her hair, as one piece; her ponytail; her mouth.'''),
 ('rata dengan geladak, sangat dekat\nujung tongkat di garis bayangan', '''HE WAITS IN THE SHADOW. Camera flat on the deck, extreme wide lens, tilted 8 degrees: a sharp line between golden light LEFT and violet shadow RIGHT runs across the iron; exactly on the line stands the golden tip of the black cane, behind it, in the shadow, two polished black boots, complete to the knees.
MOVES: the cane tapping once, as one piece; the edge of the shadow; dust in the light.'''),
 ('PANEL TERBESAR. tinggi, rata dengan geladak\nBayu menjulang, komposisi Raka di 1.1', '''FROM THE BOOTS UPWARD. HERO SHOT, tall panel: BAYU, complete, in the new uniform, white cap, silver goggles, polished boots huge in FRONT, chest open, chin raised, low amber sun behind his RIGHT shoulder; both hands behind his back, only the elbows visible. Honey sky, nothing else.
MOVES: the ear flaps; the glint on THE PIN; the light around his shoulder; small clouds.'''),
 ('dekat, dari bawah, di bayangan\nMarsekal menatap orang lain', '''HE SEES SOMEBODY ELSE. Close-up of THE MARSHAL in the violet shadow, three-quarter view from below, tilted 5 degrees: stooped, his head raised toward the LEFT, eyes wide and wet, mouth a little open as if a name were already in it; one stripe of sunlight across his eyes.
MOVES: his eyes going slowly from down to up; the lower jaw; the stripe of light.'''),
 ('panel bulat, sangat dekat\nbibir Marsekal bergetar', '''MAKE IT QUICK. Round panel, extreme close-up of THE MARSHAL's mouth and chin from the side, thin old lips just parted on a word, the lower lip pulled in on one side, deep lines, a badly shaved grey spot under the jaw, the wide red-edged collar.
MOVES: the lower lip trembling; the jaw; one swallow in the throat.'''),
 ('sangat dekat, dari depan\nBayu heran, kepala miring', '''WHY DO YOU SAY THAT? Close-up of BAYU straight from the front, head tilted to his LEFT, white cap, silver goggles with the small dark shape of a stooped man in each glass, mouth open, puzzled, a small crease beside it.
MOVES: his lower jaw; his head; the reflections.'''),
]
KANCING = [
 ('sangat dekat, dari samping\ntangan tua mengancingkan kerah', '''THE COLLAR. Extreme close-up, tilted 4 degrees: BAYU's neck and chin at the RIGHT, facing LEFT; THE MARSHAL's two hands reach in from the LEFT with red-edged sleeves, whole hands: his bare old RIGHT hand nearer to us, his LEFT hand in the dark glove behind it; thumbs and forefingers of both hold the edges of the closed standing collar and push its THIRD, highest small gold button through the hole.
MOVES: both hands, each alone; the button; BAYU's throat swallowing.'''),
 ('sangat dekat, dari depan, sedikit dari bawah\nsatu kancing dibuka lagi', '''SO THAT IT IS NOT TOO TIGHT. Extreme close-up from the front at the height of the throat, no tilt: BAYU's collar; only THE MARSHAL's bare RIGHT hand now, coming from the lower LEFT, whole hand, back of the hand toward us, thumb on the LEFT side; thumb and forefinger have just opened the highest gold button again, the collar falls a little open. BAYU's chin and closed mouth at the upper border, very still.
MOVES: the thumb and forefinger letting go; the flap of the collar; BAYU's lips.'''),
 ('dari belakang, jauh, rendah\npunggung Marsekal menjauh', '''AND HE GOES. Low, long view, tilted 3 degrees: THE MARSHAL, complete, seen from behind, stooped, small, walks away over the empty golden deck, the cane in his LEFT hand, his long shadow behind him reaching toward us. EMPTY STAGE: the deck LEFT and RIGHT of him.
MOVES: THE MARSHAL, walking, with cane and shadow; a loose pennant of steam.'''),
 ('panel bulat, sangat dekat\npeluit di bibir Mayor Wulan', '''THE WHISTLE. Round panel, extreme close-up of MAJOR WULAN's lips from the side with one small plain steel whistle between them, cheeks tight, thumb and forefinger of her RIGHT hand holding it from below, whole fingers, a tiny glint.
MOVES: the cheeks; the little pea of the whistle; the glint.'''),
 ('PANEL TERBESAR. dari bawah, wide, miring\nMayor Wulan di atas peti', '''THE WHOLE DECK IS SILENT. The biggest panel. Low camera, wide lens, tilted 6 degrees: MAJOR WULAN, complete, stands on one plain wooden crate against the honey sky, feet together; THE CLIPBOARD with the broken corner rests on her LEFT forearm, held from below by her LEFT hand; a pen in her RIGHT hand (on the LEFT side of the picture), whole hand, thumb toward us. Mouth open, calling, no microphone. At the lower border only a few heads and shoulders of pilots from behind, clear gaps.
MOVES: her lower jaw; the hand with the pen, as one piece; the hem of her jacket; each head.'''),
 ('dari bawah, sempit, sangat miring\nZainab: siap', '''HARMATTAN. Tall narrow panel from below, tilted 10 degrees: ZAINAB from the waist up, very tall and straight, chin high, mouth open on one short loud word, gold scarf in the light, both arms straight down.
MOVES: her lower jaw; the end of the scarf; the coat.'''),
 ('dari bawah, sempit, miring ke sisi lain\nHana mengangkat dagunya', '''SHIRO. Tall narrow panel from below, tilted 10 degrees toward the other side: HANA from the waist up: she does NOT bow this time, chin raised, eyes bright, mouth open on the word, fringe lifted by the wind.
MOVES: her lower jaw; her chin rising; the hair.'''),
 ('dari bawah, sempit, sangat miring\nCole berteriak, tangan memberi hormat', '''LONGHORN. Panel from below, tilted 13 degrees: COLE from the waist up, chest out like a new recruit, MATEO'S CAP crooked, shouting at the top of his voice, proud of a word he pronounces terribly; his RIGHT hand (on the LEFT side of the picture) saluting at the edge of the cap, whole hand, palm down, thumb toward his face.
MOVES: his lower jaw; the saluting arm, as one piece; the cords of the cap.'''),
 ('sangat dekat, dari atas\npena mencoret satu baris', '''ONE STROKE. Extreme close-up from above: THE CLIPBOARD, only its upper half; MAJOR WULAN's RIGHT hand, whole hand and violet cuff, coming from the lower RIGHT, thumb on the LEFT side of the hand, holds the pen; the tip is at the RIGHT end of a fresh straight ink line through the THIRD wavy line; the first and second are already crossed out, the lines below are not.
MOVES: the hand with the pen, as one piece, along the line; the wet ink.'''),
]
NAMA = [
 ('sangat dekat, dari samping, sejajar kertas\nujung pena berhenti di atas satu baris', '''THE PEN STOPS. Extreme close-up at the height of the paper, tilted 7 degrees: the tip of the pen and the forefinger and thumb of MAJOR WULAN's RIGHT hand, whole fingers, hang one finger's width above the FOURTH wavy line, which is not crossed out. The shadow of the tip lies exactly on it.
MOVES: the tip trembling; its shadow; the corner of the sheet in the wind.'''),
 ('sejajar dada, dari depan, lebar, diam\ntempat kosong di barisan', '''CONDOR. Straight from the front, no tilt, very calm, THE RANK from the hips to the chins: COLE at the LEFT, then the EMPTY PLACE exactly in the middle of the picture, plain golden deck and sky in it, then BAYU at the RIGHT with THE PIN. Arms at their sides, whole hands: COLE's LEFT hand with the square watch next to the gap.
MOVES: wind in the gap, a little dust; COLE's fingers closing; the red cloth on BAYU's LEFT wrist.'''),
 ('dekat, dari samping kanan, miring\nCole menyentuh topi: hadir', '''PRESENT. Close-up of COLE in three-quarter view from his RIGHT side, tilted 5 degrees: his RIGHT hand, whole hand and forearm, nearest to us, lies on the side of MATEO'S CAP, fingers up, back of the hand toward us, thumb behind the ear; he says one word very quietly, eyes on nobody, wet.
MOVES: his lower jaw; the fingers pressing the wool; his eyelids; a cord.'''),
 ('dari bawah papan, dekat\nMayor Wulan tidak mengangkat kepala', '''ONE MORE. Close-up of MAJOR WULAN from below past the lower edge of THE CLIPBOARD, tilted 4 degrees: her head is bent over it, face in soft shadow, she does not look up; lips open on a name, one deep line between her eyebrows, a strand of hair has come loose from the perfect bun.
MOVES: her lower jaw; the loose strand; her eyelids.'''),
 ('panel bulat, sangat dekat\njari Bayu di lencana elang', '''EAGLE. Round panel, extreme close-up: THE PIN on the violet cloth; two fingertips and the thumb of BAYU's RIGHT hand, brown glove with the hair-thin amber line, whole hand coming from the lower LEFT, just touch its wing.
MOVES: the fingertips; the glint sliding over the gold; the cloth breathing.'''),
 ('sangat dekat, tepat dari atas\ndua baris yang tidak dicoret', '''SHE DOES NOT CROSS THEM OUT. Straight down on THE CLIPBOARD, only its upper half with the broken corner, tilted 6 degrees: FIVE wavy lines are visible; lines ONE, TWO and THREE are crossed out with a straight stroke, lines FOUR and FIVE are not. Her LEFT hand holds the board from the LEFT, whole hand, thumb on top.
MOVES: the corner of the paper; the light; one drop falling on the margin.'''),
 ('dekat, dari samping\npapan catatan menutup di dada', '''ENOUGH. Close, tilted 5 degrees: MAJOR WULAN from the hips to the chin, three-quarter view from her LEFT side: both arms press THE CLIPBOARD, its back toward us, flat against her chest, both hands whole, LEFT hand on top, thumbs hidden behind the board.
MOVES: both arms with the board, as one piece; one deep breath; the loose strand.'''),
 ('sejajar mata, profil tiga perempat, tegang\nMayor Wulan dan Bayu saling menatap', '''KARAM. At their eye level, tilted 2 degrees: LEFT MAJOR WULAN, RIGHT BAYU, both from the chest up at the same scale, an arm's length apart, turned toward each other and a little to us; she looks at him as at a grown man, mouth open on one word; his lips are closed, head high. Honey sky between them.
MOVES: her lower jaw; his ear flaps; the light.'''),
 ('PANEL TERBESAR. dari bawah, sangat lebar\nBayu menjulang di depan matahari amber', '''READY. The biggest panel, extreme wide lens from the height of his belt upward, tilted 5 degrees: BAYU from the hips up towers against a huge round pale-gold amber sun that stands behind his head and shoulders like a disc; his face is half in shadow, mouth just opened on one word that he has said a thousand times. LEFT arm with amber band and red cloth on the RIGHT side of the picture.
MOVES: his lower jaw; both ear flaps; the ends of the red cloth; heat over the sun.'''),
]
MISI = 'misi 5.3 "Pintu Langit"'; G11 = 'manga/fase-1/1.1/lembar-2.png : hanya KOMPOSISI Raka di panel terbesar (kamera setinggi sepatu, matahari di belakang bahunya).'
HAL = {
 'geladak': lembar(MISI + ', pembuka', 'Pulang bareng dia', [G_LUAR, BB, h.SK, MS, G11], L_AMBER, [F_GD, F_11, F_BB, F_S5, F_M5, F_KT, F_SIDE], GELADAK, [[30, 34, 32], [32, 38, 26], [34, 'o', 40]], 'Proud and golden like a victory parade, and one old man who knows better.', y=((31, 33), (66, 70))),
 'kancing': lembar(MISI + ', pembuka', 'Satu kancing', [G_LUAR, BB, WM, h.ZC, HN], L_AMBER, [F_GD, F_PP, F_BB + ' In panels 1 and 2 his collar is the important thing: standing collar, THREE small gold buttons.', F_M5, F_WL, F_Z5, F_H5, F_C5, F_KT, F_SIDE], KANCING, [[34, 30, 32], ['o', 50, 26], [24, 32, 40]], 'A father who may not say it; then a roll call like thunder.'),
 'nama': lembar(MISI + ', pembuka', 'Dua nama', [G_LUAR, BB, WL, G11], L_AMBER, [F_GD, F_BR, F_PP, F_BB, F_WL, F_C5, F_KT, F_SIDE], NAMA, [[28, 44, 26], [30, 'o', 26, 24], [40, 56]], 'So quiet that one can hear the paper; then one word, and the sun behind it.', y=((32, 35), (62, 58))),
}
if __name__ == '__main__': tulis5(D, HAL, MISI, ['Kerah Bayu punya tiga kancing emas kecil di setiap gambar.', 'Garis di papan catatan cuma coretan bergelombang. Namanya lewat kode.'], ['manga/desain/fase-5.png'])
