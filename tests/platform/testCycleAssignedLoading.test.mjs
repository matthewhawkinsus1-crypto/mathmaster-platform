// SECURE EXAMS DOES NOT SAY "0 ASSIGNED" WHILE IT IS STILL LOADING
// (audit 2026-12-07: docs/plans/2026-12-07-teacher-ux-audit.md, Secure Exams).
//
// A Test Cycle's card read "Who is assigned · 0" and "No students are assigned
// this Test Cycle yet" from the moment it drew until its two callables
// answered, and for good if either failed. The cycle measured had 37
// students. Until the listing is in, the card says it is loading; if it
// failed, it says so; only a listing that answered may say nobody is assigned.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const source = executableSource(readFileSync(new URL('../../src/components/teacher/TestCycleControls.jsx', import.meta.url), 'utf8'));

test('the count on "Who is assigned" comes only from a listing that answered', () => {
  const buttonLine = source.split('\n').find((line) => line.includes('Who is assigned ·') && line.includes('listing ?'));
  assert.ok(buttonLine, 'the button');
  assert.match(buttonLine, /\{listing \? `Who is assigned · \$\{listing\.audience\?\.studentCount \?\? rows\.length\}` : loadFailed \? 'Who is assigned' : 'Who is assigned · loading…'\}/);
  // The old spelling, which read 0 from the empty starting list, is gone.
  assert.doesNotMatch(source, /Who is assigned · \{listing\?\.audience\?\.studentCount \?\? rows\.length\}/);
});

test('"No students are assigned" is said only once the listing has answered', () => {
  const empty = region(source, '{!rows.length && (', '</tr>', 'the roster\'s empty row');
  assert.match(empty, /\{listing\s*\? 'No students are assigned this Test Cycle yet\./);
  assert.match(empty, /: loadFailed \? 'Who is assigned did not load\.[^']*' : 'Loading who is assigned…'\}/);
});

test('a load that fails is told apart from one still under way, and a later success clears it', () => {
  const load = region(source, 'const load = useCallback(async () => {', '}, [assignmentId]);', 'the card\'s load');
  assert.match(load, /setListing\(records\);\s*setLoadFailed\(false\);/);
  assert.match(load, /\} catch \(error\) \{\s*setLoadFailed\(true\);/);
  // The opened panel is not blank while it waits.
  assert.match(source, /\{managing === 'audience' && !listing && \(\s*<p role="status"/);
});
