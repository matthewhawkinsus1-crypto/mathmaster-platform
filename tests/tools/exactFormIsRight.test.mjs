/*
 * EXACT-FORM-IS-RIGHT: a fraction or a root equal to the key is marked right
 * in the complex plane lab and the exponential and logarithm bridge, on the
 * device and the server. Only decimals used to be read, so `2/3` was wrong and
 * 0.667 right. Nothing near the key, and no unfinished work, becomes right.
 */
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { createServer } from 'vite';
import { render, text, withBrowser } from '../platform/helpers/studentToolRender.mjs';
import complexGrader from '../../functions/shared/serverGrading/tools/complexPlaneLab.mjs';
import bridgeGrader from '../../functions/shared/serverGrading/tools/exponentialLogBridge.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { exactEntryEquals } from '../../functions/shared/toolMath/shared/exactEntry.mjs';

/** Marked on the device, and on the server from the bytes the device sends. */
const marked = (question, work) => {
  const grader = question.type === 'complexPlaneLab' ? complexGrader : bridgeGrader;
  const device = gradeWorkWithGrader({ grader, question, work });
  const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(device.toolResponse)) });
  assert.deepEqual([server.graded, server.isCorrect, server.score], [true, device.isCorrect, device.score]);
  return device.isCorrect;
};
const complex = (fields) => ({ type: 'complexPlaneLab', ...fields });
const bridge = (fields) => ({ type: 'exponentialLogBridge', ...fields });

// Every mode with a typed box, with the exact answer and its decimals.
const CASES = [
  [complex({ mode: 'features', z: { re: 1, im: 2 } }), { magnitudeAnswer: '√5', conjugateRe: '1', conjugateIm: '-2' }, { magnitudeAnswer: '2.24' }],
  [complex({ mode: 'features', z: { re: 0.75, im: 1 } }), { magnitudeAnswer: '5/4', conjugateRe: '3/4', conjugateIm: '-1' }, { magnitudeAnswer: '1.25', conjugateRe: '0.75' }],
  [complex({ mode: 'operations', operation: 'multiply', z: { re: 0.5, im: 0 }, w: { re: 3, im: 1 } }), { real: '3/2', imaginary: '1/2' }, { real: '1.5', imaginary: '0.5' }],
  [complex({ mode: 'division', z: { re: 1, im: 2 }, w: { re: 1, im: 1 } }), { conjugateRe: '1', conjugateIm: '-1', real: '3/2', imaginary: '1/2' }, { real: '1.5', imaginary: '.5' }],
  [complex({ mode: 'powers', z: { re: 1, im: 1 }, exponent: 3 }), { real: '-2', imaginary: '2', magnitude: '2√2' }, { magnitude: '2.83' }],
  [complex({ mode: 'rotation', z: { re: 0.5, im: 1 }, quarterTurns: 1 }), { real: '-1', imaginary: '1/2', rotation: '1' }, { imaginary: '0.5' }],
  [complex({ mode: 'quadraticRoots', quadratic: { a: 1, b: 2, c: 3 } }), { r1Re: '-1', r1Im: '-√2', r2Re: '-1', r2Im: '√2' }, { r1Im: '-1.41', r2Im: '1.41' }],
  [complex({ mode: 'quadraticRoots', quadratic: { a: 1, b: -1, c: -1 } }), { r1Re: '(1+√5)/2', r1Im: '0', r2Re: '(1-√5)/2', r2Im: '0' }, { r1Re: '1.62', r2Re: '-0.62' }],
  [bridge({ mode: 'equivalentForms', base: 2, exponent: -3 }), { logAnswer: '-3', expAnswer: '1/8' }, { expAnswer: '0.125' }],
  [bridge({ mode: 'solveExponential', equation: { base: 8, m: 1, c: 0, rhs: 4 } }), { xAnswer: '2/3', exponentAnswer: '2/3' }, { xAnswer: '0.667', exponentAnswer: '0.667' }],
  [bridge({ mode: 'solveLogarithmic', equation: { base: 2, m: 3, c: 1, result: 3 } }), { argumentAnswer: '8', xAnswer: '7/3' }, { xAnswer: '2.33' }],
  [bridge({ mode: 'inverse', base: 2, k: 0.5, x: 1.5 }), { inverseAnswer: '3/2', asymptote: '1/2', domainSide: 'greater' }, { inverseAnswer: '1.5', asymptote: '0.5' }],
  [bridge({ mode: 'composition', base: 2, x: 0.5, y: 0.75 }), { inverseAfterForward: '1/2', forwardAfterInverse: '3/4' }, { inverseAfterForward: '0.5', forwardAfterInverse: '0.75' }],
];

for (const [question, exact, decimals] of CASES) {
  test(`${question.type} ${question.mode}: the exact answer and its decimal are both right, and a near miss is not`, () => {
    assert.equal(marked(question, exact), true, JSON.stringify(exact));
    assert.equal(marked(question, { ...exact, ...decimals }), true, 'the decimal is as it was');
    for (const box of Object.keys(decimals)) {
      for (const wrong of ['1/7', '√7', '-√11', '101/100', '1/', '√', '1/0', '√-5', 'x/2']) assert.equal(marked(question, { ...exact, [box]: wrong }), false, `${box}: ${wrong}`);
    }
  });
}

// The auditor's own four, and each tool's other form, authored as a teacher
// writes them. solveExponential has no root: its exponent and x come from a
// logarithm of plain numbers, which is a fraction or no root of one.
test('imported questions: the exact answers the auditor found marked wrong are right', () => {
  for (const [action, fields, others, box, exact, decimal] of [
    ['analyzeComplex', { complex: { z: { re: 1, im: -2 } } }, { conjugateRe: '1', conjugateIm: '2' }, 'magnitudeAnswer', ['sqrt(5)', '√5', '\\sqrt{5}'], '2.236'],
    ['solveExponential', { equation: { base: 4, m: 2, c: 0, rhs: 8 } }, { exponentAnswer: '1.5' }, 'xAnswer', ['3/4', '\\frac{3}{4}'], '0.75'],
    ['solveLogarithmic', { equation: { base: 2, m: 3, c: 1, result: 3 } }, { argumentAnswer: '8' }, 'xAnswer', ['7/3'], '2.333'],
    ['analyzeComplex', { complex: { z: { re: 0.75, im: 1 } } }, { conjugateRe: '3/4', conjugateIm: '-1' }, 'magnitudeAnswer', ['5/4', '\\frac{5}{4}'], '1.25'],
    ['solveLogarithmic', { equation: { base: 2, m: 3, c: 1, result: 0.5 } }, { argumentAnswer: '√2' }, 'xAnswer', ['(√2-1)/3', '\\frac{\\sqrt{2}-1}{3}'], '0.138'],
    ['exponentialLogBridge', { base: 2, exponent: 0.5 }, { logAnswer: '1/2' }, 'expAnswer', ['√2', 'sqrt(2)', '\\sqrt{2}'], '1.414'],
    ['exponentialLogBridge', { base: 2, exponent: -3 }, { logAnswer: '-3' }, 'expAnswer', ['1/8'], '0.125'],
  ]) {
    const [question] = parseAssignmentBlueprintText(JSON.stringify({
      schemaVersion: 5, assignment: { title: 'P', courseId: 'algebra2' },
      sections: [{ role: 'classwork', title: 'C', questions: [{ prompt: 'Solve.', primaryStandard: 'A2.5D', studentActions: [action], ...fields }] }],
    })).questions;
    for (const typed of [...exact, decimal]) assert.equal(marked(question, { ...others, [box]: typed }), true, `${action}: ${typed}`);
    for (const wrong of ['2/7', '√7']) assert.equal(marked(question, { ...others, [box]: wrong }), false, `${action}: ${wrong}`);
  }
});

test('an exact form is right only when it is the key', () => {
  for (const [typed, key] of [
    ['3/4', 0.75], ['6/8', 0.75], ['-3/4', -0.75], ['−3/4', -0.75], ['3/-4', -0.75], [' 7 / 3 ', 7 / 3], ['1 1/4', 1.25], ['\\frac{3}{4}', 0.75], ['-\\dfrac{3}{4}', -0.75], ['1\\frac{1}{4}', 1.25], ['-2 1/3', -7 / 3],
    ['√5', Math.sqrt(5)], ['sqrt(5)', Math.sqrt(5)], ['Sqrt(5)', Math.sqrt(5)], ['sqrt5', Math.sqrt(5)], ['√20', Math.sqrt(20)], ['2√5', Math.sqrt(20)], ['2 √5', Math.sqrt(20)],
    ['√5/2', Math.sqrt(5) / 2], ['√(5/4)', Math.sqrt(5) / 2], ['1/√5', 1 / Math.sqrt(5)], ['-√5', -Math.sqrt(5)], ['−√5', -Math.sqrt(5)], ['1 + √2', 1 + Math.SQRT2], ['(-2+√8)/2', -1 + Math.SQRT2],
  ]) assert.equal(exactEntryEquals(typed, key), true, typed);

  for (const [typed, key, why] of [
    ['333/1000', 1 / 3, 'near is not equal'], ['\\frac{2}{3}', 0.667, 'near is not equal'], ['1\\frac{5}{4}', 15 / 4, 'an improper mixed number'], ['1/3', 0.333, 'near is not equal'], ['√5', 2.24, 'near is not equal'],
    ['1 1/4', 11 / 4, 'a mixed number is not 11/4'], ['1 5/4', 15 / 4, 'nor is an improper one 15/4'], ['2 3√5', 23 * Math.sqrt(5), 'nor two numbers one'],
    ['2^3', 8, 'the question, not its answer'], ['√25', 5, 'a root that is a whole number'], ['√(9+16)', 5, 'work not done'], ['√(4+1)', Math.sqrt(5), 'work not done'], ['√(9/4)', 1.5, 'a root that is a fraction'], ['√5^3', 5 * Math.sqrt(5), 'a power'],
    ['3*4', 12, 'a product'], ['0.75', 0.75, 'a decimal is read elsewhere'], ['5', 5, 'so is a whole number'], ['1.5/2', 0.75, 'a decimal inside a fraction'],
    ['', 0, 'blank'], ['0/0', 0, 'no value'], ['3/4', Number.NaN, 'no key'], ['3/4', Infinity, 'no key'], ['3/4x', 0.75, 'a letter'], ['√5i', Math.sqrt(5), 'an i that the box does not take'],
  ]) assert.equal(exactEntryEquals(typed, key), false, `${typed}: ${why}`);
  for (const notText of [0.75, null, undefined, ['3/4'], {}]) assert.equal(exactEntryEquals(notText, 0.75), false);
});

/** The tool as a student is shown it. */
let server;
after(() => server?.close());
const shown = async (questionData) => {
  server ??= await createServer({ root: new URL('../..', import.meta.url).pathname, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true } });
  const { getToolDefinition } = await server.ssrLoadModule('/src/tools/toolRegistry.js');
  const { ToolRuntimeProvider } = await server.ssrLoadModule('/src/tools/shared/ToolRuntimeContext.jsx');
  return withBrowser(() => render(React.createElement(ToolRuntimeProvider, { submitCost: null },
    React.createElement(getToolDefinition(questionData.type).component, { questionData: { prompt: 'Solve.', ...questionData }, onAction() {}, attemptRecord: null }))));
};

test('every mode tells the student the forms, once, above its first box', async () => {
  const modes = new Set();
  for (const [question] of CASES) {
    if (modes.has(`${question.type} ${question.mode}`)) continue;
    modes.add(`${question.type} ${question.mode}`);
    const markup = await shown(question);
    const line = markup.indexOf('data-number-forms');
    assert.equal(text(markup).split('Write a decimal, a fraction or a square root.').length - 1, 1, question.mode);
    assert.ok(line > 0 && line < markup.search(/<input\b(?![^>]*type="(?:checkbox|radio|range)")/), `${question.mode}: above the first box`);
  }
  assert.equal(modes.size, 11, 'all six complex modes and all five exponential and logarithm modes');
});
