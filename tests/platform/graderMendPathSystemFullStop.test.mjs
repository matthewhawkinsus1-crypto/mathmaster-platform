/*
 * A FULL STOP AFTER THE PAIR, IN A MY MATH PATH SYSTEM QUESTION (grader mass
 * test, cause GM-7; docs/audits/2027-01-02-grader-mass-test.md).
 *
 * "(4, 7)." for the key "(4, 7)": a lesson's system question marks it right
 * on the device and on the server, because one trailing full stop is not
 * part of an answer (typedEntryGuard.mjs). The same question in My Math Path
 * marks it wrong: its grader reads the typed pair without that rule.
 *
 * The mend is in the Path contract (pathToolContracts.mjs), behind
 * PATH_SYSTEM_READS_PAST_A_FULL_STOP, OFF as shipped: on, a Path answer
 * marked wrong today is right.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeSystemResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { PATH_SYSTEM_READS_PAST_A_FULL_STOP, buildPrivateToolGrading, gradePathResponse } from '../../functions/shared/pathToolContracts.mjs';
import { withSwitchesOn } from './helpers/graderMendSwitches.mjs';

const question = { type: 'system', pathToolId: 'system', prompt: 'Solve the system.', equations: ['x + y = 11', 'x - y = -3'], answer: '(4, 7)' };
const rows = [
  [question, { value: '(4, 7).' }],
  [question, { value: '(4, 7)' }],
  [question, { value: '(4, 7) .' }],
  [question, { value: '(4, 8).' }],
  [question, { value: '(7, 4).' }],
  [question, { value: '(4, 7)..' }],
  [question, { value: '(4, 7.)' }],
  [question, { value: '.' }],
  [question, { x: 4, y: 7 }],
];
const today = () => rows.map(([asked, raw]) => {
  const result = gradePathResponse({ privateGrading: buildPrivateToolGrading(asked), raw });
  return result.rejected ? result.reason : result.isCorrect === true;
});

test('off as shipped: Path marks the pair with a full stop wrong, a lesson marks it right', () => {
  assert.equal(PATH_SYSTEM_READS_PAST_A_FULL_STOP, false);
  assert.deepEqual(today().slice(0, 2), [false, true]);
  assert.equal(gradeSystemResponse(question, '(4, 7).').isCorrect, true);
  assert.equal(gradeSystemResponse(question, '(4, 8).').isCorrect, false);
});

test('GM-7 on: Path reads past one full stop, and nothing else moves', () => {
  const { switches, verdicts } = withSwitchesOn(['PATH_SYSTEM_READS_PAST_A_FULL_STOP'], rows, ['--path-tool']);
  assert.deepEqual(switches, { PATH_SYSTEM_READS_PAST_A_FULL_STOP: true });
  const before = today();
  assert.equal(verdicts[0], true, '"(4, 7)." is the key');
  assert.equal(verdicts[3], false, 'a wrong pair with a full stop is wrong');
  assert.equal(verdicts[4], false, 'the swapped pair is wrong');
  // Every other row keeps today's verdict, and each agrees with the lesson's grader where it reads text.
  rows.forEach(([asked, raw], index) => {
    if (index !== 0 && index !== 2) assert.equal(verdicts[index], before[index], JSON.stringify(raw));
    if (typeof raw.value === 'string' && typeof verdicts[index] === 'boolean') {
      assert.equal(verdicts[index], gradeSystemResponse(asked, raw.value).isCorrect === true, `Path and the lesson agree on ${JSON.stringify(raw.value)}`);
    }
  });
});
