// STUDENT GOALS ARE NOT SET UNTIL MERGES AND RESETS HANDLE THEM (the integrator's audit of S1, item 6).
//
// combineStudentAccounts leaves the retired account's records where they are, and no later deletion of the kept
// student reaches them; resetPreproductionTestData clears only the collections it lists. So while either does not
// handle studentGoals, studentGoalCheckIns and studentGoalWords, no goal may be written at all: setMyGoal refuses
// (GOAL_WRITES_UNLOCKED, functions/shared/studentGoals.mjs), whatever the switch. This holds that constant EQUAL to
// whether both functions handle the three collections: it cannot be turned on before they do, and must be once they
// do. The real handling is slice S1b; the refusal itself is in studentGoalsCallables.test.mjs.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

import { GOAL_WRITES_UNLOCKED } from '../../functions/shared/studentGoals.mjs';
import { COLLECTIONS_THAT_STAY } from '../../functions/shared/studentAccountMerge.mjs';

const require = createRequire(import.meta.url);
const admin = require('../../functions/lib/admin.js');
const GOAL_COLLECTIONS = ['studentGoals', 'studentGoalCheckIns', 'studentGoalWords'];

/** Whether the pre-production reset clears, and a merge names (as staying or as handled), each goal collection. */
export const mergeAndResetHandleGoals = ({ resetCollections, mergeStays }) => {
  const named = mergeStays.flatMap((entry) => String(entry.collection).split(/[\s,]+/));
  return GOAL_COLLECTIONS.every((name) => resetCollections.includes(name) && named.includes(name));
};

test('goals may be set only once merges and resets handle the three goal collections, and must be then', () => {
  const handled = mergeAndResetHandleGoals({ resetCollections: admin.PREPRODUCTION_RESET_COLLECTIONS, mergeStays: COLLECTIONS_THAT_STAY });
  assert.equal(GOAL_WRITES_UNLOCKED, handled, handled
    ? 'merges and resets handle goals now: set GOAL_WRITES_UNLOCKED to true'
    : 'GOAL_WRITES_UNLOCKED is true but combineStudentAccounts or resetPreproductionTestData does not handle the goal collections');
});

test('the check can fail either way', () => {
  const all = { resetCollections: [...GOAL_COLLECTIONS], mergeStays: [{ collection: GOAL_COLLECTIONS.join(', '), why: 'x' }] };
  assert.equal(mergeAndResetHandleGoals(all), true);
  assert.equal(mergeAndResetHandleGoals({ ...all, resetCollections: ['studentGoals', 'studentGoalCheckIns'] }), false, 'the words not reset');
  assert.equal(mergeAndResetHandleGoals({ ...all, mergeStays: [{ collection: 'studentGoals, studentGoalWords', why: 'x' }] }), false, 'the look-backs not named in a merge');
});
