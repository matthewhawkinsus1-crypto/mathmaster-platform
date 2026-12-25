/*
 * QUESTIONS ANSWERED STEP BY STEP, ON PAPER: features of a graph, models of a
 * situation, tables, mappings, data, and one line in every form.
 *
 * On screen each step appears in its turn, with what it asks and what it gives.
 * The sheet printed the first sentence and none of the steps: "A gym charges a
 * one-time sign-up fee …", and no question. Each step is read by the screen's
 * own code, in its own words, and left empty for a pencil. Never a key.
 */
import { choiceShowsMixedMath, resolveLabelFormat } from '../../labelFormat.js';
import { choiceSeed, stableShuffleChoices, strengthenTwoChoiceSet } from '../interaction/choiceOptions.js';
import { fitDataBounds } from '../graph/graphScaleService.js';
import { workflowTableLayout } from '../../../functions/shared/toolMath/workflow/workflowStageWork.mjs';
import { readComposedQuestion } from '../../../functions/shared/toolMath/workflow/questionWorkflow.mjs';
import { choiceBankFor, EXPRESSION_MEANING_DIMENSIONS } from '../../../functions/shared/toolMath/expressionMeaning/expressionMeaningMath.mjs';
import { deriveLinearMultipleRepresentations, describeGivenRepresentation, resolveLinearMultipleRepresentationsGraphBounds } from '../../../functions/shared/toolMath/representationBridge/linearMultipleRepresentationsMath.mjs';
import { relationAnalysisFieldsOf, relationAskOf } from '../../../functions/shared/serverGrading/tools/relationMapping.mjs';
import { FUNCTION_CHOICES } from '../../../functions/shared/relationFunctionChoice.mjs';

const list = (value) => (Array.isArray(value) ? value : []);
const words = (text) => ({ text: String(text ?? '') });
const math = (text) => ({ text: `$${String(text ?? '')}$` });
const option = (text) => (choiceShowsMixedMath(String(text ?? '')) ? words(text) : { text: String(text ?? ''), format: resolveLabelFormat(text) });
const lettered = (choices) => choices.map((choice, index) => ({ label: String.fromCharCode(65 + index), ...option(choice?.label ?? choice) }));
const told = (text) => ({ label: words(text), told: true });
const asked = (text) => ({ label: words(text) });
const minus = (value) => String(value).replace(/^-/, '−');
const BLANK = words('');
const letter = (index) => `${String.fromCharCode(97 + index)}.`;

/* ---- steps (WorkflowRunner.jsx) ---- */

const steps = (question) => {
  const { workflow } = readComposedQuestion(question);
  const branches = new Set(workflow.map((stage) => stage.showWhen?.stage).filter(Boolean));
  return workflow.flatMap((stage, index) => {
    const when = stage.showWhen?.is === undefined ? '' : `If ${[].concat(stage.showWhen.is).join(' or ')}: `;
    const step = { mark: letter(index), label: words(`${when}${stage.prompt || stage.label || ''}`) };
    if (list(stage.choices).length) {
      const closed = branches.has(stage.id) || stage.kind === 'classification';
      const choices = stableShuffleChoices(closed ? stage.choices : strengthenTwoChoiceSet(stage.choices), choiceSeed(stage.id, stage.prompt, stage.label));
      return [{ ...step, choices: lettered(choices) }];
    }
    if (stage.kind === 'quantityRoles') {
      return [{ ...step, told: true }, { tiles: list(stage.quantities).map(({ label, id }) => words(label || id)) }, { ...asked('Independent (input)'), indent: true }, { ...asked('Dependent (output)'), indent: true }];
    }
    if (stage.kind === 'tableInput') {
      const { columns, inputColumn, xValues } = workflowTableLayout(stage);
      return [{ ...step, told: true, table: [columns.map(({ label, key }) => words(label || key)), ...xValues.map((x) => columns.map(({ key }) => (key === inputColumn ? words(minus(x)) : BLANK)))] }];
    }
    // These two are done on the graph itself.
    if (['graphFeatureSelect', 'functionGraph'].includes(stage.kind)) return [{ ...step, told: true }];
    return [step];
  });
};

/* ---- a table and its rate of change (LinearTableWorkbench.jsx) ---- */

const axisTitle = (letterName, label) => words(label ? `${letterName}: ${label}` : letterName);

const linearTable = (question) => {
  const rows = list(question.rows);
  if (!rows.length) return [];
  const pairs = Array.from({ length: Math.max(1, Number(question.requiredComparisons) || 1) }, () => [BLANK, BLANK, BLANK, BLANK]);
  return [
    { table: [[words('Row'), axisTitle('x', question.xAxisLabel), axisTitle('y', question.yAxisLabel)], ...rows.map((row, index) => [words(index + 1), words(minus(row.x)), words(minus(row.y))])] },
    told('Choose a different pair of rows for each line.'),
    { table: [[words('Rows used'), words('Δx'), words('Δy'), words('Δy ÷ Δx')], ...pairs], wide: true },
    { label: words('The rate of change is…'), choices: lettered(['Constant rate (linear)', 'Not a constant rate (nonlinear)']) },
    ...(question.mode === 'repairValue' ? [asked('The row that breaks the pattern'), asked('Its corrected y-value')] : []),
    ...(question.mode === 'deriveEquation' ? [asked('m'), asked('b'), asked('Equation')] : []),
  ];
};

/* ---- one line in every form (LinearMultipleRepresentationsBoard.jsx) ---- */

export const LINE_CARDS = Object.freeze({
  standardForm: 'Standard form',
  slopeIntercept: 'Slope-intercept form',
  pointSlope: 'Point-slope form',
  slope: 'Slope',
  xIntercept: 'x-intercept',
  yIntercept: 'y-intercept',
  twoPoints: 'Two points on the line',
  table: 'Table of values',
  graphIntercepts: 'Graph 1 (intercepts)',
  graphSlopeIntercept: 'Graph 2 (slope-intercept)',
  graphPointSlope: 'Graph 3 (point-slope)',
});
export const LINE_MEANINGS = Object.freeze({
  independentQuantity: 'Independent quantity (x)',
  dependentQuantity: 'Dependent quantity (y)',
  slopeMeaning: 'What the slope means',
  yInterceptMeaning: 'What the y-intercept means',
  xInterceptMeaning: 'What the x-intercept means',
  domain: 'Reasonable domain',
});
// The source of the line, which is given; the board never asks for it.
const GIVEN_CARD = { graph: '', table: 'table', twoPoints: 'twoPoints', scenario: '' };

const lineBoard = (question) => {
  if (question.mode !== 'linearMultipleRepresentations') return [];
  const facts = deriveLinearMultipleRepresentations(question);
  const given = describeGivenRepresentation(question, facts);
  const axes = { xAxisLabel: question.xAxisLabel, yAxisLabel: question.yAxisLabel };
  const shown = {
    equation: () => [{ label: math(given.latex), told: true }],
    points: () => [{ label: words(given.points.map(({ latex }) => `$${latex}$`).join(' and ')), told: true }],
    table: () => [{ table: [[axisTitle('x', axes.xAxisLabel), axisTitle('y', axes.yAxisLabel)], ...given.rows.map((row) => [math(row.xLatex), math(row.yLatex)])] }],
    graph: () => [{ graph: { ...resolveLinearMultipleRepresentationsGraphBounds(question, facts), ...axes, lockViewport: true, points: given.points, functions: given.line ? [{ type: 'line', ...given.line }] : [] }, told: true }],
  }[given.kind]?.() || [];
  const owner = question.questionId || question.id || question.prompt || '';
  const banks = question.context || {};
  const meanings = Object.entries(LINE_MEANINGS).filter(([key]) => banks[key]).map(([key, label]) => {
    const choices = list(banks.choiceBanks?.[key] || banks.choices?.[key] || banks[key].choices);
    return { label: words(label), ...(choices.length ? { choices: lettered(stableShuffleChoices(choices, choiceSeed(owner, 'lmr-meaning', key))) } : {}) };
  });
  const source = question.source?.kind;
  const cards = question.requiredCards || Object.keys(LINE_CARDS).filter((card) => card !== (GIVEN_CARD[source] ?? source));
  return [
    ...shown,
    ...cards.filter((card) => LINE_CARDS[card]).flatMap((card) => (
      card === 'table' ? [{ ...told(LINE_CARDS.table), table: [[words('x'), words('y')], ...Array.from({ length: 4 }, () => [BLANK, BLANK])] }]
        : /^graph/.test(card) ? [told(`${LINE_CARDS[card]}: draw it above.`)] : [asked(LINE_CARDS[card])])),
    ...meanings,
  ];
};

/* ---- a relation (RelationMapping.jsx) ---- */

const relation = (question) => {
  const ask = relationAskOf(question.ask);
  const pairs = list(question.pairs).map((pair) => (Array.isArray(pair) ? pair : [pair?.x, pair?.y]));
  if (!pairs.length) return [];
  return [
    ...(question.showGivenRelation === false ? [] : [told(`Given relation: ${pairs.map(([x, y]) => `(${minus(x)}, ${minus(y)})`).join(', ')}`)]),
    ...(ask.includes('mapping') ? [{ ...told('Mapping diagram: draw an arrow from each input to its output.'), mapping: pairs, names: [question.domainLabel || 'Domain (x)', question.rangeLabel || 'Range (y)'] }] : []),
    ...(ask.includes('domain') ? [asked('Domain')] : []),
    ...(ask.includes('range') ? [asked('Range')] : []),
    ...(ask.includes('isFunction') ? [{ label: words('Is this relation a function?'), choices: lettered(stableShuffleChoices(FUNCTION_CHOICES.map((choice) => ({ ...choice })), choiceSeed(question.questionId || question.prompt, 'relation-function-status'))) }] : []),
    ...relationAnalysisFieldsOf(question.answerFields).map((field) => ({
      label: option(field.label || field.id),
      ...(list(field.options).length ? { choices: lettered(stableShuffleChoices(strengthenTwoChoiceSet(field.options), choiceSeed(question.questionId || question.prompt, field.id))) } : {}),
    })),
  ];
};

/* ---- the rest ---- */

const pointMeaning = (question) => {
  if (question.responseMode === 'open') return [asked('What the point means here')];
  const choices = list(question.quantityChoices);
  return [
    ...(choices.length ? [told('Choose each quantity from these.'), { tiles: choices.map(({ label, id }) => words(label || id)) }] : []),
    ...['x', 'y'].flatMap((axis) => [
      asked(`${axis}-coordinate: its quantity`),
      { ...asked('Its value and unit'), indent: true },
    ]),
  ];
};

const DIMENSION_NAMES = { unit: 'Unit', contextMeaning: 'Contextual meaning', mathRole: 'Mathematical role' };
const expressionMeaning = (question) => [
  ...EXPRESSION_MEANING_DIMENSIONS.flatMap((dimension) => [told(`${DIMENSION_NAMES[dimension]}: choose from these.`), { tiles: choiceBankFor(question, dimension).map(words) }]),
  { table: [[words('Expression'), ...EXPRESSION_MEANING_DIMENSIONS.map((dimension) => words(DIMENSION_NAMES[dimension]))], ...list(question.expressions).map(({ expression }) => [option(expression), BLANK, BLANK, BLANK])], wide: true },
];

const dataModel = (question) => {
  const points = list(question.points).map((point) => (Array.isArray(point) ? { x: point[0], y: point[1] } : point));
  if (!points.length) return [];
  const [across, up] = ['x', 'y'].map((axis) => fitDataBounds(points.map((point) => point[axis])));
  const predict = question.predictionX;
  return [
    { table: [[axisTitle('x', question.xAxisLabel), ...points.map(({ x }) => words(minus(x)))], [axisTitle('y', question.yAxisLabel), ...points.map(({ y }) => words(minus(y)))]], sideways: true },
    { graph: { xMin: across.min, xMax: across.max, xStep: across.step, yMin: up.min, yMax: up.max, yStep: up.step, lockViewport: true, xAxisLabel: question.xAxisLabel, yAxisLabel: question.yAxisLabel, points: points.map(({ x, y }) => ({ x, y })) }, told: true },
    ...((question.mode || 'lineFit') === 'lineFit' ? [asked('Your line of fit, drawn by hand: y ='), asked('The regression line: y =')] : [asked('Your model: y =')]),
    ...(predict == null ? [] : [asked(`Predicted y when x = ${minus(predict)}`)]),
  ];
};

const SUBSCRIPTS = (row, column) => `_{${row}${column}}`;
const matrices = (question) => {
  const start = question.startFrom || {};
  const column = (values) => list(values).map((value) => (Array.isArray(value) ? value : [value]));
  const shown = [['A', list(start.A)], ['B', column(start.B)]].filter(([, rows]) => rows.length);
  const [name] = Object.keys(question.matrices || {});
  return [
    ...(shown.length ? [told('The matrix equation as it was written, $A \\cdot X = B$:'), { matrices: shown.map(([title, rows]) => ({ kind: 'matrix', matrix: { name: title, rows } })) }] : []),
    ...(question.mode === 'locate' && name ? [asked(`Dimensions of ${name}`), ...list(question.targets).map(({ row, col, description }) => ({ label: words(description || `The element $${name.toLowerCase()}${SUBSCRIPTS(row, col)}$`) }))] : []),
  ];
};

const READERS = {
  functionCharacteristics: steps,
  relationshipModel: steps,
  functionGraph: steps,
  linearTableWorkbench: linearTable,
  representationBridge: lineBoard,
  relationMapping: relation,
  contextInterpretation: pointMeaning,
  expressionMeaning,
  dataModelingLab: dataModel,
  matrixLab: matrices,
};

/**
 * `{ parts }` as assignmentWorksheetParts.js and assignmentWorksheetCards.js
 * give them, with a `table` (its first row its headings, a blank cell one to
 * fill in), a `mapping` with no arrows, and `matrices`. A line given as a
 * situation gives it as the sheet's `scenario`, above everything.
 */
export const printedModels = (question = {}) => {
  const read = READERS[question?.type || question?.toolId];
  const parts = typeof read === 'function' ? read(question) : [];
  const situation = question.source?.kind === 'scenario' && read === lineBoard ? String(question.source.prompt ?? '').trim() : '';
  return parts.length ? { parts, ...(situation ? { scenario: situation } : {}) } : {};
};
