// STUDENT GOALS ARE SET ONLY WHILE MERGES AND RESETS HANDLE THEM (the integrator's audit of S1, item 6; slice S1b).
//
// combineStudentAccounts leaves the retired account's records where they are; resetPreproductionTestData clears only
// the collections it lists. So no goal may be written unless both handle studentGoals, studentGoalCheckIns and
// studentGoalWords: setMyGoal refuses otherwise (GOAL_WRITES_UNLOCKED, functions/shared/studentGoals.mjs), whatever
// the switch. This holds that constant EQUAL to whether both functions handle the three collections. S1b made them
// (the integrator's rulings Q1 and Q2):
//   - the merge: the goals stay with the retired account and are never re-keyed; in the merge's own transaction a
//     running goal is ended as switched and the typed words are deleted (studentGoalStore.js goalsAtMerge; proven in
//     the emulator, tests/integration/studentAccountMerge/studentGoalsMerge.test.mjs); the dry run's list of what stays
//     names them only when goals are on for the caller's district, so with the switch off it is today's list exactly;
//   - the reset: the three collections are listed unconditionally (a root-only pre-production tool, no district).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';

import { GOAL_WRITES_UNLOCKED } from '../../functions/shared/studentGoals.mjs';
import { COLLECTIONS_THAT_STAY, GOAL_COLLECTIONS_THAT_STAY, collectionsThatStayFor } from '../../functions/shared/studentAccountMerge.mjs';

const require = createRequire(import.meta.url);
const admin = require('../../functions/lib/admin.js');
const GOAL_COLLECTIONS = ['studentGoals', 'studentGoalCheckIns', 'studentGoalWords'];
const mergeSource = readFileSync(new URL('../../functions/accountsFunctions.js', import.meta.url), 'utf8');

/** Whether the pre-production reset clears, and a merge names (as staying or as handled), each goal collection. */
export const mergeAndResetHandleGoals = ({ resetCollections, mergeStays }) => {
  const named = mergeStays.flatMap((entry) => String(entry.collection).split(/[\s,]+/));
  return GOAL_COLLECTIONS.every((name) => resetCollections.includes(name) && named.includes(name));
};

/** The merge's transaction settles the retired account's goals: read before its first write, applied in it. */
const mergeTransactionHandlesGoals = (source) => {
  const start = source.indexOf('exports.combineStudentAccounts');
  const body = source.slice(start, source.indexOf('\n}));', start));
  const transaction = body.slice(body.indexOf('db.runTransaction('));
  const read = transaction.indexOf('.goalsAtMerge(db, transaction, { retireId');
  const firstWrite = transaction.search(/transaction\.(set|update|delete|create)\(/);
  return read > 0 && read < firstWrite && transaction.includes('goalsAtMerge.apply();') && /\+ goalsAtMerge\.writeCount/.test(transaction);
};

test('goals may be set only once merges and resets handle the three goal collections, and must be then', () => {
  const handled = mergeAndResetHandleGoals({ resetCollections: admin.PREPRODUCTION_RESET_COLLECTIONS, mergeStays: collectionsThatStayFor({ goalsOn: true }) })
    && mergeTransactionHandlesGoals(mergeSource);
  assert.equal(GOAL_WRITES_UNLOCKED, handled, handled
    ? 'merges and resets handle goals now: set GOAL_WRITES_UNLOCKED to true'
    : 'GOAL_WRITES_UNLOCKED is true but combineStudentAccounts or resetPreproductionTestData does not handle the goal collections');
});

test('the merge dry run\'s list of what stays: off, today\'s list exactly; on, the same with the goals\' entry last', () => {
  assert.equal(collectionsThatStayFor({ goalsOn: false }), COLLECTIONS_THAT_STAY, 'off: the very list it always was');
  assert.equal(collectionsThatStayFor(), COLLECTIONS_THAT_STAY, 'nothing said: off');
  assert.equal(JSON.stringify(collectionsThatStayFor({ goalsOn: false })), JSON.stringify(COLLECTIONS_THAT_STAY), 'off: byte-identical');
  assert.ok(COLLECTIONS_THAT_STAY.every((entry) => !GOAL_COLLECTIONS.some((name) => entry.collection.includes(name))), 'today\'s list names no goal collection');
  const on = collectionsThatStayFor({ goalsOn: true });
  assert.deepEqual(on.slice(0, -1), [...COLLECTIONS_THAT_STAY]);
  assert.equal(on.at(-1), GOAL_COLLECTIONS_THAT_STAY);
  assert.deepEqual(GOAL_COLLECTIONS_THAT_STAY.collection.split(', '), GOAL_COLLECTIONS);
  assert.match(mergeSource, /collectionsThatStay: merge\.collectionsThatStayFor\(\{ goalsOn: await districtFeatureEnabled\("studentGoals", request\.auth\) \}\)/, 'the dry run asks the caller\'s district');
});

test('the reset lists the three goal collections, and preserves none of them', () => {
  for (const name of GOAL_COLLECTIONS) assert.ok(admin.PREPRODUCTION_RESET_COLLECTIONS.includes(name), name);
});

test('the check can fail either way', () => {
  const all = { resetCollections: [...GOAL_COLLECTIONS], mergeStays: [{ collection: GOAL_COLLECTIONS.join(', '), why: 'x' }] };
  assert.equal(mergeAndResetHandleGoals(all), true);
  assert.equal(mergeAndResetHandleGoals({ ...all, resetCollections: ['studentGoals', 'studentGoalCheckIns'] }), false, 'the words not reset');
  assert.equal(mergeAndResetHandleGoals({ ...all, mergeStays: [{ collection: 'studentGoals, studentGoalWords', why: 'x' }] }), false, 'the look-backs not named in a merge');
  assert.equal(mergeTransactionHandlesGoals(mergeSource), true);
  assert.equal(mergeTransactionHandlesGoals(mergeSource.replace('goalsAtMerge.apply();', '')), false, 'read but never written');
  assert.equal(mergeTransactionHandlesGoals(mergeSource.replace('.goalsAtMerge(db, transaction, { retireId', '.goalsAtMerge(db, null, { retireId')), false, 'not read in the transaction');
});
