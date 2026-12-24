#!/usr/bin/env python3
"""Fon müziği ve efektleri sıfırdan sentezler (örnek ses yok).
kullanım: muzik.py <zaman.json> <fon.wav> <efekt.wav>   zaman.json: {DURATION, SFX, LIGHT0, FLIP}
0–9,4 sn: alçak ve gergin (re pedalı, küçük ikili, kalp atışı, saat tıkırtısı) → LIGHT0: sıcak, açık majör."""
import json, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
Z = json.load(open(sys.argv[1]))
D, L0, FLIP = Z["DURATION"], Z["LIGHT0"], Z["FLIP"]
N = int(round(D * SR))
rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
filt = lambda x, f, kind="low", o=2: sosfilt(butter(o, f, kind, fs=SR, output="sos"), x)

def add(buf, x, t, pan=0.0, g=1.0):
    i = int(round(t * SR))
    if i >= N: return
    x = x[: N - i] * g
    buf[0, i:i + len(x)] += x * np.cos((pan + 1) * np.pi / 4)
    buf[1, i:i + len(x)] += x * np.sin((pan + 1) * np.pi / 4)

def env(n, a, r):
    e = np.ones(n); a = int(a * SR); r = int(r * SR)
    e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2; e[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return e

def tone(f, d, harm, det=0.0, glide=None):
    t = np.arange(int(d * SR)) / SR
    ph = 2 * np.pi * np.cumsum(np.full(len(t), f * (1 + det)) if glide is None else glide * (1 + det)) / SR
    return sum(a * np.sin((k + 1) * ph + rng.uniform(0, 6)) for k, a in enumerate(harm))

dry, wet = np.zeros((2, N)), np.zeros((2, N))

# ── 1) gergin bölüm ──
end = L0 - 0.18
n = int(end * SR); t = np.arange(n) / SR
bend = 2 ** (-np.clip((t - 7.05) / 2.2, 0, 1) / 12)                 # 3. sahnede yarım ses çöküş
saw = [1 / (k + 1) for k in range(10)]
for m, g, p in ((38, .5, 0), (45, .30, -.4), (50, .28, .4), (51, .16, .1)):
    for det, dp in ((-.003, -.3), (.003, .3)):
        x = filt(tone(hz(m), end, saw, det, hz(m) * bend), 420)
        x *= env(n, .05, .5) * (.78 + .22 * np.sin(2 * np.pi * 1.25 * t - 1.5)) * np.interp(t, [0, 6, 9.5], [.8, 1, .7])
        add(dry, x[:n], 0, p + dp, g)
for b in np.arange(0, 9.0, .8):                                     # kalp atışı
    for dt, g in ((0, .9), (.22, .55)):
        q = np.arange(int(.25 * SR)) / SR
        add(dry, np.sin(2 * np.pi * (62 * q + 3 * (1 - np.exp(-q * 30)))) * np.exp(-q * 16) + .25 * np.sin(2 * np.pi * 124 * q) * np.exp(-q * 22), b + dt, 0, g)
for j, b in enumerate(np.arange(0, 7.0, .4)):                       # saat tıkırtısı
    q = np.arange(int(.05 * SR)) / SR
    add(wet, filt(rng.standard_normal(len(q)), [1800, 4200], "band") * np.exp(-q * 130), b, -.3 if j % 2 else .3, .22 if j % 2 else .32)

# ── 2) sıcak bölüm: 0,4 sn vuruş, akor 3,2 sn ──
B = .4
CH = [(38, (57, 62, 64, 66)), (43, (55, 59, 62, 66)), (47, (57, 59, 62, 66)), (43, (59, 62, 64, 67)), (45, (57, 61, 64, 66)), (38, (57, 62, 66, 69))]
start = [L0 + i * 8 * B for i in range(len(CH))]
for i, (bass, notes) in enumerate(CH):
    s = start[i]; d = (start[i + 1] if i + 1 < len(CH) else D) - s + (.5 if i + 1 < len(CH) else 0)
    if d <= .3: continue
    m = int(d * SR)
    for j, nt in enumerate(notes):
        for det, p in ((-.002, -.6), (.002, .6)):
            add(wet, filt(tone(hz(nt), d, [1, .32, .16, .08, .04], det), 2400)[:m] * env(m, .12, .5), s, p * (.4 + .2 * j), .16)
    add(dry, tone(hz(bass), d, [1, .5, .22, .08])[:m] * env(m, .04, .4), s, 0, .34)
pat = [0, 2, 1, 3, 2, 4, 3, 1]                                      # kırık akor (yanma adımlarıyla aynı vuruşta)
for q in range(int((D - 1.0 - L0) / (B / 2))):
    tt = L0 + q * B / 2; notes = CH[min(int((tt - L0 + 1e-6) // (8 * B)), len(CH) - 1)][1]
    p = pat[(q + (q // 8) * 3) % 8]; nt = notes[p % 4] + 12 * (1 + p // 4)
    x = np.arange(int(.7 * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * hz(nt) * h * x) * np.exp(-x * (5 + 4 * h)) for h, a in ((1, 1), (2, .35), (3, .12)))
    y[:96] *= np.linspace(0, 1, 96)
    add(wet, y, tt, .45 * np.sin(q * 1.3), .30 if q % 2 == 0 else .19)
for q in range(int((D - 1.4 - L0) / B)):                            # yumuşak vuruş
    x = np.arange(int(.22 * SR)) / SR
    if q % 2 == 0: add(dry, np.sin(2 * np.pi * (58 * x + 2.2 * (1 - np.exp(-x * 35)))) * np.exp(-x * 17), L0 + q * B, 0, .55)
    else: add(wet, filt(rng.standard_normal(len(x)), 5000, "high") * np.exp(-x * 45), L0 + q * B, .2, .05)
for h, nt in enumerate((74, 78, 81, 86)):                           # "aynı anda": tek açık akor
    x = np.arange(int(1.6 * SR)) / SR
    add(wet, np.sin(2 * np.pi * hz(nt) * x) * np.exp(-x * 3) * np.minimum(1, x * 200), FLIP, (-.6, -.2, .2, .6)[h], .20)

ir = rng.standard_normal((2, int(1.5 * SR))) * np.exp(-np.arange(int(1.5 * SR)) / SR * 4.2)
ir = np.stack([filt(c, 3800) for c in ir]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
mus = dry + wet + .32 * np.stack([fftconvolve(wet[c], ir[c])[:N] for c in (0, 1)])
gap = np.ones(N); a, b = int((L0 - .30) * SR), int((L0 - .02) * SR)    # ışıktan hemen önce nefes
gap[a:b] = np.linspace(1, .12, b - a); mus[:, a:b] *= gap[a:b]
mus = np.stack([filt(c, 38, "high") for c in mus])
rms = lambda i, j: np.sqrt((mus[:, int(i * SR):int(j * SR)] ** 2).mean())
g = np.interp(np.arange(N) / SR, [0, L0 - .05, L0], [1, 1, rms(0, 9) / rms(L0, D - 1)])  # iki bölüm eşit düzeyde
mus = mus * g
mus[:, :int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))
mus[:, -int(1.1 * SR):] *= np.cos(np.linspace(0, np.pi / 2, int(1.1 * SR))) ** 2

fx = np.zeros((2, N))
for kind, at in Z["SFX"]:
    x = np.arange(int(.5 * SR)) / SR; at_ = np.minimum(1, x * 250)
    if kind == "msg": y = (np.sin(2 * np.pi * 880 * x) + .3 * np.sin(2 * np.pi * 1760 * x)) * np.exp(-x * 26) * at_
    else:
        y = np.sin(2 * np.pi * 740 * x) * np.exp(-x * 14) * at_; k = int(.11 * SR)
        y[k:] += np.sin(2 * np.pi * 1109 * x[:-k]) * np.exp(-x[:-k] * 9) * at_[:-k]
    add(fx, y, at)

def save(p, x, peak):
    x = (x / np.abs(x).max() * peak * 32767).astype("<i2").T
    with wave.open(p, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
save(sys.argv[2], mus, .7); save(sys.argv[3], fx, .7)
