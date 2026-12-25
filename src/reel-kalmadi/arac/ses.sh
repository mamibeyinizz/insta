#!/bin/sh
# ses.sh <ses.mp3> <çıktı.wav> → konuşmayı kesmeden/hızlandırmadan -14 LUFS'e getirir, sona sessizlik ekler (41 sn). Efekt ve müzik yok.
set -e
L() { ffmpeg -hide_banner -nostats -i "$1" -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p' | awk '/I:/{print $2; exit}'; }
g=$(awk "BEGIN{print -14-($(L "$1"))}")
for i in 1 2 3 4; do
  ffmpeg -v error -y -i "$1" -af "aresample=192000,volume=${g}dB,alimiter=limit=0.82:attack=3:release=60:level=0:latency=1,aresample=48000,apad=whole_dur=41" -ac 2 -t 41 -c:a pcm_s24le "$2"
  g=$(awk "BEGIN{print $g-14-($(L "$2"))}")
done
ffmpeg -hide_banner -nostats -i "$2" -af ebur128=peak=true -f null - 2>&1 | sed -n "/Summary/,\$p" | grep -E "I:|Peak:"
