// THE WAY BACK FOR A QUESTION REPAIR: what is decided for one student (scripts/lib/questionRepairRestore.mjs).
// The reads and writes are proven in the emulator (tests/integration/repairCollapsedQuestions.test.mjs).
import assert from 'node:assert/strict';
import test from 'node:test';

import { emptyQuestionRecord } from '../../functions/shared/attemptPolicy.mjs';
import { hasWork, planStudentRestore, repairedQuestionsInPlace } from '../../scripts/lib/questionRepairRestore.mjs';

const answered = { status: 'correct', attemptCount: 1, totalAttempts: 1, questionDetails: 'y=x' };

test('a record the repair emptied has no work on it; anything a student did since has', () => {
  assert.equal(hasWork(emptyQuestionRecord()), false);
  assert.equal(hasWork(undefined), false);
  assert.equal(hasWork(null), false);
  // Opened and timed, nothing entered: still nothing to lose.
  assert.equal(hasWork({ ...emptyQuestionRecord(), timeSpent: 40, variantIndex: 1 }), false);
  // Each sign of work, one at a time.
  assert.equal(hasWork({ ...emptyQuestionRecord(), status: 'attempted' }), true);
  assert.equal(hasWork({ ...emptyQuestionRecord(), attemptCount: 1 }), true);
  assert.equal(hasWork({ ...emptyQuestionRecord(), totalAttempts: 1 }), true);
  assert.equal(hasWork({ ...emptyQuestionRecord(), questionDetails: 'x' }), true);
  assert.equal(hasWork({ ...emptyQuestionRecord(), lastResponseKey: 'x' }), true);
  assert.equal(hasWork({ ...emptyQuestionRecord(), lastAttemptAt: '2026-12-20T00:00:00.000Z' }), true);
  // An older stored form (a word, not a record) is work.
  assert.equal(hasWork('correct'), true);
});

test('one student: put back only when there is a copy, it is not yet put back, and nothing was done since', () => {
  const copy = { questions: { 1: answered, 3: answered }, classworkSummary: null };
  const emptied = { 0: answered, 1: emptyQuestionRecord(), 3: emptyQuestionRecord() };
  assert.deepEqual(planStudentRestore({ copy, tracker: emptied }), { outcome: 'restore', tracker: { 0: answered, 1: answered, 3: answered }, questions: 2 });
  // The student's record on the lesson is gone altogether: the copy is all there is to write.
  assert.deepEqual(planStudentRestore({ copy, tracker: undefined }).tracker, { 1: answered, 3: answered });
  assert.deepEqual(planStudentRestore({ copy: null, tracker: emptied }), { outcome: 'nothingKept' });
  assert.deepEqual(planStudentRestore({ copy: { ...copy, restoredAt: '2026-12-21T00:00:00.000Z' }, tracker: emptied }), { outcome: 'alreadyRestored' });
  assert.deepEqual(planStudentRestore({ copy, tracker: emptied, gradeExists: false }), { outcome: 'recordGone' });
  // Work on ONE repaired question since: the whole student is left alone, not half put back.
  assert.deepEqual(planStudentRestore({ copy, tracker: { ...emptied, 3: { ...emptyQuestionRecord(), attemptCount: 1 } } }), { outcome: 'workedSince' });
  // Work on another question of the lesson is no reason to hold back, and is kept.
  const more = planStudentRestore({ copy, tracker: { ...emptied, 2: answered } });
  assert.equal(more.outcome, 'restore');
  assert.deepEqual(more.tracker[2], answered);
  // A stored value that is no record map is never written over.
  assert.deepEqual(planStudentRestore({ copy, tracker: 'complete' }), { outcome: 'workedSince' });
  assert.deepEqual(planStudentRestore({ copy, tracker: [answered] }), { outcome: 'workedSince' });
});

test('the copies are kept by number: each repaired number must still hold the question the repair put there', () => {
  const q = (questionId) => ({ questionId });
  const lesson = { schemaVersion: 5, sections: [{ id: 'a', questions: [q('w1')] }, { id: 'b', questions: [q('g1'), q('p2'), q('g2')] }] };
  const repair = { questionIds: ['g1', 'g2'], questionIndices: [1, 3] };
  assert.deepEqual(repairedQuestionsInPlace(lesson, repair), { ok: true, moved: [], unreadable: false });
  // Another question edited, or one added after the last repaired number: the numbers still hold.
  assert.equal(repairedQuestionsInPlace({ ...lesson, sections: [...lesson.sections, { id: 'c', questions: [q('n')] }] }, repair).ok, true);
  // Two swapped: only the number that changed hands is named.
  const swapped = { ...lesson, sections: [lesson.sections[0], { id: 'b', questions: [q('p2'), q('g1'), q('g2')] }] };
  assert.deepEqual(repairedQuestionsInPlace(swapped, repair), { ok: false, moved: [{ index: 1, questionId: 'g1', now: 'p2' }], unreadable: false });
  // One removed in front: every number after it is off by one, the last has nothing.
  const shorter = { ...lesson, sections: [{ id: 'a', questions: [] }, lesson.sections[1]] };
  assert.deepEqual(repairedQuestionsInPlace(shorter, repair).moved, [{ index: 1, questionId: 'g1', now: 'p2' }, { index: 3, questionId: 'g2', now: null }]);
  // A record with no numbers, or not as many numbers as questions, cannot be checked: not in place.
  for (const bad of [undefined, {}, { questionIds: ['g1'] }, { questionIds: ['g1', 'g2'], questionIndices: [1] }, { questionIds: [], questionIndices: [] }]) {
    assert.deepEqual(repairedQuestionsInPlace(lesson, bad), { ok: false, moved: [], unreadable: true });
  }
  // A number that is no whole number, and a lesson that is not stored in sections.
  assert.equal(repairedQuestionsInPlace(lesson, { questionIds: ['g1'], questionIndices: ['1'] }).ok, false);
  assert.equal(repairedQuestionsInPlace({ questions: [q('w1'), q('g1')] }, { questionIds: ['g1'], questionIndices: [1] }).ok, false);
});
