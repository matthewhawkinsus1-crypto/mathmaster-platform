// A MODELING LAB IN AN HONORS CLASS'S VERSION (decision 74, the audit's low (i)).
//
// An Honors destination publishes the Honors version Pre-Flight prepared from
// the review as it was (canonicalCcmrHydration.js). A lab's answer the import
// held privately is not on it, and the publish writes that answer to the lab's
// own definition. An answer typed onto a lab in the review is on the Honors
// version too: the publish is refused in words of its own
// (LAB_ANSWER_IN_HONORS_VERSION), not as a lab changed after its import, and
// nothing is written.
//
// Driven as the teacher does (helpers/teacherAssignmentActions.mjs), with the
// Honors version built as Pre-Flight builds it (helpers/lessonFileChecks.mjs).
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { LAB_ANSWER_IN_HONORS_VERSION, LAB_CHANGED_AFTER_IMPORT } from '../../src/platform/labs/privateLabDefinitions.js';
import { honorsCandidateOf } from './helpers/lessonFileChecks.mjs';
import { startTeacherActions } from './helpers/teacherAssignmentActions.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HONORS_CLASS = { classId: 'class-h', period: '2', name: 'Period 2', course: 'algebra1', courseLevel: 'honors', status: 'active' };
const LAB = {
  title: 'Find the growth constant',
  labType: 'optimization',
  teksAlignments: ['A.5A'],
  dokLevel: 3,
  guidingQuestion: 'Which value of k makes the model match the data?',
  parameters: [{ id: 'k', label: 'k', min: 0, max: 10, step: 1, defaultValue: 0 }],
  evaluation: { targetParameters: { k: 5 } },
};
const PRIVATE_KEYS = ['evaluation', 'targetParameters', 'objectiveExpression', 'targetValue', 'targetTolerance'];

/** An Honors lesson file with a lab whose answer is written in the file, at the end of its first section. */
const lessonWithLab = () => {
  const lesson = JSON.parse(fs.readFileSync(path.join(root, 'teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations_Honors.json'), 'utf8'));
  const [first, ...rest] = lesson.sections;
  return {
    ...lesson,
    sections: [{ ...first, questions: [...first.questions, { standard: 'A.5A', prompt: 'Investigate k and justify the best model.', studentActions: ['modelingLab'], labDefinition: LAB }] }, ...rest],
  };
};

/** Every key under `value` that is part of a lab's private half, by path: [] when none. */
const privateHalfIn = (value, at = '$', out = []) => {
  if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, child]) => {
      if (PRIVATE_KEYS.includes(key)) out.push(`${at}.${key}`);
      privateHalfIn(child, `${at}.${key}`, out);
    });
  }
  return out;
};

let h;
before(async () => { h = await startTeacherActions({ classes: [HONORS_CLASS] }); });
after(async () => { await h?.close(); });

/** Confirm the open review for the Honors class, with the Honors version Pre-Flight builds from `assignmentV5`. */
const publishToHonors = async (assignmentV5) => {
  const review = h.state.preflight;
  const model = h.kit.buildAssignmentV5PreflightModel(assignmentV5);
  assert.equal(model.isValid, true, model.errors.join('\n'));
  const honorsCandidate = honorsCandidateOf(model.assignmentV5);
  const before_ = h.recording.created.length;
  h.state.toasts = [];
  await h.actions().confirmAssignmentPreflight({
    draft: { ...review.initialDraft, assignedClassIds: [HONORS_CLASS.classId] },
    assignmentV5: model.assignmentV5,
    honorsCandidate,
  });
  return { written: h.recording.created.slice(before_), toasts: h.state.toasts };
};

test('an Honors class gets the lab without its answer, and the answer the import held is written to the lab\'s definition', async () => {
  const review = await h.importLesson(lessonWithLab());
  assert.deepEqual(privateHalfIn(review.assignmentV5), [], 'the review shows no answer');
  const { written, toasts } = await publishToHonors(review.assignmentV5);
  assert.deepEqual(toasts.filter((toast) => toast.startsWith('error')), [], 'the publish succeeds');
  const assignment = written.find(({ path: p }) => p === 'assignments');
  assert.equal(assignment.data.rigorVariant, 'honors', 'the Honors version is what was published');
  assert.deepEqual(privateHalfIn(assignment.data), [], 'the Honors assignment carries no answer');
  const lab = written.find(({ path: p, data }) => p === 'modelingLabDefinitions' && data.title === LAB.title);
  assert.deepEqual(lab.data.evaluation.targetParameters, { k: 5 }, 'the definition carries the answer');
});

test('an answer typed onto a lab in the review: the Honors publish is refused in its own words and nothing is written', async () => {
  const review = await h.importLesson(lessonWithLab());
  const typed = {
    ...review.assignmentV5,
    sections: review.assignmentV5.sections.map((section) => ({
      ...section,
      questions: section.questions.map((question) => (question.type === 'modelingLab'
        ? { ...question, labDefinition: { ...question.labDefinition, evaluation: { targetParameters: { k: 7 } } } }
        : question)),
    })),
  };
  const { written, toasts } = await publishToHonors(typed);
  assert.deepEqual(written, [], 'nothing was written');
  const refusal = toasts.find((toast) => toast.startsWith('error'));
  assert.ok(refusal?.includes(LAB_ANSWER_IN_HONORS_VERSION), refusal);
  assert.ok(!refusal.includes(LAB_CHANGED_AFTER_IMPORT), 'not as a lab changed after its import');
});
