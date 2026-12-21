// R5-PRE's differential: the same sign-in calls run in two checkouts, everything a run does printed as JSON.
// Usage, from a checkout's root:  node <this file> <out.json>   (then compare the two files)
// It reads the checkout it is run from (process.cwd()), and writes nothing but its output.
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const at = (relative) => pathToFileURL(path.join(root, relative)).href;
const { DISTRICT_FIELD, standInDistrictTenancyForTest } = await import(at('functions/shared/districtTenancy.mjs'));
const { documentDb, runOnce } = await import(at('tests/platform/helpers/wrappedFunctionsHarness.mjs'));
const { CALLERS, CURRENT, TEACHER, modulesOf, stateAfter, studentAccount, uidOf } = await import(at('tests/platform/helpers/wrappedFunctionsProof.mjs'));
const authLib = createRequire(path.join(root, 'functions/index.js'))('./lib/auth.js');

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const ON_ROSTER = '1500101';
const NOT_ON_ROSTER = '1599999';
const HAS_A_PIN = '1588888';
const HAS_A_PIN_NO_ALIAS = '1577777';
const PIN = '4826';
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true };
const CLASSROOM = { file: 'classroomFunctions.js', nowMs: NOW, fresh: true };
const pin = (id) => ({ studentIdKey: id, ...authLib.hashPasscode(PIN, 'a1'.repeat(16)), resetRequired: false });
const BASE = {
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1', [DISTRICT_FIELD]: CURRENT },
  [`grades/${ON_ROSTER}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: ON_ROSTER, [DISTRICT_FIELD]: CURRENT },
  [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true, [DISTRICT_FIELD]: CURRENT },
  [`${authLib.ALIAS_COLLECTION}/${HAS_A_PIN}`]: { key: HAS_A_PIN, studentId: HAS_A_PIN },
  [`${authLib.CREDENTIALS_COLLECTION}/${HAS_A_PIN}`]: pin(HAS_A_PIN),
  [`${authLib.CREDENTIALS_COLLECTION}/${HAS_A_PIN_NO_ALIAS}`]: pin(HAS_A_PIN_NO_ALIAS),
};
const ALL_OFF = { stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
const EARLIER = { stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, requestDistrictFromAccount: true };
// The last two are a pair no release reaches (audit four, 2026-12-21): claimRequired on with requestDistrictFromAccount off.
const SWITCHES = { 'every switch off': ALL_OFF, 'R1 and R2 on': { ...EARLIER, claimRequired: false }, 'claimRequired on': { ...EARLIER, claimRequired: true },
  'claimRequired on alone': { ...ALL_OFF, claimRequired: true }, 'claimRequired on, R1 on, requestDistrictFromAccount off': { ...EARLIER, requestDistrictFromAccount: false, claimRequired: true } };
const withSwitches = async (switches, run) => { const restore = standInDistrictTenancyForTest(switches); try { return await run(); } finally { restore(); } };

const issued = await withSwitches(ALL_OFF, () => stateAfter(ACCOUNTS, 'issueClassJoinCode', { data: { classId: 'c1' }, auth: CALLERS.teacher }, BASE));
const classCode = issued.outcome.answered.code;
const wrongCode = classCode === 'QQQQQQ' ? 'WWWWWW' : 'QQQQQQ';
const afterSetup = await withSwitches(ALL_OFF, () => stateAfter(ACCOUNTS, 'studentSignIn', { data: { studentId: ON_ROSTER, classCode, passcode: PIN }, rawRequest: { headers: {} } }, issued.seed));

const everything = (ran) => JSON.parse(JSON.stringify({ outcome: ran.outcome.failed ? { failed: { code: ran.outcome.failed.code, message: ran.outcome.failed.message, details: ran.outcome.failed.details ?? null } } : { answered: ran.outcome.answered ?? ran.outcome }, after: ran.after, touched: ran.touched, wrote: ran.wrote, logged: ran.logged, requests: ran.requests, auth: ran.auth }, (key, value) => (typeof value === 'bigint' ? String(value) : value)));
const USERS = { [`student:${ON_ROSTER}`]: { customClaims: { role: 'student', studentId: ON_ROSTER } }, 'student:1500102': {}, [uidOf('root administrator')]: { email: CALLERS['root administrator'].token.email }, [uidOf('teacher')]: { email: TEACHER, customClaims: { role: 'teacher' } } };
const run = async (spec, name, request, seed) => everything(await runOnce(modulesOf(spec).wrapped, name, request, { makeDb: () => documentDb(seed), dump: (db) => db.dump(), nowMs: NOW, users: name === 'studentSignIn' || name === 'linkGoogleAccount' ? {} : USERS }));
const ROOT = CALLERS['root administrator'];
const ROOT_LABELLED = { ...ROOT, token: { ...ROOT.token, [DISTRICT_FIELD]: CURRENT } };
const ROOT_UNKNOWN = CALLERS['root administrator, unknown district'];
const ADMIN_SEED = { ...BASE, [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true, uid: uidOf('teacher'), [DISTRICT_FIELD]: CURRENT }, 'classes/c9': { name: 'Period 9', period: '9', teacherOfRecord: TEACHER, course: 'algebra1', [DISTRICT_FIELD]: CURRENT }, 'teacherDirectory/gone@desotoisd.org': { email: 'gone@desotoisd.org', active: false, [DISTRICT_FIELD]: CURRENT }, 'grades/1500102': { classId: 'c1', classPeriod: '1', firstName: 'Bo', lastName: 'Byron', assignedTeacherEmail: TEACHER, sisStudentId: '1500102', [DISTRICT_FIELD]: CURRENT } };
const admin = (data, auth) => ({ data, auth, rawRequest: { headers: {} } });
const ADMIN_CALLS = {
  'setStudentAccountStatus, deactivate': ['setStudentAccountStatus', { studentId: ON_ROSTER, active: false }],
  'setStudentAccountStatus, no such student': ['setStudentAccountStatus', { studentId: NOT_ON_ROSTER, active: false }],
  'resetPreproductionTestData, confirmed': ['resetPreproductionTestData', { confirmation: 'RESET TEST DATA' }],
  'resetPreproductionTestData, unconfirmed': ['resetPreproductionTestData', {}],
  'resetPreproductionTestData, a dry run': ['resetPreproductionTestData', { dryRun: true }],
  'permanentlyDeleteStudent, confirmed': ['permanentlyDeleteStudent', { studentId: '1500102', confirmation: 'DELETE 1500102' }],
  'permanentlyDeleteStudent, unconfirmed': ['permanentlyDeleteStudent', { studentId: '1500102' }],
  'permanentlyDeleteStudent, a dry run': ['permanentlyDeleteStudent', { studentId: '1500102', dryRun: true }],
  'setClassStatus, delete an empty class': ['setClassStatus', { classId: 'c9', action: 'delete' }],
  'setClassStatus, delete a class with students': ['setClassStatus', { classId: 'c1', action: 'delete' }],
  'setClassStatus, archive': ['setClassStatus', { classId: 'c9', action: 'archive' }],
  'setTeacherAccess, revoke': ['setTeacherAccess', { email: TEACHER, active: false }],
  'setTeacherAccess, grant': ['setTeacherAccess', { email: TEACHER, active: true }],
  'setAssignmentRepairerAccess, grant': ['setAssignmentRepairerAccess', { email: TEACHER, enabled: true }],
  'setAssignmentRepairerAccess, a teacher who is not active': ['setAssignmentRepairerAccess', { email: 'gone@desotoisd.org', enabled: true }],
  'permanentlyDeleteStudent, no such student': ['permanentlyDeleteStudent', { studentId: NOT_ON_ROSTER, confirmation: `DELETE ${NOT_ON_ROSTER}` }],
};
const ADMINS = { 'the root administrator, no label': ROOT, "the root administrator, this district's label": ROOT_LABELLED, 'the root administrator, a label naming an unknown district': ROOT_UNKNOWN, 'a teacher': CALLERS.teacher };
const unauth = (data) => ({ data, rawRequest: { headers: {} } });
const googleStudent = { uid: 'google-uid-1', token: { email: 'ada@students.desotoisd.org', email_verified: true, firebase: { sign_in_provider: 'google.com' } } };

const CASES = {
  'PIN sign-in, ID not on the roster, no class code': [ACCOUNTS, 'studentSignIn', unauth({ studentId: NOT_ON_ROSTER, passcode: PIN }), issued.seed],
  'PIN sign-in, ID not on the roster, a class code that is not one': [ACCOUNTS, 'studentSignIn', unauth({ studentId: NOT_ON_ROSTER, classCode: wrongCode, passcode: PIN }), issued.seed],
  "PIN sign-in, ID not on the roster, the class's code": [ACCOUNTS, 'studentSignIn', unauth({ studentId: NOT_ON_ROSTER, classCode, passcode: PIN }), issued.seed],
  'PIN sign-in, a PIN but no roster record, wrong PIN': [ACCOUNTS, 'studentSignIn', unauth({ studentId: HAS_A_PIN, passcode: '9731' }), issued.seed],
  'PIN sign-in, a PIN but no roster record, right PIN': [ACCOUNTS, 'studentSignIn', unauth({ studentId: HAS_A_PIN, passcode: PIN }), issued.seed],
  'PIN sign-in, a PIN but no roster record and no alias, right PIN': [ACCOUNTS, 'studentSignIn', unauth({ studentId: HAS_A_PIN_NO_ALIAS, passcode: PIN }), issued.seed],
  'PIN sign-in, on the roster, first time, no class code': [ACCOUNTS, 'studentSignIn', unauth({ studentId: ON_ROSTER, passcode: PIN }), issued.seed],
  'PIN sign-in, on the roster, first time, a class code that is not one': [ACCOUNTS, 'studentSignIn', unauth({ studentId: ON_ROSTER, classCode: wrongCode, passcode: PIN }), issued.seed],
  "PIN sign-in, on the roster, first time, the class's code": [ACCOUNTS, 'studentSignIn', unauth({ studentId: ON_ROSTER, classCode, passcode: PIN }), issued.seed],
  'PIN sign-in, on the roster, a PIN that is too short': [ACCOUNTS, 'studentSignIn', unauth({ studentId: ON_ROSTER, classCode, passcode: '1' }), issued.seed],
  'PIN sign-in, on the roster, PIN set, wrong PIN': [ACCOUNTS, 'studentSignIn', unauth({ studentId: ON_ROSTER, passcode: '9731' }), afterSetup.seed],
  'PIN sign-in, on the roster, PIN set, right PIN': [ACCOUNTS, 'studentSignIn', unauth({ studentId: ON_ROSTER, passcode: PIN }), afterSetup.seed],
  'PIN sign-in, on the roster, PIN set, right PIN, by a caller whose label names an unknown district': [ACCOUNTS, 'studentSignIn', { ...unauth({ studentId: ON_ROSTER, passcode: PIN }), auth: CALLERS['teacher, unknown district'] }, afterSetup.seed],
  'PIN sign-in, on the roster, PIN set, wrong PIN, by a caller whose label names an unknown district': [ACCOUNTS, 'studentSignIn', { ...unauth({ studentId: ON_ROSTER, passcode: '9731' }), auth: CALLERS['teacher, unknown district'] }, afterSetup.seed],
  'PIN sign-in, ID not on the roster, no class code, by a caller whose label names an unknown district': [ACCOUNTS, 'studentSignIn', { ...unauth({ studentId: NOT_ON_ROSTER, passcode: PIN }), auth: CALLERS['student, unknown district'] }, issued.seed],
  'PIN sign-in, ID not on the roster, a class code that is not one, by a signed-in teacher': [ACCOUNTS, 'studentSignIn', { ...unauth({ studentId: NOT_ON_ROSTER, classCode: wrongCode, passcode: PIN }), auth: CALLERS.teacher }, issued.seed],
  'PIN sign-in, no student ID': [ACCOUNTS, 'studentSignIn', unauth({ passcode: PIN }), issued.seed],
  'Google link, a class code that is not one': [CLASSROOM, 'linkGoogleAccount', { data: { studentId: ON_ROSTER, classCode: wrongCode }, auth: googleStudent }, issued.seed],
  'Google link, ID not on the roster': [CLASSROOM, 'linkGoogleAccount', { data: { studentId: NOT_ON_ROSTER, classCode }, auth: googleStudent }, issued.seed],
  'Google link, a signed-in student, a class code that is not one': [CLASSROOM, 'linkGoogleAccount', { data: { studentId: ON_ROSTER, classCode: wrongCode }, auth: studentAccount(ON_ROSTER) }, issued.seed],
};
for (const [label, [name, data]] of Object.entries(ADMIN_CALLS)) for (const [who, auth] of Object.entries(ADMINS)) CASES[`${label}, by ${who}`] = [ACCOUNTS, name, admin(data, auth), ADMIN_SEED];
const out = {};
for (const [switchesName, switches] of Object.entries(SWITCHES)) {
  for (const [label, [spec, name, request, seed]] of Object.entries(CASES)) {
    out[`${switchesName} | ${label}`] = await withSwitches(switches, () => run(spec, name, request, seed));
  }
}
const { writeFileSync } = await import('node:fs');
writeFileSync(process.argv[2], `${JSON.stringify(out, null, 1)}\n`);
