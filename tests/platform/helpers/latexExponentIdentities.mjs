/*
 * Identities and non-identities in x, each written twice: as a teacher types ASCII (x^2) and as
 * LaTeX (x^{2}, \frac, \left( \right)), for the "same verdict in both authored forms" test of
 * relationMatchesOriginal (tests/platform/relationLatexExponentIdentity.test.mjs) and the lane's
 * main-versus-fixed probe. Deterministic: the same seed, the same list.
 *
 * Each item: { ascii, latex, identity } — identity is the TRUE answer to "is every real number a
 * solution?", known by construction (left is a factored or nested form of the polynomial on the
 * right; a non-identity shifts the right side by a nonzero constant or changes one coefficient).
 */

const rng = (seed) => {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
};

// A rational coefficient p/q in lowest terms, never 0.
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const fraction = (p, q) => {
  const g = gcd(Math.abs(p), Math.abs(q));
  return { p: p / g, q: q / g };
};
const add = (a, b) => fraction(a.p * b.q + b.p * a.q, a.q * b.q);
const mul = (a, b) => fraction(a.p * b.p, a.q * b.q);
const ZERO = { p: 0, q: 1 };
const ONE = { p: 1, q: 1 };

// Polynomials as coefficient arrays, lowest degree first.
const polyAdd = (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => add(a[i] || ZERO, b[i] || ZERO));
const polyMul = (a, b) => {
  const out = Array.from({ length: a.length + b.length - 1 }, () => ZERO);
  a.forEach((x, i) => b.forEach((y, j) => { out[i + j] = add(out[i + j], mul(x, y)); }));
  return out;
};
const polyScale = (a, k) => a.map((c) => mul(c, k));

const coefficientText = (c, form) => {
  if (c.q === 1) return `${Math.abs(c.p)}`;
  return form === 'latex' ? `\\frac{${Math.abs(c.p)}}{${c.q}}` : `(${Math.abs(c.p)}/${c.q})`;
};
const power = (base, n, form) => (n === 1 ? base : form === 'latex' ? `${base}^{${n}}` : `${base}^${n}`);
const group = (inner, form) => (form === 'latex' ? `\\left(${inner}\\right)` : `(${inner})`);

/** a0 + a1 x + ... written expanded, highest power first. */
const expanded = (poly, form) => {
  const terms = [];
  for (let i = poly.length - 1; i >= 0; i -= 1) {
    const c = poly[i];
    if (!c.p) continue;
    const sign = c.p < 0 ? '-' : '+';
    const unit = Math.abs(c.p) === 1 && c.q === 1 && i > 0;
    const body = `${unit ? '' : coefficientText(c, form)}${i > 0 ? power('x', i, form) : ''}`;
    terms.push(`${sign} ${body}`);
  }
  if (!terms.length) return '0';
  const text = terms.join(' ');
  return text.startsWith('+ ') ? text.slice(2) : `-${text.slice(2)}`;
};
const linearIn = (h, form) => (h.q === 1 ? `x ${h.p < 0 ? '-' : '+'} ${Math.abs(h.p)}` : form === 'latex' ? `x ${h.p < 0 ? '-' : '+'} \\frac{${Math.abs(h.p)}}{${h.q}}` : `x ${h.p < 0 ? '-' : '+'} ${Math.abs(h.p)}/${h.q}`);
const scaled = (k, inner, form) => (k.p === 1 && k.q === 1 ? inner : `${k.p < 0 ? '-' : ''}${coefficientText(k, form)}${form === 'latex' ? '' : '*'}${inner}`);

/** One factored/nested left side and its polynomial. */
const shapes = [
  // k (x + h)^2
  (pick) => { const k = pick(); const h = pick(); const lin = [h, ONE]; return { degree: 2, poly: polyScale(polyMul(lin, lin), k), write: (form) => scaled(k, power(group(linearIn(h, form), form), 2, form), form) }; },
  // k (x + a)(x + b)
  (pick) => { const k = pick(); const a = pick(); const b = pick(); return { degree: 2, poly: polyScale(polyMul([a, ONE], [b, ONE]), k), write: (form) => scaled(k, `${group(linearIn(a, form), form)}${form === 'latex' ? '' : '*'}${group(linearIn(b, form), form)}`, form) }; },
  // k (x + h)^3
  (pick) => { const k = pick(); const h = pick(); const lin = [h, ONE]; return { degree: 3, poly: polyScale(polyMul(polyMul(lin, lin), lin), k), write: (form) => scaled(k, power(group(linearIn(h, form), form), 3, form), form) }; },
  // ((x + h)^2)^2: a nested square, degree 4
  (pick) => { const h = pick(); const lin = [h, ONE]; const sq = polyMul(lin, lin); return { degree: 4, poly: polyMul(sq, sq), write: (form) => power(group(power(group(linearIn(h, form), form), 2, form), form), 2, form) }; },
  // k x^2 + m x^2 (like terms with fractional coefficients) on the left
  (pick) => { const k = pick(); const m = pick(); return { degree: 2, poly: [ZERO, ZERO, add(k, m)], write: (form) => `${expanded([ZERO, ZERO, k], form)} + ${group(expanded([ZERO, ZERO, m], form), form)}` }; },
  // k (x + h) linear, degree 1
  (pick) => { const k = pick(); const h = pick(); return { degree: 1, poly: polyScale([h, ONE], k), write: (form) => scaled(k, group(linearIn(h, form), form), form) }; },
];

export const latexExponentIdentities = ({ seed = 2026, count = 240 } = {}) => {
  const r = rng(seed);
  const pick = () => {
    const q = [1, 1, 2, 3, 4, 5, 6][Math.floor(r() * 7)];
    let p = Math.floor(r() * 13) - 6;
    if (p === 0) p = 1;
    return fraction(p, q);
  };
  const items = [];
  for (let i = 0; i < count; i += 1) {
    const shape = shapes[i % shapes.length](pick);
    const identity = r() < 0.5;
    let right = shape.poly;
    if (!identity) {
      // A nonzero constant shift, or one coefficient changed.
      right = r() < 0.5 ? polyAdd(right, [pick()]) : right.map((c, j) => (j === 1 + Math.floor(r() * shape.degree) - 1 ? add(c, pick()) : c));
      if (right.every((c, j) => (c.p === (shape.poly[j] || ZERO).p && c.q === (shape.poly[j] || ZERO).q))) right = polyAdd(right, [ONE]);
    }
    items.push({
      ascii: `${shape.write('ascii')} = ${expanded(right, 'ascii')}`,
      latex: `${shape.write('latex')} = ${expanded(right, 'latex')}`,
      identity,
      degree: shape.degree,
    });
  }
  return items;
};

