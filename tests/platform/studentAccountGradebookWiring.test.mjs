import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';
import { positionalHookSource } from './helpers/appScreens.mjs';
import { checkNewStudentAccount } from '../../src/platform/admin/newStudentAccountInput.js';

const read = (path) => fs.readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('admin account creation captures structured names and chooses a class', () => {
  const source = read('src/SignInAccess.jsx');
  assert.match(source, /firstName/);
  assert.match(source, /lastName/);
  assert.match(source, /classId/);
  assert.match(source, /teacherAdmin\.setStudentClass/);
});

test('teacher roster and gradebook use the shared last-name sorter', () => {
  const app = read('src/App.jsx');
  const roster = read('src/components/teacher/StudentsRoster.jsx');
  assert.match(app, /sort\(compareStudentsByName\)/);
  // The gradebook's roster is a memo of useTeacherLearningPaths since the App
  // split: named and sorted there.
  const gradebookRoster = positionalHookSource('useTeacherLearningPaths');
  assert.match(gradebookRoster, /sort\(compareStudentsByName\)/);
  assert.match(gradebookRoster, /formatStudentName\(student\)/);
  assert.match(roster, /useState\('name'\)/);
  assert.match(roster, /compareStudentsByName/);
});

test('server creation is atomic and stores structured names', () => {
  const source = functionsBackendSource();
  assert.match(source, /MathMaster structured student names \/ class-centric account creation v1/);
  assert.match(source, /firstName: firstName \|\| null/);
  assert.match(source, /lastName: lastName \|\| null/);
  assert.match(source, /await batch\.commit\(\)/);
  assert.match(source, /student_account_created/);
});


test('new student accounts require a numeric district SIS id before sign-in setup', () => {
  const ui = read('src/SignInAccess.jsx');
  const server = functionsBackendSource();
  assert.match(ui, /District\/SIS Student ID/);
  assert.match(ui, /inputMode="numeric"/);
  // An ID that is not digits is never sent: the form's check refuses it, and the
  // submit and the button both wait for that check. (It once dropped the letters.)
  const typed = { firstName: 'Juno', lastName: 'Vantreese', classId: 'c1' };
  assert.equal(checkNewStudentAccount({ ...typed, studentId: '1042' }).ok, true);
  for (const studentId of ['S-1042', '10 42', '10.42', '1'.repeat(21)]) assert.deepEqual(checkNewStudentAccount({ ...typed, studentId }), { ok: false, problem: 'studentId' }, studentId);
  assert.match(ui, /const newStudentCheck = checkNewStudentAccount\(newStudent\);/);
  assert.match(ui, /if \(!newStudentCheck\.ok\) return;/);
  assert.match(ui, /disabled=\{pendingAction === 'student:create' \|\| !newStudentCheck\.ok\}/);
  assert.match(server, /New student accounts must use the district SIS student ID \(digits only\)/);
  assert.match(server, /sisStudentId: studentId/);
});

test('first-time student sign-in and Google linking cannot create an arbitrary roster identity', () => {
  const server = functionsBackendSource();
  assert.match(server, /That student ID is not on the MathMaster roster yet/);
  assert.match(server, /before first sign-in/);
  assert.match(server, /before linking Google/);
});

test('SIS identity fields are server-owned and cannot be changed by a client grade write', () => {
  const rules = read('firestore.rules');
  assert.match(rules, /function sisIdentityUnchanged\(\)/);
  assert.match(rules, /function sisIdentityAbsentOnClientCreate\(\)/);
  assert.match(rules, /&& sisIdentityUnchanged\(\)/);
  assert.match(rules, /&& sisIdentityAbsentOnClientCreate\(\)/);
});
