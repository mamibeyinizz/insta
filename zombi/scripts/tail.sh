#!/usr/bin/env bash
# Render sonrası: public/sfx/tail_drone.mp3 yoksa son 2.5 sn'ye (konuşma sonu +2.5) ffmpeg ile tail drone ekler.
# Ana katman: 55 Hz + harmonikler 110/165/220 Hz (göreli 0/−6/−10/−14 dB). Doku: brown noise bandpass 150–600 Hz.
# Fade: 1.7 sn'den itibaren 0.8 sn içinde −13.5 dB göreli (sıfıra/−50 dB'in altına inmez).
# TAIL_G: toplam kazanç (dB), ölçümle ayarlanır.
set -euo pipefail
V="${1:-out/zombi-turkiye-b1.mp4}"
TAIL_G="${TAIL_G:--5}"
[ -f public/sfx/tail_drone.mp3 ] && { echo "tail_drone.mp3 var → Remotion katmanı kullanıldı"; exit 0; }
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V")
MS=$(python3 -c "print(int(($D-2.5)*1000))")
ffmpeg -hide_banner -v error -y -i "$V" \
  -f lavfi -t 2.5 -i "anoisesrc=color=brown:sample_rate=48000:amplitude=1" \
  -f lavfi -t 2.5 -i "sine=frequency=55:sample_rate=48000" \
  -f lavfi -t 2.5 -i "sine=frequency=110:sample_rate=48000" \
  -f lavfi -t 2.5 -i "sine=frequency=165:sample_rate=48000" \
  -f lavfi -t 2.5 -i "sine=frequency=220:sample_rate=48000" \
  -filter_complex "\
[2]volume=0dB[s55];[3]volume=-6dB[s110];[4]volume=-10dB[s165];[5]volume=-14dB[s220];\
[1]bandpass=f=375:width_type=h:width=450,volume=-10dB[n];\
[s55][s110][s165][s220][n]amix=inputs=5:normalize=0,volume=${TAIL_G}dB,\
volume='if(lt(t,1.7),1,pow(10,-13.5*(t-1.7)/0.8/20))':eval=frame,\
aformat=channel_layouts=stereo,adelay=${MS}|${MS}[t];\
[0:a][t]amix=inputs=2:normalize=0:duration=first[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k out/tail_tmp.mp4
mv out/tail_tmp.mp4 "$V"; echo "tail drone eklendi @ ${MS} ms (TAIL_G=${TAIL_G} dB)"
