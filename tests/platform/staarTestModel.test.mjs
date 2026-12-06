/*
 * MOVING THROUGH A SECTION ON THE STAAR SCREEN, AND WHAT ITS TOOLS KEEP
 * (src/platform/staar/staarTestModel.js; plan section 3).
 *
 *   - Next on an unanswered question warns first; Yes goes on, No stays;
 *   - after the last question Next opens the end-of-test review page;
 *   - Back is faded on the first question;
 *   - the Items strip marks unanswered (▲) and marked-for-review (flag);
 *   - Submit never says an unanswered question was submitted;
 *   - marks, notes (10,000 characters) and settings are kept for the session;
 *   - zoom is 1X = 17px and ×1.29 a step; the color schemes include the three
 *     the owner named.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NOTEPAD_LIMIT, NOT_ANSWERED_WARNING, REVIEW_HEADING, STAAR_COLOR_SCHEMES, STAAR_MOVE, STAAR_TOOLS,
  buildStaarItems, clampNote, describeStaarItem, isAnsweredStatus, lastSavedLabel, readMarks, readNotes,
  readStaarSettings, staarBack, staarNext, staarProgressPercent, staarReviewSummary, staarSessionKey, toggleMark,
  toggleStrike, writeMarks, writeNote, writeStaarSettings, zoomFontPx, zoomLabel,
} from '../../src/platform/staar/staarTestModel.js';

const memoryStorage = () => {
  const map = new Map();
  return { getItem: (key) => (map.has(key) ? map.get(key) : null), setItem: (key, value) => map.set(key, String(value)), removeItem: (key) => map.delete(key) };
};

// Storage indices 4, 5, 6, 7: a section later in the assignment.
const entries = [
  { index: 4, status: 'correct' },
  { index: 5, status: 'notStarted' },
  { index: 6, status: 'tryAgain' },
  { index: 7, status: 'notStarted' },
];
const itemsAt = (current, marked = []) => buildStaarItems({ entries, marked, current });

test('an item is answered once an answer was sent, whatever the verdict or whether it is held', () => {
  ['correct', 'tryAgain', 'newQuestion', 'closed', 'submitted', 'pending'].forEach((status) => assert.equal(isAnsweredStatus(status), true, status));
  ['notStarted', 'locked', '', undefined, null].forEach((status) => assert.equal(isAnsweredStatus(status), false, String(status)));
  const items = itemsAt(5, [6]);
  assert.deepEqual(items.map((item) => [item.number, item.answered, item.marked, item.current]), [
    [1, true, false, false], [2, false, false, true], [3, true, true, false], [4, false, false, false],
  ]);
  assert.equal(describeStaarItem(items[1]), 'Question 2, not answered, current question');
  assert.equal(describeStaarItem(items[2]), 'Question 3, answered, marked for review');
  assert.equal(staarProgressPercent(items), 50);
  assert.equal(staarProgressPercent([]), 0);
});

test('Next on an unanswered question warns; Yes goes on; an answered one goes straight on', () => {
  assert.deepEqual(staarNext({ items: itemsAt(5), current: 5 }), { kind: STAAR_MOVE.WARN });
  assert.deepEqual(staarNext({ items: itemsAt(5), current: 5, confirmed: true }), { kind: STAAR_MOVE.GO, index: 6 });
  assert.deepEqual(staarNext({ items: itemsAt(4), current: 4 }), { kind: STAAR_MOVE.GO, index: 5 });
  assert.match(NOT_ANSWERED_WARNING, /^You have not answered one or more parts of a question\. Click the \[Yes\] button to go to the next question or the \[No\] button to stay on this page\.$/);
});

test('after the last question Next opens the review page; Back is faded on the first', () => {
  assert.deepEqual(staarNext({ items: itemsAt(7), current: 7, confirmed: true }), { kind: STAAR_MOVE.REVIEW });
  assert.deepEqual(staarNext({ items: itemsAt(7), current: 7 }), { kind: STAAR_MOVE.WARN }, 'the last one unanswered still warns first');
  assert.deepEqual(staarBack({ items: itemsAt(4), current: 4 }), { kind: STAAR_MOVE.STAY });
  assert.deepEqual(staarBack({ items: itemsAt(6), current: 6 }), { kind: STAAR_MOVE.GO, index: 5 });
  // A question that cannot be opened is stepped over.
  const locked = buildStaarItems({ entries: entries.map((entry) => (entry.index === 5 ? { ...entry, available: false } : entry)), current: 4 });
  assert.deepEqual(staarNext({ items: locked, current: 4 }), { kind: STAAR_MOVE.GO, index: 6 });
  assert.equal(REVIEW_HEADING, 'Congratulations, you reached the end of the test!');
});

test('the review page says what is unanswered or marked before Submit, and never calls it submitted', () => {
  const summary = staarReviewSummary(itemsAt(7, [6]));
  assert.deepEqual(summary.unanswered, [2, 4]);
  assert.deepEqual(summary.marked, [3]);
  assert.equal(summary.confirmation, 'You have not answered 2 questions (2, 4). They get no credit if you submit now. Submit the test anyway?');
  const one = staarReviewSummary(buildStaarItems({ entries: [{ index: 0, status: 'correct' }, { index: 1, status: 'notStarted' }] }));
  assert.equal(one.confirmation, 'You have not answered 1 question (2). It gets no credit if you submit now. Submit the test anyway?');
  const markedOnly = staarReviewSummary(buildStaarItems({ entries: [{ index: 0, status: 'correct' }], marked: [0] }));
  assert.equal(markedOnly.confirmation, 'You marked 1 question for review (1). Submit the test anyway?');
  assert.equal(staarReviewSummary(buildStaarItems({ entries: [{ index: 0, status: 'correct' }] })).confirmation, '', 'all answered: Submit goes straight on');
});

test('Mark for Review, notes and settings are kept for the session, per assignment, student and section', () => {
  const previous = globalThis.sessionStorage;
  globalThis.sessionStorage = memoryStorage();
  try {
    const key = staarSessionKey({ assignmentId: 'a1', studentId: 's1', section: 'practice' });
    assert.equal(key, 'mm-staar:a1:s1:practice');
    let marks = toggleMark(readMarks(key), 6);
    marks = toggleMark(marks, 4);
    writeMarks(key, marks);
    assert.deepEqual([...readMarks(key)], [4, 6]);
    writeMarks(key, toggleMark(readMarks(key), 4));
    assert.deepEqual([...readMarks(key)], [6]);
    assert.deepEqual([...readMarks(staarSessionKey({ assignmentId: 'a1', studentId: 's2', section: 'practice' }))], [], 'another student\'s are their own');

    let notes = writeNote(key, readNotes(key), 5, 'slope = rise / run');
    assert.deepEqual(readNotes(key), { 5: 'slope = rise / run' });
    notes = writeNote(key, notes, 5, '');
    assert.deepEqual(readNotes(key), {}, 'an emptied note is gone');
    writeNote(key, {}, 7, 'x'.repeat(NOTEPAD_LIMIT + 50));
    assert.equal(readNotes(key)[7].length, NOTEPAD_LIMIT);
    assert.equal(NOTEPAD_LIMIT, 10_000);
    assert.equal(clampNote(null), '');

    writeStaarSettings(key, { zoom: 2, colorScheme: 'yellowOnBlue' });
    assert.deepEqual(readStaarSettings(key), { zoom: 2, colorScheme: 'yellowOnBlue' });
    writeStaarSettings(key, { zoom: 99, colorScheme: 'nonsense' });
    assert.deepEqual(readStaarSettings(key), { zoom: 4, colorScheme: 'default' });
  } finally {
    globalThis.sessionStorage = previous;
  }
  // No storage (a private window): nothing throws, nothing is remembered.
  const blocked = globalThis.sessionStorage;
  globalThis.sessionStorage = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
  try {
    assert.deepEqual([...readMarks('k')], []);
    assert.doesNotThrow(() => writeMarks('k', new Set([1])));
    assert.deepEqual(readNotes('k'), {});
    assert.deepEqual(readStaarSettings('k'), { zoom: 0, colorScheme: 'default' });
  } finally {
    globalThis.sessionStorage = blocked;
  }
});

test('zoom is 17px at 1X and ×1.29 a step; the colour schemes include the owner\'s three', () => {
  assert.equal(zoomFontPx(0), 17);
  assert.equal(zoomFontPx(1), 21.9);
  assert.equal(zoomFontPx(2), 28.3);
  assert.equal(zoomLabel(0), '1X');
  assert.equal(zoomLabel(1), '1.29X');
  assert.equal(zoomFontPx(-3), 17, 'never below 1X');
  const ids = STAAR_COLOR_SCHEMES.map((scheme) => scheme.label);
  ['Black on White', 'White on Black', 'Yellow on Blue'].forEach((label) => assert.ok(ids.includes(label), label));
  const yellow = STAAR_COLOR_SCHEMES.find((scheme) => scheme.id === 'yellowOnBlue');
  assert.deepEqual([yellow.fg, yellow.bg], ['#FFFF00', '#000080']);
});

test('the toolbar\'s tools are the test\'s, in its order; strikethrough toggles per question', () => {
  assert.deepEqual(STAAR_TOOLS.map((tool) => tool.label), ['References', 'Calculator', 'Notepad', 'Graph/Draw', 'Line Reader', 'Zoom Out', 'Zoom In', 'System Settings']);
  let struck = toggleStrike({}, 3, 'B');
  struck = toggleStrike(struck, 3, 'C');
  assert.deepEqual(struck, { 3: ['B', 'C'] });
  assert.deepEqual(toggleStrike(struck, 3, 'B'), { 3: ['C'] });
  assert.match(lastSavedLabel(Date.UTC(2026, 11, 5, 18, 5), 'en-US'), /^Last Saved: \d{1,2}:05 (AM|PM)$/);
  assert.equal(lastSavedLabel(undefined), '');
});
