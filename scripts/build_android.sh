#!/usr/bin/env bash
set -euo pipefail

export ANDROID_HOME="${ANDROID_HOME:-/usr/local/lib/android/sdk}"
unset ANDROID_SDK_ROOT || true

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
import glob, json, os, re

hex_0x = re.compile(r'(?<![A-Za-z0-9_])0[xX]([0-9a-fA-F]{3,8})(?![0-9a-fA-F_])')
for pat in [
    "config.xml",
    "platforms/android/app/src/main/res/values/*.xml",
    "platforms/android/CordovaLib/res/values/*.xml",
    "platforms/android/app/build/intermediates/**/values/*.xml",
    "platforms/android/**/cdvGradleConfig.json"
]:
    for p in glob.glob(pat, recursive=True):
        if not os.path.isfile(p):
            continue
        with open(p, "r", encoding="utf-8", errors="ignore") as f:
            txt = f.read()
        fixed = hex_0x.sub(r'#\1', txt)
        if fixed != txt:
            with open(p, "w", encoding="utf-8") as f:
                f.write(fixed)

for cfg in glob.glob("platforms/android/**/cdvGradleConfig.json", recursive=True):
    with open(cfg, "r", encoding="utf-8", errors="ignore") as f:
        d = json.load(f)
    d["SDK_VERSION"] = 35
    d["ANDROID_TARGET_SDK_VERSION"] = 35
    d["ANDROID_BUILD_TOOLS_VERSION"] = "35.0.0"
    with open(cfg, "w", encoding="utf-8") as f:
        json.dump(d, f, indent=2)
PY

npx cordova build android --debug
