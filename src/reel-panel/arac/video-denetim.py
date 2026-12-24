#!/usr/bin/env python3
"""video-denetim.py <mp4> [ses.mp3] → biçim, donuk an (>0,7 sn), boşalan ekran, konuşmanın videodaki kayması."""
import subprocess, sys
import numpy as np
from scipy.signal import correlate
mp4, ses = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "varlik/ses.mp3"
sh = lambda *a: subprocess.run(a, capture_output=True, check=True).stdout
print(sh("ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_frames,duration", "-of", "compact", mp4).decode())
W, H = 270, 480
v = np.frombuffer(sh("ffmpeg", "-v", "error", "-i", mp4, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"), "u1").reshape(-1, H, W).astype("i2")
ic = v[:, 50:380]                                                               # başlık + içerik bölgesi
fark = np.array([np.abs(ic[i] - ic[i - 1]).max() for i in range(1, len(ic))])
uz = en = ba = 0
for i, f in enumerate(fark):
    uz = uz + 1 if f < 3 else 0
    if uz > en: en, ba = uz, i - uz + 1
print(f"en uzun donuk an: {en / 30:.2f} sn (t={ba / 30:.2f})")
dolu = np.array([(np.abs(k[60:] - np.median(k[60:])) > 45).mean() for k in ic])      # zeminden ayrışan piksel oranı
son = int(57.9 * 30); i = dolu[:son].argmin(); print(f"en boş kare (0-57,9): %{dolu[i] * 100:.1f} dolu, t={i / 30:.2f}"); i = son + dolu[son:].argmin(); print(f"en boş kare (57,9-son): %{dolu[i] * 100:.1f} dolu, t={i / 30:.2f}")
SR = 8000; a, b = (np.frombuffer(sh("ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"), "f4") for f in (mp4, ses))
for t in (2, 30, 60):
    q = b[t * SR:(t + 5) * SR]; p = a[t * SR - 800:(t + 5) * SR + 800]; print(f"ses kayması t={t}: {(correlate(p, q, 'valid').argmax() - 800) / SR * 1000:.1f} ms")
