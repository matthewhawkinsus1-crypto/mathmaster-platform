// AUDIT PROBE (docs/handoffs/lanes/built-in-ai-audit.md, finding R1). Reads the product, changes nothing, calls no AI.
// Each row is a reasonable question whose mathematics is under a name the contract never gives. It goes through the
// real import (parseAssignmentBlueprintText), the real Pre-Flight, and the real shared grader.
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { validateQuestionsSemantics } from '../../src/platform/contract/semanticValidation.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';

const CASES = [
  ['Factor x^2 + 7x + 12.', { studentActions: ['factorPolynomial'], polynomial: 'x^2 + 7x + 12', answer: '(x+3)(x+4)' }, { p: '3', q: '4' }, { p: '-2', q: '-3' }],
  ['Find |3 - 2i| and its conjugate.', { studentActions: ['analyzeComplex'], expression: '3 - 2i', answer: 'sqrt(13)' }, null, null],
  ['Rewrite 5^2 = 25 as a logarithm.', { studentActions: ['exponentialLogBridge'], equation: '5^2 = 25', answer: 'log_5(25) = 2' }, { logAnswer: '2', expAnswer: '25' }, { logAnswer: '3', expAnswer: '8' }],
  ['Find the focus and directrix of y = (1/8)(x - 2)^2 + 3.', { studentActions: ['analyzeParabolaGeometry'], equation: 'y = (1/8)(x-2)^2 + 3', answer: '(2, 5)' }, { focusX: '2', focusY: '5', directrix: '1', latus: '8' }, { focusX: '1', focusY: '1', directrix: '-3', latus: '8' }],
  ['Find the inverse of f(x) = 3x - 7.', { studentActions: ['findInverse'], function: 'f(x) = 3x - 7', answer: '(x+7)/3' }, null, null],
  ['Find the 10th term of 5, 8, 11, 14, ...', { studentActions: ['findSequenceTerm'], sequence: { terms: [5, 8, 11, 14] }, targetN: 10, answer: '32' }, null, null],
  ['Row reduce the augmented matrix.', { studentActions: ['rowReduce'], matrices: { A: { rows: [[1, 2, 5], [3, -1, 1]] } } }, null, null],
  ['Solve 2x + 3 = 11.', { studentActions: ['solveStepByStep'] }, null, null],
];
for (const [prompt, fields, right, demo] of CASES) {
  const raw = { schemaVersion: 5, assignment: { title: 'Probe', courseId: 'algebra2', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' }, sections: [{ role: 'classwork', title: 'Classwork', questions: [{ prompt, primaryStandard: 'A2.7E', dok: 2, difficultyBand: 2, ...fields }] }] };
  let out;
  try {
    const parsed = parseAssignmentBlueprintText(JSON.stringify(raw));
    const q = parsed.questions[0];
    const semantic = validateQuestionsSemantics(parsed.questions);
    const model = buildAssignmentV5PreflightModel(parsed.assignmentV5, { isNewAssignment: true });
    const blocked = [...semantic.errors, ...model.errors].length;
    const grade = (work) => (work ? gradeToolWork({ toolId: q.type, question: q, work }).isCorrect : null);
    const advice = Object.entries(model).filter(([, v]) => v && Array.isArray(v.warnings) && v.warnings.length).map(([k, v]) => `${k}:${v.warnings.length}`);
    out = { type: q.type, mode: q.mode, blocked, warnings: model.warnings.length, advice, rightAnswerMarked: grade(right), demoAnswerMarked: grade(demo) };
  } catch (error) { out = { refused: String(error.message).replace(/\s+/g, ' ').slice(0, 160) }; }
  console.log(prompt, '\n   ', JSON.stringify(out));
}
