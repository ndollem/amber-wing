#!/usr/bin/env python3
"""Halaman manga misi 1.5, lima halaman untuk 56 potongan narasi. Pakai: python3 manga/fase-1/1.5/halaman.py
Rencana gerak tiap panel ada di RENCANA-GERAK.md; baris MOVES di sini adalah bahan yang diminta ke CX untuk gerak itu."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../../tools')
from halaman_cx import bulat, baris, buat, garis

ds = 'manga/desain/'; BY = ds + 'bayu.png : BAYU. Matanya selalu tersembunyi di balik kacamata terbang.'; SK = ds + 'sekar.png : SEKAR.'; RK = ds + 'raka.png : RAKA.'; GL = ds + 'gilang.png : GILANG.'; TG = ds + 'togar.png : TOGAR.'
MR = ds + 'wulan-marsekal.png : MARSEKAL, separuh kanan. Mayor Wulan tidak dipakai.'; WM = ds + 'wulan-marsekal.png : MAYOR WULAN (kiri) dan MARSEKAL (kanan).'; WL = ds + 'wulan-marsekal.png : MAYOR WULAN, separuh kiri. Marsekal tidak dipakai.'
GY = 'manga/fase-1/1.2/halaman-aula.png : GAYA GAMBAR dan energi halamannya. Tempatnya tidak dipakai.'
F_BY = 'BAYU: patched leather cap with two hanging ear flaps, big round goggles, violet uniform, amber band on his LEFT upper arm, bare hands. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'
F_RK = 'RAKA: exactly his sheet, but in an immaculate dark violet dress uniform with a stiff high collar, red scarf, bare hands. No scar on his face.'
F_MR = 'THE MARSHAL: exactly his sheet, dark uniform with red piping, peaked cap, one dark glove, cane. Same nose and same chin as RAKA.'
F_LP = 'THE PARADE GROUND: a clear morning after the storm, smooth amber sky without clouds, violet shadows, hundreds of cadets in violet dress uniform in perfect rows, drawn as calm simple shapes. Never a blue sky.'
def kembar(x0, lebar, atas, bawah, sela=1.7, condong=2.4, n=2): return [[(x + condong, atas), (x + lebar + condong, atas), (x + lebar, bawah), (x, bawah)] for x in (x0 + i * (lebar + sela) for i in range(n))]

# ---------- 1. "cermin": ruang ganti, dan dua gambar diam ----------
a1, b1 = garis(3, 3), garis(38, 34); a3, b3 = garis(75, 73), garis(97, 97)
A, C = baris(a1, b1, [(47, 42)]), baris(a3, b3, [(36, 33), (67, 70)]); T1, T2 = kembar(37.5, 28, 40.5, 71)
CERMIN = [
 (A[0], 'PANEL TERBESAR. dari lantai\nayah menjulang, anak kecil', '''THE COLLAR. Camera flat on the floor of the officers' dressing room, extreme wide lens. The MARSHAL towers up to the ceiling, seen half from behind; both his arms, complete from shoulder to fingers, reach forward to the collar of RAKA, who stands facing us in his dress uniform, chin forced up, swallowing, and for the first time looks small. The gloved and the bare hand touch only the collar. BEHIND: plain dark wood and one tall window with cold morning light at the side.
MOVES: the MARSHAL with both arms, as one piece; RAKA's head; RAKA's body.'''),
 (A[1], 'dari samping bawah, dua wajah\nRaka mencari mata ayahnya', '''HE LOOKS AT THE COLLAR. Close two-shot from slightly below, tilted 8 degrees. RIGHT, larger: the MARSHAL's head and shoulders, chin raised, eyes lowered to the collar like a man checking a machine. LEFT: RAKA smiling openly, almost like a boy, eyebrows up, eyes searching for his father's eyes and not finding them. A clear gap of plain dark wall between the two faces.
MOVES: the MARSHAL's head and shoulders, as one piece, he will step back; RAKA's head.'''),
 ([(2, 40.5), (37.2, 40.5), (34.8, 71), (2, 71)], 'dari balik bahu Raka\npunggung ayah di pintu terang', '''CALL ME MARSHAL. Camera behind RAKA's shoulder, which fills the lower left corner in FRONT, dark. BACK: a tall doorway full of blinding plain light; in it the MARSHAL from behind, black, upright, cane in hand, already leaving, head not turned.
MOVES: the MARSHAL with his cane, as one piece, in front of the plain light; the door, one smooth slab at the right edge of the light; RAKA's shoulder.'''),
 (T1, 'Raka di cermin, senyum tersisa\nkembar dengan panel 5', '''THE SMILE STAYS. RAKA's face and shoulders in the tall mirror, straight from the front, very close, plain dark room behind. One half of the smile is still on his mouth; the eyes are already empty. Collar buttoned too tight.
MOVES: his head; his shoulders.'''),
 (T2, 'Raka di cermin, senyum habis\nkembar dengan panel 4', '''THE SMILE IS GONE. The TWIN of panel 4: the same panel shape and size, the same camera, the same head, hair, scarf, collar and light in exactly the same place and size. Only the face has changed: the mouth has fallen, the lips pressed together, the lids half lowered, the lower lip not quite steady.
MOVES: his head; his shoulders.'''),
 (C[0], 'sangat dekat, kerah dan jari\nbekas merah di leher', '''TOO TIGHT. Extreme close-up of RAKA's throat and stiff collar from slightly below, plain shadow behind. The round metal button and its buttonhole are clearly visible, still closed. A thin red mark on the skin above the collar edge. From below comes his own bare right hand, whole hand and wrist, thumb and index finger one finger's width in front of the button.
MOVES: the hand with wrist, as one piece; the two sides of the collar; the button.'''),
 (C[1], 'topi tua di bangku kosong\nmenetes', '''THE CAP. A silent still life at night after the rain, camera at bench height. BAYU's old leather cap with the goggles lies on the end of an empty wooden bench, both ear flaps hanging over the edge, one drop swelling at the tip of a flap; far below a small round puddle on the smooth floor. Plain cold violet dark behind. Nobody there.
MOVES: each hanging ear flap; the drop; the rings in the puddle.'''),
 (C[2], 'ember penuh air hujan\nsatu lingkaran di permukaan', '''THE BUCKET. A silent still life at night after the rain, camera just above the rim. The dented metal bucket once used for washing an old plane stands alone on wet empty ground, filled to the brim; on the round water surface one last ring is spreading. Plain dark ground around it. Nobody there.
MOVES: the rings on the smooth water; the reflection of one lamp.'''),
]
# ---------- 2. "hanggar": lelucon yang salah pesawat, dan tiga wajah di upacara ----------
a2, b2 = garis(39, 36), garis(69, 65); a3, b3 = garis(72, 68), garis(97, 97); T1, T2 = kembar(2, 27.6, 3, 36, condong=0)
B, C = baris(a2, b2, [(41, 37)]), baris(a3, b3, [(39, 35), (66, 69)])
HANGGAR = [
 (T1, 'Gilang tertawa duluan\nkembar dengan panel 2', '''THE JOKE. GILANG close, chest to cap, camera slightly below his chin, leaning toward us: laughing before the joke has even happened, eyes squeezed small with joy, mouth wide open, shoulders up. Low in FRONT his bare right hand slides a pair of pliers into his breast pocket, fingers closed around the red handles, the pocket still open. Plain dark hangar wall behind.
MOVES: his head; the hand with the pliers, as one piece; his shoulders.'''),
 (T2, 'Gilang, tawa membeku\nkembar dengan panel 1', '''THE JOKE IS OVER. The TWIN of panel 1: the same panel shape and size, the same camera, the same body, cap, hand and pliers in exactly the same place and size. The mouth is still open from the laugh, but the eyes are now wide open, pupils tiny, eyebrows pushed up in the middle, all colour gone from the cheeks.
MOVES: his head; his shoulders.'''),
 ([(60.6, 3), (98, 3), (98, 33.8), (60.6, 36)], 'dari bawah, kertas di depan\nTogar tidak tertawa', '''READ IT AGAIN. Camera below, looking up past a sheet of paper, wide lens, tilted 8 degrees. FRONT, large: TOGAR's two big bare hands hold one torn sheet of paper by its lower corners, thumbs in front, both forearms complete; only the blank back of the paper faces us. ABOVE it his broad pale face, eyebrows up in the middle, lips parted, hardly able to say it. Plain dark roof behind.
MOVES: the paper with both hands, as one piece, over his smooth uniform; his head.'''),
 (B[0], 'dari dalam kokpit, di belakang Raka\ndua teman mengecil di bawah', '''HE IS IN IT. Camera inside the cockpit behind RAKA's seat, wide lens. FRONT: the back of his white helmet with the red band and his red scarf; his bare right hand raised beside it in a cheerful two-finger wave, whole hand and forearm. Through the smooth clear glass, far below on the plain hangar floor, two tiny figures: GILANG and TOGAR staring up at him. Nothing of the aircraft's outside is visible.
MOVES: the hand with forearm, as one piece; the helmet; the two tiny figures, together.'''),
 (B[1], 'PANEL TERBESAR. dari semburan mesin\nGilang mengejar dan berteriak', '''TOO LATE. The biggest panel. Camera in the hot air of the engine blast, looking BACK, extreme wide lens, tilted 12 degrees. GILANG sprints straight toward us, one arm stretched out to us with an open hand, enormous in FRONT, whole arm to the shoulder; mouth screaming, eyes full of tears; his cap has just flown off and hangs in the air behind him. LEFT and RIGHT border: only a glowing orange haze of the exhaust, no aircraft. BACK: the huge open hangar door as one plain shape of black storm sky. BREAKOUT: the fingertips cross the LOWER border.
MOVES: GILANG, complete; his stretched arm; the flying cap; the orange haze.'''),
 (C[0], 'barisan depan, tepuk tangan berhenti\nGilang menunduk', '''THE CLAPPING STOPS. Parade ground, morning. Camera at chest height along the front row. FRONT: three pairs of bare hands frozen in the middle of clapping, palms a hand's width apart, each pair with both forearms complete. BEHIND them, sharp in the gap, GILANG with his head bowed low, eyes closed. Plain amber sky.
MOVES: each pair of hands, over smooth uniforms and sky; GILANG's head.'''),
 (C[1], 'Mayor Wulan dari bawah\nair mata yang tidak jatuh', '''SHE DOES NOT BLINK. Close-up of MAYOR WULAN from slightly below, at attention in dress uniform, looking straight ahead past us, jaw tight. Her eyes are brim-full of tears that do not fall. Plain amber sky behind.
MOVES: the light in her wet eyes; her chin and throat; one loose strand of hair.'''),
 (C[2], 'tribun dari bawah\nMarsekal berdiri sendirian', '''THAT IS ENOUGH. Camera low at the foot of the grandstand, wide lens, tilted 9 degrees. Between rows of seated officers, dark and simple, one man has risen: the MARSHAL, upright, chin raised, one hand on the cane planted in front of him, sun behind his cap, his face half in shadow, mouth just open. Plain amber sky behind his head and shoulders.
MOVES: the MARSHAL with his cane, as one piece; the seated officers in front of him, as one dark row.'''),
]
# ---------- 3. "hujan": landasan, dua orang yang sama besar ----------
a1, b1 = garis(3, 3), garis(29, 26); a2, b2 = garis(32, 29), garis(64, 61); a3, b3 = garis(67, 64), garis(97, 97)
A, B, C = baris(a1, b1, [(36, 40), (66, 62)]), baris(a2, b2, [(46, 50), (74, 71)]), baris(a3, b3, [(35, 31), (73, 76)])
C = [C[0], C[1], bulat(87.2, 81, 9.4)]
HUJAN = [
 (A[0], 'dari genangan, dekat tanah\ndua pasang lampu dan asap', '''TWO CAME BACK. Camera lying on the wet runway, a puddle in FRONT. Heavy slanted rain, almost dark. Two pairs of landing lights come toward us side by side, very low, blurred by rain; thick black smoke drags behind them. The aircraft themselves are swallowed by rain and glare: no wings, no tails, no recognisable shape. Their light lies as long trembling strips on the smooth wet ground.
MOVES: each pair of lights; each cloud of smoke, over plain dark sky; the reflections.'''),
 (A[1], 'dari tanah\nlutut Raka menyerah', '''HIS KNEES GIVE IN. Camera in a puddle, wide lens, tilted 12 degrees. RAKA, soaked, soot on his cheeks, red scarf half undone and hanging, is just falling to his knees toward us: one knee already in the water, the other leg bending under him, both complete, one open hand reaching for the ground. Water bursts up in clean separate drops. Plain rain-dark sky.
MOVES: RAKA, complete; the hanging scarf; the splash.'''),
 (A[2], 'Bayu berlari ke arah kita\nair meledak', '''RUNNING. Camera on the ground, wide lens. BAYU runs straight toward us through the rain, one boot huge in FRONT just above the water, the other leg behind him, both legs complete to the hip, arms pumping, ear flaps flying, mouth open calling. Plain rain-dark sky behind him.
MOVES: BAYU, complete; the two ear flaps; the splash under his boot.'''),
 (B[0], 'PANEL TERBESAR. sejajar mata\ndua siluet sama besar, kilat', '''THE SAME SIZE. The biggest panel, and the only level shot of the page. Lightning turns the whole sky into one plain pale violet-white surface. In front of it two pure black silhouettes kneel face to face in the water, exactly the same size: LEFT one with messy hair and a hanging scarf, head bowed; RIGHT one with cap and goggles. A clear gap of light between them. Their reflections lie in the smooth black water.
MOVES: each silhouette; the reflections; the rain.'''),
 (B[1], 'dari bawah wajah tertunduk\nair menetes dari hidung', '''BECAUSE OF ME. Close-up from the puddle straight up into RAKA's bowed face. Wet hair hangs down toward us, rain runs off his nose and chin, soot, eyes red and lowered, mouth twisted by the words. Plain dark sky.
MOVES: his head; three hanging strands of hair; the drops.'''),
 (B[2], 'tegak lurus ke genangan\nsyal, dan tangan Bayu', '''IN THE WATER. Camera straight above a puddle. In the dark smooth water RAKA's reflected face, broken by rings of rain. Across it floats the red scarf, complete, in one long loose curve. From the TOP border comes BAYU's bare hand with forearm; thumb and fingers are one finger's width from the end of the scarf.
MOVES: the scarf, over the smooth water; the hand with forearm, as one piece; the rings.'''),
 (C[0], 'dari samping, dekat\nsyal dikalungkan, miring', '''CROOKED AND MESSY. Close two-shot from slightly below, tilted 7 degrees. RIGHT: BAYU, leaning in, lays the dripping red scarf around RAKA's neck with both bare hands, forearms complete, fingers closed around the two ends; mouth busy and gentle, as if dressing a child. LEFT: RAKA, stunned, lips parted, looking at him for the first time. Plain rain-dark sky between and behind them.
MOVES: BAYU's two hands with the scarf ends, as one piece; each head; water running from the scarf.'''),
 (C[1], 'dari tanah, ke atas\ntangan Bayu terulur', '''COME INSIDE. Camera at RAKA's eyes, looking up from the ground, extreme foreshortening. FRONT, gigantic: BAYU's open bare right hand reaches down to us, palm up, whole hand and forearm, rain bouncing off the fingers. ABOVE it, much smaller: BAYU standing, bent toward us, a small tired smile. Plain rain-dark sky.
MOVES: the arm with hand, as one piece from the shoulder; BAYU's head; the rain.'''),
 (C[2], 'dua tangan\nhampir saling menggenggam', '''HE TAKES IT. Round panel, extreme close-up against plain darkness. Two wet bare right hands meet: BAYU's from the upper right, RAKA's with a violet dress cuff from the lower left, both with wrist and forearm up to the border, thumbs open, one finger's width before they close around each other.
MOVES: each hand with forearm, as one piece.'''),
]
# ---------- 4. "mimbar": pidato ----------
a1, b1 = garis(3, 3), garis(34, 30); a2, b2 = garis(37, 33), garis(67, 63); a3, b3 = garis(70, 66), garis(97, 97)
A, B, C = baris(a1, b1, [(57, 62)]), baris(a2, b2, [(32, 28), (72, 75)]), baris(a3, b3, [(32, 36), (66, 62)])
B = [B[0], B[1], bulat(86.8, 48.6, 9.6)]
MIMBAR = [
 (A[0], 'PANEL TERBESAR. dari tinggi, simetris\nbarisan, tribun, mimbar', '''GRADUATION. The biggest panel. Camera high above, wide lens: the whole parade ground, perfectly symmetrical. Dead straight rows of cadets, seen as small calm shapes with even gaps; the wooden podium with one tiny figure in a red scarf in the exact centre; the full grandstand behind it; four tall flagpoles, two on each side, each flag complete against the plain amber sky. Smooth empty ground around the rows.
MOVES: each of the four flags; the tiny figure on the podium; light and one huge shadow will later travel over the smooth ground.'''),
 (A[1], 'baris paling belakang\nBayu dan Sekar', '''THE LAST ROW. Camera at chest height, slightly from below. BAYU stands at attention in uniform and his old cap, chin tucked in, mouth small. Beside him SEKAR in a violet dress uniform buttoned one button wrong, so that the collar sits crooked, hair forced into a knot that is already coming loose; she squints at him from the side, worried. A clear gap between the two. Plain amber sky.
MOVES: SEKAR's head; BAYU's head with flaps; one loose lock of her hair.'''),
 (B[0], 'dari kaki mimbar\nsurat kelulusan diangkat', '''MY NAME IS ON IT. Camera at the foot of the podium looking up, extreme wide lens, tilted 10 degrees. RAKA holds up a large certificate for everyone to see, his bare right hand closed around its lower edge, whole arm stretched; only its blank back faces us, the sun glows through the paper. His face below it is not proud: eyebrows drawn together, lips open. On his chest a golden graduate's ribbon. Plain amber sky.
MOVES: the arm with the certificate, as one piece from the shoulder; his head; the ribbon.'''),
 (B[1], 'sangat dekat, dari balik mikrofon\ntangan di atas pidato yang dilipat', '''THE TRUTH. Camera on the podium just behind the microphone, wide lens. FRONT: one round old microphone at the left, and RAKA's bare left hand lying flat on his folded speech, fingers spread, trembling, forearm complete; no readable text. ABOVE: his face close, leaning toward us, honest and frightened, eyes wet, mouth open in the middle of a sentence, the tight collar pressing into his neck. Plain amber sky.
MOVES: his head with shoulders; the hand with forearm, as one piece, over the plain paper; the paper.'''),
 (B[2], 'pandangan Raka\ntopi tua di antara ratusan kepala', '''THERE HE IS. Round panel. RAKA's view across hundreds of heads, long lens: rows of dark hair and shoulders, all blurred into one calm surface; far away in the last row, tiny and perfectly sharp, one old leather cap and two glints of goggles.
MOVES: the small sharp figure; the blurred rows in front of it, as two separate bands; the two glints.'''),
 (C[0], 'dari bawah, kerah terbuka\nRaka menghadap ayahnya', '''NOT THIS TIME. Close-up of RAKA from below, turned to the RIGHT, collar open at last, scarf loose and blowing, chin up, lips trembling, eyes full, shaking and not looking down. Morning wind in his hair. Plain amber sky.
MOVES: his head; both sides of the open collar; the free end of the scarf; three strands of hair.'''),
 (C[1], 'dari atas mimbar\npita tertinggal, barisan membelah', '''HE WALKS. Camera on the podium. FRONT, large and complete: the golden ribbon with its small medal lies alone on the smooth wood beside the edge. BACK, below: RAKA from behind with his red scarf walks away down the middle; to his left and to his right the rows of cadets have stepped aside, two solid blocks with one wide empty lane of plain ground between them.
MOVES: RAKA, complete, on the plain lane; the left block; the right block; the end of the ribbon.'''),
 (C[2], 'setinggi tanah\ndua pasang sepatu bot', '''THE BOOTS. Camera on the ground, wide lens. RIGHT: BAYU's two old scuffed brown boots, side by side, trouser legs up to the knee. LEFT: RAKA's two tall polished boots, trouser legs up to the knee, stopping in front of them, the front boot one finger's width above the ground, about to be set down. Smooth plain ground with long violet shadows.
MOVES: RAKA's front leg with boot, as one piece from the knee; his other leg; the shadows.'''),
]
# ---------- 5. "hormat": hormat, lalu langit ----------
a1, b1 = garis(3, 3), garis(33, 30); a2, b2 = garis(36, 33), garis(67, 63); a3, b3 = garis(70, 66), garis(97, 97)
A, B, C = baris(a1, b1, [(37, 33), (70, 74)]), baris(a2, b2, [(63, 59)]), baris(a3, b3, [(28, 32), (75, 71)])
C = [C[0], C[1], bulat(87.6, 82.4, 9.2)]
HORMAT = [
 (A[0], 'sejajar mata\nRaka memberi hormat, berteriak', '''SALUTE. At eye level, close. RAKA stands straight, his bare right hand at his temple in a perfect salute, whole arm from shoulder to fingertips, elbow high; mouth wide open in a shout, eyes wet and proud, collar open, scarf loose. Plain amber sky.
MOVES: the saluting arm, as one piece from the shoulder; his head; the scarf.'''),
 (A[1], 'tiga orang, satu di belakang yang lain\nTogar, Gilang, Wulan', '''ONE AFTER THE OTHER. Three people staggered in depth, camera slightly below: TOGAR large in FRONT at the left, GILANG in the middle, MAYOR WULAN at the right, with clear gaps of plain sky between them. Each salutes with the right hand, whole arm visible. TOGAR firm, chin trembling; GILANG crying openly, nose running; WULAN with a tight jaw and shining eyes.
MOVES: each person separately; each saluting arm, as one piece from the shoulder.'''),
 (A[2], 'Sekar tertawa, pipi basah\nmenyikut Bayu', '''HER ELBOW. Close two-shot, tilted 9 degrees. SEKAR laughs with wet cheeks, glasses crooked, and pushes her elbow into BAYU's side; the bent arm complete. BAYU, shoulders pulled up, mouth open, does not know where to look. Plain amber sky.
MOVES: SEKAR's head; her bent arm, as one piece from the shoulder; BAYU's head and shoulders.'''),
 (B[0], 'PANEL TERBESAR. dari balik topi tua\nseluruh lapangan memberi hormat', '''WHAT HE SEES. The biggest panel. Camera close behind BAYU's old cap, which fills the lower middle in FRONT, dark, the two ear flaps hanging. BEFORE him the whole field: hundreds of cadets turned toward him, rank behind rank, every one saluting, mouths open in one shout, drawn as calm repeating shapes in three clear depth bands. Low morning sun, long shadows, plain amber sky with two flags.
MOVES: BAYU's cap with head; the front band, the middle band and the far band of cadets, each as one piece; the two flags.'''),
 (B[1], 'potret pahlawan, sejajar mata\ntangan Bayu naik ke topi', '''SLOWLY, HE ANSWERS. Hero portrait of BAYU at eye level. His bare right hand rises to his cap, whole arm from shoulder to fingertips; the fingertips are one finger's width from the rim. The bright field is reflected in both goggle lenses. Mouth pressed together and trembling, one tear running out under the goggles. Plain amber sky.
MOVES: the arm with hand, as one piece from the shoulder; his head; the reflections; the ear flaps.'''),
 (C[0], 'senyum yang memudar\nmata bergeser ke atas', '''HIS SMILE FADES. Close-up of RAKA from the front. The mouth still remembers the smile, the eyes do not: they slide up, past us, over our shoulder, pupils small. The light on his face has gone dull. Scarf hanging still. Leave a band of plain skin between eyebrows and eyes. Plain dull amber sky.
MOVES: his head; both pupils inside clean white eyes; the eyebrows.'''),
 (C[1], 'dari dada, ke atas\nsemua wajah mendongak', '''EVERYBODY LOOKS UP. Camera at chest height, wide lens, tilted 5 degrees. A sea of faces in three depth bands, cadets, officers, mothers, all tilted upward, mouths half open, silent, dull light. At the left a flag hangs limp on its pole, complete. What they see is NEVER shown: no object, no edge, no shadow in the sky.
MOVES: each of the three bands of people, as one piece; the limp flag.'''),
 (C[2], 'tangan Sekar di lengan Bayu\nberbisik', '''THAT IS NO CLOUD. Round panel, very close. SEKAR's hand grips BAYU's sleeve, fingers complete, her whispering mouth near his ear flap, eyes turned up behind the glasses. BAYU's face tilted upward, lips parted, both goggle lenses completely dark. Plain dull sky.
MOVES: SEKAR's head; the hand on the sleeve; BAYU's head.'''),
]
MISI = 'misi 1.5 "Ujian Akhir"'; UL = 'panelnya menjadi kotak-kotak rata, tangan atau kaki salah atau tidak tersambung ke badannya, '
HAL = {
 'cermin': dict(misi=MISI, judul='Kerah yang terlalu sempit', gerak=True, acuan=[RK, MR, BY + ' Hanya untuk topi dan kacamatanya di panel 7.', GY], fakta=[F_RK, F_MR, "THE DRESSING ROOM: dark smooth wood, one tall mirror, cold morning light. No text."], panel=CERMIN,
  suasana='Panels 1 to 6: a cold elegant room in the morning; a son who wants to be seen. Panels 7 and 8: two silent pictures at night after the rain, nobody there.', ulang=UL + 'panel 4 dan 5 tidak kembar, atau kancing kerahnya tidak terlihat.'),
 'hanggar': dict(misi=MISI, judul='Lelucon yang salah pesawat', gerak=True, acuan=[GL, TG, RK + ' Di sini memakai helm.', WM, 'manga/fase-2/2.1-tengah/halaman-berangkat.png : hanya helm RAKA. Tempat dan jetnya tidak dipakai.', GY], fakta=['GILANG and TOGAR: exactly their sheets, violet work uniforms in panels 1 to 5, bare hands.', 'NO AIRCRAFT SHAPE: the aircraft is never shown from outside, not even as a silhouette. Only the inside of the cockpit glass and the glow of the exhaust.', 'MAYOR WULAN and THE MARSHAL: exactly their sheets, dress uniform.', F_LP + ' Only panels 6 to 8.'], panel=HANGGAR,
  suasana='Panels 1 to 5: a busy dark hangar before a storm; a joke that turns into horror in one second. Panels 6 to 8: the next morning on the parade ground, a silence nobody dares to break.', ulang=UL + 'panel 1 dan 2 tidak kembar, atau bentuk pesawatnya terlihat.'),
 'hujan': dict(misi=MISI, judul='Dua bayangan yang sama besar', gerak=True, acuan=[RK, BY, GY], fakta=[F_BY, 'RAKA: exactly his sheet, soaked violet flight uniform, wet messy hair, soot on his cheeks, red scarf, bare hands. No scar on his face.', 'NO AIRCRAFT SHAPE: only landing lights and smoke in the rain.', 'RAIN: heavy, slanted, drawn as separate thin strokes over plain dark violet sky; smooth black puddles.'], panel=HUJAN,
  suasana='Night-dark afternoon, heavy rain, shame and relief. It begins loud and ends with two hands.', ulang=UL + 'mata Bayu terlihat, dua siluet di panel 4 tidak sama besar, atau bentuk pesawatnya terlihat.'),
 'mimbar': dict(misi=MISI, judul='Pidato yang dilipat', gerak=True, acuan=[RK, BY, SK, GY], fakta=[F_RK, F_BY, 'SEKAR: exactly her sheet, but in a violet dress uniform buttoned one button wrong, round glasses.', F_LP], panel=MIMBAR,
  suasana='A splendid clean morning in which one person tells the truth. Every panel gets quieter and more exposed, until only two pairs of boots are left.', ulang=UL + 'mata Bayu terlihat, ada tulisan yang terbaca, atau langitnya biru.'),
 'hormat': dict(misi=MISI, judul='Hormat untuk Karam, lalu langit', gerak=True, acuan=[RK, GL, TG, WL, SK, BY, GY], fakta=[F_RK + ' Here the collar is open.', F_BY, 'GILANG, TOGAR, MAYOR WULAN and SEKAR: exactly their sheets, violet dress uniforms; SEKAR buttoned one button wrong.', F_LP], panel=HORMAT,
  suasana='Panels 1 to 5: warm, loud, overwhelming, the happiest moment of the story. Panels 6 to 8: in one second the light turns dull, the wind dies and nobody breathes.', ulang=UL + 'mata Bayu terlihat, atau benda di langit yang mereka lihat ikut digambar.'),
}
if __name__ == '__main__':
    buat(D, HAL); R = 'manga/fase-1/1.5'; n = [f'GAMBAR {i}, setelah aku menulis "lanjut": {R}/halaman-{k}-prompt.txt -> {R}/halaman-{k}.png' for i, k in enumerate(HAL, 1)][1:]
    open(f'{D}/KIRIM-KE-CX.txt', 'w').write(f'''Amber Wing, misi 1.5 "Ujian Akhir": {len(HAL)} halaman manga dinamis, {sum(len(h['panel']) for h in HAL.values())} panel. Tidak ada bentuk pesawat di dalamnya, jadi tidak perlu menunggu apa pun.

BRANCH: codex/manga. Gabungkan dulu perubahan terbaru dari claude/dazzling-ritchie-0w5tpo.
Kalau push ditolak karena sesi lain sudah lebih dulu, gabungkan origin/codex/manga lalu push lagi. Jangan force push. Jangan menyentuh folder misi lain.

GAMBAR 1, kerjakan ini saja: {R}/halaman-cermin-prompt.txt -> {R}/halaman-cermin.png
Lalu BERHENTI dan tunjukkan gambarnya. Tunggu penilaianku.

Gambar berikutnya satu per satu, dan berhenti lagi sesudah tiap gambar:
{chr(10).join(n)}

ATURAN
- Satu gambar satu kali pembuatan, tanpa variasi. Aturan mengulang ada di tiap berkas.
- Baca hanya berkas ini, berkas prompt gambar yang dikerjakan, dan gambar acuannya.
''')
