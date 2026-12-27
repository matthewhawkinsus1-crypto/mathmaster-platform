// UNDOING A BACKFILL, IN THE EMULATOR (docs/plans/2026-12-11-backfill-undo-note.md;
// scripts/undo-district-backfill.mjs).
//
// The real scripts, as an operator types them, against the real database
// software (the Firestore emulator) through the real Admin SDK:
//
//   1. the backfill suite's made-up district: ten `grades` and ten
//      `assignments`, unstamped; the backfill run on both, stamping on, each
//      run leaving its list of what it stamped (ten intents, ten writes),
//      whose line count and SHA-256 are in its report;
//   2. five of the twenty saved again after the run;
//   3. the undo's dry run: fifteen would lose the field, five are left; nothing
//      written;
//   4. the undo, stamping off: the fifteen lose `district` and are exactly as
//      before the backfill; the five keep it and are listed; every other
//      document is exactly what it was; run again, it removes nothing;
//   5. every trigger that runs on a write of those collections, handed the
//      REAL before and after snapshots of each undone record, does nothing
//      (the answer-key shadow its one read), with R2's two switches stood in
//      as off: the undo follows its release's undo, and R2 comes after R1;
//   6. refused: stamping on (as shipped, and stood in), a list edited after the
//      run, another collection; a record the run was about to stamp, with no
//      write recorded, is left.
//
//   npm run test:district-backfill-undo:emulator
//
// EMULATOR ONLY. Stamping stands in as on for the backfill, and as off for the
// undo (the checkout ships it on, release R1), through an environment variable
// the scripts honour only with FIRESTORE_EMULATOR_HOST set and a demo- project. The record and trigger harness is the backfill suite's,
// copied (tests/integration/districtBackfill/), so that suite stays as it is.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ASSIGNMENT_KEYS_COLLECTION } from '../../../functions/shared/assignmentKeySplit.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import { encodeFirestoreValue } from '../../../scripts/lib/districtExport.mjs';
import { BACKFILL_REPORT_FILE, BACKFILL_STAMPED_LIST_FILE, EMULATOR_STAMPING_VARIABLE } from '../../../scripts/lib/districtBackfill.mjs';
import { UNDO_REPORT_FILE } from '../../../scripts/lib/districtBackfillUndo.mjs';
import { isEmulatorOnlyProject, platformFixture, seedEmulator, testDistrictFixture } from '../../../scripts/lib/districtTestFixture.mjs';
import { noDistrictRecords } from '../../platform/helpers/knownDistricts.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-backfill-undo';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'This test runs only inside the Firestore emulator (npm run test:district-backfill-undo:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);
const DISTRICT = 'undo-test';

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const require = createRequire(import.meta.url);
const { initializeApp } = functionsRequire('firebase-admin/app');
const adminFirestore = functionsRequire('firebase-admin/firestore');
const { Timestamp, GeoPoint } = adminFirestore;
// A named app: the database this test reads and seeds, never the one the triggers are handed.
const db = adminFirestore.getFirestore(initializeApp({ projectId: PROJECT }, 'backfill-undo-emulator-test'));
const values = {
  timestamp: (iso) => Timestamp.fromDate(new Date(iso)),
  reference: (documentPath) => db.doc(documentPath),
  bytes: (text) => Buffer.from(text),
  geopoint: (latitude, longitude) => new GeoPoint(latitude, longitude),
};

const workDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-backfill-undo-e2e-'));
test.after(() => fs.rmSync(workDirectory, { recursive: true, force: true }));
let directoryCount = 0;
const newDirectory = (name) => path.join(workDirectory, `${name}-${directoryCount += 1}`);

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
const backfill = (collection, out) => spawnSync(process.execPath, ['scripts/backfill-district.mjs',
  '--execute', '--project', PROJECT, '--confirm-project', PROJECT, '--district', DISTRICT, '--collection', collection, '--operator', 'Test Operator', '--out', out,
  '--i-understand-this-writes', '--batch-size', '4', '--pause-ms', '0',
], { cwd: repoRoot, encoding: 'utf8', env: { ...process.env, FIRESTORE_EMULATOR_HOST: HOST, [EMULATOR_STAMPING_VARIABLE]: 'on' } });
const reportOf = (out) => JSON.parse(fs.readFileSync(path.join(out, BACKFILL_REPORT_FILE), 'utf8'));

// Ten students and ten assignments shaped like real ones: every field the grade and assignment triggers compare.
const pad = (index) => String(index).padStart(2, '0');
const GRADE_IDS = Array.from({ length: 10 }, (_, index) => `${DISTRICT}-stu-${pad(index + 1)}`);
const ASSIGNMENT_IDS = Array.from({ length: 10 }, (_, index) => `${DISTRICT}-assignment-${pad(index + 1)}`);
const gradeRecord = (studentId, index) => ({
  studentId, firstName: `Student${index}`, lastName: 'Example', classId: `${DISTRICT}-class-1`, classPeriod: 'Period 3',
  assignedTeacherEmail: `teacher@${DISTRICT}.example.org`, sisStudentId: `90${pad(index)}`,
  gradesByAssignment: { [ASSIGNMENT_IDS[0]]: { score: 70 + index, total: 100, completed: true, timeSpent: 300, sections: { warmup: { score: 8, total: 10, completed: true }, practice: { score: 40, total: 50, completed: true } } } },
  teacherGradeOverridesByAssignment: index % 2 ? { [ASSIGNMENT_IDS[0]]: { score: 90, by: `teacher@${DISTRICT}.example.org` } } : {},
  testCycleGrades: { [ASSIGNMENT_IDS[1]]: { score: 60 + index, releasedAtMs: 5 } },
  classroomReleaseSignals: { [ASSIGNMENT_IDS[1]]: { atMs: 5 } },
  supportProfile: { reducedWorkload: index % 3 === 0 },
  updatedAt: values.timestamp('2026-12-01T15:00:00.000Z'),
});
// An assignment as the platform stores one: version 5, sections of questions that carry answer keys.
// (Written out here, not read from a lesson file: this suite's job is one a lessons-only change may skip.)
const LESSON = Object.freeze({
  schemaVersion: 5,
  assignment: { title: 'Slope from two points', courseId: 'algebra1' },
  sections: [
    { id: 'warmup', role: 'warmup', title: 'Warm-up', questions: [
      { questionId: 'w1', type: 'literal', prompt: 'x + 1 = 3', acceptedAnswers: ['2'] },
    ] },
    { id: 'practice', role: 'practice', title: 'Practice', questions: [
      { questionId: 'p1', type: 'multiAnswer', prompt: 'Find the slope through (0, 1) and (3, 3).', answerFields: [{ id: 'm', label: 'Slope', answer: '2/3', answerFormat: 'fraction' }] },
      { questionId: 'p2', type: 'multiAnswer', prompt: 'Find the y-intercept.', answerFields: [{ id: 'b', label: 'y-intercept', answer: '1', answerFormat: 'number' }] },
    ] },
  ],
});
const shadowLib = functionsRequire('./lib/assignmentKeyShadow.js');
const assignmentRecord = (index) => ({
  ...structuredClone(LESSON),
  title: `Lesson ${index}`, assignedClassIds: [`${DISTRICT}-class-1`], assignedClassPeriods: ['Period 3'], status: 'published',
  activityRole: index % 2 ? 'test' : 'lesson', feedbackReleased: index % 2 === 1, feedbackReleasedAt: index % 2 ? '2026-12-01T15:00:00.000Z' : null,
  studentOverrides: { [GRADE_IDS[0]]: { lateDueAt: '2026-12-12' } }, excusedStudentIds: [GRADE_IDS[1]], reopenedStudentIds: [GRADE_IDS[2]],
  dol: { attemptGrantsByStudentId: { [GRADE_IDS[0]]: 2 } },
  warmup: { closedByClassId: { [`${DISTRICT}-class-1`]: { closedAt: '2026-12-01T14:00:00.000Z' } } },
  sectionAccess: { practice: { overridesByClassId: { [`${DISTRICT}-class-1`]: { state: 'closed', changedAt: '2026-12-01T14:30:00.000Z' } } } },
  publishedAt: values.timestamp('2026-11-20T15:00:00.000Z'),
});

/** The made-up district, unstamped, with its own record active, and the platform's records. */
const seeded = async () => {
  const documents = { ...testDistrictFixture({ district: DISTRICT, students: 3, stamped: false, values }), ...platformFixture({ values }) };
  // The fixture's own top-level grades and assignment are replaced by the twenty; what sits under them stays.
  Object.keys(documents).filter((documentPath) => /^(grades|assignments)\/[^/]+$/.test(documentPath)).forEach((documentPath) => { delete documents[documentPath]; });
  GRADE_IDS.forEach((id, index) => { documents[`grades/${id}`] = gradeRecord(id, index + 1); });
  ASSIGNMENT_IDS.forEach((id, index) => { documents[`assignments/${id}`] = assignmentRecord(index + 1); });
  // Each assignment's answer-key copy, as the shadow copy made it when the assignment was written.
  for (const id of ASSIGNMENT_IDS) {
    // eslint-disable-next-line no-await-in-loop
    const plan = await shadowLib.planAssignmentKeys({ assignment: documents[`assignments/${id}`], existing: null });
    assert.equal(plan.action, 'write', `the lesson has answer keys to copy (${plan.reason})`);
    documents[`${ASSIGNMENT_KEYS_COLLECTION}/${id}`] = { ...plan.document, updatedAt: values.timestamp('2026-11-20T15:00:01.000Z') };
  }
  return documents;
};
const TWENTY = [...GRADE_IDS.map((id) => `grades/${id}`), ...ASSIGNMENT_IDS.map((id) => `assignments/${id}`)];

// ---- The shipped triggers, on a database and a network that count and refuse every touch. ----
const touches = { count: 0, log: [] };
const reach = (what) => (...args) => { touches.count += 1; touches.log.push(`${what}(${typeof args[0] === 'string' ? args[0] : ''})`); throw new Error('the database or an outside service was reached'); };
const refusingDb = Object.fromEntries(['collection', 'collectionGroup', 'doc', 'getAll', 'runTransaction', 'batch', 'bulkWriter', 'recursiveDelete'].map((method) => [method, reach(method)]));
const Module = require('node:module');
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => refusingDb };
  return loadModule.call(this, request, ...rest);
};
const backend = {
  ...functionsRequire('./accountsFunctions.js'),
  ...functionsRequire('./classroomFunctions.js'),
  ...functionsRequire('./gradingFunctions.js'),
  ...functionsRequire('./entry.js'),
  ...functionsRequire('./classroomSectionEntry.js').cloudFunctions,
  ...functionsRequire('./teachingSettingsFunctions.js'),
};
Module._load = loadModule;
// The rules on a lesson (writeLessonRules) are off as shipped: on here, so that its trigger is really run.
globalThis.__LESSON_RULES__ = true;
const TRIGGERS = Object.freeze({
  grades: ['syncGradeToClassroom', 'syncSectionGradeToClassroom'],
  assignments: ['absorbSharedStudentControls', 'queueReleasedAssessmentGrades', 'expediteCheckpointsOnSectionClose', 'countReleasedResults', 'shadowAssignmentKeys', 'writeLessonRules'],
});
// R2's two switches off: an undo of the backfill comes after its release is undone, and release R2 comes after
// R1 and the backfill. (With requestDistrictFromAccount on, a trigger runs only for a record whose class gives a
// district the server knows; this made-up district's class is not stamped.)
const R2_OFF = Object.freeze({ issueDistrictClaim: false, requestDistrictFromAccount: false });
/** Run a shipped trigger on one write, and say what it touched. */
const wake = async (name, before, after, params) => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = reach('fetch');
  touches.count = 0;
  touches.log = [];
  let error = null;
  const restoreSwitches = standInDistrictTenancyForTest(R2_OFF);
  // One district known. claimRequired (on since R5) has the wrapper read the district records, and a trigger here
  // has no database to read them from; the emulator's own holds the made-up "undo-test" record, which would count
  // as a second district and refuse a trigger's write that names no caller.
  const restoreRecords = noDistrictRecords();
  try {
    await backend[name].run({ data: { before, after }, params, id: 'event-1', time: '2026-12-10T12:00:00.000Z' });
  } catch (thrown) {
    error = thrown;
  } finally {
    restoreRecords();
    restoreSwitches();
    globalThis.fetch = realFetch;
  }
  return { touches: touches.count, log: [...touches.log], error: error?.message ?? null };
};
const paramsOf = (documentPath) => {
  const [collection, id] = documentPath.split('/');
  return collection === 'grades' ? { studentId: id } : { assignmentId: id };
};
/**
 * For the answer-key shadow copy: a database that READS the real emulator
 * (logging each read) and refuses a transaction or a write. The shadow's
 * promise is one read of its own copy, found current, and nothing more.
 */
const readingDb = () => {
  const log = { reads: [], refused: [] };
  return {
    log,
    collection: (name) => ({ doc: (id) => ({ path: `${name}/${id}` }) }),
    getAll: async (...args) => {
      const refs = args.filter((arg) => arg && arg.path);
      refs.forEach((ref) => log.reads.push(ref.path));
      return db.getAll(...refs.map((ref) => db.doc(ref.path)));
    },
    runTransaction: async () => { log.refused.push('runTransaction'); throw new Error('a transaction was opened'); },
  };
};

/** A snapshot the way a trigger sees one, from plain data: for the controls only. */
const plainSnapshot = (data) => ({ exists: true, id: 'doc', data: () => data });
// ---- The undo. ----
// Run as its runbook says, after stamping is turned off: stamping stands in as off, unless a test says
// otherwise (env), or runs it with nothing stood in (asShipped: the checkout's switch, on since release R1).
const undo = (collection, from, { execute = false, out = null, env = {}, typed = {}, asShipped = false } = {}) => {
  const environment = { ...process.env, FIRESTORE_EMULATOR_HOST: HOST, [EMULATOR_STAMPING_VARIABLE]: 'off', ...env };
  if (asShipped) delete environment[EMULATOR_STAMPING_VARIABLE];
  return spawnSync(process.execPath, ['scripts/undo-district-backfill.mjs',
    '--from', from, '--project', PROJECT, '--district', typed.district ?? DISTRICT, '--collection', typed.collection ?? collection,
    ...(execute ? ['--execute', '--confirm-project', PROJECT, '--operator', 'Test Operator', '--out', out ?? newDirectory(`undo-${collection}`), '--i-understand-this-writes', '--batch-size', '4', '--pause-ms', '0'] : []),
  ], { cwd: repoRoot, encoding: 'utf8', env: environment });
};
const undoReportOf = (out) => JSON.parse(fs.readFileSync(path.join(out, UNDO_REPORT_FILE), 'utf8'));
const countersOf = (stdout) => Object.fromEntries([...stdout.matchAll(/(\w+) (\d+)/g)].filter(([, name]) => ['listed', 'removed', 'wouldRemove', 'gone', 'notThisDistrict', 'changedSince', 'intentOnly', 'couldNotBeRemoved'].includes(name)).map(([, name, number]) => [name, Number(number)]));
const listLinesOf = (run) => fs.readFileSync(path.join(run, BACKFILL_STAMPED_LIST_FILE), 'utf8').split('\n').slice(0, -1).map((line) => JSON.parse(line));
// Saved again after the backfill: three grades and two assignments.
const SAVED_AGAIN = [`grades/${GRADE_IDS[1]}`, `grades/${GRADE_IDS[4]}`, `grades/${GRADE_IDS[7]}`, `assignments/${ASSIGNMENT_IDS[2]}`, `assignments/${ASSIGNMENT_IDS[5]}`];
const runs = {};
let original;

test('a backfill run leaves the list of what it stamped; the undo takes the field off every record still as the backfill left it, and leaves the rest', async () => {
  const response = await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  await seedEmulator(db, await seeded(), { project: PROJECT });
  original = await everything();

  // 1. The backfill, stamping on: each run's list holds ten intents and ten writes, and its report says so.
  for (const collection of ['assignments', 'grades']) {
    const out = newDirectory(collection);
    const result = backfill(collection, out);
    assert.equal(result.status, 0, `${collection}\n${result.stdout}\n${result.stderr}`);
    const report = reportOf(out);
    assert.equal(report.counters.stamped, 10);
    const lines = listLinesOf(out);
    assert.equal(lines.filter((line) => line.intent === true).length, 10, `${collection}: an intent for each record, before its batch`);
    assert.equal(lines.filter((line) => /^\d+\.\d{9}$/.test(line.stampedAt ?? '')).length, 10, `${collection}: the exact time of each write`);
    assert.deepEqual([report.stampedList.file, report.stampedList.lines], [BACKFILL_STAMPED_LIST_FILE, 20]);
    assert.match(report.stampedList.sha256, /^[0-9a-f]{64}$/);
    // The time the list holds is the record's update time, exactly.
    const [first] = lines.filter((line) => line.stampedAt);
    const snapshot = await db.doc(first.path).get();
    assert.equal(`${snapshot.updateTime.seconds}.${String(snapshot.updateTime.nanoseconds).padStart(9, '0')}`, first.stampedAt);
    runs[collection] = out;
  }

  // 2. Five records saved again after the backfill.
  for (const documentPath of SAVED_AGAIN) await db.doc(documentPath).update({ savedAfterBackfill: true });
  const stamped = await everything();
  const stampedSnapshots = new Map((await db.getAll(...TWENTY.map((documentPath) => db.doc(documentPath)))).map((snapshot) => [snapshot.ref.path, snapshot]));

  // 3. The dry run: reads only.
  for (const [collection, expected] of [['assignments', { wouldRemove: 8, changedSince: 2 }], ['grades', { wouldRemove: 7, changedSince: 3 }]]) {
    const result = undo(collection, runs[collection]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /DRY RUN\. READ ONLY/);
    const counters = countersOf(result.stdout);
    assert.deepEqual([counters.listed, counters.wouldRemove, counters.changedSince, counters.removed], [10, expected.wouldRemove, expected.changedSince, 0], collection);
  }
  assert.deepEqual(await everything(), stamped, 'a dry run writes nothing');

  // 4. The undo, stamping off (stood in: as shipped since release R1 it is on, and the undo refuses; see the last test).
  for (const [collection, removed] of [['assignments', 8], ['grades', 7]]) {
    const out = newDirectory(`undo-${collection}`);
    const result = undo(collection, runs[collection], { execute: true, out });
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
    const report = undoReportOf(out);
    assert.deepEqual([report.counters.removed, report.counters.changedSince, report.counters.couldNotBeRemoved], [removed, 10 - removed, 0]);
    assert.deepEqual(report.left.map((entry) => entry.path).sort(), SAVED_AGAIN.filter((documentPath) => documentPath.startsWith(`${collection}/`)).sort());
    // Finding 11: the records left are named only in the report (0600); the terminal has their count and why.
    assert.match(result.stdout, new RegExp(`left: ${10 - removed} record\\(s\\): `));
    report.left.forEach((entry) => assert.ok(!(result.stdout + result.stderr).includes(entry.path.split('/')[1]), `${entry.path} is not on the terminal`));
    assert.equal(fs.statSync(path.join(out, 'backfill-undo-report.json')).mode & 0o777, 0o600);
  }
  const after = await everything();
  assert.deepEqual(Object.keys(after).sort(), Object.keys(original).sort(), 'no document appeared or went');
  for (const documentPath of Object.keys(original)) {
    const expected = SAVED_AGAIN.includes(documentPath) ? { ...original[documentPath], [DISTRICT_FIELD]: DISTRICT, savedAfterBackfill: true } : original[documentPath];
    assert.deepEqual(after[documentPath], expected, documentPath);
  }

  // Run again: it removes nothing; every record it took the field off is "no longer this district".
  for (const collection of ['assignments', 'grades']) {
    const out = newDirectory(`undo-again-${collection}`);
    const result = undo(collection, runs[collection], { execute: true, out });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(undoReportOf(out).counters.removed, 0);
  }
  assert.deepEqual(await everything(), after, 'a second undo changed nothing');

  // 5. Every trigger on each record the undo changed, with the real snapshots from the emulator.
  const afterSnapshots = new Map((await db.getAll(...TWENTY.map((documentPath) => db.doc(documentPath)))).map((snapshot) => [snapshot.ref.path, snapshot]));
  for (const documentPath of TWENTY.filter((entry) => !SAVED_AGAIN.includes(entry))) {
    const [collection] = documentPath.split('/');
    for (const name of TRIGGERS[collection]) {
      const result = await wake(name, stampedSnapshots.get(documentPath), afterSnapshots.get(documentPath), paramsOf(documentPath));
      if (name === 'shadowAssignmentKeys') {
        assert.deepEqual([result.log, result.error], [['collection(assignmentKeys)'], null], `${name} on ${documentPath}: it reaches first for its own copy`);
        const reading = readingDb();
        const shadow = await shadowLib.shadowAssignmentKeysOnWrite({ db: reading, assignmentId: documentPath.split('/')[1], after: afterSnapshots.get(documentPath), serverTimestamp: () => 'server-time' });
        assert.deepEqual([shadow.outcome, reading.log.reads, reading.log.refused], [shadowLib.SHADOW_OUTCOME.CURRENT, [`${ASSIGNMENT_KEYS_COLLECTION}/${documentPath.split('/')[1]}`], []],
          `${name} on ${documentPath}: one read of its own copy, and no rewrite`);
      } else {
        assert.deepEqual([result.touches, result.log, result.error], [0, [], null], `${name} on ${documentPath}: the removal was taken for a change`);
      }
    }
  }
});

test('control: on these same records, the change each trigger exists for does reach the database', async () => {
  const [grade, assignment] = await db.getAll(db.doc(`grades/${GRADE_IDS[0]}`), db.doc(`assignments/${ASSIGNMENT_IDS[0]}`));
  const g = grade.data();
  const a = assignment.data();
  const rescored = { ...g, gradesByAssignment: { [ASSIGNMENT_IDS[0]]: { ...g.gradesByAssignment[ASSIGNMENT_IDS[0]], score: 99 } } };
  const changed = {
    syncGradeToClassroom: [g, rescored, grade.ref.path],
    syncSectionGradeToClassroom: [g, rescored, grade.ref.path],
    absorbSharedStudentControls: [a, { ...a, studentOverrides: { [GRADE_IDS[0]]: { lateDueAt: '2026-12-20' } } }, assignment.ref.path],
    queueReleasedAssessmentGrades: [{ ...a, feedbackReleased: false, feedbackReleasedAt: null }, a, assignment.ref.path],
    expediteCheckpointsOnSectionClose: [a, { ...a, warmup: { closedByClassId: { [`${DISTRICT}-class-1`]: { closedAt: '2026-12-09T14:00:00.000Z' } } } }, assignment.ref.path],
    countReleasedResults: [{ ...a, feedbackReleased: false, feedbackReleasedAt: null }, a, assignment.ref.path],
    writeLessonRules: [{ ...a, assignedClassIds: [] }, a, assignment.ref.path],
  };
  for (const [name, [beforeData, afterData, documentPath]] of Object.entries(changed)) {
    const result = await wake(name, plainSnapshot(beforeData), plainSnapshot(afterData), paramsOf(documentPath));
    assert.ok(result.touches > 0, `${name} did not react to its own kind of change: the records do not exercise it`);
  }
});

test('refused, with nothing written: stamping on, a list edited after the run, another collection; a record about to be stamped with no write recorded is left', async () => {
  const before = await everything();
  // Stamping on: the field would come straight back at the next save.
  const stampingOn = undo('grades', runs.grades, { execute: true, env: { [EMULATOR_STAMPING_VARIABLE]: 'on' } });
  assert.equal(stampingOn.status, 2);
  assert.match(stampingOn.stderr, /Stamping of new records is on\. Undoing now would be undone by the next save/);
  // As shipped (release R1: stampNewWrites on; R2's two switches on as well), with nothing stood in: refused the same way.
  assert.equal(DISTRICT_TENANCY.stampNewWrites, true);
  assert.deepEqual([DISTRICT_TENANCY.issueDistrictClaim, DISTRICT_TENANCY.requestDistrictFromAccount], [true, true], 'as shipped: R2 on');
  const asShippedOut = newDirectory('undo-as-shipped');
  const asShipped = undo('grades', runs.grades, { execute: true, out: asShippedOut, asShipped: true });
  assert.equal(asShipped.status, 2, asShipped.stdout);
  assert.match(asShipped.stderr, /Stamping of new records is on\. Undoing now would be undone by the next save of each record: the field would come straight back\. Turn stamping off first\./);
  assert.match(asShipped.stderr, /Nothing was read from the database or written\./);
  assert.equal(fs.existsSync(asShippedOut), false);
  // A list edited after the run.
  const edited = newDirectory('edited');
  fs.cpSync(runs.grades, edited, { recursive: true });
  fs.appendFileSync(path.join(edited, BACKFILL_STAMPED_LIST_FILE), `${JSON.stringify({ path: 'classes/x', stampedAt: '1.000000000' })}\n`);
  const editedRun = undo('grades', edited, { execute: true });
  assert.equal(editedRun.status, 2);
  assert.match(editedRun.stderr, /The list is not the one the report describes/);
  // Another collection than the run's.
  const other = undo('grades', runs.grades, { typed: { collection: 'assignments' } });
  assert.equal(other.status, 2);
  assert.match(other.stderr, /the same must be typed/);
  assert.deepEqual(await everything(), before);

  // A run cut off mid-batch: an intent with no write. Made as the tool would leave it (report and list agreeing).
  const cutOff = newDirectory('cut-off');
  fs.cpSync(runs.grades, cutOff, { recursive: true });
  const target = `grades/${GRADE_IDS[1]}`;
  const kept = listLinesOf(cutOff).filter((line) => line.path !== target || line.intent === true);
  const text = kept.map((line) => `${JSON.stringify(line)}\n`).join('');
  fs.writeFileSync(path.join(cutOff, BACKFILL_STAMPED_LIST_FILE), text);
  const report = reportOf(cutOff);
  report.stampedList = { ...report.stampedList, lines: kept.length, sha256: createHash('sha256').update(text).digest('hex') };
  fs.writeFileSync(path.join(cutOff, BACKFILL_REPORT_FILE), JSON.stringify(report));
  const out = newDirectory('undo-cut-off');
  const result = undo('grades', cutOff, { execute: true, out });
  assert.equal(result.status, 0, result.stderr);
  const left = undoReportOf(out).left.filter((entry) => entry.path === target);
  assert.equal(left.length, 1);
  assert.match(left[0].reason, /cut off before its write was recorded.*Now: undo-test/);
  assert.equal((await db.doc(target).get()).data()[DISTRICT_FIELD], DISTRICT, 'never touched');
});
