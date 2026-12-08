#!/bin/bash
# kullanım: encode_v3.sh <screen.mp4 (1080x1920 taban)> <katmanKareDizini> <ses.wav> <süre> <çıktı.mp4>
set -e
ffmpeg -y -hide_banner -loglevel error -i "$1" -framerate 30 -i "$2/f%05d.png" -i "$3" \
  -filter_complex "[0:v][1:v]overlay=0:0:shortest=0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]" \
  -map "[v]" -map 2:a \
  -c:v libx264 -preset slow -profile:v high -level 4.2 -b:v 9M -maxrate 10M -bufsize 20M -g 60 -bf 2 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -r 30 -fps_mode cfr -c:a aac -b:a 192k -ar 48000 -ac 2 -t "$4" -movflags +faststart "$5"
