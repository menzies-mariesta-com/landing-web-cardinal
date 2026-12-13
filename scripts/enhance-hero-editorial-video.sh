#!/usr/bin/env bash
# Re-encode hero editorial MP4 from backup with denoise, sharpen, and 1.5× upscale.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$ROOT/static/media/hero"
SRC="$DIR/cardinal-editorial.original.mp4"
OUT="$DIR/cardinal-editorial.mp4"
TMP="$DIR/cardinal-editorial.enhancing.mp4"

if [[ ! -f "$SRC" ]]; then
	echo "Missing backup: $SRC (copy current MP4 there first)" >&2
	exit 1
fi

# hqdn3d: light temporal denoise before sharpening
# cas: contrast-adaptive sharpen (crisper edges, less halos than heavy unsharp)
# scale: lanczos to 1920px width for retina hero
# eq: gentle punch without crushing highlights
VF="hqdn3d=2:1.5:3:2.5,cas=0.55,scale=1920:-2:flags=lanczos+accurate_rnd+full_chroma_int,eq=contrast=1.05:saturation=1.04:gamma=0.98"

ffmpeg -hide_banner -y -i "$SRC" \
	-vf "$VF" \
	-c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p \
	-movflags +faststart \
	-c:a aac -b:a 192k -ar 48000 \
	"$TMP"

mv "$TMP" "$OUT"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,bit_rate -of default=noprint_wrappers=1 "$OUT"
ls -lh "$SRC" "$OUT"