#!/usr/bin/env bash
# Dijalankan GitHub Actions (android.yml): nyalakan HP tiruan, pasang hasil/amber-wing-uji.apk, lalu mainkan. Gambar di uji/
set -euo pipefail; cd "$(dirname "$0")/../.."
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules > /dev/null
sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
T="$ANDROID_HOME/cmdline-tools/latest/bin"; G='system-images;android-36;google_apis;x86_64'; export PATH="$PATH:$ANDROID_HOME/platform-tools" ANDROID_AVD_HOME="$HOME/avd"; mkdir -p "$ANDROID_AVD_HOME"
npm ci --no-audit --no-fund > /dev/null # sharp, untuk mengukur gambar layarnya
# APK terakhir yang diserahkan ke pemain (commit dan nomor versinya di terakhir.txt) dibangun ulang, untuk memastikan yang baru bisa dipasang menimpanya
read -r LAMA NOMOR < android/resep/terakhir.txt; git fetch -q --depth 1 origin "$LAMA"; git worktree add -q ../lama "$LAMA"
(cd ../lama && npm ci --no-audit --no-fund > /dev/null && npm run -s android > /dev/null && cd android && GITHUB_RUN_NUMBER=$NOMOR JAVA_HOME="${JAVA_HOME_17_X64:-$JAVA_HOME}" ./gradlew --no-daemon -q assembleDebug)
"$T/sdkmanager" emulator platform-tools "$G" < /dev/null | tr '\r' '\n' | grep -viE 'unzipping|downloading|loading|fetch|^ *$' | tail -3 # tanpa jawaban: kalau diminta menyetujui lisensi baru, berhenti di sini
echo no | "$T/avdmanager" create avd -n hp -k "$G" -d pixel_7 --force > /dev/null
printf 'hw.ramSize=4096\nhw.keyboard=no\ndisk.dataPartition.size=4G\n' >> "$ANDROID_AVD_HOME/hp.avd/config.ini"
# swiftshader_indirect membuat emulatornya sendiri mati (segfault) saat dunia 6.3 digambar
mkdir -p uji; nohup "$ANDROID_HOME/emulator/emulator" -avd hp -no-window -no-snapshot -no-boot-anim -gpu swangle_indirect > uji/emulator.log 2>&1 &
sleep 8; grep -iE 'gpu|render|error|fatal' uji/emulator.log | tail -6 || true
timeout 400 adb wait-for-device shell 'while [ -z "$(getprop sys.boot_completed)" ]; do sleep 2; done'
node tools/uji-apk.mjs hasil/amber-wing-uji.apk uji ../lama/android/app/build/outputs/apk/debug/app-debug.apk | tee uji/hasil.txt
