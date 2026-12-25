// A page of a teacher-harness journey that never opens says what it showed
// (tests/browser/teacherWorkflow/openingWatch.mjs). The wait itself is
// Playwright's, with the driver's own limit, and still fails.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
import { watchOpening } from '../browser/teacherWorkflow/openingWatch.mjs';

const fakePage = ({ words = 'Opening MathMaster…', stages = '2026-12-24T17:43:18 page 40ms auth:signed-in 62ms', unreadable = null } = {}) => {
  const page = new EventEmitter();
  const main = {};
  page.mainFrame = () => main;
  page.evaluate = async () => { if (unreadable) throw new Error(unreadable); return { words, stages }; };
  return page;
};
const request = (path, failure = null) => ({ url: () => `http://127.0.0.1:5188${path}`, failure: () => (failure ? { errorText: failure } : null) });
const never = { waitFor: async (options) => { throw new Error(`locator.waitFor: Timeout ${options.timeout}ms exceeded.\nCall log:\n  - waiting for getByText('Log Out')`); } };

test('a page that opens is waited for with the driver\'s own limit, and nothing is added', async () => {
  const asked = [];
  await watchOpening(fakePage()).waitFor({ waitFor: async (options) => { asked.push(options); } }, { timeout: 120_000 });
  assert.deepEqual(asked, [{ timeout: 120_000 }], 'once, with its limit');
});

test('a page that never opens still fails, and its first line says what the page showed', async () => {
  const page = fakePage();
  const opening = watchOpening(page);
  const [sent, lost, stuck] = [request('/src/main.jsx'), request('/src/App.jsx', 'net::ERR_CONNECTION_RESET'), request('/src/QuestionEngine.jsx')];
  for (const entry of [sent, lost, stuck]) page.emit('request', entry);
  page.emit('requestfinished', sent);
  page.emit('requestfailed', lost);
  page.emit('response', { status: () => 504, url: () => 'http://127.0.0.1:5188/node_modules/.vite/deps/x.js?v=1' });
  page.emit('response', { status: () => 200, url: () => 'http://127.0.0.1:5188/src/main.jsx' });
  page.emit('pageerror', new Error('Failed to fetch dynamically imported module'));
  page.emit('framenavigated', page.mainFrame());
  page.emit('framenavigated', page.mainFrame());
  page.emit('framenavigated', {});
  await assert.rejects(opening.waitFor(never, { timeout: 120_000 }), (error) => {
    const [first, ...rest] = error.message.split('\n');
    assert.match(first, /^locator\.waitFor: Timeout 120000ms exceeded\. — on screen: "Opening MathMaster…"; start reached: 2026-12-24T17:43:18 page 40ms auth:signed-in 62ms;/);
    assert.match(first, /requests that failed: \/src\/App\.jsx \(net::ERR_CONNECTION_RESET\);/);
    assert.match(first, /requests refused: \/node_modules\/\.vite\/deps\/x\.js\?v=1 \(504\);/);
    assert.match(first, /requests never answered: \/src\/QuestionEngine\.jsx;/);
    assert.match(first, /page errors: Failed to fetch dynamically imported module;/);
    assert.match(first, /the page loaded 2 times$/);
    assert.doesNotMatch(first, /main\.jsx/, 'a file that came is not named');
    assert.match(rest.join('\n'), /waiting for getByText\('Log Out'\)/, 'Playwright\'s own log is kept');
    return true;
  });
});

test('a page that cannot be read says so instead of hiding the timeout', async () => {
  await assert.rejects(watchOpening(fakePage({ unreadable: 'Target closed' })).waitFor(never, { timeout: 90_000 }), /Timeout 90000ms exceeded\. — the page could not be read \(Target closed\); start reached: no stage/);
});

test('a page too busy to answer does not hold the report up', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const page = fakePage();
  page.evaluate = () => new Promise(() => {});
  const failed = assert.rejects(watchOpening(page).waitFor(never, { timeout: 120_000 }), /Timeout 120000ms exceeded\. — the page could not be read \(it did not answer in 5 s\)/);
  await new Promise((resolve) => { setImmediate(resolve); });
  t.mock.timers.tick(5000);
  await failed;
});

test('the private-controls journeys open every page this way, with the limits they had', () => {
  const driver = readFileSync(new URL('../browser/teacherWorkflow/privateControlsJourneys.mjs', import.meta.url), 'utf8');
  assert.match(driver, /const opening = watchOpening\(page\);\n {2}await page\.goto\(`\$\{PAGE\}\?reset=1&controls=\$\{mode\}&as=student[^\n]*\n {2}await opening\.waitFor\(page\.getByText\('Log Out'\)\.first\(\), \{ timeout: 120_000 \}\);/);
  assert.match(driver, /const opening = watchOpening\(page\);\n {2}await page\.goto\(`\$\{PAGE\}\?reset=1&controls=\$\{mode\}\$\{extra\}`[^\n]*\n {2}await opening\.waitFor\(page\.getByRole\('heading', \{ name: 'Live Class', exact: true \}\), \{ timeout: 90_000 \}\);/);
});
