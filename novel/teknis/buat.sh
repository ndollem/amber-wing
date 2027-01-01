#!/bin/sh
# Membuat ulang semua lembar: SVG, PDF, dan pratinjau PNG di hasil/. Pakai: sh buat.sh [nama ...]
cd "$(dirname "$0")" && mkdir -p hasil
for n in ${*:-pipit alap angkut walet camar alap-mk2 rajawali lumbung mesin-damar cermin rajawali-damar camar-kutub amber-wing teratai payung}; do node "$n.mjs" && python3 alat/cetak.py "$n" && pdftoppm -r 300 -png -singlefile "hasil/$n.pdf" "hasil/$n"; done
