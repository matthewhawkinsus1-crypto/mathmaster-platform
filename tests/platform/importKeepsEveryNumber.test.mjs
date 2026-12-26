/*
 * IMPORT-KEEPS-EVERY-NUMBER: a line written y = a(x − h) + k reaches the
 * student as that line, or import refuses it by name. `h` used to be dropped,
 * and 2(x − 3) + 5 was drawn and marked as 2x + 5.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AUTHORING_INTENT_V5_ACTIONS } from '../../src/platform/contract/authoringIntentV5.js';
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';
import { TOOL_ACTION_DATA } from './fixtures/toolActionData.mjs';

const HOLDERS = ['function', 'f', 'g'];
const SHIFTED = { family: 'linear', a: 2, h: 3, k: 5 };
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const compile = (action, fields, before = []) => parseAssignmentBlueprintText(JSON.stringify({
  schemaVersion: 5, assignment: { title: 'Probe', courseId: 'algebra2', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  sections: [{ role: 'classwork', title: 'Classwork', questions: [{ prompt: 'Work this problem.', primaryStandard: 'A2.7E', dok: 2, difficultyBand: 2, studentActions: [...before, action], ...fields }] }],
})).questions[0];

/** Every linear function anywhere in what a student is given. */
const linesIn = (value) => {
  if (Array.isArray(value)) return value.flatMap(linesIn);
  if (!isObject(value)) return [];
  const own = ['linear', 'line'].includes(value.type || value.family) && ['a', 'm', 'h', 'k'].some((key) => key in value) ? [value] : [];
  return [...own, ...Object.values(value).flatMap(linesIn)];
};
const at = (line, x) => (line.m ?? line.a ?? 1) * (x - (line.h ?? 0)) + (line.k ?? line.b ?? 0);

const takesFunctions = AUTHORING_INTENT_V5_ACTIONS.filter((action) => HOLDERS.some((name) => isObject(TOOL_ACTION_DATA[action].question[name])));

test('the actions that take a function are found from their data, not from a list kept here', () => {
  assert.ok(takesFunctions.length >= 15, takesFunctions.join(', '));
  for (const action of ['constructGraph', 'findXIntercepts', 'findInverse', 'composeFunctions', 'writeGraphStory', 'investigateFunction', 'analyzeTransformations', 'operateOnFunctions']) assert.ok(takesFunctions.includes(action), action);
});

for (const action of takesFunctions) {
  test(`${action}: 2(x − 3) + 5 reaches the student as that line, with its family written or left out`, () => {
    const { question, with: before } = TOOL_ACTION_DATA[action];
    for (const line of [SHIFTED, { a: 2, h: 3, k: 5 }]) {
      const fields = { ...structuredClone(question) };
      for (const name of HOLDERS) if (isObject(fields[name])) fields[name] = line;
      let compiled;
      try { compiled = compile(action, fields, before); } catch (error) {
        // A tool that needs the family written may say so; it never takes another line.
        assert.equal(line.family, undefined, error.message);
        continue;
      }
      const lines = linesIn(compiled);
      if (line.family) assert.ok(lines.length, 'the line is in the question');
      for (const found of lines) assert.deepEqual([at(found, 0), at(found, 3)], [-1, 5], JSON.stringify(found));
    }
  });
}

for (const action of ['compareGraphs', 'matchGraphsToStories']) {
  test(`${action}: a line on a graph card is the line its author wrote`, () => {
    const { question } = TOOL_ACTION_DATA[action];
    for (const key of ['function', 'functionSpec']) {
      const graphs = question.graphs.map(({ function: written, functionSpec, ...card }) => ({ ...card, [key]: SHIFTED }));
      const lines = linesIn(compile(action, { ...question, graphs }).graphs);
      assert.equal(lines.length, graphs.length);
      for (const found of lines) assert.deepEqual([at(found, 0), at(found, 3)], [-1, 5], JSON.stringify(found));
    }
  });
}

const kept = (fn) => {
  const { m, b, a, h, k } = compile('constructGraph', { function: fn }).functionSpec;
  return { slope: m ?? a, intercept: b ?? k, h: h ?? 0 };
};

test('a line written any other way is what it was', () => {
  assert.deepEqual(kept({ family: 'linear', m: 2, b: 5 }), { slope: 2, intercept: 5, h: 0 });
  assert.deepEqual(kept({ family: 'linear', slope: 2, intercept: 5 }), { slope: 2, intercept: 5, h: 0 });
  assert.deepEqual(kept({ family: 'linear', a: 2, k: 5 }), { slope: 2, intercept: 5, h: 0 });
  assert.deepEqual(kept({ family: 'linear', a: 2, h: 0, k: 0, b: 5 }), { slope: 2, intercept: 5, h: 0 });
  assert.deepEqual(kept({ family: 'linear', a: 2 }), { slope: 2, intercept: 0, h: 0 });
  assert.deepEqual(kept({ family: 'linear', a: 0.1, h: 3, k: 0.3 }), { slope: 0.1, intercept: 0, h: 0 }, 'no rounding dust');
  assert.deepEqual(kept({ family: 'linear', a: 2, h: '3', k: '5' }), { slope: 2, intercept: -1, h: 0 });
});

test('numbers that do not settle one line are refused, by name', () => {
  assert.throws(() => kept({ family: 'linear', m: 2, b: 5, h: 3 }), /V5 question 1: the linear function gives `b` and also `h`, so its line is not certain\. Write it with `a`, `h` and `k`, or with `m` and `b`\./);
  assert.throws(() => kept({ family: 'linear', m: 2, b: 5, k: 7 }), /gives `b` and also `k`/);
  assert.throws(() => kept({ family: 'linear', m: 2, intercept: 5, h: 3, k: 7 }), /gives `intercept` and also `h` and `k`/);
  assert.throws(() => kept({ family: 'linear', a: '{{a}}', h: 3, k: 5 }), /gives `h`, and its intercept cannot be worked out/);
  assert.throws(() => kept({ family: 'linear', a: 2, h: 'three', k: 5 }), /cannot be worked out/);
  assert.deepEqual(kept({ family: 'linear', m: 2, b: 5, k: 5 }), { slope: 2, intercept: 5, h: 0 }, 'the same constant twice is one line');
});

test('a line stretched along x keeps its b and its h where the transformation is the question', () => {
  const { function: line } = compile('analyzeTransformations', { function: { family: 'linear', a: 2, b: 1, h: -1, k: 0 } });
  assert.deepEqual([line.a, line.b, line.h, line.k], [2, 1, -1, 0]);
});

test('a function with numbers and no family is refused in every action, never stored as a line', () => {
  const withoutFamily = ({ family, type, ...rest }) => rest;
  let judged = 0;
  for (const [action, { question, with: beside = [] }] of Object.entries(TOOL_ACTION_DATA)) {
    const changes = [
      ...['function', 'f', 'g'].filter((name) => question[name]?.family).map((name) => ({ [name]: { ...withoutFamily(question[name]), h: 3 } })),
      ...(question.graphs?.[0]?.functionSpec ? [{ graphs: question.graphs.map((graph) => ({ ...graph, functionSpec: withoutFamily(graph.functionSpec) })) }] : []),
    ];
    for (const change of changes) {
      judged += 1;
      assert.throws(() => validateAssignmentQuestions(parseAssignmentBlueprintText(JSON.stringify({
        schemaVersion: 5, assignment: { title: 'P', courseId: 'algebra2' },
        sections: [{ role: 'classwork', title: 'C', questions: [{ prompt: 'P', primaryStandard: 'A2.7E', studentActions: [...beside, action], ...question, ...change }] }],
      })).questions), /no `family`|`family` is missing|\.type` (?:is|and .* are) missing|type must be/, `${action} ${Object.keys(change)}`);
    }
  }
  assert.ok(judged >= 20, `${judged} judged`);
  assert.deepEqual(kept({ m: 2, b: 5 }), { slope: 2, intercept: 5, h: 0 }, 'm and b say a line');
  assert.deepEqual(kept({ a: 2, b: 5 }), { slope: 2, intercept: 5, h: 0 });
});

test('a blank number in a line is refused by name, not read as 0', () => {
  for (const name of ['a', 'h', 'k']) for (const blank of ['', ' ']) assert.throws(() => kept({ family: 'linear', a: 2, h: 3, k: 5, [name]: blank }), new RegExp(`\`${name}\` is blank`));
  assert.throws(() => kept({ family: 'linear', m: 2, b: ' ' }), /`b` is blank/);
});
