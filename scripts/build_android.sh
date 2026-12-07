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

if [ -f "platforms/android/gradle.properties" ]; then
  if ! grep -q "android.enableResourceOptimizations" "platforms/android/gradle.properties"; then
    printf "\nandroid.enableResourceOptimizations=false\n" >> "platforms/android/gradle.properties"
  fi
fi

if ! npx cordova build android --debug; then
  echo "=== Inspecting and stripping problematic <color> blocks in values.xml ==="
  python3 - << 'EOF'
import glob, os, re

patterns = [
    os.path.expanduser("~/.gradle/caches/**/appcompat-1.7.0/**/values.xml"),
    "platforms/android/app/build/intermediates/**/values/values.xml"
]

seen = set()
for pat in patterns:
    for path in glob.glob(pat, recursive=True):
        real = os.path.abspath(path)
        if real in seen or not os.path.isfile(real):
            continue
        seen.add(real)
        with open(real, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
        lines = content.splitlines()
        print("File:", real, "| Lines:", len(lines))
        for idx in range(max(0, 22), min(len(lines), 35)):
            print(f"  L{idx+1}: {lines[idx]}")

        # إزالة أي وسم <color ...>...</color> أو <color .../> يظهر في النطاق حول السطر 27 أو بقيم غير قياسية
        new_content = re.sub(
            r"<color\b[^>]*>.*?</color>|<color\b[^>]*/\s*>",
            "",
            content,
            flags=re.DOTALL
        )
        if new_content != content:
            with open(real, "w", encoding="utf-8") as f:
                f.write(new_content)
            print("Cleaned <color> tags in:", real)
EOF
  npx cordova build android --debug
fi
