/*
 * AN ANSWER LINE, AS A TEACHER READS IT.
 *
 * The key's lines are the answers as the graders read them: "x^4", "root(5)(x)",
 * "-3", "125/2" for $62.50. They keep that form everywhere but on the page.
 * Here is how one is set on it:
 *   - a power typed with "^" is typeset;
 *   - a minus is a minus, not a hyphen;
 *   - a part's label that ends in "?", ":", "=" or "…" takes no second colon
 *     ("Which is larger?: 3", "Predict at x =: 10"), but "x^? : 8" keeps it;
 *     a sentence's full stop gives way to the colon ("The slope is 9.: False");
 *   - in a table of values or a matrix of a question that works in decimals, a
 *     fraction that ends within two places is written as one: 62.5, not 125/2;
 *   - an answer asked "to the nearest thousandth" has that many places.
 * No answer is worked out here, and none is changed.
 */
import { isMathSegment, splitMathSegments } from '../../components/common/mathSegments.js';
import { choiceShowsMixedMath, resolveLabelFormat } from '../../labelFormat.js';

const PLACES = { 'whole number': 0, 'whole pound': 0, tenth: 1, hundredth: 2, thousandth: 3 };
const TYPED = /\^/;
// A typed root ("root(5)(x)") is drawn from the words themselves (splitProseFractionRuns), so its clause stays words.
const ROOT = /(?:root|cbrt|sqrt)\(/;
// "x-2": tight as typed, mathematics only where the whole clause is ("y-intercept" is words).
const TIGHT = /[\dA-Za-z)]-[\d(]/;
// Mathematics already between its own signs is left alone; "$8" and "$12" on one line are money.
const outsideMath = (line, change) => splitMathSegments(String(line)).map((piece, index) => (isMathSegment(piece) ? piece : change(piece, index === 0))).join('');

const LISTS_VALUES = /^(?:Table: \(|[A-Z][⁻¹]* = \[|Table of values: )/;
const decimalsFor = (text) => text.replace(/(^|[\s(,;=:[])([−-]?)(\d+)\/(\d+)(?=$|[\s),;\]])/g, (whole, before, sign, above, below) => {
  const value = Number(above) / Number(below);
  return Number(below) && Math.abs(value * 100 - Math.round(value * 100)) < 1e-9 ? `${before}${sign}${value}` : whole;
});

// On the decimal digits as written, a 5 going up: 1.005 to the nearest hundredth is 1.01. As a binary number it is a little under. No answer is "-0".
const roundedDigits = (value, places) => {
  const [, sign, whole, part] = /^([−-]?)(\d+)\.(\d+)$/.exec(value);
  const kept = BigInt(whole + part.slice(0, places)) + (part[places] >= '5' ? 1n : 0n);
  const digits = String(kept).padStart(places + 1, '0');
  return `${kept ? sign : ''}${places ? `${digits.slice(0, -places)}.${digits.slice(-places)}` : digits}`;
};
const rounded = (line) => line.replace(/^(.*\bnearest (whole number|whole pound|tenth|hundredth|thousandth)\b[^:]*:\s*)([−-]?\d+\.\d+)$/, (whole, label, place, value) => (
  value.split('.')[1].length > PLACES[place] ? `${label}${roundedDigits(value, PLACES[place])}` : whole));

/** Whether a question works in decimals: its words or its key write one. */
export const worksInDecimals = ({ prompt = '', scenario = '', answerLines = [] } = {}) => /\d\.\d/.test([prompt, scenario, ...answerLines].flatMap((text) => splitMathSegments(String(text)).filter((segment) => !isMathSegment(segment))).join(' '));

/** The words of one line, set right, still as one text. */
export const answerLineText = (line, { decimals = false } = {}) => outsideMath(rounded(String(line ?? '')), (text, starts) => (decimals && LISTS_VALUES.test(line) ? decimalsFor(text) : text)
  .replace(/((?<!\^)\?|[=…:])\s*:(?=\s|$)/g, '$1')
  .replace(/(?<!\.)\.\s*:(?=\s|$)/g, ':')
  .replace(/(^|[\s(,;=[{:^<>≤≥|])-(?=[\dA-Za-z(√.])/g, (whole, before, at) => (at === 0 && !before && !starts ? whole : `${before}−`)));

const typeset = (text) => (ROOT.test(text) ? { text } : { text, format: 'ascii-math' });

/** That line as the page draws it: `[{ text }, { text, format }, …]`, in order. */
export const answerLinePieces = (line, options) => {
  const pieces = [];
  const add = (piece) => {
    const last = pieces.at(-1);
    if (!piece.format && last && !last.format) last.text += piece.text;
    else if (piece.text) pieces.push(piece);
  };
  splitMathSegments(answerLineText(line, options)).forEach((part) => {
    if (isMathSegment(part) || !(TYPED.test(part) || TIGHT.test(part))) { add({ text: part }); return; }
    part.split(/(: |; | = |, (?![^(]*\))| or | and )/).forEach((clause) => {
      if (!TYPED.test(clause) && !TIGHT.test(clause)) { add({ text: clause }); return; }
      // What ends a sentence is not part of the mathematics; the "?" of "x^?", an exponent to find, is.
      const [, before, body, after] = /^(\s*)(.*?(?:\^\?)?)([?.,:;…]*\s*)$/.exec(clause);
      add({ text: before });
      if (!ROOT.test(body) && !choiceShowsMixedMath(body) && resolveLabelFormat(body)) add(typeset(body));
      // Words with a power among them: only the power is mathematics.
      else {
        body.split(/(\s+(?![^(]*\)))/).forEach((word) => {
          const [, typed, end] = /^(.*?(?:\^\?)?)([?.,:;…]*)$/.exec(word);
          // "5a^2cbrt(6a)": the power is typeset, the root drawn from the words after it.
          const [, power, root] = /^([^(]*\^[^(]*?)((?:root|cbrt|sqrt)\(.*)$/.exec(typed) || [];
          if (power) { add(typeset(power)); add({ text: `${root}${end}` }); }
          else if (TYPED.test(typed)) { add(typeset(typed)); add({ text: end }); }
          else add({ text: word });
        });
      }
      add({ text: after });
    });
  });
  return pieces;
};

const ROOTS = /(?<![\\A-Za-z])(sqrt|cbrt|nthRoot)\s*\(/;
/** A formula whose roots are typed by name, as the step tools read them, with roots LaTeX draws: "nthRoot(x - 6, 4)" is \sqrt[4]{x - 6}. */
export const typedRoots = (formula) => {
  const found = ROOTS.exec(formula);
  if (!found) return formula;
  const start = found.index + found[0].length;
  let depth = 1;
  let comma = -1;
  let end = start;
  for (; end < formula.length; end += 1) {
    if (formula[end] === '(') depth += 1;
    else if (formula[end] === ')') { depth -= 1; if (!depth) break; }
    else if (formula[end] === ',' && depth === 1) comma = end;
  }
  // Left as typed where it cannot be read: a bracket never closed, or an nthRoot that does not say which.
  if (depth || (found[1] === 'nthRoot') !== (comma > 0)) return `${formula.slice(0, start)}${typedRoots(formula.slice(start))}`;
  const index = { sqrt: '', cbrt: '[3]' }[found[1]] ?? `[${formula.slice(comma + 1, end).trim()}]`;
  return `${formula.slice(0, found.index)}\\sqrt${index}{${typedRoots(formula.slice(start, comma > 0 ? comma : end))}}${typedRoots(formula.slice(end + 1))}`;
};
/** A line with the typed roots of its formulas drawn. Before it is divided: "$2 nthRoot(3x - 6, 5) + 4 = 10$" was taken for money. */
export const withDrawnRoots = (line) => line.replace(/\$(?!\s)([^$]*[^$\s])\$/g, (whole, formula) => (ROOTS.test(formula) ? `$${typedRoots(formula)}$` : whole));
