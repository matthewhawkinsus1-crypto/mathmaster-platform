// A DRESS REHEARSAL OF TWO DISTRICTS, IN THE EMULATORS ONLY
// (docs/plans/2026-12-11-two-district-rehearsal.md says what each step showed).
//
// Every piece of the district platform was built on its own, behind switches
// that are off, with its own tests. This file runs them together, in the order
// the runbooks give (docs/plans/2026-12-10-district-go-ahead-runbooks.md and
// the backfill and claims designs), against the Firestore and Auth emulators:
//
//   1. "today": one district's records with no district field anywhere;
//   2. forward: the district's record, stamping on, the backfill, the sign-in
//      claim, the reader;
//   3. a second district added the way a new one would be;
//   4. with both present, what keeps the second out of the first, measured;
//   5. backward: each step's undo as the runbook states it.
//
// EVERYTHING IS MEASURED AS IT IS TODAY. Where a step does not work, the test
// pins what actually happens (a refusal, a record that lands in the wrong
// district) and the plan document lists it as a gap. The day a gap is closed,
// the assertion that pins it fails and is turned round, with the plan.
//
// The real tools run as an operator types them (scripts/write-district-record.mjs,
// scripts/backfill-district.mjs, scripts/backfill-district-claims.mjs), and
// the real callables are called the way a browser calls them, through
// tests/integration/callableBoundaries/callableHost.mjs. Switches are turned
// on ONLY through their test hooks: standInDistrictTenancyForTest in this
// process, and the tools' emulator-only environment variables, which they
// refuse anywhere but the emulators with a demo- project. "Today" is every
// switch off: release R1 ships stampNewWrites and dualWriteDistrictSettings
// on, release R2 issueDistrictClaim and requestDistrictFromAccount, and the
// second settings release readDistrictSettings, so
// this process stands all five in as off until a step turns one on, and the
// backfill and its undo are told stamping is off where a step says so.
//
//   npm run test:two-district-rehearsal:emulator
//
// Made-up people on reserved domains. Nothing here can reach a real project.

import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

import { signInWithCustomToken, signInWithEmailAndPassword } from 'firebase/auth';
import { connectFirestoreEmulator, doc, getDoc, getFirestore } from 'firebase/firestore';

import {
  adminAuth, browser, db, refusalOf, repo, shutdown, signedIn,
} from '../callableBoundaries/callableHost.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, districtTenancy } from '../../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';
import { buildDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { BACKFILL_REPORT_FILE, EMULATOR_STAMPING_VARIABLE } from '../../../scripts/lib/districtBackfill.mjs';
import { CLAIMS_REPORT_FILE, EMULATOR_CLAIMS_VARIABLE } from '../../../scripts/lib/districtClaimsBackfill.mjs';
import { districtRecordFromProfile } from '../../../functions/shared/districtRecord.mjs';
import { writeDistrictRecord } from '../../../scripts/lib/districtRecordWriter.mjs';
import { gatherReadiness, readinessReport } from '../../../scripts/lib/districtReadiness.mjs';
import { STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION, studentAssignmentOverrideId } from '../../../functions/shared/studentAssignmentOverrides.mjs';
import { standInClaimNotRequired, standInOver } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured). Every switch a case here
// stands in is stood in over that (standInOver), so "as shipped" in this file is as release R2 shipped.
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const requireFunctions = createRequire(path.join(repo, 'functions/package.json'));
const { districtRecordsFor, clearDistrictRecordCache } = requireFunctions('./lib/districtRecords.js');
const { INACTIVE_DISTRICT_REFUSAL } = requireFunctions('./lib/districtRequest.js');
const authLib = requireFunctions('./lib/auth.js');

const PROJECT = process.env.GCLOUD_PROJECT;
const FIRESTORE = process.env.FIRESTORE_EMULATOR_HOST;
const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST;
assert.match(PROJECT, /^demo-/, 'a demo- project only');

/** District A is the district production has today; B is made up, as a second customer would be. */
const A = CURRENT_DISTRICT_ID;
const B = 'rehearsal-b';
const PASSWORD = 'emulator-only-password';

const PEOPLE = Object.freeze({
  teacherA: 'teacher.a@rehearsal-a.test',
  studentA: 'student.one@rehearsal-a.test',
  teacherB: 'teacher.b@rehearsal-b.test',
  studentB: 'student.one@rehearsal-b.test',
});
const A_CLASS = 'reh-a-class-1';
const A_STUDENTS = ['1001', '1002', '1003'];
const A_ASSIGNMENT = 'reh-a-assignment-1';
const B_CLASS = 'reh-b-class-1';
const B_STUDENTS = ['2001', '2002'];

/** The top-level records of district A as production holds them today: no `district` anywhere. */
const TODAY = () => {
  const at = new Date('2026-12-01T15:00:00.000Z');
  const docs = {
    [`teacherDirectory/${PEOPLE.teacherA}`]: { email: PEOPLE.teacherA, active: true, accessLevel: 'teacher', displayName: 'Ms A' },
    [`classes/${A_CLASS}`]: { name: 'Algebra I, period 1', course: 'algebra1', courseLevel: 'standard', period: '1', status: 'active', teacherOfRecord: PEOPLE.teacherA },
    [`studentDirectory/${PEOPLE.studentA}`]: { email: PEOPLE.studentA, studentId: A_STUDENTS[0] },
    [`assignments/${A_ASSIGNMENT}`]: {
      schemaVersion: 5, title: 'Slope from two points', assignment: { title: 'Slope from two points', courseId: 'algebra1' },
      teacherEmail: PEOPLE.teacherA, assignedClassIds: [A_CLASS], status: 'published', activityRole: 'lesson',
      sections: [{ id: 'warmup', role: 'warmup', title: 'Warm-up', questions: [{ questionId: 'w1', type: 'literal', prompt: 'x + 1 = 3', acceptedAnswers: ['2'] }] }],
      publishedAt: at,
    },
  };
  A_STUDENTS.forEach((id, index) => {
    docs[`grades/${id}`] = {
      firstName: `Student${index + 1}`, lastName: 'Example', displayName: `Student${index + 1} Example`, status: 'active',
      classId: A_CLASS, classPeriod: '1', assignedTeacherEmail: PEOPLE.teacherA,
      gradesByAssignment: { [A_ASSIGNMENT]: { score: 80 + index, total: 100, completed: true } }, updatedAt: at,
    };
    docs[`grades/${id}/responseDetail/${A_ASSIGNMENT}`] = { answers: { w1: '2' }, submittedAt: at };
    docs[`grades/${id}/attemptSignals/sig-1`] = { kind: 'pause', ms: 1200 };
  });
  return docs;
};
const TOP_LEVEL = (docPath) => docPath.split('/').length === 2;

/* ---- helpers ------------------------------------------------------------ */

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'two-district-rehearsal-'));
let outCount = 0;
const newOut = (name) => path.join(work, `${name}-${outCount += 1}`);

/** A tool run as an operator types it. `env` adds the emulator-only switch variables. */
const tool = (script, args, env = {}) => spawnSync(process.execPath, [script, ...args], {
  // The tools know the same made-up administrator as this rehearsal.
  cwd: repo, encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: `--import ${path.join(repo, 'tests/support/standInAdministrator.mjs')}`, ...env },
});
const backfill = (collection, { stamping = true, district = A } = {}) => {
  const out = newOut(`backfill-${collection}`);
  const run = tool('scripts/backfill-district.mjs', [
    '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', district, '--collection', collection, '--operator', 'Rehearsal Operator',
    '--out', out, '--i-understand-this-writes', '--batch-size', '50', '--pause-ms', '0',
  ], { [EMULATOR_STAMPING_VARIABLE]: stamping ? 'on' : 'off' });
  const reportFile = path.join(out, BACKFILL_REPORT_FILE);
  return { ...run, out, report: fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : null };
};
const claimsBackfill = ({ execute = true } = {}) => {
  const out = newOut('claims');
  const args = execute
    ? ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', A, '--operator', 'Rehearsal Operator', '--out', out, '--i-understand-this-writes', '--pause-ms', '0']
    : ['--project', PROJECT, '--district', A];
  const run = tool('scripts/backfill-district-claims.mjs', args, { [EMULATOR_CLAIMS_VARIABLE]: 'on' });
  const reportFile = path.join(out, CLAIMS_REPORT_FILE);
  return { ...run, report: fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : null };
};

const data = async (docPath) => (await db.doc(docPath).get()).data() ?? null;
const districtOf = async (docPath) => (await data(docPath))?.[DISTRICT_FIELD] ?? null;
/** Every document the project holds, as { path: data }. */
/** A's completeness count (gap 8): the real tool, reading only; its report, as the record writer is handed it. */
const countAll = () => {
  const file = path.join(newOut('completeness'), 'completeness.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const run = tool('scripts/backfill-district.mjs', ['--count-all', '--project', PROJECT, '--district', A, '--out', file]);
  return { ...run, file, report: JSON.parse(fs.readFileSync(file, 'utf8')) };
};
/** The collections A's count says still hold records with no district. */
const leftWithoutDistrict = (report) => report.collections.filter((entry) => entry.none > 0).map((entry) => entry.collection);

const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = snapshot.data();
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  for (const collection of await db.listCollections()) await walk(collection);
  return found;
};

/** A second browser for an account that already exists: a fresh sign-in, as the app does it. */
const signInAgain = async (label, email) => {
  const client = browser(label);
  const credential = await signInWithEmailAndPassword(client.auth, email, PASSWORD);
  const refusal = await refusalOf(client.call('resolveSignedInRole', {}));
  await credential.user.getIdToken(true);
  const { claims } = await credential.user.getIdTokenResult();
  return { ...client, user: credential.user, claims, refusal };
};
/**
 * A session's claims; `refresh` as the app's hourly refresh does. A connection the Auth emulator
 * closed between two steps (its keep-alive is short) is a transport failure and is retried; nothing else is.
 */
/** A student's PIN, stored as the server stores one (studentCredentials, hashed). */
const PIN = '2468';
const credentialFor = (studentId, extra = {}) => ({ studentIdKey: studentId, ...authLib.hashPasscode(PIN), resetRequired: false, ...extra });
/**
 * A PIN sign-in, as the app does it: studentSignIn (no sign-in yet) answers with a token the server
 * minted, and the browser signs in with it. Its claims are the token's.
 */
const pinSignIn = async (label, studentId) => {
  const client = browser(label);
  let answer;
  try {
    answer = await client.call('studentSignIn', { studentId, passcode: PIN });
  } catch (error) {
    return { ...client, refusal: { code: String(error?.code || ''), message: String(error?.message || error) } };
  }
  // The claims inside the token the server minted (the session's own, which win over the account's while it lasts).
  const minted = JSON.parse(Buffer.from(answer.token.split('.')[1], 'base64url').toString('utf8')).claims ?? {};
  const credential = await signInWithCustomToken(client.auth, answer.token);
  const { claims } = await credential.user.getIdTokenResult();
  return { ...client, user: credential.user, claims, minted, refusal: null };
};

const tokenClaims = async (user, refresh = true) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      // eslint-disable-next-line no-await-in-loop
      return (await user.getIdTokenResult(refresh)).claims;
    } catch (error) {
      if (error?.code !== 'auth/network-request-failed' || attempt === 3) throw error;
    }
  }
};

/** What a teacher's class list shows, without the field nobody looks at. */
const visibleClasses = (answer) => answer.classes.map(({ [DISTRICT_FIELD]: _district, createdAt: _createdAt, updatedAt: _updatedAt, ...rest }) => rest);

/** The Firestore client of a browser, on the emulator, under today's rules. */
const firestoreOf = (client) => {
  const firestore = getFirestore(client.app);
  const [host, port] = FIRESTORE.split(':');
  connectFirestoreEmulator(firestore, host, Number(port));
  return firestore;
};
const browserRead = async (firestore, docPath) => {
  try {
    const snapshot = await getDoc(doc(firestore, docPath));
    return snapshot.exists() ? 'read' : 'read (no record)';
  } catch (error) {
    return `refused (${error.code})`;
  }
};

/**
 * The switches in force in this process, through the only door that exists for that: the test hook. Each set is
 * laid over today's switches, every one off (null: today's), not over the checkout's: releases R1 and R2 ship
 * four on, and the second settings release readDistrictSettings.
 */
// (scopeJobWalks, on as shipped since release R6, is one of them: off today.)
// Release R7 turned knownDistrictsFromRecords on as shipped: "today" names it off too, and the step that turns it
// on does so by name, as it always did.
const TODAY_SWITCHES = Object.freeze({ stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false, scopeJobWalks: false, knownDistrictsFromRecords: false, readDistrictSettings: false });
let restoreSwitches = () => {};
const switches = (set) => { restoreSwitches(); restoreSwitches = standInOver({ ...TODAY_SWITCHES, ...set }); };

/** The record of a district the checked-in profile file does not have: the record shape, from a profile built for it. */
const recordOfB = () => buildDistrictProfile(B, { name: 'Rehearsal District B', shortName: 'Rehearsal B', state: 'TX' });

const ledger = [];
const saw = (step, observed) => { ledger.push({ step, observed }); };

const reader = () => districtRecordsFor(db, { ttlMs: 0 });

const S = {}; // the sessions, kept across steps

after(async () => {
  restoreSwitches();
  console.log(`\nREHEARSAL LEDGER\n${ledger.map((entry) => `- ${entry.step}: ${JSON.stringify(entry.observed)}`).join('\n')}`);
  fs.rmSync(work, { recursive: true, force: true });
  await shutdown();
});

/* ---- 1. today ----------------------------------------------------------- */

test('1. today: one district, no district field anywhere; a teacher and a student sign in as they do now', async () => {
  // Today: every switch off, whatever this checkout ships (release R1: stampNewWrites and dualWriteDistrictSettings
  // on; release R2: issueDistrictClaim and requestDistrictFromAccount on).
  assert.deepEqual([DISTRICT_TENANCY.stampNewWrites, DISTRICT_TENANCY.dualWriteDistrictSettings], [true, true]);
  assert.deepEqual([DISTRICT_TENANCY.issueDistrictClaim, DISTRICT_TENANCY.requestDistrictFromAccount], [true, true]);
  switches(null);
  assert.deepEqual(Object.entries(districtTenancy()).filter(([, value]) => value === true), [], 'every switch off in this process');
  assert.equal((await fetch(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' })).status, 200);
  // Today's rules, the file that is deployed, loaded the way the rules suite loads them.
  const rules = await fetch(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}:securityRules`, {
    method: 'PUT', body: JSON.stringify({ rules: { files: [{ name: 'firestore.rules', content: fs.readFileSync(path.join(repo, 'firestore.rules'), 'utf8') }] } }),
  });
  assert.equal(rules.status, 200, await rules.text());
  const today = TODAY();
  const batch = db.batch();
  Object.entries(today).forEach(([docPath, record]) => batch.set(db.doc(docPath), record));
  await batch.commit();

  S.teacherA = await signedIn({ label: 'teacher-a', email: PEOPLE.teacherA });
  S.studentA = await signedIn({ label: 'student-a', email: PEOPLE.studentA });
  S.admin = await signedIn({ label: 'admin', email: ROOT_ADMIN_EMAIL });
  // Two students sign in with an ID and PIN, as most students do every day. Their PINs, as stored today.
  await db.doc(`studentCredentials/${A_STUDENTS[1]}`).set(credentialFor(A_STUDENTS[1]));
  await db.doc(`studentCredentials/${A_STUDENTS[2]}`).set(credentialFor(A_STUDENTS[2]));
  S.pinA = await pinSignIn('student-a-pin', A_STUDENTS[2]);
  assert.equal(S.pinA.refusal, null, JSON.stringify(S.pinA.refusal));
  assert.deepEqual([S.pinA.claims.role, S.pinA.claims.studentId, S.pinA.claims[DISTRICT_FIELD]], ['student', A_STUDENTS[2], undefined]);
  assert.deepEqual([S.teacherA.claims.role, S.teacherA.claims[DISTRICT_FIELD]], ['teacher', undefined]);
  assert.deepEqual([S.studentA.claims.role, S.studentA.claims.studentId, S.studentA.claims[DISTRICT_FIELD]], ['student', A_STUDENTS[0], undefined]);
  S.classesToday = visibleClasses(await S.teacherA.call('listClasses', {}));
  assert.deepEqual(S.classesToday.map((entry) => entry.id ?? entry.classId), [A_CLASS]);

  const all = await everything();
  assert.deepEqual(Object.entries(all).filter(([, record]) => DISTRICT_FIELD in record).map(([docPath]) => docPath), [], 'no record carries a district');
  saw('1 today', { records: Object.keys(all).length, withDistrict: 0, teacherClaims: S.teacherA.claims.role, studentClaims: S.studentA.claims.role, pinStudentClaims: S.pinA.claims.role });
});

/* ---- 2. forward: the runbooks' steps, in order --------------------------- */

test('2a. runbook step 12: the district\'s record, dry run then --execute with the real script; a second run is "unchanged"; nothing a teacher sees moves', async () => {
  const dry = tool('scripts/write-district-record.mjs', ['--project', PROJECT]);
  assert.equal(dry.status, 0, dry.stderr);
  const printed = JSON.parse(dry.stdout.slice(0, dry.stdout.indexOf('\nPLAN FINGERPRINT')));
  assert.deepEqual(printed.writes.map((write) => write.path), [`districts/${A}`, `districts/${A}/settings/policy`]);
  assert.deepEqual([printed.writes[0].data.status, printed.writes[0].data.retention.purgeAfterEndDays, printed.writes[0].data.staffAccess.mode], ['active', 30, 'audited']);
  assert.equal(await data(`districts/${A}`), null, 'the dry run wrote nothing');
  const plan = new RegExp(`PLAN FINGERPRINT for project ${PROJECT}: ([0-9a-f]{16})`).exec(dry.stdout)[1];
  // Audit finding 8: a mistyped --execute is refused (never a quiet dry run), and --execute needs the project twice and the plan.
  const mistyped = tool('scripts/write-district-record.mjs', ['--exectue', '--project', PROJECT]);
  assert.equal(mistyped.status, 2, mistyped.stdout);
  assert.match(mistyped.stderr, /Unknown argument "--exectue"/);
  for (const [extra, refusal] of [[['--plan', plan], /needs --confirm-project/], [['--confirm-project', PROJECT], /needs --plan/], [['--confirm-project', `${PROJECT}x`, '--plan', plan], /needs --confirm-project/]]) {
    const short = tool('scripts/write-district-record.mjs', ['--execute', '--project', PROJECT, ...extra]);
    assert.equal(short.status, 2, short.stdout);
    assert.match(short.stderr, refusal);
  }
  const recordKeys = () => ['--operator', 'Rehearsal Operator', '--out', newOut('record-receipt')];
  const wrongPlan = tool('scripts/write-district-record.mjs', [...recordKeys(), '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--plan', '0000000000000000']);
  assert.equal(wrongPlan.status, 1, wrongPlan.stdout);
  assert.match(wrongPlan.stderr, /--plan does not match what would be written now/);
  assert.equal(await data(`districts/${A}`), null, 'none of them wrote anything');

  const runOut = newOut('record-receipt');
  const run = tool('scripts/write-district-record.mjs', ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--plan', plan, '--operator', 'Rehearsal Operator', '--out', runOut]);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(JSON.parse(run.stdout.slice(0, run.stdout.indexOf('\n\nReceipt: '))).outcome, 'written');
  // The receipt (the lead's addition to finding 8): who, which project, district and plan, and the outcome.
  const receipt = JSON.parse(fs.readFileSync(path.join(runOut, 'district-record-receipt.json'), 'utf8'));
  assert.deepEqual([receipt.status, receipt.project, receipt.district, receipt.plan], ['written', PROJECT, A, plan]);
  assert.match(receipt.operator, /^Rehearsal Operator/);
  assert.deepEqual(await data(`districts/${A}`), printed.writes[0].data, 'the record is the dry run\'s, exactly');
  const again = tool('scripts/write-district-record.mjs', ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--plan', plan, ...recordKeys()]);
  assert.equal(JSON.parse(again.stdout.slice(0, again.stdout.indexOf('\n\nReceipt: '))).outcome, 'unchanged');

  assert.deepEqual(visibleClasses(await S.teacherA.call('listClasses', {})), S.classesToday, 'the teacher\'s class list is as it was');
  saw('2a record', { dryRun: 'printed, wrote nothing', execute: 'written', secondRun: 'unchanged', teacherView: 'unchanged' });
});

test('2b. runbook step 11: stamping on; a new record carries the district; an EXISTING staff record that names none is not stamped at sign-in (finding A2: its district is never decided by its absence)', async () => {
  switches({ stampNewWrites: true });
  // A new record: the administrator makes a class (saveClass, a set with merge on a new id).
  const made = await S.admin.call('saveClass', { name: 'Algebra I, period 2', period: '2', teacherOfRecord: PEOPLE.teacherA });
  S.newClassA = made.classId ?? made.class?.id ?? made.id;
  assert.ok(S.newClassA, `saveClass answered with the class id: ${JSON.stringify(made)}`);
  assert.equal(await districtOf(`classes/${S.newClassA}`), A, 'a new record carries the district');

  // An existing record: the teacher's own staff record, rewritten with a merge at every sign-in (resolveSignedInRole).
  // With claimRequired off, a record that names no district is the current district's only because it names none,
  // so the sign-in leaves it as it is (finding A2); a set with merge on other records still stamps them (2b2).
  assert.equal(await districtOf(`teacherDirectory/${PEOPLE.teacherA}`), null);
  S.teacherA2 = await signInAgain('teacher-a-2', PEOPLE.teacherA);
  assert.equal(S.teacherA2.refusal, null);
  assert.equal(await districtOf(`teacherDirectory/${PEOPLE.teacherA}`), null, 'MEASURED (finding A2): the staff record is not stamped from its absence at sign-in');
  // Records nobody wrote since stay as they were.
  assert.equal(await districtOf(`classes/${A_CLASS}`), null);
  assert.equal(await districtOf(`grades/${A_STUDENTS[0]}`), null);
  assert.deepEqual(visibleClasses(await S.teacherA.call('listClasses', {})).filter((entry) => (entry.id ?? entry.classId) === A_CLASS), S.classesToday);
  saw('2b stamping', { newRecord: A, existingStaffRecordAtSignIn: 'none', untouchedRecords: 'none' });
});

test('2b2. stamping on, ONE district: what a merge and an update do to an existing record with no district, and to one that already carries it', async () => {
  // Two more existing records of today, as production holds them: a class and its one student, no district.
  await db.doc('classes/reh-a-class-9').set({ name: 'Algebra I, period 9', course: 'algebra1', courseLevel: 'standard', period: '9', status: 'active', teacherOfRecord: PEOPLE.teacherA });
  await db.doc('grades/1009').set({ firstName: 'Nine', lastName: 'Example', displayName: 'Nine Example', status: 'active', classId: 'reh-a-class-9', classPeriod: '9', assignedTeacherEmail: PEOPLE.teacherA });
  const seen = {};

  // A set with merge on existing records with no district: the administrator moves the class to another period.
  // saveClass sets the class with a merge, and sets each of its students with a merge (the roster restamp).
  await S.admin.call('saveClass', { classId: 'reh-a-class-9', period: '8' });
  seen['set-with-merge, no district before'] = { class: await districtOf('classes/reh-a-class-9'), student: await districtOf('grades/1009') };
  assert.deepEqual(seen['set-with-merge, no district before'], { class: A, student: A }, 'MEASURED: an existing record GAINS the district at a set with merge');
  assert.equal((await data('grades/1009')).firstName, 'Nine', 'the rest of the record is as it was');

  // An update on an existing record with no district: the teacher renames a student (setStudentName, transaction.update).
  await S.teacherA2.call('setStudentName', { studentId: A_STUDENTS[1], firstName: 'Renamed', lastName: 'Example' });
  const renamed = await data(`grades/${A_STUDENTS[1]}`);
  seen['update, no district before'] = { student: renamed[DISTRICT_FIELD] ?? null, nameChanged: renamed.firstName === 'Renamed' };
  assert.deepEqual(seen['update, no district before'], { student: null, nameChanged: true }, 'an update leaves the record without a district');

  // The same two kinds of write on records that already carry this district.
  await S.admin.call('saveClass', { classId: 'reh-a-class-9', period: '7' });
  seen['set-with-merge, same district before'] = { class: await districtOf('classes/reh-a-class-9'), student: await districtOf('grades/1009') };
  assert.deepEqual(seen['set-with-merge, same district before'], { class: A, student: A }, 'kept, and nothing refused');
  await S.teacherA2.call('setStudentName', { studentId: '1009', firstName: 'Ninth', lastName: 'Example' });
  seen['update, same district before'] = { student: await districtOf('grades/1009'), nameChanged: (await data('grades/1009')).firstName === 'Ninth' };
  assert.deepEqual(seen['update, same district before'], { student: A, nameChanged: true });
  saw('2b2 merge and update, one district', seen);
});

test('2c. the backfill: refused with stamping off; then each collection with the real tool; subcollections untouched; a second run changes nothing', async () => {
  const refused = backfill('classes', { stamping: false });
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /Stamping of new records is off/);

  // The plan, as an operator reads it first: no database opened; the two collections with triggers after the rest,
  // the nine the browser rewrites whole last.
  const plan = tool('scripts/backfill-district.mjs', []);
  assert.equal(plan.status, 0, plan.stderr);
  const planned = [...plan.stdout.matchAll(/^ {2}(\w+) +batches of/gm)].map((match) => match[1]);
  const at = (name) => planned.indexOf(name);
  assert.ok(at('classes') < at('assignments') && at('assignments') < at('grades') && at('grades') < at('presence'), planned.join(' '));
  // Stamping is off in this process (2b turned it on through the test hook; the tools are told so by their variable)
  // and on in the checkout since release R1: the plan says on.
  assert.match(plan.stdout, /Stamping of new records is ON\./, 'the plan reads the checkout\'s switch, not the test hook');
  const count = tool('scripts/backfill-district.mjs', ['--count', '--project', PROJECT, '--collection', 'grades', '--district', A]);
  assert.equal(count.status, 0, count.stderr);
  assert.match(count.stdout, /grades: 4 records; 1 already carry the district, 3 carry none, 0 carry another district/);

  const before = await everything();
  const reports = {};
  for (const collection of ['classes', 'studentDirectory', 'teacherDirectory', 'assignments', 'grades']) {
    const run = backfill(collection);
    assert.equal(run.status, 0, `${collection}\n${run.stdout}\n${run.stderr}`);
    assert.match(run.stderr, /^Backend: the EMULATORS \(Firestore at [^)]+\) for demo-[a-z0-9-]+, not a real project\.$/m);
    reports[collection] = run.report.counters;
    if (collection === 'classes') S.classesBackfillOut = run.out;
  }
  assert.deepEqual(reports.grades, { seen: 4, stamped: 3, alreadyStamped: 1, changedAndReread: 0, gone: 0, couldNotBeStamped: 0 });
  assert.deepEqual(reports.classes, { seen: 3, stamped: 1, alreadyStamped: 2, changedAndReread: 0, gone: 0, couldNotBeStamped: 0 }, 'the classes the server wrote after stamping was on are counted as already stamped');
  const after = await everything();
  Object.keys(before).forEach((docPath) => {
    const top = TOP_LEVEL(docPath) && !docPath.startsWith('districts/') && Object.hasOwn(TODAY(), docPath);
    if (top) assert.deepEqual(after[docPath], { ...before[docPath], [DISTRICT_FIELD]: A }, `${docPath}: the district added and nothing else`);
    else if (!TOP_LEVEL(docPath)) assert.deepEqual(after[docPath], before[docPath], `${docPath}: a record under another is untouched`);
  });
  const second = backfill('grades');
  assert.deepEqual(second.report.counters, { seen: 4, stamped: 0, alreadyStamped: 4, changedAndReread: 0, gone: 0, couldNotBeStamped: 0 });
  assert.deepEqual(visibleClasses(await S.teacherA.call('listClasses', {})).filter((entry) => (entry.id ?? entry.classId) === A_CLASS), S.classesToday);
  S.gradesReport = second.report;
  saw('2c backfill', { refusedWithStampingOff: true, counters: reports, secondRunGrades: second.report.counters });
});

test('2d. the sign-in claim: switch on; a new sign-in receives it; the claims tool gives it to an open session, which sees it at its next refresh', async () => {
  // Release R2: the sign-in claim and the request's district, on together, as this checkout ships them; the
  // switches after R2 stay off.
  switches({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true });
  assert.deepEqual([districtTenancy().issueDistrictClaim, districtTenancy().requestDistrictFromAccount], [DISTRICT_TENANCY.issueDistrictClaim, DISTRICT_TENANCY.requestDistrictFromAccount], 'R2\'s two switches as shipped');
  // The student's session from step 1 stays open and does not sign in again.
  assert.equal((await tokenClaims(S.studentA.auth.currentUser))[DISTRICT_FIELD], undefined);
  // A new sign-in, through resolveSignedInRole as the app does after every sign-in.
  S.teacherA3 = await signInAgain('teacher-a-3', PEOPLE.teacherA);
  assert.equal(S.teacherA3.refusal, null);
  assert.equal(S.teacherA3.claims[DISTRICT_FIELD], A, 'a new sign-in carries the district');

  const dry = claimsBackfill({ execute: false });
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /DRY RUN/);
  const run = claimsBackfill();
  assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`);
  const { counters } = run.report;
  assert.equal(counters.alreadyThisDistrict >= 1, true, 'the teacher who signed in again already had it');
  assert.equal(counters.claimed >= 1, true, 'the student who did not sign in again was given it');
  assert.equal((await tokenClaims(S.studentA.auth.currentUser))[DISTRICT_FIELD], A, 'the open session carries the district after its next refresh');
  // The PIN student's session from step 1: its token was minted with no district; its account now has one.
  assert.equal((await tokenClaims(S.pinA.user))[DISTRICT_FIELD], A, 'an open PIN session carries the district after its next refresh');
  const adminClaims = (await adminAuth.getUserByEmail(ROOT_ADMIN_EMAIL)).customClaims;
  S.adminDistrict = adminClaims[DISTRICT_FIELD] ?? null;
  // One district, R2 on: the teacher's class list is the one they get with the request's district off.
  const listedWithR2 = visibleClasses(await S.teacherA3.call('listClasses', {}));
  switches({ stampNewWrites: true, issueDistrictClaim: true });
  const listedWithoutRequest = visibleClasses(await S.teacherA3.call('listClasses', {}));
  switches({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true });
  assert.ok(listedWithR2.some((entry) => (entry.id ?? entry.classId) === A_CLASS), 'the teacher\'s own class is listed');
  assert.deepEqual(listedWithR2, listedWithoutRequest, 'the same class list as with the request\'s district off');
  saw('2d claims', { newSignIn: A, claimsToolCounters: counters, openSessionAfterRefresh: A, openPinSessionAfterRefresh: A, administratorGiven: S.adminDistrict });
});

test('2d2. the PIN sign-in with the label on: the token the server mints carries the district, and so does the account', async () => {
  const before = await everything();
  S.pinA2 = await pinSignIn('student-a-pin-2', A_STUDENTS[1]);
  assert.equal(S.pinA2.refusal, null, JSON.stringify(S.pinA2.refusal));
  assert.equal(S.pinA2.minted[DISTRICT_FIELD], A, 'the token the server minted carries the district');
  assert.equal(S.pinA2.claims[DISTRICT_FIELD], A, 'and so does the session');
  assert.equal((await adminAuth.getUser(`student:${A_STUDENTS[1]}`)).customClaims[DISTRICT_FIELD], A, 'and the account');
  const after = await everything();
  const added = Object.keys(after).filter((docPath) => TOP_LEVEL(docPath) && !Object.hasOwn(before, docPath));
  added.forEach((docPath) => assert.equal(after[docPath][DISTRICT_FIELD], A, `${docPath}, written by the sign-in, carries the district`));
  saw('2d2 PIN sign-in, label on', { token: A, account: A, recordsWrittenBySignIn: added.map((docPath) => docPath.split('/')[0]) });
});

test('2e. the reader: the district\'s record read back, listed as active, and allowed to sign in', async () => {
  const records = reader();
  const found = await records.readDistrictRecord(A);
  assert.equal(found.record.status, 'active');
  assert.deepEqual(await records.listActiveDistrictIds(), [A]);
  assert.deepEqual(await records.listDistrictRecordProblems(), []);
  assert.equal((await records.districtAllowsSignIn(A)).allowed, true);
  saw('2e reader', { active: [A], allowsSignIn: true });
});

/* ---- 3. a second district ----------------------------------------------- */

test('3a. district B\'s record, by the real script from a profile file (gap 4, closed): refused while A is not complete (gap 8), then written', async () => {
  // Steps 3 to 5 (a second district, and the undo) were measured with stamping and the claim on and the request's
  // district off, which each step that needs it turns on itself (3d, 4d, piece 3): they stay that measurement. A
  // second active district is after every release so far.
  switches({ stampNewWrites: true, issueDistrictClaim: true });
  // The program's own list does not have B, and the built-in route still says so.
  const builtIn = tool('scripts/write-district-record.mjs', ['--district', B]);
  assert.notEqual(builtIn.status, 0);
  assert.match(builtIn.stderr, new RegExp(`No district profile for "${B}"`));
  // Gap 4, closed: B's profile from a file. The dry run prints the two documents, a fingerprint and that the record is inert.
  const profileFile = path.join(newOut('profile-b'), 'profile.json');
  fs.mkdirSync(path.dirname(profileFile), { recursive: true });
  fs.writeFileSync(profileFile, JSON.stringify({ id: B, name: recordOfB().name, shortName: recordOfB().shortName, state: recordOfB().state }, null, 2));
  const dry = tool('scripts/write-district-record.mjs', ['--profile', profileFile, '--project', PROJECT]);
  assert.equal(dry.status, 0, dry.stderr);
  const fingerprint = new RegExp(`PLAN FINGERPRINT for project ${PROJECT}: ([0-9a-f]{16})`).exec(dry.stdout)[1];
  assert.match(dry.stdout, /INERT[\s\S]*knownDistrictsFromRecords/);
  const writeB = (extra = []) => tool('scripts/write-district-record.mjs', ['--profile', profileFile, '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--plan', fingerprint,
    '--operator', 'Rehearsal Operator', '--out', newOut('record-b-receipt'), ...extra]);

  // Gap 8, closed: B's record is refused while A is not complete.
  const refused = writeB();
  assert.equal(refused.status, 1, refused.stdout);
  assert.match(refused.stderr, /Another district already has a record[\s\S]*No completeness report was given/);
  const first = countAll();
  const left = leftWithoutDistrict(first.report);
  if (left.length) {
    // A is not complete yet: the report says where, and the writer refuses it.
    assert.equal(first.status, 1, first.stdout);
    const notYet = writeB(['--completeness', first.file]);
    assert.equal(notYet.status, 1, notYet.stdout);
    assert.match(notYet.stderr, /Records without a district remain/);
    for (const collection of left) {
      const out = newOut(`backfill-${collection}`);
      const run = tool('scripts/backfill-district.mjs', ['--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', A, '--collection', collection, '--operator', 'Rehearsal Operator',
        '--out', out, '--i-understand-this-writes', '--browser-carries-district', '--batch-size', '50', '--pause-ms', '0'], { [EMULATOR_STAMPING_VARIABLE]: 'on' });
      assert.equal(run.status, 0, `${collection}\n${run.stdout}\n${run.stderr}`);
    }
  }
  const complete = countAll();
  assert.equal(complete.status, 0, complete.stdout);
  assert.equal(complete.report.withoutDistrict, 0);
  // Audit four's F1, closed where it starts: with A complete, B is still refused while the rules' flag
  // (platformFlags/districtTenancy) is not enforced, since the browser rules let a teacher of A name B's class on a
  // roster row until then (scripts/lib/districtSecondActive.mjs). Nothing is written.
  assert.equal((await db.doc('platformFlags/districtTenancy').get()).exists, false);
  const noFlag = writeB(['--completeness', complete.file]);
  assert.equal(noFlag.status, 1, noFlag.stdout);
  assert.match(noFlag.stderr, new RegExp(`A second active district is refused while the rules do not keep districts apart: ${A} already has an active record, and platformFlags/districtTenancy does not exist\\.`));
  assert.equal((await db.doc(`districts/${B}`).get()).exists, false, 'B not written');
  // The January order's step 6 before a second district: the rules' flag enforced, as the flag tool writes it
  // (scripts/set-district-rules-flag.mjs; written directly here, since its readiness reports are not this step's).
  // The rules this rehearsal loads are today's deployed file, which does not read the flag: no rule decision below
  // changes. It stays on: the steps after this one measure a second district with the flag on, as January has it.
  await db.doc('platformFlags/districtTenancy').set({ enforced: true });
  // With A complete, counted in this project in the last 30 minutes: written, by the script, as the profile file says.
  const written = writeB(['--completeness', complete.file]);
  assert.equal(written.status, 0, `${written.stdout}\n${written.stderr}`);
  assert.match(written.stdout, /"outcome": "written"/);
  assert.deepEqual(await data(`districts/${B}`), districtRecordFromProfile(recordOfB()).record);
  const records = reader();
  assert.deepEqual(await records.listActiveDistrictIds(), [B, A].sort());
  assert.equal((await records.districtAllowsSignIn(B)).allowed, true);
  saw('3a record B', { builtInList: 'refused: no district profile', fromFile: 'dry run, fingerprint, said inert; refused until A is complete (gap 8 closed), then refused while the rules\' flag is not enforced (F1 closed), then written by the script with the flag enforced (gap 4 closed)', leftInA: left, readerActive: [B, A].sort() });
});

test('3b. once B has a record, A\'s typed backfill is refused, naming the anchors mode (gap 16: with two districts the backfill runs from anchors); the claims tool still refuses', async () => {
  const run = backfill('classes');
  assert.equal(run.status, 1, run.stdout);
  assert.equal(run.report, null, 'refused before anything is read or written');
  assert.match(run.stderr, new RegExp(`Another district has a record \\(${B}\\)`));
  assert.match(run.stderr, /--district-from-anchors/);
  const claims = claimsBackfill();
  assert.equal(claims.status, 1);
  assert.match(claims.stderr, /Other districts have records/);
  saw('3b tools for A after B', { backfill: 'refused: names --district-from-anchors', claims: 'refused' });
});

test('3b2. the readiness report (read only): A ready after its backfill; B ready since release R7 (known from its record); with the districts from the list only, B not ready, and exactly why', async () => {
  const readiness = (district) => {
    const run = tool('scripts/district-readiness.mjs', ['--district', district, '--project', PROJECT, '--json']);
    return { status: run.status, report: JSON.parse(run.stdout), stderr: run.stderr };
  };
  const before = await everything();
  // The report judges this checkout's switches (line 9 included), not the test hook. From release R1 the checkout
  // stamped new records, so with two active districts line 9 (the scheduled jobs) was not ready, for A and for B:
  // until R6 because every pass walked every district's records, and from R6 until R7 because the jobs did not
  // list their districts from the records ('2 districts are active, and knownDistrictsFromRecords is off: ...').
  // Since release R7 the checkout learns the districts from their records (knownDistrictsFromRecords on), so the
  // switches' rule for the scheduled jobs holds with two active districts, and line 9 reads ready. Every line of
  // A's is ready or noted.
  assert.equal(DISTRICT_TENANCY.stampNewWrites, true);
  assert.equal(DISTRICT_TENANCY.scopeJobWalks, true);
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, true);
  const notReady = (report) => report.lines.filter((entry) => entry.status === 'not ready').map((entry) => [entry.topic, entry.why]);
  const forA = readiness(A);
  assert.equal(forA.status, 0, forA.stderr);
  assert.equal(forA.report.ready, true);
  assert.deepEqual(notReady(forA.report), []);
  assert.deepEqual([9].map((number) => { const line = forA.report.lines.find((entry) => entry.number === number); return [line.topic, line.status, line.why]; }), [['scheduled jobs', 'ready', 'the switches\' rule for the scheduled jobs holds (2 active districts)']]);
  // B has a sound, active record, and nothing of its own yet. Since release R7 the server knows it from that
  // record (line 8), and the scheduled jobs run for it: nothing stops it.
  const forB = readiness(B);
  assert.equal(forB.status, 0, forB.stderr);
  assert.equal(forB.report.ready, true);
  assert.deepEqual(notReady(forB.report), []);
  const line8B = forB.report.lines.find((entry) => entry.number === 8);
  assert.deepEqual([line8B.topic, line8B.status], ['known to the server', 'ready'], line8B.why);
  assert.equal(forB.report.lines.find((entry) => entry.topic === 'record').status, 'ready');
  assert.equal(forB.report.lines.find((entry) => entry.topic === `other record ${A}`).status, 'ready');
  assert.deepEqual(await everything(), before, 'the report wrote nothing');

  // A second run, with knownDistrictsFromRecords OFF by name (release R7's undo; every release before R7), through
  // the test hook: the report's own library in this process, since the tool's process cannot be given a test
  // switch. The server then knows only the program's own list, and line 8 says so for B. Line 9 still judges this
  // checkout's switches, as above.
  switches({ stampNewWrites: true, issueDistrictClaim: true });
  const listOnlyB = readinessReport(await gatherReadiness({ db, auth: adminAuth, district: B, project: PROJECT }));
  assert.deepEqual(notReady(listOnlyB), [[
    'known to the server',
    'a sign-in labelled with this district is refused by the server (this checkout\'s code: This account is not assigned to a district.); '
      + 'the server knows a district only from the program\'s own list until it learns districts from records (knownDistrictsFromRecords)',
  ]], 'with the districts from the list only, B is not known to the server');
  assert.equal(listOnlyB.ready, false);
  // And on, by name (as shipped since R7; the rehearsal lane's piece 5): B's record is active, so the server knows
  // B, and line 8 reads READY.
  switches({ stampNewWrites: true, issueDistrictClaim: true, knownDistrictsFromRecords: true });
  let knownB;
  try {
    knownB = readinessReport(await gatherReadiness({ db, auth: adminAuth, district: B, project: PROJECT }));
  } finally {
    switches({ stampNewWrites: true, issueDistrictClaim: true });
  }
  const line8 = knownB.lines.find((entry) => entry.number === 8);
  assert.deepEqual([line8.topic, line8.status], ['known to the server', 'ready'], line8.why);
  assert.deepEqual(notReady(knownB), [], 'with B known, nothing stops it');
  assert.equal(knownB.ready, true);
  // Line 23 for B (LINE23B, the switches lane's finding): the root administrator's staff record carries A, their
  // own, a sound active district. For B it is not judged: NOTED, never READY, and with claimRequired on as well
  // (before LINE23B it read NOT READY there, and could never clear: one administrator, one record). For A, READY.
  const ADMIN_TOPIC = 'the root administrator\'s staff record exists and carries this district';
  const ELSEWHERE = `not judged here: the root administrator's staff record carries the district "${A}", their own, and their sign-in is judged by readiness for that district. `
    + 'It does not depend on this one. In this district they have no standing access (decision Q4): they come in only through a staff entry, which is not built';
  const line23 = (report) => { const entry = report.lines.find((each) => each.number === 23); return [entry.topic, entry.status, entry.why]; };
  assert.deepEqual(line23(knownB), [ADMIN_TOPIC, 'noted', ELSEWHERE]);
  assert.deepEqual(line23(forB.report), [ADMIN_TOPIC, 'noted', ELSEWHERE]);
  assert.deepEqual(line23(forA.report).slice(0, 2), [ADMIN_TOPIC, 'ready']);
  switches({ stampNewWrites: true, issueDistrictClaim: true, knownDistrictsFromRecords: true, requestDistrictFromAccount: true, claimRequired: true });
  let requiredB;
  let requiredA;
  try {
    requiredB = readinessReport(await gatherReadiness({ db, auth: adminAuth, district: B, project: PROJECT }));
    requiredA = readinessReport(await gatherReadiness({ db, auth: adminAuth, district: A, project: PROJECT }));
  } finally {
    switches({ stampNewWrites: true, issueDistrictClaim: true });
  }
  assert.deepEqual(line23(requiredB), [ADMIN_TOPIC, 'noted', ELSEWHERE], 'claimRequired on: B does not judge the administrator');
  assert.deepEqual(line23(requiredA).slice(0, 2), [ADMIN_TOPIC, 'ready'], 'claimRequired on: A does, and it is ready');
  assert.deepEqual(await everything(), before, 'the second run wrote nothing either');
  saw('3b2 readiness', { A: 'ready', B: 'ready (line 8 ready: known from its record since release R7)', BWithTheDistrictsFromTheListOnly: `not ready: ${notReady(listOnlyB).map(([topic]) => topic).join(', ')}` });
});

test('3c. onboarding B through the administrator\'s own tools: the teacher, the class and a student all land in district A', async () => {
  const before = await everything();
  await S.admin.call('setTeacherAccess', { email: PEOPLE.teacherB, active: true });
  const made = await S.admin.call('saveClass', { name: 'District B Algebra', period: '1', teacherOfRecord: PEOPLE.teacherB });
  S.onboardedClassB = made.classId ?? made.class?.id ?? made.id;
  const student = await refusalOf(S.admin.call('createStudentAccount', { studentId: '2999', firstName: 'Bea', lastName: 'Example', classId: S.onboardedClassB }));
  const after = await everything();
  const added = Object.keys(after).filter((docPath) => !Object.hasOwn(before, docPath) && TOP_LEVEL(docPath) && !docPath.startsWith('adminAuditLog/'));
  const landed = Object.fromEntries(added.map((docPath) => [docPath, after[docPath][DISTRICT_FIELD] ?? null]));
  assert.equal(student, null, `createStudentAccount: ${JSON.stringify(student)}`);
  assert.ok(added.includes(`teacherDirectory/${PEOPLE.teacherB}`) && added.includes(`classes/${S.onboardedClassB}`) && added.includes('grades/2999'), JSON.stringify(added));
  // GAP, measured: every record of the new district is stamped with the administrator's own district.
  Object.entries(landed).forEach(([docPath, district]) => assert.equal(district, A, `${docPath} landed in ${district}`));
  saw('3c onboarding B through the tools', { administratorClaim: S.adminDistrict, landed });
  // Undone by hand, and B's people written as a rostering connector would write them, carrying B.
  const batch = db.batch();
  added.forEach((docPath) => batch.delete(db.doc(docPath)));
  batch.set(db.doc(`teacherDirectory/${PEOPLE.teacherB}`), { email: PEOPLE.teacherB, active: true, accessLevel: 'teacher', [DISTRICT_FIELD]: B });
  batch.set(db.doc(`classes/${B_CLASS}`), { name: 'District B Algebra', course: 'algebra1', courseLevel: 'standard', period: '1', status: 'active', teacherOfRecord: PEOPLE.teacherB, [DISTRICT_FIELD]: B });
  batch.set(db.doc(`studentDirectory/${PEOPLE.studentB}`), { email: PEOPLE.studentB, studentId: B_STUDENTS[0], [DISTRICT_FIELD]: B });
  batch.set(db.doc(`studentCredentials/${B_STUDENTS[1]}`), credentialFor(B_STUDENTS[1], { [DISTRICT_FIELD]: B }));
  B_STUDENTS.forEach((id) => batch.set(db.doc(`grades/${id}`), {
    firstName: 'Bea', lastName: `Example${id}`, displayName: `Bea Example${id}`, status: 'active', classId: B_CLASS, classPeriod: '1', assignedTeacherEmail: PEOPLE.teacherB, [DISTRICT_FIELD]: B,
  }));
  await batch.commit();
});

test('3d. B\'s teacher and student sign in, with every switch of the chain on: refused, because the server has no profile for B', async () => {
  await adminAuth.createUser({ email: PEOPLE.teacherB, password: PASSWORD, emailVerified: true });
  await adminAuth.createUser({ email: PEOPLE.studentB, password: PASSWORD, emailVerified: true });
  const teacher = await signInAgain('teacher-b', PEOPLE.teacherB);
  const student = await signInAgain('student-b', PEOPLE.studentB);
  assert.deepEqual(teacher.refusal, { code: 'functions/permission-denied', message: 'This account is not assigned to a district.' });
  assert.deepEqual(student.refusal, { code: 'functions/permission-denied', message: 'This account is not assigned to a district.' });
  assert.equal(teacher.claims.role, undefined, 'no role, so no screen');
  // The PIN sign-in of a B student: refused at the token, after the server has written what it writes on the way.
  const before = await everything();
  const pin = await pinSignIn('student-b-pin', B_STUDENTS[1]);
  assert.deepEqual(pin.refusal, { code: 'functions/permission-denied', message: 'This account is not assigned to a district.' });
  const after = await everything();
  const written = Object.keys(after).filter((docPath) => TOP_LEVEL(docPath) && JSON.stringify(after[docPath]) !== JSON.stringify(before[docPath]));
  const account = await adminAuth.getUser(`student:${B_STUDENTS[1]}`).then((user) => user.customClaims ?? {}, () => null);
  // MEASURED: before the refusal the server wrote B's student's alias into district A. It makes no sign-in account: a
  // student's district is their class's (functions/lib/districtRequest.js studentRecordFromClass, the lead's ruling
  // on R2, on with the claim), decided from B's class before the account is looked up, and B's class names a district
  // the server has no profile for. (Before the ruling the roster row reached the claims, which refused it only after
  // the account was made: an account with no claims.)
  assert.deepEqual(written.map((docPath) => [docPath, after[docPath]?.[DISTRICT_FIELD] ?? null]), [[`studentAliases/${B_STUDENTS[1]}`, A]]);
  assert.equal(account, null, 'no sign-in account is made');
  // With the request's district on (piece 3, through the test hook), the PIN sign-in reads the roster record first and
  // refuses B before writing anything: gap 15 closed behind the switch.
  switches({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true });
  let pinOn;
  let writtenOn;
  try {
    const beforeOn = await everything();
    pinOn = await pinSignIn('student-b-pin-on', B_STUDENTS[1]);
    const afterOn = await everything();
    writtenOn = Object.keys(afterOn).filter((docPath) => JSON.stringify(afterOn[docPath]) !== JSON.stringify(beforeOn[docPath]));
  } finally {
    switches({ stampNewWrites: true, issueDistrictClaim: true });
  }
  assert.deepEqual(pinOn.refusal, { code: 'functions/permission-denied', message: 'This account is not assigned to a district.' });
  assert.deepEqual(writtenOn, [], 'with the request\'s district on, the refused PIN sign-in wrote nothing');
  saw('3d B signs in, claims on', {
    pinWithRequestDistrictOn: { refused: pinOn.refusal.message, written: writtenOn },
    teacher: teacher.refusal.message, student: student.refusal.message, pinStudent: pin.refusal.message,
    pinWritesBeforeRefusal: Object.fromEntries(written.map((docPath) => [docPath.split('/')[0], after[docPath]?.[DISTRICT_FIELD] ?? null])),
    pinAccount: account === null ? 'not created' : account,
  });
});

test('3e. with the claim switch off and stamping on, B\'s teacher signs in: the stamp refuses to move their own staff record into district A (gap 7, closed)', async () => {
  switches({ stampNewWrites: true, issueDistrictClaim: false });
  assert.equal(await districtOf(`teacherDirectory/${PEOPLE.teacherB}`), B);
  const teacher = await signInAgain('teacher-b-2', PEOPLE.teacherB);
  // The sign-in hands the stamp the staff record it already read; the record names B, the request A: refused.
  // (Before piece 4 the merge replaced B with A: the gap this step measured.)
  assert.deepEqual(teacher.refusal, { code: 'functions/permission-denied', message: 'That record belongs to another district.' });
  assert.equal(await districtOf(`teacherDirectory/${PEOPLE.teacherB}`), B, 'the staff record still says district B');
  saw('3e B signs in, claims off, stamping on', { staffRecordBefore: B, staffRecordAfter: B, signIn: teacher.refusal.message });
  switches({ stampNewWrites: true, issueDistrictClaim: true });
});

/* ---- 4. both present: what keeps B out of A ------------------------------ */

test('4a. callables, B\'s teacher with a session that carries district B (one the server cannot issue today): what reaches A', async () => {
  // Claims set by hand: the server would refuse to issue them (3d). This is the session enforcement will see.
  S.teacherB = await signedIn({ label: 'teacher-b-claimed', email: 'teacher.b2@rehearsal-b.test', claims: { role: 'teacher', [DISTRICT_FIELD]: B } });
  await db.doc('teacherDirectory/teacher.b2@rehearsal-b.test').set({ email: 'teacher.b2@rehearsal-b.test', active: true, accessLevel: 'teacher', [DISTRICT_FIELD]: B });
  const classes = await S.teacherB.call('listClasses', {});
  const ids = classes.classes.map((entry) => entry.id ?? entry.classId);
  assert.ok(ids.includes(A_CLASS), 'MEASURED: listClasses hands district A\'s classes to district B\'s teacher');
  const rename = await refusalOf(S.teacherB.call('setStudentName', { studentId: A_STUDENTS[0], firstName: 'Changed', lastName: 'Name' }));
  assert.equal(rename?.code, 'functions/permission-denied', `setStudentName: ${JSON.stringify(rename)}`);
  const signIn = await refusalOf(S.teacherB.call('resolveSignedInRole', {}));
  assert.equal(signIn?.message, 'This account is not assigned to a district.', 'every call that stamps refuses a district the server has no profile for');
  const own = await S.teacherA3.call('listClasses', {});
  assert.ok(own.classes.some((entry) => (entry.id ?? entry.classId) === A_CLASS), 'control: A\'s own teacher');
  saw('4a callables', { listClasses: `reaches A (${ids.filter((id) => !id.startsWith('reh-b')).length} of A's classes)`, setStudentName: rename.code, resolveSignedInRole: signIn.message });
});

test('4b. the browser, under the rules with their switch on (step 3a) and off: B\'s teacher and student against A\'s records, with A\'s own as the control', async () => {
  const bTeacher = firestoreOf(S.teacherB);
  const bStudent = await signedIn({ label: 'student-b-claimed', email: 'student.two@rehearsal-b.test', claims: { role: 'student', studentId: B_STUDENTS[1], [DISTRICT_FIELD]: B } });
  const bStudentFs = firestoreOf(bStudent);
  const aTeacher = firestoreOf(S.teacherA3);
  const readCells = async () => ({
    'B teacher: grades of an A student': await browserRead(bTeacher, `grades/${A_STUDENTS[0]}`),
    'B teacher: an A class': await browserRead(bTeacher, `classes/${A_CLASS}`),
    'B teacher: an A assignment': await browserRead(bTeacher, `assignments/${A_ASSIGNMENT}`),
    'B teacher: district A\'s record': await browserRead(bTeacher, `districts/${A}`),
    'B student: grades of an A student': await browserRead(bStudentFs, `grades/${A_STUDENTS[0]}`),
    'B student: an A class': await browserRead(bStudentFs, `classes/${A_CLASS}`),
    'control, A teacher: grades of an A student': await browserRead(aTeacher, `grades/${A_STUDENTS[0]}`),
    'control, A teacher: an A class': await browserRead(aTeacher, `classes/${A_CLASS}`),
    'control, B student: own grades': await browserRead(bStudentFs, `grades/${B_STUDENTS[1]}`),
  });
  const flag = db.doc('platformFlags/districtTenancy');
  assert.equal((await flag.get()).data()?.enforced, true, 'step 3a turned it on before B\'s record');
  const apart = {
    'B teacher: grades of an A student': 'refused (permission-denied)',
    'B teacher: an A class': 'refused (permission-denied)',
    'B teacher: an A assignment': 'refused (permission-denied)',
    'B teacher: district A\'s record': 'refused (permission-denied)',
    'B student: grades of an A student': 'refused (permission-denied)',
    'B student: an A class': 'refused (permission-denied)',
    'control, A teacher: grades of an A student': 'read',
    'control, A teacher: an A class': 'read',
    'control, B student: own grades': 'read',
  };
  const on = await readCells();
  assert.deepEqual(on, apart);
  let off;
  await flag.update({ enforced: false });
  try { off = await readCells(); } finally { await flag.update({ enforced: true }); }
  assert.deepEqual(off, {
    'B teacher: grades of an A student': 'refused (permission-denied)',
    'B teacher: an A class': 'read',
    'B teacher: an A assignment': 'read',
    'B teacher: district A\'s record': 'refused (permission-denied)',
    'B student: grades of an A student': 'refused (permission-denied)',
    'B student: an A class': 'read',
    'control, A teacher: grades of an A student': 'read',
    'control, A teacher: an A class': 'read',
    'control, B student: own grades': 'read',
  });
  assert.deepEqual(await readCells(), apart, 'and apart again');
  saw('4b rules', { on, off });
});

test('4c. a district marked suspended: served today; with refuseInactiveDistrict on (gap 12), B\'s teacher and PIN student are refused at sign-in and at the wrapper, and A is untouched', async () => {
  await db.doc(`districts/${B}`).update({ status: 'suspended' });
  assert.deepEqual(await reader().districtAllowsSignIn(B), { allowed: false, code: 'suspended', reason: 'This district\'s access is suspended.' });
  const classes = await refusalOf(S.teacherB.call('listClasses', {}));
  assert.equal(classes, null, 'MEASURED, switch off: B\'s teacher is still answered');

  const REFUSED = { code: 'functions/permission-denied', message: INACTIVE_DISTRICT_REFUSAL };
  switches({ stampNewWrites: true, issueDistrictClaim: true, refuseInactiveDistrict: true });
  let seen;
  try {
    // At sign-in: B's teacher (their staff record says B) and B's PIN student (their roster record says B).
    const claimsBefore = (await adminAuth.getUserByEmail(PEOPLE.teacherB)).customClaims ?? {};
    const teacher = await signInAgain('teacher-b-4c', PEOPLE.teacherB);
    assert.deepEqual(teacher.refusal, REFUSED);
    assert.deepEqual((await adminAuth.getUserByEmail(PEOPLE.teacherB)).customClaims ?? {}, claimsBefore, 'the refused sign-in set no claims');
    const pin = await pinSignIn('student-b-pin-4c', B_STUDENTS[1]);
    assert.deepEqual(pin.refusal, REFUSED);
    // At the wrapper: B's teacher with a session that carries B, before any handler runs.
    assert.deepEqual(await refusalOf(S.teacherB.call('listClasses', {})), REFUSED);
    // A is untouched: its teacher signs in and is answered, its PIN student signs in with A on the token.
    const teacherA = await signInAgain('teacher-a-4c', PEOPLE.teacherA);
    assert.equal(teacherA.refusal, null);
    assert.equal(teacherA.claims[DISTRICT_FIELD], A);
    assert.ok((await teacherA.call('listClasses', {})).classes.some((entry) => (entry.id ?? entry.classId) === A_CLASS));
    const pinA = await pinSignIn('student-a-pin-4c', A_STUDENTS[1]);
    assert.equal(pinA.refusal, null, JSON.stringify(pinA.refusal));
    assert.equal(pinA.minted[DISTRICT_FIELD], A);
    seen = { teacherSignIn: teacher.refusal.message, pinSignIn: pin.refusal.message, wrapper: 'refused before the handler', controlA: 'teacher and PIN student served' };
  } finally {
    switches({ stampNewWrites: true, issueDistrictClaim: true });
    await db.doc(`districts/${B}`).update({ status: 'active' });
    // The server keeps a district's record a minute per instance; the next step must see B active again.
    clearDistrictRecordCache();
  }
  saw('4c suspended', { reader: 'suspended, not allowed', switchOff: 'listClasses still answered', refuseInactiveDistrictOn: seen });
});

test('4d. a B teacher gives a B student a reward, written by a shared store that is handed no caller: stamped A today; with the request\'s district on, refused while B is not known; with B known from its record (piece 5), stamped B', async () => {
  // B's teacher, signed in as today's sign-in leaves them after 3e: role teacher, no label. Their staff record says B.
  const client = browser('teacher-b-plain');
  await signInWithEmailAndPassword(client.auth, PEOPLE.teacherB, PASSWORD);
  assert.equal((await tokenClaims(client.auth.currentUser))[DISTRICT_FIELD], undefined);
  assert.equal(await districtOf(`teacherDirectory/${PEOPLE.teacherB}`), B);
  const award = (session, studentId, classId, requestId) => session.call('awardRewardGrant', { studentId, classId, rewardCode: 'practicePass', requestId });
  const grantDistrict = async (answer) => districtOf(`rewardGrants/${answer.grantId}`);

  // Today (every switch of the chain on, the request's district off): the store stamps the current district.
  const today = await award(client, B_STUDENTS[0], B_CLASS, 'reh-4d-today');
  assert.equal(await grantDistrict(today), A, 'MEASURED: B\'s reward is stamped district A');

  // The request's district on (piece 2, through the test hook): the wrapper reads the teacher's own record, says B,
  // and B is not a district the server knows yet (piece 5), so the write is refused rather than put in A.
  switches({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true });
  try {
    const refused = await refusalOf(award(client, B_STUDENTS[0], B_CLASS, 'reh-4d-on'));
    assert.deepEqual(refused, { code: 'functions/permission-denied', message: 'This account is not assigned to a district.' });
    // Control: A's teacher, with A's label, gives A's student a reward: stamped A.
    const control = await award(S.teacherA3, A_STUDENTS[0], A_CLASS, 'reh-4d-control');
    assert.equal(await grantDistrict(control), A);

    // Piece 5: B is known from its active record (knownDistrictsFromRecords, through the test hook). The same
    // reward is now written, and stamped B; A's control is still A.
    switches({ stampNewWrites: true, issueDistrictClaim: true, requestDistrictFromAccount: true, knownDistrictsFromRecords: true });
    const known = await award(client, B_STUDENTS[0], B_CLASS, 'reh-4d-known');
    assert.equal(await grantDistrict(known), B, 'B\'s reward is stamped B');
    const controlKnown = await award(S.teacherA3, A_STUDENTS[0], A_CLASS, 'reh-4d-control-known');
    assert.equal(await grantDistrict(controlKnown), A);
    saw('4d reward through a shared store', { today: A, requestDistrictOn: refused.message, controlA: A, bKnownFromRecord: B, controlAKnown: A });
  } finally {
    switches({ stampNewWrites: true, issueDistrictClaim: true });
  }
});

test('4e. stamping on, a district-A request over a record stored as district B: a writer that hands in the record it read is refused, with nothing written, and succeeds on an A record (piece 4b)', async () => {
  // Stamping and the label are on (as 4d leaves them). Each record below is where an A caller's own request writes,
  // stored as B's. Three writers that hand the stamp the record they read in the same transaction, one for each kind
  // of caller: an administrator's, a teacher's and a student's.
  const unchanged = async (docPath, before, what) => assert.deepEqual(await data(docPath), before, `${what}: nothing written`);
  const refusedAsB = { code: 'functions/permission-denied', message: 'That record belongs to another district.' };

  // An administrator gives an A student an attendance extension; the student's private record for the assignment
  // (stored B) is replaced. (A Class Points award was tried first: its account write carries the stored account's own
  // fields forward, district included, so the stamp refuses it whatever is handed in. It proves nothing about the
  // hand-in, and is not used.)
  const override = `${STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION}/${studentAssignmentOverrideId(A_STUDENTS[0], A_ASSIGNMENT)}`;
  await db.doc(override).set({ schemaVersion: 1, studentId: A_STUDENTS[0], assignmentId: A_ASSIGNMENT, [DISTRICT_FIELD]: B });
  const overrideB = await data(override);
  const grants = () => db.collection(`grades/${A_STUDENTS[0]}/attendanceExtensionGrants`).get().then((found) => found.size);
  const grantsBefore = await grants();
  // A fixed cutoff, years ahead: nothing here depends on today's date.
  const extend = () => S.admin.call('applyStudentAttendanceExtension', {
    classId: A_CLASS, studentId: A_STUDENTS[0], assignmentId: A_ASSIGNMENT, proposedLateDueAtMs: Date.UTC(2030, 0, 15, 22), extension: {},
  });
  assert.deepEqual(await refusalOf(extend()), refusedAsB, 'the administrator\'s extension over a B record');
  await unchanged(override, overrideB, 'the student\'s record');
  assert.equal(await grants(), grantsBefore, 'no grant either: the transaction is refused whole');

  // A teacher saves their class's reward list; the class's catalog (stored B) is replaced.
  const catalog = `classRewardCatalogs/${A_CLASS}`;
  await db.doc(catalog).set({ schemaVersion: 1, classId: A_CLASS, items: [], revision: 3, [DISTRICT_FIELD]: B });
  const catalogB = await data(catalog);
  const save = () => S.teacherA3.call('saveClassRewardCatalog', { classId: A_CLASS, items: [] });
  assert.deepEqual(await refusalOf(save()), refusedAsB, 'the teacher\'s save over a B catalog');
  await unchanged(catalog, catalogB, 'the catalog');

  // A student saves their own CCMR plan; their plan (stored B) is replaced.
  const plan = `studentCcmrPlans/${A_STUDENTS[0]}`;
  await db.doc(plan).set({ schemaVersion: 1, studentId: A_STUDENTS[0], goals: [], testDate: null, testFramework: null, [DISTRICT_FIELD]: B });
  const planB = await data(plan);
  const choose = () => S.studentA.call('setMyCcmrPlan', { goals: [{ framework: 'act' }] });
  assert.deepEqual(await refusalOf(choose()), refusedAsB, 'the student\'s plan over a B plan');
  await unchanged(plan, planB, 'the plan');

  // The same three over the same records stored as A: each is written, and stamped A.
  for (const docPath of [override, catalog, plan]) await db.doc(docPath).update({ [DISTRICT_FIELD]: A });
  await extend();
  await save();
  await choose();
  assert.equal(await grants(), grantsBefore + 1, 'the extension is written');
  assert.deepEqual([await districtOf(override), await districtOf(catalog), await districtOf(plan)], [A, A, A]);
  assert.deepEqual((await data(plan)).goals.map((goal) => goal.framework), ['act'], 'the plan is written');

  // A PIN setup rewrites the student's sign-in credential. It was one of those that read a copy and did not hand it
  // in; now it reads the credential in the transaction that writes it, and is refused like the three above.
  const credential = `studentCredentials/${A_STUDENTS[1]}`;
  const credentialBefore = await data(credential);
  try {
    // Reset today: a reset stands for a week.
    await db.doc(credential).set({ ...credentialFor(A_STUDENTS[1], { resetRequired: true, updatedAt: new Date() }), [DISTRICT_FIELD]: B });
    const credentialB = await data(credential);
    const { code: classCode } = await S.teacherA3.call('issueClassJoinCode', { classId: A_CLASS });
    const setup = browser('student-a-pin-4e');
    // A new PIN, as a student whose PIN was reset chooses one (the shared PIN is too easy for a new one).
    const setUp = () => setup.call('studentSignIn', { studentId: A_STUDENTS[1], passcode: '5813', classCode });
    assert.deepEqual(await refusalOf(setUp()), refusedAsB, 'the PIN setup over a B credential');
    await unchanged(credential, credentialB, 'the credential');
    // The same credential stored as A: the student is set up, and it stays A.
    await db.doc(credential).update({ [DISTRICT_FIELD]: A });
    assert.equal(typeof (await setUp()).token, 'string', 'the setup signs the student in');
    const credentialAfter = await data(credential);
    assert.deepEqual([credentialAfter[DISTRICT_FIELD], credentialAfter.resetRequired], [A, false]);
  } finally {
    // Put back what this part changed: the credential as it was (later steps sign in with it), and no join code left.
    await db.doc(credential).set(credentialBefore);
    for (const entry of (await db.collection(authLib.JOIN_CODE_COLLECTION).where('classId', '==', A_CLASS).get()).docs) await entry.ref.delete();
  }
  saw('4e stored-record refusal', { admin: refusedAsB.message, teacher: refusedAsB.message, student: refusedAsB.message, pinSetup: refusedAsB.message, onA: [A, A, A, A] });
});

/* ---- 5. backward: each undo as the runbooks state it --------------------- */

test('5a. undo B: delete its two records; A\'s tools no longer refuse, but the backfill stops at B\'s first record', async () => {
  await db.recursiveDelete(db.doc(`districts/${B}`));
  assert.deepEqual(await reader().listActiveDistrictIds(), [A]);
  const run = backfill('classes');
  // MEASURED: the record is gone, B's people and classes are not, and a backfill for A stops at the first of them (B5).
  assert.equal(run.status, 1);
  assert.deepEqual([run.report.outcome, run.report.stoppedAt], ['stopped', `classes/${B_CLASS}`]);
  saw('5a undo B', { active: [A], backfillForA: `${run.report.outcome} at ${run.report.stoppedAt}` });
});

// B's end, with the real tools, shared by 5a2 to 5a4.
const endedAt = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
const markEnded = async () => {
  // A real district is marked with today's UTC date only (Q138): the earlier day is refused.
  const earlier = tool('scripts/mark-district-ended.mjs', ['--project', PROJECT, '--district', B, '--ended-at', endedAt]);
  assert.equal(earlier.status, 1, earlier.stdout);
  assert.match(earlier.stderr, /is earlier than today/);
  const today = new Date().toISOString().slice(0, 10);
  const dryMark = tool('scripts/mark-district-ended.mjs', ['--project', PROJECT, '--district', B, '--ended-at', today]);
  assert.equal(dryMark.status, 0, dryMark.stderr);
  const fingerprint = /PLAN FINGERPRINT: ([0-9a-f]{16})/.exec(dryMark.stdout)[1];
  const mark = tool('scripts/mark-district-ended.mjs', ['--project', PROJECT, '--district', B, '--ended-at', today,
    '--execute', '--confirm-project', PROJECT, '--plan', fingerprint, '--operator', 'Rehearsal Operator', '--out', newOut('end-mark-b'), '--i-understand-this-writes']);
  assert.equal(mark.status, 0, `${mark.stdout}\n${mark.stderr}`);
  // THE FIXTURE: 60 days pass (a rehearsal cannot wait them), written straight to the record, not through a tool.
  await db.doc(`districts/${B}`).update({ endedAt });
};
const exportB = () => {
  const dir = newOut('export-b');
  return { dir, run: tool('scripts/export-district-data.mjs', ['--district', B, '--execute', '--project', PROJECT, '--out', dir, '--operator', 'Rehearsal Operator']) };
};

test('5a2. B\'s record again, to end it: refused while A is not complete (gap 8), written once A is backfilled and counted; then marked ended', async () => {
  // Gap 8 (closed) meeting round two's ending of B: B's record is refused while A has records with no district.
  await assert.rejects(writeDistrictRecord({ db, profile: recordOfB(), execute: true, project: PROJECT }), /Another district already has a record[\s\S]*No completeness report was given/);
  const first = countAll();
  const left = leftWithoutDistrict(first.report);
  const backfilled = {};
  if (left.length) {
    assert.equal(first.status, 1, first.stdout);
    await assert.rejects(writeDistrictRecord({ db, profile: recordOfB(), execute: true, project: PROJECT, completeness: first.report }), /Records without a district remain/);
    for (const collection of left) {
      const run = backfill(collection);
      backfilled[collection] = `${run.report.outcome}${run.report.stoppedAt ? ` at ${run.report.stoppedAt}` : ''}, ${run.report.counters.stamped} stamped`;
    }
  }
  const complete = countAll();
  assert.equal(complete.status, 0, `${JSON.stringify(backfilled)}\n${complete.stdout}`);
  assert.equal(complete.report.withoutDistrict, 0);
  assert.equal((await writeDistrictRecord({ db, profile: recordOfB(), execute: true, project: PROJECT, completeness: complete.report })).outcome, 'written');
  await markEnded();
  assert.deepEqual([(await data(`districts/${B}`)).status, (await data(`districts/${B}`)).endedAt], ['ended', endedAt]);
  saw('5a2 B again, to end it', { refused: left.length ? 'no completeness report, then a report with records left (gap 8)' : 'no completeness report (gap 8); A was already complete since 3a', leftInA: left, backfilled, written: 'with A counted complete', markedEndedWith: 'scripts/mark-district-ended.mjs' });
});

test('5a3. B\'s export is not complete while any record of the database has no district: one stray record refuses it', async () => {
  // Round two's finding, kept: the export (and with it the purge) refuses while ANY record lacks a district.
  const stray = 'studentAliases/reh-stray-no-district';
  await db.doc(stray).set({ studentId: 'reh-stray', createdAt: 'rehearsal' });
  const first = exportB();
  assert.equal(first.run.status, 1);
  assert.match(first.run.stdout + first.run.stderr, /THIS EXPORT IS NOT COMPLETE/);
  assert.match(first.run.stdout + first.run.stderr, /studentAliases: 1 record/);
  await db.doc(stray).delete();
  saw('5a3 export with one stray record', { export: 'not complete: studentAliases 1 without a district', then: 'the stray record removed' });
});

test('5a4. ending B: exported, checked, purged; then its record deleted; A\'s backfill then completes', async () => {
  const { dir: exportDir, run: exported } = exportB();
  assert.equal(exported.status, 0, `${exported.stdout}\n${exported.stderr}`);
  const verified = tool('scripts/verify-district-export.mjs', [exportDir]);
  assert.equal(verified.status, 0, `${verified.stdout}\n${verified.stderr}`);
  const dry = tool('scripts/purge-district-data.mjs', ['--district', B, '--export', exportDir]);
  assert.equal(dry.status, 0, `${dry.stdout}\n${dry.stderr}`);
  const accountsDry = tool('scripts/purge-district-accounts.mjs', ['--district', B, '--export', exportDir]);
  assert.equal(accountsDry.status, 0, `${accountsDry.stdout}\n${accountsDry.stderr}`);
  const before = await everything();
  const purged = tool('scripts/purge-district-data.mjs', ['--district', B, '--export', exportDir, '--execute', '--project', PROJECT,
    '--i-understand-this-deletes', '--operator', 'Rehearsal Operator', '--out', newOut('certificate-b')]);
  assert.equal(purged.status, 0, `${purged.stdout}\n${purged.stderr}`);
  const after = await everything();
  const deleted = Object.keys(before).filter((docPath) => !Object.hasOwn(after, docPath));
  // Every record that said B is gone, and nothing that said A or nothing.
  deleted.forEach((docPath) => assert.ok(!TOP_LEVEL(docPath) || before[docPath][DISTRICT_FIELD] === B || docPath.startsWith('districts/'), `${docPath} was deleted`));
  const leftOfB = Object.keys(after).filter((docPath) => after[docPath][DISTRICT_FIELD] === B);
  assert.deepEqual(leftOfB, [], 'no record saying B is left');
  // MEASURED: what the purge cannot see, because it does not say B: the alias the refused PIN sign-in wrote into A (3d).
  assert.equal(after[`studentAliases/${B_STUDENTS[1]}`]?.[DISTRICT_FIELD], A);
  // B's sign-in accounts and stored files (runbook H, step 5; gap 18): two runs. The first writes the list and
  // deletes nothing; the second, with the list's sha256, deletes exactly that list.
  const isB = (user) => (user.email ?? '').endsWith('rehearsal-b.test') || B_STUDENTS.some((id) => user.uid === `student:${id}`);
  const users = async () => (await adminAuth.listUsers(1000)).users;
  const usersBefore = await users();
  const bBefore = usersBefore.filter(isB).map((user) => user.uid).sort();
  const accountsOut = newOut('accounts-b');
  const accountsRun = ['--district', B, '--export', exportDir, '--execute', '--project', PROJECT, '--bucket', `${PROJECT}.appspot.com`,
    '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--operator', 'Rehearsal Operator', '--out', accountsOut];
  const planning = tool('scripts/purge-district-accounts.mjs', accountsRun);
  assert.equal(planning.status, 0, `${planning.stdout}\n${planning.stderr}`);
  assert.match(planning.stdout, /^PLAN WRITTEN\. Nothing was deleted\./);
  assert.ok(!bBefore.some((uid) => `${planning.stdout}${planning.stderr}`.includes(uid)), 'no account is named on the screen');
  assert.deepEqual((await users()).map((user) => user.uid).sort(), usersBefore.map((user) => user.uid).sort(), 'the planning run deletes nothing');
  const plannedList = JSON.parse(fs.readFileSync(path.join(accountsOut, 'account-purge-plan.json'), 'utf8'));
  const sha = /--plan ([0-9a-f]{64})/.exec(planning.stdout)[1];
  const accountsPurged = tool('scripts/purge-district-accounts.mjs', [...accountsRun, '--plan', sha]);
  assert.equal(accountsPurged.status, 0, `${accountsPurged.stdout}\n${accountsPurged.stderr}`);
  assert.match(accountsPurged.stderr, /^Backend: the EMULATORS \(Firestore at [^,]+, Auth at [^,]+, Storage at [^)]+\) for /m);
  const usersAfter = await users();
  const goneUids = usersBefore.map((user) => user.uid).filter((uid) => !usersAfter.some((user) => user.uid === uid)).sort();
  assert.deepEqual(goneUids, [...plannedList.accounts].sort(), 'exactly the reviewed list is deleted');
  assert.ok(goneUids.every((uid) => bBefore.includes(uid)), 'only B\'s accounts');
  const accountsLeft = usersAfter.filter(isB).map((user) => user.uid).sort();
  // MEASURED: the purge proves none of B's four accounts, so it deletes none. B's people were written by hand here,
  // as no server path makes another district's people (gap 6): B's staff record carries no uid, so its teacher's
  // account is no one's it can prove; an account with an email is never a provable student account; and the session
  // account of 4b, which names the student in its claims, is listed as unproven. The certificate says why. (The PIN
  // student has no sign-in account: its sign-ins were refused from its class before one was made, 3d and 4c, the
  // lead's ruling on R2. Before the ruling one was made with no claims, and listed as unproven too: "Its claims do
  // not say it is the student".)
  assert.deepEqual([plannedList.accounts, plannedList.files], [[], []], 'nothing of B\'s is provable from its export');
  assert.deepEqual(accountsLeft, bBefore, 'all four of B\'s sign-in accounts stay');
  assert.equal(bBefore.includes(`student:${B_STUDENTS[1]}`), false, 'the refused PIN sign-ins made no account');
  const certificate = JSON.parse(fs.readFileSync(path.join(accountsOut, 'account-deletion-certificate.json'), 'utf8'));
  assert.deepEqual(certificate.notDeleted.unproven.map((entry) => entry.why).sort(), [
    `Its claims name the district's student "2002", but it is not that student's sign-in account (student:<ID>).`,
  ]);
  // The record goes last (the record's own undo), and A's backfill now runs to the end.
  await db.recursiveDelete(db.doc(`districts/${B}`));
  const clean = backfill('classes');
  assert.equal(clean.status, 0, clean.stderr);
  saw('5a4 end B with the tools', {
    deletedTopLevel: deleted.filter(TOP_LEVEL).length, deletedUnder: deleted.filter((docPath) => !TOP_LEVEL(docPath)).length,
    leftSayingB: 0, leftInA: [`studentAliases/${B_STUDENTS[1]}`], signInAccountsDeleted: goneUids.length, signInAccountsLeft: accountsLeft.length, unproven: certificate.notDeleted.unproven.length, backfillForA: clean.report.outcome,
  });
});

test('5b. undo the claim: switch off; labels already given stay on the accounts and the sessions', async () => {
  switches({ stampNewWrites: true, issueDistrictClaim: false });
  const again = await signInAgain('teacher-a-4', PEOPLE.teacherA);
  assert.equal(again.refusal, null);
  assert.equal(again.claims[DISTRICT_FIELD], A, 'the label stays (the runbook says so: "labels already written are ignored")');
  assert.equal((await tokenClaims(S.studentA.auth.currentUser))[DISTRICT_FIELD], A);
  // A PIN student signs in again with the switch off: the server mints a token, and sets the account's claims, without the label.
  const pin = await pinSignIn('student-a-pin-3', A_STUDENTS[1]);
  assert.equal(pin.refusal, null);
  const pinToken = pin.minted[DISTRICT_FIELD] ?? null;
  assert.equal(pin.claims[DISTRICT_FIELD] ?? null, null, 'nor does the new session');
  const pinAccount = (await adminAuth.getUser(`student:${A_STUDENTS[1]}`)).customClaims[DISTRICT_FIELD] ?? null;
  assert.deepEqual({ pinToken, pinAccount }, { pinToken: null, pinAccount: null }, 'MEASURED: a PIN sign-in after the switch is off removes the label from the account and the new session');
  saw('5b undo claims', { teacherLabelAfterSwitchOff: A, studentLabel: A, pinSignInAfterSwitchOff: { token: pinToken, account: pinAccount }, toolToRemoveLabels: 'none' });
});

test('5c. undo stamping: switch off; new records carry no district; old stamps stay', async () => {
  switches(null);
  const made = await S.admin.call('saveClass', { name: 'Algebra I, period 3', period: '3', teacherOfRecord: PEOPLE.teacherA });
  const id = made.classId ?? made.class?.id ?? made.id;
  assert.equal(await districtOf(`classes/${id}`), null);
  assert.equal(await districtOf(`classes/${S.newClassA}`), A);
  saw('5c undo stamping', { newRecord: null, earlierStamp: A });
});

test('5d. undo the backfill with its own tool, after stamping is off as its runbook says: the class the backfill stamped loses the field; the class the server stamped keeps it; nothing else moves (gap 10, closed)', async () => {
  // The run of 2c that stamped A's class lists what it stamped beside its report (the connectors lane, dd506e8e).
  const report = JSON.parse(fs.readFileSync(path.join(S.classesBackfillOut, BACKFILL_REPORT_FILE), 'utf8'));
  assert.equal(report.stampedList?.lines >= 1, true, `the report names its list of stamped records: ${JSON.stringify(report.stampedList)}`);
  const args = ['--from', S.classesBackfillOut, '--project', PROJECT, '--district', A, '--collection', 'classes'];
  const before = await everything();
  // Stamping is off in this process since 5c; the tool is told so by its variable. As shipped (release R1: stamping
  // on in the checkout) the undo refuses, writing nothing.
  const stampingOff = { [EMULATOR_STAMPING_VARIABLE]: 'off' };
  const executeArgs = ['--execute', ...args, '--confirm-project', PROJECT, '--operator', 'Rehearsal Operator', '--i-understand-this-writes', '--pause-ms', '0'];
  const asShipped = tool('scripts/undo-district-backfill.mjs', [...executeArgs, '--out', newOut('undo-classes-as-shipped')]);
  assert.equal(asShipped.status, 2, asShipped.stdout);
  assert.match(asShipped.stderr, /Stamping of new records is on\. Undoing now would be undone by the next save of each record: the field would come straight back\. Turn stamping off first\./);
  assert.deepEqual(await everything(), before, 'refused, it wrote nothing');
  const dry = tool('scripts/undo-district-backfill.mjs', args, stampingOff);
  assert.equal(dry.status, 0, `${dry.stdout}\n${dry.stderr}`);
  assert.deepEqual(await everything(), before, 'the dry run wrote nothing');
  const run = tool('scripts/undo-district-backfill.mjs', [...executeArgs, '--out', newOut('undo-classes')], stampingOff);
  assert.equal(run.status, 0, `${run.stdout}\n${run.stderr}`);
  const after = await everything();
  const changed = Object.keys(after).filter((docPath) => JSON.stringify(after[docPath]) !== JSON.stringify(before[docPath]));
  assert.deepEqual(changed, [`classes/${A_CLASS}`], 'only the record the backfill stamped');
  const { [DISTRICT_FIELD]: removed, ...rest } = before[`classes/${A_CLASS}`];
  assert.equal(removed, A);
  assert.deepEqual(after[`classes/${A_CLASS}`], rest, 'it lost the field and nothing else');
  assert.equal(await districtOf(`classes/${S.newClassA}`), A, 'the class the server stamped when it was made keeps its stamp');
  saw('5d undo backfill', { tool: 'scripts/undo-district-backfill.mjs', lostTheField: [`classes/${A_CLASS}`], keptWriterStamp: `classes/${S.newClassA}` });
});

test('5e. undo the record: delete it; the reader finds none; teachers and students are served as before', async () => {
  await db.recursiveDelete(db.doc(`districts/${A}`));
  assert.deepEqual(await reader().districtAllowsSignIn(A), { allowed: false, code: 'no-record', reason: 'There is no record for this district.' });
  const again = await signInAgain('teacher-a-5', PEOPLE.teacherA);
  assert.equal(again.refusal, null);
  const classes = visibleClasses(await again.call('listClasses', {}));
  assert.deepEqual(classes.filter((entry) => (entry.id ?? entry.classId) === A_CLASS), S.classesToday);
  const backfillNow = backfill('classes');
  assert.match(backfillNow.stderr, new RegExp(`There is no record for the district "${A}"`));
  saw('5e undo record', { reader: 'no-record', teacherView: 'as today', backfill: 'refused: no record' });
});

/* ---- 6. the fresh start's purge ---------------------------------------------- */

test('6. the fresh start\'s student purge (runbook step 4), on A after every undo: planned (nothing deleted), then carried out with the kept records; no roster row left; the teacher\'s class, assignment and directory entry as they were', async () => {
  // One kept record of each kind the district may have to keep, for one of A's students (the fixture has none):
  // the owner's decision (--delete-kept-records) deletes them with the student.
  const keptRecords = ['parentContactLogs', 'familyMessages', 'disciplineIncidents'].map((name) => `${name}/rehearsal-kept-${name}`);
  for (const place of keptRecords) await db.doc(place).set({ studentId: A_STUDENTS[0], note: 'a made-up kept record', [DISTRICT_FIELD]: A });
  const before = await everything();
  const roster = Object.keys(before).filter((place) => TOP_LEVEL(place) && place.startsWith('grades/'));
  assert.ok(roster.length >= A_STUDENTS.length, `A's students are on the roster (${roster.length})`);
  for (const place of keptRecords) assert.ok(before[place], `${place} is there before the purge`);
  const out = newOut('purge');
  const base = ['--project', PROJECT, '--confirm-project', PROJECT, '--district', A, '--assume-current-district', '--delete-kept-records', '--out', out];
  const planned = tool('scripts/purge-students.mjs', base);
  assert.equal(planned.status, 0, planned.stdout + planned.stderr);
  assert.deepEqual(await everything(), before, 'the plan deletes nothing');
  const sha = planned.stdout.match(/--plan ([0-9a-f]{64})/)[1];
  const count = Number(planned.stdout.match(/(\d+) student\(s\) in/)[1]);
  assert.equal(count, roster.length, 'every roster row is A\'s (B was ended and purged in 5a4)');
  const done = tool('scripts/purge-students.mjs', [...base, '--execute', '--plan', sha, '--i-understand-this-deletes', '--operator', 'Rehearsal Operator',
    '--operator-email', 'operator@example.test', '--managed-export', 'projects/demo/operations/rehearsal-export', '--kept-records-confirmation', `DELETE KEPT RECORDS OF ${count} STUDENTS`]);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.match(done.stdout, new RegExp(`DONE: ${count} of ${count} student\\(s\\) finished; 0 failed\\.`));
  const after = await everything();
  assert.deepEqual(Object.keys(after).filter((place) => place.startsWith('grades/')), [], 'no roster row, and nothing under one, is left');
  assert.deepEqual(keptRecords.filter((place) => after[place]), [], 'the kept records went too (the owner\'s decision)');
  for (const place of [`classes/${A_CLASS}`, `teacherDirectory/${PEOPLE.teacherA}`]) assert.deepEqual(after[place], before[place], `${place} is as it was`);
  // The assignment is the teacher's, as it was, less the purged students' own entries in it (an extension given in
  // 4d's world): the rule takes a deleted student out of a shared record.
  const purged = roster.map((place) => place.split('/')[1]);
  const assignment = before[`assignments/${A_ASSIGNMENT}`];
  assert.ok(Object.keys(assignment.studentOverrides ?? {}).some((id) => purged.includes(id)), 'the assignment held a purged student\'s entry');
  assert.deepEqual(after[`assignments/${A_ASSIGNMENT}`], {
    ...assignment, studentOverrides: Object.fromEntries(Object.entries(assignment.studentOverrides).filter(([id]) => !purged.includes(id))),
  }, 'the assignment is as it was, less the purged students\' entries');
  const teacher = await signInAgain('teacher-a-6', PEOPLE.teacherA);
  assert.equal(teacher.refusal, null);
  const classes = visibleClasses(await teacher.call('listClasses', {}));
  assert.ok(classes.some((entry) => (entry.id ?? entry.classId) === A_CLASS), 'the teacher still has the class');
  saw('6 purge', { planned: count, deleted: count, keptRecords: 'deleted (the owner\'s decision)', teacherContent: 'as it was (the assignment less the purged students\' entries)', teacherSignIn: 'served' });
});
