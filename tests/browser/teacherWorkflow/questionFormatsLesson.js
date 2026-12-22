// ONE QUESTION OF EVERY ANSWER FORMAT, AS ONE LESSON: `?questions=formats`.
//
// Today's lesson (a-today) becomes a Classwork with one question of each way a
// student answers, for the new student view's question frame: the try-it page
// (docs/handoffs/lanes/student-view-question-frame-try-it.md) and the keyboard
// check (tests/browser/newStudentViewQuestion.mjs). Practice is in STAAR mode,
// where the notepad and the line reader are. Every number is made up. Written
// the way a teacher's import file is and compiled through the chain a teacher
// import and publish run, as textRoomLesson.js compiles its lesson. Browser
// only, loaded by fakeFirestore.js only for this value.
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../../src/assignmentBlueprint.js';
import { buildPreflightReviewedAssignmentV5 } from '../../../src/components/teacher/preflightV5Review.js';
import { buildAssignmentV5PreflightModel } from '../../../src/platform/preflight/assignmentV5PreflightModel.js';
import { flattenV5Sections, rebuildV5SectionsFromQuestions } from '../../../src/platform/contract/assignmentSchemaV5.js';

const teks = (code) => ({ standard: code, alignments: [{ framework: 'teks', code, role: 'primary' }] });

export const QUESTION_FORMATS_LESSON = Object.freeze({
  schemaVersion: 5,
  assignment: { title: 'Every answer format, one of each', courseId: 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  sections: [
    {
      id: 'formats-warmup',
      role: 'warmup',
      title: 'Warm-Up',
      feedbackMode: 'immediate',
      hintsAllowed: true,
      attemptsAllowed: 3,
      questions: [{
        questionId: 'formats-warmup-1',
        ...teks('A.5A'),
        prompt: 'Solve 3y = 21 for y.',
        studentActions: ['multipleResponses'],
        responses: [{ id: 'y', label: 'y', answer: '7' }],
      }],
    },
    {
      id: 'formats-classwork',
      role: 'classwork',
      title: 'Classwork',
      feedbackMode: 'immediate',
      hintsAllowed: true,
      attemptsAllowed: 3,
      questions: [
        {
          questionId: 'formats-typed',
          ...teks('A.3A'),
          // The calculator and the reference sheet are both offered here.
          calculatorPolicy: 'graphing',
          referenceSheet: 'staarAlgebra1',
          prompt: 'A line passes through (0, 5) and (4, 13). Find its slope and its y-intercept.',
          studentActions: ['multipleResponses'],
          responses: [{ id: 'm', label: 'Slope', answer: '2' }, { id: 'b', label: 'y-intercept', answer: '5' }],
          hints: ['How much does y change, and how much does x change?'],
        },
        {
          questionId: 'formats-choice',
          ...teks('A.3B'),
          // No calculator here: the tools say so.
          calculatorPolicy: 'none',
          prompt: 'Which line is steeper: y = 4x + 1 or y = x + 9?',
          studentActions: ['multipleResponses'],
          responses: [{
            id: 'steeper', label: 'The steeper line', type: 'choice',
            options: ['y = 4x + 1', 'y = x + 9', 'They are equally steep'], answer: 'y = 4x + 1',
          }],
          hints: ['Which number in each equation tells you how steep the line is?'],
        },
        {
          questionId: 'formats-select-multiple',
          ...teks('A.2B'),
          prompt: 'Which equations represent the line with slope 3 that passes through (0, −4)?',
          studentActions: ['selectMultiple'],
          options: [
            { id: 'a', label: '$y = 3x - 4$' }, { id: 'b', label: '$y = -4x + 3$' },
            { id: 'c', label: '$3x - y = 4$' }, { id: 'd', label: '$3x + y = 4$' },
          ],
          correctChoices: ['a', 'c'],
          selectCount: 2,
          hints: ['Put each equation in the form y = mx + b.'],
          // Tips, in the Notes pop-up. The other questions have none.
          guidedNotes: {
            steps: [
              { title: 'Know the form', instruction: 'In y = mx + b, m is the slope and b is where the line crosses the y-axis.' },
              { title: 'Rewrite the others', instruction: 'Solve 3x − y = 4 and 3x + y = 4 for y, then compare each slope with 3.' },
            ],
          },
        },
        {
          questionId: 'formats-dropdown',
          ...teks('A.3E'),
          prompt: 'Compare f(x) = 2x + 1 and g(x) = 2x − 6.',
          studentActions: ['chooseFromDropdown'],
          sentence: 'The graph of $g$ [[rel]] the graph of $f$.',
          dropdowns: [{ id: 'rel', label: 'How the graphs compare', options: ['is parallel to', 'intersects', 'is the same line as'], correctOption: 'is parallel to' }],
          hints: ['Compare the slopes first.'],
        },
        {
          questionId: 'formats-tiles',
          ...teks('A.3A'),
          prompt: 'What is the slope of 5x + 2y = 8?',
          studentActions: ['placeTiles'],
          tiles: [{ id: 'n5', label: '$-5$' }, { id: 'p5', label: '$5$' }, { id: 'p2', label: '$2$' }, { id: 'n2', label: '$-2$' }],
          lines: ['slope $=$ [[frac:num/den]]'],
          boxes: [{ id: 'num', label: 'Top of the fraction', correctTile: 'n5' }, { id: 'den', label: 'Bottom of the fraction', correctTile: 'p2' }],
          acceptedPlacements: [{ num: 'p5', den: 'n2' }],
          hints: ['Solve for y.'],
        },
        {
          questionId: 'formats-table',
          ...teks('A.5C'),
          prompt: 'Consider the system x + y = 7 and 2x − y = 2.',
          studentActions: ['matchTableGrid'],
          rowHeader: 'Ordered pair',
          columns: ['In the solution set', 'Not in the solution set'],
          rows: [
            { id: 'p1', label: '$(3, 4)$', correctColumn: 'In the solution set' },
            { id: 'p2', label: '$(0, 7)$', correctColumn: 'Not in the solution set' },
          ],
          hints: ['A solution makes both equations true.'],
        },
        {
          questionId: 'formats-graph',
          ...teks('A.3C'),
          prompt: 'Graph the line y = −2x + 3.',
          studentActions: ['constructLine'],
          lineIntent: { m: -2, b: 3 },
          hints: ['Start at the y-intercept.'],
        },
        {
          questionId: 'formats-steps',
          ...teks('A.5A'),
          prompt: 'Solve 4x + 7 = 31 for x. Show each step.',
          studentActions: ['solveStepByStep'],
          equation: '4x + 7 = 31',
          hints: ['Undo the addition first.'],
        },
        {
          questionId: 'formats-staged',
          ...teks('A.3C'),
          prompt: 'A candle is 12 cm tall and burns 2 cm each hour. Complete the table, graph the function, then give its domain and range.',
          studentActions: ['completeTable', 'constructGraph', 'stateDomain', 'stateRange'],
          function: { family: 'linear', m: -2, b: 12 },
          tableXValues: [0, 1, 2, 3, 4, 5, 6],
          graph: { xMin: -1, xMax: 8, yMin: -2, yMax: 14 },
          correctDomain: '0 <= x <= 6',
          correctRange: '0 <= y <= 12',
        },
      ],
    },
    {
      id: 'formats-practice',
      role: 'practice',
      title: 'Practice',
      presentation: 'staar',
      feedbackMode: 'immediate',
      hintsAllowed: true,
      attemptsAllowed: 3,
      questions: [{
        questionId: 'formats-staar',
        ...teks('A.5A'),
        calculatorPolicy: 'graphing',
        prompt: 'Solve 5(w − 2) = 3(w + 4) for w.',
        studentActions: ['multipleResponses'],
        responses: [{ id: 'w', label: 'w', answer: '11' }],
        hints: ['Distribute on both sides first.'],
      }],
    },
    {
      id: 'formats-dol',
      role: 'dol',
      title: 'DOL',
      feedbackMode: 'afterSubmit',
      attemptsAllowed: 1,
      questions: [{
        questionId: 'formats-dol-1',
        ...teks('A.3A'),
        prompt: 'Write the slope of y = −4x + 9.',
        studentActions: ['multipleResponses'],
        responses: [{ id: 'm', label: 'Slope', answer: '-4' }],
      }],
    },
  ],
});

let compiled = null;
// A copy for each assignment that asks, as lessonFixtures.js hands out its lessons.
export const lessonSectionsFor = () => {
  if (!compiled) {
    const parsed = parseAssignmentBlueprintText(JSON.stringify(QUESTION_FORMATS_LESSON));
    const model = buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(parsed.assignmentV5, {}));
    if (!model.isValid) throw new Error(`Preflight rejected the answer-formats lesson:\n${model.errors.join('\n')}`);
    const questions = validateAssignmentQuestions(flattenV5Sections(model.assignmentV5), {});
    compiled = rebuildV5SectionsFromQuestions(model.assignmentV5, questions);
  }
  return JSON.parse(JSON.stringify(compiled));
};
