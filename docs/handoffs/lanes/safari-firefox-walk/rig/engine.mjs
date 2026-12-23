/*
 * ONE SWITCH FOR THE ENGINE. ENGINE=chromium (default) | firefox | webkit
 * The repository's drivers import Playwright from PLAYWRIGHT_MODULE and call chromium.launch(). Pointed here, that
 * call starts ENGINE instead; no driver is edited. What an engine cannot do is written to ENGINE_NOTES, so a red
 * driver can be told from a red page. PW_ENGINES names the folder Firefox and WebKit are in, when it is not the
 * container's own. Every non-local request is refused and logged (block.mjs).
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { guard } from './block.mjs';
import { tree, work } from './where.mjs';

// NO BROWSER STARTS WHERE THERE IS A WAY OUT. The sealed network has one route, to its own dead-end card, and no gateway.
const routes = fs.readFileSync('/proc/net/route', 'utf8').trim().split('\n').slice(1).map((l) => l.split(/\s+/));
if (routes.length !== 1 || routes[0][0] !== 'rig0' || routes[0][2] !== '00000000') throw new Error('REFUSED: this is not the sealed network. Run it through in.sh.');

const name = process.env.ENGINE || 'chromium';
if (!['chromium', 'firefox', 'webkit'].includes(name)) throw new Error(`no such engine: ${name}`);
// STANDIN=1: the code paths of the engine named, run on Chromium, before that engine exists here. It proves the scripts, never the browser.
const standin = Boolean(process.env.STANDIN) && name !== 'chromium';
// PRETEND=<list>: Chromium made to behave as Safari is documented to. It shows what the app would do IF Safari does that; it is not Safari.
//   clickfocus    pressing a button does not focus it (and what had the keyboard loses it)
//   oldregex      a script holding a look-behind expression cannot be read (Safari before 16.4)
//   nohasown      no Object.hasOwn (Safari before 15.4)
//   nofullscreen  no full screen at all (iPhone)      noidle  no requestIdleCallback
// And one that is not Safari's: stillwindow, full screen that the page sees and the window does not take. This container's Chromium will not
// resize a full-screen window, so a driver that resizes after "Start" stops there. NOT CI'S CONDITION: nothing about real full screen is tested.
const pretend = (process.env.PRETEND || '').split(',').filter(Boolean);
const KINDS = ['nohasown', 'clickfocus', 'oldregex', 'nofullscreen', 'noidle', 'stillwindow']; if (pretend.some((k) => !KINDS.includes(k))) throw new Error(`PRETEND knows: ${KINDS.join(', ')}`);
const unreadable = new Map();
const pretending = async (context) => {
  if (pretend.includes('clickfocus')) await context.addInitScript(() => { document.addEventListener('mousedown', (event) => { const at = event.composedPath().find((n) => n instanceof Element && n.matches('button, input[type=checkbox], input[type=radio], a[href], summary, input, textarea, select, math-field, [tabindex]')); if (!at || !at.matches('button, input[type=checkbox], input[type=radio], a[href]')) return; if (event.defaultPrevented) return; setTimeout(() => { if (document.activeElement === at) at.blur(); }, 0); }, false); });
  if (pretend.includes('nofullscreen')) await context.addInitScript(() => { delete Element.prototype.requestFullscreen; Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => undefined }); });
  // Asked for as the browser asks: only just after a click or a key, told by the same event, and one element at a time.
  if (pretend.includes('stillwindow')) await context.addInitScript(() => {
    let shown = null; const tell = (at, type) => (at?.isConnected ? at : document).dispatchEvent(new Event(type, { bubbles: true, composed: true })); const soon = () => new Promise((done) => { requestAnimationFrame(() => done()); });
    Element.prototype.requestFullscreen = async function requestFullscreen() { const allowed = this.isConnected && navigator.userActivation?.isActive !== false; await soon(); if (!allowed) { tell(this, 'fullscreenerror'); throw new TypeError('Permissions check failed'); } shown = this; tell(this, 'fullscreenchange'); };
    Document.prototype.exitFullscreen = async function exitFullscreen() { if (!shown) throw new TypeError('Document not active'); const was = shown; await soon(); shown = null; tell(was, 'fullscreenchange'); };
    Object.defineProperty(Document.prototype, 'fullscreenElement', { configurable: true, get: () => (shown?.isConnected ? shown : null) }); Object.defineProperty(Document.prototype, 'fullscreenEnabled', { configurable: true, get: () => true });
  });
  if (pretend.includes('nohasown')) await context.addInitScript(() => { delete Object.hasOwn; });
  if (pretend.includes('noidle')) await context.addInitScript(() => { delete window.requestIdleCallback; delete window.cancelIdleCallback; });
  if (pretend.includes('oldregex')) {
    // RegExp refuses a look-behind, and a file that holds one written as a literal cannot be read at all.
    await context.addInitScript(() => { const Native = RegExp; function Old(p, f) { const s = p instanceof Native ? p.source : String(p); if (/\(\?<[=!]/.test(s)) throw new SyntaxError('Invalid regular expression: invalid group specifier name'); return new.target ? new Native(p, f) : Native(p, f); } Old.prototype = Native.prototype; Object.setPrototypeOf(Old, Native); window.RegExp = Old; });
    const { parseAst } = await import(`${tree}/node_modules/vite/dist/node/index.js`);
    const literal = (code) => { let found = false; const walk = (n) => { if (found || !n || typeof n !== 'object') return; if (n.type === 'Literal' && n.regex && /\(\?<[=!]/.test(n.regex.pattern)) { found = true; return; } for (const k in n) if (n[k] && typeof n[k] === 'object') walk(n[k]); }; walk(parseAst(code).body); return found; };
    await context.route(/127\.0\.0\.1:\d+\/assets\/.*\.js(\?|$)/, async (route) => { try { const name = route.request().url(); if (!unreadable.has(name)) { const code = await (await route.fetch()).text(); unreadable.set(name, /\(\?<[=!]/.test(code) && literal(code) ? `/(?<*unreadable)/;${code}` : null); } const body = unreadable.get(name); return body ? route.fulfill({ contentType: 'text/javascript', body }) : route.fallback(); } catch { await route.abort().catch(() => {}); /* the window closed */ } });
  }
};
if (name !== 'chromium' && process.env.PW_ENGINES) process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PW_ENGINES;
const real = createRequire('/opt/node-tools/node_modules/')('playwright');
const note = (text) => { if (process.env.ENGINE_NOTES) fs.appendFileSync(process.env.ENGINE_NOTES, `${text}\n`); };
const LOG = process.env.REQUEST_LOG || `${work}/logs/browser.jsonl`;
// Chromium-only options the other two refuse outright.
const contextOptions = (options = {}) => {
  const next = { serviceWorkers: 'block', ...options }; // a service worker's requests would not pass the block
  if (name === 'chromium') return next;
  if (name === 'firefox' && 'isMobile' in next) { delete next.isMobile; note('left out: isMobile (Firefox has none)'); }
  if (next.permissions) { note(`left out: permissions ${next.permissions}`); delete next.permissions; }
  return next;
};
const withGuard = async (context) => {
  await guard(context, LOG); if (pretend.length) { await pretending(context); note(`PRETENDING on Chromium: ${pretend.join(', ')}`); }
  const cdp = context.newCDPSession.bind(context);
  context.newCDPSession = (...args) => { note('used: CDP session (Chromium only)'); return cdp(...args); };
  return context;
};
const launch = async (options = {}) => {
  let started = options;
  if (name !== 'chromium') { const { executablePath, args, channel, ...rest } = options; started = standin ? { ...rest, args: ['--no-sandbox'] } : rest; if ((args || []).some((a) => a !== '--no-sandbox')) note(`left out: launch args ${args.join(' ')}`); }
  const browser = await real[standin ? 'chromium' : name].launch(started);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (o) => withGuard(await newContext(contextOptions(o)));
  browser.newPage = async (o) => { const context = await browser.newContext(o); const page = await context.newPage(); page.once('close', () => context.close().catch(() => {})); return page; };
  note(`engine: ${standin ? `${name} STAND-IN (Chromium)` : name} ${browser.version()}`);
  return browser;
};
// launchPersistentContext gets the same block; connect and the rest would not, so they are refused.
const persistent = async (dir, options = {}) => { const { executablePath, args, channel, ...rest } = contextOptions(options); return withGuard(await real[standin ? 'chromium' : name].launchPersistentContext(dir, name === 'chromium' ? { ...rest, executablePath, args, channel } : standin ? { ...rest, args: ['--no-sandbox'] } : rest)); };
const refused = (key) => () => { throw new Error(`REFUSED: ${key} would go round the block`); };
const engine = new Proxy(real[standin ? 'chromium' : name], { get: (target, key) => (key === 'launch' ? launch : key === 'launchPersistentContext' ? persistent : ['connect', 'connectOverCDP', 'launchServer'].includes(key) ? refused(key) : typeof target[key] === 'function' ? target[key].bind(target) : target[key]) });
export const chromium = engine;
export const { devices, errors, selectors, request } = real;
export const baseEngine = name;
export const engineName = `${name}${standin ? '-standin' : ''}${pretend.length ? `-pretend-${pretend.join('-')}` : ''}`;
// The engine is chosen by ENGINE only; Playwright's own two would have no page block.
const none = (key) => new Proxy({}, { get: (_, what) => { if (typeof what !== 'string' || what === 'then') return undefined; return refused(`${key}.${what}`); } });
export default { ...real, chromium: engine, firefox: none('firefox'), webkit: none('webkit') };
