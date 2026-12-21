// The pair audit four found: claimRequired on, requestDistrictFromAccount off. Run from a checkout's root.
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.cwd(); const at = (r) => pathToFileURL(path.join(root, r)).href;
const { DISTRICT_FIELD, standInDistrictTenancyForTest } = await import(at('functions/shared/districtTenancy.mjs'));
const { documentDb, runOnce } = await import(at('tests/platform/helpers/wrappedFunctionsHarness.mjs'));
const { CALLERS, CURRENT, TEACHER, modulesOf, stateAfter } = await import(at('tests/platform/helpers/wrappedFunctionsProof.mjs'));
const NOW = Date.parse('2026-12-04T15:00:00.000Z'); const PIN = '4826';
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true };
const BASE = { 'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1', [DISTRICT_FIELD]: CURRENT },
  'grades/1500101': { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: '1500101', [DISTRICT_FIELD]: CURRENT },
  [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true, [DISTRICT_FIELD]: CURRENT } };
const OFF = { stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
const using = async (sw, run) => { const r = standInDistrictTenancyForTest(sw); try { return await run(); } finally { r(); } };
const issued = await using(OFF, () => stateAfter(ACCOUNTS, 'issueClassJoinCode', { data: { classId: 'c1' }, auth: CALLERS.teacher }, BASE));
const code = issued.outcome.answered.code;
const set = await using(OFF, () => stateAfter(ACCOUNTS, 'studentSignIn', { data: { studentId: '1500101', classCode: code, passcode: PIN }, rawRequest: { headers: {} } }, issued.seed));
const go = async (sw, data, seed) => using(sw, async () => { const ran = await runOnce(modulesOf(ACCOUNTS).wrapped, 'studentSignIn', { data, rawRequest: { headers: {} } }, { makeDb: () => documentDb(seed), dump: (db) => db.dump(), nowMs: NOW, users: {} }); return `${ran.outcome.failed ? ran.outcome.failed.message : 'signed in'} | writes ${ran.touched.writes} auth ${ran.auth.calls.map(([m]) => m).join(',')}`; });
for (const [name, sw] of Object.entries({ 'claimRequired on, requestDistrictFromAccount off, stamping on': { ...OFF, stampNewWrites: true, claimRequired: true }, 'claimRequired on alone': { ...OFF, claimRequired: true } })) {
  console.log(name);
  console.log('  on the roster, PIN set, right PIN :', await go(sw, { studentId: '1500101', passcode: PIN }, set.seed));
  console.log('  on the roster, PIN set, wrong PIN :', await go(sw, { studentId: '1500101', passcode: '9731' }, set.seed));
  console.log('  on the roster, first time, code   :', await go(sw, { studentId: '1500101', classCode: code, passcode: PIN }, issued.seed));
  console.log('  not on the roster, no code        :', await go(sw, { studentId: '1599999', passcode: PIN }, issued.seed));
}
