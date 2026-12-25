// Shared answer-equivalence rules used by the browser, Teacher Path Simulator,
// and Cloud Functions. A mathematically correct response must not be rejected
// merely because MathLive serializes it differently from the authored key.
//
// Keep deterministic equivalence here rather than in individual renderers. The
// same student response should receive the same verdict everywhere MathMaster
// grades it.

import { numbersOfPowers } from './powerNumbers.mjs';
import { agreesOnFunctionValues } from './functionNotation.mjs';
import {
  expandLatexShorthand,
  parsePolynomial,
  polynomialDegree,
  sameLinearEquation,
  samePolynomial,
  splitEquationSides,
} from './algebraicForm.mjs';
import { editorProductsAsTyped, stackDivisions } from './stackDivisions.mjs';
import { countingCapitals } from './capitalLetters.mjs';
import { exactConstantValue } from './exactConstantValue.mjs';
import { functionNamesAsLetters } from './functionNameForms.mjs';
import { sameExpandedPolynomialExpression } from './expandedPolynomialExpressionEquivalence.mjs';
import { sameMonomialQuotient } from './monomialQuotientEquivalence.mjs';
import { sameLinearInequality } from './linearInequalityEquivalence.mjs';
import { sameLiteralFormula } from './literalFormulaEquivalence.mjs';
import { LINE_FORMS, LINE_FORM_ANY, pointSlopeParts, sameLine, wholeMultipleOfLine, writtenLineForm } from './linearEquationForm.mjs';
import { sameNonnegativeRadicalExpression as sameNonnegativeRadicalExpressionAsTyped } from './nonnegativeRadicalExpressionEquivalence.mjs';
import { sameRationalExpression as sameRationalExpressionAsTyped } from './rationalExpressionEquivalence.mjs';
import { refusesTypedEntry, withoutTrailingFullStop } from './typedEntryGuard.mjs';

// The entry rule, for the graders that load this module on demand (functions/lib/mathPath.js).
export { MAX_TYPED_ANSWER_LENGTH, hasDanglingOperator, isOverLongAnswer, refusesTypedEntry, withoutTrailingFullStop } from './typedEntryGuard.mjs';

const UNICODE_MINUS = /[−–—]/g;

// A word group's contents, however deep: MathLive writes an inserted
// \operatorname{and} back as \operatorname{\mathrm{and}} (the secure
// inequality keypad's "and" key, student pass 3 H-13), which one pass left
// as \mathrm{and}. A group that is just "and" or "or" keeps a space either
// side, so the compound-inequality reader still finds the word in
// `0\le h\mathrm{and}h\le12`.
const WORD_GROUP = /\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g;
const unwrapWordGroups = (value) => {
  let text = value;
  for (let guard = 0; guard < 4 && WORD_GROUP.test(text); guard += 1) {
    WORD_GROUP.lastIndex = 0;
    text = text.replace(WORD_GROUP, (match, body) => (/^\s*(?:and|or)\s*$/i.test(body) ? ` ${body.trim()} ` : body));
  }
  WORD_GROUP.lastIndex = 0;
  return text;
};

/*
 * GR35c: a key written as plain text, `x²`, `x⁻¹`, `2·x` or `3 × 10⁵`, is the
 * editor's `x^{2}`, `x^{-1}`, `2\cdot x` and `3\times 10^{5}`. The editor never
 * sends those characters, so such a key matched nothing a student typed.
 *
 * Here, for the comparisons of what is written (normalizeAnswer, the
 * form-preserving comparison), and NOT for the polynomial reader
 * (algebraicForm.expandLatexShorthand), deliberately: a choice is graded by
 * its option's text against the key, and value-equal options are wrong ones.
 * "24x² + 4x − 26x + 3" and the key "24x² − 4x − 18x + 3" (factoring, "split
 * the middle term") are one polynomial, and "4 × 3" is 12 like "3 × 4" (a
 * matrix size). So such a key takes the editor's spelling of the same
 * expression, not every expression of the same value.
 */
const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const asEditorSpelling = (value) => String(value ?? '')
  .replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (power) => `^{${[...power].map((character) => (character === '⁻' ? '-' : SUPERSCRIPT_DIGITS.indexOf(character))).join('')}}`)
  .replace(/[·⋅]/g, '\\cdot ')
  .replace(/×/g, '\\times ');

/*
 * THE SAME CHARACTER IN ANOTHER FACE OR WIDTH (classroom faults, CF4;
 * docs/plans/2026-12-18-five-classroom-faults.md, fault 4a, as audit three
 * confirmed it; the owner's yes, 2026-12-18). A pasted equation, the
 * character palette or a Japanese or Chinese input method can put 𝑥
 * (U+1D465, mathematical italic) or ｘ (U+FF58, full width) into the field
 * where a typed x would be. It looks right and was graded wrong. With
 * FOLD_LOOK_ALIKE_CHARACTERS on, before anything else reads the text (and
 * after asEditorSpelling, which keeps turning ² into ^{2}):
 *
 *   - U+1D400–1D7FF, the mathematical-alphanumeric block, each character on
 *     its own to its plain letter or digit (NFKC of that one character:
 *     𝑥 → x, 𝐱 → x, 𝟐 → 2); ℎ U+210E (the italic h the block leaves out) → h;
 *   - U+FF01–FF5E, the full-width block, each to the ASCII character 0xFEE0
 *     below it (ｘ → x, ＋ → +, １ → 1, ＾ → ^, ／ → /);
 *   - ÷ and \div → /; ′ U+2032 and ‘ ’ → '; “ ” → ";
 *   - \mathit{…}, \mathsf{…} and \mathcal{…} → their contents, as \mathrm{…}
 *     already is (WORD_GROUP), nested braces and all (\mathit{x^{2}} →
 *     x^{2}); a group whose closing brace is missing stays as typed (CF5).
 *
 * Its place, after asEditorSpelling, does not change a verdict: the two
 * read disjoint characters and neither writes one the other reads, and
 * lookAlikeFold.test.mjs grades every row and every key the fold touches in
 * both orders (CF5).
 *
 * Never a whole-string NFKC: that would read 5² as 52, 2ⁿ as 2n, eˣ as ex
 * and a₁ as a1. Superscripts and subscripts other than the digits
 * asEditorSpelling reads stay as they are, ± stays ± (answerUtils reads it
 * for "±" answer lists), and ½ is not folded.
 *
 * The same text is folded for the key and for the student, in the browser's
 * instant check and on the server alike (this module is both), so a key holds
 * its meaning: tests/platform/lookAlikeFold.test.mjs sweeps every authored key
 * and finds none the fold changes.
 *
 * OFF AS SHIPPED. It changes how every typed answer on the platform is read,
 * and the browser's instant check and the server's grade must turn it on in
 * the same release (hosting and functions together), or a student would be
 * told "right" by one and "wrong" by the other. Off, the build drops it: the
 * grader reads exactly what it read before.
 */
export const FOLD_LOOK_ALIKE_CHARACTERS = false;

// \mathit{…}, \mathsf{…}, \mathcal{…}: the command and its own braces go and
// what they hold stays, braces inside it included (\mathit{x^{2}} → x^{2}).
// The group ends at the brace that balances the opening one, counting \{ and
// \} as characters, not braces; a group with no such brace is left as typed.
const FONT_COMMAND = /\\(?:mathit|mathsf|mathcal)\{/g;
const withoutFontGroups = (value) => {
  let text = value;
  let from = 0;
  for (let guard = 0; guard < 64; guard += 1) {
    FONT_COMMAND.lastIndex = from;
    const command = FONT_COMMAND.exec(text);
    if (!command) break;
    const open = command.index + command[0].length;
    let depth = 1;
    let at = open;
    for (; at < text.length && depth > 0; at += 1) {
      if (text[at] === '\\') at += 1;
      else if (text[at] === '{') depth += 1;
      else if (text[at] === '}') depth -= 1;
    }
    if (depth > 0) {
      from = open;
      continue;
    }
    text = `${text.slice(0, command.index)}${text.slice(open, at - 1)}${text.slice(at)}`;
    from = command.index;
  }
  FONT_COMMAND.lastIndex = 0;
  return text;
};
export const foldLookAlikeCharacters = (value) => {
  const text = String(value ?? '')
    .replace(/[\u{1D400}-\u{1D7FF}]/gu, (character) => character.normalize('NFKC'))
    .replace(/\u210E/g, 'h')
    .replace(/[\uFF01-\uFF5E]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 0xFEE0))
    .replace(/÷|\\div(?![A-Za-z])/g, '/')
    .replace(/[\u2032\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
  return withoutFontGroups(text);
};
const lookAlikesFolded = (value) => (FOLD_LOOK_ALIKE_CHARACTERS ? foldLookAlikeCharacters(value) : value);

/*
 * A TYPED ², ·, × IN A TYPED FIELD (grader spellings, 2026-11). The editor
 * writes `^{2}`, `\cdot` and `\times`; a student typing into a plain-text box
 * (a secure Test, a phone keyboard) can type the characters themselves. Every
 * comparison that reads text took them (asEditorSpelling), but the readers
 * that work the mathematics out — polynomials, rational expressions, roots —
 * deliberately do not (GR35c), so `(x-2)²=4·(y-4)` was refused where the
 * editor's `(x-2)^{2}=4\cdot(y-4)` was right. A typed answer is now read as
 * the editor would have written it: the student's answer only, never the
 * key, and never a choice's option (there an option of the same value is a
 * wrong option, GR06; sameValue's `typed` comes from fieldValueOptions).
 */
const TYPED_EDITOR_CHARACTERS = /[⁰¹²³⁴⁵⁶⁷⁸⁹·⋅×]/;
export const typedAsEditorSpelling = (value) => (typeof value === 'string' && TYPED_EDITOR_CHARACTERS.test(value) ? asEditorSpelling(value) : value);

/*
 * WHAT THE EDITOR WRITES THAT THE SAME CHARACTERS TYPED DO NOT (TS05).
 *
 * Every expression and equation key the secure runtime can issue (425 and 580
 * distinct keys, three draws a family) was typed into the real math editor the
 * way a student builds it. These of its spellings were refused against the
 * very key they spell — on My Math Path, where these fields already use the
 * editor, as on a secure Test:
 *
 *   \middle{\vert}  the bar typed inside set braces, {x | x ≠ 0}: a delimiter
 *                   sized to its braces, as \left and \right size theirs;
 *   _{}             the empty subscript the editor leaves inside a typed
 *                   log_2 (\log_{_{}2}, shown as log₂): no mathematics.
 *   _{_2}           the same typed log base when the student leaves it with
 *                   the arrow key and goes on typing (\log_{_2}\left(32\right),
 *                   tests/browser/secureAccessParity.mjs): a subscript whose
 *                   only content is a subscript with no base is that
 *                   subscript, shown as log₂ all the same.
 *
 *   \sqrt[]{x}      the ⁿ√ key's root with its index box left empty, or
 *   \sqrt[2]{x}     given the index 2 (secure Tests offer ⁿ√ where an item's
 *                   math has a root, #756): the square root √x, which was
 *                   refused against sqrt(x).
 *
 * All go before the shorthand is expanded, so `\log_{2}` is unbraced like
 * every one-character subscript.
 */
const withoutEditorBookkeeping = (value) => value
  .replace(/\\sqrt\s*\[\s*(?:\\placeholder\s*\{\s*\}|\{\s*(?:2\s*)?\}|2)?\s*\]/g, '\\sqrt')
  .replace(/\\middle\s*(?:\{([^{}]*)\}|(?=\S))/g, (match, delimiter = '') => delimiter)
  .replace(/_\{\s*\}/g, '')
  .replace(/_\{\s*_(?:\{([^{}]*)\}|([^{}\s\\]))\s*\}/g, (match, braced = '', single = '') => `_{${braced || single}}`);

/** The index of the `}` that closes the brace group opening at `open`, or -1. */
const braceGroupEnd = (text, open) => {
  let depth = 0;
  for (let index = open; index < text.length; index += 1) {
    if (text[index] === '{') depth += 1;
    else if (text[index] === '}') { depth -= 1; if (depth === 0) return index; }
  }
  return -1;
};

/** What is inside one pair of brackets that encloses the whole of `part`, or null. */
const wholeBracketBody = (part) => {
  const text = part.trim();
  if (!text.startsWith('(') || !text.endsWith(')')) return null;
  let depth = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === '(') depth += 1;
    else if (text[index] === ')') {
      depth -= 1;
      if (depth < 0 || (depth === 0 && index < text.length - 1)) return null;
    }
  }
  return depth === 0 ? text.slice(1, -1) : null;
};

/*
 * Brackets round a WHOLE fraction part or radicand are the editor's, not the
 * student's: the bar or the root already groups it. expandLatexShorthand
 * removes them when nothing inside is bracketed; the editor keeps the
 * brackets a student types, so the keys (-(0)-sqrt(20))/2, sqrt(t-(18)) and
 * cbrt(3x+2) typed into it arrive as \frac{(-(0)-\sqrt{20})}{2},
 * \sqrt{(t-(18))} and \sqrt[3]{(3x+2)} — brackets inside the brackets, or an
 * index on the root — which nothing read (TS05). Only a pair that encloses
 * the whole part goes; `\frac{(a)(b)}{c}` keeps both of its pairs.
 */
const PART_OPENING = /\\(?:frac|sqrt(?:\[[^\]{}]*\])?)\{/g;
const wholeBracketPartsUnwrapped = (value) => {
  let text = value;
  for (let guard = 0; guard < 24; guard += 1) {
    let changed = false;
    PART_OPENING.lastIndex = 0;
    for (let match = PART_OPENING.exec(text); match && !changed; match = PART_OPENING.exec(text)) {
      let open = match.index + match[0].length - 1;
      for (let part = 0; part < (match[0].startsWith('\\frac') ? 2 : 1) && text[open] === '{'; part += 1) {
        const close = braceGroupEnd(text, open);
        if (close < 0) break;
        const body = wholeBracketBody(text.slice(open + 1, close));
        if (body !== null) {
          text = `${text.slice(0, open + 1)}${body}${text.slice(close)}`;
          changed = true;
          break;
        }
        open = close + 1;
      }
    }
    if (!changed) break;
  }
  PART_OPENING.lastIndex = 0;
  return text;
};

/*
 * A PLUS THAT IS ONLY A SIGN (grader spellings, 2026-11). `+5`,
 * `+\frac{1}{x^6}` and `y = +2x + 1` are 5, 1/x⁶ and y = 2x + 1: a plus that
 * opens the answer, or a side of a relation, is the sign of what follows it.
 * It was refused wherever the text was compared (`+1/x^6` for `1/x^6`). Only
 * before something it can be the sign of, so a lone `+` (a sign given as the
 * answer) is still a `+`.
 */
const LEADING_PLUS = /(^|[=<>≤≥≠]|\\(?:leq?|geq?|neq?|lt|gt)(?![A-Za-z]))\s*\+(?=\s*(?:[0-9A-Za-z.(|√π∞]|\\(?:frac|sqrt|pi|infty)(?![A-Za-z])))/g;

export const normalizeStructuralMathLive = (value) => expandLatexShorthand(withoutEditorBookkeeping(lookAlikesFolded(asEditorSpelling(value))), { keepNegativeExponentGroups: true })
  .trim()
  // Directional marks and zero-width format characters are not visible math.
  // MathLive/IME combinations may insert them between otherwise identical
  // tokens, so discard them at the shared browser/server boundary.
  .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
  .replace(UNICODE_MINUS, '-')
  .replace(/\\(?:left|right|bigl|bigr|Bigl|Bigr|biggl|biggr|Biggl|Biggr)\b/g, '')
  // GR34: the editor's \log and \ln (its logₐ key writes \log_{a}(…)) are the
  // log and ln an answer key is written with. \log_4(y) = x + 2 was refused
  // where log_4(y) = x + 2 passed, against the same key.
  .replace(/\\(log|ln)(?![A-Za-z])/g, '$1')
  // A key typed log_10(x) is log base 10 — the editor's \log_{10}(x), which
  // its logₐ key writes too. Unbraced, LaTeX would read base 1 then a 0, a
  // reading nobody means, and the two never met (TS05).
  .replace(/(?<![A-Za-z\\])log_(\d{2,})(?=\s*\()/g, 'log_{$1}')
  // ...and log base 10 is the common log: log_10(100) = 2 is the log(100) = 2
  // a key is written with, and the other way round (Algebra II's log families,
  // where a student may name the base the key leaves out). Only before its
  // argument's bracket, as above.
  .replace(/(?<![A-Za-z\\])log_\{\s*10\s*\}(?=\s*\()/g, 'log')
  // These commands classify a delimiter; they do not change the delimiter's
  // mathematical endpoint semantics.  Remove only the command (and an
  // optional empty group), never its following delimiter.
  .replace(/\\(?:mathopen|mathclose)\s*(?:\{\s*\})?/g, '')
  .replace(/\\lparen/g, '(')
  .replace(/\\rparen/g, ')')
  .replace(/\\dfrac/g, '\\frac')
  .replace(/[\s\S]+/, wholeBracketPartsUnwrapped)
  .replace(/[\s\S]+/, unwrapWordGroups)
  // MathLive commonly serializes visible set braces as \{...\}, \lbrace...
  // \rbrace, or the same tokens wrapped in \left/\right. They are the same
  // mathematical delimiters as authored literal { ... } braces.
  .replace(/\\lbrace/g, '{')
  .replace(/\\rbrace/g, '}')
  .replace(/\\\{/g, '{')
  .replace(/\\\}/g, '}')
  // ...and the same is true of interval brackets. Typing `[-5,7]` into a math
  // field serializes as `\left\lbrack-5,7\right\rbrack`, which every grader
  // used to read as a different answer from the `[-5,7]` in the answer key.
  .replace(/\\lbrack/g, '[')
  .replace(/\\rbrack/g, ']')
  .replace(/\\\[/g, '[')
  .replace(/\\\]/g, ']')
  .replace(/\\varnothing|\\emptyset|∅/g, '∅')
  .replace(LEADING_PLUS, '$1');

/*
 * BRACKETS ROUND A WHOLE ANSWER OR A WHOLE SIDE (grader spellings, 2026-11).
 * `(7x^2 - 3x - 6)` for 7x² − 3x − 6, `y = (2x + 3)`, and a factor given with
 * its brackets, `(x - 2)` for x − 2: a pair round everything groups nothing.
 * Each of those was refused, because a bracket holding a letter and a sign
 * reads as a factored or vertex form's group (hasVariableGrouping). Only a
 * pair round the whole text, however many: never one with a top-level comma
 * inside (a point, an interval, a list), and never one followed by anything
 * (`(x+1)^2`, `(x+1)(x-2)` are not round the whole).
 */
const withoutWholeBrackets = (value) => {
  let text = String(value ?? '').trim();
  for (let guard = 0; guard < 6; guard += 1) {
    const body = wholeBracketBody(text);
    if (body === null || !body.trim() || splitTopLevelCommaList(body).length > 1) break;
    text = body.trim();
  }
  return text;
};

/**
 * One spelling for a division, whichever way it was written.
 *
 * An author types `L = 180/d^2` into the answer key. A student presses the
 * fraction key and the editor sends `L=\frac{180}{d^2}`. Those are the same
 * answer, and the grader marked the student wrong. Canonicalising both onto
 * `\frac` before any text comparison is what makes them agree — and it costs
 * nothing, because a division that cannot be read confidently is left alone.
 */
// π and a square root count as numbers here (stackDivisions.mjs, H-13), so
// the editor's `\frac{\pi}{2}` and the key `pi/2` meet on one spelling.
//
// …and inside a sum, or as an equation's side, the editor's stacked product
// is read as the same keys typed bind it (TS05, the owner's decision):
// \frac{2A}{h}-b_2 is 2A/h-b_2 and h=\frac{2A}{b} is h=2A/b, while a lone
// \frac{3b^2}{a^3} keeps GR35a's reading (stackDivisions.mjs
// editorProductsAsTyped). `side`: the text is one side of an equation, for
// the comparisons that split an equation before reading it.
const canonicalizeDivisions = (value, { side = false } = {}) => editorProductsAsTyped(
  stackDivisions(value, { skipAsciiCalls: false, constantOperands: true }),
  { side },
);

/** `abs(...)` as the bars it means, with the call's own parentheses matched. */
const absCallsAsBars = (value) => {
  let text = String(value ?? '');
  for (let guard = 0; guard < 12; guard += 1) {
    const match = /(?<![A-Za-z\\])abs\s*\(/.exec(text);
    if (!match) break;
    let depth = 0;
    let close = -1;
    for (let index = match.index + match[0].length - 1; index < text.length; index += 1) {
      if (text[index] === '(') depth += 1;
      else if (text[index] === ')') {
        depth -= 1;
        if (depth === 0) { close = index; break; }
      }
    }
    if (close < 0) break;
    text = `${text.slice(0, match.index)}|${text.slice(match.index + match[0].length, close)}|${text.slice(close + 1)}`;
  }
  return text;
};

/*
 * `^{…}` as the group it is: a single number, letter, π or square root
 * unbraced (`^{2}` is `^2`, `^{\pi}` is `^π`), anything else in brackets (`^{n-1}` is `^(n-1)`).
 * Braces inside the exponent are matched, so the editor's
 * `e^{\frac{\sqrt2}{2}}` meets the key `e^(sqrt(2)/2)` (H-13 review): a
 * flat-brace pattern left a nested exponent braced and the two apart.
 */
const SIMPLE_EXPONENT = /^\s*(?:\d+(?:\.\d+)?|[A-Za-z]|π|\\sqrt\{[^{}]*\})\s*$/;
// `^{-3}` and `^{-x}`: unbraced once the divisions are stacked, the spelling
// every comparison read before (N2), and kept braced until then.
const NEGATED_TOKEN = /^\s*-[A-Za-z0-9]\s*$/;
const bracedExponentsAsGroups = (value, { keepCompoundBraced = false } = {}) => {
  let text = value;
  for (let index = text.indexOf('^{'); index >= 0; index = text.indexOf('^{', index + 1)) {
    let depth = 0;
    let close = -1;
    for (let cursor = index + 1; cursor < text.length; cursor += 1) {
      if (text[cursor] === '{') depth += 1;
      else if (text[cursor] === '}') { depth -= 1; if (depth === 0) { close = cursor; break; } }
    }
    if (close < 0) break;
    const body = text.slice(index + 2, close);
    // Left braced until the divisions are stacked (normalizeAnswer): a braced
    // exponent is one operand in LaTeX, while the ASCII `^(…)/` a key may be
    // written with keeps the reading the renderer shows (H-13 review; the
    // owner kept it, GR04, and Pre-Flight flags such a key).
    if (keepCompoundBraced && !SIMPLE_EXPONENT.test(body)) continue;
    const group = SIMPLE_EXPONENT.test(body) || NEGATED_TOKEN.test(body) ? body.trim() : `(${body})`;
    text = `${text.slice(0, index + 1)}${group}${text.slice(close + 1)}`;
  }
  return text;
};

/*
 * A subscript that is an expression, `_{n-1}`, is the index a key writes
 * `_(n-1)` (TS05): the editor's box holds P_{n-1} where the keys of the
 * recursive-sequence families type P_(n-1). Only a subscript with an operation
 * in it; a name's `_{12}` or `_{n}` keeps its spelling.
 */
const bracedSubscriptsAsGroups = (value) => {
  let text = value;
  for (let index = text.indexOf('_{'); index >= 0; index = text.indexOf('_{', index + 1)) {
    const close = braceGroupEnd(text, index + 1);
    if (close < 0) break;
    const body = text.slice(index + 2, close);
    if (!/^[^{}]*[-+*][^{}]*$/.test(body)) continue;
    text = `${text.slice(0, index + 1)}(${body})${text.slice(close + 1)}`;
  }
  return text;
};

/**
 * One spelling for the same symbol, for the comparisons that read text
 * (Job P). Each rewrite names exactly the same mathematics:
 *
 *   - π, `\pi` and `pi` are one constant (a `pi` inside a word is left alone);
 *   - `|x|`, `\lvert x\rvert`, `\vert x\vert` and `abs(x)` are one absolute value;
 *   - an exponent group: `^{n-1}` and `^(n-1)` are the same power, and so are
 *     `^{2}`, `^(2)` and `^2`.
 *
 * Applied to both sides of a comparison, so it can only make two spellings of
 * the same answer agree. It is not applied before the structural parsers
 * (polynomials, intervals, radicals), which keep reading what they always read.
 */
const canonicalSymbolSpellings = (value, { asciiPi = true, keepCompoundBraced = false } = {}) => {
  let text = absCallsAsBars(String(value ?? '')
    .replace(/\\(?:lvert|rvert|vert)(?![A-Za-z])/g, '|')
    // `2sqrt(3)` is the keypad's `2\sqrt{3}`; `\sqrt3` is `\sqrt{3}`.
    .replace(/(?<![A-Za-z\\])sqrt\s*\(([^()]*)\)/g, '\\sqrt{$1}')
    .replace(/\\sqrt\s*([A-Za-z0-9])/g, '\\sqrt{$1}')
    // ASCIIMath's nth root: `root(3)(2)` is the editor's `\sqrt[3]{2}`.
    .replace(/(?<![A-Za-z\\])root\s*\((\d+)\)\s*\(([^()]*)\)/g, (match, index, body) => (index === '2' ? `\\sqrt{${body}}` : `\\sqrt[${index}]{${body}}`))
    // A power and a subscript on one base, in either order: `x^{2}_{1}` is
    // `x_1^2`. Only a number power, so `e^x_1` keeps whatever it meant.
    .replace(/\^(\d|\{\d+\})_(\{[^{}]*\}|[A-Za-z0-9])/g, '_$2^$1')
    // `\pi r^2` loses its space to some comparisons (`\pir^2`): \pi is the
    // constant whatever letter follows (only \pitchfork is another command).
    .replace(/\\pi(?!tchfork)/g, 'π')
    // ASCII `pi` only while spaces still separate letters: once they are
    // gone, `p i` (p times i) would read as pi.
    .replace(asciiPi ? /(?<![A-Za-z\\])pi(?![A-Za-z])/g : /(?!)/g, 'π'));
  text = bracedSubscriptsAsGroups(bracedExponentsAsGroups(text, { keepCompoundBraced }));
  // A negative exponent keeps its brackets: unwrapped, its minus would read as
  // a term's sign to the comparisons that split terms.
  return text.replace(/\^\(((?:\d+(?:\.\d+)?|[A-Za-z]|π))\)/g, '^$1')
    // A root over a number with no bracket, `sqrt8`, is the editor's
    // `\sqrt{8}` (grader spellings, 2026-11): the form reader drops a
    // generated number's brackets, so a key's `sqrt(8)` reads as `sqrt8`,
    // and `(-6-\sqrt{8})/2` was refused for the key `(-(6)-sqrt(8))/2`.
    .replace(/(?<!\\)sqrt\s*(\d+(?:\.\d+)?)/g, '\\sqrt{$1}')
    .replace(/(?<!\\)cbrt\s*(\d+(?:\.\d+)?)/g, '\\sqrt[3]{$1}');
};

/*
 * A power of a unit fraction as one over the power: `(1/2)^π` and `1/2^π` are
 * the same number, and so are the editor's `\left(\frac12\right)^{\pi}` and
 * `\frac{1}{2^{\pi}}` (student pass 3). Only a positive number denominator,
 * where (1/b)^e = 1/b^e for every exponent; `(1/x)^n` and `(2/3)^n` are left
 * as written.
 */
const unitFractionPowers = (value) => value.replace(
  /\(\\frac\{1\}\{(?!0+(?:\.0+)?\})(\d+(?:\.\d+)?)\}\)\^(\d+(?:\.\d+)?|[A-Za-z]|π|\([^()]*\))(?!\^)/g,
  '\\frac{1}{$1^$2}',
);

/*
 * A number fraction times π as π over the denominator: `\frac{1}{2}\pi` is
 * `\frac{\pi}{2}`, and `\frac{3}{4}\pi` is `\frac{3\pi}{4}` (student pass 3,
 * wave 7). The stacked rule only claims a slash spelling (`pi/2`), so the
 * editor's ½π was refused against `pi/2`. Run once spaces are gone, so a
 * number or a name before the fraction (`2\frac{1}{2}\pi`, a mixed number;
 * `x\frac{1}{2}\pi`) is seen and left alone, and nothing may follow π that
 * binds to it (`^`, `_`, a letter, a digit, a group). Nor after a `/`:
 * `1/\frac{1}{2}\pi` is (1/½)·π = 2π as written, not 1/(π/2) (review N1).
 */
const FRACTION_COEFFICIENT_PI = /(?<![\w})\]^_.\\|/])\\frac\{(\d+)\}\{(\d+)\}π(?![A-Za-z0-9^_{(\\])/g;
const fractionCoefficientPi = (value) => value.replace(FRACTION_COEFFICIENT_PI, (match, numerator, denominator) => (
  `\\frac{${numerator === '1' ? '' : numerator}π}{${denominator}}`));

export const normalizeAnswer = (value, { side = false } = {}) => fractionCoefficientPi(unitFractionPowers(canonicalSymbolSpellings(canonicalizeDivisions(canonicalSymbolSpellings(normalizeStructuralMathLive(value), { keepCompoundBraced: true }), { side }), { asciiPi: false }))
  .replace(/\\cdot|\\times/g, '*')
  .replace(/\\infty|∞/g, 'inf')
  .replace(/\\cup|∪/g, 'u')
  .replace(/\\cap|∩/g, 'n')
  .replace(/\\leq?|≤/g, '<=')
  .replace(/\\geq?|≥/g, '>=')
  .replace(/\\neq?|≠/g, '!=')
  .replace(/\\,/g, '')
  .replace(/\{,\}/g, ',')
  .replace(/\s+/g, ''))
  .toLowerCase();

// A number box answer written with its unit sign: `25%` for 25, `$12.50` for
// 12.5 (Job P). Only a sign at the end (%) or the start ($) of a plain number
// is dropped, so 25% is still not 0.25 and nothing else is read as a number.
const withoutUnitSign = (text) => {
  const percent = /^(-?(?:\d+(?:\.\d+)?|\.\d+))\\?%$/.exec(text);
  if (percent) return percent[1];
  const dollars = /^(-?)\\?\$(\d+(?:\.\d+)?|\.\d+)$/.exec(text);
  if (dollars) return `${dollars[1]}${dollars[2]}`;
  return text;
};

export const asNumber = (value) => {
  const text = withoutUnitSign(normalizeAnswer(value));
  if (!text) return null;

  const latexFraction = text.match(/^(-?)\\frac\{([^{}]+)\}\{([^{}]+)\}$/);
  if (latexFraction) {
    const numerator = Number(`${latexFraction[1]}${latexFraction[2]}`);
    const denominator = Number(latexFraction[3]);
    if (Number.isFinite(numerator) && Number.isFinite(denominator) && denominator !== 0) {
      return numerator / denominator;
    }
  }

  const fraction = text.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (fraction) {
    const denominator = Number(fraction[2]);
    return denominator === 0 ? null : Number(fraction[1]) / denominator;
  }
  const numeric = Number(text);
  return Number.isFinite(numeric) ? numeric : null;
};

// The unit sign a number was written with: 25% and $25 are not one answer.
const unitSignOf = (value) => {
  const text = normalizeAnswer(value);
  if (/%$/.test(text)) return '%';
  if (/^-?\\?\$/.test(text)) return '$';
  return '';
};

export const sameNumber = (left, right, tolerance = 1e-6) => {
  const leftSign = unitSignOf(left);
  const rightSign = unitSignOf(right);
  if (leftSign && rightSign && leftSign !== rightSign) return false;
  const a = asNumber(left);
  const b = asNumber(right);
  return a !== null && b !== null && Math.abs(a - b) <= tolerance;
};

const sameTextAsRead = (left, right) => normalizeAnswer(left) === normalizeAnswer(right);
export const sameText = countingCapitals(sameTextAsRead);

/**
 * One number written with US thousands separators: `8,050`, `-12,000`,
 * `$8,050`, `1,234.5`, `12,000%` (and MathLive's `8{,}050`, which
 * normalizeAnswer already reads as `8,050`). Returns the same text with the
 * separators removed, or null when the text is not a correctly grouped number.
 *
 * The grouping must be exact — a first group of one to three digits with no
 * leading zero, then groups of exactly three — so `8,05`, `80,50`, `1,2345`
 * and `0,500` are never read as numbers. Anything with a bracket or a space
 * between entries is not touched either.
 *
 * This is NOT applied inside asNumber or normalizeAnswer. A comma is a
 * separator in ordered pairs, intervals, sets and lists, and `1,234` in a list
 * field is two numbers. Callers use it only where one number is expected
 * (sameNumberWithThousandsSeparators, and the field/literal/table graders
 * that decide that).
 */
const GROUPED_NUMBER = /^-?(?:\\?\$)?[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?(?:\\?%)?$/;
export const withoutThousandsSeparators = (value) => {
  // `1, 250` is a list of two numbers, whatever the normaliser does to the
  // space, so it is never 1250 in any field. The owner confirmed this (GR02):
  // it is what live has done since #496, and a separator has no space.
  if (/,\s/.test(String(value ?? ''))) return null;
  const text = normalizeAnswer(value);
  return GROUPED_NUMBER.test(text) ? text.replace(/,/g, '') : null;
};

/**
 * The same number, when at least one side is written with thousands
 * separators: `8,050` for a key of 8050, `8050` for a key authored `8,050`.
 * Unit signs keep their meaning (sameNumber): `$8,050` is 8050 but not 8050%.
 * False when neither side is grouped, so it never changes another verdict.
 */
export const sameNumberWithThousandsSeparators = (left, right, tolerance = 1e-6) => {
  const a = withoutThousandsSeparators(left);
  const b = withoutThousandsSeparators(right);
  if (a === null && b === null) return false;
  return sameNumber(a ?? left, b ?? right, tolerance);
};

/*
 * A NUMBER BOX AN OLDER TEACHER IMPORT STAMPED AS A SET BOX (RT02).
 *
 * Before the teacher import learned that a Question Family key such as {{k}}
 * is a value (f0b49bcb), its own copy of the set rule read the placeholder's
 * braces as roster notation and stamped the field `type: 'set'` (and
 * `toolProfile: 'set'` when none was authored). Assignments imported then
 * still gave students the set keypad for one number, and the grader read the
 * box as a list, so 1,280 was refused. A key with no brace, comma, semicolon
 * or empty-set sign once its {{name}} placeholders are read as values (the
 * import's own token, authoringIntentV5Core.js) is one value, never a set.
 *
 * So the field is READ without the stamp, by the keypad and by every grader;
 * the stored question is never rewritten (a Question Family pin fingerprints
 * its template, and a rewrite would strand every pin already delivered). The
 * only verdict this changes is a grouped number's, which it makes right.
 */
const FAMILY_TOKEN = /\{\{\s*[A-Za-z_][A-Za-z0-9_]*\s*(?:\|\s*[A-Za-z]+\s*)?\}\}/g;
const SET_SIGNS = /[{},;∅]|\\(?:emptyset|varnothing)/;
const isOneValueKey = (value) => {
  const text = String(value ?? '').trim().replace(FAMILY_TOKEN, '0');
  return Boolean(text) && !SET_SIGNS.test(text);
};
export const withoutStaleSetStamp = (field) => {
  if (!field || typeof field !== 'object' || String(field.type ?? '').trim().toLowerCase() !== 'set') return field;
  const keys = [field.answer, ...(Array.isArray(field.acceptedAnswers) ? field.acceptedAnswers : [])]
    .filter((value) => String(value ?? '').trim() !== '');
  if (!keys.length || !keys.every(isOneValueKey)) return field;
  const { type: _stamp, ...unstamped } = field;
  if (String(unstamped.toolProfile ?? '').trim().toLowerCase() === 'set') delete unstamped.toolProfile;
  return unstamped;
};

// Field declarations whose answer is several values separated by commas. In
// these, `1,234` is two entries, never one thousand two hundred thirty-four.
const COMMA_SEPARATED_FORMATS = new Set([
  'orderedpair', 'coordinate', 'coordinates', 'point', 'tuple', 'vector',
  'interval', 'intervalnotation', 'set', 'setnotation', 'setbuilder',
  'numericset', 'list', 'roster', 'sequence', 'matrix',
]);

/**
 * Does this field expect ONE number, so a thousands separator in it (or in its
 * key) is grouping rather than a separator between values?
 *
 * Refused for anything declared comma-separated and for opt-in element
 * partial credit (a roster). A Digital SAT number box accepts a correctly
 * grouped number, as it has since #496: `1,280` is right by value, and if the
 * SAT's own no-comma entry rule is wanted it belongs at entry (the box
 * declining the keystroke), never as a right value graded wrong. The owner
 * confirmed this (GR09); there is no entry-time comma rule today. The
 * assignment matcher (answerUtils), the Path grader (functions/lib/mathPath.js)
 * and the teacher's Path simulation all ask it, and pass its answer to
 * sameValue.
 */
export const fieldAcceptsThousandsSeparators = (stored = {}) => {
  const field = withoutStaleSetStamp(stored);
  if (field?.partialCredit === 'matchedElements') return false;
  return ![
    field?.equivalence,
    field?.answerFormat,
    field?.inputContract?.format,
    field?.notation,
    field?.inputMode,
    field?.inputProfile,
    field?.toolProfile,
  ].some((value) => COMMA_SEPARATED_FORMATS.has(String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '')));
};

// #496 (main): the same rule inside sameValue, so every surface that compares
// one number with sameValue reads the student's grouped number. Only the
// STUDENT's side (left), only against a key that is one number with no comma,
// and never across a comma followed by a space (a list). The grouping is the
// strict one above (no leading zero: `0,500` is not 500). A caller that knows
// its field is a list, a pair or a roster turns it off
// (`sameValue(a, b, tolerance, { thousandsSeparators: false })`).
const sameThousandsGroupedNumber = (student, key, tolerance) => {
  const plain = withoutThousandsSeparators(student);
  if (plain === null || normalizeAnswer(key).includes(',') || asNumber(key) === null) return false;
  return sameNumber(plain, key, tolerance);
};

/*
 * A SQUARE BRACKET ON ∞ IS WRONG (tgp-u1-2, docs/reviews/2026-11-21-
 * thanksgiving-packet-tool-check.md). ∞ is not a number, so no interval can
 * include it: `[-1, ∞]` is not interval notation. This reader used to turn
 * that `]` into `)` silently, so a student who wrote it was marked right.
 *
 *   infinityBrackets: 'reject' (the default) — a `[` on −∞ or a `]` on ∞
 *                     makes the text unreadable (null), so it never matches.
 *                     Every reader of a STUDENT's typing uses this.
 *                     'round' — read that bracket as the round one it must
 *                     be. Only for an authored KEY, so a key written that way
 *                     still has its one right answer rather than none.
 */
const INFINITY_BRACKET_MODES = new Set(['reject', 'round']);

/** Parse interval notation only when a caller has declared interval semantics. */
export const parseCanonicalIntervalNotation = (value, { infinityBrackets = 'reject' } = {}) => {
  const squareOnInfinity = INFINITY_BRACKET_MODES.has(infinityBrackets) ? infinityBrackets : 'reject';
  const raw = normalizeStructuralMathLive(value)
    .replace(/\\infty|∞/g, '∞')
    .replace(/\\cup|∪/g, '∪')
    .replace(/\{\s*,\s*\}/g, ',')
    .replace(/\\(?:,|;|!|quad|qquad)\b/g, '')
    .replace(/infinity|infty|inf/gi, '∞')
    // Legacy/authored interval keys commonly use ASCII u for union:
    //   (-inf,-7)u(-7,inf)
    // This parser only runs for fields explicitly declared as interval
    // notation, so treating standalone u/U between interval pieces as union is
    // unambiguous and keeps authored keys, MathLive \cup, and Unicode ∪ equal.
    .replace(/\b[uU]\b/g, '∪')
    .trim();
  if (!raw) return null;
  const pieces = raw.split('∪').map((piece) => piece.trim()).filter(Boolean);
  if (!pieces.length) return null;
  const parsed = [];
  for (const piece of pieces) {
    // An endpoint is ±∞, a decimal, or an exact fraction: `1/2`, `-3/4`,
    // `\frac{1}{2}`, or the keypad's `\frac{-1}{2}` (a sign inside the fraction;
    // asNumber settles it). A fraction endpoint used to make the whole answer
    // unreadable, so `(1/2, 3]` was wrong even typed exactly as the key (Job P).
    //
    // ∞ may carry its sign either way: `+∞` is how many textbooks and
    // calculators write the upper end, and it is the same ∞. A `+∞` on the
    // LEFT is still unreadable: it would make min > max, which is refused below.
    const match = piece.match(/^([[(])\s*([-+]?∞|-?\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?|-?\\frac\{-?\d+(?:\.\d+)?\}\{-?\d+(?:\.\d+)?\})\s*,\s*([-+]?∞|-?\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)?|-?\\frac\{-?\d+(?:\.\d+)?\}\{-?\d+(?:\.\d+)?\})\s*([\])])$/);
    if (!match) return null;
    const endpoint = (token) => {
      if (token.includes('∞')) return token.startsWith('-') ? -Infinity : Infinity;
      const value = asNumber(token.replace(/\s+/g, ''));
      return value === null ? Number.NaN : value;
    };
    const min = endpoint(match[2]);
    const max = endpoint(match[3]);
    if (Number.isNaN(min) || Number.isNaN(max) || min > max) return null;
    const squareBracketOnInfinity = (match[1] === '[' && !Number.isFinite(min)) || (match[4] === ']' && !Number.isFinite(max));
    if (squareBracketOnInfinity && squareOnInfinity === 'reject') return null;
    parsed.push({ min, max, minClosed: match[1] === '[' && Number.isFinite(min), maxClosed: match[4] === ']' && Number.isFinite(max) });
  }
  return parsed.sort((a, b) => a.min - b.min || a.max - b.max);
};

/**
 * The student's interval notation (`left`) against a key (`right`). The
 * student's is read strictly — a square bracket on ∞ is wrong — and the key's
 * with `infinityBrackets: 'round'`, so a key written `[-1, ∞]` is still
 * answered by `[-1, ∞)` and by nothing else.
 */
export const sameIntervalNotation = (left, right, tolerance = 1e-6) => {
  const a = parseCanonicalIntervalNotation(left);
  const b = parseCanonicalIntervalNotation(right, { infinityBrackets: 'round' });
  if (!a || !b || a.length !== b.length) return false;
  const endpointEqual = (x, y) => x === y || (Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) <= tolerance);
  return a.every((interval, index) => endpointEqual(interval.min, b[index].min)
    && endpointEqual(interval.max, b[index].max)
    && interval.minClosed === b[index].minClosed
    && interval.maxClosed === b[index].maxClosed);
};

export const splitTopLevelCommaList = (value) => {
  const parts = [];
  let token = '';
  let roundDepth = 0;
  let squareDepth = 0;
  let braceDepth = 0;

  for (const char of String(value ?? '')) {
    if (char === '(') roundDepth += 1;
    else if (char === ')') roundDepth = Math.max(0, roundDepth - 1);
    else if (char === '[') squareDepth += 1;
    else if (char === ']') squareDepth = Math.max(0, squareDepth - 1);
    else if (char === '{') braceDepth += 1;
    else if (char === '}') braceDepth = Math.max(0, braceDepth - 1);

    if (char === ',' && roundDepth === 0 && squareDepth === 0 && braceDepth === 0) {
      parts.push(token.trim());
      token = '';
    } else {
      token += char;
    }
  }
  parts.push(token.trim());
  return parts;
};

/**
 * Parse finite roster-form set notation. Returns null when the response is not
 * written as a set, and [] for the empty set.
 *
 * Examples accepted as the same structure:
 *   {-4, -3, -2}
 *   \\{-4,-3,-2\\}
 *   \\left\\lbrace -4,-3,-2 \\right\\rbrace
 */
export const parseFiniteSetNotation = (value) => {
  const text = normalizeStructuralMathLive(value).trim();
  if (!text) return null;
  if (text === '∅') return [];
  if (!(text.startsWith('{') && text.endsWith('}'))) return null;
  const inner = text.slice(1, -1).trim();
  if (!inner) return [];
  const parts = splitTopLevelCommaList(inner);
  if (parts.some((part) => !part)) return null;
  return parts;
};

export const looksLikeFiniteSetNotation = (value) => parseFiniteSetNotation(value) !== null;

const invertInequalityOperator = (operator) => ({
  '<': '>',
  '<=': '>=',
  '>': '<',
  '>=': '<=',
}[operator] || operator);

const canonicalSimpleInequality = (value) => {
  const text = normalizeAnswer(value);
  if (!text || text.includes('!=')) return null;

  // Range quantities are routinely written either as V or V(t), f or f(x).
  // In an inequality these name the same dependent quantity; the argument is
  // notation, not a second mathematical variable. Keep this deliberately
  // narrow: one function letter and one single-letter argument only.
  const quantityPattern = '[a-z](?:\\([a-z]\\))?';
  const canonicalQuantity = (variable) => {
    const match = /^([a-z])(?:\([a-z]\))?$/.exec(String(variable || ''));
    return match ? match[1] : null;
  };

  const constraint = (variable, operator, bound) => {
    const numeric = asNumber(bound);
    const quantity = canonicalQuantity(variable);
    if (!quantity || numeric === null) return null;
    const side = operator === '>' || operator === '>=' ? 'lower' : 'upper';
    return { variable: quantity, side, operator, bound: numeric };
  };

  const direct = text.match(new RegExp('^(' + quantityPattern + ')(<=|>=|<|>)(-?\\d+(?:\\.\\d+)?)$'));
  if (direct) {
    const item = constraint(direct[1], direct[2], direct[3]);
    return item ? { variable: item.variable, constraints: [item] } : null;
  }

  const reversed = text.match(new RegExp('^(-?\\d+(?:\\.\\d+)?)(<=|>=|<|>)(' + quantityPattern + ')$'));
  if (reversed) {
    const item = constraint(reversed[3], invertInequalityOperator(reversed[2]), reversed[1]);
    return item ? { variable: item.variable, constraints: [item] } : null;
  }

  const chained = text.match(new RegExp('^(-?\\d+(?:\\.\\d+)?)(<=|>=|<|>)(' + quantityPattern + ')(<=|>=|<|>)(-?\\d+(?:\\.\\d+)?)$'));
  if (!chained) return null;

  const first = constraint(chained[3], invertInequalityOperator(chained[2]), chained[1]);
  const second = constraint(chained[3], chained[4], chained[5]);
  if (!first || !second) return null;
  return {
    variable: first.variable,
    constraints: [first, second].sort((a, b) => a.side.localeCompare(b.side)),
  };
};

export const sameSimpleInequality = (left, right, tolerance = 1e-6) => {
  const a = canonicalSimpleInequality(left);
  const b = canonicalSimpleInequality(right);
  if (!a || !b || a.variable !== b.variable || a.constraints.length !== b.constraints.length) return false;
  return a.constraints.every((constraint, index) => {
    const other = b.constraints[index];
    return constraint.side === other.side
      && constraint.operator === other.operator
      && Math.abs(constraint.bound - other.bound) <= tolerance;
  });
};

const sameAtomicValue = (left, right, tolerance = 1e-6) => (
  sameNumber(left, right, tolerance) || sameText(left, right)
);


/**
 * Compare an inverse-function equation without treating f^{-1}(x) as a
 * polynomial variable.
 *
 * The generic linear-equation fallback intentionally cannot parse function
 * notation on the left side. That meant a student could write the exact visible
 * inverse equation and still be marked wrong merely because MathLive serialized
 * the right side as a stacked fraction and the bank key used a slash.
 *
 * We keep the requested FORM strict:
 *   - both equations must put the same inverse-function name on the left;
 *   - only the right-hand linear polynomial is compared algebraically;
 *   - degree > 1 is refused, just like sameLinearEquation.
 */
const inverseFunctionHead = (value) => {
  const normalized = normalizeStructuralMathLive(value)
    .replace(/\s+/g, '')
    .replace(/⁻¹/g, '^-1')
    .replace(/\^\{\s*-1\s*\}/g, '^-1')
    .toLowerCase();
  const match = /^([a-z])\^-1\(([a-z])\)$/.exec(normalized);
  return match ? `${match[1]}^-1(${match[2]})` : null;
};

export const sameInverseFunctionEquation = (left, right, tolerance = 1e-6) => {
  const a = splitEquationSides(left);
  const b = splitEquationSides(right);
  if (!a || !b) return false;

  const leftHead = inverseFunctionHead(a.left);
  const rightHead = inverseFunctionHead(b.left);
  if (!leftHead || !rightHead || leftHead !== rightHead) return false;

  const one = parsePolynomial(a.right);
  const two = parsePolynomial(b.right);
  if (one && two && polynomialDegree(one) <= 1 && polynomialDegree(two) <= 1) return samePolynomial(one, two, tolerance);
  // Any other inverse, however it is written (INVERSE-SAME-ALGEBRA): 1+2/x is
  // 2/x+1 and x^2-6x+6 is (x-3)^2-3. No side holds the letter solved for: a
  // capital Omega is in neither text once both are in small letters.
  return sameLiteralFormula(a.right.toLowerCase(), b.right.toLowerCase(), '\\Omega');
};


/**
 * Compare two equations that are BOTH written in expanded polynomial form.
 *
 * This is intentionally narrower than "algebraically equivalent polynomial".
 * A question that asks for standard form should accept:
 *
 *   y = 1*x^2 + (-6)*x + (1)
 *   y = x^2 - 6x + 1
 *
 * because those are merely machine-vs-human spellings of the SAME expanded
 * form. But it should NOT silently accept vertex/factored form:
 *
 *   y = (x - 3)^2 - 8
 *
 * even though that expands to the same polynomial. Form is part of the skill
 * in many Algebra I/II questions.
 */
// What an equation's left side names when it defines something: `y`, `f(x)`,
// `h(t)`, `a_n`, `P_{n-1}` (normalizeAnswer's spelling).
const NAMED_QUANTITY = /^[a-z](?:_(?:\{[^{}]*\}|\([^()]*\)|[a-z0-9]+))?(?:\([a-z]\))?$/;

const hasVariableGrouping = (value) => {
  // Brackets round the whole side are no group (withoutWholeBrackets).
  const text = withoutWholeBrackets(normalizeStructuralMathLive(value).replace(/\s+/g, ''));
  // Parentheses/brackets containing a variable AND an addition/subtraction
  // are structural algebra groups (vertex/factored form), not harmless
  // parentheses around a generated numeric coefficient such as (-6).
  return /[\(\[][^)\]]*[A-Za-z][^)\]]*[+\-][^)\]]*[\)\]]/.test(text);
};


/**
 * Normalize cosmetic machine-vs-human differences WITHOUT changing algebraic
 * form or term order.
 *
 * Examples that should become identical:
 *   f(x)=2*(x-(4))^2+(-3)
 *   f(x)=2(x-4)^2-3
 *
 *   y=1*x^2+(-6)*x+(1)
 *   y=x^2-6x+1
 *
 * This is intentionally NOT an expander or simplifier. It does not transform
 * vertex form into standard form, factor, distribute, reorder terms, or move
 * anything across the equals sign.
 */
// Brackets round one number, which group nothing and go: `x-(-5)`, `3(2)^n`.
// Round a NEGATIVE number under a power they do group: (-2)^n is not -2^n, nor
// (-2)^2 -2^2, so they stay. An odd whole power, 3 or -1, is the same without them.
const ODD_POWER = '(?:[-−]\\s*)?\\d*[13579](?![\\d.])';
const PLAIN_NUMBER_BRACKETS = `\\((\\d+(?:\\.\\d+)?|-\\d+(?:\\.\\d+)?(?!\\)\\s*\\^(?!\\s*(?:${ODD_POWER}|\\{\\s*${ODD_POWER}\\s*\\}|\\(\\s*${ODD_POWER}\\s*\\)))))\\)`;
// …and straight after a factor they say "times": x(-5) is x*-5, never x-5. Not
// after a function's name, a command (`\cdot`, `\ne`) or a word: `x is (-5)`,
// `3 to (-1)`. Letters with a space after them are a word, but for one alone.
const TIMES_NEGATIVE = /((?:[\d)\]π]|(?<!(?:or|and|\\(?:text|mathrm|operatorname)\s*\{[^{}]*)\s*)\}|(?<![A-Za-z\\])(?:[A-Za-z]|(?!(?:or|and|is|to|sin|cos|tan|sec|csc|cot|log|ln|abs|exp)(?![A-Za-z]))[A-Za-z]{2,3}(?!\s)))\s*)(?=\(\s*[-−]\s*\d+(?:\.\d+)?\s*\))/g;
// The same after the bar that closes an absolute value, |x|(-5): every second one.
const BAR_BEFORE_NEGATIVE = /(?<=[\w)\]}]\s*)\|\s*(?=\(\s*[-−]\s*\d+(?:\.\d+)?\s*\))/g;
// Both with a long minus or a space inside: `(− 3)^2`, `x(− 5)`. Elsewhere such
// brackets are read as they always were, `(−2)/(x+1)` over its whole denominator.
const LOOSE_NEGATIVE = /((?:\*|\\cdot|\\times)\s*)?\(\s*[-−]\s*(\d+(?:\.\d+)?)\s*\)(\s*\^)?/g;
const tightNegative = (match, times = '', number, power = '') => (times || power ? `${times}(-${number})${power}` : match);
// Beside brackets that stay, `sqrt((-3)^2+16)`, a root and a power are written
// as the editor does: the readers of a typed root stop at a bracket inside it.
const BRACKETS_KEPT = /\(-\d+(?:\.\d+)?\)/;
const BRACED_POWER = /(\^)\s*\{(?!\s*-?\d+\s*\})([^{}]*)\}/g;
// …and without the times sign that changes how a fraction is read: `(-4)^2n`.
const TIMES_UNWRITTEN = /(?<=[A-Za-z)\]}]|\)\s*\^\s*\d+)\s*(?:\*|\\cdot(?![A-Za-z])|\\times(?![A-Za-z]))\s*(?=[A-Za-z(\\])/g;
const TYPED_ROOT = /((?<![A-Za-z\\])(?:sqrt|cbrt)|[√∛∜]|\\surd)\s*(?=\()/g;
const ROOT_INDEX = { cbrt: '[3]', '∛': '[3]', '∜': '[4]' };
const besideKeptBrackets = (value) => (!BRACKETS_KEPT.test(value) ? value : [...value.matchAll(TYPED_ROOT)].reverse()
  .reduce((text, { 0: match, 1: name, index }) => {
    const open = index + match.length;
    const close = closingGroupEnd(text, open);
    return close < 0 ? text : `${text.slice(0, index)}\\sqrt${ROOT_INDEX[name] || ''}{${text.slice(open + 1, close)}}${text.slice(close + 1)}`;
  }, value)
  .replace(BRACED_POWER, '$1($2)')
  .replace(TIMES_UNWRITTEN, ''));
// A plus that opens a bracket or a brace (normalizeFormPreservingSide).
const OPENING_PLUS = /([({])\+/g;
const normalizeFormPreservingSide = (value, { side = false } = {}) => {
  // Remove generator bookkeeping around SINGLE numeric parameters BEFORE
  // structural MathLive normalization. This ordering matters for radicals:
  //
  //   sqrt(x-(1))  -> sqrt(x-1) -> \\sqrt{x-1}
  //
  // If the parentheses are removed only AFTER `normalizeStructuralMathLive`,
  // the first spelling is still ASCII `sqrt(...)` while the student spelling
  // has already become LaTeX `\\sqrt{...}`, and a correct answer is rejected.
  //
  // Settling signs here is equally important:
  //   x-(-5) -> x+5
  //   x+(-5) -> x-5
  let radicalReady = String(value ?? '')
    // The editor sizes every bracket a student types, \left( … \right) (TS05).
    // Read as plain brackets first, or `5\left(4\right)^{n-1}` misses both
    // rules below and ends as 54^{n-1}, while the typed 5(4)^(n-1) is right.
    .replace(/\\(?:left|right)(?![A-Za-z])/g, '')
    // Brackets round the whole side go before the rules below read its first
    // term: `(1(x-1)^2-8)` is `1(x-1)^2-8`, whose 1 then goes (withoutWholeBrackets).
    .replace(/[\s\S]+/, withoutWholeBrackets)
    // A student naturally writes a geometric sequence as 5(4)^(n-1), while
    // generated keys often store 5*(4)^(n-1). Preserve that multiplication
    // BEFORE removing numeric bookkeeping parentheses. Restrict this to a
    // numeric coefficient immediately followed by a powered numeric base, so
    // named calls such as sqrt(4) and structural groups are untouched.
    .replace(TIMES_NEGATIVE, '$1*')
    .replace(BAR_BEFORE_NEGATIVE, (bar, at, whole) => (whole.slice(0, at).split('|').length % 2 ? bar : '|*'))
    .replace(LOOSE_NEGATIVE, tightNegative)
    .replace(new RegExp(`(\\d)${PLAIN_NUMBER_BRACKETS}(?=\\s*\\^)`, 'g'), '$1*$2')
    .replace(new RegExp(PLAIN_NUMBER_BRACKETS, 'g'), '$1');

  for (let guard = 0; guard < 4; guard += 1) {
    const next = radicalReady
      .replace(/\+\+/g, '+')
      .replace(/\+-/g, '-')
      .replace(/-\+/g, '-')
      .replace(/--/g, '+');
    if (next === radicalReady) break;
    radicalReady = next;
  }

  // A student commonly writes 8sqrt(x) while a generator stores 8*sqrt(x).
  // Insert only the missing multiplication marker before the named radical
  // call BEFORE MathLive/ASCII radical normalization.
  radicalReady = radicalReady
    .replace(/([0-9A-Za-z)\]])sqrt\s*\(/g, '$1*sqrt(');
  radicalReady = besideKeptBrackets(radicalReady);

  let text = canonicalizeDivisions(normalizeStructuralMathLive(radicalReady), { side })
    .replace(/\\cdot|\\times/g, '*')
    .replace(/\s+/g, '')
    .replace(/\^\{(-?\d+)\}/g, '^$1')
    // The editor's relation keys are the typed pairs (grader spellings,
    // 2026-11): `x\ne -5` was refused for the key `x!=(-5)`.
    .replace(/\\neq?(?![A-Za-z])|≠/g, '!=')
    .replace(/\\leq?(?![A-Za-z])|≤/g, '<=')
    .replace(/\\geq?(?![A-Za-z])|≥/g, '>=');

  // Parentheses around generated numeric parameters are bookkeeping:
  //   x-(4) -> x-4
  //   x-(-2) -> x--2 -> x+2
  //   +(-3) -> +-3 -> -3
  // They are not algebraic grouping around a variable expression.
  text = text.replace(new RegExp(PLAIN_NUMBER_BRACKETS, 'g'), '$1');

  // Settle adjacent signs created by removing numeric bookkeeping parentheses.
  for (let guard = 0; guard < 4; guard += 1) {
    const next = text
      .replace(/\+\+/g, '+')
      .replace(/\+-/g, '-')
      .replace(/-\+/g, '-')
      .replace(/--/g, '+')
      // A plus that opens a bracket is only a sign (grader spellings,
      // 2026-11): `(-(-6)+…)/2` is `(6+…)/2`. Not in a point or a list, whose
      // coordinate `-(-2)` is a calculation and stays one (pass 3, review B2).
      .replace(OPENING_PLUS, (match, open) => (text.includes(',') ? match : open));
    if (next === text) break;
    text = next;
  }

  // A generated zero term is bookkeeping as well (grader spellings, 2026-11),
  // but not in a point or a list: its coordinate `0+1` is a calculation.
  if (!text.includes(',')) text = withoutZeroTerms(text);

  // An explicit multiplication mark next to a variable/group is just a typing
  // style. Do NOT remove 2*3, because turning it into 23 would change value.
  text = text
    .replace(/([0-9A-Za-z)\]}])\*(?=[A-Za-z(])/g, '$1')
    .replace(/([0-9A-Za-z)\]])\*(?=\\sqrt[[{])/g, '$1')
    .replace(/([A-Za-z)\]|])\*(?=\()/g, '$1');

  // A power of one is no power (grader spellings, 2026-11): a generated
  // `x^1*\sqrt[3]{x^1}` is the `x\sqrt[3]{x}` the editor writes. Only on a
  // letter or a group: 10^1 is left as written.
  text = text.replace(/([A-Za-z)\]}π])\^1(?![\d.])/g, '$1');

  // Suppress a coefficient of one only where algebra convention suppresses it.
  // 1x -> x, 1(x+2) -> (x+2), -1x -> -x.
  text = text
    .replace(/^1(?=[A-Za-z(])/g, '')
    .replace(/^\-1(?=[A-Za-z(])/g, '-')
    .replace(/([+\-])1(?=[A-Za-z(])/g, '$1');

  return text;
};

/*
 * THE SAME TERMS AND FACTORS IN ANOTHER ORDER (grader spellings, 2026-11).
 * `(x+3)(x+2)` for `(x+2)(x+3)`, `5 + 2\sqrt{3}` for `2\sqrt{3} + 5`,
 * `6\sqrt{x}x^3` for `6x^3\sqrt{x}`, `2x - 8 + x^2 = 0` for
 * `x^2 + 2x - 8 = 0`: each was refused, because only a constant term moved
 * (constantTermsLast) and the polynomial readers refuse a bracket, a root or π.
 * A sum's terms and a product's factors in another order are the same answer
 * in the same form: each term and each factor keeps its own form, nothing is
 * expanded, combined, cancelled or moved across the equals sign. So a
 * factored answer stays factored and an unsimplified one stays unsimplified.
 * Whole terms and whole factors move, and so do the terms of a sum in
 * brackets (`2(4+x)^4` for `2(x+4)^4`, the content audit 2026-12-05): each
 * still keeps its own form. Inside a root, a fraction or bars nothing does
 * (an author lists `|69-c|` and `|-c+69|` as two spellings, and Pre-Flight
 * would call one of them redundant).
 *
 * commutedSum returns the text with every sum and product in one order, or
 * null when it holds something this does not read (then nothing moves):
 *   - a comma, a relation, ±, bars inside bars, or a name run into a letter;
 *   - a number straight after a factor (`x2`, `\sqrt{3}2`): it is no product
 *     anyone writes, and a mixed number (`3\frac{1}{2}`) is one number;
 *   - a run of letters that could be a word (`no` is not `on`): letters are
 *     factors only in a product that also holds a number, a power, a bracket,
 *     a root or π, and never four or more in a row;
 *   - two capital letters in one product: AB is not BA when they are matrices.
 * A number written first stays first. A letter straight before a bracket is a
 * product only when the bracket holds that letter (`x(x+3)`); otherwise it may
 * be a call (`f(x)`, `a(x-h)`), and stays one factor with its bracket.
 * Called once the side is in the form normaliser's spelling (form()), after a
 * plain-text `/` has already been refused (GR04).
 */
const FUNCTION_CALL_NAME = /^(?:sqrt|cbrt|root|abs|log|ln|sin|cos|tan|sec|csc|cot|exp)(?![A-Za-z])/;
const closingGroupEnd = (text, open) => {
  const opener = text[open];
  const closer = { '(': ')', '[': ']', '{': '}' }[opener];
  let depth = 0;
  for (let index = open; index < text.length; index += 1) {
    if (text[index] === opener) depth += 1;
    else if (text[index] === closer) { depth -= 1; if (depth === 0) return index; }
  }
  return -1;
};
// Where a factor's powers and subscripts end (`x_1^2`, `(x+1)^{n-1}`), or -1.
const attachmentsEnd = (text, start) => {
  let cursor = start;
  for (let guard = 0; guard < 4 && (text[cursor] === '^' || text[cursor] === '_'); guard += 1) {
    let next = cursor + 1;
    if (text[next] === '-') next += 1;
    if (text[next] === '(' || text[next] === '{') {
      const close = closingGroupEnd(text, next);
      if (close < 0) return -1;
      cursor = close + 1;
      continue;
    }
    const atom = /^(?:\d+(?:\.\d+)?|[A-Za-z]|π|\\sqrt\{[^{}]*\})/.exec(text.slice(next));
    if (!atom) return -1;
    cursor = next + atom[0].length;
  }
  return cursor;
};

// One term's factors in one order, or null. A bracket, a root, a fraction or
// a bar keeps what is inside it as written: only whole factors move.
const commutedProduct = (term) => {
  let index = 0;
  const factors = [];
  let coefficient = '';
  const number = /^(?:\d+(?:\.\d+)?|\.\d+)(?:\\frac\{\d+\}\{\d+\})?/.exec(term);
  if (number && term[number[0].length] !== '^' && term[number[0].length] !== '_') {
    coefficient = number[0];
    index = number[0].length;
  } else if (number) {
    // A number with a power is a factor like any other (`1.5^t*80`).
    const end = attachmentsEnd(term, number[0].length);
    if (end < 0) return null;
    factors.push(term.slice(0, end));
    index = end;
  }
  // A factor's own minus is the term's, and its number the coefficient:
  // `(-4)^n*-2` is `-2(-4)^n`.
  let minus = '';
  let letterRun = 0;
  let onlyLetters = !coefficient && !factors.length;
  let capitals = 0;
  while (index < term.length) {
    const character = term[index];
    const rest = term.slice(index);
    let factor = null;
    let end = -1;
    let isLetter = false;
    if (character === '*') {
      // A product sign, then any factor: a number is one only here (`x*2`, `x*-2`).
      const numeral = /^\*(-?\d+(?:\.\d+)?)(?![\d.\\])/.exec(rest);
      if (numeral) {
        // (A product sign with no factor before it finishes nothing: below.)
        if (!coefficient && !factors.length) return null;
        end = attachmentsEnd(term, index + numeral[0].length);
        if (end < 0) return null;
        const minusLength = numeral[1][0] === '-' ? 1 : 0;
        if (minusLength) minus = minus ? '' : '-';
        const factor = term.slice(index + 1 + minusLength, end);
        if (minusLength && !coefficient && !/[\^_]/.test(factor)) coefficient = factor;
        else factors.push(factor);
        index = end;
        letterRun = 0;
        onlyLetters = false;
      } else {
        // …and it stands between two factors. With none before it (`*38`),
        // or none after it (`12*`, `3**x`), the entry is unfinished: it is
        // not read as the product without the sign (#557).
        if (!coefficient && !factors.length) return null;
        if (index + 1 >= term.length || term[index + 1] === '*') return null;
        index += 1;
        // `x_1*-x` is minus the term too.
        if (/^-[A-Za-z(]/.test(term.slice(index))) { minus = minus ? '' : '-'; index += 1; }
      }
      continue;
    }
    if (/[0-9.]/.test(character)) return null;
    if (character === '(') {
      const close = closingGroupEnd(term, index);
      if (close < 0) return null;
      end = attachmentsEnd(term, close + 1);
      if (end < 0) return null;
      // The terms of a bracketed sum in any order (the content audit,
      // 2026-12-05): `2(4+x)^4` is `2(x+4)^4`, `(5+q^3)^2` is `(q^3+5)^2`.
      // Only the order moves; each inner term keeps its own form, so a
      // factored answer is still factored. A bracket this cannot read stays
      // as written.
      const inner = commutedSum(term.slice(index + 1, close));
      factor = inner === null ? term.slice(index, end) : `(${inner})${term.slice(close + 1, end)}`;
    } else if (character === '|') {
      const close = term.indexOf('|', index + 1);
      if (close < 0) return null;
      end = attachmentsEnd(term, close + 1);
      if (end < 0) return null;
      factor = term.slice(index, end);
    } else if (/^\\sqrt(?:\[[^\]{}]*\])?\{/.test(rest) || rest.startsWith('\\frac{')) {
      const head = /^\\(?:sqrt(?:\[[^\]{}]*\])?|frac)/.exec(rest)[0];
      let cursor = index + head.length;
      for (let part = 0; part < (head === '\\frac' ? 2 : 1); part += 1) {
        if (term[cursor] !== '{') return null;
        const close = closingGroupEnd(term, cursor);
        if (close < 0) return null;
        cursor = close + 1;
      }
      end = attachmentsEnd(term, cursor);
      if (end < 0) return null;
      factor = term.slice(index, end);
    } else if (character === 'π') {
      end = attachmentsEnd(term, index + 1);
      if (end < 0) return null;
      factor = term.slice(index, end);
    } else if (FUNCTION_CALL_NAME.test(rest) && !/[A-Za-z]/.test(term[index - 1] || '')) {
      // A named call with its argument: sqrt3, sqrt(x), log_{10}(x), ln(x).
      const name = FUNCTION_CALL_NAME.exec(rest)[0];
      let cursor = attachmentsEnd(term, index + name.length);
      if (cursor < 0) return null;
      if (term[cursor] === '(' || term[cursor] === '{') {
        const close = closingGroupEnd(term, cursor);
        if (close < 0) return null;
        cursor = close + 1;
      } else {
        const argument = /^(?:\d+(?:\.\d+)?|[A-Za-z])/.exec(term.slice(cursor));
        if (!argument) return null;
        cursor += argument[0].length;
      }
      end = attachmentsEnd(term, cursor);
      if (end < 0) return null;
      factor = term.slice(index, end).replace(/^sqrt(\d+|[A-Za-z])$/, '\\sqrt{$1}').replace(/^sqrt\(([^()]*)\)$/, '\\sqrt{$1}');
    } else if (/[A-Za-z]/.test(character)) {
      isLetter = true;
      if (term[index + 1] === '(') {
        const close = closingGroupEnd(term, index + 1);
        if (close < 0) return null;
        // x(x+3) is a product: the bracket holds the letter. f(x), a(x-h)
        // may be a call, so the letter keeps its bracket.
        if (!new RegExp(`(?<![A-Za-z])${character}(?![A-Za-z])`).test(term.slice(index + 2, close))) {
          end = attachmentsEnd(term, close + 1);
          if (end < 0) return null;
          factor = term.slice(index, end);
          isLetter = false;
        }
      }
      if (factor === null) {
        end = attachmentsEnd(term, index + 1);
        if (end < 0) return null;
        factor = term.slice(index, end);
        if (/^[A-Z]/.test(factor)) capitals += 1;
        // A letter straight after a letter: a run, which could be a word.
        letterRun = end === index + 1 && /[A-Za-z]/.test(term[end] || '') ? letterRun + 1 : 0;
        if (letterRun >= 3) return null;
        if (end > index + 1) onlyLetters = false;
      }
    } else {
      return null;
    }
    if (!isLetter) { onlyLetters = false; letterRun = 0; }
    factors.push(factor);
    index = end;
    // A number straight after a factor is no product anyone writes.
    if (/^[0-9.]/.test(term.slice(index))) return null;
  }
  if (capitals >= 2) return null;
  if (onlyLetters && factors.length > 1) return null;
  return minus + [coefficient, ...factors.sort()].filter(Boolean).join('·');
};

const commutedSum = (text) => {
  const source = String(text ?? '');
  // (…nor a name run into a letter, `xln(x)`, read as x·l·n(x).)
  if (!source || /[,;=<>!±]|\\pm|\\(?:text|mathrm|operatorname)|\de[-+]?\d|[A-Za-z](?:sqrt|cbrt|root|abs|log|ln|sin|cos|tan|sec|csc|cot|exp)(?![A-Za-z])/.test(source) || (source.match(/\|/g) || []).length > 2) return null;
  const terms = [];
  let level = 0;
  let insideBars = false;
  let start = 0;
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if ('([{'.includes(character)) level += 1;
    else if (')]}'.includes(character)) {
      level -= 1;
      if (level < 0) return null;
    } else if (character === '|' && level === 0) insideBars = !insideBars;
    else if ((character === '+' || character === '-') && level === 0 && !insideBars && index > start && /[0-9A-Za-z)\]}|.π]/.test(source[index - 1])) {
      terms.push(source.slice(start, index));
      start = index;
    }
  }
  if (level !== 0 || insideBars) return null;
  terms.push(source.slice(start));
  const ordered = [];
  for (const term of terms) {
    const sign = term[0] === '-' ? '-' : '+';
    const body = term.replace(/^[+-]/, '');
    if (!body) return null;
    const product = commutedProduct(body);
    if (product === null) return null;
    ordered.push(product[0] === '-' ? `${sign === '-' ? '+' : '-'}${product.slice(1)}` : `${sign}${product}`);
  }
  return ordered.sort().join('');
};

/*
 * A GENERATED ZERO TERM (grader spellings, 2026-11). A key drawn with h = 0
 * or k = 0 reads `y=-1(x-3)^2+0`, `y=-2(x+0)^2+0` or `3sqrt(4x+0)=12`, and the
 * `y=-(x-3)^2`, `y=-2x^2` and `3sqrt(4x)=12` every student writes were
 * refused; so was `y=-2(x-0)^2+0`. A term that is 0, or 0 times a letter, is
 * no term wherever it stands whole: after an operand (`x+0`, `+0x`), or first
 * before a sign (`0+(-3)(n-1)`). Never a digit of a number (10, 0.5), a power
 * (x^0), a factor (2*0) or a subscript (a_0). A bracket left holding one
 * letter is that letter (`2(x)^2` is 2x²), unless a name stands before it:
 * `f(x)` keeps its bracket.
 */
const ZERO_TERM_AFTER = /([0-9A-Za-z)\]}|π])[+-]0(?:\.0+)?(?:\*?[A-Za-z](?:\^\d+)?)?(?![\w.^{(\\π])/g;
const ZERO_TERM_FIRST = /(^|[([{=])[+-]?0(?:\.0+)?(?:\*?[A-Za-z](?:\^\d+)?)?(?:\+|(?=-))/g;
const LONE_LETTER_GROUP = /(^|[^A-Za-z_\\])\(([A-Za-z])\)/g;
const withoutZeroTerms = (value) => {
  let text = value;
  for (let guard = 0; guard < 6; guard += 1) {
    const next = text.replace(ZERO_TERM_AFTER, '$1').replace(ZERO_TERM_FIRST, '$1');
    if (next === text) break;
    text = next;
  }
  return text.replace(LONE_LETTER_GROUP, '$1$2');
};

// A `/` outside every bracket: a plain-text quotient (GR04).
const hasTopLevelSlash = (text) => {
  let depth = 0;
  for (const character of text) {
    if ('([{'.includes(character)) depth += 1;
    else if (')]}'.includes(character)) depth -= 1;
    else if (character === '/' && depth <= 0) return true;
  }
  return false;
};

// The same side, or the same side with its constant term written first:
// vertex form `-3 + 2(x-4)^2` for `2(x-4)^2 - 3` (Job P). Moving a whole
// constant term never changes any term's own form.
const sameFormPreservingSide = (left, right, { side = false, reorder = true } = {}) => {
  // π is read before the form normaliser removes spaces (so `p i` stays p·i);
  // everything else after it, so its own rules (a coefficient of 1 before a
  // root, generator brackets) see what they always saw.
  const piFirst = (value) => String(value ?? '')
    .replace(/\\pi(?!tchfork)/g, 'π')
    .replace(/(?<![A-Za-z\\])pi(?![A-Za-z])/g, 'π');
  // Brackets round the whole side group nothing (withoutWholeBrackets).
  const form = (value) => canonicalSymbolSpellings(withoutWholeBrackets(normalizeFormPreservingSide(piFirst(value), { side })), { asciiPi: false });
  const a = form(left);
  const b = form(right);
  if (a === b) return true;
  // A plain-text quotient keeps its old verdict: its extent is ambiguous
  // (`x-1/x+1`), so its terms are never moved (Job K's 2d rule). The owner
  // confirmed it (GR04): no right answer stored against such a key turns wrong.
  // A `/` inside a bracket has its extent written down: `1+y^(1/2)` is
  // `y^(1/2)+1` (the content audit, 2026-12-05). Only a `/` outside every
  // bracket is a plain-text quotient.
  if ([left, right].some((value) => hasTopLevelSlash(String(value ?? '')))) return false;
  // (A lone sign has no term: `-` and `+` both read as none, and are not one answer.)
  const constantsLast = constantTermsLast(a);
  if (constantsLast && constantsLast === constantTermsLast(b)) return true;
  // The same terms and factors in another order (commutedSum), except for a
  // caller that wants the text as written (answerUtils sameWrittenForm).
  if (!reorder) return false;
  const commuted = commutedSum(a);
  return commuted !== null && commuted === commutedSum(b);
};

export const sameFormPreservingEquation = (left, right) => {
  const a = splitEquationSides(left);
  const b = splitEquationSides(right);
  if (!a || !b) return false;

  // Each is an equation's side, read so (canonicalizeDivisions, TS05).
  return sameFormPreservingSide(a.left, b.left, { side: true }) && sameFormPreservingSide(a.right, b.right, { side: true });
};


/**
 * The same form-preserving comparison for answer FIELDS that are expressions
 * rather than equations.
 *
 * This is the category the mass audit just exposed:
 *
 *   (x-11)*(x^2+11*x+121)
 *   (x-11)(x^{2}+11x+121)
 *
 * Those are the same factored difference-of-cubes form. The only differences
 * are explicit multiplication signs and MathLive's braces around an exponent.
 *
 * This comparator deliberately refuses anything containing "=" and uses the
 * same cosmetic-only normalizer as the equation comparator. It never expands,
 * factors, distributes, reorders factors, or simplifies a different form.
 */
export const sameFormPreservingExpression = (left, right, { reorder = true } = {}) => {
  const a = String(left ?? '').trim();
  const b = String(right ?? '').trim();
  if (!a || !b) return false;
  // An equation is the equation comparator's. A `≠`, `\ne` or `!=` is no
  // equation: `x\ne -5` is the key `x!=(-5)` (grader spellings, 2026-11).
  const equation = (text) => /(^|[^!<>])=/.test(text) && !/\\neq?(?![A-Za-z])/.test(text);
  if (equation(a) || equation(b)) return false;
  return sameFormPreservingSide(a, b, { reorder });
};

export const sameExpandedPolynomialEquation = (left, right, tolerance = 1e-6) => {
  const a = splitEquationSides(left);
  const b = splitEquationSides(right);
  if (!a || !b) return false;

  // Preserve which quantity/function is being defined (read as a side, TS05).
  const leftA = normalizeAnswer(a.left, { side: true });
  const leftB = normalizeAnswer(b.left, { side: true });
  if (leftA !== leftB) {
    // A left side that names no quantity is a polynomial like the right one,
    // and is read the same way (grader spellings, 2026-11): a generated key
    // `x^2 + 0x - 1 = 0` refused the `x^2 - 1 = 0` every student writes, and
    // `2x - 8 + x^2 = 0` its own terms in another order. Still side by side,
    // still expanded: nothing crosses the equals sign, and a bracket's form
    // (factored, vertex) keeps its own comparisons.
    if (NAMED_QUANTITY.test(leftA) || NAMED_QUANTITY.test(leftB)) return false;
    if (hasVariableGrouping(a.left) || hasVariableGrouping(b.left)) return false;
    const leftOne = parsePolynomial(a.left);
    const leftTwo = parsePolynomial(b.left);
    if (!leftOne || !leftTwo || polynomialDegree(leftOne) > 8 || polynomialDegree(leftTwo) > 8) return false;
    if (!samePolynomial(leftOne, leftTwo, tolerance)) return false;
  }

  // Do not turn a form-specific question into a generic "same graph" grader.
  if (hasVariableGrouping(a.right) || hasVariableGrouping(b.right)) return false;

  const one = parsePolynomial(a.right);
  const two = parsePolynomial(b.right);
  if (!one || !two) return false;
  if (polynomialDegree(one) > 8 || polynomialDegree(two) > 8) return false;

  return samePolynomial(one, two, tolerance);
};

/** sameRationalExpression and sameNonnegativeRadicalExpression, reading a typed ², · or × as the editor writes it (typedAsEditorSpelling). */
const sameRationalExpressionAsRead = (left, right, tolerance = 1e-6) => sameRationalExpressionAsTyped(typedAsEditorSpelling(left), right, tolerance);
export const sameRationalExpression = countingCapitals(sameRationalExpressionAsRead);
const sameNonnegativeRadicalExpressionAsRead = (left, right, tolerance = 1e-6) => (
  sameNonnegativeRadicalExpressionAsTyped(typedAsEditorSpelling(left), right, tolerance));
export const sameNonnegativeRadicalExpression = countingCapitals(sameNonnegativeRadicalExpressionAsRead);

/**
 * Compare polynomial EQUATIONS as relations rather than as a requested form.
 *
 * This is deliberately NOT called by sameValue. It is opt-in from private
 * grading metadata for constructs such as a parabola equation, where
 *
 *   (x-h)^2 = 4p(y-k)
 *   4p(y-k) = (x-h)^2
 *   y = (x-h)^2/(4p) + k
 *
 * are the same mathematical equation and should all grade the same. Algebra
 * questions that ask for a specific form keep the existing strict comparators.
 */
const samePolynomialEquationRelationAsProducts = (left, right, tolerance = 1e-6) => {
  // A typed ², · or × is read as the editor writes it (typedAsEditorSpelling).
  const student = typedAsEditorSpelling(left);
  const relationPolynomial = (value) => {
    const sides = splitEquationSides(value);
    if (!sides) return null;
    const lhs = parsePolynomial(sides.left);
    const rhs = parsePolynomial(sides.right);
    if (!lhs || !rhs) return null;
    if (polynomialDegree(lhs) > 8 || polynomialDegree(rhs) > 8) return null;

    const delta = new Map(lhs);
    for (const [key, coefficient] of rhs) {
      delta.set(key, (delta.get(key) || 0) - coefficient);
    }
    for (const [key, coefficient] of [...delta.entries()]) {
      if (Math.abs(coefficient) <= tolerance) delta.delete(key);
    }
    return delta.size ? delta : null;
  };

  const a = relationPolynomial(student);
  const b = relationPolynomial(right);
  if (!a || !b) return false;

  const keys = new Set([...a.keys(), ...b.keys()]);
  let ratio = null;
  for (const key of keys) {
    const av = a.get(key) || 0;
    const bv = b.get(key) || 0;
    if (Math.abs(av) <= tolerance && Math.abs(bv) <= tolerance) continue;
    if (Math.abs(av) <= tolerance || Math.abs(bv) <= tolerance) return false;
    const current = bv / av;
    if (!Number.isFinite(current) || Math.abs(current) <= tolerance) return false;
    if (ratio === null) ratio = current;
    else if (Math.abs(current - ratio) > tolerance * Math.max(1, Math.abs(ratio))) return false;
  }
  return ratio !== null;
};

const samePolynomialEquationRelationAsRead = countingCapitals(samePolynomialEquationRelationAsProducts);

export const samePolynomialEquationRelation = (left, right, tolerance = 1e-6) => (
  samePolynomialEquationRelationAsRead(left, right, tolerance) && agreesOnFunctionValues(left, right, (a, b) => samePolynomialEquationRelationAsRead(a, b, tolerance))
);


/**
 * Compare absolute-value linear equations by the solution set they define.
 *
 * This is opt-in for modeling/formulation fields. It accepts harmless
 * equivalents such as |x-5|=3, |-x+5|=3, or the same equation with its sides
 * reversed, without changing the form-sensitive default equation grader.
 */
export const sameAbsoluteValueLinearEquation = (left, right, tolerance = 1e-6) => {
  const parse = (value) => {
    const sides = splitEquationSides(value);
    if (!sides) return null;

    const readAbsoluteSide = (side) => {
      const normalized = normalizeStructuralMathLive(side)
        .replace(/\\lvert|\\rvert|\\vert/g, '|')
        .replace(/\\operatorname\{abs\}/g, 'abs')
        .replace(/\\abs/g, 'abs')
        .trim();

      let inner = null;
      const bars = normalized.match(/^\|(.+)\|$/);
      const call = normalized.match(/^abs\((.+)\)$/i);
      if (bars) inner = bars[1];
      else if (call) inner = call[1];
      if (!inner) return null;

      const poly = parsePolynomial(inner);
      if (!poly || polynomialDegree(poly) > 1) return null;
      const variableTerms = [...poly.entries()].filter(([key]) => key !== '');
      if (variableTerms.length !== 1) return null;
      const [variable, coefficient] = variableTerms[0];
      if (!/^[a-z]$/.test(variable) || Math.abs(coefficient) <= tolerance) return null;
      return {
        variable,
        coefficient,
        constant: poly.get('') || 0,
      };
    };

    const leftAbs = readAbsoluteSide(sides.left);
    const rightAbs = readAbsoluteSide(sides.right);
    const leftConstant = asNumber(sides.left);
    const rightConstant = asNumber(sides.right);

    let absSide = null;
    let distanceSide = null;
    if (leftAbs && rightConstant !== null) {
      absSide = leftAbs;
      distanceSide = rightConstant;
    } else if (rightAbs && leftConstant !== null) {
      absSide = rightAbs;
      distanceSide = leftConstant;
    } else {
      return null;
    }

    if (distanceSide < -tolerance) {
      return { variable: absSide.variable, empty: true };
    }

    return {
      variable: absSide.variable,
      empty: false,
      center: -absSide.constant / absSide.coefficient,
      distance: Math.max(0, distanceSide) / Math.abs(absSide.coefficient),
    };
  };

  const a = parse(left);
  const b = parse(right);
  if (!a || !b || a.variable !== b.variable || a.empty !== b.empty) return false;
  if (a.empty) return true;
  return Math.abs(a.center - b.center) <= tolerance
    && Math.abs(a.distance - b.distance) <= tolerance;
};

const dedupeEquivalent = (values, tolerance) => {
  const unique = [];
  values.forEach((value) => {
    if (!unique.some((existing) => sameAtomicValue(value, existing, tolerance))) unique.push(value);
  });
  return unique;
};

/**
 * Compare two finite sets mathematically: element order and repeated roster
 * entries do not change a set. Braces are still required when a set is the
 * expected representation so a comma list is not silently accepted as roster
 * notation.
 */
export const sameFiniteSetNotation = (left, right, tolerance = 1e-6) => {
  const parsedLeft = parseFiniteSetNotation(left);
  const parsedRight = parseFiniteSetNotation(right);
  if (parsedLeft === null || parsedRight === null) return false;

  const a = dedupeEquivalent(parsedLeft, tolerance);
  const b = dedupeEquivalent(parsedRight, tolerance);
  if (a.length !== b.length) return false;

  return b.every((wanted) => {
    const index = a.findIndex((candidate) => sameAtomicValue(candidate, wanted, tolerance));
    if (index < 0) return false;
    a.splice(index, 1);
    return true;
  });
};


/**
 * Compare structured modeling equations while allowing only harmless
 * commutativity of top-level additive terms and reversal of equation sides.
 *
 * This is deliberately narrower than algebraic equation equivalence. It is
 * intended for authored rational-model fields such as work-rate equations,
 * where 1/a + 1/b = 1/t and 1/b + 1/a = 1/t are the same model, but moving or
 * cancelling variable-dependent terms would change the formulation being
 * assessed.
 */
const sameCommutativeModelEquationAsRead = (left, right) => {
  const canonicalSide = (value) => {
    // An equation's side, read so (canonicalizeDivisions, TS05); brackets
    // round the whole side group nothing (withoutWholeBrackets).
    const text = withoutWholeBrackets(normalizeAnswer(value, { side: true }));
    if (!text) return null;
    const terms = [];
    let token = '';
    let sign = '+';
    let roundDepth = 0;
    let squareDepth = 0;
    let braceDepth = 0;

    const push = () => {
      if (!token) return;
      terms.push(`${sign}${token}`);
      token = '';
    };

    for (let index = 0; index < text.length; index += 1) {
      const char = text[index];
      if (char === '(') roundDepth += 1;
      else if (char === ')') roundDepth = Math.max(0, roundDepth - 1);
      else if (char === '[') squareDepth += 1;
      else if (char === ']') squareDepth = Math.max(0, squareDepth - 1);
      else if (char === '{') braceDepth += 1;
      else if (char === '}') braceDepth = Math.max(0, braceDepth - 1);

      const topLevel = roundDepth === 0 && squareDepth === 0 && braceDepth === 0;
      if (topLevel && (char === '+' || char === '-') && token) {
        push();
        sign = char;
      } else if (topLevel && (char === '+' || char === '-') && !token) {
        sign = char;
      } else {
        token += char;
      }
    }
    push();
    return terms.sort().join('');
  };

  const a = splitEquationSides(left);
  const b = splitEquationSides(right);
  if (!a || !b) return false;

  const al = canonicalSide(a.left);
  const ar = canonicalSide(a.right);
  const bl = canonicalSide(b.left);
  const br = canonicalSide(b.right);
  if (!al || !ar || !bl || !br) return false;

  return (al === bl && ar === br) || (al === br && ar === bl);
};
export const sameCommutativeModelEquation = countingCapitals(sameCommutativeModelEquationAsRead);


const canonicalSetBuilderNotation = (value) => {
  const text = normalizeAnswer(value)
    .replace(/\\mathbb\{r\}|ℝ/g, 'r')
    .replace(/\\in|∈/g, 'in')
    .replace(/\\mid|∣|｜/g, '|')
    .replace(/\\colon/g, ':')
    .replace(/\\land|∧|&&/g, '&')
    .replace(/and/g, '&')
    .replace(/;/g, '&');

  const match = /^\{([xy])(?:inr)?[|:]([^{}]+)\}$/.exec(text);
  if (!match) return null;

  const variable = match[1];
  const conditionText = match[2]
    .replace(/,+/g, '&')
    .replace(/&+/g, '&')
    .replace(/^&|&$/g, '');
  if (!conditionText) return null;

  const invert = (operator) => ({
    '<': '>',
    '<=': '>=',
    '>': '<',
    '>=': '<=',
  }[operator] || operator);

  const atoms = conditionText.split('&').filter(Boolean).map((condition) => {
    const direct = new RegExp('^' + variable + '(!=|<=|>=|<|>)(-?\\d+(?:\\.\\d+)?)$').exec(condition);
    if (direct) return {
      variable,
      operator: direct[1],
      bound: Number(direct[2]),
    };

    const reversed = new RegExp('^(-?\\d+(?:\\.\\d+)?)(<=|>=|<|>)' + variable + '$').exec(condition);
    if (reversed) return {
      variable,
      operator: invert(reversed[2]),
      bound: Number(reversed[1]),
    };

    return null;
  });

  if (atoms.some((atom) => !atom || !Number.isFinite(atom.bound))) return null;

  const deduped = [];
  for (const atom of atoms) {
    if (!deduped.some((entry) => entry.operator === atom.operator && entry.bound === atom.bound)) {
      deduped.push(atom);
    }
  }

  deduped.sort((a, b) => (
    a.operator.localeCompare(b.operator) || a.bound - b.bound
  ));
  return { variable, atoms: deduped };
};

/**
 * Compare the simple set-builder forms used for rational-function domain/range
 * restrictions. This is opt-in so a finite roster set such as {2,5} keeps its
 * existing semantics.
 *
 * Accepted harmless notation differences include real-set membership, "|" vs
 * ":", inequality reversal such as 4<y vs y>4, and reordered exclusions.
 * The comparator deliberately refuses compound algebra, unions, or predicates
 * it cannot parse rather than guessing.
 */
export const sameSetBuilderNotation = (left, right, tolerance = 1e-6) => {
  const a = canonicalSetBuilderNotation(left);
  const b = canonicalSetBuilderNotation(right);
  if (!a || !b || a.variable !== b.variable || a.atoms.length !== b.atoms.length) return false;
  return a.atoms.every((atom, index) => (
    atom.operator === b.atoms[index].operator
    && Math.abs(atom.bound - b.atoms[index].bound) <= tolerance
  ));
};

/**
 * An ordered pair compared coordinate by coordinate (Job P): `(1/2, 3)`,
 * `(0.5, 3)` and `(\frac{1}{2}, 3)` are one point. Both must be written in
 * round brackets with exactly two numeric coordinates. Read as an open
 * interval instead, the same two numbers name the same interval, so the
 * verdict is the same either way.
 *
 * A MIXED NUMBER IN A COORDINATE (platform-polish-3; F-PAIR-MIXED in the
 * 2026-11-06 Algebra I M3 T2 walkthrough). A number box takes 1⅓ written
 * `1 1/3` for 4/3 (sameMixedNumber, GR13), but `(1 1/3, 1 2/3)` was refused
 * for (4/3, 5/3) on every surface: each coordinate was read with asNumber,
 * which reads no mixed number. Where the caller knows the field is a pair
 * (`mixedNumbers`: fieldValueOptions' `orderedPair`, and the pair graders in
 * answerUtils), a coordinate is read as a lone number is: a proper mixed
 * number is whole + fraction, the sign covering both (−5⅓ is −16/3), and a
 * key coordinate written as a mixed number asks for one (GR13). Never the
 * product reading: `(1\frac{1}{2},4)` is still not `(\frac{1}{2},4)` (review
 * B2). Never for an interval either: an open interval is written as a pair
 * is, and `(1\frac{1}{2},3)` there keeps the reading `[1\frac{1}{2},3)` has
 * (wave 7's decision 4 left mixed numbers in intervals refused).
 */
const pairCoordinate = (part, mixedNumbers = false) => {
  const number = asNumber(part);
  if (number !== null) return { value: number, mixed: false };
  const mixed = mixedNumbers ? mixedNumberShape(part)?.value : null;
  return typeof mixed === 'number' ? { value: mixed, mixed: true } : null;
};
// The student's coordinate against the key's (GR13: a key written as a mixed
// number takes only a mixed number).
const sameCoordinateNumber = (student, key, tolerance) => (
  !(key.mixed && !student.mixed) && Math.abs(student.value - key.value) <= tolerance
);
/** One coordinate of a pair as a number, a proper mixed number read as one (null when it is neither). */
export const pairCoordinateValue = (part) => pairCoordinate(part, true)?.value ?? null;

const numericPair = (value, { mixedNumbers = false } = {}) => {
  const text = normalizeAnswer(value);
  if (!/^\(.*\)$/.test(text)) return null;
  const parts = splitTopLevelCommaList(text.slice(1, -1));
  if (parts.length !== 2) return null;
  if (parts.some((part) => /[%$]/.test(part))) return null;
  const coordinates = parts.map((part) => pairCoordinate(part, mixedNumbers));
  return coordinates.every((coordinate) => coordinate !== null) ? coordinates : null;
};

/*
 * A coordinate with a square root, compared by its exact value (student pass
 * 3): `1-\sqrt{2}`, `\frac{2-\sqrt{8}}{2}` and a generator's unsimplified
 * `(-(-2)-sqrt(8))/2` are one number. Only exact constants are read
 * (exactConstantValue.mjs), and only for a pair with a root on both sides: a
 * pair of plain numbers keeps numericPair's reading, so `(1+2,4)` is still not
 * `(3,4)`. When one coordinate has a root, its partner must too: a decimal or
 * a long fraction is not the exact value an irrational coordinate asks for.
 * The owner confirmed this (GR08): an item keyed with exact radical pairs asks
 * for exact pairs (quadratic-formula-exact says so), so a decimal, however
 * many places, is refused. Taking rounded decimals would be a new rule for
 * one family, not a reading of this one.
 */
const exactCoordinate = (part, mixedNumbers = false) => {
  const exact = exactConstantValue(part);
  if (exact) return exact;
  // (exactConstantValue refuses a \frac after a number, so a mixed number
  // beside a root is read here, as numericPair reads it.)
  const number = pairCoordinate(part, mixedNumbers);
  return number === null ? null : { value: number.value, radical: false, mixed: number.mixed };
};

const exactPair = (value, { mixedNumbers = false } = {}) => {
  const text = normalizeAnswer(value);
  if (!/^\(.*\)$/.test(text)) return null;
  const parts = splitTopLevelCommaList(text.slice(1, -1));
  if (parts.length !== 2 || parts.some((part) => /[%$]/.test(part))) return null;
  const coordinates = parts.map((part) => exactCoordinate(part, mixedNumbers));
  return coordinates.every(Boolean) ? coordinates : null;
};

const sameExactCoordinate = (a, b, tolerance) => {
  if (a.radical || b.radical) {
    // (A coordinate with a root is never a decimal: exactConstantValue refuses
    // a decimal point, so both sides here came from it.)
    if (!(a.radical && b.radical)) return false;
    return Math.abs(a.value - b.value) <= 1e-9 * Math.max(1, Math.abs(a.value), Math.abs(b.value));
  }
  return sameCoordinateNumber(a, b, tolerance);
};

/**
 * `mixedNumbers`: the caller knows both are ordered pairs, so a coordinate
 * may be a mixed number (above). The left side is the student's.
 */
export const sameNumericPair = (left, right, tolerance = 1e-6, { mixedNumbers = false } = {}) => {
  const a = numericPair(left, { mixedNumbers });
  const b = numericPair(right, { mixedNumbers });
  if (a && b) return a.every((coordinate, index) => sameCoordinateNumber(coordinate, b[index], tolerance));
  const exactA = exactPair(left, { mixedNumbers });
  const exactB = exactPair(right, { mixedNumbers });
  if (!exactA?.some((coordinate) => coordinate.radical) || !exactB?.some((coordinate) => coordinate.radical)) return false;
  return exactA.every((coordinate, index) => sameExactCoordinate(coordinate, exactB[index], tolerance));
};

/**
 * `x = 5` typed into a box whose key is the number 5 (Job P). Only a
 * one-letter name on the left and a number on the right; the key itself must
 * be a number. A key written as an equation is not read the other way round.
 */
const sameNumberWithVariableName = (student, key, tolerance) => {
  if (asNumber(key) === null) return false;
  const sides = splitEquationSides(normalizeAnswer(student));
  if (!sides || !/^[a-z]$/.test(sides.left)) return false;
  return sameNumber(sides.right, key, tolerance);
};

/*
 * A MIXED NUMBER IN A FIELD WHOSE KEY IS A NUMBER (student pass 3, wave 7).
 *
 * The editor's fraction template after a whole number gives `3\frac{1}{2}`,
 * and a typed `3 1/2` normalises to the same text. A student who writes that
 * means 3½ = 7/2. Read as a product it was 3·½ = 1.5, so 3½ was wrong for
 * 7/2 and right for 1.5.
 *
 * So when one side is a whole number followed directly by a stacked number
 * fraction and the other side is a number, the mixed side is whole + fraction,
 * the sign covering both (−3½ is −7/2), and nothing else is tried: the product
 * reading never meets a number key. Only a proper fraction part makes a mixed
 * number (`3\frac{5}{2}` is neither reading, and is refused).
 *
 * Returns null — today's reading, unchanged — when neither side has that
 * shape or the other side is not a number: an expression key (`3\frac{x}{2}`,
 * `2\frac{1}{2}x`) keeps every rule it had. An ordered pair never comes here
 * with a mixed number: in a pair field each coordinate is read by the same
 * rules in sameNumericPair (pairCoordinate, platform-polish-3), and nowhere
 * as a product (exactConstantValue refuses a \frac after a number, wave 6
 * review B2).
 */
const MIXED_NUMBER = /^(-?)(\d+)\\frac\{(\d+)\}\{(\d+)\}$/;
const exactDecimalOrFraction = (sign, numerator, denominator) => {
  let rest = denominator;
  for (const factor of [2, 5]) while (rest % factor === 0) rest /= factor;
  return rest === 1 ? `${sign}${numerator / denominator}` : `${sign}\\frac{${numerator}}{${denominator}}`;
};
const mixedNumberShape = (value) => {
  const match = MIXED_NUMBER.exec(normalizeAnswer(value));
  if (!match) return null;
  const [whole, numerator, denominator] = [Number(match[2]), Number(match[3]), Number(match[4])];
  const proper = denominator > 0 && numerator > 0 && numerator < denominator;
  return {
    value: proper ? (match[1] ? -1 : 1) * (whole + numerator / denominator) : null,
    // The same number for a side of an equation or inequality: its exact
    // decimal when it has one (3½ is 3.5, which every relation reader takes),
    // else one fraction.
    improper: proper ? exactDecimalOrFraction(match[1], whole * denominator + numerator, denominator) : null,
  };
};

/*
 * …AND WITH THE SIGNS ONE NUMBER IS WRITTEN WITH (GR05; the wave 7 review's N5
 * and N6): a dollar sign before it, a percent sign after it, or thousands
 * separators in its whole part. `\$3\frac12` is $3.50, `3\frac12\%` is 3.5%
 * and `1,000\frac{1}{2}` is 1000.5; each was refused. Read only for a lone
 * number (sameMixedNumber), never for a side of a relation, and the grouping
 * only where a field takes thousands separators: in a list, `1,000\frac{1}{2}`
 * is two entries. The grouping is the strict one (withoutThousandsSeparators).
 */
const SIGNED_MIXED_NUMBER = /^(-?)(\\?\$)?([1-9]\d{0,2}(?:,\d{3})+|\d+)(\\frac\{\d+\}\{\d+\})(\\?%)?$/;
const mixedNumberWithSigns = (value, { grouped = false } = {}) => {
  const match = SIGNED_MIXED_NUMBER.exec(normalizeAnswer(value));
  // Both signs is not one number; neither sign nor grouping is mixedNumberShape's.
  if (!match || (match[2] && match[5])) return null;
  const isGrouped = match[3].includes(',');
  if ((!match[2] && !match[5] && !isGrouped) || (isGrouped && !grouped)) return null;
  const shape = mixedNumberShape(`${match[1]}${match[3].replace(/,/g, '')}${match[4]}`);
  return shape && { ...shape, unit: match[2] ? '$' : (match[5] ? '%' : '') };
};

/*
 * A SIDE OR BOUND THAT IS EXACTLY A MIXED NUMBER (wave 7 review, S2). The
 * product reading survived inside a relation: `x=3\frac{1}{2}` was right for
 * `x=1.5` and wrong for `x=3.5`, and `x<3\frac{1}{2}` right for `x<1.5`. A
 * side that is exactly a proper mixed number becomes its improper fraction
 * (`x=\frac{7}{2}`) before the relation comparisons; any other side —
 * `2\frac{1}{2}x`, `x+3\frac{1}{2}`, an improper `3\frac{5}{2}` — keeps
 * today's reading. Text with no relation sign is left alone (sameMixedNumber
 * reads a lone number).
 *
 * A bound before "or" or "and" is a bound too (GR05; the wave 7 review):
 * between two relation signs, `x<3\frac{1}{2} or x>5` holds the piece
 * `3\frac{1}{2} or x`, so its 3½ was never read and the answer was wrong for
 * `x<3.5 or x>5`. A piece is split at those words first.
 */
const RELATION_SPLIT = /(<=|>=|≤|≥|≠|!=|\\(?:leq?|geq?|lt|gt|neq?)(?![A-Za-z])|<|>|=)/;
const CONNECTIVE_SPLIT = /(\s+(?:or|and)\s+|\\(?:lor|land|vee|wedge)(?![A-Za-z])|∨|∧|\\(?:text|mathrm|operatorname)\{\s*(?:or|and)\s*\})/i;
const mixedSidesAsFractions = (value) => {
  const text = String(value ?? '');
  // split() takes every match, keeping each relation sign (the group).
  const pieces = text.split(RELATION_SPLIT);
  if (pieces.length < 3) return text;
  let changed = false;
  const asFraction = (piece) => {
    const improper = mixedNumberShape(piece)?.improper;
    if (!improper) return piece;
    changed = true;
    return improper;
  };
  const rewritten = pieces.map((piece, index) => (
    index % 2 === 1 ? piece : piece.split(CONNECTIVE_SPLIT).map((part, partIndex) => (partIndex % 2 === 1 ? part : asFraction(part))).join('')
  ));
  return changed ? rewritten.join('') : text;
};

/** Is this written as a whole number followed by a number fraction (`3\frac{1}{2}`, `3 1/2`)? */
export const looksLikeMixedNumber = (value) => mixedNumberShape(value) !== null;

/**
 * true or false when a mixed number meets a number; null when the rule does
 * not apply. A KEY WRITTEN AS A MIXED NUMBER ASKS FOR ONE (the owner,
 * 2026-10-23; GR13): on "Write 17/5 as a mixed number" 17/5 or 3.4 copies the
 * prompt, so against a mixed-number key only a mixed number is right (an
 * author who also takes 17/5 lists it). A number key still takes 3½ for 7/2.
 *
 * `thousandsSeparators` is the field's (fieldValueOptions): where it is on, a
 * mixed number's whole part, and the number it is compared with, may be
 * grouped (mixedNumberWithSigns).
 */
export const sameMixedNumber = (student, key, tolerance = 1e-6, { thousandsSeparators = false } = {}) => {
  const mixedOf = (value) => mixedNumberShape(value) || mixedNumberWithSigns(value, { grouped: thousandsSeparators });
  const numberOf = (value) => asNumber(value) ?? (thousandsSeparators ? asNumber(withoutThousandsSeparators(value) ?? '') : null);
  const studentMixed = mixedOf(student);
  const keyMixed = mixedOf(key);
  if (!studentMixed && !keyMixed) return null;
  const a = studentMixed ? studentMixed.value : numberOf(student);
  const b = keyMixed ? keyMixed.value : numberOf(key);
  // The other side is not a number (an expression, a pair, text): not ours.
  if ((studentMixed && !keyMixed && b === null) || (keyMixed && !studentMixed && a === null)) return null;
  if (keyMixed && !studentMixed) return false;
  if (a === null || b === null) return false;
  // A unit sign keeps its meaning, as in sameNumber: 3½% is not $3.50.
  const studentSign = studentMixed ? studentMixed.unit || '' : unitSignOf(student);
  const keySign = keyMixed ? keyMixed.unit || '' : unitSignOf(key);
  if (studentSign && keySign && studentSign !== keySign) return false;
  return Math.abs(a - b) <= Math.max(tolerance, 1e-12 * Math.max(1, Math.abs(b)));
};

/*
 * A NUMBER FIELD WHOSE KEY IS AN EXACT CONSTANT, COMPARED BY VALUE (student
 * pass 3, wave 7). A key a generator wrote unsimplified — `sqrt(8)/2`,
 * `10^{-3}/2` — matched only its own text in a number box: `\sqrt{2}` and
 * `0.0005` were wrong. Only for a field DECLARED a number box (the caller
 * passes `exactNumber`): an expression field keyed `11sqrt(5)` is a
 * "simplify" item, and `\sqrt{605}` must stay wrong there.
 *
 * W6-6's rules hold:
 *   - a key with a root wants a root: a decimal, however long, is refused
 *     (exactConstantValue never reads a decimal point);
 *   - a key without a root wants one plain number (asNumber: an integer, a
 *     decimal, one fraction): `\sqrt{4}` for 2 and `1+2` for 3 stay wrong;
 *   - a key whose roots are all simplified (no square factor under any root,
 *     no root in a denominator) asks for that form, so the answer must be in
 *     it too: `\sqrt{8}` stays wrong for `2sqrt(2)`.
 */
const squareFree = (n) => {
  for (let factor = 2; factor * factor <= n; factor += 1) if (n % (factor * factor) === 0) return false;
  return true;
};
const radicalFormIsSimplified = (normalized) => {
  if (/\\frac\{[^{}]*\}\{[^{}]*\\sqrt|\/\\sqrt/.test(normalized)) return false;
  const radicands = [...normalized.matchAll(/\\sqrt\{([^{}]*)\}/g)].map((match) => match[1]);
  return radicands.length > 0 && radicands.every((radicand) => /^\d+$/.test(radicand) && squareFree(Number(radicand)));
};
const sameExactNumber = (student, key, tolerance) => {
  if (asNumber(key) !== null) return false;
  const keyText = normalizeAnswer(key);
  const exactKey = exactConstantValue(keyText);
  if (!exactKey) return false;
  if (!exactKey.radical) {
    const value = asNumber(student);
    return value !== null && Math.abs(value - exactKey.value) <= Math.max(tolerance, 1e-9 * Math.max(1, Math.abs(exactKey.value)));
  }
  const studentText = normalizeAnswer(student);
  const exactStudent = exactConstantValue(studentText);
  if (!exactStudent?.radical) return false;
  if (radicalFormIsSimplified(keyText) && !radicalFormIsSimplified(studentText)) return false;
  return Math.abs(exactStudent.value - exactKey.value) <= 1e-9 * Math.max(1, Math.abs(exactKey.value));
};

// The declared kinds of a single-number box (answerFormatHints' `number`).
const NUMBER_FIELD_KINDS = new Set(['number', 'numeric', 'value', 'scalar']);
// Only what every surface keeps: mathPath stores these four with a field's
// private grading (FIELD_FORMAT_KEYS), so the assignment matcher reading
// inputMode or inputContract would decide differently from Path, a test and
// the simulation (wave 7 review, S6). The first one present is the field's
// kind, inputProfile first: a stray `answerFormat: 'number'` does not turn an
// expression field into a number box.
const STORED_KIND_KEYS = ['inputProfile', 'answerFormat', 'notation', 'toolProfile'];
const declaredKindOf = (field = {}) => String(STORED_KIND_KEYS.map((key) => field?.[key])
  .find((value) => typeof value === 'string' && value.trim()) ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '');
/** Is this field declared a box for one number? */
export const fieldIsNumberBox = (field = {}) => NUMBER_FIELD_KINDS.has(declaredKindOf(field));

// The declared kinds of a pair box (answerFormatHints' `orderedPair`), read
// the same way: where a coordinate may be a mixed number (sameNumericPair).
const ORDERED_PAIR_FIELD_KINDS = new Set(['orderedpair', 'pair', 'point', 'coordinate', 'coordinates']);
/** Is this field declared a box for an ordered pair? */
export const fieldIsOrderedPairBox = (field = {}) => ORDERED_PAIR_FIELD_KINDS.has(declaredKindOf(field));

/*
 * A CALCULATION IN A NUMBER BOX (the owner, 2026-10-23; GR01). A number box
 * asks for a value. `64 − 6` was right for 58 and `1+2` for 3, because the
 * expanded-polynomial comparison works a calculation out, so a student could
 * copy the computation instead of doing it. A number box now refuses a
 * calculation unless its field says `allowArithmetic: true` (an item whose
 * answer is the calculation itself).
 *
 * Read narrowly: two or more numerals joined by an operation (+ − × ÷, a
 * power, a number against a bracket, a fraction bar over or under more than
 * one number). The ways ONE number is written are not a calculation and keep
 * every verdict they had: a fraction (3/4, \frac{6}{8}, 12/4), a sign or
 * brackets (−5, +5, (−5)), a decimal, a percent or dollar sign, a mixed
 * number (3½, 3 1/2), thousands separators (8,050) and scientific notation
 * (1.2 × 10³, 10³, 1e3). Text with a root, π, a letter, a relation or a list
 * is not one either: its own rules decide (an exact constant's form, W6-6;
 * `x = 5`, Job P).
 */
const NUMERALS = /\d+(?:\.\d*)?|\.\d+/g;
const SCIENTIFIC_NOTATION = /^(?:(?:\d+(?:\.\d+)?|\.\d+)\*)?10\^\(?-?\d+\)?$/;
// Brackets around the whole text as one pair: `(-5)`, never `(2)(29)`.
const wrappedInOnePair = (text) => {
  if (!text.startsWith('(') || !text.endsWith(')')) return false;
  let depth = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] === '(') depth += 1;
    else if (text[index] === ')') {
      depth -= 1;
      if (depth === 0 && index < text.length - 1) return false;
    }
  }
  return depth === 0;
};
const writtenAsOneNumber = (normalized) => {
  let text = normalized;
  // Signs and whole-text brackets around one number: +5, -(5), (-5).
  for (let guard = 0; guard < 8; guard += 1) {
    const next = /^[+-]/.test(text) ? text.slice(1) : (wrappedInOnePair(text) ? text.slice(1, -1) : text);
    if (next === text) break;
    text = next;
  }
  return asNumber(text) !== null
    || mixedNumberShape(text) !== null
    || withoutThousandsSeparators(text) !== null
    || SCIENTIFIC_NOTATION.test(text);
};
/** Is this a calculation with numbers (`64-6`, `2(29)`, `\frac{1}{2}+\frac{1}{4}`), not one number however written? */
export const looksLikeArithmetic = (value) => {
  const text = normalizeAnswer(value).replace(/[×·]/g, '*');
  if (!text || writtenAsOneNumber(text)) return false;
  const operations = text.replace(/\\(?:frac|div)(?![a-z])|÷/g, ' ');
  return /^[\d.+\-*/^(){}\s]+$/.test(operations) && (operations.match(NUMERALS) || []).length >= 2;
};

/** Does this field take a calculation as an answer? Every field but a number box, and a number box that opts in (GR01). */
export const fieldAllowsArithmetic = (field = {}) => !fieldIsNumberBox(field) || field?.allowArithmetic === true;

/**
 * The sameValue options one response field asks for. Every field grader — the
 * Path, secure and Live Challenge one (functions/lib/mathPath.js), the
 * teacher's Path simulation and the assignment matcher (answerUtils) — passes
 * these, so a field is read the same way on every surface.
 */
// A field whose answer is an option picked, not typed (answerUtils
// isChoiceAnswerField; a Path choice field's stored inputProfile).
const CHOICE_FIELD_KINDS = new Set(['choice', 'multiplechoice', 'select']);
const fieldIsChoice = (field = {}) => [field?.inputProfile, field?.inputMode, field?.type]
  .some((value) => CHOICE_FIELD_KINDS.has(String(value ?? '').toLowerCase().replace(/[^a-z]+/g, '')))
  || (Array.isArray(field?.options) && field.options.length > 0)
  || (Array.isArray(field?.choices) && field.choices.length > 0);

export const fieldValueOptions = (field = {}) => ({
  thousandsSeparators: fieldAcceptsThousandsSeparators(field),
  exactNumber: fieldIsNumberBox(field),
  arithmetic: fieldAllowsArithmetic(field),
  // GR03: a line field that asks for no form takes any equation of its line.
  // lineFormPolicy.mjs sets `lineForm` from the question's words (on Path, in
  // the private grading at issue), so the decision travels with the field.
  ...(field?.lineForm === LINE_FORM_ANY ? { anyLineForm: true } : {}),
  // A typed answer's ², · and × are read as the editor writes them
  // (typedAsEditorSpelling); a choice's option never is.
  ...(fieldIsChoice(field) ? {} : { typed: true }),
  // A pair box reads a mixed number in a coordinate (sameNumericPair).
  ...(fieldIsOrderedPairBox(field) ? { orderedPair: true } : {}),
});

// A relation command is a whole word: the editor's `\left(` is not `\le`.
// Read as one, it barred every bracketed equation the editor writes from the
// swapped-sides reading typed text gets — `5=\sqrt{\left(x+4\right)}` for
// `sqrt(x+4)=5` (TS05).
const hasInequalitySymbol = (value) => /[<>≤≥≠]|\\(?:leq?|geq?|neq?|lt|gt)(?![A-Za-z])/.test(String(value ?? ''));

/**
 * A side with its numeric constant terms moved to the end, in their order.
 * `-3+2(x-4)^2` and `2(x-4)^2-3` are the same; nothing inside a bracket, a
 * brace, bars or an exponent moves. Only a term with no letter moves:
 * reordering terms that hold a variable is the opt-in modelEquation
 * comparison's job, not this one's (`1/a + 1/b` stays apart from
 * `1/b + 1/a`, and so do `1/4 + 1/6` and `1/6 + 1/4`).
 */
const constantTermsLast = (text) => {
  // Nested bars cannot be told open from close, and a plain-text `/` is a
  // quotient whose extent is ambiguous (`x-1/x+1`): neither is reordered.
  if ((text.match(/\|/g) || []).length > 2 || text.includes('/')) return text;
  const terms = [];
  let token = '';
  let sign = '+';
  let depth = 0;
  let insideBars = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if ('([{'.includes(char)) depth += 1;
    else if (')]}'.includes(char)) depth = Math.max(0, depth - 1);
    else if (char === '|' && depth === 0) insideBars = !insideBars;
    const previous = text[index - 1];
    const separates = depth === 0 && !insideBars && (char === '+' || char === '-') && !['^', '*', '/', '(', '[', '{', '=', '<', '>'].includes(previous);
    if (separates) {
      if (token) terms.push(`${sign}${token}`);
      token = '';
      sign = char;
    } else {
      token += char;
    }
  }
  if (token) terms.push(`${sign}${token}`);
  // A sign with no term after it (`12+`, `x-`) is kept, as a term of its own:
  // dropped, the unfinished `12+` read as the finished `+12` (#557). A sign
  // that opens the side has its term and never ends here.
  else if (text) terms.push(sign);
  const isConstant = (term) => !/[A-Za-z]/.test(term.replace(/\\(?:frac|sqrt|cdot|times)/g, ''));
  return [...terms.filter((term) => !isConstant(term)), ...terms.filter(isConstant)].join('');
};

/**
 * A compound inequality as the set of numbers it describes (Job P).
 * `x < -1 or x > 2`, `x > 2 \lor x < -1`, `-1 < x < 2`, `x > -1 and x < 2`
 * and `x > -1 \land x < 2` are read as unions of intervals. Each clause is a
 * simple inequality (canonicalSimpleInequality); anything else is unreadable
 * and returns null — never a guess.
 */
const compoundInequalitySet = (value) => {
  const text = normalizeStructuralMathLive(value)
    .replace(/\\(?:lor|vee)(?![A-Za-z])|∨/g, ' or ')
    .replace(/\\(?:land|wedge)(?![A-Za-z])|∧|&&?/g, ' and ')
    .replace(/\\(?:text|mathrm)\{\s*(or|and)\s*\}/g, ' $1 ');
  if (!/\s(?:or|and)\s/i.test(` ${text} `) && !/(?:<|>|≤|≥|\\le|\\ge).*(?:<|>|≤|≥|\\le|\\ge)/.test(text)) return null;
  let variable = null;
  const groups = text.split(/\s+or\s+/i).map((group) => {
    let interval = { min: -Infinity, max: Infinity, minClosed: false, maxClosed: false };
    for (const clause of group.split(/\s+and\s+/i)) {
      const parsed = canonicalSimpleInequality(clause);
      if (!parsed) return null;
      if (variable !== null && parsed.variable !== variable) return null;
      variable = parsed.variable;
      for (const constraint of parsed.constraints) {
        const closed = constraint.operator === '<=' || constraint.operator === '>=';
        if (constraint.side === 'lower') {
          if (constraint.bound > interval.min || (constraint.bound === interval.min && !closed)) interval = { ...interval, min: constraint.bound, minClosed: closed };
        } else if (constraint.bound < interval.max || (constraint.bound === interval.max && !closed)) {
          interval = { ...interval, max: constraint.bound, maxClosed: closed };
        }
      }
    }
    return interval;
  });
  if (groups.some((group) => group === null) || variable === null) return null;
  // Drop empty pieces, then merge pieces that overlap or touch, so two
  // spellings of the same set compare equal.
  const pieces = groups
    .filter((piece) => piece.min < piece.max || (piece.min === piece.max && piece.minClosed && piece.maxClosed))
    .sort((a, b) => a.min - b.min || Number(b.minClosed) - Number(a.minClosed));
  const merged = [];
  for (const piece of pieces) {
    const last = merged[merged.length - 1];
    if (last && (piece.min < last.max || (piece.min === last.max && (piece.minClosed || last.maxClosed)))) {
      if (piece.max > last.max || (piece.max === last.max && piece.maxClosed)) {
        last.max = piece.max;
        last.maxClosed = piece.maxClosed;
      }
    } else {
      merged.push({ ...piece });
    }
  }
  return { variable, pieces: merged };
};

export const sameCompoundInequality = (left, right, tolerance = 1e-6) => {
  const a = compoundInequalitySet(left);
  const b = compoundInequalitySet(right);
  if (!a || !b || a.variable !== b.variable || a.pieces.length !== b.pieces.length) return false;
  const same = (x, y) => x === y || (Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) <= tolerance);
  return a.pieces.every((piece, index) => {
    const other = b.pieces[index];
    return same(piece.min, other.min) && same(piece.max, other.max)
      && (!Number.isFinite(piece.min) || piece.minClosed === other.minClosed)
      && (!Number.isFinite(piece.max) || piece.maxClosed === other.maxClosed);
  });
};

/*
 * POINT-SLOPE THROUGH ANY POINT OF THE LINE (the owner, 2026-10-20; wave 7
 * integration, grading decision 7). A point-slope key, `y - 5 = 2(x - 1)`, is
 * the line written through one of its points. `y - 7 = 2(x - 2)` is the same
 * line through another of its points, in the same form, and is right. It stays
 * a form comparison: the answer must itself be written y − y₁ = m(x − x₁)
 * (pointSlopeParts), so `y = 2x + 3` is still another form for a point-slope
 * question, and the rule never reads a key written in another form.
 *
 * GR19: the form is read from its structure, not guessed from a bracketed x:
 * `y − 7 = x + (x − 4)` is the key's line in no form and is not this rule's,
 * while `y − 0 = 2(x + 1.5)` is the form through (−1.5, 0) and is. The slope
 * and the point are compared within the caller's tolerance (a field's own
 * numericTolerance; 0 on an exact Path field, with a floor for floating
 * point only), never a fixed one.
 */
const samePointSlopeLine = (student, key, tolerance = 1e-6, { sidesAsKeyed = false } = {}) => {
  const answer = pointSlopeParts(normalizeAnswer(student));
  const keyed = answer && pointSlopeParts(normalizeAnswer(key));
  if (!answer || !keyed) return false;
  // A field that keeps the key's sides (GR17) takes y − y₁ only where the key has it.
  if (sidesAsKeyed && answer.ySide !== keyed.ySide) return false;
  const allowed = Number.isFinite(Number(tolerance)) && Number(tolerance) > 0 ? Number(tolerance) : 0;
  const near = (a, b) => Math.abs(a - b) <= Math.max(allowed, 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)));
  // The same slope, and the answer's point on the key's line.
  return near(answer.slope, keyed.slope) && near(answer.y1, keyed.y1 + keyed.slope * (answer.x1 - keyed.x1));
};

/*
 * A WHOLE-NUMBER MULTIPLE OF A STANDARD-FORM KEY (the owner, 2026-10-23;
 * GR29). For a key written Ax + By = C, the same equation with every term
 * multiplied by one nonzero whole number — 4x + 2y = 6, or −2x − y = −3, for
 * 2x + y = 3 — is the same line in the same form, and is right. It stays a
 * form comparison: the answer must itself be written in standard form
 * (writtenLineForm), so `y = −2x + 3` and `4x + 2y − 6 = 0` are still other
 * forms, and a multiple by a fraction (x + 0.5y = 1.5) is still not the key's.
 * The owner also asked that the student be told to divide out the common
 * factor; no grading surface carries a note with a right answer yet, so the
 * multiple is accepted without one until there is a place for it.
 */
// Which side of an equation holds its letters: 'left', 'right', or null.
const lettersSide = (value) => {
  const sides = splitEquationSides(value);
  if (!sides) return null;
  const hasLetter = (side) => /[a-z]/i.test(String(side).replace(/\\[a-z]+/gi, ''));
  const [left, right] = [hasLetter(sides.left), hasLetter(sides.right)];
  return left === right ? null : left ? 'left' : 'right';
};

const sameStandardFormMultiple = (student, key, { sidesAsKeyed = false } = {}) => {
  const studentText = normalizeAnswer(student);
  const keyText = normalizeAnswer(key);
  return writtenLineForm(keyText) === LINE_FORMS.STANDARD
    && writtenLineForm(studentText) === LINE_FORMS.STANDARD
    // A field that keeps the key's sides (GR17): 3 = 2x + y is not 2x + y = 3.
    && (!sidesAsKeyed || lettersSide(studentText) === lettersSide(keyText))
    && wholeMultipleOfLine(studentText, keyText) !== null;
};

/** The equation comparisons that read one side against the matching side. */
const sameEquationSideBySide = (left, right, tolerance) => (
  sameFormPreservingEquation(left, right)
  || sameInverseFunctionEquation(left, right, tolerance)
  || sameExpandedPolynomialEquation(left, right, tolerance)
  || sameLinearEquation(left, right, tolerance)
);

/*
 * An inequality with an absolute value in it and exactly one relation, written
 * the other way round with the relation reversed: `15\ge|5x+10|` ->
 * `|5x+10|\le15`. Null for anything else (no absolute value, no inequality,
 * a chain or two relations). Q30b.
 */
const INEQUALITY_RELATION = /<=|>=|≤|≥|<|>|\\(?:leq|geq|le|ge|lt|gt)(?![A-Za-z])/g;
const REVERSED_RELATION = { '<=': '>=', '>=': '<=', '≤': '≥', '≥': '≤', '<': '>', '>': '<', '\\le': '\\ge', '\\ge': '\\le', '\\leq': '\\geq', '\\geq': '\\leq', '\\lt': '\\gt', '\\gt': '\\lt' };
const turnedAbsoluteValueInequality = (value) => {
  const text = String(value ?? '');
  if (!/\||\\[lr]?vert|abs\(/.test(text)) return null;
  const relations = [...text.matchAll(INEQUALITY_RELATION)];
  if (relations.length !== 1 || /=|≠|\\neq?(?![A-Za-z])/.test(text.replace(/<=|>=/g, ''))) return null;
  const [match] = relations;
  const leftSide = text.slice(0, match.index).trim();
  const rightSide = text.slice(match.index + match[0].length).trim();
  if (!leftSide || !rightSide) return null;
  return `${rightSide} ${REVERSED_RELATION[match[0]]} ${leftSide}`;
};

/*
 * `\sin x` for the key `sin(x)`, `\frac{\ln5}{\ln2}` for `ln(5)/ln(2)`: the
 * same answer with its functions' names written another way
 * (functionNameForms.mjs). Compared as written, terms and factors in any
 * order, and never by the polynomial reader. A typed answer only: an option
 * that says the same another way is a wrong option.
 */
const sameWrittenText = (left, right) => sameText(left, right) || sameFormPreservingExpression(left, right);
const sameFunctionNames = (left, right, { sidesAsKeyed = false } = {}) => {
  const read = functionNamesAsLetters(typedAsEditorSpelling(left), typedAsEditorSpelling(right), sameWrittenText);
  if (!read) return false;
  if (sameWrittenText(...read) || sameFormPreservingEquation(...read)) return true;
  const sides = !sidesAsKeyed && !hasInequalitySymbol(read[0]) && splitEquationSides(read[0]);
  return Boolean(sides) && sameFormPreservingEquation(`${sides.right}=${sides.left}`, read[1]);
};

/*
 * `sidesAsKeyed` (GR17): an equation's sides must stand as the key's do. Off
 * by default: everywhere else `2x + 1 = y` is right for `y = 2x + 1` (Job P).
 * A field opts in with gradingMode 'sidesAsKeyed' (answerUtils.mjs), for a
 * question that asks for the equation written as y = …; then the swapped
 * equation, a point-slope answer or standard-form multiple written the other
 * way round, and the any-form reading (GR03) are not taken.
 */
const sameValueAsProducts = (typedValue, right, tolerance = 1e-6, { thousandsSeparators = true, exactNumber = false, arithmetic = true, anyLineForm = false, sidesAsKeyed = false, typed = false, orderedPair = false, swappedAbsoluteInequality = false } = {}) => {
  // One trailing full stop is not part of the answer (Q30a, typedEntryGuard.mjs).
  const studentValue = withoutTrailingFullStop(typedValue, [right]);
  // A typed field's answer, read as the editor writes it (fieldValueOptions
  // `typed`): `(x-2)²` is `(x-2)^{2}`, `4·y` is `4\cdot y`.
  // An entry that is not graded (typedEntryGuard.mjs): longer than an answer
  // may be, which is refused before anything reads it (#558), or left with a
  // sign or product sign dangling (#557). Never right, whatever the key,
  // unless the key is itself written that way.
  if (refusesTypedEntry(studentValue, right)) return false;
  const left = typed ? typedAsEditorSpelling(studentValue) : studentValue;
  // A number box that takes no calculation refuses one before any comparison
  // below can work it out (GR01; fieldValueOptions `arithmetic`).
  if (!arithmetic && looksLikeArithmetic(left)) return false;
  const leftSet = parseFiniteSetNotation(left);
  const rightSet = parseFiniteSetNotation(right);
  if (leftSet !== null || rightSet !== null) {
    return leftSet !== null && rightSet !== null && sameFiniteSetNotation(left, right, tolerance);
  }
  if (sameAtomicValue(left, right, tolerance)) return true;
  // A mixed number against a number decides here: no later comparison may
  // read 3½ as 3·½ (sameMixedNumber).
  const mixed = sameMixedNumber(left, right, tolerance, { thousandsSeparators });
  if (mixed !== null) return mixed;
  // …and a side of an equation or inequality that is exactly a mixed number is
  // read as one too: compared again with each such side as one fraction.
  const leftSides = mixedSidesAsFractions(left);
  const rightSides = mixedSidesAsFractions(right);
  if (leftSides !== String(left ?? '') || rightSides !== String(right ?? '')) {
    return sameValue(leftSides, rightSides, tolerance, { thousandsSeparators, exactNumber, arithmetic, anyLineForm, sidesAsKeyed, typed, orderedPair });
  }
  if (exactNumber && sameExactNumber(left, right, tolerance)) return true;
  if (thousandsSeparators && sameThousandsGroupedNumber(left, right, tolerance)) return true;
  // A pair box (fieldValueOptions `orderedPair`) reads a mixed number in a coordinate.
  if (sameNumericPair(left, right, tolerance, { mixedNumbers: orderedPair })) return true;
  if (sameNumberWithVariableName(left, right, tolerance)) return true;
  if (sameSimpleInequality(left, right, tolerance)) return true;
  if (sameLinearInequality(left, right, tolerance)) return true;
  if (sameFormPreservingEquation(left, right)) return true;
  if (sameFormPreservingExpression(left, right)) return true;
  // Expanded polynomial answers are mathematical expressions, so harmless
  // term order and coefficient arithmetic must not make a correct student
  // response wrong. The comparator is deliberately form-specific: if either
  // side contains a grouped variable expression such as (x+2)(x+3), it
  // refuses rather than silently turning a factoring task into expansion.
  if (sameExpandedPolynomialExpression(left, right, tolerance)) return true;
  // GR35a: a monomial quotient or negative-exponent answer, which the
  // polynomial reader refuses, compared factor for factor with the key, so
  // any order of the key's own factors is right and nothing unsimplified is
  // (monomialQuotientEquivalence.mjs).
  if (sameMonomialQuotient(left, right)) return true;
  if (sameInverseFunctionEquation(left, right, tolerance)) return true;
  if (sameExpandedPolynomialEquation(left, right, tolerance)) return true;
  // LAST RESORT, and only for equations. Text equality already handled every
  // spelling the author thought to list; this catches the ones they did not —
  // an unreduced slope, a decimal for a fraction, a `\frac` from the keypad.
  // It compares side against side, so it cannot accept a different FORM of the
  // same line, and it refuses above degree one so it cannot silently grade a
  // "simplify" or "vertex form" question. See functions/shared/algebraicForm.mjs.
  if (sameLinearEquation(left, right, tolerance)) return true;
  if (samePointSlopeLine(left, right, tolerance, { sidesAsKeyed })) return true;
  if (sameStandardFormMultiple(left, right, { sidesAsKeyed })) return true;
  if (sameCompoundInequality(left, right, tolerance)) return true;
  if (typed && sameFunctionNames(left, right, { sidesAsKeyed })) return true;
  // `(.5)^t`, `(50/100)^t` and `(1/2)^t` for `(0.5)^t` (powerNumbers.mjs).
  const leftNumbers = numbersOfPowers(left);
  const rightNumbers = numbersOfPowers(right);
  if ((leftNumbers !== String(left ?? '') || rightNumbers !== String(right ?? ''))
    && sameValue(leftNumbers, rightNumbers, tolerance, { thousandsSeparators, exactNumber, arithmetic, anyLineForm, sidesAsKeyed, typed, orderedPair, swappedAbsoluteInequality })) return true;
  // A field that keeps the key's sides (GR17) stops here.
  if (sidesAsKeyed) return false;
  // Q30b: an absolute-value inequality with its sides swapped and its
  // direction reversed, `15 \ge |5x+10|` for `|5x+10| \le 15`, is the same
  // statement. It is read again the right way round, by every comparison
  // above, so it is right exactly where the unswapped one is; a wrong
  // direction, or strict for non-strict, stays wrong.
  const turned = !swappedAbsoluteInequality ? turnedAbsoluteValueInequality(left) : null;
  if (turned && sameValue(turned, right, tolerance, { thousandsSeparators, exactNumber, arithmetic, anyLineForm, sidesAsKeyed, typed: false, orderedPair, swappedAbsoluteInequality: true })) return true;
  // The same equation with its sides swapped, `5 = x` for `x = 5` and
  // `2x + 1 = y` for `y = 2x + 1` (Job P). Each side is still compared with
  // the comparisons above, so the form a question asks for is kept.
  const swapped = !hasInequalitySymbol(left) && !hasInequalitySymbol(right) && splitEquationSides(left);
  if (swapped && sameEquationSideBySide(`${swapped.right}=${swapped.left}`, right, tolerance)) return true;
  // GR03: a field that asks for no form (fieldValueOptions' `anyLineForm`)
  // also takes any equation of the key's line: `y - 5 = -3(x - 0)` or
  // `3x + y = 5` for `y = -3x + 5`. Never without the option: by default a
  // line keeps the form it is keyed in.
  return anyLineForm && sameLine(left, right);
};

const sameValueAsRead = countingCapitals(sameValueAsProducts);

export const sameValue = (typedValue, right, tolerance = 1e-6, options = {}) => (
  sameValueAsRead(typedValue, right, tolerance, options)
  && agreesOnFunctionValues(typedValue, right, (a, b) => sameValueAsRead(a, b, tolerance, options))
);

/**
 * Digital SAT student-produced responses: the College Board's own rules for a
 * decimal that does not fit (Job P). Only for SAT-framework items — the
 * caller decides that from the item, never from the response.
 *
 * The SAT's directions: a positive answer fits in 5 characters, a negative one
 * in 6 (the minus sign counts); "if your answer is a decimal that doesn't fit
 * in the provided space, enter it by truncating or rounding at the fourth
 * digit". Their example for 2/3 accepts 2/3, .6666, .6667, 0.666 and 0.667,
 * and rejects 0.66, .66, 0.67 and .67; for −1/3 it accepts −.3333 and −0.333.
 *
 * So a decimal is right when it FILLS the space (5 or 6 characters, the
 * leading zero optional) and is the key truncated or rounded to the places it
 * shows. `0.781` and `.7808` for 57/73 are right; `0.78` is not, although it
 * is the number `0.780` (the spelling decides, which is why this reads the
 * typed text and not just its value). Exact answers are graded as before.
 */
export const sameDigitalSatStudentProducedResponse = (student, key) => {
  const typed = String(student ?? '').trim().replace(UNICODE_MINUS, '-');
  // The whole-number part is empty, 0, or has no leading zero: 00.67 pads
  // the space, it does not truncate or round anything.
  const match = /^(-?)(0|[1-9]\d*)?\.(\d+)$/.exec(typed);
  if (!match) return false;
  const negative = match[1] === '-';
  const width = negative ? 6 : 5;
  if (typed.length !== width) return false;
  const value = asNumber(key);
  if (value === null || (value < 0) !== negative || value === 0) return false;
  // The rule is for a decimal that does NOT fit. A key that fits exactly
  // (0.9999 as .9999) is graded as itself, never as a rounding of itself.
  const wholeDigits = Math.abs(value) < 1 ? 0 : String(Math.trunc(Math.abs(value))).length;
  const roomForPlaces = width - (negative ? 1 : 0) - wholeDigits - 1;
  const atRoom = Math.abs(value) * 10 ** roomForPlaces;
  if (roomForPlaces >= 0 && Math.abs(atRoom - Math.round(atRoom)) < 1e-9) return false;
  const places = match[3].length;
  const scale = 10 ** places;
  const magnitude = Math.abs(value) * scale;
  // A tiny nudge so a key whose product lands a hair under an integer in
  // floating point (0.29 * 100 = 28.999...) truncates to the same digit.
  const truncated = Math.floor(magnitude + 1e-9) / scale;
  const rounded = Math.round(magnitude + 1e-9) / scale;
  const typedMagnitude = Math.abs(Number(typed));
  // Zero is never the truncation of a nonzero answer the SAT would accept.
  return typedMagnitude > 0 && [truncated, rounded].some((candidate) => Math.abs(candidate - typedMagnitude) < 1e-12);
};
