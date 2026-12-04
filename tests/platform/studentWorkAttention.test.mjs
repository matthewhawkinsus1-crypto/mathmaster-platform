/*
 * FINDING THE WORK: WHAT IS LATE OR MISSING, WHAT IS DUE TODAY, WHAT CAN STILL
 * BE RAISED — AND ONE PRESS TO IT.
 *
 * assignmentStanding.test.mjs pins what one assignment's standing says. These
 * pin the screens that use it, on a real dashboard and Grade Center built
 * from a synthetic term:
 *
 *   the Assignments list answers the three questions across every tab and
 *     marking period, and each count is exactly the rows it shows;
 *   every row says what it can still earn in the same words, and reopened
 *     work is said only while something is reopened;
 *   Home shows the same three counts, each opening the list on that work;
 *   the student navigation marks Assignments with what is late or missing;
 *   one press anywhere on a card opens it, and no deep link changed.
 *
 * Rendered through Vite SSR. Dates are the app's own formatter's.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { ENTRY_STANDING, buildStudentDashboardModel } from '../../src/studentDashboardModel.js';
import { buildStudentGradeCenter } from '../../src/platform/student/studentGradeCenterModel.js';
import {
  ALL_PERIODS_ID,
  ASSIGNMENT_CATEGORY,
  buildStudentAssignmentsCenter,
} from '../../src/platform/student/studentAssignmentsCenterModel.js';
import { ATTENTION, STANDING, countAttention, describeAssignmentStanding } from '../../src/platform/student/assignmentStanding.js';
import { normalizeMyTeamsGrades, reopenedWorkByAssignment } from '../../src/platform/student/myTeamsGrades.js';
import { formatWhenDateTime } from '../../src/platform/student/studentWhen.js';
import {
  assignmentIsForStudent, getAssignmentLifecycle, getDOLState, getWarmupState,
  getIncludedQuestionIndices, prerequisiteAccess, questionIsIncluded,
} from '../../src/assignmentLifecycle.js';
import { normalizeQuestionRecord } from '../../src/attemptPolicy.js';
import { matchesSmartView } from '../../src/assignmentSmartViews.js';
import { buildMyTeamsGradesFixture } from './fixtures/myTeamsGrades.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { appFactorySeam, appFactorySource } from './helpers/appScreens.mjs';
import { chainTo, firstLoadGraph, repo } from './helpers/firstLoadGraph.mjs';
import path from 'node:path';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const CLASS_ID = 'class-1';
// A school morning, in whichever zone the suite runs in.
const NOW = new Date(2026, 11, 2, 10, 30).getTime();
const at = (hours) => new Date(NOW + hours * 3600e3).toISOString();
const PROVIDERS = {
  assignmentIsForStudent, getAssignmentLifecycle, prerequisiteAccess, calculateGrade: () => 0, getDOLState, getWarmupState,
  getIncludedQuestionIndices, normalizeQuestionRecord, questionIsIncluded, assignmentHasHeldTeacherFeedback: () => false, matchesSmartView,
};
const PERIODS = {
  periods: [{ id: 'mp2', label: '2nd Marking Period', order: 2, archived: true }, { id: 'mp3', label: '3rd Marking Period', order: 3 }],
  currentPeriodId: 'mp3',
};
const period = (id) => ({ gradingPeriod: { id, label: id === 'mp2' ? '2nd Marking Period' : '3rd Marking Period', order: id === 'mp2' ? 2 : 3 } });
const lesson = (id, title, overrides = {}) => ({
  schemaVersion: 5,
  id,
  title,
  assignedClassIds: [CLASS_ID],
  dueAt: at(24 * 3),
  lateDueAt: at(24 * 7),
  sections: [{ id: 'practice', role: 'practice', title: 'Practice', questions: [{ id: `${id}-q1`, activityRole: 'practice' }, { id: `${id}-q2`, activityRole: 'practice' }] }],
  ...period('mp3'),
  ...overrides,
});
const correct = { status: 'correct', attemptCount: 1, totalAttempts: 1 };

/*
 * A synthetic student's term. 'slope' and 'old-test' are what the server's
 * answer names as reopened (the fixture's 'a-slope-lesson' and 'a-unit3-test').
 */
const ASSIGNMENTS = [
  lesson('late-started', 'Late, started', { dueAt: at(-24), lateDueAt: at(24 * 4) }),
  lesson('late-untouched', 'Late, never started', { dueAt: at(-48), lateDueAt: at(24 * 2) }),
  lesson('today', 'Due this afternoon', { dueAt: at(5), lateDueAt: at(24 * 5) }),
  lesson('later', 'Due next week', { dueAt: at(24 * 6), lateDueAt: at(24 * 10) }),
  lesson('finished', 'Finished on time'),
  lesson('a-slope-lesson', 'Slope from two points', { dueAt: at(-24 * 9), lateDueAt: at(-24 * 5) }),
  lesson('a-unit3-test', 'An older lesson', { dueAt: at(-24 * 30), lateDueAt: at(-24 * 26), ...period('mp2') }),
  lesson('closed', 'Closed, nothing reopened', { dueAt: at(-24 * 12), lateDueAt: at(-24 * 8) }),
];
const TRACKER = {
  'late-started': { 0: correct },
  finished: { 0: correct, 1: correct },
  'a-slope-lesson': { 0: correct },
  closed: { 0: correct, 1: correct },
};
const RECOVERY = { finished: [{ key: 'finished|dol', assignmentId: 'finished', section: 'dol', action: 'practice', label: 'Exit ticket Recovery', headline: 'Exit ticket Recovery available', phase: 'available', badge: 'Locked', sectionName: 'exit ticket', actionLabel: 'Practice for Exit ticket Recovery', state: 'locked' }] };
const reopenedFor = (options) => reopenedWorkByAssignment(normalizeMyTeamsGrades(buildMyTeamsGradesFixture({ now: NOW, ...options })), { now: new Date(NOW) });
const REOPENED = reopenedFor();
const NOTHING_REOPENED = reopenedFor({ reopenWindow: false });

const school = () => ({
  dashboard: buildStudentDashboardModel({ assignments: ASSIGNMENTS, classId: CLASS_ID, classPeriod: 'Period 1', nowValue: NOW, tracker: TRACKER, providers: PROVIDERS }),
  gradeCenter: buildStudentGradeCenter({ assignments: ASSIGNMENTS, classId: CLASS_ID, classPeriod: 'Period 1', studentId: 'student-1', nowValue: NOW, tracker: TRACKER, gradingPeriodSettings: PERIODS }),
});
const center = (options = {}) => buildStudentAssignmentsCenter({
  ...school(), gradingPeriodSettings: PERIODS, recoveryByAssignment: RECOVERY, reopenedByAssignment: REOPENED, nowValue: NOW, ...options,
});
const ids = (rows) => rows.map((row) => row.assignmentId);
const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const withServer = async (run) => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try { await run(server); } finally { await server.close(); }
};

/* ---------------------------------------------------------------------------
 * Where each assignment stands: decided once, in the dashboard.
 * ------------------------------------------------------------------------- */

test('the dashboard says where each assignment stands, from the facts it already holds', () => {
  const { dashboard } = school();
  const standing = Object.fromEntries(dashboard.allEntries.map((entry) => [entry.assignment.id, entry.standing]));
  assert.deepEqual(standing, {
    // Past due, still open, started or not: late or missing.
    'late-started': ENTRY_STANDING.LATE_OR_MISSING,
    'late-untouched': ENTRY_STANDING.LATE_OR_MISSING,
    today: ENTRY_STANDING.DUE_TODAY,
    later: ENTRY_STANDING.DUE_LATER,
    finished: ENTRY_STANDING.FINISHED,
    // Past its last day, whatever was done in it.
    'a-slope-lesson': ENTRY_STANDING.CLOSED,
    'a-unit3-test': ENTRY_STANDING.CLOSED,
    closed: ENTRY_STANDING.CLOSED,
  });
  assert.equal(dashboard.lateOrMissingCount, 2, 'the navigation\'s mark');
  assert.equal(dashboard.nowValue, NOW, 'and the clock it was decided on');
  // Started work due today is "due today" though it is filed under Keep going.
  const started = buildStudentDashboardModel({ assignments: ASSIGNMENTS, classId: CLASS_ID, classPeriod: 'Period 1', nowValue: NOW, tracker: { ...TRACKER, today: { 0: correct } }, providers: PROVIDERS });
  const todayEntry = started.allEntries.find((entry) => entry.assignment.id === 'today');
  assert.equal(todayEntry.bucket, 'inProgress');
  assert.equal(todayEntry.standing, ENTRY_STANDING.DUE_TODAY);
  // Finished late work is finished, not late; excused work is excused whatever its dates.
  const caughtUp = buildStudentDashboardModel({ assignments: ASSIGNMENTS, classId: CLASS_ID, classPeriod: 'Period 1', nowValue: NOW, tracker: { ...TRACKER, 'late-started': { 0: correct, 1: correct } }, providers: PROVIDERS });
  assert.equal(caughtUp.allEntries.find((entry) => entry.assignment.id === 'late-started').standing, ENTRY_STANDING.FINISHED);
  assert.equal(caughtUp.lateOrMissingCount, 1);
  const excused = buildStudentDashboardModel({
    assignments: [{ ...ASSIGNMENTS[1], excusedStudentIds: ['student-1'] }], classId: CLASS_ID, classPeriod: 'Period 1', nowValue: NOW, tracker: TRACKER, providers: PROVIDERS, studentId: 'student-1',
  });
  assert.equal(excused.allEntries[0].excused, true);
  assert.equal(excused.allEntries[0].standing, ENTRY_STANDING.EXCUSED);
  assert.equal(excused.lateOrMissingCount, 0, 'excused work is never counted as late');
});

/* ---------------------------------------------------------------------------
 * The list: three questions, answered across every tab and marking period.
 * ------------------------------------------------------------------------- */

test('the three questions are offered with the number of assignments that answer each', () => {
  const result = center();
  assert.deepEqual(result.attentionOptions.map(({ id, label, count }) => [id, label, count]), [
    [ATTENTION.LATE_OR_MISSING, 'Late or missing', 2],
    [ATTENTION.DUE_TODAY, 'Due today', 1],
    [ATTENTION.SECOND_CHANCE, 'Second chances', 3],
  ]);
  assert.equal(result.activeAttention, null, 'none is chosen until the student chooses');
  // Each count is exactly what choosing it lists.
  for (const option of result.attentionOptions) {
    const shown = center({ attention: option.id });
    assert.equal(shown.activeAttention, option.id);
    assert.equal(shown.visibleEntries.length, option.count, option.id);
  }
  // The dashboard's entries give the same counts (what Home shows).
  const { dashboard } = school();
  const standings = dashboard.allEntries.map((entry) => describeAssignmentStanding({ entry, recovery: RECOVERY[entry.assignment.id], reopened: REOPENED[entry.assignment.id], nowValue: NOW }));
  assert.deepEqual(countAttention(standings), { lateOrMissing: 2, dueToday: 1, secondChance: 3 });
  assert.equal(dashboard.lateOrMissingCount, 2, 'and the navigation\'s mark');
});

test('choosing a question shows that work wherever it is filed: any tab, any marking period', () => {
  const late = center({ attention: ATTENTION.LATE_OR_MISSING });
  // Most pressing first: late work by its due date.
  assert.deepEqual(ids(late.visibleEntries), ['late-untouched', 'late-started']);
  assert.deepEqual(ids(center({ attention: ATTENTION.DUE_TODAY }).visibleEntries), ['today']);
  // A second chance is on finished work, on closed work, and in a closed marking period.
  const chances = center({ attention: ATTENTION.SECOND_CHANCE });
  assert.deepEqual(ids(chances.visibleEntries).sort(), ['a-slope-lesson', 'a-unit3-test', 'finished']);
  const older = chances.visibleEntries.find((row) => row.assignmentId === 'a-unit3-test');
  assert.equal(older.gradingPeriod.id, 'mp2', 'reached past the marking-period filter');
  assert.equal(chances.activePeriodId, 'mp3');
  // The tabs still hold what they held: choosing a question hides nothing from them.
  assert.deepEqual(center().categories.map((group) => [group.id, group.count]), chances.categories.map((group) => [group.id, group.count]));
  // A search reaches past a chosen question, as it reaches past the tabs.
  const searching = center({ attention: ATTENTION.LATE_OR_MISSING, search: 'next week' });
  assert.deepEqual(ids(searching.visibleEntries), ['later']);
  // And while a search is typed, none of the three is offered or chosen: its rows are the search's.
  assert.deepEqual(searching.attentionOptions, []);
  assert.equal(searching.activeAttention, null);
  // A question nothing answers, or one nobody knows, is not offered and changes nothing.
  for (const attention of ['nope', null, undefined, '']) {
    const plain = center({ attention });
    assert.equal(plain.activeAttention, null);
    assert.deepEqual(ids(plain.visibleEntries), ids(center().visibleEntries));
  }
  const caughtUp = buildStudentAssignmentsCenter({
    dashboard: buildStudentDashboardModel({ assignments: [ASSIGNMENTS[3], ASSIGNMENTS[4]], classId: CLASS_ID, classPeriod: 'Period 1', nowValue: NOW, tracker: TRACKER, providers: PROVIDERS }),
    gradeCenter: null,
    attention: ATTENTION.LATE_OR_MISSING,
  });
  assert.deepEqual(caughtUp.attentionOptions, [], 'a caught-up student is offered none of them');
  assert.equal(caughtUp.activeAttention, null);
});

test('every row says what it can still earn, in the same words', () => {
  const rows = Object.fromEntries(center({ periodId: ALL_PERIODS_ID }).rows.map((row) => [row.assignmentId, row]));
  const lastDay = (id) => formatWhenDateTime(new Date(ASSIGNMENTS.find((assignment) => assignment.id === id).lateDueAt), { now: new Date(NOW) });
  assert.equal(rows['late-started'].standing.line, `Late — still earns credit until ${lastDay('late-started')}`);
  assert.equal(rows['late-untouched'].standing.line, `Late — still earns credit until ${lastDay('late-untouched')}`);
  assert.equal(rows['late-untouched'].status, 'missing', 'the Grade Center\'s own word for it is still on the row');
  assert.match(rows.today.standing.line, /^Due today at \d{1,2}:\d{2}\s[AP]M$/);
  assert.equal(rows.later.standing.line, null);
  assert.equal(rows.finished.standing.line, 'A second try is open');
  assert.equal(rows.closed.standing.line, null, 'closed work has no line about credit beside its grade');
  assert.equal(rows.closed.standing.standing, STANDING.CLOSED);
  // Reopened: the owner's words, with the end date, on work that had closed.
  assert.equal(rows['a-slope-lesson'].standing.line, 'Reopened: earn up to 50 until Fri, Dec 11');
  assert.equal(rows['a-unit3-test'].standing.line, 'Reopened: earn up to 50 until Fri, Dec 11');
  assert.deepEqual(rows['a-slope-lesson'].reopened, REOPENED['a-slope-lesson']);
  // Reopened work can earn credit again, so it is in Active, the tab a student opens.
  assert.ok(rows['a-slope-lesson'].categories.includes(ASSIGNMENT_CATEGORY.ACTIVE));
  assert.ok(!rows.closed.categories.includes(ASSIGNMENT_CATEGORY.ACTIVE));
});

test('while nothing is reopened no row, count or tab says anything about a reopen', () => {
  assert.deepEqual(NOTHING_REOPENED, {});
  for (const reopenedByAssignment of [NOTHING_REOPENED, undefined, null]) {
    const result = center({ reopenedByAssignment, periodId: ALL_PERIODS_ID });
    assert.ok(result.rows.every((row) => row.reopened.length === 0));
    assert.doesNotMatch(JSON.stringify(result.rows.map((row) => row.standing)), /[Rr]eopened/);
    assert.equal(result.attentionOptions.find((option) => option.id === ATTENTION.SECOND_CHANCE).count, 1, 'only the Recovery is a second chance');
    assert.ok(!result.rows.find((row) => row.assignmentId === 'a-slope-lesson').categories.includes(ASSIGNMENT_CATEGORY.ACTIVE));
  }
});

/* ---------------------------------------------------------------------------
 * The screens.
 * ------------------------------------------------------------------------- */

test('rendered: the Assignments list offers the three questions, and a chosen one lists exactly that work with what each can still earn', async () => {
  await withServer(async (server) => {
    const { default: StudentAssignmentsCenter } = await server.ssrLoadModule('/src/components/student/StudentAssignmentsCenter.jsx');
    const render = (props = {}) => renderToStaticMarkup(React.createElement(StudentAssignmentsCenter, {
      ...school(), gradingPeriodSettings: PERIODS, recoveryByAssignment: RECOVERY, reopenedByAssignment: REOPENED, studentId: 'student-1', onOpenRecovery: () => {}, ...props,
    }));
    const rowsOf = (markup) => [...markup.matchAll(/<article class="mm-assignment-card" data-assignment-row="([^"]+)"/g)].map((match) => match[1]);

    const plain = render();
    assert.deepEqual([...plain.matchAll(/<button type="button" data-attention="(\w+)" aria-pressed="(true|false)"[^>]*><span[^>]*>(\d+)<\/span><span>([^<]+)<\/span><\/button>/g)].map((match) => match.slice(1)), [
      ['lateOrMissing', 'false', '2', 'Late or missing'],
      ['dueToday', 'false', '1', 'Due today'],
      ['secondChance', 'false', '3', 'Second chances'],
    ]);
    assert.match(plain, /<div role="tablist" aria-label="Assignment categories"/, 'the tabs are there until a question is chosen');
    assert.match(plain, /role="tabpanel"/);

    // Home sent the student here for "late or missing": exactly that work, most pressing first.
    const late = render({ initialAttention: ATTENTION.LATE_OR_MISSING });
    assert.deepEqual(rowsOf(late), ['late-untouched', 'late-started']);
    assert.match(late, /<button type="button" data-attention="lateOrMissing" aria-pressed="true"/);
    assert.doesNotMatch(late, /role="tablist"|role="tabpanel"/, 'it reaches across the tabs, so they step aside');
    assert.match(text(late), /Late or missing: 2 assignments, from every tab and marking period\. Past due and still open\. It still earns credit until its last day\. Show everything/);
    assert.equal([...late.matchAll(/<div data-standing="lateOrMissing"[^>]*>Late — still earns credit until [^<]+<\/div>/g)].length, 2);
    assert.doesNotMatch(late, /Closes in /, 'one way of saying it');

    // Second chances: the Recovery, and the reopened work in the owner's words.
    const chances = render({ initialAttention: ATTENTION.SECOND_CHANCE });
    assert.deepEqual(rowsOf(chances).sort(), ['a-slope-lesson', 'a-unit3-test', 'finished']);
    assert.equal([...chances.matchAll(/<div data-standing="closed" data-second-chance="true"[^>]*>Reopened: earn up to 50 until Fri, Dec 11<\/div>/g)].length, 2);
    assert.match(chances, /<div data-standing="finished" data-second-chance="true"[^>]*>A second try is open<\/div>/);
    assert.match(text(chances), /Second chances: 3 assignments, from every tab and marking period\./);

    // Nothing reopened: not a word of it anywhere on the screen.
    const none = render({ reopenedByAssignment: NOTHING_REOPENED, initialAttention: ATTENTION.SECOND_CHANCE });
    assert.doesNotMatch(none, /[Rr]eopened/);
    assert.deepEqual(rowsOf(none), ['finished']);

    // Every control is a 44px target; the new colours are theme tokens.
    for (const [whole, style] of [...plain.matchAll(/<button[^>]*data-attention[^>]*style="([^"]*)"/g), ...late.matchAll(/<button[^>]*data-attention-clear[^>]*style="([^"]*)"/g)]) {
      assert.match(style, /min-height:44px/, whole.slice(0, 60));
      assert.doesNotMatch(style, /#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    }
    for (const [, style] of late.matchAll(/<div data-standing="[^"]*"[^>]*style="([^"]*)"/g)) {
      assert.match(style, /background:var\(--mm-[a-z-]+\);color:var\(--mm-[a-z-]+\);border:1px solid var\(--mm-[a-z-]+\)/);
    }
  });
});

test('rendered: one press anywhere on a card opens it, and its other buttons keep their own press', async () => {
  await withServer(async (server) => {
    const { default: StudentAssignmentsCenter } = await server.ssrLoadModule('/src/components/student/StudentAssignmentsCenter.jsx');
    const markup = renderToStaticMarkup(React.createElement(StudentAssignmentsCenter, {
      ...school(), gradingPeriodSettings: PERIODS, recoveryByAssignment: RECOVERY, reopenedByAssignment: REOPENED, studentId: 'student-1', onOpenRecovery: () => {}, initialAttention: ATTENTION.SECOND_CHANCE,
    }));
    const card = (id) => markup.slice(markup.indexOf(`data-assignment-row="${id}"`), markup.indexOf('</article>', markup.indexOf(`data-assignment-row="${id}"`)));
    // Exactly one button covers the card: its main action.
    for (const id of ['finished', 'a-slope-lesson', 'a-unit3-test']) {
      assert.equal([...card(id).matchAll(/class="mm-assignment-card__open"/g)].length, 1, id);
    }
    assert.match(card('finished'), /<button type="button" class="mm-assignment-card__open"[^>]*>See results<\/button>/);
    // The Recovery's own button sits above the cover, so it opens the Recovery, not the results.
    assert.match(card('finished'), /<div class="mm-assignment-card__above"><div data-recovery-inline="true"/);
    // A closed card: See results covers it, "Try it again" keeps its own press.
    assert.match(card('a-slope-lesson'), /<button type="button" class="mm-assignment-card__above"[^>]*>Try it again — no credit<\/button>/);
    const css = read('src/index.css');
    assert.match(css, /\.mm-assignment-card \{ position: relative; \}/);
    assert.match(css, /\.mm-assignment-card__open::after \{ content: ''; position: absolute; inset: 0; border-radius: inherit; \}/);
    // Every other control of a card is above the cover, whatever it is: none is silently covered.
    assert.match(css, /\.mm-assignment-card__above,\n\.mm-assignment-card :is\(a, button, summary, select, input\):not\(\.mm-assignment-card__open\) \{ position: relative; z-index: 1; \}/);
    // And each of a row's buttons says which it is: no button of a card is left unmarked.
    const list = read('src/components/student/StudentAssignmentsCenter.jsx');
    assert.match(list, /className=\{opens === 'continue' \? 'mm-assignment-card__open' : 'mm-assignment-card__above'\}/);
    assert.match(list, /className=\{opens === 'recover' \? 'mm-assignment-card__open' : 'mm-assignment-card__above'\}/);
    assert.match(list, /className=\{opens === 'results' \? 'mm-assignment-card__open' : 'mm-assignment-card__above'\}/);
    for (const [whole] of markup.matchAll(/<article class="mm-assignment-card"[\s\S]*?<\/article>/g)) {
      const rowActions = whole.slice(whole.indexOf('data-row-actions'));
      for (const [button] of rowActions.matchAll(/<button[^>]*>/g)) assert.match(button, /class="mm-assignment-card__(open|above)"/, button.slice(0, 90));
    }
    // Home's cards open the same way.
    const home = read('src/components/student/StudentDashboardView.jsx');
    assert.match(home, /<article key=\{assignment\.id\} className="mm-assignment-card" data-assignment-card=\{assignment\.id\}/);
    assert.match(home, /className=\{key === 'again' \? 'mm-assignment-card__above' : 'mm-assignment-card__open'\}/);
  });
});

test('rendered: Home shows the three counts under the next action, each a button to that work — and none at a count of nothing', async () => {
  await withServer(async (server) => {
    const { default: WorkAtAGlance, attentionCountsFor } = await server.ssrLoadModule('/src/components/student/WorkAtAGlance.jsx');
    const { dashboard } = school();
    const handed = { dashboard, recoveryOpportunities: Object.values(RECOVERY).flat(), reopenedByAssignment: REOPENED };
    // The same numbers the Assignments list offers, from the same rule.
    assert.deepEqual(attentionCountsFor(handed), { lateOrMissing: 2, dueToday: 1, secondChance: 3 });
    assert.deepEqual(Object.entries(attentionCountsFor(handed)), center().attentionOptions.map((option) => [option.id, option.count]));
    const render = (props) => renderToStaticMarkup(React.createElement(WorkAtAGlance, { onOpen: () => {}, ...props }));
    const markup = render(handed);
    assert.match(markup, /^<nav aria-label="Your work at a glance" data-work-at-a-glance="true"/);
    assert.deepEqual([...markup.matchAll(/<button type="button" data-glance="(\w+)"[^>]*><span[^>]*>(\d+)<\/span><span[^>]*>([^<]+)<\/span>/g)].map((match) => match.slice(1)), [
      ['lateOrMissing', '2', 'Late or missing'], ['dueToday', '1', 'Due today'], ['secondChance', '3', 'Second chances'],
    ]);
    for (const [, style] of markup.matchAll(/<button[^>]*style="([^"]*)"/g)) {
      assert.match(style, /min-height:56px/);
      assert.doesNotMatch(style, /#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    }
    // Nothing reopened and no Recovery: only what there is something of.
    assert.deepEqual([...render({ dashboard }).matchAll(/data-glance="(\w+)"/g)].map((match) => match[1]), ['lateOrMissing', 'dueToday']);
    // A caught-up student sees no row at all.
    const calm = buildStudentDashboardModel({ assignments: [ASSIGNMENTS[3], ASSIGNMENTS[4]], classId: CLASS_ID, classPeriod: 'Period 1', nowValue: NOW, tracker: TRACKER, providers: PROVIDERS });
    assert.equal(render({ dashboard: calm }), '');
    assert.equal(render({ dashboard: null }), '');
    assert.equal(renderToStaticMarkup(React.createElement(WorkAtAGlance, handed)), '', 'no dead buttons without a handler');
  });
});

test('rendered: the next-action card says a reopen for the work it names, in place of "late work accepted until"', async () => {
  await withServer(async (server) => {
    const { default: WhatShouldIDoNow } = await server.ssrLoadModule('/src/components/student/WhatShouldIDoNow.jsx');
    const nextAction = { kind: 'resume', urgency: 'late', headline: 'Pick up where you left off', detail: 'Slope from two points', actionLabel: 'Continue', assignment: { id: 'a-slope-lesson' }, lateLine: 'Late work accepted until: Dec 11, 2026, 11:59 PM', dueAt: at(-24) };
    const render = (props = {}) => text(renderToStaticMarkup(React.createElement(WhatShouldIDoNow, { nextAction, ...props })));
    assert.match(render(), /Late · Late work accepted until: Dec 11, 2026, 11:59 PM Continue$/);
    const reopened = render({ reopenedLine: REOPENED['a-slope-lesson'][0].line });
    assert.match(reopened, /Reopened: earn up to 50 until Fri, Dec 11 Continue$/);
    assert.doesNotMatch(reopened, /Late work accepted until/, 'which would promise full credit');
    // A live Warm-Up or exit ticket still says when IT closes.
    // (closesAt is the dashboard's own: epoch milliseconds.)
    const timed = render({ nextAction: { ...nextAction, kind: 'dol', closesAt: Date.now() + 3600e3 }, reopenedLine: 'Reopened: earn up to 50 until Fri, Dec 11' });
    assert.match(timed, /Closes /);
    assert.doesNotMatch(timed, /Reopened/);
    assert.doesNotMatch(render({ reopenedLine: null }), /Reopened/);
  });
});

test('rendered: the student navigation marks Assignments with what is late or missing, and says nothing at 0', async () => {
  await withServer(async (server) => {
    const { default: StudentGlobalNav, StudentNavAttention, STUDENT_DESTINATION } = await server.ssrLoadModule('/src/components/student/StudentGlobalNav.jsx');
    const nav = (value) => renderToStaticMarkup(React.createElement(StudentNavAttention.Provider, { value }, React.createElement(StudentGlobalNav, { current: STUDENT_DESTINATION.HOME })));
    const marked = nav(2);
    const link = marked.slice(marked.indexOf('href="/assignments"'), marked.indexOf('</a>', marked.indexOf('href="/assignments"')));
    assert.match(link, />Assignments<span aria-hidden="true" data-nav-attention="2"[^>]*>2<\/span><span class="mm-visually-hidden"> 2 late or missing<\/span>$/, 'the number for the eye, the words for the link\'s name');
    // On the link's corner, so the row is no wider with it: a phone's one row stays one row.
    assert.match(link, /position:relative;/);
    assert.match(link, /<span aria-hidden="true" data-nav-attention="2" style="position:absolute;top:-8px;right:-6px;[^"]*background:var\(--mm-warning-soft\);color:var\(--mm-warning-text\);border:2px solid var\(--mm-warning-border\)/);
    assert.equal([...marked.matchAll(/data-nav-attention/g)].length, 1, 'on Assignments only');
    assert.doesNotMatch(link, /#[0-9a-fA-F]{3,8}\b[^"]*"[^>]*data-nav-attention/);
    // Nothing late: the navigation is exactly what it was.
    const plain = renderToStaticMarkup(React.createElement(StudentGlobalNav, { current: STUDENT_DESTINATION.HOME }));
    assert.equal(nav(0), plain);
    assert.doesNotMatch(plain, /data-nav-attention|late or missing/);
    for (const junk of [null, undefined, -3, 'x', Number.NaN]) assert.equal(nav(junk), plain);
  });
});

/* ---------------------------------------------------------------------------
 * The wiring.
 * ------------------------------------------------------------------------- */

test('Home draws the counts under the next action, after its first draw, and opens the list on the work they count', () => {
  const home = executableSource(read('src/components/student/StudentDashboardView.jsx'));
  // Not in the first load: it arrives after Home draws, and code that cannot arrive draws nothing.
  assert.match(home, /const WorkAtAGlance = lazy\(\(\) => import\('\.\/WorkAtAGlance\.jsx'\)\.catch\(\(\) => \(\{ default: \(\) => null \}\)\)\);/);
  assert.doesNotMatch(home, /^import [^;]*(WorkAtAGlance|assignmentStanding)[^;]*;$/m);
  const row = region(home, '{onOpenAttention && (', '\n        )}', 'the glance row');
  assert.match(row, /<Suspense fallback=\{null\}>\s*<WorkAtAGlance dashboard=\{dashboard\} recoveryOpportunities=\{recoveryOpportunities\} reopenedByAssignment=\{reopenedByAssignment\} onOpen=\{onOpenAttention\} \/>/);
  // Under the next action, above everything that waits.
  assert.ok(home.indexOf('<WhatShouldIDoNow') < home.indexOf('<WorkAtAGlance dashboard') && home.indexOf('<WorkAtAGlance dashboard') < home.indexOf('<RecoveryHomeSection'));
  assert.doesNotMatch(home, /Date\.now\(\)|new Date\(\)/, 'Home reads no clock');
  // It counts on the dashboard's own clock, with the rule the list files rows by.
  const glance = executableSource(read('src/components/student/WorkAtAGlance.jsx'));
  assert.match(glance, /nowValue: dashboard\?\.nowValue,/);
  assert.match(glance, /countAttention\(\s*\(dashboard\?\.allEntries \|\| \[\]\)\.map\(\(entry\) => describeAssignmentStanding\(\{/);
  // A card says a reopen in the server's words, in place of "late"; nothing while nothing is reopened.
  assert.match(home, /const reopenedLine = reopenedByAssignment\?\.\[assignment\.id\]\?\.\[0\]\?\.line \|\| null;/);
  assert.match(home, /\{reopenedLine && <><br \/><strong data-reopened-work[^>]*>\{reopenedLine\}\.<\/strong><\/>\}/);
  assert.match(home, /\{late && !reopenedLine && <><br \/><strong[^>]*>Late work is still open for /);
  // And so does the next-action card, for the work it names.
  assert.match(home, /reopenedLine=\{reopenedByAssignment\?\.\[nextAction\.assignment\?\.id\]\?\.\[0\]\?\.line \|\| null\}/);

  const app = read('src/App.jsx');
  assert.match(app, /onOpenAttention=\{\(attention\) => \{ setAssignmentsAttention\(attention\); navigateStudent\(STUDENT_DESTINATION\.ASSIGNMENTS\); \}\}/);
  const list = region(app, '<StudentAssignmentsCenter', '/>', 'the Assignments list');
  assert.match(list, /reopenedByAssignment=\{reopenedWork\}/);
  assert.match(list, /initialAttention=\{assignmentsAttention\}/);
  assert.match(list, /onInitialAttentionShown=\{\(\) => setAssignmentsAttention\(null\)\}/, 'told once: a later visit from the nav starts clean');
  assert.match(region(app, '<StudentDashboardView', '/>', 'Home'), /reopenedByAssignment=\{reopenedWork\}/);
});

test('the navigation\'s mark is counted once, from the dashboard, and provided around every student screen', () => {
  const app = read('src/App.jsx');
  // The dashboard's own count: nothing about "late" is decided in App.
  assert.match(app, /studentLateOrMissing = studentDashboard\?\.lateOrMissingCount \|\| 0;/);
  assert.ok(appFactorySeam('createStudentShellViews').parameters.includes('studentLateOrMissingNow'), 'App hands the shell the count');
  const shell = appFactorySource('createStudentShellViews');
  // Never a teacher's preview; around whichever screen is inside.
  assert.match(shell, /<StudentNavAttention\.Provider value=\{preview \? 0 : studentLateOrMissingNow\(\)\}>/);
  assert.ok(shell.indexOf('<StudentNavAttention.Provider') < shell.indexOf('data-student-screen-main') && shell.indexOf('data-student-screen-main') < shell.indexOf('</StudentNavAttention.Provider>'));
  assert.match(shell, /^import \{ StudentNavAttention \} from '\.\.\/\.\.\/components\/student\/StudentGlobalNav\.jsx';$/m);
});

test('reopened work is asked for once, after Home, and reaches the list, Home and the open assignment — never before the callable is wired', () => {
  const hook = executableSource(read('src/app/student/useReopenedWork.js'));
  // The grades' reader and store load on demand: the first load carries only the hook.
  assert.doesNotMatch(hook, /^import [^;]*(myTeamsGrades|useMyTeamsGrades)[^;]*;$/m);
  assert.match(hook, /Promise\.all\(\[import\('\.\.\/\.\.\/platform\/student\/useMyTeamsGrades\.js'\), import\('\.\.\/\.\.\/platform\/student\/myTeamsGrades\.js'\)\]\)/);
  // The one request Grades shares, read through the one selector.
  assert.match(hook, /store\.requestMyTeamsGrades\(owner\)\.then\(read\);/);
  assert.match(hook, /grades\.reopenedWorkByAssignment\(store\.myTeamsGradesState\(owner\)\.grades\)/);
  // The next student on a shared Chromebook is never shown the last one's.
  assert.match(hook, /return held\.owner === owner \? held\.byAssignment : NOTHING_REOPENED;/);
  // A page left open and looked at again reads again: a window that ended overnight is not still promised.
  assert.match(hook, /const onShown = \(\) => \{ if \(document\.visibilityState === 'visible'\) read\(\); \};\s*document\.addEventListener\('visibilitychange', onShown\);/);
  assert.match(hook, /return \(\) => \{ active = false; unsubscribe\(\); document\.removeEventListener\('visibilitychange', onShown\); \};/);
  const app = read('src/App.jsx');
  assert.match(app, /const reopenedWork = useReopenedWork\(user\?\.role === 'student' \? user\.id : null\);/);
  assert.ok(appFactorySeam('createAssignmentWorkspaceView').parameters.includes('reopenedWork'), 'the open assignment is handed it');

  // In the open assignment: its header, and a phone's status chip ahead of "late" and "closed".
  const workspace = appFactorySource('createAssignmentWorkspaceView');
  assert.match(workspace, /const reopenedHere = preview \|\| user\?\.role !== 'student'\s*\? \[\]\s*: \(reopenedWork\?\.\[assignment\.id\] \|\| \[\]\)\.filter\(/);
  const chip = region(workspace, 'if (reopenedHere.length) {', '\n    }\n', 'the reopened status lines');
  assert.match(chip, /const deadlineLine = assignmentStatusLines\.findIndex\(\(line\) => line\.key === 'late' \|\| line\.key === 'practice'\);/);
  assert.match(chip, /assignmentStatusLines\.splice\(deadlineLine < 0 \? assignmentStatusLines\.length : deadlineLine, 0, \.\.\.reopenedHere\.map\(/);
  assert.match(chip, /chip: offer\.line,\s*title: offer\.line,\s*text: offer\.explanation,/);
  const header = region(workspace, '<header className="mathmaster-assignment-header"', '</header>', 'the assignment header');
  assert.match(header, /\{reopenedHere\.map\(\(offer\) => \(\s*<p key=\{offer\.itemKey\} data-reopened-work role="note"/);
  assert.match(header, /<strong[^>]*>\{offer\.line\}<\/strong>\s*\{offer\.explanation\}/);
  assert.match(read('src/App.css'), /\.mathmaster-assignment-status-chip\.is-reopened \{/);
});

test('no address changed: the three questions and the hand-off from Home live in state and the entry, never in a URL', () => {
  for (const file of ['src/app/routes/appUrl.js', 'src/app/routes/urlArrival.js', 'src/platform/student/browserHistory.js', 'src/platform/classroom/classroomLaunchRoute.js']) {
    assert.doesNotMatch(read(file), /attention|reopened/i, file);
  }
  const memory = executableSource(read('src/platform/student/assignmentsCenterMemory.js'));
  assert.equal([...memory.matchAll(/attention: clean\(view\.attention\),/g)].length, 2, 'kept in the Assignments entry with the search, the tab and the period');
});

test('the first load carries only the hook and the wiring: the counts, their words and the grades\' reader arrive after Home', () => {
  const graph = firstLoadGraph();
  assert.ok(graph.has(path.join(repo, 'src/App.jsx')) && graph.size > 200, `only ${graph.size} modules reached`);
  // On purpose: App asks what was reopened through it.
  assert.ok(graph.has(path.join(repo, 'src/app/student/useReopenedWork.js')));
  for (const file of [
    'src/components/student/WorkAtAGlance.jsx',
    'src/platform/student/assignmentStanding.js',
    'src/platform/student/myTeamsGrades.js',
    'src/platform/student/useMyTeamsGrades.js',
    'src/services/myTeamsGradesService.js',
  ]) {
    const key = path.join(repo, file);
    assert.ok(!graph.has(key), `${file} is in the first load: ${graph.has(key) ? chainTo(graph, key) : ''}`);
  }
});
