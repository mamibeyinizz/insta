#!/usr/bin/env python3
"""muzik.py <ses.mp3> <çıktı.wav> → fon ve efektler sıfırdan sentezlenir (örnek ses yok), konuşmanın altına kısılır, -14 LUFS'e getirilir. ses.mp3 değiştirilmez."""
import re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt, sosfiltfilt
Z = {k: float(v) for k, v in re.findall(r"(\w+):([\d.]+)", re.search(r"const Z=\{(.*?)\};", (Path(__file__).resolve().parent.parent / "veri.js").read_text(), re.S)[1])}
SR, D = 48000, Z["SURE"]; N = int(D * SR); rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
F = lambda x, f, k="low", o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
def add(b, x, t, pan=0., g=1.):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i] * g; b[0, i:i + len(x)] += x * np.cos((pan + 1) * np.pi / 4); b[1, i:i + len(x)] += x * np.sin((pan + 1) * np.pi / 4)
T = lambda d: np.arange(int(d * SR)) / SR
def zarf(n, a, r): e = np.ones(n); a = int(a * SR); r = int(r * SR); e[:a] = np.linspace(0, 1, a) ** 2; e[-r:] *= np.linspace(1, 0, r) ** 1.5; return e
kuru, isl, vur = (np.zeros((2, N)) for _ in range(3))
B = 60 / 112; AK = [(47, (62, 66, 69, 73)), (43, (59, 62, 66, 69)), (38, (57, 61, 66, 69)), (45, (57, 61, 64, 71))]; BAR = 4 * B
nb = int(D / BAR) + 1
for b in range(nb):
    bas, no = AK[b % 4]; t0 = b * BAR; d = min(BAR + .35, D - t0)
    if d < .5: continue
    x = T(d); e = zarf(len(x), .25, .35)
    for j, m in enumerate(no):
        for dt in (-.0025, .0025): add(isl, F(sum(np.sin(2 * np.pi * hz(m) * (1 + dt) * h * x + rng.uniform(0, 6)) / h ** 1.6 for h in range(1, 7)), 1500) * e, t0, (.25 + .15 * j) * np.sign(dt), .10)
    for s, g in ((0, 1), (1.5, .7), (2.5, .85), (3.25, .5)):                    # bas
        q = T(.42); add(kuru, (np.sin(2 * np.pi * hz(bas) * q) + .35 * np.sin(4 * np.pi * hz(bas) * q)) * np.exp(-q * 5) * np.minimum(1, q * 120), t0 + s * B, 0, .42 * g)
    for s in range(8):                                                           # kırık akor
        m = no[(s * 3 + b) % 4] + 12; q = T(.5); add(isl, sum(a * np.sin(2 * np.pi * hz(m) * h * q) * np.exp(-q * (7 + 4 * h)) for h, a in ((1, 1), (2, .3), (3, .1))) * np.minimum(1, q * 400), t0 + s * B / 2, .5 * (-1) ** s, .20 if s % 2 == 0 else .13)
    if t0 < D - 2:
        for s in range(4):
            if not (t0 + s * B < Z["M12"]): q = T(.2); add(vur, np.sin(2 * np.pi * (52 * q + 3 * (1 - np.exp(-q * 40)))) * np.exp(-q * 18), t0 + s * B, 0, .62)
            q = T(.05); add(vur, F(rng.standard_normal(len(q)), 7500, "high") * np.exp(-q * 90), t0 + (s + .5) * B, .25, .07)
            if s % 2 and t0 > Z["M23"] - 1: q = T(.16); add(isl, F(rng.standard_normal(len(q)), [1100, 5200], "band") * np.exp(-q * 34), t0 + s * B, -.1, .13)
ir = rng.standard_normal((2, int(1.3 * SR))) * np.exp(-T(1.3) * 5); ir = np.stack([F(c, 4200) for c in ir]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
yan = lambda b, g: b + g * np.stack([fftconvolve(b[c], ir[c])[:N] for c in (0, 1)])
fon = kuru + vur + yan(isl, .3); fon = np.stack([F(c, 40, "high") for c in fon])
g = np.interp(T(D), [0, .15, Z["M12"] - .3, Z["M12"], Z["M56"], Z["M56"] + .8, D - 1.3, D], [0, .75, .8, 1, 1, .75, .9, 0]); fon *= g
fx = np.zeros((2, N))
def savur(t, d=.62, g=.5, yon=1):                                               # geçiş: süzgeci gezen hava sesi
    q = T(d); n = rng.standard_normal(len(q)); u = q / d; z = np.sin(np.pi * u ** .8) ** 2; x = sum(F(n, [f, f * 1.7], "band") * np.exp(-((u - c) / .22) ** 2) for f, c in ((350, .1), (700, .35), (1300, .6), (2300, .85))); x = x * z
    i = int(t * SR); p = np.linspace(-.6 * yon, .6 * yon, len(q)); L = min(len(q), N - i); fx[0, i:i + L] += (x * np.cos((p + 1) * np.pi / 4))[:L] * g; fx[1, i:i + L] += (x * np.sin((p + 1) * np.pi / 4))[:L] * g
def tik(t, m=84, g=.16, s=30, pan=0): q = T(.3); add(fx, (np.sin(2 * np.pi * hz(m) * q) + .25 * np.sin(4 * np.pi * hz(m) * q)) * np.exp(-q * s) * np.minimum(1, q * 500), t, pan, g)
def pat(t, g=.4): q = T(.22); add(fx, np.sin(2 * np.pi * (85 * q + 2.5 * (1 - np.exp(-q * 45)))) * np.exp(-q * 20), t, 0, g)
savur(.35, 1.2, .26); savur(Z["soru"], .7, .2, -1)
for k, m in enumerate("M12 M23 M34 M45 M56".split()): savur(Z[m] - .02, .7, .34, 1 if k % 2 else -1)
def tikla(t0, t1, n):                                                             # sayaç: sona doğru seyrelen tıklar
    for i in range(n): q = T(.04); add(fx, F(rng.standard_normal(len(q)), [1500, 5000], "band") * np.exp(-q * 140), t0 + (t1 - t0) * i / n, .15 * (-1) ** i, .2)
tikla(Z["n681"], Z["n681s"], 16); tikla(Z["n126"], Z["n126s"], 12); tik(Z["n681s"], 86, .18, 14); tik(Z["n126s"], 90, .18, 14)
for i in range(3): pat(Z["M23"] + .42 + i * .16, .32)
tik(Z["manti"], 81, .16, 14); tik(Z["adana"], 78, .16, 14); tik(Z["masa"] + .3, 86, .16, 14); tik(Z["masa"] + .5, 81, .14, 14)
for i, d in enumerate((.09, .225, .27)): tik(Z["hic"] + d, 64 - 4 * i, .1, 26, .3 * (-1) ** i)   # üç masa sönerken alçalan tıklar (son ikisi aynı anda söndüğü için 45 ms arayla)
tikla(Z["yaz"], Z["yazs"], 12); tik(Z["bul"], 57, .3, 7); tik(Z["bul"], 58, .18, 7)
for i, d in enumerate((.22, .34, .46)): pat(Z["yazs"] + d, .36); tik(Z["yazs"] + d, 81 - 3 * i, .12, 16)
tik(Z["veri"], 81, .16, 14)
for d in (.1, .18): tik(Z["mesaj"] + d, 86 if d < .15 else 90, .2, 14)
fx = yan(fx, .22)
ses = np.zeros(N); raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, "f4"); ses[:min(N, len(v))] = v[:N]
def lufs(x):
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        sf.write(f.name, x.T, SR, subtype="FLOAT"); o = subprocess.run(["ffmpeg", "-hide_banner", "-i", f.name, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[1]
    return float(re.search(r"I:\s*(-?[\d.]+)", o)[1]), float(re.search(r"Peak:\s*(-?[\d.]+)", o)[1])
db = lambda x: 10 ** (x / 20)
V = np.stack([ses, ses]); V *= db(-14.6 - lufs(V)[0]); fon *= db(-27 - lufs(fon)[0]); fx *= db(-3.9)
z = np.sqrt(sosfiltfilt(butter(2, 5, fs=SR, output="sos"), V[0] ** 2).clip(0)); kis = 1 - .42 * np.clip(z / db(-24), 0, 1)       # konuşurken fon iner
dip = sosfiltfilt(butter(1, [900, 3500], "band", fs=SR, output="sos"), fon, axis=1); fon = (fon - .35 * dip) * kis                 # konuşma bandı açık kalır
def sinir(x, tepe):                                                             # 4× örneklemeli yumuşak tepe sınırlayıcı
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    from scipy.signal import resample_poly
    pk = np.abs(resample_poly(x, 4, 1, axis=1)).max(0).reshape(-1, 4).max(1); k = np.minimum(1, tepe / np.maximum(pk, 1e-9)); w = int(.004 * SR) | 1
    return x * uniform_filter1d(minimum_filter1d(k, 2 * w + 1), w)
mix = V + fon + fx; k = 1.
for _ in range(5): y = sinir(mix * k, db(-1.8)); I, P = lufs(y); k *= db(-14 - I)
y = sinir(mix * k, db(-1.8)); print("LUFS/tepe", lufs(y), "ses", lufs(V)[0], "fon", lufs(fon)[0], "efekt", lufs(fx)[0]); sf.write(sys.argv[2], y.T, SR, subtype="PCM_24")
