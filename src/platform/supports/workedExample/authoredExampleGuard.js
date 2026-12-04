/*
 * THE GUARD ON AN EXAMPLE A LESSON WROTE: WHAT COUNTS AS GIVING THE ITEM AWAY.
 *
 *   authoredExampleLeak(question, example) → null | { where, step, text, value, reason }
 *   authoredExampleIsSafe(question, example) → boolean
 *
 * An authored example (`lessonSupports.examples`, examplePlayer.js) used to be
 * held to the guard a built-in sibling passes (similarProblem.js
 * similarExampleIsSafe), which counts a number anywhere: a coordinate, the 2
 * of f(2), the 1 of 1/2. On questions whose answers are several small
 * numbers, an honest example had to be written around four or five digits;
 * "function", "geometric" and "no solution" counted as leaks whatever the
 * example's data; and text was matched as plain text, so "x + 5x = 42" was
 * refused for containing "x = 4" (the Thanksgiving packets, "Worked
 * examples"). The built-in families keep that guard: they draw again when it
 * refuses, so it costs them nothing.
 *
 * An authored example gives the item away, and is not shown, when:
 *
 *   1. it is the item: its problem is the item's prompt, or states one of the
 *      item's own equations or inequalities (siblingGuard.js
 *      sharesItemEquation; an item on the assignment is the player's check);
 *   2. its answer line is one of the item's answers, as text or as a value;
 *   3. it STATES one of the item's number answers AS A RESULT: the last side
 *      of a relation a step concludes ("m = 6/2 = 3", "x > 4"), the value
 *      after "is", "are", "equals", "gives", "makes" or "becomes" ("the slope
 *      is 3"), a value standing alone ("(2, 5)", "48"), or any number in a
 *      clause about the student's own question ("like yours", "this
 *      question"). A point stated as a result counts when it is one of the
 *      item's points, or when each of its coordinates is one of the item's
 *      number answers. Numbers in the example's own problem, and in a step
 *      that only restates that problem's equation, are its givens and never
 *      count;
 *   4. it writes one of the item's other answers ANYWHERE: an equation, an
 *      inequality, an expression or a point is matched on token boundaries,
 *      spaces aside, so "x = 4" is not found in "5x = 42" or "2 + x = 4", and
 *      "(2, 5)" is found in "A(2, 5)" but not in "(12, 5)";
 *   5. it concludes the item's own choice for the item's own data: a word
 *      answer ("geometric", "no solution", "function", a choice label) counts
 *      only when the example's data is the item's — its problem states one of
 *      the item's equations, or its numbers are the item's numbers, or a part
 *      of them (two numbers or more). The words are not compared on their own:
 *      a sibling with other data may reach the same case.
 *
 * `reason` is a sentence for the author (Pre-Flight), never for a student.
 * Pure: no React, no I/O.
 */
import { questionAnswerValues, questionDisplayText } from '../hints/questionHints.js';
import { answerSpellings, sharesItemEquation, statedEquations } from '../families/siblingGuard.js';
import { exampleOnlyAnswers } from './similarProblem.js';

const text = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const close = (a, b) => Math.abs(a - b) < 1e-9;

/* ------------------------------------------------------------ reading text */

const SUPERSCRIPT = Object.freeze({ '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' });

// Mathematics as a student reads it: LaTeX unwrapped (every delimiter MathText
// draws: $…$, \(…\), \[…\]; \text{}, \boxed{} and their kin read as their
// contents), one minus sign, ± for \pm and +/-, ≤ and ≥ for <= and >=, powers
// as ^, and no spaces around operators or brackets.
// A colour and a cancel stroke are how a step is drawn, not what it states
// (a coloured x^4 is x^4, a struck-out x is still the x it was): read as their
// contents, so an equation a coloured step writes is read whole, as a student
// reads it.
const WRAPPERS = /\\(?:text|textrm|textbf|mathrm|mathbf|mathit|operatorname|boxed|fbox|mbox|cancel|bcancel|xcancel)\s*\{([^{}]*)\}/g;
const COLOURED = /\\textcolor\s*\{[^{}]*\}\s*\{([^{}]*)\}/g;
const COLOUR_SWITCH = /\\color\s*\{[^{}]*\}/g;
const plainMath = (value) => {
  let out = text(value).replace(/\$/g, '').replace(/\\[()[\]]/g, ' ').replace(/\\(?:left|right)\s*/g, '').replace(/\\[,;:!]|\\q?quad\b/g, ' ');
  out = out.replace(COLOUR_SWITCH, ' ');
  for (let pass = 0; pass < 4; pass += 1) out = out.replace(WRAPPERS, ' $1 ').replace(COLOURED, ' $1 ');
  out = out.replace(/\\pm\b|\+\s*\/\s*-/g, '±').replace(/\{\s*([-+±]?\s*[\d.]+)\s*\}/g, '$1');
  for (let pass = 0; pass < 4; pass += 1) {
    out = out.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (match, top, bottom) => (
      /^\s*-?[\d.]+\s*$/.test(top) && /^\s*[\d.]+\s*$/.test(bottom) ? `${top.trim()}/${bottom.trim()}` : `(${top})/(${bottom})`));
  }
  return out
    .replace(/\\cdot|\\times|[×*]/g, '·')
    .replace(/\\leq?(?![a-z])/g, '≤').replace(/\\geq?(?![a-z])/g, '≥').replace(/\\neq?(?![a-z])/g, '≠').replace(/\\approx/g, '≈')
    .replace(/<=/g, '≤').replace(/>=/g, '≥')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (run) => `^${[...run].map((character) => SUPERSCRIPT[character]).join('')}`)
    .replace(/\^\{([^{}]*)\}/g, '^$1')
    .replace(/[−–]/g, '-');
};
// Spaces go around an operator, inside a bracket and after a comma; a space
// after a closing bracket or before an opening one stays, so "(2, 5) is" is
// read "(2,5) is", not "(2,5)is".
const squashMath = (value) => plainMath(value).toLowerCase()
  .replace(/\s*([=<>≤≥≠≈+\-·/^|])\s*/g, '$1')
  .replace(/([([{,])\s+/g, '$1')
  .replace(/\s+([)\]},])/g, '$1')
  .replace(/\s+/g, ' ')
  .trim();

// A number: −3, 2.5, .5, 4/3, $14, 25%.
const NUMBER_AT = /^([-+±]?)\s*\$?\s*(\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*(\d+(?:\.\d+)?))?(?:\s*%)?/;
const readNumber = (value) => {
  const match = NUMBER_AT.exec(value);
  if (!match) return null;
  const size = Number(match[2]) / (match[3] === undefined ? 1 : Number(match[3]));
  if (!Number.isFinite(size)) return null;
  // ±4 is 4 and −4: `both` says so.
  return { value: match[1] === '-' ? -size : size, length: match[0].length, ...(match[1] === '±' ? { both: true } : {}) };
};
const POINT_AT = /^\(\s*([-+]?\s*[\d./]+)\s*,\s*([-+]?\s*[\d./]+)\s*\)/;

// What follows a value that stands alone: nothing, punctuation, or a word
// (a unit: "48 dollars", "4 is the solution"), never a letter, a power, a
// bracket or an operator joined to it ("3x", "4 + x", "2^3").
const standsAlone = (rest) => /^(?:\s*$|\s*[.,;:!?)\]]|\s+[a-z]{2,})/i.test(rest);

// A coordinate is a number and nothing else: "(2, 5)", not "(2x, 5)".
const pointOf = (match) => {
  const coordinates = [match[1], match[2]].map((entry) => entry.replace(/\s+/g, '')).map((entry) => ({ entry, read: readNumber(entry) }));
  return coordinates.every(({ entry, read }) => read && read.length === entry.length) ? coordinates.map(({ read }) => read.value) : null;
};

/** The value a piece of text opens with, when it stands alone: { number } or { point }, with the text after it; or null. */
const leadingValue = (piece) => {
  const value = text(piece);
  const point = POINT_AT.exec(value);
  if (point) {
    const coordinates = pointOf(point);
    const rest = value.slice(point[0].length);
    return coordinates && standsAlone(rest) ? { point: coordinates, rest } : null;
  }
  const number = readNumber(value);
  if (!number) return null;
  const rest = value.slice(number.length);
  return standsAlone(rest) ? { number: number.value, rest, ...(number.both ? { both: true } : {}) } : null;
};

// Every number a piece writes, with its sign (a minus after an operand is subtraction).
const numbersIn = (piece) => {
  const value = plainMath(piece);
  const out = [];
  for (const match of value.matchAll(/(\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*(\d+(?:\.\d+)?))?/g)) {
    if (/[\d.]/.test(value[match.index - 1] || '')) continue;
    const size = Number(match[1]) / (match[2] === undefined ? 1 : Number(match[2]));
    if (!Number.isFinite(size)) continue;
    const before = value.slice(0, match.index).replace(/\s+$/, '');
    const signed = before.endsWith('-') && !/[\w)\]]\s*-$/.test(before);
    out.push(signed ? -size : size);
  }
  return out;
};

/* ------------------------------------------------------ what a step states */

// A step in clauses: a sentence, a semicolon, "so", "then", "and", "or",
// "because"…, or a comma outside brackets. "x = 4 or x = −4" states both.
const CLAUSE_WORDS = /\b(?:so|then|and|or|nor|because|since|which|giving|therefore|thus|hence|where|while)\b/gi;
const clausesOf = (value) => {
  const out = [];
  let depth = 0;
  let current = '';
  const source = plainMath(value).replace(CLAUSE_WORDS, '\n');
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if ('([{'.includes(character)) depth += 1;
    if (')]}'.includes(character)) depth = Math.max(0, depth - 1);
    const sentenceEnd = character === '.' && !/\d/.test(source[index + 1] || '');
    const colon = character === ':' && /\s/.test(source[index + 1] || '');
    if (character === '\n' || character === ';' || sentenceEnd || colon || (character === ',' && depth === 0)) {
      if (text(current)) out.push(text(current));
      current = '';
    } else current += character;
  }
  if (text(current)) out.push(text(current));
  return out;
};

const RELATION = /≤|≥|≠|≈|<|>|=/;
const STATING_VERB = /\b(?:is|are|was|were|equals?|gives?|makes?|becomes?|gets?|got)\s+(?:about\s+|exactly\s+|now\s+|still\s+|then\s+|just\s+)?/gi;
const ABOUT_THE_ITEM = /\b(?:your|yours|this question|the question|the problem you|your problem)\b/i;

/**
 * The values a clause states as results. `givens` are the relations the
 * example's own problem states: a step that only restates one states nothing.
 */
const restatesGiven = (clause, givens) => {
  const stated = [...statedEquations(clause)];
  return stated.length > 0 && stated.every((key) => givens.has(key));
};
const statedResults = (clause, givens) => {
  const out = [];
  if (ABOUT_THE_ITEM.test(clause)) numbersIn(clause).forEach((number) => out.push({ number }));
  const sides = clause.split(RELATION);
  if (sides.length >= 2 && !restatesGiven(clause, givens)) {
    const last = leadingValue(sides[sides.length - 1]);
    if (last) out.push(last);
    // "4 = x": the value is stated on the left.
    if (!/\d/.test(sides[sides.length - 1])) {
      const first = leadingValue(sides[0].replace(/^.*\b[a-z]{2,}\s+/i, ''));
      if (first) out.push(first);
    }
  }
  for (const match of clause.matchAll(STATING_VERB)) {
    const value = leadingValue(clause.slice(match.index + match[0].length));
    if (value) out.push(value);
  }
  // A clause that is only a value, with at most a unit: "48", "(2, 5)", "$14".
  const alone = leadingValue(clause);
  if (alone && /^\s*(?:[a-z]+)?\s*[.!?]?\s*$/i.test(alone.rest)) out.push(alone);
  return out.flatMap((result) => (result.both ? [result, { number: -result.number }] : [result]));
};

/* ----------------------------------------------------- the item's answers */

const NUMBER_ONLY = /^[-+±]?\s*\$?\s*(?:\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*\d+(?:\.\d+)?)?\s*%?$/;
const LABEL = /^[\p{L}][\p{L}\s'’-]*$/u;

/** The item's answers, sorted by how a step could give each away. */
const answersOf = (question) => {
  const raw = [...questionAnswerValues(question), ...exampleOnlyAnswers(question)].map(text).filter(Boolean);
  const numbers = [];
  const points = [];
  const structured = new Map();
  const labels = new Set();
  raw.forEach((value) => {
    const plain = plainMath(value).trim();
    if (NUMBER_ONLY.test(plain)) {
      const number = readNumber(plain);
      if (number) numbers.push({ value: number.value, shown: value });
      if (number?.both) numbers.push({ value: -number.value, shown: value });
      return;
    }
    if (LABEL.test(plain)) {
      labels.add(plain.toLowerCase().replace(/\s+/g, ' '));
      return;
    }
    const point = POINT_AT.exec(plain);
    const coordinates = point && point[0].length === plain.length ? pointOf(point) : null;
    if (coordinates) points.push({ value: coordinates, shown: value });
    // "x = 4" is also the value 4 stated as a result ("the solution is 4").
    const relation = /^[a-z]\s*=\s*(.+)$/i.exec(plain);
    const after = relation ? readNumber(relation[1].trim()) : null;
    if (after && after.length === relation[1].trim().length) numbers.push({ value: after.value, shown: value });
    answerSpellings(value).forEach((spelling) => {
      const key = squashMath(spelling);
      if (key.length && !structured.has(key)) structured.set(key, value);
    });
  });
  return { raw, numbers, points, structured: [...structured].map(([key, shown]) => ({ key, shown })), labels: [...labels] };
};

// "x=4" is found in "2x=8,x=4" and in "so x=4", not in "5x=42" or "2+x=4".
const BEFORE_OK = /[\s=<>≤≥≠≈([{,;:]/;
const AFTER_OK = /[\s=<>≤≥≠≈)\]},;:!?]/;
const writesStructured = (haystack, key) => {
  if (!key) return false;
  let from = haystack.indexOf(key);
  while (from >= 0) {
    const before = haystack[from - 1];
    const after = haystack[from + key.length];
    // A point may carry its name: "a(2,5)".
    const named = key.startsWith('(') && /[a-z]/.test(before || '') && !/[a-z]/.test(haystack[from - 2] || '');
    const startOk = before === undefined || BEFORE_OK.test(before) || named
      || (/^[([{]/.test(key) && !/[\w.]/.test(before)) || (/^[-+]/.test(key) && !/[\w.)]/.test(before));
    const endOk = after === undefined || AFTER_OK.test(after) || (after === '.' && !/\d/.test(haystack[from + key.length + 1] || ''))
      || (/[)\]}]$/.test(key) && !/[\w.]/.test(after));
    if (startOk && endOk) return true;
    from = haystack.indexOf(key, from + 1);
  }
  return false;
};

const writesLabel = (haystack, label) => new RegExp(`(?<![\\p{L}])${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}(?![\\p{L}])`, 'iu').test(haystack);

// The item's numbers: what it shows (prompt, labels, expressions, table cells).
const containedIn = (small, large) => {
  const pool = [...large];
  return small.every((value) => {
    const at = pool.findIndex((entry) => close(entry, value));
    if (at < 0) return false;
    pool.splice(at, 1);
    return true;
  });
};
const sameData = (question, example) => {
  if (sharesItemEquation(question, example.prompt)) return true;
  const mine = numbersIn(questionDisplayText(question));
  const theirs = numbersIn(example.prompt);
  return (theirs.length >= 2 && containedIn(theirs, mine)) || (mine.length >= 2 && containedIn(mine, theirs));
};

/* --------------------------------------------------------------- the guard */

const shownNumber = (value) => {
  const rounded = Number.isInteger(value) ? String(value) : String(Number(value.toFixed(6)));
  return rounded.replace(/^-/, '−');
};
const pointText = (point) => `(${point.map(shownNumber).join(', ')})`;

const stepPieces = (example) => list(example?.steps).flatMap((step, index) => {
  const show = isObject(step) ? text(step.show) : text(step);
  const why = isObject(step) ? text(step.why) : '';
  return [
    ...(show ? [{ where: 'step', step: index + 1, text: show }] : []),
    ...(why ? [{ where: 'why', step: index + 1, text: why }] : []),
  ];
});

/** How the example gives the item away (the first way found), or null. */
export const authoredExampleLeak = (question, example) => {
  if (!isObject(example)) return { where: 'example', step: null, text: '', value: null, reason: 'it has nothing to show' };
  const prompt = text(example.prompt);
  const answer = text(example.answer);
  const pieces = stepPieces(example);
  if (!prompt || !answer || !pieces.length) return { where: 'example', step: null, text: '', value: null, reason: 'it has no problem, steps or answer to show' };
  if (prompt === text(question?.prompt)) return { where: 'prompt', step: null, text: prompt, value: null, reason: 'its problem is this question\'s prompt' };
  if (sharesItemEquation(question, prompt)) return { where: 'prompt', step: null, text: prompt, value: null, reason: 'its problem states one of this question\'s own equations' };

  const answers = answersOf(question);
  const data = answers.labels.length ? sameData(question, { prompt }) : false;
  const labelled = (haystack) => answers.labels.find((label) => writesLabel(haystack, label));

  // 2. The answer line is the item's answer.
  const answerLine = { where: 'answer', step: null, text: answer };
  const answerKey = squashMath(answer);
  const sameText = answers.raw.find((value) => squashMath(value) === answerKey && !LABEL.test(plainMath(value).trim()));
  if (sameText) return { ...answerLine, value: sameText, reason: `its answer is “${sameText}”, this question's answer` };
  const answerNumber = NUMBER_ONLY.test(plainMath(answer).trim()) ? readNumber(plainMath(answer).trim()) : null;
  const sameValue = answerNumber && answers.numbers.find((entry) => close(entry.value, answerNumber.value));
  if (sameValue) return { ...answerLine, value: sameValue.shown, reason: `its answer is ${shownNumber(answerNumber.value)}, the value of this question's answer “${sameValue.shown}”` };

  // The example's own problem: its equations are givens, and its words may be the item's case only on the item's data.
  const givens = statedEquations(prompt);
  const promptKey = squashMath(prompt);
  const structuredInPrompt = answers.structured.find(({ key }) => writesStructured(promptKey, key));
  if (structuredInPrompt) return { where: 'prompt', step: null, text: prompt, value: structuredInPrompt.shown, reason: `its problem writes “${structuredInPrompt.shown}”, an answer to this question` };
  if (data) {
    const label = labelled(prompt);
    if (label) return { where: 'prompt', step: null, text: prompt, value: label, reason: `it works this question's own data and names “${label}”, this question's answer` };
  }

  for (const piece of [...pieces, answerLine]) {
    const key = squashMath(piece.text);
    // 4. An equation, inequality, expression or point of the item's, anywhere.
    const structured = answers.structured.find((candidate) => writesStructured(key, candidate.key));
    if (structured) return { ...piece, value: structured.shown, reason: `it writes “${structured.shown}”, an answer to this question` };
    // 5. The item's own case, on the item's own data.
    if (data) {
      const label = labelled(piece.text);
      if (label) return { ...piece, value: label, reason: `it works this question's own data and concludes “${label}”, this question's answer` };
    }
    // 3. A number answer, stated as a result.
    for (const clause of clausesOf(piece.text)) {
      for (const result of statedResults(clause, givens)) {
        if (result.number !== undefined) {
          const hit = answers.numbers.find((entry) => close(entry.value, result.number));
          if (hit) return { ...piece, value: hit.shown, reason: `it states ${shownNumber(result.number)} as a result, and “${hit.shown}” is an answer to this question` };
        } else if (result.point) {
          const own = answers.points.find((entry) => entry.value.every((coordinate, index) => close(coordinate, result.point[index])));
          if (own) return { ...piece, value: own.shown, reason: `it states the point ${pointText(result.point)} as a result, this question's answer` };
          const coordinates = result.point.every((coordinate) => answers.numbers.some((entry) => close(entry.value, coordinate)));
          if (coordinates) return { ...piece, value: pointText(result.point), reason: `it states the point ${pointText(result.point)} as a result, and each of its coordinates is an answer to this question` };
        }
      }
    }
  }
  return null;
};

export const authoredExampleIsSafe = (question, example) => authoredExampleLeak(question, example) === null;
