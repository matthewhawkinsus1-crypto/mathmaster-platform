/*
 * MY MATH PATH: ONE RIGHT ANSWER, AND ONE WAY TO READ THE QUESTION (content
 * review, group 2). A question that printed too little to be answered now prints
 * it: each such check works the answer out from the printed words alone and
 * compares it with the key. Every row is then issued and graded by the server.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compiledCourseDocuments, issueAsServed } from '../../scripts/lib/pathBankAnswerSweep.mjs';
import * as generation from '../../functions/shared/pathQuestionGeneration.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const banks = new Map();
const documentOf = (bank, id) => {
  if (!banks.has(bank)) {
    const { documents, errors } = compiledCourseDocuments(bank);
    assert.deepEqual(errors, []);
    banks.set(bank, new Map(documents.map((row) => [row.id, row])));
  }
  return banks.get(bank).get(id);
};
const draw = (document, variant, index) => {
  const { template } = generation.effectivePathVariants(document)[variant];
  return generation.hasPathGenerator(template)
    ? generation.generatePathInstanceWithRetries(template, `content-fixes-${index}`, 4)?.question
    : template;
};
const DRAWS = 30;
const draws = (bank, id, variant = 0) => Array.from({ length: DRAWS }, (unused, index) => draw(documentOf(bank, id), variant, index));
const keyOf = (question, box) => String(question.responseFields.find((row) => row.id === box).expected);
const optionsOf = (question) => question.choices.map((row) => row.label);
/** Coefficients, highest power first, of a polynomial printed as ax^3+(b)x^2+(c)x+(d). */
const coefficients = (text) => {
  const plain = text.replace(/\s/g, '').replace(/\((-?\d+)\)/g, '$1').replace(/\+-/g, '-');
  const found = {};
  for (const [, sign, size, x, power] of plain.matchAll(/([+-]?)(\d*)(x)?(?:\^(\d))?/g)) {
    if (!size && !x) continue;
    found[x ? Number(power || 1) : 0] = (sign === '-' ? -1 : 1) * Number(size || 1);
  }
  return Array.from({ length: Math.max(...Object.keys(found).map(Number)) + 1 }, (unused, index, { length } = {}) => found[index] || 0).reverse();
};
const times = (a, b) => a.reduce((sum, x, i) => { b.forEach((y, j) => { sum[i + j] = (sum[i + j] || 0) + x * y; }); return sum; }, []);

// Every changed question: its key is graded right, and a wrong value in each number box is not.
const CHANGED = {
  grade6: [['mm_gen_6_6_3B_compare-multipliers'], ['mm_gen_6_6_4D_ratio-or-rate'], ['mm_gen_6_6_4C_same-attribute-check']],
  grade7: [['mm_gen_7_7_3A_multiply-fraction-integer'], ['mm_gen_7_7_3A_divide-fractions'], ['mm_gen_7_7_12C_overlap-interpretation'], ['mm_gen_7_7_2_fraction-region'], ['mm_gen_7_7_6A_spinner-coin-count']],
  grade8: [['mm_gen_8_8_2B_reverse-radicand'], ['mm_gen_8_8_4C_intercept-not-first-row'], ['mm_gen_8_8_5B_interpret-the-constant'], ['mm_gen_8_8_3A_proportion-check'], ['mm_gen_8_8_7C_error-sum'], ['mm_gen_8_8_12B_simple-total-repayment'], ['mm_gen_8_8_8D_parallel-transversal'], ['mm_gen_8_8_10A_dilation-contrast']],
  algebra1: [['mm_A_3C_v2_error-zero-vs-intercept'], ['mm_A_3C_v2_error-zero-vs-intercept', 1], ['mm_A_2I_v2_error-analysis-mixed-variables'], ['mm_A_2I_v2_error-analysis-mixed-variables', 1], ['mm_A_8A_v2_error-missing-plus-minus', 1], ['mm_A_3E_v2_reflection-slope', 1], ['mm_A_3E_v2_recover-shift', 1], ['mm_A_6B_v2_error-forgets-square-offset', 1], ['mm_A_10B_v2_linear-times-quadratic', 2], ['mm_A_10B_v2_linear-times-quadratic', 3], ['mm_A_10D_v2_reverse-factor-from-expanded', 2], ['mm_A_11A_v2_difference-like-radicals', 1], ['mm_A_11A_v2_difference-like-radicals', 2], ['mm_A_12B_v2_evaluate-negative-input', 2], ['mm_A_12E_v2_factor-target-variable', 2]],
  algebra2: [['mm_A2_2D_v2_table-counterexample', 1], ['mm_A2_5A_v2_log-attribute-error-repair'], ['mm_A2_6G_v2_inside-factor-error'], ['mm_A2_8C_v2_critical-judgment-model-variants', 1], ...['7C_v2_quartic-quadratic-premature-stop-error', '7D_v2_synthetic-sign-error-full-repair', '7F_v2_quotient-restriction-error-full-repair', '7H_v2_square-root-extraneous-full-repair', '7I_v2_notation-error-full-repair', '7B_v2_subtraction-sign-error-full-repair'].map((id) => [`mm_A2_${id}`, 1])],
};
for (const [bank, rows] of Object.entries(CHANGED)) {
  for (const [id, variant = 0] of rows) {
    test(`${id} version ${variant + 1}: the key is right and nothing else is`, async () => {
      for (let index = 0; index < 4; index += 1) {
        const question = draw(documentOf(bank, id), variant, index);
        const { stored, served, plan } = await issueAsServed(question);
        assert.ok(stored, plan?.reason);
        assert.doesNotMatch(JSON.stringify(question), /\{\{|undefined|NaN/);
        const mark = (responses) => mathPath.gradePathToolResponse(stored.privateGrading, { responses });
        const typed = {}; const wrong = {};
        for (const field of question.responseFields) {
          if (field.inputProfile !== 'choice') {
            typed[field.id] = String(field.expected);
            wrong[field.id] = field.inputProfile === 'number' ? ['977', '-983', '0.123'] : ['x+977', '977', 'z'];
            continue;
          }
          // The browser is served options under private ids, so an option is found by its words.
          const authored = field.choices || question.choices;
          const offered = served.responseFields.find((row) => row.id === field.id).choices || served.choices;
          const idOf = (row) => offered.find((option) => option.label === row.label).id;
          assert.equal(new Set(authored.map((row) => row.label)).size, authored.length, 'every option is different');
          typed[field.id] = idOf(authored.find((row) => row.id === field.expected));
          wrong[field.id] = authored.filter((row) => row.id !== field.expected).map(idOf);
        }
        assert.equal((await mark(typed)).isCorrect, true, question.prompt);
        for (const [box, values] of Object.entries(wrong)) {
          for (const value of values) assert.equal((await mark({ ...typed, [box]: value })).isCorrect, false, `${box}: ${value}`);
        }
      }
    });
  }
}

test('exactly one option has a square root strictly between the two whole numbers', () => {
  for (const question of draws('grade8', 'mm_gen_8_8_2B_reverse-radicand')) {
    const [low, high] = question.prompt.match(/\d+/g).map(Number);
    const inside = question.choices.filter((row) => { const root = Math.sqrt(Number(row.label.replace(/\$/g, ''))); return root > low && root < high; });
    assert.deepEqual(inside.map((row) => row.id), [keyOf(question, 'answer')]);
    assert.equal(new Set(optionsOf(question)).size, 4);
  }
});

test('the numbers a question draws never make the mistake it shows correct', () => {
  for (const question of draws('grade8', 'mm_gen_8_8_4C_intercept-not-first-row')) {
    const [first, rate] = [Number(question.prompt.match(/y = (-?\d+)/)[1]), Number(question.prompt.match(/increases by \$ (\d+)/)[1])];
    assert.notEqual(first - rate, rate);
  }
  for (const question of draws('algebra1', 'mm_A_3C_v2_error-zero-vs-intercept')) assert.notEqual(keyOf(question, 'zero'), keyOf(question, 'yint'));
  for (const question of draws('algebra2', 'mm_A2_5A_v2_log-attribute-error-repair')) assert.notEqual(keyOf(question, 'asymptote'), 'x=-2');
  for (const question of draws('algebra2', 'mm_A2_6G_v2_inside-factor-error')) {
    assert.notEqual(question.prompt.match(/asymptote to x=(-?\d+)/)[1], keyOf(question, 'va'));
  }
  for (const question of draws('algebra2', 'mm_A2_8C_v2_critical-judgment-model-variants', 1)) {
    assert.ok(question.stimulus.table.rows.every((row) => Number((row.cells ?? row)[1]) > 0), 'the model fits a measurement that is never negative');
    assert.ok(Number(keyOf(question, 'prediction')) < 0);
  }
  for (const question of draws('grade7', 'mm_gen_7_7_3A_divide-fractions')) { const [a, b] = keyOf(question, 'answer').split('/').map(Number); assert.ok(a > b, 'more than one serving'); }
  for (const question of draws('grade7', 'mm_gen_7_7_3A_multiply-fraction-integer')) assert.ok(Number(question.prompt.match(/after (-?\d+) minutes/)[1]) > 1);
});

test('the printed problem is enough to find the key', () => {
  for (const question of draws('algebra2', 'mm_A2_7C_v2_quartic-quadratic-premature-stop-error', 1)) {
    const [, dividend, divisor] = question.prompt.match(/divides \$(.*?)\$ by \$(.*?)\$/);
    const quotient = ['q2', 'q1', 'q0'].map((box) => Number(keyOf(question, box)));
    assert.deepEqual(times(quotient, coefficients(divisor)).map((n) => n + 0), coefficients(dividend).map((n) => n + 0), question.prompt);
  }
  for (const question of draws('algebra2', 'mm_A2_7D_v2_synthetic-sign-error-full-repair', 1)) {
    const product = [1, 2, 3, 4].map((n) => [1, -Number(keyOf(question, `root-${n}`))]).reduce(times);
    assert.deepEqual(product.map((n) => n + 0), coefficients(question.prompt.match(/P\(x\)=(.*?)\$/)[1]).map((n) => n + 0), question.prompt);
  }
  for (const question of draws('algebra2', 'mm_A2_7B_v2_subtraction-sign-error-full-repair', 1)) {
    const [q, p] = ['Q', 'P'].map((name) => coefficients(question.prompt.match(new RegExp(`${name}\\(x\\)=(.*?)\\$`))[1]));
    assert.deepEqual(['coef-3', 'coef-2', 'coef-1', 'coef-0'].map((box) => Number(keyOf(question, box))), p.map((n, i) => n - q[i]));
  }
  for (const question of draws('algebra2', 'mm_A2_7F_v2_quotient-restriction-error-full-repair', 1)) {
    const [a, , c, d, , e, , f] = [...question.prompt.matchAll(/\(x ?([+-]) ?\(?(-?\d+)\)?\)/g)].map((row) => (row[1] === '-' ? 1 : -1) * Number(row[2]));
    const listed = keyOf(question, 'restrictions').match(/-?\d+/g).map(Number);
    assert.deepEqual([...listed].sort((x, y) => x - y), [a, c, d, e, f].sort((x, y) => x - y), question.prompt);
  }
  for (const question of draws('algebra2', 'mm_A2_7H_v2_square-root-extraneous-full-repair', 1)) {
    const c = Number(question.prompt.match(/sqrt\{x ?\+ ?(\d+)\}/)[1]);
    const [good, bad] = ['valid', 'extraneous'].map((box) => Number(keyOf(question, box)));
    assert.equal(Math.sqrt(good + c), good);
    assert.notEqual(Math.sqrt(bad + c), bad);
  }
  for (const question of draws('algebra2', 'mm_A2_7I_v2_notation-error-full-repair', 1)) {
    const [, sign, shift] = question.prompt.match(/\}(?: ?([+-]) ?\(?(-?\d+)\)?)?\$/);
    assert.equal((sign === '-' ? -1 : 1) * Number(shift ?? 0), Number(keyOf(question, 'range-interval').match(/-?\d+/)[0]));
  }
  for (const question of draws('algebra2', 'mm_A2_2D_v2_table-counterexample', 1)) {
    const f = {}; const g = {};
    for (const row of question.stimulus.table.rows) { const [name, x, y] = row.cells ?? row; (name === '$f$' ? f : g)[Number(x)] = Number(y); }
    for (const field of question.responseFields.filter((row) => row.inputProfile === 'number')) {
      const [, outer, inner, x] = field.label.match(/^(\w)\((\w)\((-?\d+)\)\)$/);
      const table = { f, g };
      assert.equal(table[outer][table[inner][Number(x)]], Number(field.expected), field.label);
    }
  }
  for (const [variant, total] of [[0, /The total cost is (\d+) dollars/], [1, /The total cost is (\d+) dollars/]]) {
    for (const question of draws('algebra1', 'mm_A_2I_v2_error-analysis-mixed-variables', variant)) assert.ok(keyOf(question, 'cost').endsWith(`=${question.prompt.match(total)[1]}`));
  }
});

test('no box, option or hint uses a letter the question never names', () => {
  const LETTERS = [
    ['mm_A_8A_v2_error-missing-plus-minus', 1, /\br[12]\b|\bh\b/], ['mm_A_3D_v2_graph-context-constraint', 1, /\bty\b|\btx\b/],
    ['mm_A_3E_v2_reflection-slope', 1, /[+]k\b/], ['mm_A_3E_v2_recover-shift', 1, /-a\b|\bk\b/], ['mm_A_6B_v2_error-forgets-square-offset', 1, /x-h|x2/],
    ['mm_A_10B_v2_linear-times-quadratic', 2, /\bad\b|\bbc\b/], ['mm_A_10B_v2_linear-times-quadratic', 3, /\bpx\b|\bqx\b|p\+q/], ['mm_A_10D_v2_reverse-factor-from-expanded', 2, /by g\b|C\/g/],
    ['mm_A_11A_v2_difference-like-radicals', 1, /k²/], ['mm_A_11A_v2_difference-like-radicals', 2, /square-free r/], ['mm_A_12B_v2_evaluate-negative-input', 2, /x\+h|slope m/], ['mm_A_12E_v2_factor-target-variable', 2, /a\+b|aX|bX/],
  ];
  for (const [id, variant, letters] of LETTERS) {
    const { responseFields = [], supportHints } = draw(documentOf('algebra1', id), variant, 0);
    const words = [...supportHints, ...responseFields.flatMap((row) => [row.label, ...(row.choices || []).map((option) => option.label)])];
    assert.doesNotMatch(words.join(' | '), letters, id);
  }
});
