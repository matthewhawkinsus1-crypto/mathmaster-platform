// THE SETTINGS COPY, IN THE EMULATOR (the settings design, migration step 5;
// scripts/copy-district-settings.mjs).
//
// The real script, as an operator types it, against the real database
// software (the Firestore emulator) through the real Admin SDK:
//
//   1. the ten shared documents and serverGrading, the district's record and
//      its policy, and records of other collections;
//   2. the dry run: ten "to copy", each with its source's hash; nothing written;
//   3. the run: the same ten under the district, value for value (dates
//      included), every source untouched, serverGrading and policy untouched,
//      nothing else in the database changed;
//   4. again: ten "already equal", and a run writes nothing;
//   5. a shared document changed after the copy: reported as "differs" with
//      the field that differs, and the run REFUSED with nothing written;
//      with --overwrite the district's copy becomes the shared one, alone;
//   6. a fingerprint from before a change is refused; a missing source is
//      "no source" and never created; a second district's record refuses the
//      run; a project typed differently the second time refuses it.
//
//   npm run test:district-settings-copy:emulator
//
// EMULATOR ONLY: the seed refuses anything but the emulator and a demo- project.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { READ_AGAIN_NOTE } from '../../../scripts/lib/readAgainNote.mjs';

import { DISTRICT_SETTINGS_PLACES, SHARED_SETTINGS_DOCS } from '../../../functions/shared/sharedSettingsDocs.mjs';
import { encodeFirestoreValue } from '../../../scripts/lib/districtExport.mjs';
import { SETTINGS_COPY_REPORT_FILE, SETTINGS_COPY_REPORT_TEXT_FILE, WrittenButReportFailed, copySettings } from '../../../scripts/lib/districtSettingsCopy.mjs';
import { isEmulatorOnlyProject, seedEmulator, testDistrictRecord } from '../../../scripts/lib/districtTestFixture.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-settings-copy';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'This test runs only inside the Firestore emulator (npm run test:district-settings-copy:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);
const DISTRICT = 'settings-copy-test';

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const adminFirestore = functionsRequire('firebase-admin/firestore');
const { Timestamp } = adminFirestore;
const db = adminFirestore.getFirestore(initializeApp({ projectId: PROJECT }, 'settings-copy-emulator-test'));

const workDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-settings-copy-e2e-'));
test.after(() => fs.rmSync(workDirectory, { recursive: true, force: true }));
let directoryCount = 0;
const newDirectory = () => path.join(workDirectory, `run-${directoryCount += 1}`);

/** Every document in the database, as { path: data in the export's JSON form }. */
const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = encodeFirestoreValue(snapshot.data());
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  for (const collection of await db.listCollections()) await walk(collection);
  return found;
};
const wipe = async () => {
  const response = await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.ok(response.ok, 'the emulator was cleared');
};

const script = (args) => spawnSync(process.execPath, ['scripts/copy-district-settings.mjs', ...args], {
  cwd: repoRoot, encoding: 'utf8', env: { ...process.env, FIRESTORE_EMULATOR_HOST: HOST },
});
const dryRun = () => {
  const run = script(['--project', PROJECT, '--district', DISTRICT]);
  assert.equal(run.status, 0, run.stderr);
  const fingerprint = /Plan fingerprint: ([0-9a-f]{64})/.exec(run.stdout)?.[1];
  assert.ok(fingerprint, run.stdout);
  const states = Object.fromEntries([...run.stdout.matchAll(/^ {2}(to copy|already equal|differs|no source) +(\S+) +-> (\S+)$/gm)].map(([, state, from, to]) => [to, { state, from }]));
  return { fingerprint, states, stdout: run.stdout };
};
const execute = ({ fingerprint, overwrite = false, confirm = PROJECT, out = newDirectory() } = {}) => {
  const run = script(['--execute', '--project', PROJECT, '--confirm-project', confirm, '--district', DISTRICT, '--plan', fingerprint,
    '--operator', 'Test Operator', '--out', out, ...(overwrite ? ['--overwrite'] : [])]);
  return { ...run, out, report: fs.existsSync(path.join(out, SETTINGS_COPY_REPORT_FILE)) ? JSON.parse(fs.readFileSync(path.join(out, SETTINGS_COPY_REPORT_FILE), 'utf8')) : null };
};

// The ten shared documents, shaped like real ones (dates, maps, lists), and the platform's serverGrading.
const at = (iso) => Timestamp.fromDate(new Date(iso));
const SHARED = Object.freeze({
  classSchedule: { periods: { 'Period 1': { start: '08:00', end: '08:50' }, 'Period 2': { start: '08:55', end: '09:45' } }, fridayOverride: 'B', updatedAt: at('2026-12-01T15:00:00.000Z') },
  gradingPeriods: { periods: [{ id: 'mp2', label: 'Marking Period 2', start: '2026-10-20', end: '2026-12-19' }], updatedAt: '2026-11-01T00:00:00.000Z' },
  courseProfiles: { profiles: { 'Period 1': { course: 'algebra1', level: 'standard' } }, updatedAt: '2026-11-02T00:00:00.000Z' },
  assignmentFolders: { paths: ['Unit 1', 'Unit 1/Slope', 'Unit 2'] },
  classPacing: { byClass: { 'class-1': { pace: 2, startedAt: at('2026-09-01T12:00:00.000Z') } } },
  weeklyPathGoals: { byClass: { 'class-1': { sessions: 3 } } },
  skillOverrides: { overrides: [{ skillId: 'teks:A.5A', until: '2026-12-20', by: 'a teacher' }] },
  disciplineForm: { lastCheckedAt: at('2026-12-09T13:00:00.000Z'), ok: true },
  familyMessaging: { mode: 'off', changedAt: at('2026-11-15T10:00:00.000Z') },
  teamsNotices: { on: false },
});
const SERVER_GRADING = { splitGradeRecords: false };
const sharedPath = (name) => SHARED_SETTINGS_DOCS[name].join('/');
const copyPath = (name) => `districts/${DISTRICT}/${DISTRICT_SETTINGS_PLACES[name]}/${name}`;
const NAMES = Object.keys(DISTRICT_SETTINGS_PLACES);

const seed = async ({ omit = [], extraRecords = {} } = {}) => {
  await wipe();
  const documents = {
    [`districts/${DISTRICT}`]: testDistrictRecord(DISTRICT).record,
    [`districts/${DISTRICT}/settings/policy`]: testDistrictRecord(DISTRICT).settings,
    [sharedPath('serverGrading')]: SERVER_GRADING,
    'classes/class-1': { course: 'algebra1', period: '1' },
    'grades/stu-1': { studentId: 'stu-1', classId: 'class-1' },
    ...extraRecords,
  };
  NAMES.filter((name) => !omit.includes(name)).forEach((name) => { documents[sharedPath(name)] = SHARED[name]; });
  await seedEmulator(db, documents, { project: PROJECT });
};

test('the dry run reads ten "to copy", each with its hash, and writes nothing', async () => {
  await seed();
  const before = await everything();
  const { fingerprint, states } = dryRun();
  assert.match(fingerprint, /^[0-9a-f]{64}$/);
  assert.deepEqual(Object.keys(states).sort(), NAMES.map(copyPath).sort());
  NAMES.forEach((name) => assert.deepEqual(states[copyPath(name)], { state: 'to copy', from: sharedPath(name) }, name));
  assert.deepEqual(await everything(), before, 'a dry run writes nothing');
});

test('the run makes the same ten under the district, value for value, and changes nothing else', async () => {
  await seed();
  const before = await everything();
  const run = execute({ fingerprint: dryRun().fingerprint });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.report.outcome, 'copied');
  assert.deepEqual(run.report.documents.map((entry) => [entry.name, entry.outcome]), NAMES.map((name) => [name, 'copied']));
  const after = await everything();
  for (const name of NAMES) {
    assert.deepEqual(after[copyPath(name)], before[sharedPath(name)], `${name}: the copy is the shared document, value for value`);
    assert.deepEqual(after[sharedPath(name)], before[sharedPath(name)], `${name}: the source is untouched`);
  }
  // Dates stay dates, not text.
  assert.ok((await db.doc(copyPath('classSchedule')).get()).data().updatedAt instanceof Timestamp);
  // Nothing else changed: every document but the ten new ones is exactly as it was, serverGrading and policy included.
  const others = Object.fromEntries(Object.entries(after).filter(([documentPath]) => !NAMES.map(copyPath).includes(documentPath)));
  assert.deepEqual(others, before);
  assert.equal(after[`districts/${DISTRICT}/settings/serverGrading`], undefined, 'serverGrading is the platform\'s: never copied');
});

test('run again, every document is "already equal" and nothing is written', async () => {
  await seed();
  assert.equal(execute({ fingerprint: dryRun().fingerprint }).status, 0);
  const before = await everything();
  const second = dryRun();
  NAMES.forEach((name) => assert.equal(second.states[copyPath(name)].state, 'already equal', name));
  const run = execute({ fingerprint: second.fingerprint });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.report.outcome, 'already equal');
  assert.ok(run.report.documents.every((entry) => entry.outcome === 'left: already equal'));
  assert.deepEqual(await everything(), before, 'a second run writes nothing');
});

test('a shared document changed since the copy is reported as differing, and the run refuses unless --overwrite', async () => {
  await seed();
  assert.equal(execute({ fingerprint: dryRun().fingerprint }).status, 0);
  await db.doc(sharedPath('classPacing')).set({ byClass: { 'class-1': { pace: 3, startedAt: at('2026-09-01T12:00:00.000Z') } } });
  const before = await everything();
  const plan = dryRun();
  assert.equal(plan.states[copyPath('classPacing')].state, 'differs');
  assert.match(plan.stdout, new RegExp(`DIFFERS: ${copyPath('classPacing')} differs from settings/classPacing in byClass\\.`));
  NAMES.filter((name) => name !== 'classPacing').forEach((name) => assert.equal(plan.states[copyPath(name)].state, 'already equal', name));

  const refused = execute({ fingerprint: plan.fingerprint });
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /REFUSED\. Nothing was written\./);
  assert.match(refused.stderr, /differs from settings\/classPacing in byClass/);
  assert.equal(refused.report, null, 'a refused run writes no report');
  assert.deepEqual(await everything(), before, 'a refused run writes nothing');

  const overwritten = execute({ fingerprint: plan.fingerprint, overwrite: true });
  assert.equal(overwritten.status, 0, overwritten.stderr);
  assert.deepEqual(overwritten.report.documents.filter((entry) => entry.outcome === 'overwritten').map((entry) => entry.name), ['classPacing']);
  const after = await everything();
  assert.deepEqual(after[copyPath('classPacing')], before[sharedPath('classPacing')], 'the copy is now the shared document');
  assert.deepEqual({ ...after, [copyPath('classPacing')]: null }, { ...before, [copyPath('classPacing')]: null }, 'nothing else changed');
});

test('a fingerprint from before a change is refused, with nothing written', async () => {
  await seed();
  const { fingerprint } = dryRun();
  await db.doc(sharedPath('weeklyPathGoals')).set({ byClass: { 'class-1': { sessions: 4 } } });
  const before = await everything();
  const run = execute({ fingerprint });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /not as the dry run read them/);
  assert.deepEqual(await everything(), before);
  assert.equal(run.report, null, 'refused before the pending report: no report is left');
  assert.equal(fs.existsSync(run.out), false, 'not even its directory');
});

test('a missing shared document is "no source", and its copy is never created', async () => {
  await seed({ omit: ['teamsNotices'] });
  const plan = dryRun();
  assert.equal(plan.states[copyPath('teamsNotices')].state, 'no source');
  const run = execute({ fingerprint: plan.fingerprint });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.report.documents.find((entry) => entry.name === 'teamsNotices').outcome, 'left: no source');
  const after = await everything();
  assert.equal(after[copyPath('teamsNotices')], undefined);
  assert.equal(Object.keys(after).filter((documentPath) => documentPath.startsWith(`districts/${DISTRICT}/`) && documentPath !== `districts/${DISTRICT}/settings/policy`).length, 9);
});

test('a second district\'s record, or a project typed differently the second time, refuses the run with nothing written', async () => {
  await seed({ extraRecords: { 'districts/another-district': testDistrictRecord('another-district').record } });
  const before = await everything();
  const { fingerprint } = dryRun();
  const twoDistricts = execute({ fingerprint });
  assert.equal(twoDistricts.status, 1);
  assert.match(twoDistricts.stderr, /Other districts have records \(another-district\)/);
  const mistyped = execute({ fingerprint, confirm: `${PROJECT}-typo` });
  assert.equal(mistyped.status, 2);
  assert.match(mistyped.stderr, /--confirm-project must repeat --project exactly/);
  assert.deepEqual(await everything(), before);
});

test('the report exists before the write: a failure after the commit says WRITTEN, one before it says not written (audit finding 7)', async () => {
  await seed();
  const { fingerprint } = dryRun();
  const copy = (dbToUse, outDir) => copySettings({
    db: dbToUse, district: DISTRICT, project: PROJECT, confirmProject: PROJECT, plan: fingerprint, operator: 'Test Operator', outDir,
  });
  const wrapping = (runTransaction) => new Proxy(db, {
    get(target, property) {
      if (property === 'runTransaction') return (work) => runTransaction(target, work);
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  // Before the commit: the transaction fails; nothing is written, and the report says so.
  const before = await everything();
  const failed = newDirectory();
  await assert.rejects(copy(wrapping(async () => { throw new Error('the connection was lost'); }), failed), /the connection was lost/);
  assert.deepEqual(await everything(), before, 'nothing was written');
  const notWritten = JSON.parse(fs.readFileSync(path.join(failed, SETTINGS_COPY_REPORT_FILE), 'utf8'));
  assert.deepEqual([notWritten.outcome, notWritten.why], ['not written', 'the connection was lost']);
  // After the commit: the report's text file cannot be written. The copy WAS made, and the error says so.
  const out = newDirectory();
  let pendingSeen = null;
  await assert.rejects(copy(wrapping(async (target, work) => {
    pendingSeen = JSON.parse(fs.readFileSync(path.join(out, SETTINGS_COPY_REPORT_FILE), 'utf8')).outcome;
    const answer = await target.runTransaction(work);
    fs.writeFileSync(path.join(out, SETTINGS_COPY_REPORT_TEXT_FILE), 'in the way');
    return answer;
  }), out), (error) => error instanceof WrittenButReportFailed && /The copy WAS written \(10 document\(s\) copied or overwritten\)/.test(error.message));
  assert.equal(pendingSeen, 'pending', 'the report was there, pending, before the write');
  const after = await everything();
  NAMES.forEach((name) => assert.deepEqual(after[copyPath(name)], before[sharedPath(name)], name));
  const report = JSON.parse(fs.readFileSync(path.join(out, SETTINGS_COPY_REPORT_FILE), 'utf8'));
  assert.equal(report.outcome, 'pending', 'the report still says pending, as the error says');
  assert.equal(fs.statSync(path.join(out, SETTINGS_COPY_REPORT_FILE)).mode & 0o777, 0o600);
});

test('an ambiguous commit is never recorded as not written: the copies are read again (the audit\'s N5)', async () => {
  await seed();
  const { fingerprint } = dryRun();
  const deadline = () => Object.assign(new Error('4 DEADLINE_EXCEEDED: Deadline exceeded'), { code: 4 });
  const wrap = (overrides) => new Proxy(db, {
    get(target, property) {
      if (Object.hasOwn(overrides, property)) return overrides[property](target);
      const value = target[property];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  const copy = (dbToUse, outDir) => copySettings({ db: dbToUse, district: DISTRICT, project: PROJECT, confirmProject: PROJECT, plan: fingerprint, operator: 'Test Operator', outDir });
  const before = await everything();
  // Commits, then answers DEADLINE_EXCEEDED: "written".
  const out = newDirectory();
  await assert.rejects(copy(wrap({ runTransaction: (target) => async (work) => { const answer = await target.runTransaction(work); if (answer.done) throw deadline(); return answer; } }), out),
    (error) => error instanceof WrittenButReportFailed && /The copy WAS written \(10 document\(s\)\)[\s\S]*DEADLINE_EXCEEDED/.test(error.message));
  assert.equal(JSON.parse(fs.readFileSync(path.join(out, SETTINGS_COPY_REPORT_FILE), 'utf8')).outcome, 'written');
  // Read again after the error: the report says what a comparison of values cannot tell (the re-attack of 6e60d81b).
  assert.equal(JSON.parse(fs.readFileSync(path.join(out, SETTINGS_COPY_REPORT_FILE), 'utf8')).decidedBy, READ_AGAIN_NOTE);
  const after = await everything();
  NAMES.forEach((name) => assert.deepEqual(after[copyPath(name)], before[sharedPath(name)], name));
  // Fresh copies again; not committed, DEADLINE_EXCEEDED: read again, "not written".
  await seed();
  const again = dryRun().fingerprint;
  const notCommitted = newDirectory();
  await assert.rejects(copySettings({ db: wrap({ runTransaction: () => async () => { throw deadline(); } }), district: DISTRICT, project: PROJECT, confirmProject: PROJECT, plan: again, operator: 'Test Operator', outDir: notCommitted }), /DEADLINE_EXCEEDED/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(notCommitted, SETTINGS_COPY_REPORT_FILE), 'utf8')).outcome, 'not written');
  // The re-check of c64d500b: not committed, DEADLINE_EXCEEDED, and something ELSE writes one of the copies before
  // they are read again (none copied, but not all as they were): "unknown", never "not written".
  const meanwhile = newDirectory();
  await assert.rejects(copySettings({
    db: wrap({ runTransaction: (target) => async () => { await target.doc(copyPath(NAMES[0])).set({ madeUp: 'by someone else' }); throw deadline(); } }),
    district: DISTRICT, project: PROJECT, confirmProject: PROJECT, plan: again, operator: 'Test Operator', outDir: meanwhile,
  }), (error) => error instanceof WrittenButReportFailed && /neither all copied nor all as they were/.test(error.message));
  assert.equal(JSON.parse(fs.readFileSync(path.join(meanwhile, SETTINGS_COPY_REPORT_FILE), 'utf8')).outcome, 'unknown');
  assert.equal(JSON.parse(fs.readFileSync(path.join(meanwhile, SETTINGS_COPY_REPORT_FILE), 'utf8')).decidedBy, READ_AGAIN_NOTE);
  await db.doc(copyPath(NAMES[0])).delete();
  // Commits, and the copies cannot be read again: "unknown".
  const blindOut = newDirectory();
  let committed = false;
  await assert.rejects(copySettings({
    db: wrap({
      runTransaction: (target) => async (work) => { await target.runTransaction(work); committed = true; throw deadline(); },
      getAll: (target) => async (...refs) => { if (committed) throw new Error('14 UNAVAILABLE'); return target.getAll(...refs); },
    }),
    district: DISTRICT, project: PROJECT, confirmProject: PROJECT, plan: again, operator: 'Test Operator', outDir: blindOut,
  }), (error) => error instanceof WrittenButReportFailed && /It is NOT KNOWN whether the copy was written/.test(error.message));
  assert.equal(JSON.parse(fs.readFileSync(path.join(blindOut, SETTINGS_COPY_REPORT_FILE), 'utf8')).outcome, 'unknown');
});
