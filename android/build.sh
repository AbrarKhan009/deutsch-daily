#!/usr/bin/env bash
# Build the Deutsch Daily APK without Gradle.
# Needs: aapt zipalign apksigner dalvik-exchange android-sdk-platform-23 (Ubuntu packages)
# Env: DD_KEYSTORE (path to .jks, kept OUTSIDE the repo), DD_KS_PASS, DD_KEY_ALIAS
set -euo pipefail
cd "$(dirname "$0")"
ROOT=..
ANDROID_JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
OUT=build; rm -rf "$OUT"; mkdir -p "$OUT"/{gen,classes,assets}
python3 "$ROOT/scripts/build_web.py"
cp "$ROOT/build/index.html" "$OUT/assets/index.html"
cp -r assets/dict "$OUT/assets/dict"   # offline dictionary (scripts/dict/build_dict.py)
# version from release.json
CODE=$(python3 -c "import json;print(json.load(open('$ROOT/release.json'))['apk']['code'])")
NAME=$(python3 -c "import json;print(json.load(open('$ROOT/release.json'))['apk']['name'])")
sed -e "s/android:versionCode=\"[0-9]*\"/android:versionCode=\"$CODE\"/" -e "s/android:versionName=\"[^\"]*\"/android:versionName=\"$NAME\"/" AndroidManifest.xml > "$OUT/AndroidManifest.xml"
aapt package -f -m -M "$OUT/AndroidManifest.xml" -S res -A "$OUT/assets" -I "$ANDROID_JAR" -J "$OUT/gen" -F "$OUT/unsigned.apk"
javac -source 8 -target 8 -nowarn -Xlint:-options -bootclasspath "$ANDROID_JAR" -d "$OUT/classes" $(find src "$OUT/gen" -name '*.java') 2>&1 | grep -v "Picked up" || true
[ -f "$OUT/classes/com/abrar/deutschdaily/MainActivity.class" ] || { echo "javac failed"; exit 1; }
dalvik-exchange --dex --min-sdk-version=21 --output="$OUT/classes.dex" "$OUT/classes"
(cd "$OUT" && aapt add -f unsigned.apk classes.dex >/dev/null)
zipalign -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
apksigner sign --ks "$DD_KEYSTORE" --ks-pass "pass:$DD_KS_PASS" --ks-key-alias "${DD_KEY_ALIAS:-deutschdaily}" --out "$OUT/DeutschDaily.apk" "$OUT/aligned.apk"
apksigner verify --print-certs "$OUT/DeutschDaily.apk" | head -3
echo "APK: android/$OUT/DeutschDaily.apk  (versionCode $CODE, $NAME)"
