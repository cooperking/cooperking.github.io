# The team

John's arrangement (27 December 2026): developers who each look after their own pieces of code, project managers who organise them and work together as a committee, a head agent who hears from the committee, and John, who hears from the head agent. "Via this route we should be able to have quick turnarounds to fix and improve sections but also to coordinate well. Every agent should have regular performance reviews to keep them on track."

## Who is who

| Role | Looks after | Hears from | Reports to |
|---|---|---|---|
| Head agent | What John asked for, what goes live, what he is told | the three managers | John |
| Manager, the live quiz | playing, running, television | those three developers | the head agent |
| Manager, questions and games | questions, making | those two developers | the head agent |
| Manager, service and release | service, proof; the tests, publishing; that reviews are done | those two developers | the head agent |
| Reviewer | reading every change before it goes live, and going through the whole for security, privacy, and use by everybody; has written none of it | the developers and managers | the head agent |
| Creative lead | games and moments that bring people together; everybody's ideas | everybody | the head agent |
| Planner | the business, the apps, the law, what it costs | everybody | the head agent |
| Developer | the files `owners.json` gives them, and no others | | their manager |

`python3 team/who.py FILE…` says whose a file is, which tests go with it and whether it needs the long proof. With no names it takes whatever your copy has changed.

## How a job moves

1. The head agent turns what John said into jobs, in his own words, and gives each to the manager whose area it is in. Something he reported as broken comes before everything else.
2. The manager puts it on `BOARD.md` with one owner, how anybody will be able to tell that it is done, and whether it is **now** (goes live by itself) or **next** (goes with the round).
3. The developer first makes the fault happen as John would meet it: his quiz, his settings, one phone, a camera and a keyboard. Then the cause, the fix, and a test that fails without it. A picture is looked at for anything that can be seen.
4. A change in somebody else's file is asked for, through the managers: what is needed, why, and by when. The owner makes it, or says yes to yours.
5. The developer pushes to the hub, small and whole, and reports to the manager.
6. The manager checks the report against the change (the test fails without it, the picture shows it), and tells the head agent it is ready.
7. The reviewer reads the change: is it right, is it plain, can it be used to do harm, does it lose anything? Notes go to the developer, who mends or answers them. A fault John reported, in pages only, may go live first and be read straight after.
8. The manager for service and release says whether it can go out. The head agent publishes, looks at the live page, and tells John.

**A now job goes live by itself**, as soon as it is proved: not with a batch, and not behind tests that have nothing to do with it. Pages only: the tests `who.py` names. With the long proof: start the proof first and do the rest while it runs.

## Ideas

Everybody has part of each round for their own ideas, about a fifth of it, once their job is done. An idea goes to the creative lead in three lines: what happens, who smiles, what it would take. It carries the name of whoever had it, and they lead the work if John chooses it. A small one that makes a screen warmer or plainer needs no permission but the owner's and the reviewer's.

## The committee

The three managers keep one board. They write to each other when a job touches two areas, before it is begun, and agree who does which part and in which order. If they can't, the head agent decides. At the end of a round each sends the head agent one report: what is done, what isn't, what John should be told, what they need. No more than fifteen lines.

## Reviews

At the end of every round, in `REVIEWS.md`: each manager reviews their developers, and the head agent the managers. Five things are measured, from the board and the git log and not from impressions:

1. **Faults that got to John** in their area since the last review, and which test should have caught each.
2. **Fixes that lasted**: did any come back, or break something else?
3. **Time** from being given a job to its being ready, against what was said.
4. **Whether their report was true**: what was said to be tested was tested, and what wasn't is said.

5. **What they gave beyond the job**: an idea, help to somebody else, a fault found outside their own files.

Each review ends with one thing to do differently, and the next review begins by saying whether it was done. The same thing missed twice: the brief is rewritten, or the area goes to somebody else. The head agent is reviewed too, by the committee.

## John and the head agent

John, 27 December 2026: "we also need to do performance reviews, regular catch-ups and generally have an understanding that we are on the same page for ambitions of what we are producing and the future of this work".

- After each round of work, a catch-up: what went live, what didn't, what he is asked to decide. Short.
- Every Sunday, a longer one: he reviews the head agent by the same measures, and what comes next is agreed. It is written in `REVIEWS.md`.
- `AMBITION.md` says what is being made and for whom: his words, kept apart from what is only inferred. Every brief is held against it, and it changes only when he says so.

## What everybody keeps to

- John talks to the head agent only. Nobody else asks him anything, and nobody sends, buys, publishes or changes an account.
- Nothing that could cost him money. No passwords, keys, answers in plain words or private details in this folder: it is public.
- This folder is public: call people by their part in the quiz, not by name, and John's own quiz just that.
- One name for each thing. Plain words on the screen and in reports.
- Real use before new features. No new feature without a job on the board.
- Four ways to test anything: a guest; the person who made the quiz, on the same browser; one phone only, with a camera and a keyboard; a television. What happened on 27 December is why: every typed answer on a phone with its camera on showed an empty screen, and no test had both.
- The machine has two processors. Every browser script, every large node test and each part of the long proof takes a place, two at a time and a third while the machine is quiet. `python3 tests/place.py` says who has them and who waits. The order: a fault John named, then safety, then the rest, and the short before the long in each. To say which it is: `QUIZ_FOR="named: THE JOB" python3 tests/X.py`, or `python3 tests/place.py --safety "THE JOB" COMMAND`. One test, one place: a list of tests in one script holds everybody up. Nothing is left running, a copy's own service least of all (`bash stop.sh`).
- `python3 team/check.py` is the one command that says whether a change can go out. It sets your copy beside what is live, runs the tests that go with it, each with pages, a service and a mailbox of its own, says whether the long proof is needed, and ends with IT CAN GO OUT or IT CAN'T GO OUT and why. `--proof` runs the proof too, `--list` only says what it would do, `--only TEST…` runs just those. `--there` gives the head agent the command that runs it all on GitHub's computers, and `--from FOLDER` takes what came of that run. This machine is slow when it is busy, and some tests with a clock in them then fail: `--there` is the better way for anything that may be sent. On GitHub's computers "own.py 1/2" is every other part of a test and "own.py 2/2" the rest, and "still own.py" runs it with little movement on every page; here that is `QUIZ_STILL=1`. A test that doesn't look at movement can ask for it itself: `engine.launch(pw,still=True)`. `--daily` gives the head agent the command that runs every test there is on what is live, and with `--from FOLDER` says what came of it.
- The long proof, here: `python3 tests/changeover.py` proves this copy against what is live, in the parts that the change can touch, two at a time. `all` at the end asks for every part. Two versions of your own go in front: `python3 tests/changeover.py OLD NEW`, each a maker folder, a commit or a branch.
- The long proof, on GitHub's computers: one name for each part, and the head agent starts it: `cloud.sh COMMIT "proof run-1" "proof run-2" "proof edit" "proof itself" "proof back" "proof pages-first" "proof service-first" "proof one-phone" "proof kept" "proof deploy" "proof links-pages" "proof links-service" "proof links-both"`. About four minutes there, and fourteen or more here.
- The parts' old names still work, here and there ("proof going back", "proof kept by the browser", "proof run as they did", which is run-1 and run-2 one after the other). A part that is named alone never says SAFE; one that has nothing to tell apart says LEFT OUT and why. The proof as it was is in the hub's branch `old-proof`, started the same way, until it has been compared.
- Tests that you run by hand share your folder's service, so don't run these beside another one there: front.py turns the friends' games off and on for everybody; signin.py needs a service whose clock it can move (tests/clocked.toml); after.py, front.py, makes.py, morning.py, newcomer.py, room.py and signin.py read the last mail that came; room.py uses up the wrong codes that a home may try. `check.py` gives each its own, so there any two can run side by side.
- The tag `live` on the hub is what is published. `git fetch --tags -f` before comparing with it: without `-f` it stays where it was.
- What is on main may be published at any time. What waits for the proof goes on a branch.
- Look at the process, or at what it has written, before saying that something runs or has passed. A test that prints nothing hasn't passed.
