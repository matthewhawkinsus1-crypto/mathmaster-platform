// The secure Test's browser driver compares today's student view with the new one. Two of its readings were made
// before the page had finished what the driver itself had just caused, and went red on a busy machine with either
// view the odd one out (27 December 2026). This holds the two waits, and that nothing compared was taken away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const driver = executableSource(readFileSync('tests/browser/newStudentViewSecureTest.mjs', 'utf8'));

test('the count of integrity events after the tries is read once it has stopped moving', () => {
  // The leave-page question ends full screen in the browser CI runs: one event in each view, landing just after.
  const tries = region(driver, "page.on('dialog', stay);", "await exam(page, 'proctorExamAction', { examSessionId: id, action: 'lock' });", 'from the typed addresses to the teacher\'s pause');
  assert.match(tries, /let counted = null;\s*await waitFor\(page, async \(\) => \{ const now = await events\(\); const settled = now === counted; counted = now; if \(!settled\) await page\.waitForTimeout\(1000\); return settled; \}, 20000\);\s*seen\.eventsAfterTries = counted;/);
  assert.doesNotMatch(tries, /seen\.eventsAfterTries = await events\(\);/, 'not read at once');
  // Still compared between the views, and now also held to the full screen's own account.
  assert.match(driver, /same\(`\$\{at\}: trying every way out is as many integrity events as today`, now\.eventsAfterTries, next\.eventsAfterTries\);/);
  assert.match(driver, /check\(!seen\.fullAtStart \|\| seen\.fullAfterTries \|\| seen\.eventsAfterTries >= 1, `\$\{at\}, \$\{view\}: taken out of full screen by the tries is at least one integrity event`/);
  assert.match(driver, /check\(next\['in progress'\]\.events === 0, `\$\{at\}: starting it is no integrity event`/);
});

test('a state is read once a passing notice has passed, and every word on the page is still read', () => {
  const look = region(driver, 'const look = async (state) => {', "await look('in progress');", 'one look at a state');
  const wait = look.indexOf("await waitFor(page, async () => !(await page.locator('.mm-toast-viewport .mm-toast').count()), 20000);");
  const read = look.indexOf('saved: await savedWords(page),');
  assert.ok(wait !== -1 && read !== -1 && wait < read, 'the notice is waited out before the words are read');
  // The words are read from the whole page, notices included: one that never goes is still a difference.
  assert.match(driver, /const savedWords = \(page\) => page\.evaluate\(\(\) => \[\.\.\.new Set\(\(document\.body\.innerText\.match\(/);
  assert.match(driver, /same\(`\$\{at\}, \$\{state\}: the saved words are today's`, now\[state\]\.saved, next\[state\]\.saved\);/);
  // The notice itself is read while it is up, straight after the Backs, and its words compared between the views.
  const held = driver.indexOf('seen.held = /Your test is still open/.test(');
  const notices = driver.indexOf("seen.notices = await page.evaluate(() => [...new Set([...document.querySelectorAll('.mm-toast-viewport .mm-toast .mm-toast__body')]");
  const keys = driver.indexOf("for (const key of ['Escape',");
  assert.ok(held !== -1 && held < notices && notices < keys, 'read where the notice is certainly up');
  assert.match(driver, /check\(now\.notices\.length > 0, /);
  assert.match(driver, /same\(`\$\{at\}: the notice a Back leaves has today's words`, now\.notices, next\.notices\);/);
  // That the notice was shown at all is its own check.
  assert.match(driver, /seen\.held = \/Your test is still open\/\.test\(/);
  assert.match(driver, /check\(seen\.back\.every\(Boolean\) && seen\.held,/);
});
