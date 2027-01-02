/*
 * AN ENTRY THAT IS NOT GRADED: UNFINISHED, OR TOO LONG (#557, #558; the
 * owner, 2026-11-19).
 *
 * UNFINISHED. A typed answer with a sign or a product sign left dangling
 * (`12 +`, `x=5-`, `4*`, `102\times`, `*38`, `3**x`) is not an answer yet.
 * Every typed-field grader marked it right, because the form comparison
 * dropped an operator that had no operand (answerEquivalence.mjs
 * constantTermsLast, commutedProduct). The decision: on the screen such an
 * entry cannot be submitted, the box says it is not finished and no try is
 * used; on the server it is never marked right, so a tab on an older build
 * earns nothing with one.
 *
 * TOO LONG. The attempt record keeps 240 characters of a typed box
 * (ordinaryResponseGrading.mjs normalizeOrdinaryResponse, attemptPolicy.mjs),
 * so a longer answer was graded whole on the screen and cut on the server:
 * one answer, two verdicts. The decision: a longer answer is refused on the
 * screen with a message that says so, and the server's comparison refuses it
 * at once instead of reading it.
 *
 * WHY 240, AND WHY A LENGTH IS ENOUGH HERE. 240 is the record's own number, so
 * the screen, the comparison and the record agree on what an answer is. The
 * longest answer any bank keys, in the math editor's own spelling, is
 * 165 characters (tests/platform/typedEntryGuard.test.mjs measures the banks). The
 * typed-field comparison (answerEquivalence.mjs, answerUtils.mjs,
 * ordinaryResponseGrading.mjs) reads text with its own parsers: it never asks
 * mathjs to simplify, whose rule matcher is what makes 48 like terms cost
 * 40 s in Step Algebra (docs/handoffs/NOVEMBER_BUILD_2026-11.md section 6, "A
 * long side"). Inside 240 characters its slowest input costs milliseconds;
 * the same test holds both the import boundary and the time.
 *
 * WHAT COUNTS AS DANGLING. Read on the text as typed or as the math editor
 * writes it, between the places an expression can end: the ends of the entry,
 * a relation, a comma or semicolon, the words "or" and "and", and either
 * side of a bracket.
 *
 *   a + or −   with nothing after it before such an end: `12 +`, `x=5-`,
 *              `(x+2+)(x+3)`. A sign that opens a term is not one (`-5`,
 *              `+3`, `3*-x`), nor a sign written as a power or a subscript
 *              (`2^+`, `x\to 0^{-}`, `a_{+}`), a charge (`Ca^{2+}`), or the
 *              side of a one-sided limit (`x→0+`, `f(2+)`).
 *   a product  with no factor before it (`*38`, `x=*5`, `2x+*1`) or none
 *   sign       after it (`4*`, `1\cdot`, `3**x`).
 *
 * Nothing else is called unfinished here. `12/`, `2^`, `(x` and `x=` were
 * never marked right, and are still graded as what they are. An entry that is
 * only signs (`-`, `+`) is left alone too: there is nothing it is the
 * unfinished form of.
 *
 * Pure, and imports nothing: it is in every student's first load.
 */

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
 *   - ′ U+2032 and ‘ ’ → '; “ ” → ";
 *   - \mathit{…}, \mathsf{…} and \mathcal{…} → their contents, as \mathrm{…}
 *     already is (WORD_GROUP), nested braces and all (\mathit{x^{2}} →
 *     x^{2}); a group whose closing brace is missing stays as typed (CF5).
 *
 * WHERE (audit seven, Q916). A typed answer is folded here, by
 * withoutTrailingFullStop and hasDanglingOperator, before any rule reads it: a
 * rule that read the raw text would miss a look-alike the comparison after it
 * reads plain, and 2𝑥(-5) would be right for 2x-5, where 2x(-5) is wrong. So an
 * answer in any disguise gets the verdict of its plain spelling. The key is
 * folded where the two are compared (answerEquivalence.mjs
 * normalizeStructuralMathLive).
 *
 * Its place there, after asEditorSpelling, does not change a verdict: the two
 * read disjoint characters and neither writes one the other reads, and
 * lookAlikeFold.test.mjs grades every row and every key the fold touches in
 * both orders (CF5).
 *
 * Never a whole-string NFKC: that would read 5² as 52, 2ⁿ as 2n, eˣ as ex
 * and a₁ as a1. And never ÷ or \div: a division sign is not another face of
 * a letter, and each grader keeps its own reading of it. Superscripts and subscripts other than the digits
 * asEditorSpelling reads stay as they are, ± stays ± (answerUtils reads it
 * for "±" answer lists), and ½ is not folded.
 *
 * The same text is folded for the key and for the student, in the browser's
 * instant check and on the server alike (this module is both), so a key holds
 * its meaning: tests/platform/lookAlikeFold.test.mjs sweeps every authored key
 * and finds none the fold changes.
 *
 * ON AS SHIPPED. It changes how every typed answer on the platform is read,
 * and the browser's instant check and the server's grade must turn it on (or
 * off again) in the same release (hosting and functions together), or a student would be
 * told "right" by one and "wrong" by the other. Off, the build drops it: the
 * grader reads exactly what it read before.
 */
export const FOLD_LOOK_ALIKE_CHARACTERS = true;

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
    .replace(/[\u2032\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
  return withoutFontGroups(text);
};
/*
 * THREE MORE KINDS OF CHARACTER A RIGHT ANSWER ARRIVES WITH (grader mass
 * test, causes GM-1, GM-2, GM-3). Each has its own switch, OFF AS SHIPPED:
 * on, answers marked wrong today are marked right, which is the owner's yes,
 * and the browser and the server must turn one on in the same release.
 *
 *   READ_HYPHENS_AS_MINUS   ‐ ‑ ‒ ﹣ (U+2010, U+2011, U+2012, U+FE63) are read as
 *                           "-", as − – — and － already are.
 *   DROP_UNSEEN_CHARACTERS  characters that take no room (soft hyphen,
 *                           zero-width space and joiners, direction marks,
 *                           word joiner, byte-order mark) are dropped.
 *   READ_SLASH_LOOK_ALIKES  ⁄ ∕ (U+2044, U+2215) are read as "/", as ／ is.
 *
 * All three off, the text goes through untouched.
 */
export const READ_HYPHENS_AS_MINUS = false;
export const DROP_UNSEEN_CHARACTERS = false;
export const READ_SLASH_LOOK_ALIKES = false;
const moreCharactersRead = (value) => {
  if (!READ_HYPHENS_AS_MINUS && !DROP_UNSEEN_CHARACTERS && !READ_SLASH_LOOK_ALIKES) return value;
  if (typeof value !== 'string') return value;
  let text = value;
  if (READ_HYPHENS_AS_MINUS) text = text.replace(/[\u2010-\u2012\uFE63]/g, '-');
  if (DROP_UNSEEN_CHARACTERS) text = text.replace(/[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, '');
  if (READ_SLASH_LOOK_ALIKES) text = text.replace(/[\u2044\u2215]/g, '/');
  return text;
};
/** The text with its look-alikes read as the plain characters; as given while the switches are off. */
export const lookAlikesFolded = (value) => moreCharactersRead(FOLD_LOOK_ALIKE_CHARACTERS ? foldLookAlikeCharacters(value) : value);

/** What the attempt record keeps of one typed box, and what a comparison reads. */
export const MAX_TYPED_ANSWER_LENGTH = 240;

/*
 * What a typed box keeps on its way to a grader: one character past the
 * limit. Cut to the limit itself, an over-long entry arrived looking like an
 * answer of exactly 240 characters, and the comparison could not refuse it:
 * `5`, 239 spaces and `+2` was wrong on the screen and right on the server.
 * One more character is enough for isOverLongAnswer to see it. The attempt
 * record still keeps 240 (attemptPolicy.mjs).
 */
export const TYPED_ANSWER_WIRE_LENGTH = MAX_TYPED_ANSWER_LENGTH + 1;

/** Longer than a typed answer may be. Counted as the record counts: every character sent. */
export const isOverLongAnswer = (value) => (typeof value === 'string' || typeof value === 'number')
  && String(value).length > MAX_TYPED_ANSWER_LENGTH;

// A backslash with nothing after it (`12+\\` at the end of the box) is a command
// never finished: nothing is there, as for `\\ ` (#841: spaces round an entry
// must not change whether its sign is left dangling).
const EDITOR_BOOKKEEPING = /\\(?:left|right|displaystyle|dfrac(?=\{)|tfrac(?=\{))(?![A-Za-z])|\\placeholder(?:\[[^\]]*\])?\{[^{}]*\}|\\[,;:! ]|\\(?=\s*$)|\\(?:quad|qquad)(?![A-Za-z])/g;
const PRODUCT_SIGNS = /\\(?:cdot|times)(?![A-Za-z])|[×·⋅∙]/g;
const MINUS_SIGNS = /[−–—]/g;
// `!=` is a relation; a `!` alone is a factorial, part of its operand (`3!*2`).
const RELATIONS = /\\(?:leq?|geq?|neq?|lt|gt|approx)(?![A-Za-z])|!=|[<>=≤≥≠≈]/g;
const ARROWS = /\\(?:to|rightarrow|longrightarrow)(?![A-Za-z])|→|->/g;
const CONNECTIVES = /\\(?:text|mathrm|operatorname)\{\s*(?:or|and)\s*\}|\\(?:lor|land|vee|wedge)(?![A-Za-z])|[∨∧]|(?<![A-Za-z])(?:or|and)(?![A-Za-z])/gi;

/*
 * The entry as a run of marks: `+` and `-`, `*`, `;` where an expression can
 * end, `(` and `)` for any bracket, and `a` for anything else that is there.
 * An absolute-value bar is read as something there: it cannot be told open
 * from close, and `5*|x|*y^2` is a finished product.
 */
const marksOf = (value) => String(lookAlikesFolded(value ?? ''))
  .replace(EDITOR_BOOKKEEPING, '')
  .replace(PRODUCT_SIGNS, '*')
  .replace(MINUS_SIGNS, '-')
  // A one-sided limit written without a caret: `x→0+`, `\\lim_{x\\to 0+}`,
  // and the value there, `f(2+)`. The sign is part of the number.
  .replace(ARROWS, '→')
  .replace(/→\s*(-?\d+(?:\.\d+)?)\s*[+-](?=\s*(?:$|[)\]},;]))/g, '→$1')
  .replace(/([A-Za-z])\(\s*(-?\d+(?:\.\d+)?)\s*[+-]\s*\)/g, '$1($2)')
  // Where an expression can end. Before the power rule below, which asks
  // what follows the sign: `x^+ or x^-`, `\\mathbb{R}^+\\text{ or }(0,\\infty)`.
  .replace(/;/g, ',')
  .replace(CONNECTIVES, ';')
  .replace(RELATIONS, ';')
  .replace(/,/g, ';')
  // A sign written as a power or a subscript is a mark of its own, not an
  // operator: `2^+`, `x^{-}`, `a_{+}`, and a charge, `Ca^{2+}`, `SO_4^{2-}`.
  .replace(/([\^_])\{\s*\d*\s*[+-]\s*\}/g, '$1{a}')
  .replace(/([\^_])\s*[+-](?!\s*[0-9A-Za-z.\\({π∞])/g, '$1a')
  .replace(/\s+/g, '')
  .replace(/[[{]/g, '(')
  .replace(/[\]}]/g, ')')
  .replace(/[^+\-*;()]/g, 'a')
  .replace(/a+/g, 'a');

/**
 * Does the entry leave a sign or a product sign dangling? (See the header for
 * exactly what that is.) False for a blank entry and for one that is only
 * signs.
 */
export const hasDanglingOperator = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') return false;
  const marks = marksOf(value);
  if (!marks.includes('a')) return false;
  // A sign, then the end of what it could belong to.
  if (/[+-](?:$|[;)])/.test(marks)) return true;
  // A product sign with no factor before it, or none after it.
  return /(?:^|[;(+\-*])\*/.test(marks) || /\*(?:$|[;)*])/.test(marks);
};

/** Is what makes it unfinished a product sign written twice (`3**x`, `x**2`)? */
const hasDoubledProductSign = (value) => /\*\*/.test(marksOf(value));

export const TYPED_ENTRY_PROBLEMS = Object.freeze({ TOO_LONG: 'tooLong', UNFINISHED: 'unfinished' });

/** Why a typed entry is not graded: 'tooLong', 'unfinished', or null. */
export const typedEntryProblem = (value) => {
  if (isOverLongAnswer(value)) return TYPED_ENTRY_PROBLEMS.TOO_LONG;
  if (hasDanglingOperator(value)) return TYPED_ENTRY_PROBLEMS.UNFINISHED;
  return null;
};

/*
 * What the box says. Fixed sentences: nothing of the key is in them, and each
 * says what to do next. The surface adds what the refusal cost (nothing).
 */
export const TYPED_ENTRY_MESSAGES = Object.freeze({
  [TYPED_ENTRY_PROBLEMS.TOO_LONG]: `This answer is longer than the ${MAX_TYPED_ANSWER_LENGTH} characters an answer box can keep. Shorten it, then submit it.`,
  [TYPED_ENTRY_PROBLEMS.UNFINISHED]: 'This answer is not finished: a +, − or × has nothing after it, or a × has nothing before it. Finish it or remove the sign.',
  // `x**2`: nothing is missing after the sign, so the sentence above would mislead.
  doubledProductSign: 'This answer is not finished: a × is written twice in a row. Remove one of them (for a power, use ^).',
});

/**
 * What a box says about its own entry, or '' when it may be submitted.
 *
 *   words  the box takes words ("increasing", "A+"): only its length is read.
 *   keys   the box's own keys, where the screen holds them: an unfinished
 *          entry is let through when a key is itself written that way, as the
 *          server does (refusesTypedEntry).
 *   tries  false where the surface counts none (a secure test).
 */
export const typedEntryNotice = (value, { words = false, keys = [], tries = true } = {}) => {
  // Read as the grader reads it (Q30a): `12+.` is the unfinished `12+`.
  const problem = typedEntryProblem(withoutTrailingFullStop(value, keys));
  if (!problem) return '';
  if (problem === TYPED_ENTRY_PROBLEMS.UNFINISHED && (words || (Array.isArray(keys) ? keys : [keys]).some((key) => hasDanglingOperator(key)))) return '';
  const sentence = problem === TYPED_ENTRY_PROBLEMS.UNFINISHED && hasDoubledProductSign(value) ? TYPED_ENTRY_MESSAGES.doubledProductSign : TYPED_ENTRY_MESSAGES[problem];
  return `${sentence}${tries ? ' It is not submitted, and no try is used.' : ''}`;
};

/*
 * ONE TRAILING FULL STOP (Q30a; the owner, 2026-12-19,
 * docs/plans/2026-12-19-answer-checker-survey.md B2). A student who ends a
 * right answer as a sentence ends, `y=2x+3.`, wrote the right answer: the
 * math editor sends the full stop as typed, and 835 typed boxes marked it
 * wrong. Every typed-answer grader reads the entry through this first
 * (mathPath valuesEquivalent, answerEquivalence sameValue, answerUtils
 * matchesFieldAnswer, the ordinary graders and numericSetCredit), so the
 * screen and the server read the same text.
 *
 * Exactly one `.` at the end, after any trailing spaces, is dropped, and only
 * when the character before it is not another `.`: `3.` is 3, `0.` is 0;
 * `3..`, `3.x`, `.5` and `3.5` are left as they are, so a decimal point is
 * never eaten. A key that itself ends with a full stop keeps the entry as
 * typed, so an author's `etc.` still matches. No other trailing character is
 * forgiven. An over-long entry is never stripped (see below).
 *
 * A look-alike character is read as the plain one here too (above), so every
 * rule after this step reads what the comparison reads.
 */
export const withoutTrailingFullStop = (typedValue, keys = []) => {
  if (typeof typedValue !== 'string') return typedValue;
  // An over-long entry is returned as it came, so the length guard still sees
  // it: the wire keeps 241 characters, and a cut entry ending `+0.` would
  // otherwise come back as 240 and be graded (#558; the audit of Q30a). The
  // check is here, not at each caller, so no caller can strip first.
  if (isOverLongAnswer(typedValue)) return typedValue;
  const value = lookAlikesFolded(typedValue);
  const trimmed = value.replace(/\s+$/, '');
  if (!trimmed.endsWith('.')) return value;
  const body = trimmed.slice(0, -1);
  if (!body.trim() || body.endsWith('.')) return value;
  if ((Array.isArray(keys) ? keys : [keys]).some((key) => typeof key === 'string' && key.trim().endsWith('.'))) return value;
  return body;
};

/**
 * Is this entry refused whatever the key is? An entry over the limit always.
 * An unfinished one unless the key itself is written that way (an authored
 * `+` or `2^+` is the author's to key): then the comparison below decides.
 */
export const refusesTypedEntry = (value, keys = []) => {
  if (isOverLongAnswer(value)) return true;
  if (!hasDanglingOperator(value)) return false;
  return !(Array.isArray(keys) ? keys : [keys]).some((key) => hasDanglingOperator(key));
};
