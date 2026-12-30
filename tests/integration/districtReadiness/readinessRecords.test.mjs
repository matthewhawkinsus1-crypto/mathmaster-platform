// READINESS LINES 12, 19 AND 22: THE COUNT, THE CLEAN-UP AND ITS UNDO, IN THE EMULATORS
// (scripts/count-readiness-records.mjs, scripts/clean-up-readiness-records.mjs, scripts/undo-readiness-clean-up.mjs).
//
// The real scripts, as the owner would type them, on made-up records with one or more of every kind:
//   1. the counts are the readiness report's own, and of each kind the number that was made;
//   2. the count, and the clean-up and undo with nothing but their dry-run words, change NOTHING: every document
//      (each field as the database stores it, with the times it was made and changed) and every account is the same;
//   3. the numbers on screen name no person and no field value; the dry run names records by id only;
//   4. --execute is refused, with nothing changed, without each thing it asks for, with another count, and with
//      another code; and when the records moved on after the dry run;
//   5. it writes exactly the records and fields the dry run listed, queues the server's job for each student, and
//      nothing else; the report's line then counts that many fewer; the undo puts back every field exactly;
//   6. the undo leaves a record somebody changed since, and refuses an edited file;
//   7. a record that changes between the reading and its write is left; a closing that is not there stops the run;
//   8. mixed backends are refused.
//
//   npm run test:district-readiness:emulator          EMULATOR ONLY.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { writeDistrictRecord } from '../../../scripts/lib/districtRecordWriter.mjs';
import { gatherReadiness } from '../../../scripts/lib/districtReadiness.mjs';
import { isEmulatorOnlyProject, seedEmulator, testDistrictRecord } from '../../../scripts/lib/districtTestFixture.mjs';
import { applyChanges, applyUndo, planUndo, readRun } from '../../../scripts/lib/readinessCleanUp.mjs';
import { READINESS_LINES, countByKind, curableKinds, planChanges, readReadinessRecords } from '../../../scripts/lib/readinessRecords.mjs';
import { assertBackendRefused, mixedBackendCases } from '../support/backendRefusal.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-readiness';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This test runs only inside the emulators (npm run test:district-readiness:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const app = functionsRequire('firebase-admin/app').initializeApp({ projectId: PROJECT }, 'readiness-records-emulator-test');
const { FieldValue, getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(app);
const auth = functionsRequire('firebase-admin/auth').getAuth(app);

const HERE = resolveDistrictProfile().id;
const THERE = 'made-up-second';
const T1 = 'teacher.one@made-up.example';
const T2 = 'teacher.two@made-up.example';
const T_THERE = 'teacher.there@made-up.example';
const T_UNKNOWN = 'teacher.unknown@made-up.example';
const row = (fields) => ({ firstName: 'Madeup', lastName: 'Surname', district: HERE, ...fields });

const BEFORE_THE_SECOND_DISTRICT = {
  'assignments/a-old-1': { title: 'Secret Title', assignedClassIds: [] },
  'assignments/a-old-2': { title: 'Secret Title' },
  'assignments/a-old-names-there': { title: 'Secret Title', ownerEmail: T_THERE },
};
const RECORDS = {
  [`teacherDirectory/${T1}`]: { email: T1, district: HERE, active: true },
  [`teacherDirectory/${T2}`]: { email: T2, district: HERE, active: true },
  [`teacherDirectory/${T_THERE}`]: { email: T_THERE, district: THERE, active: true },
  'classes/c1': { period: 'Period 1', status: 'active', teacherOfRecord: T1, district: HERE },
  'classes/c2a': { period: 'Period 2', status: 'active', teacherOfRecord: T1, district: HERE },
  'classes/c2b': { period: 'Period 2', status: 'active', teacherOfRecord: T2, district: HERE },
  'classes/c3': { period: 'Period 3', status: 'active', teacherOfRecord: null, district: HERE },
  'classes/c4-archived': { period: 'Period 4', status: 'archived', teacherOfRecord: T1, district: HERE },
  'classes/c5-unlabelled': { period: 'Period 5', status: 'active', teacherOfRecord: T1 },
  'classes/c6-unknown-teacher': { period: 'Period 6', status: 'active', teacherOfRecord: T_UNKNOWN, district: HERE },
  'classes/there-1': { period: 'Period 7', status: 'active', teacherOfRecord: T_THERE, district: THERE },
  'classes/here-7': { period: 'Period 7', status: 'active', teacherOfRecord: T2, district: HERE },
  // Line 12.
  'grades/900001': row({ classPeriod: 'Period 1' }),
  'grades/900002': row({ classPeriod: 'Period 1', classId: null, assignedTeacherEmail: ` ${T1.toUpperCase()} ` }),
  'grades/900003': row({ classPeriod: 'Period 7', classId: '', assignedTeacherEmail: null }), // the other district's Period 7 is not theirs
  'grades/900004': row({ classId: 'c-gone', classPeriod: 'Period 1' }),
  'grades/900005': row({ classId: null, classPeriod: 'Unassigned' }),
  'grades/900006': row({}),
  'grades/900007': row({ classPeriod: 'Period 4' }),
  'grades/900008': row({ classPeriod: 'Period 2' }),
  'grades/900009': row({ classPeriod: 'Period 3' }),
  'grades/900010': row({ classPeriod: 'Period 5' }),
  'grades/900011': row({ classPeriod: 'Period 6' }),
  'grades/900012': row({ classPeriod: 'Period 1', assignedTeacherEmail: T2 }),
  'grades/900013': row({ classPeriod: 'Period 1', district: THERE }),
  'grades/900014': row({ classPeriod: 'Period 1', mergedInto: '900001', status: 'disabled' }),
  'grades/900015': row({ classPeriod: 'Period 1', status: 'disabled' }),
  'grades/900016': row({ classPeriod: 'Period 1', assignedTeacherEmail: { odd: true } }),
  'grades/900017': { firstName: 'Madeup', lastName: 'Surname', classPeriod: 'Period 7' }, // no district: two classes could be theirs
  'grades/test_connection': { ok: true },
  // Line 19.
  'grades/910001': row({ classId: 'c1', classPeriod: 'Period 1', gradesByAssignment: { a1: { score: 7 } } }),
  'grades/910002': row({ classId: 'c1', assignedTeacherEmail: null }),
  'grades/910003': row({ classId: 'c1', assignedTeacherEmail: T2 }),
  'grades/910004': row({ classId: 'c1', assignedTeacherEmail: ` ${T1.toUpperCase()} ` }), // agrees: not counted
  'grades/910005': row({ classId: 'c3', assignedTeacherEmail: T1 }),
  'grades/910006': row({ classId: 'c3' }),
  'grades/910007': row({ classId: 'c5-unlabelled', assignedTeacherEmail: T2 }),
  'grades/910008': row({ classId: 'c6-unknown-teacher', assignedTeacherEmail: T1 }),
  'grades/910009': row({ classId: 'c1', assignedTeacherEmail: T_THERE }),
  'grades/910010': row({ classId: 'c1', assignedTeacherEmail: T2, district: THERE }),
  'grades/910011': row({ classId: 'there-1', assignedTeacherEmail: T1, district: THERE }), // the other district's own report's
  'grades/910012': row({ classId: 'c1', assignedTeacherEmail: 42 }),
  // Line 22.
  'assignments/a-in-a-class': { title: 'Secret Title', assignedClassIds: ['c1'] },
  'assignments/a-named': { title: 'Secret Title', assignedClassIds: [], archivedBy: 'uid-one' },
  'assignments/a-named-there': { title: 'Secret Title', assignedClassIds: [' '], ownerEmail: T1, teacherEmail: T_THERE },
  'assignments/a-nobody': { title: 'Secret Title', assignedClassIds: [], archivedBy: 'uid-off' },
  'assignments/a-here': { title: 'Secret Title', district: HERE },
  'assignments/a-there': { title: 'Secret Title', district: THERE },
  'assignments/a-odd': { title: 'Secret Title', district: 7 },
};
const EXPECTED = {
  12: { 'one-class-of-their-period': 3, 'class-deleted': 1, 'no-class-no-period': 2, 'period-with-no-class': 1, 'period-with-several-classes': 2, 'class-has-no-teacher': 1, 'class-or-teacher-not-this-districts': 2, 'names-a-different-teacher': 1, 'names-another-district': 1, 'combined-account': 1, 'sign-in-off': 1, 'odd-value': 1 },
  19: { 'names-no-teacher': 2, 'names-a-different-teacher': 1, 'class-has-no-teacher': 2, 'teacher-not-this-districts': 3, 'names-another-district': 1, 'odd-value': 1 },
  22: { 'names-this-districts-teacher': 1, 'made-before-any-other-district': 2, 'names-another-districts-teacher': 2, 'nothing-proves-it': 1, 'carries-this-district': 1, 'carries-another-district': 1, 'odd-value': 1 },
};
const WOULD_CHANGE = {
  12: { 'grades/900001': { classId: 'c1', assignedTeacherEmail: T1 }, 'grades/900002': { classId: 'c1' }, 'grades/900003': { classId: 'here-7', assignedTeacherEmail: T2 } },
  19: { 'grades/910001': { assignedTeacherEmail: T1 }, 'grades/910002': { assignedTeacherEmail: T1 }, 'grades/910003': { assignedTeacherEmail: T1 } },
  22: { 'assignments/a-named': { district: HERE }, 'assignments/a-old-1': { district: HERE }, 'assignments/a-old-2': { district: HERE } },
};
const LINES = Object.keys(WOULD_CHANGE);
const PRIVATE = [T1, T2, T_THERE, T_UNKNOWN, 'Madeup', 'Surname', 'Secret Title', 'uid-one', 'uid-off'];

const wipe = async () => {
  for (const [host, where] of [[process.env.FIRESTORE_EMULATOR_HOST, `emulator/v1/projects/${PROJECT}/databases/(default)/documents`], [process.env.FIREBASE_AUTH_EMULATOR_HOST, `emulator/v1/projects/${PROJECT}/accounts`]]) {
    const answered = await fetch(`http://${host}/${where}`, { method: 'DELETE' }); // eslint-disable-line no-await-in-loop
    assert.equal(answered.status, 200, where);
  }
};
const seedAll = async () => {
  await wipe();
  assert.equal((await writeDistrictRecord({ db, profile: resolveDistrictProfile(), execute: true, project: PROJECT })).outcome, 'written');
  await seedEmulator(db, BEFORE_THE_SECOND_DISTRICT, { project: PROJECT });
  await new Promise((resolve) => { setTimeout(resolve, 20); });
  const { record, settings } = testDistrictRecord(THERE);
  await seedEmulator(db, { [`districts/${THERE}`]: record, [`districts/${THERE}/settings/values`]: settings }, { project: PROJECT });
  await new Promise((resolve) => { setTimeout(resolve, 20); });
  await seedEmulator(db, RECORDS, { project: PROJECT });
  await auth.createUser({ uid: 'uid-one', email: T1 });
  await auth.createUser({ uid: 'uid-off', email: T2, disabled: true });
};

/** Everything the emulators hold, as stored: each document's own fields and times, and each account. */
const everything = async () => {
  const documents = {};
  const walk = async (collection) => {
    /* eslint-disable no-await-in-loop */
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) documents[ref.path] = JSON.stringify([snapshot.createTime, snapshot.updateTime, snapshot._fieldsProto]);
      for (const sub of await ref.listCollections()) await walk(sub);
    }
    /* eslint-enable no-await-in-loop */
  };
  for (const collection of await db.listCollections()) await walk(collection); // eslint-disable-line no-await-in-loop
  return { documents, accounts: JSON.stringify((await auth.listUsers(1000)).users) };
};
const differences = (before, after) => [...new Set([...Object.keys(before.documents), ...Object.keys(after.documents)])]
  .filter((where) => before.documents[where] !== after.documents[where]).sort();
const fieldsOf = async (paths) => Object.fromEntries((await db.getAll(...paths.map((where) => db.doc(where)))).map((snapshot) => [snapshot.ref.path, snapshot.data()]));

const run = (tool, args) => new Promise((resolve) => {
  const child = spawn(process.execPath, [`scripts/${tool}.mjs`, ...args], { cwd: repoRoot, env: process.env });
  const result = { stdout: '', stderr: '' };
  for (const stream of ['stdout', 'stderr']) child[stream].setEncoding('utf8').on('data', (text) => { result[stream] += text; });
  child.on('close', (status) => resolve({ status, ...result }));
});
/** Commands that write nothing, four at a time. */
const inFours = async (items, each) => {
  const results = [];
  for (let start = 0; start < items.length; start += 4) results.push(...await Promise.all(items.slice(start, start + 4).map(each))); // eslint-disable-line no-await-in-loop
  return results;
};
const COUNT = 'count-readiness-records';
const CLEAN = 'clean-up-readiness-records';
const UNDO = 'undo-readiness-clean-up';
const where = ['--project', PROJECT];
const dry = (line, more = []) => run(CLEAN, ['--line', line, ...where, '--district', HERE, ...more]);
const typedBack = (output) => { const [, count, code] = output.match(/^WOULD (?:CHANGE|PUT BACK): (\d+)(?: \(.*\))?\. CODE: ([0-9a-f]{16})$/m); return { count, code }; };
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'readiness-records-'));
let outs = 0;
const newOut = () => { outs += 1; return path.join(scratch, `out-${outs}`); };
const writing = ({ count, code }, out) => ['--execute', '--confirm-project', PROJECT, '--count', count, '--plan', code, '--operator', 'Test Operator', '--out', out, '--i-understand-this-writes'];
const said = (result) => `${result.stdout}\n${result.stderr}`;

test.before(seedAll);
test.after(async () => { await wipe(); fs.rmSync(scratch, { recursive: true, force: true }); });

test('the counts are the readiness report\'s own, and of each kind the number that was made', async () => {
  const facts = await gatherReadiness({ db, auth, district: HERE, project: PROJECT });
  const reads = Object.fromEntries(await Promise.all(LINES.map(async (line) => [line, await readReadinessRecords({ db, auth, line, district: HERE })])));
  for (const line of LINES) {
    const counted = countByKind(reads[line]);
    assert.deepEqual(counted.counts, EXPECTED[line], `line ${line}`);
    assert.equal(counted.total, counted.curable + counted.person + counted.fine);
  }
  assert.equal(countByKind(reads[12]).total, facts.gradesInNoClass.inNoClass, 'line 12');
  assert.equal(reads[12].found.filter((entry) => entry.kind === 'class-deleted').length, facts.gradesInNoClass.inDeletedClass);
  assert.equal(countByKind(reads[19]).total, facts.rowsNotNamingClassTeacher.rows, 'line 19');
  assert.equal(countByKind(reads[22]).total, facts.assignmentsInNoClass.inNoClass, 'line 22');
  assert.equal(reads[22].found.filter((entry) => !entry.kind.startsWith('carries-')).length, facts.assignmentsInNoClass.noDistrict, 'line 22, no district');
});

test('the count prints numbers only, for one line or all three, and changes nothing', async () => {
  const before = await everything();
  const all = await run(COUNT, [...where, '--confirm-project', PROJECT, '--district', HERE]);
  assert.equal(all.status, 0, said(all));
  for (const line of LINES) {
    for (const [name, count] of Object.entries(EXPECTED[line])) assert.match(all.stdout.split(/^(?=LINE )/m).find((part) => part.startsWith(`LINE ${line},`)), new RegExp(`^ +${count}  ${name}: `, 'm'), `${line} ${name}`);
  }
  const one = await run(COUNT, [...where, '--confirm-project', PROJECT, '--district', HERE, '--line', '19']);
  assert.deepEqual(one.stdout.match(/^LINE \d+/gm), ['LINE 19']);
  for (const secret of [...PRIVATE, ...Object.keys(RECORDS).map((entry) => entry.split('/')[1])]) assert.ok(!said(all).includes(secret) || secret === HERE, `"${secret}" is on the screen`);
  const wrongly = [['--district', HERE], ['--confirm-project', PROJECT, '--district', HERE, '--execute'], ['--confirm-project', PROJECT, '--district', HERE, '--line', '13']];
  for (const refused of await inFours(wrongly, (more) => run(COUNT, [...where, ...more]))) assert.equal(refused.status, 2, said(refused));
  const misspelt = await run(COUNT, [...where, '--confirm-project', PROJECT, '--district', 'no-such-district']);
  assert.equal(misspelt.status, 1);
  assert.match(misspelt.stderr, /There is no record for the district/);
  assert.deepEqual(await everything(), before);
});

test('the clean-up\'s dry run lists exactly what it would change, by id and field name only, and changes nothing', async () => {
  const before = await everything();
  const filesBefore = fs.readdirSync(scratch);
  for (const line of LINES) {
    const result = await dry(line);
    assert.equal(result.status, 0, said(result));
    const listed = Object.fromEntries([...result.stdout.matchAll(/^WOULD CHANGE (\S+\/\S+): ([\w, ]+?)(?: from classes\/\S+)? \(/gm)].map(([, record, fields]) => [record, fields.split(', ')]));
    assert.deepEqual(listed, Object.fromEntries(Object.entries(WOULD_CHANGE[line]).map(([record, set]) => [record, Object.keys(set)])), `line ${line}`);
    assert.equal(typedBack(result.stdout).count, String(Object.keys(WOULD_CHANGE[line]).length));
    PRIVATE.forEach((secret) => assert.ok(!said(result).includes(secret), `"${secret}" is on the screen`));
  }
  const one = await dry('19', ['--kinds', 'names-no-teacher']);
  assert.equal(typedBack(one.stdout).count, '2');
  assert.notEqual(typedBack(one.stdout).code, typedBack((await dry('19')).stdout).code);
  assert.equal((await dry('19', ['--kinds', 'class-has-no-teacher'])).status, 2, 'a kind for a person cannot be asked for');
  assert.deepEqual(await everything(), before);
  assert.deepEqual(fs.readdirSync(scratch), filesBefore);
});

test('without each thing it asks for, with another count or another code, --execute changes nothing', async () => {
  const before = await everything();
  for (const line of LINES) {
    const right = typedBack((await dry(line)).stdout);
    const out = newOut();
    const full = writing(right, out);
    const flags = ['--execute', '--confirm-project', '--count', '--plan', '--operator', '--out', '--i-understand-this-writes'];
    const missing = await inFours(flags, (flag) => dry(line, full.toSpliced(full.indexOf(flag), flag === '--execute' || flag === '--i-understand-this-writes' ? 1 : 2)));
    missing.forEach((result, index) => assert.equal(result.status, 2, `${line} without ${flags[index]}: ${said(result)}`));
    for (const result of await inFours([{ ...right, count: String(Number(right.count) + 1) }, { ...right, code: '0123456789abcdef' }], (wrong) => dry(line, writing(wrong, out)))) {
      assert.equal(result.status, 1, said(result));
      assert.match(result.stderr, /Run the dry run again and read it/);
    }
    assert.ok(!fs.existsSync(out));
  }
  assert.deepEqual(await everything(), before);
});

for (const line of LINES) {
  test(`line ${line}: it writes exactly what was listed, the report counts that many fewer, and the undo puts every field back`, async () => {
    await seedAll();
    const paths = Object.keys(WOULD_CHANGE[line]);
    const before = await everything();
    const fieldsBefore = await fieldsOf(paths);
    const out = newOut();
    const done = await dry(line, writing(typedBack((await dry(line)).stdout), out));
    assert.equal(done.status, 0, said(done));
    PRIVATE.forEach((secret) => assert.ok(!said(done).includes(secret), `"${secret}" is on the screen`));

    const students = READINESS_LINES[line].collection === 'grades' ? paths.map((entry) => entry.split('/')[1]) : [];
    const after = await everything();
    assert.deepEqual(differences(before, after), [...paths, ...students.map((id) => `accessMoves/${id}`)].sort(), 'these records and no other');
    assert.equal(after.accounts, before.accounts);
    const fieldsAfter = await fieldsOf(paths);
    paths.forEach((entry) => assert.deepEqual(fieldsAfter[entry], { ...fieldsBefore[entry], ...WOULD_CHANGE[line][entry] }, entry));
    for (const id of students) {
      const job = (await db.doc(`accessMoves/${id}`).get()).data(); // eslint-disable-line no-await-in-loop
      assert.equal(job.district, HERE);
      assert.equal(job.studentId, id);
      assert.equal(job.keepRecommendation, true);
      assert.equal(job.taughtBy.length, 1);
      assert.ok(job.moveId && Number.isFinite(job.nextAtMs));
    }
    const left = countByKind(await readReadinessRecords({ db, auth, line, district: HERE }));
    assert.equal(left.curable, 0);
    assert.equal(left.person, countByKindOf(line).person, 'what is a person\'s is as it was');
    // The next dry run finds nothing, and there is nothing to write.
    assert.equal(typedBack((await dry(line)).stdout).count, '0');
    for (const file of fs.readdirSync(out)) assert.equal(fs.statSync(path.join(out, file)).mode & 0o777, 0o600, file);
    assert.equal(fs.statSync(out).mode & 0o777, 0o700);

    // The undo's dry run changes nothing; then everything is put back.
    const dryUndo = await run(UNDO, ['--from', out, ...where]);
    assert.equal(dryUndo.status, 0, said(dryUndo));
    assert.equal(typedBack(dryUndo.stdout).count, String(paths.length));
    assert.deepEqual(await everything(), after);
    const wrong = await run(UNDO, ['--from', out, ...where, ...writing({ ...typedBack(dryUndo.stdout), count: '1' }, newOut())]);
    assert.equal(wrong.status, 1);
    assert.deepEqual(await everything(), after);
    const undone = await run(UNDO, ['--from', out, ...where, ...writing(typedBack(dryUndo.stdout), newOut())]);
    assert.equal(undone.status, 0, said(undone));
    assert.deepEqual(await fieldsOf(paths), fieldsBefore, 'each field as it was: absent, empty or a value');
    assert.deepEqual(differences(after, await everything()), [...paths, ...students.map((id) => `accessMoves/${id}`)].sort());
    assert.match((await run(UNDO, ['--from', out, ...where])).stdout, new RegExp(`${paths.length}  holds its old values already`));
  });
}
const countByKindOf = (line) => ({ person: Object.entries(EXPECTED[line]).filter(([name]) => !READINESS_LINES[line].kinds[name].cure && !READINESS_LINES[line].kinds[name].fine).reduce((sum, [, count]) => sum + count, 0) });

test('records that moved on after the dry run: --execute refuses the old code, with nothing changed', async () => {
  await seedAll();
  const right = typedBack((await dry('19')).stdout);
  // The same number of records, one of them different.
  await db.doc('grades/910001').update({ assignedTeacherEmail: T1 });
  await db.doc('grades/910004').update({ assignedTeacherEmail: T2 });
  const before = await everything();
  const result = await dry('19', writing(right, newOut()));
  assert.equal(result.status, 1, said(result));
  assert.match(result.stderr, /not the ones the dry run listed/);
  assert.deepEqual(await everything(), before);
});

test('a record that changes between the reading and its write is left, and so is a student whose own move is under way', async () => {
  for (const [line, path1, change] of [['12', 'grades/900001', { classId: 'c2a' }], ['19', 'classes/c1', { teacherOfRecord: T2 }], ['22', 'assignments/a-old-1', { assignedClassIds: ['c1'] }]]) {
    /* eslint-disable no-await-in-loop */
    await seedAll();
    const read = await readReadinessRecords({ db, auth, line, district: HERE });
    const { changes, code } = planChanges(read, { project: PROJECT, kinds: curableKinds(line) });
    await db.doc(path1).update(change);
    const moving = line === '12' ? 'accessMoves/900002' : null;
    if (moving) await db.doc(moving).set({ studentId: '900002', moveId: 'an-administrators', district: HERE });
    const before = await everything();
    const receipt = await applyChanges({ db, read, changes, project: PROJECT, kinds: curableKinds(line), code, operator: 'x', tool: {}, outDir: newOut(), pauseMs: 0 });
    const touched = differences(before, await everything());
    if (line === '12') {
      assert.deepEqual(receipt.result, { changed: 1, left: { 'changed since the dry run': 1, 'a change of the student\'s class or teacher is still under way': 1 }, stoppedBecause: null });
      assert.deepEqual(touched, ['accessMoves/900003', 'grades/900003']);
    } else if (line === '19') {
      assert.deepEqual([receipt.result.changed, touched], [0, []], 'their class was given to another teacher: every one is left');
    } else {
      assert.deepEqual([receipt.result.changed, touched], [2, ['assignments/a-named', 'assignments/a-old-2']]);
    }
    /* eslint-enable no-await-in-loop */
  }
});

test('with --during-closing and no closing, it stops before the first record; stopped part-way, its file still takes back what was made', async () => {
  await seedAll();
  const before = await everything();
  const out = newOut();
  const refused = await dry('22', [...writing(typedBack((await dry('22')).stdout), out), '--during-closing']);
  assert.equal(refused.status, 1, said(refused));
  assert.match(refused.stderr, /MathMaster is not closed/);
  assert.deepEqual(await everything(), before);

  const read = await readReadinessRecords({ db, auth, line: '22', district: HERE });
  const { changes, code } = planChanges(read, { project: PROJECT, kinds: curableKinds('22') });
  let steps = 0;
  const receipt = await applyChanges({ db, read, changes, project: PROJECT, kinds: curableKinds('22'), code, operator: 'x', tool: {}, outDir: out, pauseMs: 0, beforeStep: async () => { steps += 1; if (steps > 1) throw new Error('the closing ends'); } });
  assert.deepEqual([receipt.status, receipt.result.changed], ['stopped', 1]);
  assert.equal(typedBack((await run(UNDO, ['--from', out, ...where])).stdout).count, '1');
});

test('the undo leaves a record somebody changed since, one that is gone, and one the run was cut off at; and refuses an edited file', async () => {
  await seedAll();
  const out = newOut();
  assert.equal((await dry('19', writing(typedBack((await dry('19')).stdout), out))).status, 0);
  await db.doc('grades/910001').update({ assignedTeacherEmail: T2 });
  await db.doc('grades/910002').delete();
  // A new grade is no change to the field the run wrote.
  await db.doc('grades/910003').update({ 'gradesByAssignment.a9': { score: 1 }, seen: FieldValue.serverTimestamp() });
  // One that changes between the undo's reading and its write is left too.
  const early = await planUndo({ db, run: readRun(out) });
  assert.deepEqual(early.restore.map((entry) => entry.path), ['grades/910003']);
  await db.doc('grades/910003').update({ assignedTeacherEmail: null });
  const untouched = await everything();
  const late = await applyUndo({ db, run: readRun(out), plan: early, operator: 'x', tool: {}, outDir: newOut(), deleteField: FieldValue.delete(), pauseMs: 0 });
  assert.deepEqual(late.result, { changed: 0, left: { 'changed since the dry run': 1 }, stoppedBecause: null });
  assert.deepEqual(await everything(), untouched);
  await db.doc('grades/910003').update({ assignedTeacherEmail: T1 });

  const plan = await run(UNDO, ['--from', out, ...where]);
  assert.match(plan.stdout, /1 {2}would be put back/);
  assert.match(plan.stdout, /1 {2}changed by someone since: left as it is/);
  assert.match(plan.stdout, /1 {2}no longer exists/);
  assert.equal((await run(UNDO, ['--from', out, ...where, ...writing(typedBack(plan.stdout), newOut())])).status, 0);
  const now = await fieldsOf(['grades/910001', 'grades/910003']);
  assert.equal(now['grades/910001'].assignedTeacherEmail, T2);
  assert.equal(now['grades/910003'].assignedTeacherEmail, T2);
  assert.deepEqual(now['grades/910003'].gradesByAssignment, { a9: { score: 1 } });

  const file = path.join(out, 'readiness-clean-up-changes.jsonl');
  const receiptFile = path.join(out, 'readiness-clean-up-receipt.json');
  const text = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, text.replaceAll('910003', '910004'));
  assert.match((await run(UNDO, ['--from', out, ...where])).stderr, /it was edited/);
  // Cut off by the machine: no sum in the receipt, and the last record has no second line.
  const receipt = JSON.parse(fs.readFileSync(receiptFile, 'utf8'));
  fs.writeFileSync(receiptFile, JSON.stringify({ ...receipt, status: 'pending', changesSha256: null }));
  fs.writeFileSync(file, `${text.split('\n').slice(0, -2).join('\n')}\n{"path":"gra`);
  const cut = await run(UNDO, ['--from', out, ...where]);
  assert.equal(cut.status, 0, said(cut));
  assert.match(cut.stdout, /1 {2}the run was cut off at this record/);
  // A file that names another place or another field is refused whole.
  for (const edited of [text.replaceAll('grades/910003', 'classes/c1'), text.replaceAll('assignedTeacherEmail', 'gradesByAssignment')]) {
    fs.writeFileSync(file, edited);
    assert.match((await run(UNDO, ['--from', out, ...where])).stderr, /cannot be read/);
  }
});

test('mixed backends are refused by all three, before anything opens', async () => {
  const before = await everything();
  const hosts = { firestore: process.env.FIRESTORE_EMULATOR_HOST, auth: process.env.FIREBASE_AUTH_EMULATOR_HOST };
  for (const testCase of mixedBackendCases({ services: ['firestore', 'auth'], demoProject: PROJECT, hosts })) {
    assertBackendRefused({ tool: `scripts/${COUNT}.mjs`, args: (project) => ['--project', project, '--confirm-project', project, '--district', HERE], testCase });
    assertBackendRefused({ tool: `scripts/${CLEAN}.mjs`, args: (project) => ['--line', '12', '--project', project, '--district', HERE], testCase });
  }
  assert.deepEqual(await everything(), before);
});
