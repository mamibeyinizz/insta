#!/usr/bin/env bash
# Kullanım: scripts/ses_indir.sh <sure> <ayet|bas-son> [kari]
#   scripts/ses_indir.sh 1 1-7 Alafasy_128kbps
# Kâri adı everyayah.com/data/ altındaki klasör adıdır (varsayılan: Alafasy_128kbps).
set -euo pipefail
[[ $# -lt 2 ]] && { echo "Kullanım: $0 <sure> <ayet|bas-son> [kari]" >&2; exit 1; }
sure=$1; aralik=$2; kari=${3:-Alafasy_128kbps}
[[ $sure =~ ^[0-9]+$ ]] && (( sure>=1 && sure<=114 )) || { echo "Geçersiz sure: $sure" >&2; exit 1; }
[[ $aralik =~ ^([0-9]+)(-([0-9]+))?$ ]] || { echo "Geçersiz ayet: $aralik" >&2; exit 1; }
bas=${BASH_REMATCH[1]}; son=${BASH_REMATCH[3]:-$bas}
[[ $kari =~ ^[A-Za-z0-9_.-]+$ ]] || { echo "Geçersiz kari: $kari" >&2; exit 1; }
kok="$(cd "$(dirname "$0")/.." && pwd)"
s=$(printf '%03d' "$sure"); hedef="$kok/sesler/$kari/$s"; mkdir -p "$hedef"
for ((a=bas; a<=son; a++)); do
  ad="${s}$(printf '%03d' "$a").mp3"
  [[ -s $hedef/$ad ]] && { echo "var: $ad"; continue; }
  curl -fsSL --retry 3 -o "$hedef/$ad.part" "https://everyayah.com/data/$kari/$ad" \
    && mv "$hedef/$ad.part" "$hedef/$ad" && echo "indi: $ad" \
    || { rm -f "$hedef/$ad.part"; echo "HATA: $ad" >&2; exit 1; }
done
