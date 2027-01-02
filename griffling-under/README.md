# What's underneath

A demo of Griffling's own look, to try by hand. Every screen is a flat sheet with its words cut out of it, so they're the colour of whatever's underneath. Wherever another colour shows at an edge, the sheet can be pulled there.

It runs on Griffling itself. `engine.html` opens `../griffling-new/` out of sight, and `under.js` asks it for the jobs, looks, steps, reasons and moods, and draws them. It reads what's saved on the device and writes nothing.

- `MOODS` in `under.js`: each mood's sheets, how far off level they are, how fast they move and how much they spring. A mixture takes its sheets from each mood by share.
- `SETS`: which edges a sheet has. They change from sheet to sheet, and with the mood.
- `cutting`, `folding`, `tearing`, `throwing`, `closing`, `mixing`, `visiting`, `copying`: the ten ways in. Each stays open until its words are pressed, can be pulled back by hand, and shows the same thing every time it's opened. Turn over is a fold pulled right across, and shake is a throw that's held on to.
- `mooding`, `drawer`, `strips`, `breathing`, `begin`, `finished`: everything else.
