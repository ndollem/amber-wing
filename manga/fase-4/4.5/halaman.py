#!/usr/bin/env python3
"""Halaman manga misi 4.5 "Tanpa Cincin": pembuka (jeruji, kabur) dan penutup (gosong). Pakai: python3 manga/fase-4/4.5/halaman.py
Diisi dari model 3D: penjara gurun (Jeruji 1), Pipit tua (Kabur 7, Gosong 2), dan jet Cole, Mateo, Zainab (Gosong 1). Dibuat lewat kode: sapuan lampu sorot, lampu merah yang menyala, tulisan FAJAR dan ANDES di kertas gosong, dan cahaya amber di mesin Pipit."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama4 import *
SP = pf + 'sepatu-anak.png : SEPATU ANAK. Bentuk, tali, dan warnanya persis ini, bersih dan kering.'
F_BP = 'BAYU: patched leather cap with two hanging ear flaps, big round goggles, violet flight uniform with the amber band on his LEFT upper arm, brown gloves. The uniform collar is open over a bare neck. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'
F_SITA = 'TAKEN FROM HIM: until he gets them back he wears NO eagle pin on his chest and NO red cloth on his wrist. The small translator stays clipped on the RIGHT ear flap of his cap.'
F_BD3 = 'THE THREE THINGS: the small golden eagle-wing pin; the strip of red cloth, neatly rolled; the old small photograph, so faded by sea water that only the pale shape of a little child is left and the face is a white stain.'
F_SKD = 'SEKAR IN DISGUISE: exactly her face, round glasses and ponytail from her sheet, but in a white kitchen jacket far too big for her, sleeves over her hands, and a tall white cook\'s hat that slips down to her eyebrows. No apron with tools.'
F_PJ = 'THE PRISON at night: bare reddish brown concrete, thick iron bars, one cold pale lamp in a wire cage, warm darkness outside. Never blue.'
F_FT = 'THE TOOTHPICK: one plain wooden toothpick, slightly chewed at one end.'
F_PA = 'THE BEACH at dawn: an empty flat beach, pale sand, low quiet waves, amber sky, dark red bushes on the dunes.'
F_KG = 'THE CORE SPLINTER: one jagged piece of clear amber as big as a walnut, glowing steadily from inside. THE BURNT SHEET: one sheet of thick cream paper, half burnt away, black curled edges, brown stains, and NO writing at all.'
JERUJI = halaman(tiga([36, 34, 26], [30, 'o', 48], [24, 30, 42], y=((37, 33), (66, 70)), miring=(5, -5, 4)), [
 ('dari udara, sangat lebar, malam\ngurun rata, kosong', '''THE MIDDLE OF NOWHERE. High camera, very wide lens, tilted 7 degrees: a completely flat red desert at night to a straight horizon, one dead straight pale road from the lower RIGHT border to the middle, a violet-brown sky with few stars. EMPTY STAGE: the whole middle around the end of the road.
MOVES: thin sand blowing over the road; the stars.'''),
 ('dari luar jeruji, rendah\nBayu di lantai, terpotong besi', '''BEHIND BARS. Camera in the corridor, low, wide lens, tilted 6 degrees: five thick dark iron bars, very near, cut the picture from top to bottom; behind them BAYU sits on the bare floor against the wall, complete, knees up, chin on his arms, striped by the shadows of the bars.
MOVES: BAYU's head and shoulders; the shadows of the bars.'''),
 ('dari atas, sangat dekat\nkotak barang sitaan', '''WHAT THEY TOOK. Extreme close-up from above, tilted 9 degrees: a plain grey tin box on a counter; in it, side by side, clear gaps, THE THREE THINGS; a big hand in a grey sleeve, whole hand, is about to put the lid on.
MOVES: the hand with the lid, as one piece; its shadow falling over the things.'''),
 ('dekat, dari samping\ndua tangan memegang topi', '''NOT THE CAP. Close, tilted 7 degrees: BAYU holds his cap down on his head with both gloved hands, whole hands, shoulders pulled up, mouth pressed together like a child; from the RIGHT a guard's big open hand, whole hand and grey sleeve, has stopped in the air a hand's width before it, fingers already softening.
MOVES: BAYU's two hands; the guard's hand; BAYU's shoulders.'''),
 ('panel bulat, sangat dekat\nlubang kunci dan cahaya', '''A KEY. Round panel, extreme close-up of an old iron keyhole in a dark door from inside: a thin beam of warm light falls through it with dancing dust, then a key's round shadow in it.
MOVES: the beam; the dust; the shadow of the key.'''),
 ('PANEL TERBESAR. dari bawah, wide, miring\nSekar dengan nampan yang terlalu besar', '''NOT THE GUARD. The biggest panel, comic. Low angle, wide lens, tilted 10 degrees: in the bright open cell door stands SEKAR IN DISGUISE, complete, carrying a tray much too wide for the door with one huge round silver cover on it; the cook's hat has fallen to her glasses, one eye peeks out, she is pushing the door shut with her heel and whispering over her shoulder.
MOVES: SEKAR with the tray, as one piece; the hat slipping; her lower jaw; the door.'''),
 ('sangat dekat, dari atas\ntutup nampan terangkat', '''DINNER. Extreme close-up from above: the round silver cover, held by SEKAR's hand, whole hand, lifts away to the upper RIGHT; under it on a white plate, arranged like a fine meal, THE THREE THINGS, a sprig of parsley-like RED herb beside them. A thief's grin mirrored in the silver cover.
MOVES: the cover with hand, as one piece; the glint on the pin.'''),
 ('dekat, dari depan, sedikit di atas\nfoto diterima dengan dua tangan', '''THE PHOTOGRAPH. Close, tilted 5 degrees: BAYU, sitting, from the chest up, holds the faded photograph with both hands, whole hands, near his chest; head low over it, his mouth hurt and quiet, asking without looking up.
MOVES: his lower jaw; both hands with the photograph, as one piece.'''),
 ('dari samping, wide\nnampan turun, jeruji di antara mereka', '''WHY DIDN'T YOU TELL ME? From the side at the height of two people sitting on the floor, tilted 4 degrees: LEFT BAYU, RIGHT SEKAR, same scale, from the hips up, facing each other; exactly between them, near and dark, ONE single iron bar of the open door divides the picture. SEKAR lets the tray sink to her knees, the big hat in her lap now, eyes full of water behind the round glasses, talking fast.
MOVES: SEKAR's lower jaw; the tray with her hands; BAYU's head; one tear.'''),
])
KABUR = halaman(tiga([21, 21, 54], [24, 'o', 26, 28], [50, 46], y=((37, 41), (70, 66)), miring=(-5, 5, -4)), [
 ('sangat dekat, dari samping\nkain merah diikat dengan gigi', '''WITH HIS TEETH. Extreme close-up, tilted 9 degrees: BAYU's mouth and chin; his teeth pull one end of the red cloth tight, the RIGHT gloved hand, whole hand, pulls the other end; the LEFT wrist between them, complete, already wrapped once. The small golden pin is back on his chest at the lower border.
MOVES: his head pulling back; the right hand; the ends of the cloth.'''),
 ('dari bawah, dekat\ntangan terulur, ditarik berdiri', '''PULL ME UP. Low, wide lens, tilted 11 degrees: two hands grip each other in the middle, whole hands and forearms: BAYU's gloved hand from below LEFT, SEKAR's small hand out of a much too long white sleeve from above RIGHT; behind them, small, her face, teeth clenched with effort, half laughing.
MOVES: both hands with forearms, as one piece; SEKAR's face; her hat.'''),
 ('PANEL TERBESAR. tiga irisan tajam\nkoridor, belokan, pintu besi', '''RUN. The biggest panel, divided by two steep slanted lines into three fast slices: ONE, from behind and low, BAYU and SEKAR, complete, sprint away down a long corridor, shadows flying; TWO, from above, they skid around a corner, SEKAR's hat in the air behind her; THREE, frontal and still, one heavy closed iron door with rivets under a wire lamp.
MOVES: the two runners in slice one; the two runners and the hat in slice two; the lamp in slice three.'''),
 ('sangat dekat, setinggi mata kaki\ntusuk gigi mengganjal pintu', '''IT SHOULD BE LOCKED. Extreme close-up low at the edge of the iron door, tilted 6 degrees: between the heavy bolt and the frame sticks THE TOOTHPICK, complete, bent, holding the door open by a finger's width; warm air and light from outside in the gap.
MOVES: the toothpick, trembling; the strip of light.'''),
 ('panel bulat, sangat dekat\ntusuk gigi berpindah jari', '''NOT MY WORK. Round panel, extreme close-up: THE TOOTHPICK goes from SEKAR's thumb and forefinger to BAYU's gloved thumb and forefinger, both hands whole, both holding it for a moment.
MOVES: SEKAR's hand; BAYU's hand; the toothpick.'''),
 ('dari atas, wide, miring\nlapangan gelap, dua orang berlari', '''ACROSS THE YARD. High camera, very wide lens, tilted 13 degrees: a huge dark empty concrete yard; BAYU and SEKAR, tiny, complete, run bent low toward the upper RIGHT, where the black block of an old hangar with a half open gate waits. NO searchlight beams yet, only darkness and one far lamp.
MOVES: BAYU; SEKAR; their shadows.'''),
 ('dekat, dari samping\ntelapak tangan di moncongnya', '''HELLO, COUSIN. Close, tilted 5 degrees: from the RIGHT a smooth rounded curve of old metal fills half the picture, faded cream and dull green paint peeling to brick red and bare metal, thick dust: only this curved skin, nothing else of the machine. BAYU's palm, whole hand and forearm, lies flat on it and has wiped a clean streak; his face behind, a real warm smile.
MOVES: the hand with forearm, as one piece; his lower jaw; falling dust.'''),
 ('dari dalam hanggar, rendah, lebar\nlantai hanggar tua, kosong', '''UNDER THE DUST SHEET. Inside the old hangar, low, wide lens, tilted 6 degrees: bare concrete floor, tool shelves and a ladder in the dark at the LEFT, an old canvas sheet thrown in a heap at the lower LEFT, a tall gap of the open gate with violet night at the RIGHT. EMPTY STAGE: the whole middle of the floor, wide and high.
MOVES: dust in the air; the gate swaying.'''),
 ('dari depan, sangat dekat, miring\nwajah mereka, sirene', '''THE SIREN! Close, wide lens, tilted 14 degrees: BAYU and SEKAR cheek to cheek, same scale, faces complete, turned to us, frozen in the middle of a smile, eyebrows shooting up behind her glasses, mouths just opening. Lit from the front, plain dark behind.
MOVES: both heads jerking around; SEKAR's glasses; both lower jaws.'''),
])
GOSONG = halaman(tiga([34, 62], [32, 'o', 24, 22], [28, 22, 24, 22], y=((38, 34), (67, 71)), miring=(5, -5, 4)), [
 ('dari bawah, miring\nlangit subuh, kosong', '''THEY LET THEM GO. Tilted 14 degrees, low, wide lens: towering clouds before dawn, violet below, glowing amber at their upper edges, one long gap of clear sky between them. EMPTY STAGE: the whole gap and the sky in FRONT.
MOVES: the clouds, two layers; the bright edges.'''),
 ('PANEL TERBESAR. dari bukit pasir, sangat lebar\npantai kosong, jejak roda sampai ke air', '''AN EMPTY BEACH. The biggest panel. Very wide lens from the top of a dune, tilted 5 degrees: THE BEACH; two long wheel tracks come out of the shallow water at the RIGHT and run in a curve to the middle of the sand; small and complete at the LEFT, SEKAR kneels beside a spread-out jacket and BAYU sits on his heels opposite her. EMPTY STAGE: the sand at the end of the wheel tracks, wide and high, and the sky above it.
MOVES: the waves; the bushes; SEKAR; BAYU.'''),
 ('tepat dari atas, dekat\ntiga benda di atas jaket', '''WHAT WAS IN THE BAG. Looking straight down, tilted 7 degrees: a violet flight jacket spread on the sand; on it in one row, clear gaps, THE CHILD'S SHOE from the attached sheet, only one; THE CORE SPLINTER; THE BURNT SHEET. The glow of the splinter just touches the side of the shoe. SEKAR's hand, whole hand, lets go of the sheet.
MOVES: SEKAR's hand; the edge of the paper in the wind; the glow on the shoe.'''),
 ('panel bulat, dekat\nkertas gosong di depan cahaya', '''HOLD IT TO THE LIGHT. Round panel: THE BURNT SHEET, held up by SEKAR's two hands, whole hands, against the rising sun; the paper glows, brown stains, black curled edges, thin holes. The middle of the paper is clean and EMPTY.
MOVES: both hands with the sheet, as one piece; the light through it; one flake of ash.'''),
 ('dari bawah, sempit, miring\nBayu sudah berdiri', '''TOMORROW. Low, narrow, tilted 10 degrees: BAYU has just stood up, complete, sand still pouring off his knees and gloves, fists closed, facing the sea, mouth hard.
MOVES: BAYU rising; the falling sand; the ear flaps in the wind.'''),
 ('sangat dekat, dari samping\ntangan Sekar di lengannya', '''THEY WILL CATCH YOU AGAIN. Extreme close-up: SEKAR's hand, whole hand, holds BAYU's forearm above the red cloth, knuckles white; above it, half cut by the border, her frightened mouth.
MOVES: the hand; her lower jaw; the red cloth.'''),
 ('dekat, dari depan kaca\npantulan Bayu di kaca kokpit', '''OLD CAP, OLD PLANE. One big curved pane of old scratched glass with a plain worn rim fills the picture, tilted 6 degrees; in it, clear and complete, the reflection of BAYU's face with cap and goggles, sea and sun behind him, one corner of his mouth crooked in a small joke. Two gloved knuckles rest on the rim at the lower border.
MOVES: his lower jaw; the knuckles knocking twice; clouds in the glass.'''),
 ('rata dengan air, sangat lebar\nsamudra sampai ke cakrawala', '''TOO FAR. Camera flat on the shallow water, extreme wide lens, no tilt: nothing but ocean in warm gold and violet up to a straight horizon, long low swell, the first edge of the sun.
MOVES: the swell; the glitter; foam in FRONT.'''),
 ('sangat dekat, dari depan\nmata Sekar, lalu kepingan inti', '''SHE HAS AN IDEA. Extreme close-up of SEKAR's face from the front: THE CORE SPLINTER, held up in two fingers, whole hand, very near at the lower LEFT, lights her from below; a complete tiny splinter in each lens, eyes sliding away to the RIGHT, one eyebrow climbing.
MOVES: her pupils; the eyebrow; the hand with the splinter, as one piece.'''),
 ('dekat, dari bawah, miring\nlengan digulung, obeng di gigi', '''DON'T TELL ANYONE. Close from below, tilted 12 degrees: SEKAR, white sleeves rolled up over the elbows, a screwdriver with an orange handle across her teeth, a reckless grin around it, tying her ponytail tight with both hands, whole hands; a dark curve of old engine cover at the upper border.
MOVES: both hands; her ponytail; the grin.'''),
])
MISI = 'misi 4.5 "Tanpa Cincin"'; U = 'ada pesawat di gambarnya, mata Bayu terlihat, ada tulisan, langit atau cahayanya biru, sepatunya lebih dari satu, tangan atau proporsi badannya salah, wajah tokohnya tidak sama dengan lembarnya, atau panelnya kurang.'
HAL = {
 'jeruji': dict(misi=MISI + ', pembuka bagian satu', judul='Dua tangan', gerak=True, acuan=[G_MALAM, h.BY, h.SK], fakta=[*DASAR, F_PJ, F_BP, F_KT, F_SIDE, F_GL, F_SITA, F_BD3, F_SKD, F_SX], panel=JERUJI, suasana='A jailbreak told in whispers: lonely first, then funny, then one honest moment.', ulang=U),
 'kabur': dict(misi=MISI + ', pembuka bagian dua', judul='Tusuk gigi', gerak=True, acuan=[G_MALAM, h.BY, h.SK], fakta=[*DASAR, F_PJ, F_BP, F_KT, F_SIDE, 'He has his small golden eagle pin and the red cloth on his LEFT wrist back from panel 1 on.', F_GL, F_SKD, F_SX, F_FT], panel=KABUR, suasana='Forgiven without words, then off and running. Fast, slanted, breathless.', ulang=U),
 'gosong': dict(misi=MISI + ', penutup', judul='Selembar kertas gosong', gerak=True, acuan=[G_LUAR, h.BY, h.SK, SP], fakta=[*DASAR, F_PA, F_BY, F_KT, F_SIDE, F_GL, 'SEKAR: exactly her face, round glasses and ponytail from her sheet, in the white kitchen jacket, open over her violet work clothes. No cook\'s hat any more.', F_SX, F_KG], panel=GOSONG, suasana='Relief that lasts one breath, then urgency, then reckless courage with a grin.', ulang=U),
}
if __name__ == '__main__': tulis(D, HAL, MISI, [*ATURAN, 'Di halaman Jeruji Bayu tidak memakai lencana dan kain merah. Mulai halaman Kabur keduanya kembali.', 'Kertas gosongnya kosong. Tulisannya dipasang lewat kode.'])
