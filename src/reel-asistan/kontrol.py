#!/usr/bin/env python3
"""Teslim denetimi: kontak sayfaları (6 kare/sn, geçişler 10 kare/sn), donukluk, ses oranları. kullanım: kontrol.py (render.mjs sonrası)"""
import json, re, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import sosfilt, bilinear, tf2sos

HERE = Path(__file__).resolve().parent; OUT = HERE.parent.parent / "out/reel-asistan"; MP4 = str(OUT / "reel-asistan-v2.mp4")
W, H, FPS = 270, 480, 30
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", MP4, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
src = (HERE / "index.html").read_text()
SPEECH = {k: [float(a), float(b)] for k, a, b in re.findall(r"(s\d[ab c]?):\[([\d.]+),([\d.]+)\]", src)}
CUTS = [float(x) for x in re.search(r"const CUTS=\[([^\]]+)\]", src)[1].split(",")]
font = ImageFont.load_default(20)

def sheet(name, idx, cols):
    im = Image.new("RGB", (cols * (W + 6), -(-len(idx) // cols) * (H + 6)), "#888"); d = ImageDraw.Draw(im)
    for n, f in enumerate(idx):
        x, y = n % cols * (W + 6), n // cols * (H + 6); im.paste(Image.fromarray(F[f]), (x, y)); d.text((x + 6, y + 4), f"{f / FPS:.2f}", "white", font)
    im.save(OUT / name, quality=88)
six = list(range(0, len(F), 5)); per = 36
jobs = [(f"v2-kontak-6fps-{i // per + 1}.jpg", six[i:i + per], 9) for i in range(0, len(six), per)]
tr = [[f for f in range(int((c - .5) * FPS), int((c + .5) * FPS) + 1, 3) if 0 <= f < len(F)][:10] for c in CUTS]
jobs.append(("v2-kontak-gecisler-10fps.jpg", sum(tr, []), 10))
jobs.append(("v2-kontak-13-19.5sn-10fps.jpg", list(range(13 * FPS, int(19.5 * FPS) + 1, 3)), 11))
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda j: sheet(*j), jobs))
print("kare:", len(F), "sayfa:", [j[0] for j in jobs])

# donukluk: ardışık karelerde hiçbir pikselin 3/255'ten fazla değişmediği en uzun dizi
dif = np.array([np.abs(F[i + 1].astype(np.int16) - F[i]).max() for i in range(len(F) - 1)])
best = cur = at = 0
for i, v in enumerate(dif):
    cur = cur + 1 if v <= 3 else 0
    if cur > best: best, at = cur, i
print(f"en uzun donuk bölüm: {best / FPS:.2f} sn (bitiş {at / FPS:.2f})")
lum = F.reshape(len(F), -1).mean(1); vis = F[:, 125:375].reshape(len(F), -1).mean(1); print(f"en karanlık salon karesi: {vis[:660].argmin() / FPS:.2f} sn; sahne 4 sonu/3 sonu parlaklık: {vis[int(13.1 * FPS)]:.0f}/{vis[int(9.4 * FPS)]:.0f}")

# ses: K-ağırlıklı düzey, cümle cümle
def rd(p):
    w = wave.open(str(p)); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()) / 32768; return a if a.shape[1] == 2 else np.repeat(a, 2, 1)
sos = np.vstack([tf2sos([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585]), tf2sos([1, -2, 1], [1, -1.99004745483398, .99007225036621])])
lk = lambda x: -0.691 + 10 * np.log10((sosfilt(sos, x, axis=0) ** 2).mean(0).sum() + 1e-12)
T = OUT / ".gecici"; v, m, e = rd(T / "konusma.wav"), rd(T / "fon1.wav"), rd(T / "efekt1.wav")
for k, (a, b) in SPEECH.items():
    s = slice(int(a * 48000), int(b * 48000)); print(f"{k}: konuşma {lk(v[s]):.1f}  fon {lk(m[s]):.1f}  fark {lk(v[s]) - lk(m[s]):.1f} LU")
print(f"efekt tepe {20 * np.log10(np.abs(e).max()):.1f} dBFS")
s = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", MP4, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[1]
print("MP4:", re.search(r"I:\s+\S+ LUFS", s)[0], "|", re.search(r"Peak:\s+\S+ dBFS", s)[0])
# konuşma zamanı korunmuş mu: kaynakla çapraz korelasyon
r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(HERE / "assets/ses.mp3"), "-ar", "8000", "-ac", "1", "-f", "f32le", "-"], capture_output=True).stdout; q = subprocess.run(["ffmpeg", "-v", "error", "-i", MP4, "-ar", "8000", "-ac", "1", "-f", "f32le", "-"], capture_output=True).stdout
r, q = np.frombuffer(r, np.float32), np.frombuffer(q, np.float32)
for a, b in ((0, 4), (22, 26)):
    x = r[a * 8000:b * 8000]; c = np.correlate(q[max(0, a * 8000 - 800):b * 8000 + 800], x, "valid"); print(f"kayma {a}-{b} sn: {(c.argmax() - min(800, a * 8000)) / 8:.1f} ms")
