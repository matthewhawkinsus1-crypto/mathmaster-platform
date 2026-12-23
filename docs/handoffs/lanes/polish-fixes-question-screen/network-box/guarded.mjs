// Playwright with every non-local request blocked and logged. Run it inside inside.sh, which leaves only loopback.

import fs from 'node:fs';
const real = await import('/opt/node22/lib/node_modules/playwright/index.mjs');
const LOG = process.env.BLOCK_LOG || '<scratch>/blocked.jsonl';
const LOCAL = /^(https?|wss?):\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)|^(data|blob|about|chrome-error):/;
const note = (row) => fs.appendFileSync(LOG, `${JSON.stringify({ at: new Date().toISOString(), ...row })}\n`);
const guard = async (c) => {
  await c.route('**/*', (r) => { const q = r.request(); if (LOCAL.test(q.url())) return r.fallback(); note({ blocked: q.url(), method: q.method(), body: (q.postData() || '').slice(0, 2000), headers: q.headers(), from: q.frame()?.url?.() }); return r.abort('blockedbyclient'); });
  await c.routeWebSocket((u) => !LOCAL.test(String(u)), (ws) => { note({ blocked: ws.url(), method: 'WebSocket' }); ws.close(); });
  c.on('request', (q) => { if (!LOCAL.test(q.url())) note({ seen: q.url(), method: q.method() }); });
  c.on('response', (s) => { if (!LOCAL.test(s.url())) { note({ REACHED: s.url(), status: s.status() }); console.log('!!! REACHED', s.url()); process.exitCode = 9; } });
  return c;
};
export const chromium = new Proxy(real.chromium, { get: (t, k) => (k === 'launch' ? async (o = {}) => {
  const b = await t.launch({ ...o, args: [...(o.args || [])] });
  note({ launched: process.argv[1] });
  const ctx = b.newContext.bind(b); b.newContext = async (p) => guard(await ctx({ ...p, serviceWorkers: 'block' }));
  b.newPage = async (p) => { const c = await b.newContext(p); const page = await c.newPage(); page.on('close', () => c.close().catch(() => {})); return page; };
  return b;
} : typeof t[k] === 'function' ? t[k].bind(t) : t[k]) });
export const { devices, selectors, errors } = real; export default { ...real.default, chromium };
