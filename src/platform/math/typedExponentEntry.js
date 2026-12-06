/*
 * WHAT A TYPED EXPONENT MEANS (two-digit exponents, audits of #702 and #714).
 *
 * MathLive's `smartSuperscript` (on in every MathMaster math box) moves the
 * caret out of an EMPTY power as soon as one digit lands in it, so x^2y is
 * x²y. It looks at that one digit only, so a two-digit exponent split:
 *
 *     typed  x^10         drew  x¹0       (the field's latex: "x^10")
 *     typed  x^(10)       drew  x⁽¹⁰⁾     with the brackets in the power
 *     typed  x^(10)+1     drew  x⁽¹⁰⁾⁺¹   the +1 went into the power too
 *
 * The grader already read "x^10" as x¹⁰, so a right answer was marked right
 * while the box drew it wrong, and a student could "fix" it.
 *
 * THE CONTRACT: the characters build what they mean as written text, as for a
 * typed slash (typedFractionEntry.js) or a typed `sqrt` (typedRootEntry.js).
 *
 *   - A run of digits typed straight after `^` is the exponent: x^10 is x¹⁰,
 *     2^10x is 2¹⁰x. The first digit leaves the power as before (so x^2y is
 *     still x²y); each digit typed straight after it goes back in with it.
 *     Anything else ends the run where the caret stands: x^10+1 is x¹⁰ + 1.
 *   - A bracket typed straight after `^` is the exponent's own bracket. The
 *     power's box already groups it, so the bracket is not drawn, and the `)`
 *     that matches it leaves the power: x^(10) is x¹⁰, x^(n+1)+2 is xⁿ⁺¹ + 2,
 *     x^(-4) is x⁻⁴. Brackets typed inside are kept and counted, and a space
 *     inside the bracket does not leave the power: the `)` says where it ends.
 *   - Whenever the watch ends early — an arrow, a click, a keypad key, any key
 *     this module does not follow — the field is left as it stands and
 *     MathLive's own behaviour takes over.
 *
 * A keypad digit never left the power (MathLive's insert() does not apply
 * smartSuperscript), so keypad entry needs nothing from here.
 *
 * Pure: MathInput passes each key, the field's latex up to the caret, its
 * whole latex and the caret's depth (MathLive's getElementInfo, 0 at the top level) as the key
 * arrives, and performs what this asks for BEFORE MathLive inserts the key:
 *
 *   swallow          do not insert the key
 *   rejoin           the caret is just after a power of digits: put the key
 *                    at the end of that power and come back out
 *   insertInPower    insert the key into the (empty) power without leaving it
 *   climbTo          climb out of groups until the caret is no deeper than this
 */

const IDLE = null;

const PASSIVE_KEYS = new Set(['Shift', 'CapsLock', 'NumLock']);
const DIGIT = /^[0-9]$/;

// The latex up to the caret ends in a power whose whole content is digits:
// MathLive writes one digit as "x^1" and more as "x^{10}".
const ENDS_IN_DIGIT_POWER = /\^(?:[0-9]|\{[0-9]+\})$/;
// The field has a power with nothing in it yet: MathLive writes "x^{}" while
// the caret waits in it.
const EMPTY_POWER = /\^\{(?:\\placeholder\{\})?\}/;

const hasModifier = (event) => Boolean(event?.ctrlKey || event?.metaKey || event?.altKey);
const isDepth = (depth) => Number.isInteger(depth) && depth >= 0;

const step = (state, { swallow = false, rejoin = false, insertInPower = false, climbTo = null } = {}) => (
  { state, swallow, rejoin, insertInPower, climbTo }
);

const DIGITS = Object.freeze({ phase: 'digits' });
const OPENED = Object.freeze({ phase: 'opened' });

// Keys outside a bracketed exponent: `^` opens a power, a digit right after it
// may start a run.
const plainStep = (incoming, key) => {
  if (key === '^') return OPENED;
  if (DIGIT.test(key) && (incoming?.phase === 'opened' || incoming?.phase === 'digits')) return DIGITS;
  return IDLE;
};

/**
 * Whether a digit typed now continues an exponent the last key left: the last
 * key was a digit of that run, and the caret sits right after a power of
 * digits (so that digit went into the power, not after it).
 */
export const continuesDigitExponent = (incoming, key, before) => (
  incoming?.phase === 'digits' && DIGIT.test(key) && ENDS_IN_DIGIT_POWER.test(String(before ?? ''))
);

/**
 * The next watch state after a physical key reaches a math field, and what
 * must happen before the field inserts that key.
 *
 * @param {null|{phase:string}} incoming
 * @param {{key:string, ctrlKey?:boolean, metaKey?:boolean, altKey?:boolean, isComposing?:boolean}} event
 * @param {{before?:string, value?:string, depth?:number}} [field] the latex up to the caret, the
 *   field's whole latex and the caret's depth
 */
export const typedExponentKeyStep = (incoming, event, field = {}) => {
  const key = String(event?.key ?? '');
  if (PASSIVE_KEYS.has(key)) return step(incoming);
  const bracketed = incoming?.phase === 'bracketed';
  // Backspace inside the exponent's bracket keeps the watch while the caret is
  // still in the power; anything else that is not one character ends it.
  if (bracketed && key === 'Backspace' && isDepth(field.depth) && field.depth >= incoming.powerDepth) {
    return step(incoming);
  }
  if (event?.isComposing || hasModifier(event) || [...key].length !== 1) return step(IDLE);

  if (bracketed) {
    // The caret left the power some way this module did not see (MathInput's
    // `=` leaves every group): stop watching, change nothing.
    if (!isDepth(field.depth) || field.depth < incoming.powerDepth) return step(plainStep(null, key));
    const watching = (open) => Object.freeze({ ...incoming, open });
    if (key === '(') return step(watching(incoming.open + 1));
    if (key === ')') {
      if (incoming.open > 0) return step(watching(incoming.open - 1));
      // The exponent's own bracket closes: leave the power, draw no bracket.
      return step(IDLE, { swallow: true, climbTo: incoming.powerDepth - 1 });
    }
    if (key === ' ' && field.depth === incoming.powerDepth) return step(watching(incoming.open), { swallow: true });
    // A digit in the still-empty power would leave it: put it in.
    if (DIGIT.test(key) && field.depth === incoming.powerDepth && EMPTY_POWER.test(String(field.value ?? ''))) {
      return step(watching(incoming.open), { insertInPower: true });
    }
    return step(watching(incoming.open));
  }

  // x^( : the power is the bracket. Not drawn; the matching `)` leaves it.
  if (key === '(' && incoming?.phase === 'opened' && isDepth(field.depth) && field.depth > 0
    && EMPTY_POWER.test(String(field.value ?? ''))) {
    return step(Object.freeze({ phase: 'bracketed', powerDepth: field.depth, open: 0 }), { swallow: true });
  }

  if (continuesDigitExponent(incoming, key, field.before)) return step(DIGITS, { rejoin: true });
  return step(plainStep(incoming, key));
};

/** An on-screen keypad press ends the watch: keypad digits stay in the power by themselves. */
export const typedExponentCommandStep = () => step(IDLE);

export const TYPED_EXPONENT_IDLE = IDLE;

/**
 * Put `key` at the end of the power of digits just before the caret, and come
 * back out after it. `field` is a MathfieldElement (or anything with its
 * `executeCommand` and `insert`).
 */
export const rejoinDigitExponent = (field, key) => {
  field.executeCommand('moveToPreviousChar');
  field.insert(key, { insertionMode: 'replaceSelection', selectionMode: 'after' });
  field.executeCommand('moveAfterParent');
};

/** Insert `key` into the empty power the caret is in, staying in it. */
export const insertIntoPower = (field, key) => {
  field.insert(key, { insertionMode: 'replaceSelection', selectionMode: 'after' });
};
