// DEACTIVATION TELLS THE TRUTH, AND EVERY STUDENT SIGN-IN PATH REFUSES A DEACTIVATED ROW (slice DEACT, items 1 and 2).
//
// Run as written through the server callable harness (tests/platform/helpers/serverCallableHarness.mjs):
//   1. setStudentAccountStatus counts only the revokes that succeeded, and names every sign-in account it could not
//      change in accountsNotChanged ({ account, step, notFound, code }): "no such account" is notFound, nothing to
//      change; any other error is a failure, with its code. The audit entry carries the same. The roster row's status
//      is written either way.
//   2. resolveSignedInRole (both student branches) and linkGoogleAccount refuse a roster row whose status is
//      "disabled" exactly as studentSignIn refuses it: the same code and the same message, compared with the one
//      studentSignIn itself gives here. An active row, or a row with no status, is unaffected.
// And the class screen's sentence (src/components/admin/accountStatusMessage.js).
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

import { FakeFirestore, authLib, fakeAdminAuth, runServerCallable } from './helpers/serverCallableHarness.mjs';
import { accountStatusMessage } from '../../src/components/admin/accountStatusMessage.js';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const STUDENT = '734120';
const KEY = authLib.studentIdKey(STUDENT);
const PIN = '4826';
const EMAIL = 'ines.vantwest@students.example';
const GOOGLE_UID = 'google-uid-ines';
const OLD_GOOGLE_UID = 'google-uid-ines-deleted';
const JOIN_CODE = 'PER5XQ';
const HERE = resolveDistrictProfile().id;

const admin = (data) => ({ auth: { uid: 'uid-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } }, data });
const google = (uid = GOOGLE_UID, extra = {}) => ({ auth: { uid, token: { email: EMAIL, email_verified: true, ...extra } }, data: {} });

// The student's class, stamped with the district as the backfill stamps every class, and taught by the teacher the
// row names (as the server writes the row: classModel membershipFieldsFor). As shipped (R2) a student's district is
// their class's, and only when the row's teacher teaches it (functions/lib/districtRequest.js studentRecordFromClass):
// a row naming no class is refused for that before its status is looked at, which is not what these tests are about.
const CLASS_ID = 'class-period-5';
const TEACHER_EMAIL = 'teacher.period5@school.example';
const seed = ({ status = 'active', directoryUids = [GOOGLE_UID] } = {}) => new FakeFirestore({
  classes: { [CLASS_ID]: { name: 'Algebra 1', period: '5', teacherOfRecord: TEACHER_EMAIL, status: 'active', [DISTRICT_FIELD]: HERE } },
  grades: { [STUDENT]: { studentId: STUDENT, classId: CLASS_ID, classPeriod: '5', assignedTeacherEmail: TEACHER_EMAIL, firstName: 'Ines', lastName: 'Vantwest', ...(status === null ? {} : { status }) } },
  [authLib.DIRECTORY_COLLECTION]: Object.fromEntries(directoryUids.map((uid, index) => [index === 0 ? EMAIL : `other.${index}@students.example`, { email: EMAIL, studentId: STUDENT, uid }])),
  [authLib.CREDENTIALS_COLLECTION]: { [KEY]: { studentIdKey: KEY, ...authLib.hashPasscode(PIN), resetRequired: false } },
  [authLib.JOIN_CODE_COLLECTION]: { [JOIN_CODE]: { code: JOIN_CODE, classId: CLASS_ID, classPeriod: '5', active: true, [DISTRICT_FIELD]: HERE } },
});

/** An Auth stand-in that also disables and revokes, recording each, and fails where told. */
const accountsAuth = ({ users = [GOOGLE_UID], fail = {}, byAddress = [] } = {}) => {
  const auth = fakeAdminAuth();
  auth.disabled = new Map();
  auth.revoked = [];
  const failWith = (step, uid) => {
    const code = fail[`${step}:${uid}`];
    if (code) throw Object.assign(new Error(code), { code });
  };
  users.forEach((uid) => auth.users.add(uid));
  // The accounts getUsers can find by address (DEACT 4(b)): { uid, email, emailVerified, customClaims }, each also an account.
  byAddress.forEach(({ uid }) => auth.users.add(uid));
  auth.lookups = [];
  auth.getUsers = async (identifiers) => {
    auth.lookups.push(identifiers);
    failWith('lookup', identifiers[0]?.email);
    const wanted = identifiers.map((identifier) => identifier.email);
    return { users: byAddress.filter((account) => wanted.includes(account.lookedUpAs ?? account.email)), notFound: [] };
  };

  auth.updateUser = async (uid, { disabled }) => {
    failWith('update', uid);
    if (!auth.users.has(uid)) throw Object.assign(new Error('no user'), { code: 'auth/user-not-found' });
    auth.disabled.set(uid, disabled);
    return { uid, disabled };
  };
  auth.revokeRefreshTokens = async (uid) => {
    failWith('revoke', uid);
    if (!auth.users.has(uid)) throw Object.assign(new Error('no user'), { code: 'auth/user-not-found' });
    auth.revoked.push(uid);
  };
  return auth;
};

const auditOf = (db, action) => [...db.docsOf(authLib.ADMIN_AUDIT_COLLECTION).values()].filter((entry) => entry?.action === action);

/** studentSignIn's own refusal of a deactivated row, here: the code and message every other path must give. */
const pinRefusal = async () => {
  const db = seed({ status: 'disabled' });
  return runServerCallable('studentSignIn', { db, auth: fakeAdminAuth(), request: { data: { studentId: STUDENT, passcode: PIN } } }).then(
    () => assert.fail('studentSignIn accepted a deactivated row'),
    (error) => ({ code: error.code, message: error.message }),
  );
};

test('1a. deactivation: the Google account found is disabled and its sessions ended; one not found is named, not counted', async () => {
  const db = seed({ directoryUids: [GOOGLE_UID, OLD_GOOGLE_UID] });
  const auth = accountsAuth();
  const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.equal(reply.status, 'disabled');
  assert.equal(reply.sessionsRevoked, 1, 'only the revoke that succeeded is counted (it was 2: every id in the directory)');
  // (Since DEACT 4(a), the PIN account is asked too; this student never signed in with a PIN, so it is not found.)
  // (Since DEACT 4(b), an account id not found is looked for by its row's address; nothing has that address here.)
  assert.deepEqual(reply.accountsNotChanged, [{ account: 'google', step: 'disable', notFound: true, byAddress: true }, { account: 'pin', step: 'endSessions', notFound: true }]);
  assert.deepEqual(auth.lookups, [[{ email: 'other.1@students.example' }]]);
  assert.equal(auth.disabled.get(GOOGLE_UID), true);
  assert.deepEqual(auth.revoked, [GOOGLE_UID]);
  assert.equal(db.data('grades', STUDENT).status, 'disabled');
  const [entry] = auditOf(db, 'student_account_deactivated');
  assert.deepEqual(entry.details, { sessionsRevoked: 1, accountsNotChanged: [{ account: 'google', step: 'disable', notFound: true, byAddress: true }, { account: 'pin', step: 'endSessions', notFound: true }] });
});

test('1b. deactivation: a failure to disable is not swallowed; the row is deactivated anyway, and no session is counted', async () => {
  const db = seed();
  const auth = accountsAuth({ fail: { [`update:${GOOGLE_UID}`]: 'auth/internal-error' } });
  const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.equal(reply.sessionsRevoked, 0);
  assert.deepEqual(reply.accountsNotChanged, [{ account: 'google', step: 'disable', notFound: false, code: 'auth/internal-error' }, { account: 'pin', step: 'endSessions', notFound: true }]);
  assert.equal(auth.disabled.has(GOOGLE_UID), false);
  assert.deepEqual(auth.revoked, [], 'an account that could not be disabled is not revoked either (as combineStudentAccounts)');
  assert.equal(db.data('grades', STUDENT).status, 'disabled', 'the roster row is deactivated either way');
});

test('1c. deactivation: disabled but its sessions not ended is named as endSessions, and not counted', async () => {
  const db = seed();
  const auth = accountsAuth({ fail: { [`revoke:${GOOGLE_UID}`]: 'auth/quota-exceeded' } });
  const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.equal(reply.sessionsRevoked, 0);
  assert.deepEqual(reply.accountsNotChanged, [{ account: 'google', step: 'endSessions', notFound: false, code: 'auth/quota-exceeded' }, { account: 'pin', step: 'endSessions', notFound: true }]);
  assert.equal(auth.disabled.get(GOOGLE_UID), true);
});

test('1d. reactivation turns the Google account on again; a failure says "enable"; no sessions are counted', async () => {
  const db = seed({ status: 'disabled' });
  const auth = accountsAuth();
  auth.disabled.set(GOOGLE_UID, true);
  const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: true }) });
  assert.equal(reply.status, 'active');
  assert.equal(reply.sessionsRevoked, 0);
  assert.deepEqual(reply.accountsNotChanged, []);
  assert.equal(auth.disabled.get(GOOGLE_UID), false);
  assert.deepEqual(auth.revoked, []);
  const failing = accountsAuth({ fail: { [`update:${GOOGLE_UID}`]: 'auth/internal-error' } });
  const again = await runServerCallable('setStudentAccountStatus', { db: seed({ status: 'disabled' }), auth: failing, request: admin({ studentId: STUDENT, active: true }) });
  assert.deepEqual(again.accountsNotChanged, [{ account: 'google', step: 'enable', notFound: false, code: 'auth/internal-error' }]);
});

test('2a. a deactivated row: the Google sign-in (no student label yet) is refused exactly as the PIN sign-in, and gets no claims', async () => {
  const expected = await pinRefusal();
  assert.equal(expected.code, 'permission-denied');
  const db = seed({ status: 'disabled' });
  const auth = fakeAdminAuth();
  await assert.rejects(runServerCallable('resolveSignedInRole', { db, auth, request: google() }), (error) => {
    assert.deepEqual({ code: error.code, message: error.message }, expected);
    return true;
  });
  assert.equal(auth.claims.has(GOOGLE_UID), false, 'no student label is given');
});

test('2b. a deactivated row: a token already labelled student (the custom-token branch) is refused the same way', async () => {
  const expected = await pinRefusal();
  const db = seed({ status: 'disabled' });
  await assert.rejects(
    runServerCallable('resolveSignedInRole', { db, auth: fakeAdminAuth(), request: { auth: { uid: `student:${KEY}`, token: { role: 'student', studentId: STUDENT } }, data: {} } }),
    (error) => { assert.deepEqual({ code: error.code, message: error.message }, expected); return true; },
  );
});

test('2c. a deactivated row: linking a Google account is refused the same way, after the class code, and nothing is linked', async () => {
  const expected = await pinRefusal();
  const db = seed({ status: 'disabled', directoryUids: [] });
  const auth = fakeAdminAuth();
  await assert.rejects(
    runServerCallable('linkGoogleAccount', { db, auth, request: { auth: { uid: GOOGLE_UID, token: { email: EMAIL, email_verified: true, firebase: { sign_in_provider: 'google.com' } } }, data: { studentId: STUDENT, classCode: JOIN_CODE } } }),
    (error) => { assert.deepEqual({ code: error.code, message: error.message }, expected); return true; },
  );
  assert.equal(db.data(authLib.DIRECTORY_COLLECTION, EMAIL), undefined, 'no link is written');
  assert.equal(db.data('grades', STUDENT).linkedEmail, undefined);
  assert.equal(auth.claims.has(GOOGLE_UID), false);
});

for (const [label, status] of [['active', 'active'], ['with no status', null]]) {
  test(`2d. an ${label} row is unaffected: Google sign-in, the labelled token, and the PIN sign-in all go in as before`, async () => {
    const db = seed({ status });
    const auth = fakeAdminAuth();
    assert.deepEqual(await runServerCallable('resolveSignedInRole', { db, auth, request: google() }), { role: 'student', studentId: STUDENT, classPeriod: '5' });
    // As shipped (R2, issueDistrictClaim) the student label also carries the district, their class's.
    assert.deepEqual(auth.claims.get(GOOGLE_UID), { role: 'student', studentId: STUDENT, [DISTRICT_FIELD]: HERE });
    assert.deepEqual(
      await runServerCallable('resolveSignedInRole', { db, auth, request: { auth: { uid: GOOGLE_UID, token: { role: 'student', studentId: STUDENT } }, data: {} } }),
      { role: 'student', studentId: STUDENT, classPeriod: '5' },
    );
    const pin = await runServerCallable('studentSignIn', { db, auth, request: { data: { studentId: STUDENT, passcode: PIN } } });
    assert.equal(pin.studentId, STUDENT);
  });
}

test('2e. linking an active row still works, and records the link', async () => {
  const db = seed({ directoryUids: [] });
  const auth = fakeAdminAuth();
  const linked = await runServerCallable('linkGoogleAccount', { db, auth, request: { auth: { uid: GOOGLE_UID, token: { email: EMAIL, email_verified: true, firebase: { sign_in_provider: 'google.com' } } }, data: { studentId: STUDENT, classCode: JOIN_CODE, passcode: PIN } } });
  assert.equal(linked.studentId, STUDENT);
  assert.equal(db.data(authLib.DIRECTORY_COLLECTION, EMAIL).uid, GOOGLE_UID);
});

test('3. the class screen: the change, and only real failures, counted and named', () => {
  const label = 'Ines Vantwest (734120)';
  assert.equal(accountStatusMessage(label, false, { accountsNotChanged: [] }), 'Ines Vantwest (734120) is deactivated. Records kept.');
  assert.equal(accountStatusMessage(label, true, {}), 'Ines Vantwest (734120) can sign in again.');
  assert.equal(accountStatusMessage(label, false, { accountsNotChanged: [{ account: 'google', step: 'disable', notFound: true }] }), 'Ines Vantwest (734120) is deactivated. Records kept.', 'no such account is not shown');
  assert.equal(
    accountStatusMessage(label, false, { accountsNotChanged: [{ account: 'google', step: 'disable', notFound: false, code: 'auth/internal-error' }, { account: 'google', step: 'disable', notFound: true }] }),
    'Ines Vantwest (734120) is deactivated. Records kept. 1 sign-in account could not be turned off (auth/internal-error). The roster row is deactivated.',
  );
  assert.equal(
    accountStatusMessage(label, true, { accountsNotChanged: [{ account: 'google', step: 'enable', notFound: false, code: 'a' }, { account: 'pin', step: 'enable', notFound: false, code: 'b' }] }),
    'Ines Vantwest (734120) can sign in again. 2 sign-in accounts could not be turned on again (a, b). The roster row is active.',
  );
});

// DEACT 4(a): the ID-and-PIN account's sessions end on deactivation; it is revoked, never disabled, so reactivation
// has nothing to turn back on, and the next PIN sign-in after reactivation works.
const PIN_UID = `student:${KEY}`;

test('4a-1. deactivation ends the PIN account\'s sessions too, counts it, and never disables it', async () => {
  const db = seed({ directoryUids: [] });
  const auth = accountsAuth({ users: [PIN_UID] });
  const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.equal(reply.sessionsRevoked, 1);
  assert.deepEqual(reply.accountsNotChanged, []);
  assert.deepEqual(auth.revoked, [PIN_UID]);
  assert.equal(auth.disabled.has(PIN_UID), false, 'revoked, not disabled');
});

test('4a-2. a failure to end the PIN account\'s sessions is named, not counted', async () => {
  const db = seed({ directoryUids: [] });
  const auth = accountsAuth({ users: [PIN_UID], fail: { [`revoke:${PIN_UID}`]: 'auth/internal-error' } });
  const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.equal(reply.sessionsRevoked, 0);
  assert.deepEqual(reply.accountsNotChanged, [{ account: 'pin', step: 'endSessions', notFound: false, code: 'auth/internal-error' }]);
});

test('4a-3. the round trip: deactivated, the PIN sign-in is refused; reactivated, it works, and the PIN account was never touched again', async () => {
  const db = seed({ directoryUids: [GOOGLE_UID] });
  const auth = accountsAuth({ users: [GOOGLE_UID, PIN_UID] });
  const off = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.equal(off.sessionsRevoked, 2, 'the Google account and the PIN account');
  assert.deepEqual(auth.revoked, [GOOGLE_UID, PIN_UID]);
  await assert.rejects(runServerCallable('studentSignIn', { db, auth, request: { data: { studentId: STUDENT, passcode: PIN } } }), (error) => error.code === 'permission-denied');
  const on = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: true }) });
  assert.deepEqual(on.accountsNotChanged, []);
  assert.equal(auth.disabled.get(GOOGLE_UID), false, 'the Google account is on again');
  assert.equal(auth.disabled.has(PIN_UID), false, 'the PIN account was never disabled, so there is nothing to turn back on');
  assert.deepEqual(auth.revoked, [GOOGLE_UID, PIN_UID], 'reactivation revokes nothing');
  const pin = await runServerCallable('studentSignIn', { db, auth, request: { data: { studentId: STUDENT, passcode: PIN } } });
  assert.equal(pin.studentId, STUDENT);
});

// DEACT 4(b): a directory row whose account no longer exists. The student signed in with Google again after the
// accounts were lost (a restore without the sign-in accounts): a new account, the same address. It is found by that
// address and changed only when it is certainly this student's; anything else changes nothing and is named.
const NEW_GOOGLE_UID = 'google-uid-ines-after-restore';
const account = (extra = {}) => ({ uid: NEW_GOOGLE_UID, email: EMAIL, emailVerified: true, customClaims: { role: 'student', studentId: STUDENT }, ...extra });
const PIN_NOT_FOUND = { account: 'pin', step: 'endSessions', notFound: true };

for (const [label, found] of [['labelled as this student', account()], ['with no label yet', account({ customClaims: undefined })], ['with an address in other letter case', account({ email: 'Ines.VanTwest@Students.Example' })]]) {
  test(`4b-1. deactivation finds the student's new account by address (${label}), disables it and ends its sessions`, async () => {
    const db = seed({ directoryUids: [OLD_GOOGLE_UID] });
    const auth = accountsAuth({ users: [], byAddress: [{ ...found, lookedUpAs: EMAIL }] });
    const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
    assert.deepEqual(auth.lookups, [[{ email: EMAIL }]]);
    assert.equal(auth.disabled.get(NEW_GOOGLE_UID), true);
    assert.deepEqual(auth.revoked, [NEW_GOOGLE_UID]);
    assert.equal(reply.sessionsRevoked, 1);
    assert.deepEqual(reply.accountsNotChanged, [PIN_NOT_FOUND]);
    assert.equal(db.data(authLib.DIRECTORY_COLLECTION, EMAIL).uid, OLD_GOOGLE_UID, 'the directory row is not rewritten');
  });
}

const refusals = [
  ['no account has the address', [], { notFound: true }],
  ['more than one account has it', [account(), account({ uid: 'google-uid-twin' })], { code: 'more than one account has this address' }],
  ['the address is not verified', [account({ emailVerified: false })], { code: 'the address is not verified' }],
  ['the account found has another address', [account({ email: 'someone.else@students.example', lookedUpAs: EMAIL })], { code: 'the address is not verified' }],
  ['a teacher\'s account', [account({ customClaims: { role: 'teacher' } })], { code: 'not a student\'s account' }],
  ['a campus administrator\'s account', [account({ customClaims: { role: 'campusAdmin' } })], { code: 'not a student\'s account' }],
  ['an administrator label', [account({ customClaims: { role: 'student', studentId: STUDENT, admin: true } })], { code: 'not a student\'s account' }],
  ['the root administrator label', [account({ customClaims: { rootAdmin: true } })], { code: 'not a student\'s account' }],
  ['another student\'s account', [account({ customClaims: { role: 'student', studentId: '734121' } })], { code: 'another student\'s account' }],
  ['an account of another district', [account({ customClaims: { role: 'student', studentId: STUDENT, district: 'another-district' } })], { code: 'an account of another district' }],
];
for (const [label, found, why] of refusals) {
  test(`4b-2. deactivation changes nothing, and names it, when ${label}`, async () => {
    const db = seed({ directoryUids: [OLD_GOOGLE_UID] });
    const auth = accountsAuth({ users: [], byAddress: found });
    const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
    assert.equal(auth.disabled.size, 0, 'nothing is disabled');
    assert.deepEqual(auth.revoked, [], 'no session is ended');
    assert.equal(reply.sessionsRevoked, 0);
    assert.deepEqual(reply.accountsNotChanged, [{ account: 'google', step: 'disable', notFound: why.notFound === true, byAddress: true, ...(why.code ? { code: why.code } : {}) }, PIN_NOT_FOUND]);
    assert.equal(db.data('grades', STUDENT).status, 'disabled', 'the roster row is deactivated either way');
  });
}

test('4b-2. deactivation changes nothing when the address is a staff member\'s (a teacher directory row)', async () => {
  const db = seed({ directoryUids: [OLD_GOOGLE_UID] });
  db.collection(authLib.TEACHER_COLLECTION).doc(EMAIL).set({ email: EMAIL, role: 'teacher' });
  const auth = accountsAuth({ users: [], byAddress: [account({ customClaims: undefined })] });
  const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.equal(auth.disabled.size, 0);
  assert.deepEqual(reply.accountsNotChanged, [{ account: 'google', step: 'disable', notFound: false, byAddress: true, code: 'a staff address' }, PIN_NOT_FOUND]);
});

test('4b-2. a lookup that fails changes nothing and is named with its code', async () => {
  const db = seed({ directoryUids: [OLD_GOOGLE_UID] });
  const auth = accountsAuth({ users: [], byAddress: [account()], fail: { [`lookup:${EMAIL}`]: 'auth/internal-error' } });
  const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.equal(auth.disabled.size, 0);
  assert.deepEqual(reply.accountsNotChanged, [{ account: 'google', step: 'disable', notFound: false, byAddress: true, code: 'auth/internal-error' }, PIN_NOT_FOUND]);
});

test('4b-3. the round trip: the account found by address is turned off, the student is refused, then turned on again and goes in', async () => {
  const db = seed({ directoryUids: [OLD_GOOGLE_UID] });
  const auth = accountsAuth({ users: [], byAddress: [account()] });
  const off = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.equal(off.sessionsRevoked, 1);
  assert.equal(auth.disabled.get(NEW_GOOGLE_UID), true);
  await assert.rejects(runServerCallable('resolveSignedInRole', { db, auth, request: google(NEW_GOOGLE_UID, { role: 'student', studentId: STUDENT }) }), (error) => error.code === 'permission-denied');
  const on = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: true }) });
  assert.deepEqual(on.accountsNotChanged, []);
  assert.equal(on.sessionsRevoked, 0);
  assert.equal(auth.disabled.get(NEW_GOOGLE_UID), false, 'reactivation turns on what deactivation turned off');
  assert.deepEqual(auth.revoked, [NEW_GOOGLE_UID], 'reactivation ends no sessions');
  assert.equal(db.data('grades', STUDENT).status, 'active');
  const back = await runServerCallable('resolveSignedInRole', { db, auth, request: google(NEW_GOOGLE_UID, { role: 'student', studentId: STUDENT }) });
  assert.equal(back.role, 'student');
});

test('4b-3. reactivation refuses the same accounts deactivation refuses: another student\'s account is not turned on', async () => {
  const db = seed({ status: 'disabled', directoryUids: [OLD_GOOGLE_UID] });
  const auth = accountsAuth({ users: [], byAddress: [account({ customClaims: { role: 'student', studentId: '734121' } })] });
  auth.disabled.set(NEW_GOOGLE_UID, true);
  const on = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: true }) });
  assert.equal(auth.disabled.get(NEW_GOOGLE_UID), true, 'left as it was');
  assert.deepEqual(on.accountsNotChanged, [{ account: 'google', step: 'enable', notFound: false, byAddress: true, code: 'another student\'s account' }]);
});

test('4b-2. the directory row\'s address is looked up as the directory keeps addresses: lower case, no spaces', async () => {
  const db = new FakeFirestore({
    grades: { [STUDENT]: { studentId: STUDENT, classPeriod: '5', status: 'active' } },
    [authLib.DIRECTORY_COLLECTION]: { ' Ines.Vantwest@Students.Example': { email: EMAIL, studentId: STUDENT, uid: OLD_GOOGLE_UID } },
  });
  const auth = accountsAuth({ users: [], byAddress: [account()] });
  await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
  assert.deepEqual(auth.lookups, [[{ email: EMAIL }]]);
  assert.equal(auth.disabled.get(NEW_GOOGLE_UID), true);
});

test('4b-2. when this request\'s district is not known, the account found by address is not changed', async () => {
  const db = seed({ directoryUids: [OLD_GOOGLE_UID] });
  const auth = accountsAuth({ users: [], byAddress: [account()] });
  const request = admin({ studentId: STUDENT, active: false });
  request.auth.token.district = 'no-such-district';
  // (Such a caller is then refused anyway when the roster row is stamped, as before this slice; what matters here is
  // that the account found by address was not changed first.)
  await assert.rejects(runServerCallable('setStudentAccountStatus', { db, auth, request }), (error) => error.code === 'permission-denied');
  assert.equal(auth.disabled.size, 0, 'the account found by address is not changed');
  assert.deepEqual(auth.revoked, []);
});

for (const [label, address, env] of [['the root administrator\'s address', ROOT_ADMIN_EMAIL.toLowerCase(), undefined], ['a bootstrap teacher\'s address', 'first.teacher@school.example', 'first.teacher@school.example']]) {
  test(`4b-2. deactivation changes nothing when the address is ${label}`, async () => {
    const before = process.env.INITIAL_TEACHER_EMAILS;
    if (env) process.env.INITIAL_TEACHER_EMAILS = env;
    try {
      const db = new FakeFirestore({
        grades: { [STUDENT]: { studentId: STUDENT, classPeriod: '5', status: 'active' } },
        [authLib.DIRECTORY_COLLECTION]: { [address]: { email: address, studentId: STUDENT, uid: OLD_GOOGLE_UID } },
      });
      const auth = accountsAuth({ users: [], byAddress: [account({ email: address, customClaims: undefined })] });
      const reply = await runServerCallable('setStudentAccountStatus', { db, auth, request: admin({ studentId: STUDENT, active: false }) });
      assert.equal(auth.disabled.size, 0);
      assert.deepEqual(reply.accountsNotChanged[0], { account: 'google', step: 'disable', notFound: false, byAddress: true, code: 'a staff address' });
    } finally {
      if (before === undefined) delete process.env.INITIAL_TEACHER_EMAILS; else process.env.INITIAL_TEACHER_EMAILS = before;
    }
  });
}
