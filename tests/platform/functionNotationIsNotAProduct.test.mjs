import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { factoredFormMiss } from '../../functions/shared/factoredPolynomialExpressionEquivalence.mjs';
import { radicalFormMiss } from '../../functions/shared/simplestRadicalFormEquivalence.mjs';

const { gradeResponse } = createRequire(import.meta.url)('../../functions/lib/mathPath.js');

const LESSON = ['', 'equivalentExpression', 'factoredForm', 'simplestRadicalForm'];
const PATH = ['', 'rationalExpression', 'polynomialRelation', 'nonnegativeRadicalExpression'];

/** Every reader's verdict: device and server for a lesson, then My Math Path. */
const verdicts = async (key, typed) => {
  const out = {};
  for (const gradingMode of LESSON) {
    const field = { id: 'a', answer: key, ...(gradingMode ? { gradingMode } : {}) };
    const device = matchesFieldAnswer(typed, field);
    const server = gradeServerResponse({ question: { type: 'multiAnswer', answerFields: [field] }, response: { kind: 'fields', fields: [{ id: 'a', value: typed }] } }).isCorrect;
    assert.equal(device, server, `device and server on ${typed} for ${key} (${gradingMode || 'plain'})`);
    out[gradingMode || 'plain'] = device;
  }
  for (const equivalence of PATH) {
    const graded = await gradeResponse({ fields: [{ id: 'a', expected: key, ...(equivalence ? { equivalence } : {}) }] }, { responses: { a: typed } });
    out[`path ${equivalence || 'plain'}`] = graded.isCorrect;
  }
  return out;
};
const rightIn = async (key, typed) => Object.entries(await verdicts(key, typed)).filter(([, right]) => right).map(([name]) => name);

test('a function of something is never the function times it', async () => {
  for (const [key, typed] of [
    ['f(-x)', '-f(x)'], ['-f(x)', 'f(-x)'], ['f(-x)', '-f\\left(x\\right)'], ['f(4x)', '4f(x)'], ['2f(x)', 'f(2x)'],
    ['g(-x)', '-g(x)'], ['h(2x)', '2h(x)'], ['h(-t)', '-h(t)'], ['h(x+2)', 'h(x)+2h'], ['g(t+2)', 'g(t)+2g'], ['h(g(2))', 'hg(2)'], ['h^{-1}(2)', '\\frac{2}{h}'], ['F(-x)', '-F(x)'], ['G(3x)', '3G(x)'],
    ['f(x+3)', 'f(x)+3'], ['f(x)+3', 'f(x+3)'], ['f(x+3)', 'f(x)+3f'], ['2f(x-1)+3', 'f(2x-2)+3'],
    ['f(2)', '2f'], ['f(2)=5', '2f=5'], ['f(-x)\\log(x)', '-\\log(x)f(x)'], ['f(2)^2', '2f(2)'], ['f(x)^2', 'xf(x)'], ['xg(x)', 'g(x)^2'], ['f(\\frac{1}{2})^2', '\\frac{1}{2}f(\\frac{1}{2})'], ['2f(2)', 'f(2)^2'], ['f(2)^3', '4f(2)'], ['g(2)^2+1', '2g(2)+1'], ['f(2)^2=16', '2f(2)=16'], ['f(2x)\\cos(x)', '2\\cos(x)f(x)'], ['f(x)g(2)', 'f(2)g(x)'], ['f(2^x)', 'f(2^{-x})'], ['f(\\sqrt{x})', 'f(\\sqrt{2x})'], ['f^{-1}(2)f(3)', 'f(2)f^{-1}(3)'], ['f(\\sqrt{2})g(\\sqrt{3})', 'f(\\sqrt{3})g(\\sqrt{2})'], ['h(\\frac{1}{2})', '\\frac{1}{2}h'], ['f(\\sqrt{2})g(3)', 'g(\\sqrt{2})f(3)'], ['f(\\sqrt{2})f(3)', 'f(2)f(3\\sqrt{2}/2)'], ['h(2)', '2h'], ['P(-t)', '-P(t)'], ['-C(x)', 'C(-x)'], ['R(3x)', '3R(x)'], ['F(2)', '2F'], ['f(x)', 'xf'], ['f(a+b)', 'fa+fb'], ['f(g(x))', 'g(f(x))'], ['f(x)^2', 'f(x^2)'],
    ['f^{-1}(x)', '\\frac{x}{f}'], ['g(x)=f(-x)', 'g(x)=-f(x)'], ['g(x)=2f(x)', 'g(x)=f(2x)'], ['y=f(x)', 'y=xf'],
    ['\\sqrt{f(4x)}', '2\\sqrt{f(x)}'], ['(x+2)f(-x)', '-(x+2)f(x)'], ['\\frac{f(-x)}{2}+1', '\\frac{-f(x)}{2}+1'], ['\\frac{f(x)}{g(-x)}', '-\\frac{f(x)}{g(x)}'],
  ]) assert.deepEqual(await rightIn(key, typed), [], `${typed} for ${key}`);
});

test('the same function value stays right, however it is written', async () => {
  for (const [key, typed] of [['f(-x)', 'f(-x)'], ['f(-x)', 'f\\left(-x\\right)'], ['2f(x)', 'f(x)*2'], ['f(x)+3', '3+f(x)'], ['f(2)', 'f(2)'], ['h(t)', 'h(t)'],
    ['2f(x)', '2\\cdot f(x)'], ['2f(x)', '2\\mathrm{f}(x)']]) {
    const right = await rightIn(key, typed);
    for (const reader of ['plain', 'equivalentExpression', 'path plain', 'path rationalExpression']) assert.ok(right.includes(reader), `${typed} for ${key}: ${reader}`);
  }
  for (const [key, typed] of [['(x+1)f(x)', 'f(x)(x+1)'], ['f(x+3)', 'f(3+x)'], ['2f(x-1)+3', '3+2f(-1+x)'], ['f(2(x-1))', 'f(2x-2)'], ['f(x)g(x)', 'g(x)f(x)'], ['(f+g)(x)', 'f(x)+g(x)'], ['f(x)+g(x)', '(f+g)(x)'], ['(f-g)(x)', 'f(x)-g(x)'], ['(f+g)(2)', 'f(2)+g(2)'], ['(g+h)(2)', 'g(2)+h(2)'], ['(2f-g)(x)', '2f(x)-g(x)']]) {
    assert.ok((await rightIn(key, typed)).includes('equivalentExpression'), `${typed} for ${key}`);
  }
  // An argument no polynomial reader knows, in the box that is not told a way to grade.
  for (const [key, typed] of [
    ['(x+1)F(2^{x+1})', 'F(2^{x+1})(x+1)'], ['f(x)\\log(x)', '\\log(x)f(x)'], ['f(x)\\cdot\\ln(x)', '\\ln(x)\\cdot f(x)'], ['f(\\frac{1}{2})\\sin(x)', '\\sin(x)f(\\frac{1}{2})'], ['f(\\pi)+\\tan(x)f(x)', 'f(π)+f(x)\\tan(x)'], ['e^{x}-f(\\frac{1}{2})', 'e^x-f(1/2)'], ['f(x)\\cos(x)+1', '1+\\cos(x)f(x)'],
    ['f(\\sin(x))\\cos(x)', '\\cos(x)f(\\sin(x))'], ['\\log(f(x))g(x)', 'g(x)\\log(f(x))'], ['f(x)', 'f\\,(x)'],
    ['f(2^x)', 'f\\left(2^{x}\\right)'], ['f(\\sqrt{x})', 'f(√x)'], ['f(\\sin x)', 'f\\left(\\sin\\left(x\\right)\\right)'], ['f(sin x)', 'f(\\sin(x))'], ['f(1/(x+1))', 'f\\left(\\frac{1}{x+1}\\right)'], ['f(e^x)', 'f(e^{x})'], ['f(\\pi)', 'f(π)'],
    ['f(g(2^x))', 'f\\left(g\\left(2^{x}\\right)\\right)'], ['log(x)', '\\log\\left(x\\right)'],
  ]) assert.equal((await verdicts(key, typed)).plain, true, `${typed} for ${key}`);
  for (const key of ['f^{-1}(x)', 'f(\\sqrt{x})', 'y=2f(x)', 'f(x)=2x+6', '2\\cdot f(x)', '3\\sqrt{f(x)}', '\\frac{f(x)}{2}+1', '\\frac{f(x)}{g(x)}']) assert.equal((await verdicts(key, key)).plain, true, key);
  assert.equal((await verdicts('f^{-1}(x)', 'f^-1(x)')).plain, true);
  assert.equal((await verdicts('y=2f(x)', 'y=2\\cdot f(x)')).plain, true);
  assert.equal((await verdicts('2y=4f(x)', 'y=2f(x)'))['path polynomialRelation'], true);
  const factored = await verdicts('f(x)g(x)', 'g(x)f(x)');
  assert.equal(factored.factoredForm, true);
  assert.equal((await verdicts('(f+g)(x)', 'f(x)+g(x)')).simplestRadicalForm, true);
  assert.equal((await verdicts('3f^{-1}(x)', '3f^{-1}(x)'))['path nonnegativeRadicalExpression'], true);
});

test('a letter that stands for a quantity still multiplies', async () => {
  for (const [key, typed] of [
    ['x(x+1)', 'x^2+x'], ['a(b+c)', 'ab+ac'], ['k(x-3)', 'kx-3k'], ['h(a+b)', 'ha+hb'], ['h(2x+h)', '2xh+h^2'], ['2xh+h^2', 'h(2x+h)'], ['hx+2h', 'h(x+2)'], ['h(x+2)', 'hx+2h'], ['h(x+2)', '(x+2)h'], ['g(t+2)', 'gt+2g'], ['\\frac{h(x+5)}{2}', '\\frac{hx+5h}{2}'], ['g(a+b)', 'ga+gb'], ['2h', 'h(2)'], ['gt', 'g(t)'], ['I(t)', 'tI'], ['P(1+rt)', 'P(1)+P(rt)'], ['P(2+2t)', '2P(1+t)'], ['a(-x)', '-a(x)'], ['H(a+b)', 'aH+bH'], ['F(d)', 'dF'], ['G(m)', 'mG'],
    ['P(1+rt)', 'P+Prt'], ['(a+b)(x)', 'ax+bx'],
  ]) assert.ok((await rightIn(key, typed)).includes('equivalentExpression'), `${typed} for ${key}`);
  assert.ok((await rightIn('h(a+b)', '(a+b)h')).includes('factoredForm'));
  assert.ok((await rightIn('h(\\sqrt{a})', '\\sqrt{a}h')).includes('path nonnegativeRadicalExpression'));
  assert.ok((await rightIn('h(a)\\sqrt{c}', 'ah\\sqrt{c}')).includes('path nonnegativeRadicalExpression'));
});

test('an answer that is another function value is not told its form is what is wrong', () => {
  assert.equal(factoredFormMiss('-f(x)', 'f(-x)'), null);
  assert.equal(radicalFormMiss('-f(x)', 'f(-x)'), null);
  assert.equal(radicalFormMiss('2\\sqrt{f(x)}', '\\sqrt{f(4x)}'), null);
});

test('an equation for a function or its inverse keeps every spelling of its rule', async () => {
  for (const [key, ...right] of [
    ['f^{-1}(x)=(x-3)/2', 'f^{-1}(x)=x/2-3/2', 'f⁻¹(x)=(x-3)/2', 'f⁻¹(x)=0.5x-1.5', 'f^{-1}\\left(x\\right)=\\frac{x-3}{2}'],
    ['g^{-1}(t)=-2t+5', 'g^{-1}(t)=5-2t'],
    ['f^{-1}(2)=5', 'f⁻¹(2)=5'],
    ['f(2)=(x-3)/2', 'f(2)=x/2-3/2'],
    ['f(\\frac{1}{2})=(x-3)/2', 'f(\\frac{1}{2})=x/2-3/2'],
    ['f(-\\frac{3}{4})=(x-3)/2', 'x/2-3/2=f(-\\frac{3}{4})'],
    ['f(n)=f(n-1)+3', 'f(n)=3+f(n-1)'],
    ['f(x)=\\begin{cases}x&x<0\\\\2x&x\\ge0\\end{cases}', 'f(x)=\\begin{cases}x & x<0\\\\ 2x & x\\ge 0\\end{cases}'],
    ['f^{-1}(2)=5, f^{-1}(3)=7', 'f⁻¹(2)=5, f⁻¹(3)=7'],
  ]) for (const typed of right) assert.ok((await rightIn(key, typed)).includes('plain'), `${typed} for ${key}`);
  for (const [key, typed] of [['f^{-1}(x)=(x-3)/2', 'f^{-1}(x)=x/2+3/2'], ['f^{-1}(x)=(x-3)/2', 'g^{-1}(x)=(x-3)/2'], ['f^{-1}(2)=5', 'f(2)=5'], ['f⁻¹(x)', 'f(x)'], ['f^{-1}(2)=5', 'f^{-1}(5)=2']]) {
    assert.deepEqual(await rightIn(key, typed), [], `${typed} for ${key}`);
  }
});

test('every box that takes the key for itself still does, turned round too', async () => {
  for (const [mode, key, typed] of [
    ['equivalentExpression', 'f(\\frac{x}{2})+e^{x}', 'f(\\frac{x}{2})+e^{x}'], ['equivalentExpression', '|f(\\frac{x}{2})-3|', '|f(\\frac{x}{2})-3|'],
    ['simplestRadicalForm', '\\sqrt{f(2)+3}', '\\sqrt{3+f(2)}'], ['simplestRadicalForm', '\\frac{f(2)-3}{h}', '\\frac{-3+f(2)}{h}'],
    ['simplestRadicalForm', '|f(2)-3|', '|3-f(2)|'], ['simplestRadicalForm', '3f(\\sqrt{2})', 'f(\\sqrt{2})\\cdot 3'],
    ['simplestRadicalForm', 'x\\cdot f(\\sqrt{x})', 'f(\\sqrt{x})\\cdot x'], ['simplestRadicalForm', 'g(x)\\cdot h(t)', 'h(t)\\cdot g(x)'],
    ['plain', '\\frac{3}{f^{-1}(2)}', '(3)/f^{-1}(2)'],
  ]) assert.ok((await rightIn(key, typed)).includes(mode), `${typed} for ${key} (${mode})`);
});

test('a function named by a capital is still one when the key uses its small letter too', async () => {
  for (const [key, typed] of [['F(-x)+f(x)', '-F(x)+f(x)'], ['F(-x)+f(x)', 'F(x)+f(-x)'], ['F(x)-f(x)', 'f(x)-F(x)'], ['G(4x)-g(x)', '4G(x)-g(x)']]) {
    assert.deepEqual(await rightIn(key, typed), [], `${typed} for ${key}`);
  }
  for (const [key, typed] of [['F(-x)+f(x)', 'f(x)+F(-x)'], ['F(x)-f(x)', '-f(x)+F(x)'], ['H(x+2)-h', 'Hx+2H-h']]) {
    assert.ok((await rightIn(key, typed)).includes('equivalentExpression'), `${typed} for ${key}`);
  }
});

test('the g in xlog(x) is the end of a logarithm, not a function g', async () => {
  for (const [key, typed] of [
    ['xlog(x)', 'log(x)*x'], ['xlog(x)', 'x\\log(x)'], ['xlog(x)', 'x\\log\\left(x\\right)'], ['xlog(x)', 'x log(x)'], ['xlog(x)+1', '1+x\\log(x)'],
    ['nlog(2)', 'n\\log(2)'], ['2xlog(5)', '2x\\log(5)'], ['y=xlog(2)', 'y=x\\log(2)'], ['xlog(x)f(x)', 'f(x)*xlog(x)'], ['tlog(x)g(x)', 'tLog(x)g(x)'], ['ylog(3t)+g(x)', 'ylOg(3t)+g(x)'], ['tlog(x)g(x)', 'tLOG(x)g(x)'], ['xf(x)log(x)', 'x\\log(x)f(x)'],
  ]) assert.equal((await verdicts(key, typed)).plain, true, `${typed} for ${key}`);
  for (const [key, typed] of [['xlog(x)', 'log(x)'], ['xlog(x)', 'xlog(2x)'], ['xlog(x)', 'x+\\log(x)'], ['xlog(x)f(-x)', '-xlog(x)f(x)'], ['xg(-x)', '-xg(x)'], ['dog(-x)', '-dog(x)']]) {
    assert.equal((await verdicts(key, typed)).plain, false, `${typed} for ${key}`);
  }
});
