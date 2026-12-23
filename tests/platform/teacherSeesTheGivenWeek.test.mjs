// A TEACHER SEES THE WEEK THE STUDENT WAS GIVEN (Students → a student → My Math Path).
//
// The tab planned the week again from today's evidence and matched the student's finished sessions against slots they
// were never given: "0 of 4 sessions complete" for a student who had done two, while the Weekly Path table counted two.
// The teacher's callable answers with both the sessions and the week each student was given. The real My Math Path is
// drawn here as the roster draws it, with that callable's answer made up.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { weekKeyFor } from '../../src/platform/path/weeklyPathGoal.js';
import { buildStudentPathOptions } from '../../src/platform/path/studentPathOptions.js';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';

const STUDENT = { id: 'student-1', classId: 'class-1', profile: { course: 'algebra1', courseLevel: 'standard' } };
const WEEK = weekKeyFor(Date.now());
// Slots no fresh plan would name: whatever the planner proposes today, these keys are this student's alone.
const slot = (number, teksCode) => ({ slot: number, weeklySlotKey: `given:${number}`, skillId: `teks:${teksCode}`, teksCode, studentLabel: `Given ${number}`, purpose: 'on_level' });
const GIVEN = { studentId: 'student-1', classId: 'class-1', weekKey: WEEK, goalSessions: 3, assignmentState: 'assigned', sessions: [slot(1, 'A.2A'), slot(2, 'A.3B'), slot(3, 'A.5A')] };
const done = (number, teksCode) => ({ status: 'completed', sessionId: `s${number}`, completedAt: Date.now(), teksCode, accuracy: 0.8, weekKey: WEEK, weeklySlotKey: `given:${number}`, weeklySlot: number });
const FINISHED = [done(1, 'A.2A'), done(2, 'A.3B')];

let loader; let Experience; let Dashboard; let Panel; let mount; let asked; let answer;
before(async () => {
  loader = await startAppModuleLoader({ components: true });
  const { callableAnswers } = await loader.ssrLoadModule('/tests/platform/helpers/inertFirebase.mjs');
  callableAnswers.set('getTeacherWeeklyPathCompletions', (request) => { asked.push(request); return answer(); });
  Experience = (await loader.ssrLoadModule('/src/components/student/MyMathPathApp.jsx')).MyMathPathExperience;
  Dashboard = (await loader.ssrLoadModule('/src/components/student/MyMathPathDashboard.jsx')).default;
  Panel = (await loader.ssrLoadModule('/src/components/student/WeeklyPathGoalPanel.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(() => loader?.close());

const settle = async () => { for (let turn = 0; turn < 20; turn += 1) await Promise.resolve(); };
/** The roster's own view of the student. Everything not made up here is the app's. */
const open = async (reply, { studentId = 'student-1', ...over } = {}) => {
  asked = [];
  answer = reply;
  const props = {
    readOnly: true, initialTab: 'dashboard', studentId, studentName: 'Sample Student', studentProfile: STUDENT.profile, studentRecord: { ...STUDENT, id: studentId },
    pathOptions: buildStudentPathOptions({ student: STUDENT, courseId: 'algebra1' }), courseId: 'algebra1', masteryData: { masteryProfilesByTEKS: {}, retentionSchedulesByTEKS: {} }, evidenceEvents: [], coverageOverride: { skills: {} }, ...over,
  };
  const view = mount(Experience, props);
  const overview = () => findElement(view.output, (node) => node.type === Dashboard)?.props;
  const before = overview();
  await settle();
  return { before, now: overview, view, props };
};
/** Whether the overview, drawn with what it was handed, has the weekly box. */
const hasBox = (props) => Boolean(findElement(mount(Dashboard, props).output, (node) => node.type === Panel));
const words = (node) => (Array.isArray(node) ? node.map(words).join('') : node && typeof node === 'object' ? words(node.props?.children) : typeof node === 'string' || typeof node === 'number' ? String(node) : '');
/** The overview's heading and the line under it. */
const heading = (props) => words(findElement(mount(Dashboard, props).output, (node) => node.type === 'header'));
const answered = (over = {}) => async () => ({ byStudentId: { 'student-1': FINISHED }, goalsByStudentId: { 'student-1': GIVEN, 'student-2': { ...GIVEN, goalSessions: 6 } }, truncated: false, ...over });

test('the count is of the week the student was given', async () => {
  const { now } = await open(answered());
  assert.deepEqual(asked.map(({ classId, weekKey }) => [classId, weekKey]), [['class-1', WEEK]], 'one question to the server, the same one as before');
  assert.deepEqual(now().weeklyGoal.sessions.map((session) => session.weeklySlotKey), ['given:1', 'given:2', 'given:3']);
  assert.deepEqual([now().weeklyProgress.completed, now().weeklyProgress.required], [2, 3]);
  assert.deepEqual(now().completedSlots, [1, 2]);
  assert.equal(hasBox(now()), true);
  assert.equal(heading(now()), 'Sample StudentAlgebra I skills, and what to work on next.', 'the teacher is not greeted in the student\'s words');
});

test('a student with no week yet sees the planned one, and never a classmate\'s', async () => {
  const { now } = await open(answered({ byStudentId: { 'student-3': [] } }), { studentId: 'student-3' });
  assert.equal(now().weeklyGoal.assignmentState, 'proposed');
  assert.equal(now().weeklyProgress.completed, 0);
  assert.ok(now().weeklyGoal.sessions.length > 0 && now().weeklyGoal.sessions.every((session) => !String(session.weeklySlotKey).startsWith('given:')));
});

test('a week that is not the one on screen is not shown as it', async () => {
  const { now } = await open(answered({ goalsByStudentId: { 'student-1': { ...GIVEN, weekKey: '2020-01-06' } } }));
  assert.equal(now().weeklyGoal.weekKey, WEEK);
  assert.equal(now().weeklyGoal.assignmentState, 'proposed');
});

test('no count is shown until the server has answered, or when it cannot', async () => {
  const quiet = console.error;
  console.error = () => {};
  try {
    const { before: first, now } = await open(async () => { throw new Error('made up: refused'); });
    assert.equal(hasBox(first), false, 'before the answer');
    assert.equal(hasBox(now()), false, 'after a refusal');
  } finally { console.error = quiet; }
});

test('nothing changes for the student: their own week shows while its sessions load', async () => {
  const here = globalThis.window;
  const history = { state: null, replaceState() {}, pushState() {} };
  globalThis.window = { history, location: { href: 'http://localhost/', pathname: '/', search: '', hash: '' }, addEventListener() {}, removeEventListener() {} };
  try {
    const weeklyPathFacts = { frozenGoal: () => GIVEN, resolve: async () => GIVEN, follow: () => () => {} };
    const { before: first, now } = await open(answered(), { readOnly: false, weeklyPathFacts });
    for (const shown of [first, now()]) assert.equal(hasBox(shown), true);
    for (const shown of [first, now()]) assert.deepEqual(shown.weeklyGoal.sessions.map((session) => session.weeklySlotKey), ['given:1', 'given:2', 'given:3']);
    assert.equal(heading(now()), 'Welcome back, Sample Student!Your Algebra I skills, and what to work on next.');
    assert.equal(now().weeklyProgress, null, 'the sessions have not answered');
    assert.equal(asked.length, 0, 'and the teacher\'s question is not asked');
  } finally { globalThis.window = here; }
});
