#!/usr/bin/env bash
# Recorre GeoReporte en el emulador y guarda capturas y vídeo.
set -x
R=resultados; APP=cl.ipss.georeporte
foto() { sleep "${2:-2}"; adb exec-out screencap -p > "$R/$1.png"; }
# El cambio de idioma reinicia la interfaz de Android: se espera a que termine.
sleep 60
until [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ] && adb shell pm path android > /dev/null; do sleep 3; done
adb install -r $R/GeoReporte.apk
adb emu geo fix -70.6452 -33.4591
adb shell screenrecord --time-limit 170 /sdcard/demo.mp4 &
adb shell am start -n $APP/.MainActivity
foto 01_inicio 15
npm install --no-save --prefix /tmp/pw playwright-core > /dev/null
NODE_PATH=/tmp/pw/node_modules node .github/scripts/emulador.cjs 2>&1 | tee $R/recorrido.log
adb shell pkill -INT screenrecord; sleep 4
adb pull /sdcard/demo.mp4 $R/demo.mp4
adb logcat -d | grep -iE 'capacitor|chromium|AndroidRuntime' | tail -300 > $R/logcat.txt
exit 0
