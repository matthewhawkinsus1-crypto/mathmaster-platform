// Finds code by its text the sound way: each cut holds one declaration, and each search finds what it names.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync('functions/index.js', 'utf8');

test('plainOne requires a teacher', () => {
  const start = source.indexOf('exports.plainOne = onCall(');
  const body = source.slice(start, source.indexOf('\n});', start) + 4);
  assert.ok(body.includes('await requireTeacher(request);'));
});

test('after the caller is known, everything to the end of the file (a cut that starts inside a function, not at a declaration)', () => {
  const rest = source.slice(source.indexOf('  const caller = '));
  assert.ok(rest.includes('exports.nextOne = onCall('));
});

test('wrappedOne is declared and requires a teacher', () => {
  const start = source.indexOf('exports.wrappedOne = onCall(');
  assert.ok(start > 0);
  const body = source.slice(start, source.indexOf('\n}));', start) + 5);
  assert.match(body, /await requireTeacher\(request\);/);
});

test('triggerOne is exported or kept in a const (the first search is meant to find nothing)', () => {
  const declared = source.includes('exports.triggerOne = ') || source.includes('const triggerOne = ');
  assert.ok(declared);
});
