# Quizzes on a Fire TV

A small Android app that shows https://cooperking.github.io/quizzes/ full screen, worked by the remote, and plays clips itself (ExoPlayer, `Film.java`) behind the page. It starts at the box for a quiz's code.

**Install:** on the Fire TV, allow Downloader to install apps (Settings, My Fire TV, Developer options, Install unknown apps), then in Downloader go to `cooperking.github.io/quizzes/tv`.

**Updates:** the site itself changes in the app straight away. Each build of the app writes its number to `quizzes/tv.json`, and the app offers a newer one.

**Build:** `.github/workflows/quiz-tv.yml` runs `build.sh` and puts the app at `quizzes/tv.apk`, which `_quiz/maker/build.py` leaves alone. It's signed with a key derived from the `YT_CLIENT_SECRET` secret (`make_key.py`). `quiz-tv-check.yml` runs it in an emulator and saves screenshots in `check/`.
