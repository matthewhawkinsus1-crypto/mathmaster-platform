// ONE MADE-UP LESSON WITH A MOVING EXAMPLE AND NOTE CARDS.
//
// `?questions=moving` makes today's lesson (a-today) a short Classwork: a Step
// Algebra question and an inequality to graph, whose examples move while
// MOVING_EXPLANATIONS is on, after three fill-in-the-word note cards, while
// CLASSWORK_NOTES is on. Compiled through the chain a teacher import and
// publish run, as studentRuntimeLesson.js compiles its lesson. Browser only,
// and loaded by fakeFirestore.js only when asked for.
//
// Driven by tests/browser/movingNotesInNewView.mjs. Every number is made up.
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../../src/assignmentBlueprint.js';
import { buildPreflightReviewedAssignmentV5 } from '../../../src/components/teacher/preflightV5Review.js';
import { buildAssignmentV5PreflightModel } from '../../../src/platform/preflight/assignmentV5PreflightModel.js';
import { flattenV5Sections, rebuildV5SectionsFromQuestions } from '../../../src/platform/contract/assignmentSchemaV5.js';
import lesson from './movingNotesLesson.json';

/** What a teacher's tick in Pre-Flight stores on the assignment. */
export const classworkNotes = Object.freeze({ on: true, cards: Object.freeze([
  'An [[equation]] uses an equals sign to show that two [[expressions]] are equal.',
  'In $y = 2x + 3$, the number 2 is the [[slope]].',
  'A [[solution]] is a value that makes the equation true.',
]) });

let compiled = null;
export const lessonSectionsFor = () => {
  if (!compiled) {
    const parsed = parseAssignmentBlueprintText(JSON.stringify(lesson));
    const model = buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(parsed.assignmentV5, {}));
    if (!model.isValid) throw new Error(`Preflight rejected the moving lesson:\n${model.errors.join('\n')}`);
    compiled = rebuildV5SectionsFromQuestions(model.assignmentV5, validateAssignmentQuestions(flattenV5Sections(model.assignmentV5), {}));
  }
  return JSON.parse(JSON.stringify(compiled));
};
