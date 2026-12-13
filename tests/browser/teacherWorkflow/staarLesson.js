// A PRACTICE REVIEW IN STAAR MODE: `?questions=staar` (staarModeJourneys.mjs).
//
// Today's lesson (a-today) becomes a small DOL-style review written the way a
// teacher's import file is, with its Practice section in STAAR mode
// (`presentation: "staar"`), and compiled through the chain a teacher import
// and publish run, as textRoomLesson.js compiles its lesson. The Warm-Up,
// Classwork and exit ticket have no presentation, so they stay on the ordinary
// screen. Practice
// keeps immediate right/wrong, hints and three tries (a presentation, not a
// test lock). Browser only, loaded by fakeFirestore.js only for this value.
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../../src/assignmentBlueprint.js';
import { buildPreflightReviewedAssignmentV5 } from '../../../src/components/teacher/preflightV5Review.js';
import { buildAssignmentV5PreflightModel } from '../../../src/platform/preflight/assignmentV5PreflightModel.js';
import { flattenV5Sections, rebuildV5SectionsFromQuestions } from '../../../src/platform/contract/assignmentSchemaV5.js';

// A primary TEKS and a DOK level, as a real import file's questions carry (the demo
// school, demoSchool.js, shows this review in the question editor).
const teks = (code) => ({ standard: code, alignments: [{ framework: 'teks', code, role: 'primary' }], dok: 2 });

export const STAAR_LESSON = Object.freeze({
  schemaVersion: 5,
  assignment: { title: 'Algebra I STAAR-mode review', courseId: 'algebra1', instructionalPurpose: 'review', gradingPurpose: 'practice' },
  // As a STAAR Algebra I assignment would be (fixture.js gives the harness's lesson the same).
  toolPolicy: { calculator: 'graphing' },
  sections: [
    {
      id: 'staar-warmup',
      role: 'warmup',
      title: 'Warm-Up',
      feedbackMode: 'immediate',
      hintsAllowed: true,
      attemptsAllowed: 3,
      questions: [{
        questionId: 'staar-warmup-1',
        ...teks('A.5A'),
        prompt: 'Solve 2y = 10 for y.',
        studentActions: ['multipleResponses'],
        responses: [{ id: 'y', label: 'y', answer: '5' }],
      }],
    },
    {
      id: 'staar-classwork',
      role: 'classwork',
      title: 'Classwork',
      feedbackMode: 'immediate',
      hintsAllowed: true,
      attemptsAllowed: 3,
      questions: [{
        questionId: 'staar-classwork-1',
        ...teks('A.3A'),
        prompt: 'Find the slope of the line through (1, 2) and (3, 8).',
        studentActions: ['multipleResponses'],
        responses: [{ id: 'm', label: 'Slope', answer: '3' }],
        hints: ['Slope is the change in y over the change in x.'],
      }],
    },
    {
      id: 'staar-practice',
      role: 'practice',
      title: 'Practice',
      presentation: 'staar',
      feedbackMode: 'immediate',
      hintsAllowed: true,
      attemptsAllowed: 3,
      questions: [
        {
          questionId: 'staar-typed',
          // STAAR Algebra I allows a graphing calculator.
          calculatorPolicy: 'graphing',
          ...teks('A.5A'),
          // MathMaster's own numbers (the repository is public: no released item).
          prompt: 'Solve 4(w − 3) = 2(w + 5) for w.',
          studentActions: ['multipleResponses'],
          responses: [{ id: 'w', label: 'w', answer: '11' }],
          hints: ['Distribute on both sides first: 4w − 12 = 2w + 10.', 'Subtract 2w from both sides, then add 12.'],
        },
        {
          questionId: 'staar-equations',
          // STAAR Algebra I allows a graphing calculator.
          calculatorPolicy: 'graphing',
          ...teks('A.2I'),
          prompt: 'A climbing gym sells two passes. Pass A costs $6 to join plus $2 for each visit. Pass B costs $2 to join plus $3 for each visit. Let x be the number of visits and y be the total cost in dollars. Write an equation for each pass.',
          studentActions: ['multipleResponses'],
          responses: [
            { id: 'passA', label: 'An equation for the cost of Pass A', answer: 'y = 2x + 6', inputProfile: 'equation', equivalence: 'polynomialRelation' },
            { id: 'passB', label: 'An equation for the cost of Pass B', answer: 'y = 3x + 2', inputProfile: 'equation', equivalence: 'polynomialRelation' },
          ],
          hints: ['Each pass is its own line in the form y = mx + b.'],
        },
        {
          questionId: 'staar-graph-line',
          ...teks('A.3C'),
          // MathMaster's own line (the repository is public: no released item).
          prompt: 'Graph y = −(3/5)x + 1 by plotting two points on the line.',
          studentActions: ['constructLine'],
          lineIntent: { m: -3 / 5, b: 1 },
          hints: ['The y-intercept is 1: start at (0, 1).', 'From (0, 1), go down 3 and right 5.'],
        },
        {
          questionId: 'staar-graph-system',
          ...teks('A.3F'),
          prompt: 'Graph both equations of the system y = x + 2 and y = −x + 6. Then tell how many solutions the system has and give the solution.',
          studentActions: ['graphSystem'],
          system: { m1: 1, b1: 2, m2: -1, b2: 6 },
          graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
          interaction: 'construct',
          equationLabels: ['y = x + 2', 'y = −x + 6'],
          hints: ['Graph each line from two points. The y-intercept is the easiest first point.'],
        },
        {
          questionId: 'staar-inequalities',
          ...teks('A.3H'),
          prompt: 'Graph the system $y \\ge x - 2$ and $y < -x + 4$. Build each boundary line, choose solid or dashed for each, and shade.',
          studentActions: ['solveInequalitySystem'],
          mode: 'inequalities',
          sourceConstraints: ['y >= x - 2', 'y < -x + 4'],
          expectedConstraints: [{ m: 1, b: -2, relation: '>=' }, { m: -1, b: 4, relation: '<' }],
          studentBuild: { rewrite: false, boundary: true, lineStyle: true, shading: true },
          graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 },
          directionSteps: ['Build both boundary lines.', 'Choose solid or dashed for each.', 'Shade each half-plane and find the overlap.'],
          hints: ['Graph one inequality at a time.'],
        },
      ],
    },
    {
      // The harness's lessons all have a timed exit ticket; this one's stays on
      // the ordinary screen.
      id: 'staar-dol',
      role: 'dol',
      title: 'DOL',
      feedbackMode: 'afterSubmit',
      attemptsAllowed: 1,
      questions: [{
        questionId: 'staar-dol-1',
        ...teks('A.3A'),
        prompt: 'Write the slope of y = −3x + 7.',
        studentActions: ['multipleResponses'],
        responses: [{ id: 'm', label: 'Slope', answer: '-3' }],
      }],
    },
  ],
});

let compiled = null;
// A copy for each assignment that asks, as lessonFixtures.js hands out its lessons.
export const lessonSectionsFor = () => {
  if (!compiled) {
    const parsed = parseAssignmentBlueprintText(JSON.stringify(STAAR_LESSON));
    const model = buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(parsed.assignmentV5, {}));
    if (!model.isValid) throw new Error(`Preflight rejected the STAAR lesson:\n${model.errors.join('\n')}`);
    const questions = validateAssignmentQuestions(flattenV5Sections(model.assignmentV5), {});
    compiled = rebuildV5SectionsFromQuestions(model.assignmentV5, questions);
  }
  return JSON.parse(JSON.stringify(compiled));
};
