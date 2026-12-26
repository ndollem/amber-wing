#!/usr/bin/env python3
"""Halaman manga misi 2.2, pembuka dan penutup: tiga halaman, 23 panel. Pakai: python3 manga/fase-2/2.2/halaman.py
Urutan panel sama dengan daftar Gambar di docs/naskah/vo/2.2.md. Baris MOVES adalah bahan yang diminta ke CX untuk gerak panelnya.
Yang ditambah lewat kode dan sengaja tidak diminta ke CX: uap napas dan kopi yang bergerak, nyala lampu yang bergoyang, dan garis fajar yang makin terang."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../../tools')
from halaman_cx import bulat, baris, buat, garis

ds = 'manga/desain/'; BY = ds + 'bayu.png : BAYU. Matanya selalu tersembunyi di balik kacamata terbang.'; RK = ds + 'raka.png : RAKA.'; SK = ds + 'sekar.png : SEKAR.'
LR = ds + 'laras-kapal.png : KAPTEN LARAS (kiri bawah) dan ANAK PEREMPUAN dengan toples (kanan bawah). Kapal di bagian atas tidak dipakai.'; AN = ds + 'laras-kapal.png : hanya ANAK PEREMPUAN dengan toples, kanan bawah. Kapten Laras dan kapalnya tidak dipakai.'
AK = 'manga/acuan/pesawat/angkut.png : PESAWAT ANGKUT, dari empat sisi.'; AL = 'manga/acuan/pesawat/alap.png : JET. Hanya roda, perut, dan loreng abunya yang terlihat di sini.'
HL = 'manga/fase-2/2.1-tengah/halaman-berangkat.png : hanya HELM GILANG di panel pertama: abu terang dengan pita merah marun. Tempat dan malamnya tidak dipakai.'
GY = 'manga/fase-1/1.5/halaman-hormat.png : GAYA GAMBAR dan energi halamannya. Tempatnya tidak dipakai.'
F_BY = 'BAYU: patched leather cap with two hanging ear flaps, big round goggles, violet flight uniform, amber band on his LEFT upper arm, bare hands without any bandage. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'
F_RK = 'RAKA: exactly his sheet, violet flight uniform, complete red scarf, bare head, bare hands. No scar on his face. He has not slept: swollen red eyelids, messy hair.'
F_SK = 'SEKAR: exactly her sheet: round glasses, high ponytail with a green tie, red screwdriver behind her ear, violet work clothes with the green-edged tool apron.'
F_LR = 'CAPTAIN LARAS: exactly her sheet: about 45, sturdy, plain dark grey-violet flight suit with rolled sleeves, black hair with one grey strand in a loose low bun held by a brown claw clip. NO batik, no shawl, no cap.'
F_AN = 'THE GIRL: exactly her sheet: about 6, two short black braids, dusty pink dress, too big grey cardigan, sandals, a round glass jar with a cork lid; in the clear water one small silver fish.'
F_FJ = 'BEFORE DAWN: cold, still almost night. Smooth dark brown-violet sky without stars, thin mist near the ground, warm small lights of oil lamps. Warm light always comes from below or from the side. Never a blue sky, never a green plant.'
F_SG = 'NOON BY THE SEA: a wide field of dry pale-gold grass, a thin strip of sea far behind it, smooth warm amber sky. Trees only far away and only with crimson leaves. Never a blue sky, never green grass.'
F_KP = 'THE CUPS: two plain thick glass cups without handles, black coffee. No text on them.'

# ---------- 1. "kopi": narasi 1 sampai 3 pembuka ----------
a1, b1 = garis(3, 3), garis(35, 32); a2, b2 = garis(38, 35), garis(68, 65); a3, b3 = garis(71, 68), garis(97, 97)
A, B, C = baris(a1, b1, [(61, 57)]), baris(a2, b2, [(23.6, 25.6), (72, 68)]), baris(a3, b3, [(34, 38), (69, 65)]); B[0] = bulat(12.4, 53.6, 9.4)
KOPI = [
 (A[0], 'PANEL TERBESAR. rata dengan aspal\nlampu minyak menghilang ke kabut', '''A ROAD BECOMES A RUNWAY. The biggest panel. Camera lying on the cold asphalt of a village road, extreme wide lens. FRONT LEFT, large and complete: one old oil lamp with a glass chimney and a small flame, standing on the smooth road. From it a row of the same lamps runs in one straight line into the depth, smaller and smaller, until the mist swallows them; a second row on the right side. BACK: through the mist only the huge dark shape of a fat transport plane, two rows of warm small windows, and above it the black smooth outline of a mountain. Smooth dark road, plain dark brown-violet sky.
MOVES: the flame of the front lamp, free above its wick; the glow on the road; three long flat bands of mist, with soft free ends.'''),
 (A[1], 'dari samping, serong\nantrean yang diam', '''NOBODY PUSHES. Camera beside the queue at hip height, wide lens, tilted 7 degrees, the line of people running diagonally into the depth. FRONT: an old man with a rolled mattress on his shoulder, both hands holding it; MIDDLE: a woman with a baby in a cloth and a big bag; BACK: a boy carrying a bamboo cage with one hen. Clear gaps of dark mist between the three. Tired, patient faces lit from below by a lamp, small clouds of breath in front of their mouths. All of them look forward, nobody at us.
MOVES: each of the three people, separately; the hen in the cage; each small cloud of breath, free over plain dark.'''),
 (B[0], 'dekat, dari atas\ntoples dalam pelukan', '''THE FISH. Round panel. Close-up from slightly above. THE GIRL's two small hands and forearms in the grey sleeves close completely around the round glass jar; in the clear water one small silver fish in the middle, seen from the side, with plain water all around it. Of the girl we see only chin, one braid and the pink dress. The warm lamp makes one clean highlight on the glass.
MOVES: the fish, over plain water; the jar with both hands, as one piece; the braid.'''),
 (B[1], 'helm Gilang besar di depan\nRaka di belakangnya', '''THE HELMET BESIDE HIM. Camera low and very close to the helmet, wide lens, tilted 6 degrees. FRONT RIGHT, huge and complete: GILANG's spare helmet, light grey with a maroon band, visor up, empty, standing on the big black tyre of a jet. BEHIND it, to the LEFT, smaller but clear: RAKA sits on the same tyre, bent forward, elbows on his knees, a glass cup in both hands, staring into it with swollen eyes, lips pressed together. An empty place between him and the helmet. Above them only the smooth grey belly of the jet, dark.
MOVES: RAKA's head; his shoulders with both arms and the cup, as one piece; the red scarf end; the helmet.'''),
 (B[2], 'rata dengan tanah\nBayu memilih duduk di aspal', '''HE CHOOSES THE GROUND. Camera flat on the asphalt, wide lens. BAYU is just letting himself down onto the bare road: one hand flat on the ground behind him, whole arm, knees bent, both legs complete, a steaming glass cup held level in the other hand. His face is turned up to the left toward the helmet we no longer see: mouth small and careful. At the left border in FRONT, dark, the round edge of the big tyre. Plain dark mist behind him.
MOVES: BAYU, complete; his head with cap; the two ear flaps; the arm with the cup, as one piece.'''),
 (C[0], 'sangat dekat, sejajar bibir gelas\nuap terakhir', '''COLD. Extreme close-up straight at the rim of RAKA's glass cup, between his two hands, fingers complete and closed around the glass. The black coffee lies perfectly still, like a dark mirror; in it, small, the reflection of his lowered face. One last thin thread of steam rises and tears off. Plain dark behind.
MOVES: the thread of steam, with a free end over plain dark; the reflection in the coffee; both hands with the cup, as one piece.'''),
 (C[1], 'dekat, dari atas\ndua gelas bertukar tangan', '''THE SWAP. Close-up from above, tilted 9 degrees. Two hands meet over plain dark ground: from the LEFT BAYU's bare right hand with violet sleeve holds out a full steaming glass cup, thumb and fingers closed around it; from the RIGHT RAKA's bare hand is about to take it, open, one finger's width away from the glass. Lower, BAYU's other hand already carries away the cold cup, which does not steam. All hands with wrist and forearm up to the border.
MOVES: BAYU's hand with the hot cup, as one piece; RAKA's open hand; BAYU's other hand with the cold cup, as one piece; the steam.'''),
 (C[2], 'dari bawah, dekat\nRaka mengangguk supaya tak bicara', '''SO HE NEED NOT SPEAK. Close-up of RAKA from below, tilted 8 degrees. Head lowered in the middle of a quick nod, shoulders pulled up to his ears, eyes squeezed shut with wet lashes, lips pressed together so hard that the chin wrinkles. Both hands hold the steaming cup against his chest, fingers complete. The steam runs past his face. Plain dark behind.
MOVES: his head; his shoulders; both hands with the cup, as one piece; the steam.'''),
]
# ---------- 2. "berangkat": narasi 4 dan 5 pembuka, lalu 1 penutup ----------
a1, b1 = garis(3, 3), garis(33, 30); a2, b2 = garis(36, 33), garis(69, 66); a3, b3 = garis(72, 69), garis(97, 97)
A, B, C = baris(a1, b1, [(24.6, 22.6), (66, 70)]), baris(a2, b2, [(60, 56)]), baris(a3, b3, [(29, 26), (66, 69)]); A[0] = bulat(11.8, 18.4, 9.2)
LARAS = [
 (A[0], 'kunci inggris jatuh ke kamera\ndari bawah tangga', '''CLANG. Round panel. Camera on the asphalt under the open cargo door of the transport plane, looking straight up, extreme wide lens, tilted 12 degrees. A heavy steel wrench falls directly toward us, huge and complete, turning. Far above it, small, SEKAR's startled face and one open hand, stretched after it, leaning out of the bright warm doorway. Dark olive smooth hull around the door.
MOVES: the wrench, complete, over plain dark; SEKAR's head with the arm, as one piece.'''),
 (A[1], 'dari bawah tangga\nSekar menyeret kotak besar', '''BIGGER THAN SHE IS. Camera at the foot of a short metal ladder, wide lens, looking up, tilted 9 degrees. SEKAR comes down backwards and drags a dented steel toolbox, bigger than her own body, with both hands on its handle, arms complete and stretched, one foot on a step, one in the air. She looks at us over her shoulder: out of breath, hair full of pale sawdust, glasses crooked, mouth open in the middle of a scolding, not to be stopped. Behind her the warm light of the cabin as one plain bright surface.
MOVES: SEKAR, complete; the toolbox with both hands; her ponytail; some flakes of sawdust.'''),
 (A[2], 'dekat, dari atas\ntangan Laras di kepala-kepala', '''ONE HUNDRED TWELVE. Camera high over the queue at the plane's door, close, looking down along the row. CAPTAIN LARAS's bare hand and forearm with rolled sleeve reach in from the upper right; her flat palm is one finger's width above the hair of a small boy who squints up at it, half afraid, half pleased. Before him an old woman in a headscarf, already counted; behind him THE GIRL with her two braids and the jar. Clear gaps of dark between the three heads.
MOVES: LARAS's hand with forearm, as one piece; each of the three heads, separately.'''),
 (B[0], 'PANEL TERBESAR. dari bawah pintu\nLaras dan kabin yang terang', '''MOTHER HEN. The biggest and warmest panel. Camera on the ground in front of the open side door of the transport plane, looking up, wide lens. CAPTAIN LARAS stands in the door, one hand on the frame, whole arm, the other hand still flat in the air at child height because she must not lose count. She has just turned her face down to us: one eyebrow up, amused and worried at the same time, mouth open in the middle of a sentence. Behind her the cabin as one plain bright golden surface with a few dark heads of seated passengers at the bottom. LEFT: olive hull with one red band. In the lower left corner in FRONT, dark, seen from behind: RAKA's hair and scarf and BAYU's cap, looking up to her.
MOVES: LARAS's head; her counting hand with forearm, as one piece; her body; the two dark heads in FRONT, separately.'''),
 (B[1], 'sangat lebar, jauh, tenang\ngaris fajar di tepi kawah', '''THE FIRST LINE OF LIGHT. Very wide, far and calm. The black smooth outline of a volcano's crater rim, long and low, with a thin plume of steam on one side; exactly along the rim runs one thin glowing orange line, above it plain dark brown-violet sky. In FRONT, tiny, three fat transport planes and a handful of lamp points in the mist.
MOVES: the glowing line along the rim; the plume of steam, with a free end; two flat bands of mist.'''),
 (C[0], 'rata dengan rumput\ntelapak tua menyentuh tanah', '''GROUND. A jump in time: noon by the sea. Camera flat in dry pale-gold grass, extreme close-up. An old wrinkled hand with a plain ring is about to touch the ground, palm down, fingers spread, one finger's width above short dry grass, whole hand and wrist in a worn sleeve. Behind it, blurred and plain, the knees of someone kneeling. Bright warm light.
MOVES: the hand with wrist, as one piece; the blades of grass in FRONT, separately.'''),
 (C[1], 'setinggi mata anak\nBayu bersandar di roda', '''SHE FINDS HIM. Camera at the eye height of a six-year-old, over THE GIRL's shoulder: her two braids and one ear in FRONT at the right, blurred and dark. BEFORE her BAYU sits in the grass leaning against the big black wheel of his jet, legs stretched, arms hanging over his knees, both hands complete, chin on his chest, mouth tired. He has not noticed her yet. Above him only the smooth grey belly of the jet with camouflage. Plain amber sky at the side.
MOVES: THE GIRL's head with braids; BAYU's head with cap; the two ear flaps; his body.'''),
 (C[2], 'sangat dekat, kacamata Bayu\nwajah anak itu, dua kali', '''TWO OF HER. Extreme close-up of BAYU's two big round goggle lenses, straight from the front; worn brass rims, leather, the bridge of his nose, a little sweat on smooth skin. In EACH lens the same small bent reflection: THE GIRL with her two braids, leaning close, serious and curious, jar in her arms, warm sky behind her. The lenses show only these reflections: his eyes are NOT visible.
MOVES: the reflection of the girl in each lens, each complete with plain sky around it.'''),
]
# ---------- 3. "ikan": narasi 2 dan 3 penutup ----------
a1, b1 = garis(3, 3), garis(46, 43); a2, b2 = garis(49, 46), garis(71, 68); a3, b3 = garis(74, 71), garis(97, 97)
A, B, C = baris(a1, b1, [(69, 63)]), baris(a2, b2, [(48, 52)]), baris(a3, b3, [(31, 28), (62, 65)]); A[1] = bulat(83.6, 23.2, 13)
IKAN = [
 (A[0], 'PANEL TERBESAR. toples ke arah kamera\nBayu melengkung di balik kaca', '''HE HIDES TOO WHEN HE IS SCARED. The biggest panel. The round glass jar is pushed straight toward us, enormous, held by THE GIRL's two small hands from left and right, fingers complete. In FRONT in the clear water the small silver fish, large and sharp, half hidden behind one little brown stone. Through glass and water, on the other side of the jar, BAYU's face with cap and goggles, big, bent and stretched by the round glass, head tilted, mouth slightly open in surprise. Outside the jar: dry pale-gold grass and plain amber sky.
MOVES: the fish, over plain water; BAYU's bent face behind the glass, as one piece; the jar with both hands, as one piece; three small bubbles.'''),
 (A[1], 'sangat dekat, dari samping\nsatu jari mengetuk kaca', '''TAP. Round panel. Extreme close-up from the side. From the RIGHT BAYU's bare hand, whole hand and forearm with violet sleeve; the stretched index finger is one finger's width in front of the glass of the jar. LEFT, inside the clear water, the silver fish has turned and comes toward the fingertip, nose first. One clean highlight on the round glass. Plain amber sky behind.
MOVES: the hand with forearm, as one piece; the fish, over plain water; one ring of ripples on the surface.'''),
 (B[0], 'dekat, dari bawah dagu\nBayu tertawa', '''HE LAUGHS. Close-up of BAYU from slightly below, tilted 10 degrees. It has taken him by surprise: mouth open in a real, short, crooked laugh, higher on one side, teeth visible, chin up, shoulders jumping, ear flaps swinging. Both goggle lenses are full of warm sky; his eyes are NOT visible. A little dirt on his cheek. Plain amber sky.
MOVES: his head with cap; his lower jaw, so leave smooth skin around the mouth; the two ear flaps; his shoulders.'''),
 (B[1], 'Raka dan Sekar di depan, gelap\ntawa itu jauh di belakang', '''TWO WHO DO NOT LAUGH. Camera close in front of them, wide lens, tilted 6 degrees. FRONT, large, in the violet shadow of a wing we do not see: LEFT RAKA, RIGHT SEKAR, heads close together, turned to each other, backs to the scene behind. RAKA looks sideways over his shoulder, eyes narrow, jaw tight. SEKAR looks down, eyebrows drawn together, glasses slipping, sawdust still in her hair. A clear gap between the two heads; exactly in this gap, far away, tiny and bright in the sun: BAYU and THE GIRL with the jar.
MOVES: RAKA's head; SEKAR's head; the tiny bright pair, together.'''),
 (C[0], 'tepat dari atas\nsemua garis bertemu di satu titik', '''ALL OF THEM MEET. Camera straight above. SEKAR's two bare hands, dirty with oil, whole hands and forearms, hold a creased sheet of paper flat, thumbs in front. On the pale paper only pencil lines: more than twenty thin arrows from every side, curved and straight, and all of them end in ONE small dark point a little right of the centre. No letters, no numbers, no map, no face. Plain dark violet shadow around the paper.
MOVES: the paper with both hands, as one piece; the single point, which will be marked later, so keep plain paper close around it.'''),
 (C[1], 'sangat dekat, sepatu Sekar\nkertas dilipat kecil', '''INTO HER SHOE. Extreme close-up at ground height, tilted 8 degrees. SEKAR's bare hand, whole hand and wrist, pushes a paper, folded very small, into the side of her high dark canvas shoe; the paper is still half visible between two fingers, the shoe collar stands open. Trouser leg rolled up, a green stripe on the shoe, dry grass. Plain violet shadow behind.
MOVES: the hand with the folded paper, as one piece; the shoe; two blades of grass in FRONT.'''),
 (C[2], 'sangat jauh, dari belakang rumput\nBayu masih tertawa, sendirian di cahaya', '''WHY ONLY HIM. The last picture, far and quiet. Camera hidden low behind tall dry grass, which stands dark and blurred in FRONT along the lower border. Far away in the bright field, small and complete: BAYU sitting at the wheel, still laughing, bent over the jar with THE GIRL. A wide empty space of plain grass and plain amber sky around them. It looks peaceful, and as if somebody were watching him.
MOVES: BAYU; THE GIRL with the jar; the dark blades of grass in FRONT, in two separate groups.'''),
]
MISI = 'misi 2.2 "Jembatan Udara"'; UL = 'panelnya menjadi kotak-kotak rata, tangan atau kaki salah atau tidak tersambung ke badannya, mata Bayu terlihat, '
HAL = {
 'kopi': dict(misi=MISI, judul='Kopi yang dingin', gerak=True, acuan=[RK, BY, AN, HL, AL, AK, GY], fakta=[F_FJ, F_RK, F_BY, F_AN, F_KP, "GILANG'S SPARE HELMET: light grey with a maroon band, clean, empty, visor up. GILANG himself is not in the picture."], panel=KOPI,
  suasana='A cold quiet hour before dawn, the morning after the capital. People are gentle with each other because nobody has the strength for more. Small warm lights in much darkness.', ulang=UL + 'helm Gilang tidak ada, atau langitnya biru.'),
 'laras': dict(misi=MISI, judul='Sarapan dulu, baru jadi pahlawan', gerak=True, acuan=[LR, SK, BY, RK, AK, AL, GY], fakta=['Panels 1 to 5 are ' + F_FJ, 'Panels 6 to 8 are ' + F_SG, F_LR, F_SK + ' Pale sawdust in her hair.', F_AN, F_BY, F_RK, 'THE TRANSPORT PLANE: exactly its sheet: fat olive-khaki body, a row of small lit windows, one red band around the body. No letters, no numbers.'], panel=LARAS,
  suasana='Panels 1 to 5: noise, warmth and stubborn humour break into the sad dark morning. Panels 6 to 8: hours later, bright, still, people who cannot believe that they have arrived.', ulang=UL + 'Kapten Laras memakai batik, atau langitnya biru.'),
 'ikan': dict(misi=MISI, judul='Ikan di dalam toples', gerak=True, acuan=[AN, BY, RK, SK, AL, GY], fakta=[F_SG, F_AN, F_BY, F_RK, F_SK + ' Pale sawdust in her hair.'], panel=IKAN,
  suasana='Panels 1 to 3: warm, playful, the first laugh in days. Panels 4 to 7: a few steps away the warmth drains out, whispers, a secret; the last picture is peaceful and uneasy at once.', ulang=UL + 'ada tulisan di kertasnya, garisnya tidak bertemu di satu titik, atau langitnya biru.'),
}
if __name__ == '__main__':
    buat(D, HAL); R = 'manga/fase-2/2.2'; k = list(HAL); n = [f'GAMBAR {i}, setelah aku menulis "lanjut": {R}/halaman-{q}-prompt.txt -> {R}/halaman-{q}.png' for i, q in enumerate(k, 1)][1:]
    open(f'{D}/KIRIM-KE-CX.txt', 'w').write(f'''Amber Wing, misi 2.2 "Jembatan Udara", pembuka dan penutup: {len(HAL)} halaman manga dinamis, {sum(len(h['panel']) for h in HAL.values())} panel.

BRANCH: codex/manga. Gabungkan dulu perubahan terbaru dari claude/dazzling-ritchie-0w5tpo.
Kalau push ditolak karena sesi lain sudah lebih dulu, gabungkan origin/codex/manga lalu push lagi. Jangan force push. Jangan menyentuh folder misi lain.

GAMBAR 1, kerjakan ini saja: {R}/halaman-{k[0]}-prompt.txt -> {R}/halaman-{k[0]}.png
Lalu BERHENTI dan tunjukkan gambarnya. Tunggu penilaianku.

Gambar berikutnya satu per satu, dan berhenti lagi sesudah tiap gambar:
{chr(10).join(n)}

ATURAN
- Jangan buang token untuk membuat gambar yang sudah ada sumber atau acuannya. Semua tokoh, helm, dan pesawat sudah punya acuan: pakai, jangan dibuat ulang.
- Satu gambar satu kali pembuatan, tanpa variasi. Aturan mengulang ada di tiap berkas.
- Baca hanya berkas ini, berkas prompt gambar yang dikerjakan, dan gambar acuannya.
''')
