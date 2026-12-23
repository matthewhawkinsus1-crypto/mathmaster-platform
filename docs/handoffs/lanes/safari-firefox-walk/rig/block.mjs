// Every request a page makes goes through here: local ones pass, all others are aborted and logged.
import fs from 'node:fs';
const LOCAL = /^(https?|wss?):\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)|^(data|blob|about):/;
export const guard = async (context, log) => {
  const note = (row) => fs.appendFileSync(log, `${JSON.stringify({ at: new Date().toISOString(), ...row })}\n`);
  // A new window's first request and a service worker's have no frame to name: asking for one throws.
  const from = (q) => { try { return q.serviceWorker?.() ? 'a service worker' : q.frame().url(); } catch { return 'a new window'; } };
  await context.route('**/*', async (route) => { const q = route.request(); if (LOCAL.test(q.url())) return route.continue(); note({ blocked: q.url(), method: q.method(), from: from(q) }); return route.abort('blockedbyclient').catch(() => {}); });
  await context.routeWebSocket(/.*/, (ws) => { if (LOCAL.test(ws.url())) ws.connectToServer(); else { note({ blocked: ws.url(), method: 'WebSocket' }); ws.close(); } });
  // A response from anywhere else would mean the block failed.
  context.on('response', (res) => { if (!LOCAL.test(res.url())) { note({ REACHED: res.url(), status: res.status() }); console.log('!!! REACHED', res.url()); process.exitCode = 9; } });
  return note;
};
