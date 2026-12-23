/*
 * A BROWSER THAT CANNOT LEAVE THIS MACHINE, AND A LOG OF WHAT TRIED TO.
 *
 * Two locks, so one mistake is not enough:
 *   1. Chromium's own host rules: every name but localhost and 127.0.0.1 resolves to nothing, and
 *      no proxy is used. This holds for anything a page, a popup or a worker does.
 *   2. Every request and WebSocket of every page and popup passes through one handler. A host that
 *      is not local is refused and written to the log, with its method, address and body.
 * Service workers are off: their requests would not pass through the handler.
 *
 *   const rig = await openLocalOnly({ log: '/tmp/requests.jsonl' });
 *   const page = await rig.newPage();   // its own context each time
 *   …
 *   await rig.close();                  // prints what was attempted; returns the list
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';

const { chromium } = createRequire('/opt/')('playwright');
const LOCAL = new Set(['127.0.0.1', 'localhost']);
export const isLocal = (address) => {
  const url = new URL(address);
  return ['data:', 'blob:', 'about:'].includes(url.protocol) || LOCAL.has(url.hostname);
};

const launchOptions = () => ({
  env: Object.fromEntries(Object.entries(process.env).filter(([name]) => !/proxy/i.test(name))),
  args: ['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE localhost'],
});

// A new window's first request has no frame yet, and asking for it throws: the refusal must not depend on it.
const cameFrom = (request) => { try { return request.frame().url(); } catch { return 'a new window'; } };

export async function openLocalOnly({ log = null, context: contextOptions = {}, blockAllSiteData = false } = {}) {
  // Chromium's own "block all cookies" setting, as a person or a school's policy sets it: the browser itself then
  // refuses localStorage, sessionStorage and IndexedDB (the full browser only: the headless shell ignores it). One profile, so one context, opened with that preference.
  let profile = null;
  if (blockAllSiteData) {
    profile = fs.mkdtempSync('/tmp/local-rig-profile-');
    fs.mkdirSync(`${profile}/Default`);
    fs.writeFileSync(`${profile}/Default/Preferences`, JSON.stringify({ profile: { default_content_setting_values: { cookies: 2 } } }));
  }
  const settings = { serviceWorkers: 'block', timezoneId: 'America/Chicago', viewport: { width: 1440, height: 900 }, ...contextOptions };
  const only = profile ? await chromium.launchPersistentContext(profile, { channel: 'chromium', ...launchOptions(), ...settings }) : null;
  const browser = only || await chromium.launch(launchOptions());
  const refused = [];
  let local = 0;
  const refuse = (entry) => { refused.push(entry); if (log) fs.appendFileSync(log, `${JSON.stringify(entry)}\n`); };
  const newPage = async (options = {}) => {
    const context = only || await browser.newContext({ ...settings, ...options });
    if (only) await only.unrouteAll();
    await context.route('**/*', (route) => {
      const request = route.request();
      if (isLocal(request.url())) { local += 1; return route.fallback(); }
      refuse({ kind: request.resourceType(), method: request.method(), url: request.url(), body: request.postData() || '', from: cameFrom(request) });
      return route.abort('blockedbyclient');
    });
    await context.routeWebSocket(/.*/, (socket) => {
      if (isLocal(socket.url().replace(/^ws/, 'http'))) { local += 1; socket.connectToServer(); return; }
      refuse({ kind: 'websocket', method: 'WS', url: socket.url(), body: '', from: '' });
      socket.close();
    });
    return context.newPage();
  };
  /** Proves both locks before anything is driven. */
  const prove = async () => {
    const page = await newPage();
    const before = refused.length;
    const handler = await page.evaluate(() => fetch('https://blocked.invalid/handler').then(() => 'ANSWERED', () => 'refused'));
    if (handler !== 'refused' || refused.length !== before + 1) throw new Error('the request handler did not refuse a non-local host');
    refused.length = before;
    if (only) { await page.close(); return; }
    await page.context().close();
    const bare = await browser.newContext(); // no handler: the host rules alone
    const barePage = await bare.newPage();
    const failure = await barePage.goto('https://example.com/').then(() => 'ANSWERED', (error) => error.message);
    await bare.close();
    if (!/ERR_NAME_NOT_RESOLVED/.test(failure)) throw new Error(`the host rules did not hold: ${failure}`);
  };
  await prove();
  return {
    newPage, refused,
    close: async () => {
      await browser.close();
      if (profile) fs.rmSync(profile, { recursive: true, force: true });
      const hosts = {};
      refused.forEach(({ url }) => { const { host } = new URL(url); hosts[host] = (hosts[host] || 0) + 1; });
      console.log(`local requests: ${local}; refused, not local: ${refused.length} ${JSON.stringify(hosts)}`);
      return refused;
    },
  };
}
