/*
 * WHAT A LESSON'S QUESTIONS STATE, IN EVERY VERSION A STUDENT COULD BE GIVEN:
 * the lines (equations and inequalities in two letters), and the points and
 * numbers that are answers. fixedExample.js asks it whether an example's line
 * or crossing point is one of them.
 *
 *   lessonFacts(questions)                 → facts, kept for the same list
 *   lineIsStated(facts, { a, b, c })       → a·x + b·y + c = 0 is, or may be, in a version
 *   pointIsAnswer(facts, [x, y])           → the point is, or may be, an answer
 *
 * A question whose numbers vary is read one of two ways:
 *   listed   every version it has, where they are few enough to list;
 *   ranged   otherwise, a template in the lesson: each blank is the RANGE of
 *            numbers it can hold, worked out from the template's own rules. A
 *            range holds every version and some that are none, so the answer
 *            can be "may be" for a line no student meets, never "no" for one
 *            a student does.
 * What can be read neither way states anything: every line and point "may be".
 *
 * Pure: no React, no I/O, no clock.
 */
import { buildFamilyQuestion, buildParameterSpace, decodeParameterIndex, evaluateFamilyCandidate, familyStrata } from '../../../../functions/shared/questionFamilyEngine.mjs';
import { resolveQuestionFamilyDefinition } from '../../../../functions/shared/questionFamilyInstance.mjs';
import { orderDerivedExpressions } from '../../../../functions/shared/pathQuestionGeneration.mjs';
import { describeQuestionVariability, VARIABILITY } from '../../../../functions/shared/questionVariability.mjs';
import { questionAnswerValues } from '../hints/questionHints.js';

// Candidates looked at for one question before it is read by ranges instead. A
// platform family refuses most of its candidates at once, a template works out each.
export const LISTED_CANDIDATES = Object.freeze({ platform: 80000, template: 10000 });

const EPS = 1e-9;
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);

/* --------------------------------------------------------------- a range */

const range = (lo, hi, whole) => ({ lo, hi, whole });
const just = (value) => range(value, value, Number.isInteger(value));
const ANY = Object.freeze(range(-Infinity, Infinity, false));
const single = (box) => box.lo === box.hi;
const zero = (box) => box.lo === 0 && box.hi === 0;
const plus = (p, q) => range(p.lo + q.lo, p.hi + q.hi, p.whole && q.whole);
const minus = (p) => range(-p.hi || 0, -p.lo || 0, p.whole);
// 0 times anything is 0: an unbounded range times 0 is not a number otherwise.
const product = (u, v) => (u === 0 || v === 0 ? 0 : u * v);
const times = (p, q) => {
  const ends = [product(p.lo, q.lo), product(p.lo, q.hi), product(p.hi, q.lo), product(p.hi, q.hi)];
  return range(Math.min(...ends), Math.max(...ends), p.whole && q.whole);
};
const over = (p, q) => {
  if (q.lo <= 0 && q.hi >= 0) return ANY;
  const ends = [p.lo / q.lo, p.lo / q.hi, p.hi / q.lo, p.hi / q.hi];
  if (ends.some(Number.isNaN)) return ANY;
  return range(Math.min(...ends), Math.max(...ends), single(p) && single(q) && Number.isInteger(ends[0]));
};
const NEAR = 1e-6;
const holds = (box, value) => value >= box.lo - NEAR && value <= box.hi + NEAR && (!box.whole || Math.abs(value - Math.round(value)) < NEAR);

/* ------------------------------------------------------- reading a statement */

// { x, y, one }: x·(letter) + y·(letter) + one, each a range.
const NONE = just(0);
const constant = (box) => ({ x: NONE, y: NONE, one: box });
const add = (p, q) => ({ x: plus(p.x, q.x), y: plus(p.y, q.y), one: plus(p.one, q.one) });
const scale = (p, box) => ({ x: times(p.x, box), y: times(p.y, box), one: times(p.one, box) });
const negate = (p) => ({ x: minus(p.x), y: minus(p.y), one: minus(p.one) });
const isConstant = (p) => zero(p.x) && zero(p.y);

const TOKEN = /\s*(?:(\d+(?:\.\d+)?|\.\d+)|@([A-Za-z_]\w*)@|([a-z])|([-+*/()]))/iy;

/**
 * One side of a statement, or null where it is not straight-line arithmetic.
 * `scope` holds the ranges of the blanks; `letters` the two variables, x first.
 * `others`: any other letter is a number too (the k of y = 2x + k): the one it
 * holds for that letter, or one not told.
 */
const readSide = (source, letters, scope, others = null) => {
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < source.trimEnd().length) {
    const match = TOKEN.exec(source);
    if (!match) return null;
    if (match[1] !== undefined) tokens.push({ value: constant(just(Number(match[1]))) });
    else if (match[2] !== undefined) tokens.push({ value: constant(scope[match[2]] || ANY) });
    else if (match[3] !== undefined) {
      const letter = match[3];
      if (letter === letters[0]) tokens.push({ value: { x: just(1), y: NONE, one: NONE } });
      else if (letter === letters[1]) tokens.push({ value: { x: NONE, y: just(1), one: NONE } });
      else if (others) tokens.push({ value: constant(others[letter] || ANY) });
      else return null;
    } else tokens.push({ op: match[4] });
  }
  let at = 0;
  let failed = false;
  const opIs = (...ops) => ops.includes(tokens[at]?.op);
  let sum;
  const atom = () => {
    const token = tokens[at];
    if (!token) { failed = true; return constant(ANY); }
    if (token.value) { at += 1; return token.value; }
    if (token.op === '-') { at += 1; return negate(atom()); }
    if (token.op === '+') { at += 1; return atom(); }
    if (token.op === '(') {
      at += 1;
      const inner = sum();
      if (!opIs(')')) failed = true;
      at += 1;
      return inner;
    }
    failed = true;
    return constant(ANY);
  };
  const term = () => {
    let left = atom();
    while (at < tokens.length && !failed) {
      const divides = opIs('/');
      if (opIs('*', '/')) at += 1;
      else if (!(tokens[at].value || opIs('('))) break;
      const right = atom();
      if (divides) {
        if (!isConstant(right)) { failed = true; break; }
        left = { x: over(left.x, right.one), y: over(left.y, right.one), one: over(left.one, right.one) };
      } else if (isConstant(right)) left = scale(left, right.one);
      else if (isConstant(left)) left = scale(right, left.one);
      else failed = true;
    }
    return left;
  };
  sum = () => {
    let left = term();
    while (opIs('+', '-') && !failed) {
      const taken = tokens[at].op === '-';
      at += 1;
      const right = term();
      left = add(left, taken ? negate(right) : right);
    }
    return left;
  };
  if (!tokens.length) return null;
  const value = sum();
  return failed || at !== tokens.length ? null : value;
};

// How a filled blank reads in place: {{m|coef}} leads a letter, {{b|signed}} and {{b|term}} carry their own sign.
const blanksAsNames = (text) => text.replace(/\{\{\s*([A-Za-z_]\w*)\s*(?:\|\s*(\w+)\s*)?\}\}/g, (_, name, format) => (
  format === 'signed' || format === 'term' ? `+(@${name}@)` : format === 'xterm' ? `+(@${name}@)x` : `(@${name}@)`));

// The kx of kx + 3y = 27 is two letters, not a word.
const lettersApart = (text) => text.replace(/(?<![A-Za-z@_])([A-Za-z])([xy])(?=\s*[-−–+=<>≤≥])/g, '$1*$2');
const PARTS = Object.freeze({ '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅕': '1/5', '⅖': '2/5', '⅗': '3/5', '⅘': '4/5', '⅙': '1/6', '⅚': '5/6' });
const plain = (text) => {
  let out = text.replace(/\\\\|&/g, '\n').replace(/\\(?:begin|end)\s*\{[^{}]*\}/g, '\n').replace(/\\(?:text|mathrm|textbf|mathbf)\s*\{([^{}]*)\}/g, ' $1 ').replace(/\\(?:sqrt|log|ln)(?![a-z])/g, '√').replace(/_{2,}/g, '?')
    .replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚]/g, (part) => `(${PARTS[part]})`).replace(/\$/g, ' ').replace(/\\(?:left|right|,|;|!|quad|qquad)/g, ' ')
    .replace(/\\leq?(?![a-z])/g, '≤').replace(/\\geq?(?![a-z])/g, '≥').replace(/\\lt(?![a-z])/g, '<').replace(/\\gt(?![a-z])/g, '>')
    .replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/[−–]/g, '-').replace(/\\cdot|\\times|[·×]/g, '*');
  for (let pass = 0; pass < 3; pass += 1) out = out.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))');
  out = lettersApart(out);
  // f(x) = … is y = …
  return out.replace(/\b[a-z]\s*\(\s*[a-z]\s*\)/gi, 'y');
};

const WORD = /(?<![@A-Za-z_])[A-Za-z]{2,}(?![A-Za-z_@])/g;
const RELATION = /[=<>≤≥]/;
// A power, a root, an absolute value: not a line. Nor is a letter under a bar (y = 3/x), or a term said by the one before it (f(n - 1)).
const CURVED = /[a-z]\s*\(\s*[a-z]\s*[-+]\s*\d+\s*\)|[\^|√²³⁴]|\/\s*\(?\s*[a-z]\b/i;
// A statement that is not a line and not a curve: it cannot be told, so every line in its letters may be the one it states.
const unread = (used) => ({ x: used.includes('y') && !used.includes('x') ? NONE : ANY, y: used.includes('x') && !used.includes('y') ? NONE : ANY, one: ANY });

// A question with thousands of versions writes the same few pieces again and again: each is read once.
const remembered = (read) => {
  const known = new Map();
  return (text) => {
    if (!known.has(text)) {
      if (known.size > 20000) known.clear();
      known.set(text, read(text));
    }
    return known.get(text);
  };
};

const SENTENCE = /^\s*(?:-\s*)?(?:[()'"’”“‘\s]|\b[A-Za-z]\b)*(?:-\s*)?$/;
/**
 * A side as it stands in a sentence: "a" before it, "(" or "—" after it. The
 * longest part next to the relation sign that reads, or null.
 */
const readInSentence = (side, letters, scope, told, before) => {
  const whole = readSide(side, letters, scope);
  if (whole) return whole;
  const breaks = [...side.matchAll(/[\s()]/g)].map((match) => match.index);
  for (const at of before ? breaks : breaks.reverse()) {
    const [part, rest] = before ? [side.slice(at + 1), side.slice(0, at + 1)] : [side.slice(0, at), side.slice(at)];
    // What is left out is the sentence's, never the statement's: brackets, marks and lone letters, and no sign that joins it.
    if (!SENTENCE.test(rest) || (before ? /^\s*[-+*/]/.test(part) && /\w/.test(rest) : /[-+*/]\s*$/.test(part) && /\w/.test(rest))) continue;
    const read = readSide(part, letters, scope);
    if (read) return read;
  }
  return readSide(side, letters, scope, told);
};

/** Every line a text states, as { x, y, one } with the statement equal to 0; `unread` where one could not be told. */
const linesIn = (text, scope, told = {}) => {
  const found = [];
  if (!RELATION.test(text) && !/\\[lg]/.test(text)) return found;
  for (const piece of plain(blanksAsNames(text)).replace(WORD, '\n').split(/[\n,;:?!—→⇒]|\.(?!\d)/)) {
    const sides = piece.split(/[=<>≤≥]/).map((side) => side.trim());
    if (sides.length < 2 || sides.some((side) => !/[\w]/.test(side))) continue;
    if (CURVED.test(piece)) continue;
    const used = [...new Set(piece.replace(/@\w+@/g, '').match(/[a-z]/gi) || [])];
    if (!used.length) continue;
    // No number, and more letters than two: a form ("y = mx + b"), which states no line. "y = x" is a line.
    if (!/[\d@]/.test(piece) && used.length !== 2) continue;
    if (used.length > 2) {
      // "a", "I" or a name beside the statement; three letters that are all in it are not a line on a plane.
      if (used.includes('x') || used.includes('y')) used.splice(0, used.length, 'x', 'y');
      else continue;
    }
    // Two letters that are not x and y: the one alone on a side is the y.
    const letters = used.every((letter) => letter === 'x' || letter === 'y') ? ['x', 'y']
      : used.length === 2 ? (sides[0] === used[1] || sides.at(-1) === used[1] ? used : [used[1], used[0]]) : null;
    if (!letters) continue;
    for (let index = 0; index + 1 < sides.length; index += 1) {
      const left = readInSentence(sides[index], letters, scope, told, true);
      const right = readInSentence(sides[index + 1], letters, scope, told, false);
      found.push(left && right ? add(left, negate(right)) : unread(used));
    }
  }
  return found.filter((line) => !(zero(line.x) && zero(line.y)));
};

const pieceLines = remembered((piece) => linesIn(piece, {}));
const PLAIN_BREAK = /[A-Za-z]{2,}|[,;:?!\n—→⇒]|\.(?!\d)/;
const linesOf = (text, scope, told = null) => {
  if (!RELATION.test(text) && !text.includes('\\')) return [];
  if (told || text.includes('{{')) return linesIn(text, scope, told || {});
  return text.includes('\\') ? pieceLines(text) : lettersApart(text).split(PLAIN_BREAK).filter((piece) => RELATION.test(piece)).flatMap(pieceLines);
};

/* ------------------------------------------------------ reading a question */

// What restates the question or names a wrong answer, not what it asks or its answer; and what is no mathematics at all.
const NOT_READ = new Set(['generator', 'variants', 'questionFamily', 'misconceptions', 'supports', 'optionRationales', 'alignments', 'questionWeightBasis', 'questionId', 'id', 'standard', 'teks',
  'solutionReview', 'scaffold', 'guidedNotes', 'directionSteps', 'hints', 'attemptFeedback']);

const readNumber = (value, scope, now = false) => {
  if (typeof value === 'number') return Number.isFinite(value) ? just(value) : null;
  if (typeof value !== 'string' || !/[\d{]/.test(value)) return null;
  if (!now && !value.includes('{{')) return plainNumber(value);
  const read = readSide(plain(blanksAsNames(value)), ['x', 'y'], scope);
  return read && isConstant(read) ? read.one : null;
};
const plainNumber = remembered((text) => readNumber(text, {}, true));
const ofSlope = (m, b) => ({ x: m, y: just(-1), one: b });

const HELD = Object.freeze(['m', 'm1', 'm2', 'slope', 'A', 'orientation']);
/** Lines a question holds as numbers: { m, b }, a system, A·x + B·y = C, a point and a slope, an upright or level line, points in a row. */
const linesHeld = (entry, scope) => {
  const out = [];
  if (HELD.every((key) => entry[key] === undefined)) return out;
  const n = (key) => readNumber(entry[key], scope);
  const pairs = [['m', 'b'], ['m1', 'b1'], ['m2', 'b2'], ['slope', 'yIntercept'], ['slope', 'intercept']];
  for (const [slope, start] of pairs) {
    const [m, b] = [n(slope), n(start)];
    if (m && b) out.push(ofSlope(m, b));
  }
  const [A, B, C] = [n('A'), n('B'), n('C')];
  // Written either as A·x + B·y = C or as A·x + B·y + C = 0: read as both.
  if (A && B && C) out.push({ x: A, y: B, one: C }, { x: A, y: B, one: minus(C) });
  if (entry.orientation === 'vertical') { const at = n('x') || n('value'); if (at) out.push({ x: just(1), y: NONE, one: minus(at) }); }
  if (entry.orientation === 'horizontal') { const at = n('y') || n('value'); if (at) out.push({ x: NONE, y: just(1), one: minus(at) }); }
  const point = placeOf(entry.point, scope);
  const slope = n('slope');
  if (point && slope) out.push(ofSlope(slope, plus(point[1], minus(times(slope, point[0])))));
  return out;
};

function placeOf(value, scope) {
  const pair = Array.isArray(value) ? value : isObject(value) ? (value.x !== undefined && value.y !== undefined ? [value.x, value.y] : Object.values(value)) : null;
  if (pair?.length !== 2) return null;
  const read = pair.map((entry) => readNumber(entry, scope));
  return read.every(Boolean) ? read : null;
}

// A table of two lines has four columns: x and y, then x and y. One of three: each two side by side.
const columnPairs = (entries) => {
  const names = isObject(entries[0]) && entries[0].x === undefined ? Object.keys(entries[0]) : [];
  if (names.length < 3 || names.length > 8 || !entries.every(isObject)) return [entries];
  return names.slice(1).map((name, index) => ({ index, places: entries.map((entry) => [entry[names[index]], entry[name]]) }))
    .filter(({ index }) => names.length % 2 || index % 2 === 0).map(({ places }) => places);
};

/** The line through a run of points or a table's rows, where they are in a row. */
const lineThrough = (entries, scope) => {
  if (entries.length < 2) return null;
  const places = entries.map((entry) => placeOf(entry, scope));
  if (places.some((place) => !place)) return null;
  if (!places.every((place) => place.every(single))) return { x: ANY, y: ANY, one: ANY };
  const [[x1, y1], ...rest] = places.map((place) => place.map((box) => box.lo));
  const other = rest.find(([x, y]) => x !== x1 || y !== y1);
  if (!other) return null;
  const line = { a: other[1] - y1, b: x1 - other[0] };
  const c = -(line.a * x1 + line.b * y1);
  return rest.every(([x, y]) => Math.abs(line.a * x + line.b * y + c) < 1e-6) ? { x: just(line.a), y: just(line.b), one: just(c) } : null;
};

const PAIR = /\(([^(),]+(?:\([^()]*\))?[^(),]*),([^(),]+(?:\([^()]*\))?[^(),]*)\)/g;
const pairsIn = (text, scope) => [...plain(blanksAsNames(text)).matchAll(PAIR)]
  .map(([, one, two]) => [readNumber(one, scope), readNumber(two, scope)]).filter((pair) => pair.every(Boolean));
const plainPairs = remembered((text) => pairsIn(text, {}));
const names = Object.freeze({ x: remembered((name) => /\bx\b/i.test(plain(name))), y: remembered((name) => /\by\b/i.test(plain(name))) });

const keyOf = (a, b, c) => {
  const lead = Math.abs(a) > EPS ? a : b;
  return [a, b, c].map((value) => (Math.round((value / lead) * 1e6) / 1e6 || 0)).join('|');
};
const placeKey = (x, y) => `${Math.round(x * 1e6) / 1e6 || 0}|${Math.round(y * 1e6) / 1e6 || 0}`;

const ASKED = /\bvalue of\s+\$?\s*([a-wz])\s*\$?\s*(?:\?|\.|$|that|makes|in )/;
/** "What is the value of k?" with one box: the k of the question's lines is that answer. As { k: number }, or null. */
const letterAsked = (question, scope) => {
  const letter = ASKED.exec(String(question.prompt ?? ''))?.[1];
  if (!letter || list(question.answerFields).length !== 1) return null;
  const answer = readNumber(question.answerFields[0]?.answer, scope);
  return answer ? { [letter]: answer } : null;
};

/** Reads one question, or one version of it, into the facts. */
const readInto = (facts, question, scope = {}, answers = questionAnswerValues(question)) => {
  const keep = (line) => {
    if (!(single(line.x) && single(line.y) && single(line.one))) { facts.ranges.push(line); return null; }
    const values = [line.x.lo, line.y.lo, line.one.lo];
    facts.lines.add(keyOf(...values));
    return values;
  };
  const keepPlace = (pair) => { if (pair.every(single)) facts.points.add(placeKey(pair[0].lo, pair[1].lo)); else facts.pairs.push(pair); };
  const told = letterAsked(question, scope);
  const walk = (value, key = '') => {
    if (NOT_READ.has(key)) return;
    if (typeof value === 'string') linesOf(value, scope, told).forEach(keep);
    else if (Array.isArray(value)) {
      if (value.length >= 2) columnPairs(value).forEach((places) => { const through = lineThrough(places, scope); if (through) keep(through); });
      value.forEach((entry) => walk(entry));
    } else if (isObject(value)) {
      const [first, second] = linesHeld(value, scope).map(keep);
      // A system the student graphs: where its two lines cross is an answer.
      if (value.m1 !== undefined && first && second) {
        const [[a, b, c], [d, e, f]] = [first, second];
        const turn = a * e - b * d;
        if (Math.abs(turn) > EPS) facts.points.add(placeKey((b * f - c * e) / turn, (c * d - a * f) / turn));
      } else if (value.m1 !== undefined && (first === null || second === null)) facts.pairs.push([ANY, ANY]);
      Object.entries(value).forEach(([name, entry]) => walk(entry, name));
    }
  };
  walk(question);

  // Its answers: a point written as one, or its x and its y in boxes of their own.
  const fields = list(question.answerFields).filter(isObject);
  for (const value of [...answers, ...fields.map((field) => field.answer)]) {
    const text = String(value ?? '');
    if (text.includes('(')) (text.includes('{{') ? pairsIn(text, scope) : plainPairs(text)).forEach(keepPlace);
  }
  const boxed = (letter) => fields.filter((field) => names[letter](String(field.id ?? '')) || names[letter](String(field.label ?? '')))
    .map((field) => readNumber(String(field.answer ?? '').replace(/^\s*[a-z]\s*=\s*/i, ''), scope)).filter(Boolean);
  const ys = boxed('y');
  if (ys.length) boxed('x').forEach((x) => ys.forEach((y) => keepPlace([x, y])));
};

/* ---------------------------------------------------------- the versions */

// A support that narrows a family's numbers for some students: its versions are versions too.
const NARROWING_SUPPORTS = Object.freeze([null, 'reduce-complexity']);

// Every text and number a value holds. A version's own answer is read from its family's: working out what a tool accepts, version by version, takes many seconds.
const textsOf = (value) => (typeof value === 'string' || typeof value === 'number' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(textsOf) : []);

/**
 * Visits every version of one question, as (version, its answers), where they
 * are few enough to list; false, and none visited, where they are not. Visited
 * and not kept: one question can have 58,800.
 */
export const eachVersion = (question, visit, { limit = LISTED_CANDIDATES } = {}) => {
  let visited = 0;
  for (const support of NARROWING_SUPPORTS) {
    const definition = resolveQuestionFamilyDefinition(question, { slotKey: 'every-version', support });
    if (definition.error) return false;
    const { family, constraintValues, tool } = definition;
    if (support && !definition.support) continue;
    // Group by group, not as dealt: the dealt list ends with the shortest group, and what is past its end is still one of the family's.
    const spaces = (family.strata ? familyStrata(family, constraintValues) || [] : [undefined])
      .map((stratum) => buildParameterSpace(family, constraintValues, stratum));
    const size = spaces.reduce((sum, space) => sum + space.size, 0);
    if (!size || size > (definition.reference.scope === 'assignment' ? limit.template : limit.platform)) return false;
    for (const space of spaces) {
      for (let index = 0; index < space.size; index += 1) {
        const { valid, instance } = evaluateFamilyCandidate(family, constraintValues, decodeParameterIndex(space, index));
        if (!valid) continue;
        visited += 1;
        visit(buildFamilyQuestion({ family, instance, constraintValues, authored: question, tool }), textsOf(instance.answer));
      }
    }
  }
  return visited > 0;
};

/** The range of every blank of a template, or null. */
export const blankRanges = (question) => {
  const parameters = question?.generator?.parameters;
  if (!isObject(parameters) || !Object.keys(parameters).length || list(question.variants).length) return null;
  const scope = {};
  for (const [name, spec] of Object.entries(parameters)) {
    const values = list(spec?.values).map(Number);
    if (spec?.type === 'choice') scope[name] = values.length && values.every(Number.isFinite) ? range(Math.min(...values), Math.max(...values), values.every(Number.isInteger)) : ANY;
    else if (Number.isFinite(Number(spec?.min)) && Number.isFinite(Number(spec?.max))) scope[name] = range(Number(spec.min), Number(spec.max), spec.type !== 'decimal');
    else scope[name] = ANY;
  }
  for (const [name, expression] of orderDerivedExpressions(Object.keys(parameters), question.generator.derived).entries) {
    // Names, + − × ÷ and brackets; anything else (a remainder, a function, a power) can be any number.
    const named = String(expression).replace(/[A-Za-z_]\w*/g, (word) => `@${word}@`);
    const read = /@\s*\(/.test(named) ? null : readSide(named, ['', ''], scope);
    scope[name] = read ? read.one : ANY;
  }
  return scope;
};

// Two questions that draw from one platform family under the same settings have the same versions.
const sameVersionsAs = (question) => {
  const { error, reference, constraintValues, tool } = resolveQuestionFamilyDefinition(question, { slotKey: 'every-version' });
  return error || reference.scope === 'assignment' ? null : JSON.stringify([reference.id, reference.version, constraintValues, tool, question.prompt]);
};

const readQuestion = (facts, question, limit) => {
  if (!isObject(question)) return;
  const { mode, canVary } = describeQuestionVariability(question);
  if (!canVary) {
    // A broken family gives no student a question; anything else is the same for everyone.
    if (mode !== VARIABILITY.FAMILY_BROKEN) readInto(facts, question);
    return;
  }
  if (mode === VARIABILITY.FAMILY || mode === VARIABILITY.TEMPLATE) {
    const same = sameVersionsAs(question);
    if (same && facts.read.has(same)) { readInto(facts, question); return; }
    if (eachVersion(question, (version, answers) => readInto(facts, version, {}, answers), { limit })) {
      if (same) facts.read.add(same);
      return;
    }
    const scope = blankRanges(question);
    if (scope) { readInto(facts, question, scope); return; }
  }
  if (mode === VARIABILITY.VARIANTS) { question.variants.forEach((variant) => readInto(facts, { ...question, ...variant })); return; }
  facts.unknown = true;
};

const kept = new WeakMap();

/** What every version of these questions states. Kept for as long as the same list is. `limit`: LISTED_CANDIDATES, or a test's own. */
export const lessonFacts = (questions, { limit = LISTED_CANDIDATES } = {}) => {
  const key = Array.isArray(questions) ? questions : [];
  if (limit === LISTED_CANDIDATES && kept.has(key)) return kept.get(key);
  const facts = { lines: new Set(), ranges: [], points: new Set(), pairs: [], read: new Set(), unknown: false };
  try {
    key.forEach((question) => readQuestion(facts, question, limit));
  } catch {
    facts.unknown = true;
  }
  if (limit === LISTED_CANDIDATES) kept.set(key, facts);
  return facts;
};

/* -------------------------------------------------------------- the asking */

const MOST_WHOLE = 20000;

/** Whether some k ≠ 0 puts (k·a, k·b, k·c) inside the three ranges. */
const reaches = (line, [a, b, c]) => {
  const parts = [[line.x, a], [line.y, b], [line.one, c]];
  if (parts.some(([box, value]) => Math.abs(value) < EPS && !holds(box, 0))) return false;
  const live = parts.filter(([, value]) => Math.abs(value) >= EPS);
  let lo = -Infinity;
  let hi = Infinity;
  for (const [box, value] of live) {
    const ends = [box.lo / value, box.hi / value];
    lo = Math.max(lo, Math.min(...ends));
    hi = Math.min(hi, Math.max(...ends));
  }
  if (lo > hi + NEAR) return false;
  // Whole numbers only take whole numbers: each is tried where there are few enough.
  const counted = live.filter(([box]) => box.whole && box.hi - box.lo < MOST_WHOLE).sort((p, q) => (p[0].hi - p[0].lo) - (q[0].hi - q[0].lo))[0];
  if (!counted) return true;
  for (let value = Math.ceil(counted[0].lo - EPS); value <= counted[0].hi + EPS; value += 1) {
    const k = value / counted[1];
    if (value !== 0 && live.every(([box, part]) => holds(box, k * part))) return true;
  }
  return false;
};

/** Whether a·x + b·y + c = 0 is, or may be, stated by a version of a question. */
export const lineIsStated = (facts, { a, b, c }) => facts.unknown || facts.lines.has(keyOf(a, b, c)) || facts.ranges.some((line) => reaches(line, [a, b, c]));

/** Whether a point is, or may be, an answer in a version of a question. */
export const pointIsAnswer = (facts, [x, y]) => facts.unknown || facts.points.has(placeKey(x, y)) || facts.pairs.some((pair) => holds(pair[0], x) && holds(pair[1], y));
