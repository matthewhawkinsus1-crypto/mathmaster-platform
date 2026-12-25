/*
 * ANSWER BOXES THAT STATE THEIR OWN PROBLEM, WORKED OUT A SECOND WAY (slice A5, part 8, of
 * docs/plans/2026-12-22-built-in-ai-design.md; used by lessonAnswerCheck.mjs). "√63 =", "(2 + √3)(4 − √3) =", "x² + 4x − 5 =".
 *
 *   readMath        one expression, as something that can be worked out; null for anything else.
 *   judge           is the answer the same as the expression? 'same', 'different', or why this cannot say.
 *   unfinished      why an answer that is equal is not the finished one ("√8", "6/4", "2(x² − 4)" when asked to factor); or null.
 *   wrongEquality   the first "… = …" in a line of work that is not so.
 *
 * The reader is its own. It shares no code with the marking, and it is strict: two readings of the same text, such as 1/2x or
 * √xy, give null. Two expressions are compared by working both out at the same sixteen sets of numbers. Pure.
 */

const RAISED = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
const RAISED_RUN = /[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g;
const lowered = (run) => [...run].map((one) => RAISED[one]).join('');

/** One spelling for what a teacher types and for LaTeX: ^{…}, √[n]{…}, and a fraction as ({…}/{…}). */
const oneSpelling = (source) => String(source ?? '').replace(/\$/g, '')
  .replace(/[−–]/g, '-').replace(/\\left|\\right|\\[,;! ]/g, '')
  .replace(/\\[dt]?frac(?![a-z])/g, '\\frac').replace(/\\cdot(?![a-z])|\\times(?![a-z])|[·×]/g, '*').replace(/÷|\\div(?![a-z])/g, '/')
  // y⁵√y is y⁵ times a square root, or y times a fifth root.
  .replace(/([A-Za-z\d)\]}|])(?=[⁰¹²³⁴⁵⁶⁷⁸⁹]+√)/g, '$1?').replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)√/g, (_, index) => `√[${lowered(index)}]`).replace(/∛/g, '√[3]').replace(/∜/g, '√[4]').replace(/\\sqrt|\bsqrt(?=\()/g, '√').replace(/\broot\((\d+)\)(?=\()/g, '√[$1]').replace(/(\d)root\((\d+)\)(?=\()/g, '$1√[$2]').replace(/\bcbrt(?=\()/g, '√[3]').replace(/(\d)cbrt(?=\()/g, '$1√[3]').replace(/(\d)sqrt(?=\()/g, '$1√')
  .replace(RAISED_RUN, (run) => `^{${lowered(run)}}`)
  .trim();

const NOT_READ = Symbol('not read');
const stop = () => { throw NOT_READ; };

const digit = (value) => ({ kind: 'number', value: Number(value), text: String(value) });
/* A node: { kind: 'number' | 'letter' | 'sum' | 'product' | 'quotient' | 'power' | 'root' | 'minus' | 'size', … } */
const parse = (source) => {
  const words = oneSpelling(source);
  let at = 0;
  let insideBars = 0;
  const space = () => { while (words[at] === ' ') at += 1; };
  const next = () => { space(); return words[at]; };
  const take = (one) => { if (next() !== one) stop(); at += 1; };
  const between = (open, close) => { take(open); const bars = insideBars; insideBars = 0; const inner = sum(); insideBars = bars; take(close); return inner.kind === 'minus' ? { ...inner, held: true } : inner; };
  const wholeNumber = () => { space(); const [run] = /^\d+/.exec(words.slice(at)) || []; if (!run) stop(); at += run.length; return Number(run); };

  const root = () => {
    take('√');
    let index = 2;
    if (next() === '[') { take('['); index = wholeNumber(); take(']'); }
    if (index < 2 || index > 12) stop();
    if (next() === '(') return { kind: 'root', index, of: between('(', ')') };
    if (next() === '{') return { kind: 'root', index, of: between('{', '}') };
    // √63 and √x. √xy, √63x and √x² each have two readings.
    const of = /\d/.test(next()) ? number() : letter();
    if (/[A-Za-z^\d.]/.test(words[at] ?? '')) stop();
    return { kind: 'root', index, of };
  };
  const number = () => {
    space();
    const [run] = /^(?:\d{1,3}(?:,\d{3})+(?!\d)|\d+)(?:\.\d+)?|^\.\d+/.exec(words.slice(at)) || [];
    if (!run) stop();
    at += run.length;
    const text = run.replace(/,/g, '');
    if (text.length > 40) stop();
    return { kind: 'number', value: Number(text), text: text.startsWith('.') ? `0${text}` : text };
  };
  const letter = () => {
    const name = next();
    // Two letters side by side are a product; i and e are numbers of their own, and a letter with a mark under it is a name.
    if (!/[A-Za-z]/.test(name ?? '') || /[ie]/.test(name)) stop();
    // Four letters together, a capital and a small letter, a short word or the name of a function: not letters to multiply.
    const [run] = /^[A-Za-z]+/.exec(words.slice(at));
    if (run.length > 3 || /^[A-Z][a-z]/.test(run) || /^(?:so|or|of|to|as|at|on|no|do|we|and|not|has|was|log|ln|sin|cos|tan|abs|exp|mod|min|max|gcf|lcm)$/i.test(run)) stop();
    at += 1;
    if (/[_₀-₉ₙ′']/.test(words[at] ?? '')) stop();
    // f(2) is not f times 2, and neither is a(5) when a names a rule. x(x + 3) is a product.
    if (words[at] === '(' && (!/[abcmnwxyz]/.test(name) || /^\(\s*-?(?:[\d.]+|[a-z])\s*\)/.test(words.slice(at)))) stop();
    return { kind: 'letter', name };
  };
  const base = () => {
    const one = next();
    if (one === undefined) stop();
    if (one === '(') return between('(', ')');
    if (one === '[') return between('[', ']');
    if (one === '√') return root();
    if (one === '|') {
      at += 1; insideBars += 1; const of = sum(); insideBars -= 1; take('|');
      return { kind: 'size', of };
    }
    if (words.startsWith('\\frac', at)) {
      at += 5;
      const part = () => (next() === '{' ? between('{', '}') : /\d/.test(next()) ? digit(words[at++]) : letter());
      return { kind: 'quotient', of: part(), by: part(), whole: true };
    }
    return /[\d.]/.test(one) ? number() : letter();
  };
  const power = () => {
    const of = base();
    if (next() !== '^') return of;
    take('^');
    let to;
    if (next() === '{') to = between('{', '}');
    else if (next() === '(') to = between('(', ')');
    else {
      const sign = next() === '-' ? (take('-'), -1) : 1;
      to = /\d/.test(next() ?? '') ? ((power) => (sign === 1 ? digit(power) : { kind: 'minus', of: digit(power) }))(wholeNumber()) : sign === 1 ? letter() : stop();
      // x^1/2 is meant as x^(1/2) as often as not. y⁴/x is one thing.
      if (/^\s*\/\s*\d/.test(words.slice(at))) stop();
    }
    if (next() === '^') stop();
    return { kind: 'power', of, to };
  };
  const startsBase = () => { const one = next(); return one !== undefined && (/[\d.A-Za-z([√]/.test(one) || words.startsWith('\\frac', at) || (one === '|' && !insideBars)); };
  const product = () => {
    let factors = [power()];
    let divided = false;
    const node = () => (factors.length === 1 ? factors[0] : { kind: 'product', of: factors });
    for (;;) {
      if (next() === '*') { take('*'); if (divided) stop(); factors.push(next() === '-' ? stop() : power()); continue; }
      if (next() === '/') {
        take('/');
        if (divided || next() === '-') stop();
        factors = [{ kind: 'quotient', of: node(), by: power() }];
        divided = true;
        continue;
      }
      if (startsBase()) {
        // 1/2x, (x + 1)/2(x − 1) and 3\frac{1}{2} have two readings. 2 3 has none.
        if (divided || /[\d.]/.test(next()) || (words.startsWith('\\frac', at) && factors.at(-1).kind === 'number')) stop();
        factors.push(power());
        continue;
      }
      return node();
    }
  };
  function sum() {
    const sign = () => { const minus = next() === '-'; at += 1; return minus; };
    const signed = (minus) => { const of = product(); return minus ? { kind: 'minus', of } : of; };
    const terms = [signed(/[-+]/.test(next() ?? '') && sign())];
    while (/[-+]/.test(next() ?? '')) terms.push(signed(sign()));
    return terms.length === 1 ? terms[0] : { kind: 'sum', of: terms };
  }
  const tree = sum();
  if (next() !== undefined) stop();
  // (−8)^(2/6) is ∛(−8) to one reader and the sixth root of 64 to another.
  for (const node of everyNode(tree)) {
    if (node.kind !== 'power' || node.to.kind !== 'quotient' || !isWhole(node.to.of) || !isWhole(node.to.by) || greatest(node.to.of.value, node.to.by.value) === 1) continue;
    if (lettersIn(node.of).length || !(workOut(node.of, {}) >= 0)) stop();
  }
  return tree;
};

const WORK_OUT = {
  number: ({ value }) => value,
  letter: ({ name }, values) => values[name],
  minus: ({ of }, values) => -workOut(of, values),
  size: ({ of }, values) => Math.abs(workOut(of, values)),
  sum: ({ of }, values) => of.reduce((total, one) => total + workOut(one, values), 0),
  product: ({ of }, values) => of.reduce((total, one) => total * workOut(one, values), 1),
  quotient: ({ of, by }, values) => { const below = workOut(by, values); return Math.abs(below) < 1e-12 ? NaN : workOut(of, values) / below; },
  root: ({ of, index }, values) => realRoot(workOut(of, values), index),
  power: ({ of, to }, values) => {
    const inside = workOut(of, values);
    const raised = workOut(to, values);
    if (Number.isInteger(raised)) return inside === 0 && raised <= 0 ? NaN : inside ** raised;
    // (−8)^(1/3) is −2, and (−4)^(1/2) is not a real number.
    for (let below = 2; below <= 12; below += 1) {
      const above = Math.round(raised * below);
      if (Math.abs(raised - above / below) < 1e-12) return above < 0 && inside === 0 ? NaN : realRoot(inside, below) ** above;
    }
    return inside > 0 ? inside ** raised : NaN;
  },
};
const realRoot = (value, index) => {
  if (value < 0 && index % 2 === 0) return Math.abs(value) < 1e-12 ? 0 : NaN;
  return Math.sign(value) * Math.abs(value) ** (1 / index);
};
function workOut(node, values) { return WORK_OUT[node.kind](node, values); }

const partsOf = (node) => [node.of, node.by, node.to].flat().filter((one) => one && typeof one === 'object');
export const everyNode = (node) => [node, ...partsOf(node).flatMap(everyNode)];
export const lettersIn = (node) => [...new Set(everyNode(node).filter(({ kind }) => kind === 'letter').map(({ name }) => name))].sort();

/** One expression: { tree, letters, at(values) }. null when any part of it could mean something else. */
export const readMath = (source) => {
  try {
    const tree = parse(source);
    return { tree, letters: lettersIn(tree), at: (values) => workOut(tree, values) };
  } catch (error) {
    if (error === NOT_READ) return null;
    throw error;
  }
};

/** The expression as a student would type it: "3(√(12))", "x^(-2)·x^(5)". */
const TYPE = {
  number: ({ text }) => text,
  letter: ({ name }) => name,
  minus: ({ of }) => `-${typed(of)}`,
  size: ({ of }) => `|${typedTree(of)}|`,
  sum: ({ of }) => of.map((one, index) => (index && one.kind !== 'minus' ? '+' : '') + (one.kind === 'minus' ? `-${typed(one.of)}` : typed(one))).join(''),
  product: ({ of }) => of.map(typed).join('*'),
  quotient: ({ of, by }) => `${typed(of)}/${typed(by)}`,
  root: ({ of, index }) => `${index === 2 ? 'sqrt' : index === 3 ? 'cbrt' : `root(${index})`}(${typedTree(of)})`,
  power: ({ of, to }) => `${typed(of)}^${typed(to)}`,
};
const typedTree = (node) => TYPE[node.kind](node);
const typed = (node) => (['number', 'letter', 'root', 'size'].includes(node.kind) ? typedTree(node) : `(${typedTree(node)})`);
export const asTyped = ({ tree }) => typedTree(tree);

/* ------------------------------------------------- the same, or not */

/*
 * Whole numbers and fractions are compared exactly, as { n, d }: 3^20 is 3486784401 and nothing near it. Only a number with a real
 * root left in it is compared as a decimal, and then what is too near to call is not called.
 */
export const fraction = (n, d = 1n) => {
  if (d === 0n) return NO_VALUE;
  const shared = greatestWhole(n, d) * (d < 0n ? -1n : 1n);
  return { n: n / shared, d: d / shared };
};
const greatestWhole = (one, other) => { let [a, b] = [one < 0n ? -one : one, other < 0n ? -other : other]; while (b) [a, b] = [b, a % b]; return a || 1n; };
const NO_VALUE = Symbol('no value');
const TOO_LONG = 4000;
export const fromText = (words) => { const [whole, part = ''] = words.split('.'); return fraction(BigInt(whole + part), 10n ** BigInt(part.length)); };
/** The whole root of a whole number, or null. */
const wholeRoot = (value, index) => {
  if (value < 0n) return index % 2 ? ((root) => root === null ? null : -root)(wholeRoot(-value, index)) : null;
  let [low, high] = [0n, 1n << BigInt(Math.ceil(value.toString(2).length / index) + 1)];
  while (low < high) { const middle = (low + high + 1n) / 2n; if (middle ** BigInt(index) <= value) low = middle; else high = middle - 1n; }
  return low ** BigInt(index) === value ? low : null;
};
const exactRoot = ({ n, d }, index) => {
  if (n < 0n && index % 2 === 0) return NO_VALUE;
  const [top, bottom] = [wholeRoot(n, index), wholeRoot(d, index)];
  return top === null || bottom === null ? null : fraction(top, bottom);
};
/** { n, d }, NO_VALUE, or null when a root does not come out or the number is too long to write. */
const exactly = (node, values) => {
  if (node.kind === 'number') return fromText(node.text);
  if (node.kind === 'letter') return values[node.name];
  const parts = partsOf(node).map((one) => exactly(one, values));
  if (parts.includes(NO_VALUE)) return NO_VALUE;
  if (parts.includes(null)) return null;
  const [first, second] = parts;
  if (node.kind === 'minus') return fraction(-first.n, first.d);
  if (node.kind === 'size') return fraction(first.n < 0n ? -first.n : first.n, first.d);
  if (node.kind === 'sum') return parts.reduce((total, one) => fraction(total.n * one.d + one.n * total.d, total.d * one.d));
  if (node.kind === 'product') return parts.reduce((total, one) => fraction(total.n * one.n, total.d * one.d));
  if (node.kind === 'quotient') return fraction(first.n * second.d, first.d * second.n);
  if (node.kind === 'root') return exactRoot(first, node.index);
  if (first.n === 0n && second.n <= 0n) return NO_VALUE;
  if (second.d > 12n) return null;
  const base = exactRoot(first, Number(second.d));
  if (!base || base === NO_VALUE) return base;
  const [times, size] = [second.n < 0n ? -second.n : second.n, String(first.n).length + String(first.d).length];
  if (times * BigInt(size) > BigInt(TOO_LONG)) return null;
  const [top, bottom] = [base.n ** times, base.d ** times];
  return second.n < 0n ? fraction(bottom, top) : fraction(top, bottom);
};

/** The largest number met on the way to a value: 10^9 + 1 − 10^9 is 1, and a decimal of it is good to about 10^9 · 10^−16. */
const reach = (node, values) => {
  const value = Math.abs(workOut(node, values));
  const [first, second] = partsOf(node).map((one) => reach(one, values));
  if (node.kind === 'sum') return partsOf(node).reduce((total, one) => total + reach(one, values), 0);
  if (node.kind === 'product') return partsOf(node).reduce((total, one) => total * Math.max(reach(one, values), 1e-300), 1);
  if (node.kind === 'quotient') { const below = Math.abs(workOut(node.by, values)); return (first / below) * (second / below); }
  return Math.max(value, node.kind === 'minus' || node.kind === 'size' ? first : 0);
};
/** A number beside a root that is very large or very small cannot be told apart as a decimal. */
const tooWide = ({ tree }) => everyNode(tree).some((node) => {
  if (lettersIn(node).length) return false;
  const size = Math.abs(workOut(node, {}));
  // √2 · √2 − 2 comes out as 4 · 10^−16. That is nothing, not a small number.
  return size > 1e-12 * reach(node, {}) && !(size >= 1e-4 && size <= 1e7);
});
/** Are the two the same at these numbers? true, false, null for cannot say, or NO_VALUE when the expression has none there. */
const sameAt = (one, other, values) => {
  const [left, right] = [exactly(one.tree, values), exactly(other.tree, values)];
  if (left === NO_VALUE) return NO_VALUE;
  if (right === NO_VALUE) return false;
  if (left && right) return left.n === right.n && left.d === right.d;
  const decimals = Object.fromEntries(Object.entries(values).map(([name, { n, d }]) => [name, Number(n) / Number(d)]));
  const [near, far] = [workOut(one.tree, decimals), workOut(other.tree, decimals)];
  if (!Number.isFinite(near)) return NO_VALUE;
  if (!Number.isFinite(far)) return Number.isNaN(far) ? false : null;
  const [gap, size] = [Math.abs(near - far), Math.max(reach(one.tree, decimals), reach(other.tree, decimals))];
  // √2 is not 1.41421356237309504880, however far that goes on.
  const written = [one, other].some(({ tree }) => everyNode(tree).some(({ text }) => text?.includes('.')));
  if (written || tooWide(one) || tooWide(other)) return gap > 1e-6 * size ? false : null;
  return gap <= 1e-12 * size ? true : gap > 1e-9 * size ? false : null;
};

/**
 * A hundred and twenty sets of numbers with nothing special about them: 40 all above zero, then every mix of signs. Some are about 1,
 * some as large as the numbers in the two expressions and some far past them, and some as far below 1: √((x + 400)²) is x + 400 until
 * x is below −400, and √((100x − 1)²) is 100x − 1 until x is below 1/100.
 */
const setsFor = (expressions, letters, positive) => {
  const sizes = expressions.flatMap(({ tree }) => everyNode(tree)).filter(({ kind, value }) => kind === 'number' && value).map(({ value }) => value);
  const largest = Math.max(1, ...sizes);
  const farthest = (1 + largest ** 2) / Math.min(1, ...sizes);
  // The rows below zero mix the signs of four letters. A fifth would always have the sign of the first: √(a²f²) would pass as af.
  if (letters.length > 4) return null;
  // Too far apart to say that every size has been tried.
  if (farthest > 1e12) return null;
  const [large, far] = [largest, farthest].map((one) => BigInt(Math.ceil(one)));
  const tiers = [[1n, 1n], [large, 1n], [far, 1n], [1n, large], [1n, far]];
  return Array.from({ length: 120 }, (_, row) => {
    const above = row < 40;
    return { above, values: Object.fromEntries(letters.map((name, place) => {
      const size = 0.35 + (((row + 1) * 0.6180339887 + (place + 1) * 0.7548776662 + row * place * 0.1732050808) % 1) * 2.4;
      const below = !above && !positive.includes(name) && ((row - 40) >> (place % 4)) % 2 === 1;
      const [times, by] = tiers[above ? row % 5 : Math.floor((row - 40) / 16)];
      const n = BigInt(Math.round(size * 97)) * times;
      return [name, fraction(below ? -n : n, 97n * by)];
    })) };
  });
};

/**
 * 'same'       equal wherever the expression has a value.
 * 'aboveZero'  equal when every letter is above zero, and not always otherwise: √(x²) and x. Letters in `positive` are never tried below zero.
 * 'close'      two numbers within one in a hundred: a rounded answer, perhaps on purpose.
 * 'different'  not equal.
 * null         too few places to compare them, too near to call, or not the same letters: "x − 4 =" may ask for its value when x is known.
 */
export const judge = (expression, answer, positive = []) => {
  const letters = [...new Set([...expression.letters, ...answer.letters])].sort();
  if (!letters.length) {
    const equal = sameAt(expression, answer, {});
    if (equal === true) return 'same';
    const [left, right] = [expression.at({}), answer.at({})];
    if (equal !== false || !Number.isFinite(right)) return null;
    return Math.abs(left - right) <= 0.01 * Math.abs(left) ? 'close' : 'different';
  }
  const sets = setsFor([expression, answer], letters, positive);
  if (!sets) return null;
  const tried = sets.map(({ above, values }) => ({ above, equal: sameAt(expression, answer, values) })).filter(({ equal }) => equal !== NO_VALUE);
  const above = tried.filter((one) => one.above);
  // √(−x²) has no value anywhere it is tried, so nothing was compared.
  if (above.length < 4) return null;
  if (above.some(({ equal }) => equal === false)) return expression.letters.join() === answer.letters.join() ? 'different' : null;
  if (above.some(({ equal }) => equal === null)) return null;
  if (!tried.every(({ equal }) => equal)) return 'aboveZero';
  return mayChangeSign(expression.tree, answer.tree) ? null : 'same';
};
/**
 * √((x − 100)²(x − 101)²) is (x − 100)(x − 101) except from 100 to 101, and no list of numbers is sure to have one there. So when a
 * sum with a letter in it is under an even root or between bars, a sum in the answer must be between bars too, or be raised to an even power.
 */
const mayChangeSign = (from, to) => {
  const isOpenSum = (node) => node.kind === 'sum' && lettersIn(node).length > 0;
  const guards = (node) => node.kind === 'size' || (node.kind === 'root' && node.index % 2 === 0) || (node.kind === 'power' && !isWhole(bare(node.to)));
  const openSums = (node) => (guards(node) || (node.kind === 'power' && isWhole(node.to) && node.to.value % 2 === 0) ? [] : [...(isOpenSum(node) ? [node] : []), ...partsOf(node).flatMap(openSums)]);
  const squared = everyNode(from).some((node) => guards(node) && everyNode(node).some(isOpenSum));
  return squared && openSums(to).length > 0;
};

/* ------------------------------------------------- finished, or not */

const greatest = (one, other) => (other ? greatest(other, one % other) : Math.abs(one));
const isWhole = (node) => node.kind === 'number' && Number.isInteger(node.value);
/** A number and nothing else, worked out or not: 3, 1/2, −4, 2 · 3. */
const isPlainNumber = (node) => node.kind === 'number' || (['minus', 'quotient', 'product', 'sum'].includes(node.kind) && partsOf(node).every(isPlainNumber));
const bare = (node) => (node.kind === 'minus' ? bare(node.of) : node);
const factorsOf = (node) => (node.kind === 'product' ? node.of.flatMap(factorsOf) : [node]);
const termsOf = (node) => (node.kind === 'sum' ? node.of.flatMap(termsOf) : node.kind === 'minus' && node.of.kind === 'sum' ? termsOf(node.of) : [node]);

/** A polynomial as { "x:2,y:1": 6 }. null for anything with a root, a quotient or a power that is not a whole number. */
const polynomial = (node) => {
  const times = (one, other) => {
    const total = {};
    for (const [a, m] of Object.entries(one)) for (const [b, n] of Object.entries(other)) {
      const powers = {};
      for (const part of [...a.split(','), ...b.split(',')].filter(Boolean)) { const [name, power] = part.split(':'); powers[name] = (powers[name] || 0) + Number(power); }
      const key = Object.keys(powers).sort().map((name) => `${name}:${powers[name]}`).join(',');
      total[key] = (total[key] || 0) + m * n;
    }
    return total;
  };
  const read = {
    number: ({ value }) => ({ '': value }),
    letter: ({ name }) => ({ [`${name}:1`]: 1 }),
    minus: ({ of }) => times({ '': -1 }, polynomial(of) || stop()),
    sum: ({ of }) => of.reduce((total, one) => { for (const [key, value] of Object.entries(polynomial(one) || stop())) total[key] = (total[key] || 0) + value; return total; }, {}),
    product: ({ of }) => of.reduce((total, one) => times(total, polynomial(one) || stop()), { '': 1 }),
    power: ({ of, to }) => (isWhole(to) && to.value >= 0 && to.value <= 12 ? Array.from({ length: to.value }).reduce((total) => times(total, polynomial(of) || stop()), { '': 1 }) : stop()),
  }[node.kind];
  try {
    if (!read) return null;
    return Object.fromEntries(Object.entries(read(node)).filter(([, value]) => value !== 0));
  } catch (error) { if (error === NOT_READ) return null; throw error; }
};
const degreeOf = (key) => key.split(',').filter(Boolean).reduce((total, part) => total + Number(part.split(':')[1]), 0);
const divisorsOf = (value) => Array.from({ length: Math.min(Math.abs(value), 10000) }, (_, index) => index + 1).filter((one) => value % one === 0);

/** Can this factor be factored again, over the whole numbers? true, false, or null when this cannot tell. */
const factorsAgain = (node) => {
  const read = polynomial(node);
  if (!read) return null;
  const keys = Object.keys(read);
  if (keys.length < 2) return false; // One term: 3x², or 7.
  const values = Object.values(read);
  if (!values.every(Number.isInteger)) return null;
  if (values.reduce(greatest) > 1) return true;
  const names = [...new Set(keys.flatMap((key) => key.split(',').filter(Boolean).map((part) => part.split(':')[0])))];
  if (names.some((name) => keys.every((key) => key.includes(`${name}:`)))) return true;
  const degree = Math.max(...keys.map(degreeOf));
  // r + 4s²: r stands once, by itself times a number, so nothing comes apart.
  if (names.some((name) => keys.filter((key) => key.includes(`${name}:`)).join() === `${name}:1`)) return false;
  // 4c² + 2cg + g² comes apart exactly when 4c² + 2c + 1 does.
  const alike = names.length === 2 && keys.every((key) => degreeOf(key) === degree);
  if ((names.length > 1 && !alike) || degree > 3) return null;
  if (alike) return factorsAgain({ kind: 'sum', of: keys.map((key) => ({ kind: 'product', of: [read[key] < 0 ? { kind: 'minus', of: digit(-read[key]) } : digit(read[key]), { kind: 'power', of: { kind: 'letter', name: names[0] }, to: digit(Number(new RegExp(`(?:^|,)${names[0]}:(\\d+)`).exec(key)?.[1] || 0)) }] })) });
  const at = (value) => keys.reduce((total, key) => total + read[key] * value ** degreeOf(key), 0);
  const [last, first] = [read[''], read[`${names[0]}:${degree}`]];
  if (Math.abs(last) > 10000 || Math.abs(first) > 10000) return null;
  return divisorsOf(last).some((above) => divisorsOf(first).some((below) => [1, -1].some((sign) => Math.abs(at((sign * above) / below)) < 1e-7 * Math.max(1, Math.abs(last)))));
};

/** The part of a term that is not its number: √2 and 5√2 are alike. */
const kindOfTerm = (node) => {
  const term = bare(node);
  const factors = (one) => factorsOf(bare(one)).filter((factor) => !isPlainNumber(factor)).map((factor) => JSON.stringify(factor)).sort().join();
  return term.kind === 'quotient' ? `${factors(term.of)} / ${factors(term.by)}` : `${factors(term)} / `;
};

const NOT_SIMPLEST = 'may not be in its simplest form';
/** x^(2/3): a letter to a fraction above zero, in lowest terms. */
const isFractionPower = ({ of, to }) => of.kind === 'letter' && to.kind === 'quotient' && isWhole(to.of) && isWhole(to.by) && greatest(to.of.value, to.by.value) === 1;
/** What is left to do in an answer that is equal, or null. `factor` when the words ask to factor; `from` is the expression. */
export const unfinished = ({ tree }, { factor = false, from = null } = {}) => {
  const nodes = everyNode(tree);
  // √((q³ + 5)⁴) is (q³ + 5)². The sum came raised, and it stays raised.
  const raisedSums = new Set(from ? everyNode(from.tree).filter(({ kind }) => kind === 'root').flatMap(({ of }) => everyNode(of)).filter(({ kind, of }) => kind === 'power' && of.kind === 'sum').map(({ of }) => JSON.stringify(of)) : []);
  if (factor) {
    const parts = factorsOf(bare(tree)).map((one) => (one.kind === 'power' && isWhole(one.to) ? one.of : one));
    if (parts.length === 1 && parts[0] === bare(tree) && polynomial(tree) && Object.keys(polynomial(tree)).length > 1) return factorsAgain(tree) === false ? null : 'may not be factored';
    if (parts.length > 1 && parts.some((one) => one.kind === 'number' && one.value === 1)) return NOT_SIMPLEST;
    const verdicts = parts.map(factorsAgain);
    return verdicts.includes(true) ? 'can be factored again' : verdicts.includes(null) ? 'may be one that can be factored again' : null;
  }
  for (const node of nodes) {
    if (node.kind === 'root') {
      const inside = node.of;
      if (inside.kind === 'number' && !Number.isInteger(inside.value)) return NOT_SIMPLEST;
      const read = inside.kind === 'quotient' ? null : polynomial(inside);
      if (!read) return NOT_SIMPLEST;
      const values = Object.values(read);
      if (!values.every(Number.isInteger)) return NOT_SIMPLEST;
      const number = values.reduce(greatest, 0);
      for (let one = 2; one ** node.index <= number; one += 1) if (number % one ** node.index === 0) return NOT_SIMPLEST;
      // √(x³) still has an x in it to take out.
      const keys = Object.keys(read);
      const shared = (name) => Math.min(...keys.map((key) => Number(new RegExp(`(?:^|,)${name}:(\\d+)`).exec(key)?.[1] || 0)));
      const powers = lettersIn(inside).map(shared);
      if (powers.some((power) => power >= node.index)) return NOT_SIMPLEST;
      // ⁴√4 is √2.
      if (keys.length === 1) {
        const [size] = values.map(Math.abs);
        for (let one = 2; one < node.index + 1; one += 1) {
          if (node.index % one === 0 && Math.abs(Math.round(size ** (1 / one)) ** one - size) < 1e-9 && powers.every((power) => power % one === 0)) return NOT_SIMPLEST;
        }
      }
    }
    if (node.kind === 'power') {
      if (isFractionPower(node) || raisedSums.has(JSON.stringify(node.of))) continue;
      if (!isWhole(node.to) && node.to.kind !== 'letter') return NOT_SIMPLEST;
      if (isWhole(node.to) && node.to.value < 2) return NOT_SIMPLEST;
      if (node.of.kind !== 'letter' && node.to.kind !== 'letter') return NOT_SIMPLEST; // 2³, (3x)² and (x²)³.
    }
    if (node.kind === 'quotient') {
      if (everyNode(node.by).some(({ kind }) => kind === 'root' || kind === 'quotient') || everyNode(node.of).some(({ kind }) => kind === 'quotient')) return NOT_SIMPLEST;
      const [above, below] = [node.of, node.by].map((one) => (one.kind === 'minus' ? one.of : one));
      if (!everyNode(below).some(({ kind }) => kind === 'letter') && !isWhole(below)) return NOT_SIMPLEST;
      const numbers = (one) => termsOf(one).map((term) => factorsOf(bare(term)).filter(({ kind }) => kind === 'number').reduce((total, { value }) => total * value, 1));
      const all = [...numbers(above), ...numbers(below)];
      if (!all.every(Number.isInteger) || all.reduce(greatest) > 1 || (isWhole(below) && below.value === 1)) return NOT_SIMPLEST;
      const [top, bottom] = [above, below].map((one) => termsOf(one).map((term) => factorsOf(bare(term)).flatMap((part) => (part.kind === 'letter' ? [part.name] : part.kind === 'power' && isWhole(part.to) ? lettersIn(part) : []))));
      if (top[0].some((name) => [...top, ...bottom].every((names) => names.includes(name)))) return NOT_SIMPLEST;
      if (termsOf(below).length > 1) return NOT_SIMPLEST; // (x² − 1)/(x − 1): a person sees whether anything cancels.
    }
    if (node.kind === 'product') {
      const factors = factorsOf(node);
      if (factors.filter(isPlainNumber).length > 1 || factors.some(({ kind }) => kind === 'minus') || factors.some((one) => one.kind === 'number' && (one.value === 1 || one.value === 0))) return NOT_SIMPLEST;
      if (factors.some(({ kind }) => kind === 'sum')) return 'may not be multiplied out';
      const names = factors.filter(({ kind }) => kind !== 'number').map((one) => (one.kind === 'power' ? JSON.stringify(one.of) : one.kind === 'root' ? `root ${one.index}` : JSON.stringify(one)));
      if (new Set(names).size < names.length) return NOT_SIMPLEST; // x · x², √2 · √3.
    }
    if (node.kind === 'minus' && node.of.kind === 'minus') return NOT_SIMPLEST;
    if (node.kind === 'sum') {
      // x + (−3), and (√3 − 1)/2 + 1, which is one fraction more.
      if (node.of.some((term) => term.held || (bare(term).kind === 'quotient' && partsOf(bare(term)).some(({ kind }) => kind === 'sum')))) return NOT_SIMPLEST;
      const kinds = termsOf(node).map(kindOfTerm);
      if (new Set(kinds).size < kinds.length) return NOT_SIMPLEST; // 2x + 3x, 4 + 1.
      if (termsOf(node).some((term) => bare(term).kind === 'number' && bare(term).value === 0)) return NOT_SIMPLEST;
    }
    // |−3|, |2x| and |−x|.
    if (node.kind === 'size' && (!lettersIn(node).length || node.of.kind === 'minus' || factorsOf(node.of).some(isPlainNumber))) return NOT_SIMPLEST;
    if (node.kind === 'number' && /\.\d*0$/.test(node.text)) return NOT_SIMPLEST; // 1.50
  }
  return null;
};

/* ------------------------------------------------- the work beside it */

/** "√64 = 8", "3 · 4 = 11": the first one with only numbers, or with the same letters on both sides, that is not so. */
export const wrongEquality = (words) => {
  for (const piece of String(words ?? '').split(/\$|[;:?!→⇒]|[.,](?=\s|$)|\s[—–]\s|\b[A-Za-z]{2,}\b(?!\{|\[)/)) {
    const sides = piece.replace(/^\s*\([a-z]\)\s*/, '').split('=').map((side) => side.trim());
    const read = sides.map((side) => (side ? readMath(side) : null));
    for (let index = 1; index < read.length; index += 1) {
      const [left, right] = [read[index - 1], read[index]];
      if (left && right && left.letters.join() === right.letters.join() && judge(left, right) === 'different') return `${sides[index - 1]} = ${sides[index]}`;
    }
  }
  return null;
};

/** The longest expression a line starts with, as it is written; or null. */
const atStart = (words) => {
  for (const end of [...words.matchAll(/(?=[\s,;:.!?→)]|$)/g)].map(({ index }) => index).reverse()) if (end && readMath(words.slice(0, end))) return words.slice(0, end).trim();
  return null;
};
/**
 * What a line says that a thing is: "The answer is x + 4", "The quotient will be x + 4", "Remainder = 3". `things` are the names to look for. "When the
 * remainder is 0" says nothing about this one. Not every wording is found, so the teacher is told to read the hints as well.
 */
export const saidToBe = (words, things) => {
  const line = String(words ?? '').replace(/\$/g, '').replace(/−/g, '-');
  const claims = new RegExp(String.raw`\b(${things})\b(?: (?:you|we) (?:need|want|get|should get|are looking for)| here| of [^.;,=→]{1,60}?)?(?:\s*(?:=|:)\s*|\s+(?:is|are|equals?|(?:will|would|should|must|has to|have to|ought to) (?:be|equal)|(?:comes?|works?|turns?) out (?:to|as|to be)|comes? to|(?:is|are) (?:equal to|just|simply|actually))\s+)(?!a\s+[a-z]{2})(?=[-+\d(|√\\]|[a-z](?![a-z]))`, 'gi');
  return [...line.matchAll(claims)].filter(({ index }) => !/\b(?:if|when|whether|unless|until|suppose)(?: (?:the|its|your|this))?\s*$/i.test(line.slice(0, index)))
    .flatMap(({ index, 0: opening, 1: thing }) => { const said = atStart(line.slice(index + opening.length)); return said ? [{ thing: thing.toLowerCase(), said, words: `${opening.trim()} ${said}` }] : []; });
};

/* ------------------------------------------------- what the box asks */

const THE_WHOLE_ANSWER = /^(?:simplified(?: form| expression)?|expanded form|simplify|value|exact value|answer|result|product|(?:completely )?factored(?: form)?|choose the correct answer|equivalent expression)$/i;
const A_LIMIT = /^\s*[A-Za-z](?:\s*,\s*[A-Za-z])*\s*(?:>|<|≥|≤|≠|\\(?:ge|le|ne|gt|lt|geq|leq|neq)(?![a-z]))\s*0\s*$/;

/*
 * THE SENTENCES THIS KNOWS. "0.75 =" may want 3/4, "12 =" its prime factors, and "3/4 =" its reciprocal: what a box asks for is in the
 * sentence. So a question is checked, or refused, only when every sentence in it is on this list. ¤ is an expression and ◊ a limit such
 * as x > 0.
 */
const SHOWN = String.raw`(?:\([a-z]\) )?¤`;
const ALL_SHOWN = String.raw`${SHOWN}(?:(?:, and|, then| and|,)(?: write)? ${SHOWN})*`;
const ORDER = String.raw`(?: exactly| completely| fully| over the integers| \(no decimals\)| by grouping| with positive exponents(?: only)?| by simplifying each term first| one product at a time|, one step at a time| (?:for|where|when) ◊(?: and ◊)*)*`;
const COMMAND = String.raw`(?:simplify|evaluate|factor|multiply|expand|(?:multiply|expand) and simplify|rationalize (?:the|each) denominator(?:: simplify| and simplify)|factor each (?:polynomial|trinomial)|keep going to find)`;
const KNOWN_SENTENCE = new RegExp(String.raw`^(?:${[
  String.raw`(?:for ◊(?: and ◊)*, )?(?:then )?${COMMAND}${ORDER}:? ${ALL_SHOWN}${ORDER}`,
  String.raw`(?:for ◊(?: and ◊)*, )?(?:which expression is equivalent to|what is the value of|which of the following is equivalent to) ¤`,
  // What the letters may be.
  String.raw`assume (?:that )?(?:(?:every|each|the) variables? (?:is|are) positive|no variable (?:equals|is) (?:0|zero)|¤(?: and ¤)* (?:is|are) positive|◊(?: and ◊)*)`,
  String.raw`the variables? ¤(?: and ¤)* can be any real numbers?(?:, so use absolute value bars where they are needed)?`,
  // How to work, or to write what this already asks of an answer.
  String.raw`show (?:your (?:work|steps)|the root first)|no calculator|do not use a calculator|take the root first, then the power|power first`,
  String.raw`simplify each radical first, then add the like radicals|multiply outside by outside and inside by inside, then simplify`,
  String.raw`multiply the coefficients, multiply the radicands, then take the square root`,
  String.raw`(?:write|simplify each expression; write|simplify;)(?: it| the answer| your answer| answers)?(?: in simplest (?:radical )?form| with (?:a )?positive exponents?| positive exponents)(?: only)?`,
  String.raw`write (?:it|the answer|your answer) (?:with (?:a )?rational exponents?|as a radical)|use fraction exponents, not roots`,
  // Names of lessons and of ideas.
  String.raw`(?:multiply|add and subtract) radicals|multiply binomials with radicals \(foil\)|perfect squares|(?:zero and )?negative exponents|properties of exponents|what an exponent counts`,
  String.raw`evaluate expressions with rational exponents|apply (?:different techniques|a technique more than once)|the exponent rules hold for rational exponents|each step down divides by \d+: ¤|check your progress [a-z](?:(?: and |–)[a-z])?`,
  String.raw`¤(?:, ¤)*`,
].join('|')})[.?]?$`, 'i');
/** The words before a step in a label. Any other word there may turn the expression into something else: "Conjugate: 2 + √3 =". */
const KNOWN_STEP = /^(?:coefficients|radicands|first|outer|inner|last|multiply the (?:(?:outside )?numbers(?: outside)?(?: again)?|radicands|coefficients)|simplify the new radical|the denominator is the root|(?:both terms now have [^.]*\. )?add the numbers in front)$/i;

const wordsOf = (prompt) => {
  const mathematics = [];
  const words = String(prompt ?? '').split('$').map((piece, index) => {
    if (index % 2 === 0) return piece;
    if (A_LIMIT.test(piece)) return '◊';
    mathematics.push(piece);
    return '¤';
  }).join('').replace(/\s+/g, ' ').trim();
  return { sentences: words.split(/(?<=[.?])\s+/).filter(Boolean), mathematics };
};
export const knowsTheSentences = (prompt) => { const { sentences } = wordsOf(prompt); return sentences.length > 0 && sentences.every((one) => KNOWN_SENTENCE.test(one)); };

/** The expression a box asks about: "√63 =", "(a) 2⁻³ =", "Coefficients: 2 · 4 =", or the only one in the sentences; or null. */
export const problemOf = (label, prompt, boxes) => {
  const words = String(label ?? '').trim();
  if (/=$/.test(words)) {
    const whole = words.slice(0, -1).replace(/^\([a-z]\)\s*/, '').trim();
    const [, step, inner] = /^(.*):\s+(.*)$/s.exec(whole) || [null, null, whole];
    if (step !== null && !KNOWN_STEP.test(step)) return null;
    // A letter alone is an unknown to find, and "a = b =" is work already begun.
    return inner && !/[=<>≤≥≠]/.test(inner) && !/^-?[A-Za-z]$/.test(inner.replace('−', '-')) ? inner : null;
  }
  if (boxes !== 1 || !THE_WHOLE_ANSWER.test(words)) return null;
  // "The variable $x$ can be any real number": a letter alone is a name, not a second expression.
  const shown = wordsOf(prompt).mathematics.filter((one) => !/^\s*[A-Za-z]\s*$/.test(one));
  return shown.length === 1 ? shown[0].trim() : null;
};

/**
 * What the sentence shows that no box works out, or null: "Evaluate √64." over a box that says "√36 =". A step on the way to
 * an answer has a box of its own, so a box may show more than the sentence. The sentence may not show more than the boxes.
 */
export const shownAndNotAsked = (prompt, expressions) => {
  const pieces = String(prompt ?? '').split('$');
  // "Let u = x + 1" sets a letter, and a limit such as x ≠ 0 is read elsewhere. "2 · 2 = 4" beside the question is work already done.
  const shown = pieces.filter((_, index) => index % 2 === 1).flatMap((piece) => piece.split(/\\;|\\quad(?![a-z])|,(?!\d{3})/)).map((one) => one.trim()).filter(Boolean);
  for (const one of shown) {
    if (A_LIMIT.test(one) || /^[A-Za-z]$/.test(one)) continue;
    const read = one.split('=').map(readMath);
    if (read.length > 1 && read.every(Boolean)) continue;
    if (read.length > 1 || !read[0] || !expressions.some((expression) => judge(expression, read[0]) === 'same')) return one;
  }
  const outside = pieces.filter((_, index) => index % 2 === 0).join(' ');
  return /[√∛∜^=<>≤≥+*/·×÷⁰¹²³⁴⁵⁶⁷⁸⁹|]|\d\s*[-−]|[-−]\s*\d|\d[A-Za-z]|\d{2}/.exec(outside)?.[0] ?? null;
};

export const asksToFactor = (prompt, { tree }) => /\bfactor/i.test(String(prompt ?? '')) && tree.kind === 'sum' && Boolean(lettersIn(tree).length);
/** Which of these letters do the words say are above zero? "Assume $x$ and $y$ are positive", "for $x > 0$", "every variable is positive". */
export const saidPositive = (prompt, letters) => {
  const { sentences } = wordsOf(prompt);
  if (sentences.some((one) => /^assume (?:that )?(?:every|each|the) variables? (?:is|are) positive\.?$/i.test(one))) return letters;
  const words = String(prompt ?? '');
  const named = [
    ...words.matchAll(/\$\s*([A-Za-z](?:\s*,\s*[A-Za-z])*)\s*(?:>|≥|\\(?:gt|geq?)(?![a-z]))\s*0\s*\$/g),
    ...words.matchAll(/(?:^|[.?]\s+)Assume (?:that )?((?:\$\s*[A-Za-z]\s*\$(?:,? and |, )?)+) (?:is|are) positive(?=\.|$)/gi),
  ].flatMap(([, names]) => names.replace(/\band\b/g, ' ').match(/[A-Za-z]/g) || []);
  return letters.filter((name) => named.includes(name));
};
/** Do the words let a letter be below zero and not above? Then an answer that fails above zero may still be right. */
export const saysBelowZero = (prompt) => /<|≤|\\(?:lt|leq?)(?![a-z])|\bnegative\b(?! exponents?\b)/i.test(String(prompt ?? ''));
/** Words that ask for one way of writing the answer. This knows that the answer is equal, not that it is written that way. */
export const asksForAForm = (words, { tree }) => {
  const has = (test) => everyNode(tree).some(test);
  return /\b(?:round|rounded|nearest|approximat\w*|estimate\w*|percent|scientific|mixed number)\b|(?<!\bno )\bdecimals?\b/i.test(words)
    || (/\b(?:radical form|(?:as a|single) radical)\b/i.test(words) && has(({ kind, to }) => kind === 'power' && to.kind === 'quotient'))
    || (/\b(?:exponent(?:ial)? form|as a power|(?:fraction(?:al)?|rational) exponents?)\b/i.test(words) && has(({ kind }) => kind === 'root'));
};
/** An equation in the words: then a letter may stand for one number, and the two sides of a step are not two ways to write one thing. */
export const holdsAnEquation = (prompt) => /=|\bsolve\b|\bequations?\b/i.test(String(prompt ?? ''));
/** Words in a step or a title ("Opposites") that turn the expression into something else. */
export const turnsIt = (words) => /\b(?:reciprocals?|conjugates?|opposites?|inverses?|remainders?|quotients?|vertex|standard form|prime|convert|complete the square|double|half|twice|triple)\b/i.test(words);
/** Is the key the problem written again? "17 ÷ 5 =" 17/5. */
export const isTheProblem = (expression, answer) => plain(expression.tree) === plain(answer.tree);
const plain = (node) => (node.kind === 'number' ? String(node.value) : node.kind === 'letter' ? node.name : `${node.kind}${node.index ?? ''}(${partsOf(node).map(plain)[['sum', 'product'].includes(node.kind) ? 'sort' : 'slice']().join(',')})`);
