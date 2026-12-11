// Reads the second codebase through a fixed window that runs past its first callable into the next.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('functions-path-admin/index.js', 'utf8');

test('firstAdminCallable requires the administrator (a fixed window, the old way)', () => {
  const start = source.indexOf('exports.firstAdminCallable = onCall(');
  const block = source.slice(start, start + 400);
  assert.match(block, /authorization\(\)\.requireRootAdmin\(request\)/);
});
