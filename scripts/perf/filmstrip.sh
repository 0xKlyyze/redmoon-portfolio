#!/usr/bin/env bash
# Contact sheet from a --film directory: the frame on screen at each step.
# usage: filmstrip.sh <film-dir> <out.jpg> "<ms> <ms> ..." [tile-width]
set -euo pipefail
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT; n=0
for t in $3; do
  pick=$(ls "$1" | awk -F. -v t="$t" '$1+0<=t' | tail -1); [ -n "$pick" ] || pick=$(ls "$1" | head -1)
  ffmpeg -v error -y -i "$1/$pick" -vf "scale=${4:-320}:-2,drawtext=text='${t} ms':x=6:y=6:fontsize=15:fontcolor=white:box=1:boxcolor=black@0.7" "$tmp/$(printf %03d $n).png"; n=$((n+1))
done
ffmpeg -v error -y -i "$tmp/%03d.png" -vf "tile=${5:-4}x$(( (n + ${5:-4} - 1) / ${5:-4} )):padding=4" -frames:v 1 "$2"
