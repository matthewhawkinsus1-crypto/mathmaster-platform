// An expression with a fraction in a sum or a product: `2/x+1`, `(x+1)/x-2`,
// `2/x*(x+1)`.
//
// The two expression graders split a typed quotient at its slash, so `2/x+1`
// was read as 2/(x+1): a wrong answer was right and \frac{2}{x}+1 was wrong.
// This reads such an expression in the usual order of operations.
//
// It is compared only with a key written the same way, term by term. One
// fraction never stands for a sum or a product of fractions, nor the reverse:
// where the key is a single fraction, the sum is often the question itself.
import { normalizeAlgebraicText, parsePolynomial, samePolynomial } from './algebraicForm.mjs';

// The parts of `text` between the top-level characters `isBreak` picks out,
// each with the character before it; null when a bracket closes unopened.
const splitTopLevel = (text, isBreak) => {
  const parts = [{ mark: '', text: '' }];
  let depth = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    if (depth < 0) return null;
    if (depth === 0 && isBreak(char, index)) parts.push({ mark: char, text: '' });
    else parts[parts.length - 1].text += char;
  }
  return parts;
};

const withoutOuterBrackets = (text) => {
  let inner = text;
  while (inner.startsWith('(') && inner.endsWith(')') && splitTopLevel(inner.slice(1, -1), () => false)) inner = inner.slice(1, -1);
  return inner;
};

// The signed terms of a sum. A sign after another operator belongs to a number.
const termsOf = (text) => splitTopLevel(text, (char, index) => (
  (char === '+' || char === '-') && index > 0 && !/[*/^+-]/.test(text[index - 1])));

const ONE = parsePolynomial('1');
const isZero = (poly) => samePolynomial(poly, new Map(), 1e-12);

/*
 * One factor as { numerator, denominator } texts. A stacked fraction arrives in
 * its own brackets, `((2)/(x))`, and may have factors written against it, as in
 * `3((2)/(x))`. Letters written straight after a slash stay under it, as the
 * graders have always read them: 2/xy is 2/(xy).
 */
const factorOf = (text) => {
  const over = splitTopLevel(text, (char) => char === '/');
  if (!over) return null;
  if (over.length > 1) return { numerator: over[0].text, denominator: over.slice(1).map((part) => `(${part.text})`).join('') };

  const whole = [];
  const under = [];
  let start = 0;
  for (let index = 0; index < text.length; index += 1) {
    if (text[index] !== '(') continue;
    let depth = 0;
    let end = index;
    for (; end < text.length; end += 1) {
      if (text[end] === '(') depth += 1;
      else if (text[end] === ')' && (depth -= 1) === 0) break;
    }
    const inner = withoutOuterBrackets(text.slice(index, end + 1));
    const inside = splitTopLevel(inner, (char) => char === '/');
    // Only one plain fraction: (1/x+1) is a sum of its own.
    const plain = inside.length === 2 && termsOf(inner).length === 1 && splitTopLevel(inside[1].text, (char) => char === '*').length === 1;
    if (plain && text[end + 1] !== '^') {
      whole.push(text.slice(start, index), `(${inside[0].text})`);
      under.push(`(${inside[1].text})`);
      start = end + 1;
    }
    index = end;
  }
  whole.push(text.slice(start));
  return { numerator: whole.join('') || '1', denominator: under.join('') || '1' };
};

const negated = (poly) => new Map([...poly].map(([key, value]) => [key, -value]));

// One term as polynomials { numerator, denominator }, or null.
const termOf = (text, negative) => {
  const factors = splitTopLevel(text, (char) => char === '*')?.map((part) => (part.text ? factorOf(part.text) : null));
  if (!factors || factors.some((factor) => !factor)) return null;
  const product = (side) => parsePolynomial(factors.map((factor) => `(${factor[side]})`).join(''));
  const [numerator, denominator] = [product('numerator'), product('denominator')];
  if (!numerator || !denominator || isZero(denominator)) return null;
  return { numerator: negative ? negated(numerator) : numerator, denominator };
};

/**
 * The expression's terms when it has a fraction in a sum or a product, null
 * when it has none, and 'unreadable' when it has one this cannot read.
 */
const compoundTerms = (value) => {
  const normalized = normalizeAlgebraicText(value);
  if (!normalized || normalized.includes('=') || !normalized.includes('/')) return null;
  const text = withoutOuterBrackets(normalized);
  const terms = termsOf(text);
  if (!terms) return null;
  const slashAt = splitTopLevel(text, (char) => char === '/');
  const multiplied = slashAt.slice(1).some((part) => splitTopLevel(part.text, (char) => char === '*').length > 1);
  if (terms.length === 1 && !multiplied) return null;
  const read = terms.map((term) => termOf(term.text.replace(/^[+-]/, ''), (term.mark || term.text[0]) === '-'));
  return read.every(Boolean) ? read : 'unreadable';
};

const addAll = (polys) => polys.reduce((total, poly) => {
  for (const [key, value] of poly) total.set(key, (total.get(key) || 0) + value);
  return total;
}, new Map());

/**
 * Compare two expressions where either has a fraction in a sum or a product.
 * True or false, or undefined when neither does: the caller reads those.
 */
export const sameFractionSum = (left, right, tolerance = 1e-6) => {
  const [one, two] = [compoundTerms(left), compoundTerms(right)];
  if (!one && !two) return undefined;
  const [leftWhole, rightWhole] = [parsePolynomial(left), parsePolynomial(right)];
  if (leftWhole && rightWhole) return samePolynomial(leftWhole, rightWhole, tolerance);
  // One this cannot read is right only as the key writes it.
  if (one === 'unreadable' && two === 'unreadable') return normalizeAlgebraicText(left) === normalizeAlgebraicText(right);
  if (!Array.isArray(one) || !Array.isArray(two)) return false;

  const isWhole = (term) => samePolynomial(term.denominator, ONE, 0);
  const whole = (terms) => addAll(terms.filter(isWhole).map((term) => term.numerator));
  if (!samePolynomial(whole(one), whole(two), tolerance)) return false;
  const [fractions, remaining] = [one, two].map((terms) => terms.filter((term) => !isWhole(term)));
  return fractions.length === remaining.length && fractions.every((term) => {
    const found = remaining.findIndex((other) => (
      samePolynomial(term.numerator, other.numerator, tolerance) && samePolynomial(term.denominator, other.denominator, tolerance)));
    if (found >= 0) remaining.splice(found, 1);
    return found >= 0;
  });
};
