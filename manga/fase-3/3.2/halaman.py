#!/usr/bin/env python3
"""Halaman manga misi 3.2 "Bangkai": pembuka (fjord) dan penutup (cincin, direktur). Tiga halaman, 24 panel. Pakai: python3 manga/fase-3/3.2/halaman.py
Urutannya sama dengan daftar Gambar di docs/naskah/vo/3.2.md. Yang tidak diminta ke CX karena dibuat lewat kode: percikan las, denyut cahaya di dalam bangkai dan di balik saku Sekar.
Cincin tidak pernah digambar. Latar yang menjauh (panel 6 halaman cincin) hanya dipakai dua kali di seluruh game, dan ini yang pertama."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../../tools')
from halaman_cx import bulat, baris, buat, garis, kirim

ds, pf = 'manga/desain/', 'manga/acuan/fase-3/'
BY = ds + 'bayu.png : BAYU. Matanya selalu tersembunyi di balik kacamata terbang.'; SK = ds + 'sekar.png : SEKAR.'
ZC = ds + 'zainab-cole.png : ZAINAB (kiri) dan COLE (kanan). Kotak penerjemah di telinga: ikuti bentuk milik ZAINAB, sama untuk semua orang.'
MH = ds + 'mateo-hana-solheim.png : MATEO, HANA, dan DIREKTUR SOLHEIM.'
BK = pf + 'bangkai.png : BANGKAI KAPAL MUSUH, bentuk dan warnanya saja. Baris atas dan tengah: berdiri di air, dililit jala. Gambar kanan bawah: isi patahannya.'
KS = 'manga/acuan/laguna/kapal-segitiga.png : KAPAL MUSUH yang kecil, bentuknya saja.'
GM = 'manga/fase-2/2.2/halaman-kopi.png : GAYA GAMBAR dan cahaya malam. Tempat dan orangnya tidak dipakai.'
F_KT = 'THE TRANSLATOR: one small grey metal box, thumbnail size, with one tiny round pale light, exactly the one on ZAINAB\'s ear. Every pilot wears it over the RIGHT ear; BAYU wears it clipped on the RIGHT ear flap of his cap. SEKAR and SOLHEIM have none.'
F_BY = 'BAYU: patched leather cap with two hanging ear flaps, big round goggles, violet flight uniform, amber band on his LEFT upper arm, a small golden eagle-wing pin on his chest, a strip of red cloth tied around his LEFT wrist. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'
F_SK = 'SEKAR: exactly her sheet: round glasses, high ponytail with a green tie, violet work clothes with the green-edged tool apron with one big front pocket.'
F_ZN = 'ZAINAB: exactly her sheet: very tall, plain muted gold headscarf, long dark coat.'
F_CL = 'COLE: exactly his sheet: broad, plain sea-blue beret, rolled sleeves.'
F_MT = 'MATEO: exactly his sheet: short and round, moustache, faded orange knitted cap with ear flaps, violet flight suit, canvas shoulder bag.'
F_HN = 'HANA: exactly her sheet: exact chin-length black bob with fringe, high off-white collar.'
F_SH = 'SOLHEIM: exactly her sheet: tall, about 60, short silver hair, long plain grey coat closed to the neck, a glass of water full to the brim in her hand. She never drinks.'
F_FJ = 'THE FJORD AT NIGHT: black water smooth as glass between two high dark cliffs. Sky dull violet-brown with a slow aurora like a curtain, only GOLD and pale TEAL, never green, never blue. The aurora is the main light.'
F_BK = 'THE WRECK: one curved broken-off piece of smooth teal hull, like a fang, as tall as a church, no bolts, no welds, no windows; at the broken lower end glowing amber honeycomb; wrapped in fishermen\'s rope nets with a few small lit floats.'
F_HG = 'THE LOWER HANGAR: a low wide steel hall deep inside a ship, plain dark walls, wet smooth floor, a few hanging work lamps with warm light. The WRECK now lies on its side behind a plain steel fence, dark, with a faint amber glow at its broken end.'
F_CN = 'THERE IS NO RING, no circle, no target mark and no symbol anywhere on any screen or in any lens.'

def tiga(a, b, c, r1, r2):
    a1, b1 = garis(3, 3), garis(*r1); a2, b2 = garis(r1[0] + 3, r1[1] + 3), garis(*r2); a3, b3 = garis(r2[0] + 3, r2[1] + 3), garis(97, 97); return baris(a1, b1, a), baris(a2, b2, b), baris(a3, b3, c)
A, B, C = tiga([(24, 20), (50, 46)], [(52, 48)], [(27, 31), (47.5, 47.5), (71, 68)], (39, 42), (66, 63)); C[1] = bulat(39, 82, 8.4)
FJORD = [
 (A[0], 'rata dengan air\nsatu tetes di pantulan aurora', '''BLACK GLASS. Camera a finger's width above the water, tilted 6 degrees. The black surface shows the aurora upside down, two long soft curtains of gold and pale teal, without a ripple. In FRONT one single drop hangs in the air just above the surface, sharp and complete. Far back the dark line of a cliff.
MOVES: the drop; the reflected curtains.'''),
 (A[1], 'dari balik jemuran ikan\nrumah-rumah merah kecil', '''THE FISHING VILLAGE. Camera low behind a wooden drying rack, wide lens, tilted 8 degrees. In FRONT large: five dried fish hanging in a row from a pole, dark against the sky, clear gaps. Beyond them, small, four plain dark red wooden houses with one warm window each on the black shore, above them the aurora.
MOVES: each of the five fish, swinging; the aurora; the light in the windows.'''),
 (A[2], 'PANEL TERBESAR. dari perahu, menengadah\nbangkai setinggi gereja', '''AS TALL AS A CHURCH. The biggest panel. Extreme low angle from a rowing boat, whose dark bow with one fisherman, seen from behind, fills the lower LEFT corner. The WRECK rises out of the black water like a giant curved fang and leans over us, complete from the waterline to its tip, nets and little lit floats around its foot, aurora behind the tip, its own mirror image in the water. The man is tiny against it. Silent.
MOVES: the boat with the fisherman, as one piece; the floats; the aurora; the amber glow at the waterline.'''),
 (B[0], 'dari depan, sangat lebar\nlima orang berjauhan di dermaga', '''TOO FAR APART. Very wide, camera low on the water, looking at a long plain wooden dock that runs across the whole panel, tilted 4 degrees. Five small complete figures with far too much empty dock between them, each alone: COLE at the far LEFT end, arms folded, back half turned; ZAINAB; MATEO in the middle with a steaming pot; HANA, upright; BAYU at the far RIGHT end, looking at his boots. Dark cliff behind, their reflections in black water.
MOVES: each of the five figures; the steam from the pot; the reflections.'''),
 (B[1], 'sangat dekat, dari atas\ndua mangkuk berdampingan', '''SIDE BY SIDE. Extreme close-up from above. MATEO's two thick brown hands, whole hands with violet cuffs, set two plain bowls of fish soup down on an upturned barrel, so close that they almost touch; steam rises from both and joins in the middle. Plain dark behind. He does it on purpose.
MOVES: the left hand with its bowl, as one piece; the right hand with its bowl; the two trails of steam.'''),
 (C[0], 'dari belakang, setinggi pinggang\nCole pergi dengan mangkuknya', '''BACK TO THE LEFT. Camera at waist height beside the barrel, wide lens, tilted 9 degrees. In FRONT RIGHT one bowl alone on the barrel, steaming. LEFT COLE, complete, already walking away from us along the dock, the other bowl in one hand, shoulders up, not looking round. Plain dark and aurora.
MOVES: COLE; the steam; the lonely bowl.'''),
 (C[1], 'panel bulat, sangat dekat\nbangkai di kacamata Sekar', '''IN LOVE. Round panel, extreme close-up of SEKAR from the front: the round glasses, in each lens the small curved teal WRECK, complete; behind it wide shining eyes, mouth open in a breathless smile, cheeks pushed up. Plain dark behind.
MOVES: her head; the reflection in each lens; loose strands of hair.'''),
 (C[2], 'dekat, dari samping\nMateo bicara ke supnya', '''THE SAME SOUP. Close-up from the side and slightly below. MATEO holds his own bowl in both hands in front of his chin and talks into it, eyebrows raised, a crooked half smile, sad eyes sliding to the LEFT. TRANSLATOR on his ear. Steam in front of his moustache. Plain dark.
MOVES: his head; his lower jaw; the steam.'''),
 (C[3], 'dari belakang bahu\ntangan Sekar sejengkal dari lambung', '''CAN I TOUCH IT? Camera behind SEKAR's shoulder, wide lens. Her bare oil-stained hand, whole hand and forearm, fingers spread, stops a hand's width before the smooth teal hull that fills the RIGHT half, without one bolt or seam, with her small blurred mirror image in it. Net ropes far to the side. LEFT, at the border, half of her face, begging someone behind her.
MOVES: the hand with forearm, as one piece; her head; the glow inside the hull.'''),
]
A, B, C = tiga([(58, 54)], [(33, 29), (54, 51)], [(68, 64)], (34, 31), (61, 58)); B[1] = bulat(42.4, 47, 7.9)
CINCIN = [
 (A[0], 'dari lantai, menengadah\nSekar di antara dua layar', '''TWO SCREENS. Camera flat on the wet hangar floor, wide lens, tilted 7 degrees. SEKAR sits cross-legged on the floor, complete, between two plain work screens on crates that light her face from both sides; hair falling out of its tie, chin on one fist, the other hand on a key. Behind her the steel fence and the dark WRECK with its faint amber glow. We see only the BACK of the left screen; the right one shows a dark blur.
MOVES: SEKAR's head; the hand on the key; the light of the screens; the amber glow.'''),
 (A[1], 'dari samping, miring\nBayu tertidur sambil berdiri', '''ASLEEP ON HIS FEET. Camera at hip height, tilted 11 degrees. BAYU, complete from the knees up, leans with one shoulder against a plain steel post, arms hanging, head sinking to his chest, mouth half open in the middle of a yawn, cap slipped to one side. One warm work lamp above. Plain dark wall behind him.
MOVES: his head; his chest, breathing; his ear flaps; the lamp.'''),
 (B[0], 'sangat dekat, dari samping rendah\njari berhenti di atas tuts', '''THE FINGERS STOP. Extreme close-up at the height of a plain keyboard without any signs on the keys. SEKAR's two oil-stained hands, complete with wrists: all fingers frozen in the air a finger's width above the keys, one of them bent. Cold pale light of the screen from the LEFT, plain dark behind.
MOVES: the left hand; the right hand; the light.'''),
 (B[1], 'panel bulat, dekat\ncahaya layar menyapu wajah Bayu', '''SHE TURNS IT ROUND. Round panel, close-up of BAYU's face from the front, suddenly awake: chin up, mouth just closing, pale light of a screen sweeping over him from the LEFT; both lenses show one small empty pale rectangle and nothing else.
MOVES: his head; the band of light; the rectangle in each lens.'''),
 (B[2], 'isi layar memenuhi bingkai\nmalam, tebing, kapal musuh, cahaya', '''THAT IS ALL. The picture on the screen itself, seen from a cockpit, slightly grainy, tilted 5 degrees. Night. Two high dark cliffs LEFT and RIGHT with thin waterfalls, black water below, dull violet-brown sky with a little gold aurora. In the middle, small and complete, one smooth teal triangular enemy ship, front view; from it one long soft ball of pale amber light flies straight at us. NOTHING else: no ring, no circle, no lines, no numbers, no instruments.
MOVES: the enemy ship; the ball of light with its tail, as one piece; the cliffs, each as one piece.'''),
 (C[0], 'PANEL TERBESAR. sejajar mata, tepat di tengah\nhanggar meregang di belakangnya', '''THE FLOOR DROPS AWAY. The biggest panel. Perfectly level, symmetrical. BAYU's head and shoulders, sharp and complete, in the exact middle, large, from the front: mouth open and no sound coming out, chin a little back, absolutely still. Behind him the hangar is stretched like a tunnel: floor, ceiling, two walls and two rows of small work lamps all run to one far point behind his head, much too long for any ship, empty. A clear calm gap of dark around his outline.
MOVES: BAYU, complete with shoulders, as one piece; his lower lip; the tunnel behind him, as one piece; the lamps.'''),
 (C[1], 'sangat dekat, dari samping\njari menyentuh tepi kacamata', '''AS IF THE ANSWER WERE THERE. Extreme close-up from the side. BAYU's bare RIGHT hand, whole hand and wrist, two fingertips on the metal rim of his goggle, not pressing. The lens shows only one empty pale rectangle. His eye is NOT visible. Below it his open mouth. Plain dark.
MOVES: the hand, as one piece; the rectangle in the lens; the lower lip.'''),
]
A, B, C = tiga([(24, 28), (77, 73)], [(38, 34), (78, 78)], [(47, 51)], (40, 40), (68, 68)); B[2] = bulat(88.6, 55.5, 8.4)
DIREKTUR = [
 (A[0], 'sangat dekat, dari depan\ndua telapak bertepuk', '''CLAPPING. Extreme close-up. Two old pale bare hands with fine wrinkles and grey coat cuffs, complete with wrists, one a hand's width above the other, about to clap once more, slowly; polite, exact. Plain dark behind.
MOVES: the upper hand with cuff, as one piece; the lower hand with cuff, as one piece.'''),
 (A[1], 'PANEL TERBESAR. simetris, dari lantai\nSolheim di ambang pintu', '''THE DIRECTOR. The biggest panel, perfectly symmetrical and level, the camera on the floor. A wide open steel doorway full of pale light; exactly in the middle SOLHEIM, complete, small under a ceiling that presses down over the whole upper half; one step behind her LEFT and RIGHT two guards in plain dark coats, faces in shadow, alike. She holds the full glass in front of her chest and smiles like a kind doctor with bad news. Her long shadow reaches the lower border. Her lips are open: she is speaking.
MOVES: SOLHEIM, complete; her head; the left guard; the right guard; the shadow.'''),
 (A[2], 'dekat, dari bawah\nrahang Zainab mengeras', '''ZAINAB SAYS NOTHING. Close-up from below, tilted 10 degrees. ZAINAB behind somebody's blurred grey shoulder at the LEFT border: jaw set hard, lips pressed, eyes narrowed and fixed on the woman in front of her. TRANSLATOR on her ear, its light on. Plain dark.
MOVES: her head; the muscle of her jaw; the blurred shoulder.'''),
 (B[0], 'rendah, dari samping\nterpal menutup bangkai', '''COVERED. Camera low, wide lens, tilted 8 degrees. The two guards in dark coats, both complete, pull one huge plain grey tarp over the broken end of the WRECK; half of the amber honeycomb still glows out from under the edge, the light shrinking on the wet floor.
MOVES: the left guard; the right guard; the edge of the tarp; the glow.'''),
 (B[1], 'dari bahu Bayu, dekat\nSolheim menatap topi tua itu', '''A LITTLE TOO LONG. Close, camera beside BAYU's shoulder, tilted 6 degrees. LEFT, large, cut by the border: BAYU's old patched cap from the side with one hanging ear flap, his head lowered. RIGHT SOLHEIM's face, half a step away, turned to him: the kind smile has been forgotten; she looks at the cap, not at him, eyebrows a little raised, as if at somebody she once knew. The full glass at the lower border. A clear dark gap between them.
MOVES: SOLHEIM's head; her eyes; BAYU's cap, as one piece; the ear flap.'''),
 (B[2], 'panel bulat, sangat dekat\nobeng jatuh di lantai', '''THE SCREWDRIVER. Round panel, extreme close-up, camera on the wet floor. SEKAR's screwdriver with its red handle hangs in the air a finger's width above the floor, complete, tilted; its small mirror image below it. Far behind, blurred, the tips of her shoes.
MOVES: the screwdriver, as one piece; its reflection.'''),
 (C[0], 'dari lantai, di bawah semua mata\ntangan Sekar dan saku celemek', '''SOMETHING ELSE GOES IN. Extreme close-up from the floor. SEKAR kneels; her RIGHT hand, whole hand and forearm, slips into the big front pocket of her apron, and between the red screwdriver and her palm sits one glowing amber splinter, no bigger than a walnut, half hidden by her fingers. Her LEFT hand holds the pocket open. Only her chin at the upper border, lips pressed together.
MOVES: the right hand with screwdriver and splinter, as one piece; the pocket edge with the left hand; the glow.'''),
 (C[1], 'sejajar mata, lebar\nsemua melihat Solheim, kecuali kita', '''NOBODY SAW. Eye level, wide lens, tilted 5 degrees. In the middle distance SOLHEIM and the two guards, small, from behind, walk out through the pale doorway; LEFT ZAINAB, COLE and BAYU in a loose row look after them. In FRONT RIGHT, large and close to us, SEKAR has just stood up, both hands pressed flat over the plain dark front pocket of her apron, eyes wide behind the glasses looking straight at us, holding her breath. The pocket cloth is large, smooth and complete.
MOVES: SEKAR; SEKAR's hands on the pocket, as one piece; the group at the door, as one piece; ZAINAB, COLE and BAYU, each as one piece.'''),
]
MISI = 'misi 3.2 "Bangkai"'
HAL = {
 'fjord': dict(misi=MISI + ', pembuka', judul='Dua mangkuk sup', gerak=True, acuan=[GM, BY, SK, ZC, MH, BK], fakta=[F_FJ, F_BK, F_KT, F_BY, F_SK, F_ZN, F_CL, F_MT, F_HN], panel=FJORD, suasana='Cold clear night, hushed, an awkward silence between people, dry humour.', ulang='langit atau auroranya biru atau hijau, mata Bayu terlihat, bangkainya bukan sepotong lambung melengkung, atau panelnya kurang.'),
 'cincin': dict(misi=MISI + ', penutup', judul='Cincin apa?', gerak=True, acuan=[GM, BY, SK, BK, KS], fakta=[F_CN, F_HG, F_KT, F_BY, F_SK], panel=CINCIN, suasana='Sleepy late-night small talk, then the floor drops away: a chill, near silence.', ulang='ada cincin atau lingkaran di layar atau di kacamata, mata Bayu terlihat, lorong di panel 6 tidak meregang ke satu titik, atau panelnya kurang.'),
 'direktur': dict(misi=MISI + ', penutup', judul='Direktur Solheim', gerak=True, acuan=[GM, BY, SK, ZC, MH, BK], fakta=[F_HG, F_KT, F_BY, F_SK, F_ZN, F_CL, F_SH], panel=DIREKTUR, suasana='Polite menace, very quiet; everyone watches one woman.', ulang='mata Bayu terlihat, wajah Solheim tidak sama dengan lembarnya, atau panelnya kurang.'),
}
if __name__ == '__main__':
    buat(D, HAL); kirim(D, HAL, MISI); f = f'{D}/KIRIM-KE-CX.txt'; t = open(f).read()
    open(f, 'w').write(t + '- Lembar bangkai dan kapal musuh hanya acuan bentuk dan warna. Gaya gambarnya tetap halaman manga.\n- Tidak boleh ada cincin atau lingkaran di layar mana pun.\n')
