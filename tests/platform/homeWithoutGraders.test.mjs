// THE GRADERS ARE NOT IN A STUDENT'S FIRST LOAD, AND THE CODE THAT SAVES AN ANSWER IS.
//
// Home carried 34 KB of marking code for three small helpers the response checkpoint
// uses. They are now in functions/shared/ordinaryResponse.mjs, and the graders come with
// the question. The one thing the helpers asked a grader, whether a pair's key can be
// read, they ask through pairKeyReader.mjs, which answerUtils.mjs fills in as it loads.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chainTo, firstLoadGraph, repo } from './helpers/firstLoadGraph.mjs';

const home = firstLoadGraph();
const at = (file) => path.join(repo, file);

test('Home holds the code that saves an answer, and no grader', () => {
  for (const file of ['src/platform/performance/responseCheckpoint.js', 'functions/shared/ordinaryResponse.mjs', 'functions/shared/serverGrading/gradingSupport.mjs', 'functions/shared/responseCheckpointSchema.mjs']) {
    assert.ok(home.has(at(file)), `${file} left the first load: saving an answer may not wait for code`);
  }
  for (const name of ['ordinaryResponseGrading', 'answerUtils', 'answerEquivalence', 'algebraicForm', 'equivalentExpression', 'literalFormulaEquivalence', 'numericSetCredit', 'lineFormPolicy', 'improperFractionPolicy']) {
    const file = at(`functions/shared/${name}.mjs`);
    assert.ok(readFileSync(file, 'utf8'), name);
    assert.ok(!home.has(file), `${name}.mjs is on Home again: ${home.has(file) ? chainTo(home, file) : ''}`);
  }
});

/** Every module a file reaches by static imports. */
const reached = (entry) => {
  const seen = new Set([entry]);
  const queue = [entry];
  while (queue.length) {
    const file = queue.pop();
    if (!/\.m?jsx?$/.test(file)) continue;
    const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, from] of code.matchAll(/^\s*(?:import|export)\s(?:[^'";]*?from\s*)?['"](\.[^'"]+)['"]/gm)) {
      const base = path.resolve(path.dirname(file), from);
      const found = ['', '.js', '.jsx', '.mjs'].map((end) => `${base}${end}`).find((name) => /\.\w+$/.test(name) && !seen.has(name) && isFile(name));
      if (found) { seen.add(found); queue.push(found); }
    }
  }
  return seen;
};
const isFile = (name) => { try { readFileSync(name); return true; } catch { return false; } };

test('whatever asks if a question can be marked has the reader of pair keys, but for Home', () => {
  const asks = /from '[^']*\/(?:gradingSupport|ordinaryResponse)\.mjs'/;
  const files = readdirSync(at('functions/shared'), { recursive: true }).map(String)
    .filter((name) => name.endsWith('.mjs')).map((name) => at(`functions/shared/${name}`))
    .filter((file) => asks.test(readFileSync(file, 'utf8')) && !home.has(file));
  assert.ok(files.length >= 5, `only ${files.length} found`);
  for (const file of files) assert.ok(reached(file).has(at('functions/shared/answerUtils.mjs')), `${path.relative(repo, file)} asks without the reader: import answerUtils.mjs there`);
  assert.ok(reached(at('src/QuestionEngine.jsx')).has(at('functions/shared/answerUtils.mjs')), 'a question on the screen has loaded the reader');
});

const KEYS = [
  [[2, 5], true], [['2', ' -5 '], true], [['.5', 3], true], ['(2,3)', true], [['1/2', 3], true], ['(1-\\sqrt{2}, 5)', true], [['−4', 1], true],
  [[2, NaN], false], [[2, null], false], [[2], false], [[1, 2, 3], false], ['words', false], [['x', 2], false], ['', false], [undefined, false], [7, false], [{ x: 2 }, false],
];
/** What a file with no grader in it says of each key: its own process, so nothing else has loaded one. */
const beforeAnyGrader = () => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  const { serverGradingSupport } = await import('./functions/shared/ordinaryResponse.mjs');
  const { pairKeyReader } = await import('./functions/shared/pairKeyReader.mjs');
  const keys = ${JSON.stringify(KEYS.map(([key]) => (Array.isArray(key) ? key.map((entry) => (Number.isNaN(entry) ? 'NaN' : entry)) : key ?? null)))};
  console.log(JSON.stringify({ empty: pairKeyReader.read === null, said: keys.map((solution) => serverGradingSupport({ type: 'system', solution }).supported) }));
`], { cwd: repo, encoding: 'utf8' }));

test('a pair\'s key: the same answer as the graders\' reader, and never "no" before it has loaded', async () => {
  const early = beforeAnyGrader();
  assert.equal(early.empty, true, 'ordinaryResponse.mjs loaded a grader');
  KEYS.forEach(([key, readable], index) => { if (readable) assert.equal(early.said[index], true, `${JSON.stringify(key)} before the graders`); });
  // A shape no reader takes is refused at once, too.
  KEYS.forEach(([key], index) => { if (Array.isArray(key) && (key.length !== 2 || key[1] === null)) assert.equal(early.said[index], false, `${JSON.stringify(key)} before the graders`); });

  const { serverGradingSupport, systemSolutionKey } = await import('../../functions/shared/ordinaryResponseGrading.mjs');
  const { orderedPairKey } = await import('../../functions/shared/answerUtils.mjs');
  const { pairKeyReader } = await import('../../functions/shared/pairKeyReader.mjs');
  assert.equal(pairKeyReader.read, orderedPairKey);
  for (const [key, readable] of KEYS) {
    const where = JSON.stringify(key) ?? 'none';
    assert.equal(Boolean(orderedPairKey(key)), readable, where);
    for (const question of [{ type: 'system', solution: key }, { type: 'system', answer: key }]) {
      assert.equal(serverGradingSupport(question).supported, readable, where);
      assert.equal(Boolean(systemSolutionKey(question)), readable, where);
    }
    // An ordered pair's list has always counted as a key, whatever is in it.
    assert.equal(serverGradingSupport({ type: 'orderedPair', answer: key }).supported, Array.isArray(key) || readable, where);
  }
  assert.equal(serverGradingSupport({ type: 'system', answer: { x: 2, y: 5 } }).supported, true);
  assert.deepEqual(systemSolutionKey({ solution: 'words', answer: { x: 2, y: 5 } }), [2, 5]);
});

test('the grading file gives out the very same helpers, and a table is finished when they say', async () => {
  const light = await import('../../functions/shared/ordinaryResponse.mjs');
  const full = await import('../../functions/shared/ordinaryResponseGrading.mjs');
  for (const name of ['SERVER_GRADEABLE_QUESTION_TYPES', 'ORDINARY_GRADEABLE_QUESTION_TYPES', 'serverGradingSupport', 'normalizeOrdinaryResponse', 'responseIsBlank']) assert.equal(full[name], light[name], name);
  const { stageWorkIsComplete } = await import('../../functions/shared/toolMath/workflow/workflowStageWork.mjs');
  const stage = { kind: 'tableInput', xValues: [1, 2] };
  for (const [cells, done] of [[{ '0:y': '3', '1:y': '4' }, true], [{ '0:y': '3', '1:y': ' ' }, false], [{ '0:y': '3' }, false], [{ '0:y': 0, '1:y': 0 }, true], [{}, false]]) {
    assert.equal(stageWorkIsComplete(stage, cells), done, JSON.stringify(cells));
    assert.equal(full.gradeTableResponse({ table: { answers: {}, blanks: ['0:y', '1:y'] } }, cells).isComplete, done, JSON.stringify(cells));
  }
  assert.equal(full.gradeTableResponse({ table: {} }, {}).isComplete, false, 'a table with no box');
  assert.equal(stageWorkIsComplete({ kind: 'tableInput' }, {}), false);
});
