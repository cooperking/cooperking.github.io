// Draws every picture and writes the pack that asks about them: node maker/pictures/make.mjs. The countries need d3-geo, topojson-client and world-atlas from npm; ATLAS is the package.json of the folder that has them. LOOK=folder writes each picture there as well, with a list
import fs from 'node:fs'; import { pictures, questions } from './lib.mjs';
for (const f of (process.env.ONLY || 'countries flags signs puzzles series spot stars').split(' ')) await import(`./${f}.mjs`);
const site = new URL('../site/', import.meta.url), used = new Set([...JSON.stringify(questions).matchAll(/"(pic-[a-z0-9]+)"/g)].map(m => m[1])), l = Object.entries(pictures).filter(([id]) => used.has(id));
const row = ({ in: in_, lv, age, f, ...q }) => JSON.stringify({ lv, ...(in_ ? { in: in_ } : {}), ...(age ? { age } : {}), ...(f ? { f } : {}), ...q });
if (!process.env.ONLY) {
  fs.writeFileSync(new URL('library-pictures.json', site), `{"q":[\n${questions.map(row).join(',\n')}\n]}\n`); fs.writeFileSync(new URL('pictures.json', site), `{\n${l.map(([id, p]) => `${JSON.stringify(id)}:${JSON.stringify(p.svg)}`).sort().join(',\n')}\n}\n`);
  const f = new URL('library.js', site), t = fs.readFileSync(f, 'utf8'), kinds = [...new Set(questions.map(q => q.y || (q.o ? 'choice' : 'text')))]; fs.writeFileSync(f, t.replace(/(\{id:'pictures',.*?n:)\d+(.*?kinds:)\[.*?\]/, `$1${questions.length}$2['${kinds.join("','")}']`));
}
if (process.env.LOOK) { const d = process.env.LOOK; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); for (const [id, p] of l) fs.writeFileSync(`${d}/${id}.svg`, p.svg); fs.writeFileSync(`${d}/list.txt`, l.map(([id, p]) => `${id}\t${p.name}\n`).join('')); }
const size = l.reduce((s, [, p]) => s + p.svg.length, 0); console.log(`${questions.length} questions, ${l.length} pictures, ${Math.round(size / 1024)} KB, the biggest ${Math.max(...l.map(([, p]) => p.svg.length))} bytes: ${l.sort((a, b) => b[1].svg.length - a[1].svg.length)[0][1].name}`);
