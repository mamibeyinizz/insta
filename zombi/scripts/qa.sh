#!/usr/bin/env bash
# Kullanım: scripts/qa.sh [B1|B2|video.mp4]  — render sonrası master + kontrol. Bir test KALIRSA çıkış kodu 1.
set -euo pipefail
ARG="${1:-B1}"
if [[ "$ARG" =~ ^[Bb]([0-9]+)$ ]]; then P="${BASH_REMATCH[1]}"; V="out/zombi-turkiye-b$P.mp4"
else V="$ARG"; P=$(basename "$V" .mp4 | grep -oE "b[0-9]+$" | tr -d b); P=${P:-1}; fi
OUT="out/qa/b$P"; mkdir -p "$OUT"
FAIL=0
INFO=$(node scripts/partinfo.mjs "$P")  # parts/bX.ts → toplam süre, kasıtlı sessizlikler, sahne aralıkları
WL=$(echo "$INFO" | python3 -c "import sys,json;print(' '.join(f'{a}:{b}' for a,b in json.load(sys.stdin)['silences']))")

# 0) Master: loudnorm −14 LUFS / TP −1 dB (iki geçiş, video kopyalanır)
J=$(ffmpeg -hide_banner -i "$V" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -hide_banner -v error -y -i "$V" -c:v copy -af "loudnorm=I=-14:TP=-1:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.79:level=false:attack=2:release=60" -ar 48000 -c:a aac -b:a 192k "$OUT/master.mp4"
mv "$OUT/master.mp4" "$V"

# a) loudness −14 ±1 LUFS, true peak ≤ −1 dBTP
echo "== LOUDNESS ($V)"
LJ=$(ffmpeg -hide_banner -i "$V" -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p')
echo "$LJ" | grep -E "I:|Peak:|LRA:" | tee "$OUT/loudness.txt"
LI=$(echo "$LJ" | grep -E "^\s+I:" | awk '{print $2}'); LP=$(echo "$LJ" | grep -E "Peak:" | awk '{print $2}')
if python3 -c "import sys;sys.exit(0 if -15<=float('$LI')<=-13 and float('$LP')<=-1 else 1)"; then echo "OK"; else echo "HATA: loudness/TP → RENDER BAŞARISIZ"; FAIL=1; fi

# b) sessizlik: −60 dB, ≥0.3 sn → yalnız intentionalSilences dönebilir; başka sonuç = render BAŞARISIZ
echo "== SESSİZLİK (−60 dB, ≥0.3 sn)"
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

# c) duyulabilirlik (HP150): kuyruk son 2.5 sn RMS ≥ −40 ve 0.25 sn pencereler ≥ −50;
#    B2+: kasıtlı sessizlikler hariç hiçbir 1 sn pencere < −45 dBFS
echo "== DUYULABİLİRLİK (HP150)"
AUD=$(python3 - "$V" "$WL" "$P" <<'PY'
import sys, subprocess, numpy as np
path, wl, part = sys.argv[1], sys.argv[2], int(sys.argv[3]); sr = 48000
wl = [tuple(map(float, x.split(':'))) for x in wl.split()]
c = ['ffmpeg', '-v', 'error', '-i', path, '-vn', '-ac', '1', '-ar', str(sr), '-af', 'highpass=f=150', '-f', 'f32le', '-']
hp = np.frombuffer(subprocess.run(c, capture_output=True).stdout, dtype=np.float32).astype(np.float64)
db = lambda x: 20 * np.log10(max(np.sqrt(np.mean(x * x)), 1e-12))
n = len(hp); a = n - int(2.5 * sr)
rms = db(hp[a:]); mn = min(db(hp[a + i * 12000:a + (i + 1) * 12000]) for i in range(int(2.5 * sr) // 12000))
bad, worst = [], 0
if part >= 2:
    hop = sr // 4; win = sr; worst = 0
    for s in range(0, n - win, hop):
        t0, t1 = s / sr, (s + win) / sr
        if any(t0 < y + 0.15 and t1 > x - 0.15 for x, y in wl): continue
        v = db(hp[s:s + win]); worst = min(worst, v)
        if v < -45: bad.append(f'{t0:.2f}({v:.1f})')
print(f'{rms:.1f}|{mn:.1f}|{worst:.1f}|{" ".join(bad[:8])}')
PY
)
IFS='|' read -r TR TM WORST ABAD <<< "$AUD"
echo "kuyruk RMS=${TR} dBFS, kuyruk min0.25s=${TM} dBFS$([ "$P" -ge 2 ] && echo ", en sessiz 1 sn (kasıtlılar hariç)=${WORST} dBFS")"
if python3 -c "import sys;sys.exit(0 if float('$TR')>=-40 and float('$TM')>=-50 else 1)" && [ -z "$ABAD" ]; then echo "OK"; else echo "HATA: duyulabilirlik ${ABAD} → RENDER BAŞARISIZ"; FAIL=1; fi

# e) eksik gerçek SFX + kullanılan yedekler
echo "== EKSİK GERÇEK SES DOSYALARI"
MISS=""; FB=""
for f in $(grep -oE "file: '[^']+'" src/parts/b$P.ts | cut -d"'" -f2 | sort -u); do
  [ -f "public/sfx/$f" ] && continue
  MISS="$MISS $f"; grep -q "sfxFallback: true" src/parts/b$P.ts && [ -f "public/sfx/_fallback/$f" ] && FB="$FB $f"
done
echo "eksik:${MISS:- yok}"; echo "yedek kullanılan:${FB:- yok}"

# d) stiller + kontakt sheet
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
if [ "$P" -ge 2 ]; then
  TS=$(echo "$INFO" | python3 -c "
import sys,json
d=json.load(sys.stdin); out=['0']
for s in d['scenes']:
  a,b=s['from'],min(s['to'],$DUR-0.05)
  out += [f'{a+0.1:.2f}', f'{(a+b)/2:.2f}', f'{b-0.1:.2f}']
print(' '.join(out))")
  COLS=7
else
  TS="0 0.1 9 11 21 23 $(python3 -c "d=$DUR;print(round(d-2.5,2),round(d-1,2),round(d-0.1,2))")"; COLS=5
fi
for s in $TS; do ffmpeg -v error -y -ss "$s" -i "$V" -frames:v 1 "$OUT/still_$s.png"; done
python3 -I - "$OUT" "$COLS" "$INFO" $TS <<'PY'
import sys, json
from PIL import Image, ImageDraw
out, cols, info, ts = sys.argv[1], int(sys.argv[2]), json.loads(sys.argv[3]), sys.argv[4:]
def scene(t):
    for s in info['scenes']:
        if s['from'] <= t < s['to']: return s['id']
    return info['scenes'][0]['id'] if t < info['scenes'][0]['from'] else info['scenes'][-1]['id']
w, h = 360, 640
rows = (len(ts) + cols - 1) // cols
sh = Image.new('RGB', (w * cols, h * rows), (30, 30, 30))
for i, s in enumerate(ts):
    im = Image.open(f'{out}/still_{s}.png').resize((w, h))
    lab = f'{s}s' + (f' {scene(float(s))}' if info['scenes'] and len(ts) > 12 else '')
    ImageDraw.Draw(im).rectangle((0, 612, 140, 640), fill=(0, 0, 0)); ImageDraw.Draw(im).text((8, 620), lab, fill=(255, 255, 0))
    sh.paste(im, (w * (i % cols), h * (i // cols)))
sh.save(f'{out}/contact.png')
print(f'{out}/contact.png')
PY
exit $FAIL
