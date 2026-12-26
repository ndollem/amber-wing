#!/usr/bin/env python3
"""Halaman manga misi 2.4, pembuka dan penutup: tiga halaman, 30 panel. Pakai: python3 manga/fase-2/2.4/halaman.py
Urutannya sama dengan daftar Gambar di docs/naskah/vo/2.4.md. Yang tidak diminta ke CX karena dibuat lewat kode: lampu hijau yang padam satu per satu,
dan lampu merah yang berubah menjadi amber (keduanya dari panel 9 dan 10 halaman pinjaman). Daftar nama dan ujung pena digabung menjadi satu panel."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/../../../tools')
from halaman_cx import bulat, baris, buat, garis, kirim

ds = 'manga/desain/'; BY = ds + 'bayu.png : BAYU. Matanya selalu tersembunyi di balik kacamata terbang.'; RK = ds + 'raka.png : RAKA.'; TG = ds + 'togar.png : TOGAR.'; SK = ds + 'sekar.png : SEKAR.'
WL = ds + 'wulan-marsekal.png : MAYOR WULAN, separuh kiri. Marsekal tidak dipakai.'
AL = 'manga/acuan/pesawat/empat-jet.png : JET. Hanya yang kedua dari kiri, milik RAKA (ujung sirip merah). Rudalnya tidak dipakai.'
DM = 'manga/acuan/damar-dari-game.png : rupa DAMAR, zat keemasan itu.'
AU = 'manga/fase-1/1.2/halaman-gudang.png : AULA dengan papan nilai (panel lebar di baris bawah): sederet lampu hijau bulat dan satu lampu amber besar di ujung kanan.'
GY = 'manga/fase-2/2.2/halaman-laras.png : GAYA GAMBAR dan energi halamannya. Tempatnya tidak dipakai.'
GM = 'manga/fase-2/2.2/halaman-kopi.png : GAYA GAMBAR, malam, dan wajah yang lelah. Tempatnya tidak dipakai.'
F_BY = 'BAYU: patched leather cap with two hanging ear flaps, big round goggles, violet flight uniform, amber band on his LEFT upper arm. His LEFT hand is wrapped in a strip of red scarf, in every panel where it is visible. His eyes are never visible; his feelings show in his mouth, chin, shoulders and hands.'
F_RK = 'RAKA: exactly his sheet, violet flight uniform, only a SHORT red scarf around his neck, messy hair, no helmet. No scar on his face.'
F_WL = 'MAYOR WULAN: exactly her sheet, uniform dusty with ash, one strand loose from her tight bun, the same brown clipboard.'
F_SK = 'SEKAR: exactly her sheet: round glasses, high ponytail with a green tie, violet work clothes with the green-edged tool apron.'
F_TG = 'TOGAR: exactly his sheet, violet uniform.'
F_AB = 'ASH AT DUSK: the academy pier in the evening, all lamps out. Smooth dull red-brown sky, soft pale ash flakes falling like snow, drawn as separate small flakes. The light is orange and comes from the shore. No fire, no flames. Never a blue sky, never green plants.'
F_DK = 'THE DECK AT NIGHT: the wide dark flight deck of a warship on the open sea, smooth deck, plain rail, near-black violet sky without stars, black smooth water. Only weak warm light. No aircraft in the picture.'
F_LC = 'THE BADGE: a small golden eagle-wing pin, the one on the chest in RAKA\'s sheet.'

def tiga(a, b, c, r1=(33, 30), r2=(63, 60)):
    a1, b1 = garis(3, 3), garis(*r1); a2, b2 = garis(r1[0] + 3, r1[1] + 3), garis(*r2); a3, b3 = garis(r2[0] + 3, r2[1] + 3), garis(97, 97); return baris(a1, b1, a), baris(a2, b2, b), baris(a3, b3, c)
A, B, C = tiga([(23, 27), (71, 67)], [(24, 21), (46, 49), (72, 69)], [(33, 29), (62, 66)]); B[1] = bulat(34.6, 47, 8.6)
ABU = [
 (A[0], 'rata dengan papan dermaga\nabu di atas sandal kecil', '''ASH. Camera flat on the smooth boards of the pier, extreme close-up. In FRONT two small children's sandals with bare feet and the striped hem of pajama trousers, dusted with pale ash, one foot half a step ahead, both complete to the shin. Three large ash flakes in the air. Behind, blurred and plain, more small legs in a row.
MOVES: the front foot with leg, as one piece from the shin; each ash flake; the blurred row.'''),
 (A[1], 'PANEL TERBESAR. dari bawah\naula, separuhnya sudah keemasan', '''THE HALL. The biggest panel. Camera low at the foot of the hill, steep wide lens, tilted 8 degrees. The tall academy hall with its wide roof towers against the plain red-brown sky. Its LEFT half is already covered by thick glowing amber that has crept up from the ground, clear like honey, with bright veins and a few sharp upper points; its RIGHT half is still dark grey-violet stone with dead windows. The edge between both runs crooked and clean through the middle. Ash flakes. In FRONT at the lower border the dark heads of small cadets in a row.
MOVES: the creeping front edge of the amber; the row of heads, as one piece; the ash.'''),
 (A[2], 'sejajar dada, bergerak ke kamera\nTogar dengan dua anak', '''ONE ON EACH ARM. Camera in front of him at chest height, wide lens, tilted 9 degrees. TOGAR pushes toward us through the crowd, a small child in pajamas on each arm, his big arms complete around them, both children complete to the feet: one clings to his collar, the other sleeps on his shoulder. TOGAR's mouth is open, telling them something cheerful, while his eyes are full of fear. Dark blurred cadets at both borders, plain sky behind.
MOVES: TOGAR with both children, as one piece; the head of the waking child; the blurred cadets left and right, each as one piece.'''),
 (B[0], 'sangat dekat, dari samping\npena mencoret nama', '''CROSSED OUT. Extreme close-up. MAYOR WULAN's bare right hand, whole hand and wrist, draws a pen through a line on a list; above it five lines already crossed out, below it four still clean. The names are only thin wavy unreadable strokes, never letters. One flake of ash on the paper.
MOVES: the hand with the pen, as one piece, over plain paper; the ash flake.'''),
 (B[1], 'panel bulat, dari balik papan catatan\nmata Wulan tidak terangkat', '''SHE DOES NOT LOOK UP. Round panel, close, camera just below the upper edge of the clipboard, which fills the lower third as one plain brown board. Above it MAYOR WULAN's eyes and forehead: lids lowered to the list, eyebrows tight; at the inner corner of one eye the shine of a tear she would never admit. Plain dull sky.
MOVES: her head; the clipboard with four fingertips on its edge, as one piece; the loose strand.'''),
 (B[2], 'dari ujung dermaga, rendah\nRaka dan Bayu berlari ke kamera', '''TWO HOURS LATE. Camera low on the pier, extreme wide lens, tilted 11 degrees. RAKA and BAYU run straight toward us, a clear gap between them, both complete: RAKA LEFT and closer, one arm pumping huge in FRONT, mouth gasping; BAYU RIGHT, ear flaps flying, his LEFT hand with the red bandage swinging forward, clearly visible. Behind them the straight empty pier and the plain red-brown sky with ash.
MOVES: RAKA, complete; BAYU, complete; the ear flaps; the ash.'''),
 (B[3], 'dari bawah lutut\nRaka membungkuk, kehabisan napas', '''THEY'RE COMING. Camera at the height of his knees looking up. RAKA bent double, both hands on his knees, arms complete, sweat and ash on his face, looking up from under his hair, mouth wide open between two breaths. Short red scarf hanging straight down. Plain sky.
MOVES: his head; his shoulders with arms, breathing; the scarf end; two drops of sweat.'''),
 (C[0], 'jam tangan besar di depan\ntiga kapal separuh terisi', '''FORTY MINUTES. Extreme wide lens. FRONT LEFT, huge: MAYOR WULAN's raised left wrist with a plain old steel wristwatch, whole hand and forearm; the dial has only strokes and two hands, no numbers. BACK, small, along the pier: three grey ferries, each with a half empty deck and one row of tiny children climbing a gangway. Smooth dark water, plain sky.
MOVES: the wrist with the watch, as one piece; each of the three ferries; the row of tiny children.'''),
 (C[1], 'sejajar mata\npapan catatan turun, wajahnya terlihat', '''SHE LOWERS THE CLIPBOARD. Portrait at eye level, close, only the horizon tilted 5 degrees. MAYOR WULAN has lowered the clipboard to her chest, both hands on it, complete. For the first time we see her whole face without the mask: tired, honest, eyes wet and steady, mouth open to say something no officer may say. Ash in her hair. Plain sky.
MOVES: her head; the clipboard with both hands, as one piece; the loose strand; the ash.'''),
 (C[2], 'bahu Raka di depan\nia sudah berbalik', '''NO ORDER NEEDED. Camera behind and beside RAKA, wide lens, tilted 8 degrees. FRONT RIGHT, large, cut by the border: RAKA's shoulder and turned head; he is already walking away toward the right, half a grin over his shoulder, eyes warm. BACK LEFT, smaller: BAYU standing on the pier, chin up, red bandage on his LEFT hand, about to follow, and MAYOR WULAN beside him.
MOVES: RAKA's head and shoulder, as one piece; BAYU; MAYOR WULAN; the short scarf end.'''),
]
A, B, C = tiga([(27, 31), (66, 62)], [(27, 24), (48, 51), (74, 71)], [(39, 35), (68, 71)], r1=(32, 29), r2=(61, 58)); B[1] = bulat(37.4, 45.6, 8.4)
TITIP = [
 (A[0], 'sangat dekat\njari Sekar dilipat menutup sesuatu', '''KEEP THIS. Extreme close-up. RAKA's two bare hands fold SEKAR's oil-stained fingers closed over something in her palm; between two fingers one tiny golden glint, not recognisable. All three hands complete with wrists, warm light from the left, plain dark behind.
MOVES: RAKA's upper hand, as one piece; SEKAR's hand with RAKA's lower hand, as one piece; the glint.'''),
 (A[1], 'dari balik sayap jet\nRaka berbicara, Sekar menggeleng', '''WE CANNOT HEAR THEM. Camera hidden far behind the dark edge of a wing that covers the upper third in FRONT as one plain shape. Between wing and ground, small and complete, in orange light: LEFT RAKA, bent a little toward her, speaking softly; RIGHT SEKAR, fist pressed to her chest, shaking her head. A clear gap between them. Plain glowing haze behind. Ash.
MOVES: RAKA; SEKAR; SEKAR's head; the ash.'''),
 (A[2], 'dekat, dari atas\ntangan Raka mengacak rambutnya', '''LIKE A BIG BROTHER. Close-up from slightly above. RAKA's bare right hand, whole hand and forearm from the upper border, ruffles SEKAR's hair, fingers buried in it; her glasses have slipped, eyes squeezed shut, lips pressed together so as not to cry. Plain dark behind.
MOVES: the hand with forearm, as one piece; SEKAR's head; loose strands of her hair.'''),
 (B[0], 'dari bawah tangga kokpit\nsepatu Raka naik keluar bingkai', '''HE CLIMBS. Camera at the foot of the cockpit ladder, looking straight up along the grey camouflaged fuselage of his jet with red fin tips far above. RAKA's two boots and legs up to the hip on the ladder, one boot on a rung, the other just leaving, both complete; the rest of him is already outside the UPPER border.
MOVES: the lifting leg with boot, as one piece from the hip; the other leg; two flakes of ash.'''),
 (B[1], 'panel bulat, dari samping rendah\nTogar di lantai, topi Gilang di wajahnya', '''GILANG'S CAP. Round panel. Night on the deck. TOGAR sits on the floor against a plain wall, knees up, head back, GILANG's dark red baseball cap laid over his whole face, one big hand holding it there, arm complete. Only his chin and the wet corner of his mouth are visible.
MOVES: the cap with hand, as one piece; his chest, breathing; his chin.'''),
 (B[2], 'rendah, memanjang\nanak-anak tidur di bawah satu terpal', '''ONE TARP. Night on the deck. Camera low at the feet of the children, wide lens, looking along the row to the heads. Seven small children sleep side by side under one big dull canvas; in FRONT large, bare soles and one sock; far back dark tousled heads, one thumb in a mouth. Smooth dark deck around them.
MOVES: the canvas, which rises and falls in one long soft wave; the front feet, one pair; the hair of two heads.'''),
 (B[3], 'dekat, dari atas\nlencana di telapak Sekar', '''THE EAGLE. Extreme close-up from above. SEKAR's open bare palm, whole hand and wrist, fingers slightly curled; in the middle the small golden eagle-wing pin, sharp and complete, one warm highlight on it. Her hand trembles. Plain dark deck below.
MOVES: the hand with wrist, as one piece; the badge; its highlight.'''),
 (C[0], 'PANEL TERBESAR. buritan, sangat lebar\nBayu membelakangi kita', '''SMALLER AND SMALLER. The biggest panel, level and silent. The wide empty stern of the ship at night. BAYU stands alone at the rail in the LEFT third, from behind, complete, small, arms hanging, red bandage on his LEFT hand. Far away on the horizon in the RIGHT third one small island glows still and golden, its light a thin line on the black water. The pale wake of the ship leads from the rail toward it. Nothing else.
MOVES: BAYU, complete, over plain dark; his ear flaps; the glowing island with its reflection; the wake.'''),
 (C[1], 'sejajar mata, dekat\nwajah Sekar, dagu ditahan', '''SAY IT RIGHT. Portrait of SEKAR at eye level, three quarters to the LEFT, tilted 6 degrees. Red swollen eyes behind the round glasses, chin held up by force, mouth open in the middle of words she has learned by heart, one tear she ignores. Wind in her loose hair. Plain dark sky.
MOVES: her head; her lower jaw; the ponytail; the tear.'''),
 (C[2], 'dekat, setinggi pinggang\ntangan Bayu terangkat lalu berhenti', '''HE CANNOT TAKE IT. Close-up at waist height. LEFT, SEKAR's open palm with the golden badge, held out, whole hand and forearm. RIGHT, BAYU's bare right hand, half raised, fingers half open, stopped in the air a hand's width away, whole hand and forearm. A clear dark gap between them.
MOVES: BAYU's hand with forearm, as one piece; SEKAR's hand with the badge, as one piece.'''),
]
A, B, C = tiga([(26, 30), (64, 60)], [(28, 25), (50, 53), (74, 71)], [(26, 29), (76.5, 76.5)], r1=(31, 28), r2=(59, 56)); B[1] = bulat(39.2, 44, 8.6); C[2] = bulat(87.4, 82, 9.2)
PINJAMAN = [
 (A[0], 'sangat dekat, dari bawah\nsetetes air di dagu Bayu', '''ONE DROP. Extreme close-up of BAYU from below and the side: worn rim of one goggle, cheek, closed mouth pulled down at the corner. One clear drop has run from under the rim and hangs at his chin. The lens shows only one far golden point. His eye is NOT visible. Plain dark sky.
MOVES: the drop, over smooth skin; the corner of his mouth; one ear flap.'''),
 (A[1], 'sangat dekat, dada Bayu\npeniti yang belum masuk', '''THREE TRIES. Extreme close-up of BAYU's chest: smooth violet cloth, the closed photo pocket below. SEKAR's two bare hands, oil under the nails, whole hands and wrists, hold the golden eagle badge above the pocket; the open needle points at the cloth, one finger's width away. The fingers shake.
MOVES: SEKAR's right hand with the badge and needle, as one piece, over smooth cloth; her left hand with a fold of cloth; his chest, breathing.'''),
 (A[2], 'dari samping, dekat\nmulut Bayu, laut gelap', '''HE SAW THE RING. Close view of BAYU from the side and slightly behind, wide lens: cap, ear flap, goggles turned away, mouth barely open, almost whispering. The golden badge now shines on his chest. RIGHT, a wide plain dark sea with nothing in it.
MOVES: his head with cap; his lower jaw; the ear flap; the badge's highlight.'''),
 (B[0], 'dari belakang\nkepala Sekar di lengan Bayu', '''WHEN IT IS THE END. From behind, medium. SEKAR leans her head against BAYU's right upper arm; both from the waist up, complete, close together. Her ponytail falls over his sleeve. Before them only the dark sea and far away one tiny golden point.
MOVES: SEKAR's head; the ponytail; BAYU's head, he will shake it once; the golden point.'''),
 (B[1], 'panel bulat, dekat\npena ditutup', '''THE CAP OF THE PEN. Round panel, extreme close-up. MAYOR WULAN's two bare hands, whole hands with wrists: the right one holds the pen, the left one its cap, one finger's width before it closes. Behind them, blurred, the pale paper on her knees.
MOVES: the left hand with the cap, as one piece; the right hand with the pen, as one piece.'''),
 (B[2], 'tepat dari atas\nsatu nama yang masih bersih', '''ONE NAME. Camera straight above the clipboard on her knees. A full list: every line is crossed out except ONE in the middle. The names are only thin wavy unreadable strokes, never letters. The tip of the pen, held by her right hand, whole hand and wrist from the lower right, touches the beginning of the clean line; a small round spot of ink has begun to spread there.
MOVES: the hand with the pen, as one piece, over plain paper; the spot of ink, which will grow, so keep plain paper around it.'''),
 (B[3], 'dari samping, tidak menoleh\nMayor Wulan di atas peti', '''SHE DOES NOT TURN AROUND. Medium shot from the side, camera low, tilted 6 degrees. MAYOR WULAN sits on a wooden crate, straight back, clipboard closed on her lap, both hands on it, eyes on the dark sea before her, mouth dry and formal, speaking. The light of one weak lamp behind her. LEFT of her much plain dark sky.
MOVES: her head; her lower jaw; the loose strand; her shoulders, breathing.'''),
 (C[0], 'sejajar mata\nBayu menoleh, lencana berkilat', '''EXACTLY AS IT IS. Portrait of BAYU at eye level, from the chest up. He has turned his head toward us: mouth closed, not smiling, but no longer lost; the golden eagle badge on his chest catches one bright spark. Red bandage on the LEFT hand resting at the badge, whole hand. Plain dark sky.
MOVES: his head with cap; the ear flaps; the hand, as one piece; the spark on the badge.'''),
 (C[1], 'PANEL TERBESAR. dari lantai, simetris\npapan nilai di dalam damar', '''THE HALL REMEMBERS. The biggest panel. Camera flat on the floor in the middle of the dark hall, wide lens, perfectly symmetrical, absolutely still. The whole room is filled with clear dark amber like honey-coloured glass; floating motionless inside it: a fallen chair, sheets of paper, dust. At the far end, straight on, the wide grade board: ONE straight row of exactly twenty round green lamps, all lit, evenly spaced with plain dark board around each, and at the RIGHT end, a little apart, ONE single RED lamp. No letters, no numbers, nobody.
MOVES: each green lamp with its small glow, one by one, so keep plain dark board between them; the red lamp; the dust.'''),
 (C[2], 'panel bulat, sangat dekat\nsatu lampu merah', '''ONE LIGHT. Round panel, extreme close-up of the single RED lamp on the board: a round glass dome in a worn brass ring, glowing deep red, one crack in the glass, clear amber in front of it like thick glass, plain dark board around it. LEFT border: the edge of a green lamp that is already dark.
MOVES: the red glass, which will change its colour, so give it one smooth round shape; its glow on the dark board.'''),
]
MISI = 'misi 2.4 "Elang"'; UL = 'panelnya menjadi kotak-kotak rata, tangan atau kaki salah atau tidak tersambung ke badannya, mata Bayu terlihat, '
HAL = {
 'abu': dict(misi=MISI, judul='Empat puluh menit', gerak=True, acuan=[WL, RK, BY, TG, DM, GY], fakta=[F_AB, F_WL, F_RK, F_BY, F_TG, 'THE AMBER: exactly the substance of the attached game picture, but here slow and creeping, not a wave.'], panel=ABU,
  suasana='Everyone races against a clock nobody can hear. Short breaths, crowded, orange and grey. Panels 5 and 9 stand still.', ulang=UL + 'ada tulisan atau angka yang terbaca, balutan merahnya di tangan kanan Bayu, atau langitnya biru.'),
 'titip': dict(misi=MISI, judul='Yang dititipkan', gerak=True, acuan=[RK, SK, BY, TG, AL, GM], fakta=['Panels 1 to 4 are ' + F_AB, 'Panels 5 to 10 are ' + F_DK, F_RK + ' Only panels 1 to 4.', F_SK, F_BY, F_TG, F_LC], panel=TITIP,
  suasana='Panels 1 to 4: a goodbye that nobody calls a goodbye, tender and slow. Panels 5 to 10: hours later at sea, exhausted silence. RAKA is not there any more, and nobody in the picture says why.', ulang=UL + 'Raka muncul di panel malam, atau balutan merahnya di tangan kanan Bayu.'),
 'pinjaman': dict(misi=MISI, judul='Lampu yang tetap menyala', gerak=True, acuan=[BY, SK, WL, AU, DM, GM], fakta=['Panels 1 to 8 are ' + F_DK, F_BY, F_SK, F_WL, F_LC, 'THE HALL (panels 9 and 10): the hall and the board of the attached page, now abandoned and enclosed in still, clear, dark amber.'], panel=PINJAMAN,
  suasana='Grief held in with great restraint, small gestures, much darkness. The last two panels are hushed and mysterious, with one quiet promise.', ulang=UL + 'jumlah lampu hijaunya jauh dari dua puluh, lampu merahnya tidak ada, atau ada tulisan yang terbaca.'),
}
if __name__ == '__main__': buat(D, HAL); kirim(D, HAL, 'misi 2.4 "Elang", pembuka dan penutup')
