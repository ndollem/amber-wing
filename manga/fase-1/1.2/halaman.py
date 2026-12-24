#!/usr/bin/env python3
"""Halaman manga misi 1.2. Pakai: python3 manga/fase-1/1.2/halaman.py   Angka L1P1 dan seterusnya = potongan suara di VO.md."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../../tools')
from halaman_cx import bulat, baris, buat, garis

ds = 'manga/desain/'; BY = ds + 'bayu.png : BAYU. Matanya selalu tersembunyi di balik kacamata terbang.'; GL = ds + 'gilang.png : GILANG.'; TG = ds + 'togar.png : TOGAR.'; RK = ds + 'raka.png : RAKA.'; WL = ds + 'wulan-marsekal.png : MAYOR WULAN, separuh kiri. Marsekal tidak dipakai.'
GY = 'manga/fase-1/1.1/lembar-2.png : GAYA GAMBAR dan energi halamannya.'; FT = 'manga/fase-1/1.1/lembar-1.png : hanya foto lama di panel pertama. Fotonya harus sama.'
F_BY = 'BAYU: patched leather cap, big round goggles, violet uniform of his sheet, bare hands. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'
F_FT = 'THE PHOTO: small, old, water-stained, only the blurred shape of a small child, torn white edge.'
F_LK = "THE LOCKER ROOM: night, metal lockers, wooden benches, one row of warm yellow lamps, steam rolling in from the showers, wet towels, half a dozen cadets in undershirts and uniform trousers."
a1, b1 = garis(3, 3), garis(33, 28); a2, b2 = garis(36, 31), garis(58, 54); a3, b3 = garis(61, 57), garis(97, 97)
A, B, C = baris(a1, b1, [(25, 21), (67, 72)]), baris(a2, b2, [(31, 27), (72, 68)]), baris(a3, b3, [(73, 68)], kiri=(23, 21))
H1 = [
 (A[0], 'dari dalam rumput\nsetinggi jangkrik', '''MIDNIGHT. Camera lies in the grass outside, a cricket's eye view, wide lens, tilted 6 degrees. FRONT: huge dark crimson grass blades and one cricket. MIDDLE: a hangar door half open like a mouth, a hard slice of cold neon light falling out of it onto the ground. BACK: black night.'''),
 (A[1], 'dari lantai, ke atas dinding\ndua bayangan raksasa', '''TWO SHADOWS. Camera on the hangar floor looking up a corrugated metal wall, wide lens, tilted 10 degrees. The whole wall is a stage for two black shadows bent by the ribs of the metal: one skinny with a backwards cap brim, one enormous, whose head bends over onto the ceiling. FRONT: the lower edge of a missile rack. Above: one buzzing neon tube, half dead.'''),
 (A[2], 'sangat dekat, setinggi rak\ntangan kurus menarik misil', '''THE THEFT. Extreme close-up along the rail of the rack, camera right at the nose of a slim training missile coming at us. FRONT: the missile tip, huge. MIDDLE: skinny fingers easing it off its hooks, tense, two still on the hook. BACK: the thin shadow bent over it. No face.'''),
 (B[0], 'dari balik misil\nbayangan besar ketakutan', '''THE BIG ONE IS AFRAID. Camera low behind a stack of crates. On the wall the enormous shadow holds a missile in both arms like a baby, shoulders pulled up to the ears, head twisted toward the door. A drop of sweat flies off the shadow. FRONT: only the tip of a very big boot, toes turned inward.'''),
 (B[1], 'bayangan memanjang\nkepala terlempar ke belakang', '''THE THIN ONE LAUGHS. Camera on the floor at one end of the wall, extreme wide lens, so the shadow stretches diagonally across the whole panel like rubber: the skinny figure strides away, missile on its shoulder, head thrown back in a snort of laughter, cap brim pointing backwards. BREAKOUT: the shadow of the missile pokes out over the RIGHT border.'''),
 (B[2], 'dari dalam rak yang kosong\nbayangan sendirian', '''ALONE. Camera inside the rack looking out between the hooks. FRONT: two empty hooks, still swinging, sharp and large. BACK: on the wall the enormous shadow all alone, arms hanging, head sunk, very still, small under the big wall.'''),
 (bulat(11.5, 79, 9.3), 'saklar lampu\ncahaya terakhir', '''LIGHTS OUT. Round panel. Extreme close-up of a very large hand on an old round light switch, thumb hesitating, the last cold light on the knuckles, everything else already black.'''),
 (C[0], 'PANEL TERBESAR. dari lantai aula\npapan nilai menjulang', '''TWENTY GREEN, ONE AMBER. The biggest panel. Camera on the floor of a gigantic empty assembly hall, behind BAYU's heels, looking steeply up, extreme wide lens. BACK: a scoreboard as high as a house leans over us: a full row of twenty small green lamps, and at the very end one amber lamp, larger and warmer. MIDDLE: BAYU from behind, small, head bent back, his long shadow running toward us. Sunset light cuts through tall windows in slanted bars full of dust.'''),
 (C[1], 'dari bawah dagu Bayu\nlampu amber di dua kaca', '''HIS LAMP. Close-up from below his chin, tilted 12 degrees. The single amber lamp burns twice, once in each goggle lens, all the green lamps are only a blur at the rim. Mouth pressed thin, jaw tight, he swallows.'''),
]
a1, b1 = garis(3, 3), garis(38, 33); a2, b2 = garis(41, 36), garis(66, 62); a3, b3 = garis(69, 65), garis(97, 97)
A, B, C = baris(a1, b1, [(43, 38), (73, 78)]), baris(a2, b2, [(29, 33), (61, 56)]), baris(a3, b3, [(40, 36)])
kanan = [(62, round(a3(62), 1)), (98, 65), (98, 97), (66, 97)]; C = [baris(a3, b3, [(37, 33)])[0], kanan]
H2 = [
 (A[0], 'dari balik papan catatan Wulan\nBayu menghadang', '''HE STANDS IN HER WAY. Camera at hip height right behind MAYOR WULAN, wide lens, tilted 8 degrees. FRONT: her clipboard and dark sleeve, cut by the border, stopping abruptly, papers still swinging. MIDDLE: BAYU has stepped into her path, feet apart, fists closed at his sides, chin up, mouth open in the middle of a question, one eyebrow edge raised above the goggles. BACK: the endless hall, slanted bars of sunset light.'''),
 (A[1], 'wajah Wulan dari bawah\nmenatap lampunya, bukan Bayu', '''SHE LOOKS AT THE LAMP. Close-up from below, one half of WULAN's face green from the scoreboard, a thin amber edge on the other. Eyes fixed on something above us, not on BAYU; brow drawn together, lips just parted, the sentence not coming. For one second the strict face is worried.'''),
 (A[2], 'sangat dekat\ntangan berhenti di udara', '''ALMOST. Extreme close-up at shoulder height. FRONT: the stitched shoulder of BAYU's uniform, huge, like a landscape. ABOVE it WULAN's hand hangs in the air a finger's width away, fingers beginning to close again. Dust glitters in the gap between them.'''),
 (B[0], 'dari lantai, menghadap pintu\nWulan pergi', '''GO AND REST. Camera on the floor behind BAYU's boots. FRONT: one boot. BACK: WULAN walks out through a tall blinding doorway, a black figure with one hand deep in her pocket, head turned back over the shoulder, the hint of a smile on the lit cheek.'''),
 (B[1], 'dari dalam loker\nfoto di telapak tangan', '''WHAT HE KEEPS. Camera inside the open locker looking out, wide lens. FRONT: a hanging scarf and the locker's edge, dark. MIDDLE: BAYU bent close over his cupped palm, in it the small PHOTO catching the lamp light; his mouth is soft, almost smiling. BACK: the noisy steamy room, blurred, nobody looks at him.'''),
 (B[2], 'tegak lurus dari atas\nfoto disambar', '''SNATCHED. Camera straight above, looking down. A skinny arm shoots into the panel from the top and tears the PHOTO out of BAYU's open palm; his fingers close on nothing; his cap and shoulders jerk back. Speed lines of steam. BREAKOUT: the thin wrist and hand with the photo cross the TOP border.'''),
 (C[0], 'dari lantai, ke atas bangku\nGilang mengangkat foto ke lampu', '''HELD TO THE LIGHT. Camera on the floor beside a bench looking up, wide lens. FRONT: GILANG's bare foot and the wood of the bench. ABOVE: GILANG balancing on the bench, arm stretched high, the PHOTO glowing against the yellow lamp, one eye squeezed shut, tongue between his teeth, delighted.'''),
 (bulat(49.5, 82.5, 9.2), 'punggung foto\ntulisan "Baju, 6 tahun"', '''THE BACK OF THE PHOTO. Round panel. Extreme close-up of yellowed paper between two fingertips. In neat, slightly slanted old-fashioned handwriting it reads exactly: Baju, 6 tahun. Nothing else, no date.'''),
 (C[1], 'dari antara kepala penonton\nGilang seperti juru lelang', '''THE AUCTIONEER. Camera low in the crowd, between the dark heads and raised fists of laughing cadets in the FRONT. ABOVE them GILANG performs on the bench, mouth wide open, head tilted, one hand on his heart, the other waving the PHOTO; steam and lamp light behind him like a stage.'''),
]
a1, b1 = garis(3, 3), garis(38, 33); a2 = garis(41, 36)
A = baris(a1, b1, [(37, 42)])
H3 = [
 (A[0], 'dari dalam loker, miring\nruangan meledak tawa', '''EVERYBODY LAUGHS. Camera pushed into the crowd, wide lens, tilted 16 degrees. FRONT: a fist banging a locker door, the metal shaking, and an open laughing mouth cut by the border. MIDDLE: cadets bent double, a towel flying. BACK, small and still between them: BAYU, the only one not moving.'''),
 (A[1], 'PANEL TERBESAR. tangan ke arah kamera\nwajah kecil di belakangnya', '''GIVE IT BACK. The biggest panel. Extreme foreshortening, wide lens, camera just above and in front of BAYU: his open right palm reaches up toward us, gigantic, every line of the skin visible, the fingers trembling. BEHIND it, much smaller but sharp, his face: lips barely apart, lower lip unsteady, a hard swallow, the yellow lamp in both lenses. Around him the laughing figures have begun to freeze. BREAKOUT: two fingertips cross the TOP border.'''),
 ([(2, 41), (33.2, 39.4), (30, 66), (2, 68)], 'dari lantai, tali sepatu di depan\nRaka berhenti', '''THE LACES. Camera on the floor in front of a boot, wide lens. FRONT: RAKA's hands on the bootlaces, large, the loop half pulled and frozen. ABOVE, bent over them: RAKA's face in shadow, no scarf, wet hair, jaw set, eyes lifted under the brows toward something across the room. He speaks without raising his head.'''),
 (bulat(47.3, 53.5, 8.6), 'senyum Gilang yang goyah', '''HIS SMILE SLIPS. Round panel. GILANG's face very close, tilted: the grin still hangs on one side only, eyes darting to the other side for help, eyebrows up in the middle, a drop of sweat.'''),
 ([(66, 37.7), (98, 36), (98, 97), (60.5, 97)], 'dari lantai\nRaka berdiri, telapak terulur', '''RAKA STANDS UP. Tall panel. Camera on the wet floor looking steeply up, extreme wide lens, tilted 8 degrees. RAKA towers to the ceiling, his open palm pushed toward us in the FRONT, demanding, steady. His face far above: brows low, nostrils wide, mouth closed hard; he is angry and ashamed at once. BACK: silent cadets in the steam; TOGAR among them stares at his own feet. One drop falls from a tap.'''),
 ([(2, 71), (31.8, 69), (29, 97), (2, 97)], 'sangat dekat\ndua tangan, satu foto', '''RETURNED. Extreme close-up from below: two bare hands meet on the small PHOTO, one gives, one takes, neither lets go yet. BEHIND, out of focus between the wrists, RAKA's face turned hard away, a muscle jumping in his cheek.'''),
 ([(33.5, 68.9), (62.2, 67), (58.8, 97), (30.7, 97)], 'dari balik bahu Bayu\nRaka pergi ke dalam uap', '''TWICE. Camera behind BAYU's elbow. FRONT: his hand pressed flat over the chest pocket, the cloth creased. BACK: down the row of lockers RAKA walks away into the glowing steam, towel over the shoulder, head low. Nobody laughs now.'''),
]
MISI = 'misi 1.2 "Nilai Amber"'
HAL = {
 'gudang': dict(misi=MISI, judul='Tengah malam di hanggar, lalu papan nilai', acuan=[BY, GL + ' Hanya untuk bentuk bayangannya: kurus, topi terbalik.', TG + ' Hanya untuk bentuk bayangannya: paling besar.', GY], fakta=[F_BY, 'THE TWO THIEVES in panels 2 to 7 are seen ONLY as black shadows, hands or boots. Never a face, never a coloured figure.', 'THE MISSILES: slim harmless training missiles, light grey with one orange ring.'], panel=H1,
  suasana='Panels 1 to 7: a crime at midnight, cold neon light, black shadows, funny and tense at once. Panels 8 and 9: the next day at sunset, huge, warm and lonely.', ulang='panelnya menjadi kotak-kotak rata, wajah pencurinya terlihat, lampu ambernya lebih dari satu, mata Bayu terlihat, atau tangan salah.'),
 'aula': dict(misi=MISI, judul='Mayor Wulan, dan sebuah foto', huruf=' except the handwriting in panel 8', acuan=[WL, BY, GL, FT, GY], fakta=['MAYOR WULAN: exactly her sheet, dark violet officer\'s uniform, very tight bun, clipboard.', F_BY, 'GILANG: exactly his sheet, backwards cap, undershirt in the locker room, bare hands.', F_FT, F_LK], panel=H2,
  suasana='Panels 1 to 4: the gigantic empty assembly hall at sunset, few words, restrained feelings. Panels 5 to 9: the noisy locker room at night; a private moment is stolen.', ulang='panelnya menjadi kotak-kotak rata, tulisan di foto bukan "Baju, 6 tahun", mata Bayu terlihat, tangan salah, atau ada wajah datar.'),
 'loker': dict(misi=MISI, judul='Kembalikan', acuan=[BY, RK + ' Tanpa syal di sini.', GL, TG, FT, GY, 'manga/fase-1/1.2/halaman-aula.png : ruang loker, Gilang, dan foto yang harus sama.'], fakta=[F_BY, 'RAKA: exactly his sheet, but without the scarf, wet hair, undershirt, bare hands.', 'GILANG and TOGAR: exactly their sheets, undershirts.', F_FT, F_LK], panel=H3,
  suasana='It starts at full volume and gets quieter with every panel, until only a dripping tap is left.', ulang='panelnya menjadi kotak-kotak rata, tangan salah, mata Bayu terlihat, Raka memakai syal, atau ada wajah datar.'),
}
if __name__ == '__main__':
    buat(D, HAL); R = 'manga/fase-1/1.2'
    open(f'{D}/KIRIM-KE-CX.txt', 'w').write(f'''Amber Wing, misi 1.2 "Nilai Amber": 3 halaman manga dinamis, 25 panel.

STATUS: DISETUJUI pemilik game, 2026-12-24, termasuk lembar tokoh manga/desain/wulan-marsekal.png. Boleh dikerjakan, satu halaman saja setiap kali.

BRANCH: codex/manga. Gabungkan dulu perubahan terbaru dari claude/dazzling-ritchie-0w5tpo.
Kalau push ditolak karena sesi lain sudah lebih dulu, gabungkan origin/codex/manga lalu push lagi. Jangan force push. Jangan menyentuh manga/fase-2/.

HALAMAN 1, kerjakan ini saja: {R}/halaman-gudang-prompt.txt -> {R}/halaman-gudang.png
Lalu BERHENTI dan tunjukkan gambarnya. Tunggu penilaianku.

Halaman berikutnya, satu per satu, masing-masing hanya setelah aku menulis "lanjut", dan berhenti lagi sesudahnya:
HALAMAN 2: {R}/halaman-aula-prompt.txt -> {R}/halaman-aula.png
HALAMAN 3: {R}/halaman-loker-prompt.txt -> {R}/halaman-loker.png

ATURAN
- Satu gambar satu kali pembuatan, tanpa variasi. Aturan mengulang ada di tiap berkas.
''')
