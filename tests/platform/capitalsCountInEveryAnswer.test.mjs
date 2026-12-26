/*
 * CAPITALS-COUNT-IN-EVERY-ANSWER: where the key uses a letter both ways, as
 * R - r does, a capital is another quantity in every typed answer. Everywhere
 * else capitals count for nothing, as before.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { capitalsApart, countingCapitals, matchesWithCapitals, sameAlgebra } from '../../functions/shared/capitalLetters.mjs';
import * as equivalence from '../../functions/shared/answerEquivalence.mjs';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import '../../functions/shared/formSpecificFieldGrading.mjs';
import { sameEquivalentExpression } from '../../functions/shared/equivalentExpression.mjs';
import { sameFactoredPolynomialExpression } from '../../functions/shared/factoredPolynomialExpressionEquivalence.mjs';
import { sameSimplestRadicalForm } from '../../functions/shared/simplestRadicalFormEquivalence.mjs';
import { sameFormulaValue } from '../../functions/shared/literalFormulaEquivalence.mjs';
import { gradeStage } from '../../functions/shared/toolMath/workflow/workflowGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';

const { gradeResponse } = createRequire(import.meta.url)('../../functions/lib/mathPath.js');

test('every comparison of a typed answer tells the two letters apart', () => {
  const rows = [
    [equivalence.sameText, 'R-r', 'r-R'],
    [equivalence.sameValue, 'R-r', 'r-R'],
    [equivalence.sameRationalExpression, '\\frac{R}{r+1}', '\\frac{r}{R+1}'],
    [equivalence.sameNonnegativeRadicalExpression, '\\sqrt{Rr^2}', '\\sqrt{R^2r}'],
    [equivalence.samePolynomialEquationRelation, 'y=R-r', 'y=r-R'],
    [equivalence.sameCommutativeModelEquation, 'd=R-r', 'd=r-R'],
    [sameEquivalentExpression, '2R-r', '2r-R'],
    [sameFactoredPolynomialExpression, '(R-r)(R+2)', '(r-R)(r+2)'],
    [sameSimplestRadicalForm, 'R\\sqrt{r}', 'r\\sqrt{R}'],
  ];
  for (const [compare, key, wrong] of rows) {
    assert.equal(compare(key, key), true, `the key ${key}`);
    assert.equal(compare(wrong, key), false, `${wrong} for ${key}`);
  }
});

const PATH_EQUIVALENCES = [undefined, 'polynomialRelation', 'modelEquation', 'rationalExpression', 'factoredForm'];
test('an answer box marks the same way on the device, the server and a Math Path', async () => {
  for (const gradingMode of [undefined, 'equivalentExpression', 'sidesAsKeyed', 'factoredForm', 'simplestRadicalForm']) {
    const field = { id: 'a', answer: 'R-r', ...(gradingMode ? { gradingMode } : {}) };
    const question = { type: 'multiAnswer', answerFields: [field] };
    for (const [typed, right] of [['R-r', true], ['r-R', false], ['r-r', false]]) {
      assert.equal(matchesFieldAnswer(typed, field), right, `${gradingMode}: ${typed}`);
      const server = gradeServerResponse({ question, response: { kind: 'fields', fields: [{ id: 'a', value: typed }] } });
      assert.deepEqual([server.graded, server.isCorrect], [true, right], `server, ${gradingMode}: ${typed}`);
    }
  }
  for (const equivalenceName of PATH_EQUIVALENCES) {
    const key = { polynomialRelation: 'y=R-r', modelEquation: 'y=R-r', factoredForm: '(R-r)(R+2)' }[equivalenceName] || 'R-r';
    const swapped = key.replace(/r/gi, (letter) => (letter === 'r' ? 'R' : 'r'));
    const grading = { fields: [{ id: 'a', expected: key, ...(equivalenceName ? { equivalence: equivalenceName } : {}) }] };
    assert.equal((await gradeResponse(grading, { responses: { a: key } })).isCorrect, true, `Path ${equivalenceName}: ${key}`);
    assert.equal((await gradeResponse(grading, { responses: { a: swapped } })).isCorrect, false, `Path ${equivalenceName}: ${swapped}`);
  }
});

test('a pair with letters, a composed question and a listed set are told apart too', () => {
  const pair = { id: 'p', answer: '(R+1,r)', answerFormat: 'orderedPair' };
  assert.equal(matchesFieldAnswer('(R+1,r)', pair), true);
  assert.equal(matchesFieldAnswer('(r+1,R)', pair), false);
  const mark = (stage, response, expected) => gradeStage({ stage, rule: expected, responses: { s: response } }).isCorrect;
  for (const stage of [{ id: 's', kind: 'equationInput' }, { id: 's', kind: 'textInput' }, { id: 's', kind: 'equationInput', acceptEquivalentFunctionRule: true }]) {
    assert.equal(mark(stage, 'R-r', 'R-r'), true, stage.kind);
    assert.equal(mark(stage, 'r-R', 'R-r'), false, stage.kind);
    assert.equal(mark(stage, 'B/A', { anyOf: ['R-r', 'b/a'] }), true, 'another key keeps its own reading');
  }
  const set = { id: 's', kind: 'domainInput' };
  assert.equal(mark(set, 'a, A', { set: ['A', 'a'] }), true);
  assert.equal(mark(set, 'a, a', { set: ['A', 'a'] }), false);
  assert.equal(mark(set, 'B, a', { set: ['A', 'b'] }), true);
});

test('the same algebra stays right, in whatever order it is written', () => {
  const cases = [
    // [key, right, wrong]
    ['V=\\frac{1}{3}\\pi h(R^2+Rr+r^2)', ['V=\\frac{1}{3}\\pi h(R^2+rR+r^2)'], ['V=\\frac{1}{3}\\pi h(R^2+RR+r^2)', 'V=\\frac{1}{3}\\pi h(R^2+Rr+R^2)']],
    ['\\frac{Rr}{R+r}', ['\\frac{rR}{r+R}'], ['\\frac{RR}{R+r}', '\\frac{Rr}{r+r}']],
    ['\\ln(Pp)', ['\\ln(pP)', 'Ln(pP)'], ['\\ln(pp)']],
    ['\\ln(L/l)', ['Ln(L/l)', 'LN(L/l)', '\\ln(\\frac{L}{l})'], ['\\ln(l/L)', 'Ln(l/L)']],
    ['\\log_2(Rr)', ['\\log_2(rR)'], ['\\log_2(RR)']],
    ['\\sin(Rr)', ['\\sin(rR)'], ['\\sin(rr)']],
    ['V=(R+r)h', ['V=(r+R)h', '(r+R)h=V'], ['V=(r+r)h', '(R+R)h=V']],
    ['|R-r|', ['|r-R|', '\\left|r-R\\right|'], ['|R-R|']],
    ['(R+r,1)', ['(r+R,1)'], ['(r+r,1)']],
    ['\\{Rr,1\\}', ['\\{1,rR\\}', '\\{rR,1\\}'], ['\\{RR,1\\}']],
    ['x<R+r', ['x<r+R'], ['x<r+r']],
    ['(-\\infty,u)U(u,\\infty)', ['(-\\infty,u)\\cup(u,\\infty)', '(-\\infty,u)∪(u,\\infty)', '(-\\infty,u) U (u,\\infty)'], ['(-\\infty,u)U(v,\\infty)']],
  ];
  for (const [key, right, wrong] of cases) {
    for (const typed of [key, ...right]) assert.equal(matchesFieldAnswer(typed, { id: 'a', answer: key }), true, `${typed} for ${key}`);
    for (const typed of wrong) assert.equal(matchesFieldAnswer(typed, { id: 'a', answer: key }), false, `${typed} for ${key}`);
  }
});

test('the letters of a function name are never the question\'s own', () => {
  for (const name of ['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'arcsin', 'arccos', 'arctan', 'arccsc', 'arcsec', 'arccot', 'log', 'ln']) {
    for (const [capital, small] of [['R', 'r'], ['S', 's'], ['C', 'c'], ['A', 'a'], ['T', 't'], ['N', 'n']]) {
      const alone = { id: 'a', answer: `${name}(${capital})` };
      for (const typed of [`${name}(${capital})`, `\\${name}\\left(${capital}\\right)`, `\\${name} ${capital}`]) {
        assert.equal(matchesFieldAnswer(typed, alone), true, `${typed} for ${alone.answer}`);
      }
      const both = { id: 'a', answer: `${name}(${capital})-${name}(${small})` };
      assert.equal(matchesFieldAnswer(`\\${name}\\left(${capital}\\right)-\\${name}\\left(${small}\\right)`, both), true, both.answer);
      assert.equal(matchesFieldAnswer(`${name}(${small})-${name}(${capital})`, both), false, `swapped for ${both.answer}`);
    }
  }
});

test('expressions are the same only where every capital is', () => {
  for (const [left, right] of [['Rr', 'rR'], ['\\sec(R)', '1/\\cos(R)'], ['\\csc(R)', '1/\\sin(R)'], ['\\cot(R)', '1/\\tan(R)'], ['\\log(R)', '\\log_{10}(R)'], ['\\exp(\\ln(R))', 'R*R/R'], ['3+2', '5']]) {
    assert.equal(sameFormulaValue(left, right), true, `${left} and ${right}`);
  }
  for (const [left, right] of [['R', 'r'], ['R', 'R*r/r'], ['R*T^0', 'R*r^0'], ['\\log_2(R)', '\\log_3(R)'], ['R/2r', 'R/2r'], ['', ''], ['R)', 'R)'], ['\\ln', '\\ln']]) {
    assert.equal(sameFormulaValue(left, right), false, `${left} and ${right}`);
  }
});

test('an equation, a list and a set are compared part by part', () => {
  const same = [['V=Rr', 'rR=V'], ['V=r+R', 'V=R+r'], ['(rR,1)', '(Rr,1)'], ['[rR,2)', '[Rr,2)'], ['\\{1,rR,2\\}', '\\{Rr,2,1\\}'], ['{1,rR}', '{Rr,1}'],
    ['\\left(rR,1\\right)', '(Rr,1)'], ['\\lvert rR\\rvert', '|Rr|'], ['a<rR<=b', 'a<Rr<=b'], ['rR;1', 'Rr;1'], ['R mL?', 'R mL?'], ['2\\sin(R)', '\\sin(R)\\cdot 2'], ['R\\sin(r)', '\\sin(r)R']];
  for (const [typed, key] of same) assert.equal(sameAlgebra(typed, key), true, `${typed} and ${key}`);
  const different = [['V=R', 'V=r'], ['V<R', 'V=R'], ['V<R', 'R<V'], ['V=R=r', 'r=R=V'], ['(1,R)', '(R,1)'], ['(R,1)', '[R,1)'], ['(R,1)', '(R,1]'], ['{R,1}', '(R,1)'], ['\\{R,R\\}', '\\{R,r\\}'],
    ['\\{R,r\\}', '\\{R,R\\}'], ['\\{R,1\\}', '\\{R,1,2\\}'], ['\\{R,1,2\\}', '\\{R,1\\}'], ['R', 'R=V'], ['R,1', 'R'], ['V=R', 'V=R=R'], ['r', 'R']];
  for (const [typed, key] of different) assert.equal(sameAlgebra(typed, key), false, `${typed} and ${key}`);
});

test('everywhere else capitals count for nothing, as before', () => {
  for (const [key, typed] of [['A/l', 'a/l'], ['A/l', 'a/L'], ['2x+1', '2X+1'], ['P-2W', 'p-2w'], ['No solution', 'no solution'],
    ['All real numbers', 'all real numbers'], ['\\frac{F}{m}', 'f/M'], ['R-r+K', 'R-r+k']]) {
    assert.equal(matchesFieldAnswer(typed, { id: 'a', answer: key }), true, `${key}: ${typed}`);
  }
  // Both ways only across two keys: each key is read alone.
  assert.equal(matchesFieldAnswer('r', { id: 'a', answer: 'R', acceptedAnswers: ['r+1'] }), true);
});

test('the renamed letters are free ones, words and commands keep theirs, and a key is never refused', () => {
  assert.deepEqual(capitalsApart('r-R', 'R-r'), { typed: 'r-q', key: 'q-r' });
  assert.deepEqual(capitalsApart('q', 'Qq-Rr'), { typed: 'q', key: 'zq-vr' });
  assert.deepEqual(capitalsApart('q', 'R-r'), { typed: 'q', key: 'z-r' });
  assert.deepEqual(capitalsApart('S', '\\Sigma+S-s'), { typed: 'q', key: '\\Sigma+q-s' });
  for (const key of ['A/l', 'All real numbers', '\\Sigma s', 'sin(S)', '']) assert.equal(capitalsApart('x', key), null, key);
  assert.equal(capitalsApart('', 'aA+bB+cC+dD+fF+gG+hH+jJ+kK+lL+mM+oO+pP+qQ+rR+sS+tT+vV+wW+zZ'), null);
  assert.equal(matchesWithCapitals('x', 'y', () => false), false);
  // The key as written is right even where the comparison no longer reads it.
  assert.equal(matchesWithCapitals('uU?', 'uU?', (typed) => typed.includes('U')), true);
  assert.deepEqual(countingCapitals((...all) => (assert.deepEqual(all.slice(2), [0.1, 'o']), true))('1', '1', 0.1, 'o'), true);
});
