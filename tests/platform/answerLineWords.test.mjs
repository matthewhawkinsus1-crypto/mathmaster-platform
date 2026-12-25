/*
 * THE ANSWER KEY READS LIKE A KEY, AND SAYS THE SAME ANSWERS.
 *
 * Over every answer line of every question of every lesson in
 * teacher-import-jsons/: what is typed for a grader ("x^4", "-3") is set for a
 * reader, and nothing but typing and punctuation changes. That the answers are
 * right is held by answerKeyAnswersEveryQuestion.test.mjs, on the lines as the
 * graders read them.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { answerLinePieces, answerLineText, worksInDecimals } from '../../src/platform/resources/answerLineWords.js';
import { answerKeyLines } from '../../src/platform/resources/assignmentAnswerKeyLines.js';
import { isMathSegment, splitMathSegments, splitProseFractionRuns } from '../../src/components/common/mathSegments.js';
import { executableSource } from './helpers/sourceContract.mjs';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';

const printed = everyQuestionIn(fileURLToPath(new URL('../../teacher-import-jsons', import.meta.url))).flatMap(({ question, where }) => {
  const lines = answerKeyLines(question);
  const decimals = worksInDecimals({ prompt: question.prompt, scenario: question.scenario, answerLines: lines });
  return lines.map((line) => ({ line, where: `${where}: ${line}`, decimals, pieces: answerLinePieces(line, { decimals }) }));
});
const joined = (pieces) => pieces.map(({ text }) => text).join('');
// A line with its typing and punctuation taken out: what may not change.
const bare = (text) => text.replace(/\.\s*:(?=\s|$)/g, ':').replace(/[−–]/g, '-').replace(/[\s:]/g, '');

test('every answer line keeps its answer: only typing and punctuation change', () => {
  assert.ok(printed.length >= 2 * 4000, `${printed.length} lines`);
  let changedNumbers = 0;
  printed.forEach(({ line, where, pieces }) => {
    if (bare(joined(pieces)) === bare(line)) return;
    // The two rules that write a number another way: the same number, to the places asked for.
    changedNumbers += 1;
    const numbers = (text) => (bare(text).match(/-?\d+(?:\.\d+)?(?:\/\d+)?/g) || []).map((number) => number.split('/').reduce((above, below) => above / below));
    const [before, after] = [numbers(line), numbers(joined(pieces))];
    assert.equal(before.length, after.length, where);
    const near = /nearest (\w+)/.exec(line)?.[1];
    const within = near ? { tenth: 0.05, hundredth: 0.005, thousandth: 0.0005 }[near] : 1e-9;
    before.forEach((number, index) => assert.ok(Math.abs(number - after[index]) <= within, where));
  });
  assert.ok(changedNumbers > 0 && changedNumbers <= 24, `${changedNumbers} lines with a number written another way`);
});

test('nothing is left as it is typed for a grader', () => {
  let typeset = 0;
  printed.forEach(({ where, pieces }) => {
    // What the page shows as words: not mathematics, and not a fraction or a root it draws from the words.
    const words = pieces.filter(({ format }) => !format).flatMap(({ text }) => splitMathSegments(text)).filter((segment) => !isMathSegment(segment))
      .flatMap((segment) => splitProseFractionRuns(segment)).filter(({ isFraction }) => !isFraction).map(({ text }) => text).join(' ');
    assert.doesNotMatch(words, /\^|(?:root|cbrt|sqrt)\(/, where);
    assert.doesNotMatch(words, /(^|[\s(,=[{])-\d/, where);
    assert.doesNotMatch(joined(pieces), /(?<!\^)[?=….:]\s*:(\s|$)/, where);
    pieces.filter(({ format }) => format).forEach(({ text }) => {
      typeset += 1;
      assert.doesNotMatch(text, /[a-z]{4,}|(?<!\^)[?;:]$/i, `${where}: words set as mathematics`);
    });
  });
  assert.ok(typeset >= 2 * 450, `${typeset} set as mathematics`);
});

test('the cases it was made for', () => {
  assert.equal(answerLineText('Which is larger?: 3'), 'Which is larger? 3');
  assert.equal(answerLineText('Predict at x =: 10'), 'Predict at x = 10');
  assert.equal(answerLineText('The slope of the graph is $9$.: False'), 'The slope of the graph is $9$: False');
  assert.equal(answerLineText('The pool starts with ___ gallons.: 4050'), 'The pool starts with ___ gallons: 4050');
  assert.equal(answerLineText('From least to greatest:: 1, 2'), 'From least to greatest: 1, 2');
  assert.equal(answerLineText('Slope: -2/3'), 'Slope: −2/3');
  assert.equal(answerLineText('$x$-intercept: (-4, 0)'), '$x$-intercept: (−4, 0)');
  assert.equal(answerLineText('The point: $(-4, 0)$'), 'The point: $(-4, 0)$');
  assert.equal(answerLineText('Length (feet, nearest thousandth): 0.078125'), 'Length (feet, nearest thousandth): 0.078');
  assert.equal(answerLineText('T (nearest hundredth): 1.5'), 'T (nearest hundredth): 1.5');
  const table = 'Table: (0, 25), (10, 125/2), (3, 860/3)';
  assert.equal(answerLineText(table, { decimals: true }), 'Table: (0, 25), (10, 62.5), (3, 860/3)');
  assert.equal(answerLineText(table), table);
  // An exponent and an exact answer keep their fraction, whatever the question works in.
  assert.equal(answerLineText('T = a^(3/2)', { decimals: true }), 'T = a^(3/2)');
  assert.equal(answerLineText('Solution: x = 1/2', { decimals: true }), 'Solution: x = 1/2');
  assert.deepEqual(answerLinePieces('Which equals 6^4?: 1/6^(-4)').map(({ text, format }) => (format ? `<${text}>` : text)).join(''), 'Which equals <6^4>? <1/6^(−4)>');
  assert.deepEqual(answerLinePieces('Simplified: x^4.'), [{ text: 'Simplified: ' }, { text: 'x^4', format: 'ascii-math' }, { text: '.' }]);
  assert.equal(worksInDecimals({ prompt: 'Each box costs $3.75.' }), true);
  assert.equal(worksInDecimals({ prompt: 'Evaluate $49^{-1/2}$.' }), false);
});

test('the key is drawn from these pieces', () => {
  const drawing = executableSource(readFileSync(new URL('../../src/platform/resources/assignmentWorksheetPdf.js', import.meta.url), 'utf8'));
  assert.match(drawing, /answerLinePieces\(line, \{ decimals \}\)\.forEach\(\(piece\) => \{ appendPrinted\(row, piece, /);
});

test('an exponent to find stays an exponent, and its answer stands apart from it', () => {
  const math = (text) => ({ text, format: 'ascii-math' });
  assert.deepEqual(answerLinePieces('x^5 · x^3 = x^?: 8'), [math('x^5 · x^3'), { text: ' = ' }, math('x^?'), { text: ': 8' }]);
  assert.deepEqual(answerLinePieces('(x^3)^3 = x^?: 9').slice(-2), [math('x^?'), { text: ': 9' }]);
  assert.equal(answerLineText('Which is larger?: 3'), 'Which is larger? 3');
  assert.equal(answerLinePieces('Is it x^2?: yes').map(({ text }) => text).join(''), 'Is it x^2? yes');
});

test('an answer asked to a place is rounded on its digits, a 5 going up, and zero has no sign', () => {
  const to = (place, value) => answerLineText(`Value (nearest ${place}): ${value}`).split(': ')[1];
  for (const [place, value, expected] of [
    ['hundredth', '1.005', '1.01'], ['hundredth', '1.0049', '1.00'], ['hundredth', '1.004', '1.00'], ['hundredth', '1.015', '1.02'], ['hundredth', '-1.005', '−1.01'],
    ['thousandth', '1.0005', '1.001'], ['thousandth', '0.078125', '0.078'], ['thousandth', '2.6785', '2.679'],
    ['tenth', '-0.04', '0.0'], ['tenth', '-0.05', '−0.1'], ['tenth', '-0.049', '0.0'], ['tenth', '9.95', '10.0'], ['tenth', '0.96', '1.0'],
    ['whole number', '2.5', '3'], ['whole number', '-0.4', '0'], ['whole number', '99.5', '100'], ['whole pound', '149.49', '149'],
    // Already that short: left as it is.
    ['hundredth', '6.31', '6.31'], ['tenth', '7.5', '7.5'],
  ]) assert.equal(to(place, value), expected, `${value} to the nearest ${place}`);
});
