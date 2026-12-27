#!/usr/bin/env python3
"""Bunyi alat penerjemah: satu klik lembut dan dengung tipis, 0,3 detik, selalu sama. Keluaran: manga/efek/penerjemah.wav dan .mp3"""
import os, subprocess, wave
import numpy as np
L = 48000; t = np.arange(int(.30 * L)) / L; r = np.random.default_rng(7)
klik = r.normal(size=len(t)) * np.exp(-t / .0018) * .22 + np.sin(2 * np.pi * 2100 * t) * np.exp(-t / .006) * .30
u = np.clip((t - .02) / .05, 0, 1) * np.clip((.30 - t) / .14, 0, 1); f = 620 + 60 * np.clip((t - .02) / .12, 0, 1); p = 2 * np.pi * np.cumsum(f) / L
dengung = (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * u ** 1.5 * .16 * (1 + .18 * np.sin(2 * np.pi * 27 * t))
x = klik + dengung; x[:48] *= np.linspace(0, 1, 48); x[-480:] *= np.linspace(1, 0, 480); x *= .32 / np.abs(x).max()
d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'manga', 'efek'); os.makedirs(d, exist_ok=True)
with wave.open(d + '/penerjemah.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(L); w.writeframes((x * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/penerjemah.wav', '-b:a', '128k', d + '/penerjemah.mp3'], check=True)
