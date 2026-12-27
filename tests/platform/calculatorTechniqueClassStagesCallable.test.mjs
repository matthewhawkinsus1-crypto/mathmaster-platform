// listClassTechniqueStages, RUN: what it refuses, whom it counts, and when it
// says the class was cut short (the third audit, audit four, 2026-12-20: K6, K7, K8).
//
// The callable is run as the class's teacher, with CALCULATOR_TECHNIQUES on
// around these calls only (as shipped it refuses everyone; that is proved in
// districtWrappedGrading.test.mjs). The world is district A's from the
// callable-isolation suite, as the wrapped-grading proof maps it: its teacher
// is the proof's teacher, its district the current one. Each test has a
// control that shows the test can see the difference it guards.

import test from 'node:test';
import assert from 'node:assert/strict';

import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, OTHER_TEACHER, TEACHER, modulesOf, uidOf } from './helpers/wrappedFunctionsProof.mjs';
import { A, isolationWorld } from '../integration/callableIsolation/callableIsolationWorld.mjs';

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const NAME = 'listClassTechniqueStages';
const SPEC = { file: 'gradingFunctions.js', nowMs: NOW, fresh: true };

const asThisDistrict = (value) => {
  if (typeof value === 'string') {
    if (value === A.teacherEmail) return TEACHER;
    if (value === A.teacherUid) return uidOf('teacher');
    return value === 'district-a' ? CURRENT : value;
  }
  if (Array.isArray(value)) return value.map(asThisDistrict);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [asThisDistrict(key), asThisDistrict(entry)]));
  }
  return value;
};
const BASE = Object.freeze(Object.fromEntries(isolationWorld({ nowMs: NOW })
  .filter(([path]) => !path.includes('iso-b'))
  .map(([path, data]) => [asThisDistrict(path), asThisDistrict(data)])));

/** The callable's run as the class's teacher, switch on: its answer or its error, and whether it wrote. */
const runAsTeacher = async (seed, data) => {
  globalThis.__CALCULATOR_TECHNIQUES__ = true;
  try {
    const request = { data, auth: CALLERS['teacher, this district'], rawRequest: { headers: {} } };
    const ran = await runOnce(modulesOf(SPEC).wrapped, NAME, request, { makeDb: () => documentDb(seed), dump: (db) => db.dump(), nowMs: NOW });
    return { outcome: ran.outcome, wrote: ran.wrote };
  } finally {
    delete globalThis.__CALCULATOR_TECHNIQUES__;
  }
};
const OWN = { assignmentId: A.assignment, classId: A.class };

/** A student of A's class, as the student record the world holds, under another id. */
const STUDENT = BASE[`grades/${A.student}`];
const studentOfTheClass = (id, extra = {}) => [`grades/${id}`, { ...STUDENT, studentId: id, ...extra }];
const withStudents = (students) => ({ ...BASE, ...Object.fromEntries(students) });

test('control: the class\'s teacher is answered for the class\'s own assignment', async () => {
  const { outcome, wrote } = await runAsTeacher(BASE, OWN);
  assert.ok(outcome.answered, `answered (${JSON.stringify(outcome).slice(0, 200)})`);
  assert.equal(outcome.answered.assignmentTitle, BASE[`assignments/${A.assignment}`].title);
  assert.equal(outcome.answered.studentCount, 1);
  assert.equal(outcome.answered.truncated, false);
  assert.equal(wrote, false);
});

test('K6: an assignment not given to this class is refused, and its title never comes back', async () => {
  const TITLE = 'Another teacher\u2019s unit test (private)';
  const seed = { ...BASE, 'assignments/iso-a-other-teachers': { title: TITLE, teacherEmail: OTHER_TEACHER, assignedClassIds: ['iso-a-other-class'], status: 'published' } };
  const { outcome, wrote } = await runAsTeacher(seed, { assignmentId: 'iso-a-other-teachers', classId: A.class });
  assert.equal(outcome.answered, undefined, 'not answered');
  assert.equal(outcome.failed?.code, 'failed-precondition');
  assert.match(outcome.failed.message, /not assigned to this class/);
  assert.ok(!JSON.stringify(outcome).includes(TITLE), 'the other assignment\'s title is not in the answer');
  assert.equal(wrote, false);
});

test('K7: a disabled student is not counted; the same student enabled is', async () => {
  const enabled = await runAsTeacher(withStudents([studentOfTheClass('iso-a-second')]), OWN);
  assert.equal(enabled.outcome.answered.studentCount, 2, 'control: a second student of the class is counted');
  const disabled = await runAsTeacher(withStudents([studentOfTheClass('iso-a-second', { status: 'disabled' })]), OWN);
  assert.equal(disabled.outcome.answered.studentCount, 1, 'the disabled student is not counted');
});

test('K8: truncated is true above 200 students, and false at exactly 200', async () => {
  // A's class already has one student; these make 200, then 201.
  const more = (count) => Array.from({ length: count }, (_, index) => studentOfTheClass(`iso-a-many-${String(index).padStart(3, '0')}`));
  const atLimit = await runAsTeacher(withStudents(more(199)), OWN);
  assert.equal(atLimit.outcome.answered.studentCount, 200);
  assert.equal(atLimit.outcome.answered.truncated, false, '200 students: nothing cut');
  const over = await runAsTeacher(withStudents(more(200)), OWN);
  assert.equal(over.outcome.answered.truncated, true, '201 students: the answer says it was cut short');
  assert.equal(over.outcome.answered.studentCount, 200, 'and counts only the first 200');
});
