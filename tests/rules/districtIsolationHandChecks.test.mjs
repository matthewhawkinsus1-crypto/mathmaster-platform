import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  assertFails, assertSucceeds, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, setLogLevel, updateDoc, where,
} from 'firebase/firestore';

import { parseTable } from './helpers/districtIsolationMatrix.mjs';

// THE ISOLATION MATRIX, CHECKED A SECOND WAY, through the real Security Rules
// in the Firestore emulator (`npm run test:rules`).
//
// The matrix (districtIsolationMatrix.test.mjs) is generated: its records, its
// queries and its people come from helpers/districtIsolationMatrix.mjs and
// helpers/districtIsolationSeeds.mjs, so a mistake there (a record seeded at
// the wrong path, a stamp left off, a query that asks for the wrong thing, a
// district A person who is not who they should be) would be measured, written
// into the table and then faithfully held. These cases do not use the
// generator, its seeds or its runner. They are written by hand, from the
// rules, for five collections of five different kinds:
//
//   walkthroughSessions  a teacher's own record (tied to their sign-in id)
//   presence             a student's own record, whose rule lists its keys
//                        (`district` only as the caller's own)
//   grades/scratchpads   a record under a student's roster row
//   assignments          open to every teacher by role
//   teamsSyncLedger      server only
//
// and each case says what today's rules decide, for a district A person, for
// the same sign-in in district B and (the last test) for a different person
// of district B, and then that the generated table says the same. If the two disagree, one of them is wrong: find out which.
//
// Synthetic identities only. Own projectId: rules suites run in parallel
// against one emulator.

const PROJECT = 'mathmaster-district-isolation-hand-checks';
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8181').split(':');
const TEACHER = 'teacher.a@example.test';
const ADMIN = 'district.admin@example.test';
const ROOT = 'root.admin@example.test';

let env;
let table;

const signIn = (who, district) => {
  if (who === 'signedOut') return env.unauthenticatedContext().firestore();
  const claims = {
    student: { role: 'student', studentId: 'S_A' },
    teacher: { role: 'teacher', email: TEACHER },
    administrator: { role: 'teacher', admin: true, districtAdmin: true, email: ADMIN },
    rootAdministrator: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT },
  }[who];
  const uid = { student: 'uid-student', teacher: 'uid-teacher', administrator: 'uid-admin', rootAdministrator: 'uid-root' }[who];
  return env.authenticatedContext(uid, { ...claims, district: district === 'districtA' ? 'district-a' : 'district-b' }).firestore();
};

// A different person of district B: their own sign-in, district-b on the token.
const signInOther = (who) => {
  const claims = {
    student: { role: 'student', studentId: 'S_B' },
    teacher: { role: 'teacher', email: 'teacher.b@example.test' },
    administrator: { role: 'teacher', admin: true, districtAdmin: true, email: 'district.admin.b@example.test' },
  }[who];
  return env.authenticatedContext(`uid-${who}-other`, { ...claims, district: 'district-b' }).firestore();
};

const asServer = (work) => env.withSecurityRulesDisabled((context) => work(context.firestore()));

const seedWorld = () => asServer(async (db) => {
  await setDoc(doc(db, 'grades/S_A'), {
    status: 'active', classId: 'class-a', classPeriod: '1', assignedTeacherEmail: TEACHER, district: 'district-a',
  });
  await setDoc(doc(db, 'walkthroughSessions/walk-a'), {
    sessionId: 'walk-a', ownerUid: 'uid-teacher', teacherEmail: TEACHER, classId: 'class-a', assignmentId: 'asg-a', step: 1, district: 'district-a',
  });
  await setDoc(doc(db, 'presence/S_A'), { studentId: 'S_A', assignmentId: 'asg-a', updatedAt: 1, district: 'district-a' });
  await setDoc(doc(db, 'grades/S_A/scratchpads/asg-a'), { studentId: 'S_A', authorizedTeacherEmails: [TEACHER], strokes: [] });
  await setDoc(doc(db, 'assignments/asg-a'), { title: 'Fractions', teacherEmail: TEACHER, assignedClassIds: ['class-a'], district: 'district-a' });
  await setDoc(doc(db, 'teamsSyncLedger/record-a'), { studentId: 'S_A', teacherEmail: TEACHER, district: 'district-a' });
});

const outcome = async (request) => {
  try {
    await assertSucceeds(request);
    return 'allowed';
  } catch {
    await assertFails(request).catch((error) => { throw new Error(`neither allowed nor refused: ${error.message}`); });
    return 'refused';
  }
};

// A district administrator (slice R of docs/plans/2026-12-17-district-admin-build-plan.md) is let in where today's
// administrator is, on the records of their own district only, whatever the switch says: the same sign-in carrying
// district B is refused on district A's records.
const OWN_DISTRICT_ONLY = Object.freeze({ districtA: 'allowed', districtB: 'refused' });

// Each request runs on a freshly seeded world, so a write that went through
// does not change what the next one meets.
// `wanted` is one outcome for both districts, or { districtA, districtB } where the district on the sign-in decides.
const check = async (path, op, who, wantedFor, request) => {
  for (const district of ['districtA', 'districtB']) {
    const wanted = typeof wantedFor === 'string' ? wantedFor : wantedFor[district];
    await seedWorld();
    const got = await outcome(request(signIn(who, district)));
    assert.equal(got, wanted, `${path} ${op} by a ${who} of ${district}: by hand the rules say ${got}, this case expects ${wanted}`);
    assert.equal(table.collections[path][op][who][district], wanted, `${path} ${op} by a ${who} of ${district}: the generated table says ${table.collections[path][op][who][district]}, the hand-written case ${wanted}`);
  }
};

const checkOther = async (path, op, who, wanted, request) => {
  await seedWorld();
  const got = await outcome(request(signInOther(who)));
  assert.equal(got, wanted, `${path} ${op} by a different ${who} of district B: by hand the rules say ${got}, this case expects ${wanted}`);
  assert.equal(table.collections[path][op][who].districtBOther, wanted, `${path} ${op} by a different ${who} of district B: the generated table says ${table.collections[path][op][who].districtBOther}, the hand-written case ${wanted}`);
};

before(async () => {
  setLogLevel('silent');
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: { rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'), host: HOST, port: Number(PORT) },
  });
  await env.clearFirestore();
  table = parseTable(await readFile(new URL('./districtIsolationMatrix.expected.json', import.meta.url), 'utf8'));
});

after(async () => { await env?.cleanup(); });

test('walkthroughSessions: the teacher who owns it and the root administrator, whatever district the sign-in says', async () => {
  const at = (db) => doc(db, 'walkthroughSessions/walk-a');
  await check('walkthroughSessions', 'get', 'teacher', 'allowed', (db) => getDoc(at(db)));
  await check('walkthroughSessions', 'get', 'administrator', OWN_DISTRICT_ONLY, (db) => getDoc(at(db)));
  await check('walkthroughSessions', 'get', 'student', 'refused', (db) => getDoc(at(db)));
  await check('walkthroughSessions', 'list', 'teacher', 'allowed', (db) => getDocs(query(collection(db, 'walkthroughSessions'), where('ownerUid', '==', 'uid-teacher'))));
  await check('walkthroughSessions', 'update', 'teacher', 'allowed', (db) => updateDoc(at(db), { step: 2 }));
  await check('walkthroughSessions', 'update', 'administrator', OWN_DISTRICT_ONLY, (db) => updateDoc(at(db), { step: 2 }));
  await check('walkthroughSessions', 'delete', 'rootAdministrator', 'allowed', (db) => deleteDoc(at(db)));
  await check('walkthroughSessions', 'delete', 'signedOut', 'refused', (db) => deleteDoc(at(db)));
  // A create carrying `district` is accepted only as the caller's own claim (browserDistrictKeyAllowed, 2026-12-13):
  // the owner's own create, carrying district-a, is accepted from district-a and refused from the same sign-in in district-b.
  const ownCreate = async (district) => {
    await seedWorld();
    await asServer((server) => deleteDoc(doc(server, 'walkthroughSessions/walk-a')));
    return outcome(setDoc(at(signIn('teacher', district)), { sessionId: 'walk-a', ownerUid: 'uid-teacher', teacherEmail: TEACHER, classId: 'class-a', assignmentId: 'asg-a', step: 1, district: 'district-a' }));
  };
  assert.equal(await ownCreate('districtA'), 'allowed');
  assert.equal(await ownCreate('districtB'), 'refused');
  assert.equal(table.collections.walkthroughSessions.create.teacher.districtA, 'allowed');
  assert.equal(table.collections.walkthroughSessions.create.teacher.districtB, 'refused');
});

test('presence: the student\'s teacher reads it; the student\'s own save of a stamped record needs the record\'s district on the sign-in', async () => {
  const at = (db) => doc(db, 'presence/S_A');
  await check('presence', 'get', 'teacher', 'allowed', (db) => getDoc(at(db)));
  await check('presence', 'get', 'student', 'refused', (db) => getDoc(at(db)));
  await check('presence', 'get', 'administrator', OWN_DISTRICT_ONLY, (db) => getDoc(at(db)));
  await check('presence', 'delete', 'student', 'allowed', (db) => deleteDoc(at(db)));
  await check('presence', 'delete', 'teacher', 'refused', (db) => deleteDoc(at(db)));
  // The rule lists exactly the keys a heartbeat may have; `district` is one of them only as the caller's own.
  await seedWorld();
  await assertSucceeds(updateDoc(at(signIn('student', 'districtA')), { questionIndex: 1 }));
  await seedWorld();
  await assertFails(updateDoc(at(signIn('student', 'districtB')), { questionIndex: 1 }));
  assert.equal(table.collections.presence.update.student.districtA, 'allowed');
  assert.equal(table.collections.presence.update.student.districtB, 'refused');
  // A sign-in with no district claim, as every sign-in is today, saves the record as it is sent whole today, without the field.
  await seedWorld();
  const today = env.authenticatedContext('uid-student', { role: 'student', studentId: 'S_A' }).firestore();
  await assertFails(updateDoc(at(today), { questionIndex: 1 }));
  await assertSucceeds(setDoc(at(today), { studentId: 'S_A', assignmentId: 'asg-a', updatedAt: 2 }));
});

test('grades/scratchpads: the student and their teacher, under the student\'s roster row', async () => {
  const at = (db) => doc(db, 'grades/S_A/scratchpads/asg-a');
  await check('grades/scratchpads', 'get', 'student', 'allowed', (db) => getDoc(at(db)));
  await check('grades/scratchpads', 'get', 'teacher', 'allowed', (db) => getDoc(at(db)));
  await check('grades/scratchpads', 'get', 'administrator', OWN_DISTRICT_ONLY, (db) => getDoc(at(db)));
  await check('grades/scratchpads', 'update', 'student', 'allowed', (db) => updateDoc(at(db), { strokes: [{ x: 1 }] }));
  await check('grades/scratchpads', 'delete', 'teacher', 'allowed', (db) => deleteDoc(at(db)));
  await check('grades/scratchpads', 'delete', 'student', 'refused', (db) => deleteDoc(at(db)));
  // The teacher's create is refused: the rule reads the stored record's teacher list, and there is none yet.
  await check('grades/scratchpads', 'create', 'teacher', 'refused', async (db) => {
    await asServer((server) => deleteDoc(doc(server, 'grades/S_A/scratchpads/asg-a')));
    return setDoc(at(db), { studentId: 'S_A', authorizedTeacherEmails: [TEACHER], strokes: [] });
  });
});

test('assignments: every signed-in person reads it, every teacher writes it, only the root administrator deletes it', async () => {
  const at = (db) => doc(db, 'assignments/asg-a');
  await check('assignments', 'get', 'student', 'allowed', (db) => getDoc(at(db)));
  await check('assignments', 'get', 'signedOut', 'refused', (db) => getDoc(at(db)));
  await check('assignments', 'list', 'student', 'allowed', (db) => getDocs(query(collection(db, 'assignments'), where('assignedClassIds', 'array-contains', 'class-a'))));
  await check('assignments', 'update', 'administrator', 'allowed', (db) => updateDoc(at(db), { title: 'Fractions, edited' }));
  await check('assignments', 'update', 'student', 'refused', (db) => updateDoc(at(db), { title: 'Fractions, edited' }));
  await check('assignments', 'delete', 'teacher', 'refused', (db) => deleteDoc(at(db)));
  await check('assignments', 'delete', 'rootAdministrator', 'allowed', (db) => deleteDoc(at(db)));
});

test('teamsSyncLedger: nobody, from any district', async () => {
  const at = (db) => doc(db, 'teamsSyncLedger/record-a');
  for (const who of ['student', 'teacher', 'administrator', 'rootAdministrator', 'signedOut']) {
    await check('teamsSyncLedger', 'get', who, 'refused', (db) => getDoc(at(db)));
    await check('teamsSyncLedger', 'list', who, 'refused', (db) => getDocs(collection(db, 'teamsSyncLedger')));
    await check('teamsSyncLedger', 'update', who, 'refused', (db) => updateDoc(at(db), { forged: true }));
    await check('teamsSyncLedger', 'delete', who, 'refused', (db) => deleteDoc(at(db)));
    await check('teamsSyncLedger', 'create', who, 'refused', (db) => setDoc(doc(db, 'teamsSyncLedger/record-new'), { forged: true, createdAt: serverTimestamp() }));
  }
});

test('a different person of district B: refused where the record is tied to its owner, allowed where a rule opens it to a whole role', async () => {
  await checkOther('walkthroughSessions', 'get', 'teacher', 'refused', (db) => getDoc(doc(db, 'walkthroughSessions/walk-a')));
  await checkOther('walkthroughSessions', 'update', 'teacher', 'refused', (db) => updateDoc(doc(db, 'walkthroughSessions/walk-a'), { step: 2 }));
  await checkOther('presence', 'get', 'teacher', 'refused', (db) => getDoc(doc(db, 'presence/S_A')));
  await checkOther('presence', 'delete', 'student', 'refused', (db) => deleteDoc(doc(db, 'presence/S_A')));
  await checkOther('grades/scratchpads', 'get', 'student', 'refused', (db) => getDoc(doc(db, 'grades/S_A/scratchpads/asg-a')));
  await checkOther('grades/scratchpads', 'update', 'teacher', 'refused', (db) => updateDoc(doc(db, 'grades/S_A/scratchpads/asg-a'), { strokes: [{ x: 1 }] }));
  // Open to every signed-in person and every teacher, whoever and wherever they are.
  await checkOther('assignments', 'get', 'student', 'allowed', (db) => getDoc(doc(db, 'assignments/asg-a')));
  await checkOther('assignments', 'update', 'teacher', 'allowed', (db) => updateDoc(doc(db, 'assignments/asg-a'), { title: 'Fractions, edited' }));
  await checkOther('assignments', 'delete', 'administrator', 'refused', (db) => deleteDoc(doc(db, 'assignments/asg-a')));
  await checkOther('teamsSyncLedger', 'get', 'teacher', 'refused', (db) => getDoc(doc(db, 'teamsSyncLedger/record-a')));
});
