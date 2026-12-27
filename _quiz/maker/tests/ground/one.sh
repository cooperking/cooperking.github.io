#!/bin/bash
# Runs one test on that ground. one.sh "own.py", "tv.py 960x540", "proof going back": a part of the long proof, from what is live to this
# ENGINE=webkit: in Safari's engine (tests/engine.py). A test that can do nothing there is left out: it says "LEFT OUT", and that is neither a pass nor a fault
T=$1; R=/home/claude; [ "$(uname)" = Linux ] || R=$HOME/claude; export HAVE_SLOT=1 QUIZ_KIT=$R/w4/g QUIZ_API=http://localhost:8541 PYTHONUNBUFFERED=1; [ ! -d $R/w4/old ] || export QUIZ_OLD=$R/w4/old/worker/worker.js; cd $R/w4/g/maker
out(){ echo "LEFT OUT: $T"; [ -z "$GITHUB_STEP_SUMMARY" ] || echo "Left out: $T" >> "$GITHUB_STEP_SUMMARY"; exit 0; }
case "$T" in
  proof*) [ "$ENGINE" != webkit ] || { echo "not in WebKit: the long proof, which puts a phone to sleep by what only Chromium has"; out; }; P=${T#proof}; python3 tests/changeover.py $R/w4/old $R/w4/g/maker "${P# }";;
  *.py|*.py\ *) f=${T%% *}; a=${T#"$f"}; python3 tests/$f $a;;
  *) f=${T%% *}; a=${T#"$f"}; node tests/$f $a;;
esac
c=$?; [ $c != 77 ] || out; exit $c
