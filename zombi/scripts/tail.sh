#!/usr/bin/env bash
# Render sonrası: public/sfx/tail_drone.mp3 yoksa konuşma sonundan (son 2.5 sn) itibaren ffmpeg ile tail drone ekler
# (brown noise lowpass 180 Hz + 55 Hz sine, −33 dB, son 0.8 sn −15 dB'e fade; dijital sıfıra inmez)
set -euo pipefail
V="${1:-out/zombi-turkiye-b1.mp4}"
[ -f public/sfx/tail_drone.mp3 ] && { echo "tail_drone.mp3 var → Remotion katmanı kullanıldı"; exit 0; }
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
MS=$(python3 -c "print(int(($D-2.5)*1000))")
ffmpeg -hide_banner -v error -y -i "$V" \
  -f lavfi -t 2.5 -i "anoisesrc=color=brown:sample_rate=48000:amplitude=1" \
  -f lavfi -t 2.5 -i "sine=frequency=55:sample_rate=48000" \
  -filter_complex "[1]lowpass=f=180,volume=-6dB[n];[2]volume=-6dB[s];[n][s]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo,volume=-33dB,volume='if(lt(t,1.7),1,pow(10,-0.75*(t-1.7)/0.8))':eval=frame,adelay=${MS}|${MS}[t];[0:a][t]amix=inputs=2:normalize=0:duration=first[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k out/tail_tmp.mp4
mv out/tail_tmp.mp4 "$V"; echo "tail drone eklendi @ ${MS} ms"
