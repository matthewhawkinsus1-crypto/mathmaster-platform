// A TEACHER LOOKING AT A STUDENT'S MY MATH PATH MAKES NO STUDENT-ONLY CALL
// (audit 2026-12-07: docs/plans/2026-12-07-teacher-ux-audit.md, section 7).
//
// Students → a student → My Math Path draws the student's own dashboard,
// read-only. It used to ask the server to freeze the week
// (resolveWeeklyPathGoalSnapshot) and for pass progress
// (getMyMathPathSkillProgress). Both act for the CALLER and refuse a teacher,
// so every visit made a refused save ("Could not freeze Weekly Path goal",
// 403) and a refused read. A read-only view now asks for neither.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const path = executableSource(read('src/components/student/MyMathPathApp.jsx'));

test('the teacher\'s view of a student\'s Path is the read-only one', () => {
  const roster = executableSource(read('src/components/teacher/StudentsRoster.jsx'));
  assert.match(roster, /<MyMathPathApp\b[^>]*\breadOnly\b/);
});

test('a read-only Path does not ask the server to freeze the week', () => {
  const effect = region(path, 'if (!proposedWeeklyGoal) { setAssignedWeeklyGoal(null); return undefined; }', '}, [proposedWeeklyGoal, sessionProvider, liveWeek, readOnly]);', 'the effect that freezes the week');
  const leaves = effect.indexOf('if (readOnly) { setAssignedWeeklyGoal(null); return undefined; }');
  const asks = effect.indexOf('resolveWeeklyPathGoalSnapshot(proposedWeeklyGoal)');
  assert.ok(leaves > 0, 'a read-only view leaves the effect');
  assert.ok(asks > leaves, 'before the one place that asks the server');
  assert.equal(effect.split('resolveWeeklyPathGoalSnapshot(').length - 1, 1, 'and that is the only place');
  // The simulator's own branch still runs first: it never reached the server.
  assert.ok(effect.indexOf('if (sessionProvider) {') < leaves);
});

test('a read-only Path does not ask for the caller\'s pass progress', () => {
  // The container knows whether it is read-only BEFORE the load that reads it. (Declared after it, every
  // student's My Math Path crashed on opening: "Cannot access 'readOnly' before initialization". CI's
  // accessibility run caught that on this PR's first push; this line and the browser check keep it caught.)
  const container = path.slice(path.indexOf('export const MyMathPathApp = (props) => {'));
  const declared = container.indexOf('const readOnly = Boolean(props.readOnly);');
  assert.ok(declared > 0 && declared < container.indexOf('const loadState = useCallback(async () => {'), 'declared before the load');
  assert.equal((container.match(/\bconst readOnly\b/g) || []).length, 1, 'and only once');
  const load = region(path, 'const loadState = useCallback(async () => {', '}, [studentId, assignments, readOnly]);', 'the Path\'s load');
  assert.match(load, /readOnly \? null : fetchMyMathPathSkillProgress\(\),/);
  assert.equal(load.split('fetchMyMathPathSkillProgress(').length - 1, 1, 'the only call');
  // With nothing asked, the badges are simply absent, as they were after the refusal.
  assert.match(load, /setSkillProgressByTEKS\(passProgressResult\.value\?\.byTeksCode \|\| \{\}\);/);
});
