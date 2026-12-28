#!/usr/bin/env python3
"""ses.py → varlik/ses-ham.mp3'ü sessizliklerden cümlelere ayırır, sahne saniyelerine dizer ve hafifçe işler → varlik/ses.mp3. Cümle içi hız ve duraklar değişmez."""
import subprocess
from pathlib import Path
import numpy as np, soundfile as sf
V = Path(__file__).resolve().parent.parent / "varlik"; SR = 48000
KES = [(0, 2.68, .5), (2.88, 7.08, 4.92), (7.22, 11.28, 11.14), (11.36, 15.14, 17.08), (15.2, 18.44, 22.84), (18.54, 21.16, 28.22), (21.3, 22.44, 31.22)]   # hamda baş, son → videoda yer
ZIN = "highpass=f=75,equalizer=f=260:t=q:w=1:g=-1.5,equalizer=f=4200:t=q:w=.8:g=1.5,deesser=i=.25,acompressor=threshold=-24dB:ratio=2:attack=8:release=120"
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", V / "ses-ham.mp3", "-af", ZIN, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "f4")
o = np.zeros(int(33 * SR)); f = int(.025 * SR)
for a, b, t in KES:
    k = x[int(a * SR):int(b * SR)].copy(); k[:f] *= np.linspace(0, 1, f); k[-f:] *= np.linspace(1, 0, f); i = int(t * SR); o[i:i + len(k)] += k
p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "256k", V / "ses.mp3"], input=(o * .8 / np.abs(o).max()).astype("f4").tobytes(), check=True)
