#!/bin/bash
# Runs one test on that ground. one.sh "own.py", "tv.py 960x540", "proof going back": a part of the long proof, from what is live to this
T=$1; export HAVE_SLOT=1 QUIZ_KIT=/home/claude/w4/g QUIZ_API=http://localhost:8541 PYTHONUNBUFFERED=1; cd /home/claude/w4/g/maker
case "$T" in
  proof*) P=${T#proof}; python3 tests/changeover.py /home/claude/w4/old /home/claude/w4/g/maker "${P# }";;
  *.py|*.py\ *) f=${T%% *}; a=${T#"$f"}; python3 tests/$f $a;;
  *) f=${T%% *}; a=${T#"$f"}; node tests/$f $a;;
esac
