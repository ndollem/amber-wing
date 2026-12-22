#!/bin/sh
# Enam situasi tetap digabung jadi satu gambar: tools/sheet.sh <outDir>
node tools/shot.cjs "$1" "a:x=8300&z=5200&yaw=0.2&sim=3" "b:x=8300&z=5200&yaw=0.2&sim=3&sx=0.8&ab=1" "c:x=5000&z=6000&yaw=3.4&sim=2.5&roll=0.35" "d:x=2600&z=8000&yaw=1.2&sim=4&top=1&sx=-0.6&sy=0.3" "e:x=6100&z=1500&yaw=1.8&sim=3&sx=-0.6&sy=-0.5" "f:x=6100&z=1500&yaw=1.8&sim=3&top=1&ab=1&roll=0.5" | grep -v ReadPixels
cd "$1" && ffmpeg -v error -y -i a.png -i b.png -i c.png -i d.png -i e.png -i f.png -filter_complex "[0][1]hstack[x];[2][3]hstack[y];[4][5]hstack[z];[x][y][z]vstack=3" all.png
