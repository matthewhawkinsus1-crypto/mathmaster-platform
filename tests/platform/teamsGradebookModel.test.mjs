/*
 * "MY TEAMS GRADE": WHAT THE SCREEN SAYS, AND THAT IT WORKS NOTHING OUT.
 *
 * The server answers a student's TEAMS grades (getMyTeamsGrades, in the shape
 * tests/platform/fixtures/myTeamsGrades.mjs holds). These pin what the
 * gradebook screen makes of one class
 * (src/platform/student/teamsGradebookModel.js):
 *
 *   every number shown is the one the server sent — the average, the
 *     projection, what each item is costing — and none is recomputed;
 *   "what is lowering your grade" is the server's own measure, largest first,
 *     and each item leads with the thing that fixes it;
 *   the reopen (up to 50, below 50 or missing) and the make-up (a low grade)
 *     are told apart on every item;
 *   a what-if only reads what was typed, holds it to the range the server
 *     sent, and says the server's answer;
 *   a student sees their own row and nothing else.
 *
 * Dates are compared with the app's own formatter: nothing pins a clock.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { TEAMS_ITEM_STATUS, normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import {
  TEAMS_ACTION,
  TEAMS_DESTINATION,
  TEAMS_FILTER,
  TEAMS_SEND_EXPLAINED,
  TEAMS_SEND_FAILED,
  TEAMS_SEND_LABEL,
  actionsFor,
  buildTeamsGradebook,
  buildWhatIfRequest,
  describeWhatIfAnswer,
  impactWords,
  lockInSummary,
  readWhatIfEntry,
  resolveTeamsTarget,
  sendRequestView,
  teamsItemsFor,
  whatIfRangeWords,
} from '../../src/platform/student/teamsGradebookModel.js';
import { WHAT_IF_DISCLAIMER } from '../../functions/shared/myTeamsGrades.mjs';
import { formatWhenDate, formatWhenDateTime, formatWhenTime } from '../../src/platform/student/studentWhen.js';
import {
  TEAMS_FIXTURE_DISCLAIMER,
  TEAMS_FIXTURE_NEEDS_REVIEW,
  TEAMS_FIXTURE_NOW,
  buildEmptyTeamsClassFixture,
  buildMyTeamsGradesFixture,
  buildMyTeamsWhatIfFixture,
  buildNoAverageTeamsFixture,
} from './fixtures/myTeamsGrades.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const NOW = new Date(TEAMS_FIXTURE_NOW);
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const classOf = (payload) => normalizeMyTeamsGrades(payload).classes[0];
const gradebookFor = (payload = buildMyTeamsGradesFixture()) => buildTeamsGradebook(classOf(payload), { now: NOW });
const itemOf = (gradebook, key) => gradebook.items.find((item) => item.key === key);
// The fixture with some of one item's fields changed.
const withItem = (key, change, options) => {
  const payload = buildMyTeamsGradesFixture(options);
  const item = payload.classes[0].items.find((entry) => entry.key === key);
  Object.assign(item, change);
  return payload;
};

/* ---------------------------------------------------------------------------
 * The numbers are the server's.
 * ------------------------------------------------------------------------- */

test('the average, the projection and the "as of" time are shown as they were sent', () => {
  const payload = buildMyTeamsGradesFixture();
  const gradebook = gradebookFor(payload);
  assert.equal(gradebook.average, '68');
  assert.deepEqual(gradebook.projected, { text: '61', disclaimer: TEAMS_FIXTURE_DISCLAIMER });
  assert.equal(gradebook.asOfLabel, formatWhenDateTime(new Date(payload.classes[0].asOf), { now: NOW }));
  assert.equal(gradebook.className, 'Algebra I — Period 1');
  assert.equal(gradebook.markingPeriodLabel, 'Marking period 3');
  // Changing every item's score changes neither: they are not worked out here.
  const other = buildMyTeamsGradesFixture();
  other.classes[0].items.forEach((item) => { if (typeof item.score === 'number') item.score = 100; });
  assert.equal(gradebookFor(other).average, '68');
  assert.equal(gradebookFor(other).projected.text, '61');
});

test('no average is "no average", never 0, and a projection is drawn only when the server says so', () => {
  const empty = gradebookFor(buildEmptyTeamsClassFixture());
  assert.equal(empty.average, null);
  assert.equal(empty.projected, null);
  assert.deepEqual(empty.items, []);
  assert.deepEqual(empty.lowering, []);
  assert.deepEqual(empty.filters, [{ id: TEAMS_FILTER.ALL, label: 'All grades', count: 0 }]);
  assert.equal(empty.defaultFilter, TEAMS_FILTER.ALL);
  const hiddenProjection = buildMyTeamsGradesFixture();
  hiddenProjection.classes[0].projected.shown = false;
  assert.equal(gradebookFor(hiddenProjection).projected, null, 'the server\'s recompute did not match TEAMS: no number');
  assert.equal(buildTeamsGradebook(null), null);
});

test('the module works no grade out', () => {
  const source = executableSource(read('src/platform/student/teamsGradebookModel.js'));
  // No category weight and no averaging: the server sends the average.
  assert.doesNotMatch(source, /\b0\.6\b|\b0\.4\b|\b60\b|\b40\b/);
  assert.doesNotMatch(source, /\.reduce\(/);
  // The only arithmetic rounds for reading: an impact, and a what-if range's end.
  assert.deepEqual([...source.matchAll(/Math\.\w+/g)].map((match) => match[0]), ['Math.round', 'Math.round']);
  assert.doesNotMatch(source, /\.score\s*[-+*/<>]|[-+*/]\s*\w+\.score\b/, 'a score is shown, never calculated with');
});

/* ---------------------------------------------------------------------------
 * What is lowering the grade.
 * ------------------------------------------------------------------------- */

test('what is lowering the grade is the server\'s impact, largest first, and nothing that costs nothing', () => {
  const gradebook = gradebookFor();
  assert.deepEqual(gradebook.lowering.map((item) => item.key), ['col-test-1', 'col-daily-4', 'col-daily-6', 'col-daily-5', 'col-daily-2']);
  assert.deepEqual(gradebook.lowering.map((item) => item.impactLabel), ['about 6 points', 'about 4 points', 'about 3 points', 'about 2 points', 'about 1 point']);
  assert.ok(gradebook.items.filter((item) => !item.lowering).every((item) => item.impactLabel === null));
  assert.equal(gradebook.defaultFilter, TEAMS_FILTER.LOWERING, 'the screen opens on what is lowering the grade');
  // The order follows the impact that was sent, not the score: a 95 the server
  // says is costing the most comes first.
  const reordered = gradebookFor(withItem('col-daily-1', { impact: 9 }));
  assert.equal(reordered.lowering[0].key, 'col-daily-1');
  // Equal impacts keep the server's order.
  const tied = buildMyTeamsGradesFixture();
  tied.classes[0].items.forEach((item) => { if (item.impact > 0) item.impact = 2; });
  assert.deepEqual(gradebookFor(tied).lowering.map((item) => item.key), ['col-test-1', 'col-daily-4', 'col-daily-2', 'col-daily-5', 'col-daily-6']);
  // Nothing costing anything: the screen opens on every grade.
  const fine = buildMyTeamsGradesFixture();
  fine.classes[0].items.forEach((item) => { item.impact = 0; });
  assert.equal(gradebookFor(fine).defaultFilter, TEAMS_FILTER.ALL);
  assert.equal(gradebookFor(fine).filters.some((filter) => filter.id === TEAMS_FILTER.LOWERING), false);
});

test('an impact is rounded only for reading', () => {
  assert.equal(impactWords(6.4), 'about 6 points');
  assert.equal(impactWords(1.2), 'about 1 point');
  assert.equal(impactWords(0.4), 'less than 1 point');
  assert.equal(impactWords(0.5), 'about 1 point');
  for (const nothing of [0, -2, null, undefined, 'x', Number.NaN]) assert.equal(impactWords(nothing), null);
});

/* ---------------------------------------------------------------------------
 * Each item: what it is, and what its status means.
 * ------------------------------------------------------------------------- */

test('each status is said in a student\'s words, with what it means for the average', () => {
  const gradebook = gradebookFor();
  const said = (key) => { const item = itemOf(gradebook, key); return [item.statusLabel, item.statusTone, item.notes[0] || null]; };
  assert.deepEqual(said('col-daily-4'), ['Missing', 'error', 'Past due, with no grade in TEAMS. It counts as 0 in your projected average.']);
  assert.deepEqual(said('col-daily-7'), ['Turned in, not in TEAMS yet', 'info', 'You turned this in. The grade is not in TEAMS yet, so it is not in your average.']);
  assert.deepEqual(said('col-daily-8'), ['Not counted yet', 'info', 'This grade is in TEAMS, but it is not in your average yet.']);
  assert.deepEqual(said('col-daily-9'), ['Excused', 'neutral', 'Excused. It does not count for or against you.']);
  // Only EX is "Excused". Any other code the teacher typed is shown as the
  // code, with no chip, and is never called excused.
  assert.deepEqual(said('col-daily-11'), [null, null, 'Your teacher put a code here, not a number. Ask your teacher what it means.']);
  assert.equal(itemOf(gradebook, 'col-daily-11').scoreText, 'INC');
  // A teacher's own TEAMS assignment nobody has a grade in yet: "not graded
  // yet", never "Missing" and never a grade "in TEAMS".
  assert.deepEqual(said('col-daily-12'), ['Not graded yet', 'neutral', 'No grade yet. It does not count for or against you.']);
  assert.equal(itemOf(gradebook, 'col-daily-12').lowering, false);
  assert.deepEqual(said('col-test-2'), ['Not due yet', 'neutral', 'Not due yet, so it is not in your average.']);
  // A graded item needs no chip: its score is what it says.
  assert.deepEqual(said('col-daily-1'), [null, null, null]);
  // Every status the contract names is covered.
  const statuses = new Set(gradebook.items.map((item) => item.status));
  // (Extra credit is said in its own class, teamsExtraCreditCard.test.mjs:
  // it hides the projection this one shows, decision 15.)
  Object.values(TEAMS_ITEM_STATUS).filter((status) => status !== TEAMS_ITEM_STATUS.EXTRA_CREDIT).forEach((status) => assert.ok(statuses.has(status), status));
  // A graded item TEAMS leaves out says so.
  assert.deepEqual(itemOf(gradebookFor(withItem('col-daily-1', { counts: false })), 'col-daily-1').notes, ['This is not in your average.']);
  // No TEAMS grades at all ("NG"): the server sends no projected average, so
  // a missing grade does not speak of one. It is still listed.
  const ng = gradebookFor(buildNoAverageTeamsFixture());
  assert.equal(ng.average, null);
  assert.equal(ng.projected, null);
  assert.deepEqual(ng.whatIfItems, []);
  assert.deepEqual(ng.items.filter((item) => item.status === 'missing').map((item) => [item.key, item.notes[0]]), [
    ['col-daily-4', 'Past due, with no grade in TEAMS.'],
    ['col-daily-6', 'Past due, with no grade in TEAMS.'],
  ]);
  assert.doesNotMatch(JSON.stringify(ng), /projected average/);
});

test('a score is shown as sent: a number, a code, or nothing — and never an invented zero', () => {
  const gradebook = gradebookFor();
  assert.equal(itemOf(gradebook, 'col-test-1').scoreText, '42');
  assert.equal(itemOf(gradebook, 'col-daily-9').scoreText, 'EX', 'a TEAMS code is shown as the teacher typed it');
  assert.equal(itemOf(gradebook, 'col-daily-4').scoreText, null, 'missing work has no number');
  assert.equal(itemOf(gradebook, 'col-daily-1').maxText, null, 'out of 100 is not said');
  assert.equal(itemOf(gradebookFor(withItem('col-daily-1', { score: 18, max: 20 })), 'col-daily-1').maxText, 'out of 20');
  assert.equal(itemOf(gradebookFor(withItem('col-daily-1', { score: 0 })), 'col-daily-1').scoreText, '0', 'a real 0 is a 0');
  assert.equal(itemOf(gradebook, 'col-daily-4').dueLabel, formatWhenDate(new Date(2026, 10, 26, 12), { now: NOW }));
  assert.equal(itemOf(gradebook, 'col-daily-4').categoryLabel, 'Daily');
  assert.equal(itemOf(gradebook, 'col-test-1').categoryLabel, 'Test');
});

test('a grade the teacher typed into TEAMS says so, and one with nothing to open says who can help', () => {
  const gradebook = gradebookFor();
  const notebook = itemOf(gradebook, 'col-daily-5');
  assert.ok(notebook.notes.includes('Your teacher put this grade in TEAMS.'));
  // A blank in TEAMS is not "a grade your teacher entered".
  const syllabus = itemOf(gradebook, 'col-daily-6');
  assert.equal(syllabus.notes.includes('Your teacher put this grade in TEAMS.'), false);
  assert.deepEqual(syllabus.actions, []);
  assert.ok(syllabus.notes.includes('There is nothing to open for this one. Ask your teacher how to make it up.'));
  // Said only of what is lowering the grade: a fine grade with no link needs no advice.
  assert.equal(itemOf(gradebook, 'col-daily-9').notes.some((note) => /Ask your teacher/.test(note)), false);
  // And never of a grade that has a button: "nothing to open" beside a button would be a lie.
  for (const item of gradebook.lowering) {
    assert.equal(item.notes.some((note) => /nothing to open/.test(note)), item.actions.length === 0, item.key);
  }
  assert.ok(gradebook.lowering.some((item) => item.actions.length > 0));
});

/* ---------------------------------------------------------------------------
 * The fix, one press away — and the reopen kept apart from the make-up.
 * ------------------------------------------------------------------------- */

test('each item leads with what fixes it: the make-up, then the work itself', () => {
  const gradebook = gradebookFor();
  const buttons = (key) => itemOf(gradebook, key).actions.map((action) => [action.id, action.label, action.primary]);
  // Below 50 with a retest: the retest first, the reopened Test second.
  assert.deepEqual(buttons('col-test-1'), [[TEAMS_ACTION.MAKEUP, 'Retest', true], [TEAMS_ACTION.REOPENED, 'Open the reopened work', false]]);
  assert.deepEqual(itemOf(gradebook, 'col-test-1').actions.map((action) => action.target), [
    { assignmentId: 'a-unit3-test', section: null, kind: 'retest' },
    { assignmentId: 'a-unit3-test', section: null, kind: null },
  ]);
  // 60: its Recovery, and the work itself to look at. Never "reopened". The
  // server calls it "DOL Recovery"; a student reads the name every other
  // student screen uses.
  assert.equal(classOf(buildMyTeamsGradesFixture()).items.find((item) => item.key === 'col-daily-2').makeup.label, 'DOL Recovery');
  assert.deepEqual(buttons('col-daily-2'), [[TEAMS_ACTION.MAKEUP, 'Exit ticket Recovery', true], [TEAMS_ACTION.OPEN, 'Open this work', false]]);
  // Missing and reopened, with no make-up: the reopened work is the one button.
  assert.deepEqual(buttons('col-daily-4'), [[TEAMS_ACTION.REOPENED, 'Open the reopened work', true]]);
  // A hand-typed TEAMS grade with a make-up assignment chosen for it.
  assert.deepEqual(buttons('col-daily-5'), [[TEAMS_ACTION.MAKEUP, 'Make-up: Organizing your notes', true]]);
  // Fine grades: the work is one press away, and nothing is offered as a fix.
  assert.deepEqual(buttons('col-daily-1'), [[TEAMS_ACTION.OPEN, 'Open this work', true]]);
  // Missing with no make-up and no reopen: the work opens, and the button
  // promises no credit (the server has not said it can still earn any).
  const plain = withItem('col-daily-4', { reopened: null });
  assert.deepEqual(actionsFor(classOf(plain).items.find((item) => item.key === 'col-daily-4'), { now: NOW }).map((action) => action.label), ['Open this work']);
  // A make-up with no label of its own is named by its kind.
  const unnamed = (kind, section = 's') => actionsFor(classOf(withItem('col-daily-5', { makeup: { assignmentId: 'm', section, kind } })).items.find((item) => item.key === 'col-daily-5'), { now: NOW })[0].label;
  assert.deepEqual(['recovery', 'retest', 'assignment'].map((kind) => unnamed(kind)), ['Recovery', 'Retest', 'Make-up assignment']);
  assert.deepEqual([unnamed('recovery', 'warmup'), unnamed('recovery', 'dol')], ['Warm-Up Recovery', 'Exit ticket Recovery']);
});

test('the reopen and the make-up are told apart on every item', () => {
  const gradebook = gradebookFor();
  const until = formatWhenDate(new Date(2026, 11, 11, 12), { now: NOW });
  // Below 50 with a make-up: both, each named for what it is.
  assert.equal(itemOf(gradebook, 'col-test-1').raiseLine, `Reopened: earn up to 50 until ${until}. Or use the make-up: Retest.`);
  assert.equal(itemOf(gradebook, 'col-test-1').reopened.line, `Reopened: earn up to 50 until ${until}`);
  // From 50 to 69: the make-up, and no word of a reopen.
  const sixty = itemOf(gradebook, 'col-daily-2');
  assert.equal(sixty.raiseLine, 'You can raise this grade: Exit ticket Recovery.');
  assert.equal(sixty.reopened, null);
  // Which grades are reopened is the server's decision: one it sends is shown,
  // whatever the score, and one it does not send never is.
  const sent = itemOf(gradebookFor(withItem('col-daily-2', { reopened: { capPercent: 50, until: '2026-12-11' } })), 'col-daily-2');
  assert.equal(sent.reopened.line, `Reopened: earn up to 50 until ${until}`);
  assert.deepEqual(sent.actions.map((action) => action.id), [TEAMS_ACTION.MAKEUP, TEAMS_ACTION.REOPENED]);
  // Missing, reopened, no make-up: the reopen alone.
  const alone = itemOf(gradebook, 'col-daily-4');
  assert.equal(alone.raiseLine, `Reopened: earn up to 50 until ${until}.`);
  assert.deepEqual(alone.actions.map((action) => action.id), [TEAMS_ACTION.REOPENED]);
  // Nothing to raise: no line at all.
  assert.equal(itemOf(gradebook, 'col-daily-1').raiseLine, null);
  // The screen says the rule once, in the same words.
  assert.deepEqual(gradebook.raiseRule, [
    'Reopened work: You can earn up to 50 on reopened work. Your higher grade counts, so trying again cannot lower it.',
    'Make-up: use the button next to the grade.',
  ]);
  assert.equal(gradebook.reopenedUntilLabel, until);
});

test('with the reopen window closed nothing says "reopened", and the make-ups remain', () => {
  const gradebook = gradebookFor(buildMyTeamsGradesFixture({ reopenWindow: false }));
  assert.ok(gradebook.items.every((item) => item.reopened === null));
  // (The two fields that would carry it are null; no word of it is left.)
  assert.doesNotMatch(JSON.stringify(gradebook).replace(/"reopened(UntilLabel)?":null/g, ''), /[Rr]eopened/);
  // No rule box: each make-up is said on its own grade.
  assert.deepEqual(gradebook.raiseRule, []);
  assert.equal(gradebook.reopenedUntilLabel, null);
  assert.deepEqual(itemOf(gradebook, 'col-test-1').actions.map((action) => [action.id, action.label]), [[TEAMS_ACTION.MAKEUP, 'Retest'], [TEAMS_ACTION.OPEN, 'Open this work']]);
  assert.deepEqual(itemOf(gradebook, 'col-daily-4').actions.map((action) => action.label), ['Open this work']);
  assert.deepEqual(itemOf(gradebook, 'col-daily-2').actions.map((action) => action.label), ['Exit ticket Recovery', 'Open this work']);
  // The missing lesson is closed and has no make-up: the server offers no what-if for it.
  assert.deepEqual(gradebook.whatIfItems.map((item) => item.key), ['col-test-1', 'col-daily-2', 'col-daily-5', 'col-test-2']);
});

/* ---------------------------------------------------------------------------
 * Finding a grade.
 * ------------------------------------------------------------------------- */

test('the filters count what they show, and an empty one is not offered', () => {
  const gradebook = gradebookFor();
  assert.deepEqual(gradebook.filters, [
    { id: TEAMS_FILTER.LOWERING, label: 'Lowering my grade', count: 5 },
    { id: TEAMS_FILTER.MISSING, label: 'Missing', count: 2 },
    { id: TEAMS_FILTER.NOT_COUNTED, label: 'Not counted yet', count: 3 },
    // The grades the server says can be locked in now (the lock-in line's "Show them").
    { id: TEAMS_FILTER.LOCK_IN, label: 'Ready to lock in', count: 1 },
    { id: TEAMS_FILTER.ALL, label: 'All grades', count: 14 },
  ]);
  gradebook.filters.forEach((filter) => {
    assert.equal(teamsItemsFor(gradebook, filter.id).flatMap((group) => group.items).length, filter.count, filter.id);
  });
  // Lowering: one list in the server's order of impact.
  assert.deepEqual(teamsItemsFor(gradebook, TEAMS_FILTER.LOWERING).map((group) => [group.heading, group.items.map((item) => item.key)]), [
    [null, ['col-test-1', 'col-daily-4', 'col-daily-6', 'col-daily-5', 'col-daily-2']],
  ]);
  // Everything else reads by category, Daily then Tests, in the server's order.
  assert.deepEqual(teamsItemsFor(gradebook, TEAMS_FILTER.ALL).map((group) => [group.heading, group.items.length]), [['Daily work', 12], ['Tests', 2]]);
  assert.deepEqual(teamsItemsFor(gradebook, TEAMS_FILTER.MISSING).map((group) => group.items.map((item) => item.key)), [['col-daily-4', 'col-daily-6']]);
  assert.deepEqual(teamsItemsFor(gradebook, TEAMS_FILTER.NOT_COUNTED).flatMap((group) => group.items.map((item) => item.key)), ['col-daily-7', 'col-daily-8', 'col-daily-12']);
  // A filter nobody knows shows everything; a category TEAMS adds later still has a place.
  assert.equal(teamsItemsFor(gradebook, 'nope').flatMap((group) => group.items).length, 14);
  const extra = gradebookFor(withItem('col-daily-9', { category: 'Project' }));
  assert.deepEqual(teamsItemsFor(extra, TEAMS_FILTER.ALL).map((group) => group.heading), ['Daily work', 'Tests', 'Project']);
});

/* ---------------------------------------------------------------------------
 * The what-if asks the server.
 * ------------------------------------------------------------------------- */

test('a what-if is held to the range the server sent, and nothing out of range is sent', () => {
  const gradebook = gradebookFor();
  assert.deepEqual(gradebook.whatIfItems.map((item) => [item.key, item.whatIf.min, item.whatIf.max]), [
    ['col-test-1', 42, 70], ['col-daily-4', 0, 50], ['col-daily-2', 60, 90], ['col-daily-5', 55, 100], ['col-test-2', 0, 100],
  ]);
  const retest = itemOf(gradebook, 'col-test-1');
  assert.deepEqual(readWhatIfEntry(retest, ''), { empty: true, value: null, error: null });
  assert.deepEqual(readWhatIfEntry(retest, ' 70 '), { empty: false, value: 70, error: null });
  assert.deepEqual(readWhatIfEntry(retest, '42'), { empty: false, value: 42, error: null });
  assert.deepEqual(readWhatIfEntry(retest, '71'), { empty: false, value: null, error: 'Type a number from 42 to 70.' });
  assert.deepEqual(readWhatIfEntry(retest, '41'), { empty: false, value: null, error: 'Type a number from 42 to 70.' });
  assert.deepEqual(readWhatIfEntry(retest, 'ninety'), { empty: false, value: null, error: 'Type a number.' });
  assert.deepEqual(readWhatIfEntry({ whatIf: { min: 50, max: 50 } }, '60'), { empty: false, value: null, error: 'This can only be 50.' });
  // Under each box: the range the server sent, and never more than one decimal.
  assert.equal(whatIfRangeWords({ min: 42, max: 70 }), 'You can type 42 to 70.');
  assert.equal(whatIfRangeWords({ min: 0, max: 33.333333 }), 'You can type 0 to 33.3.');
  assert.equal(whatIfRangeWords({ min: 50, max: 50 }), 'This can only be 50.');

  // Only what was typed is sent, by item key, exactly as typed.
  assert.deepEqual(buildWhatIfRequest(gradebook, { 'col-daily-4': '50', 'col-test-1': '' }), { scores: { 'col-daily-4': 50 }, errors: {}, ready: true });
  // One score out of range: nothing is ready to send, and the student is told which.
  assert.deepEqual(buildWhatIfRequest(gradebook, { 'col-daily-4': '50', 'col-test-1': '100' }), {
    scores: { 'col-daily-4': 50 },
    errors: { 'col-test-1': 'Type a number from 42 to 70.' },
    ready: false,
  });
  assert.deepEqual(buildWhatIfRequest(gradebook, {}), { scores: {}, errors: {}, ready: false });
  // An item the server gave no range for cannot be asked about at all.
  assert.deepEqual(buildWhatIfRequest(gradebook, { 'col-daily-1': '100' }), { scores: {}, errors: {}, ready: false });
});

test('a what-if says the server\'s answer, and never one of its own', () => {
  const answer = normalizeMyTeamsGrades(buildMyTeamsWhatIfFixture({ average: 74 }));
  assert.deepEqual(describeWhatIfAnswer(answer, 'c-alg1-p1'), {
    average: '74',
    line: 'With those scores, your average would be 74.',
    // The server's what-if disclaimer, word for word (not the projection's).
    disclaimer: WHAT_IF_DISCLAIMER,
  });
  // No answer for this class (or none at all): nothing is said.
  assert.equal(describeWhatIfAnswer(answer, 'another-class'), null);
  assert.equal(describeWhatIfAnswer(normalizeMyTeamsGrades(buildMyTeamsGradesFixture()), 'c-alg1-p1'), null);
  assert.equal(describeWhatIfAnswer(null, 'c-alg1-p1'), null);
  const none = buildMyTeamsWhatIfFixture();
  none.classes[0].whatIf.average = null;
  assert.equal(describeWhatIfAnswer(normalizeMyTeamsGrades(none), 'c-alg1-p1').line, 'There is no estimate for those scores right now.');
});

/* ---------------------------------------------------------------------------
 * Where a button goes.
 * ------------------------------------------------------------------------- */

test('"lock it in" is the server\'s answer for each grade: a button, where a request stands, or its reason', () => {
  const gradebook = gradebookFor();
  const source0 = executableSource(read('src/platform/student/teamsGradebookModel.js'));
  const send = (key) => itemOf(gradebook, key).send;
  const button = (disabled) => ({ label: 'Lock it in', disabled });
  // Something to send, not asked for: the button, and what pressing it does.
  assert.deepEqual(send('col-daily-7'), { status: 'none', statusLine: null, button: button(false), reason: null, explained: TEAMS_SEND_EXPLAINED });
  // Asked for 46 minutes ago, today: the time. The button stays and cannot be pressed.
  const requestedAt = new Date(TEAMS_FIXTURE_NOW - 46 * 60_000);
  assert.deepEqual(send('col-daily-3'), { status: 'requested', statusLine: `Asked ${formatWhenTime(requestedAt)}`, button: button(true), reason: null, explained: TEAMS_SEND_EXPLAINED });
  // Sent yesterday: the day and the time. No button; the server's reason.
  const sentAt = new Date(TEAMS_FIXTURE_NOW - 19 * 3600_000);
  assert.deepEqual(send('col-daily-1'), { status: 'sent', statusLine: `Sent to TEAMS ${formatWhenDateTime(sentAt, { now: NOW })}`, button: null, reason: null, explained: null });
  // Cannot be asked for: no button, and the reason word for word.
  assert.deepEqual(send('col-daily-10'), { status: 'none', statusLine: null, button: null, reason: TEAMS_FIXTURE_NEEDS_REVIEW, explained: null });
  // Nothing to send and nothing to say: nothing is drawn. So for every other grade of the fixture.
  assert.deepEqual(gradebook.items.filter((item) => item.send).map((item) => item.key).sort(), ['col-daily-1', 'col-daily-10', 'col-daily-3', 'col-daily-7']);
  // A server that does not send the field yet: nothing, anywhere.
  assert.ok(gradebookFor(buildMyTeamsGradesFixture({ sendRequests: false })).items.every((item) => item.send === null));

  const view = (sendRequest) => sendRequestView({ sendRequest }, { now: NOW });
  const none = { canRequest: false, status: 'none', requestedAt: null, sentAt: null, reason: null };
  // Asked for, and the server says it cannot be asked for again: still shown, still not pressable, with its reason.
  assert.deepEqual(view({ ...none, status: 'requested', requestedAt: requestedAt.toISOString(), reason: 'Already asked for.' }), {
    status: 'requested', statusLine: `Asked ${formatWhenTime(requestedAt)}`, button: button(true), reason: 'Already asked for.', explained: TEAMS_SEND_EXPLAINED,
  });
  // Sent, and there is something newer to send: when it was sent, and a button that can be pressed.
  assert.deepEqual(view({ ...none, canRequest: true, status: 'sent', sentAt: sentAt.toISOString() }).button, button(false));
  // While it can be asked for, no reason is shown: a reason is why it cannot.
  assert.equal(view({ ...none, canRequest: true, reason: 'x' }).reason, null);
  // A time that cannot be read is left out, never "Invalid Date".
  assert.equal(view({ ...none, status: 'requested', requestedAt: 'soon' }).statusLine, 'Asked');
  assert.equal(view({ ...none, status: 'sent' }).statusLine, 'Sent to TEAMS');
  assert.equal(view(none), null);
  assert.equal(sendRequestView(null), null);
  assert.equal(sendRequestView({}), null);

  // The words: what pressing does, and that no grade changes. Plain, and
  // nothing of how grades travel ("sync").
  assert.equal(TEAMS_SEND_LABEL, 'Lock it in');
  assert.equal(TEAMS_SEND_EXPLAINED, 'Asks your teacher to send this grade to TEAMS next. It does not change your grade.');
  assert.equal(TEAMS_SEND_FAILED, 'That did not work. Try again in a moment.');
  assert.doesNotMatch(source0, /\bsync\b/i);
  // Whether there is something to send is the server's: nothing here reads a grade or a status to decide it.
  const source = source0;
  const body = source.slice(source.indexOf('export const sendRequestView'), source.indexOf('const itemView'));
  assert.doesNotMatch(body, /item\.(status|score|source|counts|open|makeup)|TEAMS_ITEM_STATUS/);
  assert.match(body, /const button = request\.canRequest \|\| requested \? \{ label: TEAMS_SEND_LABEL, disabled: requested \} : null;/);
});

test('a Recovery make-up opens that Recovery when it is open, else the result page; everything else opens the work', () => {
  const recovery = { assignmentId: 'a-slope-lesson', section: 'dol', kind: 'recovery' };
  const opportunity = { assignmentId: 'a-slope-lesson', section: 'dol', action: 'practice' };
  const others = [{ assignmentId: 'a-slope-lesson', section: 'warmup', action: 'start' }, { assignmentId: 'another', section: 'dol', action: 'start' }];
  assert.deepEqual(resolveTeamsTarget(recovery, { recoveries: [...others, opportunity] }), { destination: TEAMS_DESTINATION.RECOVERY, assignmentId: 'a-slope-lesson', opportunity });
  // Not open to this student now (the browser lists none): the result page says what stands.
  assert.deepEqual(resolveTeamsTarget(recovery, { recoveries: others }), { destination: TEAMS_DESTINATION.RESULT, assignmentId: 'a-slope-lesson' });
  assert.deepEqual(resolveTeamsTarget(recovery), { destination: TEAMS_DESTINATION.RESULT, assignmentId: 'a-slope-lesson' });
  // A retest: the Test Cycle's card asks the server which stage is open.
  assert.deepEqual(resolveTeamsTarget({ assignmentId: 'a-unit3-test', section: 'retest', kind: 'retest' }), { destination: TEAMS_DESTINATION.ASSIGNMENT, assignmentId: 'a-unit3-test', section: 'retest' });
  assert.deepEqual(resolveTeamsTarget({ assignmentId: 'a-notebook-makeup', section: 'practice', kind: 'assignment' }), { destination: TEAMS_DESTINATION.ASSIGNMENT, assignmentId: 'a-notebook-makeup', section: 'practice' });
  assert.deepEqual(resolveTeamsTarget({ assignmentId: 'a-slope-lesson', section: 'dol', kind: null }), { destination: TEAMS_DESTINATION.ASSIGNMENT, assignmentId: 'a-slope-lesson', section: 'dol' });
  assert.equal(resolveTeamsTarget(null), null);
  assert.equal(resolveTeamsTarget({ section: 'dol' }), null);
});

/* ---------------------------------------------------------------------------
 * A student's own row, and nothing else.
 * ------------------------------------------------------------------------- */

test('nothing the contract does not name reaches the screen: no classmate, no class average, no ID, no absence code', () => {
  const payload = buildMyTeamsGradesFixture();
  Object.assign(payload.classes[0], { classAverage: 81, roster: [{ name: 'Someone Else', average: 90 }], sisStudentId: '1500101', teacherEmail: 'staff@example.org' });
  Object.assign(payload.classes[0].items[1], { absenceCode: 'U', absenceReason: 'unexcused', classAverage: 77, enteredBy: 'staff@example.org', otherScores: [90, 80] });
  const shown = JSON.stringify(gradebookFor(payload));
  for (const secret of ['Someone Else', '1500101', 'staff@example.org', 'unexcused', 'absenceCode', 'classAverage', 'roster', 'otherScores', '81', '77']) {
    assert.equal(shown.includes(secret), false, secret);
  }
});

/* ---------------------------------------------------------------------------
 * Tap a grade to open it; the lock-in line.
 * ------------------------------------------------------------------------- */

test('a grade with something to open is one button doing its first action, named for what it opens and its score', () => {
  const gradebook = gradebookFor();
  const open = (key) => itemOf(gradebook, key).open;
  // The first action, the one that fixes it first, and nothing else.
  for (const item of gradebook.items) {
    if (!item.actions.length) assert.equal(item.open, null, `${item.key}: nothing to open, no button`);
    else assert.equal(item.open.action, item.actions[0], `${item.key}: the primary action`);
  }
  // "Open this work": "Open <name>, <score> out of <max>".
  assert.equal(open('col-daily-1').action.id, TEAMS_ACTION.OPEN);
  assert.match(open('col-daily-1').label, /^Open 1\. [^,]+, \d+ out of 100$/);
  // A make-up leads with its own words; a Missing grade says so in place of a score.
  assert.match(open('col-daily-2').label, /^Exit ticket Recovery: 2\. Exit ticket: Two-step equations, 60 out of 100/);
  assert.match(open('col-test-1').label, /^Retest: Unit 3 Test: Linear Functions, 42 out of 100/);
  assert.match(open('col-daily-4').label, /^Open the reopened work: 4\. Practice: Slope from two points, Missing$/);
  // "Hide grade": the same words with no number.
  for (const item of gradebook.items.filter((entry) => entry.open)) {
    assert.doesNotMatch(item.open.hiddenLabel, /\d+ out of|, \d/, item.key);
    if (item.scoreText) assert.match(item.open.hiddenLabel, /, grade hidden/, item.key);
  }
  // Not out of 100: the real maximum.
  const fifty = gradebookFor(withItem('col-daily-1', { max: 50, score: 45 }));
  assert.match(itemOf(fifty, 'col-daily-1').open.label, /, 45 out of 50$/);
  // A grade with nothing to open stays plain text.
  assert.equal(open('col-daily-6'), null);
});

test('the lock-in line counts the grades the server says can be locked in, and is not there when none can', () => {
  const gradebook = gradebookFor();
  const lockable = gradebook.items.filter((item) => item.canLockIn).map((item) => item.key);
  assert.deepEqual(lockable, ['col-daily-7'], 'only canRequest: an asked-for grade is not counted again');
  assert.deepEqual(gradebook.lockIn, {
    count: 1,
    line: '1 grade can be locked in.',
    explained: 'Locking in asks your teacher to send it to TEAMS next. It does not change your grade.',
    button: 'Show it',
  });
  assert.deepEqual(teamsItemsFor(gradebook, TEAMS_FILTER.LOCK_IN).flatMap((group) => group.items.map((item) => item.key)), ['col-daily-7']);
  assert.equal(lockInSummary(2).line, '2 grades can be locked in.');
  assert.equal(lockInSummary(2).button, 'Show them');
  assert.match(lockInSummary(2).explained, /send them to TEAMS next/);
  assert.equal(lockInSummary(0), null);
  // Held to the grades it showed: one just locked in (the server now says it
  // cannot be asked for) stays in the list the student is on.
  const after = gradebookFor(withItem('col-daily-7', { sendRequest: { canRequest: false, status: 'requested', requestedAt: new Date(TEAMS_FIXTURE_NOW).toISOString(), sentAt: null, reason: null } }));
  assert.deepEqual(teamsItemsFor(after, TEAMS_FILTER.LOCK_IN).flatMap((group) => group.items), [], 'by the filter alone it would leave');
  assert.deepEqual(teamsItemsFor(after, TEAMS_FILTER.LOCK_IN, { lockInKeys: ['col-daily-7'] }).flatMap((group) => group.items.map((item) => [item.key, item.send.statusLine.startsWith('Asked')])), [['col-daily-7', true]]);
  // Only that list is held: every other filter is the filter.
  assert.equal(teamsItemsFor(after, TEAMS_FILTER.MISSING, { lockInKeys: ['col-daily-7'] }).flatMap((group) => group.items).length, 2);
  // A server that does not send the field: no line, and no filter for it.
  const older = gradebookFor(buildMyTeamsGradesFixture({ sendRequests: false }));
  assert.equal(older.lockIn, null);
  assert.ok(!older.filters.some((filter) => filter.id === TEAMS_FILTER.LOCK_IN));
});
