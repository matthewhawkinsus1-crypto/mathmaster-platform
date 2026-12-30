import { QUESTION_TYPE_CATALOG, getTypeEntry } from './questionTypeCatalog.js';
import { inequalityMatchesIntervals } from '../../tools/intervalNumberLine/intervalMath.js';
import { readComposedQuestion, validateGrading, validateWorkflow } from '../workflow/questionWorkflow.js';
import { auditStaticGraphViewport } from '../../graphSpecUtils.js';
import { validateQuestionInteractionContracts } from '../interaction/interactionContract.js';
import { validateQuestionGradingContracts } from '../grading/gradingContract.js';
import { instructionalIntegrityProblems } from './instructionalIntegrity.js';
import { choiceShowsMixedMath, labelHasDelimitedMath, resolveLabelFormat } from '../../labelFormat.js';
import {
  familyResolutionMessage,
  isFamilyBackedQuestion,
  resolveFamilyPreviewInstance,
} from '../../../functions/shared/questionFamilyInstance.mjs';
import { inequalitySolutionRepresentationStages } from '../../../functions/shared/toolMath/algebra-relations/inequalityRepresentationPolicy.mjs';
import { relationSourceFromQuestion, usesRelationWorkspace } from '../../../functions/shared/serverGrading/stepAlgebraRouting.mjs';
import { radicalAuthoringProblem } from './radicalEquationIntent.js';
import { fractionPowerProblem, fractionPowerWarning } from './fractionPowerEquations.js';
import { relationGivenProductProblem } from './relationGivenProducts.js';
import { specialCaseConclusion, specialCaseOnBalanceWorkspace } from './specialCaseEquations.js';

// Recognising a type name is not validation. `{ type: 'graphAnalysis', prompt:
// 'A graph falls from left to right until x = 2' }` used to pass because
// "graphAnalysis" is spelled correctly, and the student then saw a question
// about a graph that was never drawn. These checks ask the harder question:
// could the renderer actually show this?

const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const nonEmptyArray = (value) => Array.isArray(value) && value.length > 0;
const get = (question, path) => path.split('.').reduce((node, key) => (node == null ? undefined : node[key]), question);
const has = (value) => value !== undefined && value !== null && value !== '';

// An algebraic term the operator list below cannot see. That list has no minus,
// because a hyphenated word ("x-intercept", "e-mail") must stay a word, so an
// expression whose only operator is a minus — "2x-5", "x-3", "-x" — or a bare
// coefficient — "4x" — read as a one-word category and drew a warning telling
// the author to make a simplified expression a multiple-choice field. A minus
// between a number, a lone variable or a bracket, or a number written against
// a lone variable, is mathematics.
const ALGEBRAIC_TERM = /(?:^|[\d)]|(?<![A-Za-z])[A-Za-z])\s*[-−]\s*(?:[\d(]|[A-Za-z](?![A-Za-z]))|\d\s*[A-Za-z](?![A-Za-z])/;
// A coefficient written against several variables — a monomial such as the
// GCF 6xy or 3ab — is mathematics too, not a word; an ordinal ("3rd") is not.
const MONOMIAL = /^[-−]?\d+(?!(?:st|nd|rd|th)$)[A-Za-z]{2,4}$/;

const looksLikeFiniteCategoryField = (field) => {
  if (!isObject(field) || field.type === 'choice' || field.type === 'text' || field.inputMode === 'text') return false;
  // A field that names the form of its polynomial (answerForm
  // 'simplifiedPolynomial') is mathematics, even when its key is a lone
  // letter: 5a²b ÷ 5ab is a.
  if (field.answerForm) return false;
  const accepted = nonEmptyArray(field.acceptedAnswers)
    ? field.acceptedAnswers
    : has(field.answer)
      ? [field.answer]
      : [];
  if (!accepted.length || accepted.length > 6) return false;
  return accepted.every((value) => {
    const text = String(value ?? '').trim();
    // Absolute value bars are mathematics too: |t| is not the word "t".
    if (!text || /[=<>≤≥≠+*/^()[\]{}\\∞π√∪∩|]/.test(text) || ALGEBRAIC_TERM.test(text) || MONOMIAL.test(text)) return false;
    const words = text.match(/[A-Za-z]+/g) || [];
    return words.length >= 1 && words.length <= 3;
  });
};

// Phrases that promise the student something to look at. If the prompt makes
// the promise and the question carries no such structure, the item is broken no
// matter how well-formed its JSON is.
// A `table` on a question is only visible to the student if that type's
// renderer draws one. `TableGrader` builds a fillable table, and the graders
// that share `QuestionVisual` show a read-only one; every other type ignores
// the field entirely, so promising a table there is the same broken question as
// promising a graph with no graph.
export const TYPES_THAT_RENDER_A_TABLE = new Set([
  'table', 'algebra', 'fraction', 'literal', 'system', 'orderedPair', 'multiAnswer',
  'numberLine', 'graphing',
]);

const composedHasStage = (composed, kinds = []) => Boolean(
  composed?.composed
  && Array.isArray(composed.workflow)
  && composed.workflow.some((stage) => kinds.includes(stage.kind)),
);

/*
 * A stage that DISPLAYS a table, as opposed to one that asks for it back.
 *
 * `tableInput` is a table the student fills in; a stage stimulus is a table
 * they read. Both put one on screen, and the prompt-promises-a-visual rule is
 * about what is on screen — a question that says "the table shows a function"
 * is honest either way.
 */
const composedShowsTable = (composed) => Boolean(
  composed?.composed
  && Array.isArray(composed.workflow)
  && composed.workflow.some((stage) => nonEmptyArray(stage?.stimulus?.table?.rows)),
);

const transformationsLabHasGraph = (question = {}) => {
  if (String(question.toolId || question.type) !== 'transformationsLab') return false;
  const mode = String(question.mode || 'match');
  if (mode === 'plotTransform') return nonEmptyArray(question.sourcePoints);
  if (['match', 'identify', 'pointMap', 'describe', 'anchor'].includes(mode)) {
    return isObject(question.function) || isObject(question.target);
  }
  return false;
};

const dataModelingLabHasGraph = (question = {}) => (
  String(question.toolId || question.type) === 'dataModelingLab'
  && nonEmptyArray(question.points)
);

const normalizedActionToken = (value) => String(value ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '');

const regressionCalculatorHasGraph = (question = {}) => {
  const type = String(question.toolId || question.type);
  const actions = Array.isArray(question.studentActions)
    ? question.studentActions.map(normalizedActionToken)
    : [];
  const hasRegressionIntent = type === 'regressionCalculator'
    || actions.some((action) => ['calculatecorrelation', 'correlationcalculator', 'runlinearregression'].includes(action));
  return hasRegressionIntent
    && String(question.sourceMode || '').toLowerCase() === 'scatterplot'
    && nonEmptyArray(question.sourceData);
};

// relationMapping owns an interactive coordinate plane when its authored ask
// includes "plot". In that mode the supplied pairs are the target points the
// student must construct, so a prompt that says "scatterplot" or "coordinate
// plane" is truthful even though there is intentionally no pre-drawn graph.
const relationMappingHasGraph = (question = {}) => (
  String(question.toolId || question.type) === 'relationMapping'
  && nonEmptyArray(question.pairs)
  && Array.isArray(question.ask)
  && question.ask.includes('plot')
);

// Some renderers own graphs inside nested cards rather than on question.graph.
// Count only structures the runtime actually draws so Preflight does not force
// redundant top-level graphs into otherwise valid interactive questions.
const candidateGraphsHaveGraph = (question = {}) => (
  Array.isArray(question.candidateGraphs)
  && question.candidateGraphs.some((candidate) => isObject(candidate?.graph))
);

// linearTableWorkbench renders its authored rows as the student-visible
// table directly (not nested under a `table.rows` field), so a prompt
// referring to "the table below" is truthful even without that nesting.
const linearTableWorkbenchHasTable = (question = {}) => (
  String(question.toolId || question.type) === 'linearTableWorkbench'
  && nonEmptyArray(question.rows)
);

// representationBridge always renders its authored source table as the
// student-visible table AND always includes a graph stage derived from that
// same table, so a prompt referring to "the table below" or "the graph
// shown" is truthful for any valid bridge question.
const representationBridgeHasTable = (question = {}) => {
  if (String(question.toolId || question.type) !== 'representationBridge') return false;
  if (question.mode === 'linearMultipleRepresentations') return true;
  return question.source?.kind === 'table' && nonEmptyArray(question.source?.rows);
};

const representationBridgeHasGraph = (question = {}) => {
  if (String(question.toolId || question.type) !== 'representationBridge') return false;
  if (question.mode === 'linearMultipleRepresentations') return true;
  return representationBridgeHasTable(question);
};

const openSortBoardHasGraph = (question = {}) => (
  String(question.toolId || question.type) === 'openSortBoard'
  && Array.isArray(question.items)
  && question.items.some((item) => isObject(item?.graphSpec) || nonEmptyArray(item?.points))
);

// graphing2 always renders an interactive construction coordinate plane —
// the student builds the line themselves, so a prompt that says "the graph
// shown/below" is truthful even without a redundant static `graph` object.
// Per mode, require the field(s) that mode actually needs to draw anything;
// slopeIntercept (and any unrecognized mode) falls back to a demo line when
// `question.line` is missing, so the workspace still draws either way.
const graphing2HasGraph = (question = {}) => {
  if (String(question.toolId || question.type) !== 'graphing2') return false;
  const mode = String(question.mode || 'slopeIntercept');
  if (mode === 'throughPoints') return nonEmptyArray(question.givenPoints);
  if (mode === 'pointSlope') return Array.isArray(question.point) && question.point.length === 2 && has(question.slope);
  if (mode === 'factoredLinear') return isObject(question.factored);
  if (mode === 'standardForm') return isObject(question.standard);
  if (mode === 'verticalHorizontal') return has(question.orientation) && has(question.value);
  return true;
};

const composedStages = (composed) => (composed?.composed && Array.isArray(composed.workflow) ? composed.workflow : []);

const composedDrawsFigureGraphs = (composed) => composedStages(composed).some((stage) => (
  stage?.kind === 'figureMatch'
  && Array.isArray(stage.items)
  && stage.items.some((item) => isObject(item?.graph))
));

const composedPreviewsChoicesOnGraph = (composed) => composedStages(composed).some((stage) => (
  isObject(stage?.previewOnGraph)
));

const VISUAL_PROMISES = [
  {
    id: 'graph',
    // This guard is about a prompt promising an EXISTING visual, not merely
    // mentioning graphing as the student's task. "Create a scatterplot" and
    // "graph the data" are valid construction prompts with no pre-drawn graph.
    // Require demonstrative/display language before blocking on a missing graph.
    pattern: /\b(the|this|each|following)\s+(?:scatter\s*plot|graph)\b|\b(?:scatter\s*plot|graph)\s+(below|above|shown)\b|\bshown\s+(below|above)\b|\bpictured\b|\bthe\s+coordinate\s+plane\b/i,
    label: 'a graph',
    satisfied: (question, composed) => isObject(question.graph) || isObject(question.visual)
      || has(get(question, 'functionSpec.type')) || nonEmptyArray(question.graphs)
      || nonEmptyArray(get(question, 'graph.functions'))
      // FunctionInvestigation2 renders its coordinate plane directly from
      // question.function rather than functionSpec. Count that as a real graph
      // so prompts such as "use the graph" do not trip a false missing-visual
      // compiler defect.
      || (String(question.type) === 'functionInvestigation2' && has(get(question, 'function.type')))
      // DataModelingLab renders its point data as the student-visible
      // scatterplot; it does not need a redundant graph or functionSpec.
      || dataModelingLabHasGraph(question)
      || regressionCalculatorHasGraph(question)
      || relationMappingHasGraph(question)
      || candidateGraphsHaveGraph(question)
      || openSortBoardHasGraph(question)
      || transformationsLabHasGraph(question)
      || graphing2HasGraph(question)
      || composedHasStage(composed, ['functionGraph', 'coordinatePlot', 'graphFeatureSelect'])
      // A matching step draws one plane per figure, and a choice step with
      // `previewOnGraph` draws one the options are plotted on. Both put a graph
      // in front of the student, so a prompt that says "the graph shown" is
      // telling the truth.
      || composedDrawsFigureGraphs(composed)
      || composedPreviewsChoicesOnGraph(composed)
      || representationBridgeHasGraph(question),
    remedy: 'Add a `graph` object or a `functionSpec` so the graph is actually drawn, or reword the prompt so it does not refer to one.',
  },
  {
    id: 'table',
    pattern: /\b(the|this|each|following)\s+table\b|\btable\s+(below|above|shown)\b/i,
    label: 'a table',
    satisfied: (question, composed) => (
      isObject(question.table) && nonEmptyArray(question.table.rows)
      && TYPES_THAT_RENDER_A_TABLE.has(String(question.toolId || question.type))
    ) || linearTableWorkbenchHasTable(question) || representationBridgeHasTable(question) || composedHasStage(composed, ['tableInput']) || composedShowsTable(composed),
    remedy: `Add a \`table\` object with \`columns\` and \`rows\`, and use a type that displays one (${[...TYPES_THAT_RENDER_A_TABLE].join(', ')}), or reword the prompt.`,
  },
  {
    id: 'numberLine',
    pattern: /\b(the|this|each|following)\s+number\s*line\b|\bnumber\s*line\s+(below|above|shown)\b/i,
    label: 'a number line',
    satisfied: (question, composed) => nonEmptyArray(question.intervals) || nonEmptyArray(question.choices)
      || String(question.type) === 'numberLine' || String(question.type) === 'intervalNumberLine'
      || composedHasStage(composed, ['numberLine', 'intervalInput'])
      || stepAlgebraGraphsInequality(question),
    remedy: 'Use `intervalNumberLine` with an `intervals` array, or `numberLine` with `choices`.',
  },
  {
    id: 'diagram',
    pattern: /\b(the|this|each|following)\s+(mapping\s+)?diagram\b|\bdiagram\s+(below|above|shown)\b/i,
    label: 'a diagram',
    satisfied: (question, composed) => nonEmptyArray(question.pairs) || isObject(question.graph)
      || isObject(question.labDefinition) || String(question.type) === 'relationMapping'
      || composedHasStage(composed, ['mappingDiagram']),
    remedy: 'Use `relationMapping` with a `pairs` array, or supply the diagram the prompt refers to.',
  },
];

// A solved inequality in Step Algebra is graphed on the relation workspace's
// own number line (inequalityRepresentationPolicy.mjs: in Algebra I it is the
// only representation asked for), so "graph the solution on the number line"
// describes a number line the student is given.
const RELATION_SYMBOL = /(?:<=|>=|[<>≤≥])/;
const stepAlgebraGraphsInequality = (question) => String(question.type) === 'stepAlgebra'
  && usesRelationWorkspace(question)
  && RELATION_SYMBOL.test(relationSourceFromQuestion(question) || String(question.inequalityText || ''))
  && inequalitySolutionRepresentationStages(question).includes('graph');

// Every string a student could read, gathered so LaTeX in a label or an answer
// is caught as readily as LaTeX in the prompt.
const collectStrings = (value, out = [], depth = 0) => {
  if (depth > 6) return out;
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out, depth + 1));
  else if (isObject(value)) Object.values(value).forEach((item) => collectStrings(item, out, depth + 1));
  return out;
};

// Formfeed, backspace and vertical tab. None of these can be typed on purpose;
// they are what is left after "\frac" or "\bar" is parsed as a JSON escape, so
// the surrounding text has already lost characters.
const CONTROL_CHARACTERS = /[\f\b\v\0]/;

// A backslash followed by letters, "$…$" and "\(…\)" are all LaTeX. Prompts
// render as plain text, so the student would see the markup itself.
const LATEX_COMMAND = /\\[a-zA-Z]{2,}/;
const LATEX_DELIMITER = /(\$[^$\n]{1,80}\$(?!\s*\d)|\\\(|\\\[)/;


const auditQuestionGraphs = (question, type, label, errors, warnings, composedQuestion = false) => {
  const auditOne = (graph, graphLabel, strictBoundaryVisibility = false) => {
    if (!isObject(graph)) return;
    const result = auditStaticGraphViewport(graph, { label: graphLabel, strictBoundaryVisibility });
    result.errors.forEach((message) => errors.push(message));
    result.warnings.forEach((message) => warnings.push(message));
  };

  if (isObject(question.graph)) {
    const graphHasOwnDrawing = nonEmptyArray(question.graph.functions) || nonEmptyArray(question.graph.points)
      || nonEmptyArray(question.graph.segments) || isObject(question.graph.line)
      || nonEmptyArray(question.graph.verticalLines) || nonEmptyArray(question.graph.shading)
      || has(question.graph.m) || has(question.graph.b);
    // Not every `graph` object is a GraphDisplay card. functionGraph and
    // graphAnalysis take their curve from `functionSpec`, and an interactive
    // tool — systemsWorkspace and the rest of the registry — draws its own
    // picture from `inequalities`, `system`, `pairs`, or (PR 303) a
    // `sourceConstraints`/`studentBuild`/`modeling` student-build workflow,
    // and uses `graph` for nothing but the viewport. Auditing those as
    // static cards reported a correct question as having "no drawable
    // function", which is the same mistake in reverse: judging JSON against
    // a renderer it never reaches. systemsWorkspace is keyed off its
    // resolved type rather than a field allowlist because the set of fields
    // that can drive it (plain `inequalities`/`system`, or the PR 303
    // authored/canonical pair) keeps growing.
    const selfRenderedViewport = String(type) === 'constraintFunctionBuilder'
      || String(type) === 'systemsWorkspace'
      || (String(type) === 'relationshipModel' && question.axisSetup?.required === true);
    const drawsItsOwnPicture = composedQuestion
      || selfRenderedViewport
      || has(question.toolId)
      || has(get(question, 'functionSpec.type'))
      || nonEmptyArray(question.inequalities)
      || isObject(question.system)
      || nonEmptyArray(question.pairs);
    if (graphHasOwnDrawing || !drawsItsOwnPicture) {
      auditOne(question.graph, `${label}.graph`, false);
    }
  }

  if (nonEmptyArray(question.graphs)) {
    const graphIds = new Set();
    question.graphs.forEach((item, index) => {
      const itemLabel = `${label}.graphs[${index}]`;
      if (!isObject(item)) {
        errors.push(`${itemLabel} must be an object.`);
        return;
      }
      const id = String(item.id || '').trim();
      if (id) {
        if (graphIds.has(id)) errors.push(`${label} repeats graph id "${id}"; graph ids must be unique.`);
        graphIds.add(id);
      }
      if (!isObject(item.graph)) {
        if (type === 'graphScenarioMatch' || type === 'graphComparison') {
          errors.push(`${itemLabel} has no nested \`graph\` object. The renderer ignores \`functions\` placed directly on the choice item.`);
        }
        return;
      }
      auditOne(item.graph, `${itemLabel}.graph`, type === 'graphScenarioMatch' || type === 'graphComparison');
    });

    if (type === 'graphScenarioMatch' && isObject(question.correctMatches)) {
      const scenarioIds = new Set((Array.isArray(question.scenarios) ? question.scenarios : []).map((scenario) => String(scenario?.id || '').trim()).filter(Boolean));
      const usedTargets = new Set();
      scenarioIds.forEach((scenarioId) => {
        const target = String(question.correctMatches[scenarioId] || '').trim();
        if (!target) errors.push(`${label} correctMatches is missing scenario "${scenarioId}".`);
        else if (!graphIds.has(target)) errors.push(`${label} correctMatches maps scenario "${scenarioId}" to unknown graph "${target}".`);
        else if (usedTargets.has(target)) errors.push(`${label} maps more than one scenario to graph "${target}", but the student UI only allows each graph to be assigned once.`);
        else usedTargets.add(target);
      });
      Object.keys(question.correctMatches).forEach((scenarioId) => {
        if (!scenarioIds.has(scenarioId)) errors.push(`${label} correctMatches contains unknown scenario "${scenarioId}".`);
      });

      // When an author says a real-world relationship is discrete or
      // continuous, make the matched graph honor that mathematical meaning.
      // This prevents count data such as whole snack packs or video shares from
      // quietly being shown as a continuous curve.
      const graphById = new Map((question.graphs || []).map((item) => [String(item?.id || ''), item?.graph]));
      (question.scenarios || []).forEach((scenario) => {
        const relationshipType = String(scenario?.relationshipType || '').trim();
        if (!['discrete', 'continuous'].includes(relationshipType)) return;
        const matchedGraph = graphById.get(String(question.correctMatches?.[scenario.id] || ''));
        if (!isObject(matchedGraph)) return;
        const hasPoints = nonEmptyArray(matchedGraph.points);
        const hasContinuousDrawing = nonEmptyArray(matchedGraph.functions) || nonEmptyArray(matchedGraph.segments) || isObject(matchedGraph.line) || has(matchedGraph.m) || has(matchedGraph.b);
        if (relationshipType === 'discrete' && (!hasPoints || hasContinuousDrawing)) {
          errors.push(`${label} scenario "${scenario.title || scenario.id}" is marked discrete, but its matched graph is not a point-only discrete graph.`);
        }
        if (relationshipType === 'continuous' && !hasContinuousDrawing) {
          errors.push(`${label} scenario "${scenario.title || scenario.id}" is marked continuous, but its matched graph has no continuous curve or segment.`);
        }
      });
    }
  }
};

const SUPPORTED_PROMPT_MATH = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g;

// Fields that are never shown as plain UI text. A generated `solutionKey` is
// the answer key a Question Family writes beside its question: its `latex` is
// LaTeX on purpose (SolutionReview renders it through MathDisplay after the
// question is finished), so reading it as a prompt string warned on every
// fractional version of linear.multiStepEquation v2 and linear.twoStepEquation
// v2 — a warning the teacher could do nothing about.
const NON_UI_TEXT_FIELDS = new Set(['solutionKey']);

// A choice option is drawn by MultiAnswerGrader's ChoiceFieldOptions: as typeset
// mathematics when it holds no ordinary word (resolveLabelFormat), after
// MathDisplay removes the ONE outer $…$ pair. Every option of an audited bank
// item is written that way ("$4x-5y=19$"), so reading it as plain UI text warned
// "raw LaTeX" on each of them, a warning no teacher could act on. An option
// with words and mathematics together, or LaTeX the word test leaves as words
// ("$x$ or $y$", "$\frac{1}{2}$"), is drawn as MathText (choiceShowsMixedMath):
// the words as words, each span typeset, so it is not raw either. LaTeX outside
// every span ("\theta or $x$") is still shown raw and still warned about.
const WRAPPED_MATH = /^(?:\$\$[^$]+\$\$|\$[^$\n]+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])$/;
const isTypesetChoiceOption = (option) => typeof option === 'string'
  && ((WRAPPED_MATH.test(option.trim()) && resolveLabelFormat(option) !== null) || choiceShowsMixedMath(option));

// The strings Answer Formats draws as MathText: what its students read.
const responseFormatsDisplayStrings = (question) => {
  const out = new Set();
  const addText = (value) => { if (typeof value === 'string') out.add(value); };
  const addList = (value) => (Array.isArray(value) ? value : []).forEach((entry) => {
    if (isObject(entry)) { addText(entry.label); addText(entry.text); } else addText(entry);
  });
  ['options', 'tiles', 'columns', 'rows', 'boxes', 'correctChoices'].forEach((key) => addList(question[key]));
  ['sentences', 'sentence', 'lines', 'template'].forEach((key) => (Array.isArray(question[key]) ? addList(question[key]) : addText(question[key])));
  addText(question.rowHeader);
  (Array.isArray(question.dropdowns) ? question.dropdowns : []).forEach((dropdown) => {
    if (!isObject(dropdown)) return;
    addText(dropdown.label);
    addList(dropdown.options);
    addText(dropdown.correctOption);
  });
  (Array.isArray(question.rows) ? question.rows : []).forEach((row) => isObject(row) && addText(row.correctColumn));
  (Array.isArray(question.boxes) ? question.boxes : []).forEach((box) => isObject(box) && addText(box.correctTile));
  return out;
};

const checkPlainTextMath = (question, label, errors, warnings) => {
  const strings = collectStrings(isObject(question)
    ? Object.fromEntries(Object.entries(question).filter(([key]) => !NON_UI_TEXT_FIELDS.has(key)))
    : question);

  if (strings.some((text) => CONTROL_CHARACTERS.test(text))) {
    errors.push(
      `${label} contains an invisible control character, which is what a LaTeX command such as \\frac or \\bar turns into when JSON parses it. The text is already corrupted — rewrite it in plain Unicode math (≤, ≥, ∞, ×, √, ½).`,
    );
  }

  // QuestionPrompt intentionally renders $...$, \\(...\\), $$...$$ and
  // \\[...\\] through MathDisplay. Strip those supported prompt segments before
  // checking for raw LaTeX. Other fields are still ordinary UI strings and
  // should not silently receive renderer markup.
  const prompt = String(question?.prompt ?? '');
  const promptRemainder = prompt.replace(SUPPORTED_PROMPT_MATH, '');
  // A multiAnswer field label is drawn by MultiAnswerGrader, which sets the
  // $...$ mathematics in "$x$-intercept" or "Slope $m$ =" exactly as
  // QuestionPrompt sets a prompt's (labelHasDelimitedMath). Question Families
  // write their labels that way, so the warning was one no teacher could act on.
  const mathLabels = new Set(String(question?.type) === 'multiAnswer' && Array.isArray(question.answerFields)
    ? question.answerFields.map((field) => field?.label).filter((text) => typeof text === 'string' && labelHasDelimitedMath(text))
    : []);
  // The options of a choice field in a multiAnswer question, and so its key,
  // which is one of them: the same string.
  const mathOptions = new Set(String(question?.type) === 'multiAnswer' && Array.isArray(question.answerFields)
    ? question.answerFields.flatMap((field) => (Array.isArray(field?.options) ? field.options : [])).filter(isTypesetChoiceOption)
    : []);
  // Answer Formats (responseFormats) draws every option, sentence, tile, box
  // label, row and column heading through MathText, which sets each $...$ span
  // exactly as QuestionPrompt does (src/tools/responseFormats/ResponseFormats.jsx).
  const toolMathText = String(question?.type) === 'responseFormats' ? responseFormatsDisplayStrings(question) : new Set();
  const stringsToCheck = strings.map((text) => {
    if (text === prompt) return promptRemainder;
    if (toolMathText.has(text)) return text.replace(SUPPORTED_PROMPT_MATH, '');
    return mathLabels.has(text) || mathOptions.has(text) ? text.replace(SUPPORTED_PROMPT_MATH, '') : text;
  });
  const latex = stringsToCheck.find((text) => LATEX_COMMAND.test(text) || LATEX_DELIMITER.test(text));
  if (latex) {
    const sample = (latex.match(LATEX_COMMAND) || latex.match(LATEX_DELIMITER) || [''])[0];
    warnings.push(
      `${label} contains raw LaTeX (${sample}) outside a supported math-delimited question prompt. Use Unicode for ordinary UI text, or wrap prompt mathematics in $...$ / \\(...\\).`,
    );
  }
};

/**
 * Semantic validation for one question. Returns blocking errors and advisory
 * warnings. `label` is used verbatim in messages so they can be pasted into an
 * AI fix request.
 */
export const validateQuestionSemantics = (question = {}, { label = 'Question' } = {}) => {
  if (!isObject(question)) return { errors: [`${label} must be an object.`], warnings: [] };

  // A Question Family slot is a template: the family writes the fields a
  // student's question needs (answer fields, equations, graph) when it is
  // generated. Judge the question a student is actually given — a generated
  // preview — not the template, and refuse a reference that cannot generate
  // at all rather than letting it fall back to anything static.
  if (isFamilyBackedQuestion(question)) {
    const preview = resolveFamilyPreviewInstance(question);
    if (preview.error) {
      return {
        errors: [familyResolutionMessage(label, preview)],
        warnings: [],
      };
    }
    const built = validateBuiltQuestionSemantics(preview.question, { label });
    // A systems family builds its Systems Workspace version with the slot's
    // method, and quietly lets the student choose when it does not know the
    // spelling. A hand-authored system is refused for the same spelling
    // (validateAlgebraicSystemAuthoring), so the slot is too.
    if (String(preview.question.type) === 'systemsWorkspace' && question.method != null && !SYSTEM_METHODS.includes(question.method)) {
      built.errors.push(`${label} method "${question.method}" is not one of ${SYSTEM_METHODS.join(', ')}; the workspace would let the student choose instead.`);
    }
    return built;
  }
  return validateBuiltQuestionSemantics(question, { label });
};

const SYSTEM_METHODS = Object.freeze(['substitution', 'elimination', 'studentChoice']);

const validateBuiltQuestionSemantics = (question = {}, { label = 'Question' } = {}) => {
  const errors = [];
  const warnings = [];

  const type = question.toolId || question.type;
  const composed = readComposedQuestion(question);
  // A radical equation opened in the relation workspace is checked exactly (one
  // square, cube, 4th or 5th root with a linear radicand). One outside that
  // would open a workspace that cannot finish it, so it is refused here — for
  // the item itself, a family's preview and every version Pre-Flight samples.
  if (String(type) === 'stepAlgebra' && question.relationWorkspace === true) {
    const problem = radicalAuthoringProblem(relationSourceFromQuestion(question), question.solveFor || question.variable || question.objective?.variable || null);
    if (problem) {
      errors.push(`${label} (stepAlgebra) has a radical equation the Step Algebra radical workspace cannot verify: ${problem}. It checks one square, cube, 4th or 5th root with a linear radicand (a cube, 4th or 5th root must equal a constant once isolated). Author it as a different question type instead.`);
    }
  }
  // An equation that writes the item's variable straight before a bracket,
  // x(x - 5), would be read by the relation workspace as a function named x,
  // and no work on it could be checked. Importing writes the multiplication
  // (relationGivenProducts.js). An item that reaches Pre-Flight without that
  // compile — a Question Editor replacement, a repair pack, an assignment
  // stored before imports wrote it — is warned about, never refused: many
  // assignments are old, and a save or a reuse of one is not blocked by this.
  const implicitProduct = relationGivenProductProblem(question);
  if (implicitProduct) {
    warnings.push(`${label} (${type}) writes ${implicitProduct.variable} straight before a bracket in its equation, "${implicitProduct.before}". The Step Algebra workspace would read that as a function named ${implicitProduct.variable}, so no student work on it could be checked. Write the multiplication: "${implicitProduct.after}".`);
  }
  // A linear equation whose variable cancels (2x + 3 = 2x + 5) cannot be
  // finished on the balance workspace: the student's steps reach 3 = 5 and
  // there is nothing more to do. Importing opens it in the relation workspace
  // (specialCaseEquations.js). One that reaches Pre-Flight without that import
  // is warned about, the same way and for the same reasons as the bracket above.
  const specialCase = ['stepAlgebra', 'algebra'].includes(String(type)) ? specialCaseOnBalanceWorkspace(question) : null;
  if (specialCase) {
    warnings.push(`${label} (${type}) has an equation whose variable cancels, "${relationSourceFromQuestion(question)}": ${specialCase === 'noSolution' ? 'no number is a solution' : 'every number is a solution'}. On the balance workspace a student's own steps reach a statement with no variable, and the question can never be finished. Add "relationWorkspace": true, so it opens in the relation workspace, where the student concludes "${specialCaseConclusion(specialCase)}" once their steps reach that statement (importing the lesson again does this). Give the one-solution equations beside it "relationWorkspace": true as well, so the workspace does not tell students which equations are the special cases.`);
  }
  // A power written as a fraction, x^(1/3) = -2, has no tool that undoes it.
  // As a root it can be finished (fractionPowerEquations.js). Warned about, never refused.
  const fractionPower = ['stepAlgebra', 'algebra'].includes(String(type)) ? fractionPowerProblem(question) : null;
  if (fractionPower) warnings.push(`${label} (${type}) ${fractionPowerWarning(fractionPower)}`);
  // Once a question has a workflow, the workflow is the renderer contract.
  // Applying legacy type-required fields on top of it recreates the exact V5
  // bug this layer is meant to prevent (for example, a functionGraph workflow
  // with a real table stage being told its type cannot render a table).
  const entry = composed.composed ? null : getTypeEntry(type);

  // Interactive tools have their own schema validation elsewhere; the catalogue
  // covers the core types. Composed questions are validated by their stages.
  if (entry) {
    const missingRequired = (entry.required || []).filter((requirement) => !has(get(question, requirement.path)));
    missingRequired.forEach((requirement) => {
      errors.push(`${label} (${type}) ${requirement.message}.`);
    });

    // The custom checks assume the required fields exist, so running them on top
    // of a missing-field error only restates it in different words.
    if (!missingRequired.length && typeof entry.validate === 'function') {
      let custom = [];
      try {
        custom = entry.validate(question) || [];
      } catch (error) {
        custom = [`could not be checked (${error.message})`];
      }
      custom.forEach((message) => errors.push(`${label} (${type}) ${message}.`));
    }
  }

  if (String(type) === 'multiAnswer' && Array.isArray(question.answerFields)) {
    question.answerFields.forEach((field, index) => {
      if (looksLikeFiniteCategoryField(field)) {
        warnings.push(
          `${label} answerFields[${index}] ("${field.label || field.id || 'field'}") looks categorical but would use a free-response box. `
          + 'Use `type: "choice"` with explicit `options` when there are a small number of valid categories, or `type: "text"` for intentional written language. This avoids math-keyboard entry for ordinary words.',
        );
      }
      if (field?.type === 'choice' && Array.isArray(field.options) && field.options.length === 2) {
        warnings.push(
          `${label} answerFields[${index}] ("${field.label || field.id || 'field'}") has only two answer choices. `
          + 'Pure finite-choice questions are one attempt at runtime, but a binary item can still be a weak recognition check. Author a meaningful rationale-based distractor when the mathematics supports one.',
        );
      }
    });

    const choiceOnly = question.answerFields.length > 0
      && question.answerFields.every((field) => field?.type === 'choice' || field?.inputProfile === 'choice');
    const role = String(question.activityRole || question.role || '').trim().toLowerCase();
    const authenticExamStyle = question?.assessmentContext?.examStyle === true
      && ['digitalSAT', 'act', 'tsia2', 'asvab'].includes(String(question?.assessmentContext?.framework || ''));
    if (choiceOnly && ['classwork', 'practice'].includes(role) && !authenticExamStyle) {
      const hasFreshReplacement = Boolean(
        question?.generator
        || (Array.isArray(question?.variants) && question.variants.length >= 2)
      );
      warnings.push(
        `${label} is a choice-only ${role} item. MathMaster will allow only one attempt, but ordinary Classwork/Practice should usually require students to produce mathematics through a constructed, symbolic, graphing, modeling, table, mapping, or other interactive response. Multiple choice is better reserved for concise checks or authentic assessment-format transfer.`,
      );
      if (!hasFreshReplacement) {
        warnings.push(
          `${label} is also a static one-attempt choice item, so MathMaster will not offer "Request New Question" because reopening the same choices would just permit elimination guessing. Add a generator/two or more real variants, or replace the item with a constructed-response interaction.`,
        );
      }
    }
  }

  const interactionAudit = validateQuestionInteractionContracts(question, { label });
  errors.push(...interactionAudit.errors);
  warnings.push(...interactionAudit.warnings);

  const gradingAudit = validateQuestionGradingContracts(question, { label });
  errors.push(...gradingAudit.errors);
  warnings.push(...gradingAudit.warnings);

  // A composed question's workflow. An unknown stage kind would otherwise
  // render as nothing at all, and a stage reading from a later one would grade
  // work the student has not done yet — both are silent in the JSON and loud
  // for the student.
  composed.recipeErrors.forEach((message) => errors.push(message));
  if (composed.composed) {
    validateWorkflow(composed.workflow, { label }).errors.forEach((message) => errors.push(message));
    // A grading rule keyed to a stage that does not exist marks nothing and
    // says nothing. Only Preflight can catch it.
    validateGrading(composed.workflow, composed.grading, { label }).forEach((message) => errors.push(message));

    // Graph dependencies are real runtime dependencies now.  Validate only
    // the mathematically underdetermined cases rather than banning the feature.
    // A continuous graph can come from the student's equation directly, or from
    // a table that carries lineage back to that equation.  A discrete plot can
    // be built from table points alone.
    const workflowById = new Map(composed.workflow.map((stage) => [stage.id, stage]));
    composed.workflow.forEach((stage) => {
      if (stage.kind === 'quantityRoles') {
        const quantities = Array.isArray(stage.quantities)
          ? stage.quantities.filter((item) => item && typeof item === 'object' && String(item.id || '').trim())
          : [];
        if (quantities.length < 2) {
          errors.push(
            `${label} quantity-role stage "${stage.id}" has fewer than two selectable quantities. `
            + 'Students would see Independent/Dependent headings with nothing to choose. Supply at least two quantities with unique ids, or remove identifyQuantities when the situation does not define both roles.',
          );
        } else {
          const ids = new Set(quantities.map((item) => String(item.id).trim()));
          const rule = composed.grading?.[stage.id] || composed.grading?.quantities || {};
          const independent = String(rule?.independent || stage.correctIndependentId || '').trim();
          const dependent = String(rule?.dependent || stage.correctDependentId || '').trim();
          if (!independent || !dependent || independent === dependent || !ids.has(independent) || !ids.has(dependent)) {
            errors.push(
              `${label} quantity-role stage "${stage.id}" does not have two valid answer ids that match its selectable quantities. `
              + 'Set correctIndependentId/correctDependentId to distinct supplied quantity ids.',
            );
          }
        }
      }
      if (stage.kind === 'functionGraph') {
        if (stage.sourceStageId) {
          const source = workflowById.get(stage.sourceStageId);
          if (source?.kind === 'tableInput') {
            const tableSource = source.sourceStageId ? workflowById.get(source.sourceStageId) : null;
            const hasModelLineage = tableSource?.kind === 'equationInput';
            if (!hasModelLineage && !isObject(composed.content?.functionSpec)) {
              errors.push(
                `${label} graph stage "${stage.id}" is continuous and reads a table that has no equation/model source. `
                + 'A finite table does not determine one unique continuous graph. Add an equation stage before the table, or provide a public functionSpec.',
              );
            }
          }
        } else if (!isObject(composed.content?.functionSpec)) {
          errors.push(
            `${label} graph stage "${stage.id}" has no student model source and no public functionSpec, so there is no function to graph.`,
          );
        }
      }
      if (stage.kind === 'coordinatePlot' && !stage.sourceStageId) {
        const pairs = Array.isArray(stage.pairs) && stage.pairs.length ? stage.pairs : composed.content?.pairs;
        if (!Array.isArray(pairs) || !pairs.length) {
          errors.push(`${label} point-plot stage "${stage.id}" has no upstream table and no ordered pairs to plot.`);
        }
      }
    });
  }

  // An interval number line that disagrees with its own inequality.
  //
  // This is the one validation here that catches a WRONG ANSWER rather than an
  // unrenderable question, which makes it the most important of them: a finite
  // interval standing in for a ray marks a correct student wrong and an
  // incorrect student right, and nothing else in Preflight would notice.
  if (String(type) === 'intervalNumberLine' && has(question.inequalityText) && nonEmptyArray(question.intervals)) {
    const check = inequalityMatchesIntervals(question.inequalityText, question.intervals, question.variable || 'x');
    if (check.checked && !check.matches) {
      errors.push(
        `${label} (intervalNumberLine) says "${question.inequalityText}", which is ${check.expected}, `
        + `but its \`intervals\` encode ${check.actual}. `
        + 'The number line\'s `min` and `max` are the viewport only — use `null` for an unbounded end '
        + 'so a ray reaches infinity instead of stopping at the edge of the picture.',
      );
    }
  }

  // The prompt-promises-a-visual rule, applied to every type.
  const prompt = [question.prompt, question.scenario, question.question]
    .filter((value) => typeof value === 'string')
    .join(' ');

  VISUAL_PROMISES.forEach((promise) => {
    if (!promise.pattern.test(prompt)) return;
    if (promise.satisfied(question, composed)) return;
    errors.push(
      `${label} refers to ${promise.label} in its prompt, but the question contains none. ${promise.remedy}`,
    );
  });

  // A prompt that narrates a graph instead of showing one is the exact failure
  // this whole pass exists to catch, so it is called out by name.
  const narratesAGraph = /\ba\s+graph\s+(that\s+)?(falls|rises|increases|decreases|crosses|passes|starts|goes)\b/i.test(prompt)
    || /\b(a|the)\s+function\s+(crosses|falls|rises)\b/i.test(prompt);
  if (narratesAGraph && !VISUAL_PROMISES[0].satisfied(question, composed)) {
    warnings.push(
      `${label} describes a graph in words rather than showing one. If the source material displays a graph, build it with graphAnalysis or functionGraph instead.`,
    );
  }

  auditQuestionGraphs(question, String(type || ''), label, errors, warnings, composed.composed);
  checkPlainTextMath(question, label, errors, warnings);

  // Whether the question still measures what it claims to, once it renders.
  const integrity = instructionalIntegrityProblems(question);
  integrity.errors.forEach((problem) => errors.push(`${label} ${problem}`));
  integrity.warnings.forEach((problem) => warnings.push(`${label} ${problem}`));

  return { errors, warnings };
};

export const validateQuestionsSemantics = (questions = [], { deliveredOnly = false } = {}) => {
  const errors = [];
  const warnings = [];
  (Array.isArray(questions) ? questions : []).forEach((question, index) => {
    // Pre-Flight judges delivered questions only (assignmentV5PreflightModel).
    if (deliveredOnly && question?.teacherExcluded === true) return;
    const result = validateQuestionSemantics(question, { label: `Question ${index + 1}` });
    errors.push(...result.errors);
    warnings.push(...result.warnings);
  });
  return { errors, warnings };
};

export const VISUAL_PROMISE_IDS = Object.freeze(VISUAL_PROMISES.map((promise) => promise.id));
export const CATALOGUE_TYPE_COUNT = Object.keys(QUESTION_TYPE_CATALOG).length;
