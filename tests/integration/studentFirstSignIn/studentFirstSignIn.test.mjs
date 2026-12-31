// A STUDENT'S FIRST SIGN-IN AND WHO MAY SET IT UP, IN THE EMULATORS.
//
//   npm run test:student-first-sign-in:emulator
//
// The real callables, the real Firestore and Auth emulators: a teacher, their
// class, its class code and the students on its roster, all made by the
// platform's own writers. EMULATOR ONLY: a demo- project.
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST, 'run by npm run test:student-first-sign-in:emulator');
assert.match(String(process.env.GCLOUD_PROJECT || ''), /^demo-/, 'a demo- project, which no real project can be');

const fns = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();
const { Timestamp } = createRequire(path.join(repo, 'functions/index.js'))('firebase-admin/firestore');
const project = process.env.GCLOUD_PROJECT;
const authHost = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}`;

// Made-up people on a reserved domain.
const TEACHER = 'fs.teacher@district.example.test';
const NOVA = '7410001';
const PERRIN = '7410002';
const NOVA_MAIL = 'nova.marlowe@student.example.test';
const PERRIN_MAIL = 'perrin.vale@student.example.test';
const PIN = '4826';
const OTHER_PIN = '7391';
const DAY = 24 * 60 * 60 * 1000;

const ROOT = { uid: 'fs-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } };
const TEACHER_AUTH = { uid: 'fs-teacher', token: { role: 'teacher', email: TEACHER, email_verified: true } };
const call = (name, data, auth) => fns[name].run({ ...(auth ? { auth } : {}), data, rawRequest: { headers: {} } });
const asRoot = (name, data) => call(name, data, ROOT);
const asTeacher = (name, data) => call(name, data, TEACHER_AUTH);
/** What a call answers: { ok } or { code, message, reason }. */
const answer = (run) => run.then((ok) => ({ ok }), (error) => ({ code: error?.code, message: String(error?.message), reason: error?.details?.reason }));

const identity = async (method, body) => {
  const response = await fetch(`${authHost}/identitytoolkit.googleapis.com/v1/accounts:${method}?key=demo`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true, ...body }),
  });
  const result = await response.json();
  assert.equal(response.status, 200, JSON.stringify(result));
  return result;
};
const claimsOf = (idToken) => JSON.parse(Buffer.from(idToken.split('.')[1], 'base64url').toString());
/** A Google account signed in here: what the page holds, and the caller the callables see. */
const google = async (email) => {
  const session = await identity('signInWithIdp', {
    requestUri: 'http://localhost', returnIdpCredential: true,
    postBody: `providerId=google.com&id_token=${encodeURIComponent(JSON.stringify({ sub: `g-${email}`, email, email_verified: true }))}`,
  });
  return { session, caller: { uid: session.localId, token: claimsOf(session.idToken) } };
};
const withPin = (studentId, passcode, classCode) => call('studentSignIn', { studentId, passcode, ...(classCode ? { classCode } : {}) });
const pinSession = async ({ token }) => identity('signInWithCustomToken', { token });
/**
 * Whether an open page's sign-in still stands, by the account's own record of
 * when its sessions were ended. The live service refuses such a page its next
 * refresh, within the hour; the Auth emulator does not model that refusal.
 */
const goesOn = (session) => admin.auth().verifyIdToken(session.idToken, true)
  .then(() => true, (error) => { assert.equal(error.code, 'auth/id-token-revoked'); return false; });
const connect = (person, studentId, passcode) => call('linkGoogleAccount', { studentId, classCode, ...(passcode ? { passcode } : {}) }, person.caller);
const stored = async (place) => (await db.doc(place).get()).data() ?? null;
const linkedTo = async (email) => (await stored(`studentDirectory/${email}`))?.studentId ?? null;
const auditOf = async (studentId) => (await db.collection('adminAuditLog').where('target', '==', studentId).get()).docs.map((entry) => entry.data());
const listed = async (studentId) => (await asTeacher('listSignInAccess', {})).students.find((student) => student.studentId === studentId);
/** The emulator's sessions are ended to the second. */
const nextSecond = () => new Promise((resolve) => { setTimeout(resolve, 1100); });

let classCode;
let classId;

beforeEach(async () => {
  assert.equal((await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${project}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`${authHost}/emulator/v1/projects/${project}/accounts`, { method: 'DELETE' })).status, 200);
  await asRoot('setTeacherAccess', { email: TEACHER, active: true });
  ({ classId } = await asRoot('saveClass', { name: 'First Sign-in Algebra', period: '3', course: 'algebra1', teacherOfRecord: TEACHER }));
  await asRoot('createStudentAccount', { studentId: NOVA, firstName: 'Nova', lastName: 'Marlowe', classId });
  await asRoot('createStudentAccount', { studentId: PERRIN, firstName: 'Perrin', lastName: 'Vale', classId });
  ({ code: classCode } = await asTeacher('issueClassJoinCode', { classId }));
});

test('a student sets a PIN, and signs in with it', async () => {
  assert.equal((await withPin(NOVA, PIN, classCode)).firstTimeSetup, true);
  assert.equal((await withPin(NOVA, PIN)).studentId, NOVA);
});

test('a student with a PIN connects Google by typing it', async () => {
  await withPin(NOVA, PIN, classCode);
  const nova = await google(NOVA_MAIL);

  const asked = await answer(connect(nova, NOVA));
  assert.equal(asked.reason, 'needs-pin', 'the page is told to show its PIN box');
  assert.match(asked.message, /PIN/);
  assert.equal(await stored(`authThrottle/student_${NOVA}`), null, 'being asked is not a wrong try');

  const wrong = await answer(connect(nova, NOVA, OTHER_PIN));
  assert.equal(wrong.code, 'permission-denied');
  assert.equal((await stored(`authThrottle/student_${NOVA}`)).failures, 1, 'a wrong PIN is counted where the sign-in counts it');
  assert.equal(await linkedTo(NOVA_MAIL), null);
  assert.equal((await stored(`grades/${NOVA}`)).linkedEmail, undefined);
  assert.equal((await admin.auth().getUser(nova.caller.uid)).customClaims?.role, undefined);

  assert.equal((await connect(nova, NOVA, PIN)).studentId, NOVA);
  assert.equal(await linkedTo(NOVA_MAIL), NOVA);
  assert.equal(await stored(`authThrottle/student_${NOVA}`), null, 'the right PIN clears the count');
  assert.equal((await withPin(NOVA, PIN)).studentId, NOVA, 'and the PIN still works');
});

test('too many wrong PINs close both ways in for the same ten minutes', async () => {
  await withPin(NOVA, PIN, classCode);
  const nova = await google(NOVA_MAIL);
  for (let tries = 0; tries < 8; tries += 1) await answer(connect(nova, NOVA, OTHER_PIN)); // eslint-disable-line no-await-in-loop
  assert.equal((await answer(connect(await google('other.page@student.example.test'), NOVA, PIN))).code, 'resource-exhausted');
  assert.equal((await answer(withPin(NOVA, PIN))).code, 'resource-exhausted');
});

test('the Google account the roster names connects with no PIN', async () => {
  await withPin(NOVA, PIN, classCode);
  await db.doc(`grades/${NOVA}`).update({ googleEmail: NOVA_MAIL });
  assert.equal((await connect(await google(NOVA_MAIL), NOVA)).studentId, NOVA);
});

test('after a reset the student connects Google with no PIN', async () => {
  await withPin(NOVA, PIN, classCode);
  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  assert.equal((await connect(await google(NOVA_MAIL), NOVA)).studentId, NOVA);
});

test('a student who uses Google gets a first PIN once their teacher has pressed Reset PIN', async () => {
  await connect(await google(NOVA_MAIL), NOVA);
  const refused = await answer(withPin(NOVA, PIN, classCode));
  assert.equal(refused.code, 'permission-denied');
  assert.match(refused.message, /Google/);
  assert.match(refused.message, /teacher/);
  assert.equal(await stored(`studentCredentials/${NOVA}`), null);

  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  assert.equal((await withPin(NOVA, PIN, classCode)).studentId, NOVA);
  assert.equal(await linkedTo(NOVA_MAIL), NOVA, 'their Google account still works');
});

test('the same for a student whose Google address is on the roster', async () => {
  await db.doc(`grades/${NOVA}`).update({ googleEmail: NOVA_MAIL });
  assert.equal((await answer(withPin(NOVA, PIN, classCode))).code, 'permission-denied');
  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  assert.equal((await withPin(NOVA, PIN, classCode)).studentId, NOVA);
});

test('a reset is good for seven days', async () => {
  await connect(await google(NOVA_MAIL), NOVA);
  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  const pressed = (days) => db.doc(`studentCredentials/${NOVA}`).update({ updatedAt: Timestamp.fromMillis(Date.now() - days * DAY) });
  await pressed(7.1);
  const late = await answer(withPin(NOVA, PIN, classCode));
  assert.equal(late.code, 'permission-denied');
  assert.match(late.message, /reset/i);
  await pressed(6.9);
  assert.equal((await withPin(NOVA, PIN, classCode)).studentId, NOVA);
});

test('the same seven days for a student with no Google account', async () => {
  await withPin(NOVA, PIN, classCode);
  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  await db.doc(`studentCredentials/${NOVA}`).update({ updatedAt: Timestamp.fromMillis(Date.now() - 60 * DAY) });
  const late = await answer(withPin(NOVA, OTHER_PIN, classCode));
  assert.equal(late.code, 'permission-denied');
  assert.doesNotMatch(late.message, /Google/);
  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  assert.equal((await withPin(NOVA, OTHER_PIN, classCode)).studentId, NOVA);
});

test('the same seven days for connecting a Google account, unless the roster has that very address', async () => {
  await withPin(NOVA, PIN, classCode);
  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  const pressed = (days) => db.doc(`studentCredentials/${NOVA}`).update({ updatedAt: Timestamp.fromMillis(Date.now() - days * DAY) });
  await pressed(7.1);
  const nova = await google(NOVA_MAIL);
  const late = await answer(connect(nova, NOVA));
  assert.deepEqual([late.code, late.message], ['permission-denied', 'Your teacher reset your PIN more than 7 days ago. Ask them to press Reset PIN again.']);
  assert.equal((await stored(`grades/${NOVA}`)).linkedEmail, undefined);
  await pressed(6.9);
  assert.equal((await connect(nova, NOVA)).studentId, NOVA);

  await db.doc(`grades/${PERRIN}`).update({ googleEmail: PERRIN_MAIL });
  await asTeacher('resetStudentPasscode', { studentId: PERRIN });
  await db.doc(`studentCredentials/${PERRIN}`).update({ updatedAt: Timestamp.fromMillis(Date.now() - 60 * DAY) });
  assert.equal((await connect(await google(PERRIN_MAIL), PERRIN)).studentId, PERRIN);
});

test('a student who is in no class yet is told to ask their teacher', async () => {
  const id = '7410009';
  await asRoot('createStudentAccount', { studentId: id, firstName: 'Wren', lastName: 'Harrow' });
  for (const run of [() => withPin(id, PIN, classCode), async () => connect(await google(PERRIN_MAIL), id)]) {
    const said = await answer(run()); // eslint-disable-line no-await-in-loop
    assert.equal(said.code, 'failed-precondition');
    assert.match(said.message, /add you to their class/);
  }
  assert.equal(await stored(`studentCredentials/${id}`), null);
  assert.equal(await linkedTo(PERRIN_MAIL), null);
});

test('a deactivated student sets nothing up', async () => {
  await db.doc(`grades/${NOVA}`).update({ status: 'disabled' });
  assert.match((await answer(withPin(NOVA, PIN, classCode))).message, /deactivated/);
  assert.equal(await stored(`studentCredentials/${NOVA}`), null);
});

test('with no class code, the sign-in says the same to everyone who has no PIN', async () => {
  await withPin(PERRIN, PIN, classCode);
  await asTeacher('resetStudentPasscode', { studentId: PERRIN });
  const said = await Promise.all([PERRIN, NOVA, '7419998'].map((id) => answer(withPin(id, PIN))));
  assert.equal(new Set(said.map((one) => JSON.stringify(one))).size, 1, JSON.stringify(said));
});

test('a student permanently deleted leaves no address in the administrator\'s log', async () => {
  await connect(await google(NOVA_MAIL), NOVA);
  await asTeacher('unlinkStudentAccount', { studentId: NOVA });
  const erased = await answer(asRoot('permanentlyDeleteStudent', { studentId: NOVA, confirmation: `DELETE ${NOVA}` }));
  assert.ok(erased.ok, JSON.stringify(erased));
  const log = (await db.collection('adminAuditLog').get()).docs.map((entry) => entry.data());
  assert.ok(log.some((entry) => entry.action === 'student_google_unlinked'));
  assert.ok(!JSON.stringify(log).includes(NOVA_MAIL));
});

test('a reset signs the student out of every page they have open', async () => {
  const pin = await pinSession(await withPin(NOVA, PIN, classCode));
  const nova = await google(NOVA_MAIL);
  await connect(nova, NOVA, PIN);
  const classmate = await pinSession(await withPin(PERRIN, OTHER_PIN, classCode));
  assert.equal(await goesOn(pin) && await goesOn(nova.session), true);
  await nextSecond();
  const result = await asTeacher('resetStudentPasscode', { studentId: NOVA });
  assert.equal(result.sessionsEnded, 2);
  assert.equal(await goesOn(pin), false);
  assert.equal(await goesOn(nova.session), false);
  assert.equal(await goesOn(classmate), true, 'a classmate goes on');
  await nextSecond();
  assert.equal(await goesOn(await pinSession(await withPin(NOVA, OTHER_PIN, classCode))), true, 'and the student is back with the new PIN');
});

test('an unlink signs the student out of every page they have open, and the Google account is nobody\'s', async () => {
  const pin = await pinSession(await withPin(NOVA, PIN, classCode));
  const nova = await google(NOVA_MAIL);
  await connect(nova, NOVA, PIN);
  await nextSecond();
  const result = await asTeacher('unlinkStudentAccount', { studentId: NOVA });
  assert.equal(result.sessionsEnded, 2);
  assert.equal(await goesOn(pin), false);
  assert.equal(await goesOn(nova.session), false);
  assert.equal(await linkedTo(NOVA_MAIL), null);
  assert.deepEqual((await admin.auth().getUser(nova.caller.uid)).customClaims ?? {}, {});
  await nextSecond();
  assert.equal((await answer(connect(await google(NOVA_MAIL), NOVA))).reason, 'needs-pin');
});

test('an unlink finds the student\'s Google account by its address when the one it kept is gone', async () => {
  const nova = await google(NOVA_MAIL);
  await connect(nova, NOVA);
  await db.doc(`studentDirectory/${NOVA_MAIL}`).update({ uid: 'an-account-that-is-gone' });
  await nextSecond();
  await asTeacher('unlinkStudentAccount', { studentId: NOVA });
  assert.equal(await goesOn(nova.session), false);
  assert.deepEqual((await admin.auth().getUser(nova.caller.uid)).customClaims ?? {}, {});
});

test('a student ID that is not on the roster is answered in the same words', async () => {
  const unknown = '7419999';
  for (let tries = 0; tries < 8; tries += 1) assert.equal((await answer(withPin(unknown, PIN, classCode))).code, 'failed-precondition'); // eslint-disable-line no-await-in-loop
  assert.equal((await answer(withPin(unknown, PIN, classCode))).code, 'resource-exhausted');
});

test('a class setting up together with one class code', async () => {
  const wrongIds = async (from, to) => { for (let at = from; at < to; at += 1) assert.equal((await answer(withPin(String(7430000 + at), PIN, classCode))).code, 'failed-precondition'); }; // eslint-disable-line no-await-in-loop
  await withPin(PERRIN, OTHER_PIN, classCode);
  await wrongIds(0, 99);
  assert.equal((await withPin(NOVA, PIN, classCode)).studentId, NOVA, 'ninety-nine wrong IDs stop nobody');
  await wrongIds(99, 100);
  assert.equal((await answer(withPin('7431111', PIN, classCode))).code, 'resource-exhausted');
  assert.equal((await withPin(PERRIN, OTHER_PIN)).studentId, PERRIN, 'a student who has a PIN is never held up');
});

test('two pages setting up one student at the same moment: one PIN is kept', async () => {
  const both = await Promise.all([answer(withPin(NOVA, PIN, classCode)), answer(withPin(NOVA, OTHER_PIN, classCode))]);
  assert.equal(both.filter((one) => one.ok).length, 1, JSON.stringify(both));
  const kept = both[0].ok ? PIN : OTHER_PIN;
  assert.equal((await withPin(NOVA, kept)).studentId, NOVA);
});

test('a first PIN and a Google account at the same moment: one is kept', async () => {
  for (let round = 0; round < 5; round += 1) {
    const [nova, id] = [await google(`round${round}@student.example.test`), `742000${round}`]; // eslint-disable-line no-await-in-loop
    await asRoot('createStudentAccount', { studentId: id, firstName: 'Round', lastName: `Student${'abcde'[round]}`, classId }); // eslint-disable-line no-await-in-loop
    const both = await Promise.all([answer(withPin(id, PIN, classCode)), answer(connect(nova, id))]); // eslint-disable-line no-await-in-loop
    assert.equal(both.filter((one) => one.ok).length, 1, JSON.stringify(both));
  }
});

test('two Google accounts for one student at the same moment: one is kept', async () => {
  const pages = await Promise.all([google(NOVA_MAIL), google(PERRIN_MAIL)]);
  const both = await Promise.all(pages.map((page) => answer(connect(page, NOVA))));
  assert.equal(both.filter((one) => one.ok).length, 1, JSON.stringify(both));
});

test('the teacher\'s list says when the PIN and the Google account were set', async () => {
  const before = await listed(NOVA);
  assert.equal(before.pinSetAt, null);
  assert.equal(before.googleLinkedAt, null);
  await withPin(NOVA, PIN, classCode);
  await connect(await google(NOVA_MAIL), NOVA, PIN);
  const after = await listed(NOVA);
  for (const at of [after.pinSetAt, after.googleLinkedAt]) assert.ok(Math.abs(Date.now() - Date.parse(at)) < 60_000, String(at));
  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  assert.equal((await listed(NOVA)).pinSetAt, null, 'a PIN that was reset is not set');
});

test('the administrator\'s log keeps each of the four', async () => {
  await withPin(NOVA, PIN, classCode);
  await connect(await google(NOVA_MAIL), NOVA, PIN);
  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  await asTeacher('unlinkStudentAccount', { studentId: NOVA });
  const entries = await auditOf(NOVA);
  const by = Object.fromEntries(entries.map((entry) => [entry.action, entry]));
  for (const action of ['student_pin_set', 'student_google_linked', 'student_pin_reset', 'student_google_unlinked']) assert.ok(by[action]?.createdAt, action);
  assert.equal(by.student_google_linked.details.googleEmail, NOVA_MAIL);
  assert.equal(by.student_pin_reset.actorEmail, TEACHER);
  assert.deepEqual(by.student_google_unlinked.details.googleAccounts, [{ googleEmail: NOVA_MAIL }]);
  const text = JSON.stringify(entries);
  for (const secret of [PIN, classCode]) assert.ok(!text.includes(`"${secret}"`), 'no PIN and no class code in the log');
});

/* SET-UP CODES (docs/plans/2026-12-28-student-set-up-code-design.md): one student's own, from their teacher. */

const codesOn = () => asRoot('setStudentSetupCodesSwitch', { on: true });
const sheet = async (more = {}) => (await asTeacher('makeStudentSetupCodes', { classIds: [classId], ...more })).sheets[0];
const codeOn = (made, id) => made.slips.find((slip) => slip.studentId === id)?.code;
const REFUSED = /^That code did not work\. Check it, or ask your teacher for a new one\.$/;

test('switched off, no set-up code can be made', async () => {
  assert.equal((await answer(sheet())).code, 'failed-precondition');
  assert.equal((await asTeacher('listSignInAccess', {})).setupCodesOn, false);
  assert.equal((await answer(call('setStudentSetupCodesSwitch', { on: true }, TEACHER_AUTH))).code, 'permission-denied', 'only the administrator turns them on');
});

test('a sheet has a slip for every student still to set up, and each code opens its own student once', async () => {
  await withPin(PERRIN, PIN, classCode);
  await codesOn();
  let made = await sheet();
  assert.deepEqual([made.name, made.period, made.setUp, made.slips.length], ['First Sign-in Algebra', made.period, 1, 1]);
  const names = (await sheet({ alsoGoogle: true })).slips.map((slip) => slip.lastName);
  assert.deepEqual(names, [...names].sort(), 'in the order of their names');
  made = await sheet();
  const code = codeOn(made, NOVA);
  assert.match(code, /^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  assert.equal((await listed(NOVA)).setupCode.expiresAt.slice(0, 10), new Date(Date.now() + 14 * DAY).toISOString().slice(0, 10));
  assert.equal((await withPin(NOVA, PIN, code.toLowerCase().replace('-', ' '))).studentId, NOVA, 'typed in small letters with a space');
  assert.equal((await listed(NOVA)).setupCode, null);
  assert.equal((await withPin(NOVA, PIN)).studentId, NOVA);
  await asTeacher('resetStudentPasscode', { studentId: NOVA });
  assert.match((await answer(withPin(NOVA, PIN, code))).message, REFUSED, 'used once');
  assert.ok(!JSON.stringify([await stored(`studentCredentials/${NOVA}`), (await db.collection('adminAuditLog').get()).docs.map((entry) => entry.data())]).includes(code.slice(0, 4)), 'the code is kept nowhere');
});

test('a set-up code connects a Google account, once', async () => {
  await db.doc(`grades/${NOVA}`).update({ classPeriod: null });
  await codesOn();
  const code = codeOn(await sheet(), NOVA);
  const nova = await google(NOVA_MAIL);
  const joined = await call('linkGoogleAccount', { studentId: NOVA, classCode: code }, nova.caller);
  assert.deepEqual([joined.studentId, joined.classPeriod], [NOVA, 'Unassigned'], 'a class with no period too');
  assert.equal((await stored(`studentCredentials/${NOVA}`)).setupCode, undefined);
  assert.equal((await sheet()).setUp, 1);
});

test('a code that is not this student\'s, a finished one and an old one are answered in the same words', async () => {
  await codesOn();
  const first = await sheet();
  const second = await sheet();
  await db.doc(`grades/${PERRIN}`).update({ assignedTeacherEmail: 'another.teacher@district.example.test' });
  const tries = [[NOVA, codeOn(first, NOVA)], [NOVA, codeOn(second, PERRIN)], [NOVA, classCode], [NOVA, 'x'], ['7419999', codeOn(second, NOVA)], [PERRIN, codeOn(second, PERRIN)]];
  const nova = await google(NOVA_MAIL);
  for (const [id, code] of tries) {
    for (const run of [() => withPin(id, PIN, code), () => call('linkGoogleAccount', { studentId: id, classCode: code }, nova.caller)]) {
      const said = await answer(run()); // eslint-disable-line no-await-in-loop
      assert.deepEqual([said.code, REFUSED.test(said.message)], ['permission-denied', true], `${id} ${code}: ${said.message}`);
    }
    await db.doc(`authThrottle/googleLink_${nova.caller.uid}`).delete(); // eslint-disable-line no-await-in-loop
  }
  await db.doc(`studentCredentials/${NOVA}`).update({ 'setupCode.expiresAtMs': Date.now() - 1000 });
  assert.match((await answer(withPin(NOVA, PIN, codeOn(second, NOVA)))).message, REFUSED);
  assert.equal((await listed(NOVA)).setupCode, null);
});

/** Runs `between` once, when the next transaction starts: after a call's checks and before its write. */
const beforeNextWrite = (between) => {
  const { Firestore } = createRequire(path.join(repo, 'functions/index.js'))('firebase-admin/firestore');
  const own = Firestore.prototype.runTransaction;
  Firestore.prototype.runTransaction = async function once(...args) {
    Firestore.prototype.runTransaction = own;
    await between();
    return own.apply(this, args);
  };
  return () => { Firestore.prototype.runTransaction = own; };
};

test('a new code made while the old one is being used: the old one sets nothing', async () => {
  await codesOn();
  const nova = await google(NOVA_MAIL);
  const ways = {
    'a PIN': (code) => withPin(NOVA, PIN, code),
    'a Google account': (code) => call('linkGoogleAccount', { studentId: NOVA, classCode: code }, nova.caller),
  };
  for (const [way, use] of Object.entries(ways)) {
    const old = codeOn(await sheet(), NOVA); // eslint-disable-line no-await-in-loop
    let newer = null;
    const back = beforeNextWrite(async () => { newer = codeOn(await sheet(), NOVA); });
    const said = await answer(use(old)).finally(back); // eslint-disable-line no-await-in-loop
    assert.ok(newer, `${way}: the newer code was made in between`);
    assert.equal(said.ok, undefined, way);
    const held = await stored(`studentCredentials/${NOVA}`); // eslint-disable-line no-await-in-loop
    assert.deepEqual([held.hash, Boolean(held.setupCode), await linkedTo(NOVA_MAIL)], [undefined, true, null], way); // eslint-disable-line no-await-in-loop
    assert.equal((await use(newer)).studentId, NOVA, `${way}: the newer one works`); // eslint-disable-line no-await-in-loop
    await db.doc(`studentCredentials/${NOVA}`).delete(); // eslint-disable-line no-await-in-loop
  }
});

test('a deactivated student has no slip, and none is said to need one', async () => {
  await codesOn();
  await asRoot('setStudentAccountStatus', { studentId: NOVA, active: false });
  const made = await sheet({ alsoGoogle: true });
  assert.deepEqual(made.slips.map((slip) => slip.studentId), [PERRIN]);
  assert.equal(await stored(`studentCredentials/${NOVA}`), null);
  assert.equal((await listed(NOVA)).setupNeed, null);
});

test('the teacher\'s list says who needs a code, who uses Google and who is set up, as the sheet does', async () => {
  await db.doc(`grades/${NOVA}`).update({ googleEmail: NOVA_MAIL });
  assert.equal((await listed(NOVA)).setupNeed, undefined, 'not said while codes are off');
  await codesOn();
  assert.deepEqual([(await listed(NOVA)).setupNeed, (await listed(PERRIN)).setupNeed], ['usesGoogle', 'code']);
  assert.ok(!JSON.stringify(await asTeacher('listSignInAccess', {})).includes(NOVA_MAIL), 'and the address is nowhere in the answer');
  const [slip] = (await sheet()).slips;
  await withPin(PERRIN, PIN, slip.code);
  assert.equal((await listed(PERRIN)).setupNeed, 'setUp');
});

test('with set-up codes on, a student in no class gets no code, and is answered as anyone with no code is', async () => {
  await codesOn();
  await db.doc(`grades/${NOVA}`).update({ classId: null, classPeriod: 'Unassigned', assignedTeacherEmail: TEACHER });
  assert.equal(codeOn(await sheet(), NOVA), undefined);
  assert.equal((await asTeacher('resetStudentPasscode', { studentId: NOVA })).setupCode, null);
  const nova = await google(NOVA_MAIL);
  for (const run of [() => withPin(NOVA, PIN, 'AAAA-AAAA'), () => call('linkGoogleAccount', { studentId: NOVA, classCode: 'AAAA-AAAA' }, nova.caller)]) {
    assert.match((await answer(run())).message, REFUSED); // eslint-disable-line no-await-in-loop
  }
});

test('with set-up codes on, a wrong code is counted for the student ID', async () => {
  await codesOn();
  const code = codeOn(await sheet(), NOVA);
  for (let tries = 0; tries < 8; tries += 1) await answer(withPin(NOVA, PIN, 'AAAA-AAAA')); // eslint-disable-line no-await-in-loop
  assert.equal((await answer(withPin(NOVA, PIN, code))).code, 'resource-exhausted');
});

test('Reset PIN gives the student a new set-up code, good for seven days', async () => {
  await withPin(NOVA, PIN, classCode);
  await codesOn();
  const reset = await asTeacher('resetStudentPasscode', { studentId: NOVA });
  assert.equal(Math.round((Date.parse(reset.setupCodeExpiresAt) - Date.now()) / DAY), 7);
  assert.equal((await answer(withPin(NOVA, PIN))).reason, 'needs-setup');
  assert.equal((await withPin(NOVA, OTHER_PIN, reset.setupCode)).studentId, NOVA);
});

test('a student whose Google address is on the roster needs no code for it, and is on the sheet only when asked for', async () => {
  await db.doc(`grades/${NOVA}`).update({ googleEmail: NOVA_MAIL });
  await codesOn();
  const made = await sheet();
  assert.deepEqual([made.usesGoogle, codeOn(made, NOVA)], [1, undefined]);
  assert.equal((await call('linkGoogleAccount', { studentId: NOVA, classCode: '' }, (await google(NOVA_MAIL)).caller)).studentId, NOVA);
  const code = codeOn(await sheet({ alsoGoogle: true }), NOVA);
  assert.equal((await withPin(NOVA, PIN, code)).studentId, NOVA);
});

test('a student with a PIN connects Google with it, and needs no code', async () => {
  await withPin(NOVA, PIN, classCode);
  await codesOn();
  const nova = await google(NOVA_MAIL);
  assert.equal((await answer(call('linkGoogleAccount', { studentId: NOVA, classCode: '' }, nova.caller))).reason, 'needs-pin');
  assert.equal((await call('linkGoogleAccount', { studentId: NOVA, classCode: '', passcode: PIN }, nova.caller)).studentId, NOVA);
});

test('a student\'s first sign-in and who may set it up, with set-up codes on', async () => {
  await withPin(PERRIN, PIN, classCode);
  await codesOn();
  const nova = await google(NOVA_MAIL);
  const typing = (passcode) => answer(call('linkGoogleAccount', { studentId: PERRIN, classCode: '', ...(passcode ? { passcode } : {}) }, nova.caller));
  const asked = await typing();
  assert.deepEqual([asked.code, asked.reason], ['failed-precondition', 'needs-pin']);
  const row = db.doc(`grades/${PERRIN}`);
  const before = (await row.get()).data();
  const link = db.doc('studentDirectory/perrin@school.example');
  for (const [name, put, words] of [
    ['linked to another Google account', () => link.set({ email: 'perrin@school.example', studentId: PERRIN }), /already linked to a different Google account/],
    ['deactivated', () => row.update({ status: 'disabled' }), /deactivated/],
    ['another Google account on the roster', () => row.update({ googleEmail: 'perrin@school.example' }), /belongs to a different Google account/],
    ['in no class', () => row.update({ classId: '', classPeriod: 'Unassigned' }), /class/],
  ]) {
    await put();
    assert.deepEqual(await typing(), asked, name);
    const wrong = await typing('9999');
    assert.deepEqual([wrong.code, wrong.reason], ['permission-denied', 'needs-pin'], name);
    const right = await typing(PIN);
    assert.match(right.message, words, name);
    assert.equal(right.reason, undefined, name);
    await row.set(before);
    await link.delete();
    for (const { ref } of (await db.collection('authThrottle').get()).docs) await ref.delete();
  }
  assert.equal((await typing(PIN)).ok.studentId, PERRIN);
});

test('a teacher makes codes only for a class they teach', async () => {
  await codesOn();
  const { classId: other } = await asRoot('saveClass', { name: 'Another Class', period: '4', course: 'algebra1', teacherOfRecord: ROOT_ADMIN_EMAIL });
  assert.equal((await answer(asTeacher('makeStudentSetupCodes', { classIds: [classId, other] }))).code, 'permission-denied');
  assert.equal(await stored(`studentCredentials/${NOVA}`), null, 'and none is made for the other class asked for with it');
  assert.equal((await asRoot('makeStudentSetupCodes', { classIds: [classId] })).sheets[0].slips.length, 2, 'the administrator can');
});

test('a hundred and fifty students in five classes, in one go', async () => {
  await codesOn();
  const classIds = [];
  const batch = db.batch();
  for (let at = 0; at < 5; at += 1) {
    const { classId: id } = await asRoot('saveClass', { name: `Class ${at + 1}`, period: String(at + 1), course: 'algebra1', teacherOfRecord: TEACHER }); // eslint-disable-line no-await-in-loop
    classIds.push(id);
    for (let one = 0; one < 30; one += 1) batch.set(db.doc(`grades/75${at}${String(one).padStart(3, '0')}`), { classId: id, classPeriod: String(at + 1), assignedTeacherEmail: TEACHER, firstName: 'Ash', lastName: `Student ${one}`, status: 'active' });
  }
  await batch.commit();
  const started = Date.now();
  const { sheets } = await asTeacher('makeStudentSetupCodes', { classIds });
  assert.deepEqual(sheets.map((made) => made.slips.length), [30, 30, 30, 30, 30]);
  assert.equal(new Set(sheets.flatMap((made) => made.slips.map((slip) => slip.code))).size, 150);
  assert.ok(Date.now() - started < 30_000);
  const slip = sheets[3].slips[7];
  assert.equal((await withPin(slip.studentId, PIN, slip.code)).studentId, slip.studentId);
});

test('switched off again, class codes work as before, for a student with an unused set-up code too', async () => {
  await codesOn();
  await sheet();
  await asRoot('setStudentSetupCodesSwitch', { on: false });
  assert.equal((await withPin(NOVA, PIN, classCode)).studentId, NOVA);
});
