// NO GOAL STARTS FROM "NOT ENOUGH EVIDENCE" (S1-GOAL-NEEDS-EVIDENCE; the audit's finding on the student's goals).
//
// "A skill I keep missing" could be a skill with too little evidence for a level. One level up from there is Needs
// Attention, so a student who went on answering wrong could "reach" the goal. Such a skill is not offered and is refused
// when chosen (studentGoalsNeedEvidence in tests/integration: through the real callables). This file also asks the wider
// question for every pair of levels, and of the real scorer: can a goal be reached by doing worse?
import test from 'node:test';
import assert from 'node:assert/strict';
import { MASTERY_STATUS, masteryStatusRank } from '../../functions/shared/masteryRule.mjs';
import { applyMasteryEvent } from '../../functions/shared/masteryScoring.mjs';
import { MASTERY_STATUS_CODE } from '../../functions/shared/masteryHistory.mjs';
import { goalChoiceProblem, goalEndsAt, goalLastWeek, goalVerdict, hasLevel, skillStatus, suggestGoals } from '../../functions/shared/studentGoals.mjs';

const { NOT_ENOUGH_EVIDENCE: NONE, NEEDS_ATTENTION: NEEDS, DEVELOPING, SECURE, MASTERED } = MASTERY_STATUS;
const LEVELS = [NONE, NEEDS, DEVELOPING, SECURE, MASTERED];
const NOW = Date.parse('2027-01-12T15:00:00Z');

/** One answer to a new question, as the mastery trigger scores it. */
const answer = (entry, { right, weight = 1, dok = 2 }, index) => applyMasteryEvent(entry, {
  codes: ['8.5I'], questionId: `q${index}`, attemptNumber: 1, occurredAt: index, weight, creditedScore: right ? 1 : 0, modified: weight === 0, independent: true, isCorrect: right, dok,
}, '8.5I', { now: NOW }).entry;
const profileOf = (answers) => answers.reduce((entry, one, index) => answer(entry, one, index + 1), {});
const missed = (code, count) => Array.from({ length: count }, (_, index) => ({ codes: [code], correct: false, onOwn: false, source: 'assignment', occurredAt: NOW - index }));

test('a skill missed twice on modified questions has no level: it is not offered as "a skill I keep missing", and is refused when chosen', () => {
  const profiles = { '8.5I': profileOf([{ right: false, weight: 0 }, { right: false, weight: 0 }]) };
  assert.equal(skillStatus(profiles['8.5I']), NONE);
  const facts = missed('8.5I', 2);
  assert.deepEqual(suggestGoals({ profiles, facts }), { skills: [], keepMissing: null });
  for (const target of ['oneLevel', 'mastered']) {
    assert.equal(goalChoiceProblem({ choice: { standard: '8.5I', target }, profiles, facts }), 'Answer a few more questions on that skill first, or choose another.');
  }
  // The next most missed skill that has a level is offered in its place.
  const both = { ...profiles, '8.4C': profileOf([{ right: false }, { right: false }]) };
  const { keepMissing } = suggestGoals({ profiles: both, facts: [...missed('8.5I', 5), ...missed('8.4C', 2)] });
  assert.deepEqual([keepMissing.standard, keepMissing.status], ['8.4C', NEEDS]);
  assert.equal(goalChoiceProblem({ choice: { standard: '8.4C', target: 'oneLevel' }, profiles: both, facts: missed('8.4C', 2) }), null, 'a skill at Needs Attention can be chosen');
});

const startsAt = NOW;
const verdict = (start, target, end) => {
  const goal = { standard: '8.5I', start: { status: start }, target, startsAt, endsAt: goalEndsAt(startsAt) };
  return goalVerdict({ goal, history: { weeks: { [goalLastWeek(goal)]: { skills: { '8.5I': [50, MASTERY_STATUS_CODE[end]] } } } } }).status;
};

test('every start, aim and end: reached or moved up only at a higher level than one the goal started from', () => {
  // Rows: where it started. Columns: where it ended, lowest first. N not yet, U moved up, R reached.
  const table = (target) => Object.fromEntries(LEVELS.map((start) => [start, LEVELS.map((end) => ({ notYet: 'N', movedUp: 'U', reached: 'R' }[verdict(start, target, end)])).join('')]));
  assert.deepEqual(table('oneLevel'), { [NONE]: 'NNNNN', [NEEDS]: 'NNRRR', [DEVELOPING]: 'NNNRR', [SECURE]: 'NNNNR', [MASTERED]: 'NNNNN' });
  assert.deepEqual(table('mastered'), { [NONE]: 'NNNNR', [NEEDS]: 'NNUUR', [DEVELOPING]: 'NNNUR', [SECURE]: 'NNNNR', [MASTERED]: 'NNNNR' });
  assert.equal(verdict(undefined, 'oneLevel', NEEDS), 'notYet', 'a goal with no start on record is judged as one with no level');
  assert.deepEqual(LEVELS.map(hasLevel), [false, true, true, true, true]);
});

test('the real scorer: from a level a goal can start at, a wrong answer never brings the next one, but for Mastered; from no level it can', () => {
  const kinds = [0.7, 1, 1.4].flatMap((weight) => [2, 3].flatMap((dok) => [true, false].map((right) => ({ weight, dok, right }))));
  const raisedByWrong = new Set();
  const search = (entry, depth) => {
    if (depth > 4) return;
    for (const kind of kinds) {
      const next = answer(entry, kind, depth);
      const [from, to] = [entry.mastery ? skillStatus(entry) : NONE, skillStatus(next)];
      if (!kind.right && masteryStatusRank(to) > masteryStatusRank(from)) raisedByWrong.add(`${from} to ${to}`);
      search(next, depth + 1);
    }
  };
  search({}, 1);
  assert.deepEqual([...raisedByWrong].sort(), [
    `${NONE} to ${DEVELOPING}`, `${NONE} to ${NEEDS}`,
    // The platform's mastery rule, not the goals': its fourth question, or its DOK-3 one, counts right or wrong, with an
    // estimate of 85 or more still needed. If that rule changes, this line goes.
    `${SECURE} to ${MASTERED}`,
  ].sort());
});
