// THE DEMO DISTRICT'S SEEDER, IN THE EMULATOR HARNESS ONLY (docs/plans/2026-12-13-demo-district-design.md,
// section 1; the lead's option (B) of 2026-12-14: it lives here, run only by its emulator suite,
// demoDistrictSeed.test.mjs, and is not an operator script. Promoting it to scripts/ is a later, audited step).
//
// It NEVER touches a real project. seedDemoDistrict refuses, before it loads any of the server's code or
// opens anything, unless:
//   - FIRESTORE_EMULATOR_HOST and FIREBASE_AUTH_EMULATOR_HOST are both set, each to this machine;
//   - the project (GCLOUD_PROJECT, which firebase emulators:exec sets) is a demo- project, which exists only
//     in the emulators.
// A dry run refuses the same way.
//
// THE DRY RUN IS THE DEFAULT: it returns the plan's counts and fingerprint and writes nothing. To write, the
// caller passes execute: true AND the dry run's fingerprint as `plan`, so what is written is what was planned.
//
// What it writes:
//   PHASE 1, THE ROSTER, through the server's own creation functions:
//   - the demo teacher's access (setTeacherAccess);
//   - the demo school's classes, with that teacher (saveClass);
//   - the demo school's students, each in their class (createStudentAccount).
//   PHASE 2, THE ASSIGNMENTS, as the teacher: the demo school's four assignments, compiled by the chain a
//   teacher's publish runs (seedPlan.mjs), written by the teacher signed in for the demo district through the
//   browser's own Firestore client, so the live rules (firestore.rules, which the seeder loads into the emulator first) decide each write.
//   Each carries the demo district, as a browser that carries the district writes it, and the server's ids of
//   its classes. No Admin SDK write. It will not sign in as a teacher whose record is not the demo district's.
//   (The documents are the demo school's, dated from the moment of the run; they are not built by the app's
//   own publish action, which needs the page.)
// Phase 1's callables are real, run in this process, as the platform's administrator signed in for the demo
// district (decision 40: the administrator works in the district on its own sign-in), with
// requestDistrictFromAccount and stampNewWrites standing in as on, so every record carries the demo
// district. The demo district is known to the server for the run only (standInDistrictProfilesForTest).
//
// No student gets a credential, and no PIN is written, returned or kept anywhere (owner decision 71). A
// student chooses their own PIN at first sign-in.
//
// It refuses, before writing anything, if the demo teacher already has a class, any planned student
// already has a record, or any planned assignment exists, in any district. Its receipt is the counts and the fingerprint; it names nobody.

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEMO_DISTRICT_ID, DEMO_DISTRICT_PROFILE, buildDemoDistrictSeedPlan, demoDistrictSeedCounts, demoDistrictSeedFingerprint, demoSchoolFixture,
} from './seedPlan.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

/** The emulator variables, each of which, when set, must name this machine. */
const EMULATOR_VARIABLES = ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST', 'FIREBASE_STORAGE_EMULATOR_HOST', 'STORAGE_EMULATOR_HOST', 'FIREBASE_DATABASE_EMULATOR_HOST', 'PUBSUB_EMULATOR_HOST'];
const LOOPBACK = /^(?:localhost|127(?:\.\d{1,3}){3}|\[::1\]|::1)(?::\d{1,5})?$/i;
const onThisMachine = (value) => LOOPBACK.test(String(value).replace(/^https?:\/\//i, '').replace(/\/+$/, ''));

/** Why the seeder may not run against this environment, or null. */
export const emulatorOnlyProblem = (environment = process.env) => {
  for (const variable of ['FIRESTORE_EMULATOR_HOST', 'FIREBASE_AUTH_EMULATOR_HOST']) {
    if (!environment[variable]) return `${variable} is not set. The demo district's seeder runs on the emulators only. Refused: nothing was opened.`;
  }
  for (const variable of EMULATOR_VARIABLES.filter((name) => environment[name])) {
    if (!onThisMachine(environment[variable])) return `${variable} does not name this machine. Refused: nothing was opened.`;
  }
  if (!String(environment.GCLOUD_PROJECT || '').startsWith('demo-')) {
    return 'The project (GCLOUD_PROJECT) is not a demo- project, which exists only in the emulators. Refused: nothing was opened.';
  }
  return null;
};

/** A fixture value as the browser's client writes it: a stand-in Timestamp becomes a Date. */
const plainForFirestore = (value) => {
  if (value && typeof value.toMillis === 'function') return new Date(value.toMillis());
  if (value instanceof Date || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(plainForFirestore);
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined).map(([key, entry]) => [key, plainForFirestore(entry)]));
};

/** The demo teacher, signed in for the demo district, on the browser's own Firestore client and the emulator. */
const signInAsTeacher = async ({ email, district, environment }) => {
  const { DISTRICT_FIELD } = await import('../../../functions/shared/districtTenancy.mjs');
  const { deleteApp, initializeApp } = await import('firebase/app');
  const { connectFirestoreEmulator, doc, getFirestore, setDoc, terminate } = await import('firebase/firestore');
  const app = initializeApp({ projectId: environment.GCLOUD_PROJECT, apiKey: 'emulator-only' }, `demo-district-seeder-${Date.now()}`);
  const db = getFirestore(app);
  const [host, port] = String(environment.FIRESTORE_EMULATOR_HOST).split(':');
  connectFirestoreEmulator(db, host, Number(port), {
    mockUserToken: { sub: 'demo-district-seeder-teacher', user_id: 'demo-district-seeder-teacher', email, email_verified: true, role: 'teacher', [DISTRICT_FIELD]: district },
  });
  return {
    db, doc, setDoc,
    close: async () => { await terminate(db).catch(() => {}); await deleteApp(app).catch(() => {}); },
  };
};

/**
 * The live rules (firestore.rules), loaded into this emulator, so they decide phase 2's writes. Only to the
 * emulator, on this machine (emulatorOnlyProblem has passed).
 */
const loadLiveRules = async (environment) => {
  const content = fs.readFileSync(path.join(repo, 'firestore.rules'), 'utf8');
  const response = await fetch(`http://${environment.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${environment.GCLOUD_PROJECT}:securityRules`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content }] } }),
  });
  if (!response.ok) throw new Error(`The emulator did not take the live rules (${response.status}); no assignment was written.`);
};

/** Whether the seeder may sign in as the teacher of this record: an active teacher of the demo district. */
export const teacherMaySignIn = (record, district, districtField) => record?.active === true && record?.[districtField] === district;

export class DemoSeedRefused extends Error {
  constructor(message) {
    super(message);
    this.name = 'DemoSeedRefused';
  }
}

/**
 * Plan, and with execute and the plan's fingerprint, write the demo district's roster.
 * Returns { district, counts, fingerprint, executed }, and when executed the server's class ids by plan id.
 */
export const seedDemoDistrict = async ({ district = DEMO_DISTRICT_ID, execute = false, plan: typedPlan = null, environment = process.env } = {}) => {
  const problem = emulatorOnlyProblem(environment);
  if (problem) throw new DemoSeedRefused(problem);

  const plan = await buildDemoDistrictSeedPlan({ district });
  const fingerprint = demoDistrictSeedFingerprint(plan);
  const counts = demoDistrictSeedCounts(plan);
  if (!execute) return { district, counts, fingerprint, executed: false };
  if (typedPlan !== fingerprint) throw new DemoSeedRefused('The plan given is not this plan\'s fingerprint (run the dry run again). Refused: nothing was written.');

  const { resolveDistrictProfile } = await import('../../../functions/shared/districtProfile.mjs');
  if (district === resolveDistrictProfile().id) throw new DemoSeedRefused('The demo district cannot be the current district. Refused: nothing was written.');
  const { DISTRICT_FIELD, standInDistrictProfilesForTest, standInDistrictTenancyForTest } = await import('../../../functions/shared/districtTenancy.mjs');
  const restoreProfiles = standInDistrictProfilesForTest({ [district]: DEMO_DISTRICT_PROFILE });
  const restoreSwitches = standInDistrictTenancyForTest({ requestDistrictFromAccount: true, stampNewWrites: true });
  try {
    const require = createRequire(import.meta.url);
    const functionsIndex = require(path.join(repo, 'functions/index.js'));
    const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
    const { ROOT_ADMIN_EMAIL } = require(path.join(repo, 'functions/lib/auth.js'));
    const db = admin.firestore();

    // Nothing is written over.
    const teachersClasses = await db.collection('classes').where('teacherOfRecord', '==', plan.teacher.email).limit(1).get();
    const studentsThere = (await db.getAll(...plan.students.map((student) => db.doc(`grades/${student.id}`)))).filter((snapshot) => snapshot.exists).length;
    const assignmentsThere = (await db.getAll(...plan.assignments.map((entry) => db.doc(`assignments/${entry.id}`)))).filter((snapshot) => snapshot.exists).length;
    if (!teachersClasses.empty || studentsThere || assignmentsThere) {
      throw new DemoSeedRefused(`Already seeded, in part or whole (${teachersClasses.empty ? 'no' : 'a'} class of the demo teacher, ${studentsThere} student records, ${assignmentsThere} assignments). Refused: nothing was written.`);
    }

    const administrator = (data) => ({
      auth: { uid: 'demo-district-seeder', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true, [DISTRICT_FIELD]: district } },
      data,
      rawRequest: { headers: {} },
    });
    const call = (name, data) => functionsIndex[name].run(administrator(data));

    await call('setTeacherAccess', { email: plan.teacher.email, active: true });
    const classIds = {};
    for (const entry of plan.classes) {
      // eslint-disable-next-line no-await-in-loop -- one class at a time, in the plan's order
      const saved = await call('saveClass', { name: entry.name, period: entry.period, course: entry.course, courseLevel: entry.courseLevel, teacherOfRecord: plan.teacher.email });
      classIds[entry.id] = saved.classId;
    }
    for (const student of plan.students) {
      // eslint-disable-next-line no-await-in-loop -- one student at a time, in the plan's order
      await call('createStudentAccount', { studentId: student.id, firstName: student.firstName, lastName: student.lastName, classId: classIds[student.classId] });
    }

    // Phase 2: the assignments, as the teacher, through the browser's client and the rules.
    const teacherRecord = (await db.doc(`teacherDirectory/${plan.teacher.email}`).get()).data();
    if (!teacherMaySignIn(teacherRecord, district, DISTRICT_FIELD)) {
      throw new DemoSeedRefused('The demo teacher\'s record is not an active teacher of the demo district; the seeder will not sign in as them. Refused: no assignment was written.');
    }
    await loadLiveRules(environment);
    const { fixture } = await demoSchoolFixture({ now: Date.now() });
    const teacher = await signInAsTeacher({ email: plan.teacher.email, district, environment });
    try {
      for (const entry of plan.assignments) {
        const record = plainForFirestore(fixture[`assignments/${entry.id}`]);
        // eslint-disable-next-line no-await-in-loop -- one assignment at a time, in the plan's order
        await teacher.setDoc(teacher.doc(teacher.db, 'assignments', entry.id), {
          ...record,
          assignedClassIds: entry.classIds.map((classId) => classIds[classId]),
          createdAt: new Date(),
          [DISTRICT_FIELD]: district,
        });
      }
    } finally {
      await teacher.close();
    }
    return { district, counts, fingerprint, executed: true, classIds };
  } finally {
    restoreSwitches();
    restoreProfiles();
  }
};
