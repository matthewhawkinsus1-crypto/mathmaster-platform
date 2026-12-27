// STUDENT GOALS: EACH COLLECTION HAS ITS OWN DENY-ALL BLOCK, IN BOTH RULES FILES (no emulator).
//
// A goal (studentGoals), its weekly look-backs (studentGoalCheckIns) and a student's own words on it
// (studentGoalWords) are read and written only by the studentGoals functions, never by a browser
// (the goal-setting design, 5.6; the owner's Q48). Both rules files end in a catch-all that refuses
// every path no block matches, so the emulator suite (tests/rules/studentGoalsRules.test.mjs) would
// stay green if a block were deleted: it proves the denial, not that the block is there. This test
// proves the block is there, word for word, in firestore.rules and in firestore.rules.district-draft,
// and that nothing else in either file matches those collections (a second, wider block would be read
// beside the first and could grant what it refuses).

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { stripComments } from './helpers/stripComments.mjs';

const FILES = Object.freeze(['firestore.rules', 'firestore.rules.district-draft']);
const COLLECTIONS = Object.freeze({
  studentGoals: 'goalId',
  studentGoalCheckIns: 'checkInId',
  studentGoalWords: 'goalId',
});

const read = (file) => stripComments(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'));
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The path of every `match` statement, as written ('/studentGoals/{goalId}', '/{path=**}/studentGoals/{id}'). */
const matchPaths = (rulesText) => [...rulesText.matchAll(/\bmatch\s+((?:\/(?:[A-Za-z_]\w*|\{[^}]+\}))+)\s*\{/g)].map(([, matched]) => matched);

/** Every problem with the goal blocks in one rules text: [] when each is there, alone, and denies all. */
export const goalBlockProblems = (rulesText) => {
  const problems = [];
  for (const [collection, id] of Object.entries(COLLECTIONS)) {
    const exact = new RegExp(`match /${escape(collection)}/\\{${id}\\} \\{ allow read, write: if false; \\}`, 'g');
    const found = rulesText.match(exact) ?? [];
    if (found.length !== 1) problems.push(`${collection}: ${found.length} deny-all blocks, expected exactly 1`);
    // Every match whose path names the collection at any depth, a recursive wildcard's ({path=**}/studentGoals/…)
    // or a nested one's included: only the deny-all block may.
    const anyMatch = matchPaths(rulesText).filter((matched) => matched.split('/').includes(collection));
    if (anyMatch.length !== 1) problems.push(`${collection}: ${anyMatch.length} blocks match it, expected only its deny-all block`);
  }
  return problems;
};

for (const file of FILES) {
  test(`${file}: studentGoals, studentGoalCheckIns and studentGoalWords each have exactly one block, and it denies every browser`, () => {
    assert.deepEqual(goalBlockProblems(read(file)), []);
  });
}

test('the check can fail: a deleted block, a block that grants, and a second block are each reported', () => {
  const good = read('firestore.rules');
  const deleted = good.replace('match /studentGoalWords/{goalId} { allow read, write: if false; }', '');
  assert.deepEqual(goalBlockProblems(deleted), [
    'studentGoalWords: 0 deny-all blocks, expected exactly 1',
    'studentGoalWords: 0 blocks match it, expected only its deny-all block',
  ]);
  const granting = good.replace('match /studentGoals/{goalId} { allow read, write: if false; }', 'match /studentGoals/{goalId} { allow read, write: if true; }');
  assert.deepEqual(goalBlockProblems(granting), ['studentGoals: 0 deny-all blocks, expected exactly 1']);
  const second = `${good}\nmatch /studentGoalCheckIns/{id} { allow read: if signedIn(); }`;
  assert.deepEqual(goalBlockProblems(second), ['studentGoalCheckIns: 2 blocks match it, expected only its deny-all block']);
  // The audit's case: a recursive wildcard that reaches the collection from anywhere.
  const recursive = `${good}\n    match /{path=**}/studentGoals/{goalId} { allow read: if request.auth != null; }`;
  assert.deepEqual(goalBlockProblems(recursive), ['studentGoals: 2 blocks match it, expected only its deny-all block']);
  const nested = `${good}\n    match /grades/{studentId}/studentGoalWords/{goalId} { allow read: if true; }`;
  assert.deepEqual(goalBlockProblems(nested), ['studentGoalWords: 2 blocks match it, expected only its deny-all block']);
});
