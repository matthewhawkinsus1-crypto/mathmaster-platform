/*
 * A MODEL FITTED TO A TABLE (Desmos-like calculator, phase 6).
 *
 * On the test-day calculator a student puts data in a table and types
 * y1 ~ mx1 + b: the calculator finds the m and b whose line is closest to the
 * points (least squares) and draws it. The same works for a quadratic,
 * y1 ~ ax1^2 + bx1 + c, an exponential, y1 ~ ab^x1, and any other rule in x1
 * with a few letters to find (A.4C; Algebra II's models).
 *
 * This module is the arithmetic: given a rule as a function f(x, values) of
 * the letters' values, and the table's points, the values that fit best.
 *
 *   - A rule that is a sum of the letters times something in x (a line, any
 *     polynomial) is solved exactly, by the normal equations.
 *   - Any other rule (ab^x) is fitted step by step (Levenberg–Marquardt),
 *     starting from an exponential's own estimate where the rule is one.
 *
 * r² says how close the fit is (1: every point on the curve); r is given for
 * a straight line only. Bounded: at most MAX_LETTERS letters, the points a
 * table can hold, and a fixed number of steps. Pure: no DOM, no parser.
 */
export const MAX_LETTERS = 4;
const STEPS = 200;

const solve = (matrix, vector) => {
  const n = vector.length;
  const a = matrix.map((row, index) => [...row, vector[index]]);
  for (let col = 0; col < n; col += 1) {
    let pivot = col;
    for (let row = col + 1; row < n; row += 1) if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row;
    if (Math.abs(a[pivot][col]) < 1e-12) return null;
    [a[col], a[pivot]] = [a[pivot], a[col]];
    for (let row = 0; row < n; row += 1) {
      if (row === col) continue;
      const factor = a[row][col] / a[col][col];
      for (let k = col; k <= n; k += 1) a[row][k] -= factor * a[col][k];
    }
  }
  return a.map((row, index) => row[n] / row[index]);
};

const sumSquares = (values) => values.reduce((sum, value) => sum + value * value, 0);
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

/*
 * Least squares for a rule that is a sum of the letters times something in x: the numbers that bring
 * Σ values[j]·columns[j] closest to target. Worked out by making the columns perpendicular one at a time (each
 * scaled to length 1 first, and straightened twice), not from the normal equations: those square how nearly alike
 * the columns are, and with years for x (2000, 2001, …) the columns x², x and 1 are so alike that the squares run
 * out of digits. null where the points do not pin the letters down.
 */
const leastSquares = (columns, target) => {
  const count = columns.length;
  const scale = columns.map((column) => Math.sqrt(sumSquares(column)));
  if (!scale.every((length) => length > 0 && Number.isFinite(length))) return null;
  const q = [];
  const r = columns.map(() => columns.map(() => 0));
  for (let j = 0; j < count; j += 1) {
    let v = columns[j].map((value) => value / scale[j]);
    for (let pass = 0; pass < 2; pass += 1) {
      for (let k = 0; k < j; k += 1) {
        const along = dot(q[k], v);
        r[k][j] += along;
        v = v.map((value, i) => value - along * q[k][i]);
      }
    }
    const length = Math.sqrt(sumSquares(v));
    if (!(length > 1e-10)) return null;
    r[j][j] = length;
    q.push(v.map((value) => value / length));
  }
  let rest = [...target];
  const along = q.map((column) => {
    const part = dot(column, rest);
    rest = rest.map((value, i) => value - part * column[i]);
    return part;
  });
  const found = columns.map(() => 0);
  for (let j = count - 1; j >= 0; j -= 1) {
    let value = along[j];
    for (let k = j + 1; k < count; k += 1) value -= r[j][k] * found[k];
    found[j] = value / r[j][j];
  }
  const values = found.map((value, j) => value / scale[j]);
  return values.every(Number.isFinite) ? values : null;
};

/**
 * @param f       (x, values[]) => number: the rule, with the letters' values in `names` order
 * @param names   the letters to find, e.g. ['m', 'b']
 * @param points  [{ x, y }] from the table
 * @returns {{ values: number[], r2: number|null, r: number|null }} or { error: string }
 */
export const fitModel = (f, names, points) => {
  const count = names.length;
  const data = (Array.isArray(points) ? points : []).filter((point) => Number.isFinite(point?.x) && Number.isFinite(point?.y));
  if (count < 1) return { error: 'Use a letter to find, like y1 ~ mx1 + b.' };
  if (count > MAX_LETTERS) return { error: `Use at most ${MAX_LETTERS} letters to find.` };
  if (data.length < Math.max(2, count)) return { error: `The table needs at least ${Math.max(2, count)} points for this.` };
  const xs = data.map((point) => point.x);
  const ys = data.map((point) => point.y);
  const at = (values) => xs.map((x) => f(x, values));
  const finiteAll = (list) => list.every(Number.isFinite);
  const residuals = (values) => at(values).map((value, index) => value - ys[index]);

  let values = null;
  // Is the rule a sum of the letters times something in x? Then it is solved exactly.
  const zero = names.map(() => 0);
  const base = at(zero);
  const columns = names.map((unused, j) => at(zero.map((value, index) => (index === j ? 1 : 0))));
  const probe = names.map((unused, j) => 1.7 - 1.1 * j);
  const probed = at(probe);
  const linear = finiteAll(base) && columns.every(finiteAll) && finiteAll(probed) && probed.every((value, i) => {
    const expected = base[i] + columns.reduce((sum, column, j) => sum + probe[j] * (column[i] - base[i]), 0);
    return Math.abs(value - expected) <= 1e-8 * Math.max(1, Math.abs(value), Math.abs(expected));
  });
  if (linear) {
    const basis = columns.map((column) => column.map((value, i) => value - base[i]));
    const target = ys.map((y, i) => y - base[i]);
    values = leastSquares(basis, target);
    if (!values) return { error: 'These points do not pin the letters down. Add points with different x values.' };
  } else {
    // An exponential's own start: a line through (x, ln y) gives a and b of a·b^x.
    let start = names.map(() => 1);
    if (count === 2 && ys.every((y) => y > 0)) {
      const n = xs.length;
      const mx = xs.reduce((sum, x) => sum + x, 0) / n;
      const ml = ys.reduce((sum, y) => sum + Math.log(y), 0) / n;
      const sxx = xs.reduce((sum, x) => sum + (x - mx) ** 2, 0);
      if (sxx > 0) {
        const slope = xs.reduce((sum, x, i) => sum + (x - mx) * (Math.log(ys[i]) - ml), 0) / sxx;
        const guesses = [[Math.exp(ml - slope * mx), Math.exp(slope)], [Math.exp(slope), Math.exp(ml - slope * mx)], [Math.exp(ml - slope * mx), slope]];
        const best = guesses.filter((guess) => finiteAll(at(guess))).sort((a, b) => sumSquares(residuals(a)) - sumSquares(residuals(b)))[0];
        if (best && sumSquares(residuals(best)) < sumSquares(residuals(start).map((value) => (Number.isFinite(value) ? value : 1e150)))) start = best;
      }
    }
    if (!finiteAll(at(start))) return { error: 'This rule has no value at some of the table\'s x values.' };
    values = start;
    let error = sumSquares(residuals(values));
    let damping = 1e-3;
    for (let step = 0; step < STEPS; step += 1) {
      const here = residuals(values);
      const jacobian = names.map((unused, j) => {
        const h = 1e-6 * Math.max(1, Math.abs(values[j]));
        const moved = residuals(values.map((value, index) => (index === j ? value + h : value)));
        return moved.map((value, i) => (value - here[i]) / h);
      });
      if (!jacobian.every(finiteAll)) break;
      const normal = jacobian.map((a, r) => jacobian.map((b, c) => a.reduce((sum, value, i) => sum + value * b[i], 0) * (r === c ? 1 + damping : 1)));
      const right = jacobian.map((a) => -a.reduce((sum, value, i) => sum + value * here[i], 0));
      const delta = solve(normal, right);
      if (!delta) break;
      const next = values.map((value, index) => value + delta[index]);
      const nextError = finiteAll(at(next)) ? sumSquares(residuals(next)) : Infinity;
      if (nextError < error) {
        const gain = error - nextError;
        values = next;
        error = nextError;
        damping = Math.max(1e-9, damping / 3);
        if (gain <= 1e-14 * Math.max(1, error)) break;
      } else {
        damping *= 4;
        if (damping > 1e12) break;
      }
    }
  }

  const fitted = at(values);
  if (!finiteAll(fitted) || !values.every(Number.isFinite)) return { error: 'The calculator could not fit this rule to the table.' };
  const mean = ys.reduce((sum, y) => sum + y, 0) / ys.length;
  const total = sumSquares(ys.map((y) => y - mean));
  const left = sumSquares(fitted.map((value, i) => value - ys[i]));
  const r2 = total > 0 ? Math.max(0, 1 - left / total) : (left < 1e-18 ? 1 : null);
  // r only for a straight line with a slope AND a starting value to find (y1 ~ mx1 + b): the data's correlation,
  // worked out from the points (Pearson's r). For such a fit r² above is exactly r·r. A line through the origin
  // (y1 ~ mx1) has an r² of its own that is not the correlation squared, so it is given no r (as on the test-day
  // calculator), rather than a ±√r² that is not the data's r.
  let r = null;
  if (linear && r2 !== null) {
    const [a, b, c] = [f(0, values), f(1, values), f(2, values)];
    const straight = [a, b, c].every(Number.isFinite) && Math.abs(c - 2 * b + a) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b), Math.abs(c));
    const mx = xs.reduce((sum, x) => sum + x, 0) / xs.length;
    const sxx = sumSquares(xs.map((x) => x - mx));
    const sxy = xs.reduce((sum, x, i) => sum + (x - mx) * (ys[i] - mean), 0);
    if (straight && sxx > 0 && total > 0) {
      const pearson = Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * total)));
      // The fit has a free starting value when its r² is the correlation squared.
      if (Math.abs(pearson * pearson - r2) <= 1e-9) r = pearson;
    }
    // (Every y the same: no correlation to give, so no r.)
  }
  const tidy = (value) => (Math.abs(value) < 1e-12 ? 0 : Number(value.toPrecision(10)));
  return { values: values.map(tidy), r2: r2 === null ? null : tidy(r2), r: r === null ? null : tidy(r) };
};
