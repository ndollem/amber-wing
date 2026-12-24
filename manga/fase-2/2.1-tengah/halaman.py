#!/usr/bin/env python3
"""Rancangan halaman manga dinamis 2.1 tengah: teks CX, tata letak untuk CX, dan sketsa bernomor untuk ditinjau.
Pakai: python3 manga/fase-2/2.1-tengah/halaman.py   Bentuk panel dalam persen halaman 1536 x 1024."""
import math, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); R = 'manga/fase-2/2.1-tengah'; W, H = 1536, 1024

FAKTA = {
'IBU': "GILANG'S MOTHER: small thin woman of about 55, long narrow face and large ears like her son, warm brown skin, dark hair with grey strands in a low bun with loose strands. Faded rose short-sleeved house dress with tiny cream flowers, brown rubber sandals. A cream kitchen towel with one maroon stripe over HER LEFT shoulder. She waves with HER RIGHT hand.",
'IBU2': "GILANG'S MOTHER: exactly the woman of the attached page 'halaman-mendekat': same face, dark hair with grey strands coming loose, faded rose house dress with tiny cream flowers, brown rubber sandals. The cream towel with the maroon stripe has already been torn from her shoulder and now flies in the wind close beside her; it is never on her shoulder. HER RIGHT hand is the one that is raised and waves, as on the attached page. HER LEFT hand holds the rail.",
'GILANG': "GILANG: face of his sheet, light grey flight helmet with a maroon band, clear visor, violet flight suit. He waves with HIS LEFT hand, because the balcony is on his left side.",
'RAKA': "RAKA: face of his sheet, light grey flight helmet with a red band, clear visor, red scarf.",
'TOGAR': "TOGAR: big broad face of his sheet, plain light grey flight helmet, clear visor.",
'BAYU': "BAYU: patched leather cap and big round goggles of his sheet. His eyes are never visible. Feelings show in his mouth, wet cheeks, chin and hands. Bare hands.",
'JET': "THE JETS: exactly the aircraft of the two game references: long pointed nose, slim body, light grey and violet-grey camouflage, two canted tail fins with red tips, two engines. The canopy is SMALL and low, amber tinted, about one sixth of the body length, never a bubble. A jet that is coming toward us shows its nose and air intakes, never its engines. No missiles, no letters or numbers.",
'GEDUNG': "THE BUILDING: old apartment tower painted faded dusty blue, peeling, one balcony per floor. Her balcony on the twelfth floor: dark iron railing of plain vertical bars, one potted plant with crimson leaves, glass door, a small kitchen with a warm yellow hanging lamp, switched on.",
'CAHAYA': "THE FLOOD: exactly the substance in the game reference. A thick, heavy, boiling flood of glowing amber, deep orange and burnt brown with bright cream-yellow veins like cracks of lightning. Where it hits a wall it shoots up in hundreds of sharp, uneven spikes. Thick ropes of it reach out ahead like tentacles, with dripping points. It throws spray, broken railings, glass and dust in front of it. It is the strongest light source: it lights faces and walls from BELOW, with hard dark shadows above. It must feel fast, hungry and unstoppable. FORBIDDEN: a thin glowing line, a flat even edge, a calm haze, a soft golden mist, fire, flames, smoke.",
'MALAM': "NIGHT: the city of the game reference. Near-black teal and violet sky, dark violet towers full of small yellow windows, a few round falling lights with a teal rim. Never a sunset, never a purple evening sky, never daylight blue.",
}
GAYA = '''STYLE: authentic pixel art in exactly the drawing style of the attached manga page: crisp fine square pixels about 2 image pixels wide, hard edges, no blur, 3 to 4 flat tones per material, dithering only in large areas, dark navy outlines, warm hand-drawn faces with natural proportions.

PAGE: one landscape manga page, 1536x1024. Follow the attached layout image exactly: panels of very different size, slanted borders, one round panel. Dark navy border lines, cream gutters. No grid, no equal boxes. No speech bubbles, no lettering, no sound effects, no numbers.

CAMERA: every panel states its camera. Obey it literally. Strong foreshortening, wide lenses close to the subject, tilted horizons, big shapes cut by the border in the foreground, a clear middle and a deep background. Never straighten a shot to eye level, never show people standing in plain profile, never line things up side by side.
ENERGY: diagonals, wind, flying hair and cloth, speed. Every face is in the middle of a strong feeling, muscles working, mouth and eyebrows uneven. A neutral, polite or posing face is a mistake.
SAFE FOR ZOOM: the main subject of each panel sits in its inner three quarters. A BREAKOUT is one continuous body drawn in front of the border, spilling over the gutter as described; it never covers a face in another panel. Nobody is wounded, no blood.'''

HAL = {
'mendekat': dict(judul='Jauh, dekat, makin dekat', bagian='7 dan 8', acuan=['raka', 'damar', 'jet', 'gaya'], fakta=['IBU', 'RAKA', 'JET', 'GEDUNG', 'CAHAYA', 'MALAM'],
 suasana='A race between two things toward the same balcony: the jet from the sky, the flood from the street. The panels alternate: sky, street, sky, street, and each one is closer, more tilted and more crowded than the one before.', panel=[
 dict(b=[(2, 3), (31, 3), (27, 37.2), (2, 41)], cat='dari balik bahu ibu\nrendah, lensa sedang\njet setitik', t='''FAR. Camera low behind her right shoulder, 50 cm away, looking up and out, tilted 8 degrees. FRONT: her shoulder, the towel and her ear, dark, very large, cut by the left border. MIDDLE: the thin railing crossing at a slant. BACK: a deep canyon of towers and an enormous empty night sky; high up in it one tiny jet, only a bright speck with two wing strokes. Emptiness. Her neck is stretched, she is searching.'''),
 dict(b=[(33, 3), (61, 3), (66, 33.7), (29.3, 37.9)], cat='tegak lurus ke bawah gedung\nlensa sangat lebar\nbanjir ke arah kamera', t='''THE SIXTH FLOOR, THE EIGHTH. Camera hangs under her balcony and looks STRAIGHT DOWN the blue wall, extreme wide lens, all lines racing to a vanishing point far below. FRONT: the underside edge of her balcony and dangling laundry on a line, dark. MIDDLE: balcony below balcony, clearly countable. BACK to MIDDLE: the flood erupts up the wall toward the camera, already past the sixth floor and swallowing the eighth, spikes and three thick ropes stretching at us, torn railings and flower pots thrown ahead of it. Blinding from below.'''),
 dict(b=[(63, 3), (98, 3), (98, 30), (68, 33.4)], cat='lewat jari dan pagar\nsetinggi pagar, miring 12°\njet jauh lebih besar', t='''CLOSER. Camera on the balcony floor right behind the railing, looking up between the bars, tilted 12 degrees the other way. FRONT: her fingers clutching the rail, huge, knuckles tight, and the vertical bars, sharp and dark; the towel begins to lift and crosses the upper corner. MIDDLE: a pane of the open glass door trembles, the reflection of the jet broken into three. BACK: the jet head-on, nose toward us, ten times larger than before, wings banked, tearing a trail of wind between two towers.'''),
 dict(b=dict(bulat=(14.5, 57.8, 10.2)), cat='lurus ke bawah\nlewat sandal ibu\nlantai sepuluh', t='''THE TENTH FLOOR. Round panel, like looking into a well. Camera at her knee looking straight down past her brown sandals and the hem of her dress at the very edge of the balcony. FRONT: her toes over the edge, the bars around the rim. BACK: directly below, two floors down, the boiling flood fills everything, bright veins, spikes shooting up, one rope already curling around the lowest bar, reaching for her heel.'''),
 dict(b=[(30, 40.8), (98, 33), (98, 97), (39.5, 97)], cat='PANEL TERBESAR. dari lantai balkon,\ndi belakang ibu, lensa sangat lebar\nhidung jet memenuhi bingkai', t='''RIGHT THERE. The biggest panel. Camera on the balcony floor behind her, very low, looking up, extreme wide lens, horizon tilted 15 degrees. The jet comes at us from the upper right, its nose passing high above her head: the long pointed nose, seen from slightly below, is gigantic and fills the upper right two thirds, rivets and scratches visible, air intakes like caves, wings leaving the panel on both sides, the small amber canopy far back above the nose. MIDDLE LEFT: she stands small, seen from behind at an angle, leaning into the storm of air, dress and loose hair whipped back, one arm half lifted, not running. The towel has torn off her shoulder. FRONT: broken plant leaves, a rolling pot, glass splinters flying past the lens. FROM BELOW: the flood lights the whole belly of the jet orange, its first spikes rise over the balcony edge. BREAKOUT: the tip of the jet's nose pushes out over the upper end of the LEFT border, high above her, and the towel flies out over the TOP border.'''),
 dict(b=[(2, 76.4), (33.4, 72.9), (37.5, 97), (2, 97)], cat='Raka, sangat dekat dari bawah\nmiring 20°, telapak di kaca', t='''RAKA SCREAMS. Extreme close-up through his canopy glass, camera below his chin, tilted 20 degrees, wide lens. FRONT: his open palm slams against the glass, huge, skin pressed white, thumb on our right. MIDDLE: his face, drained and pale: eyebrows pulled up and together, eyes wide open with the whites showing, wet lower lids, mouth torn open in a shout with teeth and tongue visible, neck tendons standing out, sweat on the temple. Orange light from below across half of the face. In the glass beside the hand a reflection of the blue tower, almost completely golden.''')]),
'puncak': dict(judul='Tepat di depan balkon', bagian='9 dan 10', acuan=['gilang', 'mendekat', 'damar', 'jet', 'gaya'], fakta=['IBU2', 'GILANG', 'JET', 'GEDUNG', 'CAHAYA', 'MALAM'],
 suasana='This page continues directly from the attached page: same jet, same balcony, same night. The wind stops being loud. First two people who only see each other, then the blow, then complete silence.', panel=[
 dict(b=[(2, 3), (40, 3), (36, 33), (2, 36.5)], cat='dari bawah dagu ibu\nhidung jet membayang di atas', t='''SHE KNOWS. Camera at her waist looking up into her face, wide lens. FRONT: the rail and her left hand on it, cut by the border. MIDDLE: her face in strong foreshortening, lit orange from below: eyes full of tears and shining, eyebrows raised in the middle, a trembling smile with parted lips, loose hair and dress torn by the wind. Her RIGHT arm goes up past the camera, open palm high above. BACK: right over her head the dark enormous shadow of the jet's nose against the night.'''),
 dict(b=dict(bulat=(13.5, 55, 10.8)), cat='telapak Gilang di kaca\ndari luar, sangat dekat', t='''HIS HAND. Round panel. Camera outside, a hand's width from the small canopy, looking slightly up. FRONT: GILANG's left palm pressed to the inside of the glass, thumb on our left, breath fog around the fingers. BEHIND it, between thumb and forefinger, one eye overflowing, eyebrow lifted, the corner of a smile that breaks into crying. Curved glass, scratches, orange reflections.'''),
 dict(b=[(2, 74.5), (33, 71), (35, 97), (2, 97)], cat='sepanjang hidung jet\nmata bertemu mata', t='''EYE TO EYE. Camera lies on the nose of the jet beside the canopy and looks along it, very low, tilted 10 degrees: the long nose runs away from us like a bridge and ends an arm's length from the railing. At its far end she leans over the rail toward us, small and clear. FRONT: the canopy frame and the back of GILANG's helmet with the maroon band, close at the left. Both hands raised toward each other on one diagonal. The whole scene glows from below.'''),
 dict(b=[(43, 3), (98, 3), (98, 66), (37, 73)], cat='PANEL TERBESAR. dari bawah, di luar gedung\ndamar menutup seperti ombak pecah', t='''THE BLOW. The biggest panel of the whole scene. Camera floats outside, below the twelfth floor, looking steeply up, wide lens, tilted 12 degrees. CENTRE: the nose of the jet and the balcony almost touching, mother and son reaching toward each other in the gap, small and bright. AROUND THEM: the flood bursts up from below, from the left and from the right at the same time and curls over their heads like a breaking wave seen from inside, crest full of sharp spikes, thick ropes closing like fingers, bright veins, spray, torn railing, plant leaves, glass. Only one last window of dark sky is open above them. The jet's belly and the blue wall blaze orange. BREAKOUT: the crest of the wave and two ropes break out over the TOP and LEFT borders.'''),
 dict(b=[(37.6, 76.2), (68, 72.7), (64, 97), (39.5, 97)], cat='diam total\ndua telapak di dalam damar', t='''SILENCE. Camera very close and level, the only calm shot. Inside solid clear amber: her open right palm from the left, his open left palm behind the curved glass from the right, a finger's width apart. Behind them, soft with depth, both faces, eyes open, peaceful. The towel hangs in mid-flutter, splinters and drops stand still, a tiny warm point of light glows in each chest. No movement at all, no spikes.'''),
 dict(b=[(70, 72.4), (98, 69.2), (98, 97), (66.2, 97)], cat='sangat jauh, dari atas\nsatu titik keemasan', t='''FAR AWAY. Camera very high and very far, looking down on the black city. The dark blue tower is one thin line, and on its side one single golden spark: the balcony and the jet. Around it the flood lies still between the towers like a glowing river. Enormous dark emptiness.''')]),
'janji': dict(judul='Gedung biru dan sebuah janji', bagian='1 dan 2', acuan=['gilang', 'mendekat', 'damar', 'jet', 'gaya'], fakta=['GILANG', 'IBU', 'JET', 'GEDUNG', 'CAHAYA', 'MALAM'],
 suasana='Night over the burning-gold city, cut open by two warm memories, then the flood jumps. The two memories (panels 3 and 4) have warm late-afternoon light, cream and rose colours and softer lines; everything else is night.', panel=[
 dict(b=[(2, 3), (56, 3), (50, 42), (2, 47.5)], cat='dari luar kanopi, miring\nkota terpantul, satu gedung biru', t='''ONE BUILDING. Camera outside the canopy, close, slightly below, tilted 10 degrees, wide lens. FRONT: curved glass with frame, and in it the reflection of the whole glowing city upside down over GILANG's face. MIDDLE: his face turned sharply to the side, eyebrows drawn together, lips pressed, staring past us. BACK, seen past the glass at the right: hundreds of violet towers and between them one faded blue tower with one single warm lamp high up.'''),
 dict(b=[(58, 3), (98, 3), (98, 20), (55.5, 24.2)], cat='celah sempit\nhanya mata Gilang', t='''HIS EYES. Very wide narrow slit, extreme close-up, camera level, long lens. Only GILANG's two eyes and the bridge of his nose behind the visor. No joke left in them: wide open, wet, the pupils fixed, a small blue tower with a lamp reflected in each.'''),
 dict(b=[(55, 27.4), (68, 25.8), (70.5, 54.2), (51.5, 56.6)], cat='kilas balik, hangat\nkursi kosong, setinggi kursi', t='''THE EMPTY CHAIR. Memory. Camera at seat height, very close to an empty folding chair in a crowded grandstand, wide lens. FRONT: the empty seat with a folded paper flag on it, large. MIDDLE and BACK: rows of cheering families on both sides, blurred by distance, all leaning the other way.'''),
 dict(b=[(70, 25.5), (98, 22.2), (98, 51), (72.6, 54)], cat='kilas balik\ndari bawah siku ibu', t='''THE PROMISE. Memory. Camera under the mother's elbow on the same balcony, looking up. FRONT: her elbow and the towel, cut by the border. MIDDLE: a younger GILANG, about sixteen, reversed cap, no helmet, grinning with his whole face, one flat hand flying through the air like a plane right over the camera. She throws her head back laughing.'''),
 dict(b=[(2, 50.7), (49.5, 45.3), (44, 97), (2, 97)], cat='dari trotoar, lurus ke atas\ncahaya melewati kamera', t='''IT JUMPS. Camera lies on the pavement at the foot of a tower and looks straight up its wall, extreme wide lens, windows racing to a point in the sky. The flood explodes out of the street on both sides of the camera and shoots up the wall like a wave thrown upward, branching ropes ahead of it, spikes, exploding windows of light, floor one, three, five. FRONT: a tilted street lamp and a car lifted by the edge of the wave. BREAKOUT: one rope whips out over the RIGHT border.'''),
 dict(b=[(52, 59.8), (98, 54.2), (98, 97), (46.2, 97)], cat='dari bawah tuas\nbuku jari memutih', t='''NOTHING HE CAN DO. Camera on the cockpit floor looking up, wide lens. FRONT: GILANG's fist on the control stick, gigantic, knuckles white, tendons tight, the stick shaking. MIDDLE: his chest and harness. BACK, small above: his chin and open mouth, gasping, and through the canopy the orange glow climbing on a tower.''')]),
'barisan': dict(judul='Keluar dari barisan', bagian='3 sampai 6', acuan=['gilang', 'raka', 'bayu', 'mendekat', 'damar', 'jet', 'gaya'], fakta=['GILANG', 'RAKA', 'BAYU', 'IBU', 'JET', 'GEDUNG', 'CAHAYA', 'MALAM'],
 suasana='Speed and shouting in the upper half, intimacy in the lower half.', panel=[
 dict(b=[(2, 3), (60, 3), (66, 38), (2, 46)], cat='dari atap, lurus ke atas\nempat jet, satu patah tajam', t='''HE BREAKS AWAY. Camera on a rooftop looking steeply up, wide lens, tilted 14 degrees. Four jets roar over us, bellies lit orange. Three stay together; the fourth, nearest and largest, snaps away to the left with its wings almost vertical, vapour tearing off the wing tips. FRONT: a dark antenna and roof edge bending in the wind. BREAKOUT: the wing of the breaking jet cuts out over the BOTTOM border.'''),
 dict(b=[(62, 3), (98, 3), (98, 34), (68, 37.7)], cat='Raka menoleh cepat\ndari samping bawah', t='''RAKA'S HEAD WHIPS ROUND. Camera beside his shoulder, below eye level, tilted 15 degrees. FRONT: shoulder strap and the flying end of the red scarf. MIDDLE: his face just turned to us, eyes huge, eyebrows shot up, mouth already open calling a name, a strand of hair across the forehead. BACK: through the glass one jet falling away.'''),
 dict(b=[(2, 49.2), (35, 45.2), (30, 97), (2, 97)], cat='dari bawah dagu Gilang\nsenyum yang bergetar', t='''THE WORST SMILE. Extreme close-up from below his chin, wide lens. GILANG's face, one half blazing orange from the city, the other half in blue-black shadow. The mouth forces a smile, the lower lip trembles and is caught by a tooth, cheeks cramped, nostrils wide, eyes brim-full of tears he holds back, looking straight ahead.'''),
 dict(b=dict(bulat=(46.5, 61, 9.8)), cat='satu kaca kacamata Bayu\njet mengecil di dalamnya', t='''BAYU'S LENS. Round panel exactly the size of one goggle lens: brass rim with scratches around the edge, and in the curved glass a small jet flying away over the golden city. Below the rim a strip of cheek with one wet track.'''),
 dict(b=[(60, 41.9), (98, 37.4), (98, 63), (58.5, 67.7)], cat='tangan mencengkeram saku\nbibir terbuka, dari bawah', t='''NO WORDS. Camera low at his belt looking up, wide lens. FRONT: BAYU's bare hand clutches the chest pocket so hard that the cloth folds like a star around it and a corner of the old photo bends. ABOVE: chin trembling, lips open without a sound, wet cheeks, the lower rim of the goggles.'''),
 dict(b=[(33, 82), (36, 79.5), (98, 70.9), (98, 97), (31.5, 97)], cat='lantai dapur, lewat kaki meja\nibu di ambang balkon', t='''A POCKET OF HOME. Camera on the kitchen floor, looking up past a table leg, wide lens, tilted 6 degrees. FRONT: the dark table leg, and at the left the round belly of a shiny pot on the stove, in its curved reflection the flood creeping up the tower opposite. MIDDLE: the yellow lamp swinging a little, long warm shadows, a cup. BACK: small in the frame of the balcony door the mother from behind, towel on her left shoulder, neck bent back, under a gigantic night sky.''')]),
'reaksi': dict(judul='Satu tempat kosong', bagian='11 dan 12', acuan=['raka', 'togar', 'bayu', 'puncak', 'damar', 'jet', 'gaya'], fakta=['TOGAR', 'RAKA', 'BAYU', 'JET', 'CAHAYA', 'MALAM'],
 suasana='Grief without a sound. Faces are pushed so close that they barely fit the panels.', panel=[
 dict(b=[(2, 3), (52, 3), (45, 52), (2, 57)], cat='wajah Togar, sangat dekat\nsedikit dari bawah', t='''TOGAR. Extreme close-up slightly from below, wide lens. His big face crumples like a lost little boy's: inner eyebrows pushed high, forehead in folds, eyes swimming, lower lip pushed out and trembling, chin dimpled, a heavy tear hanging from the lower lid. FRONT: curved canopy glass over one side of the face, in it, clear of his eyes, the golden tower with the hanging jet.'''),
 dict(b=[(54.5, 3), (98, 3), (98, 36), (49.8, 41.6)], cat='Raka hancur\nmiring, tangan di kaca', t='''RAKA BREAKS. Close-up from the side and below, tilted 12 degrees. His mouth is still open from the last call but no sound comes, jaw hanging, eyebrows collapsed, eyes red and unblinking, tears running straight down to the chin and dripping. FRONT: his palm still on the glass, fingers slowly bending.'''),
 dict(b=dict(bulat=(13.5, 78, 11)), cat='Bayu, kacamata penuh emas\nair mata dari bawahnya', t='''BAYU. Round panel. Tight on both goggles from slightly below, the lenses completely filled with golden light, no eyes. Tears run out under the rims, lips pressed and shaking, nose wrinkled.'''),
 dict(b=[(28, 58), (46.4, 54.9), (49.3, 44.8), (98, 39.1), (98, 97), (27.5, 97)], cat='PANEL TERBESAR. dari jalan, ke atas\ntiga jet, satu celah, damar menjulur', t='''ONE EMPTY PLACE. The biggest panel. Camera low in the street between towers, looking up, extreme wide lens, tilted 8 degrees. HIGH ABOVE: three jets from below in a formation made for four, the empty place clear and wide, only night sky in it. LEFT: the blue tower, golden to the roof, with the small hanging jet at its side. FRONT: the flood is not finished: a new wave rises between the towers toward the camera and toward the jets, spikes and ropes grasping upward, lighting everything from below. BREAKOUT: one rope reaches over the LEFT border toward the round panel, without touching the face.''')]),
}
URUT = ['janji', 'barisan', 'mendekat', 'puncak', 'reaksi']
AC = {'gilang': 'manga/desain/gilang.png : GILANG. Di sini memakai helm.', 'raka': 'manga/desain/raka.png : RAKA. Di sini memakai helm.', 'togar': 'manga/desain/togar.png : TOGAR. Di sini memakai helm.', 'bayu': 'manga/desain/bayu.png : BAYU.',
 'damar': 'manga/acuan/damar-dari-game.png : CAHAYA dan KOTA MALAM. Tangkapan layar gamenya. Banjir amber, urat terang, cipratan runcing, dan sulurnya harus terasa seperti ini, digambar dengan pixel yang lebih halus.', 'jet': 'manga/acuan/jet-depan-dari-game.png : bentuk JET dari depan, juga dari game.', 'gaya': 'manga/fase-1/1.1/lembar-2.png : GAYA GAMBAR dan energi halamannya. Bukan tempat atau siangnya.',
 'mendekat': f'{R}/halaman-mendekat.png : versi yang dipilih pemilik game. Ibu Gilang, balkon, bentuk dan sudut jet, dan malamnya, harus sama.', 'puncak': f'{R}/halaman-puncak.png : gedung biru dan jet yang tergantung, harus sama.'}

def titik(b, w=W, h=H):
    if isinstance(b, dict): x, y, r = b['bulat']; r = r * w / 100; return [(x * w / 100 + r * math.cos(a / 60 * math.pi), y * h / 100 + r * math.sin(a / 60 * math.pi)) for a in range(120)]
    return [(x * w / 100, y * h / 100) for x, y in b]

def dalam(p, q):  # titik di dalam poligon
    x, y = q; c = False
    for (a, b), (d, e) in zip(p, p[1:] + p[:1]):
        if (b > y) != (e > y) and x < (d - a) * (y - b) / (e - b) + a: c = not c
    return c

def muat(b, rasio=844 / 390):
    """lebar kotak layar HP terbesar yang seluruhnya di dalam panel, boleh diputar sampai 12 derajat"""
    p = titik(b); xs, ys = zip(*p); best = (0, 0)
    for sd in range(-12, 13, 3):
        c, s = math.cos(math.radians(sd)), math.sin(math.radians(sd))
        for i in range(1, 14):
            for j in range(1, 14):
                x, y = min(xs) + (max(xs) - min(xs)) * i / 14, min(ys) + (max(ys) - min(ys)) * j / 14; lo, hi = 0, 1500
                while hi - lo > 6:
                    w = (lo + hi) / 2; h = w / rasio; ok = all(dalam(p, (x + u * c - v * s, y + u * s + v * c)) for u, v in [(k * w / 8, t * h / 2) for k in range(-4, 5) for t in (-1, 1)] + [(k * w / 2, 0) for k in (-1, 1)]); lo, hi = (w, hi) if ok else (lo, w)
                best = max(best, (lo, sd))
    return best

def teks(n):
    h = HAL[n]; ac = [AC[a] for a in h['acuan'] if a in AC] + [f'{R}/tata-letak-{n}.png : bentuk dan letak panelnya. Warna abunya cuma tempat gambar.']; jm = len(h['panel'])
    def bentuk(b): return 'round panel' if isinstance(b, dict) else f'{len(b)}-sided slanted panel'
    def letak(b): xs, ys = zip(*titik(b, 100, 100)); return f"{'left' if sum(xs) / len(xs) < 38 else 'right' if sum(xs) / len(xs) > 62 else 'centre'}, {'top' if sum(ys) / len(ys) < 36 else 'bottom' if sum(ys) / len(ys) > 66 else 'middle'}"
    return f'''Amber Wing, misi 2.1, cutscene tengah: halaman "{h['judul']}" (bagian narasi {h['bagian']}), {jm} panel dalam satu halaman manga.

Buat SATU gambar dengan alat pembuat gambar (image generation) bawaanmu, bukan lewat kode. Kalau alat itu tidak tersedia, berhenti dan katakan.
CEK DULU: kalau {R}/halaman-{n}.png sudah ada di branch codex/manga dan aku tidak meminta perbaikan, berhenti.

GAMBAR ACUAN (sertakan semua, jangan dibuat ulang):
{chr(10).join('- ' + a for a in ac)}
JANGAN memakai {R}/utuh-1.png, utuh-2.png, atau utuh-3.png sebagai acuan. Ketiganya ditolak.

PROMPT GAMBAR:
"""
{GAYA}

{chr(10).join('- ' + FAKTA[f] for f in h['fakta'])}

MOOD OF THIS PAGE: {h['suasana']}

{(chr(10) * 2).join(f"PANEL {i} ({letak(p['b'])}, {bentuk(p['b'])}). {p['t']}" for i, p in enumerate(h['panel'], 1))}
"""

HEMAT: satu kali pembuatan, tanpa variasi. Setelah jadi, periksa: jumlah panel {jm}, bentuk miringnya mengikuti tata letak, kamera tiap panel sesuai, cahayanya banjir tebal yang bergolak, wajahnya kuat.
Ulangi SATU kali saja, dan hanya kalau panelnya menjadi kotak-kotak rata, cahayanya menjadi garis tipis atau kabut, langitnya senja, jet yang datang terlihat dari belakang, tangan salah, mata Bayu terlihat, atau ada wajah netral. Kekurangan lain cukup sebutkan.
SIMPAN hasil asli tanpa diperkecil ke {R}/halaman-{n}.png, commit dan push ke codex/manga. Jangan mengubah berkas lain, jangan membuat pull request.
'''

if __name__ == '__main__':
    try: F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s); F(20)
    except OSError: F = lambda s: ImageFont.load_default(s)
    for n, h in HAL.items():
        a = Image.new('RGB', (W, H), '#fff6e6'); d = ImageDraw.Draw(a); s = a.copy(); e = ImageDraw.Draw(s); besar = max(range(len(h['panel'])), key=lambda i: muat(h['panel'][i]['b'])[0])
        for i, p in enumerate(h['panel']):
            q = titik(p['b']); d.polygon(q, fill='#b9b6c4'); d.line(q + q[:2], fill='#1c1e39', width=6, joint='curve'); w, sd = muat(p['b'])
            e.polygon(q, fill='#ffd766' if i == besar else ('#8fb7c9', '#a99bc9')[i % 2]); e.line(q + q[:2], fill='#1c1e39', width=6, joint='curve'); cx, cy = sum(x for x, _ in q) / len(q), sum(y for _, y in q) / len(q)
            e.text((cx, cy - 34), str(i + 1), font=F(54), fill='#1c1e39', anchor='mm'); e.multiline_text((cx, cy + 40), p['cat'] + f"\n[HP {round(w)} px]", font=F(19), fill='#1c1e39', anchor='mm', align='center')
        a.save(f'{D}/tata-letak-{n}.png'); s.save(f'{D}/sketsa-{n}.png'); open(f'{D}/halaman-{n}-prompt.txt', 'w').write(teks(n)); print(n, [round(muat(p['b'])[0]) for p in h['panel']], len(teks(n)), 'huruf')
    open(f'{D}/KIRIM-KE-CX.txt', 'w').write(f'''Amber Wing, misi 2.1, cutscene tengah "Balkon lantai dua belas": 5 halaman manga dinamis.

STATUS: HALAMAN 1 SELESAI (versi pertama, dipilih pemilik game). HALAMAN 2 sampai 5 DITUNDA, karena naskahnya sedang dipendekkan. Kalau baris STATUS ini masih menulis DITUNDA, jangan membuat gambar apa pun. Berhenti dan katakan.

BERUBAH: utuh-1, utuh-2, dan utuh-3 DITOLAK. Jangan diperbaiki, jangan ditiru, jangan dipakai sebagai acuan. Berkas barunya bernama halaman-*.png, jadi yang lama tidak tertimpa dan tidak dianggap sudah selesai.

BRANCH: codex/manga. Gabungkan dulu perubahan terbaru dari claude/dazzling-ritchie-0w5tpo.

HALAMAN 1 sudah jadi: {R}/halaman-mendekat.png. Jangan dibuat ulang.

Halaman berikutnya, satu per satu, masing-masing hanya setelah aku menulis "lanjut", dan berhenti lagi sesudahnya:
HALAMAN 2: {R}/halaman-puncak-prompt.txt -> {R}/halaman-puncak.png
HALAMAN 3: {R}/halaman-janji-prompt.txt -> {R}/halaman-janji.png
HALAMAN 4: {R}/halaman-barisan-prompt.txt -> {R}/halaman-barisan.png
HALAMAN 5: {R}/halaman-reaksi-prompt.txt -> {R}/halaman-reaksi.png

ATURAN
- Satu gambar satu kali pembuatan, tanpa variasi. Aturan mengulang ada di tiap berkas.
- Commit dan push setiap satu halaman selesai. Jangan mengubah berkas lain, jangan membuat pull request.
''')
