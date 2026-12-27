// WHO HAS WORKED ON A LESSON IS ASKED BY THE LESSON, NOT BY THE TEACHER
// (authoringFunctions.js getAssignmentEvidenceSummary, `everyStudent`). A
// student who worked on it and then moved to another teacher's class is in none
// of the lesson's classes; Review / Edit Setup must still hold what their work
// stands on. The real callable, run on a database in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const require = createRequire(import.meta.url);
const TEACHER = 'teacher@harness.example';
const LESSON = 'lesson-1';
// Every sign-in carries its district (release R2).
const SIGNED_IN = { role: 'teacher', email_verified: true, [DISTRICT_FIELD]: resolveDistrictProfile().id };
const lesson = { title: 'Lines', assignedClassIds: ['c1', 'c2'] };
const classes = { c1: { teacherOfRecord: TEACHER }, c2: { teacherOfRecord: 'co.teacher@harness.example' }, c9: { teacherOfRecord: 'new.teacher@harness.example' } };
let store = {};
let masks = [];
let deleted = [];

const at = (data, segments) => segments.reduce((value, key) => value?.[key], data);
const collection = (name, filters = [], mask = null) => ({
  where: (field, _op, value) => collection(name, [...filters, [field, value]], mask),
  select: (...fields) => collection(name, filters, fields),
  limit: () => collection(name, filters, mask),
  doc: (id) => {
    const ref = {
      id,
      path: `${name}/${id}`,
      set: async () => {},
      delete: async () => { deleted.push(ref.path); },
      get: async () => ({ id, ref, exists: store[name]?.[id] !== undefined, data: () => store[name]?.[id] }),
    };
    return ref;
  },
  get: async () => {
    if (name === 'grades') masks.push(mask);
    const docs = Object.entries(store[name] || {})
      .filter(([, data]) => filters.every(([field, value]) => at(data, String(field).split('.')) === value))
      .map(([id, data]) => ({ id, data: () => data }));
    return { docs, size: docs.length };
  },
});
const db = {
  collection: (name) => collection(name),
  batch: () => ({ delete: (ref) => { deleted.push(ref.path); }, commit: async () => {} }),
};

const Module = require('node:module');
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  const loaded = loadModule.call(this, request, ...rest);
  return request === 'firebase-admin/firestore' ? { ...loaded, getFirestore: () => db } : loaded;
};
const backend = require('../../functions/authoringFunctions.js');
Module._load = loadModule;

const ask = (email, data = { assignmentId: LESSON, everyStudent: true }) => backend.getAssignmentEvidenceSummary.run({
  auth: { uid: `u-${email}`, token: { ...SIGNED_IN, email } }, data,
});
const school = (grades, extra = {}) => { masks = []; deleted = []; store = { assignments: { [LESSON]: lesson }, classes, grades, ...extra }; };
const worked = { gradesByAssignment: { [LESSON]: { 0: { status: 'correct' } } } };

test('a student who moved to another teacher after working on the lesson is found', async () => {
  school({ s1: { classId: 'c1' }, moved: { classId: 'c9', assignedTeacherEmail: 'new.teacher@harness.example', ...worked } });
  assert.deepEqual(await ask(TEACHER), { success: true, assignmentId: LESSON, everyStudent: true, hasStudentWork: true }, 'yes or no, and nobody is named or counted');
  // Only this lesson's entry of each record is read.
  assert.equal(masks.length, 1);
  assert.ok(masks[0].length > 0 && masks[0].every((field) => field.isEqual && String(field.formattedName || field).includes(LESSON)), 'masked to this lesson');
});

test('no work anywhere is a plain no: other lessons\' work and an empty entry do not count', async () => {
  school({ s1: { classId: 'c1', gradesByAssignment: { [LESSON]: {} } }, s2: { classId: 'c9', gradesByAssignment: { other: { 0: {} } } } });
  assert.equal((await ask(TEACHER)).hasStudentWork, false);
});

test('what could not all be read is not called empty', async () => {
  school({}, { testCycleRecords: Object.fromEntries(Array.from({ length: 400 }, (_, index) => [`r${index}`, { assignmentId: LESSON }])) });
  assert.equal((await ask(TEACHER)).hasStudentWork, true);
});

test('a teacher of any one of the lesson\'s classes may ask; another teacher may not', async () => {
  school({ s1: { classId: 'c1' } });
  assert.equal((await ask('co.teacher@harness.example')).hasStudentWork, false);
  // An address is the same address in any letter case, on either side.
  store.classes = { ...classes, c2: { teacherOfRecord: 'Co.Teacher@Harness.example ' } };
  assert.equal((await ask('co.teacher@harness.example')).hasStudentWork, false);
  assert.equal((await ask('CO.Teacher@harness.example')).hasStudentWork, false);
  masks = [];
  await assert.rejects(ask('new.teacher@harness.example'), (error) => error.code === 'permission-denied');
  assert.equal(masks.length, 0, 'refused before a student record is read');
});

const mine = { classes: { ...classes, c2: { teacherOfRecord: TEACHER } } };
const lifecycle = (data) => backend.manageAssignmentLifecycle.run({
  auth: { uid: 'u-teacher', token: { ...SIGNED_IN, email: TEACHER } }, data: { assignmentId: LESSON, ...data },
});

test('the delete dialog is told of a moved student\'s work, and counts each student once', async () => {
  school({ s1: { classId: 'c1' }, moved: { classId: 'c9', ...worked } }, mine);
  const answer = await ask(TEACHER, { assignmentId: LESSON });
  assert.deepEqual([answer.studentsWithWork, answer.canDelete, answer.everyStudent], [1, false, undefined]);
  assert.equal(masks.length, 1, 'one read of the students');
  school({ s1: { classId: 'c1', ...worked }, moved: { classId: 'c9', ...worked } }, mine);
  assert.equal((await ask(TEACHER, { assignmentId: LESSON })).studentsWithWork, 2);
});

test('delete itself is refused for a moved student\'s work, and nothing is deleted', async () => {
  school({ moved: { classId: 'c9', ...worked } }, mine);
  await assert.rejects(lifecycle({ action: 'delete', confirmTitle: 'Lines' }), (error) => (
    error.code === 'failed-precondition' && /^1 student has work on this assignment\. Archive it instead/.test(error.message)
  ));
  assert.deepEqual([deleted, Boolean(store.assignments[LESSON])], [[], true]);
});

test('each kind of work a moved student can have stops the delete', async () => {
  for (const kind of ['gradesByAssignment', 'dolGradesByAssignment', 'classworkGradesByAssignment', 'teacherGradeOverridesByAssignment', 'sectionRecoveryByAssignment', 'warmupChallengeByAssignment']) {
    school({ moved: { classId: 'c9', [kind]: { [LESSON]: { 0: { answer: 'x = 2' } } } } }, mine);
    await assert.rejects(lifecycle({ action: 'delete', confirmTitle: 'Lines' }), { code: 'failed-precondition' }, kind);
    assert.deepEqual(deleted, [], kind);
  }
});

test('a lesson nobody has worked on is still deleted', async () => {
  school({ s1: { classId: 'c1', gradesByAssignment: { other: { 0: {} } } } }, mine);
  assert.equal((await ask(TEACHER, { assignmentId: LESSON })).canDelete, true);
  assert.equal((await lifecycle({ action: 'delete', confirmTitle: 'Lines' })).deleted, true);
  assert.ok(deleted.includes(`assignments/${LESSON}`));
});
