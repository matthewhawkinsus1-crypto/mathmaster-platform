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
import { actionQueue, closeReviewRecord, integrityQueue, markedOn } from '../../src/platform/teacher/nextView/toReviewModel.js';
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
  assert.match(screen, /\{reviews === 'ready' && queue\.length === 0 && <p className="tn-empty">No integrity review is open/);
  assert.match(screen, /\{reviews === 'failed' && <p role="alert"/);
  // The workspace: the new view's screen at the Action Center's address, with what Home is given.
  assert.match(workspace, /const toReview = newView\.on && teacherTab === 'actionCenter';/);
  assert.match(workspace, /\{toReview && \(\s*<ToReview\s+homeProps=\{teacherHomeProps\}/);
  assert.match(workspace, /const teacherHomeProps = newView\.on && \(teacherTab === 'home' \|\| toReview\) \? \{/);
  assert.match(workspace, /onOpenStudentWork=\{\(classId, assignmentId, studentId\) => openGradebookFor\(classId, assignmentId, studentId\)\}/);
  // The classic Action Center is the classic view's, unchanged, and both open a row through one handler.
  assert.match(workspace, /\{teacherTab === 'actionCenter' && !newView\.on && \(\s*<TeacherActionCenter\b/);
  assert.equal(workspace.split('={openActionWorkflow}').length, 3, 'the classic Action Center and To review');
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
  assert.match(topBar, /onClick=\{\(\) => onSelectTab\(entry\.id, entry\.view\)\}/);
  assert.match(workspace, /const selectTeacherTab = \(tab, view = null\) => \{\s*setTeacherTab\(tab\);\s*newView\.setView\(tab, view\);/);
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
  assert.match(workspace, /\{gradebookGrid && \(\s*<GradebookGrid\b/);
  assert.match(workspace, /\{teacherTab === 'grades' && !gradebookGrid && \(/, 'the gradebook itself, whenever the grid is not asked for');
  const grid = region(workspace, '<GradebookGrid', '/>', 'the grid');
  assert.match(grid, /hasRecords=\{teacherStudentDataMode === 'full'\}/);
  assert.match(grid, /onOpenWork=\{\(assignmentId, student\) => \{ newView\.setView\('grades', null\); openGradebookFor\(activeClass\.classId, assignmentId, student\.id\); \}\}/);
  assert.match(screen, /assignmentIsForStudent\(assignment, \{ classId \}\)/, 'this class\'s assignments only');
});

test('the consequence form is the same form, folded in the new view only', () => {
  const form = read('src/components/teacher/AssignmentGradeOverrideControls.jsx');
  // Open unless a screen says otherwise: the classic gradebook provides nothing, and the default is false.
  assert.match(read('src/components/teacher/consequenceFoldContext.js'), /export const ConsequenceFoldContext = createContext\(false\);/);
  assert.match(form, /const folded = useContext\(ConsequenceFoldContext\);/);
  assert.match(form, /if \(!folded\) return form;/, 'the classic view returns the form as it was');
  const fold = form.slice(form.indexOf('if (!folded) return form;'));
  assert.match(fold, /<details className="tn-fold tn-fold--inline" data-consequence-fold="">/);
  assert.doesNotMatch(fold, /<details[^>]*\bopen\b/, 'closed until asked for');
  assert.match(fold, /\{form\}/, 'the same form inside');
  // A consequence already applied is said on the closed fold.
  assert.match(fold, /\{override && <span className="tw-pill" data-tone="danger">Teacher override · \{override\.score\}%<\/span>\}/);
  // One callable, unchanged in number: folding added no second way to apply a 0.
  assert.equal(form.split('overrideStudentAssignmentGrade(').length, 2);
  // Only the new view's gradebook asks for the fold.
  assert.match(workspace, /<ConsequenceFoldContext\.Provider value=\{newView\.on\}>\s*\{gradebook\.module \? gradebook\.module\.renderGradebookTab\(\{/);
  assert.equal(workspace.split('ConsequenceFoldContext.Provider value=').length, 2);
});
