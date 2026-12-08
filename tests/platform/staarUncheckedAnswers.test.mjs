/*
 * STAAR SCREEN: AN ANSWER COUNTS ONLY ONCE IT IS CHECKED (review of PR #708).
 *
 * A student who types an answer and never presses the question's Submit has a
 * draft: nothing grades it, and the STAAR screen's Submit Test sends nothing
 * for it. Pressing Submit for them would spend one of the question's limited
 * tries, so the screen never does. What these protect:
 *
 *   - such a question is "Not checked yet" in the Items strip and on the review
 *     page, apart from a blank "Not answered" one, and its progress is unchanged
 *     (an unchecked answer is not an answer);
 *   - Submit Test's warning names each one, with a "Check it" button that goes
 *     to that question and puts focus on its own Submit, and presses nothing;
 *   - the question tells the screen from what it already knows (its answer, the
 *     last one sent, whether the student touched it), and never submits.
 *
 * The browser journey (tests/browser/teacherWorkflow/staarModeJourneys.mjs)
 * shows the state and the warning in the real App at 1440x900 and 390x844.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  STAAR_STATUS_WORDS, buildStaarItems, describeStaarItem, readUnchecked, setUnchecked, staarNext, staarProgressPercent,
  staarReviewSummary, writeUnchecked, STAAR_MOVE,
} from '../../src/platform/staar/staarTestModel.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

// Q1 correct; Q2 blank; Q3 typed, never checked; Q4 tried once (wrong), then changed and not checked again.
const entries = [
  { index: 0, status: 'correct' },
  { index: 1, status: 'notStarted' },
  { index: 2, status: 'notStarted' },
  { index: 3, status: 'tryAgain' },
];
const items = buildStaarItems({ entries, current: 2, unchecked: [2, 3] });

test('an unchecked answer is "Not checked yet", apart from a blank question, and is not counted as answered', () => {
  assert.deepEqual(items.map((item) => [item.number, item.answered, item.unchecked]), [
    [1, true, false], [2, false, false], [3, false, true], [4, true, true],
  ]);
  assert.equal(describeStaarItem(items[1]), 'Question 2, not answered');
  assert.equal(describeStaarItem(items[2]), 'Question 3, not checked yet, current question');
  assert.equal(describeStaarItem(items[3]), 'Question 4, answered, newest answer not checked yet');
  assert.equal(STAAR_STATUS_WORDS.unchecked, 'not checked yet');
  // Progress counts what reached MathMaster: Q1 and Q4's earlier try.
  assert.equal(staarProgressPercent(items), 50);
  // Next on an unchecked, never-answered question still warns: it is not answered.
  assert.deepEqual(staarNext({ items, current: 2 }), { kind: STAAR_MOVE.WARN });
  // With no unchecked list every item is as before.
  assert.ok(buildStaarItems({ entries }).every((item) => item.unchecked === false));
});

test('Submit Test names each unchecked answer first, apart from the blank ones', () => {
  const summary = staarReviewSummary(items);
  assert.deepEqual(summary.unchecked, [
    { number: 3, index: 2, answeredBefore: false },
    { number: 4, index: 3, answeredBefore: true },
  ]);
  assert.deepEqual(summary.unanswered, [2], 'a typed answer is not "not answered": it is not checked');
  assert.equal(summary.confirmation, '2 answers are not checked yet (3, 4). An answer counts only after you check it with its question\'s Submit button. Submit Test does not check them for you. You have not answered 1 question (2). It gets no credit if you submit now. Submit the test anyway?');
  // One unchecked and nothing else: Submit Test still asks.
  const one = staarReviewSummary(buildStaarItems({ entries: [{ index: 0, status: 'correct' }, { index: 1, status: 'notStarted' }], unchecked: [1] }));
  assert.equal(one.confirmation, 'An answer is not checked yet (2). An answer counts only after you check it with its question\'s Submit button. Submit Test does not check it for you. Submit the test anyway?');
  // Nothing unchecked: the words are as they were.
  assert.equal(staarReviewSummary(buildStaarItems({ entries: [{ index: 0, status: 'correct' }] })).confirmation, '');
});

test('which questions are unchecked is kept as the question says, and for the session', () => {
  const start = new Set([2]);
  assert.equal(setUnchecked(start, 2, null), start, 'null: the question cannot tell, the screen keeps its word');
  assert.equal(setUnchecked(start, 2, true), start, 'no change, same set');
  assert.deepEqual([...setUnchecked(start, 2, false)], []);
  assert.deepEqual([...setUnchecked(start, 5, true)].sort(), [2, 5]);
  const map = new Map();
  globalThis.sessionStorage = { getItem: (key) => (map.has(key) ? map.get(key) : null), setItem: (key, value) => map.set(key, String(value)), removeItem: (key) => map.delete(key) };
  try {
    writeUnchecked('k', new Set([3, 1]));
    assert.deepEqual([...readUnchecked('k')], [1, 3]);
    assert.deepEqual([...readUnchecked('other')], []);
  } finally {
    delete globalThis.sessionStorage;
  }
});

test('the question says whether its answer is checked, and never submits it', () => {
  const engine = executableSource(read('src/QuestionEngine.jsx'));
  const rule = region(engine, 'const draftUnchecked = (() => {', '})();', 'the rule');
  // Checked (the answer on screen is the one last sent) or locked: false.
  assert.match(rule, /if \(locked \|\| responseAlreadySubmitted\) return false;/);
  // Untouched since it opened: it cannot tell (a draft from earlier keeps the screen's word).
  assert.match(rule, /if \(!studentInteractedRef\.current\) return null;/);
  assert.match(rule, /if \(!answerState\.responseKey\) return false;/);
  assert.match(rule, /return studentChangedResponse\(\{ interacted: true, openingSignature: openingResponseSignatureRef\.current, answerState \}\) \? true : null;/);
  const report = region(engine, 'const draftUnchecked = (() => {', '}, [onDraftState, draftUnchecked, submitting]);', 'the report');
  assert.match(report, /if \(onDraftState && !submitting\) onDraftState\(draftUnchecked\);/);
  assert.doesNotMatch(report, /handleSubmit|onSubmit|submitAttempt|setSubmitting/, 'it reads; it never submits');
});

test('the screen shows the state, and "Check it" goes to the question\'s Submit without pressing it', () => {
  const shell = executableSource(read('src/components/staar/StaarShell.jsx'));
  // Told by the question on screen, for that question's index.
  assert.match(shell, /const hostContext = useMemo\(\(\) => \(\{ onHostTools: setHostTools, onNext: onNextFromQuestion, onDraftState, onChooseCalculator \}\)/);
  assert.match(shell, /setUncheckedSet\(\(set\) => setUnchecked\(set, currentIndexRef\.current, value\)\);/);
  assert.match(shell, /buildStaarItems\(\{ entries, marked: marks, current: currentIndex, unchecked \}\)/);
  // The pill and the legend.
  const pill = region(shell, 'const pill = (item, extra = \'\') => (', '    </button>\n  );', 'a pill');
  assert.match(pill, /data-unchecked=\{item\.unchecked \? 'true' : undefined\}/);
  assert.match(pill, /\{item\.unchecked \? <UncheckedGlyph size=\{12\} \/> : !item\.answered \? <UnansweredGlyph size=\{12\} \/> : null\}/);
  assert.match(shell, /<li><UncheckedGlyph \/> Not checked yet<\/li>/);
  // The review page names them.
  assert.match(shell, /data-staar-review-unchecked=""/);
  // Submit Test: each unchecked answer with its own "Check it".
  const dialog = region(shell, "{dialog === 'submit' ? (", ') : null}', 'the Submit Test dialog');
  assert.match(dialog, /summary\.unchecked\.map\(\(entry\) => \(/);
  assert.match(dialog, /<DialogButton onClick=\{\(\) => checkItem\(entry\.index\)\} data-staar-check-item=\{entry\.number\}[^>]*>Check it<\/DialogButton>/);
  // Check it moves and focuses; it presses nothing.
  const checkIt = region(shell, 'const checkFocusRef = useRef(null);', '}, [currentIndex, reviewOpen, dialog]);', 'Check it');
  assert.match(checkIt, /body\?\.querySelector\('\.mathmaster-bar-submit'\)/);
  assert.match(checkIt, /target\.focus\(\{ preventScroll: true \}\);/);
  assert.doesNotMatch(checkIt, /\.click\(\)|dispatchEvent|requestSubmit|onFinish/, 'never presses Submit for the student');
  // Submit Test still only finishes the section; it sends no answer.
  const submit = region(shell, 'const submit = () => {', '  };', 'Submit Test');
  assert.match(submit, /if \(summary\.confirmation\) \{ setDialog\('submit'\); return; \}\s*onFinish\?\.\(\);/);
});
