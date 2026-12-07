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

if ! npx cordova build android --debug; then
  echo "=== Inspecting and patching appcompat-1.7.0 values.xml ==="
  python3 - << 'EOF'
import glob, os

pattern = os.path.expanduser("~/.gradle/caches/**/appcompat-1.7.0/res/values/values.xml")
for path in glob.glob(pattern, recursive=True):
    with open(path, "r", encoding="utf-8", errors="ignore") as f:
        lines = f.read().splitlines()
    print("Found:", path, "Total lines:", len(lines))
    for i in range(max(0, 24), min(len(lines), 32)):
        print(f"  {i + 1}: {lines[i]}")
    if len(lines) >= 27 and "<color" in lines[26]:
        lines[26] = "    <!-- removed invalid color resource -->"
        with open(path, "w", encoding="utf-8") as f:
            f.write("\n".join(lines) + "\n")
        print("Patched line 27 in:", path)
EOF
  npx cordova build android --debug
fi
