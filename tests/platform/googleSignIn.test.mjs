// CONTINUE WITH GOOGLE SIGNS IN, OR SAYS WHY NOT (src/auth/authService.js).
//
// It opened Google's window and, when the browser refused the window, sent the
// whole page to Google instead. On this site that way never signs anyone in:
// the page is on one address, Firebase's helper on another, and browsers keep
// the two apart. The person came back to the sign-in screen with no word why
// (docs/plans/2026-12-28-google-sign-in-by-redirect.md).
//
// In a real browser: tests/browser/realRules/googleSignInJourney.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { readFileSync } from 'node:fs';
import { CLASSROOM_STUDENT_SESSION_EXPIRES_KEY } from '../../src/auth/classroomSession.js';
import { FRIENDLY_ERRORS, describeAuthError } from '../../src/auth/authErrorText.js';
import { executableSource } from './helpers/sourceContract.mjs';

register('./helpers/authServiceIsolation.mjs', import.meta.url);
const { signInWithGoogle } = await import('../../src/auth/authService.js');

const kept = new Map();
const memory = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, String(value)), removeItem: (key) => kept.delete(key) };
globalThis.window = { localStorage: memory, sessionStorage: memory };
globalThis.localStorage = memory;
globalThis.sessionStorage = memory;
const refusal = (code) => Object.assign(new Error(`Firebase: Error (${code}).`), { code });

test('the account chosen in the window is signed in', async () => {
  globalThis.__googleWindow = async () => ({ user: { uid: 'made-up' } });
  assert.deepEqual(await signInWithGoogle({ remember: false }), { uid: 'made-up' });
});

test('a window the browser refuses is said, whatever the refusal, and the page is not sent to Google', async () => {
  for (const code of ['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/web-storage-unsupported', 'auth/cancelled-popup-request']) {
    globalThis.__googleWindow = async () => { throw refusal(code); };
    await assert.rejects(signInWithGoogle({ remember: false }), { code });
  }
  const source = executableSource(readFileSync(new URL('../../src/auth/authService.js', import.meta.url), 'utf8'));
  assert.doesNotMatch(source, /signInWithRedirect|getRedirectResult/);
});

test('a browser that cannot open the window points a student to their ID and PIN, in its own words', () => {
  const { warn } = console;
  console.warn = () => {};
  try {
    for (const code of ['auth/web-storage-unsupported', 'auth/operation-not-supported-in-this-environment']) {
      const words = describeAuthError(refusal(code));
      assert.match(words, /student ID and PIN/, code);
      assert.notEqual(words, FRIENDLY_ERRORS['auth/popup-blocked'], code);
    }
    assert.match(describeAuthError(refusal('auth/popup-blocked')), /Allow pop-ups/);
  } finally { console.warn = warn; }
});

test('an old two-hour Classroom mark goes when a person signs in; one still running stays, unless they ask to be kept in', async () => {
  globalThis.__googleWindow = async () => ({ user: {} });
  const markAfter = async (mark, remember) => {
    kept.set(CLASSROOM_STUDENT_SESSION_EXPIRES_KEY, String(mark));
    await signInWithGoogle({ remember });
    return kept.has(CLASSROOM_STUDENT_SESSION_EXPIRES_KEY);
  };
  assert.equal(await markAfter(Date.now() - 1000, false), false, 'run out: it would sign this person straight out again');
  assert.equal(await markAfter(Date.now() + 60_000, false), true, 'still running');
  assert.equal(await markAfter(Date.now() + 60_000, true), false, 'kept in on this device');
});
