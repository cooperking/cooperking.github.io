#!/usr/bin/env bash
# Builds the Griffquiz Fire TV app, or with WHAT=test the test app (test/, over the same sources), with the Android SDK's own tools (no Gradle): aapt2 for the manifest and pictures, javac + d8
# for the code, apksigner to sign it. One set of libraries, for the film player (ExoPlayer): libs.txt, fetched and checked here.
# Run from this folder on a machine with ANDROID_HOME set (GitHub's runners have it). Needs VERSION_CODE, and KEYSTORE (a
# PKCS#12 file, alias quiz; see make_key.py) with KS_PASS; without a keystore the APK is signed with a throwaway key,
# which won't install over one signed with the real key.
set -euo pipefail
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
# released versions only (the runners also carry previews, like android-37.2-beta3)
BT="$(ls -d "$SDK"/build-tools/* | grep -E '/[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -1)"
PLATFORM="$(ls -d "$SDK"/platforms/android-* | grep -E '/android-[0-9]+$' | sort -V | tail -1)"
JAR="$PLATFORM/android.jar"
TARGET="$(basename "$PLATFORM" | sed 's/android-//')"
if [ "$TARGET" -gt 34 ]; then TARGET=34; fi   # Fire OS is Android 11 at most
VERSION_CODE="${VERSION_CODE:-1}"
# WHAT: the app's own manifest and sources, or the test app's with them, under a name of its own so that both can be installed
WHAT="${WHAT:-app}"
if [ "$WHAT" = test ]; then MANIFEST=test/AndroidManifest.xml; SOURCES="src test/src"; OWN="--rename-manifest-package io.github.cooperking.quiz.test"; APK=quiz-test.apk
else MANIFEST=AndroidManifest.xml; SOURCES=src; OWN=""; APK=quiz-tv.apk; fi
echo "$WHAT, build-tools $(basename "$BT"), platform $(basename "$PLATFORM"), target $TARGET, version $VERSION_CODE" | tee /dev/stderr > /tmp/quiz-info.txt
rm -rf build && mkdir -p build/gen build/classes build/dex && mv /tmp/quiz-info.txt build/info.txt

# the film player's libraries (libs.txt): each fetched once into libs/, checked against its SHA-256, an .aar's code taken out of it
mkdir -p libs build/jars
grep -v '^#' libs.txt | while read -r url sum; do
  [ -n "$url" ] || continue
  f="libs/$(basename "$url")"
  if [ ! -f "$f" ] || [ "$(sha256sum "$f" | cut -c1-64)" != "$sum" ]; then
    for i in 1 2 3 4; do curl -fsSL -o "$f.part" "$url" && break; sleep $((i * 3)); done
    mv "$f.part" "$f"
  fi
  [ "$(sha256sum "$f" | cut -c1-64)" = "$sum" ] || { echo "$f: not the file expected (SHA-256)"; exit 1; }
  case "$f" in
    *.aar) unzip -p "$f" classes.jar > "build/jars/$(basename "$f" .aar).jar" ;;
    *) cp "$f" build/jars/ ;;
  esac
done
LIBS="$(ls build/jars/*.jar | tr '\n' ':')"

"$BT/aapt2" compile --dir res -o build/res.zip
OVER=""
if [ "$WHAT" = test ]; then "$BT/aapt2" compile --dir test/res -o build/res-test.zip; OVER="-R build/res-test.zip"; fi
"$BT/aapt2" link -o build/base.apk -I "$JAR" --manifest "$MANIFEST" $OWN build/res.zip $OVER \
  --min-sdk-version 22 --target-sdk-version "$TARGET" \
  --version-code "$VERSION_CODE" --version-name "1.$VERSION_CODE" --java build/gen

javac -source 8 -target 8 -bootclasspath "$JAR" -classpath "$JAR:$LIBS" -Xlint:-options -d build/classes \
  $(find $SOURCES build/gen -name '*.java')
# (the libraries' code too: in more than one .dex file if it outgrows one, which Android 5 and later load by themselves)
"$BT/d8" --min-api 22 --release --lib "$JAR" --output build/dex $(find build/classes -name '*.class') build/jars/*.jar

cp build/base.apk build/unsigned.apk
(cd build/dex && zip -q -u ../unsigned.apk classes*.dex)
"$BT/zipalign" -p -f 4 build/unsigned.apk build/aligned.apk

if [ -z "${KEYSTORE:-}" ]; then
  echo "no keystore: signing with a throwaway key"
  KEYSTORE=build/throwaway.p12; export KS_PASS=throwaway
  keytool -genkeypair -storetype PKCS12 -keystore "$KEYSTORE" -storepass "$KS_PASS" -keypass "$KS_PASS" -alias quiz \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Quizzes" >/dev/null
fi
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-type PKCS12 --ks-pass env:KS_PASS --ks-key-alias quiz --out "build/$APK" build/aligned.apk
"$BT/apksigner" verify --print-certs "build/$APK" > build/verify.txt && head -3 build/verify.txt
"$BT/aapt2" dump badging "build/$APK" > build/badging.txt; grep -E "^package|sdkVersion|targetSdk|leanback|application-label:|banner|launchable" build/badging.txt || true
ls -l "build/$APK"
