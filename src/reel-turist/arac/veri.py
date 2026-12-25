#!/usr/bin/env python3
"""veri.py <katman klasörü> <font klasörü> → siteden alınmış şeffaf katmanları varlik/ altına küçültür, metrikleri veri.js'e yazar.
Yazı katmanları (ürün adı, açıklama, fiyat) maske olarak renklendirildiği için veri.js içine gömülür; böylece index.html dosyadan açılınca da çalışır."""
import base64, io, json, re, shutil, sys
from pathlib import Path
from PIL import Image
import segno
src, fnt = map(Path, sys.argv[1:3]); kok = Path(__file__).resolve().parent.parent; V = kok / "varlik"; G = V / "gercek"
def uri(im): b = io.BytesIO(); im.save(b, "WEBP", lossless=True, method=6); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
def yaz(ad, en=None, q=90):
    im = Image.open(src / f"{ad}.png").convert("RGBA")
    if en and im.width > en: im = im.resize((en, round(im.height * en / im.width)), Image.LANCZOS)
    im.save(G / f"{ad}.webp", "WEBP", quality=q, method=6)
for a, e in [("ust-tr", 1950), ("arac-tr", 1950), ("nav-tr", 1950), ("ek1-tr", 1400), ("ek2-tr", 1400), ("ek3-tr", 1400), ("dil-tr", None), ("dil-de", None), ("yer", None), ("adana-ok-tr", None)]: yaz(a, e)
for f in ("adana", "kunefe"): Image.open(src.parent / f"site/foto-{f}-768x768.webp").convert("RGB").save(V / f"foto-{f}.webp", "WEBP", quality=88, method=6)
Y = {}; M = {}
for d in ("tr", "de", "en", "fr", "es", "it", "ru", "ar"):
    m = json.loads((src / f"m-{d}.json").read_text())
    for k, v in m.items():
        for p in ("ad", "ac", "fiyat"):
            f = src / f"{k}-{p}-{d}.png"
            if not f.exists() or (p == "ac" and d not in ("tr", "de")) or (p == "fiyat" and d != "tr"): continue
            a = Image.open(f).convert("RGBA").getchannel("A"); im = Image.merge("RGBA", [Image.new("L", a.size, 255)] * 3 + [a]); Y[f"{k}-{p}-{d}"] = uri(im)
        for p in ("sure", "rozet"):
            if (src / f"{k}-{p}-{d}.png").exists(): yaz(f"{k}-{p}-{d}")
        o = {"ad": v["ad"]["m"], "adr": v["ad"]["r"], "adh": v["ad"]["h"], "acr": v["ac"]["r"], "fir": v["fiyat"]["r"], "sur": v["sure"], "okr": v["ok"], "rzr": v["rozet"]}
        if d == "tr": o["ac"] = v["ac"]["m"]; o["ach"] = v["ac"]["h"]
        M.setdefault(k, {})[d] = o
q = segno.make("https://qrmenuofficial.com", error="m", micro=False); QR = ["".join("1" if c else "0" for c in r) for r in q.matrix]
P = json.loads((src / "dil-de.json").read_text())
js = "/* arac/veri.py üretir: siteden okunan metrikler (390 px genişlikteki css px) ve yazı katmanları */\n" + "".join(f"const {k}={json.dumps(v, ensure_ascii=False, separators=(',', ':'))};\n" for k, v in {"M": M, "QR": QR, "DILSEC": [s[1:3] for s in P["S"]], "YZ": Y}.items())
(kok / "veri.js").write_text(js)
F = V / "font"; css = []
for l in (fnt / "font.css").read_text().splitlines():
    m = re.search(r"noto-(\w+)-(\d+)\.woff2", l)
    if m and m[2] == "700": continue                       # 400 ve 700 aynı değişken dosya
    css.append(l.replace("font-weight:400", "font-weight:100 900") if m else l); f = re.search(r"font/([\w.-]+woff2)", l)[1]; shutil.copy(fnt / f, F / f)
(kok / "font.css").write_text("\n".join(css) + "\n"); print(len(js), len(QR), sum(r.count("1") for r in QR), len(css))
