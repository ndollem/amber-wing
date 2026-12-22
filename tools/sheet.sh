#!/bin/sh
# Situasi tetap digabung jadi satu gambar: tools/sheet.sh <outDir>
node tools/shot.cjs "$1" "a:x=8300&z=5200&yaw=0.2&sim=3&sy=0.25&fire=0.45,0.9" "b:x=8300&z=6200&yaw=0.2&sim=5&sy=0.35&fire=2,2.9" "c:x=5000&z=6000&yaw=3.4&sim=4&sy=0.5&sx=0.1&fire=1.55,2.6" "d:x=2600&z=8000&yaw=1.2&sim=5&top=1&sx=-0.6&sy=0.3&fire=1.25,3" "e:x=6100&z=1500&yaw=1.8&sim=5&sy=0.4&fire=1.75,1.3,3.5" "f:x=6100&z=1500&yaw=1.8&sim=4&top=1&ab=1&fire=1.3,1.6,3" | grep -v ReadPixels
cd "$1" && ffmpeg -v error -y -i a.png -i b.png -i c.png -i d.png -i e.png -i f.png -filter_complex "[0][1]hstack[x];[2][3]hstack[y];[4][5]hstack[z];[x][y][z]vstack=3" all.png
