/*
 * ONE SLIP IS ONE WARNING (polish walk row 567).
 *
 * A student in a secure Test who opens one new tab makes the browser say three things within 30ms: the window lost
 * focus, full screen ended, the tab is hidden. Each was counted, so the Test paused at the first slip, under a rule that
 * says "each time you leave it" and three times in all. The orders below were recorded from Chromium with real keys.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ExamIntegrityLogger } from '../../src/platform/assessment/examIntegrityLogger.js';

/** A made-up browser window: `play` sends the recorded events at their times and gives the types that were counted. */
const play = (moments, { start = 1_000_000, hidden = false, focused = true } = {}) => {
  const listeners = { document: {}, window: {} };
  const target = (name) => ({
    addEventListener: (type, handler) => { (listeners[name][type] ||= new Set()).add(handler); },
    removeEventListener: (type, handler) => { listeners[name][type]?.delete(handler); },
  });
  const before = { document: globalThis.document, window: globalThis.window, now: Date.now };
  let now = start;
  globalThis.document = Object.assign(target('document'), { hidden, fullscreenElement: {}, hasFocus: () => focused });
  globalThis.window = target('window');
  Date.now = () => now;
  const counted = [];
  try {
    const logger = new ExamIntegrityLogger({ examSessionId: 's1', onEvent: (event) => counted.push(event.type) });
    logger.startListening();
    const send = (where, type, event = {}) => listeners[where][type]?.forEach((handler) => handler({ type, preventDefault() {}, ...event }));
    const does = {
      blur: () => { focused = false; send('window', 'blur'); },
      focus: () => { focused = true; send('window', 'focus'); },
      hidden: () => { document.hidden = true; send('document', 'visibilitychange'); },
      visible: () => { document.hidden = false; send('document', 'visibilitychange'); },
      fullOff: () => { document.fullscreenElement = null; send('document', 'fullscreenchange'); },
      fullOn: () => { document.fullscreenElement = {}; send('document', 'fullscreenchange'); },
      copy: () => send('document', 'keydown', { key: 'c', ctrlKey: true }),
      copyFromMenu: () => send('document', 'copy'),
      pasteFromMenu: () => send('document', 'paste'),
      menu: () => send('document', 'contextmenu', { defaultPrevented: false }),
    };
    for (const [at, what] of moments) { now = start + at; does[what](); }
    logger.stopListening();
    const left = Object.values(listeners).flatMap((kinds) => Object.values(kinds)).reduce((sum, set) => sum + set.size, 0);
    assert.equal(left, 0, 'every listener is taken off when the Test ends');
  } finally {
    globalThis.document = before.document; globalThis.window = before.window; Date.now = before.now;
  }
  return counted;
};

const NEW_TAB = [[0, 'blur'], [11, 'fullOff'], [27, 'hidden']];

test('one new tab, there and back, is one', () => {
  assert.equal(play([...NEW_TAB, [2527, 'visible'], [2528, 'focus']]).length, 1);
  assert.equal(play([[0, 'fullOff'], [8, 'blur'], [20, 'hidden']]).length, 1, 'full screen may end first');
  assert.equal(play([[0, 'hidden'], [4, 'blur']]).length, 1, 'the order that was already one');
});

test('full screen that is only told to have ended on the way back is the same slip', () => {
  assert.equal(play([[0, 'blur'], [20, 'hidden'], [9000, 'visible'], [9001, 'focus'], [9017, 'fullOff']]).length, 1);
  assert.equal(play([[0, 'blur'], [20, 'hidden'], [9000, 'visible'], [9016, 'fullOff'], [9020, 'focus']]).length, 1, 'told before focus is back');
});

test('focus that flickers on the way back from another window is the same slip', () => {
  assert.equal(play([[0, 'blur'], [2515, 'focus'], [2516, 'blur'], [2521, 'focus']]).length, 1);
});

test('every separate slip still counts', () => {
  assert.equal(play([...NEW_TAB, [2500, 'visible'], [2501, 'focus'], [5000, 'fullOn'], [8000, 'blur'], [8010, 'fullOff'], [8020, 'hidden']]).length, 2, 'two new tabs');
  assert.equal(play([[0, 'fullOff'], [3000, 'blur'], [3009, 'hidden']]).length, 2, 'Escape, then a new tab');
  assert.equal(play([[0, 'blur'], [2500, 'focus'], [5000, 'fullOff']]).length, 2, 'another window, then Escape');
  assert.equal(play([[0, 'blur'], [4000, 'focus'], [4800, 'blur'], [9000, 'focus'], [9800, 'blur']]).length, 3, 'three times to another window');
  assert.equal(play([[0, 'blur'], [10_000, 'hidden']]).length, 2, 'what comes long after, with no return, counts as it did');
});

test('a first slip is never missed', () => {
  assert.equal(play([[0, 'focus'], [100, 'blur']]).length, 1, 'focus alone starts no grace');
  assert.equal(play([[0, 'fullOn'], [100, 'fullOff']]).length, 1);
  assert.equal(play([[0, 'visible'], [100, 'hidden']]).length, 1);
});

test('copy, paste and right-click are counted by themselves, beside a slip too', () => {
  assert.deepEqual(play([[0, 'copy'], [10, 'copy'], [20, 'menu']]), ['shortcut_attempt', 'shortcut_attempt', 'context_menu']);
  assert.equal(play([[0, 'blur'], [100, 'focus'], [200, 'copy']]).length, 2);
  assert.equal(play([[0, 'copy'], [100, 'blur']]).length, 2, 'a copy does not hide a leave');
  assert.deepEqual(play([[0, 'blur'], [100, 'focus'], [200, 'copyFromMenu'], [210, 'pasteFromMenu']]), ['window_blur', 'copy_paste_attempt', 'copy_paste_attempt'], 'from a menu, close to a slip');
});

test('a Test the teacher resumes while the student is away: the way back is no slip', () => {
  // The logger starts again on the resume (SecureExamContainer.jsx), with the student still in the other window or tab.
  assert.equal(play([[3000, 'focus'], [3001, 'blur'], [3006, 'focus']], { focused: false }).length, 0, 'focus that flickers');
  assert.equal(play([[3000, 'visible'], [3016, 'fullOff'], [3020, 'focus']], { hidden: true, focused: false }).length, 0, 'full screen told late');
  assert.equal(play([[3000, 'focus'], [6000, 'blur']], { focused: false }).length, 1, 'leaving again after it counts');
  assert.equal(play([[3000, 'hidden']], { focused: false }).length, 1, 'and so does a tab hidden before any return, as before');
  assert.equal(play([[100, 'focus'], [200, 'blur']]).length, 1, 'a student who was in the window gets no grace');
});
