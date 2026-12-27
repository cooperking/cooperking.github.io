#!/bin/bash
# Puts a folder of pictures and results on a branch of its own that holds nothing else, in place of what was there. keep.sh FOLDER BRANCH, with TOKEN and GITHUB_REPOSITORY set
[ -d "$1" ] || { echo "nothing was seen"; exit 0; }
cd "$1" && rm -rf .git && git init -q && git checkout -q -b seen && git add -A && git -c user.name=griffquiz -c user.email=griffquiz@users.noreply.github.com commit -qm "Seen on $(date -u '+%d %b %H:%M'), run ${GITHUB_RUN_ID}"
git push -q -f "https://x-access-token:${TOKEN}@github.com/${GITHUB_REPOSITORY}.git" "HEAD:refs/heads/$2"
