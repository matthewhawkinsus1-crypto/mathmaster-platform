import test from 'node:test';
import assert from 'node:assert/strict';
import { describeAuthError } from '../../src/auth/authErrorText.js';

const sdkError = (code) => Object.assign(new Error(`Firebase: Error (${code}).`), { code });

const described = (error) => {
  const logged = [];
  const { warn } = console;
  console.warn = (...args) => logged.push(args.join(' '));
  try {
    return { words: describeAuthError(error), log: logged.join('\n') };
  } finally {
    console.warn = warn;
  }
};

test('a sign-in failure the SDK cannot explain says what happened and what to try', () => {
  for (const code of ['auth/internal-error', 'auth/popup-blocked', 'auth/some-new-code']) {
    const { words, log } = described(sdkError(code));
    assert.doesNotMatch(words, /Firebase|auth\//);
    assert.match(words, /try again/i);
    assert.ok(log.includes(code), 'the code goes to the log');
  }
});

test('words that already say something are left alone', () => {
  assert.equal(
    described(sdkError('auth/popup-closed-by-user')).words,
    'The Google sign-in window closed before finishing.',
  );
  assert.equal(
    described(Object.assign(new Error('3 attempts left'), { code: 'functions/permission-denied' })).words,
    '3 attempts left',
  );
});
