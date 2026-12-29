#!/usr/bin/env python3
"""video-denetim.py <mp4> <ses.mp3> → biçim, kare sayısı, donuk an, boş ekran, konuşmanın kayması, ses yüksekliği."""
import subprocess, sys
import numpy as np
from scipy.signal import correlate
mp4, ses = sys.argv[1:3]; sh = lambda *a: subprocess.run(a, capture_output=True, check=True).stdout
print(sh("ffprobe", "-v", "error", "-show_entries", "stream=codec_name,profile,width,height,pix_fmt,r_frame_rate,nb_frames,duration,sample_rate,channels:format=duration,size", "-of", "compact", mp4).decode())
d = open(mp4, "rb").read(400000); print("faststart:", 0 <= d.find(b"moov") < (d.find(b"mdat") % (1 << 40)))
W, H = 270, 480; v = np.frombuffer(sh("ffmpeg", "-v", "error", "-i", mp4, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"), "u1").reshape(-1, H, W).astype("i2")
f = np.array([np.abs(v[i] - v[i - 1]).max() for i in range(1, len(v))]); uz = en = ba = 0
for i, x in enumerate(f):
    uz = uz + 1 if x < 3 else 0
    if uz > en: en, ba = uz, i - uz + 1
print(f"en uzun donuk an: {en / 30:.2f} sn (t={ba / 30:.2f})")
ic = v[:, 55:375]; dolu = np.array([(np.abs(k - np.median(k[:, :20], 1)[:, None]) > 14).mean() for k in ic]); i = dolu.argmin(); print(f"en boş kare: %{dolu[i] * 100:.1f} dolu, t={i / 30:.2f}; %8 altı kare: {(dolu < .08).sum()}")
SR = 8000; a, b = (np.frombuffer(sh("ffmpeg", "-v", "error", "-i", q, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"), "f4") for q in (mp4, ses))
B = ((0, 0), (5.74, .15), (10.11, .35), (12.70, .55), (14.82, .65), (17.59, .75), (19.86, .30), (22.11, .45), (24.68, .50), (27.83, .50), (31.29, .40), (34.0, 0))   # muzik.py BOSLUK
ek = 0
for (t, d), (son, _) in zip(B, B[1:]):   # her cümle kendi eklenen sessizliği kadar kaymış olmalı
    ek += d; q = b[int((t + .2) * SR):int((son - .2) * SR)]; o = int((t + .2 + ek) * SR); k = a[max(0, o - 800):o + len(q) + 800]
    print(f"ses kayması t={t + ek:.2f}: {(correlate(k, q, 'valid').argmax() - min(o, 800)) / SR * 1000:.1f} ms")
print(subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", mp4, "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[1].replace("\n", " "))
