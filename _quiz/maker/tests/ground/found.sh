#!/bin/bash
# What a run of griffquiz-pause.yml has found, in plain words on its page, and whether mail about it is to go out. found.sh FOLDER: what each red part has left there
# ENDED: how the jobs before ended. PURPOSE: "fail" when somebody wants to see that the mail arrives, and "trial" when the clock does so, which it does once. The mail goes unless "mail=no" is said, so that a fault in here isn't kept quiet
D=$1; P=${GITHUB_STEP_SUMMARY:-/dev/stdout}; O=${GITHUB_OUTPUT:-/dev/stdout}; L=$(find "$D" -type f -name '*.txt' 2>/dev/null | sort); say(){ echo "$*" >> "$P"; }
case " $ENDED " in *" failure "*|*" cancelled "*) B=1;; esac
if [ -z "$L" ] && [ -z "$B" ] && [ "$PURPOSE" != fail ] && [ "$PURPOSE" != trial ]; then say "All is well with Griffquiz."; echo "mail=no" >> "$O"; exit 0; fi
runs(){ gh api "repos/$GITHUB_REPOSITORY/actions/workflows/griffquiz-pause.yml/runs?event=schedule&status=failure&per_page=100$1" --jq "[.workflow_runs[]|select((.display_title//\"\")|contains(\"a trial of the mail\")|$2)]|length" 2>/dev/null; }
if [ "$PURPOSE" = trial ]; then case "$(runs '' .)" in ''|0|*[!0-9]*) PURPOSE=fail;; *) say "There has been a trial of the mail by the clock already, so there is no other."; echo "mail=no" >> "$O"; exit 0;; esac; fi
if [ "$PURPOSE" = fail ]; then say "This was started to fail on purpose, to see that the mail arrives. Nothing is wrong with Griffquiz, and nothing has to be done."; exit 0; fi
say "Something about Griffquiz isn't right any more. Quizzes may go on working all the same. Copy the address of this page and give it to Claude, with these words:"; say ""; say "> Griffquiz's own tests say that something isn't right. Look at this run, starting with _quiz/maker/team/TEAM.md."; say ""; say "What was found:"; say ""
for f in $L; do say '```'; cat "$f" >> "$P"; say '```'; done; [ -z "$B" ] || say "A part of the run ended before it was done: $ENDED"
N=$(runs "&created=%3E%3D$(date -u -d '156 hours ago' +%Y-%m-%dT%H:%M:%SZ)" not)
case "$N" in ''|*[!0-9]*) say "Whether there was mail this week can't be told, so it goes.";; 0) ;; *) say "There has been mail about Griffquiz in the last six days, so none goes for this."; echo "mail=no" >> "$O";; esac
exit 0
