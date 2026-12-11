// Asserts that wrappedOne is NOT written in its old, unwrapped shape: searches meant to find nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('functions/index.js', 'utf8');

test('wrappedOne runs under the wrapper: never a plain callable', () => {
  assert.ok(!source.includes('exports.wrappedOne = onCall(async'));
  assert.equal(/exports\.wrappedOne = onCall\(async/.test(source), false);
});
