/*
 * A QUESTION THAT LEAVES OUT ONE NUMBER THE TOOL HAS AN AGREED VALUE FOR
 * (scripts/report-tool-data-gaps.mjs, every count but its first).
 *
 *   agreedValuesUsed(question) → ['functionSpec.h', …]
 *       `{ type: 'quadratic', a: 2, k: -8 }` is y = 2x² − 8 by agreement
 *       (h = 0). It is right when the author meant that, and marks a right
 *       answer wrong when the author wrote h under another name, which the
 *       import then dropped. The stored question cannot say which, so these
 *       are questions to look at, not questions known to be wrong.
 *
 *   drawnOverNumberLine(question) → boolean
 *       A number-line question that carries its author's choices or answer and
 *       names no range to draw from. src/problemGenerator.js draws a target
 *       and choices over them for every student, so the author's answer is
 *       marked wrong.
 *
 *   lineStoredAsAgreed(question) → ['f.k stored as 0', …]
 *       The import writes a line's missing slope as 1 and its missing
 *       intercept as 0, so nothing is left out of the stored question. It
 *       looks the same as a line whose author wrote y = 2x. An upper bound,
 *       no more.
 *
 * What cannot be counted at all: a line whose author wrote h. The import drops
 * it, and stores either no h or h = 0 whatever was written. Nor a function
 * whose family was left out: it is stored as the line it was read as.
 *
 * Pure.
 */
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const given = (value) => value !== undefined && value !== null && value !== '';
const anyGiven = (spec, names) => names.some((name) => given(spec[name]));

// Written some other way than with a, h and k: not judged.
const WRITTEN_ANOTHER_WAY = ['expression', 'equation', 'latex', 'coefficients', 'pieces', 'points', 'c', 'x', 'y', 'value'];
const functionValues = (spec, field) => {
  if (!isObject(spec) || anyGiven(spec, WRITTEN_ANOTHER_WAY)) return [];
  const type = String(spec.type || spec.family || 'linear');
  const straight = type === 'linear' || type === 'line';
  if (straight && anyGiven(spec, ['m', 'slope', 'b', 'intercept'])) {
    return [[['m', 'slope', 'a'], 'm'], [['b', 'intercept', 'k'], 'b']]
      .filter(([names]) => !anyGiven(spec, names)).map(([, name]) => `${field}.${name}`);
  }
  const numbers = type === 'constant' ? ['k'] : ['a', 'h', 'k'];
  return [
    ...numbers.filter((name) => !given(spec[name])).map((name) => `${field}.${name}`),
    ...(type === 'exponential' && !anyGiven(spec, ['base', 'b']) ? [`${field}.base`] : []),
  ];
};
const leftOut = (source, names, field) => (isObject(source) ? names.filter((name) => !given(source[name])).map((name) => `${field}.${name}`) : []);
const functionsAt = (...fields) => (question) => fields.flatMap((field) => functionValues(question[field], field));

const VALUES = {
  functionGraph: functionsAt('functionSpec'),
  graphAnalysis: functionsAt('functionSpec'),
  functionInvestigation: functionsAt('functionSpec'),
  graphStory: functionsAt('functionSpec'),
  functionInvestigation2: functionsAt('function', 'left', 'right'),
  inverseCompositionLab: functionsAt('f', 'g'),
  functionOperationsLab: functionsAt('f', 'g'),
  transformationsLab: functionsAt('function', 'target'),
  systemsWorkspace: (question) => (question.mode !== 'inequalities' || !Array.isArray(question.inequalities) ? []
    : question.inequalities.flatMap((entry, index) => (isObject(entry) && !anyGiven(entry, ['A', 'B', 'C']) ? leftOut(entry, ['m', 'b'], `inequalities[${index}]`) : []))),
  matrixLab: (question) => (question.mode === 'operate' ? ['operation', 'left', 'right'].filter((name) => !given(question[name])) : []),
  radicalWorkshop: (question) => (question.mode === 'toExponent'
    ? ['index', 'power'].filter((name) => !given(question[name]) && !given(question.radical?.[name])) : []),
  signSolutionAnalyzer: (question) => (question.mode === 'radicalSolve' && isObject(question.radicalEquation)
    ? ['radicand', 'rhs'].flatMap((side) => leftOut(question.radicalEquation[side], ['m', 'b'], `radicalEquation.${side}`)) : []),
  intervalNumberLine: (question) => (Array.isArray(question.intervals) ? question.intervals : []).flatMap((interval, index) => (isObject(interval)
    ? [['min', 'minClosed'], ['max', 'maxClosed']].filter(([end, closed]) => Number.isFinite(Number(given(interval[end]) ? interval[end] : NaN)) && interval[closed] === undefined)
      .map(([, closed]) => `intervals[${index}].${closed}`) : [])),
};

export const agreedValuesUsed = (question) => {
  if (!isObject(question)) return [];
  const tool = [question.toolId, question.type].map(String).find((name) => Object.hasOwn(VALUES, name));
  return tool ? VALUES[tool](question) : [];
};

// Where the import stores a line it filled in.
const LINES = {
  functionGraph: ['functionSpec'], graphAnalysis: ['functionSpec'], graphStory: ['functionSpec'], functionInvestigation: ['functionSpec'],
  functionInvestigation2: ['function', 'left', 'right'], inverseCompositionLab: ['f', 'g'],
};
export const lineStoredAsAgreed = (question) => {
  if (!isObject(question)) return [];
  const tool = [question.toolId, question.type].map(String).find((name) => Object.hasOwn(LINES, name));
  return (LINES[tool] || []).flatMap((field) => {
    const line = question[field];
    if (!isObject(line) || (line.type || line.family) !== 'linear') return [];
    return [['m', 1], ['a', 1], ['b', 0], ['k', 0]].filter(([name, value]) => given(line[name]) && Number(line[name]) === value)
      .map(([name, value]) => `${field}.${name} stored as ${value}`);
  });
};

export const drawnOverNumberLine = (question) => isObject(question) && question.type === 'numberLine'
  && !(isObject(question.generator) && (given(question.generator.targetRange) || isObject(question.generator.parameters)))
  && (['answer', 'target', 'correctAnswer'].some((name) => given(question[name])) || (Array.isArray(question.choices) && question.choices.length > 0));
