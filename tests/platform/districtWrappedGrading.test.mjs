// functions/gradingFunctions.js UNDER THE REQUEST WRAPPER behaves exactly as
// before (functions/lib/districtRequest.js; the lead's standard: run wrapped
// and as it was, on the same inputs, for nine callers and the student of the
// class, tests/platform/helpers/wrappedFunctionsProof.mjs). Forty-two
// callables, the section-close trigger, and the two scheduled jobs
// (finalizeStudentResponseCheckpoints, publishTeamsSyncTargetsOnSchedule).
//
// THE STATE. District A's world from the callable-isolation suite
// (tests/integration/callableIsolation/callableIsolationWorld.mjs): a class,
// its student with a held Warm-Up Recovery and a Late Pass, assignments, a
// TEAMS section and copy. It is mapped onto this proof's callers: district A's
// teacher is the proof's teacher, and its district is the current one. Each
// callable is given the input the isolation suite drives it with
// (callableIsolationCases.mjs). What a callable needs made first (an answer
// ingested, a TEAMS target published, a transfer saved) is made by the
// platform's own callable, as there.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { AS_SHIPPED_DIFFERENCES, CALLERS, CURRENT, RAN, TEACHER, UNKNOWN, WROTE, asShippedSummaryOf, besideClaimRequired, callerRequest, compareCase, isUnknownDistrictCase, proveIdentical, standInR2SwitchesOff, stateAfter, studentAccount, tableOf, uidOf, unknownDistrictCasesNotRefused, expectFromRecordsFindings, expectClaimRequiredFindings, OWN_SETTINGS_RUNS } from './helpers/wrappedFunctionsProof.mjs';
import { buildWorkspaceDraftPatch, mergeWorkspaceDraftDocument } from '../../functions/shared/workspaceDraftSchema.mjs';
import { buildQuestionDraftKey } from '../../src/questionDraftStorage.js';
import { recordAssignmentActivity } from '../../src/assignmentLifecycle.js';
import { buildStudentRecoverySummary } from '../../src/platform/recovery/studentRecoveryModel.js';
import { A, isolationWorld } from '../integration/callableIsolation/callableIsolationWorld.mjs';
import { CALLABLES } from '../integration/callableIsolation/callableIsolationCases.mjs';

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const GRADING = { file: 'gradingFunctions.js', nowMs: NOW, fresh: true, firstDraw: (db) => db.dump().length * 1000 };
const ADA = studentAccount(A.student);
const STUDENTS = {
  'student of the class': ADA,
  'student of the class, unknown district': studentAccount(A.student, { [DISTRICT_FIELD]: UNKNOWN }),
};

/** District A's world, its teacher made this proof's teacher and its district the current one. */
const asThisDistrict = (value) => {
  if (typeof value === 'string') {
    if (value === A.teacherEmail) return TEACHER;
    if (value === A.teacherUid) return uidOf('teacher');
    return value === 'district-a' ? CURRENT : value;
  }
  if (Array.isArray(value)) return value.map(asThisDistrict);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [asThisDistrict(key), asThisDistrict(entry)]));
  }
  return value;
};
const BASE = Object.freeze(Object.fromEntries(isolationWorld({ nowMs: NOW })
  .filter(([path]) => !path.includes('iso-b'))
  .map(([path, data]) => [asThisDistrict(path), asThisDistrict(data)])));


/** The state a callable starts from: the world, after what the isolation suite prepares for it, made by the platform. */
const prepared = async (name) => {
  const entry = CALLABLES[name];
  let seed = BASE;
  if (entry?.prepare) {
    const call = (as) => async (callable, data) => {
      const ran = await stateAfter(GRADING, callable, { data, auth: as }, seed);
      assert.ok(ran.outcome.answered, `${callable} answered while preparing ${name}: ${JSON.stringify(ran.outcome.failed)}`);
      seed = ran.seed;
      return ran.outcome.answered;
    };
    await entry.prepare({ A, call: call(CALLERS.teacher), callAsStudent: call(ADA) });
  }
  return seed;
};

/** Each callable's inputs: the one the isolation suite drives it with, and none. */
const inputsOf = (name) => {
  const entry = CALLABLES[name];
  if (entry?.kind === 'drive') return { 'its own input': entry.data(A), 'no input': {} };
  return null;
};
// The four the isolation suite does not drive with an id of A's (it says why there).
const OWN_INPUTS = {
  getMyTeamsGrades: { 'her grades': {} },
  loadMyExtensionReasons: { 'her extensions': {} },
  reportStudentDeviceQueue: {
    'her device\'s queue': { deviceId: 'device-1', reportGeneration: 1, summary: { pending: 0, retryable: 0, needsReview: 0, oldestCapturedAt: null } },
    'no device': {},
  },
  // (No target published in this world: the item is not there. It is asked for below, after the teacher publishes one.)
  requestMyTeamsSend: { 'an item': { classId: A.class, key: `lesson|${A.class}__${A.assignment}__classwork` }, 'no class': {} },
};

/**
 * The outcomes, pinned: per input, one letter per caller, in the order of the
 * nine (no sign-in, student, student unknown district, teacher, teacher unknown
 * district, teacher this district, another teacher, root administrator, root
 * administrator unknown district), then the student of the class and the same
 * student with an unknown district. A answered, U unauthenticated,
 * P permission-denied, I invalid-argument, F failed-precondition. The same on
 * both sides in every case, every grade, score and released result included
 * (each run's whole database is compared); pinned so a change in either is seen.
 */
const TABLES = {
  ingestStudentSubmissions: { 'its own input': 'U P P P P P P P P A A', 'no input': 'U P P P P P P P P I I' },
  recordClosedPractice: { 'its own input': 'U P P P P P P P P A A', 'no input': 'U P P P P P P P P I I' },
  loadMyReviewWork: { 'its own input': 'U P P P P P P P P A A', 'no input': 'U P P P P P P P P I I' },
  reconcileAssignmentActivityProjection: { 'its own input': 'U P P P P P P P P A A', 'no input': 'U P P P P P P P P I I' },
  advanceSectionRecovery: { 'its own input': 'U P P P P P P P P A P', 'no input': 'U P P P P P P P P I I' },
  resolveHeldSectionRecovery: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I I I I I I P P' },
  inspectStudentResponse: { 'its own input': 'U P P A A A P A A P P', 'no input': 'U P P I I I I I I P P' },
  overrideStudentResponseGrade: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I I I I I I P P' },
  overrideStudentAssignmentGrade: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I I I I I I P P' },
  applyStudentAttendanceExtension: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I I I I I I P P' },
  loadStudentCaseEvidence: { 'its own input': 'U P P A A A P A A P P', 'no input': 'U P P I I I I I I P P' },
  resolveStudentPersistenceHold: { 'its own input': 'U P P A P A P A P P P', 'no input': 'I I I I I I I I I I I' },
  sweepStudentResponseCheckpoints: { 'its own input': 'U P P A A A P A A P P', 'no input': 'I I I I I I I I I I I' },
  getStudentPersistenceRecoveryReport: { 'its own input': 'U P P A A A P A A P P', 'no input': 'I I I I I I I I I I I' },
  applyWorkspaceDraftRecovery: { 'its own input': 'U P P A A A P A A P P', 'no input': 'I I I I I I I I I I I' },
  reviewLateAnswers: { 'its own input': 'U P P A A A P A A P P', 'no input': 'I I I I I I I I I I I' },
  // With CALCULATOR_TECHNIQUES on (SWITCHED_ON below): the class's teacher and the root administrator are answered.
  // With NOTES_PROGRESS on (SWITCHED_ON below): the same.
  getClassNotesProgress: { 'its own input': 'U P P A A A P A A P P', 'no input': 'U I I I I I I I I I I' },
  listClassTechniqueStages: { 'its own input': 'U P P A A A P A A P P', 'no input': 'U I I I I I I I I I I' },
  listGradeTransferState: { 'its own input': 'U P P A A A P A A P P', 'no input': 'U P P A A A A A A P P' },
  persistGradeTransferSnapshot: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I I I I I I P P' },
  confirmGradeTransferUploaded: { 'its own input': 'U P P A A A P A A P P', 'no input': 'U P P I I I I I I P P' },
  setTeamsSyncSections: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  publishTeamsSyncTargets: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  getTeamsSyncMirror: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  getTeamsSyncState: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  teamsSyncStep: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  setTeamsSyncSelection: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  setTeamsSyncRoute: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  setTeamsSyncCategory: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  setTeamsSyncRemoval: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  setTeamsSyncMatches: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  setTeamsSyncMakeupRule: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  setTeamsSyncMakeup: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  setTeamsSyncPracticePass: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  setTeamsLongGameNotices: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  postTeamsReportCards: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  getClassTeamsOutlook: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  getStudentTeamsGrades: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I P I I I P P P' },
  familyOutreach: { 'its own input': 'U P P A P A P P P P P', 'no input': 'U P P I I I I I I P P' },
  reviewRetroactiveAccommodation: { 'its own input': 'U P P A P A P A P P P', 'no input': 'U P P I I I I I I P P' },
  requestMyTeamsSend: { 'an item': 'U P P P P P P P P F P', 'no class': 'U P P P P P P P P F P' },
  getMyTeamsGrades: { 'her grades': 'U P P P P P P P P A P' },
  loadMyExtensionReasons: { 'her extensions': 'U P P P P P P P P A A' },
  reportStudentDeviceQueue: { 'her device\'s queue': 'U P P P P P P P P A P', 'no device': 'U P P P P P P P P I I' },
};

const GRADING_CALLABLES = Object.keys(CALLABLES).filter((name) => CALLABLES[name].module === 'gradingFunctions.js');

// listClassTechniqueStages refuses everyone while CALCULATOR_TECHNIQUES is off,
// as shipped (functions/shared/learningDesignSwitches.mjs). Its table is proved
// with the switch on, around its own calls only, so the proof covers what it
// does for each caller; the test after this one proves it as shipped.
const SWITCHED_ON = Object.freeze({ getClassNotesProgress: '__NOTES_PROGRESS__', listClassTechniqueStages: '__CALCULATOR_TECHNIQUES__' });
const withSwitchOn = async (name, run) => {
  const flag = SWITCHED_ON[name];
  if (!flag) return run();
  globalThis[flag] = true;
  try { return await run(); } finally { delete globalThis[flag]; }
};

// RELEASE R5 (claimRequired on): the cases of this file that break the rule in wrappedFunctionsProof.mjs. A teacher
// whose sign-in carries no district label and whose staff record names none is served while one district is known;
// the writers' test below also runs their two writes beside a second district.
// With the database down the wrapper's read of which districts' records are active (claimRequired on) fails too and
// is logged, one more line; each job's own failure is the same.
expectClaimRequiredFindings({
  'finalizeStudentResponseCheckpoints, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'publishTeamsSyncTargetsOnSchedule, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  // A student whose label names a district the platform does not have, sending their work: as release R2 shipped
  // the call is answered, each submission "retryable" with the district's refusal as its reason; with claimRequired
  // on the whole call is refused first, in the same words (R5-PRE2, tests/platform/
  // callerWithoutDistrictWritesNothing.test.mjs). Nothing is written either way; what differs is the answer's shape.
  'ingestStudentSubmissions its own input, student of the class, unknown district': 'This account is not assigned to a district. Wrote nothing. Differs: answer, log, requests, touches.',
});

// RELEASE R7 (knownDistrictsFromRecords on): the cases of this file that break the rule in wrappedFunctionsProof.mjs.
// Each is a scheduled job with THE DATABASE DOWN. Since R7 a job told no list reads its districts from the
// district records first: that read fails, so the run fails there ("the list of districts could not be read;
// nothing was done", logged) before any pass. The job fails with the same error as before, and writes nothing,
// as before; what differs is where it stopped, so what it logged and which reads it reached.
expectFromRecordsFindings({
  'finalizeStudentResponseCheckpoints, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'publishTeamsSyncTargetsOnSchedule, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
});

test('gradingFunctions: the forty-four callables, wrapped, behave exactly as before', async () => {
  assert.equal(GRADING_CALLABLES.length, 44);
  const tables = {};
  for (const name of GRADING_CALLABLES) {
    const inputs = inputsOf(name) ?? OWN_INPUTS[name];
    assert.ok(inputs, `${name} has inputs`);
    // eslint-disable-next-line no-await-in-loop
    const seed = await prepared(name);
    // eslint-disable-next-line no-await-in-loop
    tables[name] = tableOf(inputs, await withSwitchOn(name, () => proveIdentical(GRADING, name, inputs, () => documentDb(seed), { extraCallers: STUDENTS })), STUDENTS);
  }
  if (process.env.PRINT_TABLES) console.log(JSON.stringify(tables));
  assert.equal(Object.keys(tables).length, 44);
  assert.deepEqual(tables, TABLES);
  // Every callable but requestMyTeamsSend answered its own caller here (that one is driven below).
  GRADING_CALLABLES.filter((name) => name !== 'requestMyTeamsSend')
    .forEach((name) => assert.ok(Object.values(tables[name]).some((row) => row.includes('A')), `${name} answered some caller`));
});

for (const [name, flag] of Object.entries(SWITCHED_ON)) test(`${name}, as shipped (switch off): wrapped as before, and it answers no caller`, async () => {
  assert.notEqual(globalThis[flag], true);
  const seed = await prepared(name);
  const table = tableOf(inputsOf(name), await proveIdentical(GRADING, name, inputsOf(name), () => documentDb(seed), { extraCallers: STUDENTS }), STUDENTS);
  assert.deepEqual(table, { 'its own input': 'U F F F F F F F F F F', 'no input': 'U I I I I I I I I I I' });
});

// A response checkpoint, as the student's browser stores it while she works
// (the server only finalizes them): her Warm-Up answer to w1, active.
const CHECKPOINT = `studentResponseCheckpoints/${A.student}__${A.assignment}__w1`;
const checkpoint = (candidateFinalizeAtMs) => ({
  schemaVersion: 2, documentId: `${A.student}__${A.assignment}__w1`, studentId: A.student, assignmentId: A.assignment, classId: A.class,
  questionIndex: 0, questionId: 'w1', variantIndex: 0, activityRole: 'warmup', revision: 1,
  response: { kind: 'scalar', type: 'literal', value: '3/4', fields: [] }, isComplete: true, previousTotalAttempts: 0,
  candidateFinalizeAt: new Date(candidateFinalizeAtMs), serverAcknowledgedAt: new Date(NOW - 60_000), status: 'active', secure: false,
});
const snapshot = (data) => ({ exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)) });

// Whose request the trigger's handler is entered as: the real wrapper,
// observed at the moment it hands over (a stamp-only write touches nothing after).
const recordEntered = [];
const GRADING_OBSERVED = {
  ...GRADING,
  load: {
    standIns: {
      './lib/districtRequest': (real) => ({
        ...real,
        withRecordDistrict: (name, handler) => real.withRecordDistrict(name, function observed(...args) {
          recordEntered.push(real.currentDistrictRequest());
          return handler.apply(this, args);
        }),
      }),
    },
  },
};

test('gradingFunctions: the section-close trigger, wrapped, behaves exactly as before; a backfill stamp runs as the district in after and changes nothing', async () => {
  const name = 'expediteCheckpointsOnSectionClose';
  const assignment = BASE[`assignments/${A.assignment}`];
  // The teacher closes the class's Warm-Up (the browser writes the close onto the assignment).
  const closed = { ...assignment, warmup: { ...(assignment.warmup || {}), closedByClassId: { [A.class]: { closedAt: new Date(NOW - 30_000).toISOString() } } } };
  const stamped = (record, district) => ({ ...record, [DISTRICT_FIELD]: district });
  const written = (before, after) => ({ params: { assignmentId: A.assignment }, data: { before: snapshot(before), after: snapshot(after) } });
  const withCheckpoint = (record) => () => documentDb({ ...BASE, [`assignments/${A.assignment}`]: record, [CHECKPOINT]: checkpoint(NOW + 3_600_000) });
  const cases = [
    ['the Warm-Up closed, an answer outstanding', written(assignment, closed), withCheckpoint(closed), CURRENT],
    ['nothing closed', written(assignment, { ...assignment, title: 'Renamed' }), withCheckpoint(assignment), CURRENT],
    ['the backfill stamps it (another district)', written(closed, stamped(closed, 'north-district')), withCheckpoint(stamped(closed, 'north-district')), 'north-district'],
    ['the backfill stamps it (this district)', written(closed, stamped(closed, CURRENT)), withCheckpoint(stamped(closed, CURRENT)), CURRENT],
    ['stamped again, this district to another', written(stamped(closed, CURRENT), stamped(closed, 'north-district')), withCheckpoint(stamped(closed, 'north-district')), 'north-district'],
    ['the assignment deleted (another district)', written(stamped(closed, 'north-district'), undefined), withCheckpoint(closed), 'north-district'],
  ];
  const outcomes = [];
  for (const [label, event, setup, district] of cases) {
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(GRADING, name, event, setup, { district, name, unknownDistrict: false }, `${name}, ${label}`);
    recordEntered.length = 0;
    // eslint-disable-next-line no-await-in-loop
    const observed = await compareCase(GRADING_OBSERVED, name, event, setup, { district, name, unknownDistrict: false }, `${name}, ${label} (observed)`);
    assert.deepEqual(observed.after, ran.after, label);
    outcomes.push([label, recordEntered[0]?.district ?? null, ran.wrote ? 'changed' : 'nothing changed', ran.logged.length]);
  }
  // A Warm-Up closed with an answer outstanding moves that answer's finalize
  // time to now (and logs it); a stamp-only write, as the backfill makes, runs
  // as the district it stamps (the record after, else before) and changes nothing.
  // [case, the district it ran as, the database, log lines]
  assert.deepEqual(outcomes, [
    ['the Warm-Up closed, an answer outstanding', CURRENT, 'changed', 1],
    ['nothing closed', CURRENT, 'nothing changed', 0],
    ['the backfill stamps it (another district)', 'north-district', 'nothing changed', 0],
    ['the backfill stamps it (this district)', CURRENT, 'nothing changed', 0],
    ['stamped again, this district to another', 'north-district', 'nothing changed', 0],
    ['the assignment deleted (another district)', 'north-district', 'nothing changed', 0],
  ]);
});

test('gradingFunctions: the two scheduled jobs, wrapped, behave exactly as before', async () => {
  const outcomes = [];
  const job = async (name, label, nowMs, setup) => {
    const ran = await compareCase({ ...GRADING, nowMs }, name, { scheduleTime: new Date(nowMs).toISOString() }, setup, { district: CURRENT, name, unknownDistrict: false }, `${name}, ${label}`);
    outcomes.push([name, label, ran.outcome.failed ? (ran.outcome.failed.theSharedFailure ? 'the database\'s own error' : `failed: ${ran.outcome.failed.message}`) : 'done', ran.wrote ? 'wrote' : 'wrote nothing']);
    return ran;
  };
  await job('finalizeStudentResponseCheckpoints', 'an answer due', NOW, () => documentDb({ ...BASE, [CHECKPOINT]: checkpoint(NOW - 60_000) }));
  await job('finalizeStudentResponseCheckpoints', 'nothing due', NOW, () => documentDb({ ...BASE, [CHECKPOINT]: checkpoint(NOW + 3_600_000) }));
  await job('finalizeStudentResponseCheckpoints', 'the database down', NOW, () => documentDb({}, { failing: true }));
  await job('publishTeamsSyncTargetsOnSchedule', 'the class\'s TEAMS targets', NOW, () => documentDb(BASE));
  await job('publishTeamsSyncTargetsOnSchedule', 'no class linked', NOW, () => documentDb({}));
  await job('publishTeamsSyncTargetsOnSchedule', 'the database down', NOW, () => documentDb({}, { failing: true }));
  // Both run as the current district (one district: the wrapper catches and
  // logs nothing; the database's own error reaches the platform, as before).
  assert.deepEqual(outcomes, [
    ['finalizeStudentResponseCheckpoints', 'an answer due', 'done', 'wrote'],
    ['finalizeStudentResponseCheckpoints', 'nothing due', 'done', 'wrote nothing'],
    ['finalizeStudentResponseCheckpoints', 'the database down', 'the database\'s own error', 'wrote nothing'],
    ['publishTeamsSyncTargetsOnSchedule', 'the class\'s TEAMS targets', 'done', 'wrote'],
    ['publishTeamsSyncTargetsOnSchedule', 'no class linked', 'done', 'wrote nothing'],
    ['publishTeamsSyncTargetsOnSchedule', 'the database down', 'the database\'s own error', 'wrote nothing'],
  ]);
});

// EVERY WRITER DRIVEN TO A WRITE (the lead, 2026-12-10). The cases above
// leave eight writers short of their write: each is driven to it here, from a
// state the platform made (its own callables, and what the browser itself
// writes, by the browser's own code), wrapped and as it was.
const asked = (data, auth) => ({ data, auth, rawRequest: { headers: {} } });
const step = async (spec, name, data, auth, seed) => {
  const ran = await stateAfter(spec, name, asked(data, auth), seed);
  assert.ok(ran.outcome.answered, `${name} answered: ${JSON.stringify(ran.outcome.failed)}`);
  return { answered: ran.outcome.answered, seed: ran.seed };
};
const drive = (spec, name, data, auth, seed, label) => compareCase(spec, name, asked(data, auth), () => documentDb(seed), callerRequest(name, auth), `${name}, ${label}`);
const TEAMS_TARGET = {
  key: `${A.class}__${A.assignment}__classwork`, name: 'District A Fractions', category: 'Daily', dueDate: '2026-12-02', closed: true,
  rows: [{ studentId: A.student, sisStudentId: '1234567', grade: 80 }],
};
const TEACHER_OF_RECORD = CALLERS.teacher;
// The Wednesday before, when the classwork lesson (due Wednesday) was still open.
const WEDNESDAY = NOW - 3 * 86_400_000;

test('gradingFunctions: every writer reaches its write, wrapped, exactly as before', async () => {
  const outcomes = [];
  const record = (name, label, ran, summary) => {
    outcomes.push([name, label, summary(ran.outcome.answered ?? null), ran.wrote ? 'wrote' : 'wrote nothing']);
  };

  // The teacher saves how she signs her family messages.
  record('familyOutreach', 'the teacher saves her settings',
    await drive(GRADING, 'familyOutreach', { action: 'saveSettings', settings: { signName: 'Ms. Alpha', tutoring: 'Tuesdays at 3' } }, TEACHER_OF_RECORD, BASE, 'saveSettings'),
    (answer) => answer?.signName);

  // RELEASE R5 for this teacher, whose sign-in and staff record name no district: while one district is known the
  // write is as with claimRequired off; once a second is known the callable is refused whole and writes nothing. (Until
  // the second settings release it answered, with each item refused inside it: now it first reads a shared settings
  // document, the request's district's own copy, which a request with no district has not.)
  const teacherUnderClaimRequired = async (name, data, seed) => {
    const { oneKnown, secondKnown } = await besideClaimRequired(GRADING, name, asked(data, TEACHER_OF_RECORD), seed);
    assert.deepEqual([oneKnown.finding, Boolean(oneKnown.on.outcome.answered), oneKnown.on.wrote], [null, true, true], `${name}, one district known`);
    assert.equal(secondKnown.finding, 'This account is not assigned to a district. Wrote nothing. Differs: answer, database, log, requests, touches.', `${name}, a second district known`);
  };

  // The teacher sweeps the class's answers: Ada's Warm-Up answer, due a minute ago.
  record('sweepStudentResponseCheckpoints', 'an answer due',
    await drive(GRADING, 'sweepStudentResponseCheckpoints', { assignmentId: A.assignment, classId: A.class }, TEACHER_OF_RECORD, { ...BASE, [CHECKPOINT]: checkpoint(NOW - 60_000) }, 'an answer due'),
    (answer) => JSON.stringify(answer?.outcomes));
  await teacherUnderClaimRequired('sweepStudentResponseCheckpoints', { assignmentId: A.assignment, classId: A.class }, { ...BASE, [CHECKPOINT]: checkpoint(NOW - 60_000) });

  // The extension's sync step, for real (not a dry run), after the teacher publishes the class's target.
  const published = await step(GRADING, 'publishTeamsSyncTargets', { classId: A.class, targets: [TEAMS_TARGET] }, TEACHER_OF_RECORD, BASE);
  record('teamsSyncStep', 'a step, not a dry run',
    await drive(GRADING, 'teamsSyncStep', { classId: A.class, dryRun: false, readbacks: {}, runnerId: 'runner-1' }, TEACHER_OF_RECORD, published.seed, 'a step'),
    (answer) => answer?.status);

  // Ada asks for her grade to be sent: the teacher has reviewed the matches, so the lesson is an item she may ask for.
  const reviewed = await step(GRADING, 'setTeamsSyncMatches', { classId: A.class, matches: [] }, TEACHER_OF_RECORD, published.seed);
  record('requestMyTeamsSend', 'Ada asks for her lesson grade',
    await drive(GRADING, 'requestMyTeamsSend', { classId: A.class, key: `lesson|${TEAMS_TARGET.key}` }, ADA, reviewed.seed, 'her lesson'),
    (answer) => answer?.item?.sendRequest?.status);

  // The teacher approves the 504 plan's correction she previewed.
  const correction = {
    studentId: A.student, input: { percent: 20, effectiveDate: '2026-01-01', fromDate: '2026-01-01', toDate: '2026-12-31', sourceDescriptor: '504 plan', appliesTo: ['classwork'] },
  };
  const previewed = await step(GRADING, 'reviewRetroactiveAccommodation', { ...correction, action: 'preview', assignmentIds: [A.lateAssignment] }, TEACHER_OF_RECORD, BASE);
  record('reviewRetroactiveAccommodation', 'the teacher approves the previewed row',
    await drive(GRADING, 'reviewRetroactiveAccommodation', {
      ...correction, action: 'approve', assignmentId: A.lateAssignment, requestId: 'approve-1',
      previewToken: previewed.answered.rows[0].previewToken, confirmAuthority: true, confirmSelected: true,
    }, TEACHER_OF_RECORD, previewed.seed, 'approve'),
    (answer) => answer?.status);

  // Ada answered the classwork on Wednesday and worked eleven minutes (her
  // browser records the time, by its own code); her classwork grade is reconciled.
  const answered = await step({ ...GRADING, nowMs: WEDNESDAY }, 'ingestStudentSubmissions', { submissions: [{
    kind: 'ordinarySubmission', actionId: 'grading-proof-c1', assignmentId: A.lateAssignment, questionIndex: 0, questionId: 'c1', activityRole: 'classwork',
    variantIndex: 0, previousTotalAttempts: 0, capturedAt: WEDNESDAY - 1000, response: { kind: 'scalar', type: 'literal', value: '3/4' },
  }] }, ADA, BASE);
  const grade = answered.seed[`grades/${A.student}`];
  const activity = recordAssignmentActivity({
    activity: grade.assignmentActivity?.[A.lateAssignment], assignment: answered.seed[`assignments/${A.lateAssignment}`], seconds: 660, nowValue: WEDNESDAY, studentId: A.student,
  });
  const worked = { ...answered.seed, [`grades/${A.student}`]: { ...grade, assignmentActivity: { ...grade.assignmentActivity, [A.lateAssignment]: activity } } };
  record('reconcileAssignmentActivityProjection', 'her classwork complete',
    await drive({ ...GRADING, nowMs: WEDNESDAY }, 'reconcileAssignmentActivityProjection', { assignmentId: A.lateAssignment }, ADA, worked, 'complete'),
    (answer) => answer?.classworkGrade?.score);

  // Ada's answer saved on the server on Wednesday (her browser's own draft
  // document) and never submitted: the teacher previews, then recovers it.
  const draftKey = `${buildQuestionDraftKey({ studentId: A.student, assignmentId: A.lateAssignment, questionIndex: 0 })}:literal`;
  const draft = {
    ...mergeWorkspaceDraftDocument({ patch: buildWorkspaceDraftPatch({
      studentId: A.student, assignmentId: A.lateAssignment, classId: A.class,
      entries: [{ key: draftKey, value: '3/4', savedAt: WEDNESDAY, savedAtIsEdit: true, questionIndex: 0, variantIndex: 0 }],
    }) }),
    updatedAt: new Date(WEDNESDAY),
  };
  const drafted = { ...BASE, [`studentWorkspaceDrafts/${A.student}__${A.lateAssignment}`]: draft };
  const draftPreview = await step(GRADING, 'applyWorkspaceDraftRecovery', { assignmentId: A.lateAssignment, classId: A.class }, TEACHER_OF_RECORD, drafted);
  assert.equal(draftPreview.answered.proposalCount, 1, 'her one answer is proposed');
  record('applyWorkspaceDraftRecovery', 'the teacher recovers the previewed answer',
    await drive(GRADING, 'applyWorkspaceDraftRecovery', {
      assignmentId: A.lateAssignment, classId: A.class, commit: true, previewTokens: draftPreview.answered.proposals.map((proposal) => proposal.previewToken),
    }, TEACHER_OF_RECORD, draftPreview.seed, 'commit'),
    (answer) => answer?.committed);
  await teacherUnderClaimRequired('applyWorkspaceDraftRecovery', {
    assignmentId: A.lateAssignment, classId: A.class, commit: true, previewTokens: draftPreview.answered.proposals.map((proposal) => proposal.previewToken),
  }, draftPreview.seed);

  // Ada's answer from Wednesday reaches the server today, after the close: it
  // is kept for the teacher, who counts it.
  const arrived = await step(GRADING, 'ingestStudentSubmissions', { submissions: [{
    kind: 'ordinarySubmission', actionId: 'grading-proof-late', assignmentId: A.lateAssignment, questionIndex: 0, questionId: 'c1', activityRole: 'classwork',
    variantIndex: 0, previousTotalAttempts: 0, capturedAt: WEDNESDAY - 1000, response: { kind: 'scalar', type: 'literal', value: '3/4' },
  }] }, ADA, BASE);
  assert.equal(arrived.answered.receipts[0].disposition, 'held-for-teacher');
  record('reviewLateAnswers', 'the teacher counts the late answer',
    await drive(GRADING, 'reviewLateAnswers', { action: 'decide', classIds: [A.class], receiptIds: [arrived.answered.receipts[0].receiptId], count: true }, TEACHER_OF_RECORD, arrived.seed, 'count'),
    (answer) => answer?.results?.[0]?.disposition);

  // Ada practises for her Warm-Up Recovery: the teacher upgraded the lesson's
  // Recovery content (authoringFunctions.js) and taught its Warm-Up yesterday;
  // her browser deals the next Practice item, by its own code, and she gives it up.
  const AUTHORING = { file: 'authoringFunctions.js', nowMs: NOW, fresh: true };
  const upgradePreview = await step(AUTHORING, 'previewRecoveryContentUpgrade', { assignmentId: A.recoveryLesson }, TEACHER_OF_RECORD, BASE);
  const upgraded = await step(AUTHORING, 'commitRecoveryContentUpgrade', { assignmentId: A.recoveryLesson, expectedPlanHash: upgradePreview.answered.planHash }, TEACHER_OF_RECORD, upgradePreview.seed);
  const upgradedLesson = upgraded.seed[`assignments/${A.recoveryLesson}`];
  const lesson = { ...upgradedLesson, dueAt: new Date(NOW + 7 * 86_400_000).toISOString(), warmup: { ...(upgradedLesson.warmup || {}), instructionDatesByClassId: { [A.class]: '2026-12-03' } } };
  const taught = { ...upgraded.seed, [`assignments/${A.recoveryLesson}`]: lesson };
  const herGrade = taught[`grades/${A.student}`];
  const summary = buildStudentRecoverySummary({
    assignment: { ...lesson, id: A.recoveryLesson }, tracker: herGrade.gradesByAssignment?.[A.recoveryLesson] || {}, recoveryForAssignment: null,
    studentId: A.student, classId: A.class, classPeriod: '1', schedule: null, studentProfile: herGrade.profile, nowValue: NOW,
  });
  const item = summary.find((entry) => entry.section === 'warmup')?.nextPracticeItem;
  assert.ok(item, 'her browser deals a Practice item');
  record('advanceSectionRecovery', 'Ada gives up a Practice item',
    await drive(GRADING, 'advanceSectionRecovery', {
      assignmentId: A.recoveryLesson, section: 'warmup', action: 'practice', payload: { pin: item.pin, practiceIndex: item.practiceIndex, forfeit: true },
    }, ADA, taught, 'practice'),
    (answer) => answer?.record?.status);

  // [callable, case, what it answered, the database]
  assert.deepEqual(outcomes, [
    ['familyOutreach', 'the teacher saves her settings', 'Ms. Alpha', 'wrote'],
    ['sweepStudentResponseCheckpoints', 'an answer due', '{"held":1}', 'wrote'],
    ['teamsSyncStep', 'a step, not a dry run', 'done', 'wrote'],
    ['requestMyTeamsSend', 'Ada asks for her lesson grade', 'requested', 'wrote'],
    ['reviewRetroactiveAccommodation', 'the teacher approves the previewed row', 'applied', 'wrote'],
    ['reconcileAssignmentActivityProjection', 'her classwork complete', 100, 'wrote'],
    ['applyWorkspaceDraftRecovery', 'the teacher recovers the previewed answer', true, 'wrote'],
    ['reviewLateAnswers', 'the teacher counts the late answer', 'accepted', 'wrote'],
    ['advanceSectionRecovery', 'Ada gives up a Practice item', 'practicing', 'wrote'],
  ]);
});

test('gradingFunctions: which functions reached a write in this proof, and why the others do not write', () => {
  // Reads by design: their success path is an answer, which their tables show
  // (a student's response and case evidence; the persistence recovery report;
  // the grade transfers listed; TEAMS: the class's sync state and mirror, its
  // outlook, a student's grades as the teacher views them, and the student's
  // own; the student's own extensions).
  const READS = [
    'getClassNotesProgress', 'getClassTeamsOutlook', 'getMyTeamsGrades', 'getStudentPersistenceRecoveryReport', 'getStudentTeamsGrades', 'getTeamsSyncMirror',
    'getTeamsSyncState', 'inspectStudentResponse', 'listClassTechniqueStages', 'listGradeTransferState', 'loadMyExtensionReasons', 'loadStudentCaseEvidence',
  ];
  if (process.env.PRINT_TABLES) console.log(JSON.stringify({ ran: [...RAN].sort(), wrote: [...WROTE].sort() }));
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), [...READS].sort());
  assert.equal(RAN.size, 47);
});

test('gradingFunctions as shipped (R2 on), one district: every case above answers the same for every caller of the district', () => {
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with
  // its wrapped run as before (wrappedFunctionsProof.mjs compareCase). For every caller of the district nothing
  // differs: the same answer, database, log, requests and touches. What differs: a caller whose sign-in names a
  // district the platform does not have is now refused with the district's refusal, writing nothing; and the
  // section-close trigger on a record stamped with a district the platform does not have no longer runs as that
  // district: it is refused and logged.
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    'ingestStudentSubmissions its own input, student of the class, unknown district': ['answer', 'database', 'log', 'requests', 'touches'],
    'recordClosedPractice its own input, student of the class, unknown district': ['answer', 'database', 'touches'],
    'loadMyReviewWork its own input, student of the class, unknown district': ['answer', 'database', 'touches'],
    // It checks the class and the assignment against the caller's district (lib/districtRead.js), so it refuses these two.
    'getClassNotesProgress its own input, teacher, unknown district': ['answer', 'requests', 'touches'],
    'getClassNotesProgress its own input, root administrator, unknown district': ['answer', 'requests', 'touches'],
    'expediteCheckpointsOnSectionClose, the backfill stamps it (another district)': ['log', 'requests'],
    'expediteCheckpointsOnSectionClose, the backfill stamps it (another district) (observed)': ['log', 'requests'],
    'expediteCheckpointsOnSectionClose, stamped again, this district to another': ['log', 'requests'],
    'expediteCheckpointsOnSectionClose, stamped again, this district to another (observed)': ['log', 'requests'],
    'expediteCheckpointsOnSectionClose, the assignment deleted (another district)': ['log', 'requests'],
    'expediteCheckpointsOnSectionClose, the assignment deleted (another district) (observed)': ['log', 'requests'],
  });
  // The student's submission is answered, not refused: its receipt says "retryable", the refusal as its reason,
  // and nothing is written (before, it was accepted and graded).
  assert.deepEqual(Object.keys(unknownDistrictCasesNotRefused()), ['ingestStudentSubmissions its own input, student of the class, unknown district']);
  const ingested = asShippedSummaryOf('ingestStudentSubmissions its own input, student of the class, unknown district');
  assert.deepEqual([ingested.answer, ingested.wrote, ingested.logged], ['answered', false, [['error', 'Could not ingest a student submission']]]);
  const stampedElsewhere = Object.keys(Object.fromEntries(AS_SHIPPED_DIFFERENCES)).filter((where) => !isUnknownDistrictCase(where));
  assert.equal(stampedElsewhere.length, 6);
  stampedElsewhere.forEach((where) => assert.deepEqual(asShippedSummaryOf(where), {
    answer: 'answered',
    wrote: false,
    logged: [['error', 'expediteCheckpointsOnSectionClose: the record names "north-district", which is not a known active district; the trigger did not run.']],
    // The refusal is logged by the wrapper, outside any request: the handler never runs.
    districts: [null],
  }, where));
});

test('gradingFunctions with the district\'s own settings read (the second settings release): every case the same, and a caller whose district is unknown is refused', () => {
  // compareCase holds each case to it (wrappedFunctionsProof.mjs sameWithTheDistrictsOwnSettings); the bell schedule and
  // the rest are stored in this proof's database, so the copies are what is read.
  assert.ok(OWN_SETTINGS_RUNS.withCopies > 900, String(OWN_SETTINGS_RUNS.withCopies));
  assert.deepEqual([...OWN_SETTINGS_RUNS.refused].sort(), ['applyWorkspaceDraftRecovery', 'getStudentPersistenceRecoveryReport', 'sweepStudentResponseCheckpoints']
    .flatMap((name) => ['root administrator', 'teacher'].map((caller) => `${name} its own input, ${caller}, unknown district`)));
});
