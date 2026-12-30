#!/usr/bin/env python3
"""Teks CX misi 6.1 "KM Teratai". Pakai: python3 manga/fase-6/6.1/halaman.py
Dari 3D: bumi dengan titik benih, Laut Banda, kapal selam, Amber Wing berputar, matahari, jet kehilangan mesin, Bayu menukik, tangkapan amber, lambung TERATAI dan jendelanya, kapal selam naik, akar emas, benang di langit senja. Tulisan manifes, balik foto (gambar 1.2), cap di poster, dan cincin lewat kode."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama6 import *
F_KS = 'SEKAR\'S SUBMARINE FROM INSIDE: a tiny home-made round cabin of yellow painted, patched steel, pipes, two switches, one big round bolted front window; deep dark green-blue water outside.'
F_KP = 'THE OLD SHIP: a passenger ferry of long ago, wooden deck, crate, lamp on the wall, now on the sea floor under THE AMBER LAYER: everything inside is dry, still and golden; dark green water outside.'
F_BU = 'THE LEDGER: one big old bound passenger book, cream pages with ruled lines and slanting ink handwriting that is only plain wavy strokes; words are added later.'
F_RD = 'THE RADIO: one small old round-topped wooden table radio with a cloth front, one glowing round dial and one needle, wet and dark with age. The same as on the ship long ago.'
F_SY = 'THEIR SEAT: they sit on one long smooth plain white wing that floats flat on the calm sea; legs hang into the water. BAYU sits at the RIGHT of the picture seen from behind, SEKAR at the LEFT; from the front it is the other way round.'
F_PL = 'THE YOUNG PILOT: nineteen, short sandy hair, thin neck, plain light grey flight suit and grey helmet pushed back, no signs.'
G_RD = 'manga/fase-1/0-prolog/utuh-1.png : RADIO TUA di panel 3 dan GELADAK KAPAL di panel 5. Orangnya tidak ditiru: wajah Ibu sekarang dari lembar barunya.'
G_SAYAP = 'manga/fase-1/1.1/lembar-5.png : hanya KOMPOSISI dua orang duduk dari belakang di panel kedua dari kanan bawah.'
LAUT = [
 ('dari bawah, wide, terlalu terang\norang-orang di jalan melindungi mata', '''TOO BRIGHT. Low wide lens in a city street, tilted 7 degrees: five ordinary people, complete, clear gaps, stop and shade their eyes with a hand or a newspaper against a pale white-hot sky: a street seller, a schoolgirl, an old couple, a man with a bicycle; hard short shadows under their feet.
MOVES: each person, alone; the newspaper; heat over the street.'''),
 ('dekat, dari samping, miring\nposter wajah pahlawan, dicoret merah', '''YESTERDAY'S HERO. Close along a sunlit brick wall, tilted 9 degrees: one torn paper poster with a simple drawing of BAYU's head in white cap and silver goggles, chin raised, on plain ochre; two thick red brush strokes cross it from corner to corner. No words. One corner of the paper has come loose.
MOVES: the loose corner; a shadow of a passer-by.'''),
 ('sangat dekat, dari luar, lewat jendela bundar\nSekar melambai', '''MADE BY HERSELF. Close-up from outside through one big round bolted window in patched yellow steel with a few drops: SEKAR's face and shoulders, grin, glasses crooked, dark hair tied up; her RIGHT hand (LEFT side of the picture) waves, whole hand, PALM toward us, thumb on the RIGHT side.
MOVES: the waving hand, as one piece; drops running; her lower jaw.'''),
 ('dari bawah, miring keras\nBayu menukik, bertanya di radio', '''THIS TIME HE ASKS FIRST. Close-up of BAYU in his cockpit from below, tilted 15 degrees, bright pale sky racing behind the canopy: leaning forward, OLD cap and goggles, straps flying up; his LEFT hand with the one thin red thread (RIGHT side of the picture) presses the TRANSLATOR's little microphone wire to his cheek, whole hand; mouth open on a clear question.
MOVES: his lower jaw; the ear flaps; the hand, as one piece; clouds behind.'''),
 ('dari depan, sangat dekat, miring lain\npilot muda, takut: boleh', '''YES! YES, PLEASE! Close-up of THE YOUNG PILOT in his falling cockpit from the front, tilted 12 degrees toward the other side, all lamps dark: no more toughness, only a very young face, hair in his eyes, mouth wide open, nodding hard, both hands whole around a dead control stick.
MOVES: his head nodding; his lower jaw; loose straps.'''),
 ('panel bulat, sangat dekat\nmata Hana, cahaya amber lembut', '''IT IS GENTLE. Round panel, extreme close-up of HANA's eyes and fringe in her cockpit; in both dark eyes a small soft amber flower of light; the eyes slowly lose their fear.
MOVES: the reflection opening; the eyelids; hair.'''),
 ('PANEL TERBESAR. dari belakang Sekar, wide\nsorot lampu di dasar laut', '''DOWN THERE. The biggest panel. In SEKAR'S SUBMARINE, wide lens from behind her shoulder, tilted 5 degrees: SEKAR at the RIGHT, seen from behind, bends toward the big round window, both hands flat on its frame, whole hands; outside EMPTY STAGE: only deep green dark water and sand in one round beam of light.
MOVES: SEKAR's head; the beam sliding; floating specks, two layers.'''),
 ('sangat dekat, dari luar kaca\ntelapak Sekar di kaca, cahaya amber', '''THEY ARE ALIVE. Extreme close-up from outside the window: SEKAR's LEFT hand, PALM flat against the glass, whole hand, fingers up, thumb on the LEFT side of the picture; behind it her face with wide wet eyes and open mouth, all in soft golden light from in front that rises and falls.
MOVES: the golden light; her lower jaw; the fingers; bubbles.'''),
 ('sangat dekat, dari samping\nlengan robot membalik buku besar', '''A PASSENGER LIST. Under water in golden light, extreme close-up, tilted 6 degrees: a tiny yellow mechanical arm with a three-fingered grip turns one page of THE LEDGER, which lies in a clear oilskin on a wooden table; the page stands upright in the middle of turning.
MOVES: the arm with the page, as one piece; specks in the water.'''),
]
MANIFES = [
 ('sangat dekat, dari atas\njari Sekar berhenti di pojok halaman', '''THE DATE. Extreme close-up of the open LEDGER through the round window glass, light circle on the upper RIGHT corner of the page, where one short ink stroke stands in an empty field; in FRONT, on our side of the glass, SEKAR's RIGHT forefinger, whole hand from the lower RIGHT, thumb on the LEFT side, points at it and does not move.
MOVES: the fingertip trembling; the circle of light; her breath on the glass.'''),
 ('dekat, dari samping, terang\nBayu tertawa kecil, tidak mengerti', '''IMPOSSIBLE. Close-up of BAYU in his bright cockpit from his RIGHT side, tilted 4 degrees: a small uncertain laugh, one corner of the mouth up, the other not; pale blue sky, white sunlight on the scratched goggles.
MOVES: the corner of his mouth; the ear flap; a cloud passing.'''),
 ('sangat dekat, dari depan, gelap\nSekar menangis, tetapi terus membaca', '''SHE KEEPS READING. Extreme close-up of SEKAR straight from the front in the dark cabin, golden light from below: tears run under the crooked glasses to her chin, nose red, and her mouth goes on forming the next word.
MOVES: her lower jaw; two tears; the golden light on the glasses.'''),
 ('sangat dekat, menyusuri kertas\ndua baris bersebelahan di manifes', '''TWO LINES. Extreme close-up along the page of THE LEDGER, tilted 8 degrees: two handwritten lines one under the other, plain wavy strokes with long loops, sharp in one round spot of golden light; everything else on the page darker; one brown water stain.
MOVES: the spot of light moving from the upper line to the lower; a speck of dust.'''),
 ('dekat, dari depan\ntangan Bayu mengeluarkan foto', '''FROM HIS BREAST POCKET. Close on BAYU's chest from the front, old patched uniform, THE PIN: thumb and forefinger of his RIGHT hand (from the LEFT side of the picture), whole hand and sleeve, back of the hand toward us, pull one small old photograph with torn edges half out of the breast pocket; only its pale brown back is visible, empty.
MOVES: the hand with the photograph, as one piece, upward; the flap of the pocket; his breathing.'''),
 ('PANEL TERBESAR. dekat, dari depan, sangat tenang\nBayu: itu namaku', '''IT IS MY NAME. The biggest panel. Close-up of BAYU straight from the front, no tilt: he holds the small old photograph with both hands in front of his chin, its EMPTY back toward himself, its picture side toward us but only faded brown shapes; his RIGHT hand at the LEFT edge, his LEFT hand with the red thread at the RIGHT edge, thumbs toward himself; above it his mouth, just open, like a child that reads its first word; tears run from under both goggles.
MOVES: his lower lip; two tears; the photograph trembling with both hands, as one piece.'''),
 ('dari ambang geladak, wide, rendah\nIbu berlutut di sudut geladak', '''YU... I SEE YOUR MOTHER. Under THE AMBER LAYER, low wide view over the wooden deck of THE OLD SHIP, tilted 2 degrees: in the corner between a crate and the railing kneels THE MOTHER, complete, shawl wrapped twice, both arms closed in a round shape before her chest; one beam of white light rests on her; golden stillness, dark green water behind.
MOVES: the beam of light arriving; specks; the soft light in her chest, one beat.'''),
 ('panel bulat, sangat dekat\nwajah Ibu, tenang', '''HER FACE. Round panel, extreme close-up of THE MOTHER's face from the front, eyes closed, lips soft, completely peaceful, honey light, one loose strand of hair standing still in the amber.
MOVES: only the light passing slowly over her face.'''),
 ('tepat dari atas, sangat dekat\nruang kosong di antara lengannya', '''EXACTLY AS BIG AS A CHILD OF SIX. Extreme close-up from straight above: THE MOTHER's covered head at the upper border and her two arms in lace sleeves, closed in a ring, LEFT hand holding the RIGHT wrist, whole hands; between the arms and her chest one clear EMPTY space with only wooden planks in golden light.
MOVES: the light sliding into the empty space; specks.'''),
]
SAYAP = [
 ('PANEL TERBESAR. dari belakang, jauh, senja\ndua orang di sayap, kaki di air', '''LIKE ON THE FIRST DAY. The biggest panel. Copy the composition of the attached picture: from behind, low, no tilt: SEKAR (LEFT) and BAYU (RIGHT), complete, sit side by side on the floating white wing, feet in the water, before a wide calm evening sea; a big pale sun near the horizon, sky from clear blue above to rose and gold below. SEKAR holds THE RADIO on her lap.
MOVES: their legs in the water; rings; SEKAR's ponytail; the glitter, two layers.'''),
 ('sangat dekat, dari depan\nradio tua di pelukan Sekar', '''IT STILL PLAYS. Extreme close-up: THE RADIO in SEKAR's arms, both her hands whole around it, RIGHT hand on top, LEFT hand below; the round dial glows warm, water drips from one corner; her chin rests on it.
MOVES: the needle of the dial; the glow; drops; her fingers.'''),
 ('dekat, dari samping\nSekar bicara pelan', '''ONLY YOU. Close-up of SEKAR from her LEFT side, tilted 4 degrees, wet hair on her cheek, evening light from the RIGHT: she speaks very carefully, looking at the water, not at him; red eyes, a small brave smile at the end of the sentence.
MOVES: her lower jaw; her eyelids; wet hair.'''),
 ('panel bulat, sangat dekat\njarum radio berhenti', '''IT BREAKS OFF AGAIN. Round panel, extreme close-up of the glowing dial of THE RADIO: one thin black needle standing still between plain marks, a drop of water on the glass that makes one mark bigger.
MOVES: the needle; the drop; the glow going down and up.'''),
 ('sangat dekat, dari depan\nSekar menoleh, matanya melebar', '''YOUR NAME MEANS WIND. Extreme close-up of SEKAR, tilted 6 degrees: she has just turned her head to us, wet hair still flying, eyes huge behind the glasses with an idea that is too big for her, lips open on one word.
MOVES: her hair; the eyes; the lower jaw.'''),
 ('sangat dekat, dari samping\nbibir Bayu bergerak tanpa suara', '''WITHOUT A SOUND. Extreme close-up of BAYU's mouth and chin from his LEFT side, the lower edge of the goggles above, gold evening light: lips rounded, forming words nobody hears; a light wind lifts the strap of his old cap.
MOVES: his lips; the strap; a hair.'''),
 ('tepat dari atas, tenang\npantulan Bayu di air, cahaya di bawahnya', '''NOBODY DIED. From straight above on smooth dark water: the mirror image of BAYU's face with old cap and goggles looks up at us, upside down his two knees at the lower border; deep under the mirror image one soft golden light, small and far away.
MOVES: ring waves through the mirror image; the golden light breathing; his mouth.'''),
 ('sangat dekat, setinggi air\ndua tangan memegang radar berpendar', '''THE FIRST SEED. Extreme close-up at the height of the water, tilted 5 degrees: BAYU's two gloved hands, whole hands, sleeves from the RIGHT, LEFT hand with the red thread nearer to us, hold from below one glowing amber seed as big as a coconut, wrapped in small teal leaves, one finger's width above the surface; its light lies on the waves.
MOVES: both hands with the seed, as one piece, downward; the light on the waves.'''),
 ('dari dalam air, menengadah\ncahaya turun dari tangan terbuka', '''HE LETS IT GO. From under water, looking up, tilted 8 degrees: above, through the moving surface, BAYU's open RIGHT hand, whole hand, fingers spread, and his dark shape bent over the white edge; below it the amber seed sinks toward us, turning, with a tail of small golden bubbles.
MOVES: the seed sinking; the bubbles; the fingers; the light on the surface.'''),
]
MISI = 'misi 6.1 "KM Teratai"'
F_B6 = [F_BT, F_BN]
HAL = {
 'laut': lembar(MISI + ', pembuka dan cutscene tengah', 'Boleh?', [G_BIRU, BL, BB.replace('BAYU dengan seragam, topi putih, dan kacamata baru; COLE dengan topi rajut Mateo; dan HEWAN KECIL.', 'hanya WAJAH BAYU bertopi putih untuk poster di panel 2.'), h.SK, HN, p6 + 'selam.png : KAPAL SELAM SEKAR, warna dan jendelanya.'], L_PUTIH, ['Panels 7, 8 and 9 are deep under water: dark green-blue, warm golden light only where the text says it.', F_KS, F_BU, F_PL, *F_B6, F_S5, F_H5, F_KT, F_SIDE], LAUT, [[34, 22, 40], [34, 34, 'o'], [44, 28, 26]], 'A world with too much light; a question asked for the first time; then a deep golden silence.'),
 'manifes': lembar(MISI + ', cutscene tengah', 'Ibu menulis namaku', [G_BIRU, IB, G_RD, BL, h.SK, G_FOTO], L_PUTIH, ['Panels 1, 3 and 4 are in the dark submarine, panels 2, 5 and 6 in the bright cockpit, panels 7, 8 and 9 on THE OLD SHIP under the sea.', F_KS, F_KP, F_BU, F_TI, F_DM, *F_B6, F_S5, F_KT, F_SIDE], MANIFES, [[34, 28, 34], [28, 24, 44], [46, 'o', 34]], 'A joke dies on his lips; then a name; then the quietest picture of the story.'),
 'sayap': lembar(MISI + ', penutup', 'Ternyata tidak ada yang mati', [G_BIRU, G_SAYAP, G_RD, BL, h.SK, p6 + 'benih.png : BENIH, telur amber bersarang madu dengan daun toska.'], L_BIRU, ['Time of this page: evening, the blue sky turns rose and gold near the sea.', F_SY, F_RD, *F_B6, F_S5 + ' She is soaking wet.', F_KT, F_SIDE], SAYAP, [[54, 40], [30, 'o', 26, 24], [28, 36, 32]], 'Two friends on a wing, tired and light; grief turns into hope without a sound.'),
}
if __name__ == '__main__': tulis5(D, HAL, MISI, ['SPOILER TERBESAR: jangan menampilkan gambar ini di tempat lain.', 'Wajah Ibu hanya dari lembar barunya. Buku penumpang, poster, dan balik foto tanpa tulisan.'], ['manga/desain/fase-6-ibu.png'])
