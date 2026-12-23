// THE KEYBOARD SWEEP WAITS FOR A PANEL TO TAKE FOCUS BEFORE IT PRESSES ESCAPE.
//
// The sweep looked once, 450 ms after opening a panel, and pressed Escape where
// focus then was. The Calculator takes focus a frame after it opens and closes
// on Escape while focus is in it, so on a slow runner Escape went to the button
// that opened it and the gate reported "cannotClose" for a panel that closes:
// literal:typed on #922 (22 December 2026). tests/browser/support/
// popupFocusWait.mjs has the measurement. Here: when the sweep waits, the wait
// itself with the clock held, and that the sweep's probe uses both.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  POPUP_FOCUS_LIMIT_MS, POPUP_FOCUS_POLL_MS, popupAwaitsFocus, waitForFocusToLeaveTrigger,
} from '../browser/support/popupFocusWait.mjs';

test('the sweep waits only where Escape must close what opened and focus is still on the trigger', () => {
  assert.equal(popupAwaitsFocus({ opened: true, kind: 'floating-panel', focusOnTrigger: true }), true);
  assert.equal(popupAwaitsFocus({ opened: true, kind: 'dialog', focusOnTrigger: true }), true);
  assert.equal(popupAwaitsFocus({ opened: true, kind: 'popover', focusOnTrigger: true }), true);
  // A plain disclosure keeps focus on its trigger by design: waiting would cost the limit every time.
  assert.equal(popupAwaitsFocus({ opened: true, kind: 'disclosure', focusOnTrigger: true }), false);
  // Focus already moved, or nothing opened: nothing to wait for.
  assert.equal(popupAwaitsFocus({ opened: true, kind: 'floating-panel', focusOnTrigger: false }), false);
  assert.equal(popupAwaitsFocus({ opened: false, kind: 'floating-panel', focusOnTrigger: true }), false);
});

// Focus leaves the trigger at `movesAtMs`; the clock moves only when the wait sleeps.
const heldClock = (movesAtMs) => {
  let nowMs = 1_000;
  const startedAt = nowMs;
  const slept = [];
  let reads = 0;
  return {
    read: async () => { reads += 1; return { focusOnTrigger: nowMs - startedAt < movesAtMs, readAtMs: nowMs - startedAt }; },
    sleep: async (ms) => { assert.ok(slept.length < 1_000, 'the wait went on past its limit'); slept.push(ms); nowMs += ms; },
    now: () => nowMs,
    slept,
    reads: () => reads,
  };
};

test('the wait ends the moment focus has moved, with the reading taken then', async () => {
  const clock = heldClock(260);
  const waited = await waitForFocusToLeaveTrigger({ read: clock.read, sleep: clock.sleep, now: clock.now });
  assert.deepEqual(waited, { reading: { focusOnTrigger: false, readAtMs: 275 }, waitedMs: 275, moved: true });
  assert.equal(clock.slept.length, 11);
  assert.ok(clock.slept.every((ms) => ms === POPUP_FOCUS_POLL_MS));
});

test('focus that has already moved costs one reading and no sleep', async () => {
  const clock = heldClock(0);
  const waited = await waitForFocusToLeaveTrigger({ read: clock.read, sleep: clock.sleep, now: clock.now });
  assert.equal(waited.moved, true);
  assert.equal(waited.waitedMs, 0);
  assert.equal(clock.reads(), 1);
  assert.deepEqual(clock.slept, []);
});

test('focus that never moves stops the wait at its limit, and says so', async () => {
  const clock = heldClock(Infinity);
  const waited = await waitForFocusToLeaveTrigger({ read: clock.read, sleep: clock.sleep, now: clock.now });
  assert.equal(waited.moved, false, 'the panel is then judged with Escape where focus is, as before');
  assert.equal(waited.waitedMs, POPUP_FOCUS_LIMIT_MS);
  assert.equal(waited.reading.focusOnTrigger, true);
  assert.equal(clock.slept.length, POPUP_FOCUS_LIMIT_MS / POPUP_FOCUS_POLL_MS);
});

test('the limit is five seconds and the poll 25 ms', () => {
  assert.equal(POPUP_FOCUS_LIMIT_MS, 5_000);
  assert.equal(POPUP_FOCUS_POLL_MS, 25);
});

test("the sweep's popup probe reads where focus is, waits by the rule, and still presses Escape and judges it", () => {
  const driver = readFileSync(new URL('../browser/keyboardSweep.mjs', import.meta.url), 'utf8');
  assert.match(driver, /^import \{ popupAwaitsFocus, waitForFocusToLeaveTrigger \} from '\.\/support\/popupFocusWait\.mjs';$/m);
  const probe = driver.slice(driver.indexOf('const popupProbe = async (page, stops) => {'), driver.indexOf('\n};\n', driver.indexOf('const popupProbe = async (page, stops) => {')));
  // The reading says whether focus is still on the trigger.
  assert.match(probe, /focusOnTrigger: Boolean\(el && act && \(act === el \|\| el\.contains\(act\)\)\),/);
  // The first look is where it was: 450 ms after Enter.
  assert.match(probe, /await page\.keyboard\.press\('Enter'\);\n\s*await wait\(page, 450\);\n\s*const readOpened = \(\) => page\.evaluate\(/);
  // The wait: by the rule, on the probe's own reading, once the kind is known and before the entry is made.
  const kindAt = probe.indexOf("const kind = newSurfaces.some((s) => /dialog/.test(s)) ? 'dialog'");
  const waitAt = probe.indexOf('if (popupAwaitsFocus({ opened: didOpen, kind, focusOnTrigger: opened.focusOnTrigger })) {');
  const entryAt = probe.indexOf('const entry = { id: stop.id,');
  const escapeAt = probe.lastIndexOf("await page.keyboard.press('Escape');");
  assert.ok(kindAt > 0 && waitAt > kindAt && entryAt > waitAt && escapeAt > entryAt, 'kind, then the wait, then the entry, then Escape');
  assert.match(probe.slice(waitAt, entryAt), /const waited = await waitForFocusToLeaveTrigger\(\{ read: readOpened, sleep: \(ms\) => wait\(page, ms\) \}\);\n\s*opened = waited\.reading;\n\s*focusWait = \{ waitedMs: waited\.waitedMs, moved: waited\.moved \};/);
  // The report keeps how long it waited and whether focus moved.
  assert.match(probe, /\.\.\.\(focusWait \? \{ focusWait \} : \{\}\) \};/);
  // What is judged is unchanged: Escape, then whether what opened is still open.
  assert.match(probe, /const closedByEscape = newSurfaces\.every\(\(s\) => !after\.surfaces\.includes\(s\)\) && !\(expandedNow && after\.expanded === 'true'\);/);
  assert.match(driver, /escapeFailures: \(entry\.popups \|\| \[\]\)\.filter\(\(p\) => p\.opened && p\.escapeExpected && p\.closedByEscape === false\),/);
});
