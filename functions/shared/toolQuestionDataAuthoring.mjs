/*
 * WHAT THE AUTHOR IS TOLD ABOUT A TOOL'S DATA (TOOL-SAMPLE-NEVER-GRADED).
 *
 *   toolDataGapMessage(gaps, unread)   the sentence for toolDataGaps
 *   unreadSpecFields(question)         names inside a question's data objects
 *                                      that no tool reads: function.vertexX
 *
 * AN UNREAD FIELD IS A WARNING, ON EVERY ACTION, AND A GAP IS AN ERROR. An
 * extra field on its own changes nothing a student sees, and lessons carry
 * notes and metadata of their own; the harm is only ever that the number the
 * tool needed is not where it looks, and that is the gap. Where the tool has
 * an agreed value for a number left out (h = 0), there is no gap to refuse,
 * so the warning is the only sign that `hh: 3` was meant as h.
 *
 * Kept out of toolQuestionData.mjs, which the student app loads. Pure.
 */
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const FUNCTION = ['family', 'type', 'kind', 'id', 'label', 'notation', 'variable', 'color', 'a', 'b', 'c', 'h', 'k', 'm', 'x', 'y', 'p', 'base', 'slope', 'intercept', 'value',
  'inputScale', 'expression', 'latex', 'equation', 'coefficients', 'domain', 'range', 'domainMode', 'inverseBranch', 'restrictedDomain', 'referencePoints', 'points', 'orientation',
  'xMin', 'xMax', 'minX', 'maxX', 'includeMin', 'includeMax', 'continuous', 'pieces'];
const SEQUENCE = ['kind', 'type', 'first', 'difference', 'ratio', 'change', 'commonDifference', 'commonRatio', 'startIndex', 'label', 'notation', 'name'];
const FACTORS = ['root', 'multiplicity', 'label', 'latex'];
const INEQUALITY = ['id', 'label', 'latex', 'A', 'B', 'C', 'm', 'b', 'relation'];
const COMPLEX = ['re', 'im', 'label'];

const LINE = ['m', 'b'];
const RADICAL_EQUATION = ['radicand', 'rhs', 'outside', 'index', 'coefficient', 'variable', 'notation', 'tolerance', 'latex'];
const GRAPHED = { functionSpec: FUNCTION };

/*
 * The names each data object is read by (functions/shared/toolMath and
 * serverGrading/tools), by the tool or type that reads it: `target` is a
 * function in the Transformations Lab and a point elsewhere. A tool not named
 * here is not judged.
 */
const READ = {
  functionGraph: GRAPHED, graphAnalysis: GRAPHED, functionInvestigation: GRAPHED, graphStory: GRAPHED,
  functionInvestigation2: { function: FUNCTION, left: FUNCTION, right: FUNCTION },
  inverseCompositionLab: { f: FUNCTION, g: FUNCTION },
  functionOperationsLab: { f: FUNCTION, g: FUNCTION },
  transformationsLab: { function: FUNCTION, target: FUNCTION },
  exponentialLogBridge: { function: FUNCTION, exponential: FUNCTION },
  sequenceExplorer: { sequence: SEQUENCE, left: SEQUENCE, right: SEQUENCE },
  systemsWorkspace: { system: ['m1', 'b1', 'm2', 'b2', 'label', 'labels'], inequalities: INEQUALITY, testPoint: ['x', 'y'], 'linearQuadratic.line': LINE, 'linearQuadratic.quadratic': ['a', 'b', 'c'] },
  signSolutionAnalyzer: { factors: FACTORS, numeratorFactors: FACTORS, denominatorFactors: FACTORS, radicalEquation: RADICAL_EQUATION, 'radicalEquation.radicand': LINE, 'radicalEquation.rhs': LINE },
  complexPlaneLab: { z: COMPLEX, w: COMPLEX, quadratic: ['a', 'b', 'c'] },
  intervalNumberLine: { intervals: ['min', 'max', 'from', 'to', 'lower', 'upper', 'minClosed', 'maxClosed', 'label'] },
};

// `minInclusive: false` is not read, and the endpoint is open without it: a
// field that says "no" loses nothing.
const saysSomething = (value) => value !== undefined && value !== null && value !== false && value !== '';

/** Names inside the question's data objects that nothing reads, as `functionSpec.vertexX` or `factors[0].zero`. */
export const unreadSpecFields = (question) => {
  if (!isObject(question)) return [];
  const read = [question.toolId, question.type].map((name) => (Object.hasOwn(READ, String(name)) ? READ[name] : null)).find(Boolean);
  return Object.entries(read || {}).flatMap(([field, names]) => {
    const value = field.split('.').reduce((source, name) => source?.[name], question);
    const specs = Array.isArray(value) ? value.map((spec, index) => [spec, `${field}[${index}]`]) : [[value, field]];
    return specs.flatMap(([spec, at]) => (isObject(spec)
      ? Object.keys(spec).filter((name) => !names.includes(name) && saysSomething(spec[name])).map((name) => `${at}.${name}`)
      : []));
  });
};

const named = (fields) => fields.map((field) => `\`${field}\``);
const listed = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

/** "The field `coeffs` is not read." */
export const unreadFieldsSentence = (fields) => (fields.length
  ? `The ${fields.length === 1 ? 'field' : 'fields'} ${listed(named(fields))} ${fields.length === 1 ? 'is' : 'are'} not read.`
  : '');

/** For a dropped field with no gap beside it: it may repeat a default, so all that is certain is that it changes nothing. */
export const noEffectFieldsSentence = (fields) => (fields.length
  ? `The ${fields.length === 1 ? 'field' : 'fields'} ${listed(named(fields))} ${fields.length === 1 ? 'has' : 'have'} no effect on this question. Check the spelling, or leave ${fields.length === 1 ? 'it' : 'them'} out.`
  : '');

/** What an author reads for the gaps toolDataGaps found; '' for none. */
export const toolDataGapMessage = (gaps = [], unread = []) => {
  if (!gaps.length) return '';
  const of = (problem) => named(gaps.filter((gap) => gap.problem === problem).map((gap) => gap.field));
  const missing = of('missing');
  const unreadable = of('unreadable');
  const parts = [
    missing.length ? `${listed(missing)} ${missing.length === 1 ? 'is' : 'are'} missing` : '',
    unreadable.length ? `${listed(unreadable)} cannot be read` : '',
  ].filter(Boolean).join('; ');
  return [
    `This question has no numbers for the tool to use: ${parts}. The tool would show its own example instead of this question.`,
    unreadFieldsSentence(unread),
  ].filter(Boolean).join(' ');
};
