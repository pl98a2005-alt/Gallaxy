#!/usr/bin/env bash
set -euo pipefail

export ANDROID_HOME="${ANDROID_HOME:-/usr/local/lib/android/sdk}"
export ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-$ANDROID_HOME}"

log_step() {
  echo ""
  echo "=========================================="
  echo "▶ $1"
  echo "=========================================="
}

setup_sdk() {
  log_step "Preparing Android SDK 35 & Build-Tools"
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
}

tune_gradle() {
  log_step "Tuning Gradle & AAPT2 properties"
  local props="platforms/android/gradle.properties"
  if [ -f "$props" ]; then
    grep -q "android.enableResourceOptimizations=" "$props" || echo "android.enableResourceOptimizations=false" >> "$props"
    grep -q "org.gradle.jvmargs=" "$props" || echo "org.gradle.jvmargs=-Xmx3g -Dfile.encoding=UTF-8" >> "$props"
  fi
}

patch_values_xml() {
  log_step "Strategy 1 & 2: Inspect and sanitize appcompat values.xml"
  python3 - << 'PY'
import glob, os, re

patterns = [
    os.path.expanduser("~/.gradle/caches/**/appcompat-*/res/values/values.xml"),
    "platforms/android/app/build/intermediates/**/values/values.xml"
]

seen = set()
patched_count = 0

for pat in patterns:
    for p in glob.glob(pat, recursive=True):
        real = os.path.abspath(p)
        if real in seen or not os.path.isfile(real):
            continue
        seen.add(real)

        with open(real, "r", encoding="utf-8", errors="ignore") as f:
            raw = f.read()

        lines = raw.splitlines()
        if len(lines) >= 27:
            print(f"[Inspect] {real} (lines={len(lines)})")
            for idx in range(max(0, 24), min(len(lines), 30)):
                print(f"  {idx+1}: {lines[idx]}")

        # إزالة وسوم <color ...>...</color> أو <color .../> التي تحتوي على قيم غير قياسية أو مكسورة
        def clean_color_match(m):
            block = m.group(0)
            inner_match = re.search(r"<color\b[^>]*>(.*?)</color>", block, flags=re.DOTALL)
            if inner_match:
                val = inner_match.group(1).strip()
                if not re.fullmatch(r"#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})", val):
                    return ""
            return block

        cleaned = re.sub(r"<color\b[^>]*>.*?</color>|<color\b[^>]*/\s*>", clean_color_match, raw, flags=re.DOTALL)

        # احتياط إضافي: إذا كان السطر 27 تحديداً يحتوي على <color ولم يتغير، أزل السطر 27
        clines = cleaned.splitlines()
        if len(clines) >= 27 and "<color" in clines[26]:
            clines[26] = ""
            cleaned = "\n".join(clines) + "\n"

        if cleaned != raw:
            with open(real, "w", encoding="utf-8") as f:
                f.write(cleaned)
            patched_count += 1
            print(f"[Patched] {real}")

print(f"Total patched files: {patched_count}")
PY
}

setup_sdk

log_step "Installing dependencies & preparing Cordova Android"
npm install --no-audit --no-fund
npx cordova prepare android
tune_gradle

log_step "Attempt 1: Standard Debug Build"
if npx cordova build android --debug; then
  exit 0
fi

patch_values_xml

log_step "Attempt 2: Build after sanitizing values.xml"
if npx cordova build android --debug; then
  exit 0
fi

log_step "Strategy 3: Clear Gradle transforms cache & retry with --stacktrace"
rm -rf "$HOME/.gradle/caches/8.13/transforms"
npx cordova build android --debug -- --stacktrace
