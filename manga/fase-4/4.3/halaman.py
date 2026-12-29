#!/usr/bin/env python3
"""Halaman manga misi 4.3 "Cermin": pembuka (garam) dan penutup (tiga kali, sakelar). Pakai: python3 manga/fase-4/4.3/halaman.py
Diisi dari model 3D: Alap Damar di atas garam (Garam 2), kapal Cermin (Garam 4 dan 5, Tiga kali 2 dan 3, rekaman di layar Sakelar 2). Kapal Cermin selalu di KIRI bingkai dengan matahari di belakang bahu kanannya, seperti Raka di 1.1. Dibuat lewat kode: sakelar yang menyala dan padam, tinta yang merembes, dan layar yang padam."""
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{D}/..')
from bersama4 import *
KC = p4 + 'cermin.png : hanya HELM dan KACA KUBAH warna madu. Kapalnya TIDAK digambar.'
LN = 'manga/fase-4/4.1/halaman-lencana-revisi-2.png : MARSEKAL (panel 5 dan 9) dan GAYA GAMBAR. Orang lain, pesawat, dan tempatnya tidak dipakai.'
F_GR = 'THE SALT PLAIN: endless, perfectly flat, covered by a film of still water like a mirror. The sky is hazy amber and cream with a few long flat clouds, and everything above is mirrored exactly below; the horizon is one thin straight line. No mountains, no plants.'
F_KK = 'BAYU\'S COCKPIT, seen from inside: a narrow dark grey tub with a few plain round dials without numbers, amber-tinted glass above. He wears cap and goggles, no helmet and no mask.'
F_VS = 'THE STRANGER: a tall, broad-shouldered, upright human shape in a smooth closed helmet with a honey-gold visor, plain dark teal suit. No face is visible behind the visor, never. Around the neck, half hidden in the collar, a strip of old, dull, faded red cloth: the only red in the picture.'
F_KM = 'THE MARSHAL\'S ROOM: a dark narrow office at night, one heavy desk, one small plain field computer with a hinged lid (THE MONITOR, always the same object), one old desk lamp with a round push switch on its foot, one door. Plain dark walls. The monitor light is COLD WHITE, never blue.'
F_MR = 'ABOARD THE MERIDIAN: plain steel rooms painted dull violet-grey, low ceilings, warm round lamps, night outside.'
GARAM = halaman(tiga([28, 68], [26, 40, 30], [40, 24, 32], y=((36, 40), (69, 65)), miring=(-5, 5, -4)), [
 ('sangat dekat, dari depan\nmatahari di tiap kaca', '''A SUN IN EACH LENS. Extreme close-up of BAYU's goggles straight from the front: the round pale sun and the thin line of the horizon mirrored whole in EACH of the two lenses; below, his nose and closed, calm mouth.
MOVES: the two suns; his nostrils; a strand of cloud passing through both lenses.'''),
 ('PANEL TERBESAR. gambar terluas di Fase 4\nlangit di atas, langit di bawah', '''SKY ABOVE, SKY BELOW. The widest picture of the chapter and the biggest panel. High camera, very wide lens, horizon in the exact middle, tilted 2 degrees: nothing but THE SALT PLAIN, long clouds above and the same clouds below. EMPTY STAGE: everything around the middle of the picture, above and below the horizon. No sun in this picture.
MOVES: the clouds above; their mirror images below; a shimmer along the horizon.'''),
 ('rata dengan air, sangat dekat\nriak pertama', '''THE FIRST RIPPLE. Camera a finger above the water, extreme close-up, tilted 5 degrees: smooth mirror water with one crystal of salt breaking the surface in FRONT; from it three perfect thin rings spread and bend the reflected clouds.
MOVES: the rings; the glitter on the crystal; the bent reflections.'''),
 ('sangat rendah, sangat lebar\ncakrawala, satu titik', '''ONE DOT. Camera very low over the water, long lens, no tilt: the horizon as one razor-sharp line in the lower third, the air above it trembling with heat, the big pale sun standing a little RIGHT of the middle just above the line, and its broken column of light in the water. EMPTY STAGE: the whole LEFT half.
MOVES: the trembling air; the column of light.'''),
 ('dari bawah, menengadah, miring\nmatahari di kanan, kiri bingkai kosong', '''LIKE HIM. Extreme low angle from the water into the sky, tilted 12 degrees: the huge low sun with its hazy ring stands in the RIGHT upper third, rays of thin cloud run from it to the LEFT; at the lower border a narrow strip of mirror water. EMPTY STAGE: the whole LEFT and middle, against plain bright sky.
MOVES: the rays of cloud; the ring around the sun; the water.'''),
 ('dari dalam kokpit, dari samping\nZainab di radio, Bayu mendengarkan', '''WAIT FOR US. Inside the cockpit, close, from his RIGHT side, tilted 7 degrees: BAYU, from the chest up, two gloved fingers pressed on the TRANSLATOR at his RIGHT ear flap, head tilted toward it, but his chin and goggles keep pointing forward, away from the voice.
MOVES: his head; the two fingers with hand, as one piece; an ear flap.'''),
 ('sangat dekat, dari atas\njari mematikan lampu peringatan', '''NOT NOW. Extreme close-up, tilted 10 degrees: one single amber warning light glows on the plain dark panel; BAYU's gloved index finger, whole hand and wrist, the hair-thin amber line on its back, is one finger's width above the small button beside it.
MOVES: the hand, as one piece; the glow of the light.'''),
 ('dekat, dari bawah, lewat kaca\nBayu tenang', '''I THINK HE MEANS IT. Close from below through the amber-tinted glass, clouds sliding over it, tilted 6 degrees: BAYU looks far out to the LEFT, a small, calm, almost curious smile, mouth just opening to speak; two suns in his lenses.
MOVES: his lower jaw; the clouds sliding over the glass; the reflections.'''),
])
TIGA = halaman(tiga([54, 42], [30, 36, 30], [30, 'o', 48], miring=(5, -5, 4)), [
 ('PANEL TERBESAR. kokpit menghadap kokpit, terbalik\nvisor madu di atas, Bayu di bawah', '''FACE TO FACE. The biggest panel, extreme wide lens from the side, tilted 9 degrees. BELOW, BAYU from the chest up under his amber glass, head thrown back, looking straight up, mouth open; ABOVE him, UPSIDE DOWN, THE STRANGER from the chest up behind clear honey-coloured glass, helmet bent toward him, one open palm pressed flat against the inside of the glass, whole hand; the honey visor shows the clear reflection of BAYU's two round lenses. The strip of faded red cloth at the stranger's neck hangs a little toward BAYU. Only the two pieces of glass and their thin plain rims are visible of the machines; between them one arm's length of bright sky.
MOVES: THE STRANGER, complete; the end of the red cloth; BAYU's head; the reflection in the visor.'''),
 ('dari bawah, sangat lebar\nlangit dan matahari, kosong', '''HE FLIES AWAY. Low, very wide, tilted 4 degrees: an enormous sun, half sunk behind the horizon, fills the MIDDLE of the sky, thin clouds glow at their edges. EMPTY STAGE: the whole disc of the sun and the sky around it. No water in this picture.
MOVES: the clouds; the trembling edge of the sun.'''),
 ('tepat dari atas, ke bawah\npantulan matahari di garam', '''THE SAME BELOW. Looking steeply down on the salt mirror, tilted 11 degrees, no horizon: the mirrored sun as a broad broken disc of light, fine cracks of salt under the thin water in a honeycomb pattern. EMPTY STAGE: the disc of light.
MOVES: the broken light; three thin ripples.'''),
 ('dari bawah, wide, miring\nBayu mondar-mandir, tangannya di udara', '''THREE TIMES! Aboard the Meridian. Low, wide lens, tilted 10 degrees: BAYU, complete to the knees, in the middle of a step, his RIGHT hand flat like a wing in the air above his head, tipped to one side, whole hand and forearm, the other arm flung out, mouth wide open, words tumbling; his long shadow on the plain wall does the same.
MOVES: the hand like a wing, with forearm, as one piece; his lower jaw; the shadow.'''),
 ('lewat celah pintu, panjang dan sempit\ntidak ada yang menatapnya', '''NOBODY LOOKS AT HIM. Through a door open by a hand's width, dark door edges large LEFT and RIGHT: one above the other in the bright gap the faces of ZAINAB, HANA and SEKAR, clear gaps between them; every one of them looks away, down, aside, at her hands, with pity.
MOVES: each head, alone; one blink each; the door edge.'''),
 ('dekat, dari belakang Bayu\ntangan Mateo di kedua bahunya', '''MY BROTHER. Close over BAYU's shoulder, tilted 6 degrees: MATEO, same height as BAYU, faces him, both hands, whole hands, on BAYU's two shoulders, forehead wrinkled, eyes wet and unbearably kind, mouth just open. BAYU from behind: cap, ear flaps, shoulders falling.
MOVES: MATEO's lower jaw; both his hands pressing; BAYU's shoulders.'''),
 ('panel bulat, sangat dekat\nmulut Bayu', '''SAW IT MYSELF. Round panel, extreme close-up of the lower half of BAYU's face from below: goggles' lower edge, one tear running out from under it, lips pressed together so they do not shake.
MOVES: the tear; the lips; the chin.'''),
 ('dari samping, sangat dekat, miring\nCole memalingkan muka', '''HE TURNS AWAY. Wide close-up, tilted 7 degrees: LEFT, large, COLE turned away from us, only ear, stubble, jaw and neck, the muscle of the jaw hard, a toothpick snapped between his fingers at the lower border; far RIGHT, small and complete, BAYU stands alone under one lamp, looking over.
MOVES: COLE's jaw; the fingers with the toothpick; BAYU.'''),
])
SAKELAR = halaman(tiga([40, 26, 30], [30, 26, 'o', 24], [34, 28, 34], miring=(-4, 5, -5)), [
 ('PANEL TERBESAR. simetris, gelap, dari belakang\nMarsekal di depan layar kecil', '''ALONE. The biggest panel. Exactly symmetrical, from behind, no tilt: THE MARSHAL as a dark upright shape in a high-backed chair, bareheaded, grey hair with a thin cold white edge; in front of him, small and exactly in the middle, the bright monitor. The desk lamp is OFF. Everything else is black-violet.
MOVES: his head; the cold light on the desk; dust in the beam.'''),
 ('sangat dekat, miring\nlayar kecil: garam dan langit', '''HE PLAYS IT AGAIN. Extreme close-up of the small monitor, tilted 8 degrees, in grey and cold white: on the screen only an empty flat plain, a horizon and a pale sun. EMPTY STAGE: the whole picture on the screen. In the lower RIGHT corner the tip of an old bare thumb on a plain round button.
MOVES: fine lines running over the screen; the thumb.'''),
 ('sangat dekat, dari samping\ntangan tua di sakelar', '''THE SWITCH. Extreme close-up, tilted 6 degrees: THE MARSHAL's bare old RIGHT hand, whole hand and red-edged cuff, thumb one finger's width above the round push switch on the foot of the old desk lamp. A plain gold wedding ring.
MOVES: the thumb; the hand; the light on the knuckles.'''),
 ('dari pojok atas, wide, miring\nruangan itu terang', '''LIGHT. High camera from the corner of the ceiling, wide lens, tilted 9 degrees: the whole small room, bright and warm in the light of the desk lamp: desk, chair, empty walls, one photograph lying FACE DOWN, and THE MARSHAL, complete, bent over the lamp, his large shadow on the wall. The lamp is ON.
MOVES: his shadow; his arm; the photograph's edge glinting.'''),
 ('pantulan di layar gelap, dekat\nwajah Marsekal runtuh', '''WITHOUT A SOUND. Close, straight at the now DARK monitor, tilted 4 degrees: in its black glass, dim and warm, the reflection of THE MARSHAL's face falls apart: eyes squeezed shut, mouth wide open without a voice, every wrinkle pulled. The real edge of his shoulder at the LEFT border.
MOVES: the reflected face; the shoulder shaking.'''),
 ('panel bulat, sangat dekat\nkenop pintu dan ketukan', '''A KNOCK. Round panel, extreme close-up: a plain steel door knob, the thin line of light under and beside the door cut by the shadow of somebody standing outside.
MOVES: the shadow; the door trembling with each knock.'''),
 ('dari belakang, dari bawah, sempit\ntopi dipakai, punggung tegak', '''STANDING STRAIGHT. Tall narrow panel from low behind him, tilted 5 degrees: THE MARSHAL, from the hips up, back like a board, sets the peaked cap on his grey hair with both hands, whole hands; a crumpled white handkerchief is just disappearing into his sleeve.
MOVES: both hands with the cap, as one piece; his shoulders rising.'''),
 ('dari balik punggung Marsekal, wide\nSolheim di ambang pintu', '''ANYTHING I SHOULD KNOW? Wide lens past THE MARSHAL's dark shoulder at the LEFT border, tilted 6 degrees: in the bright doorway stands DIRECTOR SOLHEIM, complete to the knees, kind and attentive, the full glass of water level in her hand, mouth just open. Her long shadow reaches to his boots.
MOVES: her lower jaw; the water in the glass; her shadow.'''),
 ('dekat, dari bawah\nlayar ditutup, cahaya hilang dari wajahnya', '''NOTHING, DIRECTOR. Close from desk height, tilted 8 degrees: THE MARSHAL's face, complete under the cap, perfectly calm, red-rimmed eyes, mouth forming a short sentence; his gloved LEFT hand, whole hand, presses the hinged lid of the monitor down, and the last strip of cold white light runs over his chin.
MOVES: his lower jaw; the hand with the lid, as one piece; the strip of light.'''),
 ('sangat dekat, dari samping, miring\ncap merah di atas map', '''TOO LONG. Extreme close-up at desk height, tilted 10 degrees: THE MARSHAL's bare RIGHT hand, whole hand and cuff, pushes a heavy wooden stamp down on a plain brown folder; a thin wet edge of dark red ink creeps out from under the stamp. Knuckles white. No lettering anywhere.
MOVES: the hand with the stamp, as one piece, trembling; the creeping ink.'''),
])
MISI = 'misi 4.3 "Cermin"'; U = 'ada pesawat atau kapal di gambarnya, wajah terlihat di balik visor, mata Bayu terlihat, rambut Zainab terlihat, ada tulisan, langit atau cahaya layarnya biru, tangan atau proporsi badannya salah, wajah tokohnya tidak sama dengan lembarnya, atau panelnya kurang.'
HAL = {
 'garam': dict(misi=MISI + ', pembuka', judul='Dua langit', gerak=True, acuan=[G_LUAR, h.BY], fakta=[*DASAR, F_GR, F_KK, F_KT, F_SIDE, F_BY, F_GL], panel=GARAM, suasana='Vast and still, the silence before a duel. Open, simple pictures with much empty space.', ulang=U),
 'tiga': dict(misi=MISI + ', penutup bagian satu', judul='Tiga kali', gerak=True, acuan=[G_RUANG, h.BY, h.ZC, h.SK, MH + 'MATEO dan HANA. Solheim tidak dipakai.', KC], fakta=[*DASAR, 'The sky of panels 1 to 3 is hazy amber above an endless flat salt plain covered by mirror-still water.', F_VS, F_MR, F_KT, F_SIDE, F_BY, F_GL, F_ZN, F_CL, F_HN, F_MT4, F_SK, F_SX], panel=TIGA, suasana='Breathless and strange, then desperate: one man begs to be believed.', ulang=U),
 'sakelar': dict(misi=MISI + ', penutup bagian dua', judul='Lampu meja', gerak=True, acuan=[LN, MS, MH + 'DIREKTUR SOLHEIM. Mateo dan Hana tidak dipakai.'], fakta=[*DASAR, F_KM, F_MS, F_SL], panel=SAKELAR, suasana='Dark, silent and precise: a man breaking without a sound, then two polite people lying to each other.', ulang=U),
}
if __name__ == '__main__': tulis(D, HAL, MISI, ATURAN + ['Orang asing di Tiga kali panel 1: wajahnya tidak pernah terlihat, dan kain merah kusam di lehernya satu-satunya warna merah di panel itu.', 'Cahaya layar putih dingin, bukan biru.'])
