#!/usr/bin/env python3
"""Teks CX misi 6.5, akhir "Siap". Pakai: python3 manga/fase-6/6.5-akhir-siap/halaman.py
Dari 3D: Pipit di dahan pohon raksasa, KM Teratai miring di pasir, langit naik sampai bintang, pulau kecil yang membalas berkedip. Lewat kode: cincin menutup, amber penuh, retakan hijau, tulisan di balik foto."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama6 import *
F_BM = 'BAYU AFTER 412 YEARS: exactly the attached sheet: the young man WITHOUT cap and goggles, messy dark hair, ordinary warm dark brown EYES, now ALWAYS clearly visible, faint round pressure marks of the goggles on his cheeks; old patched violet uniform, amber band on his LEFT upper arm, THE PIN on his chest, no gloves any more, ONE thin red thread around his bare LEFT wrist.'
F_S7 = F_S5 + ' Her clothes are a little faded, bits of amber glitter in her hair.'
F_PN2 = 'THE BEACH: pale warm sand at low tide, small quiet waves, soft light blue sky, giant green trees behind.'
F_OR = 'THE PASSENGERS: people from long ago in Indonesia: men in dark caps and sarongs or plain shirts, women in kebaya and batik, children; bundles, a bird cage. Sleepy, confused, alive.'
F_FO = 'THE PHOTOGRAPH: small, old, torn edges, pale brown, on the front only a faded shape, the back EMPTY; writing is added later.'
F_JR = 'IN THIS PAGE every panel is another place on earth on the same first green morning.'
HIJAU = [
 ('sangat dekat, dari samping\ntangan Bayu melepaskan tuas', '''HE LETS GO. Before the light: extreme close-up in the old cockpit of PIPIT, golden light from outside: BAYU's RIGHT hand in the brown glove, whole hand and patched sleeve from the lower LEFT, fingers opening one after the other around the worn control stick.
MOVES: each finger; the hand rising, as one piece; the golden light.'''),
 ('panel bulat, sangat dekat\ntangan itu di saku dada', '''ON HIS HEART. Round panel, extreme close-up: BAYU's RIGHT hand, brown glove, whole hand from the LEFT, back toward us, fingers pointing to the RIGHT, lies flat over the breast pocket with a corner of the old photograph; THE PIN beside it; everything honey-gold.
MOVES: the chest breathing under the hand; the light.'''),
 ('sangat dekat, dari depan, tenang\nmulut Bayu: siap', '''READY. Extreme close-up straight from the front, no tilt: only BAYU's mouth, chin and the lower edge of the old goggles, both glasses completely filled with light: the lips that were always tight are soft, a small calm word on them.
MOVES: his lips; the light growing.'''),
 ('PANEL TERBESAR. rendah, wide, hijau di mana-mana\nBayu terduduk di lumut, tertawa', '''FOUR HUNDRED AND TWELVE YEARS LATER. The biggest panel. Low wide lens in a wet deep GREEN jungle, tilted 5 degrees: BAYU, complete, has landed on his behind in thick moss, old cap and goggles still on, legs apart, propped on both hands behind him, whole hands; he coughs and laughs at once, golden crumbs flying off him; giant roots, ferns, sunbeams, two small birds.
MOVES: BAYU's shoulders and lower jaw; golden crumbs; leaves, two layers; each bird.'''),
 ('sangat dekat, dari depan, terang\nia melepas kacamatanya: matanya', '''HIS EYES. Extreme close-up of BAYU from the front, tilted 3 degrees: his RIGHT hand (LEFT side of the picture), brown glove, whole hand, has just pulled the old goggles down from his face to his chin; the cap is gone, dark hair pressed flat; for the first time we see his EYES: ordinary, warm, brown, young, narrowed because the sun shines straight into them; and he lets it.
MOVES: the hand with the goggles, as one piece; his eyelids; the light through leaves on his face.'''),
 ('dekat, dari samping, miring\nSekar terhuyung keluar dari cahaya', '''SHE FINISHES WHAT SHE BEGAN. Tilted 9 degrees: SEKAR, complete, stumbles out of a wall of broken honey-gold resin at the LEFT, golden splinters around her, ferns; thumb and forefinger of her RIGHT hand, whole hand, are just setting her crooked glasses straight.
MOVES: SEKAR, one step; the hand with the glasses, as one piece; each splinter.'''),
 ('sangat dekat, dari depan\nSekar melihat mata Bayu', '''OH. SO THAT'S WHAT YOUR EYES LOOK LIKE. Extreme close-up of SEKAR from the front, tilted 4 degrees, green light: she blinks, eyebrows high, head a little to one side, surprised, tender and a bit cheeky; in each of her glasses, tiny, the face of a young man without goggles.
MOVES: her eyelids; her lower jaw; a leaf falling past.'''),
 ('dari belakang, wide\nSekar menunjuk ke arah pantai', '''OVER THERE. From behind both, wide lens, tilted 6 degrees: SEKAR at the RIGHT points with her outstretched RIGHT arm, whole arm and hand, past big green leaves to a bright gap at the RIGHT border; BAYU at the LEFT, bareheaded, turns his head there. EMPTY STAGE: the gap, only bright sand, sea and light blue sky.
MOVES: the pointing arm, as one piece; BAYU's head; the leaves.'''),
]
IBU = [
 ('dari bawah, miring\nkaki-kaki turun dari tangga tali', '''THEY CLIMB DOWN. From the sand, looking up along a mossy dark hull wall that fills the RIGHT half, tilted 12 degrees: a rope ladder; on it, one above the other, complete, an old man in a dark cap, a woman in kebaya with a bundle, a boy; light blue sky at the LEFT.
MOVES: each person, alone, one rung down; the ladder; drops from the moss.'''),
 ('PANEL TERBESAR. rendah, lebar\nmereka berdiri di pasir, bingung, hidup', '''CONFUSED. AND ALIVE. The biggest panel. Low wide lens on THE BEACH, tilted 3 degrees: about fifteen of THE PASSENGERS, complete, clear gaps, shading their eyes, touching their own arms, a man laughing at the sun, two children already chasing a crab, a grandmother kissing the sand.
MOVES: each person or pair, alone; small waves; the crab.'''),
 ('rata dengan pasir, sangat dekat\ndua pasang kaki berhadapan', '''FACE TO FACE. Camera flat on the sand, no tilt: LEFT BAYU's old brown boots, complete to the knees, stopped in the middle of a step; RIGHT, three steps away, a woman's bare feet under the hem of a brown batik skirt; between them one line of foam and one tiny shell.
MOVES: the foam coming and going; BAYU's front boot; the hem.'''),
 ('dekat, dari depan, dari atas\nlengan setengah melingkar, kosong', '''THERE IS NOBODY IN THEM. Close, slightly from above: THE MOTHER from the lips to the hips, shawl wrapped twice, both arms still half closed in a round shape before her chest, whole hands, palms toward herself, LEFT hand at the RIGHT side of the picture; the space between them is EMPTY, only sand far below. She looks down into it.
MOVES: her arms sinking a little, as one piece; the end of the shawl; her breath.'''),
 ('sangat dekat, dari samping, miring\nIbu memanggil, panik', '''BAJU? BAJU! Close-up of THE MOTHER, tilted 9 degrees: she has turned to the people and calls, eyes wide and searching, hair loose, one hand at her mouth like a trumpet: her RIGHT hand (LEFT side of the picture), whole hand; panic grows in her face.
MOVES: her lower jaw; her eyes; the hand, as one piece; hair in the wind.'''),
 ('sangat dekat, setinggi dada\nfoto diulurkan dengan dua tangan', '''HE HOLDS IT OUT WITH BOTH HANDS. Extreme close-up at chest height: from the LEFT BAYU's two bare hands, whole hands with patched sleeves, LEFT wrist with the one red thread on the far side, hold THE PHOTOGRAPH by its two lower corners, EMPTY back up, and reach it toward the RIGHT, where THE MOTHER's two hands in lace sleeves, whole hands, are just coming up.
MOVES: BAYU's hands with the photograph, trembling, as one piece; her fingers coming closer.'''),
 ('sangat dekat, dari atas foto\nIbu membaca, lalu mengangkat wajah', '''HER OWN HANDWRITING. Extreme close-up of THE MOTHER's face over the upper edge of THE PHOTOGRAPH, which she holds in both hands at the lower border: she has just read; tears stand in her eyes, lips open; the eyes slowly come up from the paper to us.
MOVES: her eyes, upward; her lower lip; a tear; the paper.'''),
 ('sangat dekat, dari depan\nwajah Bayu, dilihat ibunya', '''HIS CHEEKS. HIS EYEBROWS. HIS EARS. Extreme close-up of BAYU straight from the front, no tilt, soft daylight: bare face, brown eyes full of tears, he stands still like a child that is being looked at, chin trembling, trying to smile; he has her cheeks, her eyebrows and her ears.
MOVES: his eyelids; his chin; a tear; hair in the wind.'''),
 ('panel bulat, sangat dekat\nradio tua di kursi Pipit menyala', '''THE SONG GOES ON. Round panel, extreme close-up: the small old round-topped wooden radio, tied with a belt to a worn green cockpit seat, moss on it, a fern leaf; its round dial has just begun to glow warm.
MOVES: the needle; the glow; the fern leaf; dust shaken from the cloth.'''),
]
PULANG = [
 ('sangat dekat, dari samping, tenang\ntangan Ibu di pipi Bayu', '''BAYU. Extreme close-up from the side, no tilt: LEFT BAYU's face in three-quarter view, eyes closed, wet; from the RIGHT THE MOTHER's hands: both, whole, in lace sleeves, hold his cheeks, thumbs under his eyes; her face close before his, lips on the first sound of his name.
MOVES: her thumbs stroking; her lower lip; his eyelids; a tear over her thumb.'''),
 ('PANEL TERBESAR. dari dekat, sedikit dari atas\nlengan itu akhirnya penuh', '''THEY ARE FULL AT LAST. The biggest panel. Slightly from above, tilted 3 degrees: THE MOTHER holds her grown son in both arms, in exactly the round shape they always had, whole hands on his back and in his hair; he is taller than she and has bent down deep, face in her cream shawl, his arms around her, LEFT wrist with the red thread on top; sand, foam, light.
MOVES: both of them rocking, as one piece; the shawl in the wind; the foam.'''),
 ('sejajar rumput, pagi, hijau\nlelaki tua terbangun di samping lampu teras', '''IT IS STILL BURNING. In a green forest that was once a parade ground, tilted 4 degrees: a porch lamp with green shade on its post, still glowing in broad daylight, grown over with vines; beside it, in an old wooden chair, THE MARSHAL wakes up, complete, golden crumbs on his shoulders, opens his eyes and looks at the lamp; at his side the small green mound with the red scarf.
MOVES: his eyelids; his head; the golden crumbs; leaves.'''),
 ('rendah, wide, miring\ndua anak berlari di bawah pohon mangga', '''SHE COUNTS THEM. TWO. In a sunny mud-brick courtyard under a big GREEN mango tree with golden fruit, low, tilted 8 degrees: AMINA and YUSUF, complete, run toward us screaming with laughter; behind them ZAINAB on her knees with wide open arms, gold scarf, laughing and crying.
MOVES: AMINA, running; YUSUF, running; ZAINAB's arms; the leaves.'''),
 ('panel bulat, dari atas\nmangkuk ekstra di meja panjang Mama Rosa', '''ONE EXTRA BOWL. Round panel from above on a long wooden table: many clay bowls of steaming soup in two rows, spoons beside them, and at the end one full bowl with an orange thread of wool laid beside the spoon; MAMA ROSA's broad RIGHT hand, whole hand, is just setting it down.
MOVES: the hand with the bowl, as one piece; steam.'''),
 ('dari atas, wide\nanak melambai dari pucuk hijau, asap dapur', '''THOSE WHO SAID NO. High wide view, tilted 6 degrees: green tree tops at the foot of snowy mountains, thin white kitchen smoke rises between them; in FRONT, large, on a look-out in the highest tree a girl in home-woven clothes, complete, waves to us with her whole arm.
MOVES: the waving arm, as one piece; the smoke; the tree tops.'''),
 ('dari dalam balkon, lucu, miring\nibu Gilang memarahi anaknya', '''THAT IS MY BALCONY! Comic, tilted 10 degrees: a small balcony of a tall apartment house grown over with green; through its broken railing sticks the plain violet-grey nose of an old jet; GILANG, complete, thin, big ears, cap missing, hands folded in front of him, shoulders up to his ears, grins guiltily; his small round MOTHER in her flowered red dress, a towel over her shoulder, shakes a wooden spoon at him, and both of them have tears of joy in their eyes.
MOVES: the arm with the spoon, as one piece; her lower jaw; GILANG's shoulders; falling bits of plaster.'''),
 ('sangat dekat, melayang, bintang\ntopi rajut di samping cahaya', '''STILL ON WATCH. Extreme close-up in black space with sharp stars, no tilt: MATEO'S orange knitted CAP, complete, floats weightless, its ear flaps and cords spread; from the LEFT soft white-gold light falls on it; far below the thin blue edge of the earth.
MOVES: the cap turning slowly, as one piece; the cords; the light, three times brighter.'''),
]
MISI = 'misi 6.5, akhir "Siap"'
IB2 = IB.replace('IBU BAYU, MATA BAYU, serta AMINA dan YUSUF.', 'IBU BAYU, BAYU TANPA KACAMATA, serta AMINA dan YUSUF.')
G_HJ = 'manga/fase-6/6.5-akhir-siap/halaman-hijau.png : GAYA GAMBAR dan warna HIJAU hutannya. Kerjakan halaman ini sesudahnya.'
PT = p6 + 'pipit-tua.png : PIPIT, hanya warna logam dan kursinya.'
UH = UL.replace('mata Bayu terlihat, ', 'mata Bayu tertutup kacamata sesudah panel yang membukanya, ').replace('warna langitnya salah', 'langit atau hutannya bukan biru dan hijau')
HAL = {
 'hijau': lembar(MISI, 'Jadi matamu begitu', [G_BIRU, IB2, BL, h.SK, PT], L_HIJAU, ['Panels 1, 2 and 3 are still BEFORE the light: only honey-gold and dark shapes, no green, no sky.', 'BAYU in panels 1 to 4: exactly his old sheet with old cap and old goggles, eyes hidden, brown gloves, the one thin red thread on his LEFT wrist. In panel 5 he still wears the gloves. From panel 5 on:', F_BM, F_S7], HIJAU, [[36, 'o', 40], [44, 30, 24], [36, 60]], 'One quiet word, then the loudest, wettest, happiest green of the whole story.', UH),
 'ibu': lembar(MISI, 'Baju?', [G_HJ, IB2, G_FOTO, 'manga/fase-1/0-prolog/utuh-1.png : RADIO TUA di panel 3 dan pakaian penumpang. Suasananya tidak dipakai.', p6 + 'teratai.png : KM TERATAI, warna lambungnya.'], L_HIJAU, [F_PN2, F_OR, F_TI, F_BM, F_FO], IBU, [[24, 46, 28], [28, 28, 40], [36, 36, 'o']], 'Laughter all around, and in the middle two people who do not dare to breathe.', UH),
 'pulang': lembar(MISI, 'Angin membawanya pulang', [G_HJ, IB2, MS, h.ZC.replace('ZAINAB (kiri) dan COLE (kanan)', 'ZAINAB, orang di kiri'), RS, ds + 'gilang.png : GILANG.', 'manga/fase-2/2.1-tengah/halaman-puncak.png : IBU GILANG di panel kiri atas: wajah dan baju bunga merahnya. Suasananya tidak dipakai.', MH + 'hanya TOPI RAJUT MATEO.'], L_HIJAU, [F_JR, F_TI, F_BM, 'THE MARSHAL: his sheet, bareheaded, plain violet jacket without rank, dark glove on his LEFT hand.', F_Z5, 'AMINA AND YUSUF: exactly the attached new sheet, awake now.'], PULANG, [[34, 46, 30], [38, 'o', 40], [44, 52]], 'Everybody comes home. Tears, laughter, soup. And one light that keeps watch.', UH),
}
if __name__ == '__main__': tulis5(D, HAL, MISI, ['SPOILER TERBESAR: jangan menampilkan gambar ini di tempat lain.', 'Ini satu-satunya tempat di seluruh cerita yang hutannya HIJAU dan mata Bayu terlihat. Halaman 1 dikerjakan dulu; halaman 2 dan 3 memakai gayanya.'], ['manga/desain/fase-6-ibu.png'])
