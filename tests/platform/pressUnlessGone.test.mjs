// A browser driver presses a button the page may take away by itself, and
// fails only when the button is there and cannot be pressed
// (tests/browser/support/pressUnlessGone.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pressUnlessGone } from '../browser/support/pressUnlessGone.mjs';

// A button whose visibility is read from a list, one answer per look.
const button = ({ looks, click }) => {
  const seen = [...looks]; const calls = [];
  return { calls, isVisible: async () => { const next = seen.shift(); if (next instanceof Error) throw next; return next; }, click: async (options) => { calls.push(options); return click?.(); } };
};
const timedOut = () => { throw new Error('locator.click: Timeout 5000ms exceeded.'); };

test('not on the page: nothing is pressed', async () => {
  const fresh = button({ looks: [false] });
  assert.equal(await pressUnlessGone(fresh), 'not shown');
  assert.deepEqual(fresh.calls, []);
});

test('on the page and pressed: once, with a short limit of its own', async () => {
  const fresh = button({ looks: [true] });
  assert.equal(await pressUnlessGone(fresh), 'pressed');
  assert.deepEqual(fresh.calls, [{ timeout: 5000 }]);
});

test('seen, then taken away before the press: gone, not a failure', async () => {
  assert.equal(await pressUnlessGone(button({ looks: [true, false], click: timedOut })), 'gone');
});

test('seen, could not be pressed, and still there: the press\'s own error is thrown', async () => {
  await assert.rejects(pressUnlessGone(button({ looks: [true, true], click: timedOut })), /Timeout 5000ms exceeded/);
});

test('a page that has closed counts as not there, on either look', async () => {
  assert.equal(await pressUnlessGone(button({ looks: [new Error('Target closed')] })), 'not shown');
  assert.equal(await pressUnlessGone(button({ looks: [true, new Error('Target closed')], click: timedOut })), 'gone');
});

test('the Test lifecycle driver presses "Try a fresh question" this way, and still requires the retest to open', () => {
  const driver = readFileSync(new URL('../browser/testCycleLifecycleQa.mjs', import.meta.url), 'utf8');
  assert.match(driver, /await pressUnlessGone\(student\.getByRole\('button', \{ name: 'Try a fresh question' \}\)\);/);
  assert.doesNotMatch(driver, /Try a fresh question' \}\);\n[^\n]*\n\s+if \(await next\.isVisible\(\)/, 'the look-then-press that raced is gone');
  assert.equal(driver.split("'Try a fresh question'").length - 1, 1);
  // What the loop is for is still checked after it, with the same limit.
  assert.match(driver, /await pressUnlessGone\([^\n]+\n[\s\S]{0,200}?\n {2}\}\n {2}await waitForStage\(student, 'retest', 30_000\);\n {2}check\(true, 'student: finishing corrections opens the retest'\);/);
  assert.match(driver, /for \(let guard = 0; guard < 40; guard \+= 1\) \{/);
});
