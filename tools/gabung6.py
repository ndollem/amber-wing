#!/usr/bin/env python3
"""Selesaikan bentrokan yang selalu sama saat menggabungkan sesi Fase 4 atau 5: kedua sisi dipakai di CHANGELOG, daftar impor, dan daftar misi. Sisanya diselesaikan dengan tangan."""
import re, subprocess, sys
def blok(p, f):
    s = open(p).read(); n = [0]
    def g(m): n[0] += 1; return f(m.group(1), m.group(2))
    s = re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', g, s, flags=re.S); open(p, 'w').write(s); return n[0]
for p in sys.argv[1:]: print(p, blok(p, lambda a, b: a + b))
