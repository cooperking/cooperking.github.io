// Lets Node load the service's files as they are: a stand-in for 'cloudflare:workers', and question packs read as modules
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
registerHooks({
  resolve: (name, about, next) => name === 'cloudflare:workers' ? { url: 'stand-in:workers', shortCircuit: true } : name.endsWith('.json') && about.parentURL?.startsWith('file:') ? { url: new URL(name, about.parentURL).href, shortCircuit: true } : next(name, about),
  load: (url, about, next) => url === 'stand-in:workers' ? { format: 'module', source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }', shortCircuit: true } : url.endsWith('.json') ? { format: 'module', source: 'export default ' + fs.readFileSync(fileURLToPath(url), 'utf8'), shortCircuit: true } : next(url, about)
});
