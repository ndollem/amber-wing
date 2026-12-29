#!/usr/bin/env python3
"""Teks CX misi 4.4, cara campuran: hanya panel tokoh dari dekat. Pakai: python3 manga/fase-4/4.4/halaman.py
Daftar panel lengkapnya tetap ditulis di sini, supaya panel 3D memakai sudut dan isi yang sama. Dibuat dari 3D: Lentera 1 sampai 3, Sidang 1 sampai 3, Dipotong 9."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama4 import *
LY = LR + 'DR. LEYLA, separuh kiri. Mama Rosa tidak dipakai.'; BL = p4 + 'balon.png : BALON UDARA. Bentuk dan corak merah kremnya saja; gaya gambarnya ikut halaman manga.'
IK = 'manga/fase-2/2.2/halaman-ikan-gabungan.png : KERTAS di panel 7: garis-garis yang bertemu di satu lingkaran merah. Sisanya tidak dipakai.'
F_LY = 'DR. LEYLA: exactly her sheet: thin, dark hair with grey streaks half falling out of a knot held by a pencil, crumpled cream linen coat, plum sweater, small brown suitcase hugged to her chest. No translator.'
F_KP = 'CAPPADOCIA: pale cream and rose rock towers like cones, houses and stairs cut into the stone, before sunrise, sky dark violet above and amber at the horizon.'
F_PG = 'THE GUARDS: two big men in long plain dark grey coats and dark grey caps without emblems, faces mostly in shadow. No weapons visible.'
F_SD = 'THE STONE HALL: a round hall cut into the rock, thick bare pillars, a long stone table. The only light stands on the FLOOR in the middle, so the shadows of everybody rise gigantic over the walls. Deep violet and amber. It is cold.'
F_KR = 'THE DRAWING: one old sheet of paper full of small fold marks, exactly the one in panel 7 of the attached page: thin dark curved lines that all meet in one small red circle. No letters, no numbers.'
LENTERA = halaman(tiga([46, 22, 28], [30, 'o', 24, 26], [32, 32, 32], y=((36, 32), (66, 70)), miring=(5, -5, 4)), [
 ('PANEL TERBESAR. dari udara, sangat lebar\nlembah gelap sebelum matahari terbit', '''THE DARK VALLEY. The biggest panel. High camera, very wide lens, tilted 5 degrees: hundreds of stone cones like a sleeping herd in a wide dark valley, thin mist between them, one thin amber line at the horizon. Not one light yet. EMPTY STAGE: the air over the whole valley and the wide sky.
MOVES: the mist; the amber line getting brighter.'''),
 ('dari bawah, sempit, miring\njalan batu dengan bendera', '''THE ROAD. Low, narrow, tilted 11 degrees: a steep old stone road with steps climbs between two rock walls toward one bright doorway; across it hang rows of plain one-coloured cloth pennants, cream, rust, amber, plum, without any emblem, fluttering. Nobody.
MOVES: each row of pennants; the light in the doorway.'''),
 ('tepat di bawahnya, menengadah\nbalon raksasa mengembang', '''IT FILLS. Extreme low angle, wide lens, tilted 9 degrees: one gigantic hot air balloon from the attached sheet, half filled, leans over us and covers most of the sky, glowing from inside, soft folds in its lower half; at the lower border the wicker basket and one roaring flame, and the small dark shape of a man holding a rope, complete.
MOVES: the cloth swelling; the flame; the rope with the man.'''),
 ('dekat, dari samping, miring\nLeyla memeluk kopernya', '''LIKE SOMEONE FROM A PHOTOGRAPH. On a stone terrace above the valley, tilted 6 degrees: DR. LEYLA, from the hips up, wind in her hair, the suitcase pressed to her chest with both arms, whole hands, stands still in the middle of a step and stares at somebody at the RIGHT, whose cap with ear flap and shoulder are just visible at the border: BAYU. Her mouth opens and nothing comes out.
MOVES: her hair; her lower jaw; her eyelids; the coat.'''),
 ('panel bulat, sangat dekat\nujung jarinya di telinga topi', '''THE OLD CAP. Round panel, extreme close-up: the tips of LEYLA's thin fingers, whole hand, one finger's width before the worn hanging ear flap of BAYU's leather cap on its LEFT side, where there is no translator.
MOVES: the hand; the ear flap.'''),
 ('sangat dekat, dari depan\nmata Leyla, topi terpantul', '''SEVEN YEARS OF READING. Extreme close-up of LEYLA's two eyes, wet to the brim, the small complete reflection of BAYU's cap and two round goggles in each, eyebrows shaking.
MOVES: the eyelids; the water in the eyes; the two reflections.'''),
 ('dari belakang Leyla, rendah\nBayu mundur setengah langkah', '''HAVE WE MET? Low, over LEYLA's shoulder with the suitcase at the LEFT border, tilted 7 degrees: BAYU, complete, half a step back, one foot still in the air, both gloved hands half raised, politely puzzled, head to one side, mouth open on a question; behind him the terrace wall and dark sky.
MOVES: BAYU's lower jaw; his foot; both hands.'''),
 ('lewat celah lengan dan koper, jauh\ndua pengawal di ujung teras', '''THEY ARE WATCHING. We look through the dark triangle between LEYLA's arm and her suitcase, both very large and near: far away at the end of the terrace, small, complete, sharp, THE GUARDS stand side by side and look straight at us.
MOVES: one guard turning his head; LEYLA's arm tightening.'''),
 ('dari depan, wide, miring\nsenyum lebar, tangan gemetar', '''SMILING. Wide lens close to her, tilted 8 degrees: DR. LEYLA with a very wide smile and terrified eyes, one arm stretched toward us and the sky, index finger pointing, whole hand large in FRONT; BAYU beside her at the RIGHT, same scale, looks where she points. Glow of balloons from outside the picture on both faces.
MOVES: the pointing hand, trembling; her eyes jumping sideways; BAYU's head.'''),
 ('sangat dekat, dari samping\nbibirnya di dekat telinga Bayu', '''HER VOICE DROPPED. Extreme close-up: LEFT LEYLA's mouth and chin in profile, lips shaping a fast whisper, a hand beside them as a screen, whole hand; RIGHT the side of BAYU's cap with goggles and his mouth, slowly losing its smile.
MOVES: her lower jaw; the hand; BAYU's lips.'''),
])
SIDANG = halaman(tiga([32, 20, 44], [24, 28, 'o', 26], [32, 28, 36], y=((36, 40), (69, 65)), miring=(-5, 5, -4)), [
 ('dari udara, miring tajam\nlangit pagi, kosong', '''WITHOUT A RING. Tilted 15 degrees, wide lens: bright hazy morning sky high over the pale stone cones, at the LEFT and RIGHT border the round cloth sides of two big red and cream balloons, large and near, swaying apart. EMPTY STAGE: the whole diagonal of the sky between them, from the lower LEFT to the upper RIGHT.
MOVES: each balloon; the thin clouds.'''),
 ('dari bawah, sempit\nkertas terbakar turun berputar', '''PAPER. Tall narrow panel, camera below, tilted 8 degrees: six burnt sheets of paper with glowing orange edges and thin smoke spin down out of an empty sky, one of them very large in FRONT, each complete, clear gaps. Nothing written on them.
MOVES: each sheet, alone; the glowing edges; the smoke.'''),
 ('PANEL TERBESAR. dari atas, wide, miring\nBayu di tengah ruang sidang', '''THE TRIAL. The biggest panel. High camera, wide lens, tilted 6 degrees: THE STONE HALL; exactly in the middle beside the light on the floor stands BAYU, small, complete, alone; around him at the walls and the table, small, complete, clear gaps: SOLHEIM seated, THE MARSHAL seated, COLE, ZAINAB, HANA, MATEO, SEKAR standing. Their gigantic shadows lean over him from all sides.
MOVES: every shadow, slowly; the light; BAYU's head.'''),
 ('sangat dekat, lewat kaca kokpit\nmata Cole menoleh', '''FROM HIS SIDE. Extreme close-up through a curved piece of plain cockpit glass with sky reflections sliding over it: COLE's eyes and eyebrows, blue beret, wide open, turned hard to the RIGHT, orange glow of a fire on his cheek.
MOVES: the pupils; the reflections on the glass; the glow.'''),
 ('tepat dari atas, ke meja\npeta dengan satu tanda', '''THE MAP. Looking straight down on the stone table, tilted 10 degrees: one large old plain map in cream and rust, coastlines only, no letters; on it, a little RIGHT of the middle, one single small dark wooden marker. SOLHEIM's long pale hand, whole hand and grey sleeve, has just pushed it there. NO lines on the map yet, there is free space all around the marker.
MOVES: the hand with sleeve, as one piece; the shadow of the marker.'''),
 ('panel bulat, dekat\ndua telapak tangan kosong', '''NOTHING TO SHOW. Round panel, from above: BAYU's two gloved hands, whole hands and wrists, held out, palms up, open and empty, red cloth on the LEFT wrist.
MOVES: both hands; the end of the red cloth.'''),
 ('sejajar meja, dekat\nSolheim, segelas air', '''GENTLY. Camera on the table top, tilted 5 degrees: in FRONT, very large, the glass of water full to the brim, sharp, bending the light; behind it, complete, SOLHEIM's face, seated, head a little to one side, kind like a doctor, mouth open on a soft question.
MOVES: her lower jaw; her eyelids; the trembling surface of the water.'''),
 ('sangat dekat, dari samping, miring\nkertas di tangan Cole', '''FROM HER LOCKER. Extreme close-up, tilted 9 degrees: COLE's two hands, whole hands, the ONE watch on the LEFT wrist, unfold THE DRAWING toward the light; it shines through the paper.
MOVES: both hands with the paper, as one piece; the light through it.'''),
 ('dekat, dari bawah\nSekar mengenalinya', '''SHE KNOWS IT. Close-up of SEKAR from below, tilted 7 degrees, both hands over the bib of her apron, whole hands, face white with fright, eyes jumping from the paper outside the picture down toward her own shoes, lips already pleading.
MOVES: her eyes; her lower jaw; both hands.'''),
 ('dari bawah, wide\nCole terluka, bukan marah', '''YOU PROMISED. Low angle, wide lens, tilted 8 degrees: COLE from the hips up, huge shadow behind him, THE DRAWING hanging from one hand, the other hand open toward us; not angry: eyebrows up, eyes wet, mouth crooked with hurt in the middle of a sentence.
MOVES: his lower jaw; the open hand; the paper.'''),
])
DIPOTONG = halaman(tiga([34, 62], [22, 24, 'o', 32], [30, 34, 32], y=((33, 37), (69, 65)), miring=(5, -4, 5)), [
 ('dekat, dari samping\nBayu menatap Sekar', '''I ONLY JUST SAW IT. Close, tilted 6 degrees: BAYU at the LEFT, large, from the chest up, head turned to the RIGHT, mouth open and lost; small in each lens the figure of SEKAR with her hands over her mouth.
MOVES: his lower jaw; his head; the reflections.'''),
 ('PANEL TERBESAR. sangat lebar, dibelah tiang\nwajah-wajah menutup satu per satu', '''ONE FACE AFTER THE OTHER. The biggest panel, very wide strip, tilted 4 degrees: four thick dark stone pillars cut the picture into five bays; in every bay one person from the chest up, same scale, lit from the floor: ZAINAB, COLE, HANA, MATEO, SEKAR. In every face a door is closing: ZAINAB looks down, COLE has turned his head, HANA looks at us guiltily, MATEO is about to cry, SEKAR shakes her head.
MOVES: each person, alone; every eyelid; the shadow of a pillar moving over them.'''),
 ('sangat dekat, dari depan\nMateo memejamkan mata', '''HE CLOSES HIS EYES. Extreme close-up of MATEO, cap pulled off and pressed to his chest at the lower border, eyelids just closing, moustache trembling, one tear on the lashes.
MOVES: the eyelids; the tear; the moustache.'''),
 ('sangat dekat, dari samping\nbibir Hana terbuka', '''THIS TIME SHE SPEAKS. Extreme close-up from the RIGHT side, tilted 8 degrees: HANA's mouth, chin and high collar, lips open, a vein in the neck, two fingers clutching the chain of the pocket watch, whole fingers. TRANSLATOR on her RIGHT ear at the border.
MOVES: her lower jaw; her throat; the chain.'''),
 ('panel bulat, dekat\nbayangan Solheim menutupi Hana', '''CUT OFF. Round panel: HANA's face from the front, mouth still open, and the hard black edge of a huge shadow in the shape of SOLHEIM's head and shoulders has already covered half of it.
MOVES: the edge of the shadow, growing; HANA's lower jaw closing; one eye.'''),
 ('sangat dekat, dari bawah, miring\ntangan pengawal di lengan Bayu', '''TAKE HIM. Extreme close-up, tilted 12 degrees: two big hands in dark gloves, whole hands and grey sleeves, close around BAYU's upper arm from LEFT and RIGHT, right on the amber band; the cloth wrinkles under the fingers.
MOVES: both guards' hands; BAYU's arm giving way.'''),
 ('dari samping, wide\nBayu berhenti di depan Marsekal', '''HE STOPS. Wide lens, low, tilted 5 degrees: BAYU between the two GUARDS, all complete to the knees, has planted his feet and leans toward the table where THE MARSHAL sits in front at the RIGHT, seen from the side, upright, cane between his knees, not looking up.
MOVES: BAYU's head and shoulders; the guards pulling; the shadows.'''),
 ('sangat dekat, dari bawah topi\nmata Marsekal tetap ke meja', '''HE DOES NOT LOOK UP. Extreme close-up of THE MARSHAL's face under the cap from slightly below, tilted 6 degrees: eyes fixed down on the table, far too wide open, jaw locked, the light from the floor trembling in one of them.
MOVES: one muscle in the jaw; the light in the eye; the eyelid.'''),
 ('rata dengan lantai, sangat dekat\nujung tongkat bergetar', '''ONLY THE CANE. Camera flat on the rough stone floor, extreme close-up, almost no tilt: the golden tip of THE MARSHAL's black cane stands on the stone, two grains of dust jump beside it, a thin worn ring in the stone; far behind, small and sharp, the boots of BAYU and the GUARDS walk away toward a bright door.
MOVES: the cane, trembling, as one piece; the grains of dust; the walking boots.'''),
])
MISI = 'misi 4.4 "Konferensi"'; U = 'ada pesawat atau misil di gambarnya, mata Bayu terlihat, rambut Zainab terlihat, ada tulisan atau lambang di benderanya, langitnya biru, tangan atau proporsi badannya salah, wajah tokohnya tidak sama dengan lembarnya, atau panelnya kurang.'
SEMUA = [h.BY, h.ZC, h.SK, MH + 'MATEO, HANA, dan DIREKTUR SOLHEIM.', MS]
_1 = pilih(LENTERA, 4, 5, 6, 7, 8, 9, 10); _2 = pilih(SIDANG, 4, 5, 6, 7, 8, 9, 10); _3 = pilih(DIPOTONG, 1, 2, 3, 4, 5, 6, 7, 8)
HAL = {
 'dekat-1': dict(misi=MISI + ', pembuka', judul='Lentera di lembah', gerak=True, acuan=[G_LUAR, h.BY, LY], fakta=[*DASAR, F_DK, F_KP, F_LY, F_PG, F_KT, F_SIDE, F_BY, F_GL], panel=tata(_1, [44, 'o', 34], [50, 46], [52, 44]), suasana='Beautiful and hopeful on the surface, a frightened secret underneath.', ulang=U),
 'dekat-2': dict(misi=MISI + ', penutup bagian satu', judul='Mereka selalu menemukanmu', gerak=True, acuan=[G_MALAM, *SEMUA[:4], IK], fakta=[*DASAR, F_DK, F_SD, F_KR, F_KT, F_SIDE, F_BY, F_GL, F_CL, F_SK, F_SX, F_SL], panel=tata(_2, [46, 50], ['o', 40, 38], [44, 52]), suasana='A trial where everyone has already decided. Taut, quiet voices, every picture closing another door.', ulang=U),
 'dekat-3': dict(misi=MISI + ', penutup bagian dua', judul='Ujung tongkat', gerak=True, acuan=[G_MALAM, *SEMUA], fakta=[*DASAR, F_DK, F_SD, F_PG, F_KT, F_SIDE, F_BY, F_GL, F_ZN, F_CL, F_MT4, F_HN, F_SK, F_SX, F_SL, F_MS], panel=tata(_3, [32, 64], [30, 28, 'o', 26], [52, 44]), suasana='Disbelief passing from face to face, one voice cut off, then silence.', ulang=U),
}
if __name__ == '__main__': tulis(D, HAL, MISI, ['CEK DULU: kalau manga/desain/leyla-rosa.png belum ada di branch codex/manga, berhenti dan katakan kepadaku.', 'Peta di Dekat 2 belum bergaris. Garisnya digambar lewat kode.', *CAMPUR, *ATURAN])
