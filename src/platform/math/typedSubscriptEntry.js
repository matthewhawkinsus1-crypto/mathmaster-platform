/*
 * WHAT A TYPED LOG BASE OR SUBSCRIPT MEANS (secure Tests' math editor, #756).
 *
 * MathLive turns the letters `log` into a log with an empty base and the caret
 * in it (its inline shortcut `\log_{#?}`), and a typed `_` opens a subscript.
 * Nothing closes either one, so everything typed after it stayed in it, and
 * the natural keyboard spellings of an Algebra II answer built other things:
 *
 *     typed  log_2(32)=5        became  \log_{_{2(32)}}=5   a base inside the base
 *     typed  log(100)=2         became  \log_{(100)}=2      the argument as the base
 *     typed  y=log_3(x-1)+2     became  y=\log_{_{3(x-1)+2}}
 *     typed  P=P_0(1.05)^t      became  P=P_{0(1.05)^t}
 *
 * The box drew what it built, but a right answer typed this way was marked
 * wrong, and on a secure Test nobody sees that until the results.
 *
 * THE CONTRACT, as for a typed slash, power or root (typedFractionEntry.js,
 * typedExponentEntry.js, typedRootEntry.js): the characters build what they
 * mean as written text.
 *
 *   - `_` typed straight after `log` names the base the caret is already in:
 *     it is not drawn, so log_2 is log₂, as log2 already was.
 *   - `(` typed straight after `log` is the common log's argument: the empty
 *     base goes, so log(100) is log(100), not a log whose base is (100).
 *   - Once a base or subscript has something in it, a `(` starts what follows
 *     it: log_2(32) is log₂(32), log_10(I/3) is log₁₀(I/3), P_0(1.05)^t is
 *     P₀(1.05)ᵗ.
 *   - A `(` typed into an EMPTY base or subscript is its own bracket, as for a
 *     power: the bracket is kept, brackets typed inside it are counted, and
 *     the `)` that matches it ends the subscript, so the next character goes
 *     after it. a_(n-1)+3 is a₍ₙ₋₁₎ + 3, not a₍ₙ₋₁₎₊₃, and log_(1/2)(x) is
 *     log₍₁⸝₂₎(x).
 *   - Whenever the watch ends early — an arrow, Backspace, a click, a space, a
 *     keypad template, any key this module does not follow — the field is left
 *     as it stands and MathLive's own behaviour takes over. The old behaviour
 *     is the fallback, never a guess.
 *
 * Only a base opened by TYPING `log` or `_` is watched. The keypad's logₐ key
 * draws the argument's brackets itself, and its xₙ key a visible box the
 * student fills and leaves with "move out".
 *
 * Pure: MathInput passes each key, the field's latex and the caret's depth
 * (MathLive's getElementInfo, 0 at the top level), and performs what this asks
 * for BEFORE MathLive inserts the key:
 *
 *   swallow     do not insert the key
 *   commonLog   the caret is in the empty base `log` built: replace that log
 *               with a log that has no base, then let the key in
 *   climbTo     climb out of groups until the caret is no deeper than this
 *               (typedRootEntry.js's climbToDepth), then let the key in
 */

const IDLE = null;

// Keys that never change what the field contains, and so never end the watch:
// Shift to type `(` or `_` must not forget the base.
const PASSIVE_KEYS = new Set(['Shift', 'CapsLock', 'NumLock']);
const LETTER = /^[A-Za-z]$/;
// What a base or subscript is made of: Algebra II's bases and sequence
// subscripts (2, 10, b, e, 0, n).
const BASE_CHARACTER = /^[A-Za-z0-9.]$/;

// MathLive 0.110's `log` shortcut, as the field's latex reads while the caret
// waits in its empty base.
const EMPTY_LOG_BASE = '\\log_{\\placeholder{}}';
const PLACEHOLDER = /\\placeholder\{\}/g;
const KEPT_LETTERS = 2;

const hasModifier = (event) => Boolean(event?.ctrlKey || event?.metaKey || event?.altKey);
const isDepth = (depth) => Number.isInteger(depth) && depth >= 0;

/**
 * The field's latex says the caret is in the empty base the `log` shortcut
 * just built: that base is the field's only empty box.
 */
export const inEmptyTypedLogBase = (value) => {
  const latex = String(value ?? '');
  return (latex.match(PLACEHOLDER)?.length || 0) === 1 && latex.includes(EMPTY_LOG_BASE);
};

const step = (state, { swallow = false, commonLog = false, climbTo = null } = {}) => ({ state, swallow, commonLog, climbTo });

// A base or subscript being typed. `baseDepth` is the caret's depth inside it,
// read at the first key after it opened; `filled` whether anything is in it
// yet; `open` how many of the brackets typed in it are still open (at any
// depth: MathLive draws a typed bracket as a group of its own); `bracketed`
// whether it began with its own bracket; `log` whether it is the base `log`
// built and nothing (not even `_`) has been typed in it, so a `(` there is the
// common log's.
const base = ({ log = false, filled = false, open = 0, bracketed = false, baseDepth = null } = {}) => (
  Object.freeze({ phase: 'base', log, filled, open, bracketed, baseDepth })
);

// No base is open: follow the run of letters, which may complete `log`, and a
// `_`, which opens a subscript.
const plainStep = (incoming, key) => {
  if (key === '_') return base();
  if (!LETTER.test(key)) return IDLE;
  const text = `${incoming?.phase === 'letters' ? incoming.text : ''}${key}`;
  if (text.endsWith('log')) return Object.freeze({ phase: 'opening' });
  return Object.freeze({ phase: 'letters', text: text.slice(-KEPT_LETTERS) });
};

const baseStep = (state, key, field) => {
  const baseDepth = state.baseDepth ?? field.depth;
  // The caret left the base some way this module did not see (MathInput's `=`
  // leaves every group): stop watching, change nothing.
  if (!isDepth(field.depth) || !isDepth(baseDepth) || field.depth < baseDepth) return step(IDLE);
  const watching = (changes) => step(base({ ...state, baseDepth, ...changes }));
  const atBase = field.depth === baseDepth;
  if (key === '(') {
    // The base has something in it and no bracket of its own open: the
    // bracket starts what follows the base.
    if (atBase && state.filled && state.open === 0) return step(IDLE, { climbTo: baseDepth - 1 });
    // log( — the common log's argument, not its base.
    if (atBase && state.log && !state.filled) return step(IDLE, { commonLog: true });
    // A bracket in the base: P_(n-1), log_(1/2), or one inside those.
    return watching({ filled: true, open: state.open + 1, bracketed: state.bracketed || !state.filled, log: false });
  }
  if (key === ')') {
    if (state.open === 0) return atBase ? step(IDLE) : watching({});
    // The bracket the subscript began with closes: the next character goes
    // after the subscript.
    if (state.open === 1 && state.bracketed) return step(Object.freeze({ phase: 'closing', baseDepth }));
    return watching({ open: state.open - 1 });
  }
  // Deeper in (a fraction typed in the base) or inside a bracket: its keys
  // are its own.
  if (!atBase || state.open > 0) return watching({ filled: true, log: false });
  if (BASE_CHARACTER.test(key)) return watching({ filled: true, log: false });
  // Anything else (+, -, a space, …) ends the watch where the caret stands.
  return step(IDLE);
};

/**
 * The next watch state after a physical key reaches a math field, and what
 * must happen before the field inserts that key.
 *
 * @param {null|{phase:string}} incoming
 * @param {{key:string, ctrlKey?:boolean, metaKey?:boolean, altKey?:boolean, isComposing?:boolean}} event
 * @param {{value?:string, depth?:number}} [field] the field's latex and the caret's depth as the key arrives
 * @returns {{ state: null|object, swallow: boolean, commonLog: boolean, climbTo: null|number }}
 */
export const typedSubscriptKeyStep = (incoming, event, field = {}) => {
  const key = String(event?.key ?? '');
  if (PASSIVE_KEYS.has(key)) return step(incoming);
  // A shortcut, a composition, or a key that is not one character (an arrow,
  // Backspace, Delete, Enter, Tab) ends the watch where the caret stands.
  if (event?.isComposing || hasModifier(event) || [...key].length !== 1) return step(IDLE);

  if (incoming?.phase === 'opening') {
    // `log` did not build its base (another shortcut won, or the letters were
    // typed in a word): nothing to watch.
    if (!inEmptyTypedLogBase(field.value)) return step(plainStep(null, key));
    // log_ : the caret is already in the base.
    if (key === '_') return step(base(), { swallow: true });
    return baseStep(base({ log: true }), key, field);
  }

  if (incoming?.phase === 'base') return baseStep(incoming, key, field);

  // The subscript's own bracket was closed by the last key. A character now
  // goes after the subscript: the caret climbs out of it first.
  if (incoming?.phase === 'closing') {
    const climbTo = isDepth(incoming.baseDepth) && incoming.baseDepth > 0 ? incoming.baseDepth - 1 : null;
    return step(plainStep(null, key), { climbTo });
  }

  return step(plainStep(incoming, key));
};

/**
 * An on-screen keypad press. A single character behaves as if typed, so the
 * keypad's `(` after a typed log_2 starts the argument as the key does.
 * Anything else (a template, a layer) ends the watch.
 */
export const typedSubscriptCommandStep = (state, command, field = {}) => {
  const value = String(command ?? '').trim();
  if ([...value].length === 1) return typedSubscriptKeyStep(state, { key: value }, field);
  return step(IDLE);
};

export const TYPED_SUBSCRIPT_IDLE = IDLE;

/**
 * Replace the log whose empty base the caret is in with a log that has no
 * base: MathLive's Backspace in an empty base removes the whole log, and the
 * plain `\log` goes back in its place with the caret after it. `field` is a
 * MathfieldElement, or anything with its `executeCommand` and `insert`.
 */
export const replaceWithCommonLog = (field) => {
  if (!field) return;
  field.executeCommand('deleteBackward');
  field.insert('\\log', { insertionMode: 'replaceSelection', selectionMode: 'after' });
};
