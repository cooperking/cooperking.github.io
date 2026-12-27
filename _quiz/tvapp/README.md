# Griffquiz on a Fire TV

A small Android app that shows https://griffquiz.com/ full screen (pages of the older address, cooperking.github.io/quizzes, stay in it too), worked by the remote, and plays clips itself (ExoPlayer, `Film.java`) behind the page. It starts at the box for a quiz's code.

**Install:** on the Fire TV, allow Downloader to install apps (Settings, My Fire TV, Developer options, Install unknown apps), then in Downloader go to `griffquiz.com/tv` (or `cooperking.github.io/quizzes/tv`). The steps for everybody are on the page `television.html`.

**Updates:** the site itself changes in the app straight away. Each build of the app writes its number to `quizzes/tv.json`, and the app offers a newer one.

**Build:** `.github/workflows/quiz-tv.yml` runs `build.sh` and puts the app at `quizzes/tv.apk`. griffquiz.com takes it over the next time the workflow Quiz maker service runs, so that is started afterwards. The file is one that `_quiz/maker/build.py` leaves alone. It's signed with a key derived from the `YT_CLIENT_SECRET` secret (`make_key.py`). `quiz-tv-check.yml` runs it in an emulator and saves screenshots in `check/`.
