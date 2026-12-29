#!/usr/bin/env python3
"""muzik.py <ses.mp3> <çıktı.wav> [kalici] → kalici: patlama, havai fişek ve çıngırak yok; kalan katmanların kazancı aynı.
 fon ve efektler sıfırdan sentezlenir (örnek ses yok), konuşmanın altına kısılır, -14 LUFS'e getirilir. ses.mp3 değiştirilmez."""
import re, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt, sosfiltfilt
SR, D = 48000, 27.0; N = int(D * SR); rng = np.random.default_rng(27)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
F = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
T = lambda d: np.arange(int(d * SR)) / SR
def add(b, x, t, pan=0., g=1.):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i] * g; b[0, i:i + len(x)] += x * np.cos((pan + 1) * np.pi / 4); b[1, i:i + len(x)] += x * np.sin((pan + 1) * np.pi / 4)
def zarf(n, a, r): e = np.ones(n); a = int(a * SR); r = int(r * SR); e[:a] = np.linspace(0, 1, a) ** 2; e[-r:] *= np.linspace(1, 0, r) ** 1.5; return e
noise = lambda d: rng.standard_normal(len(T(d)))
fon, isl, fx, cing = (np.zeros((2, N)) for _ in range(4))                        # cing: yılbaşı çıngırağı ayrı katmanda
KALICI = sys.argv[3:] == ["kalici"]

# fon: 0–3 sn gergin uğultu; 3,04'ten sonra 112 bpm şenlikli akorlar
q = T(3.1); add(fon, sum(np.sin(2 * np.pi * hz(m) * q * (1 + .002 * np.sin(q * 3))) for m in (33, 34, 45)) * zarf(len(q), .05, .5), 0, 0, .22)
B = 60 / 112; AK = [(50, (62, 66, 69, 74)), (47, (59, 62, 66, 71)), (43, (59, 62, 67, 71)), (45, (57, 61, 64, 69))]
for b in range(20):
    bas, no = AK[b % 4]; t0 = 3.04 + b * 4 * B
    if t0 >= D - .5: break
    d = min(4 * B + .35, D - t0); x = T(d); e = zarf(len(x), .2, .35)
    for j, m in enumerate(no):
        for dt in (-.0025, .0025): add(isl, F(sum(np.sin(2 * np.pi * hz(m) * (1 + dt) * h * x + rng.uniform(0, 6)) / h ** 1.6 for h in range(1, 6)), 1700) * e, t0, (.25 + .15 * j) * np.sign(dt), .085)
    for s, g in ((0, 1), (1.5, .7), (2.5, .85), (3.25, .5)):
        q = T(.42); add(fon, (np.sin(2 * np.pi * hz(bas - 12) * q) + .35 * np.sin(4 * np.pi * hz(bas - 12) * q)) * np.exp(-q * 5) * np.minimum(1, q * 120), t0 + s * B, 0, .40 * g)
    for s in range(8):
        t = t0 + s * B / 2; m = no[(s * 3 + b) % 4] + 12; q = T(.5)
        add(isl, sum(a * np.sin(2 * np.pi * hz(m) * h * q) * np.exp(-q * (7 + 4 * h)) for h, a in ((1, 1), (2.01, .35), (3, .12))) * np.minimum(1, q * 400), t, .5 * (-1) ** s, .17 if s % 2 == 0 else .11)
        if t < 6.7 or t > 21.0:                                                 # çıngırak: yalnız yılbaşı sahneleri
            q = T(.09); add(cing, F(noise(.09), [6200, 11000], "band") * np.exp(-q * 48) * (.6 + .4 * np.sin(2 * np.pi * 34 * q)), t, -.3, .12 if s % 2 else .07)
    for s in range(4):
        q = T(.2); add(fon, np.sin(2 * np.pi * (52 * q + 3 * (1 - np.exp(-q * 40)))) * np.exp(-q * 18), t0 + s * B, 0, .5)
        q = T(.05); add(fon, F(noise(.05), 7500, "high") * np.exp(-q * 90), t0 + (s + .5) * B, .25, .07)

def tik(t, m=84, g=.16, s=30, pan=0): q = T(.35); add(fx, (np.sin(2 * np.pi * hz(m) * q) + .25 * np.sin(4 * np.pi * hz(m) * q)) * np.exp(-q * s) * np.minimum(1, q * 500), t, pan, g)
def can(t, m, g=.3, pan=0, s=5): q = T(1.0); add(fx, sum(a * np.sin(2 * np.pi * hz(m) * h * q) * np.exp(-q * s * (1 + .4 * i)) for i, (h, a) in enumerate(((1, 1), (2.76, .45), (5.4, .2)))) * np.minimum(1, q * 900), t, pan, g)
def gum(t, g=.6, f=58, d=.7): q = T(d); add(fx, np.sin(2 * np.pi * (f * q + 5 * (1 - np.exp(-q * 28)))) * np.exp(-q * 7) * np.minimum(1, q * 700), t, 0, g); add(fx, F(noise(.05), 2500) * np.exp(-T(.05) * 90), t, 0, g * .7)
def tus(t, g=.2): q = T(.035); add(fx, F(noise(.035), [1600, 5200], "band") * np.exp(-q * 150), t, rng.uniform(-.2, .2), g)
def savur(t, d=.45, g=.34, yon=1):
    n = noise(d); u = T(d) / d; x = sum(F(n, [f, f * 1.7], "band") * np.exp(-((u - c) / .22) ** 2) for f, c in ((350, .1), (700, .35), (1300, .6), (2300, .85))) * np.sin(np.pi * u ** .8) ** 2
    i = int(t * SR); L = min(len(x), N - i); p = np.linspace(-.6 * yon, .6 * yon, len(x)); fx[0, i:i + L] += (x * np.cos((p + 1) * np.pi / 4))[:L] * g; fx[1, i:i + L] += (x * np.sin((p + 1) * np.pi / 4))[:L] * g

for t in (.0, .87): gum(t, .65, 46); tik(t, 57, .3, 7); tik(t, 58, .22, 7)         # kırmızı ışığın iki vuruşu
gum(2.08, 1.0, 36, 1.0)                                                          # damga
for i in range(40): tik(2.86 + i * .022, 88 + rng.integers(0, 16), .05, 45, rng.uniform(-.8, .8))
ana, fx = fx, np.zeros((2, N))                                                   # 2027 patlamasının sesleri ayrı katmanda
for i, t in enumerate((3.12, 3.34, 3.58, 3.82, 3.92)):                            # havai fişek: patlama + çıtırtı
    gum(t, .45, 70, .4)
    for _ in range(34): q = T(.018); add(fx, F(noise(.018), 3000, "high") * np.exp(-q * 260), t + .04 + rng.uniform(0, .45) ** 1.3, rng.uniform(-.8, .8), rng.uniform(.06, .2))
for i in range(5): tik(3.45 + i * .085, 72 + i * 2, .14, 40)                      # yıl dönerken
pat, fx = fx, ana
can(3.9, 81, .2); can(4.32, 86, .24)
for k, t in enumerate((2.82, 6.46, 11.1, 14.62, 18.14, 19.55, 20.78)): savur(t, .45, .34, 1 if k % 2 else -1)
for t in (5.15, 5.7, 6.15): tik(t, 79, .12, 22)
for i in range(4): tus(8.3 + i * .075, .25)
can(8.62, 86, .26); tik(8.95, 91, .14, 18)
gum(9.66, .22, 180, .15); tus(9.7, .45)                                           # kilit
gum(11.96, .28, 140, .2); savur(12.2, .5, .22)
for t in (12.82, 13.02, 13.22): can(t, 88, .3, .15, 4)                            # zil
tik(13.45, 86, .2, 14); tik(13.53, 93, .16, 14)
for t, m in ((14.9, 74), (15.34, 78)): tik(t, m, .24, 16)
savur(16.2, .42, .2); savur(16.7, .42, .2, -1)
for t0, n in ((16.6, 5), (17.12, 7)):
    for i in range(n): tik(t0 + i * .055, 84 + i, .1, 60)
can(17.55, 90, .26); can(17.6, 95, .16)
for i in range(12): tus(18.4 + i * .055, .3)
tik(19.14, 58, .3, 8); tik(19.3, 53, .3, 8)                                       # sonuç yok
for i in range(3): tik(19.84 + i * .12, 76 + i * 3, .18, 16)
for i, m in enumerate((74, 78, 81, 86)): can(21.02 + i * .11, m, .17, -.3 + i * .2)
gum(22.38, .3, 120, .2); can(22.38, 83, .18)
for i in range(4): tus(23.28 + i * .19, .4)
can(24.06, 86, .26); can(24.14, 93, .2)

ir = rng.standard_normal((2, int(1.3 * SR))) * np.exp(-T(1.3) * 5); ir = np.stack([F(c, 4800) for c in ir]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
yan = lambda b, g: b + g * np.stack([fftconvolve(b[c], ir[c])[:N] for c in (0, 1)])
fon = fon + yan(isl, .3); fon, cing = (np.stack([F(c, 35, "high") for c in b]) for b in (fon, yan(cing, .3)))
egri = np.interp(T(D), [0, .05, 2.0, 2.1, 2.9, 3.1, 4.3, 6.8, 20.8, 21.2, 24.2, D - 1.4, D], [.8, .8, .8, .35, .5, 1.15, 1, .82, .82, 1, 1.1, 1, 0]); fon *= egri; cing *= egri
fx, pat = yan(fx, .22), yan(pat, .22)
ses = np.zeros(N); v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "f4"); ses[:min(N, len(v))] = v[:N]
def lufs(x):
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        sf.write(f.name, x.T, SR, subtype="FLOAT"); o = subprocess.run(["ffmpeg", "-hide_banner", "-i", f.name, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[1]
    return float(re.search(r"I:\s*(-?[\d.]+)", o)[1]), float(re.search(r"Peak:\s*(-?[\d.]+)", o)[1])
db = lambda x: 10 ** (x / 20)
V = np.stack([ses, ses]); V *= db(-14.6 - lufs(V)[0]); g_fon, g_fx = db(-26 - lufs(fon + cing)[0]), db(-25 - lufs(fx + pat)[0])            # kazanç iki sürümde de tam karışımdan
if not KALICI: fon, fx = fon + cing, fx + pat
fon *= g_fon; fx *= g_fx
z = np.sqrt(sosfiltfilt(butter(2, 5, fs=SR, output="sos"), V[0] ** 2).clip(0)); kis = np.clip(z / db(-24), 0, 1)
fon = (fon - .35 * sosfiltfilt(butter(1, [900, 3500], "band", fs=SR, output="sos"), fon, axis=1)) * (1 - .42 * kis); fx = fx * (1 - .28 * kis)   # konuşurken fon ve efekt iner
def sinir(x, tepe):
    pk = np.abs(resample_poly(x, 4, 1, axis=1)).max(0).reshape(-1, 4).max(1); k = np.minimum(1, tepe / np.maximum(pk, 1e-9)); w = int(.004 * SR) | 1
    return x * uniform_filter1d(minimum_filter1d(k, 2 * w + 1), w)
mix = V + fon + fx; k = 1.
for _ in range(5): k *= db(-14 - lufs(sinir(mix * k, db(-1.8)))[0])
y = sinir(mix * k, db(-1.8)); print("LUFS/tepe", lufs(y), "ses", lufs(V)[0], "fon", lufs(fon)[0], "efekt", lufs(fx)[0]); sf.write(sys.argv[2], y.T, SR, subtype="PCM_24")
