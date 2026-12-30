/*
 * THE STARTER LESSON: "Two-Step Equations: Undo, Then Check"
 * (docs/plans/2026-12-29-new-teacher-first-day.md, part A).
 *
 * MathMaster's own: every sentence, name and number was written for this file.
 * It is an ordinary Assignment V5 lesson, as a teacher would upload one, and it
 * is no district's record: it is offered by an empty Library, opened in the
 * ordinary review, and saved only when a teacher creates it there.
 *
 * tests/platform/starterLesson.test.mjs holds that it passes review, that every
 * answer is right, and that what is saved has no empty field.
 */
// A student's skills are credited to the FIRST standard only (masteryEngine.js), so solving names the course's own, A.5A,
// then grade 7's 7.11A, as the platform's two-step family does. The Warm-Up is grade 7 review: Algebra I has no standard
// for 7.11B, checking a value, or 7.10A, writing an equation in one variable from a story.
const SOLVE = ['A.5A', '7.11A'];
const SOLVE_A_STORY = ['A.5A', '7.11A', '7.10A'];
const CHECK = ['7.11B', '7.11A'];
const WRITE = ['7.10A'];
const question = (questionId, standards, dok, difficultyBand, rest) => ({
  questionId, standard: standards[0], alignments: standards.map((code, index) => ({ framework: 'teks', code, role: index ? 'secondary' : 'primary' })), dok, difficultyBand, ...rest,
});
// "Watch the signs": the right side is negative in every version. The numbers are the lesson's own, not the platform
// family's, because that family gives a student with smaller numbers (reduce-complexity) ranges of its own in place of
// the lesson's, and some of those have no negative. These are within the same limits already, for everyone.
const NEGATIVE_RIGHT_SIDE = {
  parameters: {
    a: { type: 'int', min: 2, max: 6 },
    b: { type: 'int', min: -8, max: 8, exclude: [0] },
    x: { type: 'int', min: -6, max: 6, exclude: [0] },
  },
  derived: { c: 'a * x + b' },
  constraints: ['c < 0'],
};
const family = (constraints) => ({ id: 'linear.twoStepEquation', version: 2, constraints });

const UNDO_REVIEW = {
  reasoning: [
    'The variable was multiplied first, then a number was added or subtracted.',
    'Undo the last thing first: do the opposite of the adding or subtracting on both sides.',
    'Then divide both sides by the number multiplying the variable.',
    'Check: put your answer back into the equation. The two sides must be equal.',
  ],
  commonError: 'Undoing the adding or subtracting on one side only.',
};
const PARENTHESES_REVIEW = {
  reasoning: [
    'The number outside the parentheses multiplies everything inside.',
    'Multiply it by each term, or divide both sides by it first. Both ways work.',
    'Undo the adding or subtracting that is left, then get the variable alone.',
    'Check: put your answer back into the equation. The two sides must be equal.',
  ],
  commonError: 'Multiplying only the first term inside the parentheses.',
};
const UNDO_HINTS = [
  'What was done to the variable last? Undo that first.',
  'Whatever you do to one side, do to the other side too.',
  'Put your answer back into the equation to check it.',
];
const PARENTHESES_HINTS = [
  'The number outside the parentheses multiplies everything inside.',
  'You can multiply it through, or divide both sides by it first.',
  'Put your answer back into the equation to check it.',
];

export const STARTER_LESSON_SOURCE = 'Starter lesson';

export const STARTER_LESSON = {
  schemaVersion: 5,
  assignment: {
    title: 'Two-Step Equations: Undo, Then Check',
    courseId: 'algebra1',
    folder: 'Starter lesson',
    instructionalPurpose: 'lesson',
    gradingPurpose: 'classwork',
  },
  variantPolicy: { mode: 'personalized', sectionModes: { warmup: 'shared', classwork: 'shared', practice: 'personalized', dol: 'personalized' } },
  sections: [
    {
      id: 'warmup', role: 'warmup', title: 'Warm-Up: What makes an equation true?', recommendedMinutes: 6, feedbackMode: 'immediate', hintsAllowed: true, attemptsAllowed: 3,
      questions: [
        question('starter-wu-1', CHECK, 1, 1, {
          studentActions: ['multipleResponses'],
          prompt: 'A solution is a number that makes an equation true. Test two numbers in 3x + 4 = 19.',
          responses: [
            { id: 'four', label: 'Value of 3x + 4 when x = 4', answer: '16' },
            { id: 'five', label: 'Value of 3x + 4 when x = 5', answer: '19' },
            { id: 'which', label: 'Which number is the solution?', type: 'choice', options: ['x = 4', 'x = 5', 'Both numbers', 'Neither number'], answer: 'x = 5' },
          ],
          hints: ['Replace x with the number, then multiply before you add.', '3x means 3 times x.', 'The solution is the number that makes the left side equal the right side.'],
          scaffold: { prompt: 'Let’s back up. When x = 4, 3x means…', options: ['3 times 4', '34'], correct: '3 times 4' },
          solutionReview: {
            reasoning: ['When x = 4: 3(4) + 4 = 12 + 4 = 16. That is not 19.', 'When x = 5: 3(5) + 4 = 15 + 4 = 19. That is 19.', 'Only x = 5 makes the equation true, so x = 5 is the solution.'],
            commonError: 'Reading 3x with x = 4 as the number 34.',
          },
        }),
        question('starter-wu-2', WRITE, 2, 2, {
          studentActions: ['multipleResponses'],
          prompt: 'A climbing gym charges $7 once to rent shoes, and $5 for each hour of climbing. Priya paid $27 in all. Let h be the number of hours she climbed.',
          responses: [
            { id: 'equation', label: 'Which equation matches the story?', type: 'choice', options: ['7h + 5 = 27', '12h = 27', '5h + 7 = 27', '5h − 7 = 27'], answer: '5h + 7 = 27' },
            { id: 'meaning', label: 'What does the term with h stand for?', type: 'choice', options: ['The cost of the climbing without the shoes', 'The cost of the shoes', 'Everything Priya paid', 'The number of hours'], answer: 'The cost of the climbing without the shoes' },
          ],
          hints: ['Which cost happens once, and which happens again every hour?', 'The cost that repeats is multiplied by the number of hours.', 'The two costs together make the total.'],
          scaffold: { prompt: 'Let’s back up. Which cost depends on how long Priya climbs?', options: ['The $5 for each hour', 'The $7 for shoes'], correct: 'The $5 for each hour' },
          solutionReview: {
            reasoning: ['Each hour costs $5, so h hours cost 5h dollars.', 'The shoes cost $7 once, so 7 is added one time.', 'Together they make $27: 5h + 7 = 27.'],
            commonError: 'Multiplying the cost that happens only once by the number of hours.',
          },
        }),
      ],
    },
    {
      id: 'classwork', role: 'classwork', title: 'Classwork: Undo in order', recommendedMinutes: 18, feedbackMode: 'immediate', hintsAllowed: true, attemptsAllowed: 3,
      questions: [
        question('starter-cw-1', SOLVE, 1, 2, {
          studentActions: ['solveStepByStep'],
          prompt: 'Solve {{equation}}. Use the workspace: one step at a time, the same on both sides.',
          questionFamily: family({ distribute: false, solutionRange: [2, 9], coefficientRange: [2, 6], constantRange: [2, 12] }),
          hints: UNDO_HINTS,
          scaffold: { prompt: 'Let’s back up. To keep an equation true, what you do to one side you must…', options: ['do to the other side too', 'undo on the other side'], correct: 'do to the other side too' },
          guidedNotes: { steps: [
            { title: 'Undo', instruction: 'To undo an operation is to do its opposite. Adding and subtracting undo each other. Multiplying and dividing undo each other.' },
            { title: 'Order', instruction: 'Undo the last thing that was done to the variable first, the way you take off your shoes before your socks.' },
            { title: 'Check', instruction: 'Put your answer back into the first equation. If both sides are equal, it is the solution.' },
          ] },
          solutionReview: UNDO_REVIEW,
        }),
        question('starter-cw-2', SOLVE, 2, 2, {
          studentActions: ['multipleResponses'],
          prompt: 'Rowan solved 4x − 6 = 22 and wrote:\nStep 1: 4x = 16\nStep 2: x = 4\nFind the first step that is wrong, then solve the equation correctly.',
          responses: [
            { id: 'where', label: 'Which step is the first wrong one?', type: 'choice', options: ['Step 1', 'Step 2', 'Both steps are right'], answer: 'Step 1' },
            { id: 'fixed', label: 'Step 1 should say 4x = ', answer: '28' },
            { id: 'solution', label: 'The correct solution is x = ', answer: '7' },
          ],
          hints: ['Put Rowan’s answer back into 4x − 6. Do you get 22?', 'What undoes subtracting 6?', 'After the first step is right, divide both sides by 4.'],
          scaffold: { prompt: 'Let’s back up. To undo “subtract 6”, you…', options: ['add 6 to both sides', 'subtract 6 from both sides'], correct: 'add 6 to both sides' },
          solutionReview: {
            reasoning: ['Rowan’s answer does not check: 4(4) − 6 = 10, not 22.', 'To undo “subtract 6”, add 6 to both sides: 4x = 22 + 6 = 28.', 'Divide both sides by 4: x = 7.', 'Check: 4(7) − 6 = 28 − 6 = 22.'],
            commonError: 'Subtracting again instead of doing the opposite.',
          },
        }),
        question('starter-cw-3', SOLVE_A_STORY, 2, 3, {
          studentActions: ['multipleResponses'],
          prompt: 'A rain barrel holds 18 liters when a hose is turned on. Every 5 minutes the hose adds 6 liters. It is turned off when the barrel holds 78 liters. Let b be the number of 5-minute blocks the hose was on.',
          responses: [
            { id: 'equation', label: 'Which equation matches the story?', type: 'choice', options: ['6b + 18 = 78', '18b + 6 = 78', '5b + 18 = 78', '6b − 18 = 78'], answer: '6b + 18 = 78' },
            { id: 'blocks', label: 'b = ', answer: '10' },
            { id: 'minutes', label: 'How many minutes was the hose on?', answer: '50' },
          ],
          hints: ['What is the same amount again and again? That number multiplies b.', 'Solve for b first. b counts blocks, not minutes.', 'Each block is 5 minutes long.'],
          scaffold: { prompt: 'Let’s back up. After 2 blocks the hose has added…', options: ['12 liters', '10 liters'], correct: '12 liters' },
          solutionReview: {
            reasoning: ['Each block adds 6 liters, so b blocks add 6b. It began with 18: 6b + 18 = 78.', 'Subtract 18 from both sides: 6b = 60.', 'Divide both sides by 6: b = 10 blocks.', 'Each block is 5 minutes: 10 × 5 = 50 minutes.'],
            commonError: 'Stopping at b = 10 and calling it 10 minutes.',
          },
        }),
        question('starter-cw-4', SOLVE, 2, 3, {
          studentActions: ['solveStepByStep'],
          prompt: 'Solve {{equation}}. Multiply through first or divide first: your choice.',
          questionFamily: family({ distribute: true, solutionRange: [1, 8], coefficientRange: [2, 6], constantRange: [1, 9] }),
          hints: PARENTHESES_HINTS,
          scaffold: { prompt: 'Let’s back up. In 2(x + 5), the 2 multiplies…', options: ['both x and 5', 'only x'], correct: 'both x and 5' },
          solutionReview: PARENTHESES_REVIEW,
        }),
      ],
    },
    {
      id: 'practice', role: 'practice', title: 'Practice: On your own', recommendedMinutes: 15, feedbackMode: 'immediate', hintsAllowed: true, attemptsAllowed: 3,
      questions: [
        question('starter-pr-1', SOLVE, 1, 2, {
          studentActions: ['solveStepByStep'],
          prompt: 'Solve {{equation}}, then check your answer.',
          questionFamily: family({ distribute: false, solutionRange: [2, 12], coefficientRange: [2, 9], constantRange: [2, 15] }),
          hints: UNDO_HINTS,
          solutionReview: UNDO_REVIEW,
        }),
        question('starter-pr-2', SOLVE, 1, 3, {
          studentActions: ['solveStepByStep'],
          prompt: 'Solve ${{a}}x {{b|signed}} = {{c}}$. Watch the signs.',
          leftExpression: '{{a}}x {{b|signed}}',
          rightExpression: '{{c}}',
          // The hints, Back up and the worked solution read this one: a side that is one placeholder is filled as a number, not text.
          equation: '{{a}}x {{b|signed}} = {{c}}',
          questionFamily: { scope: 'assignment' },
          generator: NEGATIVE_RIGHT_SIDE,
          hints: UNDO_HINTS,
          solutionReview: UNDO_REVIEW,
        }),
        question('starter-pr-3', SOLVE, 2, 3, {
          studentActions: ['solveStepByStep'],
          prompt: 'Solve {{equation}}.',
          questionFamily: family({ distribute: true, solutionRange: [1, 10], coefficientRange: [2, 6], constantRange: [1, 9] }),
          hints: PARENTHESES_HINTS,
          solutionReview: PARENTHESES_REVIEW,
        }),
        question('starter-pr-4', SOLVE_A_STORY, 2, 3, {
          studentActions: ['multipleResponses'],
          prompt: 'Lena had 62 stickers. She gave the same number, s, to each of 7 friends and kept 6.',
          responses: [
            { id: 'solution', label: 'How many stickers did each friend get?', answer: '8' },
            { id: 'fewer', label: 'If each friend had been given one sticker fewer, how many would Lena have kept?', answer: '13' },
          ],
          hints: ['The stickers given away and the stickers kept make 62.', 'Write 7s + 6 = 62, then undo in order.', 'One fewer for each friend: how many stickers is that altogether?'],
          solutionReview: {
            reasoning: ['7 friends get s stickers each and 6 are kept: 7s + 6 = 62.', 'Subtract 6 from both sides: 7s = 56. Divide both sides by 7: s = 8.', 'One sticker fewer for each of 7 friends leaves Lena 7 more: 6 + 7 = 13.'],
            commonError: 'Adding 1 instead of 7: there are 7 friends, and each gets one fewer.',
          },
        }),
      ],
    },
    {
      id: 'dol', role: 'dol', title: 'Exit ticket: Undo, then check', recommendedMinutes: 6, feedbackMode: 'afterAssignmentSubmit', hintsAllowed: false, attemptsAllowed: 1,
      questions: [
        question('starter-dol-1', SOLVE, 1, 2, {
          studentActions: ['solveStepByStep'],
          prompt: 'Solve {{equation}}.',
          questionFamily: family({ distribute: false, solutionRange: [2, 10], coefficientRange: [2, 7], constantRange: [2, 12] }),
          solutionReview: UNDO_REVIEW,
        }),
        question('starter-dol-2', SOLVE, 2, 3, {
          studentActions: ['solveStepByStep'],
          prompt: 'Solve {{equation}}. Before you hand it in, put your answer back into the equation to check it.',
          questionFamily: family({ distribute: true, solutionRange: [1, 8], coefficientRange: [2, 6], constantRange: [1, 9] }),
          solutionReview: PARENTHESES_REVIEW,
        }),
      ],
    },
  ],
};

/** For the card in the Library: counted from the lesson, so it cannot say less or more. */
export const starterLessonSummary = (lesson = STARTER_LESSON) => ({
  title: lesson.assignment.title,
  questions: lesson.sections.reduce((sum, section) => sum + section.questions.length, 0),
  minutes: lesson.sections.reduce((sum, section) => sum + section.recommendedMinutes, 0),
});

/** The lesson as the text a teacher's upload would be: what the review reads. */
export const starterLessonText = () => JSON.stringify(STARTER_LESSON);
