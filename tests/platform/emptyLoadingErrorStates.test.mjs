// WHAT A SCREEN SAYS WHEN SOMETHING IS EMPTY, SLOW, OR COULD NOT BE READ.
//
// A read that failed, or has not answered, is not an empty answer: "0/6 answered" and
// "0 students on the roster" are said only of what was read. The teacher's screens; the
// student's: emptyLoadingErrorStatesStudent.test.mjs. The same on the real app:
// newTeacherViewParityJourneys.mjs ('gradesUnread', 'reviewUnread').
import test from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';

const text = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node));
const button = (node, label) => findElement(node, (entry) => entry.type === 'button' && text(entry).trim() === label);
const named = (node, name) => findElement(node, (entry) => typeof entry.type === 'function' && entry.type.name === name);
const settle = async () => { for (let i = 0; i < 20; i += 1) await new Promise((resolve) => { setImmediate(resolve); }); };

let loader;
let mount;
const load = (file) => loader.ssrLoadModule(file);
test.before(async () => {
  // The services as the deployed app has them, not the in-memory sandbox: with the Firebase SDK inert, each read fails.
  process.env.VITE_MATHMASTER_EXECUTION_MODE = 'firebaseProduction';
  loader = await startAppModuleLoader({ components: true });
  ({ mount } = await load(RERENDERING_SHIM));
  // Its picture library looks for a page as it loads when there is a window.
  await load('/src/ClassroomManagerV2.jsx');
  globalThis.window ||= globalThis;
});
test.after(() => loader.close());
// The clock of the "still loading" line, run by hand.
const withTimers = (t) => { t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] }); return (ms) => t.mock.timers.tick(ms); };

test('a failed read says how to ask again, once, and is forgotten when it is answered', async () => {
  const { failedRead, readFailed, readSettled, subscribeFailedReads } = await load('/src/platform/teacher/failedReads.js');
  let heard = 0;
  const stop = subscribeFailedReads(() => { heard += 1; });
  const again = () => {};
  readFailed('presence', again);
  readFailed('presence', again);
  assert.equal(heard, 1);
  assert.equal(failedRead('presence'), again);
  assert.equal(failedRead('retests'), null, 'one read\'s failure is not another\'s');
  readSettled('presence');
  assert.equal(failedRead('presence'), null);
  assert.equal(heard, 2);
  stop();
  readFailed('presence', again);
  assert.equal(heard, 2);
  readSettled('presence');
});

test('a screen made from every student\'s grades is not drawn before they are read', async (t) => {
  const { default: Gate, StudentRecordsNote } = await load('/src/components/teacher/StudentRecordsGate.jsx');
  const { readFailed, readSettled } = await load('/src/platform/teacher/failedReads.js');
  const screen = { type: 'section', props: { children: '0/6 answered' } };
  for (const mode of ['summary', 'loading-full', 'failed']) assert.doesNotMatch(text(mount(Gate, { mode, children: screen }).output), /answered/, mode);
  assert.match(text(mount(Gate, { mode: 'full', children: screen }).output), /answered/);

  const tick = withTimers(t);
  const slow = mount(StudentRecordsNote, { mode: 'loading-full' });
  assert.equal(text(slow.output), 'Reading students’ grades…');
  tick(12_000);
  assert.equal(text(slow.output), 'Still reading students’ grades…', 'slow is not failed');
  let asked = 0;
  readFailed('studentRecords', () => { asked += 1; });
  slow.update({ mode: 'failed' });
  assert.match(text(slow.output), /could not be read, so they are not shown here/);
  button(slow.output, 'Try again').props.onClick();
  assert.equal(asked, 1);
  readSettled('studentRecords');
});

test('Class grid and Weekly Path: no number of a student whose grades are not read; no period named where all are shown', async () => {
  const Grid = (await load('/src/components/teacher/next/GradebookGrid.jsx')).default;
  const props = { classRecord: { classId: 'c1', name: 'Algebra' }, students: [{ id: 's1', firstName: 'A', lastName: 'B' }], assignments: [], hasRecords: false };
  assert.equal(named(mount(Grid, { ...props, recordsMode: 'failed' }).output, 'StudentRecordsNote').props.mode, 'failed');
  assert.match(text(mount(Grid, { ...props, hasRecords: true }).output), /No assignments for this class\./);
  assert.match(text(mount(Grid, { ...props, hasRecords: true, gradingPeriodSettings: { currentPeriodId: 'mp2', periods: [{ id: 'mp2' }] } }).output), /No assignments in this marking period/);

  const Weekly = (await load('/src/components/teacher/WeeklyPathControls.jsx')).default;
  const weekly = { classes: [{ classId: 'c1', name: 'Algebra', period: 'Period 1' }], selectedClassId: 'c1', studentsInClass: [{ id: 's1', name: 'A B' }] };
  assert.equal(findElement(mount(Weekly, { ...weekly, recordsMode: 'failed' }).output, (node) => node.type === 'table'), null);
  assert.ok(findElement(mount(Weekly, weekly).output, (node) => node.type === 'table'));
});

test('Attendance: a mark the workspace could not save is said, and the reason typed for it stays', async () => {
  const ClassAttendance = (await load('/src/components/teacher/next/ClassAttendance.jsx')).default;
  const rules = { meets: () => true, neighbours: () => ({ before: null, after: null }), returns: () => [], reviews: () => [], correction: () => ({}) };
  let listener;
  const view = mount(ClassAttendance, {
    rulesFor: () => rules, db: {}, classes: [{ classId: 'c1', name: 'Algebra' }], allStudents: [{ id: 's1', firstName: 'Avery', lastName: 'Adler', classId: 'c1' }], teacherEmail: 't@school.example', nowValue: new Date(2026, 11, 9, 12).getTime(),
    // As the workspace's own handler answers a refused save: null, with no error.
    onRecordCorrection: async () => null, subscribe: (options) => { listener = options; return () => {}; }, nv: { activeClass: { classId: 'c1' }, setProfileDrawerStudentId: () => {} },
  });
  listener.onChange([]);
  const reason = () => findElement(view.output, (node) => node.type === 'input' && node.props.maxLength === 500);
  reason().props.onChange({ target: { value: 'Note from the office' } });
  await button(view.output, 'Absent').props.onClick();
  assert.match(text(view.output), /was not saved\. Check the connection and press it again/);
  assert.equal(reason().props.value, 'Note from the office');
});

test('Tests, Accounts, Google Classroom and Conduct: nothing is counted or denied of a list that was not read', async (t) => {
  withTimers(t);
  t.mock.method(console, 'warn', () => {});
  t.mock.method(console, 'error', () => {});
  // The Firebase SDK is inert here, so each of these reads fails, as with no server.
  const open = async (file, props, pick = (module) => module.default) => { const view = mount(pick(await load(file)), props); await settle(); return text(view.output); };
  const accounts = await open('/src/SignInAccess.jsx', {});
  assert.doesNotMatch(accounts, /0 students on the roster/);
  assert.match(accounts, /The roster could not be read\. Press Refresh/);
  assert.match(accounts, /Your classes and their codes could not be read/);
  const classroom = await open('/src/ClassroomManagerV2.jsx', { assignments: [], students: [], classes: [] });
  assert.match(classroom, /Could not be read: Connection status, Saved course mappings, Published assignments, Grades sent to Google Classroom\./);
  assert.doesNotMatch(classroom, /Not connected|ACTION NEEDED|No grades have been sent yet|\|/);
  const proctor = await open('/src/components/assessment/ProctorLiveMonitor.jsx', {});
  assert.match(proctor, /The tests in progress could not be read\./);
  assert.doesNotMatch(proctor, /No secure exam sessions yet/);
  const conduct = await open('/src/components/teacher/DisciplineTracker.jsx', { classes: [{ classId: 'c1', name: 'Algebra', period: 'Period 1', teacherEmail: 't@school.example' }], students: [], contacts: [], teacherEmail: 't@school.example', isRootAdmin: true });
  assert.match(conduct, /This day’s violations could not be read, so none are shown\./);
  assert.doesNotMatch(conduct, /\b0 violations|\b0 repeat offenders|\b0 for /);
});

test('the contact history: none recorded, not read, and still being read are three sentences', async () => {
  const Center = (await load('/src/components/teacher/ParentContactCenter.jsx')).default;
  const status = await load('/src/platform/teacher/parentContactsStatus.js');
  assert.match(text(mount(Center, { contacts: [] }).output), /Reading the contact history…/);
  assert.match(text(mount(Center, { contacts: status.markParentContactsRead([]) }).output), /No contacts recorded yet\./);
  status.noteParentContactsReadFailed();
  assert.match(text(mount(Center, { contacts: [] }).output), /The contact history could not be read\./);
  status.noteParentContactsReadStarted();
});
