#!/usr/bin/env python3
"""Teks CX misi 6.3 "Suara Dunia". Pakai: python3 manga/fase-6/6.3/halaman.py
Dari 3D: menara di puncak Alpen, jet Direktorat menyerang lalu menjaga menara, jet Bayu lewat di luar kaca, bumi dari atas, pegunungan diam, akar emas di salju, jendela lembah berkedip. Dipakai lagi: lampu teras di rumah atas bukit (2.3), Dr. Leyla (4.4). Kata "siap" dalam banyak bahasa dan lampu merah yang menyala lewat kode."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama6 import *
F_ST6 = 'THE STUDIO: one round clean white room high up in a tower, a glass wall all around with only pale sky and snowy peaks outside; in the middle one long white control desk with plain round knobs and no lettering, on it one slim standing microphone and one round lamp the size of an apple. PLACES: THE MARSHAL stands behind the desk in the middle, facing us; SEKAR is at the LEFT end of the desk; the door is at the RIGHT, SOLHEIM comes from there.'
F_M63 = 'MARSHAL ADIWANGSA TODAY: his sheet, the older man on the RIGHT half, but NO cap, NO cane, NO medals, NO gold cord: the plain violet uniform jacket with red piping, on the collar only short loose threads where the rank was. Grey hair, thin, upright again. The dark glove is still on his LEFT hand, his RIGHT hand is bare and old. No translator.'
F_SL6 = F_SL + ' TODAY her silver hair is in disorder and the top button of the coat is open.'
F_JW = 'THE PEOPLE: ordinary people of all continents, all ages, no costumes, no signs, everybody in the middle of an evening at home.'
F_AL = 'THE MOUNTAIN TOP: snow in soft white and pale blue shadows, wide view, late golden afternoon light, blue sky.'
SIARAN = [
 ('dari bawah, wide, malam di kota\norang takut pada layar', '''THE WORLD IS AFRAID. Low wide lens in a narrow evening street, tilted 8 degrees: six people, complete, clear gaps, press together in front of a shop window with a big screen; the screen shows only plain soft AMBER light; its light on frightened faces: a father covers the eyes of his little son, a woman crosses her arms in front of her, a boy steps back.
MOVES: each person, alone; the amber light; a shutter half closed.'''),
 ('PANEL TERBESAR. dari depan, simetris, rendah\nMarsekal di depan mikrofon, tanpa apa-apa', '''WITHOUT CANE, CAP AND RANK. The biggest panel. Exactly symmetrical from the front, low, no tilt: THE STUDIO; THE MARSHAL, from the hips up, behind the white desk with the slim microphone, both hands flat on the desk, whole hands, fingers toward us, a half sheet of paper under the RIGHT one (LEFT side of the picture); a very bright pale sky with snowy peaks behind him.
MOVES: his chest; one finger on the paper; a cloud passing outside.'''),
 ('rata dengan lantai, lucu\ncuma kaki Sekar di kolong meja', '''ONLY HER FEET. Camera flat on the white floor, wide lens, tilted 6 degrees: from under the control desk stick out only SEKAR's two legs from the knees down, work trousers, canvas shoes with green edges, toes up; beside them a spanner, a roll of cable, a half-eaten biscuit.
MOVES: one foot wagging while she thinks; the cable being pulled in; crumbs.'''),
 ('sangat dekat, dari samping\njari Marsekal merapikan kerah kosong', '''NO. SWITCH IT ON ALL THE SAME. Extreme close-up of THE MARSHAL's neck and chin from his LEFT side, tilted 3 degrees: thumb and two fingers of his RIGHT hand, whole hand, coming up from below, smooth the edge of the collar where only short loose threads are left; the chin firm, lips just parted.
MOVES: the fingers along the collar; his lower jaw; one loose thread.'''),
 ('panel bulat, sangat dekat\nlampu merah bundar', '''ON AIR. Round panel, extreme close-up from slightly below: the round lamp on the desk, deep RED glass, glowing, a plain metal ring around its foot; in the glass, tiny, the mirrored window with peaks.
MOVES: the red glow rising; the reflection.'''),
 ('dekat, dari bawah mikrofon, miring\nMarsekal bicara seperti di dapur', '''LIKE A CONFESSION IN A KITCHEN. Close-up of THE MARSHAL from below past the dark round head of the microphone at the LEFT, tilted 5 degrees: no speech any more, he talks to one single person; wet eyes, wrinkles of pain on the brow, red light on his cheek.
MOVES: his lower jaw; his eyelids; the red light.'''),
 ('sangat dekat, rendah\nkertas jatuh dari tangannya', '''HE DOES NOT NEED IT. Extreme close-up at the height of the desk, tilted 8 degrees: the half sheet of paper with plain wavy lines sails down toward us, slanting; above it THE MARSHAL's RIGHT hand, whole hand, coming from the upper LEFT, palm down, fingers open, thumb on the side toward us.
MOVES: the paper, as one piece, swinging down; the fingers; its shadow.'''),
 ('dekat, dari samping, miring\npilot Direktorat melepas pelatuk', '''ONE AFTER THE OTHER THEY STOP. Close-up from the side in a grey cockpit, tilted 10 degrees: a Directorate pilot, a woman of about forty, plain light grey suit and helmet without signs, visor up, listens with closed eyes, a tear on her cheek; at the lower border her RIGHT hand, whole hand, fingers spread, lifted off the control stick.
MOVES: the hand opening, as one piece; the tear; clouds behind.'''),
 ('dari dapur gelap, dekat\nsatu keluarga mendengarkan radio', '''THE WHOLE WORLD LISTENS. Close, tilted 4 degrees: around one small radio on a kitchen table a grandmother, a mother with a tea towel and two children, lit by a candle, nobody eats; the grandmother has laid her LEFT hand, whole hand, on the radio.
MOVES: the candle flame; the grandmother's head; the children's eyes.'''),
]
GELAS = [
 ('PANEL TERBESAR. dari belakang meja, wide\npintu terbuka, Solheim sendirian', '''SHE COMES ALONE. The biggest panel. Wide lens from behind the white desk, tilted 5 degrees: the open door at the RIGHT; SOLHEIM, complete, stands on the threshold, coat open at the neck, silver hair in disorder, the glass of water still full to the brim in her RIGHT hand (LEFT side of the picture), whole hand; bright empty corridor behind her.
MOVES: SOLHEIM, one step; the water trembling at the brim; the door swinging.'''),
 ('sangat dekat, dari samping, tegang\nkunci pas Sekar, tangan Marsekal menahan', '''LET HER. Extreme close-up, tilted 9 degrees: from the lower LEFT SEKAR's RIGHT hand, whole hand and rolled sleeve, has raised a heavy steel spanner; from the RIGHT THE MARSHAL's LEFT hand in the dark glove, whole hand, back up, lies calmly on her forearm and presses it down.
MOVES: the arm with the spanner sinking, as one piece, together with the old hand; the glint.'''),
 ('dekat, dari depan, sejajar mata\nSolheim di depan mikrofon yang masih menyala', '''SIXTY PERCENT SURE. Close-up of SOLHEIM straight from the front, no tilt, red light on her chin, the microphone at the lower border: no mask any more: tired, honest, bitter, looking straight into our eyes, mouth in the middle of a question.
MOVES: her lower jaw; her eyelids; a strand of silver hair.'''),
 ('dari sudut atas, wide, diam\ntiga orang, tidak ada yang menjawab', '''THE QUESTION IS FAIR. From high in the corner of THE STUDIO, wide lens, tilted 4 degrees: SEKAR at the LEFT with the spanner hanging down, THE MARSHAL in the middle looking at the desk, SOLHEIM at the RIGHT beside the microphone; all complete, small, far apart, long shadows on the white floor.
MOVES: each of them, breathing, alone; a shadow of something fast gliding over the floor.'''),
 ('dekat, dari samping, terang\nBayu bicara lewat radio', '''MAYBE I WOULD BE AFRAID TOO. Close-up of BAYU in his cockpit from his RIGHT side, tilted 8 degrees, bright sky and one snowy peak behind: old cap, mouth close to the thin microphone wire, speaking gently, not angry.
MOVES: his lower jaw; the ear flap; the peak sliding past.'''),
 ('panel bulat, sangat dekat, dari atas\npermukaan air di gelas bergetar', '''STILL FULL TO THE BRIM. Round panel, extreme close-up from above: the round surface of the water in the glass, fine rings on it, in the mirror one eye of SOLHEIM and the bright window; two of her fingertips on the rim.
MOVES: the rings; the reflection; the fingertips.'''),
 ('sangat dekat, dari samping, sempit\nSolheim minum sampai habis', '''FOR THE FIRST TIME. Tall narrow close-up of SOLHEIM in profile, facing LEFT, tilted 5 degrees: head back, eyes closed, drinking like somebody who has only just noticed how thirsty she is; the glass in her LEFT hand, whole hand, nearest to us, thumb on the side toward us; two drops on her chin.
MOVES: her throat; the water sinking; the drops.'''),
 ('sangat dekat, setinggi meja\ngelas kosong', '''EMPTY. Extreme close-up at the height of the desk, tilted 7 degrees: the EMPTY glass stands on the white desk, one last drop running down inside, red light in its bottom; the fingertips of SOLHEIM's hand just leaving it at the RIGHT.
MOVES: the drop; the fingertips; the red reflection.'''),
 ('sangat dekat, dari samping\njari Solheim di tombol-tombol polos', '''EVERY CHANNEL SHE EVER CLOSED. Extreme close-up along a board with rows of small plain square buttons without any signs, tilted 11 degrees: SOLHEIM's RIGHT hand, whole hand and grey cuff from the RIGHT, forefinger on one of them; behind her finger one row after the other lights up warm.
MOVES: the hand with the finger, as one piece; the lights, one by one.'''),
 ('dekat, dari depan, rendah\nSolheim menggeser mikrofon ke arah kita', '''THEN ASK THEM. Low close-up across the desk: SOLHEIM's RIGHT hand (LEFT side of the picture), whole hand, pushes the foot of the slim microphone toward us; the microphone is very large in FRONT; behind it her face, calm, almost relieved, one eyebrow asking.
MOVES: the hand with the microphone, as one piece, toward us; her lower jaw.'''),
]
SIAP = [
 ('sangat dekat, dari samping, tenang\nBayu menarik napas, lalu bertanya', '''THIS TIME IT IS A QUESTION. Extreme close-up of BAYU's mouth, nose and chin from his LEFT side, the edge of the old goggles above, clear light: lips just open on one word that he has only ever used as an answer; warm, shy, serious.
MOVES: his chest and shoulders; his lower jaw; the strap.'''),
 ('PANEL TERBESAR. dekat, wide, hangat\nMama Rosa di dapurnya: aku siap', '''A KITCHEN IN THE ANDES. The biggest panel. Warm small stone kitchen, tilted 4 degrees: MAMA ROSA, from the hips up, turns from her pot to an old radio on a shelf at the RIGHT, her very big wooden spoon in her RIGHT hand (LEFT side of the picture), whole hand; she lifts her chin and answers as if somebody had called her to the table, a warm firm smile among a hundred wrinkles. An empty chair at the long table behind her.
MOVES: her lower jaw; the hand with the spoon, as one piece; the steam; the fire.'''),
 ('lima jalur sempit, sangat dekat\nmulut dan wajah menjawab dalam banyak bahasa', '''THEN ALL AT ONCE. One panel divided by four slanted cream lines into FIVE narrow strips, one face in each, seen from very near, each lit by another light: a fisherman with grey beard; a girl with a gap in her teeth; an old woman in a plain shawl; a young father with a baby at his shoulder; a boy in a wheelchair; every mouth open in the middle of the same small word.
MOVES: each lower jaw, alone; each pair of eyes; the lights.'''),
 ('dekat, dari depan, sama besarnya\nseorang laki-laki menggeleng pelan', '''SOME SAY NO. Close-up of a man of about fifty with a kind dark face and short white curls, straight from the front, no tilt, as near and as warmly lit as everybody else: he slowly shakes his head, eyes friendly and sure; his RIGHT hand (LEFT side of the picture), whole hand, lies flat on his chest.
MOVES: his head turning a little; the lower jaw; the hand breathing with the chest.'''),
 ('dari atas, sangat lebar\ndua barisan berpisah di persimpangan', '''TWO ROADS. High wide view, tilted 5 degrees, late golden light: on a pale mountain road two long lines of people, small but complete, come together from below, meet at one crossing in the middle and go on in two directions: LEFT, down to the houses, people with pillows and blankets; RIGHT, up to dark caves at the foot of the mountain, people with lamps, blankets and young plants in pots.
MOVES: each of the two lines, walking; long shadows.'''),
 ('sangat dekat, setinggi dada\npelukan di persimpangan', '''NOBODY FORBIDS ANYTHING. Close, tilted 3 degrees: two sisters, both about seventy, hug each other tightly, one with a pillow under her arm, the other with a lamp and a little plant in a pot; faces pressed together, one laughs, one cries; other people pass behind them, small, clear gaps.
MOVES: both women rocking, as one piece; the little plant; passers-by.'''),
 ('sangat dekat, setinggi salju\ntangan Bayu menanam benih ketiga', '''THE THIRD SEED. Extreme close-up on snow in blue shade, tilted 7 degrees: BAYU kneels at the RIGHT, only knee and arms visible; his two gloved hands, sleeves from the RIGHT, the LEFT hand with the red thread nearer to us, whole hands, cover a glowing amber seed with snow; gold light through the fingers.
MOVES: both hands smoothing the snow; the light through the fingers; snow crystals.'''),
 ('dari belakang, jauh, senja\nMarsekal di tepi puncak', '''HE LOOKS DOWN INTO THE VALLEY. From behind, long view, no tilt, blue dusk with a last golden line: THE MARSHAL, complete, small, without cane, stands at the edge of the snow, hands behind his back: his RIGHT hand holds his LEFT wrist. EMPTY STAGE: the wide dark valley below him.
MOVES: his jacket in the wind; his grey hair; blowing snow.'''),
 ('sangat dekat, dari depan\nwajah Marsekal, cahaya berkedip', '''THEY REMEMBER HIS NAME. Extreme close-up of THE MARSHAL straight from the front, no tilt, blue dusk: many tiny warm points of light in both wet eyes; the hard mouth gives way, first the corners, then everything; he smiles like somebody who hears his child come home.
MOVES: the points of light going out and on; two tears; the corners of his mouth.'''),
]
MISI = 'misi 6.3 "Suara Dunia"'
MK = p6 + 'menara-siaran.png : MENARA, hanya warna putihnya.'
HAL = {
 'siaran': lembar(MISI + ', pembuka dan cutscene tengah', 'Nyalakan saja, Nak', [G_BIRU, MS, h.SK, MK], L_PUTIH, ['Panel 1 is a street in the evening, dark violet-blue; panel 9 a dark kitchen; panels 2 to 7 are in THE STUDIO.', F_ST6, F_M63, F_S5, F_JW], SIARAN, [[30, 44, 24], [32, 'o', 44], [32, 34, 30]], 'Fear, then an old man who has decided to be small and honest.'),
 'gelas': lembar(MISI + ', cutscene tengah', 'Kalau begitu, tanyakan', [G_BIRU, SL, MS, h.SK, BL], L_PUTIH, [F_ST6, F_SL6, F_M63, F_S5, F_BT, F_BN, F_KT, F_SIDE], GELAS, [[46, 28, 24], [36, 26, 'o', 18], [22, 34, 40]], 'No villain, only a very tired woman with a fair question. Then one glass of water.'),
 'siap': lembar(MISI + ', cutscene tengah dan penutup', 'Dan mereka menjawab', [G_BIRU, BL, RS, MS, p6 + 'benih.png : BENIH, telur amber bersarang madu dengan daun toska.'], L_PUTIH, ['Panels 1 to 4 by day or lamp light, panels 5 and 6 in late golden light, panels 7 to 9 in blue dusk on THE MOUNTAIN TOP.', F_AL, F_JW, F_RS5 := 'MAMA ROSA: exactly her sheet: short, round, solid, two long grey-black braids, brown felt hat, rust-red cardigan, ochre shoulder cloth. No translator.', F_M63, F_BT, F_BN, F_KT, F_SIDE], SIAP, [[24, 44, 30], [24, 48, 26], [30, 36, 30]], 'One word goes around the whole world and comes back in every voice, also as a no.'),
}
if __name__ == '__main__': tulis5(D, HAL, MISI, ['SPOILER TERBESAR: jangan menampilkan gambar ini di tempat lain.', 'Orang yang menjawab "tidak" digambar sama besar dan sama hangatnya dengan yang lain.'])
