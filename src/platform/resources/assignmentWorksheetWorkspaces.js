/*
 * WHERE THE STUDENT DRAWS, ON PAPER.
 *
 * "Graph the system", "then graph its solution", "plot the image of each
 * labeled point": the screen gives a plane or a number line for these, and the
 * sheet printed none, nor the graph a transformation question shows. Each is
 * read from the question by the screen's own rules.
 *
 * A window its author wrote is printed with its numbers. Any other plane or
 * line is left for the student to number, because the screen fits those to the
 * answer: the line for "x > 80" would be drawn around 80.
 */
import { inequalitySolutionRepresentationStages } from '../../../functions/shared/toolMath/algebra-relations/inequalityRepresentationPolicy.mjs';
import { parseLinearEquation, toNumber } from '../../../functions/shared/toolMath/matrixLab/matrixMath.mjs';
import { resolveSystemsWorkspaceMode } from '../../../functions/shared/toolMath/systemsWorkspace/systemsWorkspaceMode.mjs';
import { studentBuildInequalityEnabled, studentBuildInequalityTask } from '../../../functions/shared/toolMath/systemsWorkspace/inequalityBuilderAdapter.mjs';
import { evaluateParentFunction, evaluateTransformedFunction, resolveTransformationsQuestion, studentTransformationSpec } from '../../../functions/shared/toolMath/transformations/transformationsMath.mjs';
import { graphWorkspaceModelFor } from '../../../functions/shared/toolMath/graphWorkspace/graphWorkspaceModel.mjs';
import { readComposedQuestion } from '../../../functions/shared/toolMath/workflow/questionWorkflow.mjs';
import { readShadingBoundary } from '../graph/halfPlaneShading.js';
import { choiceSeed, stableShuffleChoices } from '../interaction/choiceOptions.js';
import { picturesNotPrinted } from './worksheetLongContent.js';
import { systemAxisNames } from '../../tools/systemsWorkspace/systemAxisNames.js';

const NUMBER_THE_AXES = 'Number the axes yourself.';
const UNNUMBERED = { xMin: -10, xMax: 10, yMin: -10, yMax: 10, xStep: 1, yStep: 1, lockViewport: true };
const SAMPLES = 240;

const isWindow = (window) => Boolean(window) && ['x', 'y'].every((axis) => {
  const [min, max] = [Number(window[`${axis}Min`] ?? Number.NaN), Number(window[`${axis}Max`] ?? Number.NaN)];
  return Number.isFinite(min) && Number.isFinite(max) && min < max;
});

const blankPlane = (authored, axisNames) => (isWindow(authored)
  ? { kind: 'blankGraph', label: 'Graphing workspace', givesRoom: true, bounds: { ...authored, lockViewport: true }, axisNames }
  : { kind: 'blankGraph', label: 'Graphing workspace', givesRoom: true, note: NUMBER_THE_AXES, unnumbered: true, bounds: UNNUMBERED, axisNames });

// "6.9x + 10.4y >= 400" as Ax + By + C >= 0. Null for anything else.
const statedInequality = (text) => {
  const [, left, relation, right] = /^([^<>=≤≥]+)(<=|>=|[<>≤≥])([^<>=≤≥]+)$/.exec(String(text ?? '')) || [];
  const line = relation && parseLinearEquation(`${left}=${right}`, ['x', 'y']);
  return line ? { A: toNumber(line.row[0]), B: toNumber(line.row[1]), C: -toNumber(line.constant), relation: { '≤': '<=', '≥': '>=' }[relation] ?? relation } : null;
};

// A system of inequalities its screen has already graphed, with no step of the graph left to the student: each boundary,
// each shaded side and the marked point, as on screen. Null where the student builds any of it, or a piece cannot be drawn.
const graphedSystem = (question) => {
  if (resolveSystemsWorkspaceMode(question) !== 'inequalities' || !studentBuildInequalityEnabled(question)) return null;
  const { hasBuildSteps, modeling, teacherTestPoint } = studentBuildInequalityTask(question);
  // From the inequalities the question states, never from its key.
  const stated = hasBuildSteps || modeling || !isWindow(question.graph) ? [] : (question.sourceConstraints || []).map(statedInequality);
  const boundaries = stated.map((inequality) => inequality && readShadingBoundary(inequality));
  if (!boundaries.length || boundaries.some((boundary) => !boundary)) return null;
  return {
    kind: 'graph', label: 'Graph', axisNames: systemAxisNames(question),
    graph: {
      ...question.graph, lockViewport: true,
      functions: boundaries.filter(({ vertical }) => !vertical).map(({ m, b, strict }) => ({ type: 'line', m, b, dashed: strict })),
      verticalLines: boundaries.filter(({ vertical }) => vertical).map(({ x: at, strict }) => ({ x: at, dashed: strict })),
      shading: stated.map((inequality) => ({ inequalities: [inequality] })),
      points: teacherTestPoint ? [teacherTestPoint] : [],
    },
  };
};

const systemPlane = (question) => (['linear', 'inequalities', 'linearQuadratic'].includes(resolveSystemsWorkspaceMode(question))
  ? [graphedSystem(question) ?? blankPlane(question.graph, systemAxisNames(question))]
  : []);

const INEQUALITY = /[<>≤≥]|\\(?:l|g)(?:e|eq|t)(?![a-zA-Z])/;
/** Is the solution of this inequality to be graphed? The key answers it where the sheet gives a line to draw on. */
export const graphsItsSolution = (question) => {
  const relation = [question.inequalityText, question.equation, question.equationLatex, question.expression].find((text) => String(text ?? '').trim()) ?? question.prompt;
  return INEQUALITY.test(String(relation ?? '')) && inequalitySolutionRepresentationStages(question).includes('graph');
};
const solutionLine = (question) => (graphsItsSolution(question)
  ? [{ kind: 'numberLine', givesRoom: true, unnumbered: true, note: 'Number the line yourself.', intervals: [], showAnswer: false }]
  : []);

const curve = (evaluate, { xMin, xMax }, dashed = false) => ({
  dashed,
  points: Array.from({ length: SAMPLES + 1 }, (_, index) => xMin + ((xMax - xMin) * index) / SAMPLES).map((x) => [x, evaluate(x)]),
});
const pointOf = (point) => (Array.isArray(point) ? [Number(point[0]), Number(point[1])] : [Number(point?.x), Number(point?.y)]);

const NAMES_THE_TARGET = /\b(?:dashed|target)\b/i;

// The graphs TransformationsLab.jsx draws before the student has done anything.
const transformationGraph = (question) => {
  const { family, targetSpec, investigationSpec, parentPoint, sourcePoints, graphBounds, startingValues } = resolveTransformationsQuestion(question);
  const transformed = (spec, dashed) => curve((x) => evaluateTransformedFunction(spec, x), graphBounds, dashed);
  const shown = (graph, note) => [{ kind: 'graph', label: 'Graph', ...(note ? { note } : {}), graph: { ...graphBounds, lockViewport: true, ...graph } }];
  const mode = question.mode || 'match';
  if (mode === 'match') {
    // The graph the student moves, where the lab starts it.
    const start = transformed(studentTransformationSpec({ family, base: targetSpec.base }, startingValues));
    // Told the new graph only by its equation, the student is to draw it: it is not drawn for them.
    return NAMES_THE_TARGET.test(String(question.prompt ?? ''))
      ? shown({ curves: [start, transformed(targetSpec, true)] }, 'The solid graph is where you start. The dashed graph is the target.')
      : shown({ curves: [start] }, 'This is the graph you start from. Draw the new graph on the same axes.');
  }
  if (mode === 'plotTransform') {
    const points = sourcePoints.map(pointOf);
    if (!points.length) return [];
    return shown({
      segments: points.slice(1).map((point, index) => ({ from: points[index], to: point })),
      points: points.map(([x, y], index) => ({ x, y, label: `S${index + 1}`, square: true })),
    }, `Plot the image of each point: S1 → P1${points.length > 1 ? ', S2 → P2, and so on' : ''}.`);
  }
  if (mode === 'pointMap') {
    const [x, y] = pointOf(parentPoint);
    const both = question.showTransformedGraph !== false;
    return shown({
      curves: [curve((at) => evaluateParentFunction(family, at, investigationSpec.base), graphBounds), ...(both ? [transformed(investigationSpec, true)] : [])],
      points: [{ x, y, label: 'parent' }],
    }, both ? 'The solid graph is the parent function. The dashed graph is the transformed one.' : 'The graph is the parent function.');
  }
  return shown({ curves: [transformed(investigationSpec)] });
};

// The graph a graph-reading question gives, from the model its screen and its grader read: the window, the curve and how it ends.
const graphToRead = (question) => {
  const { pointOnly, viewWindow, visiblePaths, endpointRequirements } = graphWorkspaceModelFor(question, { analysisMode: true });
  if (pointOnly || !visiblePaths.length) return [];
  return [{ kind: 'graph', label: 'Graph', given: true, graph: { ...question.graph, ...viewWindow, functions: [], lockViewport: true, curves: visiblePaths.map((points) => ({ points })), ends: endpointRequirements } }];
};

// Graphs to choose among, in the order and by the names MultiAnswerGrader.jsx gives them: "Graph A" on paper is the screen's.
const graphsToChooseFrom = (question) => {
  const written = Array.isArray(question.candidateGraphs) ? question.candidateGraphs : [];
  const order = question.candidateGraphsInOrder === true ? written : stableShuffleChoices(written, choiceSeed(question.questionId || question.prompt, 'candidate-graphs'));
  const graphs = order.map((candidate, index) => ({ label: String(candidate?.label || `Graph ${candidate?.id || String.fromCharCode(65 + index)}`), graph: candidate?.graph })).filter(({ graph }) => graph && typeof graph === 'object');
  return graphs.length ? [{ kind: 'graphChoices', graphs, given: true }] : [];
};

const PLACES = {
  multiAnswer: graphsToChooseFrom,
  graphAnalysis: graphToRead,
  systemsWorkspace: systemPlane,
  stepAlgebra: solutionLine,
  transformationsLab: transformationGraph,
  sequenceExplorer: (question) => ((question.studentActions || []).includes('plotSequence') ? [blankPlane(null, { x: 'n', y: '' })] : []),
  inverseCompositionLab: (question) => (question.mode === 'inverse' ? [blankPlane(question.graph)] : []),
  representationBridge: (question) => (question.mode === 'linearMultipleRepresentations' && (!question.requiredCards || question.requiredCards.some((card) => /^graph/.test(card))) ? [blankPlane(question.graphBounds)] : []),
  relationshipModel: (question) => (readComposedQuestion(question).workflow.some(({ kind }) => kind === 'functionGraph') ? [blankPlane(question.graph)] : []),
};

/** The planes, lines and graphs a question's screen gives, as the sheet's visuals; `[]` for a kind the sheet already draws. */
export const printedWorkspaces = (question = {}) => {
  const place = PLACES[question?.type || question?.toolId];
  const pictures = picturesNotPrinted(question);
  return [...(pictures.length ? [{ kind: 'picture', lines: pictures }] : []), ...(typeof place === 'function' ? place(question) : [])];
};
