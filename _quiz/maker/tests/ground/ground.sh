#!/bin/bash
# Lays out on a computer of GitHub's what the tests expect: the pages on 8540, the service on 8541, stand-ins for the mailer and the video service, and a password and an owner's key of its own.
# ground.sh MAKER [OLD]: MAKER is the folder to test, OLD the one that is live. They are copied to /home/claude/w4/g/maker and /home/claude/w4/old
set -e; M=$(cd "$1" && pwd); G=/home/claude/w4/g; H=$(cd "$(dirname "$0")" && pwd)
sudo mkdir -p /home/claude; sudo chown -R "$(id -u)" /home/claude; mkdir -p $G /home/claude/wm; cp -R "$M" $G/maker; [ -z "$2" ] || cp -R "$2" /home/claude/w4/old; cp "$H/kit.py" $G/kit.py; touch /home/claude/mails.jsonl
echo '{"password":"try-it-out","owner":"try-owner-try-owner","salt":"00112233445566778899aabbccddeeff"}' > /home/claude/maker-secrets.json; for d in $G/maker ${2:+/home/claude/w4/old}; do node "$H/own.mjs" "$d/worker/worker.js"; done
(cd /home/claude/wm && npm init -y >/dev/null && npm install --silent --no-fund --no-audit wrangler@4.171.1 playwright@1.63.0 >/dev/null) &
(python3 -m pip install --quiet --break-system-packages playwright==1.63.0 aiortc aiohttp pillow numpy opencv-python-headless 2>&1 | tail -2; python3 -m playwright install --with-deps chromium >/dev/null 2>&1) & wait
mkdir -p $G/wm; cd $G/wm; ln -sfn $G/maker/worker/worker.js worker.js; ln -sfn /home/claude/wm/node_modules node_modules; cp $G/maker/worker/wrangler.toml .; echo '{"name":"wm"}' > package.json
printf 'REALTIME_APP_ID=test\nREALTIME_APP_SECRET=test\nREALTIME_BASE=http://localhost:8792\nMAILER_URL=http://localhost:8791\nMAILER_KEY=testkey\n' > .dev.vars
cd $G; DEV_API=8541 python3 maker/build.py --dev $G/out | tail -1; (cd maker && QUIZ_WAIT=20000 python3 build.py --new move/pages | tail -1)
up(){ setsid "$@" </dev/null & }
up python3 maker/tests/ground/mail.py >mail.log 2>&1; up python3 maker/tests/video.py 8792 >video.log 2>&1; (cd out; setsid python3 -m http.server 8540 >../pages.log 2>&1 </dev/null &); (cd wm; setsid node_modules/.bin/wrangler dev --port 8541 --local >../wm.log 2>&1 </dev/null &)
for i in $(seq 60); do curl -s -o /dev/null http://localhost:8541/ && { echo ready; exit 0; }; sleep 1; done; tail -20 wm.log; exit 1
