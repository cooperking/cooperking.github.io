#!/usr/bin/env bash
# The app (quizzes/tv.apk) in a TV emulator, worked with remote keys, with a screenshot after each step in check/ (see quiz-tv-check.yml)
set -uo pipefail
cd "$(dirname "$0")"
OUT=check; rm -rf "$OUT"; mkdir -p "$OUT"
n=0
shot() { n=$((n + 1)); adb exec-out screencap -p > "$(printf '%s/%02d-%s.png' "$OUT" "$n" "$1")"; }
key() { adb shell input keyevent "$@"; sleep 1.5; }
adb shell pm disable-user --user 0 com.android.vending > "$OUT/device.txt" 2>&1
sleep 45; adb logcat -c
adb install -r ../../quizzes/tv.apk >> "$OUT/device.txt" 2>&1
adb shell am start -W -n io.github.cooperking.quiz/.MainActivity >> "$OUT/device.txt" 2>&1
sleep 20; shot front
key KEYCODE_DPAD_CENTER; sleep 2; shot ok-brings-the-keyboard
adb shell input text zzzzz; sleep 5; shot no-such-quiz
key KEYCODE_BACK; key KEYCODE_MENU; shot menu
key KEYCODE_BACK; key KEYCODE_BACK; sleep 2; shot closed
adb shell cmd package resolve-activity --brief -c android.intent.category.LEANBACK_LAUNCHER io.github.cooperking.quiz >> "$OUT/device.txt" 2>&1
adb logcat -d -v time | grep -E "QUIZTV|cooperking.quiz|FATAL|AndroidRuntime" | tail -60 > "$OUT/log.txt"
exit 0
