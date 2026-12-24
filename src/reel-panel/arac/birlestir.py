#!/usr/bin/env python3
"""birlestir.py <2x klasör> <çıktı klasörü> → alt kareleri doğrusal ışıkta ortalar, 1080×1920 PNG yazar, işlenen 2× kareleri siler."""
import os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True)
def is_(k):
    fs = [f"{src}/{f}" for f in ad if f.startswith(k)]
    im = [Image.open(f).convert("RGB") for f in fs]; im = [i.reduce(i.width // 1080) for i in im]
    if len(im) > 1: im = [Image.fromarray((np.mean([(np.asarray(i, "f4") / 255) ** 2.2 for i in im], 0) ** (1 / 2.2) * 255 + .5).astype("u1"))]
    im[0].save(f"{dst}/{k}.png", compress_level=1); [os.remove(f) for f in fs]
ad = sorted(os.listdir(src))
if __name__ == "__main__":
    with Pool(4) as p: p.map(is_, sorted({f[:5] for f in ad}))
