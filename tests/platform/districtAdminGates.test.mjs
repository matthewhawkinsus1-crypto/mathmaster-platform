// STEP 2 OF THE DISTRICT-ADMINISTRATOR PLAN, PART A (the work list's A2a): the three administrator gates, their
// named lists, the callables that serve a sign-in in no district, and the platform's own log
// (docs/plans/2026-12-17-district-admin-build-plan.md, step 2).
//
// Held here:
//   - the switch is off as shipped, and off every gate decides exactly as requireRootAdmin does, for every kind of
//     caller, and the platform's actions are logged in adminAuditLog exactly as today;
//   - the three lists are disjoint and together are exactly the administrator-only callables;
//   - on, a platform administrator passes only the platform's gate; a district administrator passes only the
//     district's, and only in a request of their own, known district (never with no district label); today's
//     administrator passes all three; a teacher none;
//   - on, the platform's own actions go to platformAuditLog, unstamped; the callables of the no-district set never
//     stamp or write a district's log.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { FakeFirestore } from './helpers/serverCallableHarness.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { functionsDeclarationAsWritten as functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import * as rolePolicy from '../../functions/shared/rolePolicy.mjs';

const { ADMIN_ONLY_OPERATIONS, ROOT_ADMIN_EMAIL } = rolePolicy;
// The pilot report's two (createPilot, storePilotWeeks) are a list of their own where the pilot report is (the working
// branch), and absent where it is not yet (main): the entered list names them either way.
const PILOT = ['createPilot', 'storePilotWeeks'];
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import {
  DISTRICT_ADMIN_OPERATIONS, ENTERED_PLATFORM_OPERATIONS, NO_DISTRICT_CALLABLES, PLATFORM_OPERATIONS, ROLE_SWITCHES, gateFor,
  standInPlatformAdminEmailsForTest, standInRoleSwitchesForTest,
} from '../../functions/shared/platformRoles.mjs';

const require = createRequire(import.meta.url);
const common = require('../../functions/functionsCommon.js');
const { withCallerDistrict } = require('../../functions/lib/districtRequest.js');

const HERE = resolveDistrictProfile().id;
const COMPANY = 'platform@company.example';
const GATES = ['requirePlatformAdmin', 'requireDistrictAdmin', 'requireEnteredPlatformAdmin'];

const callers = {
  root: { uid: 'u-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  platform: { uid: 'u-platform', token: { platformAdmin: true, email: COMPANY, email_verified: true } },
  districtAdmin: { uid: 'u-da', token: { role: 'teacher', districtAdmin: true, district: HERE, email: 'admin@school.example', email_verified: true } },
  districtAdminNoLabel: { uid: 'u-da2', token: { role: 'teacher', districtAdmin: true, email: 'admin2@school.example', email_verified: true } },
  districtAdminUnknown: { uid: 'u-da3', token: { role: 'teacher', districtAdmin: true, district: 'no-such-district', email: 'admin3@school.example', email_verified: true } },
  teacher: { uid: 'u-t', token: { role: 'teacher', email: 'teacher@school.example', email_verified: true, district: HERE } },
  student: { uid: 'u-s', token: { role: 'student', studentId: 'S1', district: HERE } },
  anonymous: null,
};

// Each gate runs inside the request wrapper, as every callable does, so the request has its district.
const decide = async (gate, auth) => {
  const handler = withCallerDistrict('gateProbe', async (request) => common[gate](request));
  try {
    await handler({ auth, data: {} });
    return 'allowed';
  } catch (error) {
    return `refused:${error.code}:${error.message}`;
  }
};
const withSwitches = async (switches, run) => {
  const restore = standInRoleSwitchesForTest(switches);
  const restoreList = standInPlatformAdminEmailsForTest([COMPANY]);
  try { return await run(); } finally { restore(); restoreList(); }
};

test('off as shipped', () => {
  assert.equal(ROLE_SWITCHES.districtAdminGates, false, 'turning this on changes who may use 25 callables: the owner\'s go-ahead, in a change of its own');
});

test('the three lists are disjoint and together are exactly the administrator-only callables', () => {
  const all = [...PLATFORM_OPERATIONS, ...DISTRICT_ADMIN_OPERATIONS, ...ENTERED_PLATFORM_OPERATIONS];
  assert.equal(new Set(all).size, all.length, 'no name on two lists');
  assert.deepEqual(all.filter((name) => !PILOT.includes(name)).sort(), [...ADMIN_ONLY_OPERATIONS].sort());
  if (rolePolicy.PILOT_REPORT_ADMIN_OPERATIONS) assert.deepEqual([...rolePolicy.PILOT_REPORT_ADMIN_OPERATIONS].sort(), PILOT);
  assert.ok(PILOT.every((name) => ENTERED_PLATFORM_OPERATIONS.includes(name)));
});

// Each list, by name, every callable (the audit, row aef00da43: with counts and spot checks, a migration callable
// moved into the district list and setClassStatus out of it, list and source together, stayed green). Moving a
// callable between lists changes who may use it once the switch is on: it is a change to these three lists here too.
test('each of the three lists, pinned by name', () => {
  assert.deepEqual([...PLATFORM_OPERATIONS], [
    'seedPathQuestionBank', 'initializeStarterPathQuestionBank', 'refreshBuiltInCoursePathBank', 'refreshReleasedAsvabPathBank',
    'refreshReleasedCcmrPathBanks', 'rebuildPathCoverage', 'getPathRuntimeStatus', 'withdrawQuestionFromPathBank',
    'managePlatformHealthReporting',
    'getCoursePathReleaseStatusV2', 'publishCoursePathReleaseV2', 'resumeCoursePathReleaseV2', 'getCoursePathReleaseJobV2',
  ]);
  assert.deepEqual([...DISTRICT_ADMIN_OPERATIONS], [
    'createStudentAccount', 'setStudentClass', 'setStudentAccountStatus', 'combineStudentAccounts', 'permanentlyDeleteStudent',
    'assignStudentToTeacher', 'setTeacherAccess', 'setAssignmentRepairerAccess', 'saveClass', 'setClassStatus', 'listAdminAuditLog',
  ]);
  assert.deepEqual([...ENTERED_PLATFORM_OPERATIONS], [
    'setFamilyMessagingMode', 'setTeamsNoticeSwitch',
    'migrateClassesFromPeriods', 'backfillRecordAuthorization', 'migrateAssignmentPrivacy', 'migrateStudentAssignmentOverrides',
    'setAssignmentOverrideStorage', 'setAssignmentReadScope',
    'diagnosePathSkill', 'assignmentAiSelfTest',
    'resetPreproductionTestData', 'lockPreproductionResetForProduction',
    'createPilot', 'storePilotWeeks',
  ]);
  assert.deepEqual([...NO_DISTRICT_CALLABLES], [
    'seedPathQuestionBank', 'initializeStarterPathQuestionBank', 'refreshBuiltInCoursePathBank', 'refreshReleasedAsvabPathBank',
    'refreshReleasedCcmrPathBanks', 'rebuildPathCoverage', 'getPathRuntimeStatus', 'withdrawQuestionFromPathBank',
    'managePlatformHealthReporting', 'platformBuildInfo',
  ]);
  assert.equal(gateFor('listAdminAuditLog'), 'requireDistrictAdmin', 'a district\'s log: its administrator\'s');
  assert.equal(gateFor('setTeamsNoticeSwitch'), 'requireEnteredPlatformAdmin', 'R3: switches are the platform\'s');
  assert.equal(gateFor('createPilot'), 'requireEnteredPlatformAdmin', 'the owner, 2026-12-13: root administrator only, for now');
  assert.equal(gateFor('resolveSignedInRole'), null);
});

test('off: every gate decides exactly as requireRootAdmin, for every kind of caller, with the same message', async () => {
  // requireRootAdmin (functionsCommon.js) allows only today's administrator, and refuses with one of two messages.
  // The platform caller's address stands on the platform's list here (the audit, row aef00da43): with the list empty,
  // as shipped, a platform gate that ignored the switch would refuse them anyway, and this would prove nothing.
  const restoreList = standInPlatformAdminEmailsForTest([COMPANY]);
  try { await everyCallerOff(); } finally { restoreList(); }
});

const everyCallerOff = async () => {
  for (const [who, auth] of Object.entries(callers)) {
    const decisions = await Promise.all(GATES.map((gate) => decide(gate, auth)));
    assert.equal(new Set(decisions).size, 1, `the three gates agree for ${who}: ${decisions.join(' | ')}`);
    const [decision] = decisions;
    if (who === 'root') assert.equal(decision, 'allowed');
    else if (who === 'anonymous') assert.equal(decision, 'refused:unauthenticated:Sign in before making this administrative change.');
    else assert.match(decision, new RegExp(`^refused:permission-denied:This action is restricted to the MathMaster root administrator \\(${ROOT_ADMIN_EMAIL.replace(/\./g, '\\.')}\\)\\.`), who);
  }
};

test('on: each administrator passes only their own gate; today\'s administrator passes all three; a teacher none', async () => {
  await withSwitches({ districtAdminGates: true }, async () => {
    const outcome = async (gate, who) => (await decide(gate, callers[who])).split(':')[0];
    for (const gate of GATES) assert.equal(await outcome(gate, 'root'), 'allowed', `today's administrator: ${gate}`);
    assert.deepEqual(await Promise.all(GATES.map((gate) => outcome(gate, 'platform'))), ['allowed', 'refused', 'refused']);
    assert.deepEqual(await Promise.all(GATES.map((gate) => outcome(gate, 'districtAdmin'))), ['refused', 'allowed', 'refused']);
    for (const who of ['districtAdminNoLabel', 'districtAdminUnknown', 'teacher', 'student', 'anonymous']) {
      assert.deepEqual(await Promise.all(GATES.map((gate) => outcome(gate, who))), ['refused', 'refused', 'refused'], who);
    }
  });
});

test('the platform\'s log: off, today\'s adminAuditLog line; on, platformAuditLog with no district', async () => {
  const actor = { uid: 'u-platform', email: COMPANY };
  const off = new FakeFirestore({});
  await common.writePlatformAudit(off, actor, 'course_path_bank_refreshed', 'pathQuestionBank', { n: 1 });
  const today = new FakeFirestore({});
  await common.writeAdminAudit(today, actor, 'course_path_bank_refreshed', 'pathQuestionBank', { n: 1 });
  const rows = (db, name) => Object.values(db.dump?.()[name] ?? db.data?.[name] ?? {});
  const lines = (db) => JSON.stringify(Object.keys(db.dump?.() ?? db.data ?? {}));
  assert.equal(lines(off), lines(today), 'off: the same collections as writeAdminAudit');
  await withSwitches({ districtAdminGates: true }, async () => {
    const on = new FakeFirestore({});
    await common.writePlatformAudit(on, actor, 'course_path_bank_refreshed', 'pathQuestionBank', { n: 1 });
    const written = rows(on, 'platformAuditLog');
    assert.equal(written.length, 1);
    assert.equal(written[0].district, undefined, 'a platform collection: unstamped');
    assert.equal(written[0].action, 'course_path_bank_refreshed');
    assert.equal(rows(on, 'adminAuditLog').length, 0, 'no district\'s log');
  });
});

test('the no-district set: the platform\'s own callables and the build information; none stamps or writes a district\'s log', () => {
  assert.deepEqual([...NO_DISTRICT_CALLABLES].sort(), [...PLATFORM_OPERATIONS.filter((name) => !name.endsWith('V2')), 'platformBuildInfo'].sort());
  for (const name of NO_DISTRICT_CALLABLES) {
    const source = executableSource(functionsDeclaration(name));
    assert.doesNotMatch(source, /\bwriteAdminAudit\(/, `${name} writes a district's log`);
    assert.doesNotMatch(source, /\bdistrictStampFor\(|\bdistrictStamper\(/, `${name} asks the district stamp, which needs a district`);
  }
  // The five that stamp their own (platform) records ask the platform record stamp; the five that log, the platform's writer.
  // (rebuildStoredPathCoverage writes only pathCoverage, the platform's, for whoever calls it.)
  for (const name of ['rebuildStoredPathCoverage', 'initializeStarterPathQuestionBank', 'refreshReleasedAsvabPathBank', 'refreshReleasedCcmrPathBanks', 'withdrawQuestionFromPathBank']) {
    assert.match(executableSource(functionsDeclaration(name)), /await platformRecordStampFor\(/, name);
  }
  for (const name of ['refreshBuiltInCoursePathBank', 'refreshReleasedAsvabPathBank', 'refreshReleasedCcmrPathBanks', 'withdrawQuestionFromPathBank']) {
    assert.match(executableSource(functionsDeclaration(name)), /await writePlatformAudit\(db, actor,/, name);
  }
  assert.match(executableSource(functionsDeclaration('managePlatformHealthReporting')), /writePlatformAudit\(getFirestore\(\), who, action, target, details\)/);
});

test('the platform\'s stamp asks for no district, returns a platform record as given, and refuses a district\'s place', async () => {
  const { platformStampFor, platformRecordStampFor, districtStampFor } = require('../../functions/lib/districtStamp.js');
  const stamp = await platformStampFor();
  const record = { courseId: 'algebra-1' };
  assert.equal(stamp('pathCoverage', record), record);
  assert.throws(() => stamp('grades', { studentId: 'S1' }), /A district's record is not written with the platform's stamp/);
  // Off, the platform record stamp is the district stamp itself (the same function's answer).
  assert.equal(String(await platformRecordStampFor()), String(await districtStampFor()));
  await withSwitches({ districtAdminGates: true }, async () => {
    assert.equal(String(await platformRecordStampFor()), String(stamp));
  });
});
