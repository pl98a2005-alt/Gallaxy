#!/usr/bin/env bash
set -euo pipefail

export ANDROID_HOME="${ANDROID_HOME:-/usr/local/lib/android/sdk}"
export ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-$ANDROID_HOME}"

section() {
  echo ""
  echo "=================================================="
  echo ">>> $1"
  echo "=================================================="
}

ensure_sdk() {
  local api_ver="${1:-35}"
  local bt_ver="${2:-35.0.0}"
  section "Ensuring SDK android-${api_ver} & build-tools;${bt_ver}"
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
    "platforms;android-${api_ver}" \
    "build-tools;${bt_ver}"
}

patch_line_27_xml() {
  section "Smart XML Element Fix around Line 27"
  python3 - << 'PY'
import glob, os, re

patterns = [
    os.path.expanduser("~/.gradle/caches/**/appcompat-*/res/values/values.xml"),
    "platforms/android/app/build/intermediates/**/values/values.xml"
]

seen = set()
modified = 0

for pat in patterns:
    for p in glob.glob(pat, recursive=True):
        real = os.path.abspath(p)
        if real in seen or not os.path.isfile(real):
            continue
        seen.add(real)

        with open(real, "rb") as fb:
            raw_bytes = fb.read()
        text = raw_bytes.decode("utf-8", errors="replace")
        lines = text.splitlines()

        if len(lines) >= 27:
            print(f"[Target] {real} (total={len(lines)})")
            for idx in range(max(0, 23), min(len(lines), 31)):
                mark = " <-- LINE 27" if idx == 26 else ""
                print(f"  {idx+1:3d}: {ascii(lines[idx])}{mark}")

            # حساب إزاحة السطر 27 وحذف الكتلة XML المحيطة به إن أمكن
            line_starts = []
            pos = 0
            for ln in lines:
                line_starts.append(pos)
                pos += len(ln) + 1  # account for \n

            target_pos = line_starts[26]
            # ابحث عن أقرب بداية عنصر (<color أو <item أو <declare-styleable أو <dimen أو <style) قبل السطر 27
            tag_match = None
            for m in re.finditer(r"<(color|item|declare-styleable|dimen|string|bool|integer|style)\b", text[:target_pos + len(lines[26])]):
                tag_match = m

            new_text = text
            if tag_match:
                tag_name = tag_match.group(1)
                start_idx = tag_match.start()
                close_pat = re.compile(rf"</{re.escape(tag_name)}>|/>")
                end_m = close_pat.search(text, pos=start_idx)
                if end_m:
                    end_idx = end_m.end()
                    # إذا كان هناك فاصل أسطر بعد الوسم مباشرة، احذفه أيضاً
                    while end_idx < len(text) and text[end_idx] in ("\r", "\n"):
                        end_idx += 1
                    print(f"[Remove Node] <{tag_name}> span=({start_idx}..{end_idx})")
                    new_text = text[:start_idx] + text[end_idx:]

            if new_text == text:
                lines[26] = ""
                new_text = "\n".join(lines) + "\n"
                print("[Fallback Line Blanked] Line 27 cleared")

            with open(real, "w", encoding="utf-8") as fw:
                fw.write(new_text)
            modified += 1

print(f"Modified XML files count: {modified}")
PY
}

force_sdk_level() {
  local api_ver="$1"
  local bt_ver="$2"
  section "Forcing SDK ${api_ver} & Build-Tools ${bt_ver} in Cordova/Gradle"
  if [ -f "config.xml" ]; then
    python3 - << PY
import re
with open("config.xml", "r", encoding="utf-8", errors="ignore") as f:
    c = f.read()
c = re.sub(r'name="android-targetSdkVersion"\s+value="[^"]*"', f'name="android-targetSdkVersion" value="${api_ver}"', c)
c = re.sub(r'name="android-compileSdkVersion"\s+value="[^"]*"', f'name="android-compileSdkVersion" value="${api_ver}"', c)
c = re.sub(r'name="android-buildToolsVersion"\s+value="[^"]*"', f'name="android-buildToolsVersion" value="${bt_ver}"', c)
with open("config.xml", "w", encoding="utf-8") as f:
    f.write(c)
PY
  fi
  if [ -f "platforms/android/cdvGradleConfig.json" ]; then
    python3 - << PY
import json
p = "platforms/android/cdvGradleConfig.json"
with open(p, "r", encoding="utf-8") as f:
    d = json.load(f)
d["SDK_VERSION"] = ${api_ver}
d["ANDROID_TARGET_SDK_VERSION"] = ${api_ver}
d["ANDROID_BUILD_TOOLS_VERSION"] = "${bt_ver}"
with open(p, "w", encoding="utf-8") as f:
    json.dump(d, f, indent=2)
PY
  fi
}

clean_gradle_build() {
  if [ -x "platforms/android/gradlew" ]; then
    (cd platforms/android && chmod +x gradlew && ./gradlew clean --no-daemon >/dev/null 2>&1 || true)
  fi
}

ensure_sdk "35" "35.0.0"

section "Installing NPM Dependencies & Preparing Android"
npm install --no-audit --no-fund
npx cordova prepare android

if [ -f "platforms/android/gradle.properties" ]; then
  grep -q "android.enableResourceOptimizations=" "platforms/android/gradle.properties" || echo "android.enableResourceOptimizations=false" >> "platforms/android/gradle.properties"
  grep -q "org.gradle.jvmargs=" "platforms/android/gradle.properties" || echo "org.gradle.jvmargs=-Xmx3g -Dfile.encoding=UTF-8" >> "platforms/android/gradle.properties"
fi

section "Strategy 1: Clean Build with SDK 35"
clean_gradle_build
if npx cordova build android --debug; then
  exit 0
fi

patch_line_27_xml
clean_gradle_build

section "Strategy 2: Rebuild after Line-27 XML Patch"
if npx cordova build android --debug; then
  exit 0
fi

section "Strategy 3: Direct Gradle assembleDebug with --rerun-tasks"
if [ -x "platforms/android/gradlew" ]; then
  if (cd platforms/android && ./gradlew assembleDebug --rerun-tasks --stacktrace); then
    exit 0
  fi
fi

section "Strategy 4: Fallback to Android SDK 34 & Build-Tools 34.0.0"
ensure_sdk "34" "34.0.0"
force_sdk_level "34" "34.0.0"
npx cordova prepare android
patch_line_27_xml
clean_gradle_build
npx cordova build android --debug -- --stacktrace
