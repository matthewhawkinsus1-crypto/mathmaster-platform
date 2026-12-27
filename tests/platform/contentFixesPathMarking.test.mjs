/*
 * MY MATH PATH: A RIGHT ANSWER IS MARKED RIGHT, A WRONG ONE WRONG (content
 * review, group 1). Each row is one corrected question. It is compiled, drawn,
 * issued and graded as the product does it (gradePathToolResponse), with the
 * keyed answer, the answers a student may also write, and wrong answers.
 *
 * `right` and `wrong` read the drawn question's own numbers from its key, so a
 * row holds for every draw it is run on.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compiledCourseDocuments, issueAsServed, toolWorkFor } from '../../scripts/lib/pathBankAnswerSweep.mjs';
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
const verdict = async (question, box, typed) => {
  const { stored, plan } = await issueAsServed(question);
  assert.ok(stored, `not issuable: ${plan?.reason}`);
  const marked = await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [box]: typed } });
  return marked.fieldResults.find((row) => row.id === box)?.isCorrect === true;
};
const numbers = (text) => (String(text).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const tight = (text) => String(text).replace(/\s+/g, '');
const swap = (key) => { const [a, b] = tight(key).match(/\([^()]*\)/g); return [a, b]; };

// 4(3x+5) with its bracket the other way round, 4(5+3x): still factored.
const factored = (key) => { const [, a, m, b] = tight(key).match(/^(\d+)\((\d*)x\+(\d+)\)$/); return [Number(a), Number(m || 1), Number(b)]; };
const term = (m) => `${m === 1 ? '' : m}x`;
const turned = (key) => { const [a, m, b] = factored(key); return [`${a}(${b}+${term(m)})`, `(${b}+${term(m)})${a}`, `(${b}+${term(m)})*${a}`, `${a}(${b}+x*${m})`]; };
// The question typed back, 12x+20, is not factored. It was marked right before.
// Nor is half of it, nor a bracket with 1 in front, nor half the common factor.
const multipliedOut = (key) => { const [a, m, b] = factored(key); return [`${term(a * m)}+${a * b}`, `${a * b}+${term(a * m)}`, `${a}*${term(m)}+${a}*${b}`, `1(${term(a * m)}+${a * b})`, `1/2*${a}(${term(2 * m)}+${2 * b})`]; };

// [bank, id, variant, box, right answers, wrong answers]
const ROWS = [
  ['grade6', 'mm_gen_6_6_7D_factor-gcf', 0, 'answer', (k) => { const [, a, b] = tight(k).match(/^(\d+)(\(.*\))$/); return [`${b}${a}`, `${b}*${a}`, ...turned(k)]; }, (k) => [...multipliedOut(k), '1', tight(k).replace('+', '-'), tight(k).replace(/^\d+/, '')]],
  ['grade6', 'mm_gen_6_6_7C_reverse-factor', 0, 'answer', (k) => { const [, a, b] = tight(k).match(/^(\d+)(\(.*\))$/); return [`${b}${a}`, `${b}*${a}`, ...turned(k)]; }, (k) => [...multipliedOut(k), '1', tight(k).replace('+', '-'), tight(k).replace(/^\d+/, '')]],
  ['grade6', 'mm_gen_6_6_4C_ratio-from-total', 0, 'answer', (k) => [k.replace('/', ':'), k.replace('/', ' to ')], (k) => [k.split('/').reverse().join(':'), k.split('/').reverse().join('/'), '1']],
  ['grade7', 'mm_gen_7_7_6G_part-to-part', 0, 'answer', (k) => [k.replace('/', ':'), k.replace('/', ' to ')], (k) => [k.split('/').reverse().join(':'), k.split('/').reverse().join('/'), '1']],
  ['grade8', 'mm_gen_8_8_10C_reverse-rule', 0, 'answer', () => ['-1'], () => ['1', '0', '-2']],
  ['algebra1', 'mm_A_12D_v2_nonconsecutive-terms-to-formula', 1, 'formula', (k) => { const [a, d] = numbers(tight(k)); return [`${d}n${a - d < 0 ? '' : '+'}${a - d}`]; }, (k) => { const [a, d] = numbers(tight(k)); return [`${d}n+${a + 1000}`, `${d + 1}n`, `${a}`]; }],
  ['algebra1', 'mm_A_9C_v2_context-growth-model', 0, 'answer', (k) => { const [a, b] = numbers(k); return [`y=${a}(1+${Number((b - 1).toFixed(4))})^t`]; }, (k) => { const [a, b] = numbers(k); return [`y=${a}(1-${Number((b - 1).toFixed(4))})^t`, `y=${a}(${Number((b - 1).toFixed(4))})^t`, `y=${a}*${b}t`]; }],
  ['algebra1', 'mm_A_9C_v2_context-decay-model', 0, 'answer', (k) => { const [a, b] = numbers(k); return [`y=${a}(1-${Number((1 - b).toFixed(4))})^t`]; }, (k) => { const [a, b] = numbers(k); return [`y=${a}(1+${Number((1 - b).toFixed(4))})^t`, `y=${a}*${b}t`, `y=${a}`]; }],
  ...[['6C_v2_monic-from-zeros', 0, 'answer'], ['6C_v2_leading-coefficient-from-zeros', 0, 'answer'], ['2C_v2_table-to-equation', 0, 'answer'], ['2B_v2_table-to-slope-intercept', 0, 'equation'], ['6B_v2_write-from-vertex-a', 0, 'answer']]
    .map(([id, variant, box]) => ['algebra1', `mm_A_${id}`, variant, box, (k) => [tight(k).replace(/^y=/, 'f(x)=')], (k) => [`${tight(k)}+1`, tight(k).replace(/^y=/, 'f(x)=1+'), 'y=x+100']]),
  ['algebra1', 'mm_A_6A_v2_restricted-domain-range', 0, 'range', (k) => [k.replace(/y/g, 'q(x)')], (k) => [k.replace(/y/g, 'x'), k.replace(/<=/g, '<'), 'y>=1000']],
  ['algebra1', 'mm_A_10E_v2_factor-perfect-square', 0, 'answer', (k) => { const f = tight(k).match(/\([^()]*\)/)[0]; return [`${f}${f}`]; }, (k) => { const f = tight(k).match(/\([^()]*\)/)[0]; return [f, `${f}(x)`, 'x^2']; }],
  ['algebra2', 'mm_A2_4F_v2_exact-quadratic-formula', 0, 'minus-root', (k) => { const [, p, d] = tight(k).match(/^\(-\((-?\d+)\)-sqrt\((\d+)\)\)\/2$/); return [`${-p / 2}-sqrt(${d / 4})`, `${-p / 2}-\\sqrt{${d / 4}}`]; }, (k) => { const [, p, d] = tight(k).match(/^\(-\((-?\d+)\)-sqrt\((\d+)\)\)\/2$/); return [`${-p / 2}+sqrt(${d / 4})`, `${-p / 2 + 1}-sqrt(${d / 4})`, `${-p / 2}-sqrt(${d})`]; }],
  ['algebra2', 'mm_A2_5D_v2_nonpower-exponential-log-solve', 0, 'exact', (k) => { const [r] = numbers(k); return [`log_2(${r})`, `\\log_2\\left(${r}\\right)`, `log(${r})/log(2)`, `\\frac{\\ln${r}}{\\ln2}`, `\\frac{\\ln(${r})}{\\ln2}`]; }, (k) => { const [r] = numbers(k); return [`log_${r}(2)`, `ln(${r})`, `ln(2)/ln(${r})`, `${r}/2`]; }],
  ['algebra2', 'mm_A2_4C_v2_reverse-build-from-effects', 0, 'equation', (k) => { const rest = tight(k).replace(/^y=-0\.5/, ''); return [`y=-\\frac{1}{2}${rest}`, `g(x)=-0.5${rest}`, `y=-1/2*${rest}`, `y=-(1/2)${rest}`, `y=-${rest.replace(/^(.*\})/, '\\frac{$1}{2}')}`]; }, (k) => { const rest = tight(k).replace(/^y=-0\.5/, ''); return [`y=0.5${rest}`, `y=-2${rest}`, tight(k).replace('-4', '4')]; }],
  ['algebra2', 'mm_A2_4D_v2_positive-complete-square', 0, 'vertex-form', (k) => [k.replace('f(x)=', 'y='), k.replace('f(x)=', '')], (k) => [`${k.replace('f(x)=', 'y=')}+1`, k.replace('^2', ''), 'y=x^2']],
  ['algebra2', 'mm_A2_4D_v2_positive-complete-square', 1, 'vertex-form', (k) => { const h = numbers(k.replace('f(x)', ''))[1]; const sign = h < 0 ? '+' : '-'; const n = Math.abs(h * 2); return [k.replace(`-(${h})`, `${sign}${n}/2`), k.replace(`-(${h})`, `${sign}\\frac{${n}}{2}`), k.replace('f(x)=', 'y=')]; }, (k) => [`${k}+1`, k.replace('^2', ''), 'y=4x^2']],
  ['algebra2', 'mm_A2_4D_v2_context-maximum-height', 0, 'vertex-form', (k) => [k.replace('H(t)=', 'H='), k.replace('H(t)=', '')], (k) => [`${k}+1`, k.replace('^2', ''), 'H=t^2']],
  ['algebra2', 'mm_A2_5B_v2_growth-explicit-and-recursive', 0, 'explicit', (k) => { const [a, b] = numbers(k); return [`P(t)=${a}(${b})^t`, `P=${a}(1+${Number((b - 1).toFixed(4))})^t`]; }, (k) => { const [a, b] = numbers(k); return [`P(t)=${a}(${Number((b - 1).toFixed(4))})^t`, `P=${a}*${b}*t`, `P=${b}(${a})^t`]; }],
  ['algebra2', 'mm_A2_5B_v2_growth-explicit-and-recursive', 0, 'initial', (k) => [k.replace('P_0', 'P(0)')], (k) => [k.replace('P_0', 'P(1)'), 'P_0=1', 'P(0)=0']],
  ['algebra2', 'mm_A2_5B_v2_growth-explicit-and-recursive', 0, 'recursive', (k) => { const [f] = numbers(tight(k).replace('P_n=', '')); return [`P_{n+1}=${f}P_n`, `P_{n+1}=${f}P_{n}`]; }, (k) => { const [f] = numbers(tight(k).replace('P_n=', '')); return [`P_{n+1}=${f + 1}P_n`, `P_n=${f}P_{n+1}`, `P_{n+1}=P_n+${f}`]; }],
  ['algebra2', 'mm_A2_3A_v2_graph-linear-quadratic-system', 0, 'quadratic', (k) => { const m = tight(k).match(/^y=(?:x|\(x([+-]\d+)\))\^2([+-]\d+)?$/); const s = Number(m[1] || 0); const c = s * s + Number(m[2] || 0); const sign = (n) => (n < 0 ? n : `+${n}`); return [`y=x^2${sign(2 * s)}x${sign(c)}`]; }, () => ['y=x^2+40', 'y=2x^2', 'y=x+1']],
  ['algebra2', 'mm_A2_3C_v2_tangent-repeated-root', 0, 'factor', (k) => { const f = tight(k).match(/\([^()]*\)/)?.[0] || '(x-0)'; return [`${f}${f}=0`]; }, () => ['(x-9)(x-9)=0', '(x-9)^2=0', 'x=1']],
  ['algebra2', 'mm_A2_4F_v2_factoring-complete-quadratic', 0, 'factored', (k) => { const [a, b] = tight(k).match(/\(x-\(-?\d+\)\)/g); return [`${a}${b}=0`, `${b}${a}=0`]; }, (k) => { const [a, b] = tight(k).match(/\(x-\(-?\d+\)\)/g); return [`${a}${a}=0`, `${b}=0`, `${a}${b}=1`]; }],
  ['algebra2', 'mm_A2_4C_v2_combined-symbolic-effects', 0, 'horizontal-scale', (k) => [`\\frac{1}{${k.split('/')[1]}}`], (k) => [k.split('/')[1], `-${k}`, '1']],
  ['algebra2', 'mm_A2_6H_v2_average-speed-equation', 0, 'equation', (k) => { const [d1, v1, d2, v2] = numbers(k); return [`${d1}/${v1}+${d2}/${v2}=${d1 + d2}/v`]; }, (k) => { const [d1, v1, d2, v2] = numbers(k); return [`${d1}/${v1}+${d2}/${v2}=${d1 + d2 + 1}/v`, `${d1}/${v1}+${d2}/${v2}=v/${d1 + d2}`, `${v1}/${d1}+${v2}/${d2}=${d1 + d2}/v`]; }],
  ['algebra2', 'mm_A2_6H_v2_dilution-equation', 0, 'equation', (k) => { const [s, v] = numbers(k); return [`${s}/(x+${v})=0.2`, `${s}/(${v}+x)=1/5`, `${s}/(${v}+x)=20/100`, `${s}/(x+${v})=0.20`, `${s}/(${v}+x)=\\frac{1}{5}`]; }, (k) => { const [s, v] = numbers(k); return [`${s}/(x+${v})=20`, `${s}/${v}=0.2`, `(${s}+x)/(${v}+x)=0.2`]; }],
  ['algebra2', 'mm_A2_6H_v2_round-trip-current-equation', 0, 'equation', (k) => { const [d, , , c, t] = [...tight(k).matchAll(/\d+/g)].map(Number); return [`${d}/(${c}+v)+${d}/(v-${c})=${t}`]; }, (k) => { const [d, , , c, t] = [...tight(k).matchAll(/\d+/g)].map(Number); return [`${d}/(${c}+v)+${d}/(${c}-v)=${t}`, `${d}/(v+${c})=${t}`, `${d}/(v-${c})+${d}/(v+${c})=${t + 1}`]; }],
  ['algebra2', 'mm_A2_6F_v2_strict-or-two-rays', 1, 'isolated', (k) => { const [h, d] = numbers(k.replace('x-', 'x')); return [`|${h}-x|>${d}`]; }, (k) => { const [h, d] = numbers(k.replace('x-', 'x')); return [`|${h}-x|<${d}`, `|${h}-x|>${d + 1}`, `|${h + 1}-x|>${d}`]; }],
  ['algebra2', 'mm_A2_6B_v2_scaled-linear-radicand', 0, 'isolated', (k) => { const [, u, r] = tight(k).match(/^cbrt\((.*)\)=(.*)$/); return [`(${u})^(1/3)=${r}`]; }, (k) => { const [, u, r] = tight(k).match(/^cbrt\((.*)\)=(.*)$/); return [`(${u})^(1/2)=${r}`, `(${u})^3=${r}`, `(${u})^(1/3)=${Number(r) + 1}`]; }],
  ['algebra2', 'mm_A2_6K_v2_translated-reciprocal-three-notations', 0, 'domain-inequality', (k) => { const [h] = numbers(k); return [`x<${h} or x>${h}`]; }, (k) => { const [h] = numbers(k); return [`x<${h}`, `x>${h}`, `x!=${h + 1}`]; }],
  ['algebra2', 'mm_A2_6C_v2_combined-effects', 0, 'range', (k) => [k.replace('y', 'g(x)')], (k) => [k.replace('y', 'x'), k.replace('<=', '>='), k.replace('<=', '<')]],
  ['algebra2', 'mm_A2_7H_v2_no-real-two-thirds-negative', 0, 'solution-set', () => ['no real solution', 'no real solutions', 'no solution', 'none', 'empty set'], () => ['0', 'all real numbers', '{0}']],
  // The prompt now says which letters, form or rounding the box takes.
  ['grade8', 'mm_gen_8_8_5H_reverse-nonprop', 0, 'answer', (k) => [tight(k).replace('y=', 'f(x)=')], (k) => [`${k}+1`, tight(k).replace('+', '-'), tight(k).replace('y=', '2y=')]],
  ['grade8', 'mm_gen_8_8_4C_reverse-equation', 0, 'answer', (k) => [tight(k).replace('y=', 'f(x)=')], (k) => [`${k}+1`, tight(k).replace('+', '-'), tight(k).replace('y=', '2y=')]],
  ['grade8', 'mm_gen_8_8_5B_table-equation', 0, 'answer', (k) => [tight(k).replace('y=', 'f(x)=')], (k) => [`${k}+1`, tight(k).replace('+', '-'), tight(k).replace('y=', '2y=')]],
  ['grade8', 'mm_gen_8_8_7A_sphere-volume', 0, 'answer', (k) => [String(Number((Number(k) + 0.004).toFixed(3)))], (k) => [Number(k) + 0.01, Number(k) - 0.01, Number(k) * 3].map((n) => n.toFixed(2))],
  ['grade8', 'mm_gen_8_8_7A_cone-volume', 0, 'answer', (k) => [String(Number((Number(k) - 0.004).toFixed(3)))], (k) => [Number(k) + 0.01, Number(k) - 0.01, Number(k) * 3].map((n) => n.toFixed(2))],
  ['algebra1', 'mm_A_5B_v2_context-capacity', 0, 'solution', (k) => [`0<=${k}`], (k) => [`1<=${k}`, k.replace('<=', '<'), k.replace('<=', '>=')]],
  ['algebra2', 'mm_A2_6H_v2_combined-work-equation', 0, 'equation', (k) => { const [, a, , b] = numbers(k); return [`t/${a}+t/${b}=1`, `(1/${a}+1/${b})t=1`]; }, (k) => { const [, a, , b] = numbers(k); return [`t/${a}+t/${b}=t`, `t/${a}+t/${b}=2`, `${a}t+${b}t=1`, `t/${a}-t/${b}=1`]; }],
  ['algebra2', 'mm_A2_6H_v2_opposing-rates-error-repair', 0, 'equation', (k) => { const [, a, , b] = numbers(k.replace('-', ' ')); return [`t/${a}-t/${b}=1`]; }, (k) => { const [, a, , b] = numbers(k.replace('-', ' ')); return [`t/${a}+t/${b}=1`, `t/${b}-t/${a}=1`, `${a}t-${b}t=1`]; }],
  ['algebra2', 'mm_A2_6I_v2_two-denominator-quadratic', 0, 'lcd', () => ['x^2-3x', 'x(x-3)', '(x-3)x'], () => ['x^2-3', 'x-3', 'x^2+3x', 'x^2(x-3)']],
  ['algebra2', 'mm_A2_7D_v2_cubic-integer-roots-synthetic', 0, 'reduced-quotient', (k) => { const [b, c] = numbers(tight(k).replace('x^2', '')); const r = Math.sqrt(b * b - 4 * c); const s = (n) => (n < 0 ? n : `+${n}`); return [`(x${s((b + r) / 2)})(x${s((b - r) / 2)})`]; }, (k) => [`${k}+1`, k.replace('^2', ''), 'x^2']],
  ['algebra2', 'mm_A2_7E_v2_quartic-grouping-difference-cubes', 0, 'cubic-after-grouping', (k) => { const n = Math.round(Math.cbrt(numbers(tight(k).replace('x^3-', ''))[0])); return [`(x-${n})(x^2+${n}x+${n * n})`]; }, (k) => { const n = Math.round(Math.cbrt(numbers(tight(k).replace('x^3-', ''))[0])); return [`(x-${n})(x^2-${n}x+${n * n})`, `(x-${n})^3`, `x^3+${n ** 3}`]; }],
];

for (const [bank, id, variant, box, right, wrong] of ROWS) {
  test(`${id} version ${variant + 1}, box ${box}: right answers right, wrong answers wrong`, async () => {
    const document = documentOf(bank, id);
    for (let index = 0; index < 4; index += 1) {
      const question = draw(document, variant, index);
      const key = String(question.responseFields.find((row) => row.id === box).expected);
      const wrongs = wrong(key);
      assert.ok(wrongs.length >= 3);
      for (const typed of [key, ...right(key)]) assert.equal(await verdict(question, box, typed), true, `key ${key}: ${typed} is right`);
      for (const typed of wrongs) assert.equal(await verdict(question, box, typed), false, `key ${key}: ${typed} is wrong`);
    }
  });
}

// Graph questions: [bank, id, variant, part, right answers, wrong answers]
const GRAPH_ROWS = [
  ['algebra2', 'mm_A2_2A_v2_symmetry-family-graph', 0, 'symmetry', ['the y-axis', 'the line x=0'], ['x-axis', 'y=0', '(0,0)']],
  ['algebra2', 'mm_A2_2A_v2_symmetry-family-graph', 1, 'symmetry', ['the origin'], ['y-axis', '(1,0)', '(0,1)']],
  ['algebra2', 'mm_A2_5A_v2_exponential-reflected-graph-attributes', 0, 'behavior', ['decreases', 'always decreasing'], ['increasing', 'constant', 'up']],
  ['algebra2', 'mm_A2_5A_v2_logarithmic-scaled-graph-attributes', 0, 'behavior', ['increases', 'always increasing'], ['decreasing', 'constant', 'down']],
  ['algebra1', 'mm_A_7A_v2_zeros-intercepts-full-attributes', 0, 'zeros', (key) => { const [a, b] = key.split(','); return [`x=${a},x=${b}`, `x=${b},x=${a}`]; }, ['x=0', 'x=50,x=60', '50']],
];
const graphMark = async (question, change = () => {}) => {
  const { stored } = await issueAsServed(question);
  const { works } = toolWorkFor(question.toolId || question.type, question);
  const work = structuredClone(works[0].raw);
  change(work);
  return (await mathPath.gradePathToolResponse(stored.privateGrading, work)).isCorrect === true;
};

for (const [bank, id, variant, part, right, wrong] of GRAPH_ROWS) {
  test(`${id} version ${variant + 1}, ${part}: right answers right, wrong answers wrong`, async () => {
    const question = draw(documentOf(bank, id), variant, 1);
    const key = String((({ expected, acceptedAnswers }) => expected?.[0] ?? acceptedAnswers[0])(question.analysisRequests.find((row) => row.id === part)));
    assert.equal(await graphMark(question), true);
    // An accepted list replaces the keyed answers, so it has to hold every one.
    for (const typed of question.analysisRequests.find((row) => row.id === part).expected ?? []) assert.equal(await graphMark(question, (work) => { work.answers[part] = typed; }), true, typed);
    for (const typed of typeof right === 'function' ? right(key) : right) assert.equal(await graphMark(question, (work) => { work.answers[part] = typed; }), true, typed);
    for (const typed of wrong) assert.equal(await graphMark(question, (work) => { work.answers[part] = typed; }), false, typed);
  });
}

test('an inverse question reflects every point it plots, in the order it plots them', async () => {
  for (const [id, variant] of [['table-reflection-write', 0], ['table-reflection-write', 1], ['restricted-quadratic-inverse', 0], ['restricted-quadratic-inverse', 1], ['square-root-to-quadratic', 0], ['rational-reflection-write', 0]]) {
    const question = draw(documentOf('algebra2', `mm_A2_2B_v2_${id}`), variant, 1);
    assert.deepEqual(question.inverseReflection.sourceTaskIds, question.pointTasks.map((task) => task.id), id);
    assert.equal(await graphMark(question), true, id);
    for (const task of question.pointTasks) {
      const [x, y] = task.expected.map(Number);
      assert.equal(await graphMark(question, (work) => { work.selections[`inverse-reflect-${task.id}`] = [[y + 1, x]]; }), false, `${id} ${task.id}`);
    }
  }
});

test('the inequality rays ask only for the graph their prompt asks for', async () => {
  for (const ray of ['greater', 'at-least', 'less', 'at-most']) {
    const question = draw(documentOf('grade7', `mm_gen_7_7_10B_${ray}-ray`), 0, 1);
    assert.deepEqual(question.ask, ['graph']);
    assert.equal(await graphMark(question), true, ray);
    assert.equal(await graphMark(question, (work) => { work.intervals = []; }), false, ray);
    const [row] = question.expectedIntervals;
    const end = row.min === null ? 'max' : 'min';
    assert.equal(await graphMark(question, (work) => { work.intervals = [{ ...row, [`${end}Closed`]: !row[`${end}Closed`] }]; }), false, `${ray}: other circle`);
    assert.equal(await graphMark(question, (work) => { work.intervals = [{ ...row, [end]: row[end] + 1 }]; }), false, `${ray}: other endpoint`);
    assert.equal(await graphMark(question, (work) => { work.intervals = [{ min: row.max, max: row.min, minClosed: row.maxClosed, maxClosed: row.minClosed }]; }), false, `${ray}: other direction`);
  }
});

test('no draw prints a point below the graph window or a factoring with a common factor left in', () => {
  const graph = documentOf('algebra2', 'mm_A2_5A_v2_exponential-reflected-graph-attributes');
  const grouping = documentOf('algebra2', 'mm_A2_7E_v2_cubic-grouping-linear-quadratic');
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  for (let index = 0; index < 60; index += 1) {
    const { pointTasks, graph: view } = draw(graph, 0, index);
    assert.ok(pointTasks.every((task) => Number(task.expected[1]) >= view.yMin), JSON.stringify(pointTasks));
    const quadratic = draw(grouping, 0, index).responseFields.find((row) => row.id === 'quadratic-factor').expected;
    const [a, , b] = numbers(tight(quadratic));
    assert.equal(gcd(a, b), 1, quadratic);
  }
});

test('the student who calls the data exponential gets that student\'s diagnosis', async () => {
  const question = draw(documentOf('algebra2', 'mm_A2_8A_v2_quadratic-choice-error-full-repair'), 1, 0);
  assert.match(question.prompt, /exponential/);
  const box = question.responseFields.find((row) => row.id === 'diagnosis');
  const keyed = box.choices.find((row) => row.id === box.expected).label;
  assert.match(keyed, /^Changing first differences do not make data exponential/);
  assert.match(question.solutionReview.answerSummary, /not exponential/);
});

test('no prompt or label prints the number or equation its box asks for', () => {
  const PRINTED = [
    ['grade8', 'mm_gen_8_8_8A_reverse-solution', /Find the constant \$c\$/],
    ['grade8', 'mm_gen_8_8_5F_table-intercept', /^The table shows points on a line/],
    ['grade8', 'mm_gen_8_8_5H_table-classify', /starting value, the output when \$x=0\$/],
    ['algebra2', 'mm_A2_6D_v2_scaled-equation-from-two-solutions', /\|ax-c\|=r/],
  ];
  for (const [bank, id, words] of PRINTED) assert.match(draw(documentOf(bank, id), 0, 0).prompt, words);
  for (const id of ['cubic-integer-roots-synthetic', 'quartic-four-integer-roots', 'quartic-repeated-root-multiplicity']) {
    for (const field of documentOf('algebra2', `mm_A2_7D_v2_${id}`).responseFields) assert.doesNotMatch(field.label, /\{\{/, `${id} ${field.id}`);
  }
});

test('a table question shows three or more rows, and only one of them is the answer', () => {
  for (const id of ['mm_gen_8_8_8C_table-check', 'mm_gen_8_8_9_table-intersection']) {
    for (let index = 0; index < 30; index += 1) {
      const question = draw(documentOf('grade8', id), 0, index);
      const equal = question.stimulus.table.rows.map((row) => row.cells ?? Object.values(row)).filter(([, left, right]) => Number(left) === Number(right));
      assert.equal(question.stimulus.table.rows.length, 3);
      assert.deepEqual(equal.map(([x]) => Number(x)), [Number(question.responseFields[0].expected)], `${id} ${index}`);
    }
  }
});

test('a prompt says what its box takes when only one form is right', () => {
  const SAYS = [
    ['grade6', '6_6_8C_rectangle-equation', /multiplication equation/], ['grade7', '7_7_10A_two-step-equation', /adds the fee/], ['grade7', '7_7_10A_at-most-inequality', /adds the money/],
    ['grade8', '8_8_5I_from-words', /Let \$x\$ be the minutes and \$y\$ the liters/], ['grade8', '8_8_5A_context-equation', /equation for the number of boxes \$y\$/],
    ['grade8', '8_8_7A_sphere-volume', /nearest hundredth/], ['grade8', '8_8_7A_cone-volume', /nearest hundredth/], ['grade8', '8_8_4A_ramp-context', /as a fraction/],
    ['grade8', '8_8_11B_context-mad', /exact value/], ['grade8', '8_8_11B_mad-symmetric', /exact value/], ['grade8', '8_8_11B_table-deviation', /exact value/],
    ['grade8', '8_8_10A_reverse-translation', /Which transformation could it be\?$/], ['grade8', '8_8_2C_context-product', /without an exponent/],
  ];
  for (const [bank, id, words] of SAYS) assert.match(draw(documentOf(bank, `mm_gen_${id}`), 0, 0).prompt, words, id);
  assert.match(draw(documentOf('algebra1', 'mm_A_3E_v2_recover-shift'), 0, 0).prompt, /negative number for a shift down/);
  assert.match(draw(documentOf('algebra1', 'mm_A_2D_v2_context-model-and-solve'), 1, 0).prompt, /\$x\$ be minutes and \$y\$ be parts/);
});

test('a correlation question states the cut-offs it is marked by', async () => {
  for (const id of ['positive-noisy', 'negative-noisy', 'scattered', 'context-study', 'error-visual-guess']) {
    const question = draw(documentOf('algebra1', `mm_A_4A_v2_correlation-${id}`), 0, 0);
    assert.match(question.prompt, /0\.8 or more strong, from 0\.5 up to 0\.8 moderate, and below 0\.5 weak/);
    const { stored } = await issueAsServed(question);
    const work = structuredClone(toolWorkFor(question.toolId || question.type, question).works[0].raw);
    assert.equal((await mathPath.gradePathToolResponse(stored.privateGrading, work)).isCorrect, true, id);
  }
});

// 0.2 away is right in every direction and on every draw. 2.7 − 2.5 is a hair
// more than 0.2 on a computer, so the stored tolerance is 0.2001.
test('an estimate read off a graph is right within 0.2, and wrong from 0.21 on', async () => {
  const typed = (value) => Number(value.toFixed(4));
  for (const id of ['savings-estimate', 'pricing-estimate', 'transport-estimate', 'error-read-intersection']) {
    const doc = documentOf('algebra1', `mm_A_3G_v2_${id}`);
    for (let variant = 0; variant < Math.max(1, doc.variants?.length || 0); variant += 1) {
      for (let seed = 0; seed < 12; seed += 1) {
        const question = draw(doc, variant, seed);
        const { stored } = await issueAsServed(question);
        const work = toolWorkFor(question.toolId || question.type, question).works[0].raw;
        const moved = async (dx, dy) => (
          (await mathPath.gradePathToolResponse(stored.privateGrading, { ...work, x: typed(work.x + dx), y: typed(work.y + dy) })).isCorrect === true
        );
        for (const [dx, dy] of [[0, 0], [0.05, 0.19], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2], [0.2, -0.2]]) {
          assert.equal(await moved(dx, dy), true, `${id} ${variant}/${seed}: (${work.x}, ${work.y}) moved ${dx}, ${dy}`);
        }
        for (const [dx, dy] of [[0.21, 0], [-0.21, 0], [0, 0.21], [0, -0.21], [0.5, 0], [-1, -1]]) {
          assert.equal(await moved(dx, dy), false, `${id} ${variant}/${seed}: (${work.x}, ${work.y}) moved ${dx}, ${dy}`);
        }
      }
    }
  }
});

// "0 + √(5x - 6) = 3", with nothing to move, and "Inequality after subtracting 0".
test('a step that asks a student to move a number never draws 0 for it', () => {
  for (const [bank, id] of [['algebra2', 'mm_A2_4F_v2_multistep-square-root'], ['algebra1', 'mm_A_5B_v2_error-negative-division']]) {
    const document = documentOf(bank, id);
    generation.effectivePathVariants(document).forEach((_, variant) => {
      for (let index = 0; index < 200; index += 1) {
        const question = draw(document, variant, index);
        assert.ok(question, `${id} variant ${variant} draw ${index}`);
        assert.doesNotMatch([question.prompt, ...question.responseFields.map(({ label }) => label)].join(' # '), /\$0\s*[+-]|(subtracting|adding) \$?0\$?(?![.\d])/, `${id} variant ${variant}`);
      }
    });
  }
});
