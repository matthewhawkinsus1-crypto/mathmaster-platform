// THE MATH ENGINE'S CHECK OF A DRAFTED KEY, AND WHAT IS TAKEN OUT OF A LESSON'S TEXT
// (functions/shared/lessonKeyChecks.mjs, lessonRedaction.mjs). Pure.
import test from 'node:test';
import assert from 'node:assert/strict';

import { checkSolveEquation, checkSolveLinearSystem, readNumber } from '../../functions/shared/lessonKeyChecks.mjs';
import { redactLessonText, REDACTION_PATTERN_NAMES } from '../../functions/shared/lessonRedaction.mjs';

test('one equation, one unknown: a right key is checked, a wrong one fails with the real solution, what cannot be judged is unchecked and says why', () => {
  const right = [['2x + 3 = 11', '4'], ['2x + 3 = 11', 'x = 4'], ['3(x-1) = 2x + 4', '7'], ['x/2 = 3/4', '3/2'], ['x/2 = 3/4', '1.5'], ['-2x = 6', '-3'], ['5 = 2x + 1', '2']];
  for (const [equation, answer] of right) assert.equal(checkSolveEquation({ equation, answer }).status, 'checked', `${equation} / ${answer}`);
  const wrong = checkSolveEquation({ equation: '2x + 3 = 11', answer: '5' });
  assert.equal(wrong.status, 'failed');
  assert.match(wrong.reason, /x = 5 does not satisfy 2x \+ 3 = 11; the solution of that equation is x = 4/);
  const unchecked = [
    [{ equation: 'x^2 = 4', answer: '2' }, /not linear/], [{ equation: '2x + 3 = 11', answer: 'four' }, /single number/], [{ equation: '2x + 3', answer: '4' }, /two sides/],
    [{ equation: 'x + y = 5', answer: '2' }, /more than one unknown/], [{ equation: '3 = 3', answer: '1' }, /no unknown/], [{ equation: '2x + 1 = 2x + 1', answer: '1' }, /every value/],
    [{ equation: '2x + 1 = 2x + 5', answer: '1' }, /no value/], [{ equation: '2x + 3 = 11', answer: '4 or 5' }, /single number/], [{ equation: 'x/0 = 1', answer: '1' }, /evaluated|not linear|more/],
  ];
  for (const [input, pattern] of unchecked) {
    const verdict = checkSolveEquation(input);
    assert.equal(verdict.status, 'unchecked', JSON.stringify(input));
    assert.match(verdict.reason, pattern, JSON.stringify(input));
  }
});

test('a linear system of two equations: the key goes back into both, the system must have exactly one solution, and every other shape is unchecked', () => {
  const system = ['x + y = 5', 'x - y = 1'];
  for (const answer of ['x = 3, y = 2', '(3, 2)', 'x=3,y=2', { x: 3, y: 2 }, { x: '3', y: '2' }]) assert.equal(checkSolveLinearSystem({ equations: system, answer }).status, 'checked', JSON.stringify(answer));
  const swapped = checkSolveLinearSystem({ equations: system, answer: { x: 2, y: 3 } });
  assert.equal(swapped.status, 'failed');
  assert.match(swapped.reason, /does not satisfy x - y = 1; the one solution of the system is x = 3, y = 2/);
  assert.equal(checkSolveLinearSystem({ equations: ['2x + y = 11', 'x - y = 1'], answer: 'x = 4, y = 3' }).status, 'checked');
  const cases = [
    [{ equations: ['x + y = 5', '2x + 2y = 10'], answer: 'x=3,y=2' }, /exactly one solution/], [{ equations: ['x + y = 5', 'x + y = 6'], answer: 'x=3,y=2' }, /exactly one solution/],
    [{ equations: ['x + y = 5'], answer: 'x=3,y=2' }, /two equations/], [{ equations: ['x + y = 5', 'x - y = 1', 'x = 3'], answer: 'x=3,y=2' }, /two equations/],
    [{ equations: ['x*y = 6', 'x + y = 5'], answer: 'x=2,y=3' }, /not linear/], [{ equations: ['x + y = 5', 'x - z = 1'], answer: 'x=3,y=2' }, /exactly two unknowns/],
    [{ equations: ['x + y = 5', 'x - y = 1'], answer: 'three' }, /value for each/], [{ equations: ['x + y', 'x - y = 1'], answer: 'x=3,y=2' }, /two sides/], [{ equations: undefined, answer: 'x=3,y=2' }, /two equations/],
  ];
  for (const [input, pattern] of cases) {
    const verdict = checkSolveLinearSystem(input);
    assert.equal(verdict.status, 'unchecked', JSON.stringify(input));
    assert.match(verdict.reason, pattern, JSON.stringify(input));
  }
});

test('a number is read only when it is one number: integers, decimals and fractions', () => {
  assert.deepEqual(['4', '-3', '1.5', '3/4', '-3/4', ' 7 ', '+2'].map(readNumber), [4, -3, 1.5, 0.75, -0.75, 7, 2]);
  for (const bad of ['', 'x', '1/0', '2 1/2', '1,5', '4 or 5', null]) assert.equal(readNumber(bad), null, String(bad));
});

test('what leaves MathMaster is cleaned by fixed patterns, counted by name and never by content; math survives', () => {
  const text = ['Name: Ada Lovelace', 'Solve 2x + 3 = 11. Call 214-555-0182 or (214) 555 0182 or ada@school.org', 'Student ID 1500101 sat 3.14159265 and 1,500,101', 'Lovelace, Ada', 'See https://x.test/a?u=1 and www.example.org/p', 'SSN 123-45-6789', 'Find x if 12 + x = 20.', 'Quiz 4 Teacher: Grace Hopper Period 3'].join('\n');
  const { text: cleaned, counts } = redactLessonText(text);
  assert.doesNotMatch(cleaned, /Hopper|Ada|Lovelace|214|school\.org|1500101|x\.test|example\.org|123-45/);
  assert.match(cleaned, /Solve 2x \+ 3 = 11\./);
  assert.match(cleaned, /Find x if 12 \+ x = 20\./);
  assert.match(cleaned, /3\.14159265/, 'a decimal is not an id');
  assert.deepEqual(Object.keys(counts).sort(), ['email', 'id', 'inlineLabel', 'label', 'link', 'listedName', 'phone', 'ssn'].sort());
  assert.ok(Object.keys(counts).every((name) => REDACTION_PATTERN_NAMES.includes(name)));
  assert.doesNotMatch(JSON.stringify(counts), /Ada|@|\d{4}/, 'counts only');
  assert.deepEqual(redactLessonText('Solve 2x + 3 = 11.').counts, {});
  assert.equal(redactLessonText(null).text, '');
});

test('an equation the model writes is untrusted text: one that names anything but arithmetic is refused as unchecked, through the hardened instance, and nothing happens', () => {
  for (const equation of ['import(1) = 2', 'evaluate("1") = 1', 'x = 2^9999999', 'a.b(x) = 1', '2x + 3 = 11; 1', 'config({}) = 1', 'createUnit("z") = 1', 'x = zeros(100000)']) {
    const verdict = checkSolveEquation({ equation, answer: '1' });
    assert.equal(verdict.status, 'unchecked', equation);
  }
  assert.equal(checkSolveLinearSystem({ equations: ['import(1) = 2', 'x + y = 1'], answer: 'x=1,y=0' }).status, 'unchecked');
});
