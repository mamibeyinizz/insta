#!/usr/bin/env python3
"""metin/<sss>.json içindeki boş "okunus" alanlarını Açık Kuran (acikkuran.com) Türkçe okunuşlarıyla doldurur.
Dolu alanlara dokunmaz (hoca düzeltmeleri korunur). Kullanım: python3 scripts/okunus_indir.py <sure>"""
import json, re, sys, urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
sure = int(sys.argv[1])
p = KOK / f"metin/{sure:03d}.json"
m = json.loads(p.read_text(encoding="utf-8"))
html = urllib.request.urlopen(urllib.request.Request(f"https://acikkuran.com/{sure}",
                              headers={"User-Agent": "Mozilla/5.0 reels-uretici"}), timeout=60).read().decode("utf-8")
ok = [re.sub(r"\s+\.$|\.$", "", t.strip()) for t in re.findall(r'transcription:"([^"]*)"', html)]
n = len(m["ayetler"])
if m.get("besmele"):           # sayfa besmeleyi ayrı satır olarak veriyor
    ok = ok[1:]
ok = ok[:n]
assert len(ok) == n, (len(ok), n)
for a, t in zip(m["ayetler"], ok):
    if not a["okunus"]:
        a["okunus"] = t
m["kaynaklar"]["okunus"] = f"Açık Kuran Türkçe okunuşu (https://acikkuran.com/{sure}); hoca kontrolü bekliyor"
p.write_text(json.dumps(m, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
for a in m["ayetler"]:
    print(a["ayet"], len(a["arapca"].split()), len(a["okunus"].split()), a["okunus"])
