#!/usr/bin/env python3
"""sayfa.py <mp4> <kontak.jpg> <gecis.jpg> → saniyede 2 karelik kontak; geçişlerin 0,5 sn öncesi-sonrası, saniyede 10 kare."""
import subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
mp4, k, g = sys.argv[1:4]; F = lambda b: ImageFont.load_default(b); W, H = 270, 480
v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vf", f"scale={W}:{H}:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout, "u1").reshape(-1, H, W, 3)
kare = lambda t: Image.fromarray(v[min(len(v) - 1, max(0, round(t * 30)))])
def yaz(d, x, y, s, b=16): d.rectangle((x, y, x + d.textlength(s, F(b)) + 8, y + b + 6), fill="#000"); d.text((x + 4, y + 1), s, "#E9C767", F(b))
n = int(len(v) / 30 * 2); s = 12; im = Image.new("RGB", (s * (W + 6), -(-n // s) * (H + 6))); d = ImageDraw.Draw(im)
for i in range(n): x, y = i % s * (W + 6), i // s * (H + 6); im.paste(kare(i / 2), (x, y)); yaz(d, x, y, f"{i / 2:.1f}")
im.save(k, quality=88)
G = [("1-2", 1.7), ("2-3", 4.05), ("3 fiş", 7.25), ("3-4", 8.42), ("4-5", 10.82), ("5-6", 12.3), ("6 hesap", 17.48), ("6-7", 19.05), ("7-8", 25.1), ("8-9", 28.85), ("9-10", 31.85), ("10 fiş", 33.25), ("10-11", 34.35), ("11-12", 36.98)]
s = 11; im = Image.new("RGB", (s * (W + 4), len(G) * (H + 6))); d = ImageDraw.Draw(im)
for r, (ad, t0) in enumerate(G):
    for i in range(s): t = t0 - .5 + i / 10; x, y = i * (W + 4), r * (H + 6); im.paste(kare(t), (x, y)); yaz(d, x, y, f"{t:.2f}" if i else f"{ad}   {t:.2f}")
im.save(g, quality=86)
