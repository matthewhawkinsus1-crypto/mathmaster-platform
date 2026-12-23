// From claude/lane-safari-firefox-walk. Every request a page makes goes through here: local ones pass, all others are aborted and logged.
import fs from 'node:fs';
import path from 'node:path';
export const LOCAL = /^(https?|wss?):\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)|^(data|blob|about):/;
export const REQUEST_LOG = process.env.RIG_REQUEST_LOG || path.join(process.env.TMPDIR || '/tmp', 'chromebook-day-requests.jsonl');
export const guard = async (context, log = REQUEST_LOG) => {
  const note = (row) => fs.appendFileSync(log, `${JSON.stringify({ at: new Date().toISOString(), ...row })}\n`);
  await context.route('**/*', (route) => { const q = route.request(); if (LOCAL.test(q.url())) return route.continue(); note({ blocked: q.url(), method: q.method(), from: q.frame()?.url?.(), body: (q.postData() || '').slice(0, 2000) || undefined }); return route.abort('blockedbyclient'); });
  await context.routeWebSocket(/.*/, (ws) => { if (LOCAL.test(ws.url())) ws.connectToServer(); else { note({ blocked: ws.url(), method: 'WebSocket' }); ws.close(); } });
  // A response from anywhere else would mean the block failed.
  context.on('response', (res) => { if (!LOCAL.test(res.url())) { note({ REACHED: res.url(), status: res.status() }); console.log('!!! REACHED', res.url()); process.exit(9); } });
  return note;
};
