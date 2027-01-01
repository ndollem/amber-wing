#!/usr/bin/env bash
# Dijalankan GitHub Actions (android.yml): nyalakan HP tiruan, pasang hasil/amber-wing-uji.apk, lalu mainkan. Gambar di uji/
set -euo pipefail; cd "$(dirname "$0")/../.."
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules > /dev/null
sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
T="$ANDROID_HOME/cmdline-tools/latest/bin"; G='system-images;android-36;google_apis;x86_64'; export PATH="$PATH:$ANDROID_HOME/platform-tools"
"$T/sdkmanager" emulator platform-tools "$G" < /dev/null | tail -3 # tanpa jawaban: kalau diminta menyetujui lisensi baru, berhenti di sini
echo no | "$T/avdmanager" create avd -n hp -k "$G" -d pixel_7 --force
printf 'hw.ramSize=4096\nhw.keyboard=no\ndisk.dataPartition.size=4G\n' >> ~/.android/avd/hp.avd/config.ini
mkdir -p uji; nohup "$ANDROID_HOME/emulator/emulator" -avd hp -no-window -no-snapshot -no-boot-anim -gpu swiftshader_indirect > uji/emulator.log 2>&1 &
timeout 400 adb wait-for-device shell 'while [ -z "$(getprop sys.boot_completed)" ]; do sleep 2; done'
node tools/uji-apk.mjs hasil/amber-wing-uji.apk uji | tee uji/hasil.txt
