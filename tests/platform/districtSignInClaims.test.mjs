// THE DISTRICT ON A SIGN-IN'S CLAIMS (priorities item 9, second half;
// docs/plans/2026-12-10-district-claims-design.md). Its switch is on as
// shipped since release R2; the cases written for it off stand it in as off.
//
// The server and the rules will read whose district a caller is from the
// sign-in itself: a claim, `district`, only the server can write. Nothing
// writes it yet. What is built, and held here:
//
//   - ONE function decides the claims a sign-in path writes
//     (districtTenancy.mjs signInClaims), and with its switch off, as
//     shipped, it hands back the very claims it was given: every account's
//     claims are what they were;
//   - with the switch on, the district comes from the ACCOUNT'S OWN RECORD,
//     never from the browser; cleared claims stay cleared; an account is
//     never moved between districts;
//   - EVERY place in the backend that writes an account's claims or mints a
//     sign-in token goes through it. Setting claims replaces all of them, so
//     one path that forgot would wipe the district at its next use;
//   - the sign-in callables, run as written: off, they write exactly what
//     they wrote before; on, a PIN sign-in puts the district in the token
//     AND on the account, and a teacher or a Google student is given it once
//     and not again.

import { withSecondDistrict } from './helpers/knownDistricts.mjs';
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

import { executableSource } from './helpers/sourceContract.mjs';
import { FakeFirestore, authLib, fakeAdminAuth, runServerCallable, teacherRequest } from './helpers/serverCallableHarness.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInOver } from './helpers/claimNotRequired.mjs';
import {
  DISTRICT_FIELD, DISTRICT_TENANCY, DistrictTenancyError, accountDistrictId, signInClaims, standInDistrictTenancyForTest,
} from '../../functions/shared/districtTenancy.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HERE = resolveDistrictProfile().id;
// requestDistrictFromAccount is named off: R2 ships it on, and these cases are the claim without it.
// claimRequired (on as shipped since release R5) is named off with it, in both sets: R5's undo comes before R2's,
// and most records here name no district ("the current district while records carry none" is what they hold).
// What R5 ships is the first test here, the test "when every account must carry a district", and
// tests/platform/signInUnderClaimRequired.test.mjs (the sign-in callables, as shipped).
const ISSUING = { issueDistrictClaim: true, requestDistrictFromAccount: false, claimRequired: false };
/** The two switches release R2 turned on, stood in as off: as shipped before R2. */
const BEFORE_R2 = { issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
/** Release R5's own switch stood in as off: what shipped from R2 until R5. */
const BEFORE_R5 = { claimRequired: false };

const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};

test('the switch is on as shipped (release R2), and off the claims are the very ones given', async () => {
  // Turning it on writes to sign-in accounts: the owner's go-ahead, release R2 (a change of its own).
  assert.equal(DISTRICT_TENANCY.issueDistrictClaim, true, 'on as shipped since release R2');
  // As shipped since release R5: the district of the account's own record is added; a record that names none
  // (or no record) is refused, not read as the current district's.
  assert.equal(DISTRICT_TENANCY.claimRequired, true, 'on as shipped since release R5');
  assert.deepEqual(signInClaims({ role: 'student', studentId: 'S1' }, { [DISTRICT_FIELD]: HERE }), { role: 'student', studentId: 'S1', [DISTRICT_FIELD]: HERE });
  for (const record of [undefined, null, {}, { name: 'Ada' }]) {
    assert.throws(() => signInClaims({ role: 'student', studentId: 'S1' }, record), (error) => error instanceof DistrictTenancyError && error.code === 'permission-denied' && error.message === 'This account is not assigned to a district.', JSON.stringify(record));
  }
  assert.deepEqual(signInClaims({}, {}), {}, 'claims being cleared stay empty');
  // With R5 off (what shipped from R2 until R5): the current district while the record names none.
  await withSwitches(BEFORE_R5, () => assert.deepEqual(signInClaims({ role: 'student', studentId: 'S1' }), { role: 'student', studentId: 'S1', [DISTRICT_FIELD]: HERE }));
  await withSwitches(BEFORE_R2, () => claimsAreTheOnesGiven());
});

const claimsAreTheOnesGiven = () => {
  const shapes = [
    { role: 'student', studentId: 'S1' }, { role: 'teacher', assignmentRepairer: false }, { role: 'teacher', admin: true, rootAdmin: true }, {},
    { role: 'teacher', [DISTRICT_FIELD]: 'some-other-district' },
  ];
  shapes.forEach((claims) => {
    assert.equal(signInClaims(claims), claims, 'the same object, untouched');
    assert.equal(signInClaims(claims, { [DISTRICT_FIELD]: 'anything-at-all' }), claims, 'whatever the record says');
  });
};

test('on: the district comes from the account\'s own record, or is the current district while records carry none', async () => {
  await withSwitches(ISSUING, () => {
    const claims = Object.freeze({ role: 'student', studentId: 'S1' });
    assert.deepEqual(signInClaims(claims), { role: 'student', studentId: 'S1', [DISTRICT_FIELD]: HERE });
    assert.deepEqual(signInClaims(claims, { classPeriod: 'Period 1' }), { role: 'student', studentId: 'S1', [DISTRICT_FIELD]: HERE });
    assert.deepEqual(signInClaims(claims, { [DISTRICT_FIELD]: HERE }), { role: 'student', studentId: 'S1', [DISTRICT_FIELD]: HERE });
    assert.deepEqual(Object.keys(claims), ['role', 'studentId'], 'what it was given is not changed');
    // Claims that already carry the right district are written again as they are.
    assert.deepEqual(signInClaims({ role: 'teacher', [DISTRICT_FIELD]: HERE }, { [DISTRICT_FIELD]: HERE }), { role: 'teacher', [DISTRICT_FIELD]: HERE });
    // A record naming a district the platform does not have is refused, never read as the current one.
    // An empty one names none (the integrator's ruling of 2026-12-27): as no field, so refused once claimRequired is on.
    [null, '', undefined].forEach((empty) => {
      assert.deepEqual(signInClaims(claims, { [DISTRICT_FIELD]: empty }), { role: 'student', studentId: 'S1', [DISTRICT_FIELD]: HERE }, JSON.stringify(empty));
      const restore = standInOver({ claimRequired: true });
      try { assert.throws(() => accountDistrictId({ [DISTRICT_FIELD]: empty }), (error) => error.code === 'permission-denied', JSON.stringify(empty)); } finally { restore(); }
    });
    ['no-such-district', ' ', 7, {}].forEach((bad) => {
      assert.throws(() => signInClaims(claims, { [DISTRICT_FIELD]: bad }), (error) => error instanceof DistrictTenancyError && error.code === 'permission-denied', JSON.stringify(bad));
      assert.throws(() => accountDistrictId({ [DISTRICT_FIELD]: bad }), DistrictTenancyError);
    });
    // A sign-in never moves an account between districts.
    assert.throws(() => signInClaims({ role: 'teacher', [DISTRICT_FIELD]: 'another-district' }, { [DISTRICT_FIELD]: HERE }), (error) => error.code === 'permission-denied' && /another district/.test(error.message));
    // Claims are an object.
    [null, undefined, 'teacher', ['teacher']].forEach((bad) => assert.throws(() => signInClaims(bad), (error) => error.code === 'internal'));
  });
});

// THE PREMISE OF THE OWNER-TIED LISTS (docs/plans/2026-12-13-owner-tied-lists.md;
// tests/rules/districtIsolationMatrixEnforced.test.mjs names this test): the
// draft rules let a list tied to its owner go without the district check,
// because no token carries a district other than its account's. Whatever
// claims a sign-in path hands in, the account's record decides the district,
// and claims naming another one are refused, never re-issued.
test('an account whose record is in one district is never issued a claim for another', async () => {
  await withSwitches(ISSUING, () => {
    const records = [{ [DISTRICT_FIELD]: HERE }, null, { classPeriod: 'Period 1' }];
    const others = ['another-district', 'district-b', '', 'TX-DESOTO ', 7];
    const handed = [
      { role: 'student', studentId: 'S1' },
      { role: 'teacher', email: 'teacher@example.test' },
      { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL },
      ...others.flatMap((other) => [
        { role: 'student', studentId: 'S1', [DISTRICT_FIELD]: other },
        { role: 'teacher', email: 'teacher@example.test', [DISTRICT_FIELD]: other },
      ]),
    ];
    let issued = 0;
    let refused = 0;
    for (const record of records) {
      for (const claims of handed) {
        let out;
        try {
          out = signInClaims(claims, record);
        } catch (error) {
          assert.ok(error instanceof DistrictTenancyError && error.code === 'permission-denied', JSON.stringify({ claims, record }));
          assert.ok(others.includes(claims[DISTRICT_FIELD]), `only claims naming another district are refused: ${JSON.stringify(claims)}`);
          refused += 1;
          continue;
        }
        assert.equal(out[DISTRICT_FIELD], accountDistrictId(record), JSON.stringify({ claims, record }));
        assert.equal(out[DISTRICT_FIELD], HERE);
        issued += 1;
      }
    }
    assert.equal(issued, records.length * 3);
    assert.equal(refused, records.length * others.length * 2);
  });
});

test('on: claims that are being cleared stay empty', async () => {
  await withSwitches(ISSUING, () => {
    const cleared = {};
    assert.equal(signInClaims(cleared), cleared);
    assert.equal(signInClaims(cleared, { [DISTRICT_FIELD]: HERE }), cleared);
    assert.deepEqual(cleared, {}, 'an account with no role is given no district');
  });
});

test('when every account must carry a district, a record with none is refused instead of read as the current district', async () => {
  await withSwitches({ issueDistrictClaim: true, claimRequired: true }, () => {
    assert.throws(() => signInClaims({ role: 'student', studentId: 'S1' }, { classPeriod: 'Period 1' }), (error) => error instanceof DistrictTenancyError && error.code === 'permission-denied');
    assert.throws(() => signInClaims({ role: 'student', studentId: 'S1' }), DistrictTenancyError);
    assert.deepEqual(signInClaims({ role: 'student', studentId: 'S1' }, { [DISTRICT_FIELD]: HERE }), { role: 'student', studentId: 'S1', [DISTRICT_FIELD]: HERE });
  });
});

// ---- every writer of claims goes through the one function ----

const backendFiles = () => ['functions', 'functions/lib', 'functions/shared', 'functions-path-admin', 'functions-path-admin/lib']
  .flatMap((directory) => {
    let names = [];
    try { names = readdirSync(path.join(repoRoot, directory)); } catch { names = []; }
    return names.filter((name) => /\.(?:js|mjs|cjs)$/.test(name)).map((name) => `${directory}/${name}`);
  });
const codeOf = (file) => executableSource(readFileSync(path.join(repoRoot, file), 'utf8'));
const count = (text, pattern) => (text.match(pattern) || []).length;

/** Where a backend's files reach the sign-in service's claims, as { file: [calls] }. */
const claimWriters = (files, read = codeOf) => Object.fromEntries(files
  .map((file) => [file, (read(file).match(/\b(?:setCustomUserClaims|createCustomToken)\s*\(/g) || []).map((call) => call.replace(/\s*\($/, ''))])
  .filter(([, calls]) => calls.length));

test('only assignClaims and mintSignInToken reach the sign-in service\'s claims, and both ask the one function', () => {
  const files = backendFiles();
  assert.ok(files.length > 150 && files.includes('functions/accountsFunctions.js'), 'the backend was read');
  assert.deepEqual(claimWriters(files), { 'functions/functionsCommon.js': ['setCustomUserClaims', 'createCustomToken'] });

  const common = codeOf('functions/functionsCommon.js');
  assert.match(common, /async function assignClaims\(uid, claims, record = null\) \{\s*await getAuth\(\)\.setCustomUserClaims\(uid, await signInClaimsFor\(claims, record\)\);\s*\}/);
  assert.match(common, /async function mintSignInToken\(uid, claims, record = null\) \{\s*return getAuth\(\)\.createCustomToken\(uid, await signInClaimsFor\(claims, record\)\);\s*\}/);

  // The detector sees a writer anywhere else, however it is spelled.
  const madeUp = { 'functions/a.js': 'await getAuth().setCustomUserClaims(uid, { role: "teacher" });', 'functions/b.js': 'const t = await admin.auth().createCustomToken (uid);', 'functions/c.js': 'const x = 1;' };
  assert.deepEqual(claimWriters(Object.keys(madeUp), (file) => madeUp[file]), { 'functions/a.js': ['setCustomUserClaims'], 'functions/b.js': ['createCustomToken'] });
});

test('every caller hands assignClaims the account\'s own record, or clears the account', () => {
  const calls = backendFiles().filter((file) => file !== 'functions/functionsCommon.js').flatMap((file) => {
    const code = codeOf(file);
    return [...code.matchAll(/\b(assignClaims|mintSignInToken)\(/g)].map((match) => {
      // The whole call, to its closing bracket.
      let depth = 0;
      let end = match.index + match[0].length - 1;
      for (; end < code.length; end += 1) {
        if (code[end] === '(') depth += 1;
        else if (code[end] === ')') { depth -= 1; if (depth === 0) break; }
      }
      return { file, call: code.slice(match.index, end + 1).replace(/\s+/g, ' ') };
    });
  });
  assert.equal(calls.length, 11, `the claim-writing calls of the backend:\n${calls.map((entry) => `${entry.file}: ${entry.call}`).join('\n')}`);
  const clearing = calls.filter((entry) => /^assignClaims\(uid, \{\}\)$/.test(entry.call));
  // A platform administrator's labels (resolveSignedInRole, behind issueRoleClaims): exactly { platformAdmin: true },
  // which signInClaims hands back with no district (platformRoles.test.mjs). Exactly one such call, in one file.
  const platform = calls.filter((entry) => /^assignClaims\(uid, roles\.platformAdminClaims\(\), null\)$/.test(entry.call));
  assert.deepEqual(platform.map((entry) => entry.file), ['functions/accountsFunctions.js'], 'the platform administrator\'s one sign-in path');
  // `decided`: a student's own roster row as its class decides it (studentRecordFromClass, the lead's ruling on R2).
  const withRecord = calls.filter((entry) => /, (?:record|decided|staffRecord|existing\.data\(\) \?\? null|snapshot\.data\(\) \?\? null)\)$/.test(entry.call));
  assert.equal(clearing.length, 2, 'unlinking a Google account, and switching a teacher off');
  assert.deepEqual(calls.filter((entry) => !clearing.includes(entry) && !withRecord.includes(entry) && !platform.includes(entry)), [], 'a call that writes claims without the account\'s record would give every account the current district');
  assert.equal(count(codeOf('functions/accountsFunctions.js'), /\bmintSignInToken\(uid, claims, record\)/g), 1, 'the PIN token carries what the account was given');
});

// ---- the sign-in callables, as written ----

const TEACHER = 'teacher.rivera@school.example';
const STUDENT_EMAIL = 'ada.testerling@students.example';
const STUDENT = '555001';
const PIN = '2580';

// `classStamped`: the student's class names the district (the backfill's, readiness line 3). A student's district is
// their class's (studentRecordFromClass, the lead's ruling on R2): with R2 on, a class naming none refuses them.
const school = ({ stamped = false, classStamped = stamped } = {}) => {
  const mark = stamped ? { [DISTRICT_FIELD]: HERE } : {};
  return new FakeFirestore({
    classes: { 'class-1': { name: 'Algebra 1', period: 'Period 2', teacherOfRecord: TEACHER, status: 'active', ...(classStamped ? { [DISTRICT_FIELD]: HERE } : {}) } },
    teacherDirectory: { [TEACHER]: { email: TEACHER, active: true, ...mark } },
    grades: { [STUDENT]: { firstName: 'Ada', lastName: 'Testerling', classId: 'class-1', classPeriod: 'Period 2', status: 'active', assignedTeacherEmail: TEACHER, linkedEmail: STUDENT_EMAIL, ...mark } },
    studentDirectory: { [STUDENT_EMAIL]: { email: STUDENT_EMAIL, studentId: STUDENT, uid: 'google-uid-ada' } },
    studentCredentials: { [STUDENT]: { studentIdKey: STUDENT, ...authLib.hashPasscode(PIN, 'fixed-test-salt'), resetRequired: false } },
  });
};
const pinSignIn = (db, auth) => runServerCallable('studentSignIn', { db, auth, request: { data: { studentId: STUDENT, passcode: PIN } } });
const tokenClaims = (result) => JSON.parse(result.token.slice(`custom-token:student:${STUDENT}:`.length));
const resolve = (db, auth, uid, token) => runServerCallable('resolveSignedInRole', { db, auth, request: { auth: { uid, token }, data: {} } });
const refusal = async (promise) => {
  try { await promise; return null; } catch (error) { return `${error.code}: ${error.message}`; }
};
const { STUDENT_CLASS_HAS_NO_DISTRICT, STUDENT_ROSTER_DISAGREES } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');

test('off (as shipped before release R2, stood in): every sign-in path writes exactly the claims it wrote before', () => withSwitches(BEFORE_R2, async () => {
  const db = school();
  const auth = fakeAdminAuth();
  const signedIn = await pinSignIn(db, auth);
  assert.deepEqual(auth.claims.get(`student:${STUDENT}`), { role: 'student', studentId: STUDENT });
  assert.deepEqual(tokenClaims(signedIn), { role: 'student', studentId: STUDENT });

  await resolve(db, auth, 'uid-teacher', { email: TEACHER, email_verified: true });
  assert.deepEqual(auth.claims.get('uid-teacher'), { role: 'teacher', assignmentRepairer: false });
  await resolve(db, auth, 'uid-root', { email: ROOT_ADMIN_EMAIL, email_verified: true });
  assert.deepEqual(auth.claims.get('uid-root'), { role: 'teacher', admin: true, rootAdmin: true });
  await resolve(db, auth, 'google-uid-ada', { email: STUDENT_EMAIL, email_verified: true });
  assert.deepEqual(auth.claims.get('google-uid-ada'), { role: 'student', studentId: STUDENT });

  // A teacher whose claims are already right is not written again.
  auth.claims.delete('uid-teacher');
  await resolve(db, auth, 'uid-teacher', { email: TEACHER, email_verified: true, role: 'teacher', assignmentRepairer: false });
  assert.equal(auth.claims.has('uid-teacher'), false);
}));

test('with R5 off (release R2; only claimRequired stood in as off), one district whose records name none yet: every staff sign-in path writes the claims it wrote before, plus the current district; a student whose class names none too, until a second district is known', () => withSwitches(BEFORE_R5, async () => {
  // The lead's ruling on R2: a student's district is their class's (studentRecordFromClass), never the roster row's
  // own (a teacher's browser can write it). With their class naming none, it is the one known district's while one is
  // known (the integrator's ruling of 2026-12-27); once a second is, the PIN sign-in and the Google student's resolve
  // are refused, before any claims are written. Staff are unchanged.
  // (As shipped since release R5 these sign-ins, over records that name no district, are measured in
  // tests/platform/signInUnderClaimRequired.test.mjs, its last test, and studentSignInDistrict.test.mjs.)
  const db = school();
  const alone = fakeAdminAuth();
  assert.deepEqual(tokenClaims(await pinSignIn(school(), alone)), { role: 'student', studentId: STUDENT, [DISTRICT_FIELD]: HERE });
  await resolve(school(), alone, 'google-uid-ada', { email: STUDENT_EMAIL, email_verified: true });
  assert.deepEqual([alone.claims.get(`student:${STUDENT}`), alone.claims.get('google-uid-ada')], Array(2).fill({ role: 'student', studentId: STUDENT, [DISTRICT_FIELD]: HERE }));
  const auth = fakeAdminAuth();
  assert.equal(await withSecondDistrict(() => refusal(pinSignIn(db, auth))), `permission-denied: ${STUDENT_CLASS_HAS_NO_DISTRICT}`);
  assert.equal(auth.claims.has(`student:${STUDENT}`), false, 'no claims are written');

  await resolve(db, auth, 'uid-teacher', { email: TEACHER, email_verified: true });
  assert.deepEqual(auth.claims.get('uid-teacher'), { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
  await resolve(db, auth, 'uid-root', { email: ROOT_ADMIN_EMAIL, email_verified: true });
  assert.deepEqual(auth.claims.get('uid-root'), { role: 'teacher', admin: true, rootAdmin: true, [DISTRICT_FIELD]: HERE });
  assert.equal(await withSecondDistrict(() => refusal(resolve(db, auth, 'google-uid-ada', { email: STUDENT_EMAIL, email_verified: true }))), `permission-denied: ${STUDENT_CLASS_HAS_NO_DISTRICT}`);
  assert.equal(auth.claims.has('google-uid-ada'), false, 'no claims are written');

  // What R2 changes: a teacher whose claims were right before R2 (no district) is written once, with the district.
  auth.claims.delete('uid-teacher');
  await resolve(db, auth, 'uid-teacher', { email: TEACHER, email_verified: true, role: 'teacher', assignmentRepairer: false });
  assert.deepEqual(auth.claims.get('uid-teacher'), { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
  // And with the district on the token, not again.
  auth.claims.delete('uid-teacher');
  await resolve(db, auth, 'uid-teacher', { email: TEACHER, email_verified: true, role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
  assert.equal(auth.claims.has('uid-teacher'), false);

  // The class stamped (the roster row still naming none): the student's sign-ins write the claims they wrote
  // before, plus the class's district.
  const classStamped = school({ classStamped: true });
  const stampedAuth = fakeAdminAuth();
  const signedIn = await pinSignIn(classStamped, stampedAuth);
  assert.deepEqual(stampedAuth.claims.get(`student:${STUDENT}`), { role: 'student', studentId: STUDENT, [DISTRICT_FIELD]: HERE });
  assert.deepEqual(tokenClaims(signedIn), { role: 'student', studentId: STUDENT, [DISTRICT_FIELD]: HERE });
  await resolve(classStamped, stampedAuth, 'google-uid-ada', { email: STUDENT_EMAIL, email_verified: true });
  assert.deepEqual(stampedAuth.claims.get('google-uid-ada'), { role: 'student', studentId: STUDENT, [DISTRICT_FIELD]: HERE });
}));

test('on: a PIN sign-in puts the district in the token and on the account, from the student\'s own record', async () => {
  await withSwitches(ISSUING, async () => {
    // The student's own record as their class decides it (studentRecordFromClass): the class is stamped, as the
    // backfill leaves it; the roster row names the district too, or none yet.
    for (const stamped of [false, true]) {
      const auth = fakeAdminAuth();
      const signedIn = await pinSignIn(school({ stamped, classStamped: true }), auth);
      const expected = { role: 'student', studentId: STUDENT, [DISTRICT_FIELD]: HERE };
      assert.deepEqual(auth.claims.get(`student:${STUDENT}`), expected, `stamped: ${stamped}`);
      assert.deepEqual(tokenClaims(signedIn), expected, 'the token wins over the account for the session, so it carries the same');
    }
    // Once a second district is known, a class naming no district signs nobody in, whatever the roster row says.
    for (const stamped of [false, true]) {
      const auth = fakeAdminAuth();
      assert.equal(await withSecondDistrict(() => refusal(pinSignIn(school({ stamped, classStamped: false }), auth))), `permission-denied: ${STUDENT_CLASS_HAS_NO_DISTRICT}`, `row stamped: ${stamped}`);
      assert.equal(auth.claims.has(`student:${STUDENT}`), false, 'and no claims were written');
    }
    // A roster record that names a district the platform does not have signs nobody in (its class names none:
    // taken as the one known district's, which the row's own label contradicts).
    const db = school();
    db.docsOf('grades').get(STUDENT)[DISTRICT_FIELD] = 'no-such-district';
    const auth = fakeAdminAuth();
    assert.equal(await refusal(pinSignIn(db, auth)), `permission-denied: ${STUDENT_ROSTER_DISAGREES}`);
    assert.equal(await withSecondDistrict(() => refusal(pinSignIn(db, auth))), `permission-denied: ${STUDENT_CLASS_HAS_NO_DISTRICT}`);
    assert.equal(auth.claims.has(`student:${STUDENT}`), false, 'and no claims were written');
    // Nor in a stamped class: the row and the class disagree.
    const disagreeing = school({ classStamped: true });
    disagreeing.docsOf('grades').get(STUDENT)[DISTRICT_FIELD] = 'no-such-district';
    const disagreeingAuth = fakeAdminAuth();
    assert.equal(await refusal(pinSignIn(disagreeing, disagreeingAuth)), `permission-denied: ${STUDENT_ROSTER_DISAGREES}`);
    assert.equal(disagreeingAuth.claims.has(`student:${STUDENT}`), false, 'and no claims were written');
  });
});

test('on: a teacher, the administrator and a Google student are given the district once, and not again when they carry it', async () => {
  await withSwitches(ISSUING, async () => {
    const db = school({ stamped: true });
    const auth = fakeAdminAuth();
    // Signed in before the switch: the right role, no district. It is added.
    await resolve(db, auth, 'uid-teacher', { email: TEACHER, email_verified: true, role: 'teacher', assignmentRepairer: false });
    assert.deepEqual(auth.claims.get('uid-teacher'), { role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
    await resolve(db, auth, 'uid-root', { email: ROOT_ADMIN_EMAIL, email_verified: true, role: 'teacher', admin: true, rootAdmin: true });
    assert.deepEqual(auth.claims.get('uid-root'), { role: 'teacher', admin: true, rootAdmin: true, [DISTRICT_FIELD]: HERE });
    await resolve(db, auth, 'google-uid-ada', { email: STUDENT_EMAIL, email_verified: true });
    assert.deepEqual(auth.claims.get('google-uid-ada'), { role: 'student', studentId: STUDENT, [DISTRICT_FIELD]: HERE });

    // The next visit, with the district on the token: nothing is written.
    auth.claims.clear();
    await resolve(db, auth, 'uid-teacher', { email: TEACHER, email_verified: true, role: 'teacher', assignmentRepairer: false, [DISTRICT_FIELD]: HERE });
    await resolve(db, auth, 'uid-root', { email: ROOT_ADMIN_EMAIL, email_verified: true, role: 'teacher', admin: true, rootAdmin: true, [DISTRICT_FIELD]: HERE });
    assert.equal(auth.claims.size, 0);
  });
});

test('on: giving a teacher access back keeps the claims they had and adds the district; switching one off clears everything', async () => {
  await withSwitches(ISSUING, async () => {
    const db = school();
    db.docsOf('teacherDirectory').get(TEACHER).uid = 'uid-teacher';
    const auth = fakeAdminAuth();
    auth.users.add('uid-teacher');
    auth.updateUser = async () => {};
    auth.revokeRefreshTokens = async () => {};
    auth.claims.set('uid-teacher', { role: 'teacher', assignmentRepairer: true });
    await runServerCallable('setTeacherAccess', { db, auth, request: teacherRequest(ROOT_ADMIN_EMAIL, { email: TEACHER, active: true }, { rootAdmin: true }) });
    assert.deepEqual(auth.claims.get('uid-teacher'), { role: 'teacher', assignmentRepairer: true, [DISTRICT_FIELD]: HERE });
    await runServerCallable('setTeacherAccess', { db, auth, request: teacherRequest(ROOT_ADMIN_EMAIL, { email: TEACHER, active: false }, { rootAdmin: true }) });
    assert.deepEqual(auth.claims.get('uid-teacher'), {}, 'a teacher switched off has no role and no district');
  });
});
