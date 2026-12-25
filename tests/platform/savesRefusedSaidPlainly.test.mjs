// A SAVE THAT WAS REFUSED, IN THE NEW TEACHER VIEW.
//
// It says what was not saved, in MathMaster's words: the database's "Missing
// or insufficient permissions." never reaches a teacher. And what is on screen
// afterwards is what is stored: a refused weekly goal, pacing or override used
// to stay on screen as if it had been saved.
// On the real app: newTeacherViewParityJourneys.mjs ('savesRefused').
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

let loader;
const load = (file) => loader.ssrLoadModule(file);
test.before(async () => { loader = await startAppModuleLoader(); });
test.after(() => loader.close());

const refusal = () => Object.assign(new Error('Missing or insufficient permissions.'), { name: 'FirebaseError', code: 'permission-denied' });

// A piece of state, as React keeps one: a value or a change to the last value.
const state = (value) => ({ value, set(next) { this.value = typeof next === 'function' ? next(this.value) : next; } });

test('a refused weekly goal, pacing or override goes back to what is stored, and says so', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { createPathPacingControls } = await load('/src/app/teacher/controls/pathPacingControls.js');
  const stored = { pacing: { c1: { windowCount: 6 } }, overrides: [{ teksCode: 'A.2A' }], goals: { c1: { sessions: 3 } } };
  const now = Object.fromEntries(Object.entries(stored).map(([name, value]) => [name, state(value)]));
  const said = [];
  const controls = createPathPacingControls(
    (title, text) => said.push([title, text]), () => said.push(['saved']), {}, () => ({}), (next) => now.pacing.set(next), (next) => now.overrides.set(next),
    () => {}, () => {}, (next) => now.goals.set(next), stored.goals, () => {}, null,
  );
  // Nothing is connected here, so each write itself fails.
  for (const [index, name, args, shown, title] of [
    [0, 'pacing', [{ c1: { windowCount: 9 } }], { c1: { windowCount: 9 } }, 'Pacing not saved'],
    [1, 'goals', ['c1', { sessions: 5 }], { c1: { sessions: 5 } }, 'Weekly goal not saved'],
    [2, 'overrides', [[]], [], 'Override not saved'],
  ]) {
    said.length = 0;
    const saving = controls[index](...args);
    assert.deepEqual(now[name].value, shown, `${name}: the new value shows at once`);
    await saving;
    assert.deepEqual(now[name].value, stored[name], `${name}: put back`);
    assert.equal(said.length, 1, name);
    assert.equal(said[0][0], title);
    assert.match(said[0][1], /(is what it was|are what they were)\. Try again\.$/, name);
  }
});

test('two changes refused one after the other: back to the last value read or saved, never to the first change', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { createPathPacingControls } = await load('/src/app/teacher/controls/pathPacingControls.js');
  const stored = { pacing: { c1: { windowCount: 3 } }, goals: { c1: { sessions: 3 } }, overrides: [{ teksCode: 'A.2A' }] };
  const now = Object.fromEntries(Object.entries(stored).map(([name, value]) => [name, state(value)]));
  // Each change is a press on what the screen shows, so the controls are made again from it, as App does.
  const setters = Object.fromEntries(Object.keys(now).map((name) => [name, (next) => now[name].set(next)]));
  const pressed = () => createPathPacingControls(
    () => {}, () => {}, {}, () => ({}), setters.pacing, setters.overrides, () => {}, () => {}, setters.goals, now.goals.value, () => {}, null,
  );
  for (const [index, name, one, two] of [
    [0, 'pacing', [{ c1: { windowCount: 4 } }], [{ c1: { windowCount: 5 } }]],
    [1, 'goals', ['c1', { sessions: 4 }], ['c1', { sessions: 5 }]],
    [2, 'overrides', [[{ teksCode: 'A.3A' }]], [[]]],
  ]) {
    const saves = [pressed()[index](...one)];
    saves.push(pressed()[index](...two));
    await Promise.all(saves);
    assert.deepEqual(now[name].value, stored[name], name);
    // And the next refusal, alone, goes back to the same.
    await pressed()[index](...one);
    assert.deepEqual(now[name].value, stored[name], `${name}, again`);
  }
});

test('attendance and a support note that were refused say so without the database\'s words', async (t) => {
  t.mock.method(console, 'error', () => {});
  const source = executableSource(readFileSync(new URL('../../src/app/teacher/controls/attendanceExtensionControls.js', import.meta.url), 'utf8'));
  const names = source.slice(source.indexOf('export function createAttendanceExtensionControls('), source.indexOf(') {')).split('(')[1].split(',').map((name) => name.trim()).filter(Boolean);
  const said = [];
  const known = {
    toastError: (title, text) => said.push([title, text]), user: { role: 'teacher', email: 'teacher@example.com' },
    requireTeacherKit: () => ({ recordStudentSupportEvent: async () => { throw refusal(); } }),
  };
  for (const name of Object.keys(known)) assert.ok(names.includes(name), name);
  const { createAttendanceExtensionControls } = await load('/src/app/teacher/controls/attendanceExtensionControls.js');
  const record = createAttendanceExtensionControls(...names.map((name) => known[name] ?? (() => {}))).at(-1);
  const { LIVE_ATTENDANCE_EVENT_KIND } = await load('/src/platform/teacher/liveAttendanceEventKind.js');
  await record({ kind: LIVE_ATTENDANCE_EVENT_KIND, studentId: 's1' });
  await record({ kind: 'note', studentId: 's1' });
  assert.deepEqual(said, [
    ['Could not save the attendance record', 'Something went wrong on our side. Try again in a moment.'],
    ['Could not save support note', 'Something went wrong on our side. Try again in a moment.'],
  ]);
});

/*
 * An error's own text goes on a teacher's screen through teacherErrorSentence
 * (or refusedInWords in the controls). The files below are the ones that still
 * print it, each for the reason beside it. The list only gets shorter.
 */
const PRINTS_ITS_OWN = new Map(Object.entries({
  'src/app/teacher/TeacherWorkspace.jsx': 'the Edit Questions notice, held by repairCenterLegacyAssignment.test.mjs',
  'src/app/teacher/controls/dolClassControls.js': 'one line, held by an open pull request',
  'src/components/teacher/PathCoverageAudit.jsx': 'administrators only, held by an open pull request',
  'src/components/teacher/FullAssignmentAudit.jsx': 'why a file or an AI repair was refused',
  'src/components/teacher/GradeTransferCenter.jsx': 'the file writer\'s own code did not load, held by gradeExportDistrict.test.mjs',
  'src/components/teacher/IncompleteAssignmentRepairCenter.jsx': 'why an AI repair was refused',
  'src/components/teacher/LessonPreflightModal.jsx': 'why an assignment file was refused',
  'src/components/teacher/TestItemAnalysis.jsx': 'its imports are held by testItemAnalysisScreen.test.mjs',
  'src/components/teacher/TeacherQuestionReviewPanel.jsx': 'why a screenshot or an AI repair was refused',
}));
const RAW = /(?:set[A-Z]\w*|toast(?:Error|Warning)\??\.?)\([^\n]*\b(?:error|err|reason|failure|caught)\??\.message\b/;

test('no other screen prints an error\'s own text', () => {
  const folders = ['src/components/teacher', 'src/components/teacher/next', 'src/components/teacher/caseReview', 'src/components/rewards', 'src/components/assessment', 'src/app/teacher', 'src/app/teacher/controls'];
  const found = folders.flatMap((folder) => readdirSync(new URL(`../../${folder}`, import.meta.url)).filter((name) => /\.jsx?$/.test(name)).map((name) => `${folder}/${name}`))
    .filter((file) => executableSource(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')).split('\n').some((line) => RAW.test(line)));
  assert.deepEqual(found.sort(), [...PRINTS_ITS_OWN.keys()].sort());
});
