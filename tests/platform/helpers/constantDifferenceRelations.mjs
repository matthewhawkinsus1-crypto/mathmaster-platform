/*
 * Relations whose two sides are polynomials differing by a CONSTANT k (the squares cancel):
 * (x + h)^2 op x^2 + 2hx + c, and a few products. For each, the truth for every real x is "k op 0":
 * true -> "All real numbers" is the answer, false -> "No solution" is. Written in ASCII and in
 * LaTeX. Used by tests/platform/relationConstantDifference.test.mjs and the lane's probes.
 */
const OPS = Object.freeze(['<', '<=', '>', '>=', '=']);
const LATEX_OP = Object.freeze({ '<': '<', '<=': '\\le', '>': '>', '>=': '\\ge', '=': '=' });
const holds = (k, op) => ({ '<': k < 0, '<=': k <= 0, '>': k > 0, '>=': k >= 0, '=': k === 0 })[op];
const signed = (value) => (value < 0 ? `- ${-value}` : `+ ${value}`);
const linear = (h) => `x ${signed(h)}`;
const quadratic = (b, c, square) => `${square} ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x ${signed(c)}`.replace(/\+ 0x |- 0x /, '');

export const constantDifferenceRelations = ({ ops = OPS } = {}) => {
  const items = [];
  for (const h of [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]) {
    for (const delta of [-2, -1, 0, 1, 2]) {
      const c = h * h + delta; // k = (x+h)^2 - (x^2 + 2hx + c) = h^2 - c = -delta
      const k = -delta;
      for (const op of ops) {
        items.push({
          ascii: `(${linear(h)})^2 ${op} ${quadratic(2 * h, c, 'x^2')}`,
          latex: `\\left(${linear(h)}\\right)^{2} ${LATEX_OP[op]} ${quadratic(2 * h, c, 'x^{2}')}`,
          k, op, allReals: holds(k, op),
        });
      }
    }
  }
  // Products whose squares cancel.
  const extra = [
    // Written as a product: x(x+2) with no sign is read as a CALL of x (its own finding, pinned in the test).
    ['x*(x+2) > x^2+2x-1', 'x\\cdot\\left(x+2\\right) > x^{2}+2x-1', 1, '>'],
    ['(x+2)(x-2) < x^2', '\\left(x+2\\right)\\left(x-2\\right) < x^{2}', -4, '<'],
    ['(x+1)^2 > x^2+2x', '\\left(x+1\\right)^{2} > x^{2}+2x', 1, '>'],
    ['(x+1/3)^2 >= x^2 + (2/3)x + 1/9', '\\left(x+\\frac{1}{3}\\right)^{2} \\ge x^{2}+\\frac{2}{3}x+\\frac{1}{9}', 0, '>='],
    ['(x+1/3)^2 > x^2 + (2/3)x + 1/9', '\\left(x+\\frac{1}{3}\\right)^{2} > x^{2}+\\frac{2}{3}x+\\frac{1}{9}', 0, '>'],
    ['(2x-1)(2x+1) <= 4x^2', '\\left(2x-1\\right)\\left(2x+1\\right) \\le 4x^{2}', -1, '<='],
  ];
  for (const [ascii, latex, k, op] of extra) items.push({ ascii, latex, k, op, allReals: holds(k, op) });
  return items;
};
