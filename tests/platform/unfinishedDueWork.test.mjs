/*
 * GRADING → TO REVIEW: "NOT FINISHING ENOUGH WORK".
 *
 * Under half of the lessons ALREADY DUE FOR THAT STUDENT, and at least three
 * due. What must never happen is a student named for work that is not due yet,
 * or that they were excused from.
 */
import assert from 'node:assert/strict';
import test, { after, before, beforeEach } from 'node:test';
import { dueWorkLine, studentsBehindOnDueWork } from '../../src/platform/teacher/nextView/unfinishedDueWork.js';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

const NOW = Date.parse('2026-10-21T17:00:00Z');
const PAST = '2026-10-14T23:00:00Z';
const TOMORROW = '2026-10-22T23:00:00Z';
const CLASS = { classId: 'c1', name: 'Algebra II', period: 'Period 3', status: 'active' };
const question = (id) => ({ id, type: 'algebra' });
const lesson = (id, more = {}) => ({
  id, title: id, assignedClassIds: ['c1'], dueAt: PAST, schemaVersion: 5, assignment: { title: id },
  sections: [{ id: 'practice', role: 'practice', questions: [question(`${id}q`)] }],
  variantPolicy: { mode: 'shared', sectionModes: { practice: 'shared' } }, ...more,
});
const DONE = { 0: { status: 'correct', attemptCount: 1 } };
const student = (finishedIds = [], more = {}) => ({
  id: 's1', firstName: 'Ana', lastName: 'Reed', classId: 'c1', classPeriod: 'Period 3', status: 'active',
  gradesByAssignment: Object.fromEntries(finishedIds.map((id) => [id, DONE])), ...more,
});
const ask = (assignments, students = [student(['a1'])], more = {}) => studentsBehindOnDueWork({ students, classes: [CLASS], classIds: ['c1'], assignments, nowMs: NOW, ...more });
const counts = (rows) => rows.map(({ studentId, due, finished }) => [studentId, finished, due]);
const FOUR = ['a1', 'a2', 'a3', 'a4'].map((id) => lesson(id));

test('one of four due lessons finished is named, and in the approved words', async () => {
  assert.deepEqual(counts(await ask(FOUR)), [['s1', 1, 4]]);
  assert.equal(dueWorkLine({ due: 4, finished: 1 }), '1 of 4 lessons already due is finished');
  assert.equal(dueWorkLine({ due: 5, finished: 2 }), '2 of 5 lessons already due are finished');
});

test('exactly half is not under half, and two due lessons are too few to say', async () => {
  for (const two of [['a1', 'a2'], ['a3', 'a4']]) assert.deepEqual(await ask(FOUR, [student(two)]), []);
  assert.deepEqual(await ask(FOUR.slice(0, 2), [student([])]), []);
  assert.deepEqual(counts(await ask(FOUR.slice(0, 3), [student([])])), [['s1', 0, 3]]);
});

test('a student with 37 of 40 finished is not named', async () => {
  const lessons = Array.from({ length: 40 }, (_, index) => lesson(`n${index}`));
  assert.deepEqual(await ask(lessons, [student(lessons.slice(0, 37).map(({ id }) => id))]), []);
});

test('a lesson due tomorrow does not count, finished or not', async () => {
  const two = FOUR.slice(1, 3);
  assert.deepEqual(await ask([...two, lesson('a4', { dueAt: TOMORROW })]), [], 'two are due, not three');
  assert.deepEqual(counts(await ask([...FOUR, lesson('a5', { dueAt: TOMORROW }), lesson('a6', { dueAt: TOMORROW })], [student(['a1', 'a5', 'a6'])])), [['s1', 1, 4]]);
});

test('no due date, or not released yet, does not count', async () => {
  assert.deepEqual(await ask([...FOUR.slice(1, 3), lesson('a4', { dueAt: null })]), []);
  assert.deepEqual(await ask([...FOUR.slice(1, 3), lesson('a4', { releaseAt: TOMORROW })]), []);
});

test('a student\'s own later date is the one that counts, for that student only', async () => {
  const extended = { ...FOUR[3], studentOverrides: { s1: { lateDueAt: '2026-10-30', extension: { dateKey: '2026-10-30' } } } };
  const lessons = [FOUR[1], FOUR[2], extended];
  const other = student([], { id: 's2', firstName: 'Ben' });
  assert.deepEqual(counts(await ask(lessons, [student([]), other])), [['s2', 0, 3]]);
});

test('extra time from a support plan moves the date too', async () => {
  const profile = { supportPlan: { windows: [{ revision: 1, status: 'active', effectiveStart: null, accommodations: [{ id: 'extra-time', params: { dueDateExtension: { mode: 'school-days', value: 20 } } }] }] } };
  assert.deepEqual(await ask(FOUR, [student([], { profile })]), []);
});

test('an excused lesson is in neither number', async () => {
  const excused = (lessonRecord) => ({ ...lessonRecord, studentOverrides: { s1: { excused: true } } });
  assert.deepEqual(await ask([FOUR[1], FOUR[2], excused(FOUR[3])]), []);
  assert.deepEqual(counts(await ask([...FOUR, excused(lesson('a5'))])), [['s1', 1, 4]]);
});

test('a lesson that was all Practice, excused by a Practice Pass, is in neither number', async () => {
  const hasPracticePass = (studentId, classId, assignmentId) => studentId === 's1' && classId === 'c1' && assignmentId === 'a4';
  assert.deepEqual(counts(await ask(FOUR, undefined, { hasPracticePass })), [['s1', 1, 3]]);
  assert.deepEqual(await ask(FOUR.slice(1), [student([])], { hasPracticePass }), [], 'two are left, which is too few');
});

test('a teacher\'s own grade finishes a lesson, and a Test is not a lesson', async () => {
  const graded = student(['a1'], { teacherGradeOverridesByAssignment: { a2: { __assignment: { active: true, score: 92 } } } });
  assert.deepEqual(await ask(FOUR, [graded]), []);
  assert.deepEqual(await ask([FOUR[1], FOUR[2], lesson('t1', { assessmentPolicy: { mode: 'testCycle' } })]), []);
});

for (const [name, closed] of [
  ['archived', { archived: true }], ['paused', { unpublished: true }], ['draft', { authoringState: 'needsReview' }],
]) {
  test(`a lesson students cannot open (${name}) is in neither number`, async () => {
    const shut = (id) => lesson(id, closed);
    assert.deepEqual(await ask([FOUR[0], shut('a2'), shut('a3'), shut('a4')]), []);
    assert.deepEqual(counts(await ask([...FOUR, shut('a5'), shut('a6')], [student(['a1', 'a5', 'a6'])])), [['s1', 1, 4]], 'finished ones too');
  });
}

test('a student whose sign-in is turned off is not named', async () => {
  assert.deepEqual(await ask(FOUR, [student(['a1'], { status: 'disabled' })]), []);
});

test('a long roster is read in turns, so the page is never held', async () => {
  let turns = 0;
  const students = Array.from({ length: 5 }, (_, index) => student(['a1'], { id: `s${index}` }));
  const rows = await ask(FOUR, students, { turnMs: 0, pause: async () => { turns += 1; } });
  assert.equal(rows.length, 5);
  assert.equal(turns, 5);
});

/* ---------------------------------------------------------- on the screen */

let loader;
let mount;
let ToReview;
let practicePassKey;
let asked;
let passes;
before(async () => {
  globalThis.dueWorkPasses = (classId) => { asked.push(classId); return passes(classId); };
  loader = await startRerenderingLoader({ plugins: [{
    name: 'due-work-answers',
    enforce: 'pre',
    transform: (code, id) => {
      // Answered here: a test never reaches a server.
      if (id.endsWith('/rewards/rewardsClient.js')) return code.replace(/export const loadClassPracticePassKeys = [\s\S]*?\n\};/, 'export const loadClassPracticePassKeys = async (classId) => globalThis.dueWorkPasses(classId);');
      // The page's other reads (reviews, questions) are not this test's: without an address they ask nobody.
      if (id.endsWith('/next/ToReview.jsx')) return code.replace('useWaitingRead({ teacherEmail,', "useWaitingRead({ teacherEmail: '',");
      return null;
    },
  }] });
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
  ({ practicePassKey } = await loader.ssrLoadModule('/src/platform/rewards/rewardsClient.js'));
  ToReview = (await loader.ssrLoadModule('/src/components/teacher/next/ToReview.jsx')).default;
});
after(async () => { delete globalThis.dueWorkPasses; await loader?.close(); });
beforeEach(() => { asked = []; passes = async () => new Set(); });

const settle = () => new Promise((resolve) => { setTimeout(resolve, 40); });
const words = (node) => {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map(words).join('');
  if (typeof node === 'object') return words(node.props?.children);
  return String(node);
};
const section = (view) => findElement(view.output, (node) => node.type === 'section' && node.props['aria-labelledby'] === 'tn-review-unfinished');
const controls = (more = {}) => ({ status: 'ready', classIds: ['c1'], byAssignment: {}, ...more });
const open = async (more = {}, studentControls = controls()) => {
  const opened = [];
  const view = mount(ToReview, { studentControls, homeProps: {
    teacherEmail: '', isRootAdmin: true, activeClassId: 'c1', classes: [CLASS], nowValue: NOW, allStudents: [student(['a1'])], assignments: FOUR,
    needsAttentionAcademicCoverage: true, onOpenStudent: (id) => opened.push(id), ...more,
  } });
  await settle();
  return { view, opened };
};

test('To review names the student, says what is counted, and the name opens them', async () => {
  const { view, opened } = await open();
  const said = words(section(view));
  assert.match(said, /^Not finishing enough work \(1\)Counts only lessons already due\./);
  assert.match(said, /Reed, Ana · 1 of 4 lessons already due is finished$/);
  findElement(section(view), (node) => node.type === 'button').props.onClick();
  assert.deepEqual(opened, ['s1']);
  assert.deepEqual(asked, ['c1'], 'the passes are read once');
});

test('a lesson due a few minutes from now is not counted early', async () => {
  const soon = FOUR.map((assignment) => ({ ...assignment, dueAt: new Date(NOW + 5 * 60_000).toISOString() }));
  assert.equal(section((await open({ assignments: soon, nowValue: NOW + 60_000 })).view), null);
});

test('nobody to name: no section, and nothing is asked of the server', async () => {
  const { view } = await open({ allStudents: [student(['a1', 'a2'])] });
  assert.equal(section(view), null);
  assert.deepEqual(asked, []);
});

test('before the grade records are here nobody is named', async () => {
  const { view } = await open({ needsAttentionAcademicCoverage: false });
  assert.equal(section(view), null);
  assert.deepEqual(asked, []);
});

test('an excusal in the student\'s private record, or a used Practice Pass, takes the name off', async () => {
  const excused = Object.fromEntries(['a3', 'a4'].map((assignmentId) => [assignmentId, { s1: { assignmentId, studentId: 's1', classId: 'c1', excused: true } }]));
  assert.equal(section((await open({}, controls({ byAssignment: excused }))).view), null);
  assert.deepEqual(asked, [], 'and the passes are not needed');
  passes = async () => new Set(['a3', 'a4'].map((id) => practicePassKey('s1', 'c1', id)));
  assert.equal(section((await open()).view), null);
});

test('while the excusals are on their way, or are another class\'s, nobody is named', async () => {
  for (const unknown of [null, controls({ status: 'loading' }), controls({ classIds: ['c2'] })]) {
    assert.equal(section((await open({}, unknown)).view), null);
  }
  assert.deepEqual(asked, []);
});

test('excusals or passes that could not be read: nobody is named, and the section says it was not checked', async () => {
  const NOT_CHECKED = 'Not finishing enough work Not checked: excused work could not be read.';
  assert.equal(words(section((await open({}, controls({ status: 'unavailable' }))).view)), NOT_CHECKED);
  assert.deepEqual(asked, []);
  passes = async () => { throw new Error('offline'); };
  assert.equal(words(section((await open()).view)), NOT_CHECKED);
  assert.deepEqual(asked, ['c1']);
});

test('a failed read says nothing when nobody could have been named', async () => {
  const { view } = await open({ allStudents: [student(['a1', 'a2'])] }, controls({ status: 'unavailable' }));
  assert.equal(section(view), null);
});

test('one class unread beside one that was read: its students are missing, and the count says there may be more', async () => {
  passes = async (classId) => { if (classId === 'c2') throw new Error('offline'); return new Set(); };
  const both = ['c1', 'c2'];
  const { view } = await open({
    activeClassId: null, isRootAdmin: false, teacherEmail: 't@example.test',
    classes: both.map((classId, index) => ({ ...CLASS, classId, name: classId, period: `Period ${index + 1}`, teacherOfRecord: 't@example.test' })),
    allStudents: [student(['a1']), student([], { id: 's2', firstName: 'Ben', classId: 'c2' })],
    assignments: FOUR.map((assignment) => ({ ...assignment, assignedClassIds: both })),
  }, controls({ classIds: both }));
  const said = words(section(view));
  assert.match(said, /\(1\+\)Not checked: excused work could not be read\.Counts only lessons already due\.Reed, Ana · 1 of 4/);
  assert.doesNotMatch(said, /Ben/);
});
