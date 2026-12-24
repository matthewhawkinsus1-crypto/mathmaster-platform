// A WORKED ANSWER SPEAKS OF THE STUDENT'S OWN NUMBERS.
//
// A lesson question with a generator gives each student different numbers. Its
// solution once read "Compare the endpoints: |−3| = 3 and |6| = 6. The maximum
// is 6." for everyone: right for the numbers it was written from, wrong for 33
// students in 40. Every sum in it was true, so a check of the arithmetic passed.
// Here a line of a solution that writes numbers must fill in at least one of the
// question's own, or be listed as true whatever is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { generatePathInstanceWithRetries } from '../../functions/shared/pathQuestionGeneration.mjs';

const ROOT = new URL('../../teacher-import-jsons/', import.meta.url);
const files = readdirSync(ROOT, { recursive: true }).filter((file) => file.endsWith('.json')).sort();
const drawn = (node) => (Array.isArray(node) ? node.flatMap(drawn)
  : !node || typeof node !== 'object' ? []
    : [...(node.prompt && Object.keys(node.generator?.parameters || {}).length ? [node] : []), ...Object.values(node).flatMap(drawn)]);
const questions = files.flatMap((file) => drawn(JSON.parse(readFileSync(new URL(file, ROOT), 'utf8'))).map((question) => ({ file, question })));
const linesOf = ({ solutionReview: review }) => [review?.answerSummary, ...(review?.reasoning || [])].filter((line) => typeof line === 'string');
const fixedNumbers = (line) => /\d/.test(line) && !line.includes('{{');

// Each is true for every version of its question.
const TRUE_FOR_ALL = new Set([
  'The x-values are the numbers of payments made: 0, 1, 2, 3, 4 and 5. Dana cannot make part of a payment, so these are the only x-values.',
  'Domain: {0, 1, 2, 3, 4, 5}.',
  'Solid line, shaded below; (0, 0) checks the side.',
  '≤ includes the line: solid. Shade below; (0, 0) checks the side.',
  '≥ includes the line: solid. Shade above; (0, 0) checks the side.',
  'b = 1/2 is between 0 and 1: decay.',
  'In general, a · b^(x + 1) ÷ (a · bˣ) = b^(x + 1 − x) = b.',
  '|x| is the distance from 0, so on an interval it is largest at the endpoint farthest from 0.',
  'Solve the resulting 2×2 system for x and y, then back-substitute for z.',
  'So √(x²) = |x| for every real x: x when x ≥ 0 and −x when x < 0.',
  'So b^(1/n) = ⁿ√b.',
]);

test('no lesson question that draws its numbers has a worked answer written for one set of them', () => {
  assert.ok(questions.length > 350, `the lessons' drawn questions are read (${questions.length})`);
  const found = questions.flatMap(({ file, question }) => linesOf(question).filter((line) => fixedNumbers(line) && !TRUE_FOR_ALL.has(line))
    .map((line) => `${file} | ${question.prompt.slice(0, 80)} | ${line}`));
  assert.deepEqual(found, []);
});

test('the list holds no line that is gone', () => {
  const lines = new Set(questions.flatMap(({ question }) => linesOf(question)));
  assert.deepEqual([...TRUE_FOR_ALL].filter((line) => !lines.has(line)), []);
});

test('the check sees the solution that was wrong', () => {
  assert.equal(fixedNumbers('Compare the endpoints: |−3| = 3 and |6| = 6.'), true);
  assert.equal(fixedNumbers('The maximum is {{ans}}.'), false);
});

test('the greatest |x| on an interval: each student reads their own endpoints and maximum', () => {
  const { question } = questions.find((entry) => entry.file.includes('L1_Absolute_Value_Transformations_Bridge') && entry.question.familyId === 'mathmaster:sat:A2.2A:absolute-value-interval-maximum');
  for (let seed = 0; seed < 40; seed += 1) {
    const made = generatePathInstanceWithRetries(question, `drawn-numbers-${seed}`);
    const instance = made.question || made.instance || made;
    const [, a, b] = instance.prompt.match(/\$-(\d+)\\le x\\le (\d+)\$/).map(Number);
    assert.deepEqual(instance.solutionReview.reasoning, [`Compare the endpoints: |−${a}| = ${a} and |${b}| = ${b}.`]);
    assert.equal(instance.solutionReview.answerSummary, `The maximum is ${Math.max(a, b)}.`);
    assert.equal(String(instance.answerFields[0].answer), String(Math.max(a, b)));
  }
});
