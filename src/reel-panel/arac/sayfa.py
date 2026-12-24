#!/usr/bin/env python3
"""sayfa.py <png klasörü> <kontak.jpg> <gecis.jpg> → saniyede 2 karelik kontak ve geçişlerin 0,5 sn öncesi-sonrası, saniyede 10 kare."""
import sys
from PIL import Image, ImageDraw, ImageFont
src, k, g = sys.argv[1:4]; F = lambda b: ImageFont.load_default(b)
def kare(t, w): return Image.open(f"{src}/{min(2081, round(t * 30)):05d}.png").reduce(3).resize((w, w * 16 // 9))
def yaz(d, x, y, s, b=15): d.rectangle((x, y, x + 9 * len(s) + 6, y + b + 5), fill="#000"); d.text((x + 3, y + 1), s, "#E9C767", F(b))
w, h = 240, 427; n = 139; s = 14; im = Image.new("RGB", (s * (w + 6), -(-n // s) * (h + 6)), "#000"); d = ImageDraw.Draw(im)
for i in range(n): x, y = i % s * (w + 6), i // s * (h + 6); im.paste(kare(i / 2, w), (x, y)); yaz(d, x, y, f"{i / 2:.1f}")
im.save(k, quality=88)
G = [("0-1", 9.22), ("1-2", 15.0), ("2-3", 20.86), ("3-4", 26.74), ("4-5", 32.66), ("5-6", 37.14), ("6-7", 42.12), ("7-8", 46.36), ("8-9", 52.16), ("9-10", 57.9), ("10-11", 62.5)]
w, h = 190, 338; s = 19; im = Image.new("RGB", (s * (w + 4), 11 * (h + 6)), "#000"); d = ImageDraw.Draw(im)
for r, (ad, t0) in enumerate(G):
    for i in range(s): t = t0 - .5 + i / 10; x, y = i * (w + 4), r * (h + 6); im.paste(kare(t, w), (x, y)); yaz(d, x, y, f"{t:.1f}" if i else f"{ad}  {t:.1f}", 14)
im.save(g, quality=88)
