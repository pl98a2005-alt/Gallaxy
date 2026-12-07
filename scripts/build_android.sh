#!/usr/bin/env bash
set -e

mkdir -p "$ANDROID_HOME"
SDKMANAGER=""
for cand in \
  "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" \
  "$ANDROID_HOME/cmdline-tools/20.0/bin/sdkmanager" \
  "$ANDROID_HOME/cmdline-tools/16.0/bin/sdkmanager"
do
  if [ -x "$cand" ]; then
    SDKMANAGER="$cand"
    break
  fi
done

if [ -z "$SDKMANAGER" ]; then
  curl -fsSL https://dl.google.com/android/repository/commandlinetools-linux-12266719_latest.zip -o /tmp/cmdtools.zip
  mkdir -p "$ANDROID_HOME/cmdline-tools/tmp_extract"
  unzip -q /tmp/cmdtools.zip -d "$ANDROID_HOME/cmdline-tools/tmp_extract"
  mkdir -p "$ANDROID_HOME/cmdline-tools/latest"
  mv "$ANDROID_HOME/cmdline-tools/tmp_extract/cmdline-tools/"* "$ANDROID_HOME/cmdline-tools/latest/"
  rm -rf /tmp/cmdtools.zip "$ANDROID_HOME/cmdline-tools/tmp_extract"
  SDKMANAGER="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
fi

yes | "$SDKMANAGER" --sdk_root="$ANDROID_HOME" --licenses >/dev/null 2>&1 || true
"$SDKMANAGER" --sdk_root="$ANDROID_HOME" --install \
  "platform-tools" \
  "platforms;android-35" \
  "build-tools;35.0.0"

npm install --no-audit --no-fund
npx cordova prepare android

python3 - << 'PY'
import os, glob

gradle_files = glob.glob("platforms/android/**/build.gradle", recursive=True)
rule = """
allprojects {
    configurations.all {
        resolutionStrategy {
            force 'androidx.appcompat:appcompat:1.6.1'
            force 'androidx.appcompat:appcompat-resources:1.6.1'
        }
    }
}
"""

for gf in gradle_files:
    with open(gf, "r", encoding="utf-8", errors="ignore") as f:
        txt = f.read()
    if "androidx.appcompat:appcompat:1.6.1" not in txt:
        with open(gf, "w", encoding="utf-8") as f:
            f.write(txt + "\n" + rule)
        print("Updated gradle resolution in:", gf)
PY

rm -rf "$HOME/.gradle/caches/8.13/transforms"
npx cordova build android --debug
