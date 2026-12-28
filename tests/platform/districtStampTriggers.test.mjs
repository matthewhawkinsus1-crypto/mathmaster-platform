// A STAMP WAKES NO TRIGGER INTO DOING ANYTHING (tenancy design, step 2a;
// priorities item 8). A hard gate before any backfill of `grades` or
// `assignments`.
//
// The backfill adds one field, `district`, to every existing record. Six
// Cloud Functions run whenever a `grades` or an `assignments` document is
// written. If one of them took that write for a change to a grade, a backfill
// of a whole district would re-send every grade to Google Classroom, or queue
// every released test again.
//
// Each shipped trigger is run here on the real code, with the database
// replaced by one that counts every touch and refuses it, and `fetch` (every
// call to an outside service) replaced the same way:
//
//   - a CONTROL: a change the trigger exists for. It reaches the database.
//     Without this, "nothing happened" could mean the fixture never woke it.
//   - THE STAMP: the same documents, changed only by `district` (added, as
//     the backfill adds it, and changed, which never happens but must be as
//     safe). Nothing is touched: no read, no write, no outside call.
//
// One trigger is different and is held to its own promise: the answer-key
// shadow copy looks at its copy on EVERY write of an assignment (one read),
// and writes only when the copy is out of date. A stamp costs that one read
// and changes nothing.
//
// The other triggers on district records cannot be woken by a backfill at
// all: the mastery trigger and the four creation stamps run when a document is
// created, the presence archive when one is deleted, and a backfill only
// updates.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { repairKnownFirestoreNestedArrays } from '../../src/platform/persistence/firestoreAssignmentSafety.js';
import { ASSIGNMENT_KEYS_COLLECTION } from '../../functions/shared/assignmentKeySplit.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { listDeployableFunctions } from '../../scripts/lib/functionsInventory.mjs';
import { standInOver } from './helpers/claimNotRequired.mjs';
import { standInDistrictsFromTheList } from './helpers/districtsFromTheList.mjs';
import { noDistrictRecords } from './helpers/knownDistricts.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const DISTRICT = resolveDistrictProfile().id;

// The database and the network the triggers are given: any use is counted and refused.
const touches = { count: 0, log: [] };
const REACHED = 'the database or an outside service was reached';
const reach = (what) => (...args) => { touches.count += 1; touches.log.push(`${what}(${typeof args[0] === 'string' ? args[0] : ''})`); throw new Error(REACHED); };
const db = Object.fromEntries(['collection', 'collectionGroup', 'doc', 'getAll', 'runTransaction', 'batch', 'bulkWriter', 'recursiveDelete'].map((method) => [method, reach(method)]));

const Module = require('node:module');
const adminFirestore = functionsRequire('firebase-admin/firestore');
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => db };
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
// Which districts are known is not this file's subject, and its database holds no district record: R7's read of
// the records before each trigger is stood in as off, and the reader of the active ones answers none. Left to
// themselves, both open a real database, which a test may not reach (helpers/outsideConnectionsGuard.mjs).
test.after(standInDistrictsFromTheList());
test.after(noDistrictRecords());
// The rules on a lesson (writeLessonRules) are off as shipped: on here, so that its trigger is really run.
globalThis.__LESSON_RULES__ = true;

const clone = (value) => JSON.parse(JSON.stringify(value));
const snapshot = (data) => ({ exists: data !== null, id: 'doc', data: () => (data === null ? undefined : clone(data)) });
const stamped = (record, district = DISTRICT) => ({ ...record, [DISTRICT_FIELD]: district });

/** Run a shipped trigger on one write, and say what it touched. */
const wake = async (name, before, after, params) => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = reach('fetch');
  touches.count = 0;
  touches.log = [];
  let error = null;
  try {
    await backend[name].run({ data: { before: snapshot(before), after: snapshot(after) }, params, id: 'event-1', time: '2026-12-09T12:00:00.000Z' });
  } catch (thrown) {
    error = thrown;
  } finally {
    globalThis.fetch = realFetch;
  }
  return { touches: touches.count, log: [...touches.log], error };
};

// A student's record with everything the two grade triggers compare.
const GRADE = Object.freeze({
  studentId: 'u-ada', firstName: 'Ada', lastName: 'L', classId: 'alg1-p3', classPeriod: 'Period 3', assignedTeacherEmail: 'teacher@example.org', sisStudentId: '104512',
  gradesByAssignment: { a1: { score: 80, total: 100, completed: true, timeSpent: 300, sections: { warmup: { score: 8, total: 10, completed: true }, practice: { score: 40, total: 50, completed: true } } } },
  teacherGradeOverridesByAssignment: { a1: { score: 90, by: 'teacher@example.org' } },
  testCycleGrades: { a2: { score: 70, releasedAtMs: 5 } },
  classroomReleaseSignals: { a2: { atMs: 5 } },
  supportProfile: { reducedWorkload: true },
});
// An assignment with everything the assignment triggers compare: per-student fields still on the shared
// copy, a section closed for a class, and a Test whose feedback the teacher has released.
const ASSIGNMENT = Object.freeze({
  title: 'Lesson 1', assignedClassIds: ['alg1-p3'], assignedClassPeriods: ['Period 3'], status: 'published', activityRole: 'test',
  feedbackReleased: true, feedbackReleasedAt: '2026-12-01T15:00:00.000Z',
  studentOverrides: { 'u-ada': { lateDueAt: '2026-12-12' } }, excusedStudentIds: ['u-bo'], reopenedStudentIds: ['u-cy'],
  dol: { attemptGrantsByStudentId: { 'u-ada': 2 } },
  warmup: { closedByClassId: { 'alg1-p3': { closedAt: '2026-12-01T14:00:00.000Z' } } },
  sectionAccess: { practice: { overridesByClassId: { 'alg1-p3': { state: 'closed', changedAt: '2026-12-01T14:30:00.000Z' } } } },
  questions: [{ id: 'q1', prompt: 'p', answer: '2' }],
});

// Each trigger, the collection it watches, and a change it exists for.
const TRIGGERS = Object.freeze([
  { name: 'syncGradeToClassroom', collection: 'grades', control: [GRADE, { ...GRADE, gradesByAssignment: { a1: { ...GRADE.gradesByAssignment.a1, score: 85 } } }] },
  { name: 'syncSectionGradeToClassroom', collection: 'grades', control: [GRADE, { ...GRADE, gradesByAssignment: { a1: { ...GRADE.gradesByAssignment.a1, score: 85 } } }] },
  { name: 'absorbSharedStudentControls', collection: 'assignments', control: [ASSIGNMENT, { ...ASSIGNMENT, studentOverrides: { 'u-ada': { lateDueAt: '2026-12-15' } } }] },
  { name: 'queueReleasedAssessmentGrades', collection: 'assignments', control: [{ ...ASSIGNMENT, feedbackReleased: false, feedbackReleasedAt: null }, ASSIGNMENT] },
  { name: 'expediteCheckpointsOnSectionClose', collection: 'assignments', control: [ASSIGNMENT, { ...ASSIGNMENT, warmup: { closedByClassId: { 'alg1-p3': { closedAt: '2026-12-02T14:00:00.000Z' } } } }] },
  { name: 'countReleasedResults', collection: 'assignments', control: [{ ...ASSIGNMENT, feedbackReleased: false, feedbackReleasedAt: null }, ASSIGNMENT] },
  { name: 'writeLessonRules', collection: 'assignments', control: [{ ...ASSIGNMENT, assignedClassIds: [] }, ASSIGNMENT] },
]);
const paramsFor = (collection) => (collection === 'grades' ? { studentId: 'u-ada' } : { assignmentId: 'a1' });

test('the triggers that could be woken by a backfill are exactly the ones this test runs', () => {
  const deployed = listDeployableFunctions().functions;
  const firestoreTriggers = deployed.filter((entry) => !['callable', 'schedule', 'https', 'request'].includes(entry.trigger)).map((entry) => entry.name).sort();
  // Every deployed function that is neither called nor scheduled is a document trigger.
  assert.deepEqual(firestoreTriggers, [
    'absorbSharedStudentControls', 'archiveStudentPresenceSession', 'countReleasedResults', 'expediteCheckpointsOnSectionClose', 'queueReleasedAssessmentGrades', 'returnLatePointsForPlan',
    'shadowAssignmentKeys', 'stampCreatedAskTeacherQuestion',
    'syncGradeToClassroom', 'syncSectionGradeToClassroom', 'updateMyMathPathMasteryFromEvidence', 'writeLessonRules',
  ], 'a new document trigger: run it here on a stamp-only write before any backfill of its collection');
  // Eight run on any write (an update included). They are the seven below and the answer-key shadow.
  const onAnyWrite = [...TRIGGERS.map((entry) => entry.name), 'shadowAssignmentKeys'].sort();
  const source = (file) => readFileSync(path.join(repoRoot, 'functions', file), 'utf8');
  const written = ['accountsFunctions.js', 'classroomFunctions.js', 'classroomSectionEntry.js', 'entry.js', 'gradingFunctions.js', 'mathPathFunctions.js', 'platformFunctions.js', 'teachingSettingsFunctions.js']
    .flatMap((file) => [...source(file).matchAll(/(?:exports\.|const )(\w+) = onDocument(Written|Updated)\(/g)].map((match) => match[1])).sort();
  assert.deepEqual(written, onAnyWrite);
  // The other two cannot be woken by an update: one is for a create, one for a delete.
  assert.match(source('mathPathFunctions.js'), /exports\.updateMyMathPathMasteryFromEvidence = onDocumentCreated\(/);
  assert.match(source('platformFunctions.js'), /exports\.archiveStudentPresenceSession = onDocumentDeleted\(/);
  // Nor can the creation stamp (the owner's yes of 2026-12-12, cut to ask-teacher questions on 2026-12-16): it is for a create.
  assert.match(source('platformFunctions.js'), /exports\.stampCreatedAskTeacherQuestion = onDocumentCreated\(/);
  // Nor late points given back when a student's plan is saved: a plan's revision is only ever created.
  assert.match(source('teachingSettingsFunctions.js'), /exports\.returnLatePointsForPlan = onDocumentCreated\(/);
  TRIGGERS.forEach(({ name }) => assert.equal(typeof backend[name]?.run, 'function', `${name} is loaded`));
});

test('control: each trigger is woken by the change it exists for, and reaches the database', async () => {
  for (const { name, collection, control: [before, after] } of TRIGGERS) {
    const result = await wake(name, before, after, paramsFor(collection));
    assert.ok(result.touches > 0, `${name} did not react to its own kind of change: the fixture does not exercise it`);
  }
});

test('a write that only adds the district wakes none of them: no read, no write, no outside call', async () => {
  for (const { name, collection, control: [before, after] } of TRIGGERS) {
    const params = paramsFor(collection);
    // Both ends of the control: a record that has just been changed and one that has not.
    for (const record of [before, after]) {
      const result = await wake(name, record, stamped(record), params);
      assert.deepEqual([result.touches, result.log, result.error?.message ?? null], [0, [], null], `${name}: a stamp was taken for a change`);
    }
    // A record already stamped and saved again unchanged, and a district that changes (which never happens).
    assert.equal((await wake(name, stamped(after), stamped(after), params)).touches, 0, name);
    assert.equal((await wake(name, stamped(after), stamped(after, 'another-district'), params)).touches, 0, name);
    assert.equal((await wake(name, stamped(after), after, params)).touches, 0, `${name}: nor does removing it (a rollback)`);
  }
});

test('the stamp and a real change in one write still do the real change\'s work', async () => {
  // A stamp must not hide a change either: the writers stamp while they write.
  for (const { name, collection, control: [before, after] } of TRIGGERS) {
    const result = await wake(name, before, stamped(after), paramsFor(collection));
    assert.ok(result.touches > 0, name);
  }
});

// THE ANSWER-KEY SHADOW COPY. It does not compare before and after: it checks its copy on every write.
const shadowLib = functionsRequire('./lib/assignmentKeyShadow.js');
const KEYS_PATH = `${ASSIGNMENT_KEYS_COLLECTION}/a1`;
const lesson = () => {
  const text = readFileSync(path.join(repoRoot, 'teacher-import-jsons/algebra1-module2-topic2/L3_Slopes_of_Perpendicular_Lines_and_Horizontal_Vertical_Lines.json'), 'utf8');
  return clone(repairKnownFirestoreNestedArrays(parseAssignmentBlueprintText(text).assignmentV5).value);
};
// A database that holds documents and logs every read and write.
const memoryDb = (initial = {}) => {
  const documents = new Map(Object.entries(initial).map(([key, value]) => [key, clone(value)]));
  const log = { reads: [], writes: [], transactions: 0 };
  const read = (args, how) => {
    const refs = args.filter((arg) => arg && arg.path);
    return refs.map((ref) => {
      log.reads.push(`${how}:${ref.path}`);
      const data = documents.get(ref.path);
      return { id: ref.path.split('/').pop(), exists: data !== undefined, data: () => (data === undefined ? undefined : clone(data)) };
    });
  };
  return {
    documents,
    log,
    collection: (name) => ({ doc: (id) => ({ path: `${name}/${id}` }) }),
    getAll: async (...args) => read(args, 'direct'),
    runTransaction: async (update) => {
      log.transactions += 1;
      const pending = [];
      const result = await update({
        getAll: async (...args) => read(args, 'transaction'),
        get: async (ref) => read([ref], 'transaction')[0],
        set: (ref, data) => pending.push(['set', ref.path, data]),
        delete: (ref) => pending.push(['delete', ref.path]),
      });
      pending.forEach(([kind, docPath, data]) => {
        log.writes.push(`${kind}:${docPath}`);
        if (kind === 'set') documents.set(docPath, data); else documents.delete(docPath);
      });
      return result;
    },
  };
};
const onWrite = (memory, after) => shadowLib.shadowAssignmentKeysOnWrite({ db: memory, assignmentId: 'a1', after: snapshot(after), serverTimestamp: () => 'server-time' });

// With stamping off (the undo of R1), and as shipped (on): the copy is a district's record (assignmentKeys), so
// as shipped its own write stamps it, once, when it is made. Either way a stamp of the assignment changes nothing in it.
// The copy is called here directly, outside the trigger that wraps it (which gives it the record's district), so
// claimRequired (on as shipped since release R5) is stood in as off: outside any request there is no district.
const shadowStampCases = [['stamping off', { stampNewWrites: false, claimRequired: false }], ['stamping on, as shipped', { claimRequired: false }]];

async function shadowCopyOnAStamp(mode) {
  const assignment = lesson();
  const memory = memoryDb({ 'assignments/a1': assignment });
  // The copy is made by the assignment's first write.
  assert.equal((await onWrite(memory, assignment)).outcome, shadowLib.SHADOW_OUTCOME.CREATED);
  assert.deepEqual(memory.log.writes, [`set:${KEYS_PATH}`]);
  const copy = clone(memory.documents.get(KEYS_PATH));

  // The backfill's write: the same assignment with its district.
  memory.documents.set('assignments/a1', stamped(assignment));
  memory.log.reads.length = 0;
  memory.log.writes.length = 0;
  memory.log.transactions = 0;
  const result = await onWrite(memory, stamped(assignment));
  assert.equal(result.outcome, shadowLib.SHADOW_OUTCOME.CURRENT);
  assert.deepEqual(memory.log.reads, [`direct:${KEYS_PATH}`], 'one read: its own copy');
  assert.deepEqual([memory.log.writes, memory.log.transactions], [[], 0], 'no write and no transaction');
  assert.deepEqual(memory.documents.get(KEYS_PATH), copy, 'the copy is untouched');
  // The copy never holds the district of the assignment it was split from: it is keyed by the assignment.
  // With stamping off it holds none; as shipped, only the stamp of its own first write.
  if (mode === 'stamping off') assert.equal(DISTRICT_FIELD in copy, false);
  else assert.equal(copy[DISTRICT_FIELD], DISTRICT);

  // Control: an edit to the content is stored again.
  const edited = clone(stamped(assignment));
  const field = edited.sections.flatMap((section) => section.questions).flatMap((question) => question.answerFields || []).find((entry) => typeof entry.answer === 'string');
  field.answer = 'an edited answer';
  memory.documents.set('assignments/a1', edited);
  assert.equal((await onWrite(memory, edited)).outcome, shadowLib.SHADOW_OUTCOME.UPDATED);
  assert.deepEqual(memory.log.writes, [`set:${KEYS_PATH}`]);

  // The shipped trigger is this function and nothing more: it reads no other document on its way.
  const stampOnly = await wake('shadowAssignmentKeys', assignment, stamped(assignment), { assignmentId: 'a1' });
  assert.deepEqual(stampOnly.log, ['collection(assignmentKeys)'], 'its first and only reach is for its own copy');
  assert.equal(stampOnly.error, null, 'a failure of the shadow copy never fails the write that woke it');
}

for (const [mode, switches] of shadowStampCases) {
  test(`the answer-key shadow copy, ${mode}: a stamp costs one read of its copy and writes nothing`, async () => {
    const restore = standInOver(switches);
    try {
      await shadowCopyOnAStamp(mode);
    } finally {
      restore();
    }
  });
}
