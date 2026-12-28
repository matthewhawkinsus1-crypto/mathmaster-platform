// The new student view's question driver logs out from an open question in full screen and holds that nothing of
// the question is left: no question, no full screen, no question layout. It read as soon as the question was gone;
// the browser ends full screen a moment later, and the check was red on every run in the browser CI uses
// (28 December 2026). This holds that all three are waited for, with a bound, and all three still read and held.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

test('logging out from a question is read once the question, full screen and its layout are gone, and all three are held', () => {
  const driver = executableSource(readFileSync('tests/browser/newStudentViewQuestion.mjs', 'utf8'));
  const part = region(driver, "['frame: Log Out from an open question', async () => {", 'prepare: installDeviceStorageFault', 'the log-out case, to the one that asks first');
  const press = part.indexOf("await page.keyboard.press('Enter');");
  const wait = part.indexOf("await page.waitForFunction(() => !document.querySelector('.math-tool-workspace') && !document.fullscreenElement && !document.documentElement.dataset.questionLayout, null, { timeout: 10_000 }).catch(() => {});");
  const read = part.indexOf("const after = await page.evaluate(() => ({ question: Boolean(document.querySelector('.math-tool-workspace')), full: Boolean(document.fullscreenElement), layout: document.documentElement.dataset.questionLayout || '' }));");
  const held = part.indexOf("check(!after.question && !after.full && after.layout === '' && errors.length === 0, `frame: on ${name}, it logs out and leaves nothing of the question behind`,");
  for (const [name, at] of Object.entries({ press, wait, read, held })) assert.notEqual(at, -1, name);
  assert.ok(press < wait && wait < read && read < held, 'pressed, waited for, read, held');
  // The laptop is still put in full screen first, so there is a full screen to end.
  assert.match(part, /\['a laptop in full screen', LAPTOP, true\]/);
  assert.match(part, /if \(full\) await press\(page, \/Full screen\$\/\);/);
});
