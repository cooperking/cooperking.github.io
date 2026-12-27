# Reviews

## Before the team: the head agent, 27 December 2026

- **Faults that got to John** in two days: buzzers that took no typed answer; which-is-which and the drawing game when the computer ran them; the television's square at the old address; no way only to watch on a television; every phone playing the sound; an empty screen while typing with a camera on; ten cryptic clues in 50 seconds; no way back for whoever plays and runs a quiz. He found each within minutes of playing.
- **Which test should have caught them:** none tried what he does: his own quiz, made and played by the same person, on one phone, with its camera on. They tried each part, alone.
- **Time:** reported at 09:04, the empty screen was put right by 09:48 and the controls by 10:20. The first was one line, and it waited ten minutes behind tests that had nothing to do with it. Replies came at the end of long pieces of work.
- **Whether the reports were true:** mostly. One said that John had stopped the work, and he hadn't. One blamed the network for the television's square, and it was wrong.
- **Never tested:** a real iPhone, a real Fire Stick.
- **To do differently:** play it as he does first. Publish a small fix by itself, at once. Tell him as each thing goes live.

## Questions and games, first round, 27 December 2026, 10:35 to 12:05

By the manager, from the board, the git log and the tests I ran again.

### Questions

- **Faults that got to people:** none known in this area in the round.
- **Fixes that lasted:** Q2 has been live since 10:55 and nothing has come back. One question of fifteen was sent back before it went out, as sources differ on who was first. Q1 isn't live.
- **Time:** Q2 was pushed at 10:50, corrected at 10:52, and live at 10:55, about 20 minutes after it was given. Q1 was committed at 11:33, 43 minutes after it was begun. No time was said before either: I didn't ask.
- **Whether the report was true:** yes. I ran library, spelling, days and kinds again and had the same figures, and kinds failed without Q1 as reported. What wasn't tested was said without asking, and which facts were the least sure. One statement was wrong, about which games need three people; the developer checked it again and put it right unasked. Nothing hung on it.
- **Good:** thought of controls and phones of two versions at once, and tried all the ways round, before anybody asked.
- **To do differently:** one test, one place. A list of six held one of the two places for eleven minutes while others waited.

### Making

- **Faults that got to people:** a ready-made round took the place of questions already written. It is older than the team, and making found it. No test had ever written a question first and then added a round; newcomer.py does now.
- **Fixes that lasted:** too early to say. The reviewer found one hole in 3500fae (a window closed too soon), to be mended.
- **Time:** the list from reading took under ten minutes. The fix for lost questions was committed at 10:56 and shared at 11:03, after I asked. No times were said before: I didn't ask.
- **Whether the report was true:** yes, and twice it corrected itself. It said that room.py hadn't run, and held its own piece back for it.
- **Good:** a real walk, on one phone, with the keyboard up. It also found two faults in the live quiz's area.
- **To do differently:** share a finished piece at once and begin fewer. At 12:05 eight commits waited in its own copy, and none had been through its tests as it stands.

### The manager

To do differently: ask for a time with every job, and say in the first brief that only one test may wait.

## The live quiz, first round, 27 December 2026, 10:39 to 12:05: by its manager

Times are the hub's clock. "Given" is when my message went.

### running

- **Faults that got to John** in this area: none that I have been told of since 10:50. Found in it before he met them, or without his saying so: the controls going to pieces on an upright phone (L1b). upright.py now looks for it. room.py and changeover.py open the controls inside the players' page too, but neither looked at whether the buttons were whole on a phone.
- **Fixes that lasted:** L1b has. evening.mjs had failed since the morning's change to the titles, on what was live too, and running hadn't been asked to run it: the test was out of date and is right again.
- **Time:** L1b given 10:49, on the hub 11:01, said 20 minutes. L1c from 11:03 to 11:57; the last estimate was 15 minutes at about 11:34, and it took 22.
- **Whether the report was true:** yes. It said by itself that own.py had been cut off, that upright.py hadn't been seen to fail on the version before L1c, and that the laptop hadn't been looked at for L1b. The first of these came after L1b was live.
- **To do differently:** finish the walkthrough to the end of the quiz before the next change to run.js, and write the list. It stopped at round 4 and there is no list.

### playing

- **Faults that got to John:** none that I have been told of since 10:50. L1a (nothing to press during the shows) was in its own first pictures, and I pointed to it before it did. stage.py now looks for it.
- **Fixes that lasted:** L1a has, so far: live since 11:59. One name was set without being declared (`was`); harmless, and put right in the next push.
- **Time:** L1a said 30 minutes, given 10:48, committed 11:02, on the hub 11:20, its last test through at 11:57. Nearly all after 11:20 was waiting for a place. L2 said 40 minutes from 11:35 and isn't on the hub at 12:05.
- **Whether the report was true:** yes, with two slips it told me of itself: times that were guessed, and a result lost to its own filter. It said that its test stops at the second check on the old version, so that the later ones haven't been shown to fail.
- **To do differently:** play the quiz through to the end first. The five worst were asked for and haven't come: one round was begun, and typing in it was right.

### television

- **Faults that got to John:** none that I have been told of since 10:50.
- **Fixes that lasted:** too early to say. L4 reached the hub at 12:03.
- **Time:** L4 and L5 given 10:39, and no estimate asked for. L4 took until 12:03. About half an hour of that was my doing: I told it to keep off the browser while two tests were running, when the queue does that by itself. The part for "Safe for strangers" was given at 11:29, written by 11:40 and pushed at 12:02.
- **Whether the report was true:** yes. It said each time what had not been run. For L4 the test on the old pages gave exactly the two failures it should.
- **What was good:** it found two more ways that a name went out before Join, which nobody had asked about.
- **To do differently:** an estimate with each job, in two numbers: the work, and the waiting.

### What I would do differently

- The walkthrough was to be the whole quiz, and I let both leave it for the first fault. The faults were real, but nobody has yet seen the end of the quiz and starting again as John would. That is first in the next round.
- I kept television waiting with a rule that wasn't needed.
- I ran none of the tests again myself. I read the output of maker.py, hand.py, buzz.py, back.py, room.py and keyboard.py, read each change, and looked at the pictures.

## Service and release, first round, 27 December 2026, 10:35 to 12:10: by its manager

Times are from the git log.

### service

- **Faults that got to John** in this area: none that I have been told of. The reviewer found two that were older than the team, and service found more of the same kind when it looked further.
- **Fixes that lasted:** too early to say. The days (live 10:55), the invitations (live 11:44) and the limit on codes (live 11:59) have not come back.
- **Time:** the days took ten minutes. The invitations were asked for within 20 minutes and were on the hub at 11:04, but live only at 11:44. The limit on codes was written at 11:20, on the hub at 11:48 and live at 11:59. Nearly all the rest was waiting for places and for the proof.
- **Whether the report was true:** twice it was not, and both times it said so itself. It reported four checks as running that had never started, which cost about ten minutes, and it wrote that a lost quiz could be found again by hand, which was a guess; it then built the way. It also found that people.py, which had "passed" for everybody, has no test in it, and refused to count it.
- **Beyond the job:** a second look at its own mend, which wasn't enough at first; trying both cases in which somebody could lose a quiz, which changed a decision; and what one quiz uses of the plan.
- **To do differently:** look at the process before saying that something runs, and compare with the tag `live` only after fetching it.

### proof

- **Faults that got to John:** none. It began at 11:05.
- **Fixes that lasted:** the rule for places has held since 11:19: never more than two, and nothing has been killed for lack of memory since. The third place hasn't been given yet, so nobody knows whether a test fails beside two others.
- **Time:** the rule for places took 14 minutes, the order and the third place six from being asked. The quick proof, which John's complaint was about, isn't done: it has run on one saved quiz. No time was asked for or said.
- **Whether the report was true:** yes. It said that it had run a test outside its own queue, that it had spoilt a run by stopping its own servers, and it didn't call that run a pass.
- **Beyond the job:** it found that evening.mjs had been failing on what is live, tested the rule about ready-made questions that I had only read, and asked before touching folders that nobody had named.
- **To do differently:** S1 before anything else that isn't safety. Say a time for each piece.

### The manager

- John asked why everything takes longer, and at the end of the round the long proof still takes 25 minutes. Safety came first, rightly, but for half an hour I had one developer for all of it.
- Twice I wrote that something was there or was running when my own command hadn't gone through. I had one part of the proof run twice, by two people.
- A change of one hour's work waited longer for places than it took to write. The order of the queue should have been a rule from the start, and not something to ask me for.
- I ran the parts of the proof for the invitations, the codes and the link myself, and the test of the places. I read every change to the service that went live. I didn't run run.mjs, friends or joining again.
- **To do differently:** ask for a time with each job, and start the proof when a change is written, not when it is on the hub.
