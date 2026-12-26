/*
 * Releasing quiz/test feedback names everyone still working, by class, and
 * needs an explicit confirm (coordinator QA M3; src/app/teacher/feedbackReleaseHold.js).
 * One release shows worked solutions in every class the assessment is
 * assigned to, so period 1's release must not quietly hand period 3 the key.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { refusedInWords } from '../../src/app/teacher/refusedInWords.js';
import { sayIfNotSent } from '../../src/app/teacher/sayIfNotSent.js';
import { register } from 'node:module';
import {
  describeFeedbackRelease,
  releaseHoldReport,
  studentStillWorking,
  studentsStillWorkingByClass,
} from '../../src/app/teacher/feedbackReleaseHold.js';
import { readReleaseControls } from '../../src/app/teacher/feedbackReleaseControls.js';
import { buildSupportProjection } from '../../functions/shared/supportProfileModel.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { appSurfaceSource, teacherControlsSeam, teacherControlsSource } from './helpers/appScreens.mjs';

// Since the App split the kit also exports a teacher's control factories,
// which import src/firebase.js as App.jsx did: node imports the kit through
// helpers/teacherKitIsolation.mjs (no Firebase project is opened).
register('./helpers/teacherKitIsolation.mjs', import.meta.url);

const NOW = Date.parse('2026-10-10T15:00:00Z');
const hours = (n) => new Date(NOW + n * 3600_000).toISOString();
const quiz = (overrides = {}) => ({
  schemaVersion: 5,
  id: 'quiz-1',
  title: 'Unit 2 Quiz',
  assignedClassIds: ['p1', 'p3'],
  dueAt: hours(48),
  lateDueAt: hours(96),
  sections: [
    { id: 'cw', role: 'classwork', title: 'Warm', questions: [{ type: 'algebra', prompt: 'a', equationLatex: 'x=1', activityRole: 'classwork' }] },
    { id: 'quiz', role: 'quiz', title: 'Quiz', questions: [
      { type: 'algebra', prompt: 'q1', equationLatex: 'x=2', activityRole: 'quiz' },
      { type: 'algebra', prompt: 'q2', equationLatex: 'x=3', activityRole: 'quiz' },
    ] },
  ],
  ...overrides,
});
const done = { status: 'correct', totalAttempts: 1 };
const outOfTries = { status: 'expired', totalAttempts: 2 };
const student = (id, classId, period, grades = null, extra = {}) => ({
  id: `9100${id.length}${id}`, firstName: id, lastName: 'Sample', classId, classPeriod: period,
  gradesByAssignment: grades ? { 'quiz-1': grades } : {}, ...extra,
});
const classes = [{ classId: 'p1', name: 'Algebra I — Period 1', period: '1' }, { classId: 'p3', name: 'Algebra I — Period 3', period: '3' }];

test('finished means every required quiz/test item is closed; not started is still working', () => {
  const assignment = quiz();
  assert.equal(studentStillWorking({ assignment, student: student('a', 'p1', '1', { 1: done, 2: outOfTries }), nowValue: NOW }), false);
  assert.equal(studentStillWorking({ assignment, student: student('b', 'p1', '1', { 1: done }), nowValue: NOW }), true, 'one quiz item still open');
  assert.equal(studentStillWorking({ assignment, student: student('c', 'p3', '3'), nowValue: NOW }), true, 'has not taken it yet');
  assert.equal(studentStillWorking({ assignment, student: student('d', 'p3', '3', { 0: done }), nowValue: NOW }), true, 'classwork alone is not the quiz');
  assert.equal(studentStillWorking({ assignment, student: student('e', 'p9', '9'), nowValue: NOW }), false, 'not assigned to their class');
  // Closed for the class: nothing can still be answered.
  assert.equal(studentStillWorking({ assignment: quiz({ dueAt: hours(-48), lateDueAt: hours(-24) }), student: student('c', 'p3', '3'), nowValue: NOW }), false);
  // Excused.
  assert.equal(studentStillWorking({ assignment: quiz({ excusedStudentIds: ['91001c'] }), student: student('c', 'p3', '3'), nowValue: NOW }), false);
});

test('the confirm names everyone still working, grouped by class, and asks for an explicit "Release anyway"', () => {
  const assignment = quiz();
  const stillWorking = studentsStillWorkingByClass({
    assignment,
    classes,
    nowValue: NOW,
    students: [
      student('Ava', 'p1', '1', { 1: done, 2: done }),
      student('Ben', 'p1', '1', { 1: done }),
      student('Cy', 'p3', '3'),
      student('Di', 'p3', '3'),
    ],
  });
  assert.deepEqual(stillWorking.map((group) => [group.label, group.students.map((entry) => entry.name)]), [
    ['Algebra I — Period 1', ['Sample, Ben']],
    ['Algebra I — Period 3', ['Sample, Cy', 'Sample, Di']],
  ]);
  const release = describeFeedbackRelease({ title: assignment.title, stillWorking });
  assert.equal(release.stillWorkingCount, 3);
  assert.equal(release.confirmLabel, 'Release anyway');
  assert.match(release.title, /^3 students have not finished “Unit 2 Quiz”$/);
  assert.match(release.message, /worked solutions to every student who has finished — in every class/);
  assert.match(release.message, /Algebra I — Period 1 \(1\): Sample, Ben/);
  assert.match(release.message, /Algebra I — Period 3 \(2\): Sample, Cy; Sample, Di/);
  const clear = describeFeedbackRelease({ title: assignment.title, stillWorking: [] });
  assert.equal(clear.confirmLabel, 'Release Feedback');
  assert.equal(clear.stillWorkingCount, 0);
});

// --- Review findings (a), (b), (c): nobody still working is left out -----------

// The class's window closed yesterday (no late window); today is Friday noon.
const closedForClass = () => quiz({ dueAt: '2026-10-01', lateDueAt: null });
const FRIDAY_NOON = Date.parse('2026-10-02T17:00:00Z');
const extraTime = buildSupportProjection({
  revisions: [{
    id: 'r1', revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17', effectiveEnd: null,
    inclusionStatus: false,
    accommodations: [{ id: 'extra-time', params: { dueDateExtension: { mode: 'school-days', value: 1 } }, appliesTo: [] }],
    modifications: [],
  }],
  todayKey: '2026-09-30',
});

test('(a) a student with extra time is still working after the class window closed', () => {
  const plain = student('Al', 'p1', '1', { 1: done });
  const supported = { ...student('Bo', 'p1', '1', { 1: done }), profile: extraTime };
  assert.equal(studentStillWorking({ assignment: closedForClass(), student: plain, nowValue: FRIDAY_NOON }), false, 'the class is closed');
  assert.equal(studentStillWorking({ assignment: closedForClass(), student: supported, nowValue: FRIDAY_NOON }), true, 'her own window is open');
  const report = releaseHoldReport({ assignment: closedForClass(), privateRecords: {}, students: [plain, supported], classes, nowValue: FRIDAY_NOON });
  const release = describeFeedbackRelease({ title: 'Unit 2 Quiz', ...report });
  assert.equal(release.stillWorkingCount, 1);
  assert.doesNotMatch(release.message, /Every assigned student has finished/);
});

test('(b) a private extension in a class not on screen keeps its student on the list', () => {
  const extended = student('Cy', 'p3', '3', { 1: done });
  const extension = { [extended.id]: { lateDueAt: '2026-10-09T04:59:59.000Z', extension: { dateKey: '2026-10-08', grantedAt: FRIDAY_NOON - 86_400_000 } } };
  const without = releaseHoldReport({ assignment: closedForClass(), privateRecords: {}, students: [extended], classes, nowValue: FRIDAY_NOON });
  assert.equal(without.stillWorking.length, 0, 'without its record the class looks finished');
  const withRecords = releaseHoldReport({ assignment: closedForClass(), privateRecords: extension, students: [extended], classes, nowValue: FRIDAY_NOON });
  assert.deepEqual(withRecords.stillWorking.map((group) => group.label), ['Algebra I — Period 3']);
});

test('(c) a class that could not be checked is named, and never called finished', () => {
  const otherTeachers = quiz({ assignedClassIds: ['p1', 'p5-other-teacher'] });
  const report = releaseHoldReport({ assignment: otherTeachers, privateRecords: {}, students: [student('Al', 'p1', '1', { 1: done, 2: done })], classes, allClasses: [...classes, { classId: 'p5-other-teacher', name: 'Algebra I — Period 5' }], nowValue: NOW });
  assert.deepEqual(report.unchecked.map((entry) => entry.classId), ['p5-other-teacher']);
  const release = describeFeedbackRelease({ title: 'Unit 2 Quiz', ...report });
  assert.equal(release.confirmLabel, 'Release anyway');
  assert.doesNotMatch(release.message, /Every assigned student has finished/);
  assert.match(release.message, /Not checked:\nAlgebra I — Period 5: not one of your classes/, 'by its name, never its id');
  const unnamed = releaseHoldReport({ assignment: otherTeachers, privateRecords: {}, classes, nowValue: NOW });
  assert.deepEqual(unnamed.unchecked.map((entry) => entry.label), ['Another class'], 'and never by its id when it has no name here');
  // Extension records that could not be read leave every class unverified.
  const unread = releaseHoldReport({ assignment: quiz(), privateRecords: null, students: [], classes, nowValue: NOW });
  assert.deepEqual(unread.unchecked.map((entry) => entry.classId), ['p1', 'p3']);
  assert.equal(describeFeedbackRelease({ title: 'Unit 2 Quiz', ...unread }).confirmLabel, 'Release anyway');
});

test('the release reads the extension records of EVERY assigned class, in listener-sized groups', async () => {
  const many = quiz({ assignedClassIds: Array.from({ length: 33 }, (_, index) => `c${index}`) });
  const asked = [];
  const read = async (query) => { asked.push(query); return { docs: [{ data: () => ({ assignmentId: 'quiz-1', studentId: 's1', classId: 'c32', lateDueAt: 'x' }) }] }; };
  const buildQuery = (db, scope) => scope;
  const records = await readReleaseControls({ db: {}, assignment: many, email: 'teacher@example.org', read, buildQuery });
  assert.deepEqual(asked.map((scope) => scope.classIds.length), [30, 3]);
  assert.equal(asked.length, 2, '33 classes are read in two groups');
  assert.ok(records.s1, 'a record from the 33rd class is included');
  const failed = await readReleaseControls({ db: {}, assignment: many, email: 'teacher@example.org', read: async () => { throw new Error('denied'); }, buildQuery });
  assert.equal(failed, null, 'a failed read is reported, never treated as "no extensions"');
});

test('App asks before releasing, with the still-working list, from what the teacher kit carries', async () => {
  const app = readFileSync(new URL('../../src/App.jsx', import.meta.url), 'utf8');
  // Only a teacher releases feedback: the three come from the teacher kit
  // (src/app/teacher/teacherKit.js), never with a student's first load.
  const kit = await import('../../src/app/teacher/teacherKit.js');
  // The kit loads the first two when a teacher presses Release, not with their Home.
  const release = await kit.loadFeedbackRelease();
  assert.equal(release.describeFeedbackRelease, describeFeedbackRelease);
  assert.equal(release.releaseHoldReport, releaseHoldReport);
  assert.equal(kit.readReleaseControls, readReleaseControls);
  assert.equal(kit.releaseHoldReport, undefined);
  assert.doesNotMatch(app, /from '\.\/app\/teacher\/feedbackRelease(?:Hold|Controls)\.js'/);
  // Since the App split the release handler is createDolClassControls' (the
  // teacher kit), which App hands confirmAction, requireTeacherKit and the
  // students and classes it names. It takes the three from the kit as before:
  // nothing of App's imports them, wherever it sits.
  assert.doesNotMatch(appSurfaceSource(), /from '(?:\.\/|(?:\.\.\/)+)(?:app\/teacher\/)?feedbackRelease(?:Hold|Controls)\.js'/);
  const dolControls = teacherControlsSource('createDolClassControls');
  for (const input of ['confirmAction', 'requireTeacherKit', 'allStudents', 'classes', 'setFeedbackReleaseBusyId']) {
    assert.ok(teacherControlsSeam('createDolClassControls').parameters.includes(input), input);
  }
  // The handler itself, run with a teacher who keeps the feedback held, then one who releases it.
  const { parameters } = teacherControlsSeam('createDolClassControls');
  for (const [proceeds, loads] of [[false, true], [true, true], [true, false]]) {
    const written = [];
    const asked = [];
    const told = [];
    const build = new Function('assignmentUsesTeacherReleasePolicy', 'assignmentFeedbackWasReleased', 'doc', 'updateDoc', 'db', 'refusedInWords', 'sayIfNotSent', `${executableSource(dolControls).replace(/^import [^;]*;$/gm, '').replace(/^export /m, '')}\nreturn createDolClassControls;`)(
      () => true, () => false, (_db, ...path) => path.join('/'), async (path, patch) => { written.push({ path, patch }); }, {}, refusedInWords, sayIfNotSent,
    );
    const given = {
      confirmAction: async (question) => { asked.push(question); return proceeds; },
      requireTeacherKit: () => ({
        ...kit,
        readReleaseControls: async () => ({}),
        loadFeedbackRelease: async () => {
          if (!loads) throw new Error('offline');
          return release;
        },
      }),
      toastError: (title, message) => told.push([title, message]),
      user: { email: 'teacher@example.org' }, classes, allStudents: [student('Al', 'p1', '1', { 1: done })],
      allClasses: [...classes, { classId: 'p5-other-teacher', name: 'Algebra I — Period 5' }],
    };
    // eslint-disable-next-line no-await-in-loop
    await build(...parameters.map((name) => given[name] ?? (() => {})))[0](quiz({ assignedClassIds: ['p1', 'p5-other-teacher'] }));
    if (!loads) {
      assert.deepEqual([asked.length, written.length, told.length], [0, 0, 1], 'the check did not load: nothing is released, and the teacher is told');
      assert.deepEqual(told[0], ['Could not release assessment feedback', refusedInWords(new Error('offline'))], 'in words');
      continue;
    }
    assert.equal(asked.length, 1);
    assert.match(asked[0].message, /Al/, 'names who has not finished');
    assert.match(asked[0].message, /Algebra I — Period 5: not one of your classes/, 'and the class it could not check, by its name');
    assert.deepEqual(written.map(({ path, patch }) => [path, patch.feedbackReleased]), proceeds ? [['assignments/quiz-1', true]] : [], 'released only on a yes');
  }
});
