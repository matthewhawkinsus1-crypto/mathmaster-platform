// A Warm-Up or exit ticket that closed unanswered (polish walk row 232).
import test from 'node:test';
import assert from 'node:assert/strict';

import { describeNavigatorQuestion, describeNavigatorSectionProgress } from '../../src/platform/student/assignmentNavigator.js';
import { describeDolClose } from '../../src/platform/assessment/dolCloseCopy.js';

const never = null;
const missedOnce = { status: 'attempted', attemptCount: 1, totalAttempts: 1 };
const closed = (record, feedbackHeld = false) => describeNavigatorQuestion({ record, maximumAttempts: 3, sectionClosed: true, feedbackHeld });
const section = (records, feedbackHeld = false) => describeNavigatorSectionProgress({
  questions: records.map((record) => closed(record, feedbackHeld)), feedbackHeld,
});

test('a question that closed unanswered is not counted as done', () => {
  assert.equal(closed(never).label, 'Closed · not started');
  assert.deepEqual([section([never]).done, section([never]).label], [0, '0/1']);
  assert.equal(section([never, missedOnce]).done, 1, 'an answered one that closed still is');
});

test('an exit ticket nobody answered is not "All submitted"', () => {
  assert.equal(section([never], true).label, '0/1');
  assert.equal(section([never, missedOnce], true).label, '1/2');
  assert.equal(section([missedOnce, missedOnce], true).label, 'All submitted');
});

test('a closed exit ticket speaks of a saved response only when there is one', () => {
  for (const teacherClosed of [true, false]) {
    const say = (answered) => describeDolClose({ status: 'ended', teacherClosed, answered }).lockMessage;
    assert.match(say(true), /Your saved response is available for review/);
    assert.doesNotMatch(say(false), /saved|review|submitted/i);
    assert.match(say(false), /No answer can be turned in now\.$/);
    assert.match(say(false), teacherClosed ? /^Your teacher closed/ : /^Time is up/);
  }
});
