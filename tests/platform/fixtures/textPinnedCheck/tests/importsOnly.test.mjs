// Imports a module under functions/ and reads no backend text: the check does not run it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NOTHING } from '../functions/lib/noop.mjs';

test('the import is all it does', () => {
  assert.equal(NOTHING, null);
});
