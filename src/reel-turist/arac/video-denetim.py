#!/usr/bin/env python3
"""video-denetim.py <mp4> → biçim, ses düzeyi, en uzun donuk an, en boş kare, konuşma kayması, karekodun okunması, faststart."""
import re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import correlate
mp4 = sys.argv[1]; ses = Path(__file__).resolve().parent.parent / "varlik/ses.mp3"
sh = lambda *a: subprocess.run(a, capture_output=True, check=True).stdout
print(sh("ffprobe", "-v", "error", "-show_entries", "stream=codec_name,profile,width,height,pix_fmt,color_space,r_frame_rate,nb_frames,duration,sample_rate,channels", "-of", "compact", mp4).decode().strip())
b = open(mp4, "rb").read(); print("faststart:", b.find(b"moov") < b.find(b"mdat"), f"boyut {len(b) / 1e6:.1f} MB")
e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", mp4, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True).stderr.decode(); print("ses:", re.findall(r"I:\s+(\S+ LUFS)", e)[-1], "tepe", re.findall(r"Peak:\s+(\S+ dBFS)", e)[-1])
W, H = 270, 480; v = np.frombuffer(sh("ffmpeg", "-v", "error", "-i", mp4, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"), "u1").reshape(-1, H, W).astype("i2")
ic = v[:, 50:380]; fark = np.array([np.abs(ic[i] - ic[i - 1]).max() for i in range(1, len(ic))]); uz = en = ba = 0
for i, f in enumerate(fark):
    uz = uz + 1 if f < 3 else 0
    if uz > en: en, ba = uz, i - uz + 1
print(f"en uzun donuk an: {en / 30:.2f} sn (t={ba / 30:.2f})")
dolu = np.array([(np.abs(k - np.median(k)) > 30).mean() for k in ic]); i = dolu.argmin(); print(f"en boş kare: %{dolu[i] * 100:.1f} dolu, t={i / 30:.2f}")
SR = 8000; a, q0 = (np.frombuffer(sh("ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"), "f4") for f in (mp4, ses))
for t in (1, 15, 29): q = q0[t * SR:(t + 5) * SR]; p = a[t * SR - 800:(t + 5) * SR + 800]; print(f"ses kayması t={t}: {(correlate(p, q, 'valid').argmax() - 800) / SR * 1000:.1f} ms")
try:
    import cv2
    for t in (18.8, 19.0, 19.3, 19.55):
        k = np.frombuffer(sh("ffmpeg", "-v", "error", "-ss", str(t), "-i", mp4, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"), "u1").reshape(1920, 1080, 3); print(f"karekod t={t}:", cv2.QRCodeDetector().detectAndDecode(k)[0] or "okunmadı")
except ImportError: print("karekod: opencv yok, atlandı")
