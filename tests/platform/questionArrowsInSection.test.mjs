/*
 * THE QUESTION ARROWS OFFER ONLY A MOVE THAT SAVE KEEPS.
 *
 * Save builds the assignment again from each question's section, so a question
 * moved past its section's edge went back and nothing said so. For each two
 * neighbours of a whole lesson: savedSectionOf says they share a section
 * exactly when Save stores the two changed over.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { editorPreflightAssignment } from './helpers/editorPreflightFixtures.mjs';
import { getStoredAssignmentQuestions, storedAssignmentToV5 } from '../../src/platform/contract/storedAssignmentV5.js';
import { flattenV5Sections } from '../../src/platform/contract/assignmentSchemaV5.js';
import { savedSectionOf } from '../../src/platform/assignments/questionCopyPlacement.js';

test('two neighbours share a section exactly when Save keeps their new order', () => {
  const assignment = editorPreflightAssignment();
  const questions = getStoredAssignmentQuestions(assignment);
  const sectionOf = savedSectionOf({ assignment, questions });
  const ids = (list) => list.map((question) => question.questionId).join();
  let edges = 0;
  questions.slice(1).forEach((after, index) => {
    const next = [...questions];
    [next[index], next[index + 1]] = [after, questions[index]];
    const kept = ids(flattenV5Sections(storedAssignmentToV5(assignment, { questions: next }))) === ids(next);
    assert.equal(sectionOf.get(questions[index]) === sectionOf.get(after), kept, `questions ${index + 1} and ${index + 2}`);
    if (!kept) edges += 1;
  });
  assert.equal(edges, assignment.sections.length - 1, 'one edge between each two sections');
});
