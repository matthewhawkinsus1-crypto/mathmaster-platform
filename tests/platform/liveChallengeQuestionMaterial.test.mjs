// A LIVE CHALLENGE ROUND SHOWS THE WHOLE QUESTION.
//
// "The table lists points on a line. What is the slope?" with no table. A Standard Challenge drew a question's prompt
// and its answer boxes and nothing else: the table, graph, ordered pairs or steps the prompt refers to reached the
// room (mathPath.sanitizeStimulus) and no screen of the game read them, on the student's device, the projector or the
// teacher's console. My Math Path draws the same questions with PathQuestionStimulus. In a Solver Race the projector
// and the console said "Solve for x using the algebra workspace." and never which equation.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { SOLVER_RACE_CATALOG, generateSolverRaceQuestion } from '../../functions/shared/solverRace.mjs';
import { equationEms, plainEquationToLatex, roundEquationLatex } from '../../src/platform/liveChallenge/roundEquationLatex.js';

let vite = null;
before(async () => {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
});
after(async () => { await vite?.close(); });

const markup = async (file, exportName, props) => {
  const module = await vite.ssrLoadModule(file);
  return renderToStaticMarkup(React.createElement(module[exportName], props));
};

const TABLE_QUESTION = {
  questionInstanceId: 'q1',
  prompt: 'The table lists points on a line. What is the slope?',
  teksCode: 'A.3A',
  responseFields: [{ id: 'slope', label: 'Slope', inputProfile: 'number' }],
  stimulus: { kind: 'table', title: 'Points on the line', table: { headers: ['x', 'y'], rows: [{ cells: ['4', '91'] }, { cells: ['6', '97'] }] } },
};
const STEPS_QUESTION = { ...TABLE_QUESTION, prompt: 'Which step has the mistake?', stimulus: { kind: 'steps', steps: [{ id: 's1', label: 'Step 1', work: 'Subtract eleven' }] } };
const SOLVER_QUESTION = { questionInstanceId: 'q2', prompt: 'Solve for x using the algebra workspace.', pathToolId: 'stepAlgebra', tool: { equation: '3*x = -18', challengeFamily: 'linearEquation' } };

const room = (currentQuestion) => {
  const startsAt = Date.now() - 2000;
  return {
    roomId: 'r', title: 'Period 1', status: 'running', roundState: 'open', currentRound: 0, roundCount: 3, roundVersion: 1,
    startsAt, endsAt: startsAt + 600_000, roundStartedAt: startsAt, roundEndsAt: startsAt + 600_000, currentQuestion,
  };
};
const SCREENS = {
  student: (question) => markup('/src/components/liveChallenge/LiveChallengeFieldQuestion.jsx', 'default', { question, disabled: false, onSubmit() {} }),
  projector: (question) => markup('/src/components/liveChallenge/LiveChallengeArenaProjector.jsx', 'default', { room: room(question), joinedCount: 3, answeredCount: 0, onExit() {} }),
  console: (question) => markup('/src/components/liveChallenge/LiveChallengeTeacher.jsx', 'ChallengeLiveStatus', { room: room(question), joinedCount: 3 }),
};

for (const [screen, draw] of Object.entries(SCREENS)) {
  test(`the ${screen} shows the table and the steps a question is about`, async () => {
    const table = await draw(TABLE_QUESTION);
    assert.match(table, /The table lists points on a line/, 'the prompt');
    assert.match(table, /<table[\s\S]*91[\s\S]*97[\s\S]*<\/table>/, 'and its table');
    assert.match(await draw(STEPS_QUESTION), /<ol[\s\S]*Step 1[\s\S]*Subtract eleven[\s\S]*<\/ol>/, 'and its steps');
    assert.doesNotMatch(await draw({ ...TABLE_QUESTION, stimulus: null }), /<table|Question information/, 'and nothing for a question with none');
  });
}

test('a long equation is drawn smaller on the projector and the console, never wider than its box', async () => {
  // At 1024 to 1366 pixels wide the end of `5*(x-5)-2 = 2*(x+3)-42` was past the edge: the class read a wrong number.
  // tests/browser/teacherWorkflow/liveChallengeProjectorEquation.mjs measures every kind; this holds the rule.
  const widthRule = async (screen, equation) => {
    const html = await SCREENS[screen]({ ...SOLVER_QUESTION, tool: { ...SOLVER_QUESTION.tool, equation } });
    const drawn = html.match(/data-mm-round-equation="1" style="[^"]*container-type:inline-size[^"]*"><\w+[^>]*font-size:min\([^"]*100cqi \/ ([\d.]+)/);
    return Number(drawn?.[1]);
  };
  for (const screen of ['projector', 'console']) {
    const short = await widthRule(screen, '3*x = -18');
    const long = await widthRule(screen, '5*(x-5)-2 = 2*(x+3)-42');
    assert.ok(short > 0 && long > 1.8 * short, `${screen}: ${short} and ${long}`);
  }
  // 9 digits and letters, 5 signs, 4 brackets, and the space round them: no sign may be left out.
  assert.equal(equationEms(plainEquationToLatex('5*(x-5)-2 = 2*(x+3)-42')).toFixed(2), (0.5 + 9 * 0.6 + 5 * 1.34 + 4 * 0.42).toFixed(2));
  assert.equal(equationEms('x \\le 5').toFixed(2), (0.5 + 2 * 0.6 + 1.34).toFixed(2), 'a relation written as a command counts as a sign');
});

test('the projector stands a graph beside the words, and a table under them', async () => {
  // Under a prompt of three lines only the top of a graph fitted a 768-pixel projector.
  const graph = { ...TABLE_QUESTION, prompt: 'Read the graph.', stimulus: { kind: 'graph', graph: { xMin: -5, xMax: 5, yMin: -5, yMax: 5, ariaLabel: 'A line', lines: [{ label: 'Line', boundaryStyle: 'solid', points: [{ x: 0, y: 1 }, { x: 1, y: 3 }] }] } } };
  const region = (page) => page.match(/<div role="region" aria-label="Question"[^>]*>/)?.[0] || '';
  const beside = await SCREENS.projector(graph);
  assert.match(beside, /data-mm-round-stimulus="1"/);
  assert.match(region(beside), /grid-template-columns:repeat\(auto-fit/);
  assert.doesNotMatch(region(await SCREENS.projector(TABLE_QUESTION)), /grid-template-columns/);
});

test('the table is read after the prompt and before the answer boxes on the student screen', async () => {
  const page = await SCREENS.student(TABLE_QUESTION);
  assert.ok(page.indexOf('The table lists') < page.indexOf('<table') && page.indexOf('</table>') < page.indexOf('Slope</'), 'prompt, table, box');
});

test('a Solver Race round shows its equation on the projector and the console', async () => {
  for (const screen of ['projector', 'console']) {
    const page = await SCREENS[screen](SOLVER_QUESTION);
    assert.match(page, /data-mm-round-equation="1"/, screen);
    assert.match(page, /18/, `${screen}: its numbers`);
  }
});

// Both spellings as arithmetic, so the LaTeX is checked by what it says and not by how this repository writes it.
const toJs = (text) => {
  let js = text;
  for (let guard = 0; guard < 6; guard += 1) js = js.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
  js = js.replace(/\\cdot/g, '*').replace(/\\le(?![A-Za-z])/g, '<=').replace(/\\ge(?![A-Za-z])/g, '>=').replace(/\s+/g, '');
  js = js.replace(/\|([^|]*)\|/g, '§($1)');
  for (let guard = 0; guard < 2; guard += 1) js = js.replace(/([0-9A-Za-z)])(?=[A-Za-z(§])/g, '$1*');
  return js.replace(/§/g, 'Math.abs').replace(/([A-Za-z])\*(?=[a-z]+\()/g, '$1');
};
const VALUES = Object.freeze(Object.fromEntries([...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((letter, index) => [letter, 1.7 + index * 0.31])));
const sides = (text) => toJs(text).split(/<=|>=|=|<|>/).map((side) => {
  const js = side.replace(/Math\.abs|[A-Za-z]/g, (token) => (token === 'Math.abs' ? token : String(VALUES[token])));
  assert.match(js.replace(/Math\.abs/g, ''), /^[-+*/().0-9e]+$/, `${text} -> ${js}`);
  // eslint-disable-next-line no-new-func
  return Number(new Function(`return (${js});`)());
});
const signs = (text) => text.replace(/\\le(?![A-Za-z])/g, '<=').replace(/\\ge(?![A-Za-z])/g, '>=').match(/<=|>=|=|<|>/g);

test('every Solver Race equation is written as mathematics and says the same thing', () => {
  for (const structure of SOLVER_RACE_CATALOG) {
    for (const seed of ['a', 'b', 'c']) {
      const { equation, id } = generateSolverRaceQuestion(structure, `shown-${seed}`);
      const latex = plainEquationToLatex(equation);
      assert.doesNotMatch(latex, /\*|\//, `${id}: ${latex}`);
      assert.deepEqual(signs(latex), signs(equation), `${id}: ${latex}`);
      const [stored, shown] = [sides(equation), sides(latex)];
      assert.equal(shown.length, stored.length, id);
      stored.forEach((value, index) => assert.ok(Math.abs(value - shown[index]) < 1e-9, `${id}: ${equation} shown as ${latex}`));
    }
  }
});

test('a prompt that already writes its equation gets no second copy, and other questions none', () => {
  assert.equal(roundEquationLatex(SOLVER_QUESTION), '3x = -18');
  assert.equal(roundEquationLatex({ ...SOLVER_QUESTION, prompt: 'Solve $3x = -18$.' }), '');
  assert.equal(roundEquationLatex({ ...SOLVER_QUESTION, tool: { equationLatex: '\\frac{x}{3} = 5' } }), '\\frac{x}{3} = 5');
  assert.equal(roundEquationLatex(TABLE_QUESTION), '');
  assert.equal(roundEquationLatex(null), '');
});
