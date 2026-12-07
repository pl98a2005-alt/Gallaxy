#!/usr/bin/env bash
set -euo pipefail

export ANDROID_HOME="${ANDROID_HOME:-/usr/local/lib/android/sdk}"
unset ANDROID_SDK_ROOT || true

log_step() {
  echo ""
  echo "=================================================="
  echo "▶ $1"
  echo "=================================================="
}

setup_sdk_35() {
  log_step "Ensuring Android SDK 35 & Build-Tools 35.0.0"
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

fix_0x_colors_and_sdk35() {
  log_step "Fixing 0x hex colors (#...) & enforcing SDK 35 / Build-Tools 35.0.0"
  python3 - << 'PY'
import glob, json, os, re

# 1) إصلاح قيم الألوان التي تبدأ بـ 0x داخل وسوم XML أو نصوص الموارد والتهيئة
target_globs = [
    "config.xml",
    "package.json",
    "platforms/android/app/src/main/res/values/*.xml",
    "platforms/android/CordovaLib/res/values/*.xml",
    "platforms/android/app/build/intermediates/**/values/*.xml",
    "platforms/android/**/cdvGradleConfig.json"
]

seen = set()
fixed_files = 0

hex_0x_pattern = re.compile(r'(?<![A-Za-z0-9_])0[xX]([0-9a-fA-F]{3,8})(?![0-9a-fA-F_])')

for pat in target_globs:
    for p in glob.glob(pat, recursive=True):
        real = os.path.abspath(p)
        if real in seen or not os.path.isfile(real):
            continue
        seen.add(real)

        with open(real, "r", encoding="utf-8", errors="ignore") as f:
            raw = f.read()

        # تحويل أي قيمة لون داخل <color ...>0x...</color> أو <item ...>0x...</item> إلى #...
        def replace_tag_0x(match):
            full = match.group(0)
            return hex_0x_pattern.sub(r'#\1', full)

        updated = re.sub(r'<(?:color|item)\b[^>]*>.*?</(?:color|item)>', replace_tag_0x, raw, flags=re.DOTALL)

        # في ملفات res/values/*.xml حوّل أي 0x... ضمن قيم الألوان إلى #...
        if real.endswith(".xml") and ("/res/values/" in real or "merged.dir" in real):
            updated = hex_0x_pattern.sub(r'#\1', updated)

        if updated != raw:
            with open(real, "w", encoding="utf-8") as f:
                f.write(updated)
            fixed_files += 1
            print(f"[Fixed 0x->#] {real}")

# 2) ضمان SDK 35 و Build-Tools 35.0.0
if os.path.isfile("config.xml"):
    with open("config.xml", "r", encoding="utf-8", errors="ignore") as f:
        c = f.read()
    for pref, val in [
        ("android-targetSdkVersion", "35"),
        ("android-compileSdkVersion", "35"),
        ("android-buildToolsVersion", "35.0.0")
    ]:
        if pref in c:
            c = re.sub(rf'name="{pref}"\s+value="[^"]*"', f'name="{pref}" value="{val}"', c)
        else:
            c = c.replace("</widget>", f'    <preference name="{pref}" value="{val}" />\n</widget>')
    with open("config.xml", "w", encoding="utf-8") as f:
        f.write(c)

for cfg_path in glob.glob("platforms/android/**/cdvGradleConfig.json", recursive=True):
    with open(cfg_path, "r", encoding="utf-8", errors="ignore") as f:
        data = json.load(f)
    data["SDK_VERSION"] = 35
    data["ANDROID_TARGET_SDK_VERSION"] = 35
    data["ANDROID_BUILD_TOOLS_VERSION"] = "35.0.0"
    with open(cfg_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

print(f"Total files updated with 0x-># fix: {fixed_files}")
PY
}

setup_sdk_35

log_step "Installing NPM Dependencies & Preparing Android"
fix_0x_colors_and_sdk35
npm install --no-audit --no-fund
npx cordova prepare android
fix_0x_colors_and_sdk35

log_step "Path 1: Cordova Debug Build (SDK 35 / Build-Tools 35.0.0)"
if npx cordova build android --debug; then
  exit 0
fi

log_step "Path 2: Re-sanitize resources & Direct Gradle assembleDebug"
fix_0x_colors_and_sdk35
if [ -x "platforms/android/gradlew" ]; then
  if (cd platforms/android && chmod +x gradlew && ./gradlew assembleDebug --rerun-tasks --stacktrace); then
    exit 0
  fi
fi

log_step "Path 3: Final Cordova Debug Build with --stacktrace"
fix_0x_colors_and_sdk35
npx cordova build android --debug -- --stacktrace
