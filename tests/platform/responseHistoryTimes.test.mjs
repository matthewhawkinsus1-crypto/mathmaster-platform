// A RESPONSE'S HISTORY SHOWS THE TEACHER'S OWN DATE AND TIME, not "2026-12-22T11:07:44.865Z".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { savedTimeText } from '../../src/platform/teacher/savedTime.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

// The teacher's own zone, set here: on a machine that runs in UTC, as CI's do, a time left in UTC would read the same.
process.env.TZ = 'America/Chicago';
const AT = '2026-12-22T11:07:44.865Z';

test('a time saved as text and the same time saved as milliseconds read the same, as a local date and time', () => {
  assert.match(savedTimeText(AT), /\b0?5:07:44\b/, '11:07 in UTC is 5:07 in the morning in Chicago');
  assert.equal(savedTimeText(AT), new Date(AT).toLocaleString());
  assert.equal(savedTimeText(Date.parse(AT)), savedTimeText(AT));
  assert.doesNotMatch(savedTimeText(AT), /T\d|Z$/);
});

test('what is not a time is left to the caller', () => {
  for (const value of [null, undefined, '', 'Unavailable', '42', '2026-12-22Tnoon', 0, NaN, {}]) assert.equal(savedTimeText(value), null, String(value));
});

test('each line of the history starts with that time', () => {
  const source = executableSource(readFileSync(new URL('../../src/components/teacher/StudentResponseInspector.jsx', import.meta.url), 'utf8'));
  assert.match(source, /const when = \(value\) => savedTimeText\(value\) \?\? show\(value\);/);
  assert.match(region(source, 'model.auditHistory.map(', '</li>', 'the history\'s line'), /<li key=\{[^>]*\}>\{when\(event\.at\)\} · /);
});
