# The board

One line for each job: number, what, owner, now or next, how to tell that it is done, where it stands. Newest at the top of each part.

## Safe for strangers

Kept apart until each is done.

## To do

| | Job | Owner | When | Done when |
|---|---|---|---|---|
| S5 | A release check that a professional would sign: devices, browsers, real people, what is measured, and what only a real iPhone, television and Mac can show | service (its manager) | now: proposed at 12:45, and in five lines at 18:22 | The head agent puts it into the plan; every line of it is done once and signed |
| L3 | The television says how many got a question right, and who was quickest, but not who | running (`gotIt()` in run.js), service (`got()` in worker/friends.js), questions (how it looks) | next | With up to six playing, the names of those who got it are on every screen. Agreed: `got.who`, the names of those who got it, quickest first and then in the order of the teams, only with six or fewer playing and at least one right, and never before the answer. After S1, all in one proof. The look is on the branch `l3`, on top of Q1: gotit.py passed 17:58, 159 lines, pictures seen by the manager. Agreed 18:30: the look goes out with Q1, and `got.who` in friends.js and run.js together after P3, with a proof of their own |
| S8 | A page that breaks says so by itself (decided by the owner). It sends: which page and its version, what broke (`crash`: an error; `empty`: nothing to see for more than a second; later `dead`: a button that does nothing, by its id), the kind of error with our own file, line and column, the kind of screen, the browser and its version, the size of the screen to the nearest ten, camera and keyboard on or not. Never the words of an error, an address, a code, a key, a name, anything typed, or who is signed in | playing (the script), service (POST /api/broke, a limit by the day, kept 30 days), making (the owner's page) | next, after L2 | The script loads first and by itself, and can never be why a page breaks; three from a page at most, the same one once; when sending fails nothing is said; a test for each kind, and one that nothing private is in what is sent; it is named on the privacy page (P8) |

## Being done

| | Job | Owner | When | Done when |
|---|---|---|---|---|
| L6 | In a quiz that runs itself, one near answer without a mark keeps everybody waiting up to 40 seconds before the final scores | running | now | The controls say that everybody waits, what for, and have one button that goes on without it |
| L7 | On iOS 18.6 the page and Safari move each other by 19 pixels three times when a box in a list is tapped | playing | next | It stands still from the first moment, on the simulated phones too |
| L8 | Note under the question: one that finds no room mustn’t come up over the next question | playing, `note-on-live` | now | together.py, and a note is gone when its question is |
| M2, M3 | Games with friends on a small television or phone: the right answer whole, one’s own line not cut off | making, in `night7b` | now | crowd.py right in `long`, `bluff` and `hard`, 2 to 12 people |
| M4 | Sizes that go back and forth for ever on a game’s television (4 of 400,000 pretend layouts) | making | next | A stop that ends any such circle |
| M1 | Somebody new makes a quiz, runs it, ends it, starts it again and finds it the next day, on a phone, without help | making | next | The list of what still makes somebody new stop, after a walk of what is live now |
| Q3 | Half each: a round that the phones of one team play together (chosen by the owner) | questions, the creative lead | waits | The owner tries it on paper with somebody first; then the build |
| T1 | A real iPhone plays quizzes at night, on the owner’s own terms | television | now | The file for the owner is read by the head agent; five minutes together; then the first night |
| T2 | Every kind of question on simulated phones, iOS 18.6, 26.2 and 27, cameras on and off | television | now | Left: one question up on 27, a player with cameras |
| S1 | The proof side by side on GitHub: 13 parts, 5 to 10 minutes | proof | done, 27 Dec | Left: why `run-2` fails now and then |
| S7 | The daily run of every test there is, read to its end | proof | next, after the night’s releases | Each red one has an owner by the morning |
| X1 | Lines of the owner’s own quiz in published tests, and one in the example for pasting | playing, `own-lines` | now | None left in the files; the history is the owner’s to decide |

## Done

| | Job | Owner | Live |
|---|---|---|---|
| | Pictures in a question as large as the phone allows, also while typing; an answer keeps the step it came at | playing | 28 Dec 02:19 |
| | The question stays in sight while typing on iOS 26; answers and drawings go after a year; words not cut in two (L1u); five questions for the new year | playing, service, questions | 28 Dec 02:07 |
| | A camera turned on halfway lets nobody new onto the call without a yes | service, playing | 28 Dec 01:29 |
| | A quiz that runs itself waits when nobody is there | running, playing | 28 Dec 01:05 |
| | Letters still being typed don’t land in the next question; answers and who got them in games with friends | playing, making | 28 Dec 00:20 |
| Q1, Q4 | Two drawing teams mark each other out of five; one No for all; the last question of a game with friends is of another sort | questions, running | 27 Dec 23:20 |
| | A press counts for the button the finger went down on; 49 questions; children’s quizzes start without cameras | playing, questions, making | 27 Dec 22:27 |
| S1 | The new long proof | proof | 27 Dec 19:10 |
| L1, L1d to L1t | The walk through the owner’s own quiz: Back takes back the last press, Pause, Go to…, and the rest found on it | running, playing | 27 Dec 18:58 |
| L2 | The foot of a phone in two rows | playing | 27 Dec 17:49 |
| S5, first part | A test of every kind there is runs each night, and after each release that touches pages, on what is live. The first one ran 20:53: what was red is with its owners | service (its manager), proof | begun 27 Dec |
| M1d, M1e, M1g | An empty round is left out; Done at the foot of a round; a simpler first page and form for a new quiz; the home page begins with the quiz to go on with; "Play it again" on the card of a played quiz | making | live, 27 Dec |
| M1c | "Play these 10 questions" in "A quick game now" plays them, and says how the others come in | making | proved 12:14, 3500fae, pages only |
| S4 | At most two tests at a time, a third while the machine is quiet, none without enough memory; one order for everybody; it says who has the places and who waits | proof (given 11:05, on the hub 11:19, the order and the third place 12:00) | on the hub, nothing for the players |
| M1a | A ready-made round added from a round's own page no longer takes the place of the questions already written there | making | ready, 7797c48, pages only |
| M1b | Enter in the quiz's name goes on to "Are you playing too?", and only the button makes the quiz | making | ready, 2d81a66, pages only |
| Q2 | Fifteen new ready-made questions: `first` has 12 easy ones, `sort` 13 hard ones | questions | 27 Dec 10:55 |
| S3 | A copy builds the pages of the new address without "THE DAYS WERE NOT CARRIED OVER"; publishing still stops on it | service | 27 Dec 10:55 |
| L1c | Back and Go to… are two buttons beside the yellow one on every screen of the controls | running (from 11:03, on the hub 11:57; maker.py and hand.py passed 12:03) | ready, e575557 |
| L4 | After a buzz on a television a line says to type the answer, and goes when it is sent | television (given 10:39, on the hub 12:03) | ready, a71f3bd |
| L1a | Whoever plays and runs a quiz has Back, Next and Go to… under the opening, the pretend restart and the winners' show | playing (said 30 minutes, given 10:48, on the hub 11:20, all six tests through 11:57) | 27 Dec 11:59 |
| L1b | On an upright phone with its camera on, the controls went into two columns, from round 2 on and at every bonus question, and Next ran off the edge | running (given 10:49, on the hub 11:01; had said 20 minutes) | 27 Dec 11:03 |
| | Back, Pause, Next and Go to… for whoever plays and runs the quiz; starting again | running, playing | 27 Dec 10:20 |
| | A list of questions has the time of as many, and nobody is cut off while typing | running | 27 Dec 10:20 |
| | The empty screen on a phone with its camera on, while its keyboard is up | playing | 27 Dec 09:48 |
