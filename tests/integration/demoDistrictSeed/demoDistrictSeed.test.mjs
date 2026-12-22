// THE DEMO DISTRICT'S SEEDER ON THE EMULATORS (seeder.mjs; docs/plans/2026-12-13-demo-district-design.md).
// Run through `npm run test:demo-district-seed:emulator` (its own Firestore and Auth emulators, a demo- project).
//
// What is held:
//   - it refuses, opening nothing, without both emulator hosts on this machine and a demo- project, and so
//     does this file: it runs the same check before it loads anything else;
//   - the dry run, the default, writes nothing;
//   - --execute without the dry run's fingerprint, or with another, writes nothing;
//   - the roster is the demo school's: one teacher, its classes, its students, each in the right class, every
//     record carrying the demo district, none the current district's;
//   - no student has a credential (no PIN exists anywhere: owner decision 71);
//   - a second run is refused and changes nothing.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { emulatorOnlyProblem } from './emulatorOnly.mjs';

// The check first, before any other module is loaded: a hand run with odd variables refuses here, having
// loaded nothing that could open a connection (functions/index.js, the Admin SDK).
const refused = emulatorOnlyProblem();
if (refused) throw new Error(`${refused} Run through npm run test:demo-district-seed:emulator.`);

const { DISTRICT_FIELD } = await import('../../../functions/shared/districtTenancy.mjs');
const { sharedSettingsPath } = await import('../../../functions/shared/sharedSettingsDocs.mjs');
const { resolveDistrictProfile } = await import('../../../functions/shared/districtProfile.mjs');
const { DEMO_DISTRICT_ID, buildDemoDistrictSeedPlan, demoSchoolFixture } = await import('./seedPlan.mjs');
const { DemoSeedRefused, replayClassWork, seedDemoDistrict, teacherMaySignIn } = await import('./seeder.mjs');

const CURRENT_DISTRICT_ID = resolveDistrictProfile().id;
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
require(path.join(repo, 'functions/index.js')); // initialises the Admin SDK, as the seeder's run does
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();

/** Every document of the collections the seeder could write, by path. */
const COLLECTIONS = ['teacherDirectory', 'classes', 'grades', 'studentCredentials', 'liveChallengeInvites', 'assignments', 'studentWorkspaceDrafts'];
const everything = async () => {
  const found = {};
  for (const name of COLLECTIONS) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(name).get();
    snapshot.docs.forEach((doc) => { found[doc.ref.path] = doc.data(); });
  }
  return found;
};

const EMULATED = { FIRESTORE_EMULATOR_HOST: '127.0.0.1:8213', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9213', GCLOUD_PROJECT: 'demo-district-seed' };

test('it refuses without both emulator hosts on this machine and a demo- project, before opening anything', async () => {
  assert.equal(emulatorOnlyProblem(EMULATED), null);
  const cases = [
    [{ ...EMULATED, FIRESTORE_EMULATOR_HOST: '' }, /FIRESTORE_EMULATOR_HOST is not set/],
    [{ ...EMULATED, FIREBASE_AUTH_EMULATOR_HOST: undefined }, /FIREBASE_AUTH_EMULATOR_HOST is not set/],
    [{ ...EMULATED, FIRESTORE_EMULATOR_HOST: 'firestore.example.net:443' }, /FIRESTORE_EMULATOR_HOST does not name this machine/],
    [{ ...EMULATED, FIREBASE_AUTH_EMULATOR_HOST: '10.0.0.5:9099' }, /FIREBASE_AUTH_EMULATOR_HOST does not name this machine/],
    [{ ...EMULATED, FIREBASE_STORAGE_EMULATOR_HOST: 'storage.example.net:443' }, /FIREBASE_STORAGE_EMULATOR_HOST does not name this machine/],
    [{ ...EMULATED, GCLOUD_PROJECT: 'mathmaster-real' }, /not a demo- project/],
    [{ ...EMULATED, GCLOUD_PROJECT: undefined }, /not a demo- project/],
  ];
  const before = await everything();
  for (const [environment, why] of cases) {
    assert.match(emulatorOnlyProblem(environment), why);
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(seedDemoDistrict({ execute: true, plan: 'x', environment }), (error) => error instanceof DemoSeedRefused && why.test(error.message));
  }
  assert.deepEqual(await everything(), before, 'nothing was written');
});

test('it signs in only as an active teacher of the demo district', () => {
  assert.equal(teacherMaySignIn({ active: true, [DISTRICT_FIELD]: DEMO_DISTRICT_ID }, DEMO_DISTRICT_ID, DISTRICT_FIELD), true);
  assert.equal(teacherMaySignIn({ active: true, [DISTRICT_FIELD]: CURRENT_DISTRICT_ID }, DEMO_DISTRICT_ID, DISTRICT_FIELD), false);
  assert.equal(teacherMaySignIn({ active: true }, DEMO_DISTRICT_ID, DISTRICT_FIELD), false);
  assert.equal(teacherMaySignIn({ active: false, [DISTRICT_FIELD]: DEMO_DISTRICT_ID }, DEMO_DISTRICT_ID, DISTRICT_FIELD), false);
  assert.equal(teacherMaySignIn(undefined, DEMO_DISTRICT_ID, DISTRICT_FIELD), false);
});

test('the dry run is the default and writes nothing; a write needs the dry run\'s own fingerprint', async () => {
  const before = await everything();
  const dry = await seedDemoDistrict();
  assert.equal(dry.executed, false);
  assert.equal(dry.district, DEMO_DISTRICT_ID);
  assert.deepEqual(dry.counts, { teachers: 1, classes: 4, students: 51, assignments: 6 });
  assert.match(dry.fingerprint, /^[0-9a-f]{64}$/);
  assert.equal((await seedDemoDistrict()).fingerprint, dry.fingerprint, 'the same plan, the same fingerprint');
  await assert.rejects(seedDemoDistrict({ execute: true }), /not this plan's fingerprint/);
  await assert.rejects(seedDemoDistrict({ execute: true, plan: '0'.repeat(64) }), /not this plan's fingerprint/);
  await assert.rejects(seedDemoDistrict({ district: CURRENT_DISTRICT_ID, execute: true, plan: (await seedDemoDistrict({ district: CURRENT_DISTRICT_ID })).fingerprint }), /cannot be the current district/);
  assert.deepEqual(await everything(), before, 'nothing was written');
});

test('the roster, the assignments and the class work: the demo school\'s teacher, classes, students, six assignments and the Algebra I class\'s work as the server recorded it, all in the demo district, and no credential', async () => {
  const plan = await buildDemoDistrictSeedPlan();
  const { fingerprint } = await seedDemoDistrict();
  // The legacy step path retired, as production retires it (settings/serverGrading requireStepWork): a step is
  // credited only from its raw work, so the class work below is the server's own verdict on each step.
  const [settingsCollection, settingsId] = sharedSettingsPath('serverGrading');
  await db.collection(settingsCollection).doc(settingsId).set({ requireStepWork: true }, { merge: true });
  const before = await everything();
  const run = await seedDemoDistrict({ execute: true, plan: fingerprint });
  assert.equal(run.executed, true);
  const after = await everything();
  const written = Object.keys(after).filter((key) => !Object.hasOwn(before, key)).sort();

  const teacher = after[`teacherDirectory/${plan.teacher.email}`];
  assert.equal(teacher?.active, true);
  assert.equal(teacher?.[DISTRICT_FIELD], DEMO_DISTRICT_ID);

  for (const entry of plan.classes) {
    const saved = after[`classes/${run.classIds[entry.id]}`];
    assert.ok(saved, `class ${entry.id} was written`);
    assert.deepEqual(
      { name: saved.name, period: saved.period, course: saved.course, courseLevel: saved.courseLevel, teacherOfRecord: saved.teacherOfRecord, status: saved.status, district: saved[DISTRICT_FIELD] },
      { name: entry.name, period: entry.period, course: entry.course, courseLevel: entry.courseLevel, teacherOfRecord: plan.teacher.email, status: 'active', district: DEMO_DISTRICT_ID },
    );
  }
  for (const student of plan.students) {
    const saved = after[`grades/${student.id}`];
    assert.ok(saved, `student ${student.id} was written`);
    assert.deepEqual(
      { firstName: saved.firstName, lastName: saved.lastName, classId: saved.classId, teacher: saved.assignedTeacherEmail, district: saved[DISTRICT_FIELD] },
      { firstName: student.firstName, lastName: student.lastName, classId: run.classIds[student.classId], teacher: plan.teacher.email, district: DEMO_DISTRICT_ID },
    );
  }
  assert.deepEqual(written.filter((key) => key.startsWith('studentCredentials/')), [], 'no student has a credential');
  assert.deepEqual(written.filter((key) => after[key][DISTRICT_FIELD] !== DEMO_DISTRICT_ID), [], 'every record written carries the demo district');
  assert.equal(written.filter((key) => key.startsWith('classes/')).length, 4);
  assert.equal(written.filter((key) => key.startsWith('grades/')).length, 51);

  // Phase 2: the demo school's six assignments, as the teacher wrote them, on the seeded classes.
  for (const entry of plan.assignments) {
    const saved = after[`assignments/${entry.id}`];
    assert.ok(saved, `assignment ${entry.id} was written`);
    assert.equal(saved.title, entry.title);
    assert.deepEqual(saved.assignedClassIds, entry.classIds.map((classId) => run.classIds[classId]));
    assert.equal(JSON.stringify(saved.sections), entry.sections, 'the compiled lesson, unchanged');
    assert.equal(saved[DISTRICT_FIELD], DEMO_DISTRICT_ID);
  }
  assert.equal(written.filter((key) => key.startsWith('assignments/')).length, 6);

  // Phase 3: the Algebra I class's work, sent as the students and recorded by the server, is the demo school's:
  // the same outcome, attempts and step grades (slips kept as rejected steps) the board's own play records.
  const { fixture } = await demoSchoolFixture();
  // Loaded now, as the demo school (the plan loaded them under the demo's address).
  const { DEMO_ASSIGNMENTS } = await import('../../browser/teacherWorkflow/demoSchool.js');
  const { CLASS_WORK } = await import('../../browser/teacherWorkflow/demoSchoolSeed.js');
  const balance = DEMO_ASSIGNMENTS.balance;
  const essentials = (record) => ({
    status: record?.status, totalAttempts: record?.totalAttempts, attemptCount: record?.attemptCount,
    steps: (record?.stepGrades ?? []).map(({ kind, label, earned, possible, accepted }) => ({ kind, label, earned, possible, accepted })),
  });
  let questionsWithWork = 0;
  let draftsExpected = 0;
  for (const student of plan.students) {
    const expected = fixture[`grades/${student.id}`]?.gradesByAssignment?.[balance] ?? {};
    const recorded = after[`grades/${student.id}`]?.gradesByAssignment?.[balance] ?? {};
    assert.deepEqual(Object.keys(recorded).sort(), Object.keys(expected).sort(), `${student.id}: the same questions worked`);
    for (const index of Object.keys(expected)) {
      assert.deepEqual(essentials(recorded[index]), essentials(expected[index]), `${student.id}, question ${index}`);
      questionsWithWork += 1;
    }
    const draftKey = Object.keys(fixture).find((key) => key.startsWith('studentWorkspaceDrafts/') && fixture[key].studentId === student.id && fixture[key].assignmentId === balance);
    if (draftKey) {
      draftsExpected += 1;
      const draft = after[draftKey];
      assert.ok(draft, `${student.id}: the board's draft was saved`);
      assert.equal(draft[DISTRICT_FIELD], DEMO_DISTRICT_ID);
      assert.deepEqual(draft.entries.map(({ key, valueJson }) => ({ key, valueJson })), fixture[draftKey].entries.map(({ key, valueJson }) => ({ key, valueJson })));
    }
  }
  assert.equal(questionsWithWork, CLASS_WORK.reduce((sum, work) => sum + Object.keys(work).length, 0), 'every question of the class work');
  assert.ok(questionsWithWork > 0 && draftsExpected > 0);
  assert.equal(run.receipts.drafts, draftsExpected);
  assert.ok(run.receipts.sent > questionsWithWork, 'each step and each submit was sent on its own');

  // The live rules were in force for those writes: the same client, signed in as a student, is refused.
  const { deleteApp, initializeApp } = await import('firebase/app');
  const { connectFirestoreEmulator, doc, getFirestore, setDoc, terminate } = await import('firebase/firestore');
  const app = initializeApp({ projectId: process.env.GCLOUD_PROJECT, apiKey: 'emulator-only' }, 'demo-district-seed-student');
  const client = getFirestore(app);
  const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
  connectFirestoreEmulator(client, host, Number(port), { mockUserToken: { sub: 'a-student', role: 'student', studentId: plan.students[0].id, [DISTRICT_FIELD]: DEMO_DISTRICT_ID } });
  try {
    await assert.rejects(setDoc(doc(client, 'assignments', 'a-student-made-this'), { title: 'x', [DISTRICT_FIELD]: DEMO_DISTRICT_ID }), /permission/i);
  } finally {
    await terminate(client).catch(() => {});
    await deleteApp(app).catch(() => {});
  }
  assert.equal(JSON.stringify(after).includes(`"${DISTRICT_FIELD}":"${CURRENT_DISTRICT_ID}"`), false, 'nothing carries the current district');
  // Four words the lessons say have "pin" in them (grouping, dropping, skipping, stopping): only those are set aside.
  const searched = JSON.stringify(Object.fromEntries(written.map((key) => [key, after[key]]))).replace(/\b(grouping|dropping|skipping|stopping)\b/gi, '');
  assert.doesNotMatch(searched, /pin|passcode|hash|salt/i, 'no PIN, passcode or hash anywhere');

  // A second run is refused and changes nothing.
  await assert.rejects(seedDemoDistrict({ execute: true, plan: fingerprint }), /Already seeded/);
  assert.deepEqual(await everything(), after);
});

test('the class work stops at the first submission the server does not accept, and sends nothing after it', async () => {
  const { fixture } = await demoSchoolFixture();
  const sent = [];
  const call = async (name, studentId, data) => {
    sent.push({ name, studentId, kind: data.submissions[0].kind });
    return { receipts: [{ actionId: data.submissions[0].actionId, disposition: sent.length === 3 ? 'needs-review' : 'accepted', reason: 'held for the test' }] };
  };
  await assert.rejects(replayClassWork({ fixture, district: DEMO_DISTRICT_ID, environment: process.env, call, classIds: {} }), /did not accept a demo student's ordinarySubmission \(question 0: needs-review, held for the test\)/);
  assert.equal(sent.length, 3, 'nothing after the refused one');
  // The warm-up's two steps, then its submit: each on its own, in the order the student's page sends them.
  assert.deepEqual(sent.map(({ name, kind }) => `${name}:${kind}`), ['ingestStudentSubmissions:stepSubmission', 'ingestStudentSubmissions:stepSubmission', 'ingestStudentSubmissions:ordinarySubmission']);
});
