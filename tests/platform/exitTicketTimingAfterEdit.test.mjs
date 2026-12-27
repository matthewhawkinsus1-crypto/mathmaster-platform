/*
 * A LESSON WITH NO EXIT TICKET LEFT IS NOT TIMED AS IF IT HAD ONE.
 *
 * The question editor can take out a lesson's last exit ticket question. The
 * lesson's timing (`dol.enabled`) stayed on, and the timer, finding no exit
 * ticket, timed another question in its place: in the 3x3 Systems lesson,
 * Practice 1 was locked for students until the last minutes of class and then
 * opened as a ten-minute exit ticket. Save turns the timing off now, and says
 * so.
 *
 * The question editor's Save runs as written, loaded through Vite with
 * Firebase replaced by a recorder (as answerFormKeyWrites.test.mjs does), and
 * what it wrote is read by the student's own timer.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getDOLState } from '../../src/assignmentLifecycle.js';
import { canonicalV5PersistencePatch, getStoredAssignmentQuestions } from '../../src/platform/contract/storedAssignmentV5.js';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const recorder = path.join(here, 'helpers/recordingWritesFirebase.mjs');
const LESSON = readFileSync(path.join(repo, 'teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json'), 'utf8');
const NOTICE = ['Exit ticket timing is off', 'This lesson no longer has an exit ticket (DOL), so its timing is turned off; if you add one back, turn the timing on again in Review / Edit Setup.'];

let app;
let compiledPatch;
before(async () => {
  const { createServer } = await import('vite');
  const server = await createServer({
    configFile: false, root: repo, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: [{ find: /^firebase\/.*$/, replacement: recorder }, { find: /^.*\/firebase(?:App)?(?:\.js)?$/, replacement: recorder }] },
  });
  app = {
    server,
    recording: await server.ssrLoadModule(recorder),
    actionsModule: await server.ssrLoadModule('/src/app/teacher/workspaceAssignmentActions.js'),
    kit: await server.ssrLoadModule('/src/app/teacher/teacherAuthoringKit.js'),
  };
  const compiled = compileTeacherImport(LESSON);
  assert.equal(compiled.model.isValid, true, compiled.model.errors.join('\n'));
  compiledPatch = canonicalV5PersistencePatch(compiled.model.assignmentV5);
});
after(() => app?.server.close());

const DAY = '2026-10-20';
const lesson = (extra = {}) => ({
  ...structuredClone(compiledPatch), id: 'lesson-1', assignedClassIds: ['c1'], assignedClassPeriods: ['Period 1'],
  dol: { enabled: true, instructionDate: DAY, minutesBeforeEnd: 10, closeMinutesBeforeEnd: 5 }, ...extra,
});
const roleOf = (question) => question.activityRole;
const save = async (assignment, change, { liveRepairs = [] } = {}) => {
  const notices = [];
  const successes = [];
  const { id, ...held } = assignment;
  app.recording.held.set(`assignments/${id}`, structuredClone(held));
  const actions = app.actionsModule.createAssignmentActions({
    authoringKit: async () => app.kit, requireAuthoringKit: () => app.kit, fetchAssignments: async () => [],
    toastSuccess: (title) => successes.push(title), toastError: () => {}, toastWarning: () => {}, toastInfo: (...said) => notices.push(said),
    setQuestionEditorAssignment: () => {}, questionEditorAssignment: assignment,
    user: { uid: 'teacher-uid', email: 'teacher@example.test' }, assignments: [assignment], allStudents: [], classes: [],
  });
  const count = app.recording.updated.length;
  await actions.saveQuestionEditor({ title: assignment.title, questions: change(getStoredAssignmentQuestions(assignment)), liveRepairs });
  const writes = app.recording.updated.slice(count);
  assert.equal(writes.length, 1, 'one write');
  const { data } = writes[0];
  // The lesson as stored after the write: dotted fields change one entry of `dol`.
  const after_ = { ...assignment, dol: { ...assignment.dol } };
  for (const [key, value] of Object.entries(data)) { if (key.startsWith('dol.')) after_.dol[key.slice(4)] = value; else after_[key] = value; }
  return { data, notices, successes, after: after_ };
};
const exclude = (pick) => (questions) => { let seen = -1; return questions.map((question) => (roleOf(question) === 'dol' && pick(seen += 1) ? { ...question, teacherExcluded: true } : question)); };
const timerSees = (assignment) => getDOLState({ assignment, schedule: { periods: { 'Period 1': { start: '09:00', end: '09:50' } } }, classId: 'c1', classPeriod: 'Period 1', nowValue: new Date(`${DAY}T09:10:00`) });

test('the lesson used here has its exit ticket questions, and the timer times those and no other', () => {
  const stored = lesson();
  const roles = getStoredAssignmentQuestions(stored).map(roleOf);
  assert.ok(roles.filter((role) => role === 'dol').length >= 2, 'two or more');
  const timed = timerSees(stored);
  assert.equal(timed.enabled, true);
  assert.deepEqual(timed.questionIndices.map((index) => roles[index]).filter((role) => role !== 'dol'), []);
});

test('the last exit ticket question excluded: the timing goes off, no question is timed in its place, and the teacher is told once', async () => {
  const saved = await save(lesson(), exclude(() => true));
  assert.equal(saved.data['dol.enabled'], false);
  assert.equal(saved.data['dol.questionIndex'], null);
  assert.deepEqual(saved.notices, [NOTICE]);
  assert.equal(timerSees(saved.after).enabled, false, 'the student\'s timer is off');
  assert.equal(saved.after.dol.instructionDate, DAY, 'the date and minutes are kept for when an exit ticket comes back');
  assert.equal(saved.after.dol.minutesBeforeEnd, 10);
});

test('removed for good, in a lesson no student has begun: the same', async () => {
  const saved = await save(lesson(), (questions) => questions.filter((question) => roleOf(question) !== 'dol'));
  assert.equal(saved.data['dol.enabled'], false);
  assert.deepEqual(saved.notices, [NOTICE]);
  assert.equal(timerSees(saved.after).enabled, false);
});

test('one exit ticket question left: its timing stays, and nothing is said', async () => {
  const saved = await save(lesson(), exclude((position) => position === 0));
  assert.equal('dol.enabled' in saved.data, false);
  assert.deepEqual(saved.notices, []);
  const timed = timerSees(saved.after);
  assert.equal(timed.enabled, true);
  assert.equal(timed.questionIndices.length >= 1, true);
});

test('an edit that touches no exit ticket question changes no timing', async () => {
  const saved = await save(lesson(), (questions) => questions);
  assert.equal('dol.enabled' in saved.data, false);
  assert.deepEqual(saved.notices, []);
});

test('timing that was off already is left as it was, without a word', async () => {
  const saved = await save(lesson({ dol: { enabled: false, instructionDate: DAY } }), exclude(() => true));
  assert.equal('dol.enabled' in saved.data, false);
  assert.deepEqual(saved.notices, []);
});

test('an older lesson with no exit ticket section, timing one question on purpose, keeps its timing', async () => {
  const older = lesson({ dol: { enabled: true, instructionDate: DAY, questionIndex: 1 } });
  older.sections = older.sections.filter((section) => section.role !== 'dol');
  const saved = await save(older, (questions) => questions);
  assert.equal('dol.enabled' in saved.data, false);
  assert.equal(saved.data['dol.questionIndex'], 1);
  assert.deepEqual(saved.notices, []);
  assert.deepEqual(timerSees(saved.after).questionIndices, [1]);
});

// A save that changes a grade weight, or carries a live repair, writes the lesson inside a transaction with the
// students' grades: another road to the same store.
const heavier = (questions) => questions.map((question, index) => (index === 0 ? { ...question, questionWeight: 3 } : question));

test('taken out in the same save as a changed grade weight: the timing goes off there too, and both things are said', async () => {
  const saved = await save(lesson(), (questions) => heavier(exclude(() => true)(questions)));
  assert.deepEqual(saved.successes, ['Grade weights saved'], 'it went by the transaction');
  assert.equal(saved.data['dol.enabled'], false);
  assert.equal(saved.data['dol.questionIndex'], null);
  assert.deepEqual(saved.notices, [NOTICE]);
  assert.equal(timerSees(saved.after).enabled, false);
});

test('taken out in the same save as a live repair: the same', async () => {
  const stored = lesson();
  const repaired = getStoredAssignmentQuestions(stored)[0];
  const saved = await save(stored, exclude(() => true), { liveRepairs: [{ questionIndex: 0, questionId: repaired.questionId }] });
  assert.deepEqual(saved.successes, ['Safe live repair saved']);
  assert.equal(saved.data.liveRepairHistory?.length, 1, 'the repair is on the record');
  assert.equal(saved.data['dol.enabled'], false);
  assert.deepEqual(saved.notices, [NOTICE]);
});

test('a changed grade weight with the exit ticket kept: its timing stays, and only the weights are spoken of', async () => {
  const saved = await save(lesson(), heavier);
  assert.deepEqual(saved.successes, ['Grade weights saved']);
  assert.equal('dol.enabled' in saved.data, false);
  assert.deepEqual(saved.notices, []);
});
