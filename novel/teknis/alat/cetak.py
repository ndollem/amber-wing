"""Daftar gambar -> PDF vektor dengan kotak potong, lebihan potong, dan huruf tertanam.
Pakai: python3 alat/cetak.py <nama> [folder hasil]"""
import json, sys, os
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject
akar = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); nama = sys.argv[1]; folder = sys.argv[2] if len(sys.argv) > 2 else f'{akar}/hasil'
d = json.load(open(f'/tmp/{nama}.daftar.json')); MM = 72 / 25.4; L = d['luber']; W, H = d['lebar'] + 2 * L, d['tinggi'] + 2 * L
for f in {'biasa'} | {o['f'] for o in d['isi'] if o['t'] == 'teks'}: pdfmetrics.registerFont(TTFont(f, f'{akar}/huruf/{f}.ttf'))
def tulis(keluar, x0, x1):
    """x0, x1: bagian lembar (mm) yang masuk halaman ini; x0 = tepi kiri jadi"""
    w = (x1 - x0) + 2 * L; c = Canvas(keluar, pagesize=(w * MM, H * MM), pageCompression=1, initialFontName='biasa'); c.setTitle(d['judul']); c.setAuthor('Amber Wing'); c.setLineCap(1); c.setLineJoin(1)
    X = lambda x: (x - x0 + L) * MM; Y = lambda y: (d['tinggi'] + L - y) * MM
    for o in d['isi']:
        if o['t'] == 'isi':
            p = c.beginPath()
            for l in o['d']:
                p.moveTo(X(l[0][0]), Y(l[0][1])); [p.lineTo(X(a), Y(b)) for a, b in l[1:]]; p.close()
            c.setFillColor(HexColor(o['warna'])); c.setFillAlpha(o.get('op') or 1)
            if o.get('tepi'): c.setStrokeColor(HexColor(o['warna'])); c.setLineWidth(o['tepi'] * MM); c.setDash()
            c.drawPath(p, stroke=1 if o.get('tepi') else 0, fill=1, fillMode=0)
        elif o['t'] == 'garis':
            p = c.beginPath(); p.moveTo(X(o['p'][0][0]), Y(o['p'][0][1])); [p.lineTo(X(a), Y(b)) for a, b in o['p'][1:]]
            c.setStrokeColor(HexColor(o['warna'])); c.setLineWidth(o['w'] * MM); c.setDash([v * MM for v in o['putus']] if o.get('putus') else []); c.drawPath(p, stroke=1, fill=0)
        else:
            c.saveState(); c.setFillAlpha(1); c.setFillColor(HexColor(o['warna'])); c.translate(X(o['x']), Y(o['y'])); c.rotate(-(o.get('putar') or 0)); geser = {'kiri': 0, 'tengah': -o['w'] / 2, 'kanan': -o['w']}[o['rata']] * MM
            t = c.beginText(geser, 0); t.setFont(o['f'], o['pt']); t.setCharSpace((o.get('rapat') or 0) * o['pt']); t.textOut(o['s']); c.drawText(t); c.restoreState()
    c.save(); r = PdfReader(keluar); q = PdfWriter(); g = r.pages[0]; g.trimbox = RectangleObject([L * MM, L * MM, (w - L) * MM, (H - L) * MM]); g.bleedbox = RectangleObject([0, 0, w * MM, H * MM]); q.add_page(g); q.add_metadata({'/Title': d['judul'], '/Author': 'Amber Wing'}); q.write(keluar)
tulis(f'{folder}/{nama}.pdf', 0, d['lebar'])
if d.get('lipat'):
    tulis(f'{folder}/{nama}-kiri.pdf', 0, d['lipat']); tulis(f'{folder}/{nama}-kanan.pdf', d['lipat'], d['lebar'])
