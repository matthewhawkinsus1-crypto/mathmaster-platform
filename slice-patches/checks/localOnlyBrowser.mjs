// THE BROWSER THIS LANE'S OWN SCREEN CHECKS USE. It can open only a practice copy served by this machine.
//
//   const browser = await launchLocalOnly('http://127.0.0.1:5190');
//
// 1. Any address that is not this machine is refused: pages, data requests and web sockets.
// 2. A page served by this machine can still be the real app, with the live project's settings. So before a
//    browser starts, the server is asked for src/firebaseApp.js, and each firebase module in it must be one of the
//    stand-ins of tests/browser/teacherWorkflow. If one is not, no browser starts.
const LOCAL = new Set(['localhost', '127.0.0.1', '[::1]']);

export const isLocalAddress = (address) => {
  let url;
  try { url = new URL(address); } catch { return false; }
  if (['data:', 'about:'].includes(url.protocol)) return true;
  if (url.protocol === 'blob:') return isLocalAddress(url.pathname);
  return ['http:', 'ws:'].includes(url.protocol) && LOCAL.has(url.hostname);
};

export const refuseUnlessLocal = (address) => {
  if (!isLocalAddress(address)) throw new Error(`Refused: ${address} is not this machine.`);
};

/** Throws unless every firebase module in the served file is a stand-in. */
export const refuseUnlessStandIns = (served) => {
  const imports = [...String(served).matchAll(/(?:from\s*|import\s*\(?\s*)["']([^"']+)["']/g)].map((match) => match[1]);
  const firebase = imports.filter((path) => /firebase|teacherWorkflow\/fake/i.test(path));
  const real = firebase.filter((path) => !/\/tests\/browser\/teacherWorkflow\/fake[A-Za-z]+\.js(\?|$)/.test(path));
  if (!firebase.length || real.length) {
    throw new Error(`Refused: this server runs the real app, not the practice copy (${real.join(', ') || 'no stand-in found'}).`);
  }
};

export const launchLocalOnly = async (origin, options = {}) => {
  refuseUnlessLocal(origin);
  const answer = await fetch(new URL('/src/firebaseApp.js', origin), { redirect: 'error' });
  if (!answer.ok) throw new Error(`Refused: the server did not show src/firebaseApp.js (${answer.status}).`);
  refuseUnlessStandIns(await answer.text());

  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
  const browser = await chromium.launch({
    ...options,
    // The second line of defence: no proxy, and no name but this machine's can be looked up.
    args: [...(options.args || []), '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'],
  });
  const newContext = browser.newContext.bind(browser);
  browser.refused = [];
  browser.newContext = async (contextOptions = {}) => {
    const context = await newContext({ ...contextOptions, serviceWorkers: 'block' });
    const refused = (address) => { browser.refused.push(address); };
    await context.route((url) => !isLocalAddress(url.href), (route) => { refused(route.request().url()); return route.abort(); });
    await context.routeWebSocket((url) => !isLocalAddress(url.href), (socket) => { refused(socket.url()); socket.close(); });
    return context;
  };
  browser.newPage = async (contextOptions) => (await browser.newContext(contextOptions)).newPage();
  return browser;
};
