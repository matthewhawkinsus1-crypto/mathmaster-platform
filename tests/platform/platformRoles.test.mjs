// THE PLATFORM'S AND A DISTRICT'S ADMINISTRATORS, STEP 1 OF THE BUILD PLAN
// (docs/plans/2026-12-17-district-admin-build-plan.md, step 1; the work list's A1).
//
// What is held here:
//   - the switch is off as shipped, and off every sign-in's labels are exactly
//     what they were (the very object given, through signInClaims);
//   - the platform's list is empty as shipped, does not hold today's
//     administrator, and is never read by isRootAdminEmail (which makes an
//     address a teacher);
//   - the predicates refuse every half-way case: the label without the
//     address, the address without the label, a district administrator with
//     no district label or of another district, an expired staff entry;
//   - on, a platform administrator's sign-in is exactly { platformAdmin: true }:
//     no role, no district, no staff record; a district administrator's label
//     comes only from their own staff record and only with the district label;
//   - nothing in the browser imports the module.

import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { FakeFirestore, authLib, fakeAdminAuth, runServerCallable } from './helpers/serverCallableHarness.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD, signInClaims, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import {
  PLATFORM_ADMIN_EMAILS, ROLE_SWITCHES, STAFF_ROLES, isDistrictAdmin, isPlatformAdmin, isPlatformAdminClaims, isPlatformAdminEmail,
  platformAdminClaims, platformAdminEmails, roleSwitches, signInRoleClaims, staffRolesOf, standInPlatformAdminEmailsForTest,
  standInRoleSwitchesForTest,
} from '../../functions/shared/platformRoles.mjs';

const require = createRequire(import.meta.url);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HERE = resolveDistrictProfile().id;
const COMPANY = 'platform@company.example';
const TEACHER = 'teacher.rivera@school.example';
const NOW = 1_800_000_000;

const withRoles = async (switches, run) => {
  const restore = standInRoleSwitchesForTest(switches);
  try { return await run(); } finally { restore(); }
};
// Each case below that stands requestDistrictFromAccount in as off stands claimRequired (on as shipped since
// release R5) in as off with it: R5's undo comes before R2's, and with the claim required a request whose district
// is not read from the account has none.
const withTenancy = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};
const withList = async (emails, run) => {
  const restore = standInPlatformAdminEmailsForTest(emails);
  try { return await run(); } finally { restore(); }
};
const signedIn = (token) => ({ uid: 'u-1', token });

test('off as shipped; the platform list is empty and does not hold today\'s administrator', () => {
  assert.equal(ROLE_SWITCHES.issueRoleClaims, false, 'turning this on writes to sign-in accounts: the owner\'s go-ahead, in a change of its own');
  assert.equal(roleSwitches(), ROLE_SWITCHES);
  assert.deepEqual([...PLATFORM_ADMIN_EMAILS], [], 'the company account is added when the owner has created it (step 4)');
  assert.equal(platformAdminEmails(), PLATFORM_ADMIN_EMAILS);
  assert.equal(isPlatformAdminEmail(ROOT_ADMIN_EMAIL), false, 'today\'s administrator teaches and carries a district: not a platform account');
  assert.deepEqual([...STAFF_ROLES], ['districtAdmin']);
});

test('isRootAdminEmail never reads the platform list: a platform address is not made a teacher', async () => {
  await withList([COMPANY], () => {
    assert.equal(isPlatformAdminEmail(COMPANY), true);
    assert.equal(authLib.isRootAdminEmail(COMPANY), false);
  });
  const sources = ['functions/lib/auth.js', 'functions/shared/rolePolicy.mjs', 'functions/shared/rolePolicyIdentity.cjs']
    .map((file) => readFileSync(path.join(repoRoot, file), 'utf8'));
  sources.forEach((source) => assert.equal(/platformRoles|PLATFORM_ADMIN_EMAILS/.test(source), false, 'the administrator\'s identity modules do not know the platform list'));
});

test('a platform administrator: the label, a verified listed address, no role and no district; nothing less', async () => {
  await withList([COMPANY], () => {
    const good = { platformAdmin: true, email: ` ${COMPANY.toUpperCase()} `, email_verified: true };
    assert.equal(isPlatformAdmin(signedIn(good)), true);
    assert.equal(isPlatformAdmin(signedIn({ ...good, platformAdmin: undefined })), false, 'the address alone');
    assert.equal(isPlatformAdmin(signedIn({ ...good, platformAdmin: 'true' })), false, 'only the boolean');
    assert.equal(isPlatformAdmin(signedIn({ ...good, email: TEACHER })), false, 'the label alone');
    assert.equal(isPlatformAdmin(signedIn({ ...good, email_verified: false })), false, 'an unverified address is nobody\'s');
    assert.equal(isPlatformAdmin(signedIn({ ...good, district: HERE })), false, 'a platform sign-in is in no district');
    assert.equal(isPlatformAdmin(signedIn({ ...good, role: 'teacher' })), false, 'and is nobody\'s teacher');
    assert.equal(isPlatformAdmin(null), false);
    assert.equal(isPlatformAdmin({ token: good }), false, 'no uid');
  });
  assert.equal(isPlatformAdmin(signedIn({ platformAdmin: true, email: COMPANY, email_verified: true })), false, 'not on the list as shipped');
});

test('a district administrator: the label and the sign-in\'s own district label, never a guessed district', () => {
  const good = { role: 'teacher', districtAdmin: true, district: 'district-a' };
  const at = { nowSeconds: NOW };
  assert.equal(isDistrictAdmin(signedIn(good), 'district-a', at), true);
  assert.equal(isDistrictAdmin(signedIn(good), 'district-b', at), false, 'another district');
  assert.equal(isDistrictAdmin(signedIn({ ...good, district: undefined }), HERE, at), false, 'no district label: nobody\'s administrator, not the current district\'s');
  assert.equal(isDistrictAdmin(signedIn({ ...good, district: '' }), '', at), false);
  assert.equal(isDistrictAdmin(signedIn({ ...good, districtAdmin: undefined }), 'district-a', at), false, 'the district alone');
  assert.equal(isDistrictAdmin(signedIn({ ...good, districtAdmin: 'yes' }), 'district-a', at), false);
  assert.equal(isDistrictAdmin(signedIn(good), undefined, at), false);
  assert.equal(isDistrictAdmin(null, 'district-a', at), false);
  // A staff entry's sign-in ends by itself.
  assert.equal(isDistrictAdmin(signedIn({ ...good, districtEntryUntil: NOW + 60 }), 'district-a', at), true);
  assert.equal(isDistrictAdmin(signedIn({ ...good, districtEntryUntil: NOW }), 'district-a', at), false, 'expired at its time');
  assert.equal(isDistrictAdmin(signedIn({ ...good, districtEntryUntil: NOW - 1 }), 'district-a', at), false);
  assert.equal(isDistrictAdmin(signedIn({ ...good, districtEntryUntil: String(NOW + 60) }), 'district-a', at), false, 'only a number');
});

test('a staff record\'s roles are read strictly', () => {
  assert.deepEqual([...staffRolesOf({ roles: ['districtAdmin'] })], ['districtAdmin']);
  assert.deepEqual([...staffRolesOf({ roles: ['districtAdmin', 'somethingElse'] })], ['districtAdmin']);
  [null, undefined, {}, { roles: 'districtAdmin' }, { roles: { districtAdmin: true } }, { roles: ['DistrictAdmin'] }, { roles: [' districtAdmin'] }, []]
    .forEach((record) => assert.deepEqual([...staffRolesOf(record)], [], JSON.stringify(record)));
});

test('the role labels, from the record: a teacher\'s districtAdmin only with the district label; old labels never carried', () => {
  const admin = { roles: ['districtAdmin'], [DISTRICT_FIELD]: HERE };
  assert.deepEqual(signInRoleClaims({ role: 'teacher' }, admin, { districtLabelIssued: true }), { role: 'teacher', districtAdmin: true });
  // The audit's A1 finding: a record that names no district of its own is never an administrator of a guessed one.
  for (const district of [undefined, null, '', 42]) {
    assert.deepEqual(signInRoleClaims({ role: 'teacher' }, { roles: ['districtAdmin'], [DISTRICT_FIELD]: district }, { districtLabelIssued: true }), { role: 'teacher' }, `district ${JSON.stringify(district)}`);
  }
  assert.deepEqual(signInRoleClaims({ role: 'teacher' }, admin, { districtLabelIssued: false }), { role: 'teacher' }, 'never without its district');
  assert.deepEqual(signInRoleClaims({ role: 'teacher', districtAdmin: true, platformAdmin: true }, {}, { districtLabelIssued: true }), { role: 'teacher' }, 'an account\'s old labels are not carried');
  assert.deepEqual(signInRoleClaims({ role: 'student', studentId: 'S1' }, admin, { districtLabelIssued: true }), { role: 'student', studentId: 'S1' }, 'never a student');
  const cleared = {};
  assert.equal(signInRoleClaims(cleared, admin, { districtLabelIssued: true }), cleared, 'cleared claims stay cleared');
  const platform = platformAdminClaims();
  assert.equal(signInRoleClaims(platform, admin, { districtLabelIssued: true }), platform);
  assert.equal(isPlatformAdminClaims(platform), true);
  assert.equal(isPlatformAdminClaims({ platformAdmin: true, role: 'teacher' }), false);
  assert.equal(isPlatformAdminClaims({ platformAdmin: true, district: HERE }), false);
});

test('signInClaims: off, the very object given, whatever the record says; on, the labels as above, and a platform sign-in gets no district', async () => {
  const shapes = [
    { role: 'teacher' }, { role: 'teacher', admin: true, rootAdmin: true }, { role: 'teacher', districtAdmin: true },
    { role: 'student', studentId: 'S1' }, platformAdminClaims(), {},
  ];
  // The district claim stood in as off and as on: it is on as shipped since release R2.
  for (const tenancy of [{ issueDistrictClaim: false }, { issueDistrictClaim: true }]) {
    await withTenancy(tenancy, () => shapes.forEach((claims) => {
      if (!tenancy.issueDistrictClaim) assert.equal(signInClaims(claims, { roles: ['districtAdmin'], [DISTRICT_FIELD]: HERE }), claims, 'role switch off, district off: untouched');
    }));
  }
  await withRoles({ issueRoleClaims: true }, async () => {
    await withTenancy({ issueDistrictClaim: true }, () => {
      const record = { roles: ['districtAdmin'], [DISTRICT_FIELD]: HERE };
      assert.deepEqual(signInClaims({ role: 'teacher' }, record), { role: 'teacher', districtAdmin: true, [DISTRICT_FIELD]: HERE });
      assert.deepEqual(signInClaims({ role: 'teacher', districtAdmin: true }, { [DISTRICT_FIELD]: HERE }), { role: 'teacher', [DISTRICT_FIELD]: HERE });
      assert.deepEqual(signInClaims(platformAdminClaims(), null), { platformAdmin: true }, 'no district for the platform');
    });
    await withTenancy({ issueDistrictClaim: false }, () => {
      assert.deepEqual(signInClaims({ role: 'teacher' }, { roles: ['districtAdmin'], [DISTRICT_FIELD]: HERE }), { role: 'teacher' }, 'no district label, no districtAdmin');
    });
  });
});

const resolve = (db, auth, uid, token) => runServerCallable('resolveSignedInRole', { db, auth, request: { auth: { uid, token }, data: {} } });
const school = (teacherRecord = {}) => new FakeFirestore({
  teacherDirectory: { [TEACHER]: { email: TEACHER, active: true, [DISTRICT_FIELD]: HERE, ...teacherRecord } },
});

test('resolveSignedInRole off: a listed address and a teacher with a role are signed in exactly as before', async () => {
  // The district claim and the request's district stood in as off, as shipped before release R2: exactly as before.
  await withTenancy({ issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false }, () => withList([COMPANY], async () => {
    const db = school({ roles: ['districtAdmin'] });
    const auth = fakeAdminAuth();
    assert.deepEqual(await resolve(db, auth, 'uid-company', { email: COMPANY, email_verified: true }), { role: null, needsLink: true, email: COMPANY });
    assert.equal(auth.claims.has('uid-company'), false);
    await resolve(db, auth, 'uid-teacher', { email: TEACHER, email_verified: true });
    assert.deepEqual(auth.claims.get('uid-teacher'), { role: 'teacher', assignmentRepairer: false });
  }));
});

test('resolveSignedInRole, role switch off, as shipped (release R2: the district claim on): the same, and the teacher\'s claims carry the district of their staff record', async () => {
  await withList([COMPANY], async () => {
    const db = school({ roles: ['districtAdmin'] });
    const auth = fakeAdminAuth();
    assert.deepEqual(await resolve(db, auth, 'uid-company', { email: COMPANY, email_verified: true }), { role: null, needsLink: true, email: COMPANY });
    assert.equal(auth.claims.has('uid-company'), false);
    await resolve(db, auth, 'uid-teacher', { email: TEACHER, email_verified: true });
    // What R2 changes: the district. No districtAdmin while the role switch is off.
    assert.deepEqual(auth.claims.get('uid-teacher'), { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
  });
});

test('resolveSignedInRole on: the platform account is exactly { platformAdmin: true }, writes no staff record, and is not written again', async () => {
  await withRoles({ issueRoleClaims: true }, () => withTenancy({ issueDistrictClaim: true, requestDistrictFromAccount: false, claimRequired: false }, () => withList([COMPANY], async () => {
    const db = new FakeFirestore({});
    const auth = fakeAdminAuth();
    assert.deepEqual(await resolve(db, auth, 'uid-company', { email: COMPANY, email_verified: true }), { role: null, platformAdmin: true, email: COMPANY });
    assert.deepEqual(auth.claims.get('uid-company'), { platformAdmin: true });
    assert.equal((await db.collection(authLib.TEACHER_COLLECTION).doc(COMPANY).get()).exists, false, 'no staff record: never a teacher');
    auth.claims.delete('uid-company');
    await resolve(db, auth, 'uid-company', { email: COMPANY, email_verified: true, platformAdmin: true });
    assert.equal(auth.claims.has('uid-company'), false, 'already right: not written again');
    // An unverified address is nobody's.
    const unverified = await resolve(db, auth, 'uid-x', { email: COMPANY, email_verified: false });
    assert.equal(unverified.platformAdmin, undefined);
  })));
});

test('resolveSignedInRole on: a teacher\'s districtAdmin follows their own staff record, given and taken away', async () => {
  // requestDistrictFromAccount is named off: R2 ships it on, and this case is the claim without it.
  await withRoles({ issueRoleClaims: true }, () => withTenancy({ issueDistrictClaim: true, requestDistrictFromAccount: false, claimRequired: false }, async () => {
    const auth = fakeAdminAuth();
    await resolve(school({ roles: ['districtAdmin'] }), auth, 'uid-teacher', { email: TEACHER, email_verified: true });
    assert.deepEqual(auth.claims.get('uid-teacher'), { role: 'teacher', assignmentRepairer: false, districtAdmin: true, [DISTRICT_FIELD]: HERE });
    // The role leaves the record: the next start of the app takes the label away.
    await resolve(school({}), auth, 'uid-teacher', { email: TEACHER, email_verified: true, ...auth.claims.get('uid-teacher') });
    assert.deepEqual(auth.claims.get('uid-teacher'), { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
    // A staff record that lists the role and names NO district: the sign-in is the current district's (claimRequired off),
    // but the label is not given for a guessed district.
    const unstamped = new FakeFirestore({ teacherDirectory: { [TEACHER]: { email: TEACHER, active: true, roles: ['districtAdmin'] } } });
    const fresh = fakeAdminAuth();
    await resolve(unstamped, fresh, 'uid-unstamped', { email: TEACHER, email_verified: true });
    assert.deepEqual(fresh.claims.get('uid-unstamped'), { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
    // A teacher whose labels are right is not written again.
    auth.claims.delete('uid-teacher');
    await resolve(school({}), auth, 'uid-teacher', { email: TEACHER, email_verified: true, role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
    assert.equal(auth.claims.has('uid-teacher'), false);
  }));
});

test('a platform sign-in is never refused for its (absent) district\'s standing', async () => {
  const { standInDistrictAnswerReaderForTest, refuseInactiveSignIn } = require('../../functions/lib/districtRequest.js');
  const restoreReader = standInDistrictAnswerReaderForTest(async () => ({ code: 'suspended' }));
  try {
    await withTenancy({ refuseInactiveDistrict: true }, async () => {
      // Off: such claims never exist, and if they did they would be checked as any sign-in is (the skip is the switch's).
      await assert.rejects(() => refuseInactiveSignIn(platformAdminClaims(), null), /./, 'off: no skip');
      await withRoles({ issueRoleClaims: true }, () => refuseInactiveSignIn(platformAdminClaims(), null));
      await assert.rejects(() => refuseInactiveSignIn({ role: 'teacher' }, { [DISTRICT_FIELD]: HERE }), /./, 'a teacher of a suspended district is refused as before');
    });
  } finally { restoreReader(); }
});

test('nothing in the browser imports the module or districtTenancy.mjs, so it adds nothing to the first load', () => {
  const files = [];
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(js|jsx|mjs)$/.test(entry.name)) files.push(full);
  });
  walk(path.join(repoRoot, 'src'));
  assert.ok(files.length > 100);
  const importers = files.filter((file) => /platformRoles|districtTenancy\.mjs/.test(readFileSync(file, 'utf8')));
  assert.deepEqual(importers, [], 'neither the module nor districtTenancy.mjs, which reads it');
});
