import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { eachVersion, lessonFacts, lineIsStated, pointIsAnswer } from '../../src/platform/supports/workedExample/lessonLines.js';
import { canGenerateDistinctVariants } from '../../functions/shared/questionVariability.mjs';
import { questionsIn, readAgain, versionsOf } from './helpers/secondLineReading.mjs';

/* WHAT A LESSON'S QUESTIONS STATE, IN EVERY VERSION (lessonLines.js), against a second reading of the same versions. */
const LESSON_FILES = new URL('../../teacher-import-jsons/', import.meta.url);
const questionsOf = (file) => questionsIn(new URL(file, LESSON_FILES));
test('every version of a question is read, not only the ones a class is dealt', () => {
  // A dealt list ends with its shortest group; the family has far more, and another assignment deals others.
  const { questions } = { questions: questionsOf('algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json') };
  const question = questions.find((entry) => entry.questionId === 'm3t2l1-pr-4');
  let count = 0;
  assert.ok(eachVersion(question, () => { count += 1; }));
  assert.equal(count, 58800);
});

test('two questions of one family with different settings are each read', () => {
  const questions = questionsOf('algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json');
  const [first, second] = ['m3t2l1-wu-1', 'm3t2l1-pr-5'].map((id) => questions.find((entry) => entry.questionId === id));
  assert.equal(first.questionFamily.id, second.questionFamily.id, 'control: one family');
  // The first with a narrower range of intercepts than the second.
  const narrow = { ...first, questionFamily: { ...first.questionFamily, constraints: { interceptRange: [-4, 4] } } };
  const [few, all] = [lessonFacts([narrow]).lines, lessonFacts([second]).lines];
  assert.ok(few.size < all.size, `control: the second has lines of its own (${few.size}, ${all.size})`);
  assert.deepEqual([...all].filter((line) => !lessonFacts([narrow, second]).lines.has(line)), []);
});

test('a blank read as a range holds every line a version has', () => {
  let templates = 0;
  let lines = 0;
  for (const folder of readdirSync(LESSON_FILES)) for (const file of readdirSync(new URL(`${folder}/`, LESSON_FILES)).filter((name) => name.endsWith('.json'))) {
    for (const question of questionsOf(`${folder}/${file}`).filter((entry) => entry.generator?.parameters && canGenerateDistinctVariants(entry))) {
      const facts = lessonFacts([question], { limit: { platform: 0, template: 0 } });
      templates += 1;
      for (const version of versionsOf(question, 25)) for (const line of readAgain(version).raw) {
        lines += 1;
        assert.ok(lineIsStated(facts, line), `${file} ${question.questionId}: ${JSON.stringify(line)} in ${version.prompt}`);
      }
    }
  }
  assert.ok(templates > 200 && lines > 1500, `${templates} templates, ${lines} lines`);
});

test('a line is the same line however it is written', () => {
  const states = (prompt, line, more = {}) => lineIsStated(lessonFacts([{ questionId: 'q', type: 'multiAnswer', prompt, ...more }]), line);
  const line = { a: 2, b: -1, c: 3 }; // y = 2x + 3
  for (const prompt of ['Graph y = 2x + 3.', 'Graph $y \\ge 2x + 3$.', 'What is the slope of −4x + 2y = 6?', 'Here f(x) = 2x + 3, a function.', 'Graph $y = \\frac{4}{2}x + 3$.', 'The cost is c = 2n + 3 dollars.', 'Is (1, 5) on 3 + 2x = y (the first line)?', '$\\begin{cases} y = 2x + 3 \\\\ y = x \\end{cases}$', 'Solve y = 2x + k.']) assert.ok(states(prompt, line), prompt);
  for (const prompt of ['Graph y = 2x − 3.', 'Graph y = 3x + 2.', 'Graph y = x^2 + 3.', 'Solve 2x + 3 = 7.', 'What is 2 + 3?', 'Write it as y = mx + b.', 'Write it as Ax + By = C.']) assert.ok(!states(prompt, line), prompt);
  assert.ok(states('Which line is it?', line, { answerFields: [{ id: 'a', label: 'Equation', answer: 'y = 2x + 3' }] }), 'an answer');
  assert.ok(states('Graph it.', line, { line: { m: 2, b: 3 } }), 'a tool\'s numbers');
  assert.ok(states('What is its slope?', line, { points: [{ x: 0, y: 3 }, { x: 1, y: 5 }, { x: 2, y: 7 }] }), 'points in a row');
  assert.ok(states('What is the slope?', line, { table: { rows: [{ x1: '0', y1: '3', x2: '0', y2: '1' }, { x1: '1', y1: '5', x2: '2', y2: '1' }] } }), 'a table of two lines');
  assert.ok(states('The solution of the system kx + 3y = 9 is (1, 2).', { a: 5, b: 3, c: -9 }) && !states('Take kx + 3y = 9.', { a: 2, b: -1, c: 4 }), 'a number not told');
  const asks = (answer) => states('The point (1, 5) is on y = kx + 3. What is the value of k?', line, { answerFields: [{ id: 'k', label: 'k', answer }] });
  assert.ok(asks('2') && !asks('4'), 'the number asked for is the answer');
  for (const prompt of ['Graph y = −x.', 'Graph $y \\le -x$.', 'Here f(x) = −x.', 'Is x + y = 0 a line?']) assert.ok(states(prompt, { a: 1, b: 1, c: 0 }), prompt);
  const point = (question) => pointIsAnswer(lessonFacts([{ questionId: 'q', type: 'multiAnswer', prompt: 'Solve.', ...question }]), [4, -1]);
  assert.ok(point({ answerFields: [{ id: 'p', label: 'Solution', answer: '(4, -1)' }] }));
  assert.ok(point({ answerFields: [{ id: 'x', label: 'x', answer: '4' }, { id: 'y', label: 'y', answer: '-1' }] }));
  assert.ok(point({ system: { m1: 1, b1: -5, m2: -1, b2: 3 } }));
  assert.ok(!point({ answerFields: [{ id: 'p', label: 'Solution', answer: '(-1, 4)' }] }));
});
