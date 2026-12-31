// THE NEW STUDENT VIEW'S ASSIGNMENTS LIST AND ASSIGNMENT PAGE: WHAT THEY SAY
// (the student view build, slice 3; src/platform/student/nextView/studentNextWork.js).
//
// One student's week from the REAL dashboard and Grade Center models
// (fixtures/studentTodayScreens.mjs) goes in; the tabs, chips, buttons and
// section rows come out. Nothing here restates a grade, a deadline or the Late
// Pass rule: those are asked of the modules that own them and compared.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ASSIGNMENTS, CLASS_ID, DOL_OPENS_AT, NOW, PROVIDERS, STUDENT_ID, TRACKER, buildScreens, inHours } from './fixtures/studentTodayScreens.mjs';
import { buildStudentGradeCenter, findGradeCenterEntry } from '../../src/platform/student/studentGradeCenterModel.js';
import { latePassCandidates, openLatePassWindows } from '../../src/platform/rewards/latePassCandidates.js';
import { formatWhenTime } from '../../src/platform/student/studentWhen.js';
import { questionAddressFor, studentQuestionEntries } from '../../src/app/routes/questionAddress.js';
import { describeResultNextStep } from '../../src/platform/student/studentResultNextStep.js';
import { TEST_CYCLE_DISCOVERY } from '../../src/platform/student/testCycleDiscovery.js';
import { HELD_BY_TEACHER, NEXT_TAB, NEXT_TAB_ORDER, buildNextAssignments, nextChipFor, nextDueText, nextGradeCell } from '../../src/platform/student/nextView/studentNextWork.js';
import { nextContinueLabel, nextHeaderChips, nextHeaderDates, nextSectionRows, omittedIndicesOf } from '../../src/platform/student/nextView/studentNextPage.js';

const week = buildScreens();
const candidatesFor = (input = {}) => latePassCandidates({ assignments: ASSIGNMENTS, classId: CLASS_ID, classPeriod: 'Period 1', nowValue: NOW, studentId: STUDENT_ID, ...input });
const listOf = (input = {}) => buildNextAssignments({ dashboard: week.dashboard, gradeCenter: week.gradeCenter, periodId: 'all', nowValue: NOW, reopenable: candidatesFor(), ...input });
const idsIn = (view, tab) => view.tabs.find((entry) => entry.id === tab).entries.map((row) => row.assignmentId);
const rowOf = (view, id) => view.tabs.flatMap((entry) => entry.entries).find((row) => row.assignmentId === id);

test('the four tabs hold the week, and every assignment is in at least one', () => {
  const view = listOf();
  assert.deepEqual(view.tabs.map((tab) => tab.id), NEXT_TAB_ORDER);
  assert.deepEqual(view.tabs.map((tab) => tab.label), ['To do', 'Upcoming', 'Can reopen', 'Done']);
  // Due today first, then late, then the rest by due date.
  assert.deepEqual(idsIn(view, NEXT_TAB.TO_DO), ['actionable', 'due-today', 'past-due', 'recovery', 'upcoming-later']);
  // Nothing in these can be done yet.
  assert.deepEqual(idsIn(view, NEXT_TAB.UPCOMING), ['locked-practice', 'waiting-dol']);
  assert.deepEqual(idsIn(view, NEXT_TAB.DONE), ['excused', 'finished']);
  for (const tab of view.tabs) assert.equal(tab.count, tab.entries.length);
  const all = new Set(view.tabs.flatMap((tab) => tab.entries.map((row) => row.assignmentId)));
  for (const assignment of ASSIGNMENTS) assert.ok(all.has(assignment.id), `${assignment.id} is in no tab`);
});

test('"Can reopen" is exactly what latePassCandidates lists; without a pass possible, closed work is under Done', () => {
  const candidates = candidatesFor().map((entry) => entry.assignmentId);
  assert.deepEqual(candidates, ['closed'], 'the fixture holds one closed assignment a Late Pass could reopen');
  assert.deepEqual(idsIn(listOf(), NEXT_TAB.CAN_REOPEN), candidates);
  // Its pass is used up: the same model no longer lists it, and neither does the tab.
  const used = candidatesFor({ uses: [{ assignmentId: 'closed', status: 'redeemed', windowEndsAt: inHours(-2) }] });
  assert.deepEqual(used, []);
  const after = listOf({ reopenable: used });
  assert.deepEqual(idsIn(after, NEXT_TAB.CAN_REOPEN), []);
  assert.ok(idsIn(after, NEXT_TAB.DONE).includes('closed'));
  assert.deepEqual(rowOf(after, 'closed').action, { kind: 'tryAgain', label: 'Try again (no credit)' });
});

test('finished work a Late Pass could reopen stays under Done as well', () => {
  const tracker = { ...TRACKER, closed: { ...TRACKER.closed, 2: { status: 'correct', attemptCount: 1, totalAttempts: 1 } } };
  const screens = buildScreens({ tracker });
  const view = listOf({ dashboard: screens.dashboard, gradeCenter: screens.gradeCenter });
  assert.ok(idsIn(view, NEXT_TAB.CAN_REOPEN).includes('closed'));
  assert.ok(idsIn(view, NEXT_TAB.DONE).includes('closed'));
});

test('a Late Pass is offered only with one held and none open; with one open, its row says how long', () => {
  assert.deepEqual(rowOf(listOf({ passesHeld: 1 }), 'closed').action, { kind: 'latePass', label: 'Use a Late Pass' });
  assert.equal(rowOf(listOf({ passesHeld: 0 }), 'closed').action.kind, 'results');
  const windows = openLatePassWindows({ uses: [{ assignmentId: 'past-due', status: 'redeemed', windowEndsAt: inHours(17.5) }], assignments: ASSIGNMENTS, nowValue: NOW });
  const open = listOf({ passesHeld: 1, windows });
  assert.equal(rowOf(open, 'closed').action.kind, 'results', 'one window at a time');
  assert.equal(rowOf(open, 'past-due').chip.text, 'Late Pass · 18 h left');
  // A student whose screens show no countdowns reads the day and time instead.
  const calm = rowOf(listOf({ windows, hideCountdowns: true }), 'past-due').chip.text;
  assert.match(calm, /^Late Pass · until /);
  assert.doesNotMatch(calm, /left/);
});

test('each row has one chip in words, and one button that does what it says', () => {
  const view = listOf();
  const said = (id) => [rowOf(view, id).chip.text, rowOf(view, id).action?.label ?? null];
  assert.deepEqual(said('actionable'), [`Due today ${formatWhenTime(new Date(inHours(4)))}`, 'Continue']);
  assert.equal(rowOf(view, 'actionable').continueQuestionIndex, 1);
  assert.match(said('past-due')[0], /^Late · open until /);
  assert.equal(said('past-due')[1], 'Start');
  assert.deepEqual(said('recovery'), ['Recovery ready', 'Open Recovery']);
  assert.deepEqual(said('upcoming-later'), ['To do', 'Start']);
  assert.match(rowOf(view, 'upcoming-later').phoneChip.text, /^Due /, 'a phone row has no Due column, so its chip says when');
  assert.deepEqual(said('excused')[0], 'Excused');
  assert.deepEqual(said('finished'), ['Done', 'See results']);
  // Work that cannot be done yet says what it waits for and offers no Start.
  for (const id of ['locked-practice', 'waiting-dol']) {
    assert.equal(rowOf(view, id).action, null, id);
    assert.match(rowOf(view, id).chip.text, /opens/i, id);
  }
  for (const row of view.tabs.flatMap((tab) => tab.entries)) assert.ok(/[A-Za-z]/.test(row.chip.text), `${row.assignmentId}: a chip is never a symbol alone`);
});

test('a phone row, which has no Due column, says when started work and a Test still to take are due', () => {
  const phoneText = (row) => nextChipFor(row, { nowValue: NOW, dueInChip: true }).text;
  const started = { questionsAttempted: 1, entry: { actionable: true }, dueAt: inHours(60) };
  assert.equal(phoneText(started), `In progress · due ${nextDueText(started.dueAt, { nowValue: NOW })}`);
  assert.equal(nextChipFor(started, { nowValue: NOW }).text, 'In progress', 'a laptop row has the Due column');
  assert.equal(phoneText({ ...started, dueAt: null }), 'In progress');
  const cycle = (testCycleKey, dueAt = inHours(4)) => ({ isTestCycle: true, statusLabel: 'Test ready', testCycleKey, dueAt });
  for (const key of ['review', 'testPending', 'testReady', 'testInProgress']) {
    assert.equal(phoneText(cycle(key)), `Test ready · due today ${formatWhenTime(new Date(inHours(4)))}`, key);
    assert.match(phoneText(cycle(key, inHours(-60))), /^Test ready · was due [A-Z]/, key);
    assert.equal(nextChipFor(cycle(key), { nowValue: NOW }).text, 'Test ready', key);
  }
  // Turned in, or on to corrections and a retest: the Test's own due date asks nothing of them.
  for (const key of ['awaitingResults', 'corrections', 'retestReady', 'complete', 'opensLater']) assert.equal(phoneText(cycle(key)), 'Test ready', key);
  // The keys are the ones the list's rows carry.
  assert.deepEqual(['review', 'testPending', 'testReady', 'testInProgress'].filter((key) => !Object.values(TEST_CYCLE_DISCOVERY).includes(key)), []);
});

test('closed work with nothing answered says Missing, not only Closed', () => {
  const { closed: _, ...tracker } = TRACKER;
  const screens = buildScreens({ tracker });
  assert.equal(rowOf(listOf({ dashboard: screens.dashboard, gradeCenter: screens.gradeCenter }), 'closed').chip.text, 'Missing');
  assert.equal(rowOf(listOf(), 'closed').chip.text, 'Closed');
  assert.deepEqual(nextHeaderChips(screens.gradeEntryOf('closed'), screens.todayEntryOf('closed'), { nowValue: NOW }).map((chip) => chip.text), ['Missing']);
});

test('the number is the Grade Center\'s own; nothing recorded is a dash, never 0%', () => {
  const view = listOf();
  for (const id of ['actionable', 'closed', 'finished']) {
    const { displayGrade } = week.gradeEntryOf(id);
    assert.equal(typeof displayGrade, 'number', id);
    assert.deepEqual(rowOf(view, id).grade, { kind: 'number', text: `${displayGrade}%` });
  }
  assert.deepEqual(rowOf(view, 'due-today').grade, { kind: 'none', text: '—' });
});

test('a held score is "Held by your teacher": no number for the assignment or for any section', () => {
  const held = findGradeCenterEntry(buildStudentGradeCenter({
    assignments: ASSIGNMENTS, classId: CLASS_ID, classPeriod: 'Period 1', studentId: STUDENT_ID, nowValue: NOW, tracker: TRACKER,
    providers: { ...PROVIDERS, assignmentHasHeldTeacherFeedback: () => true },
  }), 'actionable');
  assert.equal(held.feedbackHeld, true);
  assert.equal(typeof held.sections.classwork.score, 'number', 'the entry still carries the section score, so the page must not print it');
  assert.deepEqual(nextGradeCell(held), { kind: 'held', text: HELD_BY_TEACHER });
  const rows = nextSectionRows({ entry: held, todayEntry: week.todayEntryOf('actionable'), nowValue: NOW });
  assert.ok(rows.length > 1);
  assert.doesNotMatch(JSON.stringify(rows.map((row) => row.grade)), /\d/);
  assert.equal(rows.find((row) => row.role === 'classwork').grade.kind, 'held');
});

test('a search reaches past the tab and the marking period', () => {
  const view = listOf({ tab: NEXT_TAB.UPCOMING, search: 'domain range' });
  assert.equal(view.isSearching, true);
  assert.deepEqual(view.visibleEntries.map((row) => row.assignmentId), ['closed']);
  assert.deepEqual(listOf({ tab: NEXT_TAB.UPCOMING }).visibleEntries.map((row) => row.assignmentId), ['locked-practice', 'waiting-dol']);
  assert.equal(listOf({ tab: 'something else' }).activeTab, NEXT_TAB.TO_DO, 'a tab remembered from today\'s screen opens To do');
});

test('Weekly Math Path is the last To do row, only while something of it is left', () => {
  const withPath = (weeklyPath) => idsIn(listOf({ weeklyPath }), NEXT_TAB.TO_DO);
  const progress = { required: 4, completed: 2, remaining: 2, complete: false };
  assert.equal(withPath(progress).at(-1), 'weekly-math-path');
  assert.equal(rowOf(listOf({ weeklyPath: progress }), 'weekly-math-path').chip.text, '2 of 4 sessions');
  for (const none of [null, { ...progress, complete: true }, { ...progress, required: 0 }]) assert.ok(!withPath(none).includes('weekly-math-path'));
});

test('the Due column: today, past, and no date', () => {
  assert.equal(nextDueText(inHours(1), { nowValue: NOW }), `Today ${formatWhenTime(new Date(inHours(1)))}`);
  assert.match(nextDueText(inHours(-72), { nowValue: NOW }), /^Was /);
  assert.doesNotMatch(nextDueText(inHours(72), { nowValue: NOW }), /Was|Today/);
  assert.equal(nextDueText(null, { nowValue: NOW }), 'No due date');
});

test('the Sections table: state, answered, score, share, and one action', () => {
  const rowsFor = (id) => Object.fromEntries(nextSectionRows({ entry: week.gradeEntryOf(id), todayEntry: week.todayEntryOf(id), nowValue: NOW }).map((row) => [row.role, row]));
  const { classwork, practice } = rowsFor('actionable');
  assert.deepEqual([classwork.chip.text, classwork.answeredText, classwork.action.label, classwork.action.questionIndex], ['In progress', '1 of 2', 'Continue', 1]);
  assert.deepEqual([practice.chip.text, practice.answeredText, practice.grade.kind, practice.action.label], ['To do', '0 of 2', 'none', 'Start']);
  const shares = week.gradeEntryOf('actionable').sectionShares;
  assert.equal(classwork.countsText, `${shares.classwork.sharePercent}%`);
  const waiting = rowsFor('waiting-dol').dol;
  assert.equal(waiting.action, null);
  assert.ok(waiting.chip.text.includes(formatWhenTime(DOL_OPENS_AT)), waiting.chip.text);
  assert.equal(waiting.why, 'It opens in class');
  const locked = rowsFor('locked-practice').practice;
  assert.deepEqual([locked.action, locked.why], [null, 'Your teacher opens it in class']);
  assert.deepEqual(rowsFor('recovery').dol.action, { kind: 'recovery', label: 'Open Recovery' });
  assert.deepEqual(rowsFor('closed').classwork.action, { kind: 'answers', label: 'Review' });
  assert.deepEqual([rowsFor('excused').classwork.chip.text, rowsFor('excused').classwork.countsText, rowsFor('excused').classwork.action], ['Excused', '—', null]);
});

test('Continue names the section and the number the student sees, not the stored index', () => {
  const todayEntry = week.todayEntryOf('actionable');
  const step = describeResultNextStep({ entry: week.gradeEntryOf('actionable'), todayEntry, nowValue: NOW });
  const label = (index) => nextContinueLabel(step, {
    address: questionAddressFor(studentQuestionEntries(todayEntry.assignment, { omittedIndices: omittedIndicesOf(todayEntry) }), index), sectionLabel: index < 2 ? 'Classwork' : 'Practice',
  });
  assert.equal(label(step.questionIndex), 'Continue Classwork Q2');
  assert.equal(label(3), 'Continue Practice Q2', 'the fourth stored question is Practice question 2');
  assert.equal(nextContinueLabel({ continueLabel: 'Open Review' }, { address: { section: 'review', number: 1 }, sectionLabel: 'Review' }), 'Open Review', 'a Test Cycle\'s own words stay');
  // An item this student is not asked for renumbers the section, as in the workspace.
  assert.deepEqual(omittedIndicesOf({ lesson: { sections: [{ includedIndices: [0, 1, 2], requiredIndices: [0, 2] }] } }), [1]);
});

test('the header\'s dates and chips', () => {
  const dates = nextHeaderDates(week.gradeEntryOf('actionable'), { nowValue: NOW });
  assert.equal(dates.due, `today ${formatWhenTime(new Date(inHours(4)))}`);
  assert.ok(dates.last && dates.last !== dates.due);
  assert.equal(nextHeaderDates({ dueAt: inHours(4), lateDueAt: inHours(4) }, { nowValue: NOW }).last, null, 'no late line when the two are one');
  const chips = (id) => nextHeaderChips(week.gradeEntryOf(id), week.todayEntryOf(id), { nowValue: NOW }).map((chip) => chip.text);
  assert.deepEqual(chips('actionable'), [`Due today ${formatWhenTime(new Date(inHours(4)))}`, 'In progress']);
  assert.deepEqual(chips('past-due'), ['Late · still open', 'To do']);
  assert.deepEqual(chips('finished'), ['Done']);
  assert.deepEqual(chips('excused'), ['Excused']);
});
