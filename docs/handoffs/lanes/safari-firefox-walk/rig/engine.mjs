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

const name = process.env.ENGINE || 'chromium';
if (!['chromium', 'firefox', 'webkit'].includes(name)) throw new Error(`no such engine: ${name}`);
if (name !== 'chromium' && process.env.PW_ENGINES) process.env.PLAYWRIGHT_BROWSERS_PATH = process.env.PW_ENGINES;
const real = createRequire('/opt/node-tools/node_modules/')('playwright');
const note = (text) => { if (process.env.ENGINE_NOTES) fs.appendFileSync(process.env.ENGINE_NOTES, `${text}\n`); };
const LOG = process.env.REQUEST_LOG || '/dev/null';
// Chromium-only options the other two refuse outright.
const contextOptions = (options = {}) => {
  if (name === 'chromium') return options;
  const next = { ...options };
  if (name === 'firefox' && 'isMobile' in next) { delete next.isMobile; note('left out: isMobile (Firefox has none)'); }
  if (next.permissions) { note(`left out: permissions ${next.permissions}`); delete next.permissions; }
  return next;
};
const withGuard = async (context) => {
  await guard(context, LOG);
  const cdp = context.newCDPSession.bind(context);
  context.newCDPSession = (...args) => { note('used: CDP session (Chromium only)'); return cdp(...args); };
  return context;
};
const launch = async (options = {}) => {
  let started = options;
  if (name !== 'chromium') { const { executablePath, args, channel, ...rest } = options; started = rest; if ((args || []).some((a) => a !== '--no-sandbox')) note(`left out: launch args ${args.join(' ')}`); }
  const browser = await real[name].launch(started);
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (o) => withGuard(await newContext(contextOptions(o)));
  browser.newPage = async (o) => { const context = await browser.newContext(o); const page = await context.newPage(); page.once('close', () => context.close().catch(() => {})); return page; };
  note(`engine: ${name} ${browser.version()}`);
  return browser;
};
const engine = new Proxy(real[name], { get: (target, key) => (key === 'launch' ? launch : typeof target[key] === 'function' ? target[key].bind(target) : target[key]) });
export const chromium = engine;
export const { devices, errors, selectors, request } = real;
export const engineName = name;
export default { ...real, chromium: engine };
