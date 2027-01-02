# Griffling

A way into a job you have to do. It makes the daunting seem doable and the boring seem interesting, by cutting the job up until there's a piece you'd do.

Everything in it is paper, and everything anybody does is take a piece out.

1. **The job in your head.** What's typed comes back as a sentence with the worries stuck to it ("all of it," "on your own,"), to be pulled off. A call or a message comes back as the over-sorry version of itself, and what's left after the pulling is the line to say. Nothing pulled off is stored.
2. **The job as it is.** A photo to cut, writing to black out, a pile of sheets, or a number to ring.
3. **One piece.** It stays on the screen while it's being done. Smaller, Later and Clock are there; nothing counts unless it's asked to.
4. **Today.** Each finished piece sticks to one picture, which starts empty every day. Old days are kept, and one of them is on the first page whenever today's is empty. No scores, streaks or reminders.

It runs in the browser, without AI, and works offline once opened.

## What fingers do to a photo

| | |
|---|---|
| draw round something | it lifts out |
| draw across | it's in two: touch the half to keep |
| draw across fast | it tears |
| hold | everything that colour comes |
| flick | it's only its colours: touch one |
| turn a corner over | that bit's out of the way |
| scribble | a piece drops off by itself |
| two fingers, apart | closer |
| two fingers, twisted | the back of it: a fact about that kind of job |
| touch a hole | a new photo goes in it |

Each is shown once by a drawn hand, until it's been done (`griffknows`). "What fingers can do", in Yours, lists them.

## Moods

The middle of the disc is where it starts. Round it are Playful, Curious, Restless, Serious, Fed up and Tired; anywhere between two is a mixture (`blend()` in `mood.js`). The mood changes what happens, not only the colours:

- Playful: sillier worries, and make-believe
- Curious: a photo opens as its colours, and there's a place to guess what will be found
- Restless: a piece is cut by chance straight away
- Serious: words only, with no eyes, torn edges or voices
- Fed up: what's cut is thrown out, and what's left is kept
- Tired: one small piece, straight away

## Who has eyes

A piece has eyes once somebody's picked it, and then it speaks. Where the job is clearing things out, the gap has the eyes, so nobody's asked to throw away something that's looking at them (`LEAVING` in `heads.js`).

## Opening it with a job

`#job=Ring%20the%20vet&s=Find%20the%20number%7Cbefore%20you%20dial%7C2`

`job` is the job. Each `s` is one step: an instruction, its ending and its minutes, separated by `|`. Up to 12 steps, everything URL-encoded. `#open=ID` opens a job that's already there.

## What's kept, and where

In the person's own browser: jobs (`snipmine`), pieces out or waiting (`griffbits`), what's been done (`griffdiary`), where they are (`griff8`), the mood (`griffmoods`) and sound (`snipsound`). Photos and cut-outs are in IndexedDB (`griffling`, `pics`), made smaller first. Photos never leave the device. Nor does a job somebody would rather not name.

Nothing needs an account. Signing in, with a code sent by email, keeps jobs, waiting pieces and what's been done the same on every device. The service is the Cloudflare Worker in `_griffling/worker`, put in place by `.github/workflows/griffling.yml`; its emails are counted with Griffquiz's.

## Claude

Connecting Claude gives a private address to add to Claude as a custom connector. With it Claude can list the jobs and take one to pieces, on that person's own Claude account. Once it's connected, a job somebody has put in themselves offers Claude first. Ready-made jobs never ask, except to go in a new direction. The copy that runs inside Claude as an artifact asks by itself while the worries are being pulled off, and keeps the same jobs through the connector's `sync` tool.

Claude sends the worries (`HEADBRIEF`), what's on the back (`LOOKBRIEF`) and the sheets (`BRIEF`). All three are in `sync.js` and in the Worker: keep them the same. The mood goes with every request (`MOODFOR`).

## Files

- `index.html`, `style.css`, `app.js`: the pages
- `paper.js`: torn edges, the scissors, photos and cut-outs, keeping a day as a picture
- `heads.js`: worries, scripts for calls and messages, creatures' lines, piles that are written out
- `know.js`: works out what a job is from how it's put
- `jobs.js`, `deep.js`: the jobs it knows, with steps and facts. `deep.js` has the ones people put off most, from UK surveys
- `worth.js`: what's in it for somebody, and how an instruction's written once it's done
- `things.js`: the drawings
- `mood.js`, `sound.js`, `sync.js`: the disc, the noises and voices, the account and Claude
- `emoji.js`: words and the emoji that shows them, made from [emojibase-data](https://github.com/milesj/emojibase) 18.0.0 (MIT)
- `nlp.js`: [compromise](https://github.com/spencermountain/compromise) 14.22.1 (MIT), which reads what people type
- `voice.js`, `voice2.js`, `voice3.js`: the same recorded lines in three voices, made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) 82M v1.0 (Apache 2.0, `licences/kokoro.txt`). A line that changes in the code needs recording again, and until then is shown without sound
- `archivo.woff2`: [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font Licence 1.1)
- `jost-700.woff2`: [Jost](https://github.com/indestructible-type/Jost) (SIL Open Font Licence 1.1), for the name
- `icons/`: the logo, drawn like Grifflix's and Griffquiz's: an outlined Jost Bold letter over a short bar
- `sw.js`: keeps a copy for offline use. Change `CACHE` whenever any other file changes

To run it locally: `python3 -m http.server` in this folder.
