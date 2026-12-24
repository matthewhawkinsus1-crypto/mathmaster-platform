// Every request a page makes goes through here: local ones pass, all others are aborted and logged.
import fs from 'node:fs';
const LOCAL = /^(https?|wss?):\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)|^(data|blob|about):/;
// A driver may answer an outside address itself (route.fulfill): that answer never left this machine. Such a request is marked
// at the moment the driver answers it, and only that one request. An answer the driver FETCHED first (fulfill({ response })) is
// not marked, nor is anything a stand-in redirects to: those came from a server. No mark means the alarm.
const standIns = new WeakSet(); let watching = false; let asking = false; let primed = false; let ring = () => {};
// A stand-in that fails, or comes after the driver let the request go, takes its mark off again: the answer is then a server's.
const watch = (route) => {
  if (watching) return; watching = true; const kind = Object.getPrototypeOf(route); const fulfill = kind.fulfill;
  kind.fulfill = async function (options = {}) { const q = this.request(); if (!options.response) standIns.add(q); try { return await fulfill.call(this, options); } catch (error) { standIns.delete(q); throw error; } };
  answered(kind, (route, [options]) => options?.url || route.request().url());
};
// What the driver itself fetches from outside (route.fetch, page.request) is a real answer, whatever is then handed to the page.
const answered = (kind, asked) => { const fetch = kind.fetch; kind.fetch = async function (...given) { const res = await fetch.apply(this, given); const out = [asked(this, given), res.url()].find((u) => /^https?:/.test(u) && !LOCAL.test(u)); if (out) ring({ url: () => out, status: () => res.status() }); return res; }; };
// A websocket the driver itself connects to its server (ws.connectToServer) is let out by the driver: the alarm rings as it does so.
let hearing = false; const hear = (ws) => { if (hearing) return; hearing = true; const kind = Object.getPrototypeOf(ws); const connect = kind.connectToServer; kind.connectToServer = function (...given) { if (!LOCAL.test(this.url())) ring({ url: () => this.url(), status: () => 'websocket' }); return connect.apply(this, given); }; };
// No page gets one of these here: the attempt is refused, and logged by asking the block for an address that is nowhere.
// An empty new window's own requests are not logged, so there the window that opened it asks.
const notHere = () => {
  const asks = () => { let w = window; try { while (w.location.protocol === 'about:') { const up = w.opener || (w.parent !== w ? w.parent : null); if (!up?.fetch) break; w = up; } } catch { /* another site's window */ } return w; };
  for (const name of ['SharedWorker', 'RTCPeerConnection', 'webkitRTCPeerConnection', 'WebTransport']) if (name in window) window[name] = class { constructor(to) { const said = typeof to === 'string' ? to : JSON.stringify(to?.iceServers || String(to ?? '')); asks().fetch(`https://${name.toLowerCase()}.invalid/?${encodeURIComponent(said)}`).catch(() => {}); throw new DOMException('refused by the rig: this would go round the block', 'SecurityError'); } };
};
const listen = (request) => { if (asking) return; asking = true; answered(Object.getPrototypeOf(request), (_, [to]) => (typeof to === 'string' ? to : to.url())); };
export const guard = async (context, log) => {
  const note = (row) => fs.appendFileSync(log, `${JSON.stringify({ at: new Date().toISOString(), ...row })}\n`);
  // A new window's first request and a service worker's have no frame to name: asking for one throws.
  const from = (q) => { try { return q.serviceWorker?.() ? 'a service worker' : q.frame().url(); } catch { return 'a new window'; } };
  await context.route('**/*', async (route) => { watch(route); const q = route.request(); if (LOCAL.test(q.url())) return route.continue(); note({ blocked: q.url(), method: q.method(), from: from(q) }); return route.abort('blockedbyclient').catch(() => {}); });
  await context.addInitScript(notHere);
  await context.routeWebSocket(/.*/, (ws) => { hear(ws); if (LOCAL.test(ws.url())) ws.connectToServer(); else { note({ blocked: ws.url(), method: 'WebSocket' }); ws.close(); } });
  // A response from anywhere else would mean the block failed.
  const alarm = (res) => { note({ REACHED: res.url(), status: res.status() }); console.log('!!! REACHED', res.url()); process.exitCode = 9; };
  ring = alarm; listen(context.request);
  // Any websocket Playwright tells of that is not local rings.
  const sockets = (page) => page.on('websocket', (ws) => { if (!LOCAL.test(ws.url())) alarm({ url: () => ws.url(), status: () => 'websocket' }); }); context.pages().forEach(sockets); context.on('page', sockets);
  // Seen once before any driver can answer: a throwaway context asks a local port where nobody listens. If that fails, a stand-in rings.
  const browser = context.browser();
  if (!primed && browser) { primed = true; try { const c = await browser.newContext(); await c.routeWebSocket(/.*/, (ws) => { hear(ws); ws.close(); }); const p = await c.newPage(); await p.evaluate(() => new Promise((done) => { const w = new WebSocket('ws://127.0.0.1:65535/'); w.onclose = w.onerror = () => done(); setTimeout(done, 2000); })); await p.goto('http://127.0.0.1:65535/').catch(() => {}); await c.close(); } catch { /* not primed */ } }
  context.on('response', async (res) => {
    if (LOCAL.test(res.url())) return;
    if (!standIns.has(res.request())) { alarm(res); return; } // at once: a driver may end the moment it is done
    note({ standIn: res.url(), status: res.status() });
    if (await res.serverAddr().catch(() => null)) alarm(res); // marked, and yet a server's address is on it
  });
  return note;
};
