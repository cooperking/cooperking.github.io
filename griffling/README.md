# Griffling

A way into a job you have to do. It opens on a crowd of things with eyes. Poke one, and its job becomes something you can handle.

Seven things to do to a page, each a different angle on the same job:

| Action | Angle |
|---|---|
| Cut | the job in parts |
| Bring something in | the job plus a dog, £20, a wet Sunday |
| Fold | two steps that were apart now touch |
| Look from above | the whole job as a map, then as part of a week |
| Tear | one scrap of it |
| Multiply | the same step six ways |
| Look closely | the first thing your hand touches |

It runs entirely in the browser, without AI, and works offline once opened. What people type is kept in their own browser. The one way out is the Claude button, which opens a Claude chat with the job filled in. It's hidden until someone arrives on a link with a job in it, or opens the app once with `#claude` on the end. `#noclaude` hides it again.

## Opening it with a job

`#job=Ring%20the%20vet&s=Find%20the%20number%7Cbefore%20you%20dial%7C2`

`job` is the job. Each `s` is one step: an instruction, its ending and its minutes, separated by `|`. Up to 12 steps, everything URL-encoded. The job joins the crowd and offers itself.

## Characters for new things

A job that's typed in gets its own character. Its main thing is matched to an emoji on the device, flattened to ink, white and one colour, outlined, and given eyes. It's made on the page where the job is typed, and changes with the words. Any object, shape or colour can be used instead, and drawn on, and it can be given its own line and voice. Characters speak with the device's own English voices, each with its own pitch and speed, when sound is on or when they're tapped. Voices that send text to a server aren't used; without a local voice they babble. With sound on, each word appears in the bubble as it's said.

## The way in

A job opens by saying the first bit is hard. There is one breath, then three tiny moves, one at a time, each of which can be made smaller. Then it offers the smallest real step. A job started today opens at its steps instead. "I'd rather not say" does the same without naming the job.

## Angles

The steps come three at a time. Cut, Bring in, Fold, Tear, Multiply, Close up and From above each change the job into something else that can be started. Four of them are offered, each can be used once, and when they are gone only the job is left. The clock starts when it is asked to, or not at all. Finished steps are crossed out for the day, in `griffdone`.

## Mood

A disc with eight moods round it: Funny, Silly, Lively, Brisk, Serious, Calm, Quiet, Wry. Each has its own colours, way of talking, size of step and oddness; they're listed in `MOODS`. Brisk, Serious and Calm have no characters: words alone, one colour, straight lines. Where the disc is left is kept in `griffmood`.

## Doing it

Picking a step starts it: one page with the step, a clock that counts down and then up, and the character. Stop asks once, then stops. The clock follows along at the top of every other page, and leads back. It's kept in `griffrun`. On the other pages the same strip shows the job, and leads to all of its steps.

## Throwing things away

Any job can be binned from its own page or with Bin things on the first page, which also clears everything. A job takes its ideas and progress with it. Ready-made jobs are hidden, in `griffhidden`, and can be brought back. Whatever goes can be put back until the button disappears. The mood and sound settings stay.

## Going back and saving ideas

The back arrow, or the browser's own back, returns to the page before, up to 40 pages. The bookmark saves the page on screen as an idea. Saved ideas are grouped by job, can be reworded, and open the page they came from.

## Files

- `index.html`, `style.css`, `app.js`: the app
- `jobs.js`: the jobs it knows: steps, questions, characters' lines
- `things.js`: the drawings, the crowd, the things that can be brought in, ready answers
- `emoji.js`: words and the emoji that shows them, made from [emojibase-data](https://github.com/milesj/emojibase) 18.0.0 (MIT)
- `nlp.js`: [compromise](https://github.com/spencermountain/compromise) 14.22.1 (MIT), which reads what people type
- `archivo.woff2`: [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font Licence 1.1)
- `jost-700.woff2`: [Jost](https://github.com/indestructible-type/Jost) (SIL Open Font Licence 1.1), for the name
- `icons/`: the logo, drawn like Grifflix's and Griffquiz's: an outlined Jost Bold letter over a short bar
- `sw.js`: keeps a copy for offline use. Change `CACHE` whenever any other file changes

To run it locally: `python3 -m http.server` in this folder.
