/*
 * THE BROWSER EVERY SCRIPT HERE USES: IT CANNOT LEAVE THIS MACHINE.
 *
 * The plain dev server serves the app's real firebase.js, so a test page on it
 * that reads or writes anything asks the live project. This is Playwright's
 * chromium with launch() changed in two ways:
 *
 *   - nothing outside this machine can be reached (every other address goes to
 *     a proxy that is not there, WebSockets and workers included);
 *   - a page that TRIES an outside address fails the run, even when every
 *     check passed. The addresses are listed, without their query strings.
 *     One address is listed and fails nothing: isSdkProbe below.
 *
 * Blocked but not named: a SharedWorker's requests and WebTransport, which
 * Playwright does not report.
 *
 * No other script here loads Playwright itself
 * (tests/platform/browserScriptsStayOnThisMachine.test.mjs).
 */
import { existsSync } from 'node:fs';

const INSTALLED = '/opt/node22/lib/node_modules/playwright/index.mjs';
// Loaded by the first launch, so a test can read this module without a browser.
const playwright = () => import(process.env.PLAYWRIGHT_MODULE || (existsSync(INSTALLED) ? INSTALLED : 'playwright'));

const NO_PROXY_THERE = 'http://127.0.0.1:9';
const THIS_MACHINE = new Set(['127.0.0.1', 'localhost', '[::1]']);
// '<-loopback>' takes away Chromium's own exceptions, and the last rule wins,
// so it goes first and this machine after it. Without it here, Playwright 1.55
// (CI's) adds it last, and this machine too is sent to the proxy.
const GOES_STRAIGHT = ['<-loopback>', ...THIS_MACHINE].join(',');

/** Is this address on another machine? data:, blob: and about: have none. */
export const isOutside = (address) => {
  let url;
  try { url = new URL(address); } catch { return false; }
  return /^(https?|wss?):$/.test(url.protocol) && !THIS_MACHINE.has(url.hostname);
};

/**
 * The Firestore SDK's own question "is the network up?", asked of Google once
 * each time a channel request fails for good. The emulator sets it off by
 * chance: now and then it answers 400 on a channel opened at a sign-in.
 * No page asks for it, so it is blocked and said like the rest, but fails no
 * run. A channel that leaves this machine is an attempt of its own. Only the
 * SDK's exact address: anything else at Google is an attempt.
 */
export const isSdkProbe = (address) => /^https:\/\/www\.google\.com\/images\/cleardot\.gif\?zx=[a-z0-9]+$/.test(address);

let sdkProbes = 0;
const attempts = new Map();
const answered = new Set();
const note = (address) => {
  if (!isOutside(address)) return;
  const url = new URL(address);
  if ([...answered].some((known) => url.href.startsWith(known))) return;
  if (isSdkProbe(address)) {
    if (!sdkProbes) console.error('blocked: the Firestore SDK asked Google whether the network is up (fails nothing)');
    sdkProbes += 1;
    return;
  }
  const place = `${url.origin}${url.pathname}`;
  // Said at once too: a run stopped for taking too long never reaches the list.
  if (!attempts.has(place)) console.error(`blocked: a page tried ${place}`);
  attempts.set(place, (attempts.get(place) || 0) + 1);
};
export const outsideAttempts = () => [...attempts].map(([place, count]) => ({ place, count }));

const watchPage = (page) => page.on('websocket', (socket) => note(socket.url()));
const watchContext = (context) => {
  context.on('request', (request) => note(request.url()));
  context.on('page', watchPage);
  // The script's own requests (context.request, page.request) raise no event.
  const { request } = context;
  if (request) {
    const fetch = request.fetch.bind(request);
    request.fetch = (target, options) => { note(typeof target === 'string' ? target : target.url()); return fetch(target, options); };
  }
  return context;
};

process.on('exit', () => {
  if (sdkProbes) console.error(`note the Firestore SDK asked Google whether the network is up (blocked): ${sdkProbes} x`);
  if (!attempts.size) return;
  console.error(`FAIL a page tried to reach outside this machine (blocked):\n${outsideAttempts().map(({ place, count }) => `  ${count} x ${place}`).join('\n')}`);
  if (!process.exitCode) process.exitCode = 1;
});

// A context may bring its own proxy, and that would be a way out.
const behindTheBlock = ({ proxy: _proxy, ...options } = {}) => options;

const guard = (browser) => {
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (options) => watchContext(await newContext(behindTheBlock(options)));
  // browser.newPage() makes its own context without asking newContext above.
  const newPage = browser.newPage.bind(browser);
  browser.newPage = async (options) => {
    const page = await newPage(behindTheBlock(options));
    watchContext(page.context());
    watchPage(page);
    return page;
  };
  // The way from a browser back to Playwright's own launch() leads here again.
  browser.browserType = () => chromium;
  return browser;
};

/**
 * For a page that reads or calls the live project on the way to what it tests:
 * give its context the stand-in (standInFirebase.js), where nothing answers.
 * It is asked for by name, so a page that starts reaching out is found, not
 * covered up. `inPlaceOf` names another module to replace: the emulator's, for
 * a script that runs without the emulator.
 */
export const answerNothing = (context, { inPlaceOf = /\/src\/firebase(App)?\.js$/ } = {}) => context.route(
  (url) => !isOutside(url.href) && inPlaceOf.test(url.pathname),
  (route) => route.fulfill({ contentType: 'text/javascript', body: "export * from '/tests/browser/standInFirebase.js';" }),
);

/**
 * Addresses of another site that the script answers itself: a made-up page at
 * the address some code reads (Teams), or the picture the Firestore SDK asks
 * Google for when a script has cut the connection on purpose. `target` is a
 * page or a context. `answer` replies to its requests there, so they are not
 * attempts; the real site stays blocked like any other. Only the scripts and
 * addresses named in browserScriptsStayOnThisMachine.test.mjs may use it.
 */
export const answerHere = (target, address, answer) => {
  answered.add(address);
  return target.route((url) => url.href.startsWith(address), answer);
};

/** Playwright's own list of phones and tablets. */
export const playwrightDevices = async () => (await playwright()).devices;

export const chromium = {
  // The proxy that is not there is the block, so nothing may turn it off:
  // neither an argument about proxies, nor leaving out Playwright's own.
  launch: async ({ ignoreDefaultArgs: _ignoreDefaultArgs, ...options } = {}) => guard(await (await playwright()).chromium.launch({
    ...options,
    args: [
      ...(options.args || []).filter((arg) => !/^--?(?:no-)?proxy-/.test(arg)),
      // A call between two pages (WebRTC) goes past a proxy unless told not to.
      '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
    ],
    proxy: { server: NO_PROXY_THERE, bypass: GOES_STRAIGHT },
  })),
};
