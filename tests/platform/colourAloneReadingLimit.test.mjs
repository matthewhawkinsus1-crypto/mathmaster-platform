// Each reading of the colour-alone driver has a time limit of its own and fails
// by name (tests/browser/support/readingLimit.mjs, tests/browser/colourAloneCues.mjs).
//
// On pull request #971 the step that takes 43 seconds said nothing for 24
// minutes and was cancelled by the job's 30-minute limit: no reading named, no
// step, a cancelled job instead of a failed one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { closeWithin, ReadingStalled, withinLimit } from '../browser/support/readingLimit.mjs';
import { closeProblem, READING_LIMIT_MS, readingLimit } from '../browser/colourAloneCues.mjs';
import { jobsOf, readWorkflow, stepsOf } from './helpers/ciWorkflows.mjs';

const driver = readFileSync(new URL('../browser/colourAloneCues.mjs', import.meta.url), 'utf8');
// A clock the test turns by hand.
const clock = () => {
  const timers = new Map(); let id = 0;
  return { setTimer: (run, ms) => { id += 1; timers.set(id, { run, ms }); return id; }, clearTimer: (which) => timers.delete(which), fire: () => { for (const [key, { run }] of [...timers]) { timers.delete(key); run(); } }, pending: () => timers.size, waits: () => [...timers.values()].map(({ ms }) => ms) };
};
const never = () => new Promise(() => {});

test('a reading that finishes gives its value, and leaves no timer behind', async () => {
  const time = clock();
  assert.equal(await withinLimit('phone light', async (at) => { at('opening the page'); return 26; }, { limitMs: 1000, ...time }), 26);
  assert.equal(time.pending(), 0);
});

test('a reading that never finishes fails by name, with its limit and the step it had begun', async () => {
  const time = clock();
  const reading = withinLimit('phone light', async (at) => { at('opening the page'); at('reading the page without colour'); await never(); }, { limitMs: 300_000, ...time });
  await Promise.resolve(); await Promise.resolve();
  assert.deepEqual(time.waits(), [300_000]);
  time.fire();
  await assert.rejects(reading, (error) => {
    assert.ok(error instanceof ReadingStalled);
    assert.equal(error.message, 'phone light did not finish in 300 s (it had begun: reading the page without colour)');
    assert.equal(error.step, 'reading the page without colour');
    return true;
  });
});

test('one that stalls before naming a step says so', async () => {
  const time = clock();
  const reading = withinLimit('desktop dark', never, { limitMs: 5000, ...time });
  await Promise.resolve();
  time.fire();
  await assert.rejects(reading, { message: 'desktop dark did not finish in 5 s (it had begun nothing it named)' });
});

test('the reading\'s own failure is thrown as it is, at once, not turned into a stall', async () => {
  const time = clock();
  const boom = new Error('locator.waitFor: Timeout 180000ms exceeded.');
  await assert.rejects(withinLimit('phone dark', async () => { throw boom; }, { limitMs: 1000, ...time }), (error) => error === boom);
  assert.equal(time.pending(), 0);
});

test('a reading with no limit is refused: there is no way to ask for "for ever"', () => {
  for (const limitMs of [undefined, 0, -1, NaN]) assert.throws(() => withinLimit('x', async () => 1, { limitMs }), RangeError);
});

test('with a real clock: the timer alone keeps the process waiting, and a late failure after a stall is not a second error', async () => {
  // Nothing else is pending here, as when a browser has gone: the reading must still fail by name, not end the run quietly.
  let rejectLater;
  const reading = withinLimit('phone light', () => new Promise((_, reject) => { rejectLater = reject; }), { limitMs: 20 });
  await assert.rejects(reading, ReadingStalled);
  rejectLater(new Error('the page closed'));
  await new Promise((resolve) => setTimeout(resolve, 10));
});

test('closing something stuck gives up after its limit and never throws', async () => {
  const time = clock();
  const stuck = closeWithin(never, 30_000, time);
  await Promise.resolve();
  assert.deepEqual(time.waits(), [30_000]);
  time.fire();
  assert.equal(await stuck, 'gave up');
  assert.equal(await closeWithin(async () => {}, 1000, clock()), 'closed');
  assert.equal(await closeWithin(async () => { throw new Error('already closed'); }, 1000, clock()), 'failed');
});

// ---- the driver -----------------------------------------------------------------

test('the limit is five minutes, and the environment can shorten it but never lengthen it', () => {
  assert.equal(readingLimit(undefined), 300_000);
  assert.equal(readingLimit(''), 300_000);
  assert.equal(readingLimit('8000'), 8000);
  assert.equal(readingLimit('99999999'), 300_000);
  assert.equal(readingLimit('-5'), 300_000);
  assert.equal(readingLimit('soon'), 300_000);
  if (!process.env.COLOUR_ALONE_READING_LIMIT_MS) assert.equal(READING_LIMIT_MS, 300_000);
});

test('both kinds of reading run inside the limit, each naming itself and its steps', () => {
  const wrapped = driver.match(/await withinLimit\(`\$\{viewport\.id\} \$\{theme\}`, async \(at\) => \{[\s\S]*?\n {10}\}, \{ limitMs: READING_LIMIT_MS \}\);/g) || [];
  assert.equal(wrapped.length, 2);
  for (const step of ['opening the window', 'opening the page', 'drawing the line', 'reading the page without colour', 'taking the pictures', 'reading at 200% text']) assert.ok(wrapped[0].includes(`at('${step}');`), step);
  for (const step of ['opening the window', 'opening the page', 'reading the names']) assert.ok(wrapped[1].includes(`at('${step}');`), step);
  // Everything that touches the page is inside: nothing is left before or after the wrap in either try.
  assert.equal((driver.match(/try \{\n {10}await withinLimit\(/g) || []).length, 2);
  assert.equal((driver.match(/\}, \{ limitMs: READING_LIMIT_MS \}\);\n {8}\} catch \(error\) \{/g) || []).length, 2);
  assert.equal((driver.match(/await openCues\(page, origin, /g) || []).length, 2);
});

test('opening the window is inside the limit too: it has no limit of its own', () => {
  // On #971 six readings printed and then nothing. With newPage held, the first cut of this patch did the same.
  const wrapped = driver.match(/await withinLimit\(`\$\{viewport\.id\} \$\{theme\}`, async \(at\) => \{[\s\S]*?\n {10}\}, \{ limitMs: READING_LIMIT_MS \}\);/g) || [];
  for (const call of ['context = await browser.newContext(', 'await context.route(', 'const page = await context.newPage(', "page.on('pageerror'"]) {
    assert.equal(driver.split(call).length - 1, 2, `${call} twice in the driver`);
    for (const reading of wrapped) assert.equal(reading.split(call).length - 1, 1, `${call} inside each reading`);
  }
  // Each is awaited: none is started and left behind.
  for (const call of ['browser.newContext(', 'context.route(', 'context.newPage(']) assert.equal(driver.split(call).length - 1, 2, call);
  for (const reading of wrapped) {
    assert.ok(reading.indexOf("at('opening the window');") < reading.indexOf('browser.newContext('));
    assert.ok(reading.indexOf('context.newPage(') < reading.indexOf("at('opening the page');"));
  }
  assert.equal((driver.match(/\n {8}let context = null;\n {8}try \{\n {10}await withinLimit\(/g) || []).length, 2);
});

test('a window or browser that fails to close, or will not, is a failed reading, by name', () => {
  // Before the limit, context.close() throwing failed the run. Closing within a limit must not make that pass.
  assert.equal(closeProblem('its window', 'failed'), 'its window failed to close');
  assert.equal(closeProblem('its window', 'gave up'), 'its window did not close in 30 s');
  const windows = driver.match(/const closed = context \? await closeWithin\(\(\) => context\.close\(\), CLOSE_LIMIT_MS\) : 'closed';\n {10}if \(closed !== 'closed' && !stalled\) \{\n {12}results\.push\(\{ viewport: viewport\.id, theme, problems: \[closeProblem\('its window', closed\)\] \}\);\n {12}console\.log\(`FAIL \$\{viewport\.id\} \$\{theme\}: \$\{closeProblem\('its window', closed\)\}`\);/g) || [];
  assert.equal(windows.length, 2);
  assert.match(driver, /const closed = await closeWithin\(\(\) => browser\.close\(\), CLOSE_LIMIT_MS\);\n {4}if \(closed !== 'closed' && !stalled\) \{\n {6}results\.push\(\{ viewport: 'all', theme: 'the end', problems: \[closeProblem\('the browser', closed\)\] \}\);/);
  // Every result of closeWithin is looked at: none is awaited and dropped.
  assert.equal((driver.match(/closeWithin\(/g) || []).length, 3);
  assert.equal((driver.match(/const closed = [^\n]*closeWithin\(/g) || []).length, 3);
  // A failing reading fails the run: that rule is the driver's own and unchanged.
  assert.match(driver, /const failing = results\.filter\(\(result\) => result\.problems\.length\);/);
  assert.match(driver, /if \(failing\.length\) \{[\s\S]*?process\.exitCode = 1;/);
});

test('a stall is a failed reading, stops the run, and the process leaves even if the browser will not close', () => {
  assert.equal((driver.match(/results\.push\(\{ viewport: viewport\.id, theme, problems: \[`could not read the page: \$\{error\.message\.split\('\\n'\)\[0\]\}`\] \}\);\n\s+console\.log\(`FAIL \$\{viewport\.id\} \$\{theme\}: [^\n]+\n\s+\/\/[^\n]+\n\s+if \(error instanceof ReadingStalled\) stalled = error;/g) || []).length, 2);
  assert.equal((driver.match(/\n {8}\}\n {8}if \(stalled\) break;\n {6}\}/g) || []).length, 2);
  assert.equal((driver.match(/\) \{\n {6}if \(stalled\) break;\n/g) || []).length, 2);
  assert.match(driver, /process\.exitCode = 1;\n[^\n]+\n {4}if \(stalled\) process\.exit\(1\);/);
  assert.doesNotMatch(driver, /await (context|browser)\.close\(\);/, 'no close left that could wait for ever');
});

test('no wait inside a reading was shortened or taken out', () => {
  const limits = [...driver.matchAll(/timeout: ([\d_]+)/g)].map((match) => Number(match[1].replaceAll('_', ''))).sort((a, b) => a - b);
  assert.deepEqual(limits, [5000, 60000, 180000, 180000]);
  assert.equal((driver.match(/waitForTimeout\(/g) || []).length, 3);
  // The whole reading's limit is longer than the longest single wait, and far shorter than the job's.
  assert.ok(READING_LIMIT_MS > 180_000 || Boolean(process.env.COLOUR_ALONE_READING_LIMIT_MS));
});

test('the workflow still runs the driver as before, with no limit of its own set for it', () => {
  const steps = Object.values(jobsOf(readWorkflow('theme-certification.yml'))).flatMap(stepsOf).filter((step) => /run: node tests\/browser\/colourAloneCues\.mjs\s*$/m.test(step));
  assert.ok(steps.length >= 1);
  for (const step of steps) assert.doesNotMatch(step, /COLOUR_ALONE_READING_LIMIT_MS|continue-on-error/);
  assert.doesNotMatch(readWorkflow('theme-certification.yml'), /COLOUR_ALONE_READING_LIMIT_MS/);
});
