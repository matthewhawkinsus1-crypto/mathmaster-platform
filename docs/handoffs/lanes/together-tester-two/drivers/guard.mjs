// Block and log: no page opened by any driver can reach a host that is not this machine.
//   GUARD_LOG=<file.jsonl> ./inNoNetwork.sh node --import <this file> <driver>      (a lane's own check)
//   my drivers import it themselves, and do not start without GUARD_LOG
// It wraps Playwright's chromium.launch, so every context and page of a driver, mine or a lane's, goes through it. Before a
// browser is handed over, a blank page calls real Firebase and Google hosts; unless every call is refused, the driver stops.
// Method from claude/lane-safari-firefox-walk (rig/block.mjs). Run it inside inNoNetwork.sh: a second wall, with no route out.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const LOCAL = /^(https?|wss?):\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)|^(data|blob|about):/;
const LOG = process.env.GUARD_LOG; if (!LOG) throw new Error('GUARD_LOG: name the log file');
const note = (row) => fs.appendFileSync(LOG, `${JSON.stringify({ at: new Date().toISOString(), ...row })}\n`);
const REAL = ['https://firestore.googleapis.com/v1/projects/none', 'https://identitytoolkit.googleapis.com/v1/projects', 'https://securetoken.googleapis.com/v1/token', 'https://us-central1-none.cloudfunctions.net/none', 'https://firebasestorage.googleapis.com/v0/b', 'https://apis.google.com/js/api.js'];
const refuse = async (context) => {
  // With loopback alone Chromium calls the device offline, and the app then asks for nothing. The walk's own server is there: say so.
  if (process.env.IN_NO_NETWORK) await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'onLine', { get: () => true }));
  // Registered first, so a driver's own routes run before it; whatever they pass on with fallback() or never match comes here.
  await context.route('**/*', (route) => { const q = route.request(); if (LOCAL.test(q.url())) return route.continue(); note({ blocked: q.url(), method: q.method(), body: (q.postData() || '').slice(0, 400), page: q.frame()?.url?.().slice(0, 160) }); return route.abort('blockedbyclient'); });
  await context.routeWebSocket((url) => !LOCAL.test(String(url)), (ws) => { note({ blocked: ws.url(), method: 'WebSocket' }); ws.close(); });
  // A driver's own route that let a call out would show here, whatever this guard did.
  context.on('request', (q) => { if (!LOCAL.test(q.url())) note({ asked: q.url(), method: q.method() }); });
  context.on('response', (r) => { if (!LOCAL.test(r.url())) { note({ REACHED: r.url(), status: r.status() }); console.log('!!! REACHED', r.url()); process.exitCode = 9; } });
  return context;
};
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const launch = chromium.launch.bind(chromium);
chromium.launch = async (options = {}) => {
  const browser = await launch(options); const newContext = browser.newContext.bind(browser);
  browser.newContext = async (o = {}) => refuse(await newContext({ serviceWorkers: 'block', ...o }));
  browser.newPage = async (o) => (await browser.newContext(o)).newPage();
  const context = await browser.newContext(); const blank = await context.newPage(); note({ mark: `proof, for ${process.argv[1]}` });
  for (const url of REAL) { const got = await blank.evaluate((u) => fetch(u, { mode: 'no-cors' }).then(() => 'REACHED', (e) => `refused: ${e.message}`), url); console.log(`guard: ${got}  ${url}`); if (got === 'REACHED') { await browser.close(); throw new Error('THE BLOCK FAILED: no page of the app is opened'); } }
  await context.close(); note({ mark: 'the block held; the driver starts here' }); return browser;
};
