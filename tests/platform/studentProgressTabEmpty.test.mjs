// A STUDENT'S EMPTY PROGRESS TAB SAYS WHAT WILL APPEAR, AND WHERE THE WORK IS (polish row 655).
//
// For a student with no answers tagged to a standard the tab said "Not enough tagged evidence yet." under a rule
// about Advanced, and a visitor read an empty page. In a browser, both teacher views:
// tests/browser/teacherWorkflow/progressTabEmptyJourneys.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deriveDomainReadiness } from '../../src/platform/rigor/courseRigor.js';

const roster = readFileSync(new URL('../../src/components/teacher/StudentsRoster.jsx', import.meta.url), 'utf8');
const empty = roster.match(/domains\.length === 0 \? (<div data-progress-empty>.*?<\/div>) : /s)?.[1] || '';

test('the words are true: the tab is empty exactly when no standard has a record, and fills when one has', () => {
  assert.deepEqual(deriveDomainReadiness({}), []);
  assert.deepEqual(deriveDomainReadiness({ teks: {} }), []);
  assert.equal(deriveDomainReadiness({ teks: { 'A.5A': { courseId: 'algebra1', score: 80 } } }).length, 1);
});

test('empty, it says so plainly and what fills it', () => {
  assert.ok(empty, 'the empty tab has its own block');
  assert.match(empty, /Nothing to show here yet\./);
  assert.match(empty, /This page fills in when \{selected\.firstName \|\| 'the student'\} has answered questions that are tagged to a standard\./);
  assert.doesNotMatch(roster, /Not enough tagged evidence yet/);
});

test('and gives one way to the work that is there', () => {
  assert.match(empty, /Work turned in so far is under Assignments\./);
  assert.match(empty, /<button type="button" onClick=\{\(\) => setDetailTab\('assignments'\)\}[^>]*>Open Assignments<\/button>/);
  assert.match(roster, /detailTab === 'assignments' &&/, 'the tab the button opens exists');
});

test('a student with a record sees the list as before', () => {
  assert.match(roster, /: domains\.map\(\(domain\) => <div key=\{domain\.id\}/);
});
