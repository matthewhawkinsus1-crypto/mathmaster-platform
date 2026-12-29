// THE EVERY-QUESTION DRIVER'S PAGES TAKE NO RELOAD FROM THE DEV SERVER.
//
// every-question-renders failed one question of 508 with "Execution context
// was destroyed, most likely because of a navigation" on #914 and on #923 and
// passed when run again. The page had been reloaded through the dev server's
// live-reload socket (tests/browser/support/devServerSocket.mjs says how that
// was shown). The driver now answers that socket itself. Here: which sockets
// it holds, that a held socket is never connected to the server, and that
// every page the driver opens is held before it loads.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { holdDevServerSocket, isDevServerSocket } from '../browser/support/devServerSocket.mjs';

test("only sockets to the dev server's own host are held", () => {
  const held = isDevServerSocket('http://127.0.0.1:5199');
  assert.equal(held(new URL('ws://127.0.0.1:5199/?token=abc')), true, "the dev server's socket");
  assert.equal(held('ws://127.0.0.1:5199/'), true, 'given as text');
  assert.equal(held(new URL('wss://127.0.0.1:5199/')), true);
  assert.equal(held(new URL('ws://127.0.0.1:8080/')), false, 'another port is another server (an emulator)');
  assert.equal(held(new URL('ws://localhost:5199/')), false, 'another host');
  assert.equal(held(new URL('wss://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel')), false);
  assert.equal(held(new URL('http://127.0.0.1:5199/tests/browser/everyQuestionRenders.html')), false, 'an ordinary request is not a socket');
  assert.equal(held('not an address'), false);
  // The matcher follows the origin it is given.
  assert.equal(isDevServerSocket('http://127.0.0.1:5231')(new URL('ws://127.0.0.1:5231/')), true);
  assert.equal(isDevServerSocket('http://127.0.0.1:5231')(new URL('ws://127.0.0.1:5199/')), false);
});

test('a held socket is answered for the page and never connected to the server', async () => {
  const routed = [];
  const context = { routeWebSocket: async (matcher, handler) => { routed.push({ matcher, handler }); } };
  await holdDevServerSocket(context, 'http://127.0.0.1:5199');
  assert.equal(routed.length, 1);
  assert.equal(routed[0].matcher(new URL('ws://127.0.0.1:5199/?token=abc')), true);
  assert.equal(routed[0].matcher(new URL('ws://127.0.0.1:9099/')), false);
  const calls = [];
  const socket = {
    onMessage: (listener) => { calls.push('onMessage'); assert.equal(listener('{"type":"ping"}'), undefined, 'what the page sends goes nowhere'); },
    connectToServer: () => { calls.push('connectToServer'); return {}; },
    close: () => { calls.push('close'); },
    send: () => { calls.push('send'); },
  };
  routed[0].handler(socket);
  // Connected, the server could reload the page; closed, the page's own script would.
  assert.deepEqual(calls, ['onMessage']);
});

test('the driver holds the socket for every page it opens, before the page exists', () => {
  const driver = readFileSync(new URL('../browser/everyQuestionRenders.mjs', import.meta.url), 'utf8');
  assert.match(driver, /^import \{ holdDevServerSocket \} from '\.\/support\/devServerSocket\.mjs';$/m);
  // One place opens a context, and every page comes from it.
  assert.equal((driver.match(/browser\.newContext\(/g) || []).length, 1);
  assert.equal((driver.match(/\.newPage\(\)/g) || []).length, 1);
  const open = driver.slice(driver.indexOf('const openPage = async (device'), driver.indexOf('return { page, context, state };'));
  const contextAt = open.indexOf('const context = await browser.newContext({');
  const holdAt = open.indexOf('await holdDevServerSocket(context, ORIGIN);');
  const pageAt = open.indexOf('const page = await context.newPage();');
  const gotoAt = open.indexOf('await page.goto(');
  assert.ok(contextAt >= 0 && holdAt > contextAt && pageAt > holdAt && gotoAt > pageAt, 'context, then the hold, then the page, then its load');
  // ORIGIN is the server the driver loads its page from.
  assert.match(open, /await page\.goto\(`\$\{ORIGIN\}\/tests\/browser\/everyQuestionRenders\.html`/);
  // A reload that does happen is still a finding: the driver does not catch and retry it.
  assert.match(driver, /the driver could not render it: /);
  assert.doesNotMatch(driver, /Execution context was destroyed/);
});
