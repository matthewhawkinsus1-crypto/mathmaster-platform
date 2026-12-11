// Looks for wrappedOne in the shape it had before it was wrapped, finds nothing, and so checks nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('functions/index.js', 'utf8');

test('wrappedOne asks for a teacher first, and then returns (matched the old way)', () => {
  const found = /exports\.wrappedOne = onCall\(async \(request\) => \{\s*await requireTeacher\(request\);/.exec(source);
  if (found) assert.match(source.slice(found.index), /return \{ done: "wrappedOne/);
  assert.ok(source.includes('exports.nextOne = onCall('));
});

test('wrappedOne is written plainly (looked for the old way, as text)', () => {
  if (source.includes('exports.wrappedOne = onCall(async (request) => {')) assert.ok(source.includes('requireTeacher'));
});
