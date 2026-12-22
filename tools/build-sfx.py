# Merakit efek suara dari rekaman CC0 (sumbernya di public/audio/KREDIT.md).
# python3 tools/build-sfx.py <folder rekaman> public/audio
import subprocess, sys, os, numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]; SR = 32000; rng = np.random.default_rng(7)

def load(name, rate=1.0):
    """rate < 1 = diputar lebih lambat: lebih rendah dan lebih besar"""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SRC}/{name}', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32).astype(float); x = x / (abs(x).max() + 1e-9)
    e = abs(x) > 0.02; x = x[max(0, e.argmax() - 60):] # buang hening di awal supaya tepat waktu
    return np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def band(x, lo=0, hi=SR):
    n = len(x); p = np.fft.rfft(x, n * 2); f = np.fft.rfftfreq(n * 2, 1 / SR) + 1e-6
    return np.fft.irfft(p / np.sqrt(1 + (lo / f) ** 6) / np.sqrt(1 + (f / hi) ** 4), n * 2)[:n]
def env(x, hold, tau): t = np.arange(len(x)) / SR; return x * np.where(t < hold, 1, np.exp(-(t - hold) / tau))
def rise(x, t): n = min(len(x), int(t * SR)); y = x.copy(); y[:n] *= np.linspace(0, 1, n) ** 2; return y
def sweep(x, f0, f1):
    """tapis rendah yang bergerak: benda menjauh terdengar makin tumpul"""
    k = 6; w = np.linspace(0, k - 1, len(x)); y = np.zeros(len(x))
    for i in range(k): y += band(x, 0, f0 * (f1 / f0) ** (i / (k - 1))) * np.clip(1 - abs(w - i), 0, 1)
    return y
def mix(dur, *parts):
    y = np.zeros(int(dur * SR))
    for at, gain, x in parts: i = int(at * SR); n = min(len(x), len(y) - i); y[i:i + n] += gain * x[:n]
    return y
def outdoors(x, amount=0.35, tail=1.6):
    """gema alam terbuka: beberapa pantulan bukit + ekor yang makin tumpul"""
    n = int(tail * SR); t = np.arange(n) / SR; h = band(rng.standard_normal(n) * np.exp(-t / (tail / 4)), 60, 1400) * 0.05
    for d, g in ((0.11, .5), (0.19, .38), (0.31, .3), (0.47, .2), (0.72, .13)): h[int(d * SR):int(d * SR) + 40] += g * np.hanning(40) / 14
    m = len(x) + n; w = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[:len(x)]
    return x + amount * w * (abs(x).max() / (abs(w).max() + 1e-9))
def save(name, x, drive=1.6, level=0.95):
    x = band(x, 28, 15000); x = np.tanh(x / abs(x).max() * drive); x = x / abs(x).max() * level
    n = int(0.06 * SR); x[-n:] *= np.linspace(1, 0, n)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', f'{OUT}/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)

W = 'weapons_'; B = '25-CC0-bang-sfx_cannon_0'; K = 'sci-fi-sounds_Audio_explosionCrunch_00'; S = '40-cc0-water-splash-slime-sfx_splash_'
rumble = load('stargate-sample-pack_fugue-state-audio_found-sounds_thunde.wav' if os.path.exists(f'{SRC}/stargate-sample-pack_fugue-state-audio_found-sounds_thunde.wav') else 'stargate-sample-pack_fugue-state-audio_found-sounds_thunder.wav', 0.9)
roll = rumble[int(1.2 * SR):]
def debris(names, n, t0, t1, gain, rate=(.5, .9)):
    return [(rng.uniform(t0, t1), gain * rng.uniform(.4, 1), env(load(names[rng.integers(len(names))], rng.uniform(*rate)), .02, .16)) for _ in range(n)]
METAL = [f'impactMetal_heavy_00{i}.ogg' for i in range(5)] + [f'bfh1_metal_hit_0{i}.ogg' for i in range(1, 7)]

for i, (c, g, r) in enumerate([('1', 'gren_strong_explosion1', .8), ('4', 'rocket_strong_explosion', .92), ('2', 'gren_strong_explosion2', .7)], 1):
    save(f'land{i}', outdoors(mix(3.2,
        (0, .9, load(f'{B}{c}.ogg', .85)), (.01, 1.2, load(f'{W}{g}.ogg', r)), (.02, .8, load(f'{K}{i}.ogg', .75)),
        (.0, .7, env(load('sci-fi-sounds_Audio_lowFrequency_explosion_000.ogg', 1.1), .3, .35)),
        (.12, .55, env(rise(roll[(i - 1) * SR:], .1), .7, .8)), *debris([f'{B}{j}.ogg' for j in '35'], 7, .35, 1.3, .1, (.5, .8)))), 2.0)
for i, (a, b, c) in enumerate([('01', '05', '12'), ('07', '13', '08')], 1):
    rain = load('loop_rain.ogg')
    save(f'water{i}', outdoors(mix(3.0,
        (0, .75, band(load(f'{B}2.ogg', .7), 0, 900)), (0, .6, band(load(f'{W}gren_strong_explosion1.ogg', .7), 0, 500)),
        (.03, .9, load(f'{S}{a}.ogg', .5)), (.10, .9, load(f'{S}{b}.ogg', .42)), (.24, .7, load(f'{S}{c}.ogg', .55)), (.5, .5, load(f'{S}11.ogg', .6)),
        (.25, .38, env(rise(band(rain, 500, 7000), .35), .9, .55))), .2), 1.5)
for i, g in enumerate(['gren_strong_explosion2', 'rocket_strong_explosion'], 1):
    save(f'air{i}', outdoors(mix(2.4, (0, .8, load(f'{B}{i}.ogg')), (0, 1, load(f'{W}{g}.ogg', 1.05)), (.1, .4, env(rise(roll[i * SR:], .1), .4, .5))), .45), 1.6)
for i in (1, 2):
    save(f'kill{i}', outdoors(mix(3.4,
        (0, .9, load(f'{B}{i * 2}.ogg', .9)), (.0, 1.1, load(f'{W}rocket_strong_explosion.ogg', .85)), (.22, .9, load(f'{W}gren_strong_explosion{i}.ogg', .75)),
        (.1, .5, env(rise(roll[i * SR:], .1), .6, .7)), *debris(METAL, 12, .08, 1.5, .26))), 1.9)
hurt = mix(1.9, (0, 1, load(f'{B}4.ogg', .8)), (0, .9, load(f'{W}gren_strong_explosion1.ogg', .9)), *[(t, .55, load(METAL[k], .6)) for k, t in enumerate((.0, .05, .16, .3, .52))])
save('hurt', outdoors(hurt, .2), 2.0)
# peluncuran: letupan pendorong, lalu roket menjauh (nada turun, makin tumpul)
fly = load(f'{W}rocket_fly_strong.ogg')
for i, r in enumerate((.92, 1.04), 1):
    whoosh = np.concatenate([load(f'{W}rocket_fire_strong.ogg', r * .8), np.zeros(SR)])
    away = sweep(np.interp(np.cumsum(np.linspace(1.25, .62, int(1.9 * SR))) % (len(fly) - 1), np.arange(len(fly)), fly), 9000, 500)
    hiss = sweep(band(rng.standard_normal(int(1.9 * SR)), 900, 9000) * .22, 9000, 700)
    save(f'launch{i}', outdoors(mix(2.1, (0, .5, env(load(f'{B}1.ogg', .9), .05, .1)), (0, 1.1, whoosh), (.05, .75, env(rise(away, .1), .35, .42)), (.03, .8, env(rise(hiss, .05), .3, .38))), .25), 1.7)
# misil musuh lewat: mendekat lalu menjauh (efek Doppler)
n = int(1.3 * SR); t = np.linspace(-1, 1, n); rate = 1.05 - .33 * np.tanh(t * 5); body = np.interp(np.cumsum(rate) % (len(fly) - 1), np.arange(len(fly)), fly) + band(rng.standard_normal(n), 700, 6000) * .14
save('flyby', body / (1 + (t * 5.5) ** 2), 1.3)
swish = lambda f, r: load(f, r)
save('roll', mix(1.0, (0, .9, swish('Combo_1.wav', .5)[:SR]), (.08, .7, swish('Gentle_Swish.wav', .4)), (.0, .3, np.hanning(int(.9 * SR)) * band(rng.standard_normal(int(.9 * SR)), 250, 1600))), 1.2)
save('flare', mix(1.5, *[(k * .07, .6, env(load(f'{B}3.ogg', 1.2 + .08 * k), .03, .05)) for k in range(6)], *[(.03 + k * .07, .5, env(rise(sweep(band(rng.standard_normal(SR), 1500, 9000) * .3, 9000, 2200), .02), .15, .2)) for k in range(6)]), 1.5)
print(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT) if f.endswith('.mp3')) // 1024, 'KB')
