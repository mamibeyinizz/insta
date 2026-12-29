#!/usr/bin/env python3
"""video-denetim.py <mp4> [ses.mp3] → biçim, görsel değişim aralığı (≤1,5 sn), donuk an, boşalan ekran, son karenin sabitliği, ses kayması, ses yüksekliği. Sorun varsa çıkış kodu 1."""
import json, re, subprocess, sys
import numpy as np
from scipy.signal import correlate
mp4, ses = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "varlik/ses.mp3"
sh = lambda *a: subprocess.run(a, capture_output=True, check=True).stdout
kotu = []
def bak(ad, deger, tamam):
    print(f"{'✓' if tamam else '✗'} {ad}: {deger}"); tamam or kotu.append(ad)
s = json.loads(sh("ffprobe", "-v", "error", "-show_streams", "-of", "json", mp4))["streams"]
v0 = next(x for x in s if x["codec_type"] == "video"); a0 = next(x for x in s if x["codec_type"] == "audio")
bak("görüntü", f"{v0['codec_name']} {v0['width']}×{v0['height']} {v0['pix_fmt']} {v0['r_frame_rate']} {v0.get('color_space')} {v0['nb_frames']} kare", (v0["width"], v0["height"], v0["r_frame_rate"], v0["pix_fmt"], int(v0["nb_frames"])) == (1080, 1920, "30/1", "yuv420p", 810))
bak("ses akışı", f"{a0['codec_name']} {a0['sample_rate']} Hz {float(a0['duration']):.2f} sn", a0["codec_name"] == "aac" and abs(float(a0["duration"]) - 27) < .1)
W, H = 270, 480
v = np.frombuffer(sh("ffmpeg", "-v", "error", "-i", mp4, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"), "u1").reshape(-1, H, W).astype("i2")
ic = v[:, 55:375]                                                               # güvenli alanın bölgesi (y 220–1500)
degisim = [i for i in range(9, len(ic)) if (np.abs(ic[i] - ic[i - 9]) > 45).mean() > .012]  # 0,3 sn içinde alanın ≥%1,2'si belirgin değişti (yavaş yaklaşma ve kar sayılmaz)
nokta = [0] + [i for i in degisim if i < 750]; bosluk = np.diff(nokta + [750]); j = int(bosluk.argmax())
bak("en uzun değişimsiz aralık (0–25 sn)", f"{bosluk[j] / 30:.2f} sn (t={(nokta + [750])[j] / 30:.2f})", bosluk[j] <= 45)
fark = [np.abs(ic[i] - ic[i - 1]).max() for i in range(1, len(ic))]; uz = en = ba = 0
for i, f in enumerate(fark):
    uz = uz + 1 if f < 3 else 0
    if uz > en: en, ba = uz, i - uz + 1
bak("en uzun tam donuk an", f"{en / 30:.2f} sn (t={ba / 30:.2f})", en <= 45)
dolu = np.array([(np.abs(k - np.median(k)) > 40).mean() for k in ic]); i = int(dolu.argmin())
bak("en boş kare", f"%{dolu[i] * 100:.1f} dolu (t={i / 30:.2f})", dolu[i] > .03)
son = (np.abs(v[-60:] - v[-1]) > 60).mean((1, 2)).max()
bak("son 2 sn okunur ve sabit", f"son kareden en büyük sapma %{son * 100:.2f}", son < .015)
SR = 8000; a, b = (np.frombuffer(sh("ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"), "f4") for f in (mp4, ses))
for t in (1, 7, 15, 21):
    q = b[t * SR:(t + 3) * SR]; p = a[t * SR - 800:(t + 3) * SR + 800]; k = (correlate(p, q, "valid").argmax() - 800) / SR * 1000
    bak(f"ses kayması t={t}", f"{k:.1f} ms", abs(k) < 40)
o = subprocess.run(["ffmpeg", "-hide_banner", "-i", mp4, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[1]
I = float(re.search(r"I:\s*(-?[\d.]+)", o)[1]); P = float(re.search(r"Peak:\s*(-?[\d.]+)", o)[1])
bak("yükseklik", f"{I} LUFS, tepe {P} dBTP", -15 <= I <= -13 and P <= -1)
print(f"{len(kotu)} SORUN" if kotu else "TEMİZ"); sys.exit(1 if kotu else 0)
