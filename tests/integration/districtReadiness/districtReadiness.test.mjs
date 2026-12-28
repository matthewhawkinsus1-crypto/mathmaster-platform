// THE READINESS REPORT, IN THE EMULATORS (scripts/district-readiness.mjs; scripts/lib/districtReadiness.mjs).
//
// The real script, as an operator types it, against the Firestore and Auth emulators through the real Admin SDK:
//
//   1. the current district before it is ready: exit 1, and each line not ready says exactly why (the record
//      is ready; a class without a district; ten settings documents not copied; a teacher's account without
//      the label is noted, and judged only with --expect issueDistrictClaim=true); the switches and the rules'
//      flag are noted, and judged against --expect;
//   2. the same district made ready (since release R2 that includes every student record in a class, line 12):
//      exit 0, every line ready or noted; an --expect met, and one not;
//   3. a district named by its profile file that has no record: exit 1, "no record", not known to the server, and its own
//      reasons; its accounts "no accounts yet", noted;
//   4. a completeness report handed in that is stale: the line says how old it is and why it is not accepted;
//   5. it WRITES NOTHING: every document and every account is as it was, after every run;
//   6. NO PERSON in any output: no email, account id, student id or name, in the text or the JSON;
//   7. refusals before anything is read: --execute, no project, both --district and --profile, neither, an --expect
//      naming no switch or flag, or with a value other than true or false.
//   8. the gatherer hands in this checkout's browser switch (BROWSER_CARRIES_DISTRICT), which the scheduled jobs'
//      line judges once their walks are scoped (R6); and it is judged from what was handed in.
//   9. (in 1 and 2) line 19, roster rows not naming their class's teacher (the server's own comparison, R2): not ready with a row
//      naming another teacher, one naming none and one in a class with no teacher of record (counts by reason only);
//      a row in a class with the teacher in other letters and spacing agrees; a row in no class, or naming a class
//      that is not there, is not this line's; another district's report does not count this district's rows; ready
//      once each row is corrected, with nothing written by the report.
//  10. line 20, one active district until the rules enforce (audit four's F1): a second active record with the
//      rules' flag off is not ready (R2 on in this checkout), counts only; ready once the flag reads enforced.
//
//   npm run test:district-readiness:emulator
//
// EMULATOR ONLY: the seed refuses anything but the emulators and a demo- project.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDistrictProfile, resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { DISTRICT_TENANCY } from '../../../functions/shared/districtTenancy.mjs';
import { OWN_SETTINGS } from '../../../src/platform/district/ownSettingsSwitch.js';
import { DISTRICT_SETTINGS_PLACES, SHARED_SETTINGS_DOCS, districtSettingsPath } from '../../../functions/shared/sharedSettingsDocs.mjs';
import { BROWSER_CARRIES_DISTRICT } from '../../../src/platform/district/browserCarriesDistrict.js';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { countAllCollections } from '../../../scripts/lib/districtCompleteness.mjs';
import { gatherReadiness, readinessLines } from '../../../scripts/lib/districtReadiness.mjs';
import { districtRecordWrites, writeDistrictRecord } from '../../../scripts/lib/districtRecordWriter.mjs';
import { isEmulatorOnlyProject, seedEmulator } from '../../../scripts/lib/districtTestFixture.mjs';
import { assertBackendRefused, mixedBackendCases } from '../support/backendRefusal.mjs';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-readiness';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This test runs only inside the emulators (npm run test:district-readiness:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { FieldValue, getFirestore } = functionsRequire('firebase-admin/firestore');
const { getAuth } = functionsRequire('firebase-admin/auth');
const app = initializeApp({ projectId: PROJECT }, 'district-readiness-emulator-test');
const db = getFirestore(app);
const auth = getAuth(app);

const CURRENT = resolveDistrictProfile().id;
const FIXTURE = path.join(repoRoot, 'tests/platform/fixtures/madeUpDistrictProfile.json');
const OTHER = JSON.parse(fs.readFileSync(FIXTURE, 'utf8')).id;
// Made-up people. None of these may appear in any output.
const PEOPLE = {
  teacher: { uid: 'readiness-teacher-uid', email: 'readiness.teacher@example.test', name: 'Teacherly Person' },
  student: { uid: 'readiness-student-uid', studentId: '7654321', name: 'Studently Person' },
  // Named on a roster row only (line 19): a teacher other than the class's.
  otherTeacher: { email: 'readiness.other.teacher@example.test' },
};
// The rows' and classes' own ids are not people; the emails are, in any letters (line 19 reads them).
const SECRETS_OF_PEOPLE = [PEOPLE.teacher.uid, PEOPLE.teacher.email, PEOPLE.teacher.email.toUpperCase(), PEOPLE.teacher.name, PEOPLE.otherTeacher.email,
  PEOPLE.student.uid, PEOPLE.student.studentId, PEOPLE.student.name];
const LINE_19 = 'roster rows not naming their class\'s teacher';
const LINE_23 = 'the root administrator\'s staff record exists and carries this district';
const LINE_24 = 'every staff account\'s own staff record carries this district';

// The report runs as its own process, so the made-up administrator is stood in there too (line 23 finds that record).
const STAND_IN_ADMINISTRATOR = path.join(repoRoot, 'tests/support/standInAdministrator.mjs');
const run = (args) => spawnSync(process.execPath, ['--import', STAND_IN_ADMINISTRATOR, 'scripts/district-readiness.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: process.env });
const json = (args) => {
  const result = run([...args, '--json']);
  return { ...result, report: JSON.parse(result.stdout) };
};
const byTopic = (report) => Object.fromEntries(report.lines.map((entry) => [entry.topic, entry]));
const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = snapshot.data();
      for (const sub of await ref.listCollections()) await walk(sub); // eslint-disable-line no-await-in-loop
    }
  };
  for (const collection of await db.listCollections()) await walk(collection); // eslint-disable-line no-await-in-loop
  const accounts = (await auth.listUsers(1000)).users.map((user) => [user.uid, user.email ?? null, user.customClaims ?? null]).sort();
  return { found, accounts };
};
const assertNoPerson = (output) => SECRETS_OF_PEOPLE.forEach((secret) => assert.ok(!output.includes(secret), `"${secret}" is in the output`));

test.before(async () => {
  assert.equal((await writeDistrictRecord({ db, profile: resolveDistrictProfile(), execute: true, project: PROJECT })).outcome, 'written');
  const shared = Object.fromEntries(Object.keys(DISTRICT_SETTINGS_PLACES).map((name) => [SHARED_SETTINGS_DOCS[name].join('/'), { made: `shared ${name}` }]));
  await seedEmulator(db, {
    ...shared,
    'classes/readiness-class-1': { name: 'A class', district: CURRENT, teacherOfRecord: PEOPLE.teacher.email },
    'classes/readiness-class-2': { name: 'A class with no district yet', teacherOfRecord: PEOPLE.teacher.email },
    'classes/readiness-class-3': { name: 'A class with no teacher of record', district: CURRENT },
    [`teacherDirectory/${PEOPLE.teacher.email}`]: { email: PEOPLE.teacher.email, displayName: PEOPLE.teacher.name, active: true, district: CURRENT },
    [`grades/${PEOPLE.student.studentId}`]: { firstName: 'Studently', lastName: 'Person', district: CURRENT },
    // Line 19: the class's teacher, in other letters and spacing, agrees (the server compares trimmed and lower-cased).
    'grades/readiness-student-in-a-class': { classId: 'readiness-class-1', assignedTeacherEmail: ` ${PEOPLE.teacher.email.toUpperCase()} `, district: CURRENT },
    // Line 19, one of each reason: another teacher; no teacher; a class with no teacher of record.
    'grades/readiness-student-naming-another-teacher': { classId: 'readiness-class-1', assignedTeacherEmail: PEOPLE.otherTeacher.email, district: CURRENT },
    'grades/readiness-student-naming-no-teacher': { classId: 'readiness-class-1', district: CURRENT },
    'grades/readiness-student-in-a-class-with-no-teacher': { classId: 'readiness-class-3', assignedTeacherEmail: PEOPLE.teacher.email, district: CURRENT },
    // Line 12's, not line 19's: its class no longer exists.
    'grades/readiness-student-in-a-class-not-there': { classId: 'readiness-class-not-there', district: CURRENT },
    // The connection check's own document (functions/shared/connectionProbe.js): in the roster collection, in no class, no
    // student. Stamped, as the backfill stamps it; line 12 must not count it.
    'grades/test_connection': { ok: true, at: 1765400000000, district: CURRENT },
  }, { project: PROJECT });
  await auth.createUser({ uid: PEOPLE.teacher.uid, email: PEOPLE.teacher.email, displayName: PEOPLE.teacher.name });
  await auth.setCustomUserClaims(PEOPLE.teacher.uid, { role: 'teacher' });
  await auth.createUser({ uid: PEOPLE.student.uid, displayName: PEOPLE.student.name });
  await auth.setCustomUserClaims(PEOPLE.student.uid, { role: 'student', studentId: PEOPLE.student.studentId, district: CURRENT });
});

test('1. the current district before it is ready: exit 1, and each line says exactly why; with knownDistrictsFromRecords expected on, lines 12 and 19 are noted while one district is known and not ready once a second is being made', async () => {
  const before = await everything();
  const text = run(['--district', CURRENT, '--project', PROJECT]);
  assert.equal(text.status, 1, text.stderr);
  const { status, report } = json(['--district', CURRENT, '--project', PROJECT]);
  assert.equal(status, 1);
  assert.equal(report.ready, false);
  const lines = byTopic(report);
  assert.deepEqual([lines.record.status, lines.record.why], ['ready', 'the record exists, is valid and is active']);
  assert.deepEqual([lines['other records'].status, lines['other records'].why], ['ready', 'no other district has a record']);
  assert.deepEqual([lines['backfill classes'].status, lines['backfill classes'].why], ['not ready', '1 record without a district (counted now)']);
  assert.equal(lines['settings copy'].status, 'not ready');
  // This checkout has dualWriteDistrictSettings on, as shipped since release R1: the server writes both copies, so
  // the line does not name it (KG16; the order with it off is held in tests/platform). The screens' own switch,
  // OWN_SETTINGS, ships off: the line says they save the shared documents only.
  assert.equal(DISTRICT_TENANCY.dualWriteDistrictSettings, true);
  assert.equal(lines['settings copy'].why, `not copied: ${Object.keys(DISTRICT_SETTINGS_PLACES).join(', ')}`
    + `${OWN_SETTINGS === 'off' ? '; and OWN_SETTINGS is off in this checkout, so the screens save the shared documents only: copy only once the server and the screens write both copies' : ''}`);
  assert.equal(lines['accounts: staff'].status, 'noted', 'lacking the label is noted without --expect issueDistrictClaim=true');
  assert.match(lines['accounts: staff'].why, /^some lack the label, not judged without --expect issueDistrictClaim=true: 0 carry the district's label; 1 belong to it by their record and do not;/);
  assert.deepEqual([lines['accounts: students'].status], ['ready']);
  assert.match(lines['accounts: students'].why, /^1 carry the district's label; 0 belong to it by their record and do not;/);
  assert.equal(lines['switches (this checkout)'].status, 'noted');
  // Release R1: stampNewWrites and dualWriteDistrictSettings on in this checkout; release R2: issueDistrictClaim and
  // requestDistrictFromAccount on as well; release R5: claimRequired on; release R6: scopeJobWalks on; release R7: knownDistrictsFromRecords on; the second settings release: readDistrictSettings on; the rest off. (The tool reads the checkout's
  // switches: no stand-in reaches it.)
  assert.match(lines['switches (this checkout)'].why, /DISTRICT_TENANCY: stampNewWrites on, issueDistrictClaim on, .*requestDistrictFromAccount on, .*refuseInactiveDistrict off, readDistrictSettings on, dualWriteDistrictSettings on[^.]*\. OUTSIDE_ID_SWITCHES: lookup off\. SCHOOL_SWITCHES: records off\. This is the code in this checkout, NOT what is deployed\./);
  assert.deepEqual(Object.entries(DISTRICT_TENANCY).filter(([, value]) => value === true).map(([name]) => name), ['stampNewWrites', 'issueDistrictClaim', 'claimRequired', 'requestDistrictFromAccount', 'knownDistrictsFromRecords', 'readDistrictSettings', 'dualWriteDistrictSettings', 'scopeJobWalks']);
  for (const [name, value] of Object.entries(DISTRICT_TENANCY)) assert.ok(lines['switches (this checkout)'].why.includes(`${name} ${value ? 'on' : 'off'}`), name);
  assert.deepEqual([lines['rules flag'].status, lines['rules flag'].why], ['noted', 'platformFlags/districtTenancy does not exist (the rules do not enforce districts)']);
  assert.equal(lines['known to the server'].status, 'ready');
  // 12: the student record in no class, and the one whose class no longer exists. Noted while one district is known, R2's switches on or not:
  // the server takes it as in that district, with knownDistrictsFromRecords expected on too (release R7). Not ready once a second district is known or
  // being made (below, with a second record).
  // The connection check is in no class too, and is not counted: it is no student.
  assert.deepEqual([lines['grades in no class'].status, lines['grades in no class'].why], ['noted', '2 student records are in no class, counting 1 whose class no longer exists. Only one district is known, so they are taken as in it; as soon as a second is known they are refused, so none may be left before it is made']);
  const oneKnown = byTopic(json(['--district', CURRENT, '--project', PROJECT, '--expect', 'knownDistrictsFromRecords=true']).report);
  assert.deepEqual([oneKnown['grades in no class'].status, oneKnown['grades in no class'].why], ['noted', lines['grades in no class'].why]);
  assert.match(text.stdout, /^NOT READY 3\. backfill classes: 1 record without a district \(counted now\)$/m);
  // 19: of the six student records, the three in this district's classes not naming their class's teacher, one of each
  // reason, counts only. Noted while one district is known, as line 12: the server serves them. The one in
  // no class, the one naming a class not there and the one naming its teacher in other letters are not counted.
  const LINE_19_WHY = '3 student records in a class of this district do not name their class\'s teacher of record (1 names no teacher; 1 is in a class with no teacher of record; 1 names a teacher other than its class\'s). Only one district is known, so they are taken as in it; as soon as a second is known they are refused, so none may be left before it is made. Correct each record, or explain it. Student records in no class are line 12\'s';
  assert.deepEqual([lines[LINE_19].number, lines[LINE_19].status, lines[LINE_19].why], [19, 'noted', LINE_19_WHY]);
  assert.deepEqual([oneKnown[LINE_19].status, oneKnown[LINE_19].why], ['noted', LINE_19_WHY]);
  // A second district being made (its record, written past the record tools as test 10 does, in setup): both are not
  // ready. The record is taken away again, so the rest of this case reads one district.
  const second = buildDistrictProfile('readiness-second-being-made', { name: 'Second', shortName: 'Second', state: 'TX' });
  const writes = districtRecordWrites(second);
  try {
    await seedEmulator(db, Object.fromEntries(writes.map((entry) => [entry.path, entry.data])), { project: PROJECT });
    await db.doc(`${writes[0].path.split('/')[0]}/${second.id}`).update({ status: 'setup' });
    const twoKnown = byTopic(json(['--district', CURRENT, '--project', PROJECT, '--expect', 'knownDistrictsFromRecords=true']).report);
    assert.deepEqual([twoKnown['grades in no class'].status, twoKnown['grades in no class'].why], ['not ready', '2 student records are in no class, counting 1 whose class no longer exists, and a second district is known or being made: while issueDistrictClaim or requestDistrictFromAccount is on, such a student cannot sign in and the grade triggers (syncGradeToClassroom, syncSectionGradeToClassroom) do not run for them. Put each in a class']);
    assert.deepEqual([twoKnown[LINE_19].status, twoKnown[LINE_19].why], ['not ready', '3 student records in a class of this district do not name their class\'s teacher of record (1 names no teacher; 1 is in a class with no teacher of record; 1 names a teacher other than its class\'s): while issueDistrictClaim or requestDistrictFromAccount is on, each such student\'s sign-in is refused "unavailable". Correct each record, or explain it, before either switch goes on. Student records in no class are line 12\'s']);
  } finally {
    for (const entry of [...writes].reverse()) await db.doc(entry.path).delete(); // eslint-disable-line no-await-in-loop
  }
  assert.ok(text.stdout.includes(`19. ${LINE_19}: ${LINE_19_WHY}\n`), text.stdout);
  // Another district's report does not count this district's rows (none of its classes, and no class without a district holds a row).
  assert.deepEqual([byTopic(json(['--profile', FIXTURE, '--project', PROJECT]).report)[LINE_19].status], ['ready']);
  // 13: release R5 ships claimRequired on, so the class without a district is not ready with no --expect (before R5
  // it was noted, while the switch was not to go on: tests/platform/districtReadiness.test.mjs holds that).
  assert.deepEqual([lines['first links: classes and class codes'].status, lines['first links: classes and class codes'].why], ['not ready', 'classes: 1 record without a district. Under claimRequired a student\'s first Google link with a class code whose class (or, for a period-only code, the code itself) carries no district is refused']);
  assert.match(text.stdout, /^NOT READY 13\. first links: classes and class codes: classes: 1 record without a district\. /m);
  // 23 and 24: release R5 ships claimRequired on, so with no --expect the root administrator having no staff record,
  // and the one teacher account whose email is not verified (the server finds no staff record by it), are not ready
  // (before R5 both were noted: tests/platform/districtReadiness.test.mjs holds that).
  assert.deepEqual([lines[LINE_23].number, lines[LINE_23].status], [23, 'not ready']);
  assert.match(lines[LINE_23].why, /^the root administrator has no staff record: with claimRequired on, the root administrator's sign-in is refused\. /);
  assert.deepEqual([lines[LINE_24].number, lines[LINE_24].status], [24, 'not ready']);
  assert.match(lines[LINE_24].why, /^of 1 account labelled a teacher, 0 have a staff record carrying "tx-desoto"; 0 are another district's \(not judged here\); 1 have no verified email, so the server finds no staff record; 0 have no staff record; 0 have one with no district; 0 are labelled "tx-desoto" with a record naming another district: with claimRequired on, each of those 1 is refused at sign-in /);
  // Five since release R5 (lines 13, 23 and 24); two before it (lines 12 and 19 are noted while one district is known).
  assert.match(text.stdout, /NOT READY: 5 lines not ready\.\n$/);
  assertNoPerson(text.stdout + text.stderr);
  assertNoPerson(JSON.stringify(report));

  // What the runbook step expects: the accounts lacking the label are now judged, and so are the named switch and the flag.
  const expected = json(['--district', CURRENT, '--project', PROJECT, '--expect', 'issueDistrictClaim=true', '--expect', 'enforced=false']);
  assert.equal(expected.status, 1);
  const judged = byTopic(expected.report);
  // Since release R2, issueDistrictClaim is on in this checkout: its line is met.
  // Since release R5, claimRequired is on in this checkout: lines 13, 23 and 24 are not ready (above).
  assert.deepEqual(expected.report.lines.filter((entry) => entry.status === 'not ready').map((entry) => entry.topic),
    ['backfill classes', 'settings copy', 'accounts: staff', 'first links: classes and class codes', LINE_23, LINE_24]);
  assert.deepEqual([judged['switch issueDistrictClaim (this checkout)'].status, judged['switch issueDistrictClaim (this checkout)'].why], ['ready', 'on in this checkout\'s code, expected on. This is the code in this checkout, NOT what is deployed.']);
  // Expected off, it is not met: on in this checkout since release R2.
  assert.match(run(['--district', CURRENT, '--project', PROJECT, '--expect', 'issueDistrictClaim=false']).stdout, /^NOT READY 5\. switch issueDistrictClaim \(this checkout\): on in this checkout's code, expected off\. This is the code in this checkout, NOT what is deployed\.$/m);
  assert.match(judged['accounts: staff'].why, /^0 carry the district's label; 1 belong to it by their record and do not;/);
  assert.equal(judged['accounts: students'].status, 'ready');
  assert.deepEqual([judged['rules flag'].status, judged['rules flag'].why], ['ready', 'platformFlags/districtTenancy does not exist (the rules do not enforce districts), expected false']);
  assertNoPerson(JSON.stringify(expected.report));
  assert.deepEqual(await everything(), before, 'nothing was written');
});

test('2. the same district made ready: exit 0, every line ready or noted', async () => {
  await db.doc('classes/readiness-class-2').update({ district: CURRENT });
  // Line 12: the student record in no
  // class is put in one, as the line asks.
  // Put in a class, it names that class's teacher, as the server writes it (classModel membershipFieldsFor), for line 19.
  await db.doc(`grades/${PEOPLE.student.studentId}`).update({ classId: 'readiness-class-2', assignedTeacherEmail: PEOPLE.teacher.email });
  // And so is the one whose class no longer exists.
  await db.doc('grades/readiness-student-in-a-class-not-there').update({ classId: 'readiness-class-2', assignedTeacherEmail: PEOPLE.teacher.email });
  // Line 19: each row corrected to name its class's teacher, and the class given one.
  await db.doc('grades/readiness-student-naming-another-teacher').update({ assignedTeacherEmail: PEOPLE.teacher.email });
  await db.doc('grades/readiness-student-naming-no-teacher').update({ assignedTeacherEmail: PEOPLE.teacher.email });
  await db.doc('classes/readiness-class-3').update({ teacherOfRecord: PEOPLE.teacher.email });
  for (const name of Object.keys(DISTRICT_SETTINGS_PLACES)) {
    // eslint-disable-next-line no-await-in-loop
    await db.doc(districtSettingsPath(CURRENT, name).join('/')).set({ made: `shared ${name}` });
  }
  await auth.setCustomUserClaims(PEOPLE.teacher.uid, { role: 'teacher', district: CURRENT });
  // Lines 23 and 24, not ready since release R5 (claimRequired on in this checkout): the root administrator's staff
  // record exists and carries the district, as the backfill leaves it; the teacher's email is verified, so the
  // server finds their staff record (which carries the district since this file's setup).
  await seedEmulator(db, { [`teacherDirectory/${ROOT_ADMIN_EMAIL}`]: { email: ROOT_ADMIN_EMAIL, accessLevel: 'rootAdmin', district: CURRENT } }, { project: PROJECT });
  await auth.updateUser(PEOPLE.teacher.uid, { emailVerified: true });
  await db.doc('platformFlags/districtTenancy').set({ enforced: false });
  const before = await everything();
  const { status, report, stdout } = json(['--district', CURRENT, '--project', PROJECT]);
  assert.equal(status, 0, stdout);
  assert.equal(report.ready, true);
  assert.deepEqual(report.lines.filter((entry) => entry.status === 'not ready'), []);
  assert.deepEqual(byTopic(report)['rules flag'].why, 'platformFlags/districtTenancy.enforced is false');
  // Every copy is equal, and the screens' switch decides whether that stays so.
  assert.equal(byTopic(report)['settings copy'].status, OWN_SETTINGS === 'off' ? 'noted' : 'ready');
  assert.deepEqual([byTopic(report)['grades in no class'].status, byTopic(report)['grades in no class'].why], ['ready', 'every student record is in a class, so the grade triggers can decide its district']);
  assert.deepEqual([byTopic(report)[LINE_19].status, byTopic(report)[LINE_19].why], ['ready', 'every student record in a class of this district names its class\'s teacher of record, so a student\'s district can be taken from their class']);
  const text = run(['--district', CURRENT, '--project', PROJECT]);
  assert.equal(text.status, 0);
  assert.match(text.stdout, /READY: no line is not ready\.\n$/);
  assertNoPerson(text.stdout + JSON.stringify(report));
  // Judged against what a runbook step expects: met, then not. Stamping is on in this checkout (release R1).
  const met = json(['--district', CURRENT, '--project', PROJECT, '--expect', 'enforced=false', '--expect', 'stampNewWrites=true']);
  assert.equal(met.status, 0, met.stdout);
  assert.deepEqual([byTopic(met.report)['rules flag'].status, byTopic(met.report)['switch stampNewWrites (this checkout)'].status], ['ready', 'ready']);
  const stampingExpectedOff = run(['--district', CURRENT, '--project', PROJECT, '--expect', 'stampNewWrites=false']);
  assert.equal(stampingExpectedOff.status, 1);
  assert.match(stampingExpectedOff.stdout, /^NOT READY 5\. switch stampNewWrites \(this checkout\): on in this checkout's code, expected off\. This is the code in this checkout, NOT what is deployed\.$/m);
  const unmet = run(['--district', CURRENT, '--project', PROJECT, '--expect', 'enforced=true']);
  assert.equal(unmet.status, 1);
  assert.match(unmet.stdout, /^NOT READY 7\. rules flag: platformFlags\/districtTenancy\.enforced is false, expected true$/m);
  assert.deepEqual(await everything(), before, 'nothing was written');

  // A record written before a feature was added (the audit's case: no aiAssist, the newest): still valid, still ready,
  // with a note naming the feature, read as off, on line 1 itself.
  const record = db.doc(`districts/${CURRENT}`);
  const stored = (await record.get()).data().features.aiAssist;
  await record.update({ 'features.aiAssist': FieldValue.delete() });
  try {
    const older = json(['--district', CURRENT, '--project', PROJECT]);
    assert.equal(older.status, 0, older.stdout);
    assert.equal(older.report.ready, true);
    const NOTE = 'features not stored, read as off: aiAssist. Rewrite the record to store it when convenient.';
    // Line 1 stays one line, the note its information: no line is added for it.
    assert.deepEqual(older.report.lines.filter((entry) => entry.number === 1),
      [{ number: 1, topic: 'record', status: 'ready', why: 'the record exists, is valid and is active', code: 'active', info: NOTE }]);
    assert.equal(older.report.lines.length, report.lines.length);
    assert.ok(run(['--district', CURRENT, '--project', PROJECT]).stdout.includes(`READY     1. record: the record exists, is valid and is active (note: ${NOTE})`));
  } finally {
    await record.update({ 'features.aiAssist': stored });
  }
  assert.deepEqual(await everything(), before, 'put back as it was');
});

test('3. a district named by its profile file, with no record: exit 1, with its own reasons', async () => {
  const before = await everything();
  const { status, report } = json(['--profile', FIXTURE, '--project', PROJECT]);
  assert.equal(status, 1);
  assert.equal(report.district, OTHER);
  const lines = byTopic(report);
  assert.deepEqual([lines['profile file'].status, lines['profile file'].why], ['ready', 'the file is a sound profile']);
  assert.deepEqual([lines.record.status, lines.record.why], ['not ready', `no record for "${OTHER}"`]);
  assert.equal(lines['known to the server'].status, 'not ready', 'not in the program\'s own list');
  assert.deepEqual([lines[`other record ${CURRENT}`].status, lines[`other record ${CURRENT}`].why], ['ready', 'valid, "active"']);
  // Since the second settings release a district has its own settings, not a copy of the first one's: nothing is
  // compared, and the line names those it has not set.
  assert.equal(lines['settings copy'].status, 'noted');
  assert.match(lines['settings copy'].why, /^this district keeps its own settings, .*nothing to compare\. Not set, so the built-in ones are used: classSchedule, /);
  assert.equal(lines['accounts: staff'].status, 'noted', 'a new district has no accounts before rostering');
  assert.match(lines['accounts: staff'].why, /^no accounts yet: 0 carry the district's label;.* 1 carry another district's;/);
  assertNoPerson(JSON.stringify(report));
  assert.deepEqual(await everything(), before, 'nothing was written');
});

test('4. a completeness report handed in that is stale: its age, and why it is not accepted', async () => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'district-readiness-'));
  const file = path.join(work, 'completeness.json');
  const old = new Date(Date.now() - 45 * 60 * 1000);
  fs.writeFileSync(file, JSON.stringify(await countAllCollections({ db, district: CURRENT, project: PROJECT, now: () => old })));
  const { status, report } = json(['--district', CURRENT, '--project', PROJECT, '--completeness', file]);
  assert.equal(status, 1);
  const line = byTopic(report)['completeness report'];
  assert.equal(line.status, 'not ready');
  assert.match(line.why, /^the report handed in, counted 45 minutes ago: It was counted at .*: a report must be under 30 minutes old\.$/);
  assert.match(byTopic(report)['backfill classes'].why, /\(the report handed in, counted 45 minutes ago\)$/);
  // A fresh one is accepted.
  fs.writeFileSync(file, JSON.stringify(await countAllCollections({ db, district: CURRENT, project: PROJECT })));
  assert.equal(json(['--district', CURRENT, '--project', PROJECT, '--completeness', file]).status, 0);
});

test('5. refusals before anything is read', () => {
  for (const [args, expected] of [
    [['--district', CURRENT, '--project', PROJECT, '--execute'], /only reads: there is no --execute/],
    [['--district', CURRENT], /--project <project-id> is needed/],
    [['--district', CURRENT, '--profile', FIXTURE, '--project', PROJECT], /not both/],
    [['--project', PROJECT], /Give --district <id> or --profile <file>\./],
    [['--district', 'Not An Id', '--project', PROJECT], /is not a district id/],
    [['--district', CURRENT, '--project', PROJECT, '--expect', 'madeUpSwitch=true'], /"madeUpSwitch" is not a switch or flag this checkout has/],
    [['--district', CURRENT, '--project', PROJECT, '--expect', 'enforced=yes'], /write it as name=true or name=false/],
  ]) {
    const result = run(args);
    assert.equal(result.status, 2, args.join(' '));
    assert.match(result.stderr, expected);
  }
});

test('a mixed backend is refused before anything opens: neither readiness nor the claims pass reads one service from the emulator and another from a real project (audit findings 2 and 3)', async () => {
  const before = await everything();
  const hosts = { firestore: process.env.FIRESTORE_EMULATOR_HOST, auth: process.env.FIREBASE_AUTH_EMULATOR_HOST };
  const cases = mixedBackendCases({ services: ['firestore', 'auth'], demoProject: PROJECT, hosts });
  assert.ok(cases.length >= 8, `the mixed states were built (${cases.length})`);
  const district = resolveDistrictProfile().id;
  for (const testCase of cases) {
    assertBackendRefused({ tool: 'scripts/district-readiness.mjs', testCase, args: (project) => ['--district', district, '--project', project] });
    assertBackendRefused({ tool: 'scripts/backfill-district-claims.mjs', testCase, args: (project) => ['--project', project, '--district', district] });
  }
  assert.deepEqual(await everything(), before, 'nothing was written');
  // And with both emulators and a demo- project, each says which backend it is on before anything else.
  const ran = run(['--district', district, '--project', PROJECT]);
  assert.match(ran.stderr.split('\n')[0], new RegExp(`^Backend: the EMULATORS \\(Firestore at [^,]+, Auth at [^)]+\\) for ${PROJECT}, not a real project\\.$`));
});

test('against the emulators a tool reaches nothing off this machine: no metadata server, no Google endpoint (the lead\'s minor item)', () => {
  const log = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'off-machine-')), 'notes.jsonl');
  const ran = spawnSync(process.execPath, ['--import', path.join(repoRoot, 'tests/integration/support/backendRefusalPreload.mjs'), 'scripts/district-readiness.mjs', '--district', resolveDistrictProfile().id, '--project', PROJECT, '--json'],
    { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, BACKEND_REFUSAL_LOG: log } });
  assert.ok([0, 1].includes(ran.status), ran.stderr);
  assert.equal(JSON.parse(ran.stdout).kind, 'mathmaster-district-readiness-report', 'it ran to its report');
  const notes = fs.readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map((line) => JSON.parse(line));
  assert.deepEqual(notes.filter((entry) => entry.kind !== 'initializeApp'), [], 'no request left the machine');
  assert.ok(notes.some((entry) => entry.kind === 'initializeApp'), 'the app was opened, on the emulators');
  assert.doesNotMatch(ran.stderr, /MetadataLookupWarning/);
});

test('8. the gatherer hands in this checkout\'s browser switch, and the scheduled jobs\' line judges what it was handed (R6)', async () => {
  const before = await everything();
  const facts = await gatherReadiness({ db, auth, district: CURRENT, project: PROJECT });
  assert.deepEqual(facts.switches.browser, { BROWSER_CARRIES_DISTRICT, OWN_SETTINGS }, 'the browser\'s switches, as this checkout has them');
  // With the walks scoped, the line names the browser's switch exactly when the gathered value is off.
  const scoped = { ...facts, switches: { ...facts.switches, tenancy: { ...facts.switches.tenancy, scopeJobWalks: true, stampNewWrites: true, requestDistrictFromAccount: true, issueDistrictClaim: true } } };
  const why = (browser) => readinessLines({ ...scoped, switches: { ...scoped.switches, browser } }).find((entry) => entry.topic === 'scheduled jobs').why;
  assert.equal(why(facts.switches.browser).includes('BROWSER_CARRIES_DISTRICT is off'), BROWSER_CARRIES_DISTRICT !== true);
  assert.equal(why({ BROWSER_CARRIES_DISTRICT: true }).includes('BROWSER_CARRIES_DISTRICT is off'), false);
  assert.deepEqual(await everything(), before, 'gathering wrote nothing');
});

test('14. a district record that turns a student\'s own words on a goal on is NOT READY until the time-to-live policy is ACTIVE (the emulator has none)', async () => {
  // From the record, through the gatherer, to line 14: the district's stored settings turn the words on (with goals on,
  // which they need), and the line says not ready, because nothing can read the policy's state here.
  // (Earlier tests wrote the current district's record; this one changes it and puts it back.)
  const recordPath = `districts/${CURRENT}`;
  const settingsPath = `${recordPath}/settings/policy`;
  const [record, settings] = await Promise.all([db.doc(recordPath).get(), db.doc(settingsPath).get()]);
  assert.ok(record.exists && settings.exists, 'the current district has a record');
  try {
    await db.doc(recordPath).set({ ...record.data(), features: { ...record.data().features, studentGoals: true } });
    await db.doc(settingsPath).set({ ...settings.data(), values: { ...(settings.data().values || {}), studentGoalOwnWords: true } });
    const facts = await gatherReadiness({ db, auth, district: CURRENT, project: PROJECT });
    assert.equal(facts.record.problems.length, 0, `the record with the words on is valid: ${facts.record.problems.join(' ')}`);
    const line = readinessLines(facts).find((entry) => entry.number === 14);
    assert.equal(line.status, 'not ready');
    assert.match(line.why, /own words on a goal are on, but the time-to-live policy on studentGoalWords\.expireAt is not known \(the Firestore emulator has no time-to-live policies\)/);
    // Line 15 from the same record: goals on, and this checkout's stamping on (as shipped since R1), so ready; with stamping off, not ready.
    const goalsLine = readinessLines(facts).find((entry) => entry.number === 15);
    assert.deepEqual([goalsLine.topic, goalsLine.status], ['student goals: stamping', 'ready']);
    const stampingOff = { ...facts, switches: { ...facts.switches, tenancy: { ...facts.switches.tenancy, stampNewWrites: false } } };
    assert.equal(readinessLines(stampingOff).find((entry) => entry.number === 15).status, 'not ready');
    // The same record with the words off: noted, not judged.
    await db.doc(settingsPath).set(settings.data());
    const off = readinessLines(await gatherReadiness({ db, auth, district: CURRENT, project: PROJECT })).find((entry) => entry.number === 14);
    assert.equal(off.status, 'noted');
  } finally {
    await db.doc(recordPath).set(record.data());
    await db.doc(settingsPath).set(settings.data());
  }
});

test('10. line 20, one active district until the rules enforce (audit four\'s F1): a second active record with the flag off is NOT READY (R2 on in this checkout), READY once the flag reads enforced; counts only, nothing written', async () => {
  const LINE_20 = 'one active district until the rules enforce';
  // As test 2 leaves it: one active record, the flag false. READY.
  const flag = db.doc('platformFlags/districtTenancy');
  const flagBefore = (await flag.get()).data();
  const alone = byTopic(json(['--district', CURRENT, '--project', PROJECT]).report)[LINE_20];
  assert.deepEqual([alone.number, alone.status, alone.why], [20, 'ready', '1 district record says active, and the rules\' flag does not read enforced: no second district exists to be reached']);
  // A second active record already there (written past the record tools, which now refuse it: tests/integration/districtRecords).
  const second = buildDistrictProfile('readiness-second-district', { name: 'Second', shortName: 'Second', state: 'TX' });
  const writes = districtRecordWrites(second);
  await seedEmulator(db, Object.fromEntries(writes.map((entry) => [entry.path, entry.data])), { project: PROJECT });
  try {
    const before = await everything();
    assert.equal(DISTRICT_TENANCY.issueDistrictClaim, true, 'R2 on in this checkout');
    const { status, report } = json(['--district', CURRENT, '--project', PROJECT]);
    assert.equal(status, 1);
    const twoWhy = '2 district records say active, and the rules\' flag does not read enforced (enforced is false): a teacher\'s browser can create a roster row naming another district\'s class and its teacher, and while issueDistrictClaim or requestDistrictFromAccount is on, that student signs in in the other district. Only one district\'s record is active until the flag reads enforced: turn the flag on (scripts/set-district-rules-flag.mjs) before either switch goes on';
    assert.deepEqual([byTopic(report)[LINE_20].status, byTopic(report)[LINE_20].why], ['not ready', twoWhy]);
    const text = run(['--district', CURRENT, '--project', PROJECT]);
    assert.ok(text.stdout.includes(`NOT READY 20. ${LINE_20}: ${twoWhy}\n`), text.stdout);
    // The second district's own report says the same (gathered here: the program's own list does not name it).
    const ofSecond = readinessLines(await gatherReadiness({ db, auth, district: second.id, project: PROJECT })).find((entry) => entry.number === 20);
    assert.deepEqual([ofSecond.status, ofSecond.why], ['not ready', twoWhy]);
    assertNoPerson(text.stdout + JSON.stringify(report));
    assert.deepEqual(await everything(), before, 'nothing was written');
    // The flag enforced: READY.
    await flag.set({ enforced: true });
    const enforced = byTopic(json(['--district', CURRENT, '--project', PROJECT]).report)[LINE_20];
    assert.deepEqual([enforced.status, enforced.why], ['ready', 'the rules\' flag reads enforced, so the rules keep the 2 active districts apart']);
  } finally {
    await flag.set(flagBefore);
    for (const entry of [...writes].reverse()) await db.doc(entry.path).delete(); // eslint-disable-line no-await-in-loop
  }
});

test('11. line 23, the root administrator\'s staff record (the lead\'s order of 2026-12-21; LINE23B): only the district it names is judged. With claimRequired expected on, no record, one with no district, one naming a district with no record or one not active are NOT READY; one naming another active district is NOTED, not judged; this district\'s is READY; read from the record itself, the address never printed, nothing written', async () => {
  const record = db.doc(`teacherDirectory/${ROOT_ADMIN_EMAIL}`);
  const recordBefore = await record.get();
  const AFTER = ': with claimRequired on, the root administrator\'s sign-in is refused. Before claimRequired goes on, that record must exist '
    + '(their own sign-in writes it, with no district) and carry their own district (the backfill stamps it: scripts/backfill-district.mjs)';
  const judged = (expect) => {
    const { report, stdout } = json(['--district', CURRENT, '--project', PROJECT, ...(expect ? ['--expect', expect] : [])]);
    assert.ok(!stdout.includes(ROOT_ADMIN_EMAIL) && !stdout.includes(ROOT_ADMIN_EMAIL.toUpperCase()), 'the address is never printed');
    assertNoPerson(stdout);
    const entry = byTopic(report)[LINE_23];
    return [entry.number, entry.status, entry.why];
  };
  const adminRecord = (district) => ({ email: ROOT_ADMIN_EMAIL, accessLevel: 'rootAdmin', ...(district && { district }) });
  // Another district's record, written past the record tools (as test 10 does), first active, then in setup.
  const second = buildDistrictProfile('readiness-admin-elsewhere', { name: 'Elsewhere', shortName: 'Elsewhere', state: 'TX' });
  const writes = districtRecordWrites(second);
  const recordPath = `${writes[0].path.split('/')[0]}/${second.id}`;
  try {
    for (const [data, state] of [
      [null, 'the root administrator has no staff record'],
      [adminRecord(null), 'the root administrator\'s staff record carries no district'],
      [adminRecord(OTHER), `the root administrator's staff record carries the district "${OTHER}", which has no record`],
    ]) {
      if (data) await seedEmulator(db, { [record.path]: data }, { project: PROJECT });
      else await record.delete();
      const before = await everything();
      assert.deepEqual(judged('claimRequired=true'), [23, 'not ready', `${state}${AFTER}`], `${state}: claimRequired expected on`);
      assert.deepEqual(judged(null), [23, DISTRICT_TENANCY.claimRequired === true ? 'not ready' : 'noted', `${state}${AFTER}`], `${state}: as this checkout has claimRequired`);
      assert.deepEqual(await everything(), before, 'nothing was written');
    }
    // Their own district is another one with an active record: not judged here, with claimRequired expected on or not.
    await seedEmulator(db, { ...Object.fromEntries(writes.map((entry) => [entry.path, entry.data])), [record.path]: adminRecord(second.id) }, { project: PROJECT });
    const ELSEWHERE = `not judged here: the root administrator's staff record carries the district "${second.id}", their own, and their sign-in is judged by readiness for that district. `
      + 'It does not depend on this one. In this district they have no standing access (decision Q4): they come in only through a staff entry, which is not built';
    const before = await everything();
    assert.deepEqual(judged('claimRequired=true'), [23, 'noted', ELSEWHERE]);
    assert.deepEqual(judged(null), [23, 'noted', ELSEWHERE]);
    assert.deepEqual(await everything(), before, 'nothing was written');
    // The same district in setup: their sign-in would be refused there, so NOT READY.
    assert.ok((await db.doc(recordPath).get()).exists, `the record is at ${recordPath}`);
    await db.doc(recordPath).update({ status: 'setup' });
    assert.deepEqual(judged('claimRequired=true'), [23, 'not ready', `the root administrator's staff record carries the district "${second.id}", whose record says "setup", not active${AFTER}`]);
    await seedEmulator(db, { [record.path]: adminRecord(CURRENT) }, { project: PROJECT });
    assert.deepEqual(judged('claimRequired=true'), [23, 'ready', `the root administrator's staff record carries "${CURRENT}"`]);
  } finally {
    for (const entry of [...writes].reverse()) await db.doc(entry.path).delete(); // eslint-disable-line no-await-in-loop
    if (recordBefore.exists) await seedEmulator(db, { [record.path]: recordBefore.data() }, { project: PROJECT });
    else await record.delete();
  }
});

test('12. line 24, every staff account\'s own staff record (audit four\'s R5 verdict): real Auth accounts labelled a teacher, each record found by the verified email; no record, no district, a record disagreeing with the label, and an unverified email are counted and NOT READY with claimRequired expected on; another district\'s are not judged; no person printed, nothing written', async () => {
  const staffOf = async () => (await gatherReadiness({ db, auth, district: CURRENT, project: PROJECT })).staffRecords;
  const baseline = await staffOf();
  const ACCOUNTS = [
    ['readiness-staff-ready', 'staff.ready@example.test', true, { district: CURRENT }, { district: CURRENT }],
    ['readiness-staff-none', 'staff.none@example.test', true, { district: CURRENT }, null],
    ['readiness-staff-unlabelled-none', 'staff.unlabelled@example.test', true, {}, null],
    ['readiness-staff-unstamped', 'staff.unstamped@example.test', true, {}, {}],
    ['readiness-staff-disagrees', 'staff.disagrees@example.test', true, { district: CURRENT }, { district: OTHER }],
    ['readiness-staff-other', 'staff.other@example.test', true, { district: OTHER }, { district: OTHER }],
    ['readiness-staff-unverified', 'staff.unverified@example.test', false, { district: CURRENT }, { district: CURRENT }],
  ];
  const secrets = ACCOUNTS.flatMap(([uid, email]) => [uid, email, email.toUpperCase()]);
  try {
    for (const [uid, email, emailVerified, label, record] of ACCOUNTS) {
      await auth.createUser({ uid, email, emailVerified }); // eslint-disable-line no-await-in-loop
      await auth.setCustomUserClaims(uid, { role: 'teacher', ...label }); // eslint-disable-line no-await-in-loop
      if (record) await seedEmulator(db, { [`teacherDirectory/${email}`]: { email, accessLevel: 'teacher', ...record } }, { project: PROJECT }); // eslint-disable-line no-await-in-loop
    }
    const before = await everything();
    const counted = await staffOf();
    const added = Object.fromEntries(Object.keys(counted).map((key) => [key, counted[key] - baseline[key]]));
    assert.deepEqual(added, { accounts: 7, thisDistrict: 1, anotherDistrict: 1, noVerifiedEmail: 1, noRecord: 2, recordNoDistrict: 1, recordDisagrees: 1 });
    const { report, stdout } = json(['--district', CURRENT, '--project', PROJECT, '--expect', 'claimRequired=true']);
    const entry = byTopic(report)[LINE_24];
    assert.equal(entry.number, 24);
    assert.equal(entry.status, 'not ready');
    assert.ok(entry.why.includes(`have no staff record; `) && entry.why.includes('INITIAL_TEACHER_EMAILS on the deployed functions'), entry.why);
    const text = run(['--district', CURRENT, '--project', PROJECT, '--expect', 'claimRequired=true']).stdout;
    for (const secret of secrets) assert.ok(!(stdout + text).includes(secret), `"${secret}" is in the output`);
    assertNoPerson(stdout + text);
    assert.deepEqual(await everything(), before, 'nothing was written');
  } finally {
    for (const [uid, email] of ACCOUNTS) {
      await auth.deleteUser(uid).catch(() => {}); // eslint-disable-line no-await-in-loop
      await db.doc(`teacherDirectory/${email}`).delete(); // eslint-disable-line no-await-in-loop
    }
  }
  assert.deepEqual(await staffOf(), baseline, 'as it was');
});

test('line 6: an account with neither the label nor a record is NOT READY, staff and students apart; disabled, it is said and not judged; no person in the output', async () => {
  const topics = { staff: 'accounts: staff', students: 'accounts: students' };
  const read = () => byTopic(json(['--district', CURRENT, '--project', PROJECT, '--expect', 'issueDistrictClaim=true']).report);
  const PLANTED = {
    students: { uid: 'readiness-no-record-student', claims: { role: 'student', studentId: '7777001' }, secret: '7777001' },
    staff: { uid: 'readiness-no-record-staff', email: 'readiness.no.record@example.test', claims: { role: 'teacher' }, secret: 'readiness.no.record@example.test' },
  };
  await auth.setCustomUserClaims(PEOPLE.teacher.uid, { role: 'teacher', district: CURRENT });
  try {
    const clean = read();
    assert.deepEqual([clean[topics.staff].status, clean[topics.students].status], ['ready', 'ready'], 'everybody labelled');
    for (const [kind, planted] of Object.entries(PLANTED)) {
      await auth.createUser({ uid: planted.uid, ...(planted.email ? { email: planted.email, emailVerified: true } : {}) }); // eslint-disable-line no-await-in-loop
      await auth.setCustomUserClaims(planted.uid, planted.claims); // eslint-disable-line no-await-in-loop
      const before = await everything(); // eslint-disable-line no-await-in-loop
      const found = read();
      assert.deepEqual([found[topics[kind]].status, found[topics[kind]].code], ['not ready', 'no-record'], kind);
      assert.match(found[topics[kind]].why, / 1 have no record to read\. Nothing can label an account with no record/);
      assert.equal(found[topics[kind === 'staff' ? 'students' : 'staff']].status, 'ready');
      assert.ok(!JSON.stringify(found).includes(planted.secret) && !JSON.stringify(found).includes(planted.uid), 'no person in the output');
      assert.deepEqual(await everything(), before, 'nothing was written'); // eslint-disable-line no-await-in-loop
      await auth.updateUser(planted.uid, { disabled: true }); // eslint-disable-line no-await-in-loop
      const disabled = read();
      assert.equal(disabled[topics[kind]].status, 'ready');
      assert.match(disabled[topics[kind]].why, / 1 have no record to read \(1 of them disabled, not judged\)$/);
      await auth.deleteUser(planted.uid); // eslint-disable-line no-await-in-loop
    }
  } finally {
    for (const { uid } of Object.values(PLANTED)) await auth.deleteUser(uid).catch(() => {}); // eslint-disable-line no-await-in-loop
    await auth.setCustomUserClaims(PEOPLE.teacher.uid, { role: 'teacher' });
  }
});

test('15. line 25, the scoped walks\' indexes, through the tool itself (audit four on the release guard): --indexes <file> is handed on and judged; without it the line is only noted', async () => {
  const { SCOPED_WALK_INDEXES } = await import('../../../scripts/lib/scopedWalkIndexes.mjs');
  const LINE_25 = 'the scoped walks\' indexes are built';
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'readiness-indexes-'));
  const listed = (state = () => 'READY') => SCOPED_WALK_INDEXES.map(({ collectionGroup, fields }, at) => ({
    name: `projects/${PROJECT}/databases/(default)/collectionGroups/${collectionGroup}/indexes/CICAgOjXh4E${at}`,
    queryScope: 'COLLECTION',
    fields: [...fields.map((fieldPath) => ({ fieldPath, order: 'ASCENDING' })), { fieldPath: '__name__', order: 'ASCENDING' }],
    state: state(collectionGroup),
  }));
  const withList = (name, content) => {
    const file = path.join(folder, name);
    fs.writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content));
    return ['--district', CURRENT, '--project', PROJECT, '--indexes', file];
  };
  try {
    const before = await everything();
    assert.equal(DISTRICT_TENANCY.scopeJobWalks, true, 'this checkout scopes the walks, so a missing index is NOT READY');

    // Not handed in: noted, and it says how to have it judged.
    const none = byTopic(json(['--district', CURRENT, '--project', PROJECT]).report)[LINE_25];
    assert.equal(none.number, 25);
    assert.equal(none.status, 'noted');
    assert.match(none.why, /^not read: the tool reads no index\. Hand in the project's own list \(--indexes <file>\) to have the 7 judged$/);

    // All seven, built.
    const all = byTopic(json(withList('all.json', listed())).report)[LINE_25];
    assert.equal(all.status, 'ready');
    assert.equal(all.why, 'all 7 are in the project\'s list and built');
    assert.match(run(withList('all.json', listed())).stdout, /^READY\s+25\. the scoped walks' indexes are built: all 7 are in the project's list and built$/m);

    // One missing, one still building: NOT READY, each named; and the tool's exit says so.
    const partial = listed((collectionGroup) => (collectionGroup === 'examSessions' ? 'CREATING' : 'READY')).filter(({ name }) => !name.includes('/collectionGroups/presence/'));
    const short = json(withList('partial.json', partial));
    const entry = byTopic(short.report)[LINE_25];
    assert.equal(entry.status, 'not ready');
    assert.match(entry.why, /^missing: presence; not built yet: examSessions \(CREATING\)\. /);
    assert.equal(short.report.ready, false);
    assert.equal(short.status, 1);

    // A file that is JSON and not an index list: NOT READY. A file that is not JSON, or is not there: refused before anything is read.
    assert.equal(byTopic(json(withList('other.json', { indexes: [] })).report)[LINE_25].status, 'not ready');
    const unreadable = run(withList('broken.json', '{ not json'));
    assert.equal(unreadable.status, 2);
    assert.match(unreadable.stderr, /^--indexes .*broken\.json cannot be read as JSON\.$/m);
    assert.equal(unreadable.stdout, '');
    const absent = run(['--district', CURRENT, '--project', PROJECT, '--indexes', path.join(folder, 'no-such-file.json')]);
    assert.equal(absent.status, 2);
    assert.equal(absent.stdout, '');

    assert.deepEqual(await everything(), before, 'nothing was written');
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
});
