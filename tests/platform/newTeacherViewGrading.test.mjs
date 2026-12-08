// THE NEW TEACHER VIEW, PHASE 2: GRADING
// (docs/plans/2026-12-07-teacher-view-redesign.md, section 2 "Grading and
// feedback"; audit findings 8 and 9).
//
//   To review   one queue at the Action Center's address: open integrity
//               reviews across classes, each one click from that student's
//               work (where the consequence form is), questions, retest
//               follow-ups, and where everything else that waits now lives
//   the grid    a class's grades at a glance: read-only, the platform's own
//               presented grade in every cell, one Tab stop
//   the form    the integrity consequence form, folded in the new view only
//
// Node cannot render the screens, so the models are run and the wiring is
// read as source.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { actionQueue, classByStudentId, closeReviewRecord, integrityQueue, markedOn, reviewSource } from '../../src/platform/teacher/nextView/toReviewModel.js';
import { HAND_OFF_VIEWS, handOffsInto, keepsScope } from '../../src/app/teacher/useNewTeacherView.js';
import { INTEGRITY_REVIEW_KINDS } from '../../src/platform/teacher/nextView/integrityReviewRead.js';
import { INTEGRITY_REVIEW_EVENT_KINDS } from '../../functions/shared/integrityReviewHolds.mjs';
import { studentsInClass } from '../../functions/shared/classModel.mjs';
import { GRID_TONE, buildGradebookGrid, gridCellLabel, gridKeyTarget } from '../../src/platform/teacher/nextView/gradebookGridModel.js';
import { buildHomeJobs } from '../../src/platform/teacher/nextView/homeModel.js';
import { NEW_VIEW_TABS, TEACHER_PLACES, findScreens, landingTabFor, landingViewFor, placeForTab, rememberTab, screenKey } from '../../src/platform/teacher/nextView/teacherPlaces.js';
import { openIntegrityReviewList } from '../../src/platform/teacher/openIntegrityReviewList.js';
import { SUPPORT_EVENT_KIND, SUPPORT_EVENT_STAGE } from '../../src/platform/teacher/supportEventKinds.js';
import { TEACHER_TABS } from '../../src/app/routes/appUrl.js';
import { TEACHER_SUPPORT_STREAM_TABS } from '../../src/app/screenScopes.js';
import { TEACHER_ACTION_KIND } from '../../src/platform/teacher/teacherActionCenter.js';

const read = (file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const workspace = read('src/app/teacher/TeacherWorkspace.jsx');
// The new view's screens, and what each is given: fetched with the switch (finding C).
const screens = read('src/app/teacher/newViewScreens.jsx');

const CLASSES = [{ classId: 'c3', name: 'Algebra II — Period 3', period: 'Period 3' }, { classId: 'c8', name: 'Algebra I — Period 8', period: 'Period 8' }];
const STUDENTS = [{ id: 's1', classId: 'c3' }, { id: 's2', classId: 'c8' }];
const mark = (studentId, assignmentId, createdAt, extra = {}) => ({
  id: `${studentId}-${assignmentId}-${createdAt}`, kind: SUPPORT_EVENT_KIND.INTEGRITY_REVIEW, stage: SUPPORT_EVENT_STAGE.OBSERVED,
  studentId, assignmentId, assignmentTitle: `Lesson ${assignmentId}`, createdAt, ...extra,
});
const EVENTS = [mark('s1', 'a1', '2026-12-05T15:00:00.000Z'), mark('s2', 'a2', '2026-12-06T15:00:00.000Z'), mark('gone', 'a3', '2026-12-01T15:00:00.000Z')];

test('To review lists exactly the reviews the server holds open, across classes, each one click from that student\'s work', () => {
  const open = openIntegrityReviewList(EVENTS);
  assert.ok(open.length >= 1, 'the fixture has open reviews by the server\'s own rule');
  const queue = integrityQueue({ supportEvents: EVENTS, students: STUDENTS, classes: CLASSES });
  assert.deepEqual(queue.map((row) => row.key), open.map((review) => review.key), 'the same reviews, in the same order (newest mark first)');
  const first = queue.find((row) => row.studentId === 's2');
  assert.equal(first.className, 'Algebra I — Period 8');
  assert.deepEqual(first.target, { classId: 'c8', assignmentId: 'a2', studentId: 's2' });
  // The top bar's class narrows it.
  assert.deepEqual(integrityQueue({ supportEvents: EVENTS, students: STUDENTS, classes: CLASSES, classId: 'c3' }).map((row) => row.studentId), ['s1']);
  // A student no longer on the roster keeps a closable row: the review still holds their TEAMS grade.
  const gone = queue.find((row) => row.studentId === 'gone');
  assert.ok(gone, 'still listed');
  assert.equal(gone.onRoster, false);
  assert.equal(gone.classId, null);
  assert.deepEqual(integrityQueue(), []);
  assert.equal(markedOn('2026-12-05T15:00:00.000Z', 'en-US'), 'Dec 5');
  assert.equal(markedOn(''), '');
});

test('closing a review records the classic "closed with no consequence" event, and the review leaves the queue', () => {
  const queue = integrityQueue({ supportEvents: EVENTS, students: STUDENTS, classes: CLASSES });
  const row = queue.find((entry) => entry.studentId === 's1');
  const record = closeReviewRecord(row, { studentName: 'Avery Adler' });
  assert.equal(record.kind, SUPPORT_EVENT_KIND.SIGNAL_DISMISSED);
  assert.equal(record.stage, SUPPORT_EVENT_STAGE.DISMISSED);
  assert.equal(record.classId, 'c3');
  assert.equal(record.classPeriod, 'Period 3');
  assert.equal(record.assignmentId, 'a1');
  assert.equal(record.studentName, 'Avery Adler', 'the roster name, not the stored one');
  const after = integrityQueue({ supportEvents: [...EVENTS, { ...record, id: 'close-1', createdAt: '2026-12-07T15:00:00.000Z' }], students: STUDENTS, classes: CLASSES });
  assert.equal(after.some((entry) => entry.key === row.key), false, 'the server\'s rule reads it as closed');
});

test('the screen: Open work goes to that student\'s work; Close review is the recorded event; questions keep Home\'s rule', () => {
  const screen = read('src/components/teacher/next/ToReview.jsx');
  assert.match(screen, /onClick=\{\(\) => onOpenStudentWork\(row\.target\.classId, row\.target\.assignmentId, row\.target\.studentId\)\}>Open work<\/button>/);
  assert.match(screen, /await onRecordStudentSupportEvent\(closeReviewRecord\(row, \{/);
  // The panel a class in session must not open on the projector: a count only, as on Home.
  assert.match(screen, /<StudentQuestionsPanel\s+withheld=\{inSession\}/);
  // It writes through the workspace's handlers only.
  assert.doesNotMatch(screen, /firebase\/firestore|httpsCallable|updateDoc|setDoc|addDoc/);
  // A source not read yet, or unreadable, is said: never "No integrity review is open".
  assert.match(screen, /\{reviews === 'ready' && source\.complete && queue\.length === 0 && <p className="tn-empty">No integrity review is open/);
  assert.match(screen, /\{reviews === 'failed' && <p role="alert"/);
  // The workspace: the new view's screen at the Action Center's address, with what Home is given.
  assert.match(workspace, /const toReview = newView\.on && teacherTab === 'actionCenter';/);
  assert.match(screens, /\{screen === 'toReview' && w\.home && \(\s*<ToReview\s+homeProps=\{w\.home\}/);
  assert.match(workspace, /const classicHome = teacherTab === 'home' \|\| toReview \? \(\s*<TeacherHome\b/, 'To review reads the props the classic Home is given');
  assert.match(screens, /const openStudentWork = \(classId, assignmentId, studentId\) => handOff\.openGradebookFor\(classId, assignmentId, studentId\);/);
  assert.match(screens, /<ToReview\b[\s\S]{0,120}?onOpenStudentWork=\{openStudentWork\}/);
  // The classic Action Center is the classic view's, unchanged, and both open a row through one handler.
  assert.match(workspace, /\{teacherTab === 'actionCenter' && !newView\.on && \(\s*<TeacherActionCenter\b/);
  assert.equal(workspace.split('={openActionWorkflow}').length, 2, 'the classic Action Center');
  assert.match(screens, /<ToReview\b[\s\S]{0,400}?onOpenAction=\{w\.openActionWorkflow\}/, 'and To review, through the same handler');
  assert.match(workspace, /const nv = newView\.on \? \{[^}]*\bopenActionWorkflow\b/);
});

test('To review is a screen of Grading at the Action Center\'s address: no address added, and its data already streams there', () => {
  assert.ok(!TEACHER_TABS.includes('review'), 'no address added');
  const grading = placeForTab('actionCenter');
  assert.equal(grading.id, 'grading');
  assert.deepEqual(grading.tabs.map((entry) => [entry.key, entry.label]), [['grades', 'Gradebook'], ['grades:grid', 'Class grid'], ['actionCenter', 'To review'], ['exams', 'Tests'], ['standards', 'Mastery'], ['analytics', 'Readiness']]);
  assert.deepEqual([...NEW_VIEW_TABS].sort(), [...TEACHER_TABS].sort(), 'every address is still reached, each once');
  // The queue reads the support history, which the workspace streams only on some tabs: this is one of them.
  assert.ok(TEACHER_SUPPORT_STREAM_TABS.has('actionCenter'));
  assert.equal(findScreens('integrity review')[0].tabId, 'actionCenter');
  assert.equal(findScreens('action center')[0].tabId, 'actionCenter', 'the old name finds it');
  assert.equal(findScreens('restore work')[0].tabId, 'actionCenter');
  assert.equal(findScreens('gradebook')[0].tabId, 'grades');
  // Home's Grading card goes to the queue when something waits, to the gradebook when nothing does.
  const day = { inSession: [], next: null };
  const gradingJob = (input) => buildHomeJobs({ day, ...input }).find((job) => job.id === 'grading');
  assert.deepEqual(gradingJob({ needsYou: [{ kind: 'integrity' }], questions: { status: 'ready', count: 0 } }).target, { tab: 'actionCenter' });
  assert.deepEqual(gradingJob({ needsYou: [], questions: { status: 'ready', count: 2 } }).target, { tab: 'actionCenter' });
  assert.deepEqual(gradingJob({ needsYou: [], questions: { status: 'ready', count: 0 } }).target, { tab: 'grades' });
});

test('a screen can also be a view inside a tab (no address of its own): the frame carries it both ways', () => {
  assert.equal(screenKey('gradeTransfer', 'differences'), 'gradeTransfer:differences');
  assert.equal(screenKey('grades'), 'grades');
  assert.ok(TEACHER_PLACES.every((place) => place.tabs.every((entry) => entry.key === screenKey(entry.id, entry.view))));
  // The first real one: the gradebook's Class grid.
  assert.deepEqual([findScreens('class grid')[0].tabId, findScreens('class grid')[0].view], ['grades', 'grid']);
  rememberTab('grades', 'grid');
  assert.deepEqual([landingTabFor('grading'), landingViewFor('grading')], ['grades', 'grid']);
  rememberTab('exams');
  assert.deepEqual([landingTabFor('grading'), landingViewFor('grading')], ['exams', null]);
  // A view no place lists is not remembered.
  rememberTab('grades', 'noSuchView');
  assert.deepEqual([landingTabFor('grading'), landingViewFor('grading')], ['grades', null]);
  const topBar = read('src/components/teacher/next/TeacherTopBar.jsx');
  assert.match(topBar, /aria-current=\{entry\.id === activeTab && entry\.view === activeView \? 'page' : undefined\}/);
  assert.match(topBar, /onClick=\{\(\) => openTab\(entry\.id, entry\.view\)\}/);
  assert.match(workspace, /const selectTeacherTab = \(tab, view = null\) => \{\s*const viewOnly = [^\n]*\n\s*setTeacherTab\(tab\);\s*newView\.setView\(tab, view\);/);
});

test('every open Action Center item is in exactly one part of To review: listed, pointed at its place, or counted as bookkeeping', () => {
  const item = (id, kind, extra = {}) => ({ id, kind, status: 'open', classId: 'c3', ...extra });
  const items = [
    item('r1', TEACHER_ACTION_KIND.RETEST_RECOVERY), item('p1', TEACHER_ACTION_KIND.PARENT_FOLLOW_UP), item('p2', TEACHER_ACTION_KIND.FAMILY_MESSAGE, { classId: 'c8' }),
    item('a1', TEACHER_ACTION_KIND.RETURN_FROM_ABSENCE), item('a2', TEACHER_ACTION_KIND.EXTENSION_RECONCILIATION), item('d1', TEACHER_ACTION_KIND.DISCIPLINE_FORM),
    item('d2', TEACHER_ACTION_KIND.PRINCIPAL_REPORT), item('g1', TEACHER_ACTION_KIND.GRADE_UPLOAD), item('g2', TEACHER_ACTION_KIND.GRADE_UPLOAD),
    item('new', 'aKindAddedLater'), item('done', TEACHER_ACTION_KIND.RETEST_RECOVERY, { status: 'completed' }),
  ];
  const queue = actionQueue({ items });
  assert.deepEqual(queue.retests.map((entry) => entry.id), ['r1', 'new'], 'retests, and a kind with no home yet');
  assert.deepEqual(queue.elsewhere.map((group) => [group.id, group.count, group.tab]), [['family', 2, 'parentContacts'], ['returns', 2, 'attendanceHistory'], ['conduct', 2, 'discipline']]);
  assert.equal(queue.bookkeeping, 2);
  assert.equal(queue.total, 10, 'completed items are not waiting');
  assert.equal(queue.retests.length + queue.elsewhere.reduce((sum, group) => sum + group.count, 0) + queue.bookkeeping, queue.total, 'nothing dropped, nothing twice');
  for (const kind of Object.values(TEACHER_ACTION_KIND)) {
    const one = actionQueue({ items: [item('x', kind)] });
    assert.equal(one.retests.length + one.elsewhere.reduce((sum, group) => sum + group.count, 0) + one.bookkeeping, 1, `${kind} has a place`);
  }
  // The top bar's class narrows it; a group with nothing is not drawn.
  const p8 = actionQueue({ items, classId: 'c8' });
  assert.deepEqual(p8.elsewhere.map((group) => [group.id, group.count, group.label]), [['family', 1, 'family follow-up']]);
  assert.deepEqual(actionQueue(), { retests: [], elsewhere: [], bookkeeping: 0, total: 0 });
});

// ---------------------------------------------------------------- the grid
const ROSTER = [{ id: 's1', name: 'Avery' }, { id: 's2', name: 'Blake' }];
const LESSONS = [
  { id: 'old', title: 'Lesson 1', dueAt: '2026-11-02T00:00' },
  { id: 'new', title: 'Lesson 2', dueAt: '2026-12-02T00:00' },
];
const GRADES = { s1: { old: 91.6, new: 64 }, s2: { old: null } };

test('the grid shows the grade it is given in every cell, computes none, and tells "no grade" from "not loaded"', () => {
  const calls = [];
  const grid = buildGradebookGrid({
    students: ROSTER, assignments: LESSONS, nameOf: (student) => student.name,
    gradeOf: (student, assignment) => { calls.push(`${student.id}:${assignment.id}`); return GRADES[student.id]?.[assignment.id]; },
  });
  assert.deepEqual(grid.columns.map((column) => column.assignmentId), ['new', 'old'], 'newest first');
  assert.equal(calls.length, 4, 'one ask per cell');
  const [avery, blake] = grid.rows;
  assert.deepEqual(avery.cells.map((cell) => cell.score), [64, 92]);
  assert.deepEqual(avery.cells.map((cell) => cell.tone), [GRID_TONE.LOW, GRID_TONE.OK]);
  assert.equal(avery.below, 1);
  assert.deepEqual(blake.cells.map((cell) => cell.score), [null, null], 'undefined and null are both "no grade"');
  assert.equal(blake.noGrade, 2);
  assert.equal(Object.hasOwn(avery, 'average'), false, 'no average: that is a grading decision this grid does not make');
  assert.equal(gridCellLabel({ name: 'Avery', title: 'Lesson 2', cell: avery.cells[0] }), 'Avery, Lesson 2: 64%');
  assert.equal(gridCellLabel({ name: 'Blake', title: 'Lesson 2', cell: blake.cells[0] }), 'Blake, Lesson 2: no grade');

  // While the roster holds summaries only, nothing is asked and nothing reads as missing work.
  const unknown = buildGradebookGrid({ students: ROSTER, assignments: LESSONS, hasRecords: false, gradeOf: () => { throw new Error('not asked'); } });
  assert.equal(unknown.known, false);
  assert.ok(unknown.rows.every((row) => row.noGrade === 0 && row.cells.every((cell) => cell.known === false)));
  assert.equal(gridCellLabel({ name: 'Avery', title: 'Lesson 2', cell: unknown.rows[0].cells[0] }), 'Avery, Lesson 2: not loaded');
});

test('the grid is one Tab stop: arrows, Home and End move between cells and stop at the edges', () => {
  const size = { rows: 3, cols: 4 };
  assert.deepEqual(gridKeyTarget('ArrowRight', { row: 0, col: 0 }, size), { row: 0, col: 1 });
  assert.deepEqual(gridKeyTarget('ArrowRight', { row: 0, col: 3 }, size), { row: 0, col: 3 });
  assert.deepEqual(gridKeyTarget('ArrowDown', { row: 2, col: 1 }, size), { row: 2, col: 1 });
  assert.deepEqual(gridKeyTarget('ArrowUp', { row: 1, col: 1 }, size), { row: 0, col: 1 });
  assert.deepEqual(gridKeyTarget('ArrowLeft', { row: 1, col: 0 }, size), { row: 1, col: 0 });
  assert.deepEqual(gridKeyTarget('End', { row: 1, col: 0 }, size), { row: 1, col: 3 });
  assert.deepEqual(gridKeyTarget('Home', { row: 1, col: 2 }, size, { ctrl: true }), { row: 0, col: 0 });
  assert.equal(gridKeyTarget('Enter', { row: 0, col: 0 }, size), null, 'Enter is the button\'s own click');
  assert.equal(gridKeyTarget('ArrowRight', { row: 0, col: 0 }, { rows: 0, cols: 0 }), null);
  const screen = read('src/components/teacher/next/GradebookGrid.jsx');
  assert.match(screen, /tabIndex=\{rowIndex === at\.row && colIndex === at\.col \? 0 : -1\}/);
  assert.match(screen, /aria-label=\{gridCellLabel\(/);
});

test('the grid\'s grade is the platform\'s one presented grade, and the grid changes nothing', () => {
  const screen = read('src/components/teacher/next/GradebookGrid.jsx');
  assert.match(screen, /gradeOf: \(student, assignment\) => canonicalPresentedAssignmentGrade\(\{ student, assignment, practicePassRedeemed: hasPracticePass\(student, assignment\) === true \}\)/);
  assert.doesNotMatch(screen, /firebase|httpsCallable|calculateGrade|overrideStudentAssignmentGrade/);
  const model = read('src/platform/teacher/nextView/gradebookGridModel.js');
  assert.doesNotMatch(model, /^import /m, 'the model imports nothing: it cannot grade');
  // A view of the gradebook's tab, drawn only in the new view, for the top bar's class; a press leaves the
  // grid for the gradebook on that student or assignment.
  assert.match(workspace, /const gradebookGrid = newView\.on && teacherTab === 'grades' && newView\.viewOf\('grades'\) === 'grid';/);
  assert.match(screens, /\{screen === 'grid' && \(\s*<GradebookGrid\b/);
  assert.match(workspace, /\{teacherTab === 'grades' && !gradebookGrid && \(/, 'the gradebook itself, whenever the grid is not asked for');
  const grid = region(screens, '<GradebookGrid', '/>', 'the grid');
  assert.match(grid, /hasRecords=\{w\.teacherStudentDataMode === 'full'\}/);
  assert.match(grid, /onOpenWork=\{\(assignmentId, student\) => handOff\.openGradebookFor\(activeClass\.classId, assignmentId, student\.id\)\}/);
  assert.match(screen, /assignmentIsForStudent\(assignment, \{ classId \}\)/, 'this class\'s assignments only');
});

test('the consequence form is the same form, folded in the new view only', () => {
  const form = read('src/components/teacher/AssignmentGradeOverrideControls.jsx');
  // Open unless the page is marked as the new view's: the classic view never marks it.
  assert.match(form, /const folded = typeof document !== 'undefined' && document\.documentElement\.dataset\.teacherView === 'new';/);
  assert.match(form, /if \(!folded\) return form;/, 'the classic view returns the form as it was');
  const fold = form.slice(form.indexOf('if (!folded) return form;'));
  assert.match(fold, /<details className="tn-fold tn-fold--inline" data-consequence-fold="">/);
  assert.doesNotMatch(fold, /<details[^>]*\bopen\b/, 'closed until asked for');
  assert.match(fold, /\{form\}/, 'the same form inside');
  // A consequence already applied is said on the closed fold.
  assert.match(fold, /\{override && <span className="tw-pill" data-tone="danger">Teacher override · \{override\.score\}%<\/span>\}/);
  // One callable, unchanged in number: folding added no second way to apply a 0.
  assert.equal(form.split('overrideStudentAssignmentGrade(').length, 2);
  // Only the new view marks the page, and only while it is on.
  const hook = read('src/app/teacher/useNewTeacherView.js');
  assert.match(hook, /if \(on\) root\.dataset\.teacherView = 'new';\s*else delete root\.dataset\.teacherView;/);
  assert.doesNotMatch(workspace, /ConsequenceFold/, 'nothing about the fold is in every teacher\'s first load');
});

// ---------------------------------------------------------------- the review of the whole stack (2026-12-08)
// 9 (and 17, 21, 27 on the branches above): a hand-off into a tab that holds
// several views landed on whichever view was last open there.
test('finding 9: a hand-off to a student\'s work opens the gradebook itself, not the Class grid, from every place that hands off', () => {
  assert.deepEqual(HAND_OFF_VIEWS.openGradebookFor, ['grades', null]);
  const calls = [];
  const handOff = handOffsInto((tab, view) => calls.push(['view', tab, view]), { openGradebookFor: (...args) => { calls.push(['open', ...args]); return 'opened'; } });
  assert.equal(handOff.openGradebookFor('c3', 'a1', 's1'), 'opened');
  assert.deepEqual(calls, [['view', 'grades', null], ['open', 'c3', 'a1', 's1']], 'the view first, then App\'s own hand-off with what it was given');
  // The workspace calls App's hand-off only through the wrapper: To review, Home, the drawer, the assignment hub, the grid, the kits.
  assert.match(workspace, /const handOff = handOffsInto\(newView\.setView, \{[^}]*\bopenGradebookFor\b[^}]*\}\);/);
  // Every hand-off the workspace wraps is named in the table (one that is not would land nowhere).
  const wrapped = /const handOff = handOffsInto\(newView\.setView, \{([^}]*)\}\);/.exec(workspace)[1].split(',').map((name) => name.trim()).filter(Boolean);
  for (const name of wrapped) assert.ok(Array.isArray(HAND_OFF_VIEWS[name]) && HAND_OFF_VIEWS[name].length === 2, `${name} is in HAND_OFF_VIEWS`);
  const body = workspace.slice(workspace.indexOf('const handOff = handOffsInto('));
  const bare = [...body.matchAll(/(?<![.\w])openGradebookFor\b(?!:)/g)].filter((match) => !body.slice(Math.max(0, match.index - 40), match.index).includes('handOffsInto(newView.setView, {'));
  assert.deepEqual(bare.map((match) => body.slice(match.index - 30, match.index + 30)), [], 'no bare call or bare pass of App\'s openGradebookFor');
  assert.ok([...workspace.matchAll(/handOff\.openGradebookFor\b/g)].length >= 4);
  // The new view's screens are handed the wrapper, never App's own function.
  assert.match(workspace, /const nv = newView\.on \? \{[^}]*\bhandOff\b/);
  assert.doesNotMatch(screens, /(?<![.\w])openGradebookFor\b/);
  assert.ok([...screens.matchAll(/handOff\.openGradebookFor\b/g)].length >= 3, 'Home and To review, and the grid\'s cells and headings');
});

test('finding 9: choosing another view of the tab already open keeps the student, assignment and class; another tab starts clean', () => {
  assert.equal(keepsScope({ fromTab: 'grades', fromView: 'grid', toTab: 'grades', toView: null }), true, '"Gradebook" from the Class grid');
  assert.equal(keepsScope({ fromTab: 'grades', fromView: null, toTab: 'grades', toView: 'grid' }), true);
  assert.equal(keepsScope({ fromTab: 'home', fromView: null, toTab: 'grades', toView: null }), false, 'a move to another tab');
  assert.equal(keepsScope({ fromTab: 'grades', fromView: null, toTab: 'grades', toView: null }), false, 'the screen already shown, chosen again: clean, as the classic sidebar');
  assert.equal(keepsScope({ fromTab: 'grades', fromView: undefined, toTab: 'grades', toView: null }), false);
  const select = region(workspace, 'const selectTeacherTab = (tab', '};', 'selectTeacherTab');
  assert.match(select, /const viewOnly = keepsScope\(\{ fromTab: teacherTab, fromView: newView\.viewOf\(teacherTab\), toTab: tab, toView: view \}\);/);
  assert.ok(select.indexOf('if (viewOnly) return;') > select.indexOf('newView.setView(tab, view);'), 'the view is set');
  assert.ok(select.indexOf('if (viewOnly) return;') < select.indexOf('setGradebookFilter('), 'and the filter is not wiped');
});

// 10. The Questions section showed the reviews' status.
test('finding 10: the Questions section says the questions\' own status', () => {
  const screen = read('src/components/teacher/next/ToReview.jsx');
  const section = region(screen, '<section aria-labelledby="tn-review-questions"', '</section>', 'the Questions section');
  assert.equal([...section.matchAll(/waiting\.questionStatus === '(loading|failed|ready)'/g)].length, 3);
  assert.doesNotMatch(section, /waiting\.status\b/, 'the combined status would say "Questions could not be read" when the reviews failed');
});

// 11. A new closure every render made the grid work out every grade again on every draw.
test('finding 11: the Practice Pass predicate keeps its identity until the class or its waivers change', async () => {
  const hookSource = read('src/platform/rewards/useClassPracticePasses.js');
  assert.match(hookSource, /return useMemo\(\s*\(\) => \(student, assignment\) => [^\n]*,\s*\[keys, classId\],\s*\);/);
  const grid = read('src/components/teacher/next/GradebookGrid.jsx');
  assert.match(grid, /\}\), \[classId, students, assignments, periodId, gradingPeriodSettings, hasRecords, hasPracticePass\]\);/, 'the grid memoizes on it');
});

// 12. A student placed by period only vanished when a class was chosen.
test('finding 12: To review keeps a student placed by period only, by the roster\'s own rule', () => {
  const students = [{ id: 's1', classId: 'c3' }, { id: 'p8', classPeriod: 'Period 8' }, { id: 'nowhere', classPeriod: 'Period 99' }];
  const events = [mark('s1', 'a1', '2026-12-05T15:00:00.000Z'), mark('p8', 'a2', '2026-12-06T15:00:00.000Z'), mark('nowhere', 'a3', '2026-12-04T15:00:00.000Z')];
  const inC8 = integrityQueue({ supportEvents: events, students, classes: CLASSES, classId: 'c8' });
  assert.deepEqual(inC8.map((row) => row.studentId), ['p8']);
  assert.deepEqual(inC8[0].target, { classId: 'c8', assignmentId: 'a2', studentId: 'p8' }, 'and "Open work" knows the class');
  assert.equal(inC8[0].className, 'Algebra I — Period 8');
  // The same membership the roster uses, for every class.
  const placed = classByStudentId({ students, classes: CLASSES });
  for (const entry of CLASSES) {
    assert.deepEqual(
      students.filter((student) => placed.get(student.id)?.classId === entry.classId).map((student) => student.id),
      studentsInClass({ students, classes: CLASSES, classId: entry.classId, classPeriod: entry.period }).map((student) => student.id),
    );
  }
  assert.equal(integrityQueue({ supportEvents: events, students, classes: CLASSES }).length, 3, 'all classes: every row, the unplaced one too');
  // A period two classes share places nobody (the roster's rule).
  const twins = [...CLASSES, { classId: 'c8b', name: 'Twin', period: 'Period 8' }];
  assert.equal(integrityQueue({ supportEvents: events, students, classes: twins, classId: 'c8' }).length, 0);
});

// 13. The grid copied the current marking period into state at mount.
test('finding 13: the grid follows marking-period settings that arrive after it is drawn', () => {
  const grid = read('src/components/teacher/next/GradebookGrid.jsx');
  assert.match(grid, /const \[chosenPeriodId, setPeriodId\] = useState\(null\);\s*const periodId = chosenPeriodId \?\? \(gradingPeriodSettings\?\.currentPeriodId \|\| ''\);/);
  assert.doesNotMatch(grid, /useState\(gradingPeriodSettings/, 'settings are not copied into state');
});

// 3, here: To review is where an old open review must still be found.
test('finding 3 on To review: older reviews are read whole, and "no review is open" needs every review event read', () => {
  assert.deepEqual([...INTEGRITY_REVIEW_KINDS], [...INTEGRITY_REVIEW_EVENT_KINDS], 'the kinds the server reads for the TEAMS hold');
  const old = mark('s1', 'a9', '2026-09-20T15:00:00.000Z');
  const recent = mark('s2', 'a2', '2026-12-06T15:00:00.000Z');
  // The live list came back full and the old review is not in it.
  const cut = reviewSource({ live: [recent], liveStatus: 'ready', liveComplete: false, all: { status: 'loading', events: [] } });
  assert.deepEqual([cut.status, cut.complete, cut.checkingOlder], ['ready', false, true]);
  const whole = reviewSource({ live: [recent], liveStatus: 'ready', liveComplete: false, all: { status: 'ready', events: [old, recent] } });
  assert.deepEqual([whole.status, whole.complete, whole.events.length], ['ready', true, 2], 'an event in both counts once');
  assert.deepEqual(integrityQueue({ supportEvents: whole.events, students: STUDENTS, classes: CLASSES }).map((row) => row.assignmentId).sort(), ['a2', 'a9']);
  // A review closed a moment ago (the live list has the closing event) leaves at once.
  const closing = { id: 'x', kind: SUPPORT_EVENT_KIND.SIGNAL_DISMISSED, stage: SUPPORT_EVENT_STAGE.DISMISSED, studentId: 's1', assignmentId: 'a9', createdAt: '2026-12-08T15:00:00.000Z' };
  const closed = reviewSource({ live: [recent, closing], liveStatus: 'ready', liveComplete: false, all: { status: 'ready', events: [old, recent] } });
  assert.deepEqual(integrityQueue({ supportEvents: closed.events, students: STUDENTS, classes: CLASSES }).map((row) => row.assignmentId), ['a2']);
  // The whole-history read failed: what was found is listed, and "none" is not said.
  const failed = reviewSource({ live: [], liveStatus: 'ready', liveComplete: false, all: { status: 'failed', events: [] } });
  assert.deepEqual([failed.status, failed.complete, failed.checkingOlder], ['ready', false, false]);
  assert.equal(reviewSource({ live: [], liveStatus: 'ready', liveComplete: true, all: { status: 'failed' } }).complete, true, 'a live list that did not come back full is whole');
  assert.equal(reviewSource({ liveStatus: 'failed', all: { status: 'failed' } }).status, 'failed');
  assert.equal(reviewSource({ liveStatus: 'loading', all: null }).status, 'loading');
  const screen = read('src/components/teacher/next/ToReview.jsx');
  assert.match(screen, /\{reviews === 'ready' && source\.complete && queue\.length === 0 && <p className="tn-empty">No integrity review is open/);
  assert.equal(screen.split('No integrity review is open').length, 2, 'said in one place, under that condition');
});
