#!/usr/bin/env python3
"""Teks CX misi 4.6, cara campuran: hanya panel tokoh dari dekat. Pakai: python3 manga/fase-4/4.6/halaman.py
Daftar panel lengkapnya tetap ditulis di sini, supaya panel 3D memakai sudut dan isi yang sama. Dibuat dari 3D: Dapur 1, 3, 5, 8, 10, Putih 2, 3, 4, 8, 10, Tangan 10. Tangan 5 (gelang Zainab) memakai panel gelang dari 3.4."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama4 import *
RS = LR + 'MAMA ROSA, separuh kanan. Dr. Leyla tidak dipakai.'; KB = p4 + 'kota-batu.png : KOTA BATU di punggung gunung. Bentuknya saja; gaya gambarnya ikut halaman manga.'
F_RS = 'MAMA ROSA: exactly her sheet: short, round, solid, two long grey-black braids, brown felt hat, rust-red cardigan, ochre shoulder cloth, broad strong hands. No translator. HER FACE CHANGES COMPLETELY from panel to panel; the three faces of her sheet look alike and only show who she is, not what she feels. Cooking: cheeks round and red, eyes narrowed by laughter, all laugh lines deep, teeth showing. Asking about the empty chair: eyebrows high, eyes wide open and worried, lips pressed, forehead full of lines. After the loss: every laugh line gone, cheeks sunken, eyelids heavy and swollen, dry eyes that do not blink, jaw set like stone, corners of the mouth pulled down. Never a proud smile.'
F_DP = 'THE KITCHEN: one small low stone room, black beams, smoke under the ceiling, one round clay oven with a real fire, copper light, a rough wooden table far too small for so many people.'
F_AN = 'THE ANDES: bare steep mountain ridges in layers, terraces with dry golden grass and rust-coloured fields, stone houses with straw roofs, thin air, amber sky.'
F_AB = 'AFTER THE LIGHT, NIGHT: fine pale grey ash falls slowly and lies on everything like snow. The sky is dull violet-brown. Nothing burns. No body, no wound and no blood is ever visible.'
F_TP = 'MATEO\'S CAP: the faded orange knitted cap with ear flaps, two short cords and one darker stripe, exactly from his sheet. There is only one.'
F_LY2 = 'THE SMALL SCREEN: one flat plain field screen, as big as a book. Its light is COLD WHITE, never blue.'
DAPUR = halaman(tiga([54, 42], [28, 'o', 22, 28], [26, 'o', 24, 28], y=((37, 33), (66, 70)), miring=(5, -5, 4)), [
 ('PANEL TERBESAR. sangat luas dan tenang\npunggung gunung, asap cerobong di depan', '''BEHIND THE MOUNTAIN. The biggest panel. Very wide lens, tilted 3 degrees: THE ANDES, layer behind layer, a wide calm amber sky above the farthest ridge; in FRONT at the lower RIGHT, large, the straw roof of one stone house, and from its small chimney one thin soft column of smoke rises straight up. EMPTY STAGE: the whole sky above and between the far ridges.
MOVES: the column of smoke; thin clouds between the ridges; dry grass on the roof.'''),
 ('dari dalam panci, menengadah\nMama Rosa mengaduk', '''A POT AS BIG AS A BUCKET. Looking up out of a huge black pot, extreme wide lens, tilted 8 degrees: the dark round edge of the pot frames the picture; above it MAMA ROSA, complete from the hips up, stirs with her very big wooden spoon held in both hands, whole hands, face red from the heat, satisfied; steam rises in soft clouds, the smoky beams behind her.
MOVES: both hands with the spoon, as one piece, in circles; the steam; her head.'''),
 ('dari bawah meja, wide\nlutut-lutut bersentuhan', '''KNEE TO KNEE. Camera on the floor under the table, wide lens, tilted 6 degrees: four pairs of knees and brown combat boots squeezed together without any space, each pair complete to the floor: ZAINAB's under the long coat, HANA's exactly parallel, COLE's wide apart, MATEO's short legs dangling. A small brown dog sleeps on one of the boots.
MOVES: MATEO's dangling feet; the dog breathing; one nervous knee.'''),
 ('panel bulat, sangat dekat\nMateo, pipi penuh', '''TEN YEARS OLD. Round panel, close-up of MATEO: both cheeks stuffed full, a spoon still in his mouth, eyes shining and guilty like a boy who took too much, cap askew.
MOVES: the cheeks chewing; the eyelids; the spoon.'''),
 ('dekat, setinggi meja, sempit\nkursi kosong, mangkuk berisi', '''FOR SOMEBODY ELSE. Camera at table height, tilted 5 degrees: the end of the table, one empty wooden chair, a full clay bowl of soup in front of it, a spoon laid straight beside it, steam rising in the light of the window. Nobody.
MOVES: the steam; the light through the window.'''),
 ('dari bawah, dekat, miring\nsendok menunjuk kursi', '''WHO IS STILL MISSING? Close from below, tilted 9 degrees: MAMA ROSA's big spoon, held out in one hand, whole hand, points very large in FRONT to the RIGHT out of the picture; behind it her face, complete, one eyebrow up, mouth open on a question.
MOVES: her lower jaw; the hand with the spoon, as one piece; a drop of soup falling.'''),
 ('dekat, dari samping\nsenyum Mateo goyah', '''A LITTLE LOST. Close-up of MATEO in three-quarter view from his RIGHT side, tilted 5 degrees: the smile is still there but the eyes are not in it any more, he turns a piece of bread in his fingers, whole hands, and answers softly.
MOVES: his lower jaw; both hands with the bread; the eyelids.'''),
 ('panel bulat, sangat dekat\npermukaan sup bergetar', '''SOMETHING IS COMING. Round panel from directly above: a full bowl of soup, two slices of potato, and on the surface fine perfect rings, all trembling at once.
MOVES: the rings; the slices.'''),
 ('sangat dekat, dari depan\nCole menatap mangkuk', '''HE CANNOT EAT. Close-up of COLE from slightly above, tilted 6 degrees: chin on his fists, both whole, the ONE watch on the LEFT wrist, his own bowl untouched in FRONT, eyes fixed on something at the RIGHT, jaw tight with guilt.
MOVES: his eyes; one muscle of the jaw; the steam from his bowl.'''),
 ('rata dengan lantai, sangat miring\nkursi jatuh, kaki Cole di ambang pintu', '''THE CHAIR FALLS. Camera flat on the floor, extreme wide lens, tilted 15 degrees: in FRONT, very large, a wooden chair in the middle of falling, one leg still on the floor; behind, in the bright open doorway, only COLE's legs, complete to the hips, already running out.
MOVES: the chair, as one piece; COLE's legs; dust; the door swinging.'''),
])
PUTIH = halaman(tiga([34, 34, 28], [26, 40, 30], [36, 32, 'o', 20], y=((34, 38), (68, 64)), miring=(-5, 4, -5)), [
 ('dekat, dari samping, miring\ntopi rajut menutupi alis Cole', '''KEEP IT WARM. Close, tilted 8 degrees, hazy daylight and wind: MATEO, bareheaded, thick black hair flying, pulls HIS CAP with both hands, whole hands, down over COLE's head to the eyebrows and laughs quietly; COLE, same scale, blue beret in his fist, stares at him and does not understand yet.
MOVES: both of MATEO's hands with the cap, as one piece; his hair; COLE's eyes.'''),
 ('dari bawah lereng, sangat jauh, miring\nbendera di atap sekolah, titik-titik berlari', '''ELEVEN CHILDREN. Very low, long steep view up endless stone stairs, tilted 12 degrees: at the very top, small and clear against the sky, one little stone school with a tin roof and one plain rust-coloured pennant on a pole; eleven tiny children, complete, hand in hand in a row, run out of its door.
MOVES: the pennant; the row of children; dust on the stairs.'''),
 ('rata dengan lantai batu\nteras batu, kosong', '''THE WHEEL LEAVES THE GROUND. Camera flat on old paving stones, extreme wide lens, tilted 9 degrees: a wide stone terrace at the edge of the mountain, straw, dust and small stones flying away toward us in a storm, the valley and sky behind. EMPTY STAGE: the whole middle and upper half.
MOVES: the flying straw and dust, two layers; small stones hopping.'''),
 ('sangat dekat, dari atas\nabu jatuh di mangkuk', '''ASH. Extreme close-up from above, tilted 5 degrees: the full clay bowl on the wooden table by night, the soup cold with a dull skin, thin pale ash on the rim and the spoon, three single flakes just above the surface. The empty chair's back at the upper border.
MOVES: each flake; the ash lying down on the soup.'''),
 ('PANEL TERBESAR. dari bawah, lebar\nHana dan Zainab membawa tandu', '''UP FROM THE VALLEY. The biggest panel. Low, wide lens, tilted 4 degrees: on a grey stone stair HANA in FRONT and ZAINAB behind, both complete, same scale, carry a plain wooden stretcher between them, covered from end to end by one thick grey wool blanket, flat and still: no hand, no foot, no hair visible. Ash on their shoulders, faces exhausted, looking at the ground before their feet. Dark empty slope behind.
MOVES: HANA; ZAINAB; the stretcher with them; the falling ash.'''),
 ('sangat dekat, dari samping\ntangan Mama Rosa merapikan selimut', '''EAT FIRST, MY SON. Extreme close-up at the height of the stretcher, tilted 3 degrees: MAMA ROSA's two broad hands, whole hands and cardigan sleeves, draw the edge of the grey blanket smooth and straight, slowly, as for a sleeping child; the clay bowl stands beside it. Only the blanket is visible, nothing else.
MOVES: both hands; the edge of the blanket; the ash.'''),
 ('setinggi tanah, diam\nCole menekan topi ke wajahnya', '''COLE. Camera on the ground, no tilt: COLE sits on a stone step, complete, knees apart, bent forward, presses THE ORANGE CAP with both hands, whole hands, over his whole face; his shoulders pulled up to his ears. Grey ash, plain dark behind.
MOVES: his shoulders, shaking; the cords of the cap; the ash.'''),
 ('dari belakang, jauh\nBayu duduk di sebelahnya', '''NO WORDS. From behind, long view, tilted 2 degrees: two small backs side by side on the wide stone step, COLE bent, BAYU upright beside him, one hand's width between them, both complete; in front of them only the wide dark empty valley.
MOVES: COLE's back; BAYU's head sinking; the ash.'''),
 ('panel bulat, sangat dekat\ntangan Bayu di belakang leher Cole', '''HE DOES NOT LET GO. Round panel, extreme close-up from behind: BAYU's gloved hand, whole hand and wrist, the red cloth, the hair-thin amber line, lies firmly on the back of COLE's bent neck.
MOVES: the hand pressing; COLE's neck; one flake of ash landing on the glove.'''),
 ('dari samping, sempit\nserulingnya di anak tangga', '''HIS FLUTE. Tall narrow panel, close, tilted 6 degrees: MATEO's small plain wooden flute with six holes lies alone on a stone step, pale ash in its holes.
MOVES: the ash; one straw blowing against the flute.'''),
])
TANGAN = halaman(tiga([38, 28, 30], [26, 'o', 24, 30], [44, 20, 32], y=((36, 32), (65, 69)), miring=(5, -5, 4)), [
 ('sangat dekat, miring\nlayar kecil: Solheim, orang bersorak', '''PEOPLE CHEER. Extreme close-up of THE SMALL SCREEN lying on a dark ash-covered stone, tilted 8 degrees; the picture on it is grey and cold white: SOLHEIM from the chest up, exhausted, sincere, mouth open on a sentence, no glass this time; behind her, small, clear gaps, five people in shirts embrace with their arms in the air. Ash falls on the glass.
MOVES: her lower jaw; the cheering people; the ash; fine lines over the screen.'''),
 ('dari bawah, dekat\nwajah-wajah diterangi layar', '''THE ONLY LIGHT. From the ground, wide lens, tilted 6 degrees: four faces bent over us in cold white light from below, dark violet night behind, clear gaps: HANA, ZAINAB, SEKAR, BAYU with two small white rectangles in his lenses. Empty, tired, not one tear.
MOVES: each head, alone; the reflections; the ash.'''),
 ('dari bawah, wide, sangat miring\nCole mengangkat layar di tepi jurang', '''I'M OUT. Low angle, wide lens, tilted 14 degrees: COLE, complete, at the edge of a cliff, lifts THE SMALL SCREEN high over his head with his RIGHT hand, whole arm, ready to throw, THE ORANGE CAP in his LEFT fist, mouth wide open, face wet and grey with ash.
MOVES: the arm with the screen, as one piece; his lower jaw; the cords of the cap.'''),
 ('sangat dekat, dari atas\nlencana Hana di telapaknya', '''HANA IS OUT TOO. Extreme close-up from above, tilted 7 degrees: HANA's open palm, whole hand and exact cuff; on it one small plain silver pilot's wing without any lettering, two tiny holes in the cloth of her chest above, ash falling into her hand.
MOVES: the hand; the glint; one flake of ash.'''),
 ('panel bulat, sangat dekat\ngelang yang berhenti berputar', '''IT STOPS. Round panel, extreme close-up of ZAINAB's LEFT wrist with the two small gold bracelets; thumb and forefinger of her RIGHT hand, whole fingers, hold them still.
MOVES: the bracelets turning a little, then still; the fingers.'''),
 ('sejajar mata, dari depan, dekat\nMama Rosa, dagunya menunjuk langit', '''FINISH IT. Exactly at her eye level, straight from the front, no tilt: MAMA ROSA, from the chest up, small, upright, ash on her hat and braids, dry eyes, chin lifted toward the sky, mouth just open: unbreakable.
MOVES: her lower jaw; her eyelids; the ends of her braids.'''),
 ('dari belakang, rendah\nBayu dan lembah yang kosong', '''HE WASN'T EVEN ASKED. Low from behind, wide lens, tilted 5 degrees: BAYU, complete to the knees, stands large at the RIGHT, cap flaps in the wind, fists loose; before him the dark valley falls away. His head is turned a little to the LEFT so that only his nose and mouth, with ash on the lips, are visible, just speaking.
MOVES: his lower jaw; the ear flaps; the ash.'''),
 ('PANEL TERBESAR. tepat dari atas\nempat tangan bertumpuk', '''LIKE A VOW. The biggest panel. Looking straight down, tilted 6 degrees: four arms come in from four sides over dark stone and lay their hands on top of each other in the middle like a fan, each hand whole and clearly readable: ZAINAB's at the bottom with the two bracelets, HANA's narrow one with the exact cuff, SEKAR's small one with a smear of oil, on top COLE's big freckled one, still holding THE ORANGE CAP between his fingers. A fifth arm, BAYU's, brown glove, red cloth on the LEFT wrist, comes from the lower border and stops two hands' widths before them, open.
MOVES: BAYU's arm, as one piece; each of the other four arms, alone; the ash.'''),
 ('sangat dekat, dari samping, sempit\nabu di sarung tangan', '''NO RING. Tall narrow extreme close-up, tilted 9 degrees: BAYU's gloved hand hanging at his side, whole hand, ash trickles through the fingers, and in the leather the hair-thin amber line, thinner than a hair, dark.
MOVES: the trickling ash; the fingers; the red cloth.'''),
 ('dari udara, sangat luas\nlembah kosong', '''NOTHING LEFT. Very high camera, extremely wide lens, no tilt: the whole valley at the first grey-amber light of morning, smooth and pale with ash from edge to edge: no town, no terraces, no trees, no light, not one line. At the very edge of one ridge five tiny figures stand close together.
MOVES: the veil of ash; the line of light at the horizon; the five figures, barely.'''),
])
MISI = 'misi 4.6 "Fajar"'; U = 'ada pesawat atau kapal di gambarnya, ada tubuh, luka, atau bagian badan yang terlihat di tandu, mata Bayu terlihat, rambut Zainab terlihat, ada tulisan, langit atau cahaya layarnya biru, tangan atau proporsi badannya salah, wajah tokohnya tidak sama dengan lembarnya, atau panelnya kurang.'
_1 = pilih(DAPUR, 2, 4, 6, 7, 9) + pilih(PUTIH, 1, 5, 6, 7); _2 = pilih(PUTIH, 9) + pilih(TANGAN, 1, 2, 3, 4, 6, 7, 8, 9)
HAL = {
 'dekat-1': dict(misi=MISI + ', pembuka dan awal penutup', judul='Makanlah dulu', gerak=True, acuan=[G_MALAM, h.ZC, MH + 'MATEO dan HANA. Solheim tidak dipakai.', RS], fakta=[*DASAR, F_DK, 'Panels 1 to 5 are in the warm kitchen, panel 6 outside by hazy day, panels 7 to 9 at night after the light.', F_DP, F_AB, F_TP, F_RS, 'BAYU and SEKAR are not on this page.', F_KT, F_SIDE, F_ZN, F_CL, F_MT4 + ' He is only in panels 2, 4 and 6; in panel 6 he has just taken off his cap.', F_HN], panel=tata(_1, [40, 'o', 38], [30, 30, 36], [36, 28, 32]), suasana='Warm and a little funny, a family kitchen; then plain, quiet grief without sentimentality.', ulang=U),
 'dekat-2': dict(misi=MISI + ', penutup', judul='Demi Mateo', gerak=True, acuan=[G_MALAM, h.BY, h.ZC, h.SK, MH + 'HANA dan DIREKTUR SOLHEIM. Dari Mateo hanya TOPI RAJUTNYA.', RS], fakta=[*DASAR, F_DK, F_AB, F_TP, F_LY2, F_RS, F_SL, F_KT, F_SIDE, F_BY, F_GL, F_ZN, F_CL + ' On this page he has no beret, his brown hair is grey with ash.', F_HN, F_SK, F_SX, 'MATEO is not on this page.'], panel=tata(_2, ['o', 42, 38], [38, 26, 32], [30, 44, 22]), suasana='Company without words; cold cheering from far away, bitterness, then an old woman\'s voice, then a promise.', ulang=U),
}
if __name__ == '__main__': tulis(D, HAL, MISI, ['CEK DULU: kalau manga/desain/leyla-rosa.png belum ada di branch codex/manga, berhenti dan katakan kepadaku.', 'Tandunya selalu tertutup selimut dari ujung ke ujung. Tidak ada tubuh, luka, atau darah yang terlihat.', 'Topi rajut Mateo cuma satu.', *CAMPUR, *ATURAN])
