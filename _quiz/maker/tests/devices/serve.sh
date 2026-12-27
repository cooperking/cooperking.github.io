#!/bin/bash
# Runs a copy of the pages and the service on this machine, for a phone or a television to open: pages on 8540, service on 8541, the stand-in for the video service on 8792.
# serve.sh FOLDER: FOLDER is made. The password for making quizzes is "try-it-out" there, and the camera is a drawing where a device has none
set -e; H=$(cd "$(dirname "$0")/../.." && pwd); D=$1; rm -rf "$D"; mkdir -p "$D"; cp -R "$H" "$D/maker"; cd "$D"
DEV_API=8541 python3 maker/build.py --dev "$D/out" >/dev/null
node "$H/tests/devices/copy.mjs" "$D"
python3 -m pip --version >/dev/null 2>&1 && (python3 -m venv py && py/bin/pip install --quiet aiortc aiohttp) >pip.log 2>&1 || echo "no stand-in for video"
[ -x py/bin/python ] && (py/bin/python maker/tests/video.py 8792 >video.log 2>&1 </dev/null &)
(cd out && python3 -m http.server 8540 >"$D/pages.log" 2>&1 </dev/null &)
(cd maker/worker && npx --yes wrangler@4.171.1 dev --port 8541 --local >"$D/service.log" 2>&1 </dev/null &)
for i in $(seq 90); do curl -s -o /dev/null http://localhost:8541/ && curl -s -o /dev/null http://localhost:8540/ && { echo ready; exit 0; }; sleep 1; done
tail -20 service.log; echo "the service didn't start"; exit 1
