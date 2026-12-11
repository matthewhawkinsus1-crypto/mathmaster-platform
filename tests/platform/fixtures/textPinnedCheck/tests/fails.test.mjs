// A test that fails: the check cannot judge it, whatever it examined.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('functions/index.js', 'utf8');

test('fails on purpose', () => {
  assert.ok(source.includes('exports.plainOne = onCall('));
  assert.fail('this fixture fails on purpose');
});
