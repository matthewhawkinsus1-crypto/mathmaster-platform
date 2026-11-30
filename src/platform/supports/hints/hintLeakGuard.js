/*
 * DOES THIS HINT STATE AN ANSWER — OR ONLY QUOTE THE PROBLEM?
 * (student pass 3, HELP-16)
 *
 *   hintAnswerLeak(hint, { answers, visibleText }) → { values: [...], reason } | null
 *
 * The guard (questionHints.js) used to drop a hint that contained ANY answer
 * value as text. A number is an answer to one field and a coefficient of the
 * problem's own expression at the same time, so 32 of 200 teacher-written
 * hints were dropped and the student never knew: "The x-intercept is where the
 * output is 0: solve 0 = 3x − 8." went because 3 is the slope.
 *
 * THE ONE EXCEPTION, AND WHAT IT NEVER COVERS. A NUMBER answer (3, −2, 4/3)
 * does not count when EVERY place the hint writes it is inside something the
 * student is already shown, quoted whole:
 *
 *   - an expression with a variable — "3x − 8", "x − 7" — whose text is in
 *     the prompt or a field label ("g(x) = 3x − 8", "f(x − 7)");
 *   - a point — "(−2, 9)" — that is in the prompt or a field label.
 *
 * Everything else still counts, so a hint that STATES the number is dropped
 * exactly as before: "the slope is 3", "multiply by −2", "= −8/5", and a
 * number used as a coefficient the problem does not show ("7 = −2(−2) + b"
 * names the slope −2). A point, an expression, an equation or a word answer
 * is never excepted: "S1 = (−2, −2) lands at (−2, 4)" and "f(x + 3)" are
 * answers wherever they appear. When the reading is unsure — the occurrence
 * cannot be found again, an expression is not quoted exactly — the value
 * counts (fail closed).
 *
 * `reason` is a sentence for the author (Pre-Flight), never for a student.
 * Pure: no React, no I/O.
 */
import { hintRevealsAnswer } from '../../../../functions/shared/pathSolutionSupport.mjs';

const text = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value : value === undefined || value === null ? [] : [value]);

// One spelling of every minus sign. U+2212 is one UTF-16 unit, so positions
// in the normalised text are positions in the hint.
const minus = (value) => String(value ?? '').replace(/−/g, '-');
// What two quotations are compared on: case, spaces and the minus glyph do
// not matter; nothing else is rewritten.
const squash = (value) => minus(value).toLowerCase().replace(/\s+/g, '');

// A bare number: 3, −2, 0.5, 4/3, −1/10.
const NUMBER = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:\/\d+)?$/;
export const isNumberAnswer = (value) => NUMBER.test(squash(value));

/**
 * Where the hint writes this number — read by VALUE, not as text. Every
 * number in the hint is read with its sign and its denominator: "12", "1/2",
 * "2.5" and "−2" do not write 2, while "6/3" and "2/1" do. A numerator over a
 * variable is not a number ("−1/n" does not write −1); a denominator under one
 * is ("x/2" writes 2). A minus is a sign the way the shared guard reads one
 * (pathSolutionSupport closeSigns): after an operand — a digit, a bracket, a
 * lone variable letter — it is subtraction, so "3x − 2" writes 2, as a term.
 */
const NUMBER_TOKEN = /(\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*(\d+(?:\.\d+)?|\.\d+))?/g;
const numberValue = (value) => {
  const match = /^(-?)(\d+(?:\.\d+)?|\.\d+)(?:\/(\d+(?:\.\d+)?|\.\d+))?$/.exec(squash(value));
  if (!match) return null;
  const size = Number(match[2]) / (match[3] === undefined ? 1 : Number(match[3]));
  if (!Number.isFinite(size)) return null;
  return match[1] ? -size : size;
};
const signBefore = (haystack, index) => {
  let at = index - 1;
  while (at >= 0 && /\s/.test(haystack[at])) at -= 1;
  if (haystack[at] !== '-') return null;
  let before = at - 1;
  while (before >= 0 && /\s/.test(haystack[before])) before -= 1;
  const operand = before >= 0 && (/[\d.)\]]/.test(haystack[before])
    || (/[a-z]/i.test(haystack[before]) && !/[a-z]/i.test(haystack[before - 1] || '')));
  // A minus glued to its number with a space before it is a sign ("is a -2",
  // "(m) -2"); "3x − 8", spaced on both sides, stays subtraction.
  const glued = at === index - 1 && /\s/.test(haystack[at - 1] || '');
  return operand && !glued ? null : at;
};
// Every number the hint writes that could be this one as TEXT — the whole
// token, its numerator or its denominator spelled the same — and, of those,
// the ones that ARE this number by value. A candidate that reads as another
// number (a sign, a fraction, a numerator over a variable) is accounted for;
// a hint the shared guard matched with no candidate at all is not, and then
// the value counts (fail closed: an empty list is never "quoted").
const occurrences = (haystack, value) => {
  const wanted = numberValue(value);
  const unsigned = squash(value).replace(/^-/, '');
  const found = [];
  let candidates = 0;
  if (wanted === null) return { found, candidates };
  for (const match of haystack.matchAll(NUMBER_TOKEN)) {
    const start = match.index;
    const end = start + match[0].length;
    if (/[\d.]/.test(haystack[start - 1] || '')) continue;
    const spelled = match[0].replace(/\s+/g, '');
    if (spelled !== unsigned && match[1] !== unsigned && match[2] !== unsigned) continue;
    candidates += 1;
    // A numerator over a variable is not a number: "−1/n" does not write −1.
    if (/^\s*\/\s*[a-z]/i.test(haystack.slice(end))) continue;
    const size = Number(match[1]) / (match[2] === undefined ? 1 : Number(match[2]));
    const sign = signBefore(haystack, start);
    const read = sign === null ? size : -size;
    if (Math.abs(read - wanted) < 1e-9) found.push({ start: sign === null ? start : sign, end });
  }
  return { found, candidates };
};

// A point the hint writes, "(−2, 9)".
const POINT = /\(\s*-?[\d./]+\s*,\s*-?[\d./]+\s*\)/g;

/*
 * A NUMBER JOINED TO LETTERS, A POWER OR A BRACKET IS PART OF ITS TERM (the
 * module 2 walk, 2026-11-06). "5xy" is the term 5xy, not the number 5 and the
 * word "xy": letters glued to a number, to a power or to a closing bracket are
 * variables multiplied ("5xy", "2ab³", "(x + 1)yz"), and a power written as a
 * superscript belongs to the term ("−4x²y³" was read as "−4x"). So a hint
 * that names a term the student reads ("What is the degree of 5xy?" beside the
 * box "Degree of 5xy") quotes it, as "solve 0 = 3x − 8" quotes g(x) = 3x − 8,
 * and is not hidden when another box's answer is 5. The rule for what counts
 * is unchanged: a term the student is not shown still names its number
 * ("y = 3x − 8" names the slope 3 wherever the problem does not show it).
 */
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ';
// The run of mathematics around a position: digits, single letters
// (variables), letters joined to a number, a power or a bracket, superscript
// powers, operators and brackets. A word of two or more letters standing
// apart ends it unless a bracket follows (a function name: "log(x)"), and so
// do "=", ",", ";", ":" and sentence punctuation.
const MATH_CHAR = new RegExp(`[0-9a-z().+\\-*/^·′'\\s${SUPERSCRIPTS}]`, 'i');
const JOINED_BEFORE = new RegExp(`[0-9)${SUPERSCRIPTS}]`);
const JOINED_AFTER = new RegExp(`[\\^${SUPERSCRIPTS}]`);
const OPERAND_END = new RegExp(`[0-9a-z)′'${SUPERSCRIPTS}]`, 'i');
const OPERAND_START = /[0-9a-z(]/i;
const expressionAround = (haystack, start, end) => {
  const isWordLetter = (index) => /[a-z]/i.test(haystack[index] || '');
  const wordAt = (index) => {
    let from = index;
    let to = index;
    while (from > 0 && isWordLetter(from - 1)) from -= 1;
    while (to < haystack.length && isWordLetter(to)) to += 1;
    return { from, to, word: haystack.slice(from, to), call: haystack[to] === '(' };
  };
  const allowed = (index) => {
    const char = haystack[index];
    if (!char || !MATH_CHAR.test(char)) return false;
    if (!isWordLetter(index)) return true;
    const { from, to, word, call } = wordAt(index);
    const joined = JOINED_BEFORE.test(haystack[from - 1] || '') || JOINED_AFTER.test(haystack[to] || '');
    return word.length === 1 || call || joined;
  };
  let from = start;
  let to = end;
  while (from > 0 && allowed(from - 1)) from -= 1;
  while (to < haystack.length && allowed(to)) to += 1;
  // Two operands with only spaces between them are two things, not one term:
  // in "Is 5xy a monomial?" the article "a" is not a factor of 5xy.
  const gap = (index) => {
    if (!/\s/.test(haystack[index])) return false;
    let before = index - 1;
    while (before >= 0 && /\s/.test(haystack[before])) before -= 1;
    let after = index + 1;
    while (after < haystack.length && /\s/.test(haystack[after])) after += 1;
    return before >= 0 && OPERAND_END.test(haystack[before]) && OPERAND_START.test(haystack[after] || '');
  };
  for (let at = start - 1; at >= from; at -= 1) if (gap(at)) { from = at + 1; break; }
  for (let at = end; at < to; at += 1) if (gap(at)) { to = at; break; }
  // A sentence's full stop, a trailing operator and unmatched brackets are not
  // part of what is quoted; a leading minus is (it is the number's sign).
  const piece = haystack.slice(from, to).replace(/[\s.+\-*/·]+$/, '').replace(/^[\s.+*/·]+/, '');
  const balance = (value) => {
    let current = value.trim();
    for (let guard = 0; guard < 8; guard += 1) {
      const open = (current.match(/\(/g) || []).length;
      const close = (current.match(/\)/g) || []).length;
      if (open > close && current.startsWith('(')) current = current.slice(1).trim();
      else if (close > open && current.endsWith(')')) current = current.slice(0, -1).trim();
      else break;
    }
    return current;
  };
  return balance(piece);
};

// Quoted whole: the piece is in what the student reads as a whole token —
// "3x−8" is not quoted by "13x−8", nor "2x+1" by "12x+1", nor "5x" by "5x²".
// Spaces inside it do not matter; the ends are read where the student reads
// them, so the word before a term does not join it ("Degree of 5xy" quotes
// 5xy: squashed, it read "degreeof5xy").
const BOUNDARY = `0-9a-z${SUPERSCRIPTS}`;
const quotedWhole = (shown, piece) => {
  const characters = [...squash(piece)];
  if (!characters.length) return false;
  const pattern = characters.map((character) => character.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*');
  return new RegExp(`(?<![${BOUNDARY}^]|\\d\\.)${pattern}(?![${BOUNDARY}^]|\\.\\d)`, 'i').test(shown);
};
// Mathematics, not prose: an operator, a bracket, or a number against a letter
// ("3x"). "a 3" is the word "a" and a number.
const MATHEMATICS = /[=+\-*/^()·]|\d[a-z]|[a-z]\d/i;

/*
 * A NUMBER QUOTED FROM THE PROMPT IN WORDS (the Thanksgiving packets,
 * "Dropped hints are silent"). "It charges $3 plus $2 per mile" repeats the
 * prompt's own sentence; the student reads it there already, so its 3 is not
 * stated even when 3 is the intercept the item asks for. The quotation is
 * read around the number, as far as it runs on in the prompt word for word
 * (spaces and case aside, every other character the same), and it counts as a
 * quotation only when it holds two content words: words of three letters or
 * more that are not "the", "and", "is" and the like. So "the slope is 3",
 * "x is 3" and "3 and the" never quote anything, whatever the prompt says,
 * while "a pass costs $14 after 4 visits" does where the prompt says it.
 */
const PHRASE_TOKEN = /[a-z]+|\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?|\.\d+/gi;
const STOP_WORDS = new Set(['the', 'and', 'are', 'was', 'were', 'has', 'had', 'have', 'its', 'for', 'with', 'from', 'that', 'this', 'than', 'then', 'into', 'onto', 'your', 'you', 'what', 'which', 'when', 'where', 'there', 'their', 'each', 'every', 'both', 'but', 'not', 'all', 'any', 'one', 'two', 'equals', 'equal', 'answer', 'value', 'gives', 'makes', 'becomes']);
const isContentWord = (token) => /^[a-z]{3,}$/i.test(token) && !STOP_WORDS.has(token.toLowerCase());
const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// The hint's text from `from` to `to` as a pattern: each run of spaces may be
// any run of spaces (or none, beside a symbol), every other character as written.
const phrasePattern = (haystack, from, to) => {
  const pattern = haystack.slice(from, to).split(/(\s+)/).map((part, index, parts) => {
    if (!/^\s+$/.test(part)) return escapeRegExp(part);
    const between = /[a-z0-9]$/i.test(parts[index - 1] || '') && /^[a-z0-9]/i.test(parts[index + 1] || '');
    return between ? '\\s+' : '\\s*';
  }).join('');
  return new RegExp(`(?<![a-z0-9.]|\\d,)${pattern}(?![a-z0-9]|[.,]\\d)`, 'i');
};
const quotedPhrase = (haystack, { start, end }, shown) => {
  if (!shown) return false;
  const tokens = [...haystack.matchAll(PHRASE_TOKEN)].map((match) => ({ start: match.index, end: match.index + match[0].length, word: match[0] }));
  const at = tokens.findIndex((token) => token.start < end && token.end > start);
  if (at < 0) return false;
  let low = at;
  let high = at;
  const found = (from, to) => phrasePattern(haystack, Math.min(tokens[from].start, start), Math.max(tokens[to].end, end)).test(shown);
  if (!found(low, high)) return false;
  for (let grown = true; grown;) {
    grown = false;
    if (high + 1 < tokens.length && found(low, high + 1)) { high += 1; grown = true; }
    if (low > 0 && found(low - 1, high)) { low -= 1; grown = true; }
  }
  return tokens.slice(low, high + 1).filter((token) => isContentWord(token.word)).length >= 2;
};

// The occurrence is part of something the student is shown, quoted whole: a
// point, an expression, or a phrase of the prompt in words (quotedPhrase).
const quotedAt = (haystack, { start, end }, shown) => {
  for (const match of haystack.matchAll(POINT)) {
    if (match.index <= start && end <= match.index + match[0].length && quotedWhole(shown, match[0])) return true;
  }
  const expression = expressionAround(haystack, start, end);
  if (/[a-z]/i.test(expression) && MATHEMATICS.test(expression) && quotedWhole(shown, expression)) return true;
  return quotedPhrase(haystack, { start, end }, shown);
};

/*
 * THE SAME NUMBER, SPELLED ANOTHER WAY (FB03; B-18 and C2-29).
 *
 * The shared guard reads text, so a hint that wrote the answer 1/2 as "0.5",
 * 4/3 as "4 / 3" or "\frac{4}{3}", or 2 as "6/3" passed it: the answer was in
 * the hint, in a spelling nobody looked for. A NUMBER answer is now also read by
 * value against every decimal (0.5, .5, 2.0), fraction (4/3, 4 / 3, 6/3) and
 * LaTeX fraction (\frac{4}{3}) the hint writes, and against a whole number when
 * the answer is spelled another way (2.0 for 2). "02" and the 1 of "1,000" are
 * not read, and a different number — 12, 2.5, −2 for the answer 2 — never is.
 *
 * It states the answer unless the student is told nothing new by it:
 *   - it is part of something the problem shows, quoted whole (the same quotation
 *     rule as for the literal match: "solve 0 = 0.5x − 8" for g(x) = 0.5x − 8);
 *   - or, said in prose, it is a number the problem shows in the form it shows
 *     it ("simplify 2/6", the hint's \frac{2}{6}: the given fraction equals the
 *     answer 1/3 and is not it; "write 0.5 as a fraction": 0.5 is the question).
 *     A form the problem does not show is the answer: 5/10 for 1/2;
 *   - or it is a numerator over a variable ("0.5/n" is not 0.5).
 * A sign is read as the literal match reads it (a minus after an operand is
 * subtraction). Only more hints are held back than before, never fewer.
 */
const SPELLED_NUMBER = /(?<![\d.]|\d,|[a-z])(?:\\[dt]?frac\{\s*(-?\d+(?:\.\d+)?)\s*\}\{\s*(\d+(?:\.\d+)?)\s*\}|(\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*(\d+(?:\.\d+)?|\.\d+))?)/gi;
const LATEX_FRACTION = /^(-?)\\[dt]?frac\{(-?\d+(?:\.\d+)?)\}\{(\d+(?:\.\d+)?)\}$/;

// Every decimal and fraction the text writes, with its value.
const spelledNumbers = (haystack) => [...haystack.matchAll(SPELLED_NUMBER)].flatMap((match) => {
  const latex = match[1] !== undefined;
  const top = Number(latex ? match[1] : match[3]);
  const underText = latex ? match[2] : match[4];
  const value = top / (underText === undefined ? 1 : Number(underText));
  // A whole number is read when the answer is spelled another way (2.0, 4/2),
  // but not "02" or the 1 of "1,000": those are not numbers a hint states.
  if (!latex && !/[./]/.test(match[0]) && (/^0\d/.test(match[0]) || /^,\d{3}/.test(haystack.slice(match.index + match[0].length)))) return [];
  // The number as a problem writes it: 2/6 and its LaTeX form are one fraction;
  // 0.5, .5 and 0.50 are one decimal.
  const form = underText === undefined ? String(top) : `${top}/${Number(underText)}`;
  return Number.isFinite(value) ? [{ start: match.index, end: match.index + match[0].length, raw: match[0].toLowerCase(), form, value }] : [];
});

// The value of a number answer: 3, −2, 0.5, 4/3 — and \frac{4}{3}.
const answerNumber = (value) => {
  const plain = numberValue(value);
  if (plain !== null) return plain;
  const match = LATEX_FRACTION.exec(squash(value));
  if (!match) return null;
  const size = Number(match[2]) / Number(match[3]);
  return Number.isFinite(size) ? (match[1] ? -size : size) : null;
};

// The numbers the problem already shows, each as it writes it and with its sign.
const shownForms = (visibleText) => {
  const haystack = minus(visibleText);
  return new Set(spelledNumbers(haystack).map((token) => `${signBefore(haystack, token.start) === null ? '' : '-'}${token.form}`));
};

// The first place the hint writes this number in another spelling, as the text
// it wrote, or null.
const restatedAs = (haystack, value, shown, visible) => {
  const wanted = answerNumber(value);
  if (wanted === null) return null;
  // Written exactly as the answer is, the literal match decided ("4 / 3" with spaces is not).
  const own = minus(value).toLowerCase().replace(/^-\s*/, '');
  for (const token of spelledNumbers(haystack)) {
    if (token.raw === own) continue;
    if (/^\s*\/\s*[a-z]/i.test(haystack.slice(token.end))) continue;
    const sign = signBefore(haystack, token.start);
    if (Math.abs((sign === null ? token.value : -token.value) - wanted) > 1e-9) continue;
    const occurrence = { start: sign === null ? token.start : sign, end: token.end };
    if (quotedAt(haystack, occurrence, shown)) continue;
    // Said in prose ("write 0.5 as a fraction"), a number the problem shows in
    // this form tells the student nothing new. Inside an expression the hint
    // builds, it does, as for the literal match: only quoting the whole
    // expression excuses it.
    const expression = expressionAround(haystack, occurrence.start, occurrence.end);
    const building = /[a-z]/i.test(expression) && MATHEMATICS.test(expression);
    if (!building && visible.has(`${sign === null ? '' : '-'}${token.form}`)) continue;
    return haystack.slice(occurrence.start, occurrence.end).replace(/\s+/g, '');
  }
  return null;
};

// Every answer the hint states, and for a number written another way, how.
const statements = (hint, { answers = [], visibleText = '', displayText = '' } = {}) => {
  const raw = text(hint);
  if (!raw) return [];
  const haystack = minus(raw);
  // Read with its spaces, so a word is not glued to the term after it (quotedWhole).
  const shown = minus(visibleText);
  let visible = null;
  return list(answers).map(text).filter(Boolean).flatMap((value) => {
    if (hintRevealsAnswer(raw, [value])) {
      if (!isNumberAnswer(value)) return [{ value }];
      // The shared guard reads text; read as numbers, its match may have been a
      // different number only ("2" in "1/2", "−2"). Then this one is not
      // written — but only when every such match is accounted for.
      const { found, candidates } = occurrences(haystack, value);
      const literal = !found.length ? candidates === 0 : !found.every((occurrence) => quotedAt(haystack, occurrence, shown));
      if (literal) return [{ value }];
    }
    if (answerNumber(value) === null) return [];
    visible = visible || shownForms(`${visibleText}\n${displayText}`);
    const written = restatedAs(haystack, value, shown, visible);
    return written === null ? [] : [{ value, written }];
  });
};

/**
 * The answers this hint states. `answers` is the guard's list
 * (questionAnswerValues); `visibleText` is what the student already reads —
 * the prompt and the field labels.
 */
export const statedAnswers = (hint, options = {}) => statements(hint, options).map(({ value }) => value);

// The author reads each value once, with a real minus sign.
const shownValue = (value) => `“${text(value).replace(/(^|[(,\s])-(?=[\d.(a-z])/gi, '$1−')}”`;

/** The verdict, with the author's reason: null when the hint states no answer. */
export const hintAnswerLeak = (hint, options = {}) => {
  const values = [];
  const named = [];
  const seen = new Set();
  statements(hint, options).forEach(({ value, written }) => {
    if (seen.has(squash(value))) return;
    seen.add(squash(value));
    values.push(value);
    // A number written another way says how, so the author can find it.
    named.push(`${shownValue(value)}${written ? ` (written ${shownValue(written)})` : ''}`);
  });
  if (!values.length) return null;
  const listed = named.slice(0, 3).join(', ') + (values.length > 3 ? ' and more' : '');
  return {
    values,
    reason: values.length === 1
      ? `it names ${listed}, which is an answer to this question or part of one`
      : `it names ${listed}, which are answers to this question or parts of them`,
  };
};

/*
 * "Also noted" (pass 3): a hint can describe a slope in words — "goes down 3
 * for every 1 to the right" — when the field asks for the slope −3. The
 * literal guard cannot see it, so Pre-Flight warns (the hint is still shown).
 * Only a field whose label names a slope or a rate of change is read, and
 * only "up/down/rise/fall/drop N … for every / per / each / run of M", so a
 * hint that describes a different slope is never flagged.
 */
const SLOPE_LABEL = /\bslope\b|rate of change/i;
const STEP = /\b(up|down|rises?|falls?|drops?|rise of|fall of|drop of)\s+(?:by\s+)?(\d+(?:\.\d+)?)(?:\s+units?)?\b[^.;]*?\b(?:for every|per|each|for each|over|and a run of|run of)\s+(\d+(?:\.\d+)?)/gi;
const fractionValue = (value) => {
  const match = /^(-?)(\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(squash(value));
  if (!match) return null;
  const size = Number(match[2]) / (match[3] ? Number(match[3]) : 1);
  return Number.isFinite(size) ? (match[1] ? -size : size) : null;
};
export const slopeParaphrases = (hint, fields = []) => {
  const haystack = minus(text(hint));
  if (!haystack) return [];
  const steps = [...haystack.matchAll(STEP)].map((match) => {
    const falling = /down|fall|drop/i.test(match[1]);
    const run = Number(match[3]);
    if (!run) return null;
    return (falling ? -1 : 1) * (Number(match[2]) / run);
  }).filter((value) => value !== null);
  if (!steps.length) return [];
  return list(fields).filter((field) => SLOPE_LABEL.test(text(field?.label))).flatMap((field) => {
    const answers = [field.answer, ...list(field.acceptedAnswers)].map(fractionValue).filter((value) => value !== null);
    return answers.some((answer) => steps.some((step) => Math.abs(step - answer) < 1e-9))
      ? [{ field: text(field.label), answer: text(field.answer) }]
      : [];
  });
};
