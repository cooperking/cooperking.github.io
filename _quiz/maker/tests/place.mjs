// Holds one of this machine's places (place.py) for the test that imports this, until it ends, however it ends
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const c = spawn('python3', [fileURLToPath(new URL('place.py', import.meta.url)), '--for', String(process.pid)], { stdio: ['pipe', 'pipe', 'inherit'] });
await new Promise(go => {
  let t = ''; const no = () => { console.error('No place was given: tests/place.py stopped'); process.exit(1); };
  c.on('error', go); c.on('exit', no);
  c.stdout.on('data', d => { t += d; for (let i; (i = t.indexOf('\n')) >= 0;) { const l = t.slice(0, i); t = t.slice(i + 1); if (l === 'go') { c.off('exit', no); return go(); } console.log(l); } });
});
process.env.HAVE_SLOT = '1'; for (const x of [c, c.stdin, c.stdout]) x.unref?.();
