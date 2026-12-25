#!/usr/bin/env python3
"""birlestir.py <klasör> <çıktı klasörü> [ölçek=2] [ilkKare=0] [sonKare=1229] → önce her karenin alt karelerini denetler (eksik, yarım, yanlış boy), sorun varsa durur; sonra doğrusal ışıkta ortalar."""
import os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
src, dst = sys.argv[1:3]; OL, ILK, SON = map(int, sys.argv[3:6] + ["2", "0", "1229"][len(sys.argv) - 3:]); os.makedirs(dst, exist_ok=True)
say = {k: int(n) for k, n in (l.split() for l in open(f"{src}/_sayi.txt"))}
yol = lambda k: [f"{src}/{k}_{s:02d}.jpg" for s in range(say[k])]
def bak(k):
    k_ = []
    for f in yol(k):
        try:
            b = open(f, "rb"); b.seek(-2, 2); tam = b.read() == b"\xff\xd9"; boy = Image.open(f).size
            if not tam or boy != (1080 * OL, 1920 * OL): k_.append(f)
        except OSError: k_.append(f)
    return k_
def is_(k):
    t = 0
    for f in yol(k): t = t + (np.asarray(Image.open(f).convert("RGB").reduce(OL), "f4") / 255) ** 2.2
    Image.fromarray(((t / say[k]) ** (1 / 2.2) * 255 + .5).astype("u1")).save(f"{dst}/{k}.png", compress_level=1)
if __name__ == "__main__":
    ks = sorted(say); eks = [f"{i:05d}" for i in range(ILK, SON + 1) if f"{i:05d}" not in say]; faz = set(os.listdir(src)) - {"_sayi.txt"} - {os.path.basename(f) for k in ks for f in yol(k)}
    with Pool(4) as p:
        boz = sum(p.map(bak, ks, 16), [])
        print(len(ks), "kare,", sum(say.values()), "alt kare; eksik kare", len(eks), ", bozuk/eksik alt kare", len(boz), ", fazla dosya", len(faz))
        if eks or boz or faz: sys.exit(f"DUR: {eks[:5]} {boz[:5]} {sorted(faz)[:5]}")
        p.map(is_, ks, 8)
