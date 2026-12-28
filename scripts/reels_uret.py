#!/usr/bin/env python3
"""Ayet Reels üretici: 1080x1920, kâri sesi + kelime senkronlu Arapça + Türkçe meal.
Kullanım: python3 scripts/reels_uret.py 1 1-7 [--arkaplan arkaplan/sis_mor.mp4] [--karart 0]
Gerekli: metin/<sss>.json, ffmpeg (libass). Ses yoksa ses_indir.sh ile iner."""
import argparse, json, re, subprocess, tempfile, urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
KARI_QURANCOM = {"Alafasy_128kbps": 7, "Husary_128kbps": 6, "Minshawy_Murattal_128kbps": 9}  # everyayah klasörü -> quran.com recitation id
ARA, ON, SON = 0.35, 0.4, 1.8            # ayet arası, baş ve son boşluk (sn)
ALTIN, BEYAZ, LEYLAK = "&H4FA9D4&", "&HFFFFFF&", "&HFFDCEB&"   # ASS renkleri BGR


def ts(t):
    cs = round(t * 100); return f"{cs//360000}:{cs//6000%60:02d}:{cs//100%60:02d}.{cs%100:02d}"


def sure_s(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", str(p)]))


def sessizlik_kirp(p, pay=0.08):
    """(baş, bitiş) sn: dosyanın baş/son sessizliği (-40 dB) atılmış aralığı; iki uçta pay kadar boşluk kalır."""
    d = sure_s(p)
    log = subprocess.run(["ffmpeg", "-i", str(p), "-af", "silencedetect=n=-40dB:d=0.1", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    bas = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    bit = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    t0 = max(bit[0] - pay, 0) if bas and bit and bas[0] <= 0.05 else 0
    t1 = d
    if bas and (len(bit) < len(bas) or bit[-1] >= d - 0.05):
        t1 = min(bas[-1] + pay, d)
    return t0, t1


def segmentler(sure, kari):
    onbellek = KOK / f"metin/zaman/{sure:03d}_{kari}.json"
    if not onbellek.exists():
        rid = KARI_QURANCOM[kari]
        url = f"https://api.quran.com/api/v4/recitations/{rid}/by_chapter/{sure}?per_page=50&fields=segments"
        istek = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 reels-uretici"})
        veri = json.load(urllib.request.urlopen(istek, timeout=30))
        onbellek.parent.mkdir(parents=True, exist_ok=True)
        onbellek.write_text(json.dumps({a["verse_key"]: a["segments"] for a in veri["audio_files"]}))
    return json.loads(onbellek.read_text())


def ass_kacis(s):
    return s.replace("\\", "\\\\").replace("{", "(").replace("}", ")")


def kelime_vurgu(kel, zamanlar, ofs_ms, renk=None):
    """Etkin kelime altın, öncesi/sonrası temel renk. zamanlar: [(baş_ms, bitiş_ms)], olay başına göre ofs_ms düşülür."""
    renk = renk or BEYAZ
    out = []
    for w, (t0, t1) in zip(kel, zamanlar):
        b0, b1 = int(t0 - ofs_ms), int(t1 - ofs_ms)
        out.append(f"{{\\1c{renk}\\3c&H000000&\\t({b0},{b0+90},\\1c{ALTIN}\\3c&H1E3A5A&)"
                   f"\\t({b1},{b1+90},\\1c{renk}\\3c&H000000&)}}{ass_kacis(w)}")
    return " ".join(out)


def orantili(kel, s0, s1):
    """Kelime zamanı olmayan metin: s0-s1 sesli bölümü kelime uzunluğuna göre orantılı böler."""
    agirlik = [len(w) + 2 for w in kel]; top = sum(agirlik)
    zaman, t = [], s0
    for g in agirlik:
        d = (s1 - s0) * g / top; zaman.append((t, t + d)); t += d
    return zaman


def meal_vurgu(meal, s0, s1, ofs_ms):
    kel = meal.split()
    return kelime_vurgu(kel, orantili(kel, s0, s1), ofs_ms)


def _harf(w):
    """Arapça kelimede harf sayısı (hareke ve işaretler hariç) / Latin kelimede harf sayısı."""
    return max(1, sum(1 for c in w if c.isalpha() and not ("\u064b" <= c <= "\u065f" or "\u06d6" <= c <= "\u06ed")))


def okunus_vurgu(a, ofs_ms):
    """Okunuş kelimeleri Arapça kelimelerle birebir örtüşmüyor (ulamalar: "Bismillahir" = 2 kelime).
    Okunuştaki konum (harf oranı) Arapça metindeki aynı orana eşlenir; o oran kâri segmentleri üzerinden
    parça parça doğrusal olarak zamana çevrilir. Böylece uzun medli son kelime gibi durumlar korunur."""
    ar = a["arapca"].split(); sg = a["seg"]
    toplam_ar = sum(map(_harf, ar))
    xs, ts_, c = [], [], 0
    for w, x in zip(ar, sg):
        # kelime başına bir zaman çapası; medli uzatma (kelime sonundaki uzun ses) harf hızıyla sınırlanır
        h = _harf(w); xs.append(c / toplam_ar); ts_.append(x[2])
        c += h; xs.append(c / toplam_ar); ts_.append(x[2] + min(x[3] - x[2], 230 * h))
    def zaman(f):
        if f <= xs[0]: return ts_[0]
        for i in range(1, len(xs)):
            if f <= xs[i]:
                r = (f - xs[i - 1]) / ((xs[i] - xs[i - 1]) or 1)
                return ts_[i - 1] + r * (ts_[i] - ts_[i - 1])
        return ts_[-1]
    kel = a["okunus"].split()
    toplam_ok = sum(map(_harf, kel)); z, c = [], 0
    for w in kel:
        f0 = c / toplam_ok; c += _harf(w); f1 = c / toplam_ok
        z.append((zaman(f0), zaman(f1)))
    return kelime_vurgu(kel, z, ofs_ms, LEYLAK)


def ass_uret(ayetler, kullanici, baslik, toplam, kanca="", kapanis=""):
    b = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 0",
         "ScaledBorderAndShadow: yes", "", "[V4+ Styles]",
         "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
         "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
         "Style: Tr,Inter SemiBold,50,&H00FFFFFF,&H00FFFFFF,&H78000000,&H96000000,0,0,0,0,100,100,0,0,1,2,2,8,110,110,0,1",
         "Style: Ok,Inter Medium,44,&H00FFDCEB,&H00FFFFFF,&H78000000,&H96000000,0,1,0,0,100,100,0,0,1,2,2,5,110,110,0,1",
         "Style: Ust,Inter Medium,38,&H00D4E9F6,&H00FFFFFF,&H78000000,&H96000000,0,0,0,0,100,100,3,0,1,1,1,8,60,60,0,1",
         "Style: Kul,Inter SemiBold,40,&H004FA9D4,&H00FFFFFF,&H78000000,&H96000000,0,0,0,0,100,100,1,0,1,1,2,2,60,60,0,1",
         "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    ev = lambda l, a, z, st, tx: b.append(f"Dialogue: {l},{ts(a)},{ts(z)},{st},,0,0,0,,{tx}")
    ev(0, 0, toplam, "Ust", "{\\pos(540,290)\\fad(600,600)}" + ass_kacis(baslik))
    ev(0, 0.2, toplam, "Kul", "{\\pos(540,1590)\\fad(800,600)}@" + ass_kacis(kullanici))
    for a in ayetler:
        if a.get("okunus"):
            ev(1, a["bas"] + 0.25, a["bit"], "Ok", "{\\pos(540,1085)\\fad(400,250)}" + okunus_vurgu(a, 250))
    buyuk = "{\\an5\\pos(540,860)\\fs82\\fad(150,250)\\fscx90\\fscy90\\t(0,300,\\fscx100\\fscy100)}"
    if kanca:
        ev(3, 0, ayetler[0]["bas"] - 0.1, "Tr", buyuk + ass_kacis(kanca).replace("|", "\\N"))
    if kapanis:
        ev(3, ayetler[-1]["bit"] + 0.1, toplam, "Tr", buyuk + ass_kacis(kapanis).replace("|", "\\N"))
    # Meal birden çok ayeti tek cümlede veriyorsa (aynı metin tekrar ediyorsa) tek blok olarak gösterilir
    gruplar = []
    for a in ayetler:
        if gruplar and gruplar[-1][-1]["meal"] == a["meal"]: gruplar[-1].append(a)
        else: gruplar.append([a])
    for g in gruplar:
        bas, bit = g[0]["bas"], g[-1]["bit"]
        s0 = g[0]["seg"][0][2]
        s1 = (g[-1]["bas"] - bas) * 1000 + g[-1]["seg"][-1][3]
        # Türkçe kelime zamanı yok: sesli bölüm kelime uzunluğuna göre orantılı bölünür
        ev(1, bas + 0.25, bit, "Tr", "{\\move(540,1240,540,1200,0,450)\\fad(450,250)}" + meal_vurgu(g[0]["meal"], s0, s1, 250))
    return "\n".join(b) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sure", type=int); ap.add_argument("aralik")
    ap.add_argument("--kari", default="Alafasy_128kbps")
    ap.add_argument("--arkaplan", default=str(KOK / "arkaplan/sis_mor.mp4"))
    ap.add_argument("--karart", type=float, default=0.0, help="0-1 arası karartma")
    ap.add_argument("--kullanici", default="hergun1ayetogreniyorum")
    ap.add_argument("--cikti")
    ap.add_argument("--ara", type=float, help="verilirse ses sessizlikleri kırpılır, ayet arası bu kadar (sn)")
    ap.add_argument("--kanca-sn", type=float, default=2.4); ap.add_argument("--kapanis-sn", type=float, default=3.2)
    ap.add_argument("--kanca", default="", help="açılış yazısı, | satır sonu")
    ap.add_argument("--kapanis", default="", help="kapanış sorusu, | satır sonu")
    a = ap.parse_args()
    i0, _, i1 = a.aralik.partition("-"); i0, i1 = int(i0), int(i1 or i0)
    s = f"{a.sure:03d}"
    metin = json.loads((KOK / f"metin/{s}.json").read_text(encoding="utf-8"))
    sesler = [KOK / f"sesler/{a.kari}/{s}/{s}{n:03d}.mp3" for n in range(i0, i1 + 1)]
    if not all(p.exists() for p in sesler):
        subprocess.run([str(KOK / "scripts/ses_indir.sh"), str(a.sure), f"{i0}-{i1}", a.kari], check=True)
    seg = segmentler(a.sure, a.kari)

    # (kimlik, ses, metin, segment) listesi; sure besmeleyle başlıyorsa Fâtiha 1:1 kaydı girişe eklenir
    parcalar = [(n, p, next(x for x in metin["ayetler"] if x["ayet"] == n), seg[f"{a.sure}:{n}"])
                for n, p in zip(range(i0, i1 + 1), sesler)]
    if metin.get("besmele") and i0 == 1:
        bp = KOK / f"sesler/{a.kari}/001/001001.mp3"
        if not bp.exists():
            subprocess.run([str(KOK / "scripts/ses_indir.sh"), "1", "1", a.kari], check=True)
        bv = json.loads((KOK / "metin/001.json").read_text(encoding="utf-8"))["ayetler"][0]
        if metin.get("besmele_okunus"):  # surenin kendi besmele okunuşu Fâtiha'dakini ezer
            bv = {**bv, "okunus": metin["besmele_okunus"]}
        parcalar.insert(0, ("b", bp, bv, segmentler(1, a.kari)["1:1"]))
        sesler = [bp] + sesler
    on = a.kanca_sn if a.kanca else ON
    son = a.kapanis_sn if a.kapanis else SON
    ayetler, kirplar, aralar, girdiler, t = [], [], [], [], on
    for n, p, v, sg in parcalar:
        if len(sg) != len(v["arapca"].split()):
            raise SystemExit(f"{n}. kayıt kelime sayısı segmentle uyuşmuyor ({len(sg)} / {len(v['arapca'].split())})")
        if a.ara is None:
            kirp, ara = (0, sure_s(p)), ARA
        else:
            kirp, ara = sessizlik_kirp(p), a.ara
        # "parcalar" varsa uzun ayet cümle cümle gösterilir; ses kelime sınırlarından bölünür
        bolum = v.get("parcalar") or [{"kelime": len(sg)}]
        if sum(b["kelime"] for b in bolum) != len(sg):
            raise SystemExit(f"{n}. ayet: parçaların kelime toplamı {len(sg)} değil")
        kel, i = v["arapca"].split(), 0
        for j, b in enumerate(bolum):
            k = b["kelime"]; son_parca = i + k == len(sg)
            t0 = kirp[0] if i == 0 else sg[i][2] / 1000
            t1 = kirp[1] if son_parca else sg[i + k][2] / 1000
            d, ms, bosluk = t1 - t0, t0 * 1000, ara if son_parca else 0
            alt = [[x[0], x[1], max(x[2] - ms, 0), min(max(x[3] - ms, 0), d * 1000)] for x in sg[i:i + k]]
            ayetler.append({**v, **b, "ayet": f"{n}_{j}", "arapca": " ".join(kel[i:i + k]), "seg": alt,
                            "bas": t, "bit": t + d + bosluk})
            kirplar.append((t0, t1)); aralar.append(bosluk); girdiler.append(p)
            t += d + bosluk; i += k
    sesler = girdiler
    toplam = t + son
    if not a.kapanis:
        ayetler[-1]["bit"] = toplam - 0.6

    ara = f" {i0}-{i1}" if i1 > i0 else f" {i0}"
    baslik = f"{metin['sure_adi']} Suresi ·{ara}. ayet" + ("ler" if i1 > i0 else "")
    cikti = Path(a.cikti or KOK / f"cikti/{s}_{i0:03d}-{i1:03d}.mp4")
    ass = cikti.with_suffix(".ass"); cikti.parent.mkdir(exist_ok=True)
    ass.write_text(ass_uret(ayetler, a.kullanici, baslik, toplam, a.kanca, a.kapanis), encoding="utf-8")

    tmp = Path(tempfile.mkdtemp(prefix="reels_"))
    (tmp / "ar.json").write_text(json.dumps([{"id": x["ayet"], "kelimeler": x["arapca"].split()} for x in ayetler],
                                            ensure_ascii=False), encoding="utf-8")
    subprocess.run(["node", str(KOK / "scripts/arapca_render.js"), str(tmp / "ar.json"), str(tmp),
                    str(KOK / "fontlar/Amiri-Regular.ttf")], check=True)
    # Arapça katmanlar: (png, başlangıç, bitiş, fade süresi)
    katman = []
    for x in ayetler:
        katman.append((tmp / f"{x['ayet']}_taban.png", x["bas"], x["bit"], 0.3))
        for i, (_, _, s0, _) in enumerate(x["seg"]):
            g1 = x["bas"] + (x["seg"][i + 1][2] if i + 1 < len(x["seg"]) else x["seg"][i][3]) / 1000
            katman.append((tmp / f"{x['ayet']}_k{i}.png", x["bas"] + s0 / 1000, min(g1, x["bit"]), 0.1))
    n = len(sesler)
    af = "".join(f"[{k+1}:a]atrim={kirplar[k][0]:.3f}:{kirplar[k][1]:.3f},asetpts=PTS-STARTPTS,"
                 f"aformat=sample_rates=44100:channel_layouts=stereo,apad=pad_dur={aralar[k]:.3f}[a{k}];"
                 for k in range(n))
    af += "".join(f"[a{k}]" for k in range(n)) + f"concat=n={n}:v=0:a=1,adelay={int(on*1000)}:all=1,apad=pad_dur={son},afade=t=out:st={toplam-0.8:.2f}:d=0.8[a];"
    kar = f",colorchannelmixer=rr={1-a.karart}:gg={1-a.karart}:bb={1-a.karart}" if a.karart > 0 else ""
    vf = (f"[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1{kar},"
          f"subtitles='{ass}':fontsdir='{KOK / 'fontlar'}'[v0];")
    ilk = 1 + n
    for k, (png, t0, t1, fd) in enumerate(katman):
        d = t1 - t0
        vf += (f"[{ilk+k}:v]format=rgba,fade=t=in:d={fd}:alpha=1,fade=t=out:st={max(d-fd,0):.3f}:d={fd}:alpha=1,"
               f"setpts=PTS+{t0:.3f}/TB[l{k}];[v{k}][l{k}]overlay=x=0:y=410:eof_action=pass[v{k+1}];")
    vf += f"[v{len(katman)}]fade=t=in:d={0.01 if a.kanca else 0.5},fade=t=out:st={toplam-0.8:.2f}:d=0.8[v]"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-stream_loop", "-1", "-i", a.arkaplan]
    for p in sesler: cmd += ["-i", str(p)]
    for png, t0, t1, _ in katman: cmd += ["-loop", "1", "-framerate", "30", "-t", f"{t1-t0:.3f}", "-i", str(png)]
    cmd += ["-filter_complex", af + vf, "-map", "[v]", "-map", "[a]", "-t", f"{toplam:.2f}", "-r", "30",
            "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(cikti)]
    subprocess.run(cmd, check=True)
    print(cikti)


if __name__ == "__main__":
    main()
