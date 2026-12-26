#!/usr/bin/env bash
# Build the Deutsch Daily APK without Gradle.
# Linux:   needs aapt zipalign apksigner dalvik-exchange android-sdk-platform-23 (Ubuntu packages)
# Windows: run in Git Bash; needs a JDK (JAVA_HOME) and the Android SDK (ANDROID_HOME) with
#          platforms/android-23 and build-tools (aapt, zipalign, apksigner, d8)
# Env: DD_KEYSTORE (path to .jks, kept OUTSIDE the repo), DD_KS_PASS, DD_KEY_ALIAS (no DD_KEYSTORE: unsigned APK only)
#      optional: ANDROID_HOME, ANDROID_JAR, BUILD_TOOLS (folder with aapt …), PYTHON
set -euo pipefail
cd "$(dirname "$0")"
ROOT=..
SDK=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
if [ -n "$SDK" ]; then SDK=$(cd "$SDK" && pwd); fi
# build tools: from the SDK (newest version) if there is one, otherwise from PATH
if [ -z "${BUILD_TOOLS:-}" ] && [ -n "$SDK" ] && [ -d "$SDK/build-tools" ]; then
  BUILD_TOOLS="$SDK/build-tools/$(ls "$SDK/build-tools" | sort -V | tail -1)"; fi
[ -n "${BUILD_TOOLS:-}" ] && export PATH="$BUILD_TOOLS:$PATH"
[ -n "${JAVA_HOME:-}" ] && export PATH="$(cd "$JAVA_HOME" && pwd)/bin:$PATH"
if [ -z "${ANDROID_JAR:-}" ]; then
  if [ -n "$SDK" ] && [ -f "$SDK/platforms/android-23/android.jar" ]; then ANDROID_JAR="$SDK/platforms/android-23/android.jar"
  else ANDROID_JAR=/usr/lib/android-sdk/platforms/android-23/android.jar; fi; fi
# Windows tools are .exe/.bat files
tool(){ for n in "$1" "$1.exe" "$1.bat"; do command -v "$n" >/dev/null 2>&1 && { echo "$n"; return; }; done; echo "missing tool: $1" >&2; return 1; }
AAPT=$(tool aapt); ZIPALIGN=$(tool zipalign); APKSIGNER=$(tool apksigner)
# Python: the project's .venv if there is one (Windows), otherwise python3
if [ -z "${PYTHON:-}" ]; then
  if [ -x "$ROOT/../.venv/Scripts/python.exe" ]; then PYTHON="$ROOT/../.venv/Scripts/python.exe"; else PYTHON=python3; fi; fi
# The offline voices are prepared locally (tools/prepare_voices.py), never fetched at runtime. DD_VOICES=0: an app without them.
VOICE="$ROOT/build/offline"
PACK="$VOICE/pack-small"
EXTRA=(); CP=(); LIBS=(); OUT=build   # android/build/aligned.apk is what ../sign-apk.ps1 signs
if [ "${DD_VOICES:-auto}" != 0 ] && [ -f "$PACK/ready" ]; then
  EXTRA=(voices/PiperSpeech.java)
  LIBS=("$VOICE/classes.jar" "$VOICE/kotlin.jar")
  SEP=:
  case "$OSTYPE" in msys*|cygwin*) SEP=';' ;; esac
  CP=(-classpath "$VOICE/classes.jar$SEP$VOICE/kotlin.jar")
elif [ "${DD_VOICES:-auto}" != 0 ]; then
  echo "No offline voices in $PACK: run tools/prepare_voices.py, or set DD_VOICES=0 for an app without them" >&2; exit 1
fi
rm -rf "$OUT"; mkdir -p "$OUT"/{gen,classes,assets/licences}
cp "$ROOT/LICENSE" "$OUT/assets/licences/GPL-3.0.txt"   # the app's own licence, and eSpeak NG's
if [ "${#LIBS[@]}" -gt 0 ]; then cp -r "$PACK/assets/speech" "$OUT/assets/"; cp voices/NOTICE.txt voices/licences/*.txt "$OUT/assets/licences/"; fi
node "$ROOT/tools/build.ts"   # needs Node 22+ and "npm ci" in the repo root
cp "$ROOT/build/index.html" "$OUT/assets/index.html"
cp -r "$ROOT/docs/app/dict" "$OUT/assets/dict"   # offline dictionary (tools/build_dict.py)
cp "$ROOT/web/assets/fonts/OFL.txt" "$OUT/assets/font-licence-OFL.txt"   # licence of the embedded font
# version from release.json
CODE=$("$PYTHON" -c "import json;print(json.load(open('$ROOT/release.json', encoding='utf-8'))['apk']['code'])" | tr -d '\r')
NAME=$("$PYTHON" -c "import json;print(json.load(open('$ROOT/release.json', encoding='utf-8'))['apk']['name'])" | tr -d '\r')
sed -e "s/android:versionCode=\"[0-9]*\"/android:versionCode=\"$CODE\"/" -e "s/android:versionName=\"[^\"]*\"/android:versionName=\"$NAME\"/" AndroidManifest.xml > "$OUT/AndroidManifest.xml"
"$AAPT" package -f -m -M "$OUT/AndroidManifest.xml" -S res -A "$OUT/assets" -I "$ANDROID_JAR" -J "$OUT/gen" -F "$OUT/unsigned.apk"
javac -encoding UTF-8 -source 8 -target 8 -nowarn -Xlint:-options -bootclasspath "$ANDROID_JAR" "${CP[@]}" -d "$OUT/classes" "${EXTRA[@]}" $(find src "$OUT/gen" -name '*.java')
[ -f "$OUT/classes/com/abrar/deutschdaily/MainActivity.class" ] || { echo "javac failed"; exit 1; }
# Java bytecode → Android (classes.dex): dalvik-exchange on Ubuntu, d8 in the Android SDK
if [ "${#LIBS[@]}" -eq 0 ] && command -v dalvik-exchange >/dev/null 2>&1; then
  dalvik-exchange --dex --min-sdk-version=21 --output="$OUT/classes.dex" "$OUT/classes"
else
  # Windows d8.bat fails when the SDK directory contains spaces.
  if [ -f "${BUILD_TOOLS:-}/lib/d8.jar" ]; then
    D8=(java -cp "$BUILD_TOOLS/lib/d8.jar" com.android.tools.r8.D8)
    [ "${#LIBS[@]}" -gt 0 ] && D8=(java -cp "$BUILD_TOOLS/lib/d8.jar" com.android.tools.r8.R8 --release --no-minification --pg-conf voices/keep.pro)
  else
    D8=("$(tool d8)")
  fi
  "${D8[@]}" --min-api 21 --lib "$ANDROID_JAR" --output "$OUT" "${LIBS[@]}" $(find "$OUT/classes" -name '*.class'); fi
[ -f "$OUT/classes.dex" ] || { echo "dex step failed"; exit 1; }
(cd "$OUT" && "$AAPT" add -f unsigned.apk classes.dex >/dev/null)
if [ "${#LIBS[@]}" -gt 0 ]; then "$PYTHON" voices/pack_libs.py "$PACK" "$OUT/unsigned.apk"; fi
"$ZIPALIGN" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
# without DD_KEYSTORE: stop here with an unsigned APK (the owner signs it with ../sign-apk.ps1, outside the repo)
if [ -z "${DD_KEYSTORE:-}" ]; then echo "Not signed: $OUT/aligned.apk  (versionCode $CODE, $NAME)"; exit 0; fi
"$APKSIGNER" sign --ks "$DD_KEYSTORE" --ks-pass env:DD_KS_PASS --ks-key-alias "${DD_KEY_ALIAS:-deutschdaily}" --out "$OUT/DeutschDaily.apk" "$OUT/aligned.apk"
"$APKSIGNER" verify --print-certs "$OUT/DeutschDaily.apk" | head -3
echo "APK: android/$OUT/DeutschDaily.apk  (versionCode $CODE, $NAME)"
