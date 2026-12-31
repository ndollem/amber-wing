#!/usr/bin/env python3
"""Teks CX misi 6.0 "Cermin". Pakai: python3 manga/fase-6/6.0/halaman.py
Dari 3D: bangkai Cermin di hanggar dari jauh, kapal utama gelap di orbit, langit malam. Dipakai lagi: Gilang dan ibunya (2.1), prolog, ibu kota (2.1), fjord (3.2), Lumbung (3.6), rekaman Leyla (4.4), lampu teras (2.3), lembah Andes (4.6). Lewat kode: nyala dan mati lampu, cap merah, "Musuh jatuh", "Siap?", isi kamus, "Diselamatkan: 0"."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama6 import *
VISOR = [
 ('dari bawah tangga, sangat miring\nBayu berlari turun, lampu pesta di atas', '''DOWN INTO THE DARK. From the foot of a steep iron stair, looking up, tilted 13 degrees: BAYU, complete, runs down toward us two steps at a time, mouth open, out of breath; his RIGHT hand slides along the railing at the LEFT side of the picture, whole hand, thumb on top; far above, a bright doorway with a string of small party lamps and clear dark blue night.
MOVES: BAYU, running, as one piece; the lamps swaying; his ear flaps.'''),
 ('dari dalam gelap, jauh, rendah\nBayu berhenti di tepi cahaya', '''HE STOPS. Low long view from the dark, tilted 4 degrees: BAYU, complete, stands small at the RIGHT edge of the round cone of light, one foot in the light, both arms half raised, whole hands; a broad dark puddle mirrors him. EMPTY STAGE: the whole lit circle at the LEFT and middle, only wet floor.
MOVES: drops falling into the puddle; BAYU's shoulders going up and down; the lamp swaying a little.'''),
 ('panel bulat, sangat dekat, lewat kaca madu\nbuku jari mengetuk dari dalam', '''THREE KNOCKS. Round panel, extreme close-up from outside through cracked honey-coloured glass with sea water running down: from INSIDE the knuckles of a RIGHT fist in dull teal glass-like glove, whole fist and wrist coming from the lower RIGHT, one finger's width before the pane.
MOVES: the fist knocking, as one piece; the running drops; a fog of breath.'''),
 ('PANEL TERBESAR. dari atas kaki, wide\nkokpit terbuka seperti kelopak, sosok bervisor retak', '''LIKE A FLOWER. The biggest panel. Wide lens from above the feet, tilted 7 degrees: honey-coloured canopy petals have folded outward on both sides, warm honey light spills out; in the middle, half lying, a tall broad-shouldered person in the dull teal glass suit, helmet closed, the AMBER visor cracked from side to side, no face visible, HALF a faded red scarf at the neck; the RIGHT hand lies on the chest, the LEFT hand hangs over the rim, whole hands.
MOVES: each petal, opening; the chest breathing; the light; drops from the rim.'''),
 ('sangat dekat, dari atas\ndua sobekan merah sejajar', '''THE TEAR FITS. Extreme close-up: from the LEFT the torn end of the faded dull red scarf on teal glass; from the RIGHT BAYU's LEFT wrist, whole hand in the brown glove, back of the hand up, thumb on the UPPER side, with its strip of red cloth; both rough torn edges lie side by side, one finger's width apart, and match exactly.
MOVES: BAYU's hand with the wrist, as one piece, coming closer; the loose threads of both edges.'''),
 ('sangat dekat, dari samping\ndua tangan Bayu di visor', '''HE LIFTS IT. Extreme close-up of the helmet from its RIGHT side, tilted 6 degrees: BAYU's two gloved hands hold the lower edge of the cracked amber visor, whole hands with sleeves: his RIGHT hand at the LEFT of the picture, his LEFT hand with the red cloth at the RIGHT, arms coming from the UPPER border, thumbs below the edge, fingers on the glass. The visor is open two fingers wide; under it only shadow and a thin chin.
MOVES: both hands with the visor, as one piece, upward; the trembling fingers.'''),
 ('tepat dari atas, sangat jauh\nBayu kecil di lantai yang luas', '''HE LOOKS SMALL. Straight down from the ceiling, very high: the round pool of light on the wide wet floor; in its middle BAYU, complete, tiny, on his knees beside THE WRECK's cockpit, bent over the figure in it; his shadow under him; the dark floor runs away in all directions. The metal shade of the lamp at the upper border, out of the middle.
MOVES: the circle of light swaying; BAYU's back; ring waves from a drop.'''),
 ('sangat dekat, dari atas, tenang\nwajah Raka', '''RAKA. Extreme close-up straight from above, no tilt: RAKA's whole face in the lamp light, the raised amber visor above his forehead, hollow cheeks, damp hair on the brow, one thin line of blood at the corner of the mouth; his eyes are half open and search for something at the RIGHT.
MOVES: his eyelids; the eyes; the lips breathing.'''),
 ('sejajar matanya, dekat\nRaka tersenyum pada topi tua itu', '''THERE YOU ARE, AT LAST. Close-up from the height of the rim: RAKA's face at the LEFT, head on the seat, turned to us, has found what he was looking for: a weak, warm, cheeky smile, lips parted in the middle of a sentence; in his dark eyes the tiny reflection of a patched cap with two round goggles.
MOVES: his lower jaw; his eyelids; the reflection.'''),
]
WAKTU = [
 ('rata dengan lantai, sangat dekat\nlutut Bayu menghantam lantai basah', '''HIS KNEES GIVE WAY. Camera flat on the wet iron, extreme wide lens, tilted 9 degrees: BAYU's two knees and polished boots, complete, hit the shallow water, a crown of splashes around them, his RIGHT hand catching the teal rim above, whole hand.
MOVES: the splashes, each alone; the knees; the ring waves.'''),
 ('sangat dekat, dari atas\ndua tangan menekan luka', '''HE PRESSES WITH BOTH HANDS. Extreme close-up from above on the dull teal suit: BAYU's two gloved hands, whole hands, sleeves coming from the UPPER border (he kneels on the far side): the LEFT hand with the red cloth lies on top of the RIGHT hand, fingers pointing down toward us, pressed flat; a little dark red between the fingers. No wound.
MOVES: both hands pressing, as one piece; the red cloth; the chest rising.'''),
 ('dekat, dari bawah, dari sisi Raka\nBayu: aku nggak dengar', '''ONLY CRACKLING. Close-up of BAYU from RAKA's side, from below, tilted 7 degrees, lamp light behind his cap: mouth open, refusing to believe it, lower lip out of control, one wet track from under the OLD goggles to the chin, both glasses full of warm light.
MOVES: his lower jaw; the drop; the ear flaps.'''),
 ('rata dengan lantai, di ambang pintu\ndua gelas pecah, sepatu kanvas Sekar', '''TWO GLASSES. Camera flat on the threshold, tilted 6 degrees: in FRONT two glasses have just burst on the iron, shards and dark tea flying, clear and separate; behind them SEKAR's canvas shoes with green edges, complete to the knees, one foot already running; bright corridor light behind.
MOVES: each large shard, alone; the splash of tea; the running foot.'''),
 ('dari samping, wide, miring\nSekar menarik kabel dari bangkai ke layar', '''SHE LOOKS FOR THE SIGNAL. Wide lens, tilted 11 degrees: SEKAR, complete, on one knee at the RIGHT, leans back and pulls a thick black cable with both hands, whole hands, RIGHT hand in front, out of a hole in dull teal glass at the LEFT border; its other end already goes into a rugged field computer on the floor beside her, its screen EMPTY and pale.
MOVES: SEKAR pulling; the cable, as one piece; her ponytail; light from the screen.'''),
 ('PANEL TERBESAR. sangat dekat, menyusuri layar\ndaftar rekaman, ratusan baris', '''HUNDREDS OF CALLS. The biggest panel. The screen seen from very near along its surface, tilted 8 degrees: endless rows of plain pale rectangles on dark violet-blue, row after row into the distance, every one EMPTY with only a short plain wavy line in it; SEKAR's face, small and pale, mirrored in the glass at the RIGHT. No lettering, no stamps.
MOVES: the rows sliding upward; SEKAR's reflected eyes.'''),
 ('panel bulat, sangat dekat\nSekar menutup mulutnya', '''IT WAS US. Round panel, extreme close-up of SEKAR from the front, cold pale light from below: her LEFT hand (from the RIGHT side of the picture), whole hand, fingers pointing to the LEFT, thumb up beside her nose, covers her mouth; behind the crooked glasses her eyes overflow.
MOVES: her eyelids; one tear; the fingers.'''),
 ('dari belakang bahu Raka, jauh\nCole, Hana, Zainab setengah dalam gelap', '''NOBODY KNOWS SINCE WHEN. From the height of the cockpit rim, tilted 3 degrees: three people stand at the edge of the light, complete, clear gaps, the upper half of each in shadow, only mouths and hands lit: LEFT ZAINAB, the RIGHT hand around her LEFT wrist with the bracelets; MIDDLE HANA, arms straight; RIGHT COLE, both hands open.
MOVES: each of them, alone; the light swaying over their hands.'''),
 ('sangat dekat, dari samping\ntangan Raka mencengkeram baju Bayu', '''LISTEN. I DON'T HAVE LONG. Extreme close-up, tilted 8 degrees: RAKA's LEFT hand in the scratched teal glass glove comes from the lower LEFT and clutches the front of BAYU's violet uniform below THE PIN, whole hand, back of the hand toward us, thumb on the RIGHT side of the picture; the cloth is pulled into sharp folds; above, BAYU's chin and open mouth.
MOVES: the hand pulling, as one piece with the folds; BAYU's lips.'''),
]
SELIMUT = [
 ('sejajar mata, dari depan, diam\nwajah Zainab, tidak bergerak', '''SHE DOES NOT MOVE. Close-up of ZAINAB straight from the front, no tilt, half of the face in the dark: completely still, eyes open and dry and fixed on nothing, lips closed; only one thing is wrong: she has forgotten to breathe. Dark blue-violet behind.
MOVES: almost nothing: the light swaying; one eyelid.'''),
 ('PANEL TERBESAR. dari atas, wide\ntelunjuk Raka ke langit', '''THAT SKY WAS THEIR UMBRELLA. The biggest panel. Wide lens from straight above RAKA: his LEFT arm in teal glass stretches up toward us, forefinger very large in FRONT, whole hand, the other fingers and the thumb folded; far below, sharp and small, his thin face at the LEFT, speaking, and BAYU's cap bent over him at the upper side.
MOVES: the arm with the finger, as one piece, then sinking; RAKA's lower jaw; BAYU's head turning up.'''),
 ('dari luar palka, tepat dari atas\nwajah Bayu di dasar gelap', '''NOTHING SHELTERS US ANY MORE. From outside, looking straight down through the big square hatch with its plain dark rim: deep below, in the small round light, BAYU's face with the goggles turned up to us, mouth open, small; in both glasses clear dark blue night with stars. Party light on one edge of the rim.
MOVES: BAYU's head; the stars in the glasses; light on the rim.'''),
 ('sangat dekat, dari samping\nbibir Hana berbisik', '''THEN THE RINGS... Extreme close-up of HANA from her LEFT side (no translator visible), tilted 5 degrees: fringe, one wide eye that has just understood, lips forming a whisper, the fingertips of her LEFT hand at her chin, whole hand, thumb toward her throat.
MOVES: her lips; the eyelid; the fingertips.'''),
 ('sangat dekat, dari atas bahu Bayu\nmata Raka menatap Bayu', '''ONLY SOMEBODY WHO HAS SLEPT INSIDE. Extreme close-up over the dark edge of BAYU's cap at the RIGHT border: RAKA's eyes, clear and warm for a moment, look straight at him; the lips below just open; the cracked amber visor above his forehead throws a small honey light on his brow.
MOVES: RAKA's eyes; the eyelids; his lower jaw.'''),
 ('dekat, dari samping\nsenyum lemah Raka', '''THEY LOOKED AFTER YOU FROM FAR AWAY. Close-up of RAKA from his RIGHT side, head on the seat at the LEFT, tilted 4 degrees: a weak smile with one corner, eyelids heavy, a wrinkle of laughter in the thin cheek, breath visible in the cold light.
MOVES: the corner of his mouth; his eyelids; the breath.'''),
 ('panel bulat, lewat lapisan damar\nPenjaga membungkuk, telapak terbuka', '''THEY WOKE HIM. Round panel, a memory in soft honey light: from inside the clear AMBER LAYER we look up at one of THE GUARDIANS that bends over us, its smooth faceless head to one side, the RIGHT hand laid flat on the layer from outside, PALM toward us, thumb on the RIGHT side of the picture; around the hand the layer melts and drips.
MOVES: the head bowing; the drops; the light in its chest.'''),
 ('sangat dekat, dari samping\nalat penerjemah dimatikan', '''THIS TIME SHE SWITCHES IT OFF. Extreme close-up, tilted 9 degrees: on the edge of an open grey toolbox lies one translator box, a small grey metal box with a tiny round light that is just going out; the thumb and forefinger of SEKAR's RIGHT hand, whole hand with oil on it, coming from the RIGHT, turn its little side wheel.
MOVES: the thumb; the tiny light; a wire.'''),
 ('sangat dekat, dari atas, miring\njari Sekar di kamus', '''A DICTIONARY. Extreme close-up from above, tilted 7 degrees: one thick old paperback with curled pages lies open on SEKAR's knees in cold screen light; both pages full of short plain unreadable strokes in two columns; the forefinger of her RIGHT hand, whole hand from the lower RIGHT, thumb on the LEFT side, slides down the RIGHT column and stops at a wider EMPTY gap; her LEFT hand holds the book open at the LEFT.
MOVES: the hand with the finger, as one piece; one page lifting; a tear falling on the paper.'''),
]
JAWAB = [
 ('dekat, dari samping, kepala tertunduk\nBayu: aku jawab nggak', '''EVERY TIME, I SAID NO. Close-up of BAYU from his LEFT side, head deep between his shoulders, tilted 5 degrees, dark behind: the old cap has slipped, lips hardly open, chin wet, the shoulders of the new uniform crumpled.
MOVES: his lower jaw; the shoulders; a drop falling from the chin.'''),
 ('sangat dekat, dari samping\ntangan Raka menggenggam tangan Bayu', '''THEY RESPECT THAT. Extreme close-up on the teal rim: RAKA's LEFT hand, glove of teal glass, from the LEFT, closes around BAYU's RIGHT hand, brown glove, which comes from above, both whole with wrists, fingers of both wrapped around the other hand.
MOVES: RAKA's fingers tightening; both hands sinking a little, as one piece.'''),
 ('dari samping, miring keras\npunggung Cole menabrak dinding', '''WHAT WAS INSIDE IT? Low camera, tilted 14 degrees: COLE, complete, has stumbled backwards against a dark iron wall, both palms flat on the wall beside his hips, whole hands, LEFT with the watch; MATEO'S CAP askew, mouth half open, eyes begging for a different answer.
MOVES: COLE sliding down a little; his lower jaw; dust from the wall.'''),
 ('PANEL TERBESAR. rata dengan lantai\nSekar menaruh sepatu anak di bawah lampu', '''ONLY ONE. The biggest panel. Camera flat on the wet floor, tilted 3 degrees: in FRONT, large, exactly in the light, THE CHILD'S SHOE stands on the iron with its mirror image in the thin water; SEKAR's RIGHT hand, whole hand and rolled sleeve, coming from the RIGHT, has just let it go, fingers open, thumb on the side toward us; behind, small and dark, her knees and the green-edged apron.
MOVES: SEKAR's hand drawing back, as one piece; the mirror image; one loose lace.'''),
 ('sangat dekat, dari atas\nRaka menutup mata', '''HE CANNOT LIE. Extreme close-up of RAKA's face from above, tilted 4 degrees: eyes squeezed shut, eyebrows pulled together, lips pressed, a tear running from the corner of the eye into his hair.
MOVES: his eyelids; the tear; the jaw.'''),
 ('sangat dekat, dari depan, keras\nwajah Cole, cahaya putih', '''FORTY-ONE THOUSAND. Extreme close-up of COLE straight from the front: a hard flat WHITE light on his whole face from the front, no shadow at all, freckles, stubble, both eyes wide open, mouth open without a sound; everything behind him black.
MOVES: his pupils; his lower jaw; a single hair.'''),
 ('rata dengan lantai, sangat dekat\ntopi rajut jatuh ke air', '''MATEO'S CAP FALLS. Camera flat on the floor, extreme wide lens, tilted 8 degrees: MATEO'S CAP, complete, hangs in the air one hand's width above a black puddle, its cords flying upward, its mirror image below; behind it COLE's boots, complete to the shin, and the fingers of his RIGHT hand, whole hand, still open.
MOVES: the cap falling, as one piece; the splash; the cords; the open hand.'''),
 ('dari belakang, rendah, simetris\nZainab berjalan ke pintu, teratur', '''EVEN STEPS. From behind, low, no tilt, exactly in the middle: ZAINAB, complete, very upright, walks away along a straight dark gangway toward a bright open door; both hands closed into fists at her sides, the bracelets on the LEFT wrist (LEFT side of the picture, seen from behind); her long shadow falls toward us.
MOVES: ZAINAB, walking; the hem of the coat; the shadow.'''),
 ('panel sempit, dari ambang pintu\nlorong kosong, ia berlari', '''THEN SHE RUNS. Tall narrow panel through the open door into a long bright empty corridor, tilted 11 degrees: far away and small, complete, ZAINAB runs away from us with flying coat and scarf, one hand on the wall.
MOVES: ZAINAB, running; the coat; a lamp swaying.'''),
]
LAMPU = [
 ('rata dengan lantai, sangat dekat, miring\nujung tongkat tergelincir', '''TOO FAST. Camera flat on the wet iron, extreme wide lens, tilted 14 degrees: the golden tip of the black cane slips sideways over the water and draws a curved spray behind it; behind it two black boots, complete to the knees, hurrying, one foot on its edge.
MOVES: the cane, as one piece; the spray; each boot.'''),
 ('PANEL TERBESAR. dari dalam, rendah\nMarsekal di ambang pintu, tongkat jatuh', '''HE SEES WHO IS LYING THERE. The biggest panel. Low from inside the hangar, tilted 5 degrees: THE MARSHAL, complete, stands in the bright doorway, bareheaded, uniform buttoned wrong, his face completely open; the cane has just left his LEFT gloved hand and hangs slanting in the air beside him; both hands whole, fingers spread. Dark floor before him.
MOVES: the cane falling, as one piece; his RIGHT hand rising to his mouth; the light behind him.'''),
 ('dari bawah, sangat miring\nBayu berdiri, marah untuk pertama kali', '''HE KNEW! From the floor, extreme wide lens, tilted 12 degrees: BAYU, complete to the knees, has jumped up, lamp behind his cap, and shouts with his whole body, mouth huge, teeth, veins in the neck; his RIGHT arm (LEFT side of the picture) points straight at us, whole hand, forefinger large in FRONT, dark red stains on the glove; his LEFT hand with the red cloth is a fist.
MOVES: the pointing arm, as one piece; his lower jaw; the ear flaps; drops flying from his chin.'''),
 ('rata dengan lantai, dari belakang\nMarsekal berlutut di lantai basah', '''HE DOES NOT DEFEND HIMSELF. Camera flat on the floor from behind, no tilt: THE MARSHAL, complete, kneels on both knees in the shallow water on the NEAR side of the cockpit, back to us, very bent, the soaked hem of his coat around him, both hands open on his thighs; the dropped cane lies at the RIGHT. Beyond him the low teal rim and the warm light.
MOVES: his back breathing; ring waves around his knees.'''),
 ('sangat dekat, dari samping\ntangan tua, tidak berani menyentuh', '''HE DOES NOT DARE. Extreme close-up, tilted 3 degrees: THE MARSHAL's bare old RIGHT hand, whole hand with red-edged cuff, reaches from the RIGHT toward the LEFT, palm down, fingers a little spread, thumb on the side toward us; it stops one hand's width before RAKA's damp hair and pale cheek at the LEFT border.
MOVES: the hand trembling, as one piece; a strand of hair; a drop.'''),
 ('sangat dekat, dari depan\nmata Raka menatap lewat ayahnya', '''IT IS SO DARK IN HERE. Extreme close-up of RAKA's face from slightly above: both eyes wide open, the pupils large and dull, looking past us at nothing, like a child listening at night; the mouth just open, asking.
MOVES: his eyes, searching; his lower jaw; one eyelid.'''),
 ('dari bawah, dekat\ntangan tua meraih rantai lampu', '''THE LAMP. Close from below, tilted 10 degrees: the hanging lamp with its metal shade and warm bulb; its thin pull chain with the small ring; THE MARSHAL's bare RIGHT hand, whole hand and arm coming from the lower RIGHT, has the ring between thumb and forefinger. Dark ceiling behind.
MOVES: the hand with the chain, as one piece, down and up; the lamp swaying; the ring.'''),
 ('dekat, dari samping, tenang\nMarsekal: ayo pulang', '''COME HOME, SON. Close-up of THE MARSHAL in profile from his LEFT side, light from above, no tilt: his whole controlled face is broken: tears run into the lines beside the mouth, chin trembling, and still he finishes the sentence, very gently, looking down at the LEFT.
MOVES: his lower jaw; a tear; the grey hair; the light.'''),
 ('panel bulat, dekat, dari atas\nsenyum Raka seperti anak kecil', '''CALLED IN FROM THE YARD. Round panel from above: RAKA's face, eyes not seeing us any more, with the widest, happiest smile of the whole story, all teeth, dimples in the thin cheeks, like a boy of six.
MOVES: the smile opening; the eyelids; the light coming and going.'''),
]
SOBEK = [
 ('sangat dekat, dari samping\njari Raka menepuk lencana', '''I'LL EXTEND THE LOAN. Extreme close-up: two fingers of RAKA's LEFT hand in the scratched teal glass glove, whole hand coming from the lower LEFT, tap THE PIN on BAYU's violet chest; back of the hand toward us, thumb on the RIGHT side of the picture.
MOVES: the two fingers tapping twice, with the hand; the glint of THE PIN.'''),
 ('sangat dekat, rendah, diam\ntangan Raka terlepas', '''HIS HAND LETS GO. Extreme close-up at the height of the rim, no tilt: RAKA's LEFT hand, whole hand and wrist, back of the hand toward us, hangs down over the teal rim, fingers pointing down, relaxed and open; BAYU's RIGHT glove above it, whole hand from the upper RIGHT, open, has just lost it.
MOVES: RAKA's hand swinging out once; BAYU's fingers closing on nothing; a drop from a fingertip.'''),
 ('dari lantai, menengadah, sangat jauh\nkembang api di palka', '''UP THERE THEY CHEER. Looking up from the wet floor, extreme wide lens, tilted 9 degrees: high above the square hatch with clear dark blue night, in it one big flower of fireworks in white, rose and gold; far below at the lower border, small, dark and complete, the bent backs of BAYU and THE MARSHAL; coloured light on the wet walls.
MOVES: the sparks of the firework falling, each alone; the coloured light on the walls.'''),
 ('sangat dekat, dari atas\ndua sobekan disambung', '''TEAR TO TEAR. Extreme close-up from above on dull teal glass: BAYU's two gloved hands, sleeves coming from the UPPER border, his RIGHT hand at the LEFT side of the picture, his LEFT hand at the RIGHT side, thumbs and forefingers of both tie the bright strip and the faded half of the red scarf together: the two torn edges meet exactly, a small knot is half closed. His LEFT wrist is bare of the cloth now except for ONE thin red thread.
MOVES: both hands pulling the knot; the two loose ends; a drop falling.'''),
 ('dekat, dari samping, sangat tenang\nsyal yang utuh, Raka tertidur', '''WHOLE AGAIN. Close, no tilt: RAKA from the chest up, head at the LEFT, eyes closed, face calm and young, hair stroked out of his forehead, the complete red scarf around his neck with the small knot in the middle. THE MARSHAL's bare RIGHT hand, whole hand, from the lower RIGHT, finally lies on his cheek, thumb on top.
MOVES: THE MARSHAL's thumb stroking once; the light; the end of the scarf.'''),
 ('panel bulat, sangat dekat\nsehelai benang merah di pergelangan Bayu', '''HE LEAVES IT THERE. Round panel, extreme close-up: BAYU's LEFT wrist over the brown glove, whole hand hanging down, back of the hand toward us, thumb on the LEFT side of the picture; around the wrist only ONE single thin red thread with a short loose end.
MOVES: the end of the thread; one finger.'''),
 ('PANEL TERBESAR. dari atas, wide\nsemua diam di bawah satu lampu', '''NOBODY SPEAKS. The biggest panel. From high in the dark corner, wide lens, tilted 3 degrees: the round pool of light: in the middle the low cockpit with RAKA, BAYU sitting on the floor beyond it with his head on the rim, THE MARSHAL kneeling on the near side; SEKAR sits on the wet floor at the RIGHT with her knees pulled up; HANA stands with bowed head at the LEFT; COLE sits against the wall with MATEO'S CAP in both hands. All complete, small, far apart. THE CHILD'S SHOE in the light.
MOVES: each of them, breathing, alone; the lamp swaying; drops.'''),
 ('sangat dekat, dari depan\nSekar menghapus wajahnya dengan lengan', '''SOMEBODY HAS TO. Extreme close-up of SEKAR from the front in cold screen light: she wipes her whole face with the back of her RIGHT forearm (from the LEFT side of the picture), whole forearm and hand, glasses pushed up on her forehead; below the arm only the mouth, lips pressed, breathing in deeply.
MOVES: the forearm, as one piece; her shoulders; loose hair.'''),
 ('dekat, dari samping layar\nSekar: itu benih', '''THEY ARE SEEDS. Close-up of SEKAR past the dark edge of a screen at the LEFT, tilted 6 degrees: red eyes behind the glasses, but awake, thinking, mouth open on a new idea; the forefinger of her LEFT hand (RIGHT side of the picture) raised, whole hand, thumb folded.
MOVES: her lower jaw; the raised hand; light from the screen on her cheek.'''),
 ('dari bawah, tenang\nBayu berdiri, menarik kacamata ke tempatnya', '''HE STANDS UP. From below, tilted 4 degrees: BAYU, complete to the hips, the lamp beside his head: wet cheeks, chin firm; with thumb and forefinger of his RIGHT hand (LEFT side of the picture), whole hand, he pulls the OLD goggles straight on his nose; his eyes stay hidden; the LEFT hand with the thin red thread hangs at his side.
MOVES: the hand with the goggles, as one piece; his chest; the ear flaps.'''),
]
MISI = 'misi 6.0 "Cermin"'
C = ['manga/desain/fase-5.png', 'manga/desain/fase-6-raka.png']
AC = [G_GELAP, RK, BB, BL.replace('dengan topi dan kacamata tuanya.', ': hanya TOPI DAN KACAMATA TUANYA, yang ia pakai malam ini.')]
D6 = [F_HG6, F_WR, F_PO, F_RK, F_DR, F_B60]
WR = p6 + 'cermin-patah.png : BANGKAI CERMIN, hanya warna dan bahannya.'
UL6 = UL.replace('mata Bayu terlihat,', 'mata Bayu terlihat, ada luka terbuka,')
HAL = {
 'visor': lembar(MISI, 'Raka', [*AC, WR], L_MALAM, D6, VISOR, [[32, 42, 'o'], [44, 28, 26], [34, 26, 36]], 'Suspense, then recognition: first the cloth, then the face.', UL6),
 'waktu': lembar(MISI, 'Itu kamu?', [*AC, h.SK, h.ZC, HN], L_MALAM, [*D6, F_S5, F_Z5, F_H5, F_C5, F_KT, F_SIDE], WAKTU, [[32, 30, 34], [28, 30, 38], ['o', 44, 32]], 'Everything breaks at the same time; nobody has time to cry.', UL6),
 'selimut': lembar(MISI, 'Satu-satunya kata yang mereka punya', [*AC, h.SK, h.ZC.replace('dan COLE (kanan)', '').replace('ZAINAB (kiri) .', 'ZAINAB, orang di kiri.'), HN, p5 + 'penjaga.png : PENJAGA, untuk panel 7.'], L_MALAM, [*D6, F_S5, F_Z5, F_H5, F_PJ6, F_DM, F_KT, F_SIDE], SELIMUT, [[26, 44, 28], [30, 36, 30], ['o', 32, 44]], 'A whisper that turns the whole story upside down.', UL6),
 'jawab': lembar(MISI, 'Empat puluh satu ribu', [*AC, h.SK, h.ZC, G_SH], L_MALAM, [*D6, F_SH, F_S5, F_Z5, F_C5, F_KT, F_SIDE], JAWAB, [[28, 32, 36], [46, 24, 26], [36, 38, 20]], 'Guilt, one person after the other. No music.', UL6),
 'lampu': lembar(MISI, 'Ayo pulang', [*AC, MS], L_MALAM, [*D6, F_M6, F_KT], LAMPU, [[28, 42, 28], [32, 32, 30], [34, 40, 'o']], 'A father comes too late, and just in time.', UL6),
 'sobek': lembar(MISI, 'Sobekan bertemu sobekan', [*AC, h.SK, MS, h.ZC.replace('ZAINAB (kiri) dan COLE (kanan)', 'COLE (kanan)'), HN, G_SH], L_MALAM, [*D6, F_M6, F_S5, F_H5, F_C5, F_SH, F_KT, F_SIDE, 'In panels 1 and 2 BAYU still wears the red cloth on his LEFT wrist; from panel 4 on it belongs to RAKA\'s scarf and only ONE thin red thread stays on the wrist.'], SOBEK, [[24, 24, 26, 26], [36, 'o', 44], [30, 32, 34]], 'Very quiet, very slow; at the end somebody stands up.', UL6),
}
if __name__ == '__main__': tulis5(D, HAL, MISI, ['SPOILER TERBESAR: jangan menampilkan gambar ini di tempat lain.', 'Tidak ada luka terbuka. Darah hanya sedikit di antara jari Bayu dan satu garis tipis di sudut mulut Raka.', 'Topi rajut Mateo cuma satu, dan sepatu anak cuma sebelah.'], C)
else:
    # halaman tambahan versi 2: teks CX-nya ditulis di antrean (halaman-derau-prompt.txt, halaman-kokpit-prompt.txt). Di sini hanya garis panelnya, dalam piksel
    def garis_(*P): return dict(panel=[(q if isinstance(q, dict) else [(round(x / 15.36, 3), round(y / 10.24, 3)) for x, y in q], j) for q, j in P])
    HAL['derau'] = garis_(([(12, 10), (669, 10), (562, 353), (12, 353)], 'Bayu menghadap laut'), ([(685, 10), (1229, 10), (1122, 353), (577, 353)], 'tangan di radio'), (dict(bulat=(88.48, 17.68, 11.2)), 'jarum melonjak'), ([(12, 367), (515, 367), (424, 674), (12, 674)], 'tangga ke bawah'), ([(530, 367), (1225, 367), (1146, 674), (439, 674)], 'hari mereka tertawa'), ([(1240, 367), (1527, 367), (1527, 674), (1160, 674)], 'segel merah'), ([(12, 686), (470, 686), (400, 1012), (12, 1012)], 'Bayu memanggil'), ([(485, 686), (729, 686), (657, 1012), (415, 1012)], 'radio terjepit di sabuk'), ([(744, 686), (1207, 686), (1132, 1012), (672, 1012)], 'Marsekal mendengar'), ([(1221, 686), (1527, 686), (1527, 1012), (1146, 1012)], 'kursi kosong'))
    HAL['kokpit'] = garis_(([(10, 8), (722, 8), (625, 336), (10, 336)], 'kokpit di bawah lampu'), ([(737, 8), (1527, 8), (1527, 336), (637, 336)], 'terbuka seperti kelopak'), ([(10, 349), (548, 349), (449, 675), (10, 675)], 'dari atas'), ([(562, 349), (1061, 349), (976, 675), (463, 675)], 'Sekar menarik kabel'), ([(1075, 349), (1527, 349), (1527, 675), (991, 675)], 'tiga orang di tepi cahaya'), ([(10, 688), (511, 688), (428, 1015), (10, 1015)], 'Raka menunjuk ke atas'), ([(525, 688), (1013, 688), (931, 1015), (441, 1015)], 'Marsekal berlutut'), ([(1027, 688), (1527, 688), (1527, 1015), (945, 1015)], 'semua diam'))
