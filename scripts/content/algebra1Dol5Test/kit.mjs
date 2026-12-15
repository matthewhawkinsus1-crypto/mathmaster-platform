/*
 * THE SHAPES EVERY SECURE FAMILY OF THE ALGEBRA I DOL #5 TEST REPEATS.
 *
 * A family is a server-only bank document (functions/seeds/secureAssessments/
 * algebra1_dol5_test.json) whose `variants` are worked out here, one by one,
 * with whole-number arithmetic. The same family serves three surfaces:
 *
 *   the secure Test and Retest   the prompt, the stimulus and the answer boxes;
 *   Corrections                  attempt feedback, then a hint from the second
 *                                miss, then the worked solution once the item
 *                                closes (functions/shared/pathSolutionSupport.mjs);
 *   the released Test review     the worked solution.
 *
 * Modelled on scripts/content/algebra2HonorsPolyRadicalsTest/kit.mjs. The math
 * is written as a student reads it (−3, not -3) in prompts and solutions, and
 * as the grader reads it (-3) in keys.
 */

const fail = (message) => { throw new Error(message); };

export const gcd = (a, b) => {
  let x = Math.abs(a); let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
};
export const range = (low, high, step = 1) => {
  const out = [];
  for (let value = low; value <= high; value += step) out.push(value);
  return out;
};

/* --------------------------------------------------------------- writing math */

/** A number as a student reads it: −3. */
export const N = (value) => (value < 0 ? `−${-value}` : String(value));
/** A number in brackets when it is negative, for a substitution: (−3). */
export const P = (value) => (value < 0 ? `(−${-value})` : String(value));
/** A term after another one: "+ 3" or "− 3". */
export const signed = (value) => (value < 0 ? `− ${-value}` : `+ ${value}`);
/** m·x as written: x, −x, 3x, −3x. */
export const cx = (m, letter = 'x') => (m === 1 ? letter : m === -1 ? `−${letter}` : `${N(m)}${letter}`);
/** mx + b as a student reads it; b = 0 is left out. */
export const lin = (m, b, letter = 'x') => (b === 0 ? cx(m, letter) : `${cx(m, letter)} ${signed(b)}`);
/** mx + b as the grader reads it: 3x-4, -x+2. */
export const linKey = (m, b) => `${m === 1 ? '' : m === -1 ? '-' : m}x${b === 0 ? '' : b > 0 ? `+${b}` : b}`;

/** A fraction in lowest terms, as a key: "-5/2", "4". */
export const fracKey = (numerator, denominator) => {
  if (denominator === 0) fail('division by zero');
  const g = gcd(numerator, denominator) || 1;
  let n = numerator / g; let d = denominator / g;
  if (d < 0) { n = -n; d = -d; }
  return d === 1 ? String(n) : `${n}/${d}`;
};
/** The same fraction for a student to read: −5/2. */
export const fracPlain = (numerator, denominator) => fracKey(numerator, denominator).replace('-', '−');

/* -------------------------------------------------------------- answer boxes */

export const numberField = (id, label, expected, extra = {}) => ({ id, label, inputProfile: 'number', expected: String(expected), ...extra });
export const setField = (id, label, values) => ({
  id, label, inputProfile: 'set', equivalence: 'numericSet', expected: `{${values.join(',')}}`, placeholder: '{value, value, …}',
});
export const pairField = (id, label, x, y) => ({ id, label, inputProfile: 'orderedPair', expected: `(${x},${y})`, placeholder: '(x, y)' });
export const equationField = (id, label, expected, placeholder = 'y = mx + b') => ({
  id, label, inputProfile: 'equation', equivalence: 'polynomialRelation', expected, placeholder,
});
export const inequalityField = (id, label, expected) => ({ id, label, inputProfile: 'inequality', expected, placeholder: 'an inequality in x' });

/* ---------------------------------------------------------------- stimuli */

export const tableStimulus = (headers, rows, title) => ({
  kind: 'table', ...(title ? { title } : {}), table: { headers, rows: rows.map((cells) => ({ cells: cells.map((cell) => (typeof cell === 'number' ? N(cell) : cell)) })) },
});
export const panels = (...list) => ({ kind: 'panels', panels: list });

/**
 * A graph to read. Each line is drawn through two of its own grid points
 * (exact, so the line is exactly the one the key describes), and is labelled
 * when there is more than one. `readCoordinates` keeps the plane from reading
 * points out: reading the graph is the task. The description is what a screen
 * reader hears while the question can be answered, so it says what is drawn
 * and never where.
 */
export const graphStimulus = ({ xMin, xMax, yMin, yMax, xTickStep = 1, yTickStep = 1, xAxisLabel = 'x', yAxisLabel = 'y', lines, description }) => ({
  kind: 'graph',
  graph: {
    xMin, xMax, yMin, yMax, xAxisLabel, yAxisLabel, xTickStep, yTickStep,
    readCoordinates: true,
    ariaLabel: `Graph with horizontal axis ${xAxisLabel} and vertical axis ${yAxisLabel}`,
    accessibleDescription: description,
    lines: lines.map(({ points, label }) => {
      if (points.length !== 2 || points.flat().some((value) => !Number.isInteger(value))) fail(`a line is drawn through two grid points: ${JSON.stringify(points)}`);
      return { ...(label ? { label } : {}), points: points.map(([x, y]) => ({ x, y })) };
    }),
  },
});

/* ------------------------------------------------------------------ versions */

/**
 * One version of a family. Everything is required: the prompt and its boxes,
 * two or three hints (none may contain a digit, so no hint can state an
 * answer), feedback for the first two misses, and the worked solution.
 */
export const version = ({ prompt, stimulus = null, fields, hints, feedback, solution }) => {
  if (!prompt) fail('a version needs a prompt.');
  if (/\s{2}|undefined|NaN|\+ −|− −|\b1x\b|−1x\b/.test(prompt)) fail(`a prompt reads wrong: ${prompt}`);
  if (!Array.isArray(fields) || !fields.length) fail(`${prompt}: no answer boxes.`);
  if (!Array.isArray(hints) || hints.length < 2 || hints.length > 3) fail(`${prompt}: two or three hints.`);
  hints.forEach((hint) => { if (/\d/.test(hint)) fail(`a hint states no number, so it cannot state an answer: ${hint}`); });
  if (!Array.isArray(feedback) || feedback.length < 2) fail(`${prompt}: feedback for the first two misses.`);
  const [headline, reasoning, answerSummary, commonError] = solution || [];
  if (!headline || !Array.isArray(reasoning) || reasoning.length < 2 || reasoning.length > 8 || !answerSummary || !commonError) {
    fail(`${prompt}: a worked solution is [headline, [2 to 8 steps], answer, usual mistake].`);
  }
  const text = JSON.stringify([headline, reasoning, answerSummary, commonError]);
  if (/undefined|NaN|\+ −|− −|\s{2}/.test(text)) fail(`a worked solution reads wrong: ${text}`);
  return {
    prompt,
    responseFields: fields,
    stimulus: stimulus || {},
    supportHints: hints,
    attemptFeedback: feedback,
    solutionReview: { headline, reasoning, answerSummary, commonError },
  };
};

/**
 * A place's two parallel families: the bank documents a blueprint target
 * names. The distinct versions are spread across the whole parameter range
 * (never the first `limit` of a loop) and dealt alternately into form A and
 * form B, so the two are parallel and share no version. Corrections practise,
 * and the Retest asks, on the form the student did not see
 * (functions/shared/testCycleCorrections.mjs, testCycleIssuance.mjs), so a
 * student never meets the same version twice. Each form's first version is
 * also its base (the platform merges a version over the base).
 */
export const family = ({ id, standard, secondary = [], label, dok = 2, band = 3, representation = 'symbolic', versions, limit = 96 }) => {
  const seen = new Set();
  const distinct = versions.filter((entry) => {
    const identity = JSON.stringify([entry.prompt, entry.stimulus]);
    if (seen.has(identity)) return false;
    seen.add(identity);
    return true;
  });
  const step = distinct.length / Math.min(limit, distinct.length);
  const kept = Array.from({ length: Math.min(limit, distinct.length) }, (_, index) => distinct[Math.floor(index * step)]);
  const forms = [['a', kept.filter((_, index) => index % 2 === 0)], ['b', kept.filter((_, index) => index % 2 === 1)]];
  return forms.map(([form, list]) => {
    if (list.length < 24) fail(`${id}_${form}: only ${list.length} distinct versions; a class needs more.`);
    return {
      id: `${id}_${form}`,
      familyId: `mathmaster:a1-dol5-test:${id}_${form}`,
      familyVersion: 1,
      courseId: 'algebra1',
      active: true,
      validated: true,
      questionType: 'response',
      activityRole: 'test',
      label: `${label} (form ${form.toUpperCase()})`,
      dok,
      difficultyBand: band,
      representation,
      taskType: dok >= 3 ? 'reasoning' : 'procedural',
      assessedConstruct: standard,
      alignmentKeys: [`texas:${standard}`, ...secondary.map((code) => `texas:${code}`)],
      calculatorPolicy: 'graphing',
      ...list[0],
      variants: list,
    };
  });
};
