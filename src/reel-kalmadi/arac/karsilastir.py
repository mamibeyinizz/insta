#!/usr/bin/env python3
"""karsilastir.py <png> <başvuru png> → iki bağımsız render'ı kare kare kıyaslar; çizilmemiş parça kalan kareleri listeler."""
import os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
a, b = sys.argv[1:3]; oku = lambda f: np.asarray(Image.open(f).convert("L").resize((108, 192), Image.BOX), "f4")
def f(k): return k, float(np.abs(oku(f"{a}/{k}") - oku(f"{b}/{k}")).max())
if __name__ == "__main__":
    with Pool(4) as p: r = p.map(f, sorted(os.listdir(a)), 16)
    print(len(r), "kare; en büyük fark", max(x[1] for x in r)); print("şüpheli:", [(k[:5], round(v)) for k, v in r if v > 18])
