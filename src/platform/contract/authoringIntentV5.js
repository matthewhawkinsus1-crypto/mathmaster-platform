import {
  AUTHORING_INTENT_V5_ACTIONS as CORE_AUTHORING_INTENT_V5_ACTIONS,
  compileAuthoringIntentV5 as compileAuthoringIntentV5Core,
} from './authoringIntentV5Core.js';
import { validateToolQuestion } from '../../tools/toolSchemas.js';
import { allocateAssignmentQuestionValues } from '../../../functions/shared/questionValue.mjs';
import { toolDataGaps } from '../../../functions/shared/toolQuestionData.mjs';
import { noEffectFieldsSentence, toolDataGapMessage } from '../../../functions/shared/toolQuestionDataAuthoring.mjs';

export * from './authoringIntentV5Core.js';

const asArray = (value) => Array.isArray(value) ? value : value == null ? [] : [value];
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const token = (value) => String(value ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '');

const FUNCTION_OPERATION_ACTION_TOKENS = new Set([
  'operateonfunctions',
  'functionoperations',
  'operationsonfunctions',
]);

const CONSTRUCT_GRAPH_ACTION_TOKENS = new Set([
  'constructgraph',
  'graphfunction',
]);

const OPERATION_ALIASES = Object.freeze({
  add: 'sum',
  sum: 'sum',
  subtract: 'difference',
  difference: 'difference',
  multiply: 'product',
  product: 'product',
  divide: 'quotient',
  quotient: 'quotient',
  compose: 'composition',
  composition: 'composition',
});

const cloneValue = (value) => {
  if (Array.isArray(value)) return value.map(cloneValue);
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, cloneValue(entry)]));
};

const actionTokens = (question = {}) => asArray(
  question.studentActions || question.actions || question.studentAction,
).map(token).filter(Boolean);

const isFunctionOperationsIntent = (question = {}) => (
  isObject(question.functionOperations)
  || actionTokens(question).some((entry) => FUNCTION_OPERATION_ACTION_TOKENS.has(entry))
);

const isTransformationPlotIntent = (question = {}) => {
  if (!isObject(question.transformation)) return false;
  if (!actionTokens(question).some((entry) => CONSTRUCT_GRAPH_ACTION_TOKENS.has(entry))) return false;
  const sourcePoints = question.sourcePoints || question.transformation.sourcePoints;
  return Array.isArray(sourcePoints) && sourcePoints.length >= 2;
};

const prepareQuestionForCore = (question = {}) => {
  const prepared = cloneValue(question);

  if (isTransformationPlotIntent(question)
      && !question.mode
      && !question.transformation?.mode) {
    prepared.transformation = {
      ...(prepared.transformation || {}),
      mode: 'plotTransform',
    };
  }

  if (isFunctionOperationsIntent(question)) {
    // The legacy core does not know the new renderer yet. Give it a harmless,
    // platform-owned placeholder route so it can still normalize the common V5
    // metadata; the facade replaces that placeholder with the first-class tool
    // contract immediately after core compilation.
    prepared.toolHint = 'functionGraph';
    prepared.studentActions = ['constructGraph'];
    prepared.function = { family: 'linear', a: 1, h: 0, k: 0 };
  }

  return prepared;
};

const prepareInputForCore = (input = {}) => ({
  ...cloneValue(input),
  sections: asArray(input.sections).map((section) => ({
    ...cloneValue(section),
    questions: asArray(section?.questions).map(prepareQuestionForCore),
  })),
});

const normalizeFunctionSpec = (spec) => {
  if (!isObject(spec)) return spec;
  return {
    ...cloneValue(spec),
    type: spec.type || spec.family,
  };
};

const normalizeOperations = (value) => [...new Set(
  asArray(value)
    .map((entry) => OPERATION_ALIASES[token(entry)] || String(entry ?? '').trim())
    .filter(Boolean),
)];

const compileFunctionOperationsQuestion = (source = {}, placeholder = {}) => {
  const intent = isObject(source.functionOperations) ? source.functionOperations : {};
  const f = normalizeFunctionSpec(source.f || source.functions?.f || intent.f);
  const g = normalizeFunctionSpec(source.g || source.functions?.g || intent.g);
  const operations = normalizeOperations(source.operations || intent.operations || source.operation);
  const composeOrder = source.composeOrder || intent.composeOrder;
  const restrictions = source.restrictions || source.domainRestrictions || intent.restrictions;

  const {
    functionSpec: _placeholderFunction,
    graph: _placeholderGraph,
    studentChoosesX: _placeholderStudentChoosesX,
    showCoordinates: _placeholderShowCoordinates,
    ...common
  } = placeholder;

  const compiled = {
    ...common,
    type: 'functionOperationsLab',
    studentActions: ['operateOnFunctions'],
    f,
    g,
    operations,
    ...(composeOrder ? { composeOrder } : {}),
    ...(restrictions != null ? { restrictions: cloneValue(restrictions) } : {}),
  };

  const validation = validateToolQuestion(compiled);
  if (validation.errors.length) {
    throw new Error(`Function operations authoring intent is invalid:\n- ${validation.errors.join('\n- ')}`);
  }
  return compiled;
};

const applyFacadeContracts = (source, compiledResult) => {
  const compiledSections = asArray(compiledResult?.package?.sections);
  let functionOperationCount = 0;
  let transformationPlotCount = 0;

  asArray(source?.sections).forEach((sourceSection, sectionIndex) => {
    const compiledSection = compiledSections[sectionIndex];
    if (!compiledSection) return;

    asArray(sourceSection?.questions).forEach((sourceQuestion, questionIndex) => {
      const compiledQuestion = compiledSection.questions?.[questionIndex];
      if (!compiledQuestion) return;

      if (isTransformationPlotIntent(sourceQuestion)
          && !sourceQuestion.mode
          && !sourceQuestion.transformation?.mode
          && compiledQuestion.type === 'transformationsLab'
          && compiledQuestion.mode === 'plotTransform') {
        transformationPlotCount += 1;
      }

      if (!isFunctionOperationsIntent(sourceQuestion)) return;
      compiledSection.questions[questionIndex] = compileFunctionOperationsQuestion(sourceQuestion, compiledQuestion);
      functionOperationCount += 1;

      const decision = asArray(compiledResult.decisions).find((entry) => (
        entry?.sectionId === compiledSection.id && Number(entry?.index) === questionIndex
      ));
      if (decision) {
        decision.type = 'functionOperationsLab';
        decision.actions = ['operateOnFunctions'];
      }
    });
  });

  if (transformationPlotCount) {
    compiledResult.repairs?.push(`inferred transformationsLab plotTransform mode for ${transformationPlotCount} constructGraph question(s) with authored source geometry`);
  }
  if (functionOperationCount) {
    compiledResult.repairs?.push(`compiled ${functionOperationCount} operateOnFunctions question(s) into functionOperationsLab`);
  }
  return compiledResult;
};

/*
 * EVERY COMPILED QUESTION LEAVES WITH A GRADE VALUE.
 *
 * Compiling intent is where a question is CREATED, so this is where it gets
 * its value: the author's own `questionWeight` when one was written (kept
 * exactly), otherwise the value MathMaster measures from the work the compiled
 * question assesses (functions/shared/questionValue.mjs). It runs after the
 * facade contracts, on the final renderer contract, so the value describes the
 * tool a student is actually given. Idempotent: recompiling a compiled
 * assignment finds every value already set and changes none.
 */
const allocateCompiledQuestionValues = (compiledResult) => {
  const before = (compiledResult?.package?.sections || []).flatMap((section) => section?.questions || []);
  const allocated = allocateAssignmentQuestionValues(compiledResult.package);
  if (allocated === compiledResult.package) return compiledResult;
  const after = allocated.sections.flatMap((section) => section?.questions || []);
  const filled = after.filter((question, index) => question !== before[index] && question?.questionWeightBasis?.source !== 'author').length;
  compiledResult.package = allocated;
  if (filled) compiledResult.repairs?.push(`assigned automatic grade values to ${filled} question${filled === 1 ? '' : 's'} from the work each one assesses`);
  return compiledResult;
};

/*
 * A FIELD THE COMPILER DROPS IS NAMED (TOOL-SAMPLE-NEVER-GRADED).
 *
 * The compiler builds the tool's question from the fields it knows and leaves
 * the rest behind without a word, so `coeffs: [1, -3, -4]` compiled into a
 * polynomial question with no polynomial, and `function: { vertexX: 3 }` into
 * a graph with h = 0. A field is not read when compiling the question without
 * it, and with another value in it, gives the very same question: there is no
 * list of names to keep. Only a name that is nowhere in the compiled question
 * is tried, so a question written in the tools' own names costs nothing.
 *
 * Here it is a warning. The question that lost its numbers this way is refused
 * by validateToolQuestion, on every path a lesson is checked on.
 */
const compiledOrNull = (lesson, sectionIndex, question) => {
  const section = lesson.sections[sectionIndex];
  // The lesson's cards and examples name sections and questions that are not
  // here, so with them no question would compile alone.
  const { lessonSupports: _supports, ...rest } = lesson;
  const { example: _example, ...asked } = question;
  try {
    const alone = { ...rest, sections: [{ ...section, questions: [asked] }] };
    return JSON.stringify(applyFacadeContracts(alone, compileAuthoringIntentV5Core(prepareInputForCore(alone))).package.sections[0].questions[0]);
  } catch {
    return null;
  }
};

const anotherValue = (value) => {
  if (typeof value === 'number') return value + 17;
  if (typeof value === 'boolean') return !value;
  return typeof value === 'string' ? `${value}~` : undefined;
};

/** The question with one field, or one name inside a field's object, left out (`undefined`) or changed. */
const withField = (question, [field, name], value) => {
  const changed = { ...question };
  if (name === undefined) changed[field] = value;
  else changed[field] = { ...question[field], [name]: value };
  const holder = name === undefined ? changed : changed[field];
  if (value === undefined) delete holder[name ?? field];
  return changed;
};

const unreadFields = (input, sectionIndex, question, compiled) => {
  const text = JSON.stringify(compiled);
  const nowhere = (name) => !text.includes(`${JSON.stringify(name)}:`);
  const suspects = Object.entries(question).flatMap(([field, value]) => {
    if (value === undefined || field === 'example') return [];
    const inside = isObject(value) ? Object.keys(value).filter((name) => value[name] !== undefined && nowhere(name)).map((name) => [field, name]) : [];
    return nowhere(field) ? [[field], ...inside] : inside;
  });
  if (!suspects.length) return [];
  const whole = compiledOrNull(input, sectionIndex, question);
  if (whole === null) return [];
  const unread = suspects.filter(([field, name]) => {
    const other = anotherValue(name === undefined ? question[field] : question[field][name]);
    return compiledOrNull(input, sectionIndex, withField(question, [field, name], undefined)) === whole
      && (other === undefined || compiledOrNull(input, sectionIndex, withField(question, [field, name], other)) === whole);
  });
  const wholeFields = new Set(unread.filter(([, name]) => name === undefined).map(([field]) => field));
  // A field that is not read says it for everything inside it.
  return unread.filter(([field, name]) => name === undefined || !wholeFields.has(field)).map((path) => path.join('.'));
};

const unreadFieldWarnings = (input, compiledResult) => {
  let number = 0;
  return asArray(input?.sections).flatMap((section, sectionIndex) => asArray(section?.questions).flatMap((question, questionIndex) => {
    number += 1;
    const compiled = compiledResult?.package?.sections?.[sectionIndex]?.questions?.[questionIndex];
    if (!isObject(question) || !isObject(compiled) || !Array.isArray(question.studentActions)) return [];
    const unread = unreadFields(input, sectionIndex, question, compiled);
    if (!unread.length) return [];
    // A family slot is a template: its numbers arrive when a version is built.
    const gaps = compiled.questionFamily ? [] : toolDataGaps(compiled);
    return [`Question ${number}: ${toolDataGapMessage(gaps, unread) || noEffectFieldsSentence(unread)}`];
  }));
};

export const compileAuthoringIntentV5 = (input = {}) => {
  const prepared = prepareInputForCore(input);
  const compiled = compileAuthoringIntentV5Core(prepared);
  const result = allocateCompiledQuestionValues(applyFacadeContracts(input, compiled));
  const unread = unreadFieldWarnings(input, result);
  return unread.length ? { ...result, warnings: [...asArray(result.warnings), ...unread] } : result;
};

export const AUTHORING_INTENT_V5_ACTIONS = Object.freeze([
  ...CORE_AUTHORING_INTENT_V5_ACTIONS,
  'operateOnFunctions',
]);
