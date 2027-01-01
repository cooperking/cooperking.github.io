#!/bin/bash
# trial.sh FOLDER: builds the pages of the new look for griffquiz.com/new/ and puts what is their own into FOLDER (move/new of the branch that is published). What they leave out is the same for everybody
set -e; cd "$(dirname "$0")"; T=$(realpath -m "$1"); rm -rf trial-out; QUIZ_TRIAL=1 python3 build.py --new "$PWD/trial-out"
rm -rf "$T"; mkdir -p "$T"; V=$(ls trial-out/v)
for f in trial-out/*.html trial-out/*.js trial-out/*.css trial-out/type-jost-800* trial-out/guide-*.webp trial-out/snd-*.mpga; do n=$(basename "$f"); case $n in 404.html|carry.html|cut.js|sw.js) continue;; esac; cp "$f" "$T/"; case $n in *.js|*.css|*.mpga) mkdir -p "$T/v/$V"; cp "$f" "$T/v/$V/";; esac; done
rm -rf trial-out; echo "$V, $(find "$T" -type f | wc -l) files, $(du -sh "$T" | cut -f1)"
