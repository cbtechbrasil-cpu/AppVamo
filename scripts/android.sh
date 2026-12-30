#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Prefer the developer's environment; fall back to this machine's local tools.
if [[ -z "${JAVA_HOME:-}" ]]; then
  for candidate in "$HOME"/.local/share/vamo-tools/jdk-*; do
    if [[ -x "$candidate/bin/java" ]]; then export JAVA_HOME="$candidate"; break; fi
  done
fi
export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
export PATH="${JAVA_HOME:+$JAVA_HOME/bin:}$ANDROID_HOME/platform-tools:$PATH"

case "${1:-build}" in
  build)
    command -v java >/dev/null || { echo 'Instale o JDK 21 ou defina JAVA_HOME.'; exit 1; }
    [[ -d "$ANDROID_HOME/platforms" ]] || { echo 'Instale o Android SDK e defina ANDROID_HOME.'; exit 1; }
    (cd android && ./gradlew assembleDebug "${@:2}")
    mkdir -p artifacts
    cp android/app/build/outputs/apk/debug/app-debug.apk artifacts/vamo-debug.apk
    echo "APK disponível: $PWD/artifacts/vamo-debug.apk"
    ;;
  devices)
    adb devices -l
    ;;
  install)
    [[ -f artifacts/vamo-debug.apk ]] || { echo 'Execute npm run android:build primeiro.'; exit 1; }
    # ANDROID_SERIAL can select a device when more than one is connected.
    adb install -r artifacts/vamo-debug.apk
    adb shell am start -n com.vamo.app.preview/com.vamo.app.MainActivity
    ;;
  *) echo 'Uso: bash scripts/android.sh {build|devices|install}'; exit 1 ;;
esac
