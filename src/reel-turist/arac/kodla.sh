#!/usr/bin/env bash
# arac/kodla.sh <png klasörü> <miks.wav> <çıktı.mp4> → H.264 CRF 18, yuv420p, bt709, AAC, faststart
set -euo pipefail
ffmpeg -v error -y -framerate 30 -i "$1/%05d.png" -i "$2" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 -preset slow -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -ar 48000 -t 36.4 -map_metadata -1 -movflags +faststart "$3"
