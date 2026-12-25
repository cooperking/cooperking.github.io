# Quiz maker

- `site/`: the pages. Edit here, then run `python3 _quiz/maker/build.py`, which writes `quizzes/` and `grifflix/quizzes/` (the front page again, at an address the Fire TV app opens inside itself).
- `worker/`: the Cloudflare Worker `quiz-maker`, put in place by `.github/workflows/quiz-maker.yml`. It stores each quiz with its pictures and clips, and carries it live to players. Only hashes of the password and owner's key are in it.
- `cut.src.js`: the source of `site/cut.js`, bundled with esbuild and Mediabunny.
- Pages: `index.html` (a quiz's code, and playing), `quizmasters.html` (signing in, the person's quizzes, making one), `edit.html`, `run.html`. `screens.js` draws players' screens and is shared by all three. Players are only sent the screen being shown.
- `making.js` is shared by the editor and the quizmasters’ page: multiple choice, how long a quiz takes, dates, the sheets to print, and copying a quiz.
- A question may have `o`, 2 to 6 options, one of them the same as its answer `a`. Until there are two different ones and the right one is chosen, the editor keeps them in `mc` instead. `kind` on a round is the kind it was started from. `when` on a quiz is its start time in ms.
- Changes the editor hasn’t sent yet are kept in the browser (`quiz-draft-CODE-role`) and merged in when the page next opens.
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

## The live link

- Each quiz is one Durable Object with a WebSocket for each screen. What it knows is read once and remembered (`Memory` in the Worker), and every change is stored as it's made, so it can sleep or restart at any moment. What is only in memory (message allowances, who pressed last) can be lost without harm.
- A frame is taken only from the quizmaster whose turn it is. For two seconds after one of their pages moves the quiz on, frames from their other pages are ignored, so an older screen can't come back.
- Answers that have been replaced or cleared are remembered (`h:` beside `a:`, eight to a question). A phone that comes back and sends one of those is told the present answer instead.
- A control page keeps what it has sent until it is confirmed (`sent`) and puts it on top of the service's state after a gap (`catchUp`). If another page has moved the quiz on meanwhile, only its marks, points and teams go in. Changes that turn up late from a link it has left (`ghosts`) are put right again. A link that doesn't answer is replaced within about eight seconds. Marks and points that hadn't gone when the page closed wait in the browser for half an hour (`quiz-late-CODE-role`).
- `reach` holds how many questions of each round have been asked. Only those can be answered: a round passed over in the running order stays shut. `num` is the place in the running order, for when the place itself has been taken out.
- `open` in a frame carries the options (`o`) players can tap, never beyond the questions asked. For another quizmaster's round the Worker adds them itself, once that round has begun (`begun`) and only as far as it has been asked (`asked`). Only a round's own quizmaster can begin it.
- The first message to every page has `now`, the service's clock. A control page that puts a number `n` on a message gets `{got: n}` once it is stored, and nothing if it couldn't be.
- A screen that has said nothing for two and a half minutes is closed. The sign-in object (`Desk`) removes codes, invitations and sign-ins that have run out once a day.

## The call

- `call.js` keeps one connection for sending and one for receiving, and mends each on its own. Neither is touched when the live link drops or the service restarts: the page joins again with its token and says which connections still work (`keep`), and its place (`seats` in the Worker) is held for twelve seconds.
- Pictures are sent in two sizes (`a` large, `b` small) where the browser and Realtime allow it, and in one where they don't. A page receives the large one from someone brought forward, or from everyone when there are only a few.
- Voices are fetched before pictures. When sound is being lost, pictures go small, then stop, and come back by themselves.
- Realtime forgets a track that sends nothing for thirty seconds, so one that starts again after a gap is sent afresh, with a new number (`g`) that tells everyone else to fetch it again.
- A camera or microphone that is taken away is opened again by itself. One the browser has refused twice waits for its own button.

## Tests

Against a local copy only: `node maker/tests/run.mjs` for the service, and `python3 maker/tests/call.py` for the call in real browsers. `QUIZ_OLD=<the worker.js that is live now> node maker/tests/deploy.mjs` starts a copy of its own, stores a quiz with the old version and carries on with this one, and checks each request to Cloudflare Realtime: run it before putting a new version in place. Each takes part of a test's name to run just that one. `QUIZ_API` is the service's address and `QUIZ_KIT` the folder with `kit.py`. `QUIZ_PASSWORD` can be used for making quizzes instead of the kit.

## The players' page

`play.js` shows each screen the quizmaster sends. `arrange()` works out how large everyone's pictures can be beside (`--rail`), above (`--band`) or instead of (`body.gal`) each kind of screen. On a question's own screen the choices become buttons where they are (`tiles()`); in lists and in the sheet they are drawn by `field()`. Answers are kept on the device, sent, and marked In when the service has them; one that isn't acknowledged is sent again on a new link. `clock()` allows for a device whose clock is wrong. The team, the camera and the last choice of both are remembered for each quiz, so coming back takes one press.

A television hides its buttons (`body.calm`) after six seconds without the remote, and the next press only brings them back. In the winners’ show `foot()` measures the pictures and buttons, and `quizIntro.above()` fits the winners into the space left.

## Rehearsal

`run.html?rehearse=1` runs a quizmaster's own rounds without opening the live link. It only reads the quiz.
