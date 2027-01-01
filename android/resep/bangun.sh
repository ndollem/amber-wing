#!/usr/bin/env bash
# Dijalankan GitHub Actions (android.yml): bangun APK uji, lalu periksa berkas jadinya. Hasil di hasil/
set -euo pipefail; cd "$(dirname "$0")/../.."
npm ci --no-audit --no-fund
npm run android
(cd android && JAVA_HOME="${JAVA_HOME_17_X64:-$JAVA_HOME}" ./gradlew --no-daemon --console=plain assembleDebug lintDebug)
mkdir -p hasil && cp android/app/build/outputs/apk/debug/app-debug.apk hasil/amber-wing-uji.apk
cp android/app/build/reports/lint-results-debug.txt hasil/lint.txt || true
node tools/periksa-apk.mjs hasil/amber-wing-uji.apk | tee hasil/periksa.txt
