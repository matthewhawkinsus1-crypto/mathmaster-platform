/*
 * WHAT A STUDENT READS, CHECKED AS TEXT: signs, brackets and arithmetic.
 *
 *   signFaults(text)       two signs in a row: "x^2--x", "5x^2+-x^2"
 *   bracketFaults(text)    a bracket opened and never closed, or the reverse
 *   exponentFaults(text)   "$x^10$" is typeset as x to the 1, then 0
 *   arithmeticFaults(text) "3-5=-1", "$\frac{2}{3}\approx0.76$", "12 divided by 4 is 5"
 *
 * Every text is the filled one, after the generator has tidied its signs, so a
 * fault found here is on the page. Pure.
 */
import { splitMathSegments, isMathSegment } from '../../../src/components/common/mathSegments.js';
import { holds, near, numbersIn, splitRelations } from './reader.mjs';

/** The text as the page splits it: [{ math, text }]. */
export const segmentsOf = (text) => splitMathSegments(String(text ?? '')).filter(Boolean).map((piece) => (isMathSegment(piece)
  ? { math: true, text: piece.replace(/^(?:\$\$|\\\(|\\\[|\$)/, '').replace(/(?:\$\$|\\\)|\\\]|\$)$/, '') }
  : { math: false, text: piece }));

const SIGN = '[-+−]';
const DOUBLE_SIGN = new RegExp(`${SIGN}\\s*${SIGN}\\s*(?=[\\d(A-Za-z\\\\√π.{])`);
const PROSE_SIGN = new RegExp(`(?<=[\\w)\\]}=(,^]\\s?)${SIGN}\\s*${SIGN}(?=[\\d(A-Za-z\\\\√π.])`);
/** An exponent of two characters or more with no braces: only the first is raised. "^(1/3)" is braced by MathDisplay. */
export const exponentFaults = (text) => (String(text ?? '').includes('^')
  ? segmentsOf(text).filter((piece) => piece.math).flatMap((piece) => piece.text.match(/\S{0,12}\^\s*(?:\d{2,}|-\s*\d+)/g) || [])
  : []);

/** The doubled sign and what is round it, once per run. */
export const signFaults = (text) => {
  if (!/[-+−]\s*[-+−]/.test(String(text ?? ''))) return [];
  const found = [];
  for (const piece of segmentsOf(text)) {
    let rest = piece.text;
    let from = 0;
    for (;;) {
      const hit = (piece.math ? DOUBLE_SIGN : PROSE_SIGN).exec(rest.slice(from));
      if (!hit) break;
      const at = from + hit.index;
      from = at + hit[0].length;
      // An em-dash typed as "--" has words on both sides of it, spaced or not.
      if (!piece.math && /[A-Za-z]{2,}\s?$/.test(rest.slice(0, at)) && /^[A-Za-z]{2,}/.test(rest.slice(from))) continue;
      found.push(rest.slice(Math.max(0, at - 12), from + 10).trim());
    }
  }
  return found;
};

const OPEN = { '(': ')', '[': ']', '{': '}' };
/** Unbalanced brackets, or [] . An interval may close either way: [2, 5). */
export const bracketFaults = (text) => {
  if (!/[()[\]{}]/.test(String(text ?? ''))) return [];
  const whole = String(text)
    // A list marker is not a bracket: "a) ", "1) " at the start of an item.
    .replace(/(^|[\s;])[A-Za-z0-9]{1,2}\)(?=\s)/g, (match, lead, offset, all) => (all.slice(0, offset).split('(').length > all.slice(0, offset).split(')').length ? match : lead))
    .replace(/\\left\s*\.|\\right\s*\./g, '');
  const stack = [];
  for (let index = 0; index < whole.length; index += 1) {
    const mark = whole[index];
    if (OPEN[mark]) stack.push({ mark, index });
    else if (')]}'.includes(mark)) {
      const open = stack.pop();
      if (!open) return [`"${mark}" with nothing open: ${whole.slice(Math.max(0, index - 24), index + 1)}`];
      if (OPEN[open.mark] === mark) continue;
      const inside = whole.slice(open.index + 1, index);
      if (mark !== '}' && open.mark !== '{' && inside.includes(',')) continue;
      return [`"${open.mark}" closed by "${mark}": ${whole.slice(open.index, index + 1).slice(0, 48)}`];
    }
  }
  return stack.length ? [`"${stack[0].mark}" never closed: ${whole.slice(stack[0].index, stack[0].index + 36)}`] : [];
};

/* ------------------------------------------------------------------ arithmetic */

const places = (text) => (/^-?[\d,]*\.?\d*$/.test(String(text).replace(/[−–]/g, '-').replace(/\\?\$|\s|%|\{,\}/g, '')) ? (String(text).match(/\.(\d+)/)?.[1] || '').length : null);
const ROUNDS = /\b(?:about|approximately|roughly|round(?:s|ed|ing)?|nearest|nearly|almost|estimate[ds]?|close to|decimal places?|to \d+ (?:decimal )?places)\b/i;
// A false statement printed on purpose: what an equation with no solution comes to.
const MEANT_FALSE = /\b(?:false|only if|never (?:true|equal)|not true|untrue|impossible|contradict\w*|no solutions?|cannot (?:be|equal)|can't (?:be|equal)|not equal|isn't|is not|does not|do not|instead of|mistake|error|wrong(?:ly)?|incorrect)\b/i;

/** Whether one claim holds; `slack` allows a decimal rounded to the places it shows. */
const claimHolds = (left, sign, right, slack) => {
  const lefts = numbersIn(left);
  const rights = numbersIn(right);
  if (!lefts.length || !rights.length) return null;
  // "(1.05-1)×100 = 5%": the sum already counts in hundredths.
  if (/%\s*$/.test(right) !== /%/.test(left)) rights.push(...(/%\s*$/.test(right) ? rights.map((value) => value * 100) : []));
  for (const a of lefts) for (const b of rights) {
    if (sign !== '~' && holds(a, sign, b)) return true;
    if (sign === '~' || (sign === '=' && slack)) {
      const shown = [places(left), places(right)].filter((count) => count !== null);
      // An "≈" is right when it is within one unit of the last place it shows.
      const unit = shown.length ? 10 ** -Math.min(...shown) : Math.abs(a) * 0.01;
      if (near(a, b) || Math.abs(a - b) <= unit * (1 + 1e-9)) return true;
    }
  }
  return false;
};
/** "= 0.33" for a third: right only once rounded, though the text never says so. */
const holdsRounded = (left, right) => {
  const shown = [places(left), places(right)].filter((count) => count);
  if (!shown.length) return false;
  const unit = 10 ** -Math.min(...shown);
  return numbersIn(left).some((a) => numbersIn(right).some((b) => Math.abs(a - b) <= unit / 2 + 1e-12));
};

const N = '(-?\\d[\\d,]*(?:\\.\\d+)?(?:/\\d+)?)';
const IS = '\\s*(?:is|are|makes?|gives?|equals?|leaves)\\s+';
const END = '(?=$|[.,;:!?)]|\\s)(?!\\.\\d)(?!\\s*(?:remainder|rem\\b|r\\s?\\d|with|times|more|less|fewer|percent|%|of\\b|out\\b|[-+*/×÷^=]|\\\\|to\\s+\\d))';
const WORD_CLAIMS = [
  [`${N}\\s+(?:plus|\\+)\\s+${N}${IS}${N}${END}`, (a, b) => a + b],
  [`${N}\\s+(?:minus|take away|less)\\s+${N}${IS}${N}${END}`, (a, b) => a - b],
  [`${N}\\s+(?:times|multiplied by)\\s+${N}${IS}${N}${END}`, (a, b) => a * b],
  [`${N}\\s+divided by\\s+${N}${IS}${N}${END}`, (a, b) => a / b],
  [`${N}(?:%|\\s+percent)\\s+of\\s+${N}${IS}${N}${END}`, (a, b) => (a / 100) * b],
].map(([source, work]) => ({ pattern: new RegExp(`(?<![\\w.,/^)\\-+*×÷=]\\s?)${source}`, 'gi'), work }));
const ONE_NUMBER_CLAIMS = [
  [`${N}\\s+squared${IS}${N}${END}`, (a) => a * a],
  [`${N}\\s+cubed${IS}${N}${END}`, (a) => a ** 3],
  [`\\b(?:half of|half)\\s+${N}${IS}${N}${END}`, (a) => a / 2],
  [`\\btwice\\s+${N}${IS}${N}${END}`, (a) => a * 2],
].map(([source, work]) => ({ pattern: new RegExp(source, 'gi'), work }));

const number = (text) => { const [top, bottom] = String(text).replace(/,/g, '').split('/').map(Number); return bottom === undefined ? top : top / bottom; };
const roundedTo = (text, value) => { const shown = (String(text).match(/\.(\d+)/)?.[1] || '').length; return Math.abs(number(text) - value) <= 0.5 * 10 ** -shown + 1e-9; };

const tidy = (side) => side.trim().replace(/^[,;:.\s]+|[,;:.\s]+$/g, '');
/** Relations in a run of prose: "so 5 + 3 = 8." The run must not start or stop inside a longer expression. */
const RUN_MARK = '\\d\\s.,()+\\-−–*/×÷·^√∛%|⁰¹²³⁴⁵⁶⁷⁸⁹⁻$';
const PROSE_RUN = new RegExp(`[-−(|√∛⁰¹²³⁴⁵⁶⁷⁸⁹$]*[\\d(√∛][${RUN_MARK}]*(?:(?:=|≈|<|>|≤|≥)[\\s$]*[-−(|√∛⁰¹²³⁴⁵⁶⁷⁸⁹]*[\\d(√∛][${RUN_MARK}]*)+`, 'g');
const runsOfSentence = (text) => {
  const found = [...text.matchAll(PROSE_RUN)].map((match) => {
    // The run ends at its last digit or closing mark, not at the space or stop after it.
    const run = match[0].replace(/[\s.,(+\-−–*/×÷·^$]+$/, '');
    const before = text.slice(0, match.index);
    const after = text.slice(match.index + run.length);
    if (/[=≈<>≤≥+\-−*/×÷·^(_]\s*$/.test(before) || /[A-Za-z0-9)\]}⁰¹²³⁴⁵⁶⁷⁸⁹]$/.test(before)) return null;
    // "4th root of 16 = 2", "a third of 12 = 4", "the sum of 3 and 4 = 7".
    if (/\b(?:of|and|to|by|from|than|is|with)\s*$/i.test(before) && /\b(?:root|third|half|quarter|fifth|sum|difference|product|quotient|power|times)\b[^.;:]*$/i.test(before)) return null;
    // "x - 2 = 3" and "a 5 = 5": a letter just before belongs to the sum.
    if (/(?:^|[^A-Za-z])[B-HJ-Zb-z]\s*$/.test(before)) return null;
    if (/^[-−+]\s/.test(run) && /[A-Za-z)]\s*$/.test(before)) return null;
    if (/^\s?[A-Za-z](?![A-Za-z])/.test(after) || /^[A-Za-z(\\^_√π]/.test(after) || /^\s*[+\-−*/×÷·^]/.test(after)) return null;
    return run;
  });
  return found.filter(Boolean);
};
const proseRuns = (text) => {
  if (!/[=≈<>≤≥]/.test(text)) return [];
  // A full stop ends a run: "so B = 2. (7 − 1) ÷ 2 = 3".
  return text.split(/(?<=\d\.|\))\s+(?=[(\d])(?<=\.\s+)/).flatMap(runsOfSentence);
};

/**
 * Every claim between numbers in a text that is not true.
 * -> { checked, wrong: [claim], rounded: [claim] }: `rounded` is an "=" that
 * holds only once rounded.
 */
export const arithmeticFaults = (text, { context = '', falseWanted = false } = {}) => {
  // "$3 \\times 3 = 12$ minus $3$" is one sentence of mathematics.
  const source = String(text ?? '').replace(/(=[^$=]*\d)\$? (minus|plus|times) \$?(?=[\d(-])/g, (match, left, word) => `${left} ${{ minus: '-', plus: '+', times: '*' }[word]} `);
  const out = { checked: 0, wrong: [], rounded: [], meantFalse: [] };
  if (!/\d/.test(source)) return out;
  const slack = ROUNDS.test(source);
  const judge = (claim, verdict, loose = false) => {
    if (verdict === null) return;
    out.checked += 1;
    if (verdict) return;
    // "So 3 = -1." Two bare numbers have no sum to slip in: the working came to
    // it, and a sentence near it says what a false line means.
    const bareLine = /^[\s$(]*[-−]?[\d.,/]+[\s$)]*(?:<=|>=|=|<|>)[\s$(]*[-−]?[\d.,/]+[\s$).]*$/.test(claim);
    if (falseWanted || MEANT_FALSE.test(source) || (bareLine && /no solution|never true|\bfalse\b|contradict|not a solution|no value|not in the|never meet|outside/i.test(context))) out.meantFalse.push(claim);
    else if (loose) out.rounded.push(claim);
    else out.wrong.push(claim);
  };
  const segments = segmentsOf(source);
  const relationsIn = [];
  segments.forEach((piece) => {
    if (piece.math) {
      piece.text.replace(/\\text\s*\{[^}]*\}|\\q?quad|\\Rightarrow|\\implies|\\to(?![a-z])|\\rightarrow|\\\\|→|;/g, '\u0000').split('\u0000')
        .flatMap((part) => part.split(/,(?!\d{3}(?!\d))(?![^([{]*[)\]}])/)).forEach((part) => relationsIn.push(part));
    } else relationsIn.push(...proseRuns(piece.text));
  });
  for (const run of relationsIn) {
    const { sides, signs } = splitRelations(run.replace(/(?<!\\)\$/g, ''));
    for (let index = 0; index < signs.length; index += 1) {
      const [left, right] = [tidy(sides[index]), tidy(sides[index + 1])];
      if (!/\d/.test(left) || !/\d/.test(right)) continue;
      const verdict = claimHolds(left, signs[index], right, slack);
      judge(`${left} ${signs[index] === '~' ? '≈' : signs[index]} ${right}`, verdict, verdict === false && signs[index] === '=' && holdsRounded(left, right));
    }
  }
  // Claims in words. The dollar signs round a number go first: "$12$ times $3$ is $36$".
  const words = segments.map((piece) => (piece.math && /^\s*-?[\d,.{}/]+%?\s*$/.test(piece.text.replace(/\\[%$]/g, (mark) => mark[1])) ? piece.text.replace(/[{}\\]/g, '') : piece.math ? `\u0001` : piece.text)).join('').replace(/−/g, '-').replace(/(?<=^|\s)\$(?=\d)/g, '');
  if (/\b(?:plus|and|minus|take away|less|times|multiplied|divided|percent|squared|cubed|half|twice)\b|%/i.test(words)) {
    for (const { pattern, work } of WORD_CLAIMS) {
      for (const match of words.matchAll(pattern)) {
        const value = work(number(match[1]), number(match[2]));
        if (Number.isFinite(value)) judge(match[0], near(value, number(match[3])) || roundedTo(match[3], value));
      }
    }
    for (const { pattern, work } of ONE_NUMBER_CLAIMS) {
      for (const match of words.matchAll(pattern)) judge(match[0], roundedTo(match[2], work(number(match[1]))));
    }
  }
  // "4π, not the 4π around the outside": a thing told apart from itself.
  for (const match of source.matchAll(/(\$[^$]+\$|-?\d[\d.,]*(?:\s*(?:°|%|[A-Za-zπ]+))?),? not (?:the )?(\$[^$]+\$|-?\d[\d.,]*(?:\s*(?:°|%|[A-Za-zπ]+))?)(?![\w²³⁴^/])/g)) {
    out.checked += 1;
    if (match[1].replace(/[,\s]+$/, '') === match[2].replace(/[,\s.]+$/, '')) out.wrong.push(match[0]);
  }
  return out;
};

/**
 * Two numbers printed with nothing between them: "2{{r}}{{h}}\pi" reads 2329π
 * where 2 × 32 × 9 was meant. Read from the template, because "95" itself
 * looks like a number. Digits put together on purpose ("{{tens}}{{ones}}") are
 * told apart by their names.
 */
const RUN_TOGETHER = /(\d|\{\{\s*(\w+)\s*\}\})\{\{\s*(\w+)\s*(?:\|\s*(\w+)\s*)?\}\}/g;
const DIGIT_NAME = /ten|one|unit|digit|hundred|place|frac|dec|cents|pad|suffix|sign|label|word|plural|^d\d?$|rem/i;
export const runTogetherFaults = (template, scope) => [...String(template).matchAll(RUN_TOGETHER)].flatMap(([whole, lead, first, second, filter]) => {
  if (filter && !['abs'].includes(filter)) return [];
  if (typeof scope[second] !== 'number' || (first && typeof scope[first] !== 'number')) return [];
  if (!filter && scope[second] < 0) return []; // "5-3" shows as a difference: the sums check reads it
  if ([first, second].some((name) => name && DIGIT_NAME.test(name))) return [];
  return [`${first ? scope[first] : lead}${scope[second]}`];
});
