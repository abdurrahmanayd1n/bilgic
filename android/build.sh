#!/bin/bash
# Gradle'siz derleme: aapt2 + javac + d8 + apksigner.
#   build.sh       -> out/bilgic.apk (GitHub, kendini gunceller)
#   build.sh play  -> out/bilgic.aab (Google Play, guncelleyicisiz) ve denemek icin out/bilgic-play.apks
set -e
# com.bilgic.app Play'de baskasinin. Ilk yuklemeden sonra bu kimlik degistirilemez.
PLAY_PAKET=io.github.abdurrahmanayd1n.bilgic
cd "$(dirname "$0")"
node ../test.js & t1=$!; node ../sunucu/test.js & t2=$!; wait $t1; wait $t2
SDK="$LOCALAPPDATA/Android/Sdk"
BT="$SDK/build-tools/36.1.0"
JAR="$SDK/platforms/android-35/android.jar"
rm -rf out && mkdir -p out/compiled out/gen out/classes
cp AndroidManifest.xml out/; KAYNAK=src; EK=()
if [ "$1" = play ]; then
  sed -i '/REQUEST_INSTALL_PACKAGES\|Guncelleyici/d' out/AndroidManifest.xml
  cp -r src play out/; rm out/src/com/bilgic/app/Guncelleyici.java; KAYNAK="out/src out/play"
  EK=(--proto-format --rename-manifest-package "$PLAY_PAKET")
fi
"$BT/aapt2.exe" compile --dir res -o out/compiled
"$BT/aapt2.exe" link -I "$JAR" --manifest out/AndroidManifest.xml --min-sdk-version 26 --target-sdk-version 36 "${EK[@]}" \
  -A ../web --java out/gen -o out/base.apk out/compiled/*.flat
javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -bootclasspath "$JAR;$BT/core-lambda-stubs.jar" -d out/classes \
  $(find $KAYNAK out/gen -name '*.java')
"$BT/d8.bat" --lib "$JAR" --lib "$BT/core-lambda-stubs.jar" --min-api 26 --output out $(find out/classes -name '*.class')
if [ "$1" != play ]; then
(cd out && "$BT/aapt.exe" add base.apk classes.dex)
"$BT/zipalign.exe" -f -p 4 out/base.apk out/aligned.apk
fi
KS="$HOME/.android/bilgic.jks"
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias k \
  -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Bilgic"
if [ "$1" = play ]; then
  # bundletool ve kitapliklari Gradle onbelleginden; yoksa bundletool-all.jar indirip BUNDLETOOL ile goster
  if [ -z "$BUNDLETOOL" ]; then
    G="$HOME/.gradle/caches/modules-2/files-2.1"
    for k in com.android.tools.build/bundletool com.android.tools.build/aapt2-proto com.google.guava com.google.protobuf com.google.auto.value com.google.dagger javax.inject com.google.code.gson org.bitbucket.b_c org.slf4j; do
      while read -r j; do BUNDLETOOL="$BUNDLETOOL;$(cygpath -w "$j")"; done < <(find "$G/$k" -name '*.jar' ! -name '*sources*' | sort -r)
    done
  fi
  bt() { java -cp "$BUNDLETOOL" com.android.tools.build.bundletool.BundleToolMain "$@"; }
  mkdir -p out/base && (cd out/base && jar xf ../base.apk && mkdir -p manifest dex && mv AndroidManifest.xml manifest/ && cp ../classes.dex dex/ && jar cMf ../base.zip .)
  bt build-bundle --modules=out/base.zip --output=out/bilgic.aab
  jarsigner -keystore "$KS" -storepass android -keypass android out/bilgic.aab k > /dev/null
  bt validate --bundle=out/bilgic.aab > /dev/null
  bt build-apks --bundle=out/bilgic.aab --output=out/bilgic-play.apks --mode=universal --aapt2="$BT/aapt2.exe" --ks="$KS" --ks-pass=pass:android --ks-key-alias=k
  echo BUILD_OK; exit
fi
"$BT/apksigner.bat" sign --ks "$KS" --ks-pass pass:android --out out/bilgic.apk out/aligned.apk
"$BT/apksigner.bat" verify out/bilgic.apk && echo BUILD_OK
