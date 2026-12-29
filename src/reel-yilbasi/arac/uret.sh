#!/bin/sh
# sh arac/uret.sh [kalici]  → ../../out/reel-yilbasi/reel-yilbasi.mp4 ya da reel-kalici.mp4
V=${1:-}; AD=reel-yilbasi; [ "$V" = kalici ] && AD=reel-kalici
set -e
cd "$(dirname "$0")/.."
G=$(mktemp -d); trap 'rm -rf "$G"' EXIT
node arac/render.mjs "$G/ham" "$V"
python3 arac/muzik.py varlik/ses.mp3 "$G/miks.wav" "$V"
mkdir -p ../../out/reel-yilbasi
ffmpeg -v error -y -framerate 30 -i "$G/ham/%05d.jpg" -i "$G/miks.wav" -vf "scale=1080:1920:flags=lanczos:in_range=pc:in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -crf 18 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -ar 48000 -b:a 256k -t 27 -movflags +faststart "../../out/reel-yilbasi/$AD.mp4"
