# Quiz maker

- `site/`: the pages. Edit here, then run `python3 _quiz/maker/build.py`, which writes `quizzes/` and `grifflix/quizzes/` (the front page again, at an address the Fire TV app opens inside itself).
- `worker/`: the Cloudflare Worker `quiz-maker`, put in place by `.github/workflows/quiz-maker.yml`. It stores each quiz with its pictures and clips, and carries it live to players. Only hashes of the password and owner's key are in it.
- `cut.src.js`: the source of `site/cut.js`, bundled with esbuild and Mediabunny.
- Pages: `index.html` (a quiz's code, and playing), `quizmasters.html` (signing in, the person's quizzes, making one), `edit.html`, `run.html`. `screens.js` draws players' screens and is shared by all three. Players are only sent the screen being shown.
- The film clips are the ones the `quiz-live` Worker serves.

`quiz/`, `quiz-2026/` and `_quiz/worker/` are the first quiz, on its own.

Cameras and talking (`call.js`, and `rtc` in the Worker) use Cloudflare Realtime. The Worker needs two secrets, set in the Cloudflare dashboard and kept across deploys: `REALTIME_APP_ID` and `REALTIME_APP_SECRET`. Without them, quizzes run as they do with cameras turned off. `*.beside.css` are the players' styles measured against the space beside the pictures; `build.py` makes them.

## Several quizmasters

- The main quizmaster made the quiz. Others are added on the editor's Quizmasters page and each has a code of their own (`masters` in the Worker). A round belongs to the quizmaster in its `by`, or to the main one.
- The Worker decides what each code can see: `veil()` leaves only a round's name, look and number of questions for everyone else, the main quizmaster included. Phone answers to a round go only to its quizmaster. Giving a round to someone (`give`) moves the right to see it.
- Every control page shares one state (`sync` in the Worker): each page sends the differences (`ops`) and takes in the others'. `who` in it is whose turn it is, worked out from the running order (`QZ.order.who`). Only that quizmaster's page changes players' screens.
- During a quiz a round can be passed on (`pass`), or offered to someone who is only playing (`offer`, `take`), which makes them a quizmaster. `was` keeps whose round it first was, for the running order and for their team's average.
- Points are worked out by the page that knows the answers and shared as `pts`.
- A quizmaster who is playing gets the controls inside the players' page (`#ctl`, `run.html?in=1`), opened and closed as turns change.

## Signing in

Quizmasters sign in with an email address and a six-digit code (`/api/signin`, `/api/me`, kept in the Worker's `Desk`). The codes and invitations are sent by the Song of the Day mailer (`_sotd/mailer`), signed Quizzes, with its `MAILER_URL` and `MAILER_KEY` put on the Worker by the workflow; its 100 emails a day are shared. An invitation (`/api/invite`, or adding a quizmaster by email) carries a link that signs its owner in (`#in=`), and a quizmaster's own link does the same without an email. Anyone invited can make quizzes; the password is only for someone who hasn't been. A quiz's own key is still what opens it: signing in keeps each person's keys, and `edit.html` and `run.html` send anyone who isn't signed in to `quizmasters.html`. The controls inside the players' page open without it.

The Fire TV app is `_quiz/tvapp`.

A television can show everyone but isn't on the call itself: it only receives (`tv` in the call), with pictures alone or with voices too, up to nine pictures, and lets go of them while the TV app plays a clip (`rest`).
