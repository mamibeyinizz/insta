#!/usr/bin/env python3
"""metin/<sss>.json üretir: Arapça (Tanzil Uthmani) + Diyanet meali (Quran.com, id 77), okunuş boş.
Kullanım: python3 scripts/metin_indir.py <sure> "<Türkçe sure adı>"
Not: Tanzil 1. ayetin başına besmele ekler (Fâtiha ve Tevbe hariç); burada ayrılır, "besmele": true olarak işaretlenir."""
import html, json, re, sys, urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
UA = {"User-Agent": "Mozilla/5.0 reels-uretici"}


def al(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode("utf-8")


sure, ad = int(sys.argv[1]), sys.argv[2]
satirlar = al("https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true").splitlines()
BESMELE = next(l for l in satirlar if l.startswith("1|1|")).split("|", 2)[2].strip()
ar = {int(l.split("|")[1]): l.split("|", 2)[2].strip() for l in satirlar if l.startswith(f"{sure}|")}
def harf(w):  # harekesiz, yazım varyantlarına dayanıklı karşılaştırma (ٱ = ا)
    return "".join("ا" if c == "\u0671" else c for c in w if "\u0621" <= c <= "\u064a" or c == "\u0671")


# Tanzil her surenin 1. ayetinde besmeleyi aynı yazımla vermez (ör. 95: "بِّسْمِ"); ilk 4 kelime besmele mi, ona bakılır
besmele = sure not in (1, 9) and len(ar[1].split()) > 4 and harf(ar[1].split()[3]).endswith("الرحيم")
if besmele:
    ar[1] = " ".join(ar[1].split()[4:])
meal = [html.unescape(re.sub(r"<[^>]+>", "", t["text"])).strip() for t in json.loads(
    al(f"https://api.quran.com/api/v4/quran/translations/77?chapter_number={sure}"))["translations"]]
assert len(meal) == len(ar), (len(meal), len(ar))
out = {"sure": sure, "sure_adi": ad, "besmele": besmele,
       "kaynaklar": {"arapca": "Tanzil Project, Uthmani metin, v1.1 (https://tanzil.net) — metin değiştirilmeden kullanılmıştır "
                               "(yalnız 1. ayetin başındaki besmele ayrı tutulmuştur); Tanzil lisansı gereği kaynak ve tanzil.net bağlantısı gösterilmelidir.",
                     "meal": f"Diyanet İşleri Başkanlığı meali (Quran.com API, translation id 77 — https://api.quran.com/api/v4/quran/translations/77?chapter_number={sure}); hoca kontrolü bekliyor",
                     "okunus": "Hoca kontrolünde elle doldurulacak"},
       "ayetler": [{"ayet": i, "arapca": ar[i], "okunus": "", "meal": meal[i - 1]} for i in sorted(ar)]}
p = KOK / f"metin/{sure:03d}.json"
p.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(p)
