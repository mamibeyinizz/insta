#!/usr/bin/env python3
"""sayfa.py <mp4> <klasör> → her sahne için bir kontak sayfası (bitmiş videodan, ~0,4 sn arayla; zaman damgalı)."""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont
mp4, cikti = sys.argv[1:3]; os.makedirs(cikti, exist_ok=True)
S = [0, 3.04, 6.68, 11.32, 14.84, 18.36, 21.0, 27.0]; AD = "uyari yilbasi fiyat siparis oneri analitik cta".split()
with tempfile.TemporaryDirectory() as d:
    subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vf", "scale=360:640:flags=lanczos", "-start_number", "0", f"{d}/%04d.png"], check=True)
    for i, ad in enumerate(AD):
        a, b = S[i], S[i + 1]; n = 8 if b - a < 4.2 else 12
        z = [a + (b - a - .05) * k / (n - 1) for k in range(n)]
        im = Image.new("RGB", (4 * 366, -(-n // 4) * 646), "#000"); c = ImageDraw.Draw(im)
        for k, t in enumerate(z):
            x, y = k % 4 * 366, k // 4 * 646; im.paste(Image.open(f"{d}/{min(809, round(t * 30)):04d}.png").convert("RGB"), (x, y))
            c.rectangle((x, y, x + 76, y + 30), fill="#000"); c.text((x + 6, y + 3), f"{t:.2f}", "#E9C767", ImageFont.load_default(22))
        im.save(f"{cikti}/sahne-{i + 1}-{ad}.jpg", quality=86)
