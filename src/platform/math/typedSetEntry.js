/*
 * A SET IS TYPED THE WAY IT IS WRITTEN: {3, 1/2, -2} (polish rows 533, 534).
 *
 * A space steps out of a power, a fraction or a root. It stepped out of the
 * braces too, so the braces closed after the 3 and the next slash took
 * "{3,}1" as its numerator; and a `}` typed after a fraction, a power or a
 * root went inside it. A right set was marked wrong either way.
 *
 * So a space stays inside braces, which have a closing key of their own. In a
 * round or square bracket it stays only where the item cannot be over, after a
 * comma or an operator: (3, 1/2). After a finished item it still leaves, so
 * "(1,2 ,(3,4" closes each point as it always has. Inside braces MathLive
 * loses the brace when a bracket is closed from outside it, {3, 2(x +1)}, so
 * there a space stays in the bracket, and a comma that ends the item leaves it.
 *
 * A `}` first leaves whatever was opened inside its braces. With no open brace
 * to close, nothing here changes.
 *
 * `field` is the MathLive element.
 */
const OPENS_SET = /^\\left\s*(?:\\lbrace|\\\{)/;
const OPENS_BRACKET = /^\\left\s*(?:\(|\[|\\lbrack)/;
const OPEN_BRACES = /\\lbrace(?![A-Za-z])|\\\{/g;
const CLOSE_BRACES = /\\rbrace(?![A-Za-z])|\\\}/g;
const ITEM_UNFINISHED = /(?:[,+\-−*=<>≤≥]|\\(?:cdot|times|div|leq?|geq?|neq?))\s*$/;

const latexLeftOfCaret = (field) => String(field.getElementInfo?.(field.position)?.latex ?? '');

/** Is the caret, wherever it is, somewhere inside a set's braces? It is not moved. */
const insideSet = (field) => {
  const start = field.position;
  let found = false;
  for (let guard = 0; guard < 12 && !found; guard += 1) {
    const before = field.position;
    field.executeCommand('moveAfterParent');
    if (field.position === before) break;
    found = OPENS_SET.test(latexLeftOfCaret(field));
  }
  field.position = start;
  return found;
};

/**
 * Would a comma typed next end the bracket whose latex is `bracket`? Not in a
 * point with one coordinate, {(1 , 2)}. It would after two, or in a product,
 * {2(x+1 , 3}. The caret is just after the bracket.
 */
const commaEndsBracket = (field, bracket) => {
  if (bracket.includes(',')) return true;
  const upTo = String(field.getValue(0, field.position, 'latex') ?? '').trimEnd();
  return !(upTo.endsWith(bracket) && /(?:^|,)\s*$/.test(upTo.slice(0, -bracket.length)));
};

/**
 * A space has just taken the caret out of a group it was in at `before`. When
 * that group is a list still being typed, the caret goes back, and the answer
 * is what is typed so far and whether a comma next would end it. Else null.
 */
export const stayInList = (field, before) => {
  if (field.position === before) return null;
  const left = latexLeftOfCaret(field);
  const typed = String(field.getValue(0, before, 'latex') ?? '');
  let commaLeaves = false;
  if (!OPENS_SET.test(left)) {
    if (!OPENS_BRACKET.test(left)) return null;
    if (!ITEM_UNFINISHED.test(typed)) {
      if (!insideSet(field)) return null;
      commaLeaves = commaEndsBracket(field, left);
    }
  }
  field.position = before;
  return { typed, commaLeaves };
};

/**
 * Before a `}`: leave the fraction, power or root it was typed in, up to its
 * own brace. True when that brace is one MathLive draws the other side of.
 */
export const leaveForClosingBrace = (field) => {
  const start = field.position;
  for (let guard = 0; guard < 12; guard += 1) {
    const before = field.position;
    field.executeCommand('moveAfterParent');
    if (field.position === before) {
      // The top level: a brace from the keypad is a plain character there.
      const typed = String(field.getValue(0, before, 'latex') ?? '');
      if ((typed.match(OPEN_BRACES) || []).length <= (typed.match(CLOSE_BRACES) || []).length) field.position = start;
      return false;
    }
    if (OPENS_SET.test(latexLeftOfCaret(field))) {
      field.position = before;
      return true;
    }
  }
  field.position = start;
  return false;
};

/** An example is shown as written: in LaTeX a bare brace groups, and "{1, 2, 3}" lost both. */
export const placeholderLatex = (words) => {
  const text = String(words ?? '');
  if (!text) return '';
  return `\\text{${/[\\^_$]/.test(text) ? text : text.replace(/[{}]/g, '\\$&')}}`;
};
