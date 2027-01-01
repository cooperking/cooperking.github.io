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

## Going back and saving ideas

The back arrow, or the browser's own back, returns to the page before, up to 40 pages. The bookmark saves the page on screen as an idea. Saved ideas are grouped by job, can be reworded, and open the page they came from.

## Files

- `index.html`, `style.css`, `app.js`: the app
- `jobs.js`: the jobs it knows: steps, questions, characters' lines
- `things.js`: the drawings, the crowd, the things that can be brought in, ready answers
- `nlp.js`: [compromise](https://github.com/spencermountain/compromise) 14.22.1 (MIT), which reads what people type
- `archivo.woff2`: [Archivo](https://github.com/Omnibus-Type/Archivo) (SIL Open Font Licence 1.1)
- `jost-700.woff2`: [Jost](https://github.com/indestructible-type/Jost) (SIL Open Font Licence 1.1), for the name
- `icons/`: the logo, drawn like Grifflix's and Griffquiz's: an outlined Jost Bold letter over a short bar
- `sw.js`: keeps a copy for offline use. Change `CACHE` whenever any other file changes

To run it locally: `python3 -m http.server` in this folder.
