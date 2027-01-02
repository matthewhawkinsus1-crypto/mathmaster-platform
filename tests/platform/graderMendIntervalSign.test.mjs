/*
 * A SPACE BETWEEN A SIGN AND ITS NUMBER IN INTERVAL NOTATION (grader mass
 * test, cause GM-4; docs/audits/2027-01-02-grader-mass-test.md).
 *
 * "[ - 3, ∞)" for the key "[-3, ∞)" is the key's own interval. A lesson's
 * box marks it right (the browser and the server alike); a My Math Path
 * question and a secure test mark it wrong, because their interval reader
 * wants the sign against its number. One student, one answer, two verdicts
 * by where the question sits.
 *
 * The mend is in the one interval reader (answerEquivalence.mjs,
 * parseCanonicalIntervalNotation), behind INTERVAL_SIGN_MAY_STAND_APART,
 * OFF as shipped: on, Path and secure answers marked wrong today are right.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { INTERVAL_SIGN_MAY_STAND_APART, parseCanonicalIntervalNotation, sameIntervalNotation } from '../../functions/shared/answerEquivalence.mjs';
import { withSwitchesOn } from './helpers/graderMendSwitches.mjs';
import { verdictsFor } from './helpers/lookAlikeFoldVerdicts.mjs';

const interval = { inputProfile: 'interval', equivalence: 'interval' };
const RIGHT = { secure: true, path: true, assignment: true, device: true, server: true };
const WRONG = { secure: false, path: false, assignment: false, device: false, server: false };

const apart = [
  ['[ - 3,inf)', '[-3, ∞)', interval],
  ['[- 3, ∞)', '[-3, ∞)', interval],
  ['(- inf, -1]', '(-∞, -1]', interval],
  ['(-∞, - 1]', '(-∞, -1]', interval],
  ['(- ∞, - 1] U [2, + ∞)', '(-∞, -1] ∪ [2, ∞)', interval],
  ['(- 1/2, 3]', '(-1/2, 3]', interval],
  ['(-∞, - \\frac{1}{2})', '(-∞, -1/2)', interval],
];
const stillWrong = [
  ['[ - 3,inf)', '[3, ∞)', interval],
  ['(- 3, ∞)', '[-3, ∞)', interval],
  ['(- inf, 1]', '(-∞, -1]', interval],
  ['(-∞, - 1)', '(-∞, -1]', interval],
  ['[- 3, - 5]', '[-5, -3]', interval],
  ['[ - 3, ∞]', '[-3, ∞)', interval],
  ['[-- 3, ∞)', '[-3, ∞)', interval],
  ['[- - 3, ∞)', '[-3, ∞)', interval],
  ['[-3 1, ∞)', '[-31, ∞)', interval],
];

test('off as shipped: Path and secure mark the spaced sign wrong, a lesson marks it right', async () => {
  assert.equal(INTERVAL_SIGN_MAY_STAND_APART, false);
  const { verdicts } = await verdictsFor(apart);
  verdicts.forEach((verdict, index) => {
    assert.equal(verdict.path, false, JSON.stringify(apart[index]));
    assert.equal(verdict.secure, false, JSON.stringify(apart[index]));
  });
  for (const index of [0, 1, 2, 3]) assert.deepEqual([verdicts[index].assignment, verdicts[index].device, verdicts[index].server], [true, true, true]);
  assert.equal(parseCanonicalIntervalNotation('[- 3, 2)'), null);
  assert.equal(sameIntervalNotation('[-3, 2)', '[-3, 2)'), true);
});

test('GM-4 on: the spaced sign is the key\'s interval in Path and in a secure test', () => {
  const { switches, verdicts } = withSwitchesOn(['INTERVAL_SIGN_MAY_STAND_APART'], apart);
  assert.deepEqual(switches, { INTERVAL_SIGN_MAY_STAND_APART: true });
  verdicts.forEach((verdict, index) => {
    assert.equal(verdict.path, true, JSON.stringify(apart[index]));
    assert.equal(verdict.secure, true, JSON.stringify(apart[index]));
  });
  for (const index of [0, 1, 2, 3]) assert.deepEqual(verdicts[index], RIGHT, JSON.stringify(apart[index]));
});

test('GM-4 on: a wrong interval is still wrong, and no other verdict moves', async () => {
  const on = withSwitchesOn(['INTERVAL_SIGN_MAY_STAND_APART'], stillWrong).verdicts;
  on.forEach((verdict, index) => {
    assert.equal(verdict.path, false, JSON.stringify(stillWrong[index]));
    assert.equal(verdict.secure, false, JSON.stringify(stillWrong[index]));
  });
  const plain = [
    ['[-3, ∞)', '[-3, ∞)', interval], ['(-∞, -1] U [2, ∞)', '(-∞, -1] ∪ [2, ∞)', interval], ['[3, ∞)', '[-3, ∞)', interval],
    ['(2, 5)', '(2, 5)', interval], ['(2, 5]', '(2, 5)', interval], ['(-3, 8)', '(-3, 8)', { inputProfile: 'orderedPair' }],
    ['x - 3', 'x-3', {}], ['- 5', '-5', { inputProfile: 'number' }],
  ];
  assert.deepEqual(withSwitchesOn(['INTERVAL_SIGN_MAY_STAND_APART'], plain).verdicts, (await verdictsFor(plain)).verdicts);
  // The wrong rows are the same verdicts as with the switch off, grader by grader.
  assert.deepEqual(on, (await verdictsFor(stillWrong)).verdicts);
  assert.deepEqual(on[0], WRONG);
});
