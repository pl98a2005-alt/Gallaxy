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

enforce_sdk_35_in_project() {
  log_step "Enforcing API 35 & Build-Tools >= 35.0.0 across project files"
  python3 - << 'PY'
import glob, json, os, re

if os.path.isfile("config.xml"):
    with open("config.xml", "r", encoding="utf-8", errors="ignore") as f:
        c = f.read()
    for pref in ("android-targetSdkVersion", "android-compileSdkVersion"):
        if pref in c:
            c = re.sub(rf'name="{pref}"\s+value="[^"]*"', f'name="{pref}" value="35"', c)
        else:
            c = c.replace("</widget>", f'    <preference name="{pref}" value="35" />\n</widget>')
    if "android-buildToolsVersion" in c:
        c = re.sub(r'name="android-buildToolsVersion"\s+value="[^"]*"', 'name="android-buildToolsVersion" value="35.0.0"', c)
    else:
        c = c.replace("</widget>", '    <preference name="android-buildToolsVersion" value="35.0.0" />\n</widget>')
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
    print("Updated:", cfg_path)

for gradle_path in glob.glob("platforms/android/**/build.gradle", recursive=True):
    with open(gradle_path, "r", encoding="utf-8", errors="ignore") as f:
        g = f.read()
    g = re.sub(r'buildToolsVersion\s+["\']34\.[^"\']*["\']', 'buildToolsVersion "35.0.0"', g)
    g = re.sub(r'compileSdkVersion\s+34\b', 'compileSdkVersion 35', g)
    g = re.sub(r'targetSdkVersion\s+34\b', 'targetSdkVersion 35', g)
    with open(gradle_path, "w", encoding="utf-8") as f:
        f.write(g)
PY
}

tune_gradle_props() {
  log_step "Writing stable gradle.properties"
  python3 - << 'PY'
import glob, os

for props in glob.glob("platforms/android/**/gradle.properties", recursive=True):
    with open(props, "r", encoding="utf-8", errors="ignore") as f:
        lines = f.read().splitlines()
    kv = {}
    for ln in lines:
        s = ln.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, v = s.split("=", 1)
        kv[k.strip()] = v.strip()

    kv["android.enableResourceOptimizations"] = "false"
    kv["android.enableR8.fullMode"] = "false"
    kv["org.gradle.jvmargs"] = "-Xmx3g -Dfile.encoding=UTF-8"

    out = [f"{k}={v}" for k, v in kv.items()]
    with open(props, "w", encoding="utf-8") as f:
        f.write("\n".join(out) + "\n")
    print("Tuned:", props)
PY
}

diagnose_merged_values() {
  log_step "Diagnosing merged values.xml & project resources"
  python3 - << 'PY'
import glob, os

merged = "platforms/android/app/build/intermediates/incremental/debug/mergeDebugResources/merged.dir/values/values.xml"
if os.path.isfile(merged):
    with open(merged, "r", encoding="utf-8", errors="ignore") as f:
        lines = f.read().splitlines()
    print(f"Merged values.xml lines: {len(lines)}")
    for idx in range(min(len(lines), 45)):
        print(f"  {idx+1:3d}: {lines[idx]}")

for res_file in glob.glob("platforms/android/app/src/main/res/values/*.xml"):
    print("=== Project resource file:", res_file)
    with open(res_file, "r", encoding="utf-8", errors="ignore") as f:
        print(f.read())
PY
}

setup_sdk_35

log_step "Installing NPM Dependencies & Preparing Android"
npm install --no-audit --no-fund
npx cordova prepare android
enforce_sdk_35_in_project
tune_gradle_props

log_step "Path 1: Cordova Debug Build with SDK 35 & Build-Tools 35.0.0"
if npx cordova build android --debug; then
  exit 0
fi

diagnose_merged_values

log_step "Path 2: Direct Gradle assembleDebug with --rerun-tasks"
if [ -x "platforms/android/gradlew" ]; then
  if (cd platforms/android && chmod +x gradlew && ./gradlew clean assembleDebug --rerun-tasks --stacktrace); then
    exit 0
  fi
fi

log_step "Path 3: Cordova Debug Build with --stacktrace"
npx cordova build android --debug -- --stacktrace
