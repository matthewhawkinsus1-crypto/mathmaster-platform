// CAN AN ADMINISTRATOR STILL SIGN IN AND REACH ADMINISTRATION ONCE claimRequired IS ON (RELEASE R5)? MEASURED.
//
// HOW TO RUN: npm run test:callable-boundaries:emulator (Firestore and Auth
// emulators; this file is one of that suite's).
//
// Asked by the integrator on R5's delivery (2026-12-21): the root administrator
// is the owner, and a switch that can lock them out is not released on a guess.
// Real accounts in the Auth emulator call the real callables over the callable
// protocol, with the earlier releases' server switches stood in as on (R1, R2)
// and claimRequired on, then off as the control. Each account signs in as the
// app does (resolveSignedInRole), then opens what the Administration screen
// opens (listSignInAccess, listAdminAuditLog) twice: with the token it signed
// in with (what a browser holds for up to an hour, until the token refreshes),
// and again after a refresh.
//
// Since the ruling of 2026-12-27 the refusals below happen once a SECOND district is known. While one district is
// known every one of these accounts is served, as with claimRequired off, and the labelled sign-in after the first
// stamps a staff record that names no district.
//
// MEASURED, claimRequired ON, a second district known:
//
//   THE ROOT ADMINISTRATOR
//   - staff record carrying the district: signs in and reaches Administration,
//     whatever the account carries (nothing, the role labels only, or the role
//     and the district label). A first sign-in's own token carries no role until
//     it refreshes, so Administration opens after the refresh: the same as with
//     claimRequired off.
//   - staff record naming NO district, or NO staff record at all: the sign-in is
//     REFUSED, "This account is not assigned to a district.", WHATEVER the
//     account carries. A district label on the account does not help: the
//     sign-in asks the staff record. Nothing is written: no record is created
//     and none is stamped. An account that already carries its role labels can
//     still open the two Administration lists directly (they do not ask for a
//     district), but the app signs a refused sign-in out, so the screen is not
//     reached. With claimRequired off every one of these signs in.
//
//   A DISTRICT ADMINISTRATOR (a teacher whose staff record lists
//   'districtAdmin'; the label is behind issueRoleClaims, off as shipped)
//   - with their staff record carrying the district: signs in as a teacher, with
//     claimRequired on or off; the root administrator's audit log stays refused.
//   - with NO staff record: not a teacher at all. The sign-in answers
//     "needs link" (the student link screen), with claimRequired on or off.
//     claimRequired changes nothing for them.
//
//   A TEACHER NAMED ONLY BY INITIAL_TEACHER_EMAILS (the deployed functions'
//   environment variable; no readiness line can read it)
//   - with NO staff record: REFUSED at sign-in the same way, labelled or not.
//     With claimRequired off the sign-in is served and writes their staff
//     record, with no district.
//   - with a staff record carrying the district: signs in.
//
//   A SCHOOL ADMINISTRATOR: the server has no such role (STAFF_ROLES is
//   ['districtAdmin']). There is nothing to measure.
//
// SO, BEFORE A SECOND DISTRICT: the root administrator's staff record must exist and carry the
// district. The readiness report's line "the root administrator's staff record
// exists and carries this district" (the first-release lane's, made for this
// finding) reads NOT READY otherwise. Every address in the deployed
// INITIAL_TEACHER_EMAILS needs a staff record carrying the district too, and
// that is the operator's check by hand.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { adminAuth, browser, db, repo, shutdown } from './callableHost.mjs';
import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../../functions/shared/districtTenancy.mjs';
import { standInRoleSwitchesForTest } from '../../../functions/shared/platformRoles.mjs';
import { CURRENT_DISTRICT_ID } from '../../../functions/shared/districtProfileData.mjs';

const requireFunctions = createRequire(path.join(repo, 'functions/package.json'));
const { clearAccountRecordCache } = requireFunctions('./lib/districtRequest.js');
const { clearDistrictRecordCache } = requireFunctions('./lib/districtRecords.js');
const A = CURRENT_DISTRICT_ID;
const PASSWORD = 'emulator-only-password';
const EARLIER = Object.freeze({ stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, requestDistrictFromAccount: true });
const ROOT_LABELS = Object.freeze({ role: 'teacher', admin: true, rootAdmin: true });
const made = { docs: new Set(), uids: new Set() };
let n = 0;
/** What a call ended in, in a few words. */
const outcome = async (promise) => {
  try {
    const data = await promise;
    if (data?.needsLink) return 'needs link';
    if (data?.role === 'teacher') return data.rootAdmin ? 'served: root administrator' : 'served: teacher';
    return 'served';
  } catch (error) {
    return `refused: ${String(error.message).split(' (')[0]}`;
  }
};
const scenario = async (email, record, claims) => {
  const existing = await adminAuth.getUserByEmail(email).catch(() => null);
  if (existing) await adminAuth.deleteUser(existing.uid);
  await db.doc(`teacherDirectory/${email}`).delete();
  if (record) { await db.doc(`teacherDirectory/${email}`).set(record); }
  made.docs.add(`teacherDirectory/${email}`);
  const user = await adminAuth.createUser({ email, password: PASSWORD, emailVerified: true });
  made.uids.add(user.uid);
  if (claims) await adminAuth.setCustomUserClaims(user.uid, claims);
  const client = browser(`adm-${n += 1}`);
  const credential = await signInWithEmailAndPassword(client.auth, email, PASSWORD);
  clearAccountRecordCache?.();
  const seen = { email };
  seen.signIn = await outcome(client.call('resolveSignedInRole', {}));
  seen.beforeRefresh = { list: await outcome(client.call('listSignInAccess', {})), audit: await outcome(client.call('listAdminAuditLog', {})) };
  await credential.user.getIdToken(true);
  clearAccountRecordCache?.();
  seen.afterRefresh = { again: await outcome(client.call('resolveSignedInRole', {})), list: await outcome(client.call('listSignInAccess', {})), audit: await outcome(client.call('listAdminAuditLog', {})) };
  const account = (await adminAuth.getUser(user.uid)).customClaims ?? {};
  const stored = (await db.doc(`teacherDirectory/${email}`).get()).data() ?? null;
  seen.accountDistrict = account[DISTRICT_FIELD] ?? null;
  seen.districtAdminLabel = account.districtAdmin === true;
  seen.record = stored === null ? 'none' : (stored[DISTRICT_FIELD] ?? 'no district');
  return seen;
};
after(async () => {
  await Promise.all([...made.docs].map((p) => db.doc(p).delete()));
  await Promise.all([...made.uids].map((uid) => adminAuth.deleteUser(uid).catch(() => {})));
  await shutdown();
});
/** One scenario in one line, as EXPECTED holds it. */
const inWords = (v) => {
  // The administrator-only refusal ends by naming the account signed in (the base's fingerprint change): exactly this one.
  const short = (text) => text
    .replace(`. You are signed in as ${v.email}. Sign in with the administrator's account.`, '')
    .replace('refused: This account is not assigned to a district.', 'REFUSED, not assigned to a district')
    .replace('refused: This action is restricted to the MathMaster root administrator', 'refused, root administrator only')
    .replace('refused: Only a teacher can make this change.', 'refused, teachers only');
  return `sign-in ${short(v.signIn)}; held token: list ${short(v.beforeRefresh.list)}, audit ${short(v.beforeRefresh.audit)}; `
    + `refreshed: sign-in ${short(v.afterRefresh.again)}, list ${short(v.afterRefresh.list)}, audit ${short(v.afterRefresh.audit)}; `
    + `account district ${v.accountDistrict ?? 'none'}${v.districtAdminLabel ? ', districtAdmin label' : ''}; staff record ${v.record}`;
};

const EXPECTED = Object.freeze({
  'claimRequired=true, a second district known': {
    'root admin, stamped record, unlabelled':
      'sign-in served: root administrator; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record tx-desoto',
    'root admin, stamped record, role labels only':
      'sign-in served: root administrator; held token: list served, audit served; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record tx-desoto',
    'root admin, stamped record, labelled':
      'sign-in served: root administrator; held token: list served, audit served; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record tx-desoto',
    'root admin, record with no district, unlabelled':
      'sign-in REFUSED, not assigned to a district; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in REFUSED, not assigned to a district, list refused, teachers only, audit refused, root administrator only; account district none; staff record no district',
    'root admin, record with no district, role labels only':
      'sign-in REFUSED, not assigned to a district; held token: list served, audit served; refreshed: sign-in REFUSED, not assigned to a district, list served, audit served; account district none; staff record no district',
    'root admin, record with no district, labelled':
      'sign-in REFUSED, not assigned to a district; held token: list served, audit served; refreshed: sign-in REFUSED, not assigned to a district, list served, audit served; account district tx-desoto; staff record no district',
    'root admin, no record, unlabelled':
      'sign-in REFUSED, not assigned to a district; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in REFUSED, not assigned to a district, list refused, teachers only, audit refused, root administrator only; account district none; staff record none',
    'root admin, no record, role labels only':
      'sign-in REFUSED, not assigned to a district; held token: list served, audit served; refreshed: sign-in REFUSED, not assigned to a district, list served, audit served; account district none; staff record none',
    'root admin, no record, labelled':
      'sign-in REFUSED, not assigned to a district; held token: list served, audit served; refreshed: sign-in REFUSED, not assigned to a district, list served, audit served; account district tx-desoto; staff record none',
    'district admin (issueRoleClaims false), stamped record with the role, unlabelled':
      'sign-in served: teacher; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: teacher, list served, audit refused, root administrator only; account district tx-desoto; staff record tx-desoto',
    'district admin (issueRoleClaims false), no record, labelled districtAdmin':
      'sign-in needs link; held token: list served, audit refused, root administrator only; refreshed: sign-in needs link, list served, audit refused, root administrator only; account district tx-desoto, districtAdmin label; staff record none',
    'district admin (issueRoleClaims false), no record, unlabelled':
      'sign-in needs link; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in needs link, list refused, teachers only, audit refused, root administrator only; account district none; staff record none',
    'district admin (issueRoleClaims true), stamped record with the role, unlabelled':
      'sign-in served: teacher; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: teacher, list served, audit refused, root administrator only; account district tx-desoto, districtAdmin label; staff record tx-desoto',
    'district admin (issueRoleClaims true), no record, labelled districtAdmin':
      'sign-in needs link; held token: list served, audit refused, root administrator only; refreshed: sign-in needs link, list served, audit refused, root administrator only; account district tx-desoto, districtAdmin label; staff record none',
    'district admin (issueRoleClaims true), no record, unlabelled':
      'sign-in needs link; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in needs link, list refused, teachers only, audit refused, root administrator only; account district none; staff record none',
    'INITIAL_TEACHER_EMAILS teacher, no record, unlabelled':
      'sign-in REFUSED, not assigned to a district; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in REFUSED, not assigned to a district, list refused, teachers only, audit refused, root administrator only; account district none; staff record none',
    'INITIAL_TEACHER_EMAILS teacher, no record, labelled':
      'sign-in REFUSED, not assigned to a district; held token: list served, audit refused, root administrator only; refreshed: sign-in REFUSED, not assigned to a district, list served, audit refused, root administrator only; account district tx-desoto; staff record none',
    'INITIAL_TEACHER_EMAILS teacher, stamped record, unlabelled':
      'sign-in served: teacher; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: teacher, list served, audit refused, root administrator only; account district tx-desoto; staff record tx-desoto',
  },
  'claimRequired=false': {
    'root admin, stamped record, unlabelled':
      'sign-in served: root administrator; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record tx-desoto',
    'root admin, stamped record, role labels only':
      'sign-in served: root administrator; held token: list served, audit served; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record tx-desoto',
    'root admin, stamped record, labelled':
      'sign-in served: root administrator; held token: list served, audit served; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record tx-desoto',
    'root admin, record with no district, unlabelled':
      'sign-in served: root administrator; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record no district',
    'root admin, record with no district, role labels only':
      'sign-in served: root administrator; held token: list served, audit served; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record no district',
    'root admin, record with no district, labelled':
      'sign-in served: root administrator; held token: list served, audit served; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record no district',
    'root admin, no record, unlabelled':
      'sign-in served: root administrator; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record no district',
    'root admin, no record, role labels only':
      'sign-in served: root administrator; held token: list served, audit served; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record no district',
    'root admin, no record, labelled':
      'sign-in served: root administrator; held token: list served, audit served; refreshed: sign-in served: root administrator, list served, audit served; account district tx-desoto; staff record no district',
    'district admin (issueRoleClaims false), stamped record with the role, unlabelled':
      'sign-in served: teacher; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: teacher, list served, audit refused, root administrator only; account district tx-desoto; staff record tx-desoto',
    'district admin (issueRoleClaims false), no record, labelled districtAdmin':
      'sign-in needs link; held token: list served, audit refused, root administrator only; refreshed: sign-in needs link, list served, audit refused, root administrator only; account district tx-desoto, districtAdmin label; staff record none',
    'district admin (issueRoleClaims false), no record, unlabelled':
      'sign-in needs link; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in needs link, list refused, teachers only, audit refused, root administrator only; account district none; staff record none',
    'district admin (issueRoleClaims true), stamped record with the role, unlabelled':
      'sign-in served: teacher; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: teacher, list served, audit refused, root administrator only; account district tx-desoto, districtAdmin label; staff record tx-desoto',
    'district admin (issueRoleClaims true), no record, labelled districtAdmin':
      'sign-in needs link; held token: list served, audit refused, root administrator only; refreshed: sign-in needs link, list served, audit refused, root administrator only; account district tx-desoto, districtAdmin label; staff record none',
    'district admin (issueRoleClaims true), no record, unlabelled':
      'sign-in needs link; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in needs link, list refused, teachers only, audit refused, root administrator only; account district none; staff record none',
    'INITIAL_TEACHER_EMAILS teacher, no record, unlabelled':
      'sign-in served: teacher; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: teacher, list served, audit refused, root administrator only; account district tx-desoto; staff record no district',
    'INITIAL_TEACHER_EMAILS teacher, no record, labelled':
      'sign-in served: teacher; held token: list served, audit refused, root administrator only; refreshed: sign-in served: teacher, list served, audit refused, root administrator only; account district tx-desoto; staff record no district',
    'INITIAL_TEACHER_EMAILS teacher, stamped record, unlabelled':
      'sign-in served: teacher; held token: list refused, teachers only, audit refused, root administrator only; refreshed: sign-in served: teacher, list served, audit refused, root administrator only; account district tx-desoto; staff record tx-desoto',
  },
});

// While one district is known every account is served exactly as with claimRequired off. One difference: the sign-in
// after the refresh carries the label the first one gave, so it stamps a staff record that names no district.
const expectedFor = (key) => EXPECTED[key] ?? Object.fromEntries(Object.entries(EXPECTED['claimRequired=false'])
  .map(([name, words]) => [name, words.replace(/staff record no district$/, `staff record ${A}`)]));

const measured = {};
const rootRecord = (district) => ({ email: ROOT_ADMIN_EMAIL, active: true, accessLevel: 'rootAdmin', ...(district ? { [DISTRICT_FIELD]: district } : {}) });
const staff = (email, extra) => ({ email, active: true, accessLevel: 'teacher', ...extra });
const SECOND_DISTRICT_RECORD = 'districts/a-second-district';
for (const [key, title, claimRequired, secondDistrict] of [
  ['claimRequired=true, a second district known', 'ON (release R5), a second district known', true, true],
  ['claimRequired=true, one district known', 'ON (release R5), while one district is known', true, false],
  ['claimRequired=false', 'OFF (the control, and the way back)', false, false],
]) {
  test(`claimRequired ${title}: the root administrator and a district administrator, with a staff record and without one, on the held token and after a refresh`, async () => {
    const restore = standInDistrictTenancyForTest({ ...EARLIER, claimRequired });
    if (secondDistrict) await db.doc(SECOND_DISTRICT_RECORD).set({ status: 'active' });
    clearDistrictRecordCache();
    const m = measured[key] = {};
    try {
      for (const [recName, record] of [['stamped record', rootRecord(A)], ['record with no district', rootRecord()], ['no record', null]]) {
        for (const [accName, claims] of [['unlabelled', null], ['role labels only', ROOT_LABELS], ['labelled', { ...ROOT_LABELS, [DISTRICT_FIELD]: A }]]) {
          // eslint-disable-next-line no-await-in-loop
          m[`root admin, ${recName}, ${accName}`] = await scenario(ROOT_ADMIN_EMAIL, record, claims);
        }
      }
      // A teacher named only by INITIAL_TEACHER_EMAILS (the deployed functions' environment variable: an address
      // allowed to become a teacher before anyone has invited them), as the lead asked on 2026-12-21.
      const bootstrap = 'bootstrap.teacher@claim-required.test';
      const environmentBefore = process.env.INITIAL_TEACHER_EMAILS;
      process.env.INITIAL_TEACHER_EMAILS = bootstrap;
      try {
        m['INITIAL_TEACHER_EMAILS teacher, no record, unlabelled'] = await scenario(bootstrap, null, null);
        m['INITIAL_TEACHER_EMAILS teacher, no record, labelled'] = await scenario(bootstrap, null, { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: A });
        m['INITIAL_TEACHER_EMAILS teacher, stamped record, unlabelled'] = await scenario(bootstrap, staff(bootstrap, { [DISTRICT_FIELD]: A }), null);
      } finally {
        if (environmentBefore === undefined) delete process.env.INITIAL_TEACHER_EMAILS; else process.env.INITIAL_TEACHER_EMAILS = environmentBefore;
      }
      for (const roleSwitch of [false, true]) {
        const undo = standInRoleSwitchesForTest({ issueRoleClaims: roleSwitch });
        try {
          const da = 'district.admin@claim-required.test';
          // eslint-disable-next-line no-await-in-loop
          m[`district admin (issueRoleClaims ${roleSwitch}), stamped record with the role, unlabelled`] = await scenario(da, staff(da, { [DISTRICT_FIELD]: A, roles: ['districtAdmin'] }), null);
          // eslint-disable-next-line no-await-in-loop
          m[`district admin (issueRoleClaims ${roleSwitch}), no record, labelled districtAdmin`] = await scenario(da, null, { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: A, districtAdmin: true });
          // eslint-disable-next-line no-await-in-loop
          m[`district admin (issueRoleClaims ${roleSwitch}), no record, unlabelled`] = await scenario(da, null, null);
        } finally { undo(); }
      }
    } finally {
      restore();
      await db.doc(SECOND_DISTRICT_RECORD).delete();
      clearDistrictRecordCache();
    }
    const words = Object.fromEntries(Object.entries(m).map(([name, seen]) => [name, inWords(seen)]));
    if (process.env.PRINT_MEASURED) console.log(`MEASURED ${key} ${JSON.stringify(words)}`);
    assert.deepEqual(words, expectedFor(key));
  });
}
