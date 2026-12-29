#!/usr/bin/env python3
"""Teks CX misi 4.2, cara campuran: hanya panel tokoh dari dekat. Pakai: python3 manga/fase-4/4.2/halaman.py
Daftar panel lengkapnya tetap ditulis di sini, supaya panel 3D memakai sudut dan isi yang sama. Dibuat dari 3D: Roti 1 dan 9, Ranjang 1, 2, 4, 5, Kursi 5 dan 7."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama4 import *
IK = 'manga/fase-2/2.2/halaman-ikan-gabungan.png : SEPATU SEKAR dan kertas terlipat di panel 8. Sisanya tidak dipakai.'
F_GU = 'THE CAVE: a wide cave behind a huge waterfall in the red Amazon, before dawn. The curtain of falling water closes the opening like a bright pale amber wall; its light runs in soft bands over dark wet violet rock.'
F_EN = 'THE SIX YOUNG PILOTS of the second squadron, about 20 years old, in plain LIGHT GREY flight suits with one plain coloured cuff each: 1 GREEN cuff, the YOUNGEST, a freckled boy with cropped black hair, big ears and a gap between his front teeth; 2 YELLOW cuff, a tall girl with a long dark braid; 3 RED cuff, a broad boy with a shaved head; 4 PINK cuff, a small girl with curly hair; 5 PURPLE cuff, a thin boy with round cheeks and fair hair; 6 ORANGE cuff, a dark-skinned girl with short hair. No emblems. Each wears a small grey TRANSLATOR on the RIGHT ear.'
F_HL = 'THE HELMET of the youngest: a plain light grey flight helmet with one small amber oil lamp painted by hand on its side, a little crooked, brush strokes visible. No lettering.'
F_MR = 'ABOARD THE MERIDIAN: plain steel rooms painted dull violet-grey, low ceilings, warm round lamps, night outside, rain on the hull.'
ROTI = halaman(tiga([58, 38], [27, 'o', 26, 27], [30, 26, 40]), [
 ('PANEL TERBESAR. sangat lebar, dari dalam gua\ntirai air terjun, lantai batu kosong', '''BEHIND THE WATERFALL. The biggest panel. Very wide lens from deep inside the cave, low, tilted 4 degrees: the enormous bright curtain of water across the whole opening, smooth wet rock floor in front of it with long bands of reflected light, the cave walls as dark frames LEFT and RIGHT. EMPTY STAGE: the whole flat floor from the LEFT wall to the RIGHT wall, and the air above it up to half the height of the water. In the lower RIGHT corner only one small oil lamp on a crate.
MOVES: the falling water; the bands of light on the floor; fine spray.'''),
 ('dari samping bawah, miring\nroti berpindah tangan', '''SIX, SHARING BREAD. Low camera close to the first knees, wide lens, tilted 9 degrees. THE SIX YOUNG PILOTS sit in one row on a long flat rock that runs from the lower LEFT to the upper RIGHT, all complete, clear gaps; one round loaf of bread is on its way from the hands of number 3 to the hands of number 4, both pairs of hands complete; number 2 chews with full cheeks, number 6 laughs with her head back.
MOVES: the loaf; the two pairs of hands; the head of number 6; the jaw of number 2.'''),
 ('sangat dekat, dari samping\nlampu amber di helm', '''HE PAINTED IT HIMSELF. Extreme close-up, tilted 7 degrees: THE HELMET, complete, on the knees of the YOUNGEST, turned so that the crooked little painted lamp faces us; both his hands, whole hands, hold it from below, a dab of amber paint on one thumb. Dark rock behind.
MOVES: the helmet with both hands, as one piece; a band of water light passing over it.'''),
 ('panel bulat, sangat dekat\nanak itu nyengir', '''THE GRIN. Round panel, close-up of the YOUNGEST from slightly above: ears red, eyes squeezed small, a huge grin with the gap between his teeth.
MOVES: his lower jaw; his eyelids.'''),
 ('dari belakang bahu anak itu, rendah\nMateo jongkok dan menunjuk', '''BETTER THAN OURS. Over the shoulder of the YOUNGEST, whose ear and shoulder are cut by the LEFT border: MATEO crouches in front of him, complete to the knees, knitted cap sliding down over one eyebrow and nearly falling, one arm fully stretched out, index finger one finger's width before the painted lamp, the other hand on his heart, mouth open in delight.
MOVES: his lower jaw; the pointing arm, as one piece; the cap.'''),
 ('dari atas, dekat\njari Zainab menggambar dengan air', '''DRAWN WITH WATER. Steep high angle on a flat dry grey rock, tilted 11 degrees. ZAINAB's RIGHT hand, whole hand and forearm in the long dark sleeve, comes from the RIGHT; the wet tip of her index finger touches the end of a clear dark wet line drawing: one cliff, one circle on top, and five long curved arrows. A tin cup of water stands beside it. The rest of the rock is smooth and dry.
MOVES: the hand with sleeve, as one piece; the shine on the wet lines.'''),
 ('dari bawah batu, menengadah\nwajah-wajah mengelilinginya', '''ONLY WE KNOW. Seen from the rock straight up, extreme wide lens: a ring of leaning faces against the dark cave roof, clear gaps, bands of water light on their cheeks: ZAINAB at the top, speaking, calm and certain, then clockwise COLE, HANA, BAYU, MATEO, and the YELLOW and the GREEN young pilot. Every face complete.
MOVES: ZAINAB's lower jaw; each other head, alone; the bands of light.'''),
 ('dekat, dari samping\nZainab yakin', '''SURE OF HERSELF. Close-up of ZAINAB in three-quarter view from her RIGHT side, tilted 5 degrees, eyes on us, one eyebrow up, mouth just opening on a quiet sentence. TRANSLATOR visible on her RIGHT ear. Falling water plain and pale behind her.
MOVES: her lower jaw; her eyelids; the water.'''),
 ('sangat jauh, lewat celah air\nhutan yang terlalu diam', '''NOT ONE BIRD. We look out through a narrow torn gap in the curtain of water, its two edges of water large and near LEFT and RIGHT, tilted 6 degrees: an endless flat forest in dark reds, one single high table mountain far away in the mist, an empty hazy amber sky before dawn. Nothing alive anywhere. EMPTY STAGE: the whole sky.
MOVES: the two edges of water; thin mist creeping between the trees.'''),
])
RANJANG = halaman(tiga([44, 22, 30], [52, 44], [32, 26, 38], miring=(-5, 5, -4)), [
 ('dari udara, miring\npuncak tebing di atas awan', '''THE POST WAS EMPTY. High camera, tilted 13 degrees: the bare flat top of a table mountain, reddish black rock with puddles, rises like an island out of thick towering amber and violet clouds. EMPTY STAGE: the whole middle of the flat top. Behind it one huge dark wall of cloud, calm and closed, with one thin bright edge.
MOVES: the clouds around the cliff; the shadow of the cloud wall creeping over the rock; the puddles.'''),
 ('sangat dekat, setinggi meja\nsetengah potong roti', '''HALF A LOAF. Camera at table height, extreme close-up, almost no tilt: half a round loaf on a plain steel table, the bite marks fresh, three crumbs, one empty tin cup on its side. One lamp from the RIGHT. Plain dark behind.
MOVES: the swinging lamp light and the shadow of the bread; one drop of rain on a small round window behind.'''),
 ('sangat dekat, dari samping\ntangan Mateo melipat selimut', '''SOMEBODY HAS TO DO IT. Extreme close-up, tilted 6 degrees: MATEO's two broad hands, whole hands and forearms, press the last fold of a grey blanket flat, slowly, thumbs along the edge; a strip of a coloured GREEN cuff lies under his fingers. His face is only a chin and moustache at the upper border.
MOVES: both hands, as one piece; the edge of the blanket.'''),
 ('PANEL TERBESAR. simetris lalu miring, dari ujung lorong\nenam ranjang, Mateo di ujung', '''SIX BEDS. The biggest panel. Wide lens from the end of a narrow sleeping cabin, tilted 5 degrees: six steel beds in two rows of three run away from us, five of them with blankets still pushed back as if somebody had just got up, the sixth, nearest, folded exactly square. At the far end MATEO, complete, seen from behind, bent over the next bed, cap in his back pocket, shoulders low. One lamp in the middle, plain walls.
MOVES: MATEO, complete; the lamp; the cone of light on the floor.'''),
 ('dekat, dari atas\nhelm cadangan, lampu yang belum selesai', '''NOT FINISHED. Close from above, tilted 8 degrees: a second plain light grey helmet on a pillow; on its side a small oil lamp only half painted, the outline there, the flame still missing. A thin brush with dried amber paint lies beside it. Soft shadow of somebody we do not see falls over the blanket.
MOVES: the shadow; the lamp light on the helmet.'''),
 ('lewat kaca buram, miring\nCole menggambar tiga lingkaran', '''BEHIND THE GLASS. We stand in the dark corridor and look through one large pane of frosted glass, tilted 7 degrees: COLE, from the hips up, a clearly recognisable shape drawn in a few large flat blocks of colour with hard pixel edges, as if seen through frost, blue beret, one arm raised to a big pale board. The board is EMPTY and pale. Rain streaks run down the glass. Crisp dark door frame at the LEFT.
MOVES: the raised arm, as one piece; COLE; the streaks.'''),
 ('sangat dekat, dari bawah\ntangan Bayu di gagang pintu', '''THE HANDLE. Extreme close-up from below, tilted 10 degrees: BAYU's RIGHT hand in the brown glove, whole hand and forearm, presses down a plain steel door handle; one hand's width of bright warm light stands in the opening gap.
MOVES: the hand with the handle, as one piece; the strip of light.'''),
 ('dari dalam ruangan, dekat, miring\nspidol Cole berhenti di udara', '''SOMEBODY TOLD THEM. Close, wide lens, tilted 9 degrees: in FRONT, large, COLE's RIGHT hand, bare wrist, whole hand and forearm, holds a thick black marker that has stopped in mid-air and points, by accident, straight out of the picture at us; behind it his face, complete, mouth open in the middle of an angry sentence, eyes only now noticing who came in. Behind him the pale EMPTY board.
MOVES: his lower jaw; the hand with the marker, as one piece; his eyes.'''),
])
KURSI = halaman(tiga([44, 52], [20, 'o', 58], [34, 24, 38], y=((32, 28), (66, 68)), miring=(5, -4, 5)), [
 ('sangat dekat, lima irisan miring\nmata-mata menoleh ke Bayu', '''ONLY THE EYES. Wide strip divided by four thin slanted lines into five narrow slices, in every slice only the eyes of one person, very close, heads still, all pupils turned hard to the RIGHT: COLE, HANA, MATEO under his cap, an older deck officer with a grey beard, a young radio operator with thick eyebrows. Different feelings: anger, guilt, pity, doubt, fear.
MOVES: the pupils of each of the five, alone; one blink.'''),
 ('dari belakang Bayu, rendah\nZainab berdiri di tengah', '''RIGHT DOWN THE MIDDLE. Low, wide lens, tilted 6 degrees. BAYU from behind, cut by the RIGHT border, cap and shoulder; the others as a dark group at the LEFT behind the table; and exactly between them, tall, complete to the knees, ZAINAB steps in, coat swinging, one flat hand held out toward each side. The long table and the lamp line up with her and cut the picture in two.
MOVES: ZAINAB, complete; the coat; COLE's shoulders.'''),
 ('dekat, dari bawah dagunya\nZainab memerintah', '''NOT IN FRONT OF ME. Close-up of ZAINAB from below, straight at us, tilted 4 degrees: jaw hard, eyes burning, mouth open on a short command, the lamp like a white circle behind her head.
MOVES: her lower jaw; her eyelids; the swinging lamp.'''),
 ('panel bulat, sangat dekat\ntangan Bayu mengepal lalu terbuka', '''NOTHING TO SAY. Round panel, extreme close-up of BAYU's LEFT hand hanging at his side: the glove with the hair-thin amber line, the red cloth on the wrist, the fingers half closed as if they had just let go of something.
MOVES: the fingers; the end of the red cloth.'''),
 ('PANEL TERBESAR. simetris, dari ujung meja\nBayu dan dua kursi kosong', '''TWO EMPTY CHAIRS. The biggest panel. Perfectly symmetrical, no tilt, seen along a very long steel mess table: at the far end, small and exactly in the middle, BAYU sits facing us over an untouched bowl, head low, and on each side of him stands ONE empty chair. Farther along both sides sit others, backs and shoulders turned slightly away, clear gaps, all plain dark violet. One lamp above BAYU.
MOVES: BAYU's head; steam from his bowl; the shoulders of the others.'''),
 ('dari samping, setinggi kursi, miring\nSekar menarik kursi', '''ONE OF THEM. Camera at the height of the seat, wide lens, tilted 8 degrees: SEKAR, from the hips up, tray in one hand, pulls the empty chair out with the other, whole hand on its back, chin up, defiant, glasses crooked; BAYU at the LEFT turns his head to her, lips parted.
MOVES: the chair with her hand, as one piece; SEKAR's head; BAYU's head.'''),
 ('rata dengan lantai, sangat dekat\nsudut kertas di sepatu Sekar', '''IN HER SHOE. Camera flat on the floor under the table, extreme close-up: SEKAR's canvas sneaker with the white toe cap, complete to the ankle, and from its edge peeks ONE small folded corner of old paper. Beside it, a little behind, the toe of BAYU's patched boot. Nothing can be read on the paper.
MOVES: the sneaker, heel lifting; the corner of paper; crumbs.'''),
 ('dekat, dari atas\nSekar menelan rasa bersalah', '''LIKE A STONE. Close from slightly above, tilted 7 degrees: SEKAR and BAYU side by side at the table, from the chest up, same scale. BAYU eats at last, a small tired smile; SEKAR looks down past her spoon to the floor, eyebrows together, lips pressed, the spoon stopped halfway.
MOVES: BAYU's lower jaw; the spoon with SEKAR's hand, as one piece; SEKAR's eyelids.'''),
])
MISI = 'misi 4.2 "Tamu Tak Diundang"'; U = 'ada pesawat di gambarnya, mata Bayu terlihat, rambut Zainab terlihat, ada tulisan, langitnya biru, pohonnya hijau, tangan atau proporsi badannya salah, wajah tokohnya tidak sama dengan lembarnya, atau panelnya kurang.'
_1 = pilih(ROTI, 2, 3, 4, 5, 6, 7, 8) + pilih(RANJANG, 3, 6); _2 = pilih(RANJANG, 7, 8) + pilih(KURSI, 1, 2, 3, 4, 6, 8)
HAL = {
 'dekat-1': dict(misi=MISI + ', pembuka dan awal penutup', judul='Lampu kecil', gerak=True, acuan=[G_LUAR, h.BY, h.ZC, MH + 'MATEO dan HANA. Solheim tidak dipakai.'], fakta=[*DASAR, F_DK, 'Panels 1 to 7 are in the cave, panels 8 and 9 aboard the Meridian.', F_GU, F_EN, F_HL, F_MR, F_KT, F_SIDE, F_BY, F_GL, F_ZN, F_CL, F_MT4, F_HN], panel=tata(_1, [46, 26, 'o'], [36, 28, 34], [32, 30, 34]), suasana='Whispered and warm, soldiers sharing bread before a raid. The last two pictures are empty and heavy.', ulang=U),
 'dekat-2': dict(misi=MISI + ', penutup', judul='Dua kursi kosong', gerak=True, acuan=[G_RUANG, h.BY, h.ZC, h.SK, MH + 'MATEO dan HANA. Solheim tidak dipakai.'], fakta=[*DASAR, F_DK, F_MR, F_KT, F_SIDE, F_BY, F_GL, F_ZN, F_CL, F_HN, F_MT4, F_SK, F_SX], panel=tata(_2, [30, 66], [52, 44], [26, 'o', 28, 34]), suasana='Suspicion in a quiet room; then a little warmth, then guilt.', ulang=U),
}
if __name__ == '__main__': tulis(D, HAL, MISI, ['Enam pilot muda: orang dan warna mansetnya sama di semua panel.', *CAMPUR, *ATURAN])
