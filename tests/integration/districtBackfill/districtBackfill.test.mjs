// THE BACKFILL OF TEN AND TEN RECORDS, IN THE EMULATOR (priorities item 9;
// the last check section 8 of the priorities asks for before a real backfill).
//
// tests/platform/districtBackfill.test.mjs holds each decision on a fake
// database. This runs the real script, as an operator types it, against the
// real database software (the Firestore emulator) through the real Admin SDK:
//
//   1. a made-up district with ten `grades` and ten `assignments` records
//      shaped like real ones, none stamped, records of other collections, a
//      platform record, and the district's record;
//   2. the script with --execute for `assignments`, then `grades`;
//   3. from the database: each of the twenty differs from before by
//      `district` and nothing else; every other document is exactly what it
//      was; a second run changes nothing and reports twenty already stamped;
//   4. every trigger that runs on a write of those collections, handed the
//      REAL before and after snapshots of each of the twenty, does nothing:
//      the database it is given counts and refuses every touch, and so does
//      `fetch`. The answer-key shadow copy may make its one read. The
//      backfill comes before release R2, so R2's two switches stand in as off;
//   5. as shipped (R2 on), once the class is stamped too (the release order:
//      every class before R2) and the district is one the server knows: the
//      same, every trigger does nothing (the shadow its one read).
//
//   npm run test:district-backfill:emulator
//
// EMULATOR ONLY. Stamping stands in as on through an environment variable the
// script honours only with FIRESTORE_EMULATOR_HOST set and a demo- project.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ASSIGNMENT_KEYS_COLLECTION } from '../../../functions/shared/assignmentKeySplit.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, standInDistrictProfilesForTest } from '../../../functions/shared/districtTenancy.mjs';
import { encodeFirestoreValue } from '../../../scripts/lib/districtExport.mjs';
import { BACKFILL_REPORT_FILE, EMULATOR_STAMPING_VARIABLE } from '../../../scripts/lib/districtBackfill.mjs';
import { isEmulatorOnlyProject, platformFixture, seedEmulator, testDistrictFixture } from '../../../scripts/lib/districtTestFixture.mjs';
import { standInClaimNotRequired, standInOver } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured). Every switch a case here
// stands in is stood in over that (standInOver), so "as shipped" in this file is as release R2 shipped.
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-backfill';
const HOST = process.env.FIRESTORE_EMULATOR_HOST;
assert.ok(HOST, 'This test runs only inside the Firestore emulator (npm run test:district-backfill:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);
const DISTRICT = 'backfill-test';

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const require = createRequire(import.meta.url);
const { initializeApp } = functionsRequire('firebase-admin/app');
const adminFirestore = functionsRequire('firebase-admin/firestore');
const { Timestamp, GeoPoint } = adminFirestore;
// A named app: the database this test reads and seeds, never the one the triggers are handed.
const db = adminFirestore.getFirestore(initializeApp({ projectId: PROJECT }, 'backfill-emulator-test'));
const values = {
  timestamp: (iso) => Timestamp.fromDate(new Date(iso)),
  reference: (documentPath) => db.doc(documentPath),
  bytes: (text) => Buffer.from(text),
  geopoint: (latitude, longitude) => new GeoPoint(latitude, longitude),
};

const workDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-backfill-e2e-'));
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
const districtStampLib = functionsRequire('./lib/districtStamp.js');
const districtRequestLib = functionsRequire('./lib/districtRequest.js');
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
// R2's two switches off: the backfill runs before release R2 (its runbook's order). With requestDistrictFromAccount
// on, a trigger runs only for a record whose class gives a district the server knows; the as-shipped check
// (step 5) stamps the class and stands the district in as known.
const R2_OFF = Object.freeze({ issueDistrictClaim: false, requestDistrictFromAccount: false });
const AS_SHIPPED = null;
/** Run a shipped trigger on one write, and say what it touched. */
const wake = async (name, before, after, params, { switches = R2_OFF } = {}) => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = reach('fetch');
  touches.count = 0;
  touches.log = [];
  let error = null;
  const restoreSwitches = standInOver(switches);
  try {
    await backend[name].run({ data: { before, after }, params, id: 'event-1', time: '2026-12-10T12:00:00.000Z' });
  } catch (thrown) {
    error = thrown;
  } finally {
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

test('ten grades and ten assignments are backfilled: the district added and nothing else; the rest untouched; a second run changes nothing; no trigger stirs', async () => {
  const response = await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.equal(response.status, 200);
  await seedEmulator(db, await seeded(), { project: PROJECT });
  const before = await everything();
  TWENTY.forEach((documentPath) => assert.equal(DISTRICT_FIELD in before[documentPath], false, `${documentPath} starts unstamped`));
  // The answer-key copies are old and unstamped, as production's are today.
  ASSIGNMENT_IDS.forEach((id) => assert.equal(DISTRICT_FIELD in before[`${ASSIGNMENT_KEYS_COLLECTION}/${id}`], false, `${id}'s key copy starts unstamped`));
  const beforeSnapshots = new Map((await db.getAll(...TWENTY.map((documentPath) => db.doc(documentPath)))).map((snapshot) => [snapshot.ref.path, snapshot]));

  // 2. The real script, assignments then grades.
  for (const collection of ['assignments', 'grades']) {
    const out = newDirectory(collection);
    const result = backfill(collection, out);
    assert.equal(result.status, 0, `${collection}\n${result.stdout}\n${result.stderr}`);
    assert.match(result.stderr, /^Backend: the EMULATORS \(Firestore at [^)]+\) for demo-[a-z0-9-]+, not a real project\.$/m);
    assert.deepEqual(reportOf(out).counters, { seen: 10, stamped: 10, alreadyStamped: 0, changedAndReread: 0, gone: 0, couldNotBeStamped: 0 }, collection);
    // Findings 10 and 11: the stamped list and the journal name every record (student ids, teacher emails): the operator's alone.
    assert.equal(fs.statSync(out).mode & 0o777, 0o700, `${collection}: the directory`);
    for (const file of fs.readdirSync(out)) assert.equal(fs.statSync(path.join(out, file)).mode & 0o777, 0o600, `${collection}: ${file}`);
    assert.ok(fs.readdirSync(out).includes('backfill-stamped.jsonl'));
  }

  // 3. From the database.
  const after = await everything();
  assert.deepEqual(Object.keys(after).sort(), Object.keys(before).sort(), 'no document appeared or went');
  Object.keys(before).forEach((documentPath) => {
    const expected = TWENTY.includes(documentPath) ? { ...before[documentPath], [DISTRICT_FIELD]: DISTRICT } : before[documentPath];
    assert.deepEqual(after[documentPath], expected, documentPath);
  });
  for (const collection of ['assignments', 'grades']) {
    const out = newDirectory(`${collection}-again`);
    const result = backfill(collection, out);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(reportOf(out).counters, { seen: 10, stamped: 0, alreadyStamped: 10, changedAndReread: 0, gone: 0, couldNotBeStamped: 0 }, `${collection}, again`);
  }
  assert.deepEqual(await everything(), after, 'the second run changed nothing');

  // 4. Every trigger on each record the tool changed, with the real snapshots from the emulator.
  const afterSnapshots = new Map((await db.getAll(...TWENTY.map((documentPath) => db.doc(documentPath)))).map((snapshot) => [snapshot.ref.path, snapshot]));
  for (const documentPath of TWENTY) {
    const [collection] = documentPath.split('/');
    for (const name of TRIGGERS[collection]) {
      // eslint-disable-next-line no-await-in-loop
      const result = await wake(name, beforeSnapshots.get(documentPath), afterSnapshots.get(documentPath), paramsOf(documentPath));
      if (name === 'shadowAssignmentKeys') {
        // The shipped trigger is the shadow's own body, which first reaches for its copy...
        assert.deepEqual([result.log, result.error], [['collection(assignmentKeys)'], null], `${name} on ${documentPath}: it reaches first for its own copy`);
        // ...and that body, given the real database to read, reads its copy once, finds it current, and stops:
        // with stamping off (as before release R1) AND with it on (as shipped since R1, and during a backfill),
        // where a copy it would make now would carry the district but the old one does not. MEASURED: it does not rewrite the old copy.
        for (const stampNewWrites of [false, true]) {
          // Stamping off is before release R1, so R2's switches are off too; on, R2's stay off (before R2, as the backfill is).
          const restore = standInOver({ stampNewWrites, ...R2_OFF });
          try {
            // Control: the stamp the shadow writes with does put the district on a copy while the stand-in is on.
            // eslint-disable-next-line no-await-in-loop
            const stampCopy = await districtStampLib.districtStampFor();
            assert.equal(DISTRICT_FIELD in stampCopy(`${ASSIGNMENT_KEYS_COLLECTION}/x`, { a: 1 }), stampNewWrites, 'the stand-in reached the shadow\'s own stamp');
            const reading = readingDb();
            // eslint-disable-next-line no-await-in-loop
            const shadow = await shadowLib.shadowAssignmentKeysOnWrite({ db: reading, assignmentId: documentPath.split('/')[1], after: afterSnapshots.get(documentPath), serverTimestamp: () => 'server-time' });
            assert.deepEqual([shadow.outcome, reading.log.reads, reading.log.refused], [shadowLib.SHADOW_OUTCOME.CURRENT, [`${ASSIGNMENT_KEYS_COLLECTION}/${documentPath.split('/')[1]}`], []],
              `${name} on ${documentPath}, stamping ${stampNewWrites ? 'on' : 'off'}: one read of its own unstamped copy, and no rewrite`);
          } finally {
            restore();
          }
        }
      } else {
        assert.deepEqual([result.touches, result.log, result.error], [0, [], null], `${name} on ${documentPath}: the stamp was taken for a change`);
      }
    }
  }

  // 5. As shipped (R2 on): the class stamped as the classes' backfill stamps it, and the made-up district one the
  // server knows. The wrapper reads each record's class through this test's database: that read is the wrapper's
  // own, before the trigger runs, and is not one of the trigger's touches.
  assert.deepEqual([DISTRICT_TENANCY.issueDistrictClaim, DISTRICT_TENANCY.requestDistrictFromAccount], [true, true], 'as shipped: R2 on');
  const classPath = `classes/${DISTRICT}-class-1`;
  await db.doc(classPath).update({ [DISTRICT_FIELD]: DISTRICT });
  const restoreProfiles = standInDistrictProfilesForTest({ [DISTRICT]: { name: 'Backfill Test District', shortName: 'Backfill Test', state: 'TX' } });
  const anchorsRead = [];
  const restoreAnchors = districtRequestLib.standInRecordAnchorReaderForTest(async (where) => {
    anchorsRead.push(where);
    const snapshot = await db.doc(where).get();
    return snapshot.exists ? snapshot.data() : null;
  });
  try {
    for (const documentPath of TWENTY) {
      const [collection] = documentPath.split('/');
      for (const name of TRIGGERS[collection]) {
        // eslint-disable-next-line no-await-in-loop
        const result = await wake(name, beforeSnapshots.get(documentPath), afterSnapshots.get(documentPath), paramsOf(documentPath), { switches: AS_SHIPPED });
        const expected = name === 'shadowAssignmentKeys' ? [1, ['collection(assignmentKeys)'], null] : [0, [], null];
        assert.deepEqual([result.touches, result.log, result.error], expected, `as shipped (R2): ${name} on ${documentPath}: the stamp was taken for a change`);
      }
    }
  } finally {
    restoreAnchors();
    restoreProfiles();
    await db.doc(classPath).update({ [DISTRICT_FIELD]: adminFirestore.FieldValue.delete() });
  }
  assert.deepEqual([...new Set(anchorsRead)], [classPath], 'as shipped: the wrapper read the class, the one anchor of each record');
});

test('control: on these same records, the change each trigger exists for does reach the database', async () => {
  // A Test whose feedback is released (the odd-numbered ones), and its first student.
  const [grade, assignment] = await db.getAll(db.doc(`grades/${GRADE_IDS[0]}`), db.doc(`assignments/${ASSIGNMENT_IDS[0]}`));
  assert.equal(assignment.data().activityRole, 'test');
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
    // eslint-disable-next-line no-await-in-loop
    const result = await wake(name, plainSnapshot(beforeData), plainSnapshot(afterData), paramsOf(documentPath));
    assert.ok(result.touches > 0, `${name} did not react to its own kind of change: the records do not exercise it`);
  }
});
