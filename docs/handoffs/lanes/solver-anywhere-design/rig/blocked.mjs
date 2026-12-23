/*
 * PLAYWRIGHT WITH NO WAY OUT, for an unedited driver: PLAYWRIGHT_MODULE=<this file>.
 * After the rig of claude/lane-review-teacher-first-hour (localOnly.mjs). Three things:
 *   1. Chromium's own host rules: every name but this machine resolves to nothing; no proxy; no service worker.
 *   2. Every request and WebSocket of every context to another host is refused here and written to REQUEST_LOG.
 *   3. An answer from another host is written as REACHED and the run ends with exit code 9.
 * Before anything is driven, both locks are shown to hold. navigator.onLine stays true (the machine has a network).
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';

const playwright = createRequire('/opt/')('playwright');
const real = playwright.chromium;
export const { devices } = playwright;
const LOCAL = /^(https?|wss?):\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)|^(data|blob|about):/;
const LOG = process.env.REQUEST_LOG;
if (!LOG) throw new Error('REQUEST_LOG is not set');
const tally = { local: 0, pages: 0, offline: 0 };
const refused = [];
const write = (row) => fs.appendFileSync(LOG, `${JSON.stringify({ at: new Date().toISOString(), ...row })}\n`);
const note = (row) => { refused.push(row); write(row); };

const watch = async (context) => {
  // First in, so a driver's own route is asked before it; the request event sees every request either way.
  await context.route('**/*', (route) => (LOCAL.test(route.request().url()) ? route.fallback() : route.abort('blockedbyclient')));
  await context.routeWebSocket(/.*/, (socket) => { if (LOCAL.test(socket.url())) socket.connectToServer(); else { note({ refused: socket.url(), method: 'WebSocket' }); socket.close(); } });
  context.on('request', (request) => { if (LOCAL.test(request.url())) tally.local += 1; else note({ refused: request.url(), method: request.method(), kind: request.resourceType() }); });
  context.on('response', (response) => { if (!LOCAL.test(response.url())) { write({ REACHED: response.url(), status: response.status() }); console.log('!!! REACHED', response.url()); process.exitCode = 9; process.exit(9); } });
  context.on('page', (page) => { tally.pages += 1; page.on('load', () => { page.evaluate(() => navigator.onLine).then((on) => { if (!on) tally.offline += 1; }, () => {}); }); });
  return context;
};

export const chromium = {
  launch: async (options = {}) => {
    const browser = await real.launch({
      ...options,
      executablePath: options.executablePath || '/opt/pw-browsers/chromium',
      env: Object.fromEntries(Object.entries(process.env).filter(([name]) => !/proxy/i.test(name))),
      args: [...(options.args || []), '--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE localhost'],
    });
    const make = browser.newContext.bind(browser);
    // Both locks, shown to hold.
    const handled = await watch(await make({ serviceWorkers: 'block' }));
    const page = await handled.newPage();
    const answer = await page.evaluate(() => fetch('https://blocked.invalid/x').then(() => 'ANSWERED', () => 'refused'));
    if (answer !== 'refused' || refused.length !== 1) throw new Error('the handler did not refuse and log');
    await handled.close();
    const bare = await make();
    const failure = await (await bare.newPage()).goto('https://example.com/').then(() => 'ANSWERED', (error) => error.message);
    await bare.close();
    if (!/ERR_NAME_NOT_RESOLVED/.test(failure)) throw new Error(`the host rules did not hold: ${failure}`);
    refused.length = 0;
    Object.assign(tally, { local: 0, pages: 0, offline: 0 });
    write({ proof: 'both locks hold' });
    browser.newContext = async (given = {}) => watch(await make({ ...given, serviceWorkers: 'block' }));
    return browser;
  },
};
process.on('exit', () => {
  const hosts = {};
  refused.forEach(({ refused: url }) => { const { host } = new URL(url); hosts[host] = (hosts[host] || 0) + 1; });
  const line = `BLOCK: local requests ${tally.local}; pages ${tally.pages}; loads that read offline ${tally.offline}; refused, not local: ${refused.length} ${JSON.stringify(hosts)}`;
  write({ summary: line });
  console.log(line);
});
