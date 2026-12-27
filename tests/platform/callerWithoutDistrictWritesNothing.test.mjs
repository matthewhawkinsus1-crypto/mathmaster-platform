// A CALLER WITH NO DISTRICT IS REFUSED BEFORE ANYTHING IS WRITTEN, ONCE claimRequired IS ON: THE FOUR
// CALLABLES THE SWEEP FOUND BY READING, EACH MEASURED HERE.
//
// The refusal is once a second district is known. While one district is known a caller with no label is that
// district's, and each call is answered as a labelled caller's is.
//
// With claimRequired on, a stamp refuses a caller whose sign-in carries no district label and whose own
// record names none. Three callables wrote first and then did not even say so:
//   ingestStudentSubmissions: the time a student spent on a question was written to their record, and the
//     answer they submitted came back "retryable" (the refusal caught, functions/gradingFunctions.js), so
//     their device kept it and sent it again, for ever.
//   updateTestCycleAudience: the classes were added to the Test, and each student added on their own was
//     reported "A server error stopped this student being added" (the refusal caught,
//     functions/testCycleFunctions.js).
//   combineStudentAccounts, finishing a merge already committed: the retired account's sessions were
//     ended again, its records re-authorised and its answer history copied, and then the refusal came with
//     no line of what was done (finishAccountMerge, functions/accountsFunctions.js).
// Each now asks first (refuseUnissuedDistrict with onlyWhenClaimRequired, functions/lib/districtStamp.js),
// after its own refusals and before its first write.
//
// The fourth, oauthCallback, is measured and left as it is: a Google Classroom callback whose state names
// no district is answered 403 before Google is called, with the single-use state used up, exactly as a
// state naming a district the platform does not have already is (tests/platform/
// districtWrappedOAuthCallback.test.mjs). A state is used up by any callback that reads it; nothing else
// is written, and the teacher starts the connection again.
//
// With claimRequired off nothing is asked, and every call is as before, including the case left as it
// is: a sign-in whose label names a district the platform does not have (no sign-in the platform issues
// is one) is still answered part-way.
//
// Every switch is stood in by name, so this file says the same thing whichever switches are on as shipped.

import { SECOND_DISTRICT_ACTIVE } from './helpers/knownDistricts.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { documentDb, httpFunction, loadFunctionsModule, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, TEACHER, UNKNOWN, modulesOf, stateAfter, studentAccount, uidOf } from './helpers/wrappedFunctionsProof.mjs';
import { A as WORLD, isolationWorld } from '../integration/callableIsolation/callableIsolationWorld.mjs';
import { CERT_ASSIGNMENT_ID as TEST_ID, CERT_CLASS_ID as TEST_CLASS, certAssignment, certFamilies } from '../fixtures/testCycleCertificationFixture.mjs';

Object.assign(process.env, {
  GOOGLE_OAUTH_CLIENT_ID: 'test-client-id',
  GOOGLE_OAUTH_CLIENT_SECRET: 'test-client-secret',
  GOOGLE_OAUTH_REDIRECT_URI: 'https://functions.example.test/oauthCallback',
});

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
// The Wednesday before, when the classwork lesson (due Wednesday) was still open.
const WEDNESDAY = NOW - 3 * 86_400_000;
const NO_DISTRICT = 'permission-denied: This account is not assigned to a district.';

const ALL_OFF = { stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
const EARLIER = { stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, requestDistrictFromAccount: true };
const R1_AND_R2 = { ...EARLIER, claimRequired: false };
const WITH_R5 = { ...EARLIER, claimRequired: true };
const SWITCHES = Object.freeze({ 'every switch off': ALL_OFF, 'R1 and R2 on': R1_AND_R2, 'claimRequired on': WITH_R5 });
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};

/** One call on one database: the answer, the collections whose records differ afterwards, how many writes were made, and what was done to sign-in accounts. */
const call = async (switches, spec, name, { data, auth }, seed) => withSwitches(switches, async () => {
  const before = new Map(documentDb(seed).dump().map(([path, record]) => [path, JSON.stringify(record)]));
  const ran = await runOnce(modulesOf(spec).wrapped, name, { data, auth, rawRequest: { headers: {} } }, {
    makeDb: () => documentDb(seed), dump: (db) => db.dump(), nowMs: spec.nowMs, users: spec.users ?? {}, firstDraw: spec.firstDraw ?? 0,
  });
  const after = new Map(ran.after.map(([path, record]) => [path, JSON.stringify(record)]));
  return {
    answer: ran.outcome.failed ? `${ran.outcome.failed.code}: ${ran.outcome.failed.message}` : 'answered',
    answered: ran.outcome.answered ?? null,
    wrote: [...new Set([...before.keys(), ...after.keys()])].filter((path) => before.get(path) !== after.get(path)).map((path) => path.split('/')[0]).filter((name_, index, all) => all.indexOf(name_) === index).sort(),
    writes: ran.touched.writes,
    accounts: ran.auth.calls.filter(([method]) => !/^(get|list)/.test(method)).map(([method]) => method),
  };
});
const nothingDone = (ran) => assert.deepEqual({ wrote: ran.wrote, writes: ran.writes, accounts: ran.accounts }, { wrote: [], writes: 0, accounts: [] });

// ---------------------------------------------------------------------------------------------------------
// ingestStudentSubmissions: a student's time on a question, and the answer they submit.
// ---------------------------------------------------------------------------------------------------------
const GRADING = { file: 'gradingFunctions.js', nowMs: WEDNESDAY, fresh: true, firstDraw: (db) => db.dump().length * 1000 };
/** District A of the isolation suite's world, its teacher made this proof's teacher and its district the current one. */
const asThisDistrict = (value) => {
  if (typeof value === 'string') {
    if (value === WORLD.teacherEmail) return TEACHER;
    if (value === WORLD.teacherUid) return uidOf('teacher');
    return value === 'district-a' ? CURRENT : value;
  }
  if (Array.isArray(value)) return value.map(asThisDistrict);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [asThisDistrict(key), asThisDistrict(entry)]));
  }
  return value;
};
const withoutDistrict = (record) => Object.fromEntries(Object.entries(record).filter(([field]) => field !== DISTRICT_FIELD));
const CLASSROOM = Object.fromEntries(isolationWorld({ nowMs: NOW })
  .filter(([path]) => !path.includes('iso-b'))
  .map(([path, data]) => [asThisDistrict(path), asThisDistrict(data)]));
// Neither the student's own roster record nor their class names a district: with no label on the sign-in,
// nothing says theirs, whether a student's district is read from their record or from their class (release R2).
const STUDENT_WORK = Object.freeze({
  ...CLASSROOM,
  [`grades/${WORLD.student}`]: withoutDistrict(CLASSROOM[`grades/${WORLD.student}`]),
  [`classes/${WORLD.class}`]: withoutDistrict(CLASSROOM[`classes/${WORLD.class}`]),
});
assert.equal(CLASSROOM[`grades/${WORLD.student}`][DISTRICT_FIELD], CURRENT);
assert.equal(CLASSROOM[`classes/${WORLD.class}`][DISTRICT_FIELD], CURRENT);
const ADA = studentAccount(WORLD.student);
const ADA_LABELLED = studentAccount(WORLD.student, { [DISTRICT_FIELD]: CURRENT });
const ADA_UNKNOWN = studentAccount(WORLD.student, { [DISTRICT_FIELD]: UNKNOWN });
const TIME = { kind: 'questionProgress', actionId: 'time-1', assignmentId: WORLD.lateAssignment, questionIndex: 0, activityRole: 'classwork', capturedAt: WEDNESDAY - 2000, timeSpentSeconds: 42 };
const ANSWER = {
  kind: 'ordinarySubmission', actionId: 'answer-1', assignmentId: WORLD.lateAssignment, questionIndex: 0, questionId: 'c1', activityRole: 'classwork',
  variantIndex: 0, previousTotalAttempts: 0, capturedAt: WEDNESDAY - 1000, response: { kind: 'scalar', type: 'literal', value: '3/4' },
};
// Where release R2 is on the tree, a student with no label is decided from their class before the function is
// reached, and one whose class names no district is refused there, in that release's words, nothing written.
// Without it the function is reached and this change refuses. Either way the student's work is not half-taken.
const CLASS_REFUSAL = createRequire(import.meta.url)('../../functions/lib/districtRequest.js').STUDENT_CLASS_HAS_NO_DISTRICT;
const STUDENT_HAS_NO_DISTRICT = CLASS_REFUSAL ? `permission-denied: ${CLASS_REFUSAL}` : NO_DISTRICT;
const ingest = (switches, auth, submissions = [TIME, ANSWER], beside = {}) => call(switches, GRADING, 'ingestStudentSubmissions', { data: { submissions }, auth }, { ...STUDENT_WORK, ...beside });
const receipts = (ran) => ran.answered.receipts.map((receipt) => `${receipt.actionId}: ${receipt.disposition}${receipt.reason ? ` (${receipt.reason})` : ''}`);
const INGESTED = { receipts: ['time-1: accepted', 'answer-1: accepted'], wrote: ['grades', 'studentSubmissionReceipts'] };
const HALF = { receipts: ['time-1: accepted', 'answer-1: retryable (ingestion-error:This account is not assigned to a district.)'], wrote: ['grades'] };

test('ingestStudentSubmissions: with claimRequired on, a student with no district is refused before their time or their answer is written', async () => {
  const ran = await ingest(WITH_R5, ADA, undefined, SECOND_DISTRICT_ACTIVE);
  assert.equal(ran.answer, STUDENT_HAS_NO_DISTRICT);
  nothingDone(ran);
  // While one district is known, a class naming none is that district's (functions/lib/oneKnownDistrict.js): all of the
  // student's work is taken, never half.
  const one = await ingest(WITH_R5, ADA);
  assert.equal(one.answer, 'answered');
  assert.deepEqual({ receipts: receipts(one), wrote: one.wrote }, INGESTED);
});

// (With R1 and R2 on the student carries the label: release R2 decides a student with none from their class,
// and this student's class names no district.)
test('ingestStudentSubmissions: a student of this district has their work taken, claimRequired on or off; and with every switch off, so has one with no label', async () => {
  for (const [label, switches, auth] of [['every switch off', ALL_OFF, ADA], ['R1 and R2 on, this district\'s label', R1_AND_R2, ADA_LABELLED], ['claimRequired on, this district\'s label', WITH_R5, ADA_LABELLED]]) {
    const ran = await ingest(switches, auth);
    assert.equal(ran.answer, 'answered', label);
    assert.deepEqual({ receipts: receipts(ran), wrote: ran.wrote }, INGESTED, label);
  }
});

test('ingestStudentSubmissions: its own refusals still come first, in their own words, for a student with no district', async () => {
  for (const [label, switches] of Object.entries(SWITCHES)) {
    for (const second of [false, true]) {
      const ran = await ingest(switches, ADA, [], second ? SECOND_DISTRICT_ACTIVE : {});
      const classRefusesFirst = second && CLASS_REFUSAL && switches.requestDistrictFromAccount;
      assert.equal(ran.answer, classRefusesFirst ? STUDENT_HAS_NO_DISTRICT : 'invalid-argument: No submissions were supplied.', `${label}, ${second ? 'two districts' : 'one district'}`);
      nothingDone(ran);
    }
  }
});

test('ingestStudentSubmissions: left as it is with claimRequired off, a label naming a district the platform does not have has its time written and its answer held back', async () => {
  const before = await ingest(R1_AND_R2, ADA_UNKNOWN);
  assert.equal(before.answer, 'answered');
  assert.deepEqual({ receipts: receipts(before), wrote: before.wrote }, HALF, 'as it was before this change');
  const required = await ingest(WITH_R5, ADA_UNKNOWN);
  assert.equal(required.answer, NO_DISTRICT);
  nothingDone(required);
});

// ---------------------------------------------------------------------------------------------------------
// updateTestCycleAudience: a class and a student added to a Test.
// ---------------------------------------------------------------------------------------------------------
const TEST_CYCLE = { file: 'testCycleFunctions.js', nowMs: NOW, fresh: true, firstDraw: (db) => db.dump().length * 1000 };
const classOf = (name, period) => ({ name, period, course: 'algebra1', teacherOfRecord: TEACHER, status: 'active' });
const studentOf = (first, classId) => ({ classId, firstName: first, lastName: 'Lovelace', displayName: `${first} Lovelace`, assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: {} });
// No staff record of the teacher's is in this database: with no label on the sign-in, nothing says their district.
const TEST_BASE = Object.freeze({
  [`classes/${TEST_CLASS}`]: classOf('Period 1', '1'), 'classes/c-other': classOf('Period 2', '2'), 'classes/c-third': classOf('Period 3', '3'),
  'grades/u-ada': studentOf('Ada', TEST_CLASS), 'grades/u-cal': studentOf('Cal', 'c-other'), 'grades/u-dee': studentOf('Dee', 'c-third'),
  [`assignments/${TEST_ID}`]: certAssignment(),
  ...Object.fromEntries(certFamilies().map((family) => [`pathQuestionBank/${family.id}`, family])),
});
let openedTest = null;
/** The Test, opened for its first class by the platform itself, every switch off. */
const opened = async () => {
  if (!openedTest) {
    const ran = await withSwitches(ALL_OFF, () => stateAfter(TEST_CYCLE, 'assignTestCycleSessions', { data: { assignmentId: TEST_ID, classId: TEST_CLASS }, auth: CALLERS.teacher }, TEST_BASE));
    assert.ok(ran.outcome.answered, JSON.stringify(ran.outcome.failed));
    openedTest = ran.seed;
  }
  return openedTest;
};
const ADD = { assignmentId: TEST_ID, addClassIds: ['c-other'], addStudentIds: ['u-dee'] };
const addTo = async (switches, auth, data = ADD, beside = {}) => call(switches, TEST_CYCLE, 'updateTestCycleAudience', { data, auth }, { ...await opened(), ...beside });
const added = (ran) => [...ran.answered.classes, ...ran.answered.students].map((entry) => `${entry.classId ?? entry.studentId}: ${entry.outcome}${entry.outcome === 'failed' ? ` (${entry.detail})` : ''}`);
const ADDED = { added: ['c-other: added', 'u-dee: added'], wrote: ['assignments', 'grades', 'testCycleRecords'] };
const PART = { added: ['c-other: added', 'u-dee: failed (A server error stopped this student being added. Nothing was changed for them; try again.)'], wrote: ['assignments'] };

test('updateTestCycleAudience: with claimRequired on, a teacher with no district is refused before the class or the student is added once a second district is known; while one is known, both are added', async () => {
  const ran = await addTo(WITH_R5, CALLERS.teacher, ADD, SECOND_DISTRICT_ACTIVE);
  assert.equal(ran.answer, NO_DISTRICT);
  nothingDone(ran);
  const one = await addTo(WITH_R5, CALLERS.teacher);
  assert.equal(one.answer, 'answered');
  assert.deepEqual({ added: added(one), wrote: one.wrote }, ADDED);
});

test('updateTestCycleAudience: a teacher of this district adds both, claimRequired on or off; and with it off, so does one with no label', async () => {
  for (const [label, switches, auth] of [['every switch off', ALL_OFF, CALLERS.teacher], ['R1 and R2 on', R1_AND_R2, CALLERS.teacher], ['claimRequired on, this district\'s label', WITH_R5, CALLERS['teacher, this district']]]) {
    const ran = await addTo(switches, auth);
    assert.equal(ran.answer, 'answered', label);
    assert.deepEqual({ added: added(ran), wrote: ran.wrote }, ADDED, label);
  }
});

test('updateTestCycleAudience: its own refusals still come first, in their own words, for a teacher with no district', async () => {
  for (const switches of Object.values(SWITCHES)) {
    const nobody = await addTo(switches, CALLERS.teacher, { assignmentId: TEST_ID });
    assert.equal(nobody.answer, 'invalid-argument: Choose at least one class or student to add.');
    nothingDone(nobody);
    const elsewhere = await addTo(switches, CALLERS.teacher, { ...ADD, sitsWithClassId: 'c-third' });
    assert.equal(elsewhere.answer, 'invalid-argument: Students can only sit the Test with a class that is assigned it.');
    nothingDone(elsewhere);
  }
});

test('updateTestCycleAudience: left as it is with claimRequired off, a label naming a district the platform does not have adds the class and reports the student failed', async () => {
  const before = await addTo(R1_AND_R2, CALLERS['teacher, unknown district']);
  assert.equal(before.answer, 'answered');
  assert.deepEqual({ added: added(before), wrote: before.wrote }, PART, 'as it was before this change');
  const required = await addTo(WITH_R5, CALLERS['teacher, unknown district']);
  assert.equal(required.answer, NO_DISTRICT);
  nothingDone(required);
});

// ---------------------------------------------------------------------------------------------------------
// combineStudentAccounts: finishing a merge already committed.
// ---------------------------------------------------------------------------------------------------------
const KEEP = '1500101';
const RETIRE = '1500102';
const ROOT = CALLERS['root administrator'];
const ROOT_LABELLED = { ...ROOT, token: { ...ROOT.token, [DISTRICT_FIELD]: CURRENT } };
const ROOT_UNKNOWN = CALLERS['root administrator, unknown district'];
assert.equal(ROOT.token[DISTRICT_FIELD], undefined);
const USERS = {
  [`student:${KEEP}`]: { customClaims: { role: 'student', studentId: KEEP } },
  [`student:${RETIRE}`]: {},
  [uidOf('teacher')]: { email: TEACHER },
  [uidOf('root administrator')]: { email: ROOT.token.email },
};
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true, users: USERS };
const TWO_ACCOUNTS = Object.freeze({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1' },
  [`grades/${KEEP}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: KEEP },
  [`grades/${RETIRE}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: KEEP },
  [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true },
  'assignments/a1': { schemaVersion: 5, title: 'Lines', assignedClassIds: ['c1'], sections: [] },
});
const PAIR = { districtId: KEEP, keepStudentId: KEEP, retireStudentId: RETIRE };
let combinedAccounts = null;
/** The two accounts combined by the platform itself, every switch off: the dry run's plan, then the merge with its digest. */
const combined = async () => {
  if (!combinedAccounts) {
    combinedAccounts = await withSwitches(ALL_OFF, async () => {
      const plan = await stateAfter(ACCOUNTS, 'combineStudentAccounts', { data: { ...PAIR, dryRun: true }, auth: ROOT }, TWO_ACCOUNTS);
      const done = await stateAfter(ACCOUNTS, 'combineStudentAccounts', { data: { ...PAIR, dryRun: false, planDigest: plan.outcome.answered.planDigest }, auth: ROOT }, TWO_ACCOUNTS);
      assert.ok(done.outcome.answered, JSON.stringify(done.outcome.failed));
      return done.seed;
    });
  }
  return combinedAccounts;
};
const FINISH = Object.freeze({ ...PAIR, dryRun: false, planDigest: 'the-reviewed-plan' });
const finish = async (switches, auth, data = FINISH, beside = {}) => call(switches, ACCOUNTS, 'combineStudentAccounts', { data, auth }, { ...await combined(), ...beside });
// What finishing again does: the retired account's sessions ended, and the merge's line of what was done written
// again (one write; the line says the same, so the records do not differ).
const FINISHED = { writes: 1, accounts: ['revokeRefreshTokens'] };

test('combineStudentAccounts, finishing a merge already committed: with claimRequired on, an administrator with no district is refused before anything is done again once a second district is known; while one is known, they finish it', async () => {
  const ran = await finish(WITH_R5, ROOT, FINISH, SECOND_DISTRICT_ACTIVE);
  assert.equal(ran.answer, NO_DISTRICT);
  nothingDone(ran);
  const one = await finish(WITH_R5, ROOT);
  assert.equal(one.answer, 'answered');
  assert.equal(one.answered.alreadyCombined, true);
  assert.deepEqual({ writes: one.writes, accounts: one.accounts }, FINISHED);
});

test('combineStudentAccounts, finishing a merge already committed: an administrator of this district finishes it, claimRequired on or off; and with it off, so does one with no label', async () => {
  for (const [label, switches, auth] of [['every switch off', ALL_OFF, ROOT], ['R1 and R2 on', R1_AND_R2, ROOT], ['claimRequired on, this district\'s label', WITH_R5, ROOT_LABELLED]]) {
    const ran = await finish(switches, auth);
    assert.equal(ran.answer, 'answered', label);
    assert.equal(ran.answered.alreadyCombined, true, label);
    assert.deepEqual({ writes: ran.writes, accounts: ran.accounts }, FINISHED, label);
  }
});

test('combineStudentAccounts: the dry run of a merge already committed is answered as before, and its own refusals still come first, for an administrator with no district', async () => {
  for (const switches of Object.values(SWITCHES)) {
    const dryRun = await finish(switches, ROOT, { ...PAIR, dryRun: true });
    assert.equal(dryRun.answer, 'answered');
    assert.equal(dryRun.answered.alreadyCombined, true);
    nothingDone(dryRun);
    const noPlan = await finish(switches, ROOT, { ...PAIR, dryRun: false });
    assert.equal(noPlan.answer, 'failed-precondition: Run the dry run first, review it, and send its plan with the request to combine. Nothing was changed.');
    nothingDone(noPlan);
  }
});

test('combineStudentAccounts, finishing a merge already committed: left as it is with claimRequired off, a label naming a district the platform does not have is refused only at the stamp', async () => {
  const before = await finish(R1_AND_R2, ROOT_UNKNOWN);
  assert.equal(before.answer, NO_DISTRICT);
  assert.deepEqual({ writes: before.writes, accounts: before.accounts }, { writes: 0, accounts: ['revokeRefreshTokens'] }, 'the sessions are ended again before the refusal, as before this change');
  const required = await finish(WITH_R5, ROOT_UNKNOWN);
  assert.equal(required.answer, NO_DISTRICT);
  nothingDone(required);
});

// ---------------------------------------------------------------------------------------------------------
// THE PAIR NO RELEASE REACHES: claimRequired on with requestDistrictFromAccount off (audit four, 2026-12-21).
// ---------------------------------------------------------------------------------------------------------
// refuseUnissuedDistrict decides nothing while requestDistrictFromAccount is off, whatever claimRequired says
// (functions/lib/districtStamp.js). So in that pair the three ask nothing, and a caller with no district is
// answered part-way exactly as before this change. The pair is an operator's fault, not a release: claimRequired
// is never on while requestDistrictFromAccount is off.
const PAIR_SWITCHES = { ...ALL_OFF, stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, claimRequired: true };

test('with claimRequired on and requestDistrictFromAccount off the three ask nothing: once a second district is known, a caller with no district is answered part-way, as before this change; while one is known, in full', async () => {
  const work = await ingest(PAIR_SWITCHES, ADA, undefined, SECOND_DISTRICT_ACTIVE);
  assert.equal(work.answer, 'answered');
  assert.deepEqual({ receipts: receipts(work), wrote: work.wrote }, HALF);
  const audience = await addTo(PAIR_SWITCHES, CALLERS.teacher, ADD, SECOND_DISTRICT_ACTIVE);
  assert.equal(audience.answer, 'answered');
  assert.deepEqual({ added: added(audience), wrote: audience.wrote }, PART);
  const merge = await finish(PAIR_SWITCHES, ROOT, FINISH, SECOND_DISTRICT_ACTIVE);
  assert.equal(merge.answer, NO_DISTRICT);
  assert.deepEqual({ writes: merge.writes, accounts: merge.accounts }, { writes: 0, accounts: ['revokeRefreshTokens'] });

  const oneWork = await ingest(PAIR_SWITCHES, ADA);
  assert.equal(oneWork.answer, 'answered');
  assert.deepEqual({ receipts: receipts(oneWork), wrote: oneWork.wrote }, INGESTED);
  const oneAudience = await addTo(PAIR_SWITCHES, CALLERS.teacher);
  assert.equal(oneAudience.answer, 'answered');
  assert.deepEqual({ added: added(oneAudience), wrote: oneAudience.wrote }, ADDED);
  const oneMerge = await finish(PAIR_SWITCHES, ROOT);
  assert.equal(oneMerge.answer, 'answered');
  assert.deepEqual({ writes: oneMerge.writes, accounts: oneMerge.accounts }, FINISHED);
});

// ---------------------------------------------------------------------------------------------------------
// oauthCallback: measured, and left as it is.
// ---------------------------------------------------------------------------------------------------------
const STATE = 'aa11bb22cc33dd44ee55ff6677889900';
const google = [];
const oauthCallback = httpFunction(loadFunctionsModule('classroomFunctions.js', {
  wrapped: true,
  standIns: {
    './lib/classroom': (real) => ({
      ...real,
      exchangeCodeForTokens: async (code) => { google.push(`exchange ${code}`); return { access_token: `access-${code}`, refresh_token: `refresh-${code}`, scope: real.SCOPES.join(' ') }; },
      fetchGoogleAccountEmail: async () => { google.push('account email'); return 'teacher.google@example.test'; },
    }),
  },
}), 'oauthCallback');
/** The OAuth state getGoogleAuthUrl writes (its own shape), with the district given, or none. */
const stateRecord = (district) => ({ createdAt: new Date(NOW - 60_000), expiresAt: NOW + 5 * 60_000, createdBy: 'teacher-uid-1', ...(district === undefined ? {} : { [DISTRICT_FIELD]: district }) });
// `beside`: records kept beside the state; they are left out of `left`.
const callback = (switches, district, beside = {}) => withSwitches(switches, async () => {
  google.length = 0;
  const ran = await runOnce(oauthCallback, 'oauthCallback', { query: { code: 'code-1', state: STATE } }, {
    makeDb: () => documentDb({ [`oauthStates/${STATE}`]: stateRecord(district), ...beside }), dump: (db) => db.dump(), nowMs: NOW,
  });
  return { answered: ran.outcome.answered.status === 302 ? ran.outcome.answered.location.replace(/^https?:\/\/[^?]+/, '{app}') : `${ran.outcome.answered.status}: ${ran.outcome.answered.body}`, google: google.slice(), left: ran.after.map(([path]) => path).filter((path) => !(path in beside)) };
});
const CONNECTED = { answered: '{app}?classroomConnected=1', google: ['exchange code-1', 'account email'], left: ['teacherIntegrations/teacher-uid-1'] };
const REFUSED = { answered: '403: This account is not assigned to a district.', google: [], left: [] };

test('oauthCallback, measured and left as it is: with claimRequired on, a state that names no district is refused before Google is called once a second district is known (while one is known, it connects); the single-use state is used up and nothing else is written', async () => {
  assert.deepEqual(await callback(WITH_R5, undefined, SECOND_DISTRICT_ACTIVE), REFUSED);
  assert.deepEqual(await callback(WITH_R5, undefined), CONNECTED);
  // The same as a state naming a district the platform does not have, which is refused this way from R2 on.
  assert.deepEqual(await callback(R1_AND_R2, 'no-such-district'), REFUSED);
  assert.deepEqual(await callback(WITH_R5, 'no-such-district'), REFUSED);
});

test('oauthCallback: a state of this district connects, claimRequired on or off; and with it off, so does a state that names none', async () => {
  assert.equal(CURRENT_DISTRICT_ID, CURRENT);
  for (const [switches, district] of [[ALL_OFF, undefined], [R1_AND_R2, undefined], [R1_AND_R2, CURRENT], [WITH_R5, CURRENT]]) {
    assert.deepEqual(await callback(switches, district), CONNECTED);
  }
});
