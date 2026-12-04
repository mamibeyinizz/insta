#!/usr/bin/env bash
# Kullanım: scripts/qa.sh [video]  — render sonrası master + kontrol
set -euo pipefail
V="${1:-out/zombi-turkiye-b1.mp4}"
OUT=out/qa; mkdir -p "$OUT"
FAIL=0

# 0) Master: loudnorm −14 LUFS / TP −1 dB (iki geçiş, video kopyalanır)
J=$(ffmpeg -hide_banner -i "$V" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -hide_banner -v error -y -i "$V" -c:v copy -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 -c:a aac -b:a 192k "$OUT/master.mp4"
mv "$OUT/master.mp4" "$V"

# a) loudness
echo "== LOUDNESS ($V)"
ffmpeg -hide_banner -i "$V" -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p' | grep -E "I:|Peak:|LRA:" | tee "$OUT/loudness.txt"

# b) sessizlik: −60 dB, ≥0.3 sn → yalnız intentionalSilences dönebilir; başka sonuç = render BAŞARISIZ
echo "== SESSİZLİK (−60 dB, ≥0.3 sn)"
P=$(basename "$V" .mp4 | grep -oE "b[0-9]+$" | tr -d b); P=${P:-1}
WL=$(node scripts/silences.mjs "$P")  # parts/bX.ts → intentionalSilences
echo "kasıtlı: $WL"
SIL=$(ffmpeg -hide_banner -i "$V" -af silencedetect=noise=-60dB:d=0.3 -f null - 2>&1 | grep -oE "silence_(start|end): [0-9.]+" | awk '{print $2}' | paste - - || true)
BAD=$(echo "$SIL" | python3 -c "
import sys
wl=[tuple(map(float,x.split(':'))) for x in '$WL'.split()]
for l in sys.stdin:
  p=l.split()
  if not p: continue
  a=float(p[0]); b=float(p[1]) if len(p)>1 else 1e9
  if not any(a>=x-0.15 and b<=y+0.15 for x,y in wl): print(f'{a}-{b}')
")
echo "tespit: $(echo $SIL)"
if [ -n "$BAD" ]; then echo "HATA: istenmeyen sessizlik: $BAD → RENDER BAŞARISIZ"; FAIL=1; else echo "OK"; fi

# b2) kuyruk: son 2.5 sn, highpass 150 sonrası RMS ≥ −40 dBFS ve hiçbir 0.25 sn penceresi < −50 dBFS
echo "== KUYRUK (HP150, son 2.5 sn)"
TAILR=$(python3 - "$V" <<'PY'
import sys, subprocess, numpy as np
path=sys.argv[1]; sr=48000
def dec(af=None):
    c=['ffmpeg','-v','error','-i',path,'-vn','-ac','1','-ar',str(sr)]+(['-af',af] if af else [])+['-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True).stdout,dtype=np.float32).astype(np.float64)
db=lambda x: 20*np.log10(max(np.sqrt(np.mean(x*x)),1e-12))
hp=dec('highpass=f=150'); n=len(hp); a=n-int(2.5*sr)
rms=db(hp[a:]); mn=min(db(hp[a+i*12000:a+(i+1)*12000]) for i in range(int(2.5*sr)//12000))
print(f"{rms:.1f} {mn:.1f}")
PY
)
TR=$(echo $TAILR | cut -d' ' -f1); TM=$(echo $TAILR | cut -d' ' -f2)
echo "RMS=${TR} dBFS, min0.25s=${TM} dBFS"
if python3 -c "import sys;sys.exit(0 if float('$TR')<-40 or float('$TM')<-50 else 1)"; then echo "HATA: kuyruk çok sessiz → RENDER BAŞARISIZ"; FAIL=1; else echo "OK"; fi

# eksik SFX listesi (render sonunda her seferinde)
echo "== EKSİK SES DOSYALARI"
MISS=""; for f in $(grep -oE "file: '[^']+'" src/parts/b${P:-1}.ts | cut -d"'" -f2 | sort -u); do [ -f "public/sfx/$f" ] || MISS="$MISS $f"; done
echo "${MISS:- yok}"

# c) stiller
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
E=$(python3 -c "d=$DUR;print(round(d-2.5,2),round(d-1,2),round(d-0.1,2))")
TS="0 0.1 9 11 21 23 $E"
for s in $TS; do ffmpeg -v error -y -ss "$s" -i "$V" -frames:v 1 "$OUT/still_$s.png"; done

# d) kontakt sheet
python3 -I - "$OUT" $TS <<'PY'
import sys
from PIL import Image, ImageDraw
out, ts = sys.argv[1], sys.argv[2:]
w, h, cols = 360, 640, 5
rows = (len(ts) + cols - 1) // cols
sh = Image.new('RGB', (w * cols, h * rows), (30, 30, 30))
for i, s in enumerate(ts):
    im = Image.open(f'{out}/still_{s}.png').resize((w, h))
    ImageDraw.Draw(im).text((8, 620), f'{s}s', fill=(255, 255, 0))
    sh.paste(im, (w * (i % cols), h * (i // cols)))
sh.save(f'{out}/contact.png')
print(f'{out}/contact.png')
PY
exit $FAIL
