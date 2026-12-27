#!/bin/bash
# On a computer of GitHub's: starts a copy, a phone or a television, and works it. run.sh iphone|android FOLDER
K=$1; O=$2; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$O"; T0=$(date +%s); at(){ echo "$(( $(date +%s)-T0 )) s: $1" | tee -a "$O/steps.txt"; }
if [ "$K" = iphone ]; then
  export UDID=${UDID:-$(xcrun simctl list devices available -j | python3 -c "
import json,sys,re
d=json.load(sys.stdin)['devices'];l=[(tuple(map(int,re.findall(r'\d+',k.split('iOS')[-1]))),v['name'],v['udid']) for k,x in d.items() if 'iOS' in k and k.split('iOS')[-1].strip(' -').startswith('${IOS:-}') for v in x if re.fullmatch(r'iPhone 1\d( Pro)?',v['name'])]
print(sorted(l)[-1][2])")}
  defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false; xcrun simctl boot "$UDID" &
fi
bash "$H/serve.sh" "$RUNNER_TEMP/copy" || { cp "$RUNNER_TEMP"/copy/*.log "$O"; exit 1; }
at "the copy runs"; npm install --silent --no-fund --no-audit -g appium@3 >/dev/null
if [ "$K" = iphone ]; then
  at "Appium is in place"; appium driver install xcuitest >/dev/null 2>&1
  W=$RUNNER_TEMP/wda; mkdir -p "$W"; A=$(uname -m); curl -sL -o "$W/w.zip" "https://github.com/appium/WebDriverAgent/releases/latest/download/WebDriverAgentRunner-Build-Sim-$A.zip" && unzip -q "$W/w.zip" -d "$W"; export WDA=$(find "$W" -maxdepth 3 -name '*.app' | head -1); echo "the helper: ${WDA:-is built here}"
  at "the helper is here"; xcrun simctl bootstatus "$UDID" -b >/dev/null; at "the iPhone has started";
  xcrun simctl list devices booted | tee "$O/device.txt"; xcrun simctl privacy "$UDID" grant all com.apple.mobilesafari 2>/dev/null
else
  appium driver install uiautomator2 >/dev/null 2>&1; for p in 8540 8541 8792; do adb reverse tcp:$p tcp:$p; done
  (adb shell getprop ro.product.model; adb shell getprop ro.build.version.release; adb shell dumpsys package com.android.chrome | grep versionName | head -1) | tee "$O/device.txt"
fi
(appium --log-level info --allow-insecure '*:chromedriver_autodownload' >"$O/appium.log" 2>&1 </dev/null &); for i in $(seq 300); do curl -s http://127.0.0.1:4723/status >/dev/null && break; sleep 1; done
at "Appium answers"; node "$H/play.mjs" "$K" "$O"; R=$?; at "played"
tail -c 200000 "$O/appium.log" > "$O/a" && mv "$O/a" "$O/appium.log"; tail -c 60000 "$RUNNER_TEMP/copy/service.log" > "$O/service.log"
for f in "$O"/*.png; do if command -v sips >/dev/null; then sips -Z 1100 -s format jpeg "$f" --out "${f%.png}.jpg" >/dev/null; else convert "$f" -resize 'x1100>' -quality 82 "${f%.png}.jpg"; fi && rm "$f"; done
pkill -f "http.server 8540"; pkill -f appium; pkill -f wrangler; pkill -f workerd; pkill -f video.py
exit $R
