#!/usr/bin/env python3
"""Teks CX misi 6.2 "Harmattan". Pakai: python3 manga/fase-6/6.2/halaman.py
Dari 3D: tanah hangus sampai cakrawala, jet Zainab berdebu, bidikan mengunci jet Bayu, jet Hana muncul dari jelaga, petak kota keemasan dari udara, sektor-sektor hitam di kejauhan. Dipakai lagi: pohon mangga dan sandal (3.4). Denyut di dada anak-anak lewat kode."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama6 import *
F_KN = 'BURNED KANO: grey ash as high as an ankle, black broken mud walls with pointed corners, no colour at all, sky nearly white, soot drifting. The only colours are the people.'
F_PS = 'THE GOLDEN QUARTER: one small piece of town that is still whole under THE AMBER LAYER, everything honey-gold: mud-brick lane, market stalls with cloth stopped in the middle of a flutter, a courtyard behind an open gate, one round MANGO TREE full of golden fruit. Warm silence.'
F_AY = 'AMINA AND YUSUF: exactly the attached new sheet: AMINA, nine, ochre dress, slipped-back cream headscarf, short braids; YUSUF, six, rust-red shirt and shorts, barefoot. They SLEEP inside THE AMBER LAYER, unhurt, faces calm.'
F_ZT = 'ZAINAB\'S HANDS today: bare, grey with ash, small cuts on the palms and a little dried dark red on the fingers; the two small gold bracelets on her LEFT wrist.'
ABU = [
 ('PANEL TERBESAR. rata dengan abu, sangat lebar\nlubang-lubang kosong, sekop menancap', '''SHE HAS DUG EVERYWHERE. The biggest panel. Camera flat on the ground, extreme wide lens, tilted 5 degrees: in FRONT the blade of one old shovel, complete, stands in grey ash; behind it one empty hole after the other, more than ten, away to a black broken wall; far behind, small, complete, bent, ZAINAB with the long coat kneels at the last hole.
MOVES: ash sliding from the blade; soot drifting, two layers; ZAINAB, digging.'''),
 ('sangat dekat, dari samping\ntangan Zainab di gagang sekop', '''HER HANDS. Extreme close-up on a worn wooden shaft standing upright: both ZAINAB'S HANDS around it, whole hands, thumbs wrapped to the front: the LEFT hand with the two bracelets above, the RIGHT hand below; ash, small cuts, dried dark red on the wood.
MOVES: both hands with the shaft, as one piece; the bracelets; falling ash.'''),
 ('dari tanah, lewat bahu Zainab\nBayu mendekat, telapak terbuka', '''HE COMES WITH EMPTY HANDS. Low, past ZAINAB's dark shoulder and gold scarf at the LEFT border: BAYU, complete, old uniform, walks slowly toward us through the ash, both arms a little away from his body, both PALMS open to the front, whole hands, thumbs pointing outward; one thin red thread on the LEFT wrist (RIGHT side of the picture); his mouth speaks very carefully.
MOVES: BAYU, one step; his lower jaw; ash around his boots.'''),
 ('dari belakang, dekat, diam\npunggung Zainab, tidak menoleh', '''ONLY ASHES. Close from behind, no tilt: ZAINAB's back from the hips up, coat grey with ash, scarf still golden, head bent; she speaks into the hole and does not turn round; handprints of ash on her own shoulder.
MOVES: her shoulders; ash trickling from the coat; the end of the scarf.'''),
 ('panel bulat, sangat dekat\nsekop berhenti di udara', '''THE SHOVEL STOPS. Round panel, extreme close-up: the full blade of the shovel hangs still in the air, ash pouring from both edges in two thin streams.
MOVES: the two streams of ash; the blade trembling.'''),
 ('sangat dekat, dari bawah, miring\nwajah Zainab yang asing', '''THEN YOU MUST NOT BE RIGHT. Extreme close-up of ZAINAB from below, tilted 9 degrees, white sky behind: she has turned round, and it is a face we have never seen: eyes wide, red and burning, upper lip pulled up, every word pressed out between the teeth, two clean tear tracks in the ash on her cheeks.
MOVES: her lower jaw; her eyelids; ash falling from the scarf.'''),
 ('sejajar bahu, sangat dekat, wide\nia lewat, bahunya hampir menabrak', '''PAST HIM. Wide lens at shoulder height, tilted 7 degrees: ZAINAB strides toward us at the LEFT, huge, looking straight ahead; right behind her BAYU at the RIGHT, facing the other way, turned half after her, mouth open; one finger's width between her shoulder and his.
MOVES: ZAINAB coming closer, as one piece; the coat; BAYU's head turning.'''),
 ('sangat dekat, dari samping\njari Zainab di pelatuk', '''LOCKED. Extreme close-up in a dark cockpit, a steady small red light on everything: ZAINAB's RIGHT hand around the control stick, whole hand and coat sleeve coming from the lower RIGHT, ash and dried cuts; the forefinger lies curled ON the trigger.
MOVES: the forefinger tightening; the red light; ash falling from the sleeve.'''),
 ('dekat, dari depan, mata tertunduk\nHana mengaku di radio', '''ZERO. Close-up of HANA in her cockpit straight from the front, grey helmet pushed back, no visor, white light: the perfect face is falling apart: eyes lowered, tears dropping from the lashes, lips trembling, and she goes on speaking; both her hands lie open in her lap at the lower border, whole hands, palms up.
MOVES: her lower jaw; the tears; her shoulders.'''),
 ('sangat dekat, dari depan\nmata Zainab, jarinya terlepas', '''SHE KNOWS THAT TREE. Extreme close-up of ZAINAB from the front in her cockpit: the anger is suddenly gone; eyes wide open, mouth open like a girl; the red light on her face goes out; at the lower LEFT border her RIGHT hand, whole hand, forefinger stretched away from the trigger.
MOVES: her pupils; the red light going out; the finger.'''),
]
MANGGA = [
 ('rata dengan lorong, wide\nlorong pasar keemasan, kain berhenti berkibar', '''NOTHING HAS HAPPENED HERE. Low wide lens into the market lane of THE GOLDEN QUARTER, tilted 5 degrees: LEFT and RIGHT stalls with baskets of fruit, bowls and folded cloth; three long pieces of cloth stand still in the air in the middle of a flutter; a wooden toy car in the lane; far at the end the open gate and one branch of the MANGO TREE.
MOVES: only the light passing slowly over the gold; dust, two layers.'''),
 ('dari belakang, jauh, tenang\nZainab berhenti di gerbang', '''SHE CANNOT GO IN. From behind, no tilt: ZAINAB, complete, stands stiff before the open gate, one foot already on the threshold; HANA, complete, one step behind her at the RIGHT, stretches out her LEFT hand toward ZAINAB's RIGHT hand, one finger's width before touching. Golden courtyard with the shade of the tree beyond.
MOVES: HANA's arm, as one piece; the hem of the coat; dust.'''),
 ('panel bulat, sangat dekat\ntangan Hana menggenggam tangan Zainab', '''TOGETHER. Round panel, extreme close-up from behind: at the LEFT ZAINAB's RIGHT hand, dark, grey with ash, coat sleeve; at the RIGHT HANA's LEFT hand, pale, exact cuff; both arms hang down from above, the fingers of both closed firmly around each other, whole hands.
MOVES: HANA's fingers tightening; both hands, as one piece, one step forward.'''),
 ('PANEL TERBESAR. rendah, di bawah pohon\ndua anak meringkuk di bawah pohon mangga', '''AMINA. YUSUF. The biggest panel. Low camera at the height of the roots, tilted 2 degrees: under the round MANGO TREE, between two roots, complete, AMINA AND YUSUF curled up close together inside the clear honey layer, AMINA behind her little brother, faces to us, eyes closed; two pairs of small sandals neatly beside them; golden fruit above; in the background, small, in the gate, ZAINAB and HANA hand in hand.
MOVES: one soft light in each small chest; the light under the leaves; ZAINAB and HANA, one step.'''),
 ('sangat dekat, dari atas\ntangan kakak menutupi telinga adiknya', '''SO THAT HE WOULD NOT HEAR THE SIREN. Extreme close-up from above: YUSUF's sleeping face from the front, AMINA's two small hands, whole hands, laid flat over both his ears from behind: her LEFT hand on his LEFT ear (RIGHT side of the picture), her RIGHT hand on his RIGHT ear, fingers pointing toward his eyes; her cheek on his hair; golden light.
MOVES: only the light; one tiny bubble in the amber glinting.'''),
 ('dari samping, dekat, tenang\ndahi Zainab menyentuh lapisan emas', '''SHE KNEELS. Close from the side, no tilt: ZAINAB in profile, facing RIGHT, on her knees, bent deep, her forehead and gold scarf touch the smooth amber; both palms lie flat on it beside her face, whole hands; under the clear layer, very near, the calm face of AMINA.
MOVES: her back breathing; a tear running down over the amber; the light in the layer.'''),
 ('sangat dekat, tepat dari atas\ndua gelang di atas dua pergelangan kecil', '''MADE FOR SMALL WRISTS. Extreme close-up straight from above: ZAINAB's LEFT hand, whole hand and wrist, back of the hand up, thumb on the RIGHT side of the picture, lies on the clear amber, the two small gold bracelets touch it; exactly beneath, inside the layer, two small bare wrists of children side by side.
MOVES: the two bracelets clinking against the surface; the fingers; the light below.'''),
 ('sangat dekat, dari samping, sempit\nbibir Zainab: Mama di sini', '''MAMA IS HERE. Tall narrow extreme close-up of ZAINAB's mouth and cheek from her RIGHT side, one finger's width above the amber that mirrors it; the softest face she has ever had, lips just forming words for the edge of a bed.
MOVES: her lips; her breath on the amber; a tear.'''),
 ('sangat dekat, setinggi pinggang\njari Zainab menangkap ujung lengan baju Hana', '''STAY. Extreme close-up, tilted 4 degrees: from the lower LEFT ZAINAB's RIGHT hand, whole hand, dark and grey with ash, reached out behind her without looking, holds the exact off-white cuff of HANA's LEFT sleeve between thumb and fingers; HANA's hand, whole hand, hangs in the air at the RIGHT, open, surprised; between them ZAINAB's bent back.
MOVES: the cuff stretching; HANA's fingers slowly closing; both hands, as one piece.'''),
 ('sangat dekat, setinggi akar\nBayu menanam benih kedua', '''THE SECOND SEED. Extreme close-up at the height of the ground, tilted 6 degrees: BAYU's two gloved hands, sleeves from the RIGHT, the LEFT hand with the red thread nearer to us, whole hands, press a glowing amber seed with small teal leaves into the earth between two big roots; the first thin golden root threads run away from it.
MOVES: both hands, pressing down; the golden threads growing; crumbs of earth.'''),
]
MISI = 'misi 6.2 "Harmattan"'
HAL = {
 'abu': lembar(MISI + ', pembuka dan awal penutup', 'Jadi kamu tidak boleh benar', [G_BIRU, h.ZC.replace('ZAINAB (kiri) dan COLE (kanan)', 'ZAINAB, orang di kiri'), BL, HN, p6 + 'reruntuhan.png : TEMBOK HANGUS, bentuknya saja, tanpa warna.'], L_PUTIH.replace('a real blue sky, but too bright: pale blue, almost white near the sun', 'almost no colour: the sky is nearly white with the last hint of pale blue'), [F_KN, F_ZT, F_Z5, F_BT, F_BN, F_H5, F_KT, F_SIDE], ABU, [[46, 24, 28], [28, 'o', 26, 26], [24, 38, 34]], 'Grey, dry and merciless; then three quiet words from somebody who never made a mistake.'),
 'mangga': lembar(MISI + ', penutup', 'Mama di sini', [G_BIRU, IB, h.ZC.replace('ZAINAB (kiri) dan COLE (kanan)', 'ZAINAB, orang di kiri'), HN, BL, 'manga/fase-3/3.4/halaman-subuh-gabungan.png : HALAMAN RUMAH dengan POHON MANGGA dan dua pasang sandal, di baris bawah. Orangnya tidak dipakai.', p6 + 'benih.png : BENIH, telur amber bersarang madu dengan daun toska.'], L_PUTIH, ['Everything on this page is inside THE GOLDEN QUARTER: warm honey light from all sides; sky only in panel 1 and 2, pale.', F_PS, F_AY, F_DM, F_ZT, F_Z5, F_H5, F_BT, F_BN, F_KT, F_SIDE], MANGGA, [[42, 34, 'o'], [48, 26, 26], [28, 16, 28, 28]], 'As quiet as a child\'s bedroom at night. Warm, golden, almost unbearable.'),
}
if __name__ == '__main__': tulis5(D, HAL, MISI, ['SPOILER TERBESAR: jangan menampilkan gambar ini di tempat lain.', 'Amina dan Yusuf tidur, tidak pernah terlihat mati atau terluka.'], ['manga/desain/fase-6-ibu.png'])
