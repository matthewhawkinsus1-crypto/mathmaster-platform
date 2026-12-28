// A stopped teacher journey names the step, the driver's line, the locator and
// where its picture is (tests/browser/teacherWorkflow/journeyStop.mjs).
//
// On #966 the district-id job stopped once with "locator.click: Timeout
// 30000ms exceeded" and nothing else: no click, no step, no picture kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { callLogOf, describeStop, driverFrame, keepStopPicture, stepAt } from '../browser/teacherWorkflow/journeyStop.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FAMILY = 'tests/browser/teacherWorkflow';
const DRIVERS = ['districtIdJourneys.mjs', 'teamsRemovalJourneys.mjs', 'practicePassTeamsJourneys.mjs', 'teamsExtraCreditJourneys.mjs', 'actionCenterReopenJourneys.mjs'];
const read = (file) => readFileSync(path.join(REPO, FAMILY, file), 'utf8');

// Playwright's own words, colour codes and all, as two real stops printed them.
const NOT_THERE = "locator.click: Timeout 30000ms exceeded.\nCall log:\n\u001b[2m  - waiting for locator('[data-teams-sync-class=\"c-alg1-p1\"]').getByRole('button', { name: 'Save sections' })\u001b[22m\n";
const COVERED = [
  'locator.click: Timeout 30000ms exceeded.', 'Call log:',
  "\u001b[2m  - waiting for getByRole('button', { name: 'Send now' })\u001b[22m",
  '\u001b[2m    - locator resolved to <button>Send now</button>\u001b[22m',
  '\u001b[2m  - attempting click action\u001b[22m',
  '\u001b[2m    2 × waiting for element to be visible, enabled and stable\u001b[22m',
  '\u001b[2m      - element is visible, enabled and stable\u001b[22m',
  '\u001b[2m      - scrolling into view if needed\u001b[22m',
  '\u001b[2m      - done scrolling\u001b[22m',
  '\u001b[2m      - <div class="menu-scrim"></div> intercepts pointer events\u001b[22m',
  '\u001b[2m    - retrying click action\u001b[22m',
  '\u001b[2m      - waiting 100ms\u001b[22m',
  '\u001b[2m      - <div class="menu-scrim"></div> intercepts pointer events\u001b[22m',
].join('\n');
const stopAt = (message, file, line) => Object.assign(new Error(message), {
  name: 'TimeoutError',
  stack: `TimeoutError: ${message}\n    at sidebar (${file}:${line}:13)\n    at run (${file}:999:3)\n    at async file://${file}:1000:5`,
});

const SOURCE = [
  "const sidebar = async (page) => {",           // 1
  "  await nav.click();",                        // 2
  "};",                                          // 3
  "const run = async (page) => {",               // 4
  "  // T1 ------------------------------------", // 5
  "  await openPanel(page);",                    // 6
  "  expect('T1', true, 'opened');",             // 7
  "  // T2 ------------------------------------", // 8
  "  await card(page).getByRole('button', { name: 'Save sections' }).click();", // 9
  "  expect('T2', true, 'saved');",              // 10
  "  await page.getByRole('button', { name: 'Send now' }).click();", // 11
  "};",                                          // 12
].join('\n');

test('the call log gives the locator, what it resolved to, and what kept it from acting', () => {
  assert.deepEqual(callLogOf(new Error(NOT_THERE)), {
    headline: 'locator.click: Timeout 30000ms exceeded.',
    waitingFor: "locator('[data-teams-sync-class=\"c-alg1-p1\"]').getByRole('button', { name: 'Save sections' })",
    resolved: null,
    reasons: [],
  });
  assert.deepEqual(callLogOf(new Error(COVERED)), {
    headline: 'locator.click: Timeout 30000ms exceeded.',
    waitingFor: "getByRole('button', { name: 'Send now' })",
    resolved: '<button>Send now</button>',
    reasons: ['<div class="menu-scrim"></div> intercepts pointer events'],
  });
});

test('an error that is not Playwright\'s still gets a headline and no invented locator', () => {
  assert.deepEqual(callLogOf(new Error('the class card never showed')), { headline: 'the class card never showed', waitingFor: null, resolved: null, reasons: [] });
  assert.deepEqual(callLogOf('a string was thrown'), { headline: 'a string was thrown', waitingFor: null, resolved: null, reasons: [] });
  assert.equal(callLogOf(undefined).headline, 'no message');
});

test('the driver\'s own line is the first stack frame in that file, however the path is written', () => {
  const file = '/home/runner/work/platform/tests/browser/teacherWorkflow/teamsRemovalJourneys.mjs';
  assert.deepEqual(driverFrame(stopAt(NOT_THERE, file, 163), file), { file: 'teamsRemovalJourneys.mjs', line: 163, column: 13 });
  const viaUrl = Object.assign(new Error('x'), { stack: `Error: x\n    at /opt/node22/lib/node_modules/playwright/lib/client.js:5:1\n    at async run (file://${file}:201:5)` });
  assert.deepEqual(driverFrame(viaUrl, file), { file: 'teamsRemovalJourneys.mjs', line: 201, column: 5 });
  assert.equal(driverFrame(Object.assign(new Error('x'), { stack: 'Error: x\n    at other (/a/otherJourneys.mjs:1:1)' }), file), null);
  assert.equal(driverFrame(new Error('x'), '/a/notInTheStack.mjs'), null);
  // A file whose name only ends the same way is another file.
  assert.equal(driverFrame(Object.assign(new Error('x'), { stack: 'Error: x\n    at run (/a/myteamsRemovalJourneys.mjs:3:1)' }), file), null);
});

test('a line belongs to the nearest step marker above it, or failing that to the last check above it', () => {
  assert.deepEqual(stepAt(SOURCE, 9), { step: 'T2', how: 'marker', code: "await card(page).getByRole('button', { name: 'Save sections' }).click();" });
  assert.deepEqual(stepAt(SOURCE, 6), { step: 'T1', how: 'marker', code: 'await openPanel(page);' });
  assert.deepEqual(stepAt(SOURCE, 11).step, 'T2');
  assert.deepEqual(stepAt(SOURCE, 2), { step: null, how: null, code: 'await nav.click();' });
  const unmarked = "const run = async () => {\n  await a();\n  expect('R1', ok, 'first');\n  await b();\n  expect('R2', ok, 'second');\n  await c.click();\n};";
  assert.deepEqual(stepAt(unmarked, 6), { step: 'R2', how: 'last check', code: 'await c.click();' });
  assert.deepEqual(stepAt(unmarked, 4), { step: 'R1', how: 'last check', code: 'await b();' });
  // A check on the stopped line itself has not run: it is not "the last check".
  assert.deepEqual(stepAt(unmarked, 5).step, 'R1');
  assert.deepEqual(stepAt(unmarked, 2), { step: null, how: null, code: 'await a();' });
  assert.deepEqual(stepAt(unmarked, 99), { step: 'R2', how: 'last check', code: '' });
});

test('one line says the step, the driver line and its code, the headline, the locator and why', () => {
  const file = '/work/tests/browser/teacherWorkflow/teamsRemovalJourneys.mjs';
  const reading = { read: () => SOURCE };
  assert.equal(
    describeStop(stopAt(NOT_THERE, file, 9), file, reading),
    "stopped in step T2, at teamsRemovalJourneys.mjs:9 `await card(page).getByRole('button', { name: 'Save sections' }).click();`: locator.click: Timeout 30000ms exceeded."
    + " | waiting for locator('[data-teams-sync-class=\"c-alg1-p1\"]').getByRole('button', { name: 'Save sections' })",
  );
  assert.equal(
    describeStop(stopAt(COVERED, file, 11), pathToFileURL(file).href, reading),
    "stopped in step T2, at teamsRemovalJourneys.mjs:11 `await page.getByRole('button', { name: 'Send now' }).click();`: locator.click: Timeout 30000ms exceeded."
    + " | waiting for getByRole('button', { name: 'Send now' }) | it resolved to <button>Send now</button> | last seen: <div class=\"menu-scrim\"></div> intercepts pointer events",
  );
  // A helper above every step (the sidebar): the line and the locator are still named.
  assert.match(describeStop(stopAt(NOT_THERE, file, 2), file, reading), /^stopped before any step, at teamsRemovalJourneys\.mjs:2 `await nav\.click\(\);`: locator\.click: Timeout 30000ms exceeded\. \| waiting for locator\(/);
});

test('it never hides that something is missing', () => {
  const file = '/work/tests/browser/teacherWorkflow/teamsRemovalJourneys.mjs';
  assert.equal(describeStop(new Error('boom'), '/work/elsewhere/driver.mjs'), 'stopped in driver.mjs (the stack names no line of it): boom | the error names no locator');
  const unreadable = describeStop(stopAt(NOT_THERE, file, 9), file, { read: () => { throw new Error('gone'); } });
  assert.match(unreadable, /^stopped before any step, at teamsRemovalJourneys\.mjs:9: locator\.click/);
  assert.doesNotMatch(describeStop(stopAt(COVERED, file, 11), file, { read: () => SOURCE }), /\u001b/, 'no colour codes in a log line');
});

test('the picture is saved where it says, and a picture that cannot be taken is said so', async () => {
  const calls = [];
  const page = { screenshot: async (options) => { calls.push(options); } };
  const file = path.join(REPO, 'tests/browser/artifacts/teamsRemoval/stopped-390.png');
  assert.equal(await keepStopPicture(page, file, { repo: REPO }), 'picture: tests/browser/artifacts/teamsRemoval/stopped-390.png');
  assert.deepEqual(calls, [{ path: file, fullPage: false, timeout: 15_000 }]);
  assert.equal(await keepStopPicture(page, file), `picture: ${file}`);
  const closed = { screenshot: async () => { throw new Error('page.screenshot: Target page, context or browser has been closed\nCall log:\n  - x'); } };
  assert.equal(await keepStopPicture(closed, file, { repo: REPO }), 'no picture (page.screenshot: Target page, context or browser has been closed)');
});

// ---- the five drivers of the district-id job -------------------------------------

test('each driver reports a stop through describeStop and keeps the picture, and none prints the bare first line any more', () => {
  for (const driver of DRIVERS) {
    const source = read(driver);
    assert.match(source, /^import \{ describeStop, keepStopPicture \} from '\.\/journeyStop\.mjs';$/m, driver);
    const handlers = source.match(/\} catch \(error\) \{[\s\S]*?\n {2,}\}/g) || [];
    const stop = handlers.filter((handler) => handler.includes('describeStop('));
    assert.equal(stop.length, 1, `${driver}: one stop handler`);
    assert.match(stop[0], /detail: `\$\{describeStop\(error, import\.meta\.url\)\} \| \$\{await keepStopPicture\(page, path\.join\(ARTIFACTS, `stopped(-\$\{label\})?-\$\{page\.viewportSize\(\)\.width\}\.png`\), \{ repo \}\)\}/, driver);
    assert.match(stop[0], /findings\.push\(\{ journey: (label|name), /, `${driver}: a stop is still a finding`);
    assert.doesNotMatch(source, /stopped: \$\{/, `${driver}: the old one-line report is gone`);
    assert.doesNotMatch(source, /error\.message\.split\('\\n'\)\[0\]/, driver);
    assert.match(source, /if \(findings\.length\) \{[\s\S]*process\.exit\(1\);/, `${driver}: a finding still fails the run`);
  }
});

test('the step named for each driver comes from its own source: four have markers, one falls back to its checks', () => {
  const steps = (driver) => new Set(read(driver).split('\n').map((_, index, lines) => stepAt(lines.join('\n'), index + 1)).filter(({ how }) => how).map(({ step, how }) => `${how}:${step}`));
  assert.ok(steps('teamsRemovalJourneys.mjs').has('marker:T1') && steps('teamsRemovalJourneys.mjs').has('marker:T7'));
  assert.ok(steps('districtIdJourneys.mjs').has('marker:D1'));
  assert.ok(steps('practicePassTeamsJourneys.mjs').has('marker:P4'));
  assert.ok(steps('teamsExtraCreditJourneys.mjs').has('marker:E4'));
  const reopened = steps('actionCenterReopenJourneys.mjs');
  assert.ok(reopened.has('last check:R1'), [...reopened].join(', '));
  assert.ok(![...reopened].some((entry) => entry.startsWith('marker:')), 'if this driver gains markers, they are used; this line then needs updating');
});

test('no check and no time limit was taken out of the five drivers', () => {
  // Counted on main before the stop report was added. A driver may gain checks; it may not lose one here unseen.
  const counted = {
    'districtIdJourneys.mjs': { expects: 0, timeouts: 0 }, 'teamsRemovalJourneys.mjs': { expects: 0, timeouts: 0 },
    'practicePassTeamsJourneys.mjs': { expects: 0, timeouts: 0 }, 'teamsExtraCreditJourneys.mjs': { expects: 0, timeouts: 0 },
    'actionCenterReopenJourneys.mjs': { expects: 0, timeouts: 0 },
  };
  for (const driver of DRIVERS) {
    const source = read(driver);
    // A line that is commented out is not a check.
    const live = source.split('\n').filter((line) => !/^\s*\/\//.test(line)).join('\n');
    counted[driver] = { expects: live.split('expect(').length - 1, timeouts: live.split('timeout:').length - 1 };
  }
  for (const driver of DRIVERS) {
    assert.ok(counted[driver].expects >= COUNTED_BEFORE[driver].expects, `${driver}: ${counted[driver].expects} checks, ${COUNTED_BEFORE[driver].expects} before`);
    assert.ok(counted[driver].timeouts >= COUNTED_BEFORE[driver].timeouts, `${driver}: ${counted[driver].timeouts} time limits, ${COUNTED_BEFORE[driver].timeouts} before`);
  }
});

// Counted on main 60a4f37aa616, before this change; the same after it.
const COUNTED_BEFORE = {
  'districtIdJourneys.mjs': { expects: 50, timeouts: 6 },
  'teamsRemovalJourneys.mjs': { expects: 45, timeouts: 30 },
  'practicePassTeamsJourneys.mjs': { expects: 22, timeouts: 16 },
  'teamsExtraCreditJourneys.mjs': { expects: 24, timeouts: 19 },
  'actionCenterReopenJourneys.mjs': { expects: 10, timeouts: 6 },
};
