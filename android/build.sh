#!/bin/bash
# Costruisce Gessetto.apk senza Android Studio ne' Gradle.
# Serve (Ubuntu/Debian): sudo apt install android-sdk android-sdk-platform-23 dalvik-exchange imagemagick zip openjdk-17-jdk
# Firma: GESSETTO_KEYSTORE (file .keystore) e GESSETTO_KEYSTORE_PASS (password).
# Usa sempre la STESSA chiave, altrimenti la lavagna non accetta l'aggiornamento sopra la versione installata.
set -euo pipefail
cd "$(dirname "$0")"

VERSION_NAME="${VERSION_NAME:-1.1.0}"
VERSION_CODE="${VERSION_CODE:-2}"
SDK="${ANDROID_SDK:-/usr/lib/android-sdk}"
JAR="$SDK/platforms/android-23/android.jar"
KS="${GESSETTO_KEYSTORE:-gessetto.keystore}"
: "${GESSETTO_KEYSTORE_PASS:?imposta GESSETTO_KEYSTORE_PASS con la password della chiave}"

rm -rf build assets res/mipmap-*
mkdir -p build/gen build/classes assets

# la lavagna: lo stesso index.html del sito
cp ../index.html ../icon-192.png ../icon-512.png assets/

# icone per il menu delle app
for d in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
  mkdir -p "res/mipmap-${d%%:*}"
  convert ../icon-512.png -resize "${d##*:}x${d##*:}" "res/mipmap-${d%%:*}/ic_launcher.png"
done

aapt2 compile --dir res -o build/res.zip
aapt2 link -I "$JAR" --manifest AndroidManifest.xml \
  --min-sdk-version 21 --target-sdk-version 34 \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  -A assets --java build/gen -o build/unsigned.apk build/res.zip

javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$JAR" -d build/classes \
  $(find src build/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=21 --output=build/classes.dex build/classes
(cd build && zip -q -j unsigned.apk classes.dex)

zipalign -f -p 4 build/unsigned.apk build/aligned.apk
OUT="build/Gessetto-${VERSION_NAME}-android.apk"
apksigner sign --ks "$KS" --ks-pass env:GESSETTO_KEYSTORE_PASS --out "$OUT" build/aligned.apk
apksigner verify --print-certs "$OUT" | head -2
echo "Pronto: android/$OUT"
