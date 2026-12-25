# Quizzes

A live quiz that several homes play at once. Someone makes it, everyone joins with a five-letter code, and quizmasters take turns to run it.

- `site/`: the pages. Edit here, then run `python3 _quiz/maker/build.py`, which writes `quizzes/` and `grifflix/quizzes/` (the front page again, at an address the Fire TV app, `_quiz/tvapp`, opens inside itself). It also makes `*.beside.css`, the players' styles measured against the space beside the pictures. `build.py --dev DIR` builds a copy that talks to a local service.
- `worker/`: the Cloudflare Worker `quiz-maker`, put in place by `.github/workflows/quiz-maker.yml`. It stores each quiz with its pictures and clips, and carries it live. Only hashes of the password and owner's key are in it. The film clips are the ones the `quiz-live` Worker serves.
- `cut.src.js`: the source of `site/cut.js`, bundled with esbuild and Mediabunny.
- `quiz/`, `quiz-2026/` and `_quiz/worker/` are the first quiz, on its own.

| In `site/` | |
|---|---|
| `index.html`, `front.js`, `play.js`, `show.js` | a quiz's code, playing, the opening and winners' shows |
| `quizmasters.html` | signing in, the person's quizzes, making one |
| `edit.html` | the editor |
| `run.html` | the controls |
| `screens.js`, `effects.js`, `sounds.js` | players' screens, looks, pictures that come clear slowly, short sounds. Shared by every page |
| `types.js`, `types-think.js`, `types-party.js` | the kinds of question |
| `order.js` | the running order |
| `making.js`, `library.js`, `library-*.json` | choosing a kind, lengths, dates, printed sheets, copying a quiz; ready-made rounds and quizzes |
| `call.js` | cameras and microphones |

Players are only sent the screen being shown. Changes the editor hasn't sent yet are kept in the browser (`quiz-draft-CODE-role`) and merged in when the page next opens.

## Questions and rounds

- A question has `t` its text, `a` its answer in words, `n` a note, `p` points, and `m` and `am`, a picture, sound or clip with the question and with the answer. `o` is 2 to 6 options, one of them the same as `a`; until there are two different ones and the right one is chosen, the editor keeps them in `mc`.
- A newer kind has `y`, the id of its kind, and `x`, an object of its own; `a` is then written by the kind's `words()`. A file in `x` is stored under its 20-letter id, so that it is copied and kept with the quiz.
- `rules` on a round: `pts`, `secs` (a countdown that starts by itself), `speed` (quicker answers earn up to double), `minus`, `stake` (teams choose 1, 2 or 3), `out` (a wrong answer knocks a team out), `now` (each answer straight after its question). `QZ.points()` works out the points. `kind` is the kind the round was started from.
- On a quiz: `when` its start in ms; `sides` 'teams', 'people' or 'mix'; `joker`; `talk.team`; `chat: false` for no typed messages; `auto` for a quiz that runs itself; `look` for a look of its own; `order`, the running order as its maker arranged it. `QZ.order.list()` gives the order of a quiz without one, and `plan()` the places in it.

## Kinds of question

A kind is one object given to `QZ.kind()`. The pages use only the functions at the end of `types.js`, and go on without a kind that throws.

- `id`, `name`, `hint`, `group`, `icon`, `ideas`; `make()`, `edit(box,q,change,tools)`, `check(q)`, `words(q)` for the editor, and `sheet(q)` for paper.
- `ask(q,stage,seed)` gives `d`, all that players get before the answer, and `stages(q)` how many parts it comes in. `tell(q,entries,votes)` gives `r`, sent with the answer.
- `html(d,r,ctx)` draws it on the big screen, `input(box,d,value,set,ctx)` on a player's page, and `text()` or `seen()` shows what a team answered.
- `mark(q,v,entry)` gives 0 to 1, or null for the quizmaster to decide. `marks(q,entries,votes)` compares teams.
- `phases`: 'ask', then 'vote' or 'show'. `gallery(q,entries,seed)` is what goes up then: no names, in an order and with keys that say nothing.
- `buzz`, `secret` (one team is shown the words), `photo`, `live`, `tall`, `whole`, `full`, `single`, `auto` and `pointless` say how the pages treat it.
- `pretend`, `pretendUp` and `pretendVote` answer for the teams of a rehearsal.

A question's screen carries `y`, `d`, `r`, `stage`, `phase`, `v` (the gallery), `buzz {on,who,id,out}` and `act {team,n}`.

## Several quizmasters

- The main quizmaster made the quiz. Others are added on the editor's Quizmasters page and each has a code of their own (`masters` in the Worker). A round belongs to the quizmaster in its `by`, or to the main one.
- The Worker decides what each code can see: `veil()` leaves only a round's name, look, rules, and the number and kinds of its questions for everyone else, the main quizmaster included. Phone answers to a round go only to its quizmaster. Giving a round to someone (`give`) moves the right to see it.
- Every control page shares one state (`sync` in the Worker): each page sends the differences (`ops`) and takes in the others'. `who` in it is whose turn it is, worked out from the running order (`QZ.order.who`). Only that quizmaster's page changes players' screens.
- During a quiz a round can be passed on (`pass`), or offered to someone who is only playing (`offer`, `take`), which makes them a quizmaster. `was` keeps whose round it first was, for the running order and for their team's average.
- Points are worked out by the page that knows the answers and shared as `pts`.
- A quizmaster who is playing gets the controls inside the players' page (`#ctl`, `run.html?in=1`), opened and closed as turns change.

## Signing in

Quizmasters sign in with an email address and a six-digit code (`/api/signin`, `/api/me`, kept in the Worker's `Desk`). The codes and invitations are sent by the Song of the Day mailer (`_sotd/mailer`), signed Quizzes, with its `MAILER_URL` and `MAILER_KEY` put on the Worker by the workflow; its 100 emails a day are shared. An invitation (`/api/invite`, or adding a quizmaster by email) carries a link that signs its owner in (`#in=`), and a quizmaster's own link does the same without an email. Anyone invited can make quizzes; the password is only for someone who hasn't been. A quiz's own key is still what opens it: signing in keeps each person's keys, and `edit.html` and `run.html` send anyone who isn't signed in to `quizmasters.html`. The controls inside the players' page open without it.

## The live link

- Each quiz is one Durable Object with a WebSocket for each screen. What it knows is read once and remembered (`Memory` in the Worker), and every change is stored as it's made, so it can sleep or restart at any moment. A link stays open while the object sleeps. What is only in memory (message allowances, who pressed last) can be lost without harm.
- A frame is taken only from the quizmaster whose turn it is. For two seconds after one of their pages moves the quiz on, frames from their other pages are ignored, so an older screen can't come back.
- Answers that have been replaced or cleared are remembered (`h:` beside `a:`, eight to a question). A phone that comes back and sends one of those is told the present answer instead.
- A control page keeps what it has sent until it is confirmed (`sent`) and puts it on top of the service's state after a gap (`catchUp`). If another page has moved the quiz on meanwhile, only its marks, points and teams go in. Changes that turn up late from a link it has left (`ghosts`) are put right again. A link that doesn't answer is replaced within about eight seconds. Marks and points that hadn't gone when the page closed wait in the browser for half an hour (`quiz-late-CODE-role`).
- `reach` holds how many questions of each round have been asked. Only those can be answered: a round passed over in the running order stays shut. `num` is the place in the running order, for when the place itself has been taken out.
- `open` in a frame carries the options (`o`) players can tap, never beyond the questions asked. For another quizmaster's round the Worker adds them itself, once that round has begun (`begun`) and only as far as it has been asked (`asked`). Only a round's own quizmaster can begin it.
- An entry of `open` may also have `d` (what players were given of each question asked, `{y,d}` or null) and `only` (the one question that can be answered now; -1 for none). `d` is kept (`d:` in the Worker) as the round's own quizmaster sent it, and put in whenever a page leaves it out.
- Longer answers than 200 characters, up to 12,000, are taken only in rounds with a newer kind of question, and each is stored on its own (`l:TEAM/round/question`; short ones are together in `a:TEAM`). A team can store 2 million characters of them and a quiz 30 million. A control page's first message has up to 700,000 characters of them and the rest follow as `ans` messages.
- `at`, in an `ans` message and in `times`, is the ms since the question was last opened, with the link's own delay taken off. An answer sent again unchanged keeps its time.
- Votes (`v-` and the round's id) and stakes (`s-`, 1 to 3) go by their own entries in `open`. With `joker` on the quiz, a joker can be placed, moved or taken back until its round has begun. An entry 'joker' says that the screen offers it, and a screen that does doesn't begin its round. It goes to the main quizmaster and the round's own; one that has moved is sent to the quizmaster who had it as an empty answer.
- A control page's message can have a million characters and a screen 900,000, about 80 full drawings, or 64 million for all the screens together. A larger one isn't shown and the page is told `{big:true}`. Players' messages stop at 200,000, and a long one counts as several.
- The first message to every page has `now`, the service's clock. A control page that puts a number `n` on a message gets `{got: n}` once it is stored, and nothing if it couldn't be.
- A screen that has said nothing for two and a half minutes is closed. The sign-in object (`Desk`) removes codes, invitations and sign-ins that have run out once a day.

## People, messages and pictures

What passes between a page and the service, beside screens and answers:

- **People.** `{name:'Sam'}` names the person on a device. The first message to a player has `place`; a page that sends it back with the name after a gap (`{name, place}`) is known as the same device, and one that doesn't is known by its name and team. It also has `sides`, when that isn't 'teams'. Everyone gets `{people:[{n,team}]}` when it changes, and in the first message.
- **Mixing.** `{here:true}` gives a control page `here` (who can be asked to run a round, one for each team) and `people` (every device: `id`, `n`, `team`, `tv`, and `home`, a number shared by devices at one address). `{sides:[{n,id,who:[…]}]}` moves devices, by their `id`, by `t:` and a team or by `c:` and a place on the call. A team with that name or `id` carries on with its points. Each device gets `{side:{id,n}}` and then `{team,mine}`, as if it had joined. Someone whose screen was away is moved when it comes back. A team left empty by a move goes, unless it has answers or points.
- **Buzzer.** `{buzzer:{on,out,id}}` from the quizmaster whose turn it is. Everyone is told `{buzzer:{on,id,out}}`. A new `id` starts again; the same `id` with the winner added to `out` opens it to the rest; the same message twice changes nothing. It closes when the turn passes to another quizmaster. A screen that shows an open buzzer opens that one, whichever page sent it. A press is `{buzz:1}`, or better `{buzz:id}`, which can't count for another question. The winner goes to every screen as `{buzz:{id,n,ms,who,race}}`, and again to anyone who presses late or reconnects. A press that can't count is answered `{nobuzz:'out'|'shut'|'team'}`.
- **Fairness.** The Worker times each link when it opens: the network's own measure from the screen to Cloudflare (`clientTcpRtt`), and three round trips from there to the quiz. Up to 250 ms of that is taken off a press, so the winner is announced after a wait of at most 250 ms, and at once when no other team has a slower link. The page has no part in the measuring.
- **Secrets.** `{secret:{to,h,t}}` goes to that team's screens, again when one reconnects, and as null when it is cleared, when another team has one, when the answers are cleared, or when the screen moves on from a question with that team in `act`.
- **Messages.** `{chat:{t,to:'team'|'all'}}` from a player, `{chat:{t,to:'all'|team id}}` from a quizmaster. Six in ten seconds from each device, 300 characters. A team's messages go only to that team. The last fifty for everyone, and for each team, come as `chats` on connecting and on joining a team. `{unsay:id}` from any quizmaster takes down a message, or a player's picture, and everyone is told `{unsay:id}`. `typed` says whether the quiz has messages on; a refusal is `{nochat:'off'|'fast'|'name'|'team'}`. Clearing the answers clears the messages.
- **Players' pictures.** `{up:{type,size}}` gives `{up:{id,url,token}}`, or `{up:{error}}`. After the error 'again' the service closes the link, and the picture can be sent over the next one. The picture goes to `url` by PUT or POST once, within three minutes; the token is in `url`, and can be sent as `Authorization: Bearer` instead. JPEG, PNG or WebP up to 800,000 bytes and 4096 pixels a side, checked by content; a JPEG loses its camera's notes, the place included, and anything after the end of the picture. It is then at `/m/CODE/id` like any other picture, but stored apart (`u:`, `ub:`). Sixty for each team and 200 MB for a quiz. One goes when its answer changes, when it is taken down, when the answers are cleared, or after 44 hours. Messages and names go after 44 hours too.

## The call

`call.js`, and `rtc` in the Worker, use Cloudflare Realtime. The Worker needs two secrets, set in the Cloudflare dashboard and kept across deploys: `REALTIME_APP_ID` and `REALTIME_APP_SECRET`. Without them, quizzes run as they do with cameras turned off.

- A television only receives (`tv` in the call), with pictures alone or with voices too, up to nine pictures, and lets go of them while the TV app plays a clip (`rest`).
- `call.js` keeps one connection for sending and one for receiving, and mends each on its own. Neither is touched when the live link drops or the service restarts: the page joins again with its token and says which connections still work (`keep`), and its place (`seats` in the Worker) is held for twelve seconds.
- Pictures are sent in two sizes (`a` large, `b` small) where the browser and Realtime allow it, and in one where they don't. A page receives the large one from someone brought forward, or from everyone when there are only a few.
- Voices are fetched before pictures. When sound is being lost, pictures go small, then stop, and come back by themselves.
- Realtime forgets a track that sends nothing for thirty seconds, so one that starts again after a gap is sent afresh, with a new number (`g`) that tells everyone else to fetch it again.
- **Team talk** (`talk.team`) is turned on and off by the quizmaster whose turn it is: `call.talk({team:true})`. Once a quiz uses it, each microphone is sent as two sounds, `a` for everyone and `t` for the team, and only one of them carries the voice. The Worker gives `t` only to people who may hear it and closes it for someone who changes team (`part`), so nobody else receives what a team says, and starting and stopping takes no new connection. A quiz with `talk:{team:true}` has both sounds from the start. In any other, the first use adds the second to the connection there is; where the browser can't, the page sends its sound and picture afresh, once. People without a team hear the quizmaster and one another. A television follows its team, and without one hears only the quizmaster.
- `call.talk({visit:team id})` takes the quizmaster to one team, who alone hear them, and `visit:''` brings them back. `call.state` has `team`, `visit` and `visited` (the quizmaster is with this page's team), and people who can't be heard have the class `apart` on their picture. Muting everyone ends team talk, and a mute from before it comes back after it. In the list of people, `t` is each person's team and `q` marks the quizmaster whose turn it is.
- A camera or microphone that is taken away is opened again by itself. One the browser has refused twice waits for its own button.

## The players' page

`play.js` shows each screen the quizmaster sends. `arrange()` works out how large everyone's pictures can be beside (`--rail`), above (`--band`) or instead of (`body.gal`) each kind of screen. On a question's own screen the choices become buttons where they are (`tiles()`); in lists and in the sheet they are drawn by `field()`. Answers are kept on the device, sent, and marked In when the service has them; one that isn't acknowledged is sent again on a new link. `clock()` allows for a device whose clock is wrong. The team, the camera and the last choice of both are remembered for each quiz, so coming back takes one press.

A television hides its buttons (`body.calm`) after six seconds without the remote, and the next press only brings them back. In the winners’ show `foot()` measures the pictures and buttons, and `quizIntro.above()` fits the winners into the space left.

On a narrow screen `My answers` is in More unless a round that isn’t on the screen, or in Look back, can be answered (`elsewhere()`). `body.draws` is on while there is something to draw on: the pictures and the round’s name give way to it on a phone. What a team said is shown one way, in the bar `yours()` fills. After a vote, `BEAT` in `screens.js` holds the answer back for 1.3 seconds of drum roll, and `--beat` tells the styles how long is left.

Sounds, in `sounds.js`, sit between -25 and -39 LUFS over 400 ms, under the music at -20. `swap` is a new screen, `open` an answer, `pop` an answer in a list or one more clue, `in` the first time an answer arrives, and `tada` only votes, jokers, buzzing first, new teams and winners.

## Rehearsal

`run.html?rehearse=1` runs a quizmaster's own rounds without opening the live link. It only reads the quiz.

## Tests

Against a local copy only. Each takes part of a test's name to run just that one.

- `node maker/tests/run.mjs`: the service. `QUIZ_API` is its address, and `QUIZ_KIT` the folder with `kit.py`, which makes quizzes; `QUIZ_PASSWORD` can be used instead.
- `python3 maker/tests/call.py`: the call, in real browsers. It needs `python3 maker/tests/video.py [port]`, a stand-in for the video service that passes sound on untouched.
- `QUIZ_OLD=<the worker.js that is live now> node maker/tests/deploy.mjs`: run it before putting a new version in place. It starts a copy of its own, stores a quiz with the live version and carries on with this one, and checks each request to Cloudflare Realtime.
- `node maker/tests/kinds.mjs`: marking and leaks for every kind of question.
- `ORDER_OLD=<the live order.js> node maker/tests/order.mjs`: the running order.

## Putting a new version in place

The pages and the Worker change at different moments, and a quiz that is awake may keep the version it has for up to five minutes (Cloudflare's `code_update_strategy`). So new pages must work with the service before, tabs left open with the new one, and links opened by one version with the next.
