#!/bin/sh
# Bidik beberapa keadaan lalu gabungkan: tools/lihat.sh <folder> <kolom> "nama:kunci=.." ...   (SIZE=844x390 bawaan)
D=$1; K=$2; shift 2; mkdir -p "$D"; SIZE=${SIZE:-844x390} node tools/shot.cjs "$D" "$@" 2>&1 | grep -v -E 'ReadPix|404' | cut -c1-420
L=""; for a in "$@"; do L="$L $D/${a%%:*}.png"; done; node tools/lembar.mjs "$D/lembar.webp" "$K" $L && node -e "require('sharp')('$D/lembar.webp').png().toFile('$D/lembar.png')"
