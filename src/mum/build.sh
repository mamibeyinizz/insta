#!/bin/bash
# kullanım: src/mum/build.sh <geçiciDizin> <çıktı.mp4>
set -e; cd "$(dirname "$0")"; mkdir -p "$1"
python3 plates.py "$1"; node text.mjs "$1"; python3 audio.py "$1"; [ -n "$SKIPV" ] || python3 render.py "$1"
GAIN=$(ffmpeg -hide_banner -nostats -i "$1/a.wav" -af ebur128 -f null - 2>&1 | awk '/^ +I:/{print -14-$2}')
ffmpeg -y -loglevel error -i "$1/v.mkv" -i "$1/a.wav" \
 -vf "scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p" -af "volume=${GAIN}dB,alimiter=limit=0.84:level=false" \
 -c:v libx264 -preset slow -profile:v high -level 4.2 -crf 16 -maxrate 16M -bufsize 24M -g 60 \
 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 192k -t 10 -movflags +faststart "$2"
