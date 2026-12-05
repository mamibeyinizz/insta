#!/bin/bash
# kullanım: encode.sh <screen.mp4> <katmanKareDizini> <ses.wav> <süre> <çıktı.mp4>
# Ekran kaydı (520x1126) siyah tuvalde ekran deliğine (280,276) yerleşir, üstüne saydam katman PNG'leri biner.
# Kodlama ayarları aura/tools/encode.sh ile aynı (H.264 high 4.2, 9M, bt709 etiketli, 30 fps CFR, AAC 192k 48 kHz).
set -e
ffmpeg -y -hide_banner -loglevel error -f lavfi -i "color=c=black:s=1080x1920:r=30:d=$4" -i "$1" -framerate 30 -i "$2/f%05d.png" -i "$3" \
  -filter_complex "[0:v][1:v]overlay=280:276:shortest=0[b];[b][2:v]overlay=0:0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]" \
  -map "[v]" -map 3:a \
  -c:v libx264 -preset slow -profile:v high -level 4.2 -b:v 9M -maxrate 10M -bufsize 20M -g 60 -bf 2 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -r 30 -fps_mode cfr -c:a aac -b:a 192k -ar 48000 -ac 2 -t "$4" -movflags +faststart "$5"
