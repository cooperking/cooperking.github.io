#!/bin/bash
# Lays out on a computer of GitHub's what the tests expect: the pages on 8540, the service on 8541, stand-ins for the mailer and the video service, and a password and an owner's key of its own.
# ground.sh MAKER [OLD]: MAKER is the folder to test, OLD the one that is live. They are copied to w4/g/maker and w4/old in /home/claude, or on a Mac, which has no such place, in the user's own folder, and the copies say so
# ENGINE=webkit puts Safari's engine beside Chromium
LETTERS="archivo baloo-2 bitter chango gabarito grenze-gotisch righteous unbounded"
set -e; M=$(cd "$1" && pwd); H=$(cd "$(dirname "$0")" && pwd); R=/home/claude; [ "$(uname)" = Linux ] || R=$HOME/claude; G=$R/w4/g
if [ "$(uname)" = Linux ]; then sudo mkdir -p $R; sudo chown -R "$(id -u)" $R; fi
# The browsers, and what they need of the computer. Either can stand still for good, so there are three tries for each, of four minutes for the browsers and two and a half for what they need, where the computer can count them.
# What they need is put in by root, so that a try that stands still can be stopped with all that it has begun. Safari's engine doesn't start without it, and then there is no test
needs(){ local i t=; [ "$(uname)" = Linux ] || return 0; t="timeout -k 10 ${NEEDS_WAIT:-150}"
 for i in 1 2 3; do sudo env PYTHONPATH="$(python3 -m site --user-site)" $t "$(command -v python3)" -m playwright install-deps "$@" >/dev/null 2>&1 && return 0; echo "what the browsers need didn't come, try $i"; sudo $t dpkg --configure -a >/dev/null 2>&1 || :; done
 [ "$ENGINE" != webkit ] || touch $G/without; }
browsers(){ local b="chromium $([ "$ENGINE" != webkit ] || echo webkit)" i t=$(command -v timeout >/dev/null && echo timeout -k 10 240); needs $b
 for i in 1 2 3; do $t python3 -m playwright install $b >/dev/null 2>&1 && return 0; echo "the browsers didn't come, try $i"; done; }
mkdir -p $G $R/wm $R/w/d; cp -R "$M" $G/maker; [ -z "$2" ] || cp -R "$2" $R/w4/old; cp "$H/kit.py" $G/kit.py; touch $R/mails.jsonl
if [ $R != /home/claude ]; then grep -rl /home/claude $G/kit.py $G/maker/tests $([ -z "$2" ] || echo $R/w4/old/tests) | while read -r f; do sed -i.bak "s#/home/claude#$R#g" "$f"; rm "$f.bak"; done; H=$G/maker/tests/ground; fi
echo '{"password":"try-it-out","owner":"try-owner-try-owner","salt":"00112233445566778899aabbccddeeff"}' > $R/maker-secrets.json; for d in $G/maker ${2:+$R/w4/old}; do node "$H/own.mjs" "$d/worker/worker.js"; done
(cd $R/wm && npm init -y >/dev/null && npm install --silent --no-fund --no-audit wrangler@4.171.1 playwright@1.63.0 >/dev/null
 # The letters that the pages fetch from elsewhere, where font() in kit-all.py looks for them
 mkdir -p $R/w/letters && cd $R/w/letters && npm init -y >/dev/null && npm install --silent --no-fund --no-audit $(for f in $LETTERS; do echo @fontsource/$f@5.3.1; done) >/dev/null && ln -sfn $R/w/letters/node_modules/@fontsource $R/w/d/fonts) &
(python3 -m pip install --quiet --break-system-packages playwright==1.63.0 aiortc aiohttp pillow numpy opencv-python-headless 2>&1 | tail -2; browsers) & wait
[ ! -f $G/without ] || { echo "Safari's engine can't start on this computer, as what it needs didn't come. That says nothing about the test"; exit 1; }
mkdir -p $G/wm; cd $G/wm; ln -sfn $G/maker/worker/worker.js worker.js; ln -sfn $R/wm/node_modules node_modules; cp $G/maker/worker/wrangler.toml .; echo '{"name":"wm"}' > package.json
printf 'REALTIME_APP_ID=test\nREALTIME_APP_SECRET=test\nREALTIME_BASE=http://localhost:8792\nMAILER_URL=http://localhost:8791\nMAILER_KEY=testkey\n' > .dev.vars
cd $G; DEV_API=8541 python3 maker/build.py --dev $G/out | tail -1; (cd maker && QUIZ_WAIT=20000 python3 build.py --new move/pages | tail -1)
S=$(command -v setsid || command -v nohup); up(){ $S "$@" </dev/null & }
up python3 maker/tests/ground/mail.py >mail.log 2>&1; up python3 maker/tests/video.py 8792 >video.log 2>&1; (cd out; $S python3 -m http.server 8540 >../pages.log 2>&1 </dev/null &); (cd wm; $S node_modules/.bin/wrangler dev $([ ! -f ../maker/tests/posted.js ] || echo ../maker/tests/posted.js --config wrangler.toml) --port 8541 --local >../wm.log 2>&1 </dev/null &)
for i in $(seq 60); do curl -s -o /dev/null http://localhost:8541/ && { echo ready; exit 0; }; sleep 1; done; tail -20 wm.log; exit 1
