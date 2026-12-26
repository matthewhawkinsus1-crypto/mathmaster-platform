// THE SCREEN DRAWS THE STEPS A QUESTION GIVES EACH AXIS.
//
// Content review, row 43. planeStepsPerAxis.test.mjs proves the ten questions'
// steps reach a right line; this holds the Systems Workspace to passing both
// steps on. With either left out, the plane falls back to one step for both
// axes and a press on (1, 35) lands on (0, 35) again.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { pointMembership, studentBuildInequalityTask } from '../../functions/shared/toolMath/systemsWorkspace/inequalityBuilderAdapter.mjs';

const questionsIn = (lesson, asks) => {
  const walk = (node) => (Array.isArray(node) ? node.flatMap(walk)
    : !node || typeof node !== 'object' ? []
      : [...(asks(node) ? [node] : []), ...Object.values(node).flatMap(walk)]);
  return ['', '_Honors'].flatMap((suffix) => walk(JSON.parse(readFileSync(
    new URL(`../../teacher-import-jsons/algebra1-module3/${lesson}${suffix}.json`, import.meta.url), 'utf8',
  ))));
};

let server;
test.before(async () => {
  server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent', cacheDir: join(tmpdir(), 'mm-vite-plane-steps') });
});
test.after(async () => { await server?.close(); });

const screen = async (questionData) => {
  const { default: SystemsWorkspace } = await server.ssrLoadModule('/src/tools/systemsWorkspace/SystemsWorkspace.jsx');
  return renderToStaticMarkup(React.createElement(SystemsWorkspace, { questionData, onAction: () => {} }));
};
// The fine grid lines, which stand where a press can land.
const fineLines = (markup) => {
  const lines = [...markup.matchAll(/<line [^>]*data-mm-plane-part="grid-minor"[^>]*>/g)].map(([tag]) => {
    const at = (name) => Number(tag.match(new RegExp(` ${name}="([^"]+)"`))[1]);
    return { upright: at('x1') === at('x2') };
  });
  return { across: lines.filter((line) => line.upright).length, up: lines.filter((line) => !line.upright).length };
};
// The plane draws at most 90 each way; a 91st would stand on the window's own edge.
const linesFor = (low, high, step) => Math.min(90, Math.round((high - low) / step) + 1);

test('each of the ten questions is drawn with a fine line at every x step and every y step', async () => {
  const questions = questionsIn('T2_L1_Solving_Systems_by_Graphing', (node) => node.graph?.xSnapStep);
  assert.equal(questions.length, 10);
  for (const question of questions) {
    const { xMin, xMax, yMin, yMax, xSnapStep, ySnapStep } = question.graph;
    assert.deepEqual(fineLines(await screen(question)), { across: linesFor(xMin, xMax, xSnapStep), up: linesFor(yMin, yMax, ySnapStep) }, question.questionId);
  }
  // The one step beside them is not either axis's own in some of the ten, so
  // neither step can go missing unseen.
  for (const axis of ['xSnapStep', 'ySnapStep']) {
    assert.ok(questions.some((question) => question.graph[axis] !== question.snapStep), `${axis} differs from snapStep somewhere`);
  }
});

test('the keyboard help names both steps, and a step that is not a positive number is no step', async () => {
  const { default: CoordinatePlane } = await server.ssrLoadModule('/src/tools/shared/CoordinatePlane.jsx');
  const plane = (props) => renderToStaticMarkup(React.createElement(CoordinatePlane, { xMin: 0, xMax: 10, yMin: 0, yMax: 160, xTickStep: 1, yTickStep: 10, snapStep: 5, onPlot: () => {}, ...props }));
  const source = readFileSync(new URL('../../src/tools/shared/CoordinatePlane.jsx', import.meta.url), 'utf8');
  assert.ok(source.includes('crosshair{xMinorStep !== yMinorStep ? ` ${tidy(xMinorStep)} across or ${tidy(yMinorStep)} up` : xMinorStep === 1 ? \' one unit\' : ` by ${tidy(xMinorStep)}`} (Shift for five)'));
  const both = plane({ xSnapStep: 1, ySnapStep: 5 });
  assert.deepEqual(fineLines(both), { across: 11, up: 33 });
  assert.deepEqual(fineLines(plane({})), fineLines(plane({ xSnapStep: 0, ySnapStep: 'five' })));
});

test("the solution review's example of a point of the student's own is a solution, wherever one is asked for", async () => {
  const { buildSystemsWorkspaceReview } = await server.ssrLoadModule('/src/tools/shared/reviews/systemsWorkspaceReview.js');
  const questions = questionsIn('T2_L5_Systems_of_Linear_Inequalities', (node) => node.reasoning?.ownPointIsSolution);
  assert.equal(questions.length, 14);
  for (const question of questions) {
    const review = JSON.stringify(buildSystemsWorkspaceReview({ type: 'systemsWorkspace', ...question }));
    const shown = review.match(/"label":"Your own test point \(example\)","value":"\(([^,]+), ([^)]+)\)"/);
    assert.ok(shown, `${question.questionId} shows an example`);
    const point = shown.slice(1).map((value) => Number(value.replace('−', '-')));
    assert.ok(pointMembership(studentBuildInequalityTask(question).expectedConstraints, point).every(Boolean), `${question.questionId}: ${point}`);
    const marked = question.testPoint;
    assert.match(review, marked ? /It must be a solution, but not \([^)]+\) — for example/ : /It must be a solution — for example/, question.questionId);
    if (marked) assert.notDeepEqual(point, [marked.x, marked.y], `${question.questionId}: not the marked point`);
  }
});
