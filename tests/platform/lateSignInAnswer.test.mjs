// A LATE ANSWER TO AN EARLIER SIGN-IN CHANGES NOTHING (src/auth/AuthProvider.jsx).
//
// On a shared computer the person a sign-in was for may be gone when what it
// waited for comes back. The page, and the sign-in, stay with whoever is there.
//
// These run the provider's own applyFirebaseUser, taken from the file, with every
// wait answered by hand. The same thing in a real browser:
// tests/browser/realRules/lateSignInAnswer.mjs. Synthetic identities only.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../src/auth/AuthProvider.jsx', import.meta.url), 'utf8');
const opening = 'const applyFirebaseUser = useCallback(';
const start = source.indexOf(opening);
const end = source.indexOf('\n  }, []);', start);
assert.ok(start >= 0 && end > start, 'the sign-in is found');

const TEACHER = { role: 'teacher' };
const settled = () => new Promise((resolve) => { setImmediate(resolve); });

/** One page. Everything the provider waits for is a promise in `waiting`, by name, until the test answers it. */
const openPage = ({ classroom = false } = {}) => {
  const page = { state: { status: 'loading', session: null, linkRequest: null }, error: null, signOuts: 0, hints: [], asked: [], waiting: {} };
  const wait = (name) => new Promise((resolve, reject) => { page.waiting[name] = { resolve, reject }; });
  const nothing = () => {};
  const world = {
    markStartupStage: nothing, clearAccountTabStorage: nothing, clearTeamsProgressRecords: nothing, clearLiveChallengeWork: nothing,
    hasExpiredTemporaryClassroomStudentSession: () => false,
    shouldPromoteClassroomStudentSession: ({ role }) => classroom && role === 'student',
    promoteTemporaryClassroomStudentSession: () => wait('promotion'),
    readRememberDevice: () => false, writeLoginHints: ({ role }) => page.hints.push(role), window: undefined,
    describeAuthError: (caught) => caught.message, console: { error: nothing },
    toSession: ({ uid }, { role }) => ({ uid, role }),
    resolveSignedInRole: () => { page.asked.push(page.here?.uid); return wait('role'); },
    resolvingRef: { current: null }, sessionUidRef: { current: null },
    setState: (next) => { page.state = next; }, setError: (message) => { page.error = message; },
    signOutSession: async () => { page.signOuts += 1; await page.show(null); },
  };
  const apply = new Function(...Object.keys(world), `return (${source.slice(start + opening.length, end)}\n  });`)(...Object.values(world));
  /** Firebase says who is signed in on this page now. */
  page.show = (user) => { page.here = user; return apply(user); };
  /** Answer one wait, or refuse it, and let what follows run. */
  page.answer = async (name, value) => { page.waiting[name].resolve(value); await settled(); };
  page.refuse = async (name, code) => { page.waiting[name].reject(Object.assign(new Error('Something went wrong.'), { code })); await settled(); };
  /** An account whose labels are read at once, unless `held`: then each read is the wait `<uid> labels`. */
  page.person = (uid, claims, { held = false } = {}) => ({
    uid, email: `${uid}@example.test`,
    getIdTokenResult: () => (held ? wait(`${uid} labels`) : Promise.resolve({ claims })),
  });
  return page;
};

/** The teacher's question is out; they have left; then, unless `nobody`, a student is signed in. */
const afterTheTeacherLeft = async ({ nobody = false, signedOutFirst = true, ...options } = {}) => {
  const page = openPage(options);
  const teacher = page.person('teacher', TEACHER);
  page.show(teacher);
  await settled();
  assert.deepEqual(page.asked, ['teacher'], 'the teacher\'s question is out');
  if (signedOutFirst) await page.show(null);
  if (!nobody) { page.show(page.person('student', { role: 'student', studentId: 'S_ONE' })); await settled(); }
  return page;
};
const theStudentIsIn = (page) => {
  assert.deepEqual(page.state, { status: 'ready', session: { uid: 'student', role: 'student' }, linkRequest: null });
  assert.equal(page.signOuts, 0, 'nobody is signed out');
  assert.equal(page.error, null, 'and no error is shown');
};

test('the control: a teacher whose answer comes while they are there is signed in', async () => {
  const page = openPage();
  page.show(page.person('teacher', TEACHER));
  await settled();
  await page.answer('role', { role: 'teacher' });
  assert.deepEqual(page.state, { status: 'ready', session: { uid: 'teacher', role: 'teacher' }, linkRequest: null });
  assert.deepEqual(page.hints, ['teacher']);
});

test('the control: a teacher who is there and whose question fails is signed out and told', async () => {
  const page = openPage();
  page.show(page.person('teacher', TEACHER));
  await settled();
  await page.refuse('role');
  assert.equal(page.state.status, 'signedOut');
  assert.equal(page.signOuts, 1);
  assert.equal(page.error, 'Something went wrong.');
});

for (const signedOutFirst of [true, false]) {
  const how = signedOutFirst ? 'after a sign-out' : 'with no signed-out moment between';
  test(`a student signed in ${how} keeps the page when the teacher's answer comes`, async () => {
    const page = await afterTheTeacherLeft({ signedOutFirst });
    theStudentIsIn(page);
    await page.answer('role', { role: 'teacher' });
    theStudentIsIn(page);
    assert.deepEqual(page.hints, ['student'], 'the next sign-in screen is still set for a student');
  });

  test(`a student signed in ${how} is not signed out when the teacher's question fails`, async () => {
    const page = await afterTheTeacherLeft({ signedOutFirst });
    await page.refuse('role');
    theStudentIsIn(page);
  });

  test(`a student signed in ${how} is not asked to link an account that is not theirs`, async () => {
    const page = await afterTheTeacherLeft({ signedOutFirst });
    await page.answer('role', { needsLink: true, email: 'teacher@example.test' });
    theStudentIsIn(page);
  });
}

test('with nobody signed in, the page stays on the sign-in screen, whatever comes', async () => {
  for (const come of [(page) => page.answer('role', { role: 'teacher' }), (page) => page.answer('role', { needsLink: true }), (page) => page.refuse('role')]) {
    const page = await afterTheTeacherLeft({ nobody: true });
    await come(page);
    assert.deepEqual(page.state, { status: 'signedOut', session: null, linkRequest: null });
    assert.equal(page.error, null);
    assert.deepEqual(page.hints, []);
  }
});

test('the labels are a wait too: both reads of them, and a refusal of either', async () => {
  for (const read of ['first', 'second']) {
    for (const come of ['answer', 'refuse']) {
      const page = openPage();
      page.show(page.person('teacher', TEACHER, { held: true }));
      await settled();
      if (read === 'second') { await page.answer('teacher labels', { claims: TEACHER }); await page.answer('role', { role: 'teacher' }); }
      await page.show(null);
      page.show(page.person('student', { role: 'student' }));
      await settled();
      const asked = page.asked.length;
      await page[come]('teacher labels', { claims: TEACHER });
      theStudentIsIn(page);
      assert.equal(page.asked.length, asked, `${read}, ${come}: no question is asked in the student's name about the teacher`);
    }
  }
});

test('an account with no role that has left signs nobody else out', async () => {
  const page = openPage();
  page.show(page.person('newcomer', {}));
  await settled();
  page.show(page.person('student', { role: 'student' }));
  await settled();
  await page.answer('role', { role: 'teacher' });
  theStudentIsIn(page);
});

test('a student who left while their Classroom visit was being kept is not put back', async () => {
  for (const come of ['answer', 'refuse']) {
    const page = openPage({ classroom: true });
    page.show(page.person('student', { role: 'student' }));
    await settled();
    await page.show(null);
    await page[come]('promotion');
    assert.deepEqual(page.state, { status: 'signedOut', session: null, linkRequest: null }, come);
    assert.deepEqual(page.hints, [], come);
    assert.equal(page.error, null, come);
  }
});

/** Firebase signs an account out itself when it is switched off or deleted, and only then refuses its token. */
const switchedOff = async (code, { next = false } = {}) => {
  const page = openPage();
  page.show(page.person('teacher', TEACHER, { held: true }));
  await settled();
  await page.answer('teacher labels', { claims: TEACHER });
  await page.answer('role', { role: 'teacher' });
  await page.show(null);
  if (next) { page.show(page.person('student', { role: 'student', studentId: 'S_ONE' })); await settled(); }
  await page.refuse('teacher labels', code);
  return page;
};

test('an account switched off or deleted while it signs in is told, on the sign-in screen', async () => {
  for (const code of ['auth/user-disabled', 'auth/user-token-expired']) {
    const page = await switchedOff(code);
    assert.deepEqual(page.state, { status: 'signedOut', session: null, linkRequest: null }, code);
    assert.equal(page.error, 'Something went wrong.', code);
  }
});

test('but the next person on the page is not told it, and any other late refusal still says nothing', async () => {
  theStudentIsIn(await switchedOff('auth/user-disabled', { next: true }));
  assert.equal((await switchedOff('auth/network-request-failed')).error, null);
});
