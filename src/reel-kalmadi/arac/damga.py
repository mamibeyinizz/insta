#!/usr/bin/env python3
"""damga.py <maske.png> <çıktı.webp> → düz maskeyi lastik mühre çevirir: pütürlü kenar, seyrek mürekkep boşluğu. Maske: kırmızı=levha, yeşil=yazı."""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
m = np.asarray(Image.open(sys.argv[1]).convert("RGB"), "f4") / 255; H, W = m.shape[:2]; r = np.random.default_rng(5)
g = lambda s: (lambda x: x / x.std())(gaussian_filter(r.standard_normal((H, W)), s))
Y, X = np.mgrid[:H, :W].astype("f4"); dx, dy = 1.5 * g(3) + 1.3 * g(9), 1.5 * g(3) + 1.3 * g(9)
kes = lambda c, k: np.clip((gaussian_filter(map_coordinates(m[..., c], [Y + k * dy, X + k * dx], order=1), 1.3) - .5) * 3 + .5, 0, 1)
lev, yaz = kes(0, 1.25), kes(1, .5)
asin = np.clip((g(3) * .55 + g(26) * .75 - 1.6) * 1.8, 0, 1)              # büyük lekeler hâlinde aşınma
nok = np.clip((g(1.6) - 2.55) * 3, 0, 1)                                    # iğne ucu boşluklar
bos = np.clip(asin * .85 + nok, 0, 1) * (1 - .97 * gaussian_filter(yaz, 5).clip(0, 1) ** .5)      # harflerin çevresinde aşınma az: okunur
ton = 1 + .018 * g(60)[..., None]
kr, kz = np.array([244, 241, 232.]), np.array([214, 59, 59.])
renk = np.clip(kz * ton * (1 - yaz[..., None]) + kr * yaz[..., None], 0, 255); a = np.clip(np.maximum(lev, yaz) * (1 - bos), 0, 1) * 255
Image.fromarray(np.dstack([renk, a]).astype("u1"), "RGBA").save(sys.argv[2], quality=92, method=6)
