// A QUESTION WHOSE TRIES WERE USED UP IS NOT A BLANK (cut 1C).
//
// Time ends and the server turns the saved answers in. A step question whose
// last try was spent has no saved answer, only the mark that it is closed. It
// scores 0, as a blank does, and the record says which of the two it was: a
// Recovery that opens again when a teacher gives more time asks only for real
// blanks. The server around it runs in tests/integration/sectionRecoveryTurnIn.test.mjs.

import test from 'node:test';
import assert from 'node:assert/strict';

import { RECOVERY_ACTION, buildSectionRecoveryContext } from '../../functions/shared/sectionRecoveryService.mjs';
import { runSectionRecoveryAction, submitRecoveryAnswers } from '../../functions/shared/sectionRecoveryActions.mjs';
import { reproduceFamilyQuestionFromPin } from '../../functions/shared/questionFamilyInstance.mjs';
import { planSeatAdditions } from '../../functions/shared/questionGenerationIdentity.mjs';
import { getStoredAssignmentQuestions } from '../../src/platform/contract/storedAssignmentV5.js';

const CLOSE = Date.parse('2026-10-01T23:00:00Z');
const BEFORE = CLOSE - 3_600_000;
const zeros = (questionId, questionWeight) => ({ questionId, type: 'multiAnswer', prompt: 'Find the zeros.', questionWeight, questionFamily: { id: 'functions.identifyZeros' } });
const lesson = {
  id: 'asg-used-up', schemaVersion: 5, title: 'Tries used up (synthetic)', assignedClassIds: ['class-A'],
  dueAt: '2026-09-01T20:00:00Z', lateDueAt: new Date(CLOSE).toISOString(), dol: { instructionDate: '2026-09-01' },
  sections: [{ id: 'dol', role: 'dol', title: 'DOL', questions: [zeros('d1', 4), zeros('d2', 3), zeros('d3', 3)] }],
};
lesson.generationSeats = { byClassId: { 'class-A': planSeatAdditions({ assignment: lesson, classId: 'class-A', studentIds: ['student-07'] }) } };
const questions = getStoredAssignmentQuestions(lesson);
const missed = { status: 'expired', attemptCount: 1, totalAttempts: 1, variantIndex: 0 };
const context = (record, nowValue) => buildSectionRecoveryContext({
  assignment: lesson, section: 'dol', questions, tracker: { 0: missed, 1: missed, 2: missed },
  sectionEntries: questions.map((question, storageIndex) => ({ storageIndex, question })),
  sectionOriginal: { score: 0, attempted: 3, total: 3 }, record, studentId: 'student-07', classId: 'class-A', classPeriod: '1', supportEvents: [], nowValue,
});
const { record: started } = runSectionRecoveryAction({ context: context({ section: 'dol', status: 'unlocked' }, BEFORE), action: RECOVERY_ACTION.START, at: BEFORE });
const [r1, r2, r3] = started.plan.items;
const { instance } = reproduceFamilyQuestionFromPin({ question: questions[r1.storageIndex], assignmentId: lesson.id, storageIndex: r1.storageIndex, pin: r1.pin });
const right = { kind: 'fields', type: 'multiAnswer', value: '', fields: ['smallerZero', 'largerZero'].map((id, index) => ({ id, value: String([instance.values.low, instance.values.high][index]), isComplete: true })) };
const turnIn = (extra) => submitRecoveryAnswers({ context: context(started, CLOSE + 30_000), responses: { [r1.itemId]: right }, turnedIn: { closedAt: CLOSE }, at: CLOSE, ...extra });

test('turned in as time ended: the record says whose tries were used up, and which was never answered', () => {
  const { record } = turnIn({ usedUpItemIds: [r2.itemId] });
  assert.equal(record.results[r2.itemId].triesUsedUp, true);
  assert.equal(Object.hasOwn(record.results[r3.itemId], 'triesUsedUp'), false, 'a real blank');
  assert.equal(Object.hasOwn(record.results[r1.itemId], 'triesUsedUp'), false);
});

test('it changes no score and nothing else on the record', () => {
  const without = turnIn({}).record;
  const { record } = turnIn({ usedUpItemIds: [r2.itemId] });
  assert.equal(record.rawScore, 40);
  const { triesUsedUp, ...result } = record.results[r2.itemId];
  assert.equal(triesUsedUp, true);
  assert.deepEqual({ ...record, results: { ...record.results, [r2.itemId]: result } }, without);
});

test('the student\'s browser writes the mark, so it can only ever sit on a question with no answer', () => {
  const { record } = turnIn({ usedUpItemIds: [r1.itemId, 'not-in-this-recovery'] });
  assert.equal(Object.hasOwn(record.results[r1.itemId], 'triesUsedUp'), false, 'an answer was marked: it is what it is');
  assert.equal(record.rawScore, 40);
  assert.deepEqual(Object.keys(record.results).sort(), [r1.itemId, r2.itemId, r3.itemId].sort());
});

test('only tries used up, and no answer: still nothing is written', () => {
  assert.equal(turnIn({ responses: {}, usedUpItemIds: [r2.itemId] }), null);
});
