// THE DEMO PEOPLE WRITER ON THE FIRESTORE EMULATOR (scripts/write-demo-people.mjs, scripts/lib/demoPeopleWriter.mjs;
// docs/plans/2026-12-17-demo-people-writer-design.md, section 4). Run through `npm run test:demo-people-writer:emulator`.
//
// What is held:
//   - the command line, with this checkout's switches (all off as shipped), refuses and writes nothing;
//   - the dry run writes nothing;
//   - a run writes exactly the planned documents, every one carrying the demo district, and nothing else;
//   - a second run is refused and changes nothing;
//   - the wrong district, a record without demo: true, the flag not enforced, a taken id: each refused, nothing written;
//   - a run cut off after its first class is finished by --resume, each class written once;
//   - a class written but not yet journaled is recorded on --resume and not sent again; a class partly there, or
//     changed, is refused on --resume;
//   - --resume refuses a journal of another plan or project;
//   - an id held in another written form (leading zeros), as a district id, an account id or an alias, is refused;
//   - every write is a create: a document someone else wrote after the tool's read is never overwritten;
//   - the first district's own teacher, class and student are byte for byte unchanged throughout.
// Not held here (the design's section 4, items 6 to 8): the people signing in, the first district's administrator's
// views, and the way back by purge-students and purge-district-data. They need the Functions emulator and the
// break rehearsal's state, and belong to the rehearsal section proposed in
// docs/plans/2026-12-17-demo-district-before-january.md, 3(f).

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const host = process.env.FIRESTORE_EMULATOR_HOST ?? '';
if (!/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(host) || !String(process.env.GCLOUD_PROJECT ?? '').startsWith('demo-')) {
  throw new Error('This suite runs only on the local Firestore emulator with a demo- project: npm run test:demo-people-writer:emulator. Nothing was opened.');
}

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const { FieldValue } = admin.firestore;
const PROJECT = process.env.GCLOUD_PROJECT;
admin.initializeApp({ projectId: PROJECT });
const db = admin.firestore();

const {
  DEMO_DISTRICT_ID, DemoPeopleRefused, INPUT_KIND, buildPlan, readInput, runDemoPeople, sameAsPlanned,
} = await import('../../../scripts/lib/demoPeopleWriter.mjs');
const { readDistrictProfileFile } = await import('../../../scripts/lib/districtProfileFile.mjs');
const { districtRecordWrites } = await import('../../../scripts/lib/districtRecordWriter.mjs');
const { ACCOUNTS_CODES, READINESS_REPORT_KIND, RECORD_CODES } = await import('../../../scripts/lib/districtReadiness.mjs');
const { JOB_WALKED_COLLECTIONS } = await import('../../../functions/shared/districtTenancy.mjs');
const { resolveDistrictProfile } = await import('../../../functions/shared/districtProfile.mjs');

const FIRST = resolveDistrictProfile().id;
const DOMAIN = 'demo.example.org';
const SWITCHES = Object.freeze({
  stampNewWrites: true, issueDistrictClaim: true, claimRequired: true, requestDistrictFromAccount: true, knownDistrictsFromRecords: true,
  refuseInactiveDistrict: true, readDistrictSettings: false, dualWriteDistrictSettings: true, scopeJobWalks: true,
});
const COLLECTIONS = ['teacherDirectory', 'classes', 'grades', 'studentAliases', 'adminAuditLog', 'districts', 'platformFlags', 'studentCredentials'];

/** A document's data as text with its keys in order: an update that puts a field back must read the same. */
const canonical = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object' && typeof value.toDate !== 'function') return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  return JSON.stringify(value);
};
const tmp = (name) => fs.mkdtempSync(path.join(os.tmpdir(), `demo-people-${name}-`));
const dump = async () => {
  const found = {};
  for (const name of COLLECTIONS) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection(name).get();
    snapshot.docs.forEach((doc) => { found[doc.ref.path] = canonical(doc.data()); });
  }
  const settings = await db.collectionGroup('settings').get();
  settings.docs.forEach((doc) => { found[doc.ref.path] = canonical(doc.data()); });
  return found;
};
const report = (overrides = {}) => ({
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
  ...overrides,
});
const INPUT = Object.freeze({
  kind: INPUT_KIND,
  district: DEMO_DISTRICT_ID,
  teachers: [`one@${DOMAIN}`, `two@${DOMAIN}`],
  classes: [
    { name: 'Demo Algebra I', course: 'algebra1', courseLevel: 'standard', period: '1', teacher: `one@${DOMAIN}`, students: 4 },
    { name: 'Demo Algebra II', course: 'algebra2', courseLevel: 'standard', period: '2', teacher: `two@${DOMAIN}`, students: 3 },
  ],
});
const planFor = (input = INPUT) => buildPlan({ input: readInput(JSON.stringify(input)).input, project: PROJECT, operatorEmail: 'operator@example.org' });
const run = (plan, options = {}) => runDemoPeople({
  db, plan, report: report(), switches: SWITCHES, browserCarriesDistrict: true, firstDistrict: FIRST,
  serverTime: FieldValue.serverTimestamp(), operator: 'Test Operator', tool: { name: 'test' }, outDir: tmp('out'), ...options,
});
const refusalOf = (promise) => promise.then(() => null, (error) => {
  if (!(error instanceof DemoPeopleRefused)) throw error;
  return error.message;
});

/** The district records: the first district's, and the demo district's from a profile file, marked demo: true. */
const writeRecords = async ({ demo = true } = {}) => {
  const batch = db.batch();
  for (const write of districtRecordWrites(resolveDistrictProfile(), {})) batch.set(db.doc(write.path), write.data);
  const read = readDistrictProfileFile(JSON.stringify({
    id: DEMO_DISTRICT_ID, name: 'MathMaster Demo District', shortName: 'Demo District', state: 'Texas',
    identity: { allowedEmailDomains: [DOMAIN] }, ...(demo ? { demo: true } : {}),
  }));
  assert.deepEqual(read.problems, []);
  for (const write of districtRecordWrites(read.profile, { demo: read.demo })) batch.set(db.doc(write.path), write.data);
  await batch.commit();
};

/** The first district's own people: one real-shaped teacher, class and student, which nothing here may touch. */
const REAL = { teacher: 'teacher@first-district.example.org', classId: 'first-class-1', studentId: '123456' };
const seedFirstDistrict = async () => {
  const at = new Date('2026-12-01T12:00:00Z');
  await db.doc(`teacherDirectory/${REAL.teacher}`).set({ email: REAL.teacher, active: true, accessLevel: 'teacher', updatedAt: at, updatedBy: 'admin', district: FIRST });
  await db.doc(`classes/${REAL.classId}`).set({ name: 'Algebra I', course: 'algebra1', courseLevel: 'standard', period: '1', status: 'active', teacherOfRecord: REAL.teacher, district: FIRST });
  await db.doc(`grades/${REAL.studentId}`).set({ firstName: 'Real', lastName: 'Student', sisStudentId: REAL.studentId, classId: REAL.classId, assignedTeacherEmail: REAL.teacher, district: FIRST });
  await db.doc(`studentAliases/${REAL.studentId}`).set({ key: REAL.studentId, studentId: REAL.studentId, district: FIRST });
  await db.doc('platformFlags/districtTenancy').set({ enforced: true });
};
const firstDistrictDocs = async () => Object.fromEntries(Object.entries(await dump()).filter(([where, data]) => !where.startsWith(`districts/${DEMO_DISTRICT_ID}`) && JSON.parse(data).district !== DEMO_DISTRICT_ID));

const clearPlanned = async (plan) => {
  for (const batch of plan.batches) {
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(batch.docs.map((doc) => db.doc(doc.path).delete()));
  }
};

let firstDistrictAtStart;
test.before(async () => {
  await writeRecords();
  await seedFirstDistrict();
  firstDistrictAtStart = await firstDistrictDocs();
});

test('the command line, with this checkout\'s switches as shipped, refuses and writes nothing', async () => {
  const before = await dump();
  const work = tmp('cli');
  const input = path.join(work, 'input.json');
  fs.writeFileSync(input, JSON.stringify(INPUT), { mode: 0o600 });
  const readiness = path.join(work, 'readiness.json');
  fs.writeFileSync(readiness, JSON.stringify(report()), { mode: 0o600 });
  const result = spawnSync(process.execPath, [
    'scripts/write-demo-people.mjs', '--input', input, '--project', PROJECT, '--confirm-project', PROJECT,
    '--operator-email', 'operator@example.org', '--readiness', readiness, '--out', path.join(work, 'out'),
  ], { cwd: repo, encoding: 'utf8', env: { ...process.env } });
  assert.equal(result.status, 1, result.stderr);
  // Release R5 turned claimRequired on, so the tool no longer names it (before R5 its first reason was
  // "claimRequired is off in this checkout"; tests/platform/demoPeopleWriter.test.mjs holds that with the switch
  // stood in as off). Release R6 turned scopeJobWalks on, so it no longer names that either. It still refuses,
  // for the scheduled jobs' rule for two districts: the districts are not yet listed from their records (R7 is
  // not on).
  assert.doesNotMatch(result.stderr, /claimRequired is off in this checkout/);
  assert.doesNotMatch(result.stderr, /scopeJobWalks is off/);
  assert.match(result.stderr, /REFUSED\. Nothing was written:/);
  assert.match(result.stderr, /The scheduled jobs' rule for two districts says: 2 districts are active, and knownDistrictsFromRecords is off/);
  assert.equal(fs.existsSync(path.join(work, 'out', 'demo-people-plan.json')), false, 'a refused dry run writes no plan');
  assert.deepEqual(await dump(), before);
});

test('the command line refuses an input file others can read, and --execute without its confirmations, before opening anything', async () => {
  const work = tmp('cli-file');
  const input = path.join(work, 'input.json');
  fs.writeFileSync(input, JSON.stringify(INPUT));
  fs.chmodSync(input, 0o644);
  const readiness = path.join(work, 'readiness.json');
  fs.writeFileSync(readiness, '{}', { mode: 0o600 });
  const common = ['scripts/write-demo-people.mjs', '--input', input, '--project', PROJECT, '--confirm-project', PROJECT, '--operator-email', 'o@x.org', '--readiness', readiness, '--out', path.join(work, 'out')];
  const open = spawnSync(process.execPath, common, { cwd: repo, encoding: 'utf8' });
  assert.equal(open.status, 2);
  assert.match(open.stderr, /can be read by others/);
  const bare = spawnSync(process.execPath, [...common, '--execute'], { cwd: repo, encoding: 'utf8' });
  assert.equal(bare.status, 2);
  assert.match(bare.stderr, /--execute needs --plan/);
  assert.match(bare.stderr, /--execute needs --confirm/);
  const twice = spawnSync(process.execPath, [...common.slice(0, 5), '--confirm-project', 'demo-other', ...common.slice(7)], { cwd: repo, encoding: 'utf8' });
  assert.equal(twice.status, 2);
  assert.match(twice.stderr, /--confirm-project must be the same project/);
});

test('the dry run writes nothing', async () => {
  const before = await dump();
  const result = await run(planFor());
  assert.deepEqual(result, { written: false });
  assert.deepEqual(await dump(), before);
});

test('each guard that reads the project refuses, and nothing is written', async () => {
  const before = await dump();
  // The wrong district: the first district's own id.
  assert.match(await refusalOf(run(planFor({ ...INPUT, district: FIRST }))), /writes only to the demo district/);
  // The flag not enforced.
  await db.doc('platformFlags/districtTenancy').set({ enforced: false });
  assert.match(await refusalOf(run(planFor())), /is not enforced/);
  await db.doc('platformFlags/districtTenancy').set({ enforced: true });
  // The demo record without demo: true.
  await db.doc(`districts/${DEMO_DISTRICT_ID}`).update({ demo: FieldValue.delete() });
  assert.match(await refusalOf(run(planFor())), /does not carry demo: true/);
  await db.doc(`districts/${DEMO_DISTRICT_ID}`).update({ demo: true });
  // An id already some real student's district id.
  await db.doc(`grades/${REAL.studentId}`).update({ sisStudentId: '900000002' });
  assert.match(await refusalOf(run(planFor())), /district id \(sisStudentId\)/);
  await db.doc(`grades/${REAL.studentId}`).update({ sisStudentId: REAL.studentId });
  // The same, written with a leading zero: the server reads '0900000002' as '900000002' (districtStudentIdVariants).
  await db.doc(`grades/${REAL.studentId}`).update({ sisStudentId: '0900000002' });
  assert.match(await refusalOf(run(planFor())), /district id \(sisStudentId\), in some written form/);
  await db.doc(`grades/${REAL.studentId}`).update({ sisStudentId: REAL.studentId });
  // A real student whose ACCOUNT id is a planned id with leading zeros, and an alias of one.
  await db.doc('grades/0900000001').set({ firstName: 'Zero', lastName: 'Padded', sisStudentId: '0900000001', district: FIRST });
  assert.match(await refusalOf(run(planFor())), /account id or alias written with other leading zeros/);
  await db.doc('grades/0900000001').delete();
  await db.doc('studentAliases/00900000004').set({ key: '00900000004', studentId: '00900000004', district: FIRST });
  assert.match(await refusalOf(run(planFor())), /account id or alias written with other leading zeros/);
  await db.doc('studentAliases/00900000004').delete();
  // A teacher who already has a staff record in another district.
  await db.doc(`teacherDirectory/one@${DOMAIN}`).set({ email: `one@${DOMAIN}`, active: true, accessLevel: 'teacher', district: FIRST });
  assert.match(await refusalOf(run(planFor())), /already have a staff record/);
  await db.doc(`teacherDirectory/one@${DOMAIN}`).delete();
  // The switches and a stale report.
  assert.match(await refusalOf(run(planFor(), { switches: { ...SWITCHES, scopeJobWalks: false } })), /every job's pass walks every district's records/);
  assert.match(await refusalOf(run(planFor(), { report: report({ checkedAt: new Date(Date.now() - 31 * 60 * 1000).toISOString() }) })), /more than 30 minutes ago/);
  assert.deepEqual(await dump(), before);
});

test('a run cut off after its first class is finished by --resume, each class written once', async () => {
  const plan = planFor();
  const outDir = tmp('resume');
  let commits = 0;
  const cutting = {
    getAll: (...refs) => db.getAll(...refs),
    doc: (where) => db.doc(where),
    collection: (name) => db.collection(name),
    batch: () => {
      const batch = db.batch();
      commits += 1;
      if (commits === 2) batch.commit = async () => { throw new Error('cut off'); };
      return batch;
    },
  };
  await assert.rejects(run(plan, { db: cutting, execute: true, outDir }), /cut off/);
  const journal = JSON.parse(fs.readFileSync(path.join(outDir, 'demo-people-journal.json'), 'utf8'));
  assert.deepEqual(journal.committed, [0]);
  // A fresh run (not a resume) is refused: the plan's documents are there.
  assert.match(await refusalOf(run(plan, { execute: true })), /already have a staff record|already on the roster|this plan has run/);
  const resumed = await run(plan, { execute: true, resume: true, outDir });
  assert.equal(resumed.receipt.resumed, true);
  assert.equal(resumed.receipt.batchesWritten, 3, 'both classes, and the settings');
  for (const doc of plan.batches.flatMap((batch) => batch.docs)) {
    // eslint-disable-next-line no-await-in-loop
    const stored = await db.doc(doc.path).get();
    assert.ok(sameAsPlanned(stored.data(), doc.data), doc.path);
  }
  await clearPlanned(plan);
});

test('a run writes exactly the planned documents, each carrying the demo district, and a second run is refused', async () => {
  const plan = planFor();
  const before = await dump();
  const outDir = tmp('write');
  const result = await run(plan, { execute: true, outDir });
  assert.equal(result.written, true);
  const after = await dump();
  const added = Object.keys(after).filter((where) => !(where in before)).sort();
  assert.deepEqual(added, plan.batches.flatMap((batch) => batch.docs.map((doc) => doc.path)).sort());
  for (const where of Object.keys(before)) assert.equal(after[where], before[where], `${where} changed`);
  for (const doc of plan.batches.flatMap((batch) => batch.docs)) {
    // eslint-disable-next-line no-await-in-loop
    const stored = (await db.doc(doc.path).get()).data();
    assert.ok(sameAsPlanned(stored, doc.data), doc.path);
    assert.equal(doc.kind === 'setting' ? doc.path.split('/')[1] : stored.district, DEMO_DISTRICT_ID, doc.path);
  }
  // No credential for any made-up student (decision 71).
  assert.equal((await db.collection('studentCredentials').get()).size, 0);
  // The receipt names nobody.
  const receipt = fs.readFileSync(path.join(outDir, 'demo-people-receipt.json'), 'utf8');
  for (const id of plan.studentIds) assert.equal(receipt.includes(id), false);
  for (const email of [...plan.teachers, 'operator@example.org']) assert.equal(receipt.includes(email), false);
  // A second run, into a new --out: refused, nothing changed.
  const again = await dump();
  assert.match(await refusalOf(run(plan, { execute: true })), /this plan has run/);
  assert.deepEqual(await dump(), again);
});

test('a class written but not yet journaled (a stop between its commit and its journal line) is recorded on --resume, not written again', async () => {
  const plan = planFor();
  await clearPlanned(plan);
  const outDir = tmp('unjournaled');
  await run(plan, { execute: true, outDir });
  // The stop: the journal lost its last class's line, as if the run stopped right after that class's commit.
  const journalFile = path.join(outDir, 'demo-people-journal.json');
  const journal = JSON.parse(fs.readFileSync(journalFile, 'utf8'));
  journal.committed = journal.committed.filter((index) => index !== plan.batches.length - 1);
  delete journal.finishedAt;
  fs.writeFileSync(journalFile, JSON.stringify(journal), { mode: 0o600 });
  const before = await dump();
  let commits = 0;
  const counting = { getAll: (...refs) => db.getAll(...refs), doc: (where) => db.doc(where), collection: (name) => db.collection(name), batch: () => { commits += 1; return db.batch(); } };
  const resumed = await run(plan, { db: counting, execute: true, resume: true, outDir });
  assert.equal(commits, 0, 'nothing is sent again');
  assert.deepEqual(JSON.parse(fs.readFileSync(journalFile, 'utf8')).committed.sort(), plan.batches.map((batch) => batch.index));
  assert.equal(resumed.receipt.batchesWritten, plan.batches.length);
  assert.deepEqual(await dump(), before, 'the database is as it was');
});

test('a class partly there (one of its documents gone, or changed) is refused on --resume, and nothing more is written', async () => {
  const plan = planFor();
  const outDir = tmp('partly');
  // State: the whole plan written by the previous test; drop the last class from a fresh journal of this run.
  const last = plan.batches.findLast((batch) => batch.classId);
  const journalFile = path.join(outDir, 'demo-people-journal.json');
  fs.writeFileSync(journalFile, JSON.stringify({ kind: 'mathmaster-demo-people-journal', plan: plan.fingerprint, project: PROJECT, district: DEMO_DISTRICT_ID, startedAt: new Date().toISOString(), committed: plan.batches.filter((batch) => batch !== last).map((batch) => batch.index) }), { mode: 0o600 });
  const gone = last.docs.find((doc) => doc.kind === 'student').path;
  const kept = (await db.doc(gone).get()).data();
  await db.doc(gone).delete();
  const before = await dump();
  assert.match(await refusalOf(run(plan, { execute: true, resume: true, outDir })), /partly there, or differ from the plan/);
  assert.deepEqual(await dump(), before, 'nothing more was written');
  // A document there but changed is refused the same way.
  await db.doc(gone).set(kept);
  const changed = last.docs.find((doc) => doc.kind === 'class').path;
  await db.doc(changed).update({ name: 'Changed by someone' });
  const beforeChanged = await dump();
  assert.match(await refusalOf(run(plan, { execute: true, resume: true, outDir })), /partly there, or differ from the plan/);
  assert.deepEqual(await dump(), beforeChanged);
  await clearPlanned(plan);
});

test('--resume refuses a journal of another plan or another project, and writes nothing', async () => {
  const plan = planFor();
  await clearPlanned(plan);
  const before = await dump();
  for (const [field, value] of [['plan', '0000000000000000'], ['project', 'demo-another-project']]) {
    const outDir = tmp(`journal-${field}`);
    fs.writeFileSync(path.join(outDir, 'demo-people-journal.json'), JSON.stringify({ kind: 'mathmaster-demo-people-journal', plan: plan.fingerprint, project: PROJECT, district: DEMO_DISTRICT_ID, startedAt: new Date().toISOString(), committed: [], [field]: value }), { mode: 0o600 });
    // eslint-disable-next-line no-await-in-loop
    assert.match(await refusalOf(run(plan, { execute: true, resume: true, outDir })), /The journal in --out is for another plan or project/);
  }
  assert.deepEqual(await dump(), before);
});

test('every write is a create: a document written by someone else between the read and the write is never overwritten (W8)', async () => {
  const plan = planFor();
  await clearPlanned(plan);
  const { writePlan } = await import('../../../scripts/lib/demoPeopleWriter.mjs');
  // Someone else's class, written after the tool read the paths (the tool's read is made to miss it).
  const classPath = plan.batches[0].docs.find((doc) => doc.kind === 'class').path;
  await db.doc(classPath).set({ name: 'Someone else', district: FIRST });
  const stale = {
    getAll: async (...refs) => (await db.getAll(...refs)).map((snapshot) => ({ exists: false, ref: snapshot.ref, data: () => undefined })),
    doc: (where) => db.doc(where),
    batch: () => db.batch(),
  };
  await assert.rejects(writePlan({ db: stale, plan, outDir: tmp('race'), serverTime: FieldValue.serverTimestamp(), operator: 'O', tool: {} }), /ALREADY_EXISTS|already exists/i);
  assert.deepEqual((await db.doc(classPath).get()).data(), { name: 'Someone else', district: FIRST });
  // The class's batch is all or nothing: none of its other documents was written.
  for (const doc of plan.batches[0].docs.filter((entry) => entry.path !== classPath)) {
    // eslint-disable-next-line no-await-in-loop
    assert.equal((await db.doc(doc.path).get()).exists, false, doc.path);
  }
  await db.doc(classPath).delete();
});

test('the first district\'s own teacher, class and student are byte for byte as they were', async () => {
  const now = await firstDistrictDocs();
  for (const where of [`teacherDirectory/${REAL.teacher}`, `classes/${REAL.classId}`, `grades/${REAL.studentId}`, `studentAliases/${REAL.studentId}`]) {
    assert.equal(now[where], firstDistrictAtStart[where], where);
  }
});
