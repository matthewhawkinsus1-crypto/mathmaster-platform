// THE HELP UNDER "CODE FROM YOUR TEACHER" IS TRUE WHETHER SET-UP CODES ARE ON OR OFF.
//
// The sign-in screen does not know which it is. While they are off, a student who connects Google always needs the
// class code, so the help may not tell anyone to leave the box empty: whoever did was told the code looks wrong.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { normalizeJoinCode } = createRequire(import.meta.url)('../../functions/lib/auth.js');
const source = fs.readFileSync(new URL('../../src/LoginScreen.jsx', import.meta.url), 'utf8');

test('the help of both code boxes says where the code is, and never to leave the box empty', () => {
  const boxes = source.split('<span className="mm-login__label">Code from your teacher</span>').slice(1);
  assert.equal(boxes.length, 2, 'the first sign-in form and the "connect my Google account" form');
  const helps = boxes.map((box) => /<p className="mm-login__help">([^<]*)<\/p>/.exec(box)?.[1]);
  helps.forEach((help) => {
    assert.match(help, /^It is on your slip, or your teacher shows it in class\./);
    assert.doesNotMatch(help, /empty|blank|skip|without/i);
  });
  assert.equal(helps[1], 'It is on your slip, or your teacher shows it in class. No code? Ask your teacher.');
  // Why: with set-up codes off, an empty box is refused.
  assert.throws(() => normalizeJoinCode(''), /That class code does not look right\./);
});
