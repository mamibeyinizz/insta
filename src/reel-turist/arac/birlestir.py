#!/usr/bin/env python3
"""birlestir.py <2x klasör> <png klasörü> [onaylı kare…] → ÖNCE alt karelerin eksiksizliğini denetler (plandaki her dosya var, açılıyor, 2160×3840, aynı karenin alt kareleri arasında boş karo yok),
sonra doğrusal ışıkta ortalayıp 1080×1920 PNG yazar. Eksik varsa hiçbir şey birleştirmez, kare numaralarını yazıp 1 ile çıkar."""
import glob, json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
src, dst = sys.argv[1:3]; ONAY = set(sys.argv[3:]); TOPLAM = 1092   # ONAY: gözle bakılıp gerçek hızlı hareket olduğu görülen kare numaraları
plan = {}; [plan.update(json.load(open(f))) for f in sorted(glob.glob(f"{src}/plan-*.json"))]
ac = lambda k, s: Image.open(f"{src}/{k}_{s}.jpg")
def denet(k):
    o, kucuk = [], []
    for s in range(plan[k]):
        try:
            im = ac(k, s); im.load()
            if im.size != (2160, 3840): o.append(f"{k}_{s} boyut {im.size}")
            kucuk.append(np.asarray(im.convert("RGB").reduce(24), "i2"))
        except Exception as e: o.append(f"{k}_{s} {type(e).__name__}")
    if o: return o, None
    for s, q in enumerate(kucuk):                                                  # düz siyah/beyaz karo: Chromium'un çizemediği 256 px'lik blok
        if (q.max(2) < 3).reshape(-1).mean() > .03 or (q.min(2) > 252).mean() > .03: o.append(f"{k}_{s} boş karo")
    if len(kucuk) > 2:                                                             # ortadaki alt kare iki komşusundan da aynı bölgede çok farklıysa parça düşmüştür
        for s in range(1, len(kucuk) - 1):
            a, b, c = kucuk[s - 1], kucuk[s], kucuk[s + 1]; d = np.minimum(np.abs(b - a).max(2), np.abs(b - c).max(2)) - np.abs(a - c).max(2)
            if (d > 40).mean() > .02: o.append(f"{k}_{s} komşularından kopuk")
    return o, kucuk[0]
def birlestir(k):
    im = [ac(k, s).convert("RGB").reduce(2) for s in range(plan[k])]
    if len(im) > 1: im = [Image.fromarray((np.mean([(np.asarray(i, "f4") / 255) ** 2.2 for i in im], 0) ** (1 / 2.2) * 255 + .5).astype("u1"))]
    im[0].save(f"{dst}/{k}.png", compress_level=1)
if __name__ == "__main__":
    ek = [f"{i:05d} planda yok" for i in range(TOPLAM) if f"{i:05d}" not in plan]; fazla = len(glob.glob(f"{src}/*.jpg")) - sum(plan.values())
    with Pool(4) as p:
        R = p.map(denet, sorted(plan)); ek += [q for o, _ in R for q in o]
        K = [q for _, q in R]
        for i in range(1, len(K) - 1):                                             # tek karelik kopma (kareler arası)
            if K[i - 1] is None or K[i] is None or K[i + 1] is None: continue
            d = np.minimum(np.abs(K[i] - K[i - 1]).max(2), np.abs(K[i] - K[i + 1]).max(2)) - np.abs(K[i - 1] - K[i + 1]).max(2)
            if (d > 60).mean() > .03 and str(i) not in ONAY: ek.append(f"{i:05d} tek karelik kopma")
        print(f"{len(plan)} kare, {sum(plan.values())} alt kare planlandı, fazla/eksik dosya {fazla:+d}; dağılım", {n: list(plan.values()).count(n) for n in (1, 2, 4, 8, 12)})
        if ek or fazla: print("SORUN:", *ek[:60], sep="\n  "); sys.exit(1)
        print("alt kareler eksiksiz"); os.makedirs(dst, exist_ok=True); p.map(birlestir, sorted(plan))
    print(len(glob.glob(f"{dst}/*.png")), "PNG yazıldı")
