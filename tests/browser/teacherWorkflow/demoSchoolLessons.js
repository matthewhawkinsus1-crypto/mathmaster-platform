/*
 * THE DEMO SCHOOL'S LESSONS (`&demo=1`, docs/plans/2026-12-12-demo-school.md).
 *
 * Written the way a teacher's import file is, with real TEKS on every
 * question, and compiled through the chain a teacher import and publish run
 * (parse -> preflight review -> preflight model -> validateAssignmentQuestions
 * -> rebuildV5SectionsFromQuestions), as staarLesson.js and lessonFixtures.js
 * compile theirs. The questions are MathMaster's own numbers.
 *
 *   TWO_STEP_LESSON     Algebra I, the balance board (shot 1 and 2): every
 *                       question a two-step equation, at support level 3
 *                       (Standard: nothing simplified for the student, slips
 *                       recorded for the teacher), so the class's work is
 *                       what the board records.
 *   TWO_STEP_PRACTICE   Algebra I, TEKS-tagged practice in the Library, not
 *                       assigned (shot 3: the teacher assigns it on camera).
 *
 * The STAAR-mode review is staarLesson.js's; the Algebra II three-variable
 * lesson is the real Day 1 lesson in docs/assignments (shot 4), read by the
 * caller (a Vite `?raw` import in the browser, the file in node).
 *
 * Node and browser: nothing here reads a file or the page.
 */
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../../src/assignmentBlueprint.js';
import { buildPreflightReviewedAssignmentV5 } from '../../../src/components/teacher/preflightV5Review.js';
import { buildAssignmentV5PreflightModel } from '../../../src/platform/preflight/assignmentV5PreflightModel.js';
import { flattenV5Sections, rebuildV5SectionsFromQuestions } from '../../../src/platform/contract/assignmentSchemaV5.js';

// A primary TEKS and a DOK level, as every question of a real import file has
// (questionMetadata.mjs counts a question without either as incomplete).
const teks = (code, dok = 2) => ({ standard: code, alignments: [{ framework: 'teks', code, role: 'primary' }], dok, difficultyBand: 3 });

// One balance-board solve. Level 3 (Standard) is the level that keeps a slip
// for the teacher (algebraSupportLevels.mjs, recordsSlips).
const balance = (questionId, equation, hints = []) => ({
  questionId,
  ...teks('A.5A'),
  studentActions: ['solveStepByStep'],
  prompt: `Solve ${equation} on the balance. Do the same thing to both sides, one step at a time.`,
  equation,
  workspaceDifficulty: 3,
  hints: hints.length ? hints : [
    'Undo the addition or subtraction first, on both sides.',
    'Then divide both sides by the coefficient of x.',
  ],
});

const section = (role, title, questions, extra = {}) => ({
  id: `${role}`,
  role,
  title,
  feedbackMode: role === 'dol' ? 'afterSubmit' : 'immediate',
  hintsAllowed: role !== 'dol',
  attemptsAllowed: role === 'dol' ? 1 : 3,
  questions,
  ...extra,
});

/** The featured question of shots 1 and 2: Classwork's first. */
export const FEATURED_EQUATION = '4x + 7 = 31';

export const TWO_STEP_LESSON = Object.freeze({
  schemaVersion: 5,
  assignment: { title: 'Two-Step Equations on the Balance', courseId: 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  sections: [
    section('warmup', 'Warm-Up', [balance('two-step-wu-1', '2x + 5 = 13')]),
    section('classwork', 'Classwork', [
      balance('two-step-cw-1', FEATURED_EQUATION),
      balance('two-step-cw-2', '3x - 5 = 16'),
    ]),
    section('practice', 'Practice', [
      balance('two-step-pr-1', '5x + 2 = 27'),
      balance('two-step-pr-2', '-2x + 9 = 1', ['Subtract 9 from both sides first.', 'Then divide both sides by −2: watch the sign.']),
    ]),
    section('dol', 'DOL', [balance('two-step-dol-1', '6x - 4 = 20')]),
  ],
});

export const TWO_STEP_PRACTICE = Object.freeze({
  schemaVersion: 5,
  assignment: { title: 'Two-Step Equations — Practice', courseId: 'algebra1', instructionalPurpose: 'practice', gradingPurpose: 'practice' },
  sections: [
    section('practice', 'Practice', [
      balance('two-step-practice-1', '7x + 3 = 38'),
      balance('two-step-practice-2', '4x - 9 = 15'),
      balance('two-step-practice-3', '-3x + 8 = 2', ['Subtract 8 from both sides first.', 'Then divide both sides by −3: watch the sign.']),
      {
        questionId: 'two-step-practice-4',
        ...teks('A.5A'),
        studentActions: ['multipleResponses'],
        prompt: 'A phone plan costs $15 a month plus $5 for each gigabyte of data. Last month the bill was $40. Write and solve an equation for the number of gigabytes, g.',
        responses: [{ id: 'g', label: 'g', answer: '5' }],
        hints: ['The bill is 15 + 5g.', 'Solve 15 + 5g = 40.'],
      },
    ]),
  ],
});

/** A blueprint (an object, or an import file's text) compiled as a teacher's publish compiles it. */
export const compileLesson = (blueprint) => {
  const parsed = parseAssignmentBlueprintText(typeof blueprint === 'string' ? blueprint : JSON.stringify(blueprint));
  const model = buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(parsed.assignmentV5, {}));
  if (!model.isValid) throw new Error(`Preflight rejected the demo lesson:\n${model.errors.join('\n')}`);
  const questions = validateAssignmentQuestions(flattenV5Sections(model.assignmentV5), {});
  return rebuildV5SectionsFromQuestions(model.assignmentV5, questions);
};
