// The service as it is, run on this machine with a stand-in for what sends its emails (mailbox.js), so that a test can read them.
// npx wrangler dev ../tests/posted.js --config wrangler.toml, in worker/, with MAILER_URL and MAILER_KEY in .dev.vars. Without this file in the command wrangler has a stand-in of its own, which takes every email and says so in its log
// What is published is worker/, whose main file is worker.js: this file isn't part of it, and nothing there knows of it
import service, * as all from '../worker/worker.js';
import { mailbox } from './mailbox.js';
const posted = Base => class extends Base { constructor(ctx, env) { super(ctx, mailbox(env)); } };
export const Quiz = posted(all.Quiz), Desk = posted(all.Desk), Purse = posted(all.Purse), Room = posted(all.Room);
export default { ...service, fetch: (req, env, ctx) => service.fetch(req, mailbox(env), ctx) };
