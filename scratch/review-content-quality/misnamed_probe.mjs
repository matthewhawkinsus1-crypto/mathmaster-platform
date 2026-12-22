// Read only. My own test of "numbers under a name the tool does not read are graded as the tool's sample".
// Import -> Pre-Flight -> shared grader, on wording and field names chosen by this lane, not the AI-audit lane's.
//   node scratch/review-content-quality/misnamed_probe.mjs [file.json]   writes the probe as a lesson when a file is given
import { writeFileSync } from 'node:fs';
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';
import { validateQuestionsSemantics } from '../../src/platform/contract/semanticValidation.js';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { gradeToolWork, gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
// id, prompt, fields, work for the RIGHT answer, work for the SAMPLE's answer
export const PROBES = [
  ['factor', 'Factor $x^2+9x+20$.', { studentActions: ['factorPolynomial'], quadratic: { a: 1, b: 9, c: 20 } }, { p: '4', q: '5' }, { p: '-2', q: '-3' }],
  ['log', 'Rewrite $3^4=81$ as a logarithm.', { studentActions: ['exponentialLogBridge'], exponential: { base: 3, power: 4, value: 81 } }, { logAnswer: '4', expAnswer: '81' }, { logAnswer: '3', expAnswer: '8' }],
  ['parabola', 'Find the focus, directrix and focal width of $y=\\frac{1}{4}(x-3)^2+2$.', { studentActions: ['analyzeParabolaGeometry'], vertex: [3, 2], focalLength: 1 }, { focusX: '3', focusY: '3', directrix: '1', latus: '4' }, { focusX: '1', focusY: '1', directrix: '-3', latus: '8' }],
  ['complex', 'Find the modulus and the conjugate of $5+12i$.', { studentActions: ['analyzeComplex'], complexNumber: { re: 5, im: 12 } }, { magnitudeAnswer: '13', conjugateRe: '5', conjugateIm: '-12' }, { magnitudeAnswer: '5', conjugateRe: '3', conjugateIm: '4' }],
  ['sequence', 'Is 7, 11, 15, 19, … arithmetic or geometric? Find the change and the 10th term.', { studentActions: ['findSequenceTerm'], sequence: { kind: 'arithmetic', firstTerm: 7, d: 4 }, n: 10 }, { kindAnswer: 'arithmetic', changeAnswer: '4', termAnswer: '43' }, { kindAnswer: 'arithmetic', changeAnswer: '1', termAnswer: '8' }],
  ['sequence2', 'Is 7, 11, 15, 19, … arithmetic or geometric? Find the change and the 10th term.', { studentActions: ['findSequenceTerm'], arithmeticSequence: { first: 7, difference: 4 }, targetN: 10 }, { kindAnswer: 'arithmetic', changeAnswer: '4', termAnswer: '43' }, null],
  ['inverse', 'Find the inverse of $f(x)=5x-10$, and use it.', { studentActions: ['findInverse'], functionRule: { type: 'linear', a: 5, k: -10 } }, null, null],
  ['matrix', 'Solve by row reduction: $x+y=5$ and $x-y=1$.', { studentActions: ['rowReduce'], augmentedMatrix: [[1, 1, 5], [1, -1, 1]] }, { classification: 'one', x: '3', y: '2', technologyUsed: true }, { classification: 'one', x: '3', y: '1', technologyUsed: true }],
  ['inequalities', 'Graph $y>x-4$ and $y<-x+2$, and decide whether $(0,0)$ is a solution.', { studentActions: ['solveInequalitySystem'], constraints: [{ m: 1, b: -4, relation: '>' }, { m: -1, b: 2, relation: '<' }] }, null, null],
  ['ray', 'Graph the solution set of $x\\le 4$ on the number line.', { studentActions: ['constructInterval'], intervals: [{ min: null, max: 4, minInclusive: false, maxInclusive: true }], ask: ['graph'] }, { intervals: [{ min: null, max: 4, minClosed: false, maxClosed: true }] }, { intervals: [{ min: null, max: 4, minClosed: false, maxClosed: false }] }],
  ['balance', 'Solve $4x+7=31$.', { studentActions: ['solveStepByStep'], startingEquation: '4x+7=31' }, null, null],
  ['pair', 'What is the vertex of $y=(x-6)^2+1$?', { studentActions: ['stateOrderedPair'], point: [6, 1] }, null, null],
  ['fraction', 'What is $\\frac{1}{3}+\\frac{1}{4}$?', { studentActions: ['fractionAnswer'], fraction: { numerator: 7, denominator: 12 } }, null, null],
];
export const lesson = { schemaVersion: 5, assignment: { title: 'Probe: misnamed fields', courseId: 'algebra2', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' }, sections: [{ role: 'classwork', title: 'Classwork', questions: PROBES.map(([id, prompt, fields]) => ({ questionId: `probe-${id}`, prompt, standard: 'A2.7E', dok: 2, difficultyBand: 2, ...fields })) }] };
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(lesson, null, 1));
for (const [i, [id, , , right, sample]] of PROBES.entries()) { const one = { ...lesson, sections: [{ ...lesson.sections[0], questions: [lesson.sections[0].questions[i]] }] };
  try { const parsed = parseAssignmentBlueprintText(JSON.stringify(one)); validateAssignmentQuestions(parsed.questions); const s = validateQuestionsSemantics(parsed.questions); const m = buildAssignmentV5PreflightModel(parsed.assignmentV5, { isNewAssignment: true }); const q = parsed.questions[0];
    const own = Object.fromEntries(Object.entries(q).filter(([k]) => !/^(prompt|questionId|standard|dok|difficultyBand|studentActions|questionWeight.*|section.*|activityRole|alignments|primaryStandard)$/.test(k)));
    const mark = (w) => { if (!w) return '-'; const g = gradeToolWork({ toolId: q.type, question: q, work: w }); return `${g.isCorrect ? 'RIGHT' : 'wrong'} ${JSON.stringify((g.parts || []).map((p) => [p.id, p.isCorrect]))}`; };
    console.log(`${id} | ${q.type}${q.mode ? '/' + q.mode : ''} | errors ${[...s.errors, ...m.errors].length} warnings ${[...parsed.warnings, ...s.warnings, ...m.warnings].length} ${[...parsed.warnings, ...s.warnings, ...m.warnings].join(' / ').slice(0, 200)}\n   kept: ${JSON.stringify(own).slice(0, 220)}\n   right answer -> ${mark(right)}\n   sample answer -> ${mark(sample)}`);
    if ([...s.errors, ...m.errors].length) console.log('   ', [...s.errors, ...m.errors][0].slice(0, 220));
  } catch (e) { console.log(`${id} | REFUSED ${e.message.slice(0, 240)}`); } }
void gradeServerResponse;
