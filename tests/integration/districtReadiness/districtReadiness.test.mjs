// THE READINESS REPORT, IN THE EMULATORS (scripts/district-readiness.mjs; scripts/lib/districtReadiness.mjs).
//
// The real script, as an operator types it, against the Firestore and Auth emulators through the real Admin SDK:
//
//   1. the current district before it is ready: exit 1, and each line not ready says exactly why (the record
//      is ready; a class without a district; ten settings documents not copied; a teacher's account without
//      the label is noted, and judged only with --expect issueDistrictClaim=true); the switches and the rules'
//      flag are noted, and judged against --expect;
//   2. the same district made ready: exit 0, every line ready or noted; an --expect met, and one not;
//   3. a district named by its profile file that has no record: exit 1, "no record", not known to the server, and its own
//      reasons; its accounts "no accounts yet", noted;
//   4. a completeness report handed in that is stale: the line says how old it is and why it is not accepted;
//   5. it WRITES NOTHING: every document and every account is as it was, after every run;
//   6. NO PERSON in any output: no email, account id, student id or name, in the text or the JSON;
//   7. refusals before anything is read: --execute, no project, both --district and --profile, neither, an --expect
//      naming no switch or flag, or with a value other than true or false.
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

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { DISTRICT_SETTINGS_PLACES, SHARED_SETTINGS_DOCS, districtSettingsPath } from '../../../functions/shared/sharedSettingsDocs.mjs';
import { countAllCollections } from '../../../scripts/lib/districtCompleteness.mjs';
import { writeDistrictRecord } from '../../../scripts/lib/districtRecordWriter.mjs';
import { isEmulatorOnlyProject, seedEmulator } from '../../../scripts/lib/districtTestFixture.mjs';
import { assertBackendRefused, mixedBackendCases } from '../support/backendRefusal.mjs';
import { gatherReadiness, readinessLines } from '../../../scripts/lib/districtReadiness.mjs';
import { BROWSER_CARRIES_DISTRICT } from '../../../src/platform/district/browserCarriesDistrict.js';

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
};
const SECRETS_OF_PEOPLE = [PEOPLE.teacher.uid, PEOPLE.teacher.email, PEOPLE.teacher.name, PEOPLE.student.uid, PEOPLE.student.studentId, PEOPLE.student.name];

const run = (args) => spawnSync(process.execPath, ['scripts/district-readiness.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: process.env });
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
    'classes/readiness-class-1': { name: 'A class', district: CURRENT },
    'classes/readiness-class-2': { name: 'A class with no district yet' },
    [`teacherDirectory/${PEOPLE.teacher.email}`]: { email: PEOPLE.teacher.email, displayName: PEOPLE.teacher.name, active: true, district: CURRENT },
    [`grades/${PEOPLE.student.studentId}`]: { firstName: 'Studently', lastName: 'Person', district: CURRENT },
    'grades/readiness-student-in-a-class': { classId: 'readiness-class-1', district: CURRENT },
    // The connection check's own document: in no class, no district's, no student (KG20). Never counted against readiness.
    'grades/test_connection': { ok: true, at: 1765400000000 },
  }, { project: PROJECT });
  await auth.createUser({ uid: PEOPLE.teacher.uid, email: PEOPLE.teacher.email, displayName: PEOPLE.teacher.name });
  await auth.setCustomUserClaims(PEOPLE.teacher.uid, { role: 'teacher' });
  await auth.createUser({ uid: PEOPLE.student.uid, displayName: PEOPLE.student.name });
  await auth.setCustomUserClaims(PEOPLE.student.uid, { role: 'student', studentId: PEOPLE.student.studentId, district: CURRENT });
});

test('1. the current district before it is ready: exit 1, and each line says exactly why', async () => {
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
  // This checkout has dualWriteDistrictSettings off, as shipped: the line says the order too (KG16).
  assert.equal(lines['settings copy'].why, `not copied: ${Object.keys(DISTRICT_SETTINGS_PLACES).join(', ')}; and dualWriteDistrictSettings is off: copy only once the server writes both copies`);
  assert.equal(lines['accounts: staff'].status, 'noted', 'lacking the label is noted without --expect issueDistrictClaim=true');
  assert.match(lines['accounts: staff'].why, /^some lack the label, not judged without --expect issueDistrictClaim=true: 0 carry the district's label; 1 belong to it by their record and do not;/);
  assert.deepEqual([lines['accounts: students'].status], ['ready']);
  assert.match(lines['accounts: students'].why, /^1 carry the district's label; 0 belong to it by their record and do not;/);
  assert.equal(lines['switches (this checkout)'].status, 'noted');
  assert.match(lines['switches (this checkout)'].why, /DISTRICT_TENANCY: .*stampNewWrites off.*refuseInactiveDistrict off[^.]*\. OUTSIDE_ID_SWITCHES: lookup off\. SCHOOL_SWITCHES: records off\. This is the code in this checkout, NOT what is deployed\./);
  assert.deepEqual([lines['rules flag'].status, lines['rules flag'].why], ['noted', 'platformFlags/districtTenancy does not exist (the rules do not enforce districts)']);
  assert.equal(lines['known to the server'].status, 'ready');
  // 12: of the two student records, the one in no class; noted while requestDistrictFromAccount is not to go on.
  assert.deepEqual([lines['grades in no class'].status, lines['grades in no class'].why], ['noted', '1 student record is in no class: it will be refused by the grade triggers (syncGradeToClassroom, syncSectionGradeToClassroom) while requestDistrictFromAccount is on, since a grade\'s district is decided by its class']);
  assert.equal(byTopic(json(['--district', CURRENT, '--project', PROJECT, '--expect', 'requestDistrictFromAccount=true']).report)['grades in no class'].status, 'not ready');
  assert.match(text.stdout, /^NOT READY 3\. backfill classes: 1 record without a district \(counted now\)$/m);
  assert.match(text.stdout, /NOT READY: 2 lines not ready\.\n$/);
  assertNoPerson(text.stdout + text.stderr);
  assertNoPerson(JSON.stringify(report));

  // What the runbook step expects: the accounts lacking the label are now judged, and so are the named switch and the flag.
  const expected = json(['--district', CURRENT, '--project', PROJECT, '--expect', 'issueDistrictClaim=true', '--expect', 'enforced=false']);
  assert.equal(expected.status, 1);
  const judged = byTopic(expected.report);
  assert.deepEqual(expected.report.lines.filter((entry) => entry.status === 'not ready').map((entry) => entry.topic),
    ['backfill classes', 'settings copy', 'switch issueDistrictClaim (this checkout)', 'accounts: staff']);
  assert.equal(judged['switch issueDistrictClaim (this checkout)'].why, 'off in this checkout\'s code, expected on. This is the code in this checkout, NOT what is deployed.');
  assert.match(judged['accounts: staff'].why, /^0 carry the district's label; 1 belong to it by their record and do not;/);
  assert.equal(judged['accounts: students'].status, 'ready');
  assert.deepEqual([judged['rules flag'].status, judged['rules flag'].why], ['ready', 'platformFlags/districtTenancy does not exist (the rules do not enforce districts), expected false']);
  assertNoPerson(JSON.stringify(expected.report));
  assert.deepEqual(await everything(), before, 'nothing was written');
});

test('2. the same district made ready: exit 0, every line ready or noted', async () => {
  await db.doc('classes/readiness-class-2').update({ district: CURRENT });
  for (const name of Object.keys(DISTRICT_SETTINGS_PLACES)) {
    // eslint-disable-next-line no-await-in-loop
    await db.doc(districtSettingsPath(CURRENT, name).join('/')).set({ made: `shared ${name}` });
  }
  await auth.setCustomUserClaims(PEOPLE.teacher.uid, { role: 'teacher', district: CURRENT });
  await db.doc('platformFlags/districtTenancy').set({ enforced: false });
  const before = await everything();
  const { status, report, stdout } = json(['--district', CURRENT, '--project', PROJECT]);
  assert.equal(status, 0, stdout);
  assert.equal(report.ready, true);
  assert.deepEqual(report.lines.filter((entry) => entry.status === 'not ready'), []);
  assert.deepEqual(byTopic(report)['rules flag'].why, 'platformFlags/districtTenancy.enforced is false');
  // KG20 (the break rehearsal): the connection check's own document is in no class and carries no district, and is
  // neither a grade in no class (the one counted is the student seeded with none; case 1 says so too) nor a record
  // without a district.
  assert.match(byTopic(report)['grades in no class'].why, /^1 student record is in no class/);
  assert.equal(byTopic(report)['backfill grades'].status, 'ready');
  const text = run(['--district', CURRENT, '--project', PROJECT]);
  assert.equal(text.status, 0);
  assert.match(text.stdout, /READY: no line is not ready\.\n$/);
  assertNoPerson(text.stdout + JSON.stringify(report));
  // Judged against what a runbook step expects: met, then not.
  const met = json(['--district', CURRENT, '--project', PROJECT, '--expect', 'enforced=false', '--expect', 'stampNewWrites=false']);
  assert.equal(met.status, 0, met.stdout);
  assert.deepEqual([byTopic(met.report)['rules flag'].status, byTopic(met.report)['switch stampNewWrites (this checkout)'].status], ['ready', 'ready']);
  const unmet = run(['--district', CURRENT, '--project', PROJECT, '--expect', 'enforced=true']);
  assert.equal(unmet.status, 1);
  assert.match(unmet.stdout, /^NOT READY 7\. rules flag: platformFlags\/districtTenancy\.enforced is false, expected true$/m);
  assert.deepEqual(await everything(), before, 'nothing was written');

  // A record written before a feature was added (the audit's case: no pilotReport): still valid, still ready,
  // with a note naming the feature, read as off, on line 1 itself; and the rules-flag tool turns the flag on for it.
  const record = db.doc(`districts/${CURRENT}`);
  const stored = (await record.get()).data().features.pilotReport;
  await record.update({ 'features.pilotReport': FieldValue.delete() });
  try {
    const older = json(['--district', CURRENT, '--project', PROJECT]);
    assert.equal(older.status, 0, older.stdout);
    assert.equal(older.report.ready, true);
    assert.equal(older.report.record.valid, true);
    const NOTE = 'features not stored, read as off: pilotReport. Rewrite the record to store it when convenient.';
    // Line 1 stays one line with its code, the note its information: no line is added for it.
    assert.deepEqual(older.report.lines.filter((entry) => entry.number === 1),
      [{ number: 1, topic: 'record', status: 'ready', why: 'the record exists, is valid and is active', code: 'active', info: NOTE }]);
    assert.equal(older.report.lines.length, report.lines.length);
    assert.match(run(['--district', CURRENT, '--project', PROJECT]).stdout, new RegExp(`^READY     1\\. record: the record exists, is valid and is active \\(note: ${NOTE.replace(/[.,()]/g, '\\$&')}\\)$`, 'm'));
    // The rules-flag tool takes that report: its dry run plans the write and shows the note; --execute writes it.
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'readiness-flag-'));
    const reports = [CURRENT, ...(await db.collection('districts').listDocuments()).map((ref) => ref.id).filter((id) => id !== CURRENT)].map((id) => {
      const file = path.join(work, `${id}.json`);
      fs.writeFileSync(file, json(['--district', id, '--project', PROJECT]).stdout);
      return file;
    });
    const flag = (args) => spawnSync(process.execPath, ['scripts/set-district-rules-flag.mjs', '--project', PROJECT, '--district', CURRENT, ...reports.flatMap((file) => ['--readiness', file]), ...args],
      { cwd: repoRoot, encoding: 'utf8', env: process.env });
    const dry = flag([]);
    assert.equal(dry.status, 0, dry.stdout + dry.stderr);
    assert.match(dry.stdout, /^DRY RUN\. Nothing was written\./m);
    assert.ok(dry.stdout.includes(`has lines 1, 3 and 6 READY. Note on its record: ${NOTE}`), dry.stdout);
    const fingerprint = dry.stdout.match(/PLAN FINGERPRINT: ([0-9a-f]{16})/)?.[1];
    assert.ok(fingerprint, dry.stdout);
    assert.deepEqual((await db.doc('platformFlags/districtTenancy').get()).data(), { enforced: false }, 'the dry run wrote nothing');
    const wrote = flag(['--execute', '--confirm-project', PROJECT, '--plan', fingerprint, '--operator', 'Test Operator', '--out', path.join(work, 'out'), '--i-understand-this-writes']);
    assert.equal(wrote.status, 0, wrote.stdout + wrote.stderr);
    assert.deepEqual((await db.doc('platformFlags/districtTenancy').get()).data(), { enforced: true }, '--execute turned it on');
    assertNoPerson(dry.stdout + wrote.stdout);
  } finally {
    await record.update({ 'features.pilotReport': stored });
    await db.doc('platformFlags/districtTenancy').set({ enforced: false });
  }
  assert.deepEqual(await everything(), before, 'put back as it was');
});

test('14. A1: with a class and a staff record as the server writes them with stamping off, --expect requestDistrictFromAccount=true is refused; noted without it', async () => {
  // The real writers' shapes (functions/accountsFunctions.js): saveClass writes normalizeClassInput's record with
  // its created and updated fields, setTeacherAccess writes { email, active, accessLevel, updatedAt, updatedBy };
  // each through districtStampFor, which adds nothing while stampNewWrites is off (as shipped).
  const { normalizeClassInput } = await import('../../../functions/shared/classModel.mjs');
  const classRecord = normalizeClassInput({ name: 'Algebra 1', period: '2' }, { existing: null });
  assert.equal(classRecord.district, undefined, 'the class normalizer names no district');
  const staffEmail = 'new.teacher@district.example.test';
  await db.doc('classes/readiness-a1-class').set({ ...classRecord, createdAt: FieldValue.serverTimestamp(), createdBy: 'root-admin-uid', updatedAt: FieldValue.serverTimestamp(), updatedBy: 'root-admin-uid' });
  await db.doc(`teacherDirectory/${staffEmail}`).set({ email: staffEmail, active: true, accessLevel: 'teacher', updatedAt: FieldValue.serverTimestamp(), updatedBy: 'root-admin-uid' });
  try {
    const before = await everything();
    const TOPIC = 'anchors: classes, class codes and staff records';
    const expected = json(['--district', CURRENT, '--project', PROJECT, '--expect', 'requestDistrictFromAccount=true']);
    assert.equal(expected.status, 1, expected.stdout);
    const line = byTopic(expected.report)[TOPIC];
    assert.equal(line.status, 'not ready');
    assert.match(line.why, /^classes: 1 record without a district; teacherDirectory: 1 record without a district\. With requestDistrictFromAccount on, /);
    assert.deepEqual(expected.report.lines.filter((entry) => entry.status === 'not ready').map((entry) => entry.topic).sort(),
      // (the student seeded in no class is line 12's, as case 1 says)
      ['backfill classes', 'backfill teacherDirectory', 'switch requestDistrictFromAccount (this checkout)', 'grades in no class', TOPIC].sort());
    // Without the --expect (the switch is off in this checkout): noted, and the report stays as line 3 makes it.
    const plain = json(['--district', CURRENT, '--project', PROJECT]);
    assert.equal(byTopic(plain.report)[TOPIC].status, 'noted');
    assertNoPerson(JSON.stringify(expected.report) + JSON.stringify(plain.report));
    assert.deepEqual(await everything(), before, 'nothing was written');
  } finally {
    await db.doc('classes/readiness-a1-class').delete();
    await db.doc(`teacherDirectory/${staffEmail}`).delete();
  }
  // Stamped again: line 14 ready with the switch expected.
  assert.equal(byTopic(json(['--district', CURRENT, '--project', PROJECT, '--expect', 'requestDistrictFromAccount=true']).report)['anchors: classes, class codes and staff records'].status, 'ready');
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
  assert.equal(lines['settings copy'].status, 'not ready');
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

// The scheduled jobs' rule judges the browser's own switch (BROWSER_CARRIES_DISTRICT) beside the tenancy's. The
// facts come from the real gatherer, against the emulator; only the tenancy's scopeJobWalks is set on, as a checkout
// with it on would have it. A gatherer that handed in anything but the module's own value would pass line 9 here.
test('9. with scopeJobWalks on in the checkout, line 9 names BROWSER_CARRIES_DISTRICT while the browser\'s module has it off', async () => {
  const facts = await gatherReadiness({ db, auth, district: CURRENT, project: PROJECT });
  assert.deepEqual(facts.switches.browser, { BROWSER_CARRIES_DISTRICT }, 'the gatherer hands in the browser module\'s own value');
  assert.equal(BROWSER_CARRIES_DISTRICT, false, 'off as shipped');
  facts.switches.tenancy = { ...facts.switches.tenancy, scopeJobWalks: true, stampNewWrites: true, requestDistrictFromAccount: true, issueDistrictClaim: true };
  const line = readinessLines(facts).find((entry) => entry.topic === 'scheduled jobs');
  assert.equal(line.status, 'not ready');
  assert.match(line.why, /scopeJobWalks is on, and BROWSER_CARRIES_DISTRICT is off/);
});
