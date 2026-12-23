// Live link for the quiz: the control page sends finished screens, and every player's page shows the latest one.
import { DurableObject } from 'cloudflare:workers';

const KEY_HASH = '3458f0c549c3fb22a0596fba3cc14c63587046f9a9f19e77fbeb2f303c08ce81';
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    const frame = await this.ctx.storage.get('frame');
    if (frame) server.send(JSON.stringify({ frame }));
    this.count();
    return new Response(null, { status: 101, webSocket: client });
  }

  // Tells the control page how many players are connected
  count(leaving) {
    const all = this.ctx.getWebSockets().filter(w => w !== leaving && w.readyState === 1);
    const isHost = w => w.deserializeAttachment()?.host;
    const text = JSON.stringify({ players: all.filter(w => !isHost(w)).length });
    for (const w of all) if (isHost(w)) w.send(text);
  }

  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > 200000) return;
    let m;
    try { m = JSON.parse(text); } catch { return; }
    if (typeof m.key === 'string') {
      const sum = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('host:' + m.key)));
      if (sum !== KEY_HASH) return ws.close(4001, 'wrong key');
      ws.serializeAttachment({ host: true });
      this.count();
    } else if (m.frame && ws.deserializeAttachment()?.host) {
      await this.ctx.storage.put('frame', m.frame);
      const out = JSON.stringify({ frame: m.frame });
      for (const w of this.ctx.getWebSockets()) if (w !== ws && w.readyState === 1 && !w.deserializeAttachment()?.host) w.send(out);
    }
  }

  webSocketClose(ws) { this.count(ws); }
  webSocketError(ws) { this.count(ws); }
}

export default {
  fetch(req, env) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Quiz live link', { headers: { 'content-type': 'text/plain' } });
    return env.ROOM.get(env.ROOM.idFromName('quiz')).fetch(req);
  }
};
