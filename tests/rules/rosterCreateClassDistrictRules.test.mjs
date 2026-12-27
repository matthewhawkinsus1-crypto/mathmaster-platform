import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, setLogLevel } from 'firebase/firestore';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';

// A TEACHER'S NEW ROSTER ROW NAMES ONLY THEIR OWN CLASS, IN THEIR OWN DISTRICT
// (the lead's ruling, option (a), on audit four's finding, 2026-12-20; cut in
// the draft as its own patch, and firestore.rules since the promotion).
//
// The gap: the grades create rule did not look at `classId`, so a district A
// teacher could create a roster row placing a student in district B's class,
// whatever district the row itself said. With the district switch on, rosterCreateClassIsCallersOwn() now asks that a teacher's new row
// carrying a `classId` name a class that exists, whose teacher of record is
// the caller's verified address, and whose own `district` is the caller's
// district claim. Proven here, by the database:
//
//   - with the switch on: another district's class refused (the row's
//     district absent, the caller's, or the other); another teacher's class in
//     the caller's district refused; the caller's own class in another
//     district, or in none, refused; a class that does not exist refused, and
//     a classId that is not a usable id; the caller's own class allowed;
//   - a row with NO classId: decided as before. That case is not decided by
//     this change; it needs the owner's ruling;
//   - the student's own create is unchanged: it may never carry a classId;
//   - with the switch absent or off, every one of these creates is decided
//     exactly as firestore.rules decided it before the promotion (nothing is
//     read): all allowed, measured on the draft patch's own commit and pinned
//     in TEACHER_CREATES as `off`.
//
// Synthetic identities only. Each switch state gets its own projectId: rules
// suites run in parallel against one emulator.

const PROJECT = 'mathmaster-roster-create-class-district';
const A = 'district-a';
const B = 'district-b';
const T_A = 'teacher.a@example.test';
const T_A2 = 'teacher.a2@example.test';
const T_B = 'teacher.b@example.test';

const CASES = [
  { name: 'switch absent', file: 'firestore.rules', flag: undefined },
  { name: 'switch off', file: 'firestore.rules', flag: false },
  { name: 'switch on', file: 'firestore.rules', flag: true },
];

const CLASSES = {
  'class-a': { name: 'Algebra I', period: '1', teacherOfRecord: T_A, [DISTRICT_FIELD]: A },
  'class-a2': { name: 'Geometry', period: '2', teacherOfRecord: T_A2, [DISTRICT_FIELD]: A },
  'class-b': { name: 'Algebra I', period: '1', teacherOfRecord: T_B, [DISTRICT_FIELD]: B },
  // The caller's own address as teacher of record, but in another district, or in none: the district half alone.
  'class-a-teacher-in-b': { name: 'Algebra II', period: '3', teacherOfRecord: T_A, [DISTRICT_FIELD]: B },
  'class-a-unstamped': { name: 'Algebra II', period: '4', teacherOfRecord: T_A },
};

// A roster row as a browser could create one (the isolation matrix's shape).
const row = ({ classId, district, teacherEmail = T_A }) => ({
  status: 'active',
  ...(classId === undefined ? {} : { classId }),
  classPeriod: '1',
  assignedTeacherEmail: teacherEmail,
  profile: { accommodations: [], modifications: [] },
  gradesByAssignment: {},
  assignmentActivity: {},
  ...(district === undefined ? {} : { [DISTRICT_FIELD]: district }),
});

let envs = [];

before(async () => {
  setLogLevel('silent');
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
  for (const [index, rulesCase] of CASES.entries()) {
    // eslint-disable-next-line no-await-in-loop
    const env = await initializeTestEnvironment({
      projectId: `${PROJECT}-${index}`,
      firestore: { rules: await readFile(new URL(`../../${rulesCase.file}`, import.meta.url), 'utf8'), host, port: Number(port) },
    });
    envs.push({ ...rulesCase, env });
  }
});

after(async () => { await Promise.all(envs.map(({ env }) => env.cleanup())); envs = []; });

const reset = async ({ env, flag }) => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    if (flag !== undefined) await setDoc(doc(db, 'platformFlags/districtTenancy'), { enforced: flag });
    for (const [id, data] of Object.entries(CLASSES)) {
      // eslint-disable-next-line no-await-in-loop
      await setDoc(doc(db, `classes/${id}`), data);
    }
  });
};

// District A's teacher, with the district claim the server gives once districts are kept apart.
const teacherA = (env) => env.authenticatedContext('uid-ta', { role: 'teacher', email: T_A, [DISTRICT_FIELD]: A }).firestore();
const student = (env, studentId) => env.authenticatedContext(`uid-${studentId}`, { role: 'student', studentId, [DISTRICT_FIELD]: A }).firestore();

const outcome = async (write) => {
  try {
    await write;
    return 'allowed';
  } catch (error) {
    if (error?.code === 'permission-denied') return 'refused';
    throw error;
  }
};

const switchOn = () => envs.find(({ flag }) => flag === true);

// Every teacher create this file asks about, with what the rules decide with the switch on, and with it absent or
// off (`off`: what firestore.rules decided before the promotion, every one allowed).
const TEACHER_CREATES = [
  { what: 'district B\'s class, the row naming no district', data: { classId: 'class-b' }, on: 'refused', off: 'allowed' },
  { what: 'district B\'s class, the row naming district A', data: { classId: 'class-b', district: A }, on: 'refused', off: 'allowed' },
  { what: 'district B\'s class, the row naming district B', data: { classId: 'class-b', district: B }, on: 'refused', off: 'allowed' },
  { what: 'district B\'s class, the row naming district B\'s teacher', data: { classId: 'class-b', district: A, teacherEmail: T_B }, on: 'refused', off: 'allowed' },
  { what: 'another district A teacher\'s class', data: { classId: 'class-a2', district: A }, on: 'refused', off: 'allowed' },
  { what: 'another district A teacher\'s class, naming that teacher', data: { classId: 'class-a2', district: A, teacherEmail: T_A2 }, on: 'refused', off: 'allowed' },
  { what: 'their own address\'s class in district B', data: { classId: 'class-a-teacher-in-b', district: A }, on: 'refused', off: 'allowed' },
  { what: 'their own address\'s class with no district', data: { classId: 'class-a-unstamped', district: A }, on: 'refused', off: 'allowed' },
  { what: 'a class that does not exist', data: { classId: 'class-missing', district: A }, on: 'refused', off: 'allowed' },
  { what: 'an empty classId', data: { classId: '', district: A }, on: 'refused', off: 'allowed' },
  { what: 'a classId that is not a string', data: { classId: 42, district: A }, on: 'refused', off: 'allowed' },
  { what: 'their own class in district A', data: { classId: 'class-a', district: A }, on: 'allowed', off: 'allowed' },
];

test('switch on: a district A teacher\'s new row naming district B\'s class is refused, whatever district the row names', async () => {
  const rules = switchOn();
  await reset(rules);
  for (const district of [undefined, A, B]) {
    const id = `grades/NEW_B_${district ?? 'none'}`;
    // eslint-disable-next-line no-await-in-loop
    await assertFails(setDoc(doc(teacherA(rules.env), id), row({ classId: 'class-b', district })), `row district ${district ?? 'absent'}`);
  }
});

test('switch on: a row naming another district A teacher\'s class is refused', async () => {
  const rules = switchOn();
  await reset(rules);
  await assertFails(setDoc(doc(teacherA(rules.env), 'grades/NEW_A2'), row({ classId: 'class-a2', district: A })));
  await assertFails(setDoc(doc(teacherA(rules.env), 'grades/NEW_A2_NAMED'), row({ classId: 'class-a2', district: A, teacherEmail: T_A2 })));
});

test('switch on: a row naming the teacher\'s own class in district A is allowed', async () => {
  const rules = switchOn();
  await reset(rules);
  await assertSucceeds(setDoc(doc(teacherA(rules.env), 'grades/NEW_OWN'), row({ classId: 'class-a', district: A })));
});

test('switch on: a row naming a class that does not exist, or no usable class id, is refused', async () => {
  const rules = switchOn();
  await reset(rules);
  await assertFails(setDoc(doc(teacherA(rules.env), 'grades/NEW_MISSING'), row({ classId: 'class-missing', district: A })));
  await assertFails(setDoc(doc(teacherA(rules.env), 'grades/NEW_EMPTY'), row({ classId: '', district: A })));
  await assertFails(setDoc(doc(teacherA(rules.env), 'grades/NEW_NUMBER'), row({ classId: 42, district: A })));
});

test('switch on: the teacher\'s own address on a class in another district, or in none, is refused', async () => {
  const rules = switchOn();
  await reset(rules);
  await assertFails(setDoc(doc(teacherA(rules.env), 'grades/NEW_OWN_IN_B'), row({ classId: 'class-a-teacher-in-b', district: A })));
  await assertFails(setDoc(doc(teacherA(rules.env), 'grades/NEW_OWN_UNSTAMPED'), row({ classId: 'class-a-unstamped', district: A })));
});

test('UNDECIDED, pending the owner\'s ruling: a teacher\'s new row with no classId is decided as before this change (allowed)', async () => {
  // Not decided by this change (the lead, 2026-12-20). This records what the rules do today, so the day the owner
  // rules, the change is seen here; it is not a ruling that such rows should be allowed.
  for (const rules of envs) {
    // eslint-disable-next-line no-await-in-loop
    await reset(rules);
    const district = rules.flag === true ? A : undefined;
    // eslint-disable-next-line no-await-in-loop
    await assertSucceeds(setDoc(doc(teacherA(rules.env), 'grades/NEW_NO_CLASS'), row({ district })), `${rules.name}: no classId`);
    // eslint-disable-next-line no-await-in-loop
    await assertSucceeds(setDoc(doc(teacherA(rules.env), 'grades/NEW_NULL_CLASS'), row({ classId: null, district })), `${rules.name}: classId null`);
  }
});

test('the student\'s own create is unchanged: never with a classId; without one, the switch absent or off allows it, the switch on refuses it', async () => {
  // studentCreateFields() lists no classId and no district, so with the switch on (which asks a create to carry the
  // caller's district) a student's own create is refused whatever it carries, as it was before this change.
  const bare = { status: 'active', profile: {}, gradesByAssignment: {}, assignmentActivity: {} };
  for (const rules of envs) {
    // eslint-disable-next-line no-await-in-loop
    await reset(rules);
    const withoutClass = rules.flag === true ? assertFails : assertSucceeds;
    // eslint-disable-next-line no-await-in-loop
    await withoutClass(setDoc(doc(student(rules.env, 'S_BARE'), 'grades/S_BARE'), bare), `${rules.name}: bare`);
    // eslint-disable-next-line no-await-in-loop
    await assertFails(setDoc(doc(student(rules.env, 'S_OWN'), 'grades/S_OWN'), { ...bare, classId: 'class-a' }), `${rules.name}: own district's class`);
    // eslint-disable-next-line no-await-in-loop
    await assertFails(setDoc(doc(student(rules.env, 'S_OTHER'), 'grades/S_OTHER'), { ...bare, classId: 'class-b' }), `${rules.name}: another district's class`);
    // eslint-disable-next-line no-await-in-loop
    await assertFails(setDoc(doc(student(rules.env, 'S_DISTRICT'), 'grades/S_DISTRICT'), { ...bare, [DISTRICT_FIELD]: A }), `${rules.name}: carrying a district`);
  }
});

test('every teacher create here: the switch on decides as listed; the switch absent or off decides exactly as firestore.rules did before the promotion', async () => {
  const decided = {};
  for (const rules of envs) {
    // eslint-disable-next-line no-await-in-loop
    await reset(rules);
    decided[rules.name] = [];
    for (const [index, { what, data }] of TEACHER_CREATES.entries()) {
      // eslint-disable-next-line no-await-in-loop
      decided[rules.name].push(`${what}: ${await outcome(setDoc(doc(teacherA(rules.env), `grades/NEW_${index}`), row(data)))}`);
    }
  }
  assert.deepEqual(decided['switch on'], TEACHER_CREATES.map(({ what, on }) => `${what}: ${on}`));
  assert.deepEqual(decided['switch absent'], TEACHER_CREATES.map(({ what, off }) => `${what}: ${off}`));
  assert.deepEqual(decided['switch off'], TEACHER_CREATES.map(({ what, off }) => `${what}: ${off}`));
});
