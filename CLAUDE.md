# Working on this site

## Grifflix: changes go to the draft, not live

John's rule (19 Nov 2026): "changes to the site go to drafts unless I say otherwise".

- Build Grifflix page changes for the draft only: `python3 _grifflix/web/page.py` (writes `grifflix/draft/index.html`).
- Do not run `python3 _grifflix/web/page.py --live` and do not commit `grifflix/index.html` or `grifflix/version.json`
  unless John says, for that change, to put it live. John checks the draft and publishes it himself (Publish on the admin page).
- An earlier general "go live" from John does not cover later changes: ask about each one.
- The same applies to other parts of the site with a draft and a live copy: change the draft, leave live to John.

## The Mac mini

Since 28 Nov 2026 Grifflix runs on a new Mac mini: Apple M6, 16 GB, macOS 27, Jellyfin 12.4. Anything in the code, its
comments or `_grifflix/README.md` about "the old Mac", "the 2010 Mac mini", High Sierra, 4 GB or an old macOS is about the
one before, and its limits don't apply now; check the look endpoint's `sys` rather than assume. Its ffmpeg is Jellyfin's
own (`/Applications/Jellyfin.app/Contents/MacOS/ffmpeg`), not on the path: tell any tool that needs it where it is.

## If the site ever moves to a new repository

John's wish (26 Nov 2026): start the new repository from the current files only, without the old history (the old history still holds,
for 22 Nov 2026 00:26–10:26, the AFI Catalog text that was then in `grifflix/data/d/*.json` and `library.json`). Don't rewrite this
repository's history for it.

## Grifflix: a collection's own look only from its own page

John's rule (9 Dec 2026): "only open in BFI, A24, Moviedrome, criterion views, when coming from their respective collection view. It's
important as if other views are added I don't want to keep getting this corrected".

- A house look (Criterion's, A24's, the BFI's, Moviedrome's, and any house added later) on a film's page, or anything that goes with it
  (Kermode or Moviedrome introductions first, the VHS player, a house's synopsis or buttons), only when the film was opened from that
  collection's own page. Never because of what collections a film is in, its spine number, or any other mark on the film.
- In the page this is `filmHouse()` and `pageHouse()` in `_grifflix/web/template.html`: a new house adds its page class to `HOUSECLS`
  and uses `filmHouse(it, ctx)` / `P.house`, never a membership test of its own.

## Griffquiz (the quiz maker): how the work is organised

John's arrangement (27 Dec 2026): "software developers each looking at and improving their own pieces of code. I want them to report back to
project manager agents who will help them organise and they will themselves work as a committee for coordinating the work. The committe will
themselves report back to a head agent and the head agent will report back to me." and "Every agent should have regular performance reviews
to keep them on track."

- Before changing anything in `_quiz/maker/`, read `_quiz/maker/team/TEAM.md` (who does what, how a job moves, how reviews are done),
  `BOARD.md` (the jobs), `REVIEWS.md` and `owners.json` (who owns which file; `python3 _quiz/maker/team/who.py FILE` says which tests go with it).
- The main conversation is the head agent. John hears from it alone, and it says so as each thing goes live.
- Something John reports as broken goes live by itself as soon as it is proved, not with a batch.
- Unlike the other parts of the site, the quiz maker has no draft: John asked for it to be published as it is ready (26 Dec 2026).
- "Nothing that could cost me money." No passwords, keys, answers in plain words or people's names in the repository: it is public.
