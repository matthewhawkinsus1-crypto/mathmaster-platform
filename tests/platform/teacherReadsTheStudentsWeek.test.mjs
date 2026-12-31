// A TEACHER READING A STUDENT'S WEEK IS NOT SPOKEN TO AS THE STUDENT
// (Students → a student → My Math Path).
//
// The week's box said "Your weekly target" and "This goes to your teacher" to
// the teacher. The same box is drawn here for both readers, in every state a
// week can be in: the teacher's never says "you" or "your", the student's
// keeps its own words, and both show the same numbers.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { evaluateWeeklyGoalProgress, weekKeyFor } from '../../src/platform/path/weeklyPathGoal.js';
import { buildStudentPathOptions } from '../../src/platform/path/studentPathOptions.js';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';

let server; let Panel; let Dashboard;
before(async () => {
  server = await createServer({ configFile: false, appType: 'custom', logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } });
  Panel = (await server.ssrLoadModule('/src/components/student/WeeklyPathGoalPanel.jsx')).default;
  Dashboard = (await server.ssrLoadModule('/src/components/student/MyMathPathDashboard.jsx')).default;
});
after(() => server?.close());

const DAY = 24 * 60 * 60 * 1000;
const slot = (number, over = {}) => ({ slot: number, weeklySlotKey: `given:${number}`, skillId: `teks:A.${number}A`, teksCode: `A.${number}A`, studentLabel: `Skill ${number}`, studentExplanation: 'A made-up reason.', purpose: 'current_learning', ...over });
const goalDue = (dueAt, sessions = [slot(1), slot(2, { alternatives: [{ skillId: 'teks:A.8A', teksCode: 'A.8A', studentLabel: 'Skill 8', swapReason: 'Another way in.' }], studentChose: true, recommendedLabel: 'Skill 9', recommendedSkillId: 'teks:A.9A' }), slot(3)]) => ({ weekKey: '2026-W40', goalSessions: 3, dueAt, sessions });
const done = (count) => Array.from({ length: count }, (_, index) => ({ status: 'completed', sessionId: `s${index + 1}`, completedAt: Date.now() - DAY, teksCode: `A.${index + 1}A`, accuracy: 0.9, weekKey: '2026-W40', weeklySlotKey: `given:${index + 1}`, weeklySlot: index + 1 }));

// [name, when the week closes, sessions finished]
const STATES = [['not started', 3 * DAY, 0], ['one done', 3 * DAY, 1], ['all done', 3 * DAY, 3], ['past its due date', -10 * DAY, 1], ['closed and complete', -10 * DAY, 3]];
const week = (closesIn, finished) => {
  const goal = goalDue(Date.now() + closesIn); const completions = done(finished);
  return { goal, completions, progress: evaluateWeeklyGoalProgress({ goal, completions }), completedSlots: completions.map((entry) => entry.weeklySlot) };
};
const words = (element) => renderToStaticMarkup(element).replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ').trim();
// Drawn as My Math Path draws it: with its Start, its swap and its retry.
const said = (props) => words(createElement(Panel, { onStartSession() {}, onChooseAlternative() {}, onRetryFacts() {}, ...props }));
const TO_THE_READER = /\b(you|your|yours|you've|you're)\b/i;

test('the teacher\'s box never speaks to the student, in any state of the week', () => {
  for (const compact of [true, false]) for (const [name, closesIn, finished] of STATES) {
    const props = { ...week(closesIn, finished), compact };
    const where = `${compact ? 'overview' : 'path'}, ${name}`;
    assert.doesNotMatch(said({ ...props, teacherView: true }), TO_THE_READER, where);
    assert.match(said(props), TO_THE_READER, `${where}: the student is still spoken to`);
  }
  assert.doesNotMatch(said({ goal: null, teacherView: true }), TO_THE_READER, 'no week yet');
  assert.match(said({ goal: null }), /Your weekly target.*tell your teacher/);
});

test('both readers are shown the same numbers', () => {
  const numbers = (text) => [text.match(/(\d+) of (\d+) done/)?.slice(1), text.match(/([\d.]+) \/ 100/)?.[1]];
  for (const compact of [true, false]) for (const [name, closesIn, finished] of STATES) {
    const props = { ...week(closesIn, finished), compact };
    const [teacher, student] = [numbers(said({ ...props, teacherView: true })), numbers(said(props))];
    assert.ok(student[0] && student[1], `${name}: there are numbers to compare`);
    assert.deepEqual(teacher, student, name);
  }
});

test('the teacher reads what is left, what it earns, and when the grade is final', () => {
  const floor = said({ ...week(3 * DAY, 1), compact: true }).match(/Finish 2 more sessions to earn at least (\d+)\./)[1];
  const open = said({ ...week(3 * DAY, 1), compact: true, teacherView: true });
  assert.ok(open.includes(` 2 more sessions to earn at least ${floor}.`) && !open.includes('Finish'), open);
  assert.match(open, /The grade is final when the week closes on \w+day night\./);
  assert.match(said({ ...week(3 * DAY, 2), compact: true, teacherView: true }), /1 more session to earn/);
  assert.match(said({ ...week(-10 * DAY, 1), compact: true, teacherView: true }), /This is the grade for the week\./);
});

test('the overview hands the box its reader, and names the map and the button for them', () => {
  const props = { studentName: 'Sample Student', courseId: 'algebra1', weeklyGoal: week(3 * DAY, 1).goal, weeklyCompletions: done(1), onOpenPath() {} };
  const teacher = words(createElement(Dashboard, { ...props, teacherView: true }));
  const student = words(createElement(Dashboard, props));
  assert.match(teacher, /\bWeekly target\b/);
  assert.doesNotMatch(teacher, /Your weekly target|goes to your teacher|Your skills map|View and continue/);
  assert.match(teacher, /View this week's Path.*Skills map/);
  assert.match(student, /Your weekly target.*This goes to your teacher when the week closes.*View and continue this week's Path.*Your skills map/);
});

test('a teacher is not offered the student\'s swap, nor told that Start is paused', () => {
  const week2 = { ...week(3 * DAY, 1), compact: false };
  assert.match(said(week2), /Want something else\?/);
  assert.doesNotMatch(said({ ...week2, teacherView: true }), /Want something else\?/);
  const failed = { ...week2, factsStatus: 'failed' };
  assert.match(said(failed), /you've already started, so Start is paused\..*Try again/);
  assert.match(said({ ...failed, teacherView: true }), /couldn't check this student's sessions for the week\..*Try again/);
  assert.doesNotMatch(said({ ...failed, teacherView: true }), TO_THE_READER);
});

test('the Path tab hands the box its reader too', async () => {
  const loader = await startAppModuleLoader({ components: true });
  const here = globalThis.window;
  try {
    const { callableAnswers } = await loader.ssrLoadModule('/tests/platform/helpers/inertFirebase.mjs');
    const { MyMathPathExperience } = await loader.ssrLoadModule('/src/components/student/MyMathPathApp.jsx');
    const LivePanel = (await loader.ssrLoadModule('/src/components/student/WeeklyPathGoalPanel.jsx')).default;
    const { mount } = await loader.ssrLoadModule(RERENDERING_SHIM);
    const student = { id: 'student-1', classId: 'class-1', profile: { course: 'algebra1', courseLevel: 'standard' } };
    const given = { ...goalDue(Date.now() + 3 * DAY), studentId: student.id, weekKey: weekKeyFor(Date.now()), assignmentState: 'assigned' };
    callableAnswers.set('getTeacherWeeklyPathCompletions', async () => ({ byStudentId: { 'student-1': [] }, goalsByStudentId: { 'student-1': given }, truncated: false }));
    const props = { initialTab: 'path', studentId: student.id, studentName: 'Sample Student', studentProfile: student.profile, studentRecord: student, pathOptions: buildStudentPathOptions({ student, courseId: 'algebra1' }), courseId: 'algebra1', masteryData: { masteryProfilesByTEKS: {}, retentionSchedulesByTEKS: {} }, evidenceEvents: [], coverageOverride: { skills: {} } };
    const shown = async (over) => {
      const view = mount(MyMathPathExperience, { ...props, ...over });
      for (let turn = 0; turn < 20; turn += 1) await Promise.resolve();
      return { panel: findElement(view.output, (node) => node.type === LivePanel)?.props, message: findElement(view.output, (node) => typeof node.props?.freeChoiceMessage === 'string')?.props.freeChoiceMessage };
    };
    const teacher = await shown({ readOnly: true });
    assert.equal(teacher.panel.teacherView, true);
    assert.match(teacher.message, /The 3 weekly sessions above/);
    assert.doesNotMatch(teacher.message, TO_THE_READER);
    globalThis.window = { history: { state: null, replaceState() {}, pushState() {} }, location: { href: 'http://localhost/', pathname: '/', search: '', hash: '' }, addEventListener() {}, removeEventListener() {} };
    const own = await shown({ readOnly: false, weeklyPathFacts: { frozenGoal: () => given, resolve: async () => given, follow: () => () => {} } });
    assert.equal(own.panel.teacherView, false);
  } finally {
    globalThis.window = here;
    await loader.close();
  }
});
