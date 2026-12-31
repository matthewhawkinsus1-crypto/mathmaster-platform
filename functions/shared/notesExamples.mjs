/*
 * FINISH THE EXAMPLE (NOTES_EXAMPLES): a note card that is a worked equation
 * with some of it left for the student (docs/plans/2026-12-22-guided-notes-design.md,
 * section 3, Card 2).
 *
 * Stored with the lesson as { lines }: the equation first, then for each move
 * what is done and the equation after it, with [[ ]] around what is hidden:
 *
 *   5x + 3 = 2x - 9
 *   Subtract [[2x]] from both sides.
 *   3x + 3 = -9
 *   Subtract 3 from both sides.
 *   [[3x = -12]]
 *
 * Every line was worked out by the step maker when the teacher made the card
 * (src/platform/notes/makeExample.js), so nothing here does algebra: the
 * student's page and the server only read it. An answer is one number, one
 * term or one short line, and sameMath takes it written another way.
 */
export const MAX_NOTE_EXAMPLES = 4;
export const MAX_EXAMPLE_BLANKS = 4;
const MAX_LINES = 9;
const MAX_LINE_LENGTH = 80;
const HIDDEN = /\[\[([^[\]]+)\]\]/;

const text = (value) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '');
const unhidden = (line) => line.replace(HIDDEN, '$1');

/* ------------------------------------------------- one side of an equation */

const TERM = /^([+-]?)(\d*\.?\d*)(?:\/(\d+))?([a-z]?)$/;

/** A plain side, "3x + 3" or "-9" or "7/2", as { x, number, letter }; null for anything else, two like terms included. */
const plainSide = (value) => {
  const side = text(value).toLowerCase().replace(/[−–]/g, '-').replace(/[\s*·⋅$]+/g, '').replace(/\+-/g, '-').replace(/--/g, '+');
  const terms = side.match(/[+-]?[^+-]+/g);
  if (!terms || terms.join('') !== side || terms.length > 2) return null;
  const read = { x: null, number: null, letter: '' };
  for (const term of terms) {
    const [, sign, digits, under, letter] = term.match(TERM) || [];
    if (sign === undefined || digits === '.' || (!digits && !letter) || (!digits && under) || Number(under) === 0) return null;
    const size = (sign === '-' ? -1 : 1) * (digits ? Number(digits) : 1) / (under ? Number(under) : 1);
    const place = letter ? 'x' : 'number';
    if (read[place] !== null) return null;
    read[place] = size;
    if (letter) read.letter = letter;
  }
  return { x: read.x ?? 0, number: read.number ?? 0, letter: read.letter };
};

const near = (a, b) => Math.abs(a - b) < 1e-9;
const sameSide = (a, b) => Boolean(a && b) && near(a.x, b.x) && near(a.number, b.number) && a.letter === b.letter;

/** An equation of two plain sides, as [left, right]; null for anything else. */
export const plainEquation = (value) => {
  const sides = text(value).split('=').map(plainSide);
  return sides.length === 2 && sides.every(Boolean) ? sides : null;
};

/**
 * Is what the student typed the answer, however it is written? Spaces, the
 * order of a side's terms, which side is which, 3.5 for 7/2. Not another step's
 * line: x = -4 is not 3x = -12.
 */
export const sameMath = (typed, answer) => {
  if (answer.includes('=')) {
    const [one, other] = [plainEquation(typed), plainEquation(answer)];
    return Boolean(one && other) && ((sameSide(one[0], other[0]) && sameSide(one[1], other[1])) || (sameSide(one[0], other[1]) && sameSide(one[1], other[0])));
  }
  return sameSide(plainSide(typed), plainSide(answer));
};

/* ------------------------------------------------------------- the lines */

const MOVE = /^(Add |Subtract |Multiply both sides by |Divide both sides by )(.+?)( to both sides\.| from both sides\.|\.)$/;

/** A line in three parts, { before, part, after, hidden }: `part` is what can be hidden, the amount of a move or a whole equation. */
export const exampleLine = (line) => {
  const [, before = '', part = unhidden(line), after = ''] = unhidden(line).match(MOVE) || [];
  return { before, part, after, hidden: HIDDEN.test(line) };
};

/** The same line with its part hidden, or shown. */
export const hideInLine = (line, hidden) => {
  const { before, part, after } = exampleLine(line);
  return `${before}${hidden ? `[[${part}]]` : part}${after}`;
};

const wellMade = (lines) => lines.length >= 3 && lines.length <= MAX_LINES && lines.length % 2 === 1
  && lines.every((line, index) => {
    if (!line || line.length > MAX_LINE_LENGTH) return false;
    const { before, part, hidden } = exampleLine(line);
    // The equation is always shown; a move names one amount; every other line is an equation.
    return hideInLine(line, hidden) === line && !(index === 0 && hidden) && (index % 2 ? Boolean(before) && plainSide(part) !== null : !before && plainEquation(part) !== null);
  });

/** What is stored of a teacher's examples: [{ lines }], each one whole and different, or left out. */
export const storedExamples = (value) => (Array.isArray(value) ? value : [])
  .map((example) => ({ lines: (Array.isArray(example?.lines) ? example.lines : []).map(text) }))
  .filter(({ lines }, index, all) => wellMade(lines) && all.findIndex((other) => other.lines.join('\n') === lines.join('\n')) === index)
  .slice(0, MAX_NOTE_EXAMPLES);

/**
 * An example as a card, in the shape noteCard gives a line, with `rows`: the
 * parts of each line. `parts` is all of them, so a card's blanks are counted
 * one way whichever kind it is.
 */
export const exampleCard = ({ lines }, idOf) => {
  const answers = [];
  const rows = lines.map((line) => {
    const { before, part, after, hidden } = exampleLine(line);
    if (hidden) answers.push(part);
    return [before, hidden ? { blank: answers.length - 1 } : { math: part }, after].filter(Boolean);
  });
  return { id: idOf(lines.join('\n')), rows, parts: rows.flat(), answers, plain: lines.map(unhidden).join(' ') };
};

/* ---------------------------------------- never a problem on the assignment */

// What a question says about itself after it is asked, or never shows: not the problem.
const NOT_THE_PROBLEM = /^(?:solutionReview|hints|guidedNotes|misconceptions|scaffold|attemptFeedback|optionRationales|explanation|generator|sourceConstraints|answer|acceptedAnswers|answerModel|correct)$/;
const writtenIn = (value) => {
  if (typeof value === 'string') return value.includes('=') ? [value] : [];
  if (Array.isArray(value)) return value.flatMap(writtenIn);
  return value && typeof value === 'object' ? Object.entries(value).flatMap(([key, inside]) => (NOT_THE_PROBLEM.test(key) ? [] : writtenIn(inside))) : [];
};

// LaTeX and typed text read one way: \frac{7}{2} is 7/2, {-8} is -8, 2\cdot x is 2x.
const plainMath = (value) => value.toLowerCase()
  .replace(/[−–]/g, '-')
  .replace(/\\[dt]?frac\{(\d+)\}\{(\d+)\}/g, '$1/$2')
  .replace(/\\(?:cdot|times)(?![a-z])|[·⋅×*]/g, '')
  .replace(/\\[a-z]+|\\[^a-z]|[${}&]/g, ' ')
  .replace(/\s+/g, ' ');

// An equation of sums inside a sentence. A letter is a word's unless it stands alone; a piece of something longer (2(x + 4) = 9, x^2 + 4 = 9, x + 4 = 90) is not one.
// Built when first asked for: a pattern made as the file loads would stay in a build with the switch off.
let equationPattern = null;
const makePattern = () => {
  const term = '(?:\\d+(?:\\.\\d+)?(?:\\s*/\\s*\\d+)?(?:\\s*(?!a [a-z]{2})[a-z](?![a-z]))?|(?<![a-z])[a-z](?![a-z]))';
  const sum = `[+-]?\\s*${term}(?:\\s*[+-]\\s*[+-]?\\s*${term})*`;
  return new RegExp(`(?<![\\d.^/]\\s*|[\\d)\\]]\\s*[+-]\\s*|(?<![a-z])[a-z]\\s*(?:[+-]\\s*)?)${sum}\\s*=\\s*${sum}(?!\\s*[\\d^/]|\\s*\\(\\s*-?\\s*(?:\\d|[a-z](?![a-z]))|\\.\\d|[a-z]|\\s*[+-]\\s*(?:[\\d(]|[a-z](?![a-z])))`, 'g');
};

// Each formula by itself, so a number or a letter beside it is not taken for part of it; and each sentence and line, for a problem typed with no $, or with a $ around each piece of it.
const FORMULA = /\$+([^$]+)\$|\\\(([^]+?)\\\)|\\\[([^]+?)\\\]/g;
const EDGE = /\n|(?<!\\);|\\\\|\.\s/;
const piecesOf = (value) => [...[...value.matchAll(FORMULA)].map((found) => found[1] ?? found[2] ?? found[3]), value].flatMap((piece) => piece.split(EDGE));

// The words on each side of every equals sign, and no more: a long page costs no more than its equals signs.
const REACH = 60;
const equationsIn = (value) => {
  equationPattern ??= makePattern();
  const words = plainMath(value);
  return [...words.matchAll(/=/g)].flatMap(({ index }) => words.slice(Math.max(0, index - REACH), index + REACH).match(equationPattern) || []);
};

/**
 * Is this equation written in any question of the assignment? Compared as an
 * equation, so either way round, a side's terms in any order, and any letter
 * for x: each of them would have the problem worked out. It reads the numbers
 * the lesson has written, not the ones a varied question gives one student.
 */
export const exampleOnAssignment = (equation, assignment) => (Array.isArray(assignment?.sections) ? assignment.sections : [])
  .flatMap((section) => writtenIn(section?.questions).flatMap(piecesOf))
  .some((words) => equationsIn(words).some((found) => new Set(found.match(/[a-z]/g)).size === 1 && sameMath(found.replace(/[a-z]/g, 'x'), equation)));
