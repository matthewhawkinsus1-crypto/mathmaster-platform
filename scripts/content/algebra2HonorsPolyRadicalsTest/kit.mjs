import '../../lib/operatorLoadGuard.mjs';
/*
 * THE SHAPES EVERY SECURE FAMILY OF THE ALGEBRA II HONORS POLYNOMIALS &
 * RADICALS UNIT TEST REPEATS.
 *
 * A family is a server-only bank document (functions/seeds/secureAssessments/
 * algebra2_honors_polynomials_radicals_test.json) whose `variants` are worked
 * out here, one by one, with whole-number arithmetic. Every version carries the
 * same supports, because the same family serves three surfaces:
 *
 *   the secure Test and Retest   the prompt and the answer boxes only;
 *   Corrections                  attempt feedback, then a hint from the second
 *                                miss, then the worked solution once the item
 *                                closes (pathSolutionSupport.mjs);
 *   the released Test review     the worked solution.
 *
 * `version` refuses a version that lacks any of them, and writes the math three
 * ways: TeX for the prompt (rendered), a compact key for the grader, and plain
 * Unicode for the worked solution (which is shown as text).
 */

const fail = (message) => { throw new Error(message); };

export const gcd = (a, b) => {
  let x = Math.abs(a); let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
};
export const range = (low, high) => Array.from({ length: high - low + 1 }, (_, index) => low + index);

/* --------------------------------------------------------------- writing math */

const SUPERSCRIPT = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
const sup = (value) => String(value).split('').map((char) => SUPERSCRIPT[char] ?? char).join('');

/** x^e in a mode: 'tex' (x^{12}), 'key' (x^12) or 'plain' (x¹²). e = 0 is empty, e = 1 is x. */
export const power = (variable, exponent, mode) => {
  if (exponent === 0) return '';
  if (exponent === 1) return variable;
  if (mode === 'plain') return `${variable}${sup(exponent)}`;
  if (mode === 'tex') return `${variable}^{${exponent}}`;
  return `${variable}^${exponent}`;
};

/**
 * A sum of terms, each [coefficient, letters], in the order given. Zero terms
 * are left out, a coefficient of ±1 before letters is not written, and a minus
 * is a minus: never "+ −3", "1x" or "+ 0".
 */
export const terms = (list, mode) => {
  const parts = [];
  list.forEach(([coefficient, letters = '']) => {
    if (coefficient === 0) return;
    const size = Math.abs(coefficient);
    const body = letters ? `${size === 1 ? '' : size}${letters}` : String(size);
    if (!parts.length) parts.push(`${coefficient < 0 ? (mode === 'plain' ? '−' : '-') : ''}${body}`);
    else if (mode === 'key') parts.push(`${coefficient < 0 ? '-' : '+'}${body}`);
    else parts.push(` ${coefficient < 0 ? (mode === 'plain' ? '−' : '-') : '+'} ${body}`);
  });
  return parts.length ? parts.join('') : '0';
};

/** A polynomial in one letter from its coefficients, highest power first. */
export const poly = (coefficients, mode, variable = 'x') => {
  const degree = coefficients.length - 1;
  return terms(coefficients.map((coefficient, index) => [coefficient, power(variable, degree - index, mode)]), mode);
};

/** The polynomial in brackets, for a factor: (x - 3), (2x + 1). */
export const factor = (coefficients, mode, variable = 'x') => `(${poly(coefficients, mode, variable)})`;

/** Product of two coefficient lists. */
export const multiply = (left, right) => {
  const out = Array(left.length + right.length - 1).fill(0);
  left.forEach((a, i) => right.forEach((b, j) => { out[i + j] += a * b; }));
  return out;
};
export const multiplyAll = (...lists) => lists.reduce((product, next) => multiply(product, next), [1]);
export const add = (left, right) => {
  const size = Math.max(left.length, right.length);
  const pad = (list) => [...Array(size - list.length).fill(0), ...list];
  return pad(left).map((value, index) => value + pad(right)[index]);
};
export const evaluate = (coefficients, x) => coefficients.reduce((total, coefficient) => total * x + coefficient, 0);

/** Synthetic division by x - r: the bottom row, then the quotient and remainder. */
export const synthetic = (coefficients, r) => {
  const row = [];
  coefficients.forEach((coefficient, index) => row.push(index === 0 ? coefficient : coefficient + r * row[index - 1]));
  return { row, quotient: row.slice(0, -1), remainder: row.at(-1) };
};

/** x - r written as it is read: x - 3, x + 2. */
export const xMinus = (r, mode) => poly([1, -r], mode);

/** A fraction a/b in lowest terms, as a number key ("-5/2", "4"). */
export const fractionKey = (numerator, denominator) => {
  if (denominator === 0) fail('division by zero');
  const g = gcd(numerator, denominator) || 1;
  let n = numerator / g; let d = denominator / g;
  if (d < 0) { n = -n; d = -d; }
  return d === 1 ? String(n) : `${n}/${d}`;
};
/** The same fraction for a student to read: 5/2, −1/8, 4. */
export const fractionPlain = (numerator, denominator) => fractionKey(numerator, denominator).replace('-', '−');

/** {a, b, c} for a set box, in increasing order. */
export const setKey = (values) => `{${[...values].sort((a, b) => a.value - b.value).map((entry) => entry.key).join(',')}}`;
export const setPlain = (values) => `{${[...values].sort((a, b) => a.value - b.value).map((entry) => entry.key.replace('-', '−')).join(', ')}}`;
export const num = (value) => ({ value, key: String(value) });
export const frac = (numerator, denominator) => ({ value: numerator / denominator, key: fractionKey(numerator, denominator) });

/* -------------------------------------------------------------- answer boxes */

export const expressionField = (id, label, expected, extra = {}) => ({ id, label, inputProfile: 'expression', expected, ...extra });
export const factoredField = (id, label, expected) => expressionField(id, label, expected, { equivalence: 'factoredForm' });
export const simplestField = (id, label, expected) => expressionField(id, label, expected, { equivalence: 'simplestRadicalForm' });
export const numberField = (id, label, expected) => ({ id, label, inputProfile: 'number', expected: String(expected) });
export const setField = (id, label, expected) => ({
  id, label, inputProfile: 'set', equivalence: 'numericSet', expected, placeholder: '{value, value, …}',
});
const optionId = (option) => option.toLowerCase().replace(/[^a-z0-9]+/g, '-');
/** `expected` names the option as the student reads it; the key is stored as its id, which is what the server compares. */
export const choiceField = (id, label, options, expected) => {
  if (!options.includes(expected)) fail(`${id}: "${expected}" is not an option.`);
  return {
    id, label, inputProfile: 'choice', expected: optionId(expected),
    choices: options.map((option) => ({ id: optionId(option), label: option })),
  };
};

/**
 * A key in plain function spelling: sqrt(2y), cbrt(4)/2, (9+9sqrt(3))/2,
 * root(5)(2x), x^(13/6). It is never LaTeX, which would show as code once
 * answers are released (tests/platform/lessonMathRendering), and its words
 * are the ones the secure keypad audit reads as what a phone pad types
 * (tests/platform/secureExpressionEquationKeypad). The secure grader reads it
 * exactly as it reads the editor's LaTeX (tests/platform/algebra2HonorsPolynomialsRadicalsTest).
 */
const SINGLE = /^(?:\d+|[a-z]|(?:sqrt|cbrt)\(\d+\))$/;
export const readableKey = (tex) => {
  let value = String(tex);
  for (let previous = ''; previous !== value;) {
    previous = value;
    value = value
      .replace(/\\sqrt\[3\]\{([^{}]*)\}/g, (_, inner) => `cbrt(${inner})`)
      .replace(/\\sqrt\{([^{}]*)\}/g, (_, inner) => `sqrt(${inner})`)
      .replace(/\\sqrt\[(\d+)\]\{([^{}]*)\}/g, (_, index, inner) => `root(${index})(${inner})`)
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, top, bottom) => `${/^(?:[\w^|]|(?:sqrt|cbrt)\(\w+\))+$/.test(top) ? top : `(${top})`}/${SINGLE.test(bottom) ? bottom : `(${bottom})`}`)
      .replace(/\^\{([^{}]*)\}/g, (_, exponent) => (/^-?\d+$/.test(exponent) ? `^${exponent}` : `^(${exponent})`));
  }
  if (/[\\{}]/.test(value)) fail(`a key still holds LaTeX: ${tex} → ${value}`);
  // A letter before a function name is a product, written apart: 2x root(5)(2x), y sqrt(3y).
  return value.replace(/([A-Za-z])(sqrt|cbrt|root)\(/g, '$1 $2(');
};

/* ------------------------------------------------------------------ versions */

/**
 * One version of a family. Everything is required: the prompt and its boxes,
 * two or three hints (none may contain a digit, so no hint can state an
 * answer), feedback for the first misses, and the worked solution.
 */
export const version = ({ prompt, fields, hints, feedback, misconceptions = [], solution }) => {
  if (!prompt || !/\$[^$]+\$/.test(prompt)) fail(`a prompt states its mathematics in $…$: ${prompt}`);
  if (!Array.isArray(fields) || !fields.length) fail(`${prompt}: no answer boxes.`);
  if (!Array.isArray(hints) || hints.length < 2 || hints.length > 3) fail(`${prompt}: two or three hints.`);
  hints.forEach((hint) => { if (/\d/.test(hint)) fail(`a hint states no number, so it cannot state an answer: ${hint}`); });
  if (!Array.isArray(feedback) || feedback.length < 2) fail(`${prompt}: feedback for the first two misses.`);
  const [headline, reasoning, answerSummary, commonError] = solution || [];
  if (!headline || !Array.isArray(reasoning) || reasoning.length < 2 || reasoning.length > 8 || !answerSummary || !commonError) {
    fail(`${prompt}: a worked solution is [headline, [2 to 8 steps], answer, usual mistake].`);
  }
  if (misconceptions.length > 6) fail(`${prompt}: at most six misconception messages.`);
  return {
    prompt,
    responseFields: fields.map((box) => (box.inputProfile === 'expression' ? { ...box, expected: readableKey(box.expected) } : box)),
    supportHints: hints,
    attemptFeedback: feedback,
    // A slip is matched as typed: in the editor's LaTeX and in the readable spelling.
    ...(misconceptions.length ? { misconceptions: misconceptions.map(([match, message]) => ({ match: [...new Set([].concat(match).flatMap((entry) => [entry, readableKey(entry)]))], message })) } : {}),
    solutionReview: { headline, reasoning, answerSummary, commonError },
  };
};

/**
 * A family: the bank document the blueprint names. Its first version is also
 * its base (the platform merges a version over the base), and every version is
 * kept distinct.
 */
export const family = ({ id, familyVersion = 1, standard, secondary = [], label, dok = 2, band = 3, versions, limit = 96 }) => {
  const seen = new Set();
  const distinct = versions.filter((entry) => {
    if (seen.has(entry.prompt)) return false;
    seen.add(entry.prompt);
    return true;
  });
  // Spread the kept versions across the whole parameter range, never the first
  // `limit` of a loop (which would keep only the smallest numbers).
  const step = distinct.length / Math.min(limit, distinct.length);
  const kept = Array.from({ length: Math.min(limit, distinct.length) }, (_, index) => distinct[Math.floor(index * step)]);
  if (kept.length < 24) fail(`${id}: only ${kept.length} distinct versions; a class needs more.`);
  return {
    id,
    familyId: `mathmaster:a2h-polynomials-radicals-test:${id}`,
    familyVersion,
    courseId: 'algebra2',
    active: true,
    validated: true,
    questionType: 'response',
    activityRole: 'test',
    label,
    dok,
    difficultyBand: band,
    representation: 'symbolic',
    taskType: dok >= 3 ? 'reasoning' : 'procedural',
    assessedConstruct: standard,
    alignmentKeys: [`texas:${standard}`, ...secondary.map((code) => `texas:${code}`)],
    calculatorPolicy: 'scientific',
    ...kept[0],
    variants: kept,
  };
};

/** The same text with its TeX turned into what a student reads. */
export const plainMath = (tex) => String(tex)
  .replace(/\\left|\\right/g, '')
  .replace(/\\cdot/g, '·')
  .replace(/\\sqrt\[3\]\{([^{}]+)\}/g, (_, inner) => `∛${inner.length > 1 ? `(${inner})` : inner}`)
  .replace(/\\sqrt\[4\]\{([^{}]+)\}/g, (_, inner) => `∜${inner.length > 1 ? `(${inner})` : inner}`)
  .replace(/\\sqrt\[(\d+)\]\{([^{}]+)\}/g, (_, index, inner) => `${sup(index)}√${inner.length > 1 ? `(${inner})` : inner}`)
  .replace(/\\sqrt\{([^{}]+)\}/g, (_, inner) => `√${inner.length > 1 ? `(${inner})` : inner}`)
  .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, (_, top, bottom) => `${/^[\w√∛∜|]+$/.test(top) ? top : `(${top})`}/${/^[\w√]+$/.test(bottom) ? bottom : `(${bottom})`}`)
  .replace(/\^\{([^{}]+)\}/g, (_, exponent) => (/^-?\d+$/.test(exponent) ? sup(exponent) : `^(${exponent})`))
  .replace(/\^(-?\d+)/g, (_, exponent) => sup(exponent))
  .replace(/(\d|\))-/g, '$1 − ')
  .replace(/\+/g, ' + ')
  .replace(/\s+/g, ' ')
  .replace(/\( /g, '(')
  .replace(/ \)/g, ')')
  .replace(/-/g, '−')
  .trim();
