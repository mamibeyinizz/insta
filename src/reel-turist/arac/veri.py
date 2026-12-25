#!/usr/bin/env python3
"""veri.py <katman klasörü> <font klasörü> → siteden alınmış şeffaf katmanları ve tam boy ürün fotoğraflarını varlik/ altına küçültür, metrikleri veri.js'e yazar.
Yazı katmanları (ürün adı, açıklama, fiyat) maske olarak renklendirildiği için veri.js içine gömülür; böylece index.html dosyadan açılınca da çalışır."""
import base64, io, json, re, shutil, sys
from pathlib import Path
from PIL import Image
import segno
src, fnt = map(Path, sys.argv[1:3]); kok = Path(__file__).resolve().parent.parent; V = kok / "varlik"; G = V / "gercek"; KOD = ["adana", "sigara", "pacanga", "kunefe"]; KS = 2
shutil.rmtree(G, ignore_errors=True); G.mkdir(parents=True)
def uri(im): b = io.BytesIO(); im.save(b, "WEBP", lossless=True, method=6); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
def maske(f, kutu=None):
    a = Image.open(f).convert("RGBA").getchannel("A"); a = a.crop(kutu) if kutu else a
    return Image.merge("RGBA", [Image.new("L", a.size, 255)] * 3 + [a])
def yaz(ad, en=None, q=90):
    im = Image.open(src / f"{ad}.png").convert("RGBA")
    if en and im.width > en: im = im.resize((en, round(im.height * en / im.width)), Image.LANCZOS)
    im.save(G / f"{ad}.webp", "WEBP", quality=q, method=6)
for a, e in [("ust-tr", 1950), ("arac-tr", 1950), ("nav-tr", 1950), ("ek1-tr", 1400), ("ek2-tr", 1400), ("ek3-tr", 1400), ("dil-tr", None), ("dil-de", None), ("adana-ok-tr", None)]: yaz(a, e)
for k in KOD:                                                                    # sitedeki özgün dosya (1254–2048 px), küçük resim değil
    im = Image.open(src.parent / f"site/tam-{k}.webp").convert("RGB"); im.thumbnail((1200, 1200), Image.LANCZOS); im.save(V / f"foto-{k}.webp", "WEBP", quality=88, method=6)
Y = {}; M = {}
for d in ("tr", "de", "en", "fr", "es", "it", "ru"):                              # ar: sitedeki Künefe adı yazım hatalı, videoda kullanılmıyor
    m = json.loads((src / f"m-{d}.json").read_text())
    for k, v in m.items():
        o = {"ad": v["ad"]["m"], "kart": v["kart"], "adr": v["ad"]["r"], "adh": v["ad"]["h"], "acr": v["ac"]["r"], "fir": v["fiyat"]["r"], "sur": v["sure"], "okr": v["ok"], "rzr": v["rozet"]}
        if d == "tr": o["ac"] = v["ac"]["m"]; o["ach"] = v["ac"]["h"]
        for p in ("ad", "ac", "fiyat"):
            f = src / f"{k}-{p}-{d}.png"
            if (p == "ac" and d not in ("tr", "de")) or (p == "fiyat" and d != "tr"): continue
            Y[f"{k}-{p}-{d}"] = uri(maske(f))
        if d == "de" and "(" in o["ad"]:                                           # adisyon satırı için sitedeki adın parantez öncesi (ilk satır, çeviriye dokunulmaz)
            i = next(j for j, q in enumerate(o["adh"]) if q[0] == "(")
            son = max(q[1] + q[3] for q in o["adh"][:i] if q[0].strip()); x0, y0 = o["adr"][0], o["adr"][1]; h = o["adh"][0][4]
            im = Image.open(src / f"{k}-ad-{d}.png"); px = im.width / (o["adr"][2] + 2 * KS)
            o["kr"] = [x0, y0, round(son - x0, 3), h]; Y[f"{k}-ad-{d}-kisa"] = uri(maske(src / f"{k}-ad-{d}.png", (0, 0, round((son - x0 + 2 * KS) * px), round((h + 2 * KS) * px))))
        if d in ("tr", "de"):
            for p in ("sure", "rozet"):
                if v[p if p != "sure" else "sure"][2]: yaz(f"{k}-{p}-{d}")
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
