#!/usr/bin/env bash
# arac/ses.sh <çıktı.wav> → konuşma −14 LUFS, tepe ≤ −1,5 dBTP, sonuna sessizlik (36,4 sn). Kesme ve hız değişikliği yok.
set -euo pipefail; K="$(cd "$(dirname "$0")/.." && pwd)"; O="$1"; SURE=36.4
Z="aresample=48000,aformat=channel_layouts=stereo,acompressor=threshold=-26dB:ratio=1.8:attack=8:release=140:makeup=1"
olc(){ ffmpeg -hide_banner -nostats -i "$1" -af "$2" -f null - 2>&1 | awk '/Integrated loudness/{f=1} f&&/I:/{print $2; exit}'; }
G=0; for _ in 1 2 3 4; do L=$(olc "$K/varlik/ses.mp3" "$Z,volume=${G}dB,aresample=192000,alimiter=limit=0.8:attack=4:release=70:level=0:latency=1,aresample=48000,ebur128"); G=$(awk "BEGIN{print $G+(-14-($L))}"); done
ffmpeg -v error -y -i "$K/varlik/ses.mp3" -af "$Z,volume=${G}dB,aresample=192000,alimiter=limit=0.8:attack=4:release=70:level=0:latency=1,aresample=48000,apad=whole_dur=$SURE" -t $SURE -ac 2 -c:a pcm_s24le "$O"; echo "kazanç ${G} dB"
