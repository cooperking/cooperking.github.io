# Griffquiz on a Fire TV

A small Android app that shows https://griffquiz.com/ full screen (pages of the older address, cooperking.github.io/quizzes, stay in it too), worked by the remote, and plays clips itself (ExoPlayer, `Film.java`) behind the page. It starts at the box for a quiz's code.

**Install:** on the Fire TV, allow Downloader to install apps (Settings, My Fire TV, Developer options, Install unknown apps), then in Downloader go to `griffquiz.com/tv` (or `cooperking.github.io/quizzes/tv`). The steps for everybody are on the page `television.html`.

**Updates:** the site itself changes in the app straight away. Each build of the app writes its number to `quizzes/tv.json`, and the app offers a newer one.

**Build:** `.github/workflows/quiz-tv.yml` runs `build.sh` and puts the app at `quizzes/tv.apk`. griffquiz.com takes it over the next time the workflow Quiz maker service runs, so that is started afterwards. The file is one that `_quiz/maker/build.py` leaves alone. It's signed with a key derived from the `YT_CLIENT_SECRET` secret (`make_key.py`). `quiz-tv-check.yml` runs it in an emulator and saves screenshots in `check/`.

## Griffquiz test

A second app from the same sources (`test/`, built with `WHAT=test bash build.sh`), with a name of its own, `io.github.cooperking.quiz.test`, so that both can be installed. It is for trying the quiz on a real Fire Stick from elsewhere: `.github/workflows/quiz-stick.yml` builds it and puts it at `quizzes/test.apk`, and `griffquiz-stick.yml` runs `_quiz/maker/tests/devices/stick.mjs` with it.

- **Waiting.** It shows a dark page, keeps the screen on, and asks GitHub every 90 seconds for the newest commit on the branch `griffquiz-stick`. Only `stick https://….trycloudflare.com TIME`, less than four minutes old, starts a test. While GitHub's limit of questions is used up it reads the same branch's list of commits.
- **A test.** It says what it is (model, system, WebView, screen, memory, its build) and then does what it is told: `open` a page of the test's or of griffquiz.com, `key`, `js`, `shot`, `frames`, `log`, `end`. A test ends by itself after 45 minutes, or when nothing is heard for a minute.
- **Back on the remote closes it at any moment**, also in a test. A key that a test presses has a mark, and goes on as it does in the app people use.
- It is silent unless a test asks for sound. Each test has a new page, and what that kept is deleted afterwards.
- What it does in its own way is in the methods at the top of `MainActivity.java` that `test/src/…/StickActivity.java` replaces.
