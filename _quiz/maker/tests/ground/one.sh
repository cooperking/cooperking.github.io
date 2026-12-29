#!/bin/bash
# Runs one test on that ground. one.sh "own.py", "tv.py 960x540", "proof going back": a part of the long proof, from what is live to this
# "own.py 1/2": every other part of it, and "own.py 2/2" the rest. "still own.py": with little movement on every page (tests/engine.py)
# "at 2027-03-29 own.py": with the whole computer at that date, the time of day as it is
# ENGINE=webkit: in Safari's engine (tests/engine.py). A test that can do nothing there is left out: it says "LEFT OUT", and that is neither a pass nor a fault
T=$1; case "$T" in at\ 20[0-9][0-9]-*) D=${T#at }; T=${D#* }; D=${D%% *}; [ -n "$GITHUB_ACTIONS" ] || { echo "only on a computer of GitHub's: it moves the clock of the whole machine"; exit 1; }
  sudo timedatectl set-ntp false 2>/dev/null || true; sudo date -s "$D $(date +%T)" >/dev/null && [ "$(date +%F)" = "$D" ] || { echo "the clock can't be moved"; exit 1; }; echo "This computer says that it is $(date)";; esac
R=/home/claude; case "$T" in still\ *) export QUIZ_STILL=1; T=${T#still };; esac; case "$T" in *\ [1-9]/[1-9]) export QUIZ_SHARE=${T##* }; T=${T% *};; esac; [ "$(uname)" = Linux ] || R=$HOME/claude; export HAVE_SLOT=1 QUIZ_KIT=$R/w4/g QUIZ_API=http://localhost:8541 PYTHONUNBUFFERED=1; [ ! -d $R/w4/old ] || export QUIZ_OLD=$R/w4/old/worker/worker.js; cd $R/w4/g/maker
out(){ echo "LEFT OUT: $T"; [ -z "$GITHUB_STEP_SUMMARY" ] || echo "Left out: $T" >> "$GITHUB_STEP_SUMMARY"; exit 0; }
case "$T" in
  proof*) [ "$ENGINE" != webkit ] || { echo "not in WebKit: the long proof, which puts a phone to sleep by what only Chromium has"; out; }; P=${T#proof}; python3 tests/changeover.py $R/w4/old $R/w4/g/maker "${P# }";;
  # Its service has a clock that can be moved: check.py makes one for it, with pages and a mailbox of its own
  signin.py) S=$(mktemp); QUIZ_SAID=$S python3 team/check.py --one . signin.py 900 && python3 -c 'import json,sys;o=json.load(open(sys.argv[1]));print(o["said"]);sys.exit(o["code"])' $S;;
  *.py|*.py\ *) f=${T%% *}; a=${T#"$f"}; python3 tests/$f $a;;
  *) f=${T%% *}; a=${T#"$f"}; node tests/$f $a;;
esac
c=$?; echo; echo "THE TEST ENDED WITH $c"; [ $c != 77 ] || out; exit $c
