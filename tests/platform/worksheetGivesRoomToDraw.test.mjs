/*
 * WHERE THE SCREEN GIVES A PLANE OR A NUMBER LINE, SO DOES THE PAPER.
 *
 * Over every question of every lesson in teacher-import-jsons/: a question
 * whose screen has the student draw prints somewhere to draw, a graph the
 * screen shows is printed, and neither says anything about the answer.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildAssignmentWorksheetModel, printableQuestionFromResolved, PRINT_OUTPUT_MODES } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { printedWorkspaces } from '../../src/platform/resources/assignmentWorksheetWorkspaces.js';
import { renderWorksheetVisual } from '../../src/platform/resources/assignmentWorksheetVisuals.js';
import { evaluateTransformedFunction, resolveTransformationsQuestion, studentTransformationSpec, transformedSourcePoints } from '../../functions/shared/toolMath/transformations/transformationsMath.mjs';
import { graphWorkspaceModelFor } from '../../functions/shared/toolMath/graphWorkspace/graphWorkspaceModel.mjs';
import { resolveSystemsWorkspaceMode } from '../../functions/shared/toolMath/systemsWorkspace/systemsWorkspaceMode.mjs';
import { choiceSeed, stableShuffleChoices } from '../../src/platform/interaction/choiceOptions.js';
import { everyQuestionIn } from './helpers/builtInWorksheetQuestions.mjs';

const everyQuestion = everyQuestionIn(...['../../teacher-import-jsons', '../fixtures/lessons'].map((folder) => fileURLToPath(new URL(folder, import.meta.url))));
const ofKind = (type) => everyQuestion.filter(({ question }) => question.type === type);
const sheetOf = (question, options = {}) => printableQuestionFromResolved(question, { workspacesOf: printedWorkspaces, ...options });
const pairOf = (point) => (Array.isArray(point) ? point.map(Number) : [Number(point.x), Number(point.y)]);
const last = (question) => sheetOf(question).visuals.at(-1);

// What the drawing code puts on the page, without a browser: the nodes it makes, as plain records.
const withDocument = (draw) => {
  const node = (tag) => ({ tag, style: {}, dataset: {}, attributes: {}, children: [], textContent: '', setAttribute(name, value) { this.attributes[name] = value; }, appendChild(child) { this.children.push(child); return child; } });
  const before = globalThis.document;
  globalThis.document = { createElement: node, createElementNS: (_, tag) => node(tag) };
  try { return draw(); } finally { globalThis.document = before; }
};
const nodesOf = (visual) => withDocument(() => {
  const all = [];
  const walk = (node) => { all.push(node); node.children.forEach(walk); };
  walk(renderWorksheetVisual(visual));
  return all;
});
const textsOf = (visual) => nodesOf(visual).map((node) => String(node.textContent)).filter(Boolean);

const isGraphed = ({ studentBuild }) => Boolean(studentBuild) && ['rewrite', 'boundary', 'lineStyle', 'shading'].every((step) => studentBuild[step] === false);

test('every question the student graphs has a plane or a line to draw on', () => {
  const planes = ofKind('systemsWorkspace').filter(({ question }) => ['linear', 'inequalities'].includes(resolveSystemsWorkspaceMode(question)));
  assert.ok(planes.length >= 2 * 105, `${planes.length} systems to graph`);
  // Two lessons give one system already graphed, with no step of the graph left to the student: the next test's.
  assert.equal(planes.filter(({ question }) => isGraphed(question)).length, 2 * 2);
  planes.filter(({ question }) => !isGraphed(question)).forEach(({ question, where }) => {
    const visual = last(question);
    assert.equal(visual?.kind, 'blankGraph', where);
    for (const edge of ['xMin', 'xMax', 'yMin', 'yMax']) assert.equal(visual.bounds[edge], question.graph[edge], `${where}: the author's window`);
  });
  const lines = ofKind('stepAlgebra').filter(({ question }) => sheetOf(question).visuals.some((visual) => visual.kind === 'numberLine'));
  const asked = ofKind('stepAlgebra').filter(({ question }) => /graph (its|the) solution/i.test(question.prompt));
  assert.ok(asked.length >= 2 * 42, `${asked.length} solutions to graph`);
  assert.deepEqual(lines.map(({ where }) => where), asked.map(({ where }) => where), 'a line where the solution is to be graphed, and nowhere else');
  ofKind('sequenceExplorer').filter(({ question }) => /\bplot\b/i.test(question.prompt)).forEach(({ question, where }) => assert.equal(last(question)?.kind, 'blankGraph', where));
  ofKind('representationBridge').filter(({ question }) => /graph it/i.test(question.prompt)).forEach(({ question, where }) => assert.equal(last(question)?.kind, 'blankGraph', where));
});

test('a system the screen has already graphed is graphed on the sheet: its lines, both shaded sides and the marked point', () => {
  const given = ofKind('systemsWorkspace').filter(({ question }) => isGraphed(question));
  given.forEach(({ question, where }) => {
    const visual = last(question);
    assert.equal(visual?.kind, 'graph', where);
    for (const edge of ['xMin', 'xMax', 'yMin', 'yMax']) assert.equal(visual.graph[edge], question.graph[edge], `${where}: the author's window`);
    assert.ok(visual.graph.lockViewport && !visual.graph.xAxisLabel, `${where}: as wide as written, its letters once`);
    // The key is read here only to check the graph; the sheet reads the inequalities the question states.
    question.expectedConstraints.forEach(({ A, B, C, relation }, index) => {
      const line = visual.graph.functions[index];
      assert.ok(Math.abs(line.m + A / B) < 1e-9 && Math.abs(line.b + C / B) < 1e-9, where);
      assert.equal(line.dashed, !relation.includes('='), where);
      assert.deepEqual(visual.graph.shading[index], { inequalities: [{ A, B, C, relation }] }, where);
    });
    assert.deepEqual(visual.graph.points, [question.testPoint], where);
    const nodes = nodesOf(visual);
    assert.equal(nodes.filter((each) => each.attributes?.['data-shaded-region'] !== undefined).length, 2, where);
  });
  const { question } = given[0];
  const drawn = (changes) => last({ ...question, ...changes });
  // Any step left to the student, or an inequality that cannot be read, and the plane is theirs to draw on.
  assert.equal(drawn({ studentBuild: { ...question.studentBuild, shading: true } }).kind, 'blankGraph');
  assert.equal(drawn({ sourceConstraints: ['x + y <= 45', 'y >= x^2'] }).kind, 'blankGraph');
  assert.equal(drawn({ sourceConstraints: undefined }).kind, 'blankGraph');
  assert.deepEqual(drawn({ sourceConstraints: ['y < x + 1', 'y > -x'] }).graph.functions.map(({ dashed }) => dashed), [true, true], 'a strict boundary is dashed');
  const upright = drawn({ sourceConstraints: ['x < 3', '2y ≥ 4 - x'] }).graph;
  assert.deepEqual([upright.verticalLines, upright.functions], [[{ x: 3, dashed: true }], [{ type: 'line', m: -0.5, b: 2, dashed: false }]]);
});

test('a plane or line the screen fits to the answer is left for the student to number', () => {
  const unnumbered = everyQuestion.map(({ question, where }) => ({ question, where, visual: printedWorkspaces(question).at(-1) })).filter(({ visual }) => visual?.unnumbered);
  assert.ok(unnumbered.length >= 2 * 55, `${unnumbered.length} without numbers`);
  const kinds = new Map();
  unnumbered.forEach(({ question, visual, where }) => {
    kinds.set(JSON.stringify(visual), visual);
    assert.ok(!question.graph && !question.graphBounds, `${where}: its author wrote a window`);
  });
  // The same few drawings for all of them, so none can depend on its question's answer.
  assert.ok(kinds.size <= 3, `${kinds.size} drawings`);
  for (const visual of kinds.values()) {
    const texts = textsOf(visual);
    assert.ok(texts.some((text) => /yourself/.test(text)));
    assert.deepEqual(texts.filter((text) => /\d/.test(text)), []);
  }
});

test('a transformation question prints the graph its screen shows', () => {
  const asked = ofKind('transformationsLab');
  assert.ok(asked.length >= 2 * 55, `${asked.length} questions`);
  const matched = { true: 0, false: 0 };
  asked.forEach(({ question, where }) => {
    const { graph } = last(question);
    const { family, targetSpec, investigationSpec, sourcePoints, parentPoint, graphBounds, startingValues } = resolveTransformationsQuestion(question);
    for (const edge of ['xMin', 'xMax', 'yMin', 'yMax']) assert.equal(graph[edge], graphBounds[edge], where);
    const drawn = (curve, spec) => curve.points.forEach(([x, y]) => assert.ok(Object.is(y, evaluateTransformedFunction(spec, x)), where));
    if (question.mode === 'plotTransform') {
      // The given points only: the images are the student's to plot.
      assert.deepEqual(graph.points.map(({ x, y }) => [x, y]), sourcePoints.map((point) => (Array.isArray(point) ? point.map(Number) : [Number(point.x), Number(point.y)])), where);
      assert.deepEqual(graph.points.map(({ label }) => label), sourcePoints.map((_, index) => `S${index + 1}`), where);
      assert.equal(graph.curves, undefined, where);
    } else if (question.mode === 'pointMap') {
      assert.equal(graph.curves.length, question.showTransformedGraph === false ? 1 : 2, `${where}: the transformed graph only where the screen shows it`);
      assert.deepEqual([graph.points[0].x, graph.points[0].y], parentPoint.map(Number), where);
    } else if (question.mode === 'match') {
      // The student's own graph where the lab starts it. The new graph is drawn, dashed, only where the words speak of it.
      drawn(graph.curves[0], studentTransformationSpec({ family, base: targetSpec.base }, startingValues));
      assert.equal(graph.curves[0].dashed, false, where);
      const shown = /dashed|target/i.test(question.prompt);
      assert.equal(graph.curves.length, shown ? 2 : 1, `${where}: ${question.prompt}`);
      if (shown) { assert.equal(graph.curves[1].dashed, true, where); drawn(graph.curves[1], targetSpec); }
      matched[shown] += 1;
    } else drawn(graph.curves[0], investigationSpec);
  });
  // "Below is the graph of y = |x|. Translate it to make the graph of y = |x + 2| − 4." shows y = |x| alone.
  assert.ok(matched.true >= 2 * 4 && matched.false >= 2 * 3, JSON.stringify(matched));
});

test('a student sheet draws no graph the student is asked to make', () => {
  // By the question's own answer, whatever its mode: no image to plot, and no new graph it does not already show or speak of.
  ofKind('transformationsLab').forEach(({ question, where }) => {
    const { visuals } = sheetOf(question);
    const { sourcePoints, investigationSpec, targetSpec } = resolveTransformationsQuestion(question);
    const curves = visuals.flatMap(({ graph }) => graph?.curves ?? []);
    const draws = (spec) => curves.some(({ points }) => points.every(([x, y]) => { const at = evaluateTransformedFunction(spec, x); return Object.is(y, at) || Math.abs(y - at) < 1e-9; }));
    if (question.mode === 'plotTransform') {
      const points = visuals.flatMap(({ graph }) => graph?.points ?? []).map(({ x, y }) => `${x},${y}`);
      const given = new Set(sourcePoints.map((point) => pairOf(point).join()));
      transformedSourcePoints(sourcePoints, investigationSpec).map((point) => pairOf(point).join()).filter((point) => !given.has(point)).forEach((point) => assert.ok(!points.includes(point), `${where}: ${point}`));
      assert.ok(!draws(investigationSpec), where);
    }
    if ((question.mode || 'match') === 'match' && !/dashed|target/i.test(question.prompt)) assert.ok(!draws(targetSpec), `${where}: ${question.prompt}`);
    if (question.mode === 'pointMap' && question.showTransformedGraph === false) assert.ok(!draws(investigationSpec), where);
  });
});

test('the drawing: point names, a dashed target, and the axes\' own letters', () => {
  const plot = ofKind('transformationsLab').find(({ question }) => question.mode === 'plotTransform').question;
  const names = textsOf(last(plot));
  plot.sourcePoints.forEach((_, index) => assert.ok(names.includes(`S${index + 1}`)));
  assert.equal(nodesOf(last(plot)).filter((node) => node.tag === 'rect' && node.attributes.width === '8').length, plot.sourcePoints.length, 'a square each');
  const match = ofKind('transformationsLab').find(({ question }) => question.mode === 'match').question;
  assert.equal(nodesOf(last(match)).filter((node) => node.tag === 'path' && node.attributes['stroke-dasharray']).length, 1);
  const system = { type: 'systemsWorkspace', mode: 'linear', variables: ['s', 'a'], graph: { xMin: 0, xMax: 700, yMin: 0, yMax: 500 } };
  const letters = textsOf(last(system));
  assert.ok(letters.includes('s') && letters.includes('a') && !letters.includes('x'));
  assert.deepEqual(letters.filter((text) => /\./.test(text)), [], 'whole numbers along the axes');
});

test('the teacher copy keeps the room to draw, the answer key leaves it out and keeps the graphs a question shows', () => {
  const question = { type: 'systemsWorkspace', mode: 'linear', prompt: 'Graph the system.', graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 } };
  const graph = ofKind('transformationsLab').find((entry) => entry.question.mode === 'identify').question;
  const kinds = (asked, options) => sheetOf(asked, options).visuals.map((visual) => visual.kind);
  assert.deepEqual(kinds(question, { includeAnswers: true, includeSolutions: true }), ['blankGraph']);
  assert.deepEqual(kinds(question, { includeAnswers: true }), []);
  assert.deepEqual(kinds(graph, { includeAnswers: true }), ['graph']);
});

test('both exports go through it, and a window written in graphBounds is the one printed', async () => {
  const ask = { type: 'graphing2', mode: 'standardForm', prompt: 'Graph 5s + 10a = 3000.', graphBounds: { xMin: 0, xMax: 700, yMin: 0, yMax: 400 } };
  const system = { type: 'systemsWorkspace', mode: 'linear', prompt: 'Graph the system.', graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10 } };
  const model = await buildAssignmentWorksheetModel({ entries: [ask, system].map((question) => ({ question })), outputMode: PRINT_OUTPUT_MODES.STUDENT });
  const [plane, room] = model.sections[0].questions.map((question) => question.visuals[0]);
  assert.equal(plane.bounds.xMax, 700);
  assert.equal(room.givesRoom, true);
});

test('a printed graph says what the screen\'s does: its ends, its lines\' names and its axes\' names', () => {
  const seen = { closed: 0, open: 0, arrow: 0, named: 0, titled: 0 };
  const withArrows = new Set();
  everyQuestion.forEach(({ question, where }) => {
    sheetOf(question).visuals.filter((visual) => visual.kind === 'graph').forEach((visual) => {
      const { graph } = visual;
      const functions = graph.functions || [];
      const nodes = nodesOf(visual);
      const texts = nodes.map((node) => String(node.textContent)).filter(Boolean);
      const ends = nodes.map((node) => node.attributes['data-curve-end']).filter(Boolean);
      const expected = functions.flatMap(({ domain }) => (domain ? ['min', 'max'].filter((side) => Number.isFinite(Number(domain[side] ?? Number.NaN)))
        .map((side) => (domain[`${side}Closed`] === false || domain[`${side}Inclusive`] === false ? 'open' : 'closed')) : []));
      const read = question.type === 'graphAnalysis' ? graphWorkspaceModelFor(question, { analysisMode: true }) : null;
      if (read) {
        // The graph to read is the screen's own: its window, its curve, and each of its ends.
        assert.deepEqual(ends, read.endpointRequirements.map(({ marker }) => marker), `${where}: its ends`);
        for (const edge of ['xMin', 'xMax', 'yMin', 'yMax']) assert.equal(graph[edge], read.viewWindow[edge], where);
        assert.equal(nodes.filter((node) => node.tag === 'path').length, read.visiblePaths.length, where);
      } else {
        assert.deepEqual(ends.filter((end) => end !== 'arrow'), expected, `${where}: its dots`);
        // A line with no end of its own goes on both ways, and says so at both.
        if (functions.length && functions.every(({ type, domain, restrictedDomain }) => ['line', 'linear'].includes(type) && !domain && !restrictedDomain)) assert.equal(ends.filter((end) => end === 'arrow').length, 2 * functions.length + 2 * (graph.verticalLines?.length ?? 0), `${where}: its arrowheads`);
      }
      nodes.filter((node) => ['open', 'closed'].includes(node.attributes['data-curve-end'])).forEach(({ attributes }) => assert.equal(attributes.fill === '#fff', attributes['data-curve-end'] === 'open', where));
      ends.forEach((end) => { seen[end] += 1; });
      if (ends.includes('arrow')) withArrows.add(where);
      functions.filter(({ label }) => label).forEach(({ label }) => { assert.ok(texts.includes(label), `${where}: ${label}`); seen.named += 1; });
      (graph.points || []).filter((point) => point.label).forEach(({ label }) => assert.ok(texts.includes(String(label)), `${where}: ${label}`));
      for (const axis of ['x', 'y']) {
        const [name, unit] = [graph[`${axis}AxisLabel`], graph[`${axis}AxisUnit`]];
        if (!name) continue;
        assert.ok(texts.some((text) => text.includes(name) && (!unit || text.includes(`(${unit})`))), `${where}: ${name}`);
        seen.titled += 1;
      }
    });
  });
  assert.ok(seen.closed >= 98 && seen.open >= 14 && seen.named >= 24 && seen.titled >= 112, JSON.stringify(seen));
  assert.ok(withArrows.size >= 2 * 41, `${withArrows.size} graphs that go on past their window`);
});

test('an arrowhead stands where a curve leaves the window, turned the way it goes', () => {
  const ends = (graph) => nodesOf({ kind: 'graph', graph: { xMin: -10, xMax: 10, yMin: -10, yMax: 10, lockViewport: true, ...graph } })
    .filter((node) => node.attributes['data-curve-end'] === 'arrow').map(({ attributes }) => attributes.transform.match(/-?[\d.]+/g).map(Number));
  const [[leftX, leftY, left], [rightX, rightY, right]] = ends({ functions: [{ type: 'line', m: 1, b: 0 }] });
  assert.ok(leftX < rightX && leftY > rightY, 'down on the left, up on the right');
  assert.ok(left > 90 && left < 180 && right < 0 && right > -90, `${left} and ${right}`);
  // One that leaves by the top is marked there, not at the side it never reaches.
  const [, [, top, up]] = ends({ functions: [{ type: 'quadratic', a: 1, h: 0, k: 0 }] });
  assert.ok(top < rightY + 1 && up < -60, `${top}, ${up}`);
  // A curve with both its ends has none.
  assert.deepEqual(ends({ functions: [{ type: 'line', m: 1, b: 0, domain: { min: -2, max: 3 } }] }), []);
});

test('the line an exponential never meets is drawn, and not named', () => {
  const graph = { xMin: -4, xMax: 6, yMin: -2, yMax: 10, lockViewport: true, functions: [{ type: 'exponential', a: 1, base: 2, h: 0, k: 0 }] };
  const drawn = (more) => nodesOf({ kind: 'graph', graph: { ...graph, ...more } }).filter((node) => node.attributes['data-asymptote']);
  assert.deepEqual(drawn().map(({ attributes }) => attributes['data-asymptote']), ['horizontal']);
  assert.ok(!textsOf({ kind: 'graph', graph }).some((text) => /y\s*=/.test(text)));
  assert.equal(drawn({ showAsymptotes: false }).length, 0);
});

test('what a question has the student name or number on an axis is not printed for them', () => {
  const graph = { xMin: 0, xMax: 10, yMin: 0, yMax: 10, functions: [{ type: 'line', m: 1, b: 0 }], xAxisLabel: 'Hours', yAxisLabel: 'Miles' };
  const texts = (axisDisplay) => textsOf({ kind: 'graph', graph: { ...graph, axisDisplay } });
  assert.ok(texts(undefined).some((text) => /Hours/.test(text)) && texts(undefined).includes('5'));
  assert.ok(!texts({ showAxisTitles: false }).some((text) => /Hours|Miles/.test(text)));
  assert.deepEqual(texts({ showXTickLabels: false, showYTickLabels: false }).filter((text) => /\d/.test(text)), []);
});

test('graphs to choose from stand in the screen\'s order, by the screen\'s names', () => {
  // The screen's own lines (MultiAnswerGrader.jsx).
  const screen = readFileSync(new URL('../../src/MultiAnswerGrader.jsx', import.meta.url), 'utf8');
  assert.match(screen, /graphsInOrder = question\.candidateGraphsInOrder === true/);
  assert.match(screen, /choiceSeed\(question\.questionId \|\| question\.prompt, 'candidate-graphs'\)/);
  assert.ok(screen.includes('{candidate?.label || `Graph ${candidate?.id || String.fromCharCode(65 + index)}`}'));
  const graphOf = (m) => ({ xMin: -5, xMax: 5, yMin: -5, yMax: 5, functions: [{ type: 'line', m, b: 0 }] });
  const slopes = (visual) => visual.graphs.map(({ graph }) => graph.functions[0].m);
  let moved = 0;
  for (let question = 0; question < 12; question += 1) {
    const candidateGraphs = [1, 2, 3, 4].map((m) => ({ graph: graphOf(m) }));
    const asked = { type: 'multiAnswer', questionId: `made-up-${question}`, prompt: 'Which graph is it?', answerFields: [{ id: 'a', label: 'Graph', answer: 'B' }], candidateGraphs };
    const visuals = sheetOf(asked).visuals.filter(({ kind }) => kind === 'graphChoices');
    assert.equal(visuals.length, 1);
    const onScreen = stableShuffleChoices(candidateGraphs, choiceSeed(asked.questionId, 'candidate-graphs')).map(({ graph }) => graph.functions[0].m);
    assert.deepEqual(slopes(visuals[0]), onScreen);
    assert.deepEqual(visuals[0].graphs.map(({ label }) => label), ['Graph A', 'Graph B', 'Graph C', 'Graph D']);
    if (String(onScreen) !== '1,2,3,4') moved += 1;
    // Graphs the words name in order stay as they are written.
    assert.deepEqual(slopes(sheetOf({ ...asked, candidateGraphsInOrder: true }).visuals.find(({ kind }) => kind === 'graphChoices')), [1, 2, 3, 4]);
    assert.deepEqual(sheetOf({ ...asked, candidateGraphs: candidateGraphs.map((each, index) => ({ ...each, id: `${index + 1}` })) }).visuals.at(-1).graphs.map(({ label }) => label).sort(), ['Graph 1', 'Graph 2', 'Graph 3', 'Graph 4']);
  }
  assert.ok(moved > 6, `${moved} moved`);
});
