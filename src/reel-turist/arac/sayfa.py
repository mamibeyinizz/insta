#!/usr/bin/env python3
"""sayfa.py <reel.mp4> <kontak.jpg> <gecis.jpg> → bitmiş videodan: saniyede 2 karelik kontak sayfası; her geçişin 0,5 sn öncesi ve sonrası, saniyede 10 kare."""
import subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
mp4, k, g = sys.argv[1:4]; F = lambda b: ImageFont.truetype("DejaVuSans.ttf", b); W, H = 270, 480
v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-vf", f"scale={W}:{H}:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout, "u1").reshape(-1, H, W, 3)
def kare(t, w): i = Image.fromarray(v[min(len(v) - 1, max(0, round(t * 30)))]); return i if w == W else i.resize((w, w * 16 // 9), Image.LANCZOS)
def yaz(d, x, y, s, b=16): d.rectangle((x, y, x + 9 * len(s) + 8, y + b + 5), fill="#000"); d.text((x + 4, y + 1), s, "#E9C767", F(b))
n = -(-len(v) // 15); s = 12; im = Image.new("RGB", (s * (W + 6), -(-n // s) * (H + 6)), "#000"); d = ImageDraw.Draw(im)
for i in range(n): x, y = i % s * (W + 6), i // s * (H + 6); im.paste(kare(i / 2, W), (x, y)); yaz(d, x, y, f"{i / 2:.1f}")
im.save(k, quality=88)
G = [("1 menü okunur", 1.85), ("1 harfler karışır", 3.85), ("1-2 masaya açılma", 4.9), ("2 adisyona uçuş", 6.7), ("2-3 mezeler söner", 7.75), ("3 tatlı söner", 9.1), ("3-4 adisyon büyür", 10.65), ("4 boş satırlar", 13.7), ("4-5 geri sarma", 14.9), ("5 kartlar döner", 17.0), ("5-6 telefon döner", 18.25), ("6 kareler saçılır", 19.9), ("6 dil seçici", 20.45), ("6 Almanca", 21.3), ("6-7 ilk sipariş", 22.25), ("7 mezeler", 23.0), ("7 tatlı", 23.95), ("7 dolu hesap", 24.5), ("7-8 dil ızgarası", 25.95), ("8-9 tek kart", 29.7), ("9-10 düğme", 32.1)]
w, h = 200, 355; s = 11; ek = 26; im = Image.new("RGB", (2 * s * (w + 4) + 30, -(-len(G) // 2) * (h + ek + 8)), "#000"); d = ImageDraw.Draw(im); yari = -(-len(G) // 2)
for r, (ad, t0) in enumerate(G):
    X0, Y0 = r // yari * (s * (w + 4) + 30), r % yari * (h + ek + 8); d.text((X0 + 4, Y0 + 3), ad, "#F4F1E8", F(19))
    for i in range(s): t = t0 - .5 + i / 10; x = X0 + i * (w + 4); im.paste(kare(t, w), (x, Y0 + ek)); yaz(d, x, Y0 + ek, f"{t:.2f}", 14)
im.save(g, quality=88); print(n, "kontak karesi,", len(G), "geçiş")
