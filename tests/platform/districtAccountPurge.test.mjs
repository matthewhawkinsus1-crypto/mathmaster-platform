// DELETING ONE DISTRICT'S SIGN-IN ACCOUNTS AND STORED FILES
// (scripts/lib/districtAccountPurge.mjs, scripts/purge-district-accounts.mjs).
// Whether it is ever run is the owner's decision 4, still open; it is built
// dry-run and unexecuted, and tested only against fakes.
//
//   - a dry run reads the export's files and touches no project; told to
//     (the script's --project) it also reads the district's record, one
//     document, and judges it as the real run does, writing nothing;
//   - nothing is deleted unless the export is verified and of this district,
//     the district's record says `ended` with its retention period over, and
//     every flag was typed, its own flag included; every refusal comes before
//     the first write, and says every reason;
//   - only what the export PROVES is the district's is deleted; what looks
//     like it but cannot be proven is named in the certificate and left; the
//     platform administrator is never deleted;
//   - a run that is cut off is finished with resume, and reaches nothing it
//     did not plan at the start.

import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { stepsAllowed } from './helpers/stepsAllowed.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DEFAULT_PURGE_AFTER_END_DAYS, districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import { canonicalJson, exportDistrictData, sha256 } from '../../scripts/lib/districtExport.mjs';
import {
  ACCOUNT_CERTIFICATE_FILE, ACCOUNT_CERTIFICATE_TEXT_FILE, ACCOUNT_DELETION_CERTIFICATE_KIND, ACCOUNT_PURGE_JOURNAL_FILE, ACCOUNT_PURGE_PLAN_FILE,
  DistrictAccountPurgeRefused, PROOF_GAPS, accountCertificateChecksum, accountVerdict, districtIdentitiesFromExport, fileVerdict,
  purgeDistrictAccounts,
} from '../../scripts/lib/districtAccountPurge.mjs';
import { verifyDistrictExport } from '../../scripts/lib/districtExportVerify.mjs';
import { FakeAuth, FakeBucket, FakeDistrictDatabase } from './helpers/fakeDistrictDatabase.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CURRENT = resolveDistrictProfile().id;
const PROJECT = 'demo-account-purge-test';
const BUCKET = 'demo-account-purge-test.appspot.com';
const ENDED_AT = '2026-09-01T00:00:00.000Z';
const AFTER_RETENTION = () => new Date('2026-12-10T12:00:00.000Z');

const temporary = [];
const newDirectory = (name = 'dir') => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-account-purge-test-'));
  temporary.push(directory);
  return path.join(directory, name);
};
test.after(() => temporary.forEach((directory) => fs.rmSync(directory, { recursive: true, force: true })));

const endedRecord = (overrides = {}) => ({ ...districtRecordFromProfile(resolveDistrictProfile(), { status: 'ended', endedAt: ENDED_AT }).record, ...overrides });

const TEACHER = { uid: 'google-uid-teacher-1', email: 'teacher.one@school.example.org' };
const ADMIN_UID = 'google-uid-admin';

/** The district's records: two students, a teacher, the administrator in the directory, one assignment. */
const school = (record = endedRecord(), extra = {}) => new FakeDistrictDatabase({
  ...extra,
  'grades/stu-1': { name: 'Ada' },
  'grades/Stu-2': { name: 'Ben' },
  'grades/stu-1/attemptSignals/sig-1': { kind: 'pause' },
  [`teacherDirectory/${TEACHER.email}`]: { email: TEACHER.email, uid: TEACHER.uid, accessLevel: 'teacher' },
  [`teacherDirectory/${ROOT_ADMIN_EMAIL}`]: { email: ROOT_ADMIN_EMAIL, uid: ADMIN_UID, accessLevel: 'rootAdmin' },
  'assignments/a-1': { title: 'Lines' },
  ...(record ? { [`districts/${CURRENT}`]: record } : {}),
  [`districts/${CURRENT}/settings/policy`]: { version: 1, values: {} },
});

/** Every account there is: the district's, ones that look like it and are not provable, others. */
const accounts = () => new FakeAuth([
  // The district's, provably.
  { uid: 'student:STU-1', customClaims: { role: 'student', studentId: 'stu-1' } },
  { uid: 'student:STU-2', customClaims: { role: 'student', studentId: 'Stu-2' } },
  { uid: TEACHER.uid, email: TEACHER.email, customClaims: { role: 'teacher', assignmentRepairer: false } },
  // Never: the platform administrator.
  { uid: ADMIN_UID, email: ROOT_ADMIN_EMAIL, customClaims: { role: 'teacher', admin: true, rootAdmin: true } },
  // Looks like the district's, cannot be proven.
  { uid: 'student:STU-9', customClaims: { role: 'student', studentId: 'stu-1' } },
  { uid: 'legacy-uid-ada', customClaims: { role: 'student', studentId: 'stu-1' } },
  { uid: 'google-uid-other', email: TEACHER.email, customClaims: { role: 'teacher' } },
  // Nothing to do with the district.
  { uid: 'student:NORTH-7', customClaims: { role: 'student', studentId: 'NORTH-7' } },
  { uid: 'google-uid-elsewhere', email: 'someone@elsewhere.example.org', customClaims: { role: 'teacher' } },
]);
const OURS = ['student:STU-1', 'student:STU-2', TEACHER.uid];

const files = () => new FakeBucket({
  [`classroomResources/${TEACHER.uid}/a-1/Lines notes.pdf`]: { mathMasterAssignmentId: 'a-1', mathMasterTeacherUid: TEACHER.uid },
  // Its labels disagree with its place.
  [`classroomResources/${TEACHER.uid}/a-1/Moved.pdf`]: { mathMasterAssignmentId: 'a-other', mathMasterTeacherUid: TEACHER.uid },
  // A teacher of the district's, an assignment that is not in the export.
  [`classroomResources/${TEACHER.uid}/a-gone/Old notes.pdf`]: { mathMasterAssignmentId: 'a-gone', mathMasterTeacherUid: TEACHER.uid },
  // Another district's, and something stored elsewhere.
  ['classroomResources/google-uid-elsewhere/b-1/Theirs.pdf']: { mathMasterAssignmentId: 'b-1', mathMasterTeacherUid: 'google-uid-elsewhere' },
  'exports/report.csv': {},
});
const OUR_FILES = [`classroomResources/${TEACHER.uid}/a-1/Lines notes.pdf`];

const exportOf = async (db, options = {}) => {
  const outDir = newDirectory('export');
  await exportDistrictData({ db, district: CURRENT, project: PROJECT, outDir, execute: true, assumeSingleDistrict: true, ...options });
  return outDir;
};
const once = ({ db, auth, bucket }, exportDir, options = {}) => purgeDistrictAccounts({
  db, auth, bucket, bucketName: BUCKET, district: CURRENT, project: PROJECT, exportDir, outDir: newDirectory('certificate'), execute: true,
  confirmDeletes: true, confirmAccountsAndFiles: true, operator: 'Pat Operator', assumeSingleDistrict: true, now: AFTER_RETENTION,
  currentDistrictId: CURRENT, ...options,
});
/** As an operator runs it: --execute writes the plan and stops; the same command with --plan <its sha256> deletes. A resume, or a given plan, is one call. */
const run = async (services, exportDir, options = {}) => {
  if (options.resume || Object.hasOwn(options, 'plan')) return once(services, exportDir, options);
  const outDir = options.outDir ?? newDirectory('certificate');
  const planned = await once(services, exportDir, { ...options, outDir });
  assert.equal(planned.outcome, 'planned');
  return once(services, exportDir, { acknowledgedUnlabelled: planned.counts.unlabelledAccounts || null, ...options, outDir, plan: planned.planSha256 });
};
const world = (record) => ({ db: school(record), auth: accounts(), bucket: files() });

/** Refused for this reason, before anything is deleted or written. */
const refused = async (services, exportDir, options, expected) => {
  const before = { auth: services.auth.dump(), files: services.bucket.dump() };
  const writesBefore = [services.auth.writes().length, services.bucket.writes().length];
  const outDir = options.outDir ?? newDirectory('certificate');
  const entriesBefore = fs.existsSync(outDir) ? fs.readdirSync(outDir).sort() : null;
  await assert.rejects(run(services, exportDir, { ...options, outDir }), (error) => {
    assert.ok(error instanceof DistrictAccountPurgeRefused, `${error.name}: ${error.message}`);
    assert.match(error.reasons.join('\n'), expected);
    return true;
  });
  assert.deepEqual([services.auth.writes().length, services.bucket.writes().length], writesBefore, 'no account was revoked or deleted, and no file');
  assert.deepEqual({ auth: services.auth.dump(), files: services.bucket.dump() }, before);
  assert.deepEqual(fs.existsSync(outDir) ? fs.readdirSync(outDir).sort() : null, entriesBefore, 'no journal and no certificate were written');
};

test('a dry run reads only the export: it touches no database, no account and no file', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  services.db.calls = [];
  const result = await purgeDistrictAccounts({ ...services, bucketName: BUCKET, district: CURRENT, exportDir, assumeSingleDistrict: true, currentDistrictId: CURRENT });
  assert.equal(result.executed, false);
  assert.deepEqual(result.candidates, { students: 2, teachers: 2, assignments: 1 });
  assert.deepEqual(result.wouldRefuse, []);
  assert.deepEqual([services.db.calls, services.auth.calls, services.bucket.calls], [[], [], []]);
  // A dry run of an export that is not this district's says so.
  const elsewhere = await purgeDistrictAccounts({ district: 'north-district', exportDir, assumeSingleDistrict: false });
  assert.match(elsewhere.wouldRefuse.join('\n'), /The export is of the district/);
});

test('a dry run told to read the record (the script\'s --project) refuses exactly where the real run refuses on the record, and reads only that one document', async () => {
  const DAY = 24 * 60 * 60 * 1000;
  const cases = [
    { name: 'retention not passed', record: endedRecord(), now: () => new Date(new Date(ENDED_AT).getTime() + 5 * DAY), expected: /The retention period has not passed/ },
    { name: 'still active', record: endedRecord({ status: 'active' }), now: AFTER_RETENTION, expected: /Its data is deleted only when its status is "ended"/ },
    { name: 'no record', record: null, now: AFTER_RETENTION, expected: /There is no record for the district/ },
  ];
  for (const { name, record, now, expected } of cases) {
    const services = world(record);
    // eslint-disable-next-line no-await-in-loop
    const exportDir = await exportOf(services.db);
    services.db.calls = [];
    const before = services.db.dump();
    // eslint-disable-next-line no-await-in-loop
    const dry = await purgeDistrictAccounts({ db: services.db, auth: null, bucket: null, bucketName: BUCKET, district: CURRENT, project: PROJECT, exportDir, assumeSingleDistrict: true, currentDistrictId: CURRENT, now, readRecord: true });
    assert.equal(dry.recordChecked, true, name);
    assert.deepEqual(services.db.calls, [{ op: 'getAll', paths: [`districts/${CURRENT}`] }], `${name}: one read, of the district's record`);
    assert.match(dry.wouldRefuse.join('\n'), expected, `${name}: the dry run refuses`);
    assert.equal(dry.checkedOnlyWhenExecuting.some((line) => /retention/.test(line)), false, `${name}: the record is no longer "checked only when executing"`);
    assert.deepEqual(services.db.dump(), before, `${name}: nothing written`);
    assert.equal(services.db.writes().length, 0, name);
    assert.deepEqual([services.auth.calls, services.bucket.calls], [[], []], `${name}: no account and no file was looked at`);
    // The real run refuses for the same reason.
    // eslint-disable-next-line no-await-in-loop
    await refused(services, exportDir, { now }, expected);
  }
  // A record whose retention has passed: the dry run says nothing against it, as the real run would go on.
  const services = world();
  const exportDir = await exportOf(services.db);
  const passed = await purgeDistrictAccounts({ db: services.db, bucketName: BUCKET, district: CURRENT, project: PROJECT, exportDir, assumeSingleDistrict: true, currentDistrictId: CURRENT, now: AFTER_RETENTION, readRecord: true });
  assert.deepEqual([passed.recordChecked, passed.wouldRefuse], [true, []]);
  // Without readRecord the dry run reads nothing, as before, and still lists the record as checked only when executing.
  services.db.calls = [];
  const blind = await purgeDistrictAccounts({ db: services.db, bucketName: BUCKET, district: CURRENT, exportDir, assumeSingleDistrict: true, currentDistrictId: CURRENT, now: () => new Date(ENDED_AT) });
  assert.deepEqual([blind.recordChecked, blind.wouldRefuse, services.db.calls], [false, [], []]);
  assert.ok(blind.checkedOnlyWhenExecuting.some((line) => /retention period has passed/.test(line)));
});

test('it refuses, before anything is deleted or written, unless every flag was typed, its own included', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  await refused(services, exportDir, { confirmDeletes: false }, /--i-understand-this-deletes/);
  await refused(services, exportDir, { confirmAccountsAndFiles: false }, /separate from the record purge.*--delete-sign-in-accounts-and-files/);
  await refused(services, exportDir, { project: '' }, /project id is needed/);
  await refused(services, exportDir, { bucketName: '' }, /storage bucket is needed/);
  await refused(services, exportDir, { operator: '' }, /name of the person running/);
  await refused(services, exportDir, { outDir: '' }, /directory for the certificate/);
  await refused({ ...services }, exportDir, { auth: null, bucket: null }, /no sign-in account service[\s\S]*no storage bucket/);
});

test('it refuses unless the district\'s status is ended and its retention period has passed', async () => {
  for (const [record, expected] of [
    [endedRecord({ status: 'active' }), /status is "active"/],
    [endedRecord({ status: 'suspended' }), /status is "suspended"/],
    [endedRecord({ status: 'setup' }), /status is "setup"/],
    [endedRecord({ endedAt: null }), /does not say when its contract ended/],
    [endedRecord({ endedAt: '2026-11-30T00:00:00.000Z' }), /retention period has not passed/],
    [null, /There is no record for the district/],
  ]) {
    const services = world(endedRecord());
    // eslint-disable-next-line no-await-in-loop
    const exportDir = await exportOf(services.db);
    if (record) services.db.put(`districts/${CURRENT}`, record);
    else services.db.documents.delete(`districts/${CURRENT}`);
    // eslint-disable-next-line no-await-in-loop
    await refused(services, exportDir, {}, expected);
  }
});

test('it refuses without a verified export of this district, from this project, matched the same way', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  await assert.rejects(run(services, ''), /completed export of the district is needed/);
  await refused(services, path.join(exportDir, 'missing'), {}, /does not read back clean/);
  await refused(services, exportDir, { project: 'demo-another-project' }, /made from the project "demo-account-purge-test"/);
  await refused(services, exportDir, { assumeSingleDistrict: false }, /The export assumed a single district/);
  // An export edited by hand no longer reads back clean.
  const edited = await exportOf(services.db);
  const gradesFile = path.join(edited, 'collections', 'grades.jsonl');
  fs.writeFileSync(gradesFile, fs.readFileSync(gradesFile, 'utf8').replace('Ada', 'Eve'));
  await refused(services, edited, {}, /does not read back clean/);
  // With another district's record, "one district" is false.
  services.db.put('districts/north-district', { id: 'north-district', status: 'active' });
  await refused(services, exportDir, {}, /other districts have records \(north-district\)/);
});

test('an incomplete export is refused: it cannot prove who all of the district\'s people are', async () => {
  const services = world();
  services.db.put('unclassifiedThing/x-1', { anything: true });
  const exportDir = await exportOf(services.db);
  assert.equal(verifyDistrictExport(exportDir).manifest.complete, false);
  await refused(services, exportDir, {}, /The export says it is not complete/);
});

test('whose an account is: only what the export proves; the administrator never', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const identities = districtIdentitiesFromExport(exportDir, verifyDistrictExport(exportDir).manifest);
  const verdicts = Object.fromEntries(services.auth.uids().map((uid) => [uid, accountVerdict(services.auth.users.get(uid), identities).verdict]));
  assert.deepEqual(verdicts, {
    'google-uid-admin': 'protected',
    'google-uid-elsewhere': 'other',
    'google-uid-other': 'unproven',
    'google-uid-teacher-1': 'district',
    'legacy-uid-ada': 'unproven',
    'student:NORTH-7': 'other',
    'student:STU-1': 'district',
    'student:STU-2': 'district',
    'student:STU-9': 'other',
  });
  // Each condition of a student account's proof, broken one at a time.
  const student = { uid: 'student:STU-1', customClaims: { role: 'student', studentId: 'stu-1' } };
  assert.equal(accountVerdict(student, identities).verdict, 'district');
  assert.equal(accountVerdict({ ...student, customClaims: { role: 'student', studentId: 'stu-2' } }, identities).verdict, 'unproven');
  assert.equal(accountVerdict({ ...student, customClaims: { role: 'teacher', studentId: 'stu-1' } }, identities).verdict, 'unproven');
  assert.equal(accountVerdict({ ...student, customClaims: undefined }, identities).verdict, 'unproven');
  assert.equal(accountVerdict({ ...student, email: 'ada@example.org' }, identities).verdict, 'unproven');
  assert.equal(accountVerdict({ ...student, customClaims: { ...student.customClaims, rootAdmin: true } }, identities).verdict, 'protected');
  // Two of the district's students who sign in with the same key cannot be told apart.
  const twins = { ...identities, studentsByKey: new Map([['STU-1', ['stu-1', 'STU-1']]]) };
  assert.match(accountVerdict(student, twins).why, /More than one student/);
  // Each condition of a teacher account's proof.
  const teacher = { uid: TEACHER.uid, email: TEACHER.email, customClaims: { role: 'teacher' } };
  assert.equal(accountVerdict(teacher, identities).verdict, 'district');
  assert.equal(accountVerdict({ ...teacher, email: 'TEACHER.ONE@school.example.org ' }, identities).verdict, 'district');
  assert.equal(accountVerdict({ ...teacher, email: 'someone.else@school.example.org' }, identities).verdict, 'unproven');
  assert.equal(accountVerdict({ ...teacher, customClaims: { role: 'student' } }, identities).verdict, 'unproven');
  assert.equal(accountVerdict({ uid: ADMIN_UID, email: 'renamed@school.example.org', customClaims: { role: 'teacher' } }, identities).verdict, 'protected');
  assert.equal(accountVerdict({ uid: 'any', email: ROOT_ADMIN_EMAIL.toUpperCase() }, identities).verdict, 'protected');
});

test('a student\'s Google account is proven by the exported studentDirectory record of it, and only when everything agrees', async () => {
  const directory = {};
  const link = (email, uid, studentId) => { directory[`studentDirectory/${email}`] = { email, uid, studentId }; };
  link('ada@school.example.org', 'g-ada', 'stu-1');
  link('wrong-claims@school.example.org', 'g-claims', 'Stu-2');
  link('moved@school.example.org', 'g-moved', 'Stu-2');
  link('gone@school.example.org', 'g-gone', 'stu-404');
  link(TEACHER.email, 'g-teacher-address', 'stu-1');
  link('twice-a@school.example.org', 'g-twice', 'stu-1');
  link('twice-b@school.example.org', 'g-twice', 'Stu-2');
  link('role@school.example.org', 'g-role', 'stu-1');
  const db = school(endedRecord(), directory);
  const exportDir = newDirectory('export');
  await exportDistrictData({ db, district: CURRENT, outDir: exportDir, execute: true, project: PROJECT, assumeSingleDistrict: true, currentDistrictId: CURRENT, operator: 'Test Operator' });
  const identities = districtIdentitiesFromExport(exportDir, verifyDistrictExport(exportDir).manifest);
  const student = (uid, email, studentId) => ({ uid, email, customClaims: { role: 'student', studentId } });

  assert.deepEqual(accountVerdict(student('g-ada', 'Ada@school.example.org', 'stu-1'), identities), { verdict: 'district', kind: 'student' });
  for (const user of [
    student('g-claims', 'wrong-claims@school.example.org', 'stu-1'),
    { uid: 'g-claims', email: 'wrong-claims@school.example.org', customClaims: {} },
    student('g-moved', 'someone-else@school.example.org', 'Stu-2'),
    student('g-gone', 'gone@school.example.org', 'stu-404'),
    student('g-teacher-address', TEACHER.email, 'stu-1'),
    student('g-twice', 'twice-a@school.example.org', 'stu-1'),
    student('g-twice', 'twice-b@school.example.org', 'Stu-2'),
    { uid: 'g-role', email: 'role@school.example.org', customClaims: { role: 'teacher', studentId: 'stu-1' } },
  ]) assert.equal(accountVerdict(user, identities).verdict, 'unproven', `${user.uid} ${user.email}`);
});

test('an account labelled with another district is never deleted: a student\'s PIN account, a teacher\'s and a Google account', async () => {
  const db = school(endedRecord(), { 'studentDirectory/ada@school.example.org': { email: 'ada@school.example.org', uid: 'g-ada', studentId: 'stu-1' } });
  const exportDir = await exportOf(db);
  const identities = districtIdentitiesFromExport(exportDir, verifyDistrictExport(exportDir).manifest);
  for (const user of [
    { uid: 'student:STU-1', customClaims: { role: 'student', studentId: 'stu-1' } },
    { uid: TEACHER.uid, email: TEACHER.email, customClaims: { role: 'teacher' } },
    { uid: 'g-ada', email: 'ada@school.example.org', customClaims: { role: 'student', studentId: 'stu-1' } },
  ]) {
    const labelled = (district) => ({ ...user, customClaims: { ...user.customClaims, district } });
    assert.equal(accountVerdict(user, identities).verdict, 'district', user.uid);
    assert.equal(accountVerdict(labelled(CURRENT), identities).verdict, 'district', user.uid);
    for (const other of ['north-test', '', 7]) assert.equal(accountVerdict(labelled(other), identities).verdict, 'unproven', `${user.uid} ${other}`);
  }
});

test('accounts with no district label are deleted only when their number is typed back; labelled ones need no acknowledgement', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const outDir = newDirectory('certificate');
  const planned = await once(services, exportDir, { outDir });
  assert.equal(planned.counts.unlabelledAccounts, 3);
  for (const acknowledgedUnlabelled of [null, 2, 4]) {
    await assert.rejects(once(services, exportDir, { outDir, plan: planned.planSha256, acknowledgedUnlabelled }), /--acknowledge-unlabelled-accounts 3\. Nothing was deleted/);
  }
  assert.equal(services.auth.calls.filter((call) => call.op === 'deleteUser').length, 0);
  const done = await once(services, exportDir, { outDir, plan: planned.planSha256, acknowledgedUnlabelled: 3 });
  assert.equal(done.certificate.unlabelledAccountsAcknowledged, 3);

  const labelled = world();
  for (const user of labelled.auth.users.values()) user.customClaims = { ...user.customClaims, district: CURRENT };
  const second = await run(labelled, await exportOf(labelled.db));
  assert.deepEqual([second.outcome, second.certificate.unlabelledAccountsAcknowledged], ['deleted', 0]);
});

test('whose a stored file is: only one filed under an exported assignment whose labels agree', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const identities = districtIdentitiesFromExport(exportDir, verifyDistrictExport(exportDir).manifest);
  const [listed] = await services.bucket.getFiles();
  assert.deepEqual(Object.fromEntries(listed.map((file) => [file.name, fileVerdict(file, identities).verdict])), {
    'exports/report.csv': 'other',
    'classroomResources/google-uid-elsewhere/b-1/Theirs.pdf': 'other',
    [`classroomResources/${TEACHER.uid}/a-gone/Old notes.pdf`]: 'unproven',
    [`classroomResources/${TEACHER.uid}/a-1/Moved.pdf`]: 'unproven',
    [`classroomResources/${TEACHER.uid}/a-1/Lines notes.pdf`]: 'district',
  });
  const good = services.bucket.file(OUR_FILES[0]);
  assert.equal(fileVerdict({ ...good, metadata: { metadata: { ...good.metadata.metadata, mathMasterTeacherUid: 'someone' } } }, identities).verdict, 'unproven');
  assert.equal(fileVerdict({ ...good, name: `classroomResources/${TEACHER.uid}/a-1/deeper/x.pdf` }, identities).verdict, 'other');
  // The same place and labels in any other folder: no code writes there, so nothing proves it is the district's.
  assert.equal(fileVerdict({ ...good, name: `elsewhere/${TEACHER.uid}/a-1/Lines notes.pdf` }, identities).verdict, 'other');
});

test('it deletes exactly what the export proves is the district\'s, revoking each account before deleting it, and nothing else', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const dbBefore = services.db.dump();
  const authBefore = services.auth.dump();
  const filesBefore = services.bucket.dump();
  const result = await run(services, exportDir);
  assert.equal(result.outcome, 'deleted');
  const left = (before, ours) => Object.fromEntries(Object.entries(before).filter(([name]) => !ours.includes(name)));
  assert.deepEqual(services.auth.dump(), left(authBefore, OURS));
  assert.deepEqual(services.bucket.dump(), left(filesBefore, OUR_FILES));
  assert.deepEqual(services.db.dump(), dbBefore, 'the database is not written at all');
  assert.equal(services.db.writes().length, 0);
  // Revoke, then delete, account by account; deleted are exactly the planned.
  const order = services.auth.writes().map((call) => `${call.op} ${call.uid}`);
  assert.deepEqual(order, OURS.slice().sort().flatMap((uid) => [`revokeRefreshTokens ${uid}`, `deleteUser ${uid}`]));
  assert.deepEqual(services.bucket.writes().map((call) => call.name), OUR_FILES);
});

test('it stops before deleting an account that changed after it was listed and is no longer provably the district\'s', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  services.auth.onGetUser = (uid, auth) => {
    if (uid === 'student:STU-2') auth.users.set(uid, { uid, customClaims: { role: 'student', studentId: 'NORTH-7' } });
  };
  await assert.rejects(run(services, exportDir), /Stopped before deleting the account student:STU-2/);
  assert.ok(services.auth.users.has('student:STU-2'), 'the changed account was not deleted');
  assert.ok(!services.auth.writes().some((call) => call.uid === 'student:STU-2'));
});

test('the certificate: counts, when, by whom, what was not proven and why, and what cannot be proven today', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const outDir = newDirectory('certificate');
  const { certificate } = await run(services, exportDir, { outDir });
  assert.equal(certificate.kind, ACCOUNT_DELETION_CERTIFICATE_KIND);
  assert.equal(certificate.complete, true);
  assert.deepEqual([certificate.district, certificate.project, certificate.bucket, certificate.operator], [CURRENT, PROJECT, BUCKET, 'Pat Operator']);
  assert.deepEqual([certificate.deleted.studentAccounts, certificate.deleted.teacherAccounts, certificate.deleted.files], [2, 1, 1]);
  // The record's default waiting period, from the end date (30 days since the owner's decision of 2026-12-10).
  assert.deepEqual(certificate.record, { status: 'ended', endedAt: ENDED_AT, purgeAfterEndDays: DEFAULT_PURGE_AFTER_END_DAYS, purgeAllowedFrom: new Date(Date.parse(ENDED_AT) + DEFAULT_PURGE_AFTER_END_DAYS * 86400000).toISOString() });
  assert.equal(certificate.record.purgeAllowedFrom, '2026-10-01T00:00:00.000Z');
  assert.deepEqual(certificate.notDeleted.unproven.map((entry) => entry.what).sort(), [
    'account google-uid-other', 'account legacy-uid-ada',
    `file classroomResources/${TEACHER.uid}/a-1/Moved.pdf`, `file classroomResources/${TEACHER.uid}/a-gone/Old notes.pdf`,
  ]);
  assert.deepEqual([certificate.notDeleted.protectedAccounts, certificate.notDeleted.otherAccounts, certificate.notDeleted.otherFiles], [1, 3, 2]);
  assert.deepEqual(certificate.proofGaps, PROOF_GAPS);
  assert.equal(certificate.certificateSha256, accountCertificateChecksum(certificate));
  const journal = JSON.parse(fs.readFileSync(path.join(outDir, ACCOUNT_PURGE_JOURNAL_FILE), 'utf8'));
  assert.deepEqual([journal.accounts, journal.files], [OURS.slice().sort(), OUR_FILES]);
  const text = fs.readFileSync(path.join(outDir, ACCOUNT_CERTIFICATE_TEXT_FILE), 'utf8');
  assert.match(text, /2 student sign-in accounts, 1 teacher sign-in accounts, 1 stored files/);
  assert.match(text, /account legacy-uid-ada: Its claims name the district's student "stu-1"/);
  assert.match(text, /An account with no label is deleted only when the operator acknowledged/);
  // A finished run is never run over.
  await refused(world(), exportDir, { outDir }, /already holds a certificate/);
  assert.ok(fs.existsSync(path.join(outDir, ACCOUNT_CERTIFICATE_FILE)));
});

test('when something provably the district\'s is still there afterwards, the certificate says NOT COMPLETE', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  services.auth.ignoreDeletes = true;
  const outDir = newDirectory('certificate');
  const result = await run(services, exportDir, { outDir });
  assert.equal(result.outcome, 'deleted-incomplete');
  assert.deepEqual(result.certificate.remaining, OURS.slice().sort().map((uid) => `account ${uid}`));
  assert.deepEqual([result.certificate.deleted.studentAccounts, result.certificate.deleted.teacherAccounts, result.certificate.deleted.files], [0, 0, 1]);
  assert.match(fs.readFileSync(path.join(outDir, ACCOUNT_CERTIFICATE_TEXT_FILE), 'utf8'), /\*\*NOT COMPLETE\.\*\*/);
});

test('a run that is cut off is finished with resume, with the same export, and reaches nothing it did not plan', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const outDir = newDirectory('certificate');
  services.auth.failDeleteAfter = 1;
  await assert.rejects(run(services, exportDir, { outDir }), /connection was lost/);
  assert.deepEqual(fs.readdirSync(outDir).sort(), [ACCOUNT_PURGE_JOURNAL_FILE, ACCOUNT_PURGE_PLAN_FILE]);
  assert.equal(services.auth.calls.filter((call) => call.op === 'deleteUser').length, 1);
  // Without resume it is refused; with another export it is refused.
  await refused(services, exportDir, { outDir }, /journal of a run that did not finish/);
  const otherExport = await exportOf(school());
  await refused(services, otherExport, { outDir, resume: true }, /different district, project, bucket or export/);
  // Finished with resume.
  const result = await run(services, exportDir, { outDir, resume: true });
  assert.equal(result.outcome, 'deleted');
  assert.equal(result.certificate.resumed, true);
  assert.deepEqual([result.certificate.deleted.studentAccounts, result.certificate.deleted.teacherAccounts, result.certificate.deleted.files], [2, 1, 1]);
  assert.ok(OURS.every((uid) => !services.auth.users.has(uid)));
});

test('a planned account that stopped being provable and is still there is never counted as deleted: after a resume the certificate is NOT COMPLETE', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const outDir = newDirectory('certificate');
  services.auth.failDeleteAfter = 1;
  await assert.rejects(run(services, exportDir, { outDir }), /connection was lost/);
  services.auth.failDeleteAfter = undefined;
  const planned = JSON.parse(fs.readFileSync(path.join(outDir, ACCOUNT_PURGE_JOURNAL_FILE), 'utf8')).accounts;
  const left = planned.filter((uid) => services.auth.users.has(uid)).find((uid) => uid.startsWith('student:'));
  const user = services.auth.users.get(left);
  user.customClaims = { ...user.customClaims, district: 'north-test' };
  const result = await run(services, exportDir, { outDir, resume: true });
  assert.ok(services.auth.users.has(left), 'it is not deleted');
  assert.deepEqual([result.outcome, result.certificate.complete, result.certificate.remaining], ['deleted-incomplete', false, [`account ${left}`]]);
  assert.deepEqual([result.certificate.deleted.studentAccounts, result.certificate.deleted.teacherAccounts], [1, 1]);
});

test('a planned file that stopped being provable and is still there is never counted as deleted: after a resume the certificate is NOT COMPLETE', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const outDir = newDirectory('certificate');
  services.auth.failDeleteAfter = 1;
  await assert.rejects(run(services, exportDir, { outDir }), /connection was lost/);
  services.auth.failDeleteAfter = null;
  const [left] = OUR_FILES;
  services.bucket.files.set(left, { metadata: { ...services.bucket.files.get(left).metadata, mathMasterTeacherUid: 'someone' } });
  const result = await run(services, exportDir, { outDir, resume: true });
  assert.ok(services.bucket.files.has(left), 'it is not deleted');
  assert.deepEqual([result.outcome, result.certificate.complete, result.certificate.remaining], ['deleted-incomplete', false, [`file ${left}`]]);
  assert.equal(result.certificate.deleted.files, 0);
});

test('a resume refuses an account the export now proves that the interrupted run did not plan', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const outDir = newDirectory('certificate');
  services.auth.failDeleteAfter = 0;
  await assert.rejects(run(services, exportDir, { outDir }), /connection was lost/);
  // The same export, but a sign-in account for one of its students appeared that was not there when the run began.
  const planned = JSON.parse(fs.readFileSync(path.join(outDir, ACCOUNT_PURGE_JOURNAL_FILE), 'utf8'));
  fs.writeFileSync(path.join(outDir, ACCOUNT_PURGE_JOURNAL_FILE), `${JSON.stringify({ ...planned, accounts: planned.accounts.filter((uid) => uid !== 'student:STU-2') }, null, 2)}\n`);
  const authBefore = services.auth.dump();
  await assert.rejects(run(services, exportDir, { outDir, resume: true }), (error) => {
    assert.ok(error instanceof DistrictAccountPurgeRefused);
    assert.match(error.reasons.join('\n'), /1 account\(s\) or file\(s\) are provably the district's now but were not planned when the run began\. Nothing is deleted/);
    assert.doesNotMatch(error.reasons.join('\n'), /STU-2/, 'the refusal is printed: it names no student (finding 11)');
    return true;
  });
  assert.deepEqual(services.auth.dump(), authBefore);
});

test('the command: a dry run touches no project; --execute without every flag stops before anything is opened', () => {
  const command = (args) => spawnSync(process.execPath, ['scripts/purge-district-accounts.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, GOOGLE_APPLICATION_CREDENTIALS: '/nonexistent' } });
  const base = ['--district', CURRENT, '--export', '/nonexistent-export'];
  const full = [...base, '--execute', '--project', PROJECT, '--bucket', BUCKET, '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--operator', 'Pat', '--out', '/nonexistent-out'];
  for (const [args, expected] of [
    [[...base, '--exectue'], /Unknown argument "--exectue"/],
    [full.filter((arg) => arg !== '--delete-sign-in-accounts-and-files'), /--execute needs --delete-sign-in-accounts-and-files/],
    [full.filter((arg) => arg !== '--i-understand-this-deletes'), /--execute needs --i-understand-this-deletes/],
    [full.filter((arg, index) => arg !== '--bucket' && full[index - 1] !== '--bucket'), /--execute needs --bucket/],
    [[...base, '--delete-sign-in-accounts-and-files'], /mean nothing without --execute/],
    [['--export', '/x'], /--district <id> is needed/],
  ]) {
    const result = command(args);
    assert.equal(result.status, 2, `${args.join(' ')}\n${result.stderr}`);
    assert.match(result.stderr, expected);
    assert.match(result.stderr, /Nothing was read, written or deleted/);
  }
  const dry = command(base);
  assert.equal(dry.status, 1);
  assert.match(dry.stdout, /DRY RUN[\s\S]*does not read back clean[\s\S]*nothing was read from a project, written or deleted/);
  assert.match(dry.stdout, /THE DISTRICT'S RECORD WAS NOT READ \(no --project\)/);
});

test('the command opens the sign-in accounts and the bucket only for an execution', () => {
  const source = fs.readFileSync(path.join(repoRoot, 'scripts/purge-district-accounts.mjs'), 'utf8');
  // A dry run opens no account or file service: with --project it opens the database alone (to read the district's record), without it nothing.
  assert.match(source, /const opened = execute \? openAdminServices\(project, bucketName\) : project \? \{ \.\.\.openDatabase\(project\), auth: null, bucket: null \} : \{ db: null, auth: null, bucket: null \};/);
  assert.equal(source.match(/openAdminServices\(/g).length, 1);
  assert.equal(source.match(/openDatabase\(/g).length, 1);
});

test('--execute without --plan writes the list for review and deletes nothing; with --plan it deletes only that list, unchanged (audit finding 6)', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const outDir = newDirectory('certificate');
  const authBefore = services.auth.dump();
  const planned = await once(services, exportDir, { outDir });
  assert.deepEqual([planned.executed, planned.outcome, planned.counts], [false, 'planned', { studentAccounts: 2, teacherAccounts: 1, files: 1, unlabelledAccounts: 3 }]);
  assert.match(planned.planSha256, /^[0-9a-f]{64}$/);
  assert.deepEqual(services.auth.dump(), authBefore, 'nothing was deleted');
  assert.equal(services.auth.calls.filter((call) => call.op === 'deleteUser' || call.op === 'revokeRefreshTokens').length, 0);
  assert.deepEqual(fs.readdirSync(outDir), [ACCOUNT_PURGE_PLAN_FILE], 'the plan, and no journal');
  const file = path.join(outDir, ACCOUNT_PURGE_PLAN_FILE);
  assert.equal(fs.statSync(file).mode & 0o777, 0o600, 'it names every account: its owner\'s alone');
  assert.equal(fs.statSync(outDir).mode & 0o777, 0o700);
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.deepEqual([plan.kind, plan.district, plan.project, plan.bucket, plan.planSha256], ['mathmaster-account-purge-plan', CURRENT, PROJECT, BUCKET, planned.planSha256]);
  assert.deepEqual(plan.accounts, [...OURS].filter((uid) => plan.accounts.includes(uid)).sort(), 'the accounts, by uid');
  // A wrong plan: refused, nothing deleted.
  await assert.rejects(once(services, exportDir, { outDir, plan: '0'.repeat(64) }), (error) => error instanceof DistrictAccountPurgeRefused && /is not the list --plan was printed for[\s\S]*Nothing was deleted\./.test(error.reasons.join('\n')));
  assert.deepEqual(services.auth.dump(), authBefore);
  // The world changed after the plan was written (one more account is now provably the district's): the reviewed plan no longer matches.
  const changed = world();
  changed.auth.users.delete('student:STU-2');
  const changedDir = newDirectory('certificate');
  fs.mkdirSync(changedDir);
  fs.copyFileSync(file, path.join(changedDir, ACCOUNT_PURGE_PLAN_FILE));
  await assert.rejects(once(changed, exportDir, { outDir: changedDir, plan: planned.planSha256 }), /is not the plan reviewed/);
  // R6: the reviewed file is read back. Each way it can differ from what --plan was printed for is refused, nothing deleted.
  const reviewedCase = async (change, expected) => {
    const services2 = world();
    const exportDir2 = await exportOf(services2.db);
    const dir = newDirectory('certificate');
    const first = await once(services2, exportDir2, { outDir: dir });
    const planFile = path.join(dir, ACCOUNT_PURGE_PLAN_FILE);
    change(planFile, first.planSha256);
    const before = services2.auth.dump();
    await assert.rejects(once(services2, exportDir2, { outDir: dir, plan: first.planSha256 }), (error) => error instanceof DistrictAccountPurgeRefused && expected.test(error.reasons.join('\n')));
    assert.deepEqual(services2.auth.dump(), before, 'nothing was deleted');
    assert.equal(services2.auth.calls.filter((call) => call.op === 'deleteUser').length, 0);
  };
  const rewrite = (planFile, edit) => {
    const list = JSON.parse(fs.readFileSync(planFile, 'utf8'));
    edit(list);
    fs.writeFileSync(planFile, `${JSON.stringify(list, null, 2)}\n`);
  };
  // The audit's case: one student taken out of the file, the printed sha256 typed.
  await reviewedCase((planFile) => rewrite(planFile, (list) => { list.accounts = list.accounts.filter((uid) => uid !== 'student:STU-1'); }), /was edited, reordered or cut after it was written\. Nothing was deleted\./);
  await reviewedCase((planFile) => rewrite(planFile, (list) => { list.accounts.reverse(); }), /was edited, reordered or cut/);
  await reviewedCase((planFile) => fs.writeFileSync(planFile, fs.readFileSync(planFile, 'utf8').slice(0, 40)), /is not in .* or cannot be read/);
  await reviewedCase((planFile) => fs.rmSync(planFile), /is not in .* or cannot be read/);
  // Edited AND its own sha256 rewritten to match, with --plan the old one: still not what --plan was printed for.
  await reviewedCase((planFile) => rewrite(planFile, (list) => {
    list.accounts = list.accounts.filter((uid) => uid !== 'student:STU-1');
    const { planSha256: _old, ...rest } = list;
    list.planSha256 = sha256(canonicalJson(rest));
  }), /was edited, reordered or cut/);
  // The plan's own directory, with the plan's sha256: deleted, exactly the list.
  const done = await once(services, exportDir, { outDir, plan: planned.planSha256, acknowledgedUnlabelled: 3 });
  assert.equal(done.outcome, 'deleted');
  assert.ok(plan.accounts.every((uid) => !services.auth.users.has(uid)));
  // A directory holding anything but the plan is refused even with a plan.
  const other = newDirectory('certificate');
  fs.mkdirSync(other);
  fs.writeFileSync(path.join(other, 'something-else'), 'x');
  await refused(world(), exportDir, { outDir: other, plan: planned.planSha256 }, /is not empty/);
});

test('an export read from the other backend is never the proof for deleting (audit finding 6)', async () => {
  const services = world();
  const exportDir = await exportOf(services.db, { backend: 'emulator' });
  await refused(services, exportDir, { backend: 'live' }, /The export was read from the emulator backend, and this run is on the live one/);
  const manifestFile = path.join(exportDir, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  assert.equal(manifest.backend, 'emulator');
});

test('--bucket must be the project\'s own unless every service is the emulator, refused before anything opens (audit finding 5)', () => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.endsWith('EMULATOR_HOST')));
  const tool = (args, extra = {}) => spawnSync(process.execPath, ['scripts/purge-district-accounts.mjs', '--district', CURRENT, '--export', 'no-such-export', '--execute',
    '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--operator', 'Pat', '--out', 'no-such-out', ...args], { cwd: repoRoot, encoding: 'utf8', env: { ...env, ...extra } });
  for (const bucket of ['another-project.appspot.com', 'mathmaster-live.appspot.com.evil.test', 'mathmaster-live', 'gs://mathmaster-live.appspot.com']) {
    const run = tool(['--project', 'mathmaster-live', '--bucket', bucket]);
    assert.equal(run.status, 2, bucket);
    assert.match(run.stderr, new RegExp(`--bucket ${bucket.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')} is not project mathmaster-live's own bucket`), bucket);
    assert.doesNotMatch(run.stderr, /^Backend: /m, 'nothing was opened');
  }
  // With every service the emulator and a demo- project, any bucket name is the emulator's.
  const emulated = tool(['--project', 'demo-x', '--bucket', 'any-bucket'], { FIRESTORE_EMULATOR_HOST: '127.0.0.1:1', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:2', FIREBASE_STORAGE_EMULATOR_HOST: '127.0.0.1:3' });
  assert.doesNotMatch(emulated.stderr, /is not project/);
  // --plan is a sha256, and only with --execute.
  assert.match(tool(['--project', 'mathmaster-live', '--bucket', 'mathmaster-live.appspot.com', '--plan', 'abc']).stderr, /--plan is the sha256 the planning run printed/);
});

test('--during-closing: when the closing runs out it stops before the next account or file, and --resume finishes it', async () => {
  const services = world();
  const exportDir = await exportOf(services.db);
  const outDir = newDirectory('certificate');
  await assert.rejects(run(services, exportDir, { outDir, beforeStep: stepsAllowed(1) }), /Stopped before the next step/);
  assert.equal(services.auth.calls.filter((call) => call.op === 'deleteUser').length, 1);
  assert.equal(fs.existsSync(path.join(outDir, ACCOUNT_PURGE_JOURNAL_FILE)), true);
  // Every account done, no file: stopped between the two.
  await assert.rejects(run(services, exportDir, { outDir, resume: true, beforeStep: stepsAllowed(2) }), /Stopped before the next step/);
  assert.ok(OURS.every((uid) => !services.auth.users.has(uid)));
  assert.equal(services.bucket.writes().length, 0, 'no file yet');
  const result = await run(services, exportDir, { outDir, resume: true, beforeStep: stepsAllowed(99) });
  assert.deepEqual([result.outcome, result.certificate.deleted.studentAccounts, result.certificate.deleted.teacherAccounts, result.certificate.deleted.files], ['deleted', 2, 1, 1]);
});
