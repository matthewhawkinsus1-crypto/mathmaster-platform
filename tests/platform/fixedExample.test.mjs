import test from 'node:test';
import assert from 'node:assert/strict';
import { fixedExampleFor, linesOfSibling, playFixedExample } from '../../src/platform/supports/workedExample/fixedExample.js';
import { lastBeatOf } from '../../src/platform/supports/workedExample/movingPlan.js';
import { canGenerateDistinctVariants } from '../../functions/shared/questionVariability.mjs';
import { NOTES_FIXED_EXAMPLE } from '../../src/platform/supports/workedExample/fixedExampleSwitch.js';
import { key, questionsIn, readAgain, versionsOf } from './helpers/secondLineReading.mjs';

/*
 * ONE EXAMPLE FOR EVERY STUDENT THAT IS NO STUDENT'S QUESTION. What a lesson's
 * versions state is read here a second way (helpers/secondLineReading.mjs).
 */
const LESSON_FILES = new URL('../../teacher-import-jsons/', import.meta.url);
const questionsOf = (file) => questionsIn(new URL(file, LESSON_FILES));
const LESSONS = [
  'algebra1-dol5/Algebra1_DOL5_Review.json',
  'algebra1-dol5/Algebra1_DOL5_Review_Honors.json',
  ...['T2_L1_Solving_Systems_by_Graphing', 'T2_L4_Graphing_Inequalities_in_Two_Variables', 'T2_L5_Systems_of_Linear_Inequalities']
    .flatMap((name) => [`algebra1-module3/${name}.json`, `algebra1-module3/${name}_Honors.json`]),
];
globalThis.__MOVING_EXPLANATIONS__ = true;

const built = new Map();
const builtFor = (file) => {
  if (!built.has(file)) {
    const questions = questionsOf(file);
    const examples = questions.filter((question) => ['classwork', 'practice'].includes(question.activityRole))
      .map((question) => ({ question, varies: canGenerateDistinctVariants(question), example: fixedExampleFor(question, { questions }) }))
      .filter(({ example }) => example !== undefined);
    built.set(file, { questions, examples });
  }
  return built.get(file);
};

test('off as shipped: the build is told no, and no screen draws one yet', async () => {
  assert.equal(NOTES_FIXED_EXAMPLE, false);
  const { default: config } = await import('../../vite.config.js');
  assert.equal((await config({ command: 'build', mode: 'production' })).define['globalThis.__NOTES_FIXED_EXAMPLE__'], 'false');
});

test('21 of the 24 questions that only their numbers kept out have an example, and it moves', () => {
  const rows = LESSONS.flatMap((file) => builtFor(file).examples.filter(({ varies }) => varies).map((row) => ({ file, ...row })));
  assert.equal(rows.length, 24);
  const played = rows.filter(({ example }) => example);
  assert.equal(played.length, 21);
  // The three with none are in one review and its honors twin, whose questions state nearly every line on the grid.
  assert.deepEqual([...new Set(rows.filter(({ example }) => !example).map(({ file }) => file.split('/')[0]))], ['algebra1-dol5']);
  for (const { question, example } of played) assert.ok(example.steps.some((step) => lastBeatOf(step.board?.stage) > 0), question.questionId);
});

test('no line of an example, and no point it ends on, is in a version of any question of its lesson', () => {
  let checked = 0;
  let versions = 0;
  for (const file of LESSONS) {
    const { questions, examples } = builtFor(file);
    const lines = new Set();
    const points = new Set();
    for (const question of questions) for (const version of versionsOf(question, 250)) {
      versions += 1;
      const read = readAgain(version);
      read.lines.forEach((line) => lines.add(line));
      read.points.forEach((point) => points.add(point));
    }
    assert.ok(lines.size > 50, `${file}: control: the second reading finds lines (${lines.size})`);
    for (const { question, example } of examples) {
      if (!example) continue;
      checked += 1;
      for (const { a, b, c } of linesOfSibling(example.numbers)) {
        if (Math.abs(c) < 1e-9 && (!a || !b)) continue; // an axis
        assert.ok(!lines.has(key(a, b, c)), `${file} ${question.questionId}: ${example.prompt}`);
      }
      const end = /^\$\((-?\d+), (-?\d+)\)\$$/.exec(example.answer);
      if (example.numbers.system) assert.ok(end && !points.has(`${Number(end[1]).toFixed(5)} ${Number(end[2]).toFixed(5)}`), `${file} ${question.questionId}: ${example.answer}`);
    }
  }
  assert.ok(checked >= 50 && versions > 10000, `${checked} examples against ${versions} versions`);
});

const plain = { questionId: 'mine', type: 'graphing2', mode: 'slopeIntercept', prompt: 'Graph $y = 2x + 1$.', line: { m: 2, b: 1 }, activityRole: 'classwork' };

test('a question added to any section, a test above all, moves the example off it', () => {
  const alone = fixedExampleFor(plain, { questions: [plain] });
  const { m, b } = alone.numbers.line;
  for (const activityRole of ['warmup', 'classwork', 'practice', 'dol', 'quiz', 'test']) {
    const other = { questionId: 'other', type: 'multiAnswer', activityRole, prompt: `What is the slope of the line y = ${m}x + ${b}?`.replace('+ -', '- '), answerFields: [{ id: 's', label: 'Slope', answer: String(m) }] };
    const with_ = fixedExampleFor(plain, { questions: [plain, other] });
    assert.ok(with_, activityRole);
    assert.notDeepEqual(with_.numbers.line, alone.numbers.line, activityRole);
  }
  // The same, where the other question's numbers vary and only some version is that line.
  const varies = { questionId: 'other', type: 'multiAnswer', activityRole: 'dol', prompt: 'What is the slope of y = {{m|coef}}x {{b|signed}}?', answerFields: [{ id: 's', label: 'Slope', answer: '{{m}}' }], questionFamily: { scope: 'assignment' }, generator: { parameters: { m: { type: 'int', min: 1, max: 6 }, b: { type: 'int', min: -6, max: 6, exclude: [0] } } } };
  assert.ok(canGenerateDistinctVariants(varies), 'control: it varies');
  const clear = fixedExampleFor(plain, { questions: [plain, varies] }).numbers.line;
  assert.ok(!(Number.isInteger(clear.m) && clear.m >= 1 && clear.m <= 6 && Math.abs(clear.b) <= 6), JSON.stringify(clear));
});

test('an answer that is the point it would end on moves it too, with no line said', () => {
  const system = { questionId: 'mine', type: 'systemsWorkspace', mode: 'linear', interaction: 'construct', prompt: 'Graph $y = 2x + 1$ and $y = -x + 4$.', system: { m1: 2, b1: 1, m2: -1, b2: 4 }, activityRole: 'classwork' };
  const alone = fixedExampleFor(system, { questions: [system] });
  const point = alone.answer.replace(/\$/g, '');
  assert.match(point, /^\(-?\d+, -?\d+\)$/);
  const other = { questionId: 'other', type: 'multiAnswer', activityRole: 'dol', prompt: 'Where do the two paths meet?', answerFields: [{ id: 'p', label: 'Point', answer: point }] };
  const moved = fixedExampleFor(system, { questions: [system, other] });
  assert.ok(moved);
  assert.notEqual(moved.answer, alone.answer);
});

test('never for a DOL, a quiz or a test; and not its business where the plane is not the tool', () => {
  for (const role of ['dol', 'quiz', 'test', 'DOL']) {
    assert.equal(fixedExampleFor({ ...plain, activityRole: role }, { questions: [plain] }), null, role);
    assert.equal(fixedExampleFor(plain, { questions: [plain], sectionRole: role }), null, role);
  }
  assert.equal(fixedExampleFor({ questionId: 'n', type: 'numeric', prompt: 'What is 2 + 2?' }), undefined);
  assert.equal(fixedExampleFor(null), undefined);
});

test('what cannot be read is never guessed: nothing plays', () => {
  const unreadable = { questionId: 'odd', type: 'multiAnswer', activityRole: 'dol', prompt: 'Graph y = 2 % x ? ~', answerFields: [{ id: 'a', label: 'Line', answer: 'y = #x' }] };
  assert.equal(fixedExampleFor(plain, { questions: [plain, unreadable] }), null);
  const ownGenerator = { questionId: 'old', type: 'algebra', activityRole: 'practice', prompt: 'Solve.', generator: { kind: 'lineGraph' } };
  assert.ok(canGenerateDistinctVariants(ownGenerator), 'control: an older generator draws its numbers');
  assert.equal(fixedExampleFor(plain, { questions: [plain, ownGenerator] }), null);
});

test('the same for every student, and the saved numbers play the same example', () => {
  const { questions, examples } = builtFor(LESSONS[4]);
  for (const { question, example } of examples.filter((row) => row.example)) {
    assert.deepEqual(fixedExampleFor(question, { questions: [...questions] }), example);
    assert.deepEqual(playFixedExample(JSON.parse(JSON.stringify(example.numbers))), example);
  }
  assert.equal(playFixedExample({ type: 'nothing' }), null);
  assert.equal(playFixedExample(null), null);
});
