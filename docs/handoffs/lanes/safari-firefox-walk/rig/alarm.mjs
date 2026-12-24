// THE ALARM, TRIED: real answers must ring, stand-ins must not. bash alarm.sh runs it in a sealed network of its own.
import fs from 'node:fs'; import { execFile } from 'node:child_process'; import http from 'node:http';
const { chromium } = await import('./engine.mjs');
const LOG = process.env.REQUEST_LOG; const rows = () => { try { return fs.readFileSync(LOG,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse); } catch { return []; } };
let hits = 0; const real = http.createServer((q, s) => { hits++; s.setHeader('access-control-allow-origin','*'); if (q.url==='/hop') { s.writeHead(302,{location:'/hop2'}); s.end(); return; } if (q.url==='/hop2') { s.writeHead(302,{location:'/end'}); s.end(); return; } if (q.url==='/kept') s.setHeader('cache-control','max-age=600'); s.end('real'); }); real.on('upgrade', (q, s) => { hits++; s.destroy(); }); await new Promise(r => real.listen(5999,'10.99.0.1',r));
// One script for every kind of worker: it asks for the address it is told, and says when it is done.
const WORKER = `const go = (u, tell) => u.startsWith('ws') ? (() => { const w = new WebSocket(u); w.onclose = w.onerror = () => tell('closed'); })() : fetch(u).then((r) => r.text()).then(tell, () => tell('refused')); self.onmessage = (m) => go(m.data, (t) => (m.source || self).postMessage(t)); self.onconnect = (c) => { const port = c.ports[0]; port.onmessage = (m) => go(m.data, (t) => port.postMessage(t)); }; self.oninstall = () => self.skipWaiting(); self.onactivate = (e) => e.waitUntil(self.clients.claim());`;
const local = http.createServer((q, s) => { if (q.url==='/out') { s.writeHead(302,{location:'http://10.99.0.1:5999/redirected'}); s.end(); } else if (q.url.startsWith('/w.js')) { s.setHeader('content-type','text/javascript'); s.end(WORKER); } else { s.setHeader('content-type','text/html'); s.end('<p>x'); } }); await new Promise(r => local.listen(5410,'127.0.0.1',r));
let bad = 0; let early = null; const R='http://10.99.0.1:5999'; const b = await chromium.launch({args:['--no-sandbox']});
// wantBlocked: at least one row in the log must say the request was refused.
const run = async (name, want, wantHits, setup, act, { options, wantBlocked = false } = {}) => {
  const c = await b.newContext(options); const p = await c.newPage(); await p.goto('http://127.0.0.1:5410/'); await setup?.(p,c); const n = rows().length; hits=0; process.exitCode=0;
  await act(p,c).catch(()=>{}); await p.waitForTimeout(300); const got = rows().slice(n, early ?? undefined); early = null; const k = { alarm: got.filter(r=>r.REACHED).length>0, blocked: got.filter(r=>r.blocked).length, standIn: got.filter(r=>r.standIn).length };
  const ok = k.alarm===want && (process.exitCode===9)===want && (hits>0)===wantHits && (!wantBlocked || k.blocked>0); console.log(ok?'ok  ':'FAIL', name, JSON.stringify({...k,hits,exit:process.exitCode})); if(!ok) bad++; await c.close(); };
 const get = (u) => (p) => p.evaluate((x)=>fetch(x).then(r=>r.text()),u);
const fake = { status:200, headers:{'access-control-allow-origin':'*'}, body:'fake' };
// First of all, before the rig has seen any request: the driver's own stand-in answers the very first one.
{ const c = await b.newContext(); const p = await c.newPage(); await p.route(R+'/**', r=>r.fulfill({status:200,contentType:'text/html',body:'<p>fake'})); const n = rows().length; process.exitCode = 0; await p.goto(R+'/first'); await p.waitForTimeout(300);
  const got = rows().slice(n); const ok = !got.some(r=>r.REACHED) && got.filter(r=>r.standIn).length===1; console.log(ok?'ok  ':'FAIL','the very first request is a stand-in: no alarm', JSON.stringify(got.map(r=>Object.keys(r)[1]))); if(!ok) bad++; await c.close(); }
await run('nothing set: blocked, logged, no alarm', false,false, null, get(R+'/a'), { wantBlocked: true });
await run('page stand-in: no alarm', false,false, p=>p.route(R+'/**',r=>r.fulfill(fake)), get(R+'/a'));
await run('context stand-in: no alarm', false,false, (p,c)=>c.route(R+'/**',r=>r.fulfill(fake)), get(R+'/a'));
await run('stand-in page opened as a document: no alarm', false,false, p=>p.route(R+'/**',r=>r.fulfill({status:200,contentType:'text/html',body:'<p>fake'})), p=>p.goto(R+'/doc'));
await run('REAL: driver lets it on: alarm', true,true, p=>p.route(R+'/**',r=>r.continue()), get(R+'/a'));
await run('REAL: stand-in first, then the same address for real: alarm', true,true, async p=>{ let i=0; await p.route(R+'/**',r=>i++?r.continue():r.fulfill(fake)); await get(R+'/a')(p); }, get(R+'/a'));
await run('REAL: fetched by the driver, then handed on: alarm', true,true, p=>p.route(R+'/**',async r=>r.fulfill({response:await r.fetch()})), get(R+'/a'));
await run('REAL: a stand-in that redirects to a server: alarm', true,true, p=>p.route('https://control.example/**',r=>r.fulfill({status:302,headers:{location:R+'/r'}})), p=>p.goto('https://control.example/x'));
await run('REAL: a local address that redirects out: alarm', true,true, null, p=>p.goto('http://127.0.0.1:5410/out'));
await run('REAL: fetched by the driver, only its body handed on: alarm', true,true, p=>p.route(R+'/**',async r=>{ const got = await r.fetch(); await r.fulfill({...fake, body: await got.text()}); }), get(R+'/a'));
await run('REAL: page.request, its body handed on: alarm', true,true, p=>p.route('https://control.example/**',async r=>{ const got = await p.request.get(R+'/other'); await r.fulfill({...fake, body: await got.text()}); }), get('https://control.example/a'));
await run('REAL: a program asks through page.request, nothing handed on: alarm', true,true, null, p=>p.request.get(R+'/alone'));
await run('a local page.request: no alarm', false,false, null, p=>p.request.get('http://127.0.0.1:5410/'));
// Every other way a page can ask. First let on by the driver: the alarm must ring. Then with nothing set: refused, logged, quiet.
const chromiumOnly = (process.env.ENGINE || 'chromium') === 'chromium'; // Playwright's documents: a service worker's requests are shown in Chromium only. Not tried in the others
const allow = { options: { serviceWorkers: 'allow' } }; const letOn = (p, c) => c.route(R+'/**', r => r.continue());
const byWorker = (u) => (p) => p.evaluate((x) => new Promise((done) => { const w = new Worker('/w.js'); w.onmessage = done; w.postMessage(x); }).then(() => 1), u);
const byServiceWorker = (u) => (p) => p.evaluate(async (x) => { await navigator.serviceWorker.register('/w.js'); const { active } = await navigator.serviceWorker.ready; await new Promise((done) => { navigator.serviceWorker.onmessage = done; navigator.serviceWorker.startMessages(); active.postMessage(x); }); }, u);
const byFrame = (u) => (p) => p.evaluate((x) => new Promise((done) => { const f = document.createElement('iframe'); f.onload = () => done(); f.src = x; document.body.append(f); setTimeout(done, 1500); }), u);
const byPopup = (u) => async (p) => { const opened = p.waitForEvent('popup'); await p.evaluate((x) => { window.open(x); }, u); const w = await opened; await w.waitForLoadState().catch(() => {}); await p.waitForTimeout(300); };
const byBeacon = (u) => async (p) => { await p.evaluate((x) => navigator.sendBeacon(x, 'x'), u); await p.waitForTimeout(300); };
const bySocket = (u) => (p) => p.evaluate((x) => new Promise((done) => { const w = new WebSocket(x); w.onclose = w.onerror = w.onopen = () => done(); setTimeout(done, 2000); }), u.replace('http:', 'ws:'));
await run('REAL: asked by a worker: alarm', true,true, letOn, byWorker(R+'/w'));
await run('REAL: asked by a frame: alarm', true,true, letOn, byFrame(R+'/f'));
await run('REAL: asked by a new window: alarm', true,true, letOn, byPopup(R+'/p'));
await run('REAL: a beacon: alarm', true,true, letOn, byBeacon(R+'/b'));
await run('REAL: in a second context: alarm', true,true, null, async (p)=>{ const c2 = await b.newContext(); const p2 = await c2.newPage(); await p2.goto('http://127.0.0.1:5410/'); await letOn(p2,c2); await get(R+'/second')(p2); await p2.waitForTimeout(200); await c2.close(); });
await run('REAL: two redirects, server to server: alarm', true,true, letOn, get(R+'/hop'));
await run('REAL: the page rule falls back to one that lets it on: alarm', true,true, async (p,c)=>{ await letOn(p,c); await p.route(R+'/**', r=>r.fallback()); }, get(R+'/a'));
await run('REAL: another address, fetched by the driver: alarm', true,true, p=>p.route('https://control.example/**',async r=>{ const got = await r.fetch({ url: R+'/another' }); await r.fulfill({...fake, body: await got.text()}); }), get('https://control.example/a'));
await run('REAL: an answer the browser kept from before: alarm', true,false, async (p,c)=>{ await c.unrouteAll(); await get(R+'/kept')(p); await p.waitForTimeout(200); }, get(R+'/kept'));
await run('REAL: the block itself taken off: alarm', true,true, (p,c)=>c.unrouteAll(), get(R+'/a'));
for (const [who, by] of [['a worker', byWorker], ['a frame', byFrame], ['a new window', byPopup], ['a beacon', byBeacon], ['a websocket', bySocket]]) await run(`nothing set, ${who}: refused, logged, no alarm`, false,false, null, by(R+'/n'), { wantBlocked: true });
const byShared = (u) => async (p) => { await p.evaluate((x) => new Promise((done) => { try { const w = new SharedWorker('/w.js'); w.port.onmessage = done; w.port.postMessage(x); setTimeout(done, 1500); } catch { done(); } }).then(() => 1), u); };
await run('nothing set, a shared worker: refused, logged, no alarm', false,false, null, byShared(R+'/n'), { wantBlocked: true });
await run('nothing set, a shared worker made in a frame: refused, logged, no alarm', false,false, null, (p)=>p.evaluate((x) => new Promise((done) => { const f = document.createElement('iframe'); f.src = '/'; f.onload = () => { try { const w = new f.contentWindow.SharedWorker('/w.js'); w.port.postMessage(x); } catch { /* refused */ } setTimeout(done, 700); }; document.body.append(f); }).then(() => 1), R+'/n'), { wantBlocked: true });
await run('REAL: a websocket the driver connects to its server: alarm', true,true, p=>p.routeWebSocket(/10\.99/, (ws) => { ws.connectToServer(); }), bySocket(R+'/s'));
await run('a websocket the driver answers itself: no alarm', false,false, p=>p.routeWebSocket(/10\.99/, (ws) => { ws.send('fake'); }), bySocket(R+'/s'));
await run('a local websocket: no alarm', false,false, null, bySocket('http://127.0.0.1:5410/s'));
// Two more kinds of connection, and the same from an empty new window.
await run('REAL: a websocket made by a worker: alarm', true,true, null, byWorker('ws://10.99.0.1:5999/w'));
await run('a local websocket made by a worker: no alarm', false,false, null, byWorker('ws://127.0.0.1:5410/w'));
const made = (name, ...given) => (w) => { try { const it = new w[name](...given); it.createDataChannel?.('x'); it.createOffer?.().then((o) => it.setLocalDescription(o)); } catch { /* refused */ } };
const KINDS = [['SharedWorker', '/w.js'], ['RTCPeerConnection', { iceServers: [{ urls: 'stun:10.99.0.1:5999' }] }], ['WebTransport', 'https://10.99.0.1:5999/']];
for (const [name, to] of KINDS) for (const where of ['a page', 'an empty new window', 'an empty frame']) {
  if (!(await (async () => { const c = await b.newContext(); const p = await c.newPage(); await p.goto('http://127.0.0.1:5410/'); const has = await p.evaluate((n) => n in window, name); await c.close(); return has; })())) { console.log('none', name, 'is not in this browser'); break; }
  await run(`nothing set, ${name} from ${where}: refused, logged, no alarm`, false,false, null, async (p) => { await p.evaluate(`(${made})(${JSON.stringify(name)}, ${JSON.stringify(to)})(${where === 'a page' ? 'window' : where === 'an empty frame' ? "document.body.appendChild(document.createElement('iframe')).contentWindow" : "window.open('about:blank')"})`); await p.waitForTimeout(400); }, { wantBlocked: true });
}
if (chromiumOnly) {
  await run('REAL: asked by a service worker: alarm', true,true, letOn, byServiceWorker(R+'/sw'), allow);
  await run('nothing set, a service worker: refused, logged, no alarm', false,false, null, byServiceWorker(R+'/n'), { ...allow, wantBlocked: true });
}
// Node's own fetch is not the browser's, so the alarm cannot hear it: the Node guard (nodeGuard.cjs) refuses it and writes it down.
{ hits = 0; const nodeLog = LOG + '.node'; const said = await new Promise((done) => execFile(process.execPath, ['--require', new URL('./nodeGuard.cjs', import.meta.url).pathname, '-e', `fetch('${R}/node').then(() => console.log('answered'), () => console.log('refused'))`], { env: { ...process.env, RIG_NODE_LOG: nodeLog } }, (_, out) => done(out.trim())));
  const ok = said==='refused' && hits===0 && fs.existsSync(nodeLog) && fs.readFileSync(nodeLog,'utf8').includes('10.99.0.1'); console.log(ok?'ok  ':'FAIL', "Node's own fetch: refused and logged by the Node guard", said); if(!ok) bad++; }
// The driver ends the moment the answer comes: only what the alarm had said BY THEN counts. Five times each.
const onAnswer = (address) => async (p) => { const heard = new Promise((done) => p.on('response', (s) => { if (s.url().startsWith(R)) { early = rows().length; done(); } })); await get(address)(p); await heard; };
for (let i = 0; i < 5; i += 1) await run(`REAL: let on, then a late stand-in, heard at once (${i + 1}): alarm`, true,true, p=>p.route(R+'/**',async r=>{ const on = r.continue(); r.fulfill(fake).catch(()=>{}); await on; }), onAnswer(R+'/a'));
for (let i = 0; i < 5; i += 1) await run(`REAL: a stand-in that fails, then let on, heard at once (${i + 1}): alarm`, true,true, p=>p.route(R+'/**',async r=>{ try { await r.fulfill({ path: '/no/such/file' }); } catch { await r.continue(); } }), onAnswer(R+'/a'));
await b.close(); console.log(bad?bad+' FAILED':'all as wanted'); process.exit(bad?1:0);
