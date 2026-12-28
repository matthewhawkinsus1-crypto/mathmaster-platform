/*
 * WHAT TYPED ABSOLUTE VALUE BARS MEAN.
 *
 * The space bar moves the caret out of whatever it is in, so |x - 3| typed with
 * spaces became |x| - 3 and an empty pair of bars. But a student may also leave
 * the bars with that space on purpose: "|x +3" is |x| + 3, and always was. Only
 * the closing bar tells the two apart. So the space leaves as before, the bars
 * are remembered, and a `|` typed after a finished item puts what followed them
 * inside: |x - 3|. After an operator, or in a bracket opened since, a `|` still
 * opens new bars. Where nobody can mean to leave, in empty bars or after an
 * operator, the space stays in them: | x- 3|. And if one more `|` then follows
 * an item, |x + 2|y|, the bars pair up as |x| + 2|y| after all, so what was
 * taken in is put back. Not after an operator: 3|x + 1| - 2|y| was two pairs.
 *
 * Inside braces MathLive reads every `|` as the bar of {x | x > 3}, so a set
 * could not hold |x+1|. There a `|` that starts an item, or follows a number in
 * it, {2|x|, 1}, opens absolute value bars; after an item with a variable,
 * {x^2 | x > 1}, it is still that bar. Unless a second one follows a variable
 * with no relation between, {x|x|, 2}: then the two were an absolute value.
 *
 * `field` is the MathLive element.
 */
const BARS = /^\\left\s*(?:\||\\vert|\\lvert)/;
const BRACES = /^\\left\s*(?:\\lbrace|\\\{)/;
const BRACKET = /^\\left/;
const UNFINISHED = /(?:^|[,+\-−*/=<>≤≥([]|\\(?:cdot|times|div|leq?|geq?|neq?|pm|in|lbrace|lbrack)|\\\{|\\middle\s*(?:\||\{?\\vert\}?)(?:\\,|\s)*)\s*$/;
const AFTER_WHOLE_BARS = /^\s*(?:[+\-−*/^]|\\(?:cdot|times|div|pm)(?![A-Za-z]))/;
const RELATION_OR_LIST = /[,=<>≤≥]|\\(?:leq?|geq?|neq?|lt|gt)(?![A-Za-z])/;

const latexLeftOf = (field, position = field.position) => String(field.getElementInfo?.(position)?.latex ?? '');
const depthAt = (field, position = field.position) => field.getElementInfo?.(position)?.depth;
const between = (field, from, to) => String(field.getValue(from, to, 'latex') ?? '');

/** The latex of the group the caret is in, or '' at the top. The caret is not moved. */
const groupAround = (field) => {
  const start = field.position;
  field.executeCommand('moveAfterParent');
  const latex = field.position === start ? '' : latexLeftOf(field);
  field.position = start;
  return latex;
};

/** What the innermost group holds before the caret. */
const typedInGroup = (field) => {
  const depth = depthAt(field);
  let start = field.position;
  while (start > 0 && depthAt(field, start - 1) >= depth) start -= 1;
  return between(field, start, field.position);
};

/**
 * A space has just taken the caret out of a group it was in at `before`. If
 * that was a pair of bars, `stay` says it went back in, and `left` is what a
 * later `|` needs. Null when it was anything else.
 */
export const spaceInBars = (field, before) => {
  if (field.position === before) return null;
  const latex = latexLeftOf(field);
  if (!BARS.test(latex)) return null;
  const end = field.position;
  field.position = before;
  if (UNFINISHED.test(typedInGroup(field))) {
    return { stay: true, left: null };
  }
  field.position = end;
  return { stay: false, left: { end, latex } };
};

/**
 * A space took the caret from `before` out of some other group while bars are
 * waiting: (|x - 3 | leaves the bracket. A `|` straight after it goes back.
 */
export const spaceAfterBars = (field, before, left) => (!left || field.position === before
  ? left
  : { ...left, leftFrom: left.leftFrom ?? before, leftAt: field.position });

const startOf = (field, { end }) => {
  let start = end - 1;
  while (start > 0 && depthAt(field, start) !== depthAt(field, end)) start -= 1;
  return start;
};

/** Puts `latex` where the bars at `left` and all after them up to the caret are. */
const rewrite = (field, left, latex) => {
  field.selection = { ranges: [[startOf(field, left), field.position]], direction: 'forward' };
  field.insert(latex, { selectionMode: 'after', format: 'latex' });
};

const RULE_BAR = /\\middle\s*(?:\||\{?\\vert\}?)/;

/** {x|x| : from the first bar, which MathLive took for a rule's, to the caret. */
const closeRuleBar = (field) => {
  const caret = field.position;
  let bar = caret;
  while (bar > 0 && depthAt(field, bar) >= depthAt(field) && !RULE_BAR.test(latexLeftOf(field, bar))) bar -= 1;
  if (depthAt(field, bar) !== depthAt(field) || !RULE_BAR.test(latexLeftOf(field, bar))) return false;
  // MathLive puts a thin space on each side of its bar.
  const inside = between(field, bar, caret).replace(/^\s*\\,/, '');
  if (UNFINISHED.test(inside) || hasNoVariable(inside) || RELATION_OR_LIST.test(inside) || /\\in(?![A-Za-z])/.test(inside)) return false;
  const start = /\\,/.test(latexLeftOf(field, bar - 1)) ? bar - 2 : bar - 1;
  field.selection = { ranges: [[start, caret]], direction: 'forward' };
  field.insert(`\\left|${inside}\\right|`, { selectionMode: 'after', format: 'latex' });
  return true;
};

/** The item of the set being typed: a comma in a bracket, {(x,2) | , starts none. */
const itemOf = (typed) => {
  let depth = 0;
  let start = 0;
  for (let at = 0; at < typed.length; at += 1) {
    if ('([{'.includes(typed[at])) depth += 1;
    else if (')]}'.includes(typed[at])) depth -= 1;
    else if (typed[at] === ',' && depth === 0 && typed[at - 1] !== '\\') start = at + 1;
  }
  return typed.slice(start).split(/\\middle/).pop();
};

const hasNoVariable = (item) => item.trim() !== '' && !/[A-Za-z]/.test(item.replace(/\\[A-Za-z]+/g, ''));

/**
 * A `|` is about to be typed. Null when MathLive must have the key; otherwise
 * this did what it means, and `left` is what the next `|` needs. `left` comes
 * from the last space that left a pair of bars, or from here, or is null.
 */
export const typeBar = (field, left) => {
  const caret = field.position;
  if (left && caret === left.leftAt) field.position = left.leftFrom;
  if (left && field.position >= left.end && latexLeftOf(field, left.end) === left.latex && !UNFINISHED.test(typedInGroup(field) || (field.position === left.end ? 'x' : ''))) {
    // Out of a fraction, power or root typed since, but never out of a bracket.
    while (depthAt(field) > depthAt(field, left.end) && !BRACKET.test(groupAround(field))) field.executeCommand('moveAfterParent');
    const rest = between(field, left.end, field.position);
    if (depthAt(field) === depthAt(field, left.end) && !RELATION_OR_LIST.test(rest)) {
      if (left.was === undefined) {
        const inside = left.latex.replace(BARS, '').replace(/\\right\s*(?:\||\\vert|\\rvert)\s*$/, '');
        rewrite(field, left, `\\left|${inside}${rest}\\right|`);
        return { left: { end: field.position, latex: latexLeftOf(field), was: `${left.latex}${rest}` } };
      }
      // An operator or a power first: |x + 1| - 2|y| is two whole absolute values.
      if (rest && !AFTER_WHOLE_BARS.test(rest)) {
        rewrite(field, left, `${left.was}\\left|${rest}\\right|`);
        return { left: null };
      }
    }
  }
  field.position = caret;
  if (!BRACES.test(groupAround(field))) return null;
  if (closeRuleBar(field)) return { left: null };
  const typed = typedInGroup(field);
  if (!UNFINISHED.test(typed) && !hasNoVariable(itemOf(typed))) return null;
  field.insert('\\left|\\right|', { selectionMode: 'after', format: 'latex' });
  field.position -= 1;
  return { left: null };
};

/** Keys after which the bars a space left are no longer the ones being typed. */
export const forgetsBars = (event) => Boolean(event.ctrlKey || event.metaKey || event.altKey)
  || (event.key.length > 1 && !['Shift', 'CapsLock', 'NumLock', 'Backspace'].includes(event.key));
