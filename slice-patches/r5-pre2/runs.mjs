// R5-PRE2's differential: the same calls of the three changed callables run in two checkouts, everything a run does printed as JSON.
// Usage, from a checkout's root:  node <this file> <out.json>   (then compare the two files with compare.py)
// It reads the checkout it is run from (process.cwd()), and writes nothing but its output.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';

const root = process.cwd();
const at = (relative) => pathToFileURL(path.join(root, relative)).href;
const { DISTRICT_FIELD, standInDistrictTenancyForTest } = await import(at('functions/shared/districtTenancy.mjs'));
const { documentDb, runOnce } = await import(at('tests/platform/helpers/wrappedFunctionsHarness.mjs'));
const { CALLERS, CURRENT, TEACHER, UNKNOWN, modulesOf, stateAfter, studentAccount, uidOf } = await import(at('tests/platform/helpers/wrappedFunctionsProof.mjs'));
const { A: WORLD, isolationWorld } = await import(at('tests/integration/callableIsolation/callableIsolationWorld.mjs'));
const { CERT_ASSIGNMENT_ID: TEST_ID, CERT_CLASS_ID: TEST_CLASS, certAssignment, certFamilies } = await import(at('tests/fixtures/testCycleCertificationFixture.mjs'));

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const WEDNESDAY = NOW - 3 * 86_400_000;
const ALL_OFF = { stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
const EARLIER = { stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, requestDistrictFromAccount: true };
// The last two are a pair no release reaches (audit four, 2026-12-21): claimRequired on with requestDistrictFromAccount off.
const SWITCHES = { 'every switch off': ALL_OFF, 'R1 and R2 on': { ...EARLIER, claimRequired: false }, 'claimRequired on': { ...EARLIER, claimRequired: true },
  'claimRequired on alone': { ...ALL_OFF, claimRequired: true }, 'claimRequired on, R1 on, requestDistrictFromAccount off': { ...EARLIER, requestDistrictFromAccount: false, claimRequired: true } };
const withSwitches = async (switches, run) => { const restore = standInDistrictTenancyForTest(switches); try { return await run(); } finally { restore(); } };
const everything = (ran) => JSON.parse(JSON.stringify({ outcome: ran.outcome.failed ? { failed: { code: ran.outcome.failed.code, message: ran.outcome.failed.message, details: ran.outcome.failed.details ?? null } } : { answered: ran.outcome.answered ?? ran.outcome }, after: ran.after, touched: ran.touched, wrote: ran.wrote, logged: ran.logged, requests: ran.requests, auth: ran.auth }, (key, value) => (typeof value === 'bigint' ? String(value) : value)));
const run = async (spec, name, request, seed) => everything(await runOnce(modulesOf(spec).wrapped, name, { ...request, rawRequest: { headers: {} } }, { makeDb: () => documentDb(seed), dump: (db) => db.dump(), nowMs: spec.nowMs, users: spec.users ?? {}, firstDraw: spec.firstDraw ?? 0 }));

// ingestStudentSubmissions
const GRADING = { file: 'gradingFunctions.js', nowMs: WEDNESDAY, fresh: true, firstDraw: (db) => db.dump().length * 1000 };
const asThisDistrict = (value) => {
  if (typeof value === 'string') { if (value === WORLD.teacherEmail) return TEACHER; if (value === WORLD.teacherUid) return uidOf('teacher'); return value === 'district-a' ? CURRENT : value; }
  if (Array.isArray(value)) return value.map(asThisDistrict);
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) return Object.fromEntries(Object.entries(value).map(([key, entry]) => [asThisDistrict(key), asThisDistrict(entry)]));
  return value;
};
const CLASSROOM = Object.fromEntries(isolationWorld({ nowMs: NOW }).filter(([p]) => !p.includes('iso-b')).map(([p, d]) => [asThisDistrict(p), asThisDistrict(d)]));
// The student's own roster record names no district (so a sign-in with no label has none once claimRequired is on).
const STUDENT_WORK = { ...CLASSROOM, [`grades/${WORLD.student}`]: Object.fromEntries(Object.entries(CLASSROOM[`grades/${WORLD.student}`]).filter(([f]) => f !== DISTRICT_FIELD)) };
const TIME = { kind: 'questionProgress', actionId: 'time-1', assignmentId: WORLD.lateAssignment, questionIndex: 0, activityRole: 'classwork', capturedAt: WEDNESDAY - 2000, timeSpentSeconds: 42 };
const ANSWER = { kind: 'ordinarySubmission', actionId: 'answer-1', assignmentId: WORLD.lateAssignment, questionIndex: 0, questionId: 'c1', activityRole: 'classwork', variantIndex: 0, previousTotalAttempts: 0, capturedAt: WEDNESDAY - 1000, response: { kind: 'scalar', type: 'literal', value: '3/4' } };
const STUDENTS = { 'the student, no label': studentAccount(WORLD.student), "the student, this district's label": studentAccount(WORLD.student, { [DISTRICT_FIELD]: CURRENT }), 'the student, a label naming an unknown district': studentAccount(WORLD.student, { [DISTRICT_FIELD]: UNKNOWN }), 'a teacher': CALLERS.teacher, 'no sign-in': null };
const INGEST = { 'time and an answer': { submissions: [TIME, ANSWER] }, 'time only': { submissions: [TIME] }, 'an answer only': { submissions: [ANSWER] }, 'an answer that cannot be read': { submissions: [{ kind: 'nonsense' }] }, 'nothing': { submissions: [] }, 'too many': { submissions: Array.from({ length: 500 }, () => TIME) } };

// updateTestCycleAudience
const TEST_CYCLE = { file: 'testCycleFunctions.js', nowMs: NOW, fresh: true, firstDraw: (db) => db.dump().length * 1000 };
const classOf = (name, period) => ({ name, period, course: 'algebra1', teacherOfRecord: TEACHER, status: 'active' });
const studentOf = (first, classId) => ({ classId, firstName: first, lastName: 'Lovelace', displayName: `${first} Lovelace`, assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: {} });
const TEST_BASE = { [`classes/${TEST_CLASS}`]: classOf('Period 1', '1'), 'classes/c-other': classOf('Period 2', '2'), 'classes/c-third': classOf('Period 3', '3'), 'grades/u-ada': studentOf('Ada', TEST_CLASS), 'grades/u-cal': studentOf('Cal', 'c-other'), 'grades/u-dee': studentOf('Dee', 'c-third'), [`assignments/${TEST_ID}`]: certAssignment(), ...Object.fromEntries(certFamilies().map((f) => [`pathQuestionBank/${f.id}`, f])) };
const opened = await withSwitches(ALL_OFF, () => stateAfter(TEST_CYCLE, 'assignTestCycleSessions', { data: { assignmentId: TEST_ID, classId: TEST_CLASS }, auth: CALLERS.teacher }, TEST_BASE));
const TEACHERS = { 'the teacher, no label': CALLERS.teacher, "the teacher, this district's label": CALLERS['teacher, this district'], 'the teacher, a label naming an unknown district': CALLERS['teacher, unknown district'], 'another teacher': CALLERS['another teacher'], 'a student': CALLERS.student, 'no sign-in': null };
const AUDIENCE = { 'a class and a student': { assignmentId: TEST_ID, addClassIds: ['c-other'], addStudentIds: ['u-dee'] }, 'a class': { assignmentId: TEST_ID, addClassIds: ['c-other'] }, 'a student': { assignmentId: TEST_ID, addStudentIds: ['u-dee'] }, 'a class that already has it': { assignmentId: TEST_ID, addClassIds: [TEST_CLASS] }, 'nobody': { assignmentId: TEST_ID }, 'a student to sit with a class that does not have it': { assignmentId: TEST_ID, addStudentIds: ['u-dee'], sitsWithClassId: 'c-third' }, 'no such Test': { assignmentId: 'no-such', addClassIds: ['c-other'] } };

// combineStudentAccounts
const KEEP = '1500101'; const RETIRE = '1500102';
const ROOT = CALLERS['root administrator'];
const USERS = { [`student:${KEEP}`]: { customClaims: { role: 'student', studentId: KEEP } }, [`student:${RETIRE}`]: {}, [uidOf('teacher')]: { email: TEACHER }, [uidOf('root administrator')]: { email: ROOT.token.email } };
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true, users: USERS };
const TWO = { 'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1' }, [`grades/${KEEP}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: KEEP }, [`grades/${RETIRE}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: KEEP }, [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true }, 'assignments/a1': { schemaVersion: 5, title: 'Lines', assignedClassIds: ['c1'], sections: [] } };
const PAIR = { districtId: KEEP, keepStudentId: KEEP, retireStudentId: RETIRE };
const plan = await withSwitches(ALL_OFF, () => stateAfter(ACCOUNTS, 'combineStudentAccounts', { data: { ...PAIR, dryRun: true }, auth: ROOT }, TWO));
const digest = plan.outcome.answered.planDigest;
const merged = await withSwitches(ALL_OFF, () => stateAfter(ACCOUNTS, 'combineStudentAccounts', { data: { ...PAIR, dryRun: false, planDigest: digest }, auth: ROOT }, TWO));
const ADMINS = { 'the root administrator, no label': ROOT, "the root administrator, this district's label": { ...ROOT, token: { ...ROOT.token, [DISTRICT_FIELD]: CURRENT } }, 'the root administrator, a label naming an unknown district': CALLERS['root administrator, unknown district'], 'a teacher': CALLERS.teacher, 'no sign-in': null };
const COMBINE = {
  'finishing a merge already committed': [{ ...PAIR, dryRun: false, planDigest: digest }, merged.seed],
  'the dry run of a merge already committed': [{ ...PAIR, dryRun: true }, merged.seed],
  'a merge already committed, no plan sent': [{ ...PAIR, dryRun: false }, merged.seed],
  'a first dry run': [{ ...PAIR, dryRun: true }, TWO],
  'the merge, with its plan': [{ ...PAIR, dryRun: false, planDigest: digest }, TWO],
  'the merge, with another plan': [{ ...PAIR, dryRun: false, planDigest: 'not-the-plan' }, TWO],
  'the same account twice': [{ districtId: KEEP, keepStudentId: KEEP, retireStudentId: KEEP, dryRun: false, planDigest: digest }, TWO],
};

const CASES = {};
for (const [label, data] of Object.entries(INGEST)) for (const [who, auth] of Object.entries(STUDENTS)) CASES[`ingestStudentSubmissions, ${label}, by ${who}`] = [GRADING, 'ingestStudentSubmissions', { data, auth }, STUDENT_WORK];
for (const [label, data] of Object.entries(AUDIENCE)) for (const [who, auth] of Object.entries(TEACHERS)) CASES[`updateTestCycleAudience, ${label}, by ${who}`] = [TEST_CYCLE, 'updateTestCycleAudience', { data, auth }, opened.seed];
for (const [label, [data, seed]] of Object.entries(COMBINE)) for (const [who, auth] of Object.entries(ADMINS)) CASES[`combineStudentAccounts, ${label}, by ${who}`] = [ACCOUNTS, 'combineStudentAccounts', { data, auth }, seed];
const out = {};
for (const [switchesName, switches] of Object.entries(SWITCHES)) for (const [label, [spec, name, request, seed]] of Object.entries(CASES)) out[`${switchesName} | ${label}`] = await withSwitches(switches, () => run(spec, name, request, seed));
writeFileSync(process.argv[2], `${JSON.stringify(out, null, 1)}\n`);
