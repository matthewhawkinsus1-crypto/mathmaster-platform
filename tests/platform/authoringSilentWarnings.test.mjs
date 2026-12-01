/*
 * WHAT A STUDENT IS NEVER SHOWN IS NEVER SILENT (the Thanksgiving packets,
 * docs/reviews/2026-11-21-thanksgiving-packet-tool-check.md, "Authoring and
 * Pre-Flight" and "Worked examples").
 *
 *   1. A hint the leak guard drops is listed by Pre-Flight and by
 *      validate:authoring-v5, naming the question, the hint and the number;
 *      a number quoted from the prompt in its own words no longer counts.
 *   2. A lesson's worked example the player refuses is listed by Pre-Flight,
 *      naming the question, the example and the step, by the player's own
 *      decision (authoredExampleVerdict).
 *   3. The guard on a lesson's own example is fairer
 *      (authoredExampleGuard.js), and a real give-away is still refused: the
 *      same equation, the same final value, the same coordinates, the same
 *      choice concluded for the same data.
 *   4. A parallel or perpendicular graphing question with no referenceLine,
 *      whose task line prints its slope, is listed.
 * All of it stays a warning: nothing here can stop an import.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { authoredExampleIsSafe, authoredExampleLeak } from '../../src/platform/supports/workedExample/authoredExampleGuard.js';
import { authoredExampleVerdict, workedExampleFor } from '../../src/platform/supports/workedExample/examplePlayer.js';
import { similarExampleIsSafe } from '../../src/platform/supports/workedExample/similarProblem.js';
import { auditAssignmentHiddenExamples } from '../../src/platform/preflight/hiddenExamplePreflight.js';
import { auditAssignmentReferenceLines } from '../../src/platform/preflight/referenceLinePreflight.js';
import { auditAssignmentHiddenHints } from '../../src/platform/preflight/hintAnswerPreflight.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { hintAnswerLeak } from '../../src/platform/supports/hints/hintLeakGuard.js';
import { questionHintAudit } from '../../src/platform/supports/hints/questionHints.js';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { buildPreflightReviewedAssignmentV5 } from '../../src/components/teacher/preflightV5Review.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const FIXTURE = 'tests/platform/fixtures/learningSupportsLessonFragment.json';

const card = (prompt, steps, answer) => ({
  prompt,
  steps: steps.map(([show, why = '']) => ({ show, why })),
  answer: answer ?? steps[steps.length - 1][0],
});
const item = (prompt, answers, extra = {}) => ({
  prompt,
  answerFields: answers.map((answer, index) => ({ id: `part${index + 1}`, label: `Part ${index + 1}`, answer })),
  ...extra,
});
const flat = (example) => ({ prompt: example.prompt, steps: example.steps.map((step) => [step.show, step.why].filter(Boolean).join(' ')), answer: example.answer });
const shown = (question, example) => authoredExampleIsSafe(question, example);
const refusal = (question, example) => authoredExampleLeak(question, example);

/* ------------------------------------------- 3. the fairer guard: let through */

test('a number counts only where the example states it as a result: an index, a coordinate and the 1 of 1/2 are not', () => {
  // The Thanksgiving packet's sequence item: 2 is one of its terms; the example writes f(2).
  const sequence = item('A sequence is given by f(1) = 20 and f(n) = f(n − 1) − 3 for n ≥ 2. Find f(7).', ['2']);
  const example = card('A sequence is given by f(1) = 9 and f(n) = f(n − 1) + 10. Find the first four terms.', [
    ['f(1) = 9', 'The rule gives the first term.'],
    ['f(2) = f(1) + 10 = 9 + 10 = 19', 'Each term is the term before it plus 10.'],
    ['Points: (1, 9), (2, 19), (3, 29), (4, 39)', 'Each term is plotted as (n, f(n)).'],
    ['Common difference: 10', 'The same number is added every time.'],
  ]);
  assert.equal(similarExampleIsSafe(sequence, flat(example)), false, 'the built-in guard counts the 2 of f(2)');
  assert.equal(shown(sequence, example), true, 'a lesson\'s own example is not refused for it');
  // A coordinate the example plots, and a half of something.
  assert.equal(shown(item('Plot the point and read its y-coordinate.', ['5']), card('Plot (3, 5) and (1, 2), then find the slope.', [['Plot (5, 1) first.', ''], ['m = (5 - 2)/(3 - 1) = 3/2', 'Rise over run.']])), true);
  assert.equal(shown(item('Find y.', ['1']), card('Halve 8.', [['1/2 · 8 = 4', 'Half of 8.'], ['4', '']])), true);
  // A number of the example's own problem, restated as its first step, is a given.
  assert.equal(shown(item('Solve 2x + 3 = 9.', ['3']), card('Solve x + 4 = 9.', [['x + 4 = 9', 'The equation.'], ['x = 5', 'Subtract 4.']])), true);
  assert.equal(shown(item('Solve 2x + 3 = 11.', ['4']), card('Solve 4x + 1 = 9.', [['4x = 8', 'Subtract 1.'], ['x = 2', 'Divide by 4.']])), true);
});

test('text is matched on boundaries: "x + 5x = 42" does not hold "x = 4"', () => {
  const solve = item('Solve 2x + 3 = 11.', ['x = 4']);
  const example = card('Solve x + 5x = 42.', [['x + 5x = 42', 'The equation.'], ['6x = 42', 'Combine like terms.'], ['x = 7', 'Divide by 6.']]);
  assert.equal(similarExampleIsSafe(solve, flat(example)), false, 'the built-in guard reads it as plain text');
  assert.equal(shown(solve, example), true);
  // Nor "2 + x = 4", another equation, nor "(12, 5)" for the point (2, 5), nor y = 3x − 21 for y = 3x − 2.
  assert.equal(shown(solve, card('Solve 2 + x = 9.', [['2 + x = 4 + 5', ''], ['x = 7', '']])), true);
  assert.equal(shown(item('Reflect (−2, 5) over the y-axis.', ['(2, 5)']), card('Reflect (−12, 5) over the y-axis.', [['Change the sign of x.', ''], ['(12, 5)', '']])), true);
  assert.equal(shown(item('Write the line.', ['y = 3x - 2']), card('Line through (1, 3) and (3, 11).', [['m = 4', ''], ['Not y = 3x − 21.', ''], ['y = 4x - 1', '']])), true);
  assert.equal(shown(item('Write the line.', ['y = 3x - 2']), card('Solve 2y = 3x − 2 for y.', [['2y = 3x − 2', 'The equation.'], ['y = 1.5x - 1', 'Divide by 2.']])), true, '"2y = 3x − 2" is another line');
});

test('a choice label is allowed in an example on other data: "no solution", "geometric", "function"', () => {
  const noSolution = item('How many solutions has 2x + 1 = 2x + 4?', ['no solution']);
  const example = card('How many solutions has 3x − 2 = 3x + 5?', [['−2 = 5', 'Subtract 3x from both sides.'], ['That is false, so there is no solution.', 'No x makes it true.']], 'No solution');
  assert.equal(similarExampleIsSafe(noSolution, flat(example)), false, 'the built-in guard refuses the words');
  assert.equal(shown(noSolution, example), true);
  const sequence = item('Is 3, 6, 12, 24 arithmetic or geometric?', ['geometric']);
  assert.equal(shown(sequence, card('Is 5, 15, 45, 135 arithmetic or geometric?', [['15 / 5 = 3 and 45 / 15 = 3', 'Divide each term by the one before.'], ['The ratio is the same, so it is geometric.', '']], 'geometric')), true);
  const relation = item('Is the relation {(1, 2), (3, 4), (5, 6)} a function?', ['function']);
  assert.equal(shown(relation, card('Is {(2, 7), (4, 7), (9, 1)} a function?', [['Each x appears once.', ''], ['So it is a function.', '']], 'function')), true);
});

/* ----------------------------------- 3. adversarial: a real give-away is refused */

test('the same equation is refused', () => {
  const solve = item('Solve 2x + 3 = 11.', ['4']);
  const same = refusal(solve, card('Solve the equation 2x + 3 = 11 another way.', [['2x = 8', 'Subtract 3.'], ['x = 6', 'Divide.']]));
  assert.equal(same.where, 'prompt');
  assert.match(same.reason, /states one of this question's own equations/);
  // The item's own equation, word for word, as the example's prompt.
  assert.equal(shown(solve, card('Solve 2x + 3 = 11.', [['2x = 8', ''], ['x = 9', '']], 'x = 9')), false);
  // The item's own equation inside a step, as a relation answer: refused anywhere.
  const relation = item('Write the line through (0, −2) and (2, 4).', ['y = 3x - 2']);
  assert.match(refusal(relation, card('Line through (1, 3) and (3, 11).', [['m = 4', ''], ['Compare with y = 3x − 2.', ''], ['y = 4x - 1', '']])).reason, /writes “y = 3x - 2”/);
});

test('the same final value is refused, in any spelling and wherever it is stated as a result', () => {
  const solve = item('Solve 2x + 3 = 11.', ['4']);
  const working = [['Subtract 1.', ''], ['Divide by 2.', '']];
  ['4', '4.0', '8/2', '04', 'x = 4', '$4'].forEach((answer) => {
    assert.equal(shown(solve, card('Solve 2x + 1 = 9.', working, answer)), false, `the answer line ${answer}`);
  });
  // A step that concludes it, a why that states it, a clause about the student's question.
  assert.equal(refusal(solve, card('Solve 3x - 2 = 10.', [['3x = 12', 'Add 2.'], ['x = 4', 'Divide by 3.']], 'done')).step, 2);
  assert.equal(refusal(solve, card('Solve 3x - 2 = 13.', [['3x = 15', 'Add 2.'], ['x = 5', 'Like yours, x is 4.']])).where, 'why');
  assert.equal(refusal(solve, card('Solve 3x - 2 = 13.', [['3x = 15', 'In your problem, subtract 3 and divide by 2 to get 4.'], ['x = 5', '']])).where, 'why');
  // Any number in a clause about the student's own question, whatever its verb.
  assert.equal(refusal(solve, card('Solve 3x - 2 = 13.', [['3x = 15', 'Add 2.'], ['x = 5', 'Yours ends on 4 instead.']])).where, 'why');
  assert.equal(shown(solve, card('Solve 3x - 2 = 13.', [['m = (11 - 3) / (3 - 1) = 4', ''], ['x = 5', '']])), false, 'the last side of a chain');
  // A fraction answer stated as a decimal result.
  assert.equal(shown(item('Find the slope.', ['3/4']), card('Find the slope through (0, 0) and (8, 6).', [['m = 6/8 = 0.75', 'Rise over run.'], ['0.75', '']])), false);
  // The fixture's old example on CW 4: "m = … = 3" states CW 4's slope.
  const cw4 = item('A line passes through (0, -2) and (2, 4).', ['3', '-2', 'y = 3x - 2']);
  const told = refusal(cw4, card('A line passes through (1, 2) and (3, 8).', [['m = (8 - 2) / (3 - 1) = 6 / 2 = 3', 'Slope is the change in y over the change in x.'], ['y = 3x - 1', '']]));
  assert.deepEqual([told.where, told.step, told.value], ['step', 1, '3']);
});

test('the same coordinates as the answer are refused', () => {
  const reflect = item('Reflect (−2, 5) over the y-axis.', ['(2, 5)']);
  // Anywhere, named or not.
  assert.equal(shown(reflect, card('Reflect (2, −5) over the x-axis.', [['Change the sign of y.', ''], ['(2, 5) is the image.', '']])), false);
  assert.equal(shown(reflect, card('Reflect (3, 1) over the x-axis.', [['A(2, 5) moves too.', ''], ['(3, −1)', '']])), false);
  assert.equal(shown(reflect, card('Reflect (2, 5) over the x-axis.', [['Change the sign of y.', ''], ['(2, −5)', '']])), false, 'in its problem');
  // A point stated as a result whose coordinates are the item's x and y.
  const system = item('Solve the system y = x + 3 and y = −x + 7.', ['2', '5']);
  const crossing = refusal(system, card('Solve y = 2x + 1 and y = 3x − 1.', [['2x + 1 = 3x − 1', 'Both equal y.'], ['The solution is (2, 5).', 'Put x back into either line.']]));
  assert.equal(crossing.step, 2);
  assert.match(crossing.reason, /each of its coordinates is an answer/);
});

test('the same choice concluded for the same data is refused', () => {
  const noSolution = item('How many solutions has 2x + 1 = 2x + 4?', ['no solution']);
  assert.equal(shown(noSolution, card('How many solutions does 2x + 4 = 2x + 1 have?', [['4 = 1', 'Subtract 2x.'], ['No solution.', 'It is false.']])), false, 'the item\'s numbers, rearranged');
  assert.equal(shown(noSolution, card('Does 2x + 1 = 2x + 4 have a solution?', [['1 = 4', ''], ['No solution.', '']])), false, 'the item\'s equation');
  const sequence = item('Is 3, 6, 12, 24 arithmetic or geometric?', ['geometric']);
  assert.equal(shown(sequence, card('Look at 6, 12, 24.', [['12 / 6 = 2 and 24 / 12 = 2', ''], ['It is geometric.', '']], 'geometric')), false, 'a part of the item\'s data');
  // Words are not compared on their own: the same data with no label is not a choice concluded.
  assert.equal(shown(sequence, card('Look at 6, 12, 24.', [['Divide each term by the one before.', ''], ['Then compare the quotients.', '']], 'compare them')), true);
});

/* --------------------------------------------- 2. the player and Pre-Flight */

const lessonOf = (steps, extra = {}) => ({
  questions: [{
    questionId: 'q-line',
    activityRole: 'classwork',
    prompt: 'A line passes through (0, -2) and (2, 4). Find its slope.',
    answerFields: [{ id: 'slope', label: 'Slope', answer: '3' }],
    example: 'ex-line',
    ...extra,
  }],
  lessonSupports: { examples: [{ id: 'ex-line', source: 'authored', problem: 'A line passes through (1, 3) and (3, 11). Find its slope.', steps }] },
});

test('the player plays a lesson\'s example exactly when its verdict says shown, and Pre-Flight lists the rest', () => {
  const honest = lessonOf([{ show: 'm = (11 - 3) / (3 - 1) = 8 / 2 = 4', why: 'Rise over run.' }]);
  const telling = lessonOf([{ show: 'm = (11 - 3) / (3 - 1)', why: 'Rise over run.' }, { show: 'It is 3, like yours.', why: 'Divide.' }]);
  [honest, telling].forEach(({ questions, lessonSupports }) => {
    const options = { lessonSupports, sectionRole: 'classwork' };
    const verdict = authoredExampleVerdict(questions[0], options);
    const played = workedExampleFor(questions[0], options);
    assert.equal(played?.source === 'authored', verdict.shown, verdict.id);
  });
  assert.deepEqual(auditAssignmentHiddenExamples(honest.questions, { lessonSupports: honest.lessonSupports }).warnings, []);
  const { warnings, findings } = auditAssignmentHiddenExamples(telling.questions, { lessonSupports: telling.lessonSupports });
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0], 'Question 1 (q-line): its worked example “ex-line” is not shown to students: step 2 (“It is 3, like yours.”), it states 3 as a result, and “3” is an answer to this question. Students get no example on it. Change that step so it does not state this question\'s answer, or name another example for the question.');
  assert.deepEqual({ ...findings[0], refusal: undefined }, { questionNumber: 1, questionId: 'q-line', exampleId: 'ex-line', borrowed: false, refusal: undefined, fallback: null });
  // A DOL shows no example, and a retired question is not delivered: nothing to list.
  assert.deepEqual(auditAssignmentHiddenExamples([{ ...telling.questions[0], activityRole: 'dol' }], { lessonSupports: telling.lessonSupports }).warnings, []);
  assert.deepEqual(auditAssignmentHiddenExamples([{ ...telling.questions[0], teacherExcluded: true }], { lessonSupports: telling.lessonSupports }).warnings, []);
  // The player's verdict is the only decision: workedExampleFor plays an authored example through it alone.
  const player = executableSource(read('src/platform/supports/workedExample/examplePlayer.js'));
  const body = region(player, 'export const workedExampleFor = ', '\n};', 'workedExampleFor');
  assert.match(body, /const authored = authoredExampleVerdict\(question, \{ lessonSupports, sectionRole, assignmentProblems, coveringExample \}\);\s*if \(authored\?\.shown\) return withSubSkillMode\(authored\.example, subSkills, sectionRole\);/);
  assert.doesNotMatch(body, /authoredStepCard|authoredReplay/, 'nothing else plays a lesson\'s example');
});

const preflightOf = (source) => buildAssignmentV5PreflightModel(buildPreflightReviewedAssignmentV5(parseAssignmentBlueprintText(JSON.stringify(source)).assignmentV5, {}));

test('Pre-Flight on the guide\'s lesson: its example on CW 4 is shown, and one that states CW 4\'s slope is listed as advice', () => {
  const guide = JSON.parse(read(FIXTURE));
  const clean = preflightOf(guide);
  assert.deepEqual(clean.hiddenExamples.warnings, [], 'the guide teaches an example students see');
  const telling = JSON.parse(read(FIXTURE));
  telling.lessonSupports.examples.find((example) => example.id === 'ex-line-two-points').steps[0].show = 'm = 6 / 2 = 3';
  const model = preflightOf(telling);
  assert.equal(model.hiddenExamples.warnings.length, 1);
  assert.match(model.hiddenExamples.warnings[0], /^Question \d+ \(ls-cw-4\): its worked example “ex-line-two-points” is not shown to students: step 1 \(“m = 6 \/ 2 = 3”\), it states 3 as a result/);
  // Advice: counted for the teacher, never a readiness finding.
  assert.equal(model.advisory.groups.find((group) => group.id === 'hiddenExamples')?.count, 1);
  assert.equal(model.isValid, true);
  assert.ok(!model.warnings.some((warning) => warning.includes('is not shown to students')));
  assert.ok(!JSON.stringify(model.diagnostics || []).includes('is not shown to students'));
  // The panel is wired and says it never stops publishing.
  const modal = executableSource(read('src/components/teacher/LessonPreflightModal.jsx'));
  const panel = region(modal, '{preflightModel.hiddenExamples?.warnings?.length > 0 && (', '\n      )}', 'the hidden-examples panel');
  assert.match(panel, />Worked examples students will not see</);
  assert.match(panel, /preflightModel\.hiddenExamples\.warnings\.map\(\(warning\) => <li key=\{warning\}>\{warning\}<\/li>\)/);
  assert.match(panel, /This does not stop you publishing\./);
});

/* ------------------------------------------------------------- 1. the hints */

test('a number quoted from the prompt in its own words is not stated; one the hint asserts still is', () => {
  const visibleText = 'A taxi charges $3 plus $2 per mile. When x is 3 and the meter starts, what does the ride cost?';
  const leak = (hint) => hintAnswerLeak(hint, { answers: ['3'], visibleText });
  assert.equal(leak('It charges $3 plus $2 per mile, so start from there.'), null, 'a quotation of the prompt');
  assert.equal(leak('Read it again: $3 plus $2 per mile.'), null);
  assert.ok(leak('The slope is 3.'), 'an assertion');
  assert.ok(leak('The $3 is the y-intercept.'), 'the quotation is only "$3": no two content words');
  assert.ok(leak('The slope is 3 and the line rises.'), '"is 3 and the" is in the prompt, but quotes nothing');
  assert.ok(leak('So x is 3 and the meter starts at 3.'), 'every place the hint writes it must be quoted');
});

test('Pre-Flight names the question, the hint and the number of a dropped hint', () => {
  const question = {
    questionId: 'q-taxi',
    activityRole: 'practice',
    prompt: 'A taxi charges $3 plus $2 per mile. What is the y-intercept of the cost?',
    answerFields: [{ id: 'b', label: 'y-intercept', answer: '3' }],
    hints: ['It charges $3 plus $2 per mile: which part does not change?', 'The y-intercept is 3.'],
  };
  assert.deepEqual(questionHintAudit(question).filter((hint) => hint.source === 'authored').map((hint) => hint.shown), [true, false]);
  assert.deepEqual(auditAssignmentHiddenHints([question]).warnings, [
    'Question 1 (q-taxi), hint 2 (“The y-intercept is 3.”) is never shown to students: it names “3”, which is an answer to this question or part of one. A hint that states an answer is dropped. If the number only comes from the problem, write the expression the way the problem does (“3x − 8”), or name it without its value (“the number in front of x”).',
  ]);
});

/* ---------------------------------------------------------- 4. referenceLine */

test('a parallel or perpendicular graphing question with no referenceLine is listed, with the line its task prints', () => {
  const parallel = { questionId: 'q-par', type: 'graphing2', mode: 'pointSlope', prompt: 'Line p is parallel to y = 2x + 5 and passes through the point (1, −3). Graph line p.', point: [1, -3], slope: 2 };
  assert.deepEqual(auditAssignmentReferenceLines([parallel]).warnings, [
    'Question 1 (q-par) asks for a parallel line but has no referenceLine, so the graphing tool\'s task line reads “Graph the line through (1, −3) with slope 2.”: the slope the student is asked to find. Add "referenceLine": { "m": …, "b": …, "relation": "parallel" } with the given line y = mx + b, and the tool draws that line and asks for the parallel line through the point instead.',
  ]);
  // With one, nothing; a prompt that already gives the slope, nothing; a line that is neither, nothing.
  assert.deepEqual(auditAssignmentReferenceLines([{ ...parallel, referenceLine: { m: 2, b: 5, relation: 'parallel' } }]).warnings, []);
  assert.deepEqual(auditAssignmentReferenceLines([{ ...parallel, prompt: 'Line k is perpendicular to y = 2x − 3, so its slope is −1/2. Graph it through (−2, 4).', slope: -0.5 }]).warnings, []);
  assert.deepEqual(auditAssignmentReferenceLines([{ ...parallel, prompt: 'Graph the line through (1, −3) with slope 2.' }]).warnings, []);
  assert.deepEqual(auditAssignmentReferenceLines([{ ...parallel, mode: 'slopeIntercept' }]).warnings, []);
  assert.equal(auditAssignmentReferenceLines([{ ...parallel, prompt: 'Line k is perpendicular to y = −(1/3)x + 2 through (−1, −2).', slope: 3 }]).warnings.length, 1);
  // The guide documents the field.
  assert.match(read('docs/assignments/AUTHORING_LEARNING_SUPPORTS.md'), /"referenceLine": \{ "m": 2, "b": 5, "relation": "parallel" \}/);
});

/* ----------------------------------------------------- 1. validate:authoring-v5 */

test('validate:authoring-v5 prints the hidden hint, the hidden example and the missing referenceLine as warnings, and still passes', () => {
  const lesson = JSON.parse(read(FIXTURE));
  const classwork = lesson.sections.find((section) => section.role === 'classwork');
  const line = classwork.questions.find((question) => question.questionId === 'ls-cw-4');
  line.hints = ['The slope is 3.'];
  lesson.lessonSupports.examples.find((example) => example.id === 'ex-line-two-points').steps[0].show = 'm = 6 / 2 = 3';
  classwork.questions.push({ questionId: 'ls-cw-6', standard: 'A.2E', dok: 2, studentActions: ['constructLine'], prompt: 'Line p is parallel to y = 2x + 5 and passes through the point (1, -3). Graph line p.', point: [1, -3], slope: 2, example: { none: 'setup' } });
  const directory = mkdtempSync(path.join(tmpdir(), 'mm-validate-'));
  try {
    const file = path.join(directory, 'lesson.json');
    writeFileSync(file, JSON.stringify(lesson));
    const output = execFileSync(process.execPath, [path.join(ROOT, 'scripts/validate-authoring-v5.mjs'), file], { encoding: 'utf8' });
    assert.match(output, /^PASS .*lesson\.json \(\d+ warnings\)$/m);
    assert.match(output, /^ {2}warning: Question \d+ \(ls-cw-4\), hint 1 \(“The slope is 3\.”\) is never shown to students: it names “3”/m);
    assert.match(output, /^ {2}warning: Question \d+ \(ls-cw-4\): its worked example “ex-line-two-points” is not shown to students: step 1 \(“m = 6 \/ 2 = 3”\)/m);
    assert.match(output, /^ {2}warning: Question \d+ \(ls-cw-6\) asks for a parallel line but has no referenceLine/m);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('every alternative of a conclusion counts, in every delimiter MathText draws (#655 review)', () => {
  const solve = item('Solve x² = 1 and 4x = 16.', ['1', '4']);
  const squares = (last) => card('Solve x² = 16.', [['x² = 16', 'The equation.'], ['Take the square root of both sides.', 'Both signs square to 16.'], [last, 'Two solutions.']]);
  // "or" separates two conclusions, each stated as a result.
  assert.equal(refusal(solve, squares('x = 4 or x = -4')).step, 3);
  assert.equal(shown(solve, squares('x = -4 or x = -5')), true, 'neither is an answer');
  assert.equal(shown(solve, squares('x = ±4')), false, '±4 is 4 and −4');
  assert.equal(shown(solve, squares('x = \\pm 4')), false);
  assert.equal(shown(item('Solve x + 9 = 5.', ['-4']), squares('x = ±4')), false, 'the minus of ±4 is the answer −4');
  // LaTeX delimiters and wrappers are read as the student reads them.
  ['\\(x = 4\\)', '\\[x = 4\\]', '$x = 4$', 'x = \\boxed{4}', 'x = 4 \\text{ or } x = -4', 'x = {4}'].forEach((last) => {
    assert.equal(shown(solve, squares(last)), false, last);
  });
  assert.equal(shown(solve, card('Solve 2x = 6.', [['\\(2x = 6\\)', ''], ['\\(x = 3\\)', '']])), true, 'a delimiter alone states nothing');
});
