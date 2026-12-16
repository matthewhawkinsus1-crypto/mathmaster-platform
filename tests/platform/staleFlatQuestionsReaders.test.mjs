// AN ASSIGNMENT WITH SECTIONS THAT STILL KEEPS THE FLAT `questions` OF THE
// OLDER ASSIGNMENT IT WAS (a V5 save never deletes them). Today's four readers
// of `assignment.questions` on a stored assignment (the mastery engine, the
// late-pass rule, the path's skill list, the rigor summary) read that copy. An
// edit now writes the copy back with only each lab's private half taken out
// (staleFlatQuestionsWithoutPrivateHalves, privateLabDefinitions.js): this
// holds that none of the four reads that half. Each gives the identical result
// for the copy with one answer, with a different answer, and with none, on an
// assignment with student work on every question.
import test from 'node:test';
import assert from 'node:assert/strict';

import { buildItemAnalytics, buildStudentMasteryProfile, collectStudentEvidence } from '../../src/masteryEngine.js';
import { isLatePassAssessment } from '../../src/platform/rewards/latePassNotAllowed.js';
import { collectAssignmentSkillIds } from '../../src/platform/path/masteryAdapter.js';
import { summarizeRigorSequence } from '../../src/platform/rigor/courseRigor.js';
import { staleFlatQuestionsWithoutPrivateHalves } from '../../src/platform/labs/privateLabDefinitions.js';

// Every place a lab keeps its private half: `evaluation`, an objective, target criteria.
const labWith = (answer) => ({
  labId: 'growth-lab',
  title: 'Find the growth constant',
  labType: 'optimization',
  teksAlignments: ['A.5A'],
  parameters: [{ id: 'k', min: 0, max: 10 }],
  rubric: { levels: 4, targetCriteria: { targetValue: answer, targetTolerance: 0.1 } },
  modelEquations: { objectiveExpression: `abs(k - ${answer})`, display: 'y = k x' },
  evaluation: { targetParameters: { k: answer }, tolerance: 0.1 },
});

const flatCopy = (answer) => [
  { questionId: 'q1', type: 'numeric', prompt: 'Solve 2x = 6.', teks: 'A.5A', standard: 'A.5A', activityRole: 'practice', alignments: [{ framework: 'teks', role: 'primary', code: 'A.5A' }], dok: 2 },
  { questionId: 'q2', type: 'modelingLab', prompt: 'Investigate k.', teks: 'A.5A', standard: 'A.5A', activityRole: 'quiz', studentActions: ['modelingLab'], alignments: [{ framework: 'teks', role: 'primary', code: 'A.5A' }], dok: 3, labDefinition: labWith(answer) },
  { questionId: 'q3', type: 'modelingLab', prompt: 'And again.', teks: 'A.3B', standard: 'A.3B', alignments: [{ framework: 'teks', role: 'primary', code: 'A.3B' }], lab: labWith(answer), modeling: labWith(answer) },
];

const assignmentWith = (questions) => ({
  id: 'assignment-stale',
  title: 'Growth lab',
  schemaVersion: 5,
  assignedClassPeriods: ['1'],
  dueAt: '2026-11-01T12:00:00.000Z',
  sections: [{ role: 'classwork', questions: [{ questionId: 'v5-1', type: 'numeric', prompt: '3 + 3', teks: 'A.2A' }] }],
  questions,
});

const student = {
  id: 'student-1',
  gradesByAssignment: {
    'assignment-stale': {
      0: { status: 'correct', totalAttempts: 1, firstAttemptCorrect: true },
      1: { status: 'incorrect', totalAttempts: 2, score: 0.5 },
      2: { status: 'correct', totalAttempts: 1, score: 1 },
    },
  },
};

const readersOf = (assignment) => ({
  evidence: collectStudentEvidence({ student, assignments: [assignment] }),
  profile: buildStudentMasteryProfile({ student, assignments: [assignment] }),
  items: buildItemAnalytics({ students: [student], assignments: [assignment] }),
  latePass: isLatePassAssessment(assignment),
  skills: collectAssignmentSkillIds([assignment]),
  rigor: summarizeRigorSequence([assignment], '1'),
});

test('the four readers of a stored assignment\'s flat questions give the same result with its lab answer, with another answer, and with none', () => {
  const withAnswer = assignmentWith(flatCopy(5));
  const cleaned = staleFlatQuestionsWithoutPrivateHalves(withAnswer);
  assert.ok(cleaned, 'the copy carries an answer, so an edit writes it back');
  assert.doesNotMatch(JSON.stringify(cleaned), /evaluation|objectiveExpression|targetCriteria/, 'the written copy has no private half');

  const before = readersOf(withAnswer);
  // The readers really read this copy: it is what they compute from.
  assert.ok(before.evidence.length > 0, 'the mastery engine reads evidence from the flat copy');
  assert.ok(before.skills.length > 0, 'the path reads skills from the flat copy');
  assert.equal(before.rigor.totalQuestions, 3, 'the rigor summary counts the copy\'s three questions');
  assert.equal(before.latePass, true, 'the late-pass rule reads the copy\'s roles (a quiz)');

  assert.deepEqual(readersOf(assignmentWith(flatCopy(9))), before, 'a different answer: the same results, so the answer is not read');
  assert.deepEqual(readersOf(assignmentWith(cleaned)), before, 'no answer at all: the same results');
});
