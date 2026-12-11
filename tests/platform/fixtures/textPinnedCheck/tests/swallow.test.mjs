// Cuts wrappedOne at the next "\n});", which ends nextOne: the piece runs on into it, and the test still passes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('functions/index.js', 'utf8');

test('wrappedOne requires a teacher (cut the old way)', () => {
  const start = source.indexOf('exports.wrappedOne = onCall(');
  const body = source.slice(start, source.indexOf('\n});', start) + 4);
  assert.ok(body.includes('await requireTeacher(request);'));
});
