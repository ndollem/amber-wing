#!/usr/bin/env python3
"""Halaman manga misi 3.1 "Siap": pembuka (geladak, kapten), tenda, dan penutup (gali, api). Lima halaman, 48 panel. Pakai: python3 manga/fase-3/3.1/halaman.py
Urutannya sama dengan daftar Gambar di docs/naskah/vo/3.1.md. Yang tidak diminta ke CX karena dibuat lewat kode: lampu kotak penerjemah yang berkedip (dari panel 4 halaman kapten),
kata UNDERSTOOD di layar Cole, dan jam saku Hana di tenda (dari panel 9 halaman kapten). Tumpukan koran dilewati; ucapan "damar" memakai panel kota yang sudah ada."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../../tools')
from halaman_cx import bulat, baris, buat, garis, kirim

ds, pf = 'manga/desain/', 'manga/acuan/fase-3/'
BY = ds + 'bayu.png : BAYU. Matanya selalu tersembunyi di balik kacamata terbang.'; SK = ds + 'sekar.png : SEKAR.'
ZC = ds + 'zainab-cole.png : ZAINAB (kiri) dan COLE (kanan). Kotak penerjemah di telinga: ikuti bentuk milik ZAINAB, sama untuk semua orang.'
MH = ds + 'mateo-hana-solheim.png : MATEO dan HANA. Solheim tidak dipakai.'
MD = pf + 'meridian.png : KAPAL INDUK MERIDIAN. Bentuk dan warnanya saja; gaya gambarnya ikut halaman manga.'; JT = pf + 'skuadron.png : LIMA JET. Dari kiri: milik Zainab, Cole, Bayu, Hana, Mateo. Bentuk dan warnanya saja.'
TR = pf + 'truk.png : TRUK konvoi. Bentuk dan warnanya saja.'; PT = pf + 'peti.png : PETI OBAT.'
DM = 'manga/acuan/damar-dari-game.png : rupa DAMAR, zat keemasan itu.'; KP = ds + 'laras-kapal.png : KAPAL RAKSASA di bagian atas saja. Orang-orangnya tidak dipakai.'
GY = 'manga/fase-2/2.2/halaman-laras.png : GAYA GAMBAR dan energi halamannya. Tempat dan orangnya tidak dipakai.'
GM = 'manga/fase-2/2.2/halaman-kopi.png : GAYA GAMBAR dan cahaya malam. Tempat dan orangnya tidak dipakai.'
F_KT = 'THE TRANSLATOR: one small grey metal box, thumbnail size, with one tiny round pale light, exactly the one on ZAINAB\'s ear. Every pilot wears it over the RIGHT ear; BAYU wears it clipped on the RIGHT ear flap of his cap.'
F_BY = 'BAYU: patched leather cap with two hanging ear flaps, big round goggles, violet flight uniform, amber band on his LEFT upper arm, a small golden eagle-wing pin on his chest, a strip of red cloth tied around his LEFT wrist. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'
F_SK = 'SEKAR: exactly her sheet: round glasses, high ponytail with a green tie, violet work clothes with the green-edged tool apron.'
F_ZN = 'ZAINAB: exactly her sheet: very tall, plain muted gold headscarf, long dark coat, two thin small gold bracelets on her LEFT wrist.'
F_CL = 'COLE: exactly his sheet: broad, plain sea-blue beret, rolled sleeves, round longhorn patch, small square screen on his LEFT wrist.'
F_MT = 'MATEO: exactly his sheet: short and round, moustache, faded orange knitted cap with ear flaps, canvas shoulder bag.'
F_HN = 'HANA: exactly her sheet: exact chin-length black bob with fringe, high off-white collar, silver pocket watch.'
F_LG = 'SKY: warm amber and cream in every panel, by day and by dusk; at night dull violet-brown. Never blue, not even the snow: snow is cream with soft violet shadows.'
F_DK = 'THE DECK: the wide smooth dark grey flight deck of the carrier in the attached sheet, plain, a few painted lines, sea and sky behind it.'
F_BD = 'FLAGS: small plain cloths in one or two flat colours. None of them is the flag of a real country.'
F_TD = 'THE TENT: a plain worn canvas tent, sand-coloured, almost empty, one hanging lamp. The table is a stack of medicine crates with a paper map on it.'
F_SJ = 'THE MOUNTAIN ROAD, AFTERNOON: deep smooth cream snow after an avalanche, one narrow road on a slope, plain hazy amber sky. No dead or injured person is ever shown.'
F_AP = 'THE FIRE AT NIGHT: one small campfire on trampled snow, low warm light from the fire only, everything behind it a plain dark violet-brown. Medicine crates serve as seats.'

def tiga(a, b, c, r1, r2):
    a1, b1 = garis(3, 3), garis(*r1); a2, b2 = garis(r1[0] + 3, r1[1] + 3), garis(*r2); a3, b3 = garis(r2[0] + 3, r2[1] + 3), garis(97, 97); return baris(a1, b1, a), baris(a2, b2, b), baris(a3, b3, c)
A, B, C = tiga([(30, 26), (52, 49), (75, 72)], [(35, 31), (52, 50)], [(35, 39), (68, 64)], (30, 27), (66, 62)); B[1] = bulat(42.1, 47, 8.4)
GELADAK = [
 (A[0], 'sangat dekat, miring\njarum radio di antara garis', '''SEARCHING. Extreme close-up of an old radio dial in the dark, tilted 12 degrees. A curved glowing cream dial with thin strokes of different length, no numbers and no letters; one long thin red needle stands across it, complete from its hub to its tip. Warm light only from the dial, all around it plain dark.
MOVES: the needle, turning around its hub; the glow.'''),
 (A[1], 'rendah dari air\nkota menara di tepi sungai', '''A CITY OF TOWERS. Narrow panel, camera low on the water of a wide river, looking up. Tall slim old towers and one bridge on the bank; the LEFT half of the city is covered by thick glowing honey-coloured damar with bright veins, the right half has dark windows. A small empty boat in FRONT.
MOVES: the boat; the light inside the damar; the water.'''),
 (A[2], 'dari atap terpal\npasar yang separuh terbungkus', '''A CITY OF CANVAS. Narrow panel, camera high above the roofs, looking steeply down into a market lane under sagging canvas roofs in faded colours. The far half of the lane is filled with glowing damar; in the near half one hanging lamp and three abandoned baskets.
MOVES: the nearest canvas roof, in the wind; the lamp; the light inside the damar.'''),
 (A[3], 'dari rel, rendah\nstasiun bersalju', '''A CITY IN SNOW. Narrow panel, camera between the rails, wide lens. A long railway station with a round clock without numbers and one dark snow-covered train at the platform; damar has climbed over the last wagons and half the roof, glowing. Large single snowflakes in front of a plain amber sky.
MOVES: the snowflakes; the light inside the damar.'''),
 (B[0], 'dari jalan, menengadah tegak\nkapal raksasa menutup langit', '''THE COLLECTORS. Extreme low angle from a street between dark houses, tilted 14 degrees. The smooth dark teal belly of the GIANT SHIP covers almost the whole sky; along its edge only a thin strip of amber light. One thread of glowing honey-coloured damar hangs from it down to the roofs. In FRONT at the lower border three tiny people, seen from behind, looking up.
MOVES: the ship, as one piece; the thread of damar; the three people, as one piece.'''),
 (B[1], 'panel bulat, dekat\ntangan-tangan menyambung satu kabel', '''UNITED. Round panel, close-up over a plain dark table. Four bare hands of four very different people, from four sides, whole hands with wrists: dark brown, pale and old, tan with a ring of dirt, a child's. The two in the middle push the two copper ends of ONE cable together, one finger's width apart; the other two hold the cable. Warm light where the ends will meet.
MOVES: the left hand with its cable end, as one piece; the right hand with its cable end, as one piece; the glow between them.'''),
 (B[2], 'PANEL TERBESAR. dari geladak, menengadah\npuluhan bendera di satu tali', '''ONE LINE. The biggest panel. Camera flat on the deck of the MERIDIAN, widest lens, tilted 9 degrees. One long rope runs from the FRONT RIGHT corner, huge and close, up to the top of the grey island tower BACK LEFT with its glowing amber beacon; dozens of small flags hang on it, the nearest ones as big as bedsheets, the last ones like specks, every flag separate with sky between them. The low amber sun stands behind the rope. The deck runs away to the sea.
MOVES: the five nearest flags, each complete, hanging from the rope; the far flags, as one piece; the beacon; the sea.'''),
 (C[0], 'dari samping, setinggi pinggang\ndua pelaut berebut tali', '''WHOSE IS HIGHER? Camera at waist height close to them, tilted 7 degrees. Two sailors in plain grey work clothes, both complete to the knees: LEFT a very tall thin one, RIGHT a short stout one on tiptoe. Each points straight up with one arm at his own flag and pulls the same rope with the other hand, mouths open, talking at the same time, noses almost touching. Funny, not hateful. Plain sky behind.
MOVES: the left sailor; the right sailor; each raised arm, as one piece from the shoulder; the rope between their hands.'''),
 (C[1], 'dari ujung sepatu, menengadah\nBayu dengan satu tas dan amplop', '''THE NEW ONE. Camera on the deck directly in front of his boots, extreme wide lens looking up. BAYU, complete: huge boots in FRONT, one small worn bag hanging from his RIGHT hand, a sealed cream envelope pressed to his chest with the LEFT hand, red cloth on that wrist, eagle pin beside it, far above the old cap and the goggles full of flags. Mouth small, chin tucked in. Plain amber sky behind.
MOVES: BAYU, complete; his ear flaps; the hand with the envelope; the bag.'''),
 (C[2], 'rendah, dari belakang kotak\nroda yang tinggal tiga', '''THREE WHEELS. Camera low behind the toolbox, wide lens, tilted 10 degrees. In FRONT, huge: a battered metal toolbox on wheels, leaning hard to one corner where the fourth wheel is missing, that corner scraping a bright line into the deck. Beyond it SEKAR, complete, pulling the handle with both arms, leaning away with her whole weight, tongue between her teeth, looking back over her shoulder at it. Plain deck and sky.
MOVES: the toolbox, as one piece; SEKAR; her ponytail; one wheel; three sparks.'''),
]
A, B, C = tiga([(42, 38), (66, 63)], [(20, 17), (70, 67)], [(29, 33), (52, 50), (76, 73)], (31, 28), (65, 61)); B[0] = bulat(10.6, 47.6, 8.6)
KAPTEN = [
 (A[0], 'dari geladak, sangat lebar\nlima jet dengan lima bentuk', '''FIVE LEFTOVERS. Camera flat on the deck, very wide, tilted 6 degrees. The FIVE JETS of the attached sheet parked in one uneven row that runs from FRONT LEFT, very large, to BACK RIGHT, small: sand-coloured delta, stocky navy-blue one with two engines on its back, slim blue one with long wings, needle-nosed ivory one, round patchwork orange one. Each complete, each a different shape, with clear gaps. One loose canvas cover flaps on the last. Plain amber sky.
MOVES: the canvas cover; heat haze; two loose straps under a wing.'''),
 (A[1], 'sangat dekat, dari atas\ntangan bergelang melipat surat', '''TO THE LAST LINE. Extreme close-up. ZAINAB's two dark brown hands fold a cream letter along its middle; the lines on it are only thin wavy strokes, never letters. On her LEFT wrist the two small bracelets. Both hands complete with wrists and dark coat sleeves. Plain dark behind.
MOVES: the right hand with the upper half of the letter, as one piece; the left hand with the lower half; the two bracelets.'''),
 (A[2], 'dari lutut, menengadah\nZainab dan mantel tertiup angin', '''CAPTAIN BELLO. Low angle from knee height, wide lens, tilted 8 degrees. ZAINAB, complete from the boots up, the folded letter in one hand, very tall against the plain sky; her long coat blown open to the RIGHT. She has just raised her face and looks straight at us, from shoes to hat: no smile, no contempt, a real question in her eyes, mouth opening to speak.
MOVES: her head; the coat end; the end of the headscarf; the hand with the letter.'''),
 (B[0], 'panel bulat, sangat dekat\nkotak di telinga Bayu', '''THE LITTLE BOX. Round panel, extreme close-up from the side. The RIGHT ear flap of BAYU's leather cap with the small grey TRANSLATOR clipped on it, large, sharp and complete, its tiny round light on; beside it the rim of a goggle and a strand of hair. Plain blurred sky.
MOVES: the light; the ear flap with the box, as one piece; the strand of hair.'''),
 (B[1], 'PANEL TERBESAR. dari bawah sayap\nsepatu Cole berayun, tusuk gigi menunjuk', '''A KID IN HIS GRANDPA'S HAT. The biggest panel. Camera on the deck below the wing of the stocky navy-blue jet, extreme foreshortening, tilted 11 degrees. COLE sits on the wing edge above us, complete: the soles of his two boots dangle huge in FRONT, one lower than the other; far above them his grin under the beret, one eye half closed; his RIGHT arm stretched down toward us, a wooden toothpick between thumb and finger pointing exactly at the camera. The wing a plain dark shape, plain sky.
MOVES: the left leg with boot, as one piece from the knee; the right leg with boot; the pointing arm with toothpick, as one piece from the shoulder; his head.'''),
 (B[2], 'tepat dari atas, mata Cole\ntopi Bayu yang kebesaran', '''THE HAT. Looking steeply down as COLE does. BAYU's huge patched old cap fills the middle like a brown mushroom, two flaps hanging, under it only the round goggles turned up toward us, reflecting the sky, and a small mouth that does not know whether to smile. Bag and envelope far below, plain dark deck.
MOVES: BAYU, complete; the two ear flaps.'''),
 (C[0], 'dekat, sejajar bahu, miring\nMateo memeluk dari belakang', '''HAVE YOU EATEN? Close two-shot, wide lens much too close, tilted 9 degrees. MATEO has come from behind and thrown his thick RIGHT arm in its violet sleeve around BAYU's shoulders, whole arm and hand visible across BAYU's chest; his round laughing face with the orange cap is pressed almost cheek to cheek, eyes crinkled, talking. BAYU, half a head taller, is pulled off balance, shoulders up to his ears, mouth a surprised O. Plain sky.
MOVES: MATEO's head; BAYU's head; MATEO's arm; the cords of the cap.'''),
 (C[1], 'sangat dekat, dari bawah dagu\nBayu menunggu terjemahan', '''TWO SECONDS LATE. Close-up from below his chin. BAYU's bare RIGHT hand, whole hand and wrist, presses the TRANSLATOR on his ear flap with two fingers; he listens with his whole face, mouth half open, head a little to the side, politely lost. Blurred behind his shoulder MATEO bent over with laughter. Plain sky.
MOVES: BAYU's head with hand, as one piece; his lower jaw; blurred MATEO, as one piece.'''),
 (C[2], 'dari samping, rendah\nHana membungkuk seperti garis', '''FIFTEEN DEGREES. Camera low and slightly from the front, tilted 5 degrees against her straight line. HANA, complete to the boots, bows from the hip with a perfectly straight back, bob falling forward in one clean edge, LEFT hand flat at her side, RIGHT hand just closing the lid of the silver pocket watch at her waist. Eyes down, lips pressed, careful. Long empty deck and plain sky around her.
MOVES: her upper body with head, as one piece from the hip; the hair; the lid of the watch.'''),
 (C[3], 'tepat dari atas, sangat tinggi\nlima pilot berjauhan', '''FIVE BOXES. Straight down from very high. The plain grey deck with one painted line; five small complete figures seen from above, much too far apart to be a team, each with a long shadow to the RIGHT: gold headscarf, blue beret, brown cap, orange cap, black bob. On each head one tiny point of light.
MOVES: each of the five figures with its shadow; the five points of light.'''),
]
A, B, C = tiga([(30, 26), (66, 62)], [(38, 34), (62, 59)], [(45, 41), (61, 58), (78.5, 78.5)], (27, 30), (55, 58)); C[3] = bulat(89, 79.4, 8.6)
TENDA = [
 (A[0], 'dari luar, rendah\ntenda dihantam angin', '''WIND. Camera low outside in the snow, wide lens, tilted 12 degrees. A sand-coloured canvas tent blown up like a lung on one side, one loose rope whipping, warm lamplight through the cloth with the shadows of six people. Behind it one huge plain mountain wall, cream snow, a thin strip of amber sky. Snow blows flat across in single flakes.
MOVES: the canvas; the loose rope; the snowflakes.'''),
 (A[1], 'tepat dari atas\nCole di atas peta', '''THE BRIEFING. Straight down on the table of crates. A plain paper map: one winding mountain road, a narrow gap between two slopes, a row of tiny truck marks, NO words and no door anywhere. COLE's two bare forearms come in from the lower border, whole hands: one flat on the paper, the other sweeping fast over the gap, its shadow covering the road. Around the edge the tops of three heads: gold headscarf, orange cap, black bob.
MOVES: the sweeping arm with its shadow, as one piece from the elbow; the other hand; each of the three heads.'''),
 (A[2], 'dari meja, menengadah\nCole sudah menoleh', '''HE NEVER REPEATS HIMSELF. Low angle from the map, tilted 9 degrees. COLE leans over us on one fist, mouth open in the middle of a fast sentence, toothpick in the corner, but his eyes and head are already turned away to the RIGHT, to the next thing. A hanging lamp swings behind him, plain canvas.
MOVES: his head; his lower jaw; the lamp.'''),
 (B[0], 'dalam kepala Bayu\npintu, kursi, pistol', '''A DOOR, A CHAIR, A GUN. Not a real place: plain dark violet background. Three separate torn paper pictures float in it, tilted differently, with clear gaps, each complete: LEFT a lonely wooden door standing in deep snow with nothing behind it; MIDDLE a chair much too small, squeezed between two walls; RIGHT an old pistol lying on the ground like a hurdle to jump over. Puzzled, a little silly.
MOVES: each of the three pictures, as one piece; small torn paper scraps.'''),
 (B[1], 'sangat dekat\npeta terpantul di kacamata', '''THERE IS NO DOOR. Extreme close-up of BAYU's goggles from slightly below. Both round lenses show the same small map with its road and gap, clear and complete, no door on it. Under them his mouth, lower lip caught between his teeth. His eyes are NOT visible.
MOVES: his head; the reflection of the map in each lens; his mouth.'''),
 (B[2], 'menyusuri wajah, dari samping bawah\nsemua orang mengangguk', '''EVERYONE UNDERSTANDS. Camera low at the edge of the table looking along the row, wide lens, tilted 8 degrees. From large in FRONT LEFT to small BACK RIGHT three faces lit from below by the lamp, clear gaps between them: ZAINAB, chin lowered in a short nod; MATEO, nodding with raised eyebrows; one bearded soldier in a plain parka, nodding. All sure of themselves. Plain dark canvas.
MOVES: each of the three heads.'''),
 (C[0], 'PANEL TERBESAR. sejajar mata, tepat dari depan\nbadan Bayu tegak sendiri', '''READY. The biggest panel, perfectly level and still, the only straight one on the page. BAYU from the hips up in the exact middle, seen from the front: back snapped straight out of old habit, chin up, arms pressed to his sides, mouth open on one short word; but his shoulders are too high and a drop of sweat runs from under the goggles. In the lenses only two small lamps. Around him plain dark canvas and a lot of emptiness.
MOVES: his body, straightening, as one piece from the hip; his lower jaw; the drop of sweat; the ear flaps.'''),
 (C[1], 'sangat dekat\nlayar kecil di pergelangan Cole', '''ONE WORD. Extreme close-up. COLE's thick bare LEFT forearm and closed fist, complete from the elbow, with the small scratched square screen on its strap turned to us, large in the picture. The screen glows pale cream and is completely EMPTY: no letters, no signs. Plain dark behind.
MOVES: the forearm, as one piece; the glow of the screen.'''),
 (C[2], 'di antara dua punggung\ncuma Hana yang menghadap kita', '''ONLY ONE. Camera at BAYU's height. In FRONT at both borders two big dark backs already turning to leave, and at the lower border COLE's two hands rolling up the map, complete with wrists. Between them, small, sharp and complete to the hips in the last lamplight: HANA, the only one facing us, standing very straight, looking right at us. She knows.
MOVES: the left back; the right back; the hands with the map, as one piece; HANA.'''),
 (C[3], 'panel bulat, sangat dekat\nbibir Hana terbuka sedikit', '''ALMOST. Round panel, extreme close-up of HANA's lower face, three quarters to the LEFT: lips parted by a finger's width of a word, breath like a tiny cloud, the clean edge of her bob, the high off-white collar. At the upper border her lowered eyes, ashamed. Plain dark behind.
MOVES: her lower lip and chin, as one piece; the hair edge; the breath.'''),
]
A, B, C = tiga([(26, 30), (68, 64)], [(25, 21), (42, 37)], [(26, 30), (49.5, 49.5), (72, 69)], (26, 29), (67, 63)); C[1] = bulat(40, 82.4, 8.4)
GALI = [
 (A[0], 'rata dengan salju\nsekop, papan, tangan', '''DIGGING. Camera flat on the snow, extreme close-up, tilted 13 degrees. Three things strike into the snow toward us: LEFT a steel shovel blade, MIDDLE a broken board held by two gloves, RIGHT two bare red hands, each complete to the elbow, snow flying up in single lumps. Plain hazy sky.
MOVES: the shovel; the board with gloves, as one piece; the bare hands; the lumps of snow.'''),
 (A[1], 'dari lereng, sangat lebar\nsembilan truk, tiga gundukan', '''NOW YOU CAN SEE EVERYTHING. High wide shot down on the mountain road, tilted 5 degrees. LEFT nine trucks of the attached sheet, small, standing safe in a line. RIGHT the slope has come down over the road: one broad smooth white tongue of snow with three long mounds in it; from the nearest mound only the edge of a cream canvas roof sticks out. Many tiny dark people dig around the mounds. No bodies. Low amber sun, long shadows.
MOVES: groups of tiny people, each as one piece; drifting snow dust; the shadows.'''),
 (A[2], 'dekat, dari atas\nMateo terbenam sampai pinggang', '''NO GLOVES. Camera above him, close, wide lens. MATEO stands to the waist in the snow and digs with bare red hands, both arms complete; bareheaded, hair wet, the orange cap hanging at his neck by its cords; crying without noticing, teeth clenched, still going. Plain snow around him.
MOVES: his two arms with a load of snow, as one piece; his head; the cap on its cords.'''),
 (B[0], 'rendah, di depan peti\nkotak obat rapi, utuh semua', '''NOT ONE BROKEN. Camera low in the snow. In FRONT, large and sharp, a perfectly neat stack of six medicine crates of the attached sheet, clean, not a scratch, a little fresh snow on top, warm light on them. Behind, small, blurred and dark, bent people digging. The neatness hurts.
MOVES: the blurred diggers, each as one piece; loose snow sliding from the top crate.'''),
 (B[1], 'sangat dekat, dari belakang bahu\ntangan Cole mencengkeram', '''TURN AROUND. Extreme close-up from behind BAYU, tilted 14 degrees. COLE's big bare LEFT hand, whole hand and forearm with the small wrist screen, coming from the RIGHT border, digs into the violet cloth of BAYU's shoulder and pulls it round; folds run from the fingers; the ear flap of the cap flies. Plain snow haze.
MOVES: the hand with forearm and shoulder, as one piece; the ear flap; snow falling from the sleeve.'''),
 (B[2], 'PANEL TERBESAR. dari dada, menengadah miring\nCole berteriak', '''WHY DID YOU LIE TO ME? The biggest panel. Low angle from BAYU's chest, wide lens very close, tilted 15 degrees. COLE's face and shoulders fill the RIGHT two thirds: beret crooked and full of snow, face dark red from cold and from more than cold, no toothpick, mouth torn open, eyes wet, breath like steam; he is not cruel, he is terrified. BAYU's cap and shoulder dark in the lower LEFT corner. Far behind, small, four diggers have stopped and stare at us. Plain amber haze.
MOVES: COLE's head; his lower jaw; the breath; BAYU's shoulder and cap, as one piece; the four diggers.'''),
 (C[0], 'dari atas, dekat\nkedua tangan di gagang sekop', '''WHERE TO PUT IT. Close-up from above. BAYU's two bare hands, complete with wrists, red cloth on the LEFT one, hold a wooden shovel handle across his body, too tight, knuckles pale; one thumb rubs the wood. Below them trampled snow and the tips of his boots.
MOVES: both hands with the handle, as one piece; the thumb; the end of the red cloth.'''),
 (C[1], 'panel bulat, sangat dekat\ntetes di bawah kacamata', '''ASHAMED. Round panel, extreme close-up of BAYU's mouth and chin from the side: the lower rim of one goggle covered with frost, one drop running out below it, chin trembling, mouth open on a word he cannot finish. His eye is NOT visible. Plain haze.
MOVES: his chin and lower lip, as one piece; the drop; the breath.'''),
 (C[2], 'dekat, dari samping bawah\nmarah Cole kehilangan pijakan', '''THE BOX TRANSLATES. Close-up of COLE from the side and below, tilted 7 degrees. The TRANSLATOR on his RIGHT ear is large and sharp near the middle, its light on. His mouth is still open, but the shout has gone out of it; eyebrows uneven, eyes sliding down and away. Snow on his lashes. Plain haze.
MOVES: his head; his lower jaw; the light of the box; the breath.'''),
 (C[3], 'rata dengan salju\nsekop jatuh, punggung menjauh', '''HE WALKS AWAY. Camera flat on the snow, wide lens, tilted 9 degrees. In FRONT, huge, a shovel hangs in the air a hand's width above the snow, complete, blade first. Beyond it a line of deep footprints leads to COLE, complete, small, from behind, walking off with hunched shoulders, fists closed. Plain empty snow and sky.
MOVES: the shovel, as one piece; COLE; lumps of snow.'''),
]
A, B, C = tiga([(44, 40)], [(36, 32), (54, 51)], [(24, 28), (76, 72)], (29, 27), (59, 55)); B[1] = bulat(43.4, 43.2, 8.2)
API = [
 (A[0], 'rendah, lebar\npercikan api ke langit malam', '''NIGHT. Camera low on the trampled snow, wide lens, tilted 6 degrees. One small campfire in the LEFT third, sparks rising high as single glowing points into a plain dark violet-brown sky. RIGHT, small and complete, BAYU alone on a medicine crate, knees together, hands between them. Everything else is dark.
MOVES: the flames; the sparks; BAYU.'''),
 (A[1], 'rata dengan tanah, dari samping\nHana membungkuk sangat dalam', '''MUCH DEEPER. Camera on the ground, wide lens, tilted 5 degrees. HANA, complete, stands in front of the fire's light and bows so deeply that her straight hair falls forward and hides her whole face; back flat as a table, both hands pressed to her thighs, fingers trembling. RIGHT, cut by the border, only BAYU's knees and boots on his crate. Plain dark behind, firelight along her back.
MOVES: her upper body with hair, as one piece from the hip; the tips of her hair; the flicker of light.'''),
 (B[0], 'dari bawah, dekat\nBayu setengah berdiri', '''HE DOES NOT KNOW HOW. Camera low in front of him, tilted 9 degrees. BAYU half risen from his crate, knees bent, both open hands raised toward her to stop her, not daring to touch, arms complete; mouth open, helpless, head tilted. Two small fires in the lenses. Plain dark behind.
MOVES: BAYU, complete; both hands with forearms; the fires in the lenses.'''),
 (B[1], 'panel bulat, sangat dekat\ndua gelang kecil diputar', '''TWO BRACELETS. Round panel, extreme close-up. ZAINAB's LEFT wrist with the two small gold bracelets, much too small to be her own; thumb and first finger of her RIGHT hand turn one of them. Both hands complete with coat sleeves, firelight on the gold, plain dark.
MOVES: the two turning fingers, as one piece; the bracelet; the highlight.'''),
 (B[2], 'setinggi peti, dari samping\nZainab memberi tempat', '''THERE IS ROOM. Camera at the height of the crate, wide lens. ZAINAB sits on a long row of two crates, complete, coat around her; she has just moved to the RIGHT end, weight on one hand, and looks at the empty place she has made on the LEFT, a warm patch of firelight exactly there. She does not smile; her eyes are kind. Plain dark behind.
MOVES: ZAINAB, complete; her coat end; the patch of light.'''),
 (C[0], 'sejajar mata, dekat\nZainab berbicara, tidak menghibur', '''SAY IT BEFORE TOMORROW. Portrait at eye level, close, tilted 4 degrees. ZAINAB three quarters to the RIGHT, half her face in firelight, half dark; steady eyes on someone beside her, mouth open in the middle of a quiet sentence, one eyebrow a little raised: a dare, not comfort. TRANSLATOR on her ear. Plain dark.
MOVES: her head; her lower jaw; the flicker of light.'''),
 (C[1], 'PANEL TERBESAR. dari belakang mereka\ndua punggung di depan api', '''TWO BACKS. The biggest panel, quiet, very wide, almost level. From behind, in the LEFT half: BAYU and ZAINAB sit side by side on the crates, complete, dark shapes with a glowing edge, a clear gap between them, her head higher than his. Beyond them in the middle the campfire. On the far side of the fire, RIGHT, one single empty crate stands in the light. Snow, darkness, nothing else.
MOVES: BAYU; ZAINAB; the flames; the sparks.'''),
 (C[2], 'sangat dekat, melewati api\nbaret Cole sendirian', '''ONLY HIS BERET. Close, camera low, looking past blurred flame tips at the lower border. On an empty medicine crate lies COLE's sea-blue beret, alone, complete, with melting snow on it, firelight on one side. Behind it plain darkness and the beginning of one line of footprints leading away.
MOVES: the flame tips; the beret, one edge lifting in the wind; the light on it.'''),
]
MISI = 'misi 3.1 "Siap"'
HAL = {
 'geladak': dict(misi=MISI + ', pembuka', judul='Lima bahasa: radio dan geladak', gerak=True, acuan=[GY, BY, SK, MD, KP, DM], fakta=[F_LG, F_BY, F_SK, F_DK, F_BD, 'DAMAR: thick clear honey-coloured amber with bright veins that has crept over buildings from the ground, exactly the attached sheet. No people inside it on this page.'], panel=GELADAK, suasana='Curious and restless, a whole world in one breath; on the deck light, windy and a little funny.', ulang='langitnya biru, ada bendera negara sungguhan, mata Bayu terlihat, atau panelnya kurang.'),
 'kapten': dict(misi=MISI + ', pembuka', judul='Lima bahasa: lima pilot', gerak=True, acuan=[GY, BY, ZC, MH, JT], fakta=[F_LG, F_KT, F_BY, F_ZN, F_CL, F_MT, F_HN, F_DK], panel=KAPTEN, suasana='Awkward first meeting, dry humour, wind on an open deck.', ulang='langitnya biru, mata Bayu terlihat, wajah tokohnya tidak sama dengan lembarnya, atau panelnya kurang.'),
 'tenda': dict(misi=MISI + ', tenda', judul='Pintu belakang', gerak=True, acuan=[GY, BY, ZC, MH, PT], fakta=[F_LG, F_KT, F_BY, F_ZN, F_CL, F_MT, F_HN, F_TD], panel=TENDA, suasana='Fast and confident, then confused, then suddenly very still.', ulang='ada tulisan di peta atau di layar Cole, mata Bayu terlihat, wajah tokohnya tidak sama dengan lembarnya, atau panelnya kurang.'),
 'gali': dict(misi=MISI + ', penutup', judul='Tiga truk', gerak=True, acuan=[GY, BY, ZC, MH, TR, PT], fakta=[F_LG, F_KT, F_BY, F_CL, F_MT, F_SJ], panel=GALI, suasana='The quiet after an accident, heavy and honest, one burst of anger.', ulang='ada korban yang diperlihatkan, langitnya biru, mata Bayu terlihat, atau panelnya kurang.'),
 'api': dict(misi=MISI + ', penutup', judul='Kalimat orang berani', gerak=True, acuan=[GM, BY, ZC, MH, PT], fakta=[F_LG, F_KT, F_BY, F_ZN, F_HN, F_AP], panel=API, suasana='Low firelight, few words, room for one more.', ulang='mata Bayu terlihat, wajah tokohnya tidak sama dengan lembarnya, atau panelnya kurang.'),
}
# halaman yang menunggu lembar acuan baru dari sesi desain (docs/pesawat/ di claude/peaceful-fermi-dek7kz). Kosongkan kalau lembarnya sudah disalin ke manga/acuan/fase-3/
TUNGGU = {'geladak': 'Meridian (dua peluncur)', 'kapten': 'jet Hana (dua mesin)', 'gali': 'truk (kepala lebih detail)'}
if __name__ == '__main__':
    buat(D, HAL)
    for k, v in TUNGGU.items():
        f = f'{D}/halaman-{k}-prompt.txt'; t = open(f).read(); open(f, 'w').write(f'JANGAN DIKERJAKAN DULU. Desain {v} sedang diubah. Berhenti dan beri tahu aku; jangan membuat gambar apa pun sampai baris ini hilang.\n\n' + t)
    urut = [k for k in ('tenda', 'api', 'geladak', 'kapten', 'gali') if k not in TUNGGU] + [k for k in HAL if k in TUNGGU]; kirim(D, {k: HAL[k] for k in urut}, 'misi 3.1 "Siap"'); f = f'{D}/KIRIM-KE-CX.txt'; t = open(f).read()
    if TUNGGU: n = len(HAL) - len(TUNGGU) + 1; a = f'GAMBAR {n}, setelah'; assert a in t; t = t.replace(a, f'\nTUNGGU: gambar {n} sampai {len(HAL)} belum boleh dikerjakan, walau aku menulis "lanjut". Lembar acuannya sedang diubah: {"; ".join(TUNGGU.values())}.\n' + a)
    open(f, 'w').write(t + '- Urutan di sini urutan pembuatan, bukan urutan cerita.\n- Lembar pesawat, kapal, truk, dan peti (manga/acuan/fase-3/) hanya acuan bentuk dan warna. Gaya gambarnya tetap halaman manga.\n- Layar di pergelangan Cole di halaman tenda sengaja kosong. Tulisannya dipasang lewat kode.\n')
