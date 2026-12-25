/*
 * CARDS TO SORT, TILES, DROP-DOWNS AND TABLES TO FILL IN, ON PAPER.
 *
 * On screen the student moves these. The sheet printed only the words above
 * them: "Sort each graph into the function family it belongs to", and no graph
 * and no family. Each is read by the screen's own code, in the screen's order,
 * and left empty for a pencil. Never a key.
 */
import { choiceShowsMixedMath, resolveLabelFormat } from '../../labelFormat.js';
import { evaluateStaticGraphFunction } from '../../graphSpecUtils.js';
import { choiceSeed, stableShuffleChoices, strengthenTwoChoiceSet } from '../interaction/choiceOptions.js';
import { figureEquationLines, figureLabel, figureNoun, matchCategories, matchItems } from '../workflow/figureMatch.js';
import { withShuffledSortCards } from '../workflow/sortCardOrder.js';
import { evaluateModelAt } from '../workflow/modelExpression.js';
import { workflowEndpointMarkers } from '../workflow/workflowGraphVisuals.js';
import { previewLayers } from '../../tools/openSortBoard/sortCardGraph.js';
import { openSortSettings, sortCardTable } from '../../../functions/shared/toolMath/openSortBoard/openSortMath.mjs';
import { countWord, readResponseFormatsQuestion, responseFormatsDisplayOrder } from '../../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';
import { previewGivenEvaluators } from '../../../functions/shared/toolMath/workflow/choicePreview.mjs';

const words = (text) => ({ text: String(text ?? '') });
const math = (text) => ({ text: String(text ?? ''), format: resolveLabelFormat(text) });
const option = (text) => (choiceShowsMixedMath(String(text ?? '')) ? words(text) : math(text));
const lettered = (texts, print = option) => texts.map((text, index) => ({ label: String.fromCharCode(65 + index), ...print(text) }));
const bound = (value, fallback) => (Number.isFinite(Number(value ?? Number.NaN)) ? Number(value) : fallback);

const SAMPLES = 240;
const windowOf = (graph, half) => ({ xMin: bound(graph?.xMin, -half), xMax: bound(graph?.xMax, half), yMin: bound(graph?.yMin, -half), yMax: bound(graph?.yMax, half), lockViewport: true });
const curve = (evaluate, { xMin, xMax }, dashed = false) => ({
  dashed,
  points: Array.from({ length: SAMPLES + 1 }, (_, index) => xMin + ((xMax - xMin) * index) / SAMPLES).map((x) => [x, evaluate(x)]),
});

// Where a curve goes on past its window, by the screen's own rule for these graphs. (Its sort cards mark no ends.)
const endsOf = (evaluate, viewWindow) => ({ ends: workflowEndpointMarkers({ evaluate, viewWindow }).map(({ x, y, marker, vector }) => ({ point: [x, y], marker, vector })) });

/* ---- sort boards ---- */

const sortCard = (item) => {
  const table = sortCardTable(item.table);
  const given = item.graph || item.graphBounds;
  const view = windowOf(given, 6);
  const layers = !table && item.graphSpec ? previewLayers(item.graphSpec, view) : null;
  const graph = layers
    // A circle in unequal units is an ellipse, so its card takes equal ones, as on screen.
    ? { ...view, ...(item.graphSpec.type === 'circle' ? { equalUnits: true, lockViewport: false } : {}), curves: [...layers.functions.map((evaluate) => curve(evaluate, view)), ...(layers.polylines || [])], verticalLines: layers.verticalLines.map((x) => ({ x })) }
    : !table && Array.isArray(item.points) ? { ...view, points: item.points } : null;
  return { name: option(item.label || item.id), ...(item.text ? { text: option(item.text) } : {}), ...(table ? { table } : {}), ...(graph ? { graph } : {}) };
};

const openSort = (question) => {
  const items = Array.isArray(question.items) ? question.items : [];
  if (!items.length) return [];
  const { controlled, categories, minGroups, maxGroups, requireRationale } = openSortSettings(question);
  // The screen can add a group. Paper has as many as the question's own words list, else the fewest it takes, and says more may be used.
  const listed = Math.max(minGroups, (question.categories || []).length);
  const reason = requireRationale ? [{ label: words('Reason'), indent: true }] : [];
  const groups = controlled
    ? categories.flatMap(({ label }) => [{ label: words(label) }, ...reason])
    : Array.from({ length: listed }, (_, index) => index + 1).flatMap((number) => [{ label: words(`Group ${number}, its name`) }, { label: words('Its cards'), indent: true }, ...reason]);
  const more = !controlled && listed === minGroups && maxGroups > minGroups ? [{ label: words('Use more groups if you need them.'), told: true }] : [];
  return [{ cards: items.map(sortCard) }, ...groups, ...more];
};

/* ---- figures to match ---- */

const figureGraph = (graph) => {
  const view = windowOf(graph, 10);
  // Equal units may widen the window to the sheet's shape, so its lines run on past the author's edges.
  const reach = graph.equalUnits === true ? { xMin: view.xMin - (view.xMax - view.xMin), xMax: view.xMax + (view.xMax - view.xMin) } : view;
  const model = String(graph.model ?? '').trim();
  const points = Array.isArray(graph.points) ? graph.points : [];
  const { m, b } = graph.referenceLine || {};
  const reference = Number.isFinite(Number(m ?? Number.NaN)) && Number.isFinite(Number(b ?? Number.NaN));
  const pairs = points.map((point) => (Array.isArray(point) ? point : [point.x, point.y]).map(Number));
  return {
    ...view,
    ...(graph.equalUnits === true ? { equalUnits: true, lockViewport: false } : {}),
    ...(model ? endsOf((x) => evaluateModelAt(model, x) ?? Number.NaN, view) : {}),
    curves: [
      ...(model ? [curve((x) => evaluateModelAt(model, x) ?? Number.NaN, reach)] : []),
      ...(!model && pairs.length > 1 && graph.connect !== false ? [{ points: pairs }] : []),
      ...(reference ? [curve((x) => Number(m) * x + Number(b), reach, true)] : []),
    ],
    points,
  };
};

// A figure is named by its place, so the order is the screen's: the answer key names them by it too.
const figureMatch = (question) => {
  const stage = (withShuffledSortCards(question).workflow || []).find(({ kind }) => kind === 'figureMatch') || {};
  const items = matchItems(stage);
  if (!items.length) return [];
  const noun = figureNoun(stage);
  const line = items.map(({ graph }) => graph?.referenceLine).find(Boolean);
  const categories = matchCategories(stage);
  return [
    ...(line ? [{ label: words(`The dashed line on each graph is the reference line${line.label ? `, ${line.label}` : ''}.`), told: true }] : []),
    { cards: items.map((item, index) => ({
      name: words(figureLabel(index, noun)),
      ...(item.graph ? { graph: figureGraph(item.graph) } : {}),
      ...(item.math ? { math: figureEquationLines(item.math).map(math) } : {}),
      ...(item.text ? { text: option(item.text) } : {}),
    })) },
    ...categories.map(({ label }) => ({ label: words(label) })),
  ];
};

/* ---- one choice, about a graph ---- */

const graphChoice = (question) => {
  const [stage = {}] = question.workflow || [];
  const authored = Array.isArray(stage.choices) ? stage.choices : [];
  const choices = stableShuffleChoices(stage.kind === 'classification' ? authored : strengthenTwoChoiceSet(authored), choiceSeed(stage.id, stage.prompt, stage.label));
  if (!choices.length) return [];
  const given = stage.previewOnGraph?.graph || stage.previewOnGraph;
  const view = windowOf(given, 10);
  const evaluators = given ? previewGivenEvaluators({ graph: given, evaluateModel: evaluateModelAt, evaluateSpec: evaluateStaticGraphFunction }) : [];
  const graph = given && { ...view, points: given.points || [], curves: evaluators.map((evaluate) => curve(evaluate, view)), ...(evaluators.length ? endsOf(evaluators[0], view) : {}) };
  return [{ ...(graph ? { graph } : {}), choices: lettered(choices.map((choice) => choice?.label ?? choice)) }];
};

/* ---- response formats ---- */

const inOrder = (list, ids = []) => ids.map((id) => list.find((entry) => entry.id === id));

const responseFormats = (question) => {
  const model = readResponseFormatsQuestion(question, { allowKeyless: true });
  // As the screen says it (ResponseFormats.jsx).
  if (model.errors.length) return [{ label: words('This question could not be read. Tell your teacher.'), told: true }];
  const order = responseFormatsDisplayOrder(model, String(question.questionInstanceId || question.questionId || question.id || question.prompt || ''));
  if (model.mode === 'multiselect') return [{ label: words(`Select ${countWord(model.selectCount)} answers.`), choices: lettered(inOrder(model.options, order.options).map(({ label }) => label), words), several: true }];
  if (model.mode === 'matchTable') return [{ grid: { header: words(model.rowHeader), columns: model.columns.map(({ label }) => words(label)), rows: model.rows.map(({ label }) => words(label)) } }];
  if (model.mode === 'tileBoxes') {
    return [
      { label: words(`Write one of these answers in each box. ${model.reuse ? 'Each answer may be used more than once.' : 'Not all answers will be used.'}`), told: true },
      { tiles: inOrder(model.tiles, order.tiles).map(({ label }) => words(label)) },
      ...model.lines.map((sentence) => ({ sentence })),
    ];
  }
  const numbers = new Map(model.dropdowns.map(({ id }, index) => [id, index + 1]));
  const several = numbers.size > 1;
  return [
    ...model.lines.map((segments) => ({ sentence: segments.map((segment) => (several && segment.kind === 'blank' ? { ...segment, number: numbers.get(segment.id) } : segment)) })),
    ...model.dropdowns.map(({ id, options }) => ({ label: words(several ? `Blank ${numbers.get(id)}` : 'Choose one.'), choices: lettered(inOrder(options, order.dropdowns[id]).map(({ label }) => label), words) })),
  ];
};

const READERS = { openSortBoard: openSort, figureMatch, graphChoicePreview: graphChoice, responseFormats };

/**
 * `{ parts }` as assignmentWorksheetParts.js gives them, with these as well:
 * `cards` to sort, `tiles` to choose from, a `sentence` with boxes, a `grid`
 * to mark, a `graph` a choice is about. `told` says it asks for nothing.
 */
export const printedCards = (question = {}) => {
  const read = READERS[question?.type || question?.toolId];
  const parts = typeof read === 'function' ? read(question) : [];
  return parts.length ? { parts } : {};
};
