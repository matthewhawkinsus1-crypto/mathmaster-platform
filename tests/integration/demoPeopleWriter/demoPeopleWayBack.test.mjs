// THE DEMO PEOPLE WRITER'S WAY BACK, REHEARSED ON THE EMULATORS (Firestore, Auth and Storage), BEFORE THE WRITER
// IS EVER RUN FOR REAL (docs/plans/2026-12-19-people-writer-and-its-way-back.md; the demo page's D7).
//
//   npm run test:demo-people-writer:emulator
//
// A made-up second district (mathmaster-demo, demo: true) beside the first district. The writer puts in its
// training teachers, classes and spare students; a training teacher signs in and issues a class code, and a
// trainee signs in with a spare id and that code and chooses a PIN, through the real callables
// (tests/integration/callableBoundaries/callableHost.mjs). Then the way back, with the real tools, as an operator
// types them, in order:
//   1. scripts/mark-district-ended.mjs   (dry run, then --execute; the receipt)
//   2. scripts/export-district-data.mjs  (then scripts/verify-district-export.mjs)
//   3. scripts/purge-district-data.mjs   (dry run, then --execute; the certificate)
//   4. scripts/purge-district-accounts.mjs (the list, then --plan <sha256>; the certificate)
// Held: after it, no record of the demo district is left but its own ended record (which the purge keeps), no
// sign-in account of its people is left, and every record and every sign-in account of the first district is
// byte for byte as it was (counted collection by collection, before and after); each sign-in account is compared
// whole, all but its last sign-in and last refresh times.
//
// The demo district's record waits 0 days (Q121), so the whole way back is done the day its contract ends. A district
// shaped like a real one (written from a profile file, not marked demo) stands beside them and still waits 30.
//
// The switches are the demo's world (R1 to R7 on), turned on only through the test hook in this process. The
// tools run as separate programs with this checkout's switches. Made-up people on reserved domains only.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

import { signInWithCustomToken } from 'firebase/auth';

import { adminAuth, browser, db, repo, shutdown, signedIn } from '../callableBoundaries/callableHost.mjs';
import { DEMO_DISTRICT_ID, INPUT_KIND, buildPlan, readInput, runDemoPeople } from '../../../scripts/lib/demoPeopleWriter.mjs';
import { readDistrictProfileFile } from '../../../scripts/lib/districtProfileFile.mjs';
import { districtRecordWrites } from '../../../scripts/lib/districtRecordWriter.mjs';
import { ACCOUNTS_CODES, READINESS_REPORT_KIND, RECORD_CODES } from '../../../scripts/lib/districtReadiness.mjs';
import { DISTRICT_FIELD, JOB_WALKED_COLLECTIONS, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

const requireFunctions = createRequire(path.join(repo, 'functions/package.json'));
const { FieldValue } = requireFunctions('firebase-admin/firestore');
const { clearDistrictRecordCache } = requireFunctions('./lib/districtRecords.js');
const authLib = requireFunctions('./lib/auth.js');

const PROJECT = process.env.GCLOUD_PROJECT;
const FIRESTORE = process.env.FIRESTORE_EMULATOR_HOST;
const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST;
assert.match(PROJECT, /^demo-/, 'a demo- project only');
assert.ok(process.env.FIREBASE_STORAGE_EMULATOR_HOST || process.env.STORAGE_EMULATOR_HOST, 'the Storage emulator too: the accounts purge opens it');

const FIRST = resolveDistrictProfile().id;
const DEMO = DEMO_DISTRICT_ID;
const DOMAIN = 'demo.example.org';
/** A made-up district shaped like a real one: written from a profile file, not a demo. */
const OTHER = 'example-isd';
const TRAINEE_PIN = '4826';
/** The demo's world: R1 to R7 on (the critical-path page, steps 7 to 17). */
const SWITCHES = Object.freeze({
  stampNewWrites: true, issueDistrictClaim: true, claimRequired: true, requestDistrictFromAccount: true, knownDistrictsFromRecords: true,
  refuseInactiveDistrict: true, readDistrictSettings: false, dualWriteDistrictSettings: true, scopeJobWalks: true,
});
const restoreSwitches = standInDistrictTenancyForTest(SWITCHES);

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'demo-people-way-back-'));
let outCount = 0;
const newOut = (name) => path.join(work, `${name}-${outCount += 1}`);
const newDirectory = (name) => {
  const dir = newOut(name);
  fs.mkdirSync(dir, { mode: 0o700 });
  return dir;
};
/** The emulators emptied, so the next file of the suite starts from nothing. */
const clearEmulators = async () => {
  assert.equal((await fetch(`http://${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' })).status, 200);
};
/** A tool run as an operator types it, as its own program. */
const tool = (script, args) => spawnSync(process.execPath, [script, ...args], { cwd: repo, encoding: 'utf8', env: { ...process.env } });
const printed = (run) => `${run.stdout}\n${run.stderr}`;
const steps = [];
const saw = (step, observed) => steps.push({ step, observed });

after(async () => {
  restoreSwitches();
  console.log(`\nWAY-BACK REHEARSAL\n${steps.map((entry) => `- ${entry.step}: ${JSON.stringify(entry.observed)}`).join('\n')}`);
  fs.rmSync(work, { recursive: true, force: true });
  await clearEmulators();
  await shutdown();
});

/** A document's data as text with its keys in order, so two reads of the same record compare equal. */
const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object' && typeof value.toDate === 'function') return JSON.stringify(value.toDate().toISOString());
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
};
/** Every document the project holds, at every depth: { path: { data, text } }. */
const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      // eslint-disable-next-line no-await-in-loop
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = { data: snapshot.data(), text: canonical(snapshot.data()) };
      // eslint-disable-next-line no-await-in-loop
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  for (const collection of await db.listCollections()) await walk(collection);
  return found;
};
/**
 * Every sign-in account, whole: { uid: the record the Admin SDK gives (email, display name, claims, disabled, providers,
 * password hash and salt where the emulator gives them, tokensValidAfterTime, creation time...), as text }. Left out
 * only: the last sign-in and last refresh times, which move by themselves when an account is used.
 */
const accounts = async () => Object.fromEntries((await adminAuth.listUsers(1000)).users.map((user) => {
  const { metadata: { lastSignInTime, lastRefreshTime, ...metadata } = {}, ...record } = user.toJSON();
  return [user.uid, canonical({ ...record, metadata })];
}));
/** How many records each collection path holds (a subcollection is counted under its parent collection's name). */
const countsOf = (docs) => {
  const counts = {};
  for (const docPath of Object.keys(docs)) {
    const parts = docPath.split('/');
    const name = parts.filter((_, index) => index % 2 === 0).join('/');
    counts[name] = (counts[name] ?? 0) + 1;
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => (a < b ? -1 : 1)));
};
/** The records that are the demo district's: its own record and settings, and every record that says it. */
const isDemoDoc = (docPath, entry) => docPath === `districts/${DEMO}` || docPath.startsWith(`districts/${DEMO}/`) || entry.data?.[DISTRICT_FIELD] === DEMO;
const topOf = (docPath) => docPath.split('/').slice(0, 2).join('/');

const report = () => ({
  kind: READINESS_REPORT_KIND, district: FIRST, project: PROJECT, checkedAt: new Date().toISOString(), ready: true,
  record: { found: true, valid: true, status: 'active', active: true },
  accounts: { staff: { carryLabel: 1, lackLabel: 0, anotherDistrict: 0, noRecord: 0 }, students: { carryLabel: 1, lackLabel: 0, anotherDistrict: 0, noRecord: 0 } },
  lines: [
    { number: 1, topic: 'record', status: 'ready', why: 'the record exists, is valid and is active', code: RECORD_CODES.ACTIVE },
    ...JOB_WALKED_COLLECTIONS.map((name) => ({ number: 3, topic: `backfill ${name}`, status: 'ready', why: 'every record carries a district (counted now)' })),
    { number: 6, topic: 'accounts: staff', status: 'ready', why: 'labelled', code: ACCOUNTS_CODES.ALL_LABELLED },
    { number: 6, topic: 'accounts: students', status: 'ready', why: 'labelled', code: ACCOUNTS_CODES.ALL_LABELLED },
    { number: 7, topic: 'rules flag', status: 'ready', why: 'platformFlags/districtTenancy.enforced is true, expected true' },
  ],
});

/* The first district: stamped records at two depths, a teacher and a PIN student with sign-in accounts. */
const REAL = Object.freeze({ teacher: 'teacher@first-district.example.org', classId: 'first-class-1', students: ['123456', '123457'], assignment: 'first-assignment-1' });
const credentialFor = (studentId, pin) => ({ studentIdKey: studentId, ...authLib.hashPasscode(pin), resetRequired: false, [DISTRICT_FIELD]: FIRST });

const S = {};

test('0. two districts: the first, with its people signed in, and the made-up demo district, with demo: true', async () => {
  await clearEmulators();
  const batch = db.batch();
  for (const write of districtRecordWrites(resolveDistrictProfile(), {})) batch.set(db.doc(write.path), write.data);
  const demoProfile = readDistrictProfileFile(JSON.stringify({
    id: DEMO, name: 'MathMaster Demo District', shortName: 'Demo District', state: 'Texas', identity: { allowedEmailDomains: [DOMAIN] }, demo: true,
  }));
  assert.deepEqual(demoProfile.problems, []);
  for (const write of districtRecordWrites(demoProfile.profile, { demo: demoProfile.demo })) batch.set(db.doc(write.path), write.data);
  const otherProfile = readDistrictProfileFile(JSON.stringify({ id: OTHER, name: 'Example ISD', shortName: 'Example', state: 'Texas' }));
  assert.deepEqual(otherProfile.problems, []);
  for (const write of districtRecordWrites(otherProfile.profile, {})) batch.set(db.doc(write.path), write.data);
  batch.set(db.doc('classes/example-class-1'), { name: 'Algebra I', period: '1', status: 'active', [DISTRICT_FIELD]: OTHER });
  batch.set(db.doc('platformFlags/districtTenancy'), { enforced: true });
  const at = new Date('2026-12-01T12:00:00Z');
  batch.set(db.doc(`teacherDirectory/${REAL.teacher}`), { email: REAL.teacher, active: true, accessLevel: 'teacher', updatedAt: at, updatedBy: 'admin', [DISTRICT_FIELD]: FIRST });
  batch.set(db.doc(`classes/${REAL.classId}`), { name: 'Algebra I', course: 'algebra1', courseLevel: 'standard', period: '1', status: 'active', teacherOfRecord: REAL.teacher, [DISTRICT_FIELD]: FIRST });
  batch.set(db.doc(`assignments/${REAL.assignment}`), { title: 'Slope', teacherEmail: REAL.teacher, assignedClassIds: [REAL.classId], status: 'published', [DISTRICT_FIELD]: FIRST });
  for (const id of REAL.students) {
    batch.set(db.doc(`grades/${id}`), {
      firstName: 'Real', lastName: `Student${id}`, sisStudentId: id, status: 'active', classId: REAL.classId, classPeriod: '1', assignedTeacherEmail: REAL.teacher,
      gradesByAssignment: { [REAL.assignment]: { score: 90, total: 100 } }, [DISTRICT_FIELD]: FIRST,
    });
    batch.set(db.doc(`grades/${id}/responseDetail/${REAL.assignment}`), { answers: { w1: '2' }, submittedAt: at });
    batch.set(db.doc(`studentAliases/${id}`), { key: id, studentId: id, [DISTRICT_FIELD]: FIRST });
    batch.set(db.doc(`studentCredentials/${id}`), credentialFor(id, '1357'));
  }
  await batch.commit();
  clearDistrictRecordCache();
  // The first district's people sign in through the real callables, so their accounts are the server's own.
  const teacher = await signedIn({ label: 'first-teacher', email: REAL.teacher });
  assert.deepEqual([teacher.role?.role, teacher.claims[DISTRICT_FIELD]], ['teacher', FIRST], JSON.stringify(teacher.role));
  const pupil = browser('first-pin');
  const answer = await pupil.call('studentSignIn', { studentId: REAL.students[0], passcode: '1357' });
  await signInWithCustomToken(pupil.auth, answer.token);
  assert.equal((await adminAuth.getUser(`student:${REAL.students[0]}`)).customClaims?.[DISTRICT_FIELD], FIRST);
  saw('0 two districts', { first: FIRST, demo: DEMO, records: Object.keys(await everything()).length, accounts: Object.keys(await accounts()).length });
});

test('1. the writer puts the demo people in; a training teacher and a trainee use them through the real callables', async () => {
  const input = {
    kind: INPUT_KIND, district: DEMO, teachers: [`one@${DOMAIN}`, `two@${DOMAIN}`],
    classes: [
      { name: 'Demo Algebra I', course: 'algebra1', courseLevel: 'standard', period: '1', teacher: `one@${DOMAIN}`, students: 3 },
      { name: 'Demo Algebra II', course: 'algebra2', courseLevel: 'standard', period: '2', teacher: `two@${DOMAIN}`, students: 2 },
    ],
  };
  S.plan = buildPlan({ input: readInput(JSON.stringify(input)).input, project: PROJECT, operatorEmail: 'operator@example.org' });
  // The first district, and every sign-in account, as they stand before the demo district gets anyone.
  S.firstBefore = Object.fromEntries(Object.entries(await everything()).filter(([docPath, entry]) => !isDemoDoc(docPath, entry)).map(([docPath, entry]) => [docPath, entry.text]));
  S.accountsBefore = await accounts();
  const written = await runDemoPeople({
    db, plan: S.plan, report: report(), switches: SWITCHES, browserCarriesDistrict: true, firstDistrict: FIRST,
    serverTime: FieldValue.serverTimestamp(), operator: 'Rehearsal Operator', tool: { name: 'rehearsal' }, outDir: newDirectory('writer'), execute: true,
  });
  assert.equal(written.written, true);
  clearDistrictRecordCache();
  // A training teacher signs in (the server writes the uid on the staff record), and issues a class code.
  const classOf = S.plan.batches[0].docs.find((doc) => doc.kind === 'class');
  const classId = classOf.path.split('/')[1];
  S.demoTeacher = await signedIn({ label: 'demo-teacher', email: `one@${DOMAIN}` });
  assert.deepEqual([S.demoTeacher.role?.role, S.demoTeacher.claims[DISTRICT_FIELD]], ['teacher', DEMO], JSON.stringify(S.demoTeacher.role));
  const { code } = await S.demoTeacher.call('issueClassJoinCode', { classId });
  // A trainee signs in with a spare id and that code, and chooses a PIN.
  const spare = S.plan.batches[0].docs.find((doc) => doc.kind === 'student').path.split('/')[1];
  const trainee = browser('trainee');
  const answer = await trainee.call('studentSignIn', { studentId: spare, passcode: TRAINEE_PIN, classCode: code });
  await signInWithCustomToken(trainee.auth, answer.token);
  S.spare = spare;
  const all = await everything();
  const demoDocs = Object.keys(all).filter((docPath) => isDemoDoc(docPath, all[docPath]));
  // Everything the people's use wrote carries the demo district: nothing new is left without one.
  const firstNow = Object.fromEntries(Object.entries(all).filter(([docPath, entry]) => !isDemoDoc(docPath, entry)).map(([docPath, entry]) => [docPath, entry.text]));
  const newWithoutDemo = Object.keys(firstNow).filter((docPath) => !Object.hasOwn(S.firstBefore, docPath));
  assert.deepEqual(newWithoutDemo, [], 'every record the demo people made says the demo district');
  assert.deepEqual(firstNow, S.firstBefore, 'nothing of the first district changed while the demo people were put in and used');
  const demoAccounts = Object.keys(await accounts()).filter((uid) => !Object.hasOwn(S.accountsBefore, uid));
  assert.equal(demoAccounts.length, 2, `the training teacher's account and the trainee's: ${demoAccounts}`);
  S.demoAccounts = demoAccounts.sort();
  saw('1 writer and use', { demoRecords: demoDocs.length, demoCollections: countsOf(Object.fromEntries(demoDocs.map((docPath) => [docPath, 1]))), demoAccounts: demoAccounts.length });
});

const endedAt = (daysAgo) => new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10);
const mark = (day, extra = [], district = DEMO) => {
  const dry = tool('scripts/mark-district-ended.mjs', ['--project', PROJECT, '--district', district, ...extra, ...(day ? ['--ended-at', day] : [])]);
  assert.equal(dry.status, 0, printed(dry));
  const fingerprint = /PLAN FINGERPRINT: ([0-9a-f]{16})/.exec(dry.stdout)[1];
  const out = newOut('end-mark');
  const run = tool('scripts/mark-district-ended.mjs', ['--project', PROJECT, '--district', district, ...extra, ...(day ? ['--ended-at', day] : []),
    '--execute', '--confirm-project', PROJECT, '--plan', fingerprint, '--operator', 'Rehearsal Operator', '--out', out, '--i-understand-this-writes']);
  assert.equal(run.status, 0, printed(run));
  return { dry, run, out };
};
const receiptOf = (out) => path.join(out, fs.readdirSync(out).find((name) => name.endsWith('.json')));
const exportOf = (district) => {
  const dir = newOut('export');
  const exported = tool('scripts/export-district-data.mjs', ['--district', district, '--execute', '--project', PROJECT, '--out', dir, '--operator', 'Rehearsal Operator']);
  assert.equal(exported.status, 0, printed(exported));
  return dir;
};
const recordOf = async (district) => (await db.doc(`districts/${district}`).get()).data();

test('2. mark the demo district ended today: its people are refused from then on, and both purges would run the same day', async () => {
  const today = endedAt(0);
  // The demo district, and only it, may be given an earlier day (Q138): the dry run plans it, and writes nothing.
  const earlier = tool('scripts/mark-district-ended.mjs', ['--project', PROJECT, '--district', DEMO, '--ended-at', endedAt(31)]);
  assert.equal(earlier.status, 0, printed(earlier));
  const real = tool('scripts/mark-district-ended.mjs', ['--project', PROJECT, '--district', OTHER, '--ended-at', endedAt(1)]);
  assert.equal(real.status, 1, printed(real));
  assert.match(real.stderr, /is earlier than today/);
  const marked = mark(today);
  assert.match(marked.dry.stdout, /status {3}active -> ended/);
  assert.match(marked.run.stdout, new RegExp(`MARKED ENDED: "${DEMO}"\\. status active -> ended; endedAt \\(none\\) -> ${today}\\.`));
  const record = await recordOf(DEMO);
  assert.deepEqual([record.status, record.endedAt, record.retention.purgeAfterEndDays], ['ended', today, 0]);
  clearDistrictRecordCache();
  // refuseInactiveDistrict on: the training teacher's next call is refused.
  const refused = await S.demoTeacher.call('listClasses', {}).then(() => null, (error) => String(error?.message || error));
  assert.ok(refused, 'an ended district\'s teacher is refused');
  // The mark's own undo puts the record back as it was, its 0-day wait untouched; then it is marked again, today.
  const undone = mark(null, ['--undo', '--receipt', receiptOf(marked.out)]);
  assert.match(undone.run.stdout, /UNDONE/);
  const back = await recordOf(DEMO);
  assert.deepEqual([back.status, back.endedAt ?? null, back.retention.purgeAfterEndDays], ['active', null, 0]);
  S.endedAt = today;
  const again = mark(today);
  S.markOut = again.out;
  S.markLine = again.run.stdout.trim().split('\n')[0];
  // The record's 0 days: with today's end, neither purge's dry run refuses.
  const exportDir = exportOf(DEMO);
  const dry = tool('scripts/purge-district-data.mjs', ['--district', DEMO, '--export', exportDir, '--project', PROJECT]);
  assert.equal(dry.status, 0, printed(dry));
  assert.doesNotMatch(dry.stdout, /AS THINGS STAND IT WOULD REFUSE/);
  const accountsBefore = await accounts();
  const accountsDry = tool('scripts/purge-district-accounts.mjs', ['--district', DEMO, '--export', exportDir, '--project', PROJECT]);
  assert.equal(accountsDry.status, 0, printed(accountsDry));
  assert.doesNotMatch(accountsDry.stdout, /AS THINGS STAND IT WOULD REFUSE/);
  assert.deepEqual(await accounts(), accountsBefore, 'the accounts dry run changed no sign-in account');
  saw('2 end mark', { markLine: S.markLine, refusedAfterMark: refused, retentionDays: 0, undo: 'record back to active', endedAt: S.endedAt });
});

test('2b. a district shaped like a real one, ended today, is still refused by both purges for 30 days', async () => {
  const today = endedAt(0);
  const marked = mark(today, [], OTHER);
  assert.deepEqual([(await recordOf(OTHER)).status, (await recordOf(OTHER)).retention.purgeAfterEndDays], ['ended', 30]);
  const exportDir = exportOf(OTHER);
  const before = await everything();
  const accountsBefore = await accounts();
  // The dry run with --project reads the district's record and refuses as the real run does; without it, it says the
  // record was not read.
  const blindDry = tool('scripts/purge-district-data.mjs', ['--district', OTHER, '--export', exportDir]);
  assert.equal(blindDry.status, 0, printed(blindDry));
  assert.match(blindDry.stdout, /THE DISTRICT'S RECORD WAS NOT READ \(no --project\)/);
  const tooSoonDry = tool('scripts/purge-district-data.mjs', ['--district', OTHER, '--export', exportDir, '--project', PROJECT]);
  assert.equal(tooSoonDry.status, 1, printed(tooSoonDry));
  assert.match(tooSoonDry.stdout, /AS THINGS STAND IT WOULD REFUSE:[\s\S]*The retention period has not passed/);
  assert.match(tooSoonDry.stdout, /only the district's record was read from the database; nothing was written or deleted/);
  // The accounts purge's dry run does the same: with --project it reads the record and refuses; without it, it says so.
  const accountsBlindDry = tool('scripts/purge-district-accounts.mjs', ['--district', OTHER, '--export', exportDir]);
  assert.equal(accountsBlindDry.status, 0, printed(accountsBlindDry));
  assert.match(accountsBlindDry.stdout, /THE DISTRICT'S RECORD WAS NOT READ \(no --project\)/);
  const accountsTooSoonDry = tool('scripts/purge-district-accounts.mjs', ['--district', OTHER, '--export', exportDir, '--project', PROJECT]);
  assert.equal(accountsTooSoonDry.status, 1, printed(accountsTooSoonDry));
  assert.match(accountsTooSoonDry.stdout, /AS THINGS STAND IT WOULD REFUSE:[\s\S]*The retention period has not passed/);
  assert.match(accountsTooSoonDry.stdout, /only the district's record was read from the project; nothing was written or deleted/);
  const tooSoon = tool('scripts/purge-district-data.mjs', ['--district', OTHER, '--export', exportDir, '--execute', '--project', PROJECT,
    '--i-understand-this-deletes', '--operator', 'Rehearsal Operator', '--out', newOut('certificate-too-soon')]);
  assert.equal(tooSoon.status, 1, printed(tooSoon));
  assert.match(tooSoon.stderr, /REFUSED\. Nothing was deleted\.[\s\S]*The retention period has not passed/);
  assert.deepEqual(Object.keys(await everything()), Object.keys(before), 'the refused purge deleted nothing');
  assert.deepEqual(await accounts(), accountsBefore, 'and no sign-in account changed');
  mark(null, ['--undo', '--receipt', receiptOf(marked.out)], OTHER);
  saw('2b a real-shaped district', { retentionDays: 30, purgeWithTodaysEnd: 'refused by both dry runs with --project and by the real run' });
});

test('3. export the demo district, then check the export', async () => {
  S.exportDir = newOut('export');
  const exported = tool('scripts/export-district-data.mjs', ['--district', DEMO, '--execute', '--project', PROJECT, '--out', S.exportDir, '--operator', 'Rehearsal Operator']);
  assert.equal(exported.status, 0, printed(exported));
  assert.match(exported.stdout, new RegExp(`Exported district "${DEMO}" from project "${PROJECT}"`));
  assert.match(exported.stdout, /Complete\./);
  const verified = tool('scripts/verify-district-export.mjs', [S.exportDir]);
  assert.equal(verified.status, 0, printed(verified));
  S.exportLine = exported.stdout.trim().split('\n').slice(0, 2).join(' ');
  saw('3 export', { exportLine: S.exportLine, verify: verified.stdout.trim().split('\n').at(-1) });
});

test('4. purge the demo district\'s records: dry run, then --execute; then its sign-in accounts: the list, then --plan', async () => {
  const dry = tool('scripts/purge-district-data.mjs', ['--district', DEMO, '--export', S.exportDir, '--project', PROJECT]);
  assert.equal(dry.status, 0, printed(dry));
  assert.match(dry.stdout, /The district's record was read; nothing was written/);
  const before = await everything();
  const purged = tool('scripts/purge-district-data.mjs', ['--district', DEMO, '--export', S.exportDir, '--execute', '--project', PROJECT,
    '--i-understand-this-deletes', '--operator', 'Rehearsal Operator', '--out', newOut('certificate')]);
  assert.equal(purged.status, 0, printed(purged));
  S.purgeLine = purged.stdout.trim().split('\n')[0];
  assert.match(S.purgeLine, new RegExp(`^Deleted \\d+ records of district "${DEMO}" from project "${PROJECT}"\\.$`));
  const afterPurge = await everything();
  const deleted = Object.keys(before).filter((docPath) => !Object.hasOwn(afterPurge, docPath));
  deleted.forEach((docPath) => assert.ok(isDemoDoc(docPath, before[docPath]) || isDemoDoc(topOf(docPath), before[topOf(docPath)] ?? {}), `${docPath} was deleted and is not the demo district's`));

  const accountsOut = newOut('accounts');
  const accountArgs = ['--district', DEMO, '--export', S.exportDir, '--execute', '--project', PROJECT, '--bucket', `${PROJECT}.appspot.com`,
    '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--operator', 'Rehearsal Operator', '--out', accountsOut];
  const accountsDry = tool('scripts/purge-district-accounts.mjs', ['--district', DEMO, '--export', S.exportDir, '--project', PROJECT]);
  assert.equal(accountsDry.status, 0, printed(accountsDry));
  assert.match(accountsDry.stdout, /The district's record was read; nothing was written/);
  const planning = tool('scripts/purge-district-accounts.mjs', accountArgs);
  assert.equal(planning.status, 0, printed(planning));
  assert.match(planning.stdout, /^PLAN WRITTEN\. Nothing was deleted\./);
  const list = JSON.parse(fs.readFileSync(path.join(accountsOut, 'account-purge-plan.json'), 'utf8'));
  assert.deepEqual([...list.accounts].sort(), S.demoAccounts, 'the list is exactly the demo people\'s two accounts');
  const sha = /--plan ([0-9a-f]{64})/.exec(planning.stdout)[1];
  const accountsPurged = tool('scripts/purge-district-accounts.mjs', [...accountArgs, '--plan', sha]);
  assert.equal(accountsPurged.status, 0, printed(accountsPurged));
  S.accountsLine = accountsPurged.stdout.trim().split('\n')[0];
  saw('4 purge', { purgeLine: S.purgeLine, deleted: deleted.length, accountsListed: list.accounts.length, accountsLine: S.accountsLine });
});

test('5. after the way back: nothing of the demo district is left but its ended record; the first district is exactly as it was', async () => {
  const all = await everything();
  const demoLeft = Object.keys(all).filter((docPath) => isDemoDoc(docPath, all[docPath]));
  assert.deepEqual(demoLeft.filter((docPath) => !docPath.startsWith(`districts/${DEMO}`)), [], 'no record that says the demo district');
  // The ended record, kept by the purge so the district stays known as ended.
  assert.equal(all[`districts/${DEMO}`]?.data.status, 'ended');
  // Nothing under a deleted record is left behind (a student's work, a class's codes).
  const orphans = Object.keys(all).filter((docPath) => docPath.split('/').length > 2 && !Object.hasOwn(all, topOf(docPath)) && !docPath.startsWith(`districts/${DEMO}`));
  assert.deepEqual(orphans.filter((docPath) => S.plan.batches.flatMap((batch) => batch.docs.map((doc) => doc.path)).includes(topOf(docPath))), []);
  for (const doc of S.plan.batches.flatMap((batch) => batch.docs)) assert.equal(all[doc.path], undefined, `${doc.path} is gone`);
  assert.equal(all[`studentCredentials/${S.spare}`], undefined, 'the PIN the trainee chose is gone');
  const accountsNow = await accounts();
  for (const uid of S.demoAccounts) assert.equal(accountsNow[uid], undefined, `the sign-in account ${uid} is gone`);
  assert.deepEqual(accountsNow, S.accountsBefore, 'every sign-in account of the first district is exactly as it was (whole, but its last sign-in and refresh times), and no other is left');
  const firstNow = Object.fromEntries(Object.entries(all).filter(([docPath, entry]) => !isDemoDoc(docPath, entry)).map(([docPath, entry]) => [docPath, entry.text]));
  assert.deepEqual(countsOf(firstNow), countsOf(S.firstBefore), 'every collection of the first district holds what it held');
  assert.deepEqual(firstNow, S.firstBefore, 'every record of the first district is byte for byte as it was');
  saw('5 after', { demoLeft, firstDistrictCounts: countsOf(firstNow), accountsLeft: Object.keys(accountsNow).length });
});

test('6. the district is used again: the end mark undone AFTER the purge, the writer run again, and a teacher and a trainee use it', async () => {
  const undone = mark(null, ['--undo', '--receipt', receiptOf(S.markOut)]);
  assert.match(undone.run.stdout, /UNDONE/);
  const record = await recordOf(DEMO);
  assert.deepEqual([record.status, record.endedAt ?? null, record.demo, record.retention.purgeAfterEndDays], ['active', null, true, 0]);
  clearDistrictRecordCache();
  const written = await runDemoPeople({
    db, plan: S.plan, report: report(), switches: SWITCHES, browserCarriesDistrict: true, firstDistrict: FIRST,
    serverTime: FieldValue.serverTimestamp(), operator: 'Rehearsal Operator', tool: { name: 'rehearsal' }, outDir: newDirectory('writer'), execute: true,
  });
  assert.equal(written.written, true);
  clearDistrictRecordCache();
  const classId = S.plan.batches[0].docs.find((doc) => doc.kind === 'class').path.split('/')[1];
  const teacher = await signedIn({ label: 'demo-teacher-again', email: `one@${DOMAIN}` });
  assert.deepEqual([teacher.role?.role, teacher.claims[DISTRICT_FIELD]], ['teacher', DEMO], JSON.stringify(teacher.role));
  const { code } = await teacher.call('issueClassJoinCode', { classId });
  // The same spare id as before, with a new PIN: nothing of the old one is left to refuse it.
  const trainee = browser('trainee-again');
  const answer = await trainee.call('studentSignIn', { studentId: S.spare, passcode: '7351', classCode: code });
  await signInWithCustomToken(trainee.auth, answer.token);
  const accountsNow = await accounts();
  S.demoAccounts = Object.keys(accountsNow).filter((uid) => !Object.hasOwn(S.accountsBefore, uid)).sort();
  assert.equal(S.demoAccounts.length, 2, `the training teacher's account and the trainee's: ${S.demoAccounts}`);
  const firstNow = Object.fromEntries(Object.entries(await everything()).filter(([docPath, entry]) => !isDemoDoc(docPath, entry)).map(([docPath, entry]) => [docPath, entry.text]));
  assert.deepEqual(firstNow, S.firstBefore, 'and nothing of the first district changed');
  saw('6 used again', { demoAccounts: S.demoAccounts.length });
});

test('7. the way back a second time: as complete as the first', async () => {
  mark(endedAt(0));
  const exportDir = exportOf(DEMO);
  const purged = tool('scripts/purge-district-data.mjs', ['--district', DEMO, '--export', exportDir, '--execute', '--project', PROJECT,
    '--i-understand-this-deletes', '--operator', 'Rehearsal Operator', '--out', newOut('certificate-again')]);
  assert.equal(purged.status, 0, printed(purged));
  const accountArgs = ['--district', DEMO, '--export', exportDir, '--execute', '--project', PROJECT, '--bucket', `${PROJECT}.appspot.com`,
    '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--operator', 'Rehearsal Operator', '--out', newOut('accounts-again')];
  const planning = tool('scripts/purge-district-accounts.mjs', accountArgs);
  assert.equal(planning.status, 0, printed(planning));
  const accountsPurged = tool('scripts/purge-district-accounts.mjs', [...accountArgs, '--plan', /--plan ([0-9a-f]{64})/.exec(planning.stdout)[1]]);
  assert.equal(accountsPurged.status, 0, printed(accountsPurged));
  const all = await everything();
  assert.deepEqual(Object.keys(all).filter((docPath) => isDemoDoc(docPath, all[docPath]) && !docPath.startsWith(`districts/${DEMO}`)), []);
  assert.deepEqual(await accounts(), S.accountsBefore, 'every sign-in account of the first district is exactly as it was, and no other is left');
  const firstNow = Object.fromEntries(Object.entries(all).filter(([docPath, entry]) => !isDemoDoc(docPath, entry)).map(([docPath, entry]) => [docPath, entry.text]));
  assert.deepEqual(firstNow, S.firstBefore, 'every record of the first district is byte for byte as it was');
  saw('7 way back again', { purgeLine: purged.stdout.trim().split('\n')[0], accountsLine: accountsPurged.stdout.trim().split('\n')[0] });
});
