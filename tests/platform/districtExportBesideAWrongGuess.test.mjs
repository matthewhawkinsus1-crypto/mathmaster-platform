// A WRONG GUESS AT A STUDENT ID IS NOBODY'S, AND AN EXPORT IS COMPLETE BESIDE IT.
//
// When somebody types a student ID that is on no roster, the server counts the guess in `authThrottle` with no
// district, on purpose: nothing says which district a mistyped ID belongs to (the lead's ruling on R5-PRE;
// scripts/lib/districtCompleteness.mjs EXPECTED_WITHOUT_DISTRICT is the one list of such collections, and readiness
// and the backfill already read it). The export had no such exception: one such record and every export by stamp
// said NOT COMPLETE, so both deletions refused for ever.
//
// What these tests hold:
//   - such a record is never taken into any district's export, is counted apart under its own reason with the
//     list's own words, and the export is complete beside it;
//   - ONLY while the record carries no district and holds nothing under it: one that names a district is judged
//     as every record is, and every other collection stays as strict as it was;
//   - NOR when it is named for one of the district's own: a counter written before a student was rostered, or
//     before an account had its district, may be about that person. The export is then not complete, as it was
//     not before, and says what clears it;
//   - the readback, the purge of records and the purge of accounts and files accept such an export, and the
//     record is exactly as it was afterwards; the deletion certificate says how many were left and why;
//   - the tool that takes demo people back uses the same walk (scripts/lib/demoPeopleUndo.mjs): held in
//     tests/integration/demoPeopleWriter/demoPeopleAdding.test.mjs;
//   - under "assume one district" nothing changes.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { districtRecordFromProfile } from '../../functions/shared/districtRecord.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';
import { purgeDistrictAccounts } from '../../scripts/lib/districtAccountPurge.mjs';
import { EXPECTED_WITHOUT_DISTRICT } from '../../scripts/lib/districtCompleteness.mjs';
import { SKIP_REASONS, SKIP_REASON_TEXT, expectedWithoutDistrictLines, exportDistrictData, exportFileFor } from '../../scripts/lib/districtExport.mjs';
import { readExportFile, verifyDistrictExport } from '../../scripts/lib/districtExportVerify.mjs';
import { CERTIFICATE_FILE, CERTIFICATE_TEXT_FILE, purgeDistrictData } from '../../scripts/lib/districtPurge.mjs';
import { DEMO_DISTRICT_ID } from '../../scripts/lib/districtRecordWriter.mjs';
import { FakeAuth, FakeBucket, FakeDistrictDatabase } from './helpers/fakeDistrictDatabase.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CURRENT = resolveDistrictProfile().id;
const PROJECT = 'demo-export-beside-a-wrong-guess';
const BUCKET = `${PROJECT}.appspot.com`;
const ENDED_AT = '2026-09-01T00:00:00.000Z';
const AFTER_RETENTION = () => new Date('2026-12-10T12:00:00.000Z');

const temporary = [];
const newDirectory = (name = 'export') => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'export-beside-a-wrong-guess-'));
  temporary.push(directory);
  return path.join(directory, name);
};
test.after(() => temporary.forEach((directory) => fs.rmSync(directory, { recursive: true, force: true })));

const endedRecord = () => districtRecordFromProfile(resolveDistrictProfile(), { status: 'ended', endedAt: ENDED_AT }).record;

/** What the server writes for a wrong guess: the counter and no district. */
const GUESS = 'authThrottle/student_ZZ999';
const GUESS_DATA = Object.freeze({ failures: 2 });
const THE_REASON = 'no-district-on-record-by-design';

const exportByStamp = async (db, district, options = {}) => {
  const outDir = options.outDir ?? newDirectory();
  const result = await exportDistrictData({ db, district, project: PROJECT, outDir, execute: true, assumeSingleDistrict: false, ...options });
  return { ...result, outDir };
};
const exportedPaths = (outDir, manifest) => manifest.collections
  .flatMap((entry) => readExportFile(path.join(outDir, exportFileFor(entry.collection))).map((record) => record.path)).sort();
const countedAs = (manifest, reason) => manifest.skipped.filter((entry) => entry.reason === reason).map((entry) => [entry.collection, entry.documents]);

/** One district's stamped records, and a wrong guess beside them. */
const districtBesideAGuess = (district, extra = {}) => new FakeDistrictDatabase({
  'classes/c-1': { name: 'Period 1', [DISTRICT_FIELD]: district },
  'grades/stu-1': { name: 'Ada', [DISTRICT_FIELD]: district },
  [`authThrottle/student_${district}`]: { failures: 1, [DISTRICT_FIELD]: district },
  [GUESS]: { ...GUESS_DATA },
  ...extra,
});

test('the one list is the export\'s list: a collection is passed over only because EXPECTED_WITHOUT_DISTRICT names it', () => {
  assert.deepEqual(Object.keys(EXPECTED_WITHOUT_DISTRICT), ['authThrottle']);
  assert.equal(SKIP_REASONS.EXPECTED_WITHOUT_DISTRICT, THE_REASON);
  const source = fs.readFileSync(path.join(repoRoot, 'scripts/lib/districtExport.mjs'), 'utf8');
  assert.match(source, /import \{ EXPECTED_WITHOUT_DISTRICT \} from '\.\/districtCompleteness\.mjs';/);
  // No second list: the export never spells the collection's name itself.
  assert.doesNotMatch(source.replace(/^\s*(\/\/|\*|\/\*).*$/gm, ''), /authThrottle/);
});

test('an export of the demo district beside a wrong guess is complete: the guess is not taken, is counted apart, and is named with the list\'s own words', async () => {
  for (const district of [DEMO_DISTRICT_ID, CURRENT, 'north-district']) {
    const db = districtBesideAGuess(district);
    // eslint-disable-next-line no-await-in-loop
    const { manifest, outcome, outDir } = await exportByStamp(db, district);
    assert.deepEqual([manifest.complete, manifest.incompleteBecause, outcome], [true, [], 'exported'], district);
    // The district's own throttle record is its own and is taken; the guess is not.
    assert.deepEqual(exportedPaths(outDir, manifest), [`authThrottle/student_${district}`, 'classes/c-1', 'grades/stu-1'], district);
    assert.deepEqual(countedAs(manifest, THE_REASON), [['authThrottle', 1]], district);
    assert.deepEqual(countedAs(manifest, SKIP_REASONS.UNSTAMPED), [], district);
    const [entry] = manifest.skipped.filter((skipped) => skipped.reason === THE_REASON);
    assert.equal(entry.why, SKIP_REASON_TEXT[THE_REASON]);
    assert.equal(entry.detail, EXPECTED_WITHOUT_DISTRICT.authThrottle);
    assert.equal(verifyDistrictExport(outDir).ok, true, district);
    assert.deepEqual(db.writes(), [], 'an export writes nothing');
  }
});

test('only while the guess carries no district and holds nothing under it: anything else is judged as every record is', async () => {
  const cases = [
    ['a throttle record that names another district', { 'authThrottle/student_other': { failures: 1, [DISTRICT_FIELD]: 'other-district' } }, SKIP_REASONS.OTHER_DISTRICT, true],
    ['a throttle record whose district is blank text', { 'authThrottle/student_blank': { failures: 1, [DISTRICT_FIELD]: '  ' } }, SKIP_REASONS.UNSTAMPED, false],
    ['a throttle record whose district is no text', { 'authThrottle/student_number': { failures: 1, [DISTRICT_FIELD]: 42 } }, SKIP_REASONS.UNSTAMPED, false],
    ['a throttle record with records under it', { 'authThrottle/student_parent': { failures: 1 }, 'authThrottle/student_parent/log/one': { at: 1 } }, SKIP_REASONS.UNSTAMPED, false],
    ['records under a throttle record that is gone', { 'authThrottle/student_gone/log/one': { at: 1 } }, SKIP_REASONS.PARENT_MISSING_UNSTAMPED, false],
    ['a grade with no district', { 'grades/nobody': { name: 'Nobody says' } }, SKIP_REASONS.UNSTAMPED, false],
    ['a class with no district', { 'classes/nobody': { name: 'Nobody says' } }, SKIP_REASONS.UNSTAMPED, false],
  ];
  for (const [what, extra, reason, complete] of cases) {
    const db = districtBesideAGuess(DEMO_DISTRICT_ID, extra);
    // eslint-disable-next-line no-await-in-loop
    const { manifest, outDir } = await exportByStamp(db, DEMO_DISTRICT_ID);
    assert.equal(manifest.complete, complete, what);
    assert.equal(countedAs(manifest, reason).reduce((sum, [, documents]) => sum + documents, 0), 1, what);
    // The plain guess beside it is still counted apart, and nothing odd was taken.
    assert.deepEqual(countedAs(manifest, THE_REASON), [['authThrottle', 1]], what);
    assert.deepEqual(exportedPaths(outDir, manifest), [`authThrottle/student_${DEMO_DISTRICT_ID}`, 'classes/c-1', 'grades/stu-1'], what);
  }
  // A null or empty district is no district, as the count of the same list has it.
  for (const none of [null, '']) {
    const db = districtBesideAGuess(DEMO_DISTRICT_ID, { 'authThrottle/student_none': { failures: 1, [DISTRICT_FIELD]: none } });
    // eslint-disable-next-line no-await-in-loop
    const { manifest } = await exportByStamp(db, DEMO_DISTRICT_ID);
    assert.deepEqual([manifest.complete, countedAs(manifest, THE_REASON)], [true, [['authThrottle', 2]]], JSON.stringify(none));
  }
});

test('a guess named for one of the district\'s own is not nobody\'s: a rostered student\'s ID in any case, an alias, an account; the export is not complete and neither deletion goes on', async () => {
  const NAMED = SKIP_REASONS.UNSTAMPED_NAMING_THE_DISTRICTS_OWN;
  assert.equal(NAMED, 'no-district-on-record-and-named-for-one-of-the-districts-own');
  const people = (district) => ({
    'grades/900001': { name: 'Ada', [DISTRICT_FIELD]: district },
    'grades/Stu-2': { name: 'Ben', [DISTRICT_FIELD]: district },
    'studentAliases/OLD-77': { studentId: '900001', [DISTRICT_FIELD]: district },
    'studentCredentials/CRED-5': { [DISTRICT_FIELD]: district },
    // A roster row saved with a space after its ID is that student's: the sign-in trims it.
    'grades/900002 ': { name: 'Dee', [DISTRICT_FIELD]: district },
    // No person: a class, its code, an assignment. A class code typed where the ID goes names nobody.
    'classes/CLASS-9': { name: 'Period 9', [DISTRICT_FIELD]: district },
    'classJoinCodes/ACD349': { classId: 'CLASS-9', [DISTRICT_FIELD]: district },
    'assignments/ASSIGN-4': { title: 'Lines', uid: 'not-an-account', [DISTRICT_FIELD]: district },
    'teacherDirectory/teacher.one@school.example.org': { uid: 'Google-Uid-Teacher-1', accessLevel: 'teacher', [DISTRICT_FIELD]: district },
    'studentDirectory/ada@school.example.org': { uid: 'google-uid-ada', studentId: '900001', [DISTRICT_FIELD]: district },
    // Another district's people: a guess named for one of them is not this district's.
    'grades/800001': { name: 'Cy', [DISTRICT_FIELD]: 'other-district' },
    'teacherDirectory/teacher.two@elsewhere.example.org': { uid: 'google-uid-teacher-2', [DISTRICT_FIELD]: 'other-district' },
  });
  for (const name of ['student_900001', 'student_STU-2', 'student_stu-2', 'student_OLD-77', 'student_CRED-5', 'student_900002', 'googleLink_Google-Uid-Teacher-1', 'googleLink_google-uid-ada']) {
    const db = districtBesideAGuess(DEMO_DISTRICT_ID, { ...people(DEMO_DISTRICT_ID), [`authThrottle/${name}`]: { failures: 2 } });
    // eslint-disable-next-line no-await-in-loop
    const { manifest, outDir, outcome } = await exportByStamp(db, DEMO_DISTRICT_ID);
    assert.deepEqual([manifest.complete, outcome], [false, 'exported-incomplete'], name);
    assert.deepEqual(countedAs(manifest, NAMED), [['authThrottle', 1]], name);
    assert.deepEqual(countedAs(manifest, THE_REASON), [['authThrottle', 1]], `${name}: the stranger's guess beside it is still nobody's`);
    assert.deepEqual(manifest.incompleteBecause, [`authThrottle: 1 record(s). ${SKIP_REASON_TEXT[NAMED]}`], name);
    assert.match(SKIP_REASON_TEXT[NAMED], /It goes when that person next signs in \(one named googleLink_: when that account is linked to its student ID\), or, for a student, when a teacher resets the PIN \(the student then chooses a new one\); a wrong guess for that person now writes the district on it\. Export again after any of them\.$/);
    assert.ok(!exportedPaths(outDir, manifest).includes(`authThrottle/${name}`), `${name} is not taken`);
  }
  // Named for nobody of this district: another district's student or account, an ID nobody has, a part of an ID;
  // one of the district's class codes, classes or assignments (no person: no sign-in would ever clear it), a `uid`
  // that a record of another kind holds, and a name with no word and underscore before it (the server writes none).
  for (const name of ['student_800001', 'googleLink_google-uid-teacher-2', 'student_ZZ998', 'student_90000', 'student_9000011', 'googleLink_google-uid',
    'student_ACD349', 'student_CLASS-9', 'student_ASSIGN-4', 'googleLink_not-an-account', '900001', 'Google-Uid-Teacher-1']) {
    const db = districtBesideAGuess(DEMO_DISTRICT_ID, { ...people(DEMO_DISTRICT_ID), [`authThrottle/${name}`]: { failures: 2 } });
    // eslint-disable-next-line no-await-in-loop
    const { manifest } = await exportByStamp(db, DEMO_DISTRICT_ID);
    assert.deepEqual([manifest.complete, countedAs(manifest, THE_REASON), countedAs(manifest, NAMED)], [true, [['authThrottle', 2]], []], name);
  }
  // Both deletions refuse such an export, and nothing is deleted or written.
  const db = districtBesideAGuess(CURRENT, { ...people(CURRENT), 'authThrottle/student_900001': { failures: 2 }, [`districts/${CURRENT}`]: endedRecord() });
  const { outDir: exportDir } = await exportByStamp(db, CURRENT);
  const before = db.dump();
  const common = { db, district: CURRENT, project: PROJECT, exportDir, execute: true, confirmDeletes: true, operator: 'Pat Operator', assumeSingleDistrict: false, now: AFTER_RETENTION, currentDistrictId: CURRENT };
  await assert.rejects(purgeDistrictData({ ...common, outDir: newDirectory('certificate') }), (error) => /The export says it is not complete: authThrottle: 1 record\(s\)\./.test(error.reasons.join('\n')));
  await assert.rejects(purgeDistrictAccounts({ ...common, auth: new FakeAuth([]), bucket: new FakeBucket({}), bucketName: BUCKET, confirmAccountsAndFiles: true, outDir: newDirectory('certificate') }),
    (error) => /The export says it is not complete: authThrottle: 1 record\(s\)\./.test(error.reasons.join('\n')));
  assert.deepEqual([db.dump(), db.writes()], [before, []]);
});

test('assuming one district nothing changes: every record of the collection is taken, the guess with it', async () => {
  const db = districtBesideAGuess(CURRENT);
  const { manifest, outDir } = await exportByStamp(db, CURRENT, { assumeSingleDistrict: true, currentDistrictId: CURRENT });
  assert.equal(manifest.complete, true);
  assert.deepEqual(exportedPaths(outDir, manifest), [GUESS, `authThrottle/student_${CURRENT}`, 'classes/c-1', 'grades/stu-1'].sort());
  assert.deepEqual(countedAs(manifest, THE_REASON), []);
});

test('the readback script and the export script say so: verified and complete, and the guesses left where they are are counted on their own line', async () => {
  const { outDir, manifest } = await exportByStamp(districtBesideAGuess(DEMO_DISTRICT_ID), DEMO_DISTRICT_ID);
  const verified = spawnSync(process.execPath, ['scripts/verify-district-export.mjs', outDir], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(verified.status, 0, verified.stderr);
  assert.match(verified.stdout, /Verified: every file matches the manifest, and the export is complete\./);
  const script = fs.readFileSync(path.join(repoRoot, 'scripts/export-district-data.mjs'), 'utf8');
  assert.match(script, /expectedWithoutDistrictLines\(manifest\)\.forEach\(\(line\) => console\.log\(/);
  assert.deepEqual(expectedWithoutDistrictLines(manifest), [
    `authThrottle: 1 record(s) with no district, left where they are and in no district's export: ${EXPECTED_WITHOUT_DISTRICT.authThrottle}.`,
  ]);
  assert.deepEqual(expectedWithoutDistrictLines({ skipped: [] }), []);
});

test('the purge of records accepts such an export, deletes the district\'s records and leaves the guess exactly as it was; the certificate says how many were left and why', async () => {
  const db = districtBesideAGuess(CURRENT, { [`districts/${CURRENT}`]: endedRecord(), 'pathQuestionBank/q-1': { prompt: 'shared' } });
  const { outDir: exportDir, manifest } = await exportByStamp(db, CURRENT);
  assert.equal(manifest.complete, true);
  const certificateDir = newDirectory('certificate');
  const { outcome, certificate } = await purgeDistrictData({
    db, district: CURRENT, project: PROJECT, exportDir, outDir: certificateDir, execute: true, confirmDeletes: true,
    operator: 'Pat Operator', assumeSingleDistrict: false, now: AFTER_RETENTION, currentDistrictId: CURRENT,
  });
  assert.deepEqual([outcome, certificate.complete, certificate.deleted.documents], ['purged', true, 3]);
  assert.deepEqual(db.paths(), [GUESS, `districts/${CURRENT}`, 'pathQuestionBank/q-1'].sort());
  assert.deepEqual(db.dump()[GUESS], GUESS_DATA);
  assert.ok(db.writes().every((write) => write.path !== GUESS), 'the guess was never written to');
  // The certificate is what the district is handed: both files say what was left and why.
  const why = `${SKIP_REASON_TEXT[THE_REASON]} (${EXPECTED_WITHOUT_DISTRICT.authThrottle})`;
  assert.deepEqual(certificate.leftAsNobodys, [{ collection: 'authThrottle', documents: 1, why }]);
  const written = JSON.parse(fs.readFileSync(path.join(certificateDir, CERTIFICATE_FILE), 'utf8'));
  assert.deepEqual(written.leftAsNobodys, certificate.leftAsNobodys);
  const text = fs.readFileSync(path.join(certificateDir, CERTIFICATE_TEXT_FILE), 'utf8');
  assert.match(text, /## Still in the database\n\nNothing of this district's\. The database was read again after the deletes to check\.\n- Not this district's, and left where they are: authThrottle, 1 record\(s\)\. /);
  assert.ok(text.includes(`authThrottle, 1 record(s). ${why}\n`));
  // With no such record the certificate has no such line.
  const plain = new FakeDistrictDatabase({ 'classes/c-1': { name: 'P1', [DISTRICT_FIELD]: CURRENT }, [`districts/${CURRENT}`]: endedRecord() });
  const { outDir: plainExport } = await exportByStamp(plain, CURRENT);
  const plainDir = newDirectory('certificate');
  const { certificate: bare } = await purgeDistrictData({
    db: plain, district: CURRENT, project: PROJECT, exportDir: plainExport, outDir: plainDir, execute: true, confirmDeletes: true,
    operator: 'Pat Operator', assumeSingleDistrict: false, now: AFTER_RETENTION, currentDistrictId: CURRENT,
  });
  assert.deepEqual(bare.leftAsNobodys, []);
  assert.doesNotMatch(fs.readFileSync(path.join(plainDir, CERTIFICATE_TEXT_FILE), 'utf8'), /left where they are/);
});

test('the purge of accounts and files accepts such an export, and the guess is exactly as it was', async () => {
  const teacher = { uid: 'google-uid-teacher-1', email: 'teacher.one@school.example.org' };
  const db = districtBesideAGuess(CURRENT, {
    [`teacherDirectory/${teacher.email}`]: { email: teacher.email, uid: teacher.uid, accessLevel: 'teacher', [DISTRICT_FIELD]: CURRENT },
    [`districts/${CURRENT}`]: endedRecord(),
  });
  const auth = new FakeAuth([
    { uid: 'student:STU-1', customClaims: { role: 'student', studentId: 'stu-1' } },
    { uid: teacher.uid, email: teacher.email, customClaims: { role: 'teacher' } },
    // The account of the ID that was guessed at, were there one: on no roster of this district, so never its.
    { uid: 'student:ZZ999', customClaims: { role: 'student', studentId: 'ZZ999' } },
  ]);
  const bucket = new FakeBucket({});
  const { outDir: exportDir } = await exportByStamp(db, CURRENT);
  const before = db.dump();
  const outDir = newDirectory('certificate');
  const once = (options) => purgeDistrictAccounts({
    db, auth, bucket, bucketName: BUCKET, district: CURRENT, project: PROJECT, exportDir, outDir, execute: true, confirmDeletes: true,
    confirmAccountsAndFiles: true, operator: 'Pat Operator', assumeSingleDistrict: false, now: AFTER_RETENTION, currentDistrictId: CURRENT, ...options,
  });
  const planned = await once({});
  assert.equal(planned.outcome, 'planned');
  const { outcome, certificate } = await once({ plan: planned.planSha256, acknowledgedUnlabelled: planned.counts.unlabelledAccounts || null });
  assert.deepEqual([outcome, certificate.complete], ['deleted', true]);
  assert.deepEqual(Object.keys(auth.dump()).sort(), ['student:ZZ999']);
  assert.deepEqual(db.dump(), before, 'the accounts tool writes no record');
  assert.deepEqual(db.dump()[GUESS], GUESS_DATA);
});
