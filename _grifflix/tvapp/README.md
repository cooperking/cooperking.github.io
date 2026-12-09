# Grifflix on a Fire TV

A small Android app that shows https://cooperking.github.io/grifflix/ full screen on a Fire TV, worked by the remote.
Made from the Song of the Day TV app (`_tvapp`), without its YouTube sign-in and adverts. Its own package
(`io.github.cooperking.grifflix`) and its own signing key (`make_key.py`: from the same secret as the songs app, with a
different label), so the two apps sit side by side.

The page knows it's on a TV from the browser's name (`GRIFFLIXTV/1`; `?tv=1` tries it in a browser) and then:
- the arrows move to the nearest button in that direction (left and right along the row), OK presses it;
- in the player: OK or play/pause pauses, left and right go back 10 s and on 30 s, up or down shows Back.

The app passes on what the page can't hear: Back (`grifflixTV.back()`: the player, the top pop-up, Browse or My list
back to the calendar; with nothing to close, the app closes), play/pause, rewind and fast-forward (`grifflixTV.key`),
and Menu: Sign in with a code (the 6-letter code from a Song of the Day Profile; the app has storage of its own, so
it signs in once), Check for a new version, Reload. The screen stays on while a film plays (`GRIFFLIXTV.playing`).

**Films** are played by the app itself (`Film.java`: ExoPlayer, from Google's Media3, as Amazon's and Jellyfin's own TV
apps play them), not by the page's browser view, which on the first Fire TV Stick (2014) showed only black with the sound
(John, 9 Dec 2026). The picture is a SurfaceView behind the page; the page goes see-through over it while a film is open
(`html.nvon`) and keeps its own controls and subtitles, drawn over the film. The page's `<video id="vid">` stands in for
the app's player: what the player code reads and does goes to the app (`GRIFFLIXTV.nvOpen`, `nvPlay`, `nvPause`,
`nvSeek`, `nvVolume`, `nvRate`, `nvStop`) and what the app's player says comes back through `window.__nv` as the video's
own events. Leaving the app (Home) lets the player go and keeps its place; Play takes it up again. The app also says how many
pictures it has shown, by which decoder, and when it has no decoder for a film's picture (`novideo`): the page's
`nvPicWatch` turns an HEVC film that plays its sound with no picture into the Mac mini's H.264 stream, from where it was,
and stops trusting that TV's HEVC with that build of the app (John, 9 Dec 2026, Nirvanna on the first stick: "black screen
sound only"); the player's i line shows the count. The app's menu has "Picture: the other way": the picture drawn with
the page (a TextureView) instead of behind it, for a TV that counts pictures shown but shows none. The page asks the
TV's own decoders (`GRIFFLIXTV.codecs`: HEVC, 10-bit HEVC, VP9, Dolby sound, and the stick's model) what it plays as it
is; anything else is made H.264 by the Mac mini as it plays. An older app (no `nvOpen`) plays in the browser view, as
before; so does `grifflix-nv` set to `off` in the page's storage.

**Install:** on the Fire TV, Settings → My Fire TV → Developer options → Install unknown apps → Downloader: on. In
Downloader, go to `cooperking.github.io/grifflix/tv.apk`. New builds install over the old one; the app offers them
itself (`grifflix/tv.json`).

**Build:** `.github/workflows/grifflix-tv.yml` runs `build.sh` on any change here (on main) and puts the APK at
`grifflix/tv.apk`. The film player's libraries are listed, with their SHA-256, in `libs.txt`; `build.sh` fetches them
into `libs/` (not kept in the repository). Media3 1.8.1 is the newest that runs on Fire OS 5 (Android 5.1).
