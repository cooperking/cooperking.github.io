# Quiz maker

- `site/`: the pages. Edit here, then run `python3 _quiz/maker/build.py`, which writes `quizzes/` and `grifflix/quizzes/` (the front page again, at an address the Fire TV app opens inside itself).
- `worker/`: the Cloudflare Worker `quiz-maker`, put in place by `.github/workflows/quiz-maker.yml`. It stores each quiz with its pictures and clips, and carries it live to players. Only hashes of the password and owner's key are in it.
- `cut.src.js`: the source of `site/cut.js`, bundled with esbuild and Mediabunny.
- Pages: `index.html` (codes, playing, making), `edit.html`, `run.html`. `screens.js` draws players' screens and is shared by all three. Players are only sent the screen being shown.
- The film clips are the ones the `quiz-live` Worker serves.

`quiz/`, `quiz-2026/` and `_quiz/worker/` are the first quiz, on its own.

Cameras and talking (`call.js`, and `rtc` in the Worker) use Cloudflare Realtime. The Worker needs two secrets, set in the Cloudflare dashboard and kept across deploys: `REALTIME_APP_ID` and `REALTIME_APP_SECRET`. Without them, quizzes run as they do with cameras turned off. `*.beside.css` are the players' styles measured against the space beside the pictures; `build.py` makes them.
