# Griffling

It looks like Griffquiz's sister: one sheet, cut by straight lines into flat pieces of colour, one thing in each, in one font. `sheet.js` cuts the screen and makes the words as big as each piece has room for. Drawing a line through a job cuts the screen along that line; drawing one through either half cuts that half.

Characters, and their voices, come with Playful. Anybody who'd like them everywhere turns them on by the disc (`griffwho`). They're never on the first page.

A way into a job you have to do. Say what it is, or ask for a few options, and it becomes something you can handle.

Each job is a thing you can handle, and what you do to it decides what comes out: something true about the job that's easy to miss, and something to try because of it that can't be known until it's tried. There are ten ways in:

| Do this to it | Way | What comes out |
|---|---|---|
| draw a line through it | cut | two halves, and a choice of one |
| pull it | tear | the job with something left out |
| push an edge over | fold | two parts of it next to each other |
| tap it four times | many | four things to find out, and a choice of one |
| hold it, or spread two fingers | down | something that only shows close up |
| throw it, or pinch it smaller | up | what it's part of |
| turn a circle on it | turn | the back of it, or the end first |
| shake it | shake | something that's come loose |
| drop one of the drawings at the side on it | blend | a question to ask about it |
| leave it alone | bring | somebody else looking at it |

What's being cut is the job itself: its own words, set as tight as a poster, with the character standing on them. In Serious it's the words alone. "Use a photo" puts a photo of the real thing there instead, and all ten work on that too. Photos stay on the device (IndexedDB, `griffling`, `pics`).

Before anything's been done to it, the things people add in their heads are stuck to it ("all of it", "on your own"). They pull off. Which have gone isn't kept.

`matter.js` works out where every piece is. Each cut follows the line that was drawn, and what's left is made as big as there's room for.

"Show me how" on the first page goes through all ten, with a hand that does each one first.

Doing something else to it carries on from there: the second thing changes what came out of the first, and the third changes that. "Put it all back" starts again. Serious has no characters, so there the job's own words are cut, folded and torn.

Whatever's done to the job is done to its steps (`remake()`): cutting leaves that half's, tearing drops one, folding pairs them, turning runs them backwards. "Call it done" finishes a job whenever somebody says so.

Everything that's done goes on the done list (`diary`), in the past tense, along with the tiny moves and anything typed in. It starts empty each day. Somebody can guess how a thing will be and say how it was, and the app tells them what their own guesses show. There's no score, no streak and nothing owed. A day's list is drawn as one poster (`poster()`), cut into a piece for each thing, with what was cut up on the way shown as it was left. "As a list" shows the details.

What comes out is a fact about that kind of job or a question about the job itself. Only the Playful mood pretends.

Return does one of them for anybody on a keyboard. Poking the character while a job's under way gets a different way to do it, and anything found can be kept: it comes back the next time the job's opened, and goes to Claude when Claude looks.

`looks.js` holds them for each kind of job. Plain steps are there for anybody who asks.

It runs in the browser, without AI, and works offline once opened. What people type is kept in their own browser unless they sign in or press Claude.

## Opening it with a job

`#job=Ring%20the%20vet&s=Find%20the%20number%7Cbefore%20you%20dial%7C2`

`job` is the job. Each `s` is one step: an instruction, its ending and its minutes, separated by `|`. Up to 12 steps, everything URL-encoded. The job joins the crowd and offers itself.

## Characters for new things

A job that's typed in gets its own character. Its main thing is matched to an emoji on the device, flattened to ink, white and one colour, outlined, and given eyes. It's made on the page where the job is typed, and changes with the words. Any object, shape or colour can be used instead, and drawn on, and it can be given its own line and voice. Characters speak their lines aloud when sound is on or when they're tapped, and each word appears as it is said. The lines are recordings of one small voice (`voice.js`, fetched the first time it's needed), played a little higher or lower for each character. A line somebody writes themselves is read by the device instead.

## The way in

The first page has one box to say or type the job in. Speak uses the browser's own speech recognition, which may send the sound to the browser's maker. A ready-made job lands in the same box, to be changed; `Change the steps` rewrites the steps of any job. A job opens by saying the first bit is hard, and breathing: four seconds in, six out, for as long as it's wanted. Then three tiny moves, each of which can be made smaller, down to just breathing. Then the smallest real step. A job started today opens at its steps instead. "I'd rather not say" does the same without naming the job.

## What the steps are

`kindOf` and `FITS` in `app.js` decide what a job is from how it's put, and `KINDS` holds the steps for each, in order. Anything they don't know goes by the jobs in `jobs.js`, or gets steps that suit any job. Several jobs typed together become a choice of which to do first. The mood is always the one that's been picked, whatever the job.

## Looks

A job opens on a look after the breathing (`look()`), and each look is used once before they come round again. "Too big" leads to three tiny moves. What Claude is asked for is `LOOKBRIEF`, in `app.js` and in the Worker: keep the two the same. The clock starts when it is asked to, or not at all. Finished steps are crossed out for the day, in `griffdone`.

## Mood

The middle of the disc is where it starts. Round it are Playful, Curious, Restless, Serious, Fed up and Tired. Each has its own colours, shapes, way of talking, size of step and oddness, listed in `MOODS`. Serious has no characters. Where the disc is left is kept in `griffmoods`.

## Signing in, and Claude

Nothing needs an account. Signing in, with a code sent by email, keeps jobs, ideas and today's ticks the same on every device. The service is the Cloudflare Worker in `_griffling/worker`, put in place by `.github/workflows/griffling.yml`; its emails are counted with Griffquiz's. A job somebody would rather not name is never sent.

Connecting Claude gives a private address to add to Claude as a custom connector. With it Claude can list the jobs and put steps in, using that person's own Claude account. `#open=ID` opens a job. Once it's connected, a job somebody has put in themselves asks for Claude before anything else, with room to say which way it should go. Ready-made jobs never ask: "New direction" is there when somebody wants to change one. The copy that runs inside Claude as an artifact asks by itself while the breathing goes on, and keeps the same jobs through the connector's `sync` tool. The mood that's been picked goes with every request (`MOODFOR`). A spot on the disc is a mixture of the moods near it (`blend()`): the colours, how often a character is garbled, how often there's make-believe, and what Claude's told all go by the shares. What makes good steps is `BRIEF`, in `app.js` and in the Worker: keep the two the same.

## Doing it

Picking a step starts it: one page with the step, a clock that counts down and then up, and the character. Stop asks once, then stops. The clock follows along at the top of every other page, and leads back. It's kept in `griffrun`. On the other pages the same strip shows the job, and leads to all of its steps.

## Throwing things away

Any job can be binned from its own page or with Bin things on the page of your own jobs, which also clears everything. A job takes its ideas and progress with it. Ready-made jobs can't be binned. Whatever goes can be put back until the button disappears. The mood and sound settings stay.

## Going back and saving ideas

The back arrow, or the browser's own back, returns to the page before, up to 40 pages. The bookmark saves the page on screen as an idea. Saved ideas are grouped by job, can be reworded, and open the page they came from.

## Files

- `index.html`, `style.css`, `app.js`: the app
- `jobs.js`: the jobs it knows: steps, questions, characters' lines
- `looks.js`: ways of looking at each kind of job
- `deep.js`: the jobs people put off most, from UK surveys, with ten or so looks at each, steps, tiny ways in and how to recognise them
- `worth.js`: what's in it for somebody, for every kind of thing to do, and how an instruction's written once it's done
- `matter.js`: the cutting, folding and tearing, setting words as a poster, and keeping photos
- `heads.js`: what people add to each kind of job in their heads
- `mix.js`: the facts, questions and reactions behind the ten ways
- `things.js`: the drawings, the crowd, the things that can be brought in, ready answers
- `emoji.js`: words and the emoji that shows them, made from [emojibase-data](https://github.com/milesj/emojibase) 18.0.0 (MIT)
- `nlp.js`: [compromise](https://github.com/spencermountain/compromise) 14.22.1 (MIT), which reads what people type
- `voice.js`, `voice2.js`, `voice3.js`: the same recorded lines in three voices, made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) 82M v1.0 (Apache 2.0, `licences/kokoro.txt`). A line that changes in the code needs recording again, and until then is shown without sound
- `jost.woff2`: [Jost](https://github.com/indestructible-type/Jost) (SIL Open Font Licence 1.1), for everything
- `icons/`: the logo, drawn like Grifflix's and Griffquiz's: an outlined Jost Bold letter over a short bar
- `sw.js`: keeps a copy for offline use. Change `CACHE` whenever any other file changes

To run it locally: `python3 -m http.server` in this folder.

## When a line can come up

`when.js` says when a line makes sense: the kinds of job it suits, what the job has to say or mustn't, the hours it suits, and what it can be added to. A line that isn't in there can come up for any job of its sort. `suits` in `app.js` checks it.

## Passkeys

Once somebody's signed in they can add a passkey, and after that sign in with a face, a fingerprint or the device's own code. The service keeps the public half only. A passkey belongs to the address it was made at, so moving Griffling to another address would mean adding new ones.
