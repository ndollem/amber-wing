"""Tambahan untuk teks CX Fase 6. Sebagian besar aturannya sama dengan Fase 5 (bersama5.py)."""
import os, sys
A6 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, f'{A6}/../fase-5')
from bersama5 import *
G_BIRU = 'manga/fase-5/5.4/halaman-biru.png : GAYA GAMBAR, dan warna BIRU langitnya. Orang dan tempatnya tidak dipakai. Kalau berkas ini belum ada, pakai manga/fase-3/3.4/halaman-subuh-gabungan.png hanya untuk gaya gambar.'
G_FOTO = 'manga/fase-1/1.2/halaman-aula.png : hanya BALIK FOTO TUA di panel bulat bawah: warna kertas dan tepi sobeknya.'
F_HG6 = 'THE LOWER HANGAR, deep in the ship, at night: a dark iron hall, wet floor with shallow puddles like black mirrors, ONE lamp with a plain metal shade hanging on a cable from the ceiling, a thin pull chain with a small ring hanging from it; everything outside its round cone of warm light is dark violet-blue. High above, one big square open hatch.'
F_WR = 'THE WRECK is only visible where a panel names it: the low rim of an open cockpit, smooth dull teal glass, cracked, with honey-coloured canopy petals folded outward; sea water drips from it.'
F_PO = 'WHERE THEY ARE: RAKA lies on his back, half sitting, in the low cockpit of THE WRECK, his HEAD at the LEFT side of the picture, his feet toward the RIGHT, the rim is as high as a kneeling man\'s hip. BAYU kneels on the FAR side of him and faces us. SEKAR stands at the RIGHT. THE MARSHAL later kneels on the NEAR side and turns his back to us. This never changes.'
F_RK = 'RAKA: exactly the attached new sheet: very thin and pale, the dull teal glass suit, helmet with the cracked amber visor pushed up over his forehead, dark damp hair, HALF of a faded red scarf around his neck with one torn end. One thin line of blood at the corner of his mouth. Gentle, tired, still a little cheeky. No translator.'
F_DR = 'THE WOUND is at his LEFT side under the ribs and is NEVER shown: only BAYU\'s hands pressing there, a little dark red between the fingers.'
F_B60 = F_BB.replace('BAYU IN THIS PHASE: exactly the attached new sheet: the same slim young man, now in a NEW crisp violet', 'BAYU TONIGHT: the NEW uniform of the attached new sheet, but on his head his OLD patched dark red-brown leather cap and his OLD scratched round goggles from the old sheet: a crisp violet').replace(', a WHITE leather flight cap with two hanging ear flaps, and shining new goggles with silver rims', '. No white cap')
F_M6 = 'MARSHAL ADIWANGSA: his sheet, the older man on the RIGHT half, but BAREHEADED, grey hair in disorder, stooped, hollow cheeks, violet uniform with dark red piping. A dark glove on his LEFT hand only; his RIGHT hand is bare and old. No translator.'
F_SH = 'THE CHILD\'S SHOE: exactly the attached picture: one small old DARK BROWN LEATHER ankle boot of a child, laces tied in a bow. Only one, for the left foot.'
G_SH = pf + 'sepatu-anak.png : SEPATU ANAK, cuma sebelah.'
F_TI = 'THE MOTHER: exactly the attached new sheet, twenty-eight, cream lace kebaya, brown batik skirt, cream shawl wrapped twice.'
F_DM6 = F_DM
_dasar_lembar = lembar
def lembar6(*a, **k):
    """halaman Fase 6: pesawat tua boleh terlihat hanya sebagai potongan yang ditulis di panelnya"""
    return _dasar_lembar(*a, **k)
