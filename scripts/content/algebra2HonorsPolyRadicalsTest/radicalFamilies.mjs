/*
 * THE RADICAL HALF OF THE UNIT TEST: radical expressions and rational
 * exponents (A2.7G), and solving radical and rational-exponent equations
 * (A2.4G, A2.6B, A2.7H), as taught in teacher-import-jsons/
 * algebra2-polynomials-radicals-honors/3_, 4_ and 5_.
 *
 * Simplify answers are graded as SIMPLEST FORM (any arrangement of the right
 * value, nothing still to simplify); solution sets as sets. The platform test
 * checks each key against its prompt with the platform's own value comparison.
 */
import '../../lib/operatorLoadGuard.mjs';
import {
  family, fractionKey, fractionPlain, gcd, num, numberField, power, range, setField, setKey, setPlain,
  simplestField, terms, version as baseVersion,
} from './kit.mjs';

/*
 * A worked solution reads as a student writes: √4, not √(4); x², not (x)²;
 * 1/4, not (4)¹; −2, not -2. Applied to the solution text only, never to a
 * prompt or a key.
 */
const tidy = (text) => String(text)
  .replace(/\(([a-z0-9]|−?\d+)\)¹(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/g, '$1')
  .replace(/\(([a-z]|\d+)\)/g, '$1')
  .replace(/(^|[\s(=±·])-(?=\d)/g, '$1−');
const version = (spec) => {
  const [headline, reasoning, answer, commonError] = spec.solution;
  return baseVersion({ ...spec, solution: [headline, reasoning.map(tidy), tidy(answer), tidy(commonError)] });
};

const N = (value) => String(value).replace('-', '−');

/** √n = a√b with b squarefree. */
const splitRoot = (n, index = 2) => {
  let outside = 1; let inside = n;
  for (let f = 2; f ** index <= inside; f += 1) {
    while (inside % f ** index === 0) { inside /= f ** index; outside *= f; }
  }
  return [outside, inside];
};

const rootTex = (inside, index = 2) => (index === 2 ? `\\sqrt{${inside}}` : `\\sqrt[${index}]{${inside}}`);
const rootPlain = (inside, index = 2) => {
  const sign = index === 2 ? '√' : index === 3 ? '∛' : index === 4 ? '∜' : `${index}√`;
  return `${sign}${/^\d+$|^[a-z]$/.test(String(inside)) ? inside : `(${inside})`}`;
};

/**
 * (P + Q√b)/D in lowest terms, with D > 0, written for a key (TeX) and for a
 * student (plain). The positive term goes first when there is one.
 */
const surdQuotient = (P, Q, b, D) => {
  let g = gcd(gcd(P, Q), D) || 1;
  if (D < 0) g = -g;
  const [p, q, d] = [P / g, Q / g, D / g];
  const ordered = (mode, radical) => {
    const list = [[p, ''], [q, radical]];
    if (p < 0 && q > 0) list.reverse();
    return terms(list, mode);
  };
  const keyTop = ordered('key', `\\sqrt{${b}}`);
  const plainTop = ordered('plain', `√${b}`);
  return {
    key: d === 1 ? keyTop : `\\frac{${keyTop}}{${d}}`,
    plain: d === 1 ? plainTop : `(${plainTop})/${d}`,
    parts: { p, q, d },
  };
};

/**
 * The same quotient with its common factor taken out: 9(1 + √3)/2 for
 * (9 + 9√3)/2. It is as finished as the key, and multiplying by the conjugate
 * arrives at it first. Both orders of the bracket, the factor with either sign
 * (−9(1 − √3)/2 is what 9/(1 + √3) gives), and the places a student may write
 * the denominator. Only the WHOLE common factor: 3(3 + 3√3)/2 is not finished,
 * and is not listed.
 *
 * ONLY OVER A DENOMINATOR. "A whole number in front of a bracket is a product
 * still to multiply out" (the owner, 2026-11-19:
 * functions/shared/simplestRadicalFormEquivalence.mjs, lines 51-52), so
 * 2(1 + √3) and −(3 + 2√2) are not listed and stay refused.
 *
 * Empty when there is no denominator, or no common factor to take out. The
 * other rationalizing family (a quotient of conjugates) needs no list: over a
 * denominator it only ever has a lone minus, which the shared rule already takes.
 */
const factoredSpellings = ({ p, q, d }, b) => {
  if (d === 1) return [];
  const common = gcd(p, q);
  if (common === 1 && !(p < 0 && q < 0)) return [];
  const spellings = [];
  for (const k of [common, -common]) {
    const inside = [[p / k, ''], [q / k, 'R']];
    for (const list of [inside, [...inside].reverse()]) {
      const bracket = `(${terms(list, 'key').replace('R', `sqrt(${b})`)})`;
      const size = Math.abs(k) === 1 ? '' : String(Math.abs(k));
      const sign = k < 0 ? '-' : '';
      // One fraction, with a minus on its top or before it; then the number
      // as a fraction before the bracket, as the editor and as a keyboard write it.
      spellings.push(`(${sign}${size}${bracket})/${d}`, `${sign}${size}${bracket}/${d}`);
      spellings.push(`${sign}${size || 1}/${d}${bracket}`, `(${sign}${size || 1}/${d})${bracket}`);
      if (k < 0) spellings.push(`-(${size}${bracket})/${d}`, `(-${size || 1})/${d}${bracket}`, `-(${size || 1}/${d})${bracket}`);
    }
  }
  return [...new Set(spellings)];
};
/** A simplest-form box that also lists the factored spellings of its answer. */
const quotientField = (result, b) => {
  const accepted = factoredSpellings(result.parts, b);
  return { ...simplestField('answer', 'Simplest form', result.key), ...(accepted.length ? { accepted } : {}) };
};

/* ------------------------------------------- T7 · Simplify radicals with letters */

const sqrtWithAbsoluteValue = () => {
  const versions = [];
  for (const k of [2, 3, 4, 5, 6]) for (const s of [2, 3, 5, 6, 7]) for (const a of [1, 2]) for (const b of [1, 2, 3]) {
    const radicand = `${k * k * s}${power('x', 2 * a, 'tex')}${power('y', 2 * b + 1, 'tex')}`;
    const xOut = (mode) => (a === 1 ? '|x|' : power('x', 2 * a / 2, mode));
    const key = `${k}${xOut('key')}${power('y', b, 'key')}\\sqrt{${s}y}`;
    const plainAnswer = `${k}${xOut('plain')}${power('y', b, 'plain')}√(${s}y)`;
    versions.push(version({
      prompt: `Simplify $\\sqrt{${radicand}}$. The variable $x$ can be any real number, and $y \\ge 0$.`,
      fields: [simplestField('answer', 'Simplest radical form', key)],
      hints: [
        'Split the radicand into the largest perfect square and what is left: the number, then each letter.',
        'An even power of a letter is a perfect square: its square root halves the exponent.',
        'An even root must be nonnegative. If the power of x that comes out is odd and x can be negative, it needs absolute value bars.',
      ],
      feedback: [
        'Not yet. Is the number left under the root free of perfect-square factors?',
        a === 1
          ? 'Check the sign: x can be negative, but a square root never is. What does that require of the x that comes out?'
          : 'Check the power of x that comes out: a square root halves an even exponent.',
      ],
      // The slip each version invites: no bars where x can be negative, or an
      // even exponent brought out whole instead of halved. (Bars around x² are
      // redundant, not wrong, and the grader accepts them.)
      misconceptions: a === 1
        ? [[`${k}x${power('y', b, 'key')}\\sqrt{${s}y}`, '√(x²) is |x|, not x, when x can be negative.']]
        : [[`${k}x^4${power('y', b, 'key')}\\sqrt{${s}y}`, 'A square root halves an even exponent: √(x⁴) = x², because (x²)² = x⁴.']],
      solution: ['Perfect squares out, the rest stays in.', [
        `${k * k * s} = ${k * k} · ${s}, ${a === 1 ? 'x² is a perfect square' : `x⁴ = (x²)²`}, and y${power('', 2 * b + 1, 'plain')} = (y${power('', b, 'plain')})² · y.`,
        `√(${k * k}) = ${k}, √((x${power('', a, 'plain')})²) = ${a === 1 ? '|x|, because x can be negative' : 'x², already nonnegative'}, √((y${power('', b, 'plain')})²) = y${power('', b, 'plain')}, because y ≥ 0.`,
        `${s}y stays under the root: it has no perfect-square factor.`,
      ], plainAnswer, a === 1 ? 'Writing x instead of |x|: √(x²) = |x| when x can be negative.' : 'Adding absolute value bars to x², which is never negative.'],
    }));
  }
  return family({ id: 'a2h_pr_sqrt_variables', standard: 'A2.7G', label: 'Simplify a square root with variables', versions });
};

const oddRoot = () => {
  const versions = [];
  for (const index of [3, 5]) for (const k of index === 3 ? [2, 3] : [2]) for (const sign of [1, -1]) for (const s of index === 3 ? [2, 3, 4, 5, 6, 7] : [2, 3]) for (const r of [1, 2]) for (const a of [1, 2]) for (const b of [0, 1]) {
    const coefficient = sign * k ** index * s;
    const xExp = index * a + r;
    const radicand = `${coefficient}${power('x', xExp, 'tex')}${power('y', index * b, 'tex')}`;
    const out = (mode) => `${sign * k}${power('x', a, mode)}${power('y', b, mode)}`;
    const insideKey = `${s}${power('x', r, 'key')}`;
    const insidePlain = `${s}${power('x', r, 'plain')}`;
    const key = `${out('key')}\\sqrt[${index}]{${insideKey}}`;
    const plainAnswer = `${out('plain').replace('-', '−')}${rootPlain(insidePlain, index)}`;
    versions.push(version({
      prompt: `Simplify $${rootTex(radicand, index)}$.`,
      fields: [simplestField('answer', 'Simplest radical form', key)],
      hints: [
        'Split the radicand into the largest perfect power of the index and what is left.',
        'For a letter, take out as many whole groups of the index as the exponent holds; the remainder stays inside.',
        'An odd root of a negative number is negative, so the negative sign can come out of the root.',
      ],
      feedback: [
        'Not yet. Check the exponent left inside: it must be less than the index.',
        'Check the sign and the number: does the number outside, raised to the index, times what is left, give the original number?',
      ],
      solution: [`Take out perfect ${index === 3 ? 'cubes' : 'fifth powers'}.`, [
        `${N(coefficient)} = ${N(sign * k ** index)} · ${s}, and ${N(sign * k ** index)} = (${N(sign * k)})${index === 3 ? '³' : '⁵'}.`,
        `x${power('', xExp, 'plain')} = (x${power('', a, 'plain')})${index === 3 ? '³' : '⁵'} · x${power('', r, 'plain')}${b ? `, and y${index === 3 ? '³' : '⁵'} is a perfect ${index === 3 ? 'cube' : 'fifth power'}` : ''}.`,
        `The odd root of each perfect power comes out: ${out('plain').replace('-', '−')}. Left inside: ${insidePlain}.`,
      ], plainAnswer, 'Leaving a perfect power inside the root, or dropping the negative sign of an odd root.'],
    }));
  }
  return family({ id: 'a2h_pr_odd_root_variables', standard: 'A2.7G', label: 'Simplify a cube or fifth root with variables', versions });
};

/* --------------------------------------------- T8 · Rationalize the denominator */

const RATIONALIZE_FEEDBACK = [
  'Not yet. Multiply the numerator and the denominator by the conjugate, then simplify the fraction completely.',
  'Check the denominator: (a + √b)(a − √b) = a² − b, with no radical left.',
];

const rationalizeBinomial = () => {
  const versions = [];
  for (const a of range(1, 5)) for (const b of [2, 3, 5, 6, 7, 10, 11]) for (const c of [1, 2, 3, 4, 6, 8, 9, 12]) for (const flip of [false, true]) {
    if (a * a === b) continue;
    // c/(a + √b) = c(a − √b)/(a² − b);  c/(√b − a) = c(√b + a)/(b − a²).
    const result = flip ? surdQuotient(c * a, c, b, b - a * a) : surdQuotient(c * a, -c, b, a * a - b);
    const denominatorTex = flip ? `\\sqrt{${b}} - ${a}` : `${a} + \\sqrt{${b}}`;
    const denominatorPlain = flip ? `√${b} − ${a}` : `${a} + √${b}`;
    const conjugate = flip ? `√${b} + ${a}` : `${a} − √${b}`;
    const product = flip ? b - a * a : a * a - b;
    versions.push(version({
      prompt: `Rationalize the denominator and simplify: $\\dfrac{${c}}{${denominatorTex}}$`,
      fields: [quotientField(result, b)],
      hints: [
        'Multiply the numerator and the denominator by the conjugate of the denominator: the same two terms with the opposite sign between them.',
        'The denominator becomes a difference of squares, so the radical disappears.',
        'Then divide out any common factor of the numerator and the denominator.',
      ],
      feedback: RATIONALIZE_FEEDBACK,
      solution: ['Multiply by the conjugate.', [
        `Multiply the top and bottom by ${conjugate}.`,
        `Denominator: (${denominatorPlain})(${conjugate}) = ${flip ? `${b} − ${a * a}` : `${a * a} − ${b}`} = ${N(product)}.`,
        `Numerator: ${c === 1 ? conjugate : `${c}(${conjugate}) = ${terms(flip ? [[c, `√${b}`], [c * a, '']] : [[c * a, ''], [-c, `√${b}`]], 'plain')}`}.`,
        `Simplify the fraction: ${result.plain}.`,
      ], result.plain, 'Multiplying by √b alone, which leaves a radical in the denominator, or not reducing the final fraction.'],
    }));
  }
  return family({ id: 'a2h_pr_rationalize_binomial', familyVersion: 2, standard: 'A2.7G', label: 'Rationalize a binomial denominator', versions });
};

const rationalizeRatio = () => {
  const versions = [];
  for (const a of range(1, 6)) for (const b of [2, 3, 5, 6, 7, 10, 11]) for (const s of [1, -1]) {
    if (a * a === b) continue;
    // (a + s√b)/(a − s√b) = (a² + b + 2as√b)/(a² − b)
    const result = surdQuotient(a * a + b, 2 * a * s, b, a * a - b);
    const top = s > 0 ? `${a} + \\sqrt{${b}}` : `${a} - \\sqrt{${b}}`;
    const bottom = s > 0 ? `${a} - \\sqrt{${b}}` : `${a} + \\sqrt{${b}}`;
    const topPlain = s > 0 ? `${a} + √${b}` : `${a} − √${b}`;
    versions.push(version({
      prompt: `Rationalize the denominator and simplify: $\\dfrac{${top}}{${bottom}}$`,
      fields: [simplestField('answer', 'Simplest form', result.key)],
      hints: [
        'Multiply the numerator and the denominator by the conjugate of the denominator.',
        'The numerator becomes the square of a binomial: square the first term, double the product, square the last term.',
        'Combine the whole numbers, then divide out any common factor.',
      ],
      feedback: RATIONALIZE_FEEDBACK,
      solution: ['Multiply by the conjugate of the denominator.', [
        `The conjugate of the denominator is the numerator, ${topPlain}.`,
        `Numerator: (${topPlain})² = ${a * a} ${s > 0 ? '+' : '−'} ${2 * a}√${b} + ${b} = ${terms([[a * a + b, ''], [2 * a * s, `√${b}`]], 'plain')}.`,
        `Denominator: ${a * a} − ${b} = ${N(a * a - b)}.`,
        `Simplify: ${result.plain}.`,
      ], result.plain, 'Squaring the numerator as a² + b, without the middle term 2a√b.'],
    }));
  }
  return family({ id: 'a2h_pr_rationalize_ratio', standard: 'A2.7G', label: 'Rationalize a quotient of conjugates', versions, limit: 96 });
};

const cubeRootDenominator = () => {
  const versions = [];
  for (const p of [2, 3, 5]) for (const e of [1, 2]) for (const n of range(1, 15)) {
    const missing = p ** (3 - e);
    const g = gcd(n, p);
    const outside = n / g; const below = p / g;
    const radical = `\\sqrt[3]{${missing}}`;
    const top = `${outside === 1 ? '' : outside}${radical}`;
    const key = below === 1 ? top : `\\frac{${top}}{${below}}`;
    const plainTop = `${outside === 1 ? '' : outside}∛${missing}`;
    const plainAnswer = below === 1 ? plainTop : `${plainTop}/${below}`;
    versions.push(version({
      prompt: `Rationalize the denominator and simplify: $\\dfrac{${n}}{\\sqrt[3]{${p ** e}}}$`,
      fields: [simplestField('answer', 'Simplest form', key)],
      hints: [
        'A cube root leaves the denominator when what is under it is a perfect cube.',
        'Multiply the top and bottom by the cube root of what is missing to make the radicand a perfect cube.',
        'Then simplify the cube root in the denominator and reduce the fraction.',
      ],
      feedback: [
        'Not yet. Multiplying by the same cube root does not clear it: the radicand must become a perfect cube.',
        'Check that your fraction is reduced.',
      ],
      solution: ['Make the radicand a perfect cube.', [
        `${e === 2 ? `${p ** e} = ${p}², so it needs one more factor ${p}` : `${p} needs two more factors of ${p}`} to become ${p}³ = ${p ** 3}.`,
        `Multiply the top and bottom by ∛${missing}: the denominator is ∛${p ** 3} = ${p}.`,
        `${n === 1 ? '' : n}∛${missing}/${p}${g > 1 ? ` = ${plainAnswer}` : ''}.`,
      ], plainAnswer, `Multiplying by ∛${p ** e} itself, which gives ∛${p ** (2 * e)} in the denominator: that is not a perfect cube.`],
    }));
  }
  return family({ id: 'a2h_pr_cube_root_denominator', standard: 'A2.7G', label: 'Rationalize a cube-root denominator', versions });
};

/* ---------------------------------------------- T9 · Multiply radical expressions */

const multiplyBinomials = () => {
  const versions = [];
  for (const a of range(1, 6)) for (const b of [1, 2, 3]) for (const c of range(1, 6)) for (const s of [1, -1]) for (const k of [2, 3, 5, 6, 7]) {
    const constant = a * c + s * b * k;
    const radical = a * s + b * c;
    if (radical === 0 || constant === 0) continue;
    const key = terms([[constant, ''], [radical, `\\sqrt{${k}}`]], 'key');
    const plainAnswer = terms([[constant, ''], [radical, `√${k}`]], 'plain');
    const first = `${a} + ${b === 1 ? '' : b}\\sqrt{${k}}`;
    const second = `${c} ${s > 0 ? '+' : '-'} \\sqrt{${k}}`;
    versions.push(version({
      prompt: `Multiply and simplify: $(${first})(${second})$`,
      fields: [simplestField('answer', 'Simplest form', key)],
      hints: [
        'Multiply each term of the first binomial by each term of the second: four products.',
        'A square root times itself is the number under it.',
        'Combine the whole numbers, and combine the like radicals.',
      ],
      feedback: [
        'Not yet. Check the product of the last terms: a radical times the same radical is a whole number.',
        'Combine like radicals by adding their coefficients.',
      ],
      solution: ['Four products, then combine like terms.', [
        `First: ${a} · ${c} = ${a * c}. Outer: ${a} · ${s > 0 ? '' : '(−'}√${k}${s > 0 ? '' : ')'} = ${terms([[s * a, `√${k}`]], 'plain')}.`,
        `Inner: ${terms([[b, `√${k}`]], 'plain')} · ${c} = ${terms([[b * c, `√${k}`]], 'plain')}. Last: ${terms([[b, `√${k}`]], 'plain')} · ${s > 0 ? '' : '(−'}√${k}${s > 0 ? '' : ')'} = ${N(s * b * k)}.`,
        `Whole numbers: ${a * c} ${s > 0 ? '+' : '−'} ${b * k} = ${N(constant)}. Radicals: ${terms([[s * a, `√${k}`], [b * c, `√${k}`]], 'plain')} = ${terms([[radical, `√${k}`]], 'plain')}.`,
      ], plainAnswer, `Writing √${k} · √${k} as √${k * k} and leaving it, or as ${2 * k} instead of ${k}.`],
    }));
  }
  return family({ id: 'a2h_pr_multiply_radicals', standard: 'A2.7G', label: 'Multiply binomials with radicals', versions });
};

const squareSum = () => {
  const versions = [];
  const pairs = [[6, 3], [10, 2], [15, 3], [6, 2], [14, 2], [10, 5], [15, 5], [21, 3], [21, 7], [14, 7], [35, 5], [35, 7], [6, 15], [10, 15], [22, 2], [33, 3]];
  for (const [m, n] of pairs) for (const a of [1, 2, 3]) for (const s of [1, -1]) {
    const [out, inside] = splitRoot(m * n);
    const constant = a * a * m + n;
    const radical = 2 * a * s * out;
    const key = terms([[constant, ''], [radical, `\\sqrt{${inside}}`]], 'key');
    const plainAnswer = terms([[constant, ''], [radical, `√${inside}`]], 'plain');
    versions.push(version({
      prompt: `Expand and simplify: $(${a === 1 ? '' : a}\\sqrt{${m}} ${s > 0 ? '+' : '-'} \\sqrt{${n}})^{2}$`,
      fields: [simplestField('answer', 'Simplest form', key)],
      hints: [
        'Square a binomial: the first term squared, plus twice the product of the terms, plus the last term squared.',
        'Multiply the radicands of the middle product, then simplify that radical.',
        'Combine the whole numbers.',
      ],
      feedback: [
        'Not yet. Did you include the middle term, twice the product of the two terms?',
        'Simplify the radical in the middle term: take out its largest perfect-square factor.',
      ],
      misconceptions: [[`${a * a * m + n}`, 'The square of a sum is not the sum of the squares: the middle term, twice the product, is missing.']],
      solution: ['Square the binomial, then simplify the middle radical.', [
        `(${a === 1 ? '' : a}√${m})² = ${a * a * m} and (√${n})² = ${n}: together ${constant}.`,
        `Middle term: 2 · ${a === 1 ? '' : a}√${m} · ${s > 0 ? '' : '(−'}√${n}${s > 0 ? '' : ')'} = ${N(2 * a * s)}√${m * n}.`,
        `√${m * n} = √(${out * out} · ${inside}) = ${out}√${inside}, so the middle term is ${terms([[radical, `√${inside}`]], 'plain')}.`,
      ], plainAnswer, 'Leaving out the middle term, or leaving √(mn) unsimplified.'],
    }));
  }
  return family({ id: 'a2h_pr_square_radical_binomial', standard: 'A2.7G', label: 'Square a binomial with radicals', versions });
};

/* --------------------------------------------- T10 · Rational exponents, exact values */

const evaluateRational = () => {
  const versions = [];
  const bases = { 2: [4, 5, 6, 7, 8, 9, 10, 11, 12], 3: [2, 3, 4, 5], 4: [2, 3], 5: [2, 3] };
  for (const [nText, list] of Object.entries(bases)) for (const c of list) for (const m of range(1, 5)) for (const negativeExponent of [false, true]) for (const negativeBase of [false, true]) {
    const n = Number(nText);
    if (gcd(m, n) !== 1 || m === n || c ** m > 1000) continue;
    if (negativeBase && n % 2 === 0) continue;
    const root = negativeBase ? -c : c;
    const base = root ** n;
    const value = root ** m;
    const keyValue = negativeExponent ? fractionKey(1, value) : String(value);
    const plainValue = negativeExponent ? fractionPlain(1, value) : N(value);
    const exponent = `${negativeExponent ? '-' : ''}\\frac{${m}}{${n}}`;
    versions.push(version({
      prompt: `Evaluate exactly: $${negativeBase ? `(${base})` : base}^{${exponent}}$`,
      fields: [numberField('answer', 'Exact value', keyValue)],
      hints: [
        'The denominator of the exponent is the root, and the numerator is the power. Take the root first: the numbers stay small.',
        'A negative exponent means the reciprocal. It does not make the value negative.',
        'An odd root of a negative number is negative.',
      ],
      feedback: [
        'Not yet. Which part of the exponent is the root, and which is the power?',
        negativeExponent ? 'Check the negative exponent: it means one over the power.' : 'Check the sign of the base and whether the power is even or odd.',
      ],
      misconceptions: negativeExponent ? [[N(-value).replace('−', '-'), 'A negative exponent gives the reciprocal, not a negative number.']] : [],
      solution: ['Root first, then the power.', [
        `The root: ${n === 2 ? '√' : n === 3 ? '∛' : `${n}th root of `}${N(base)} = ${N(root)}, because (${N(root)})${'⁰¹²³⁴⁵'[n]} = ${N(base)}.`,
        m === 1
          ? `The numerator of the exponent is 1, so there is no power to take: the root is ${N(value)}.`
          : `The power: (${N(root)})${'⁰¹²³⁴⁵'[m]} = ${N(value)}.`,
        ...(negativeExponent ? [`The negative exponent gives the reciprocal: ${plainValue}.`] : []),
      ], plainValue, 'Reading a negative exponent as a negative number, or taking the power before the root and losing track of a large number.'],
    }));
  }
  return family({ id: 'a2h_pr_evaluate_rational_exponent', standard: 'A2.7G', label: 'Evaluate a rational exponent exactly', versions });
};

const monomialPower = () => {
  const versions = [];
  for (const n of [2, 3]) for (const C of n === 2 ? [2, 3, 4, 5] : [2, 3]) for (const a of [1, 2, 3]) for (const b of [1, 2, 3]) for (const m of [1, 2, 3, 4, 5]) for (const flip of [false, true]) {
    if (gcd(m, n) !== 1 || m === 1 && n === 2 && flip === false || C ** m > 250) continue;
    const coefficient = C ** n;
    const inner = `${coefficient}x^{${-n * a}}${power('y', n * b, 'tex')}`;
    const exponent = `${flip ? '-' : ''}\\frac{${m}}{${n}}`;
    const top = (mode) => (flip ? power('x', a * m, mode) : `${C ** m}${power('y', b * m, mode)}`);
    const bottom = (mode) => (flip ? `${C ** m}${power('y', b * m, mode)}` : power('x', a * m, mode));
    const key = `\\frac{${top('tex')}}{${bottom('tex')}}`;
    const plainAnswer = `${top('plain')}/(${bottom('plain')})`.replace(/\/\(([a-z][⁰¹²³⁴⁵⁶⁷⁸⁹]*)\)$/, '/$1');
    versions.push(version({
      prompt: `Simplify, and write the answer with positive exponents only: $\\left(${inner}\\right)^{${exponent}}$. Assume $x > 0$ and $y > 0$.`,
      fields: [simplestField('answer', 'Simplified, positive exponents', key)],
      hints: [
        'Raise each factor to the outside power: a power of a power multiplies the exponents.',
        'For the number, take the root first, then the power.',
        'A negative exponent moves its factor to the other side of the fraction bar.',
      ],
      feedback: [
        'Not yet. Multiply each exponent by the outside exponent, sign included.',
        'Check the number: the denominator of the exponent is the root.',
      ],
      solution: ['Power of a product, then power of a power.', [
        `The number: ${coefficient}^(${flip ? '−' : ''}${m}/${n}) = ${flip ? `1/${C ** m}` : C ** m}, since the ${n === 2 ? 'square' : 'cube'} root of ${coefficient} is ${C}.`,
        `x: (x${power('', -n * a, 'plain')})^(${flip ? '−' : ''}${m}/${n}) = x${power('', (flip ? 1 : -1) * a * m, 'plain')}. y: (y${power('', n * b, 'plain')})^(${flip ? '−' : ''}${m}/${n}) = y${power('', (flip ? -1 : 1) * b * m, 'plain')}.`,
        `With positive exponents only: ${plainAnswer}.`,
      ], plainAnswer, 'Adding the exponents instead of multiplying them, or leaving a negative exponent in the answer.'],
    }));
  }
  return family({ id: 'a2h_pr_monomial_rational_power', standard: 'A2.7G', label: 'Simplify a rational power of a monomial', versions });
};

/* ---------------------------------------------- T11 · One power of x */

const rootTexOf = (exponent, index) => rootTex(power('x', exponent, 'tex'), index);
const singlePower = (p, q) => {
  const g = gcd(p, q);
  return { p: p / g, q: q / g };
};

const productOfRadicals = () => {
  const versions = [];
  for (const n of [2, 3, 4, 5, 6]) for (const m of [2, 3, 4, 5, 6]) for (const a of range(1, 5)) for (const b of range(1, 5)) {
    if (n >= m || gcd(a, n) !== 1 || gcd(b, m) !== 1) continue;
    const { p, q } = singlePower(a * m + b * n, n * m);
    if (q === 1) continue;
    versions.push(version({
      prompt: `Write as a single power of $x$, with the exponent in lowest terms. Assume $x > 0$: $${rootTexOf(a, n)} \\cdot ${rootTexOf(b, m)}$`,
      fields: [simplestField('answer', 'A single power of x', `x^{${p}/${q}}`)],
      hints: [
        'Rewrite each radical as a power: the index is the denominator of the exponent.',
        'When you multiply powers of the same base, add the exponents. Use a common denominator.',
        'Reduce the exponent to lowest terms.',
      ],
      feedback: [
        'Not yet. Which number becomes the denominator of each exponent?',
        'Check the sum of the fractions: rewrite both over a common denominator first.',
      ],
      solution: ['Radicals to rational exponents, then add.', [
        `${rootPlain(`x${power('', a, 'plain')}`, n)} = x^(${a}/${n}) and ${rootPlain(`x${power('', b, 'plain')}`, m)} = x^(${b}/${m}).`,
        `${a}/${n} + ${b}/${m} = ${a * m}/${n * m} + ${b * n}/${n * m} = ${a * m + b * n}/${n * m}${q !== n * m ? ` = ${p}/${q}` : ''}.`,
      ], `x^(${p}/${q})`, 'Multiplying the exponents instead of adding them, or putting the power in the denominator.'],
    }));
  }
  return family({ id: 'a2h_pr_product_of_radicals', standard: 'A2.7G', label: 'A product of radicals as one power', versions });
};

const quotientOrNested = () => {
  const versions = [];
  for (const n of [2, 3, 4]) for (const m of [2, 3, 4, 5]) for (const a of range(1, 7)) for (const b of range(1, 5)) {
    if (n === m || gcd(a, n) !== 1 || gcd(b, m) !== 1) continue;
    const numerator = a * m - b * n;
    if (numerator <= 0) continue;
    const { p, q } = singlePower(numerator, n * m);
    if (q === 1) continue;
    versions.push(version({
      prompt: `Write as a single power of $x$, with the exponent in lowest terms. Assume $x > 0$: $\\dfrac{${rootTexOf(a, n)}}{${rootTexOf(b, m)}}$`,
      fields: [simplestField('answer', 'A single power of x', `x^{${p}/${q}}`)],
      hints: [
        'Rewrite each radical as a power: the index is the denominator of the exponent.',
        'When you divide powers of the same base, subtract the exponents. Use a common denominator.',
        'Reduce the exponent to lowest terms.',
      ],
      feedback: [
        'Not yet. Subtract the exponent of the denominator from the exponent of the numerator.',
        'Check the common denominator of the two fractions.',
      ],
      solution: ['Radicals to rational exponents, then subtract.', [
        `${rootPlain(`x${power('', a, 'plain')}`, n)} = x^(${a}/${n}) and ${rootPlain(`x${power('', b, 'plain')}`, m)} = x^(${b}/${m}).`,
        `${a}/${n} − ${b}/${m} = ${a * m}/${n * m} − ${b * n}/${n * m} = ${numerator}/${n * m}${q !== n * m ? ` = ${p}/${q}` : ''}.`,
      ], `x^(${p}/${q})`, 'Dividing the exponents instead of subtracting them.'],
    }));
  }
  for (const n of [2, 3]) for (const m of [2, 3, 4]) for (const a of range(1, 11)) {
    const { p, q } = singlePower(a, n * m);
    if (q === 1 || gcd(a, m) !== 1) continue;
    const inner = rootTexOf(a, m);
    versions.push(version({
      prompt: `Write as a single power of $x$, with the exponent in lowest terms. Assume $x > 0$: $${rootTex(inner, n)}$`,
      fields: [simplestField('answer', 'A single power of x', `x^{${p}/${q}}`)],
      hints: [
        'Rewrite the inside radical as a power first.',
        'A root of a power is a power of a power: multiply the exponents.',
        'Reduce the exponent to lowest terms.',
      ],
      feedback: ['Not yet. A root inside a root multiplies the indices.', 'Check that the exponent is in lowest terms.'],
      solution: ['A root of a root.', [
        `${rootPlain(`x${power('', a, 'plain')}`, m)} = x^(${a}/${m}).`,
        `Taking the ${n === 2 ? 'square' : 'cube'} root multiplies the exponent by 1/${n}: x^(${a}/${n * m})${q !== n * m ? ` = x^(${p}/${q})` : ''}.`,
      ], `x^(${p}/${q})`, 'Adding the indices instead of multiplying them.'],
    }));
  }
  return family({ id: 'a2h_pr_quotient_or_nested_radicals', standard: 'A2.7G', label: 'A quotient or a root of a root as one power', versions });
};

/* -------------------------------------- T12 · Square-root equations and extraneous roots */

const SOLVE_SET_HINTS = [
  'Isolate the radical on one side before you square.',
  'Squaring can create a candidate that does not solve the original equation. Substitute every candidate into the ORIGINAL equation.',
  'A square root is never negative: a candidate that makes the radical equal a negative number is extraneous.',
];

const sqrtLinear = () => {
  const versions = [];
  for (const m of [1, 2, 3]) for (const k of range(-3, 4)) for (const s of range(-4, 12)) {
    const t = 2 * k + m - s;
    if (s <= t) continue;
    const b = k * k - s * t;
    if (Math.abs(b) > 40 || s - k < 0) continue;
    const valid = [s, t].filter((root) => root - k >= 0 && m * root + b >= 0);
    const radicand = `${m === 1 ? '' : m}x${b === 0 ? '' : ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}`}`;
    const left = `\\sqrt{${radicand}}${k === 0 ? '' : ` ${k < 0 ? '-' : '+'} ${Math.abs(k)}`}`;
    const radicandPlain = radicand.replace('-', '−');
    const candidates = [num(s), num(t)];
    const solutions = valid.map(num);
    const extraneous = [s, t].filter((root) => !valid.includes(root));
    versions.push(version({
      prompt: `Solve $${left} = x$. Enter the candidates you get after squaring, and the solution set, each in braces.`,
      fields: [
        setField('candidates', 'Candidates after squaring', setKey(candidates)),
        setField('solutions', 'Solution set', setKey(solutions)),
      ],
      hints: SOLVE_SET_HINTS,
      feedback: [
        'Not yet. Did you isolate the radical before squaring? Squaring both sides of the original equation does not remove the radical.',
        'Substitute each candidate into the original equation. Keep only those that make it true.',
      ],
      solution: ['Isolate, square, solve, check.', [
        `Isolate the radical: √(${radicandPlain}) = ${terms([[1, 'x'], [-k, '']], 'plain')}.`,
        `Square both sides: ${radicandPlain} = ${k === 0 ? 'x²' : `(${terms([[1, 'x'], [-k, '']], 'plain')})²`}, so ${terms([[1, 'x²'], [-(2 * k + m), 'x'], [k * k - b, '']], 'plain')} = 0.`,
        `Factor: (${terms([[1, 'x'], [-s, '']], 'plain')})(${terms([[1, 'x'], [-t, '']], 'plain')}) = 0, so the candidates are ${N(s)} and ${N(t)}.`,
        ...[s, t].map((root) => `Check x = ${N(root)}: √${m * root + b} ${k === 0 ? '' : `${k < 0 ? '−' : '+'} ${Math.abs(k)} `}= ${N(Math.sqrt(m * root + b) + k)}${valid.includes(root) ? `, which equals ${N(root)}. It is a solution.` : `, not ${N(root)}. It is extraneous.`}`),
      ], `Candidates ${setPlain(candidates)}; solution set ${setPlain(solutions)}`, extraneous.length ? `Keeping ${N(extraneous[0])}: it solves the squared equation, but not the original one.` : 'Assuming a candidate is extraneous without checking it: here both candidates work.'],
    }));
  }
  return family({ id: 'a2h_pr_sqrt_equation_check', standard: 'A2.4G', secondary: ['A2.7H'], label: 'Solve a square-root equation and check the candidates', band: 4, versions });
};

const twoRadicals = () => {
  const versions = [];
  for (const c of [1, 2, 3]) for (const v1 of range(0, 2 * c + 4)) for (const b of range(-3, 6)) {
    const v2 = 2 * c - v1;
    if (v1 < v2) continue;
    const a = v1 * v2 + 2 * b + c * c;
    if (Math.abs(a) > 40) continue;
    const roots = [...new Set([v1, v2])];
    const candidates = roots.map((v) => v * v - b);
    if (new Set(candidates).size !== candidates.length) continue;
    const valid = roots.filter((v) => v >= 0).map((v) => v * v - b);
    const term = (letter, constant) => `${letter}${constant === 0 ? '' : ` ${constant < 0 ? '-' : '+'} ${Math.abs(constant)}`}`;
    const prompt = `Solve $\\sqrt{${term('2x', a)}} - \\sqrt{${term('x', b)}} = ${c}$. Enter the candidates you get after squaring, and the solution set, each in braces.`;
    const extraneous = candidates.filter((x) => !valid.includes(x));
    versions.push(version({
      prompt,
      fields: [
        setField('candidates', 'Candidates after squaring', setKey(candidates.map(num))),
        setField('solutions', 'Solution set', setKey(valid.map(num))),
      ],
      hints: [
        'Isolate one radical: add the other radical to both sides, then square.',
        'One radical is still left. Isolate it and square again.',
        SOLVE_SET_HINTS[1],
      ],
      feedback: [
        'Not yet. Squaring a sum gives three terms: (p + q)² = p² + 2pq + q².',
        'Check each candidate in the original equation, with both radicals.',
      ],
      solution: ['Isolate, square, isolate again, square again, check.', [
        `√(${term('2x', a).replace('-', '−')}) = ${c} + √(${term('x', b).replace('-', '−')}). Square: ${term('2x', a).replace('-', '−')} = ${terms([[1, 'x'], [b + c * c, '']], 'plain')} + ${2 * c}√(${term('x', b).replace('-', '−')}).`,
        `Isolate: ${terms([[1, 'x'], [a - b - c * c, '']], 'plain')} = ${2 * c}√(${term('x', b).replace('-', '−')}). Square again and solve: ${candidates.length === 1 ? `the only candidate is ${N(candidates[0])}` : `the candidates are ${candidates.map(N).join(' and ')}`}.`,
        ...candidates.map((x) => `Check x = ${N(x)}: √${2 * x + a} − √${x + b} = ${N(Math.sqrt(2 * x + a) - Math.sqrt(x + b))}${valid.includes(x) ? '. It is a solution.' : `, not ${c}. It is extraneous.`}`),
      ], `Candidates ${setPlain(candidates.map(num))}; solution set ${setPlain(valid.map(num))}`, extraneous.length ? `Keeping ${N(extraneous[0])} without checking it in the original equation.` : 'Squaring the left side as the difference of the squares, without the middle term.'],
    }));
  }
  return family({ id: 'a2h_pr_two_radical_equation', standard: 'A2.4G', secondary: ['A2.7H'], label: 'Solve an equation with two square roots', band: 4, versions });
};

/* ---------------------------------------------- T13 · Rational-exponent equations */

const RATIONAL_EQUATION_HINTS = [
  'Isolate the power first: undo the addition or subtraction, then the coefficient.',
  'Raise both sides to the reciprocal of the exponent: the root first, then the power.',
  'An even power has two real roots, one positive and one negative. An even root of a negative number is not real.',
];

const evenNumerator = () => {
  const versions = [];
  for (const [num2, cs] of [[2, [2, 3, 4]], [4, [2, 3]]]) for (const c of cs) for (const A of [1, 2, 3]) for (const K of [-7, -2, 0, 5]) for (const h of range(-5, 5)) {
    const D = A * c ** num2 + K;
    const inner = h === 0 ? 'x' : `(x ${h < 0 ? '-' : '+'} ${Math.abs(h)})`;
    const solutions = [num(-h - c ** 3), num(-h + c ** 3)];
    const lhs = `${A === 1 ? '' : A}${inner}^{\\frac{${num2}}{3}}${K === 0 ? '' : ` ${K < 0 ? '-' : '+'} ${Math.abs(K)}`}`;
    const innerPlain = inner.replace('-', '−');
    versions.push(version({
      prompt: `Solve over the real numbers: $${lhs} = ${D}$. Enter the solution set in braces.`,
      fields: [setField('solutions', 'Solution set', setKey(solutions))],
      hints: RATIONAL_EQUATION_HINTS,
      feedback: [
        'Not yet. The numerator of the exponent is even: did you keep both the positive and the negative root?',
        'Check each solution in the original equation.',
      ],
      solution: ['Isolate the power, then undo it with both signs.', [
        `Isolate: ${innerPlain}^(${num2}/3) = ${c ** num2}.`,
        `Raise both sides to the ${3}/${num2} power: ${innerPlain} = ±(${c ** num2})^(3/${num2}) = ±${c ** 3}, because the ${num2 === 2 ? 'square' : 'fourth'} root of ${c ** num2} is ${c} and ${c}³ = ${c ** 3}.`,
        `So x = ${N(-h)} + ${c ** 3} = ${N(-h + c ** 3)} or x = ${N(-h)} − ${c ** 3} = ${N(-h - c ** 3)}.`.replace(/^So x = 0 \+ /, 'So x = ').replace(' or x = 0 − ', ' or x = −'),
      ], setPlain(solutions), 'Keeping only the positive root: an even power has a negative root too.'],
    }));
  }
  return family({ id: 'a2h_pr_even_power_rational_equation', standard: 'A2.7H', label: 'A rational-exponent equation with two solutions', versions });
};

const oneSolutionRational = () => {
  const versions = [];
  for (const [top, cs] of [[3, [2, 3, 4, 5]], [5, [2, 3]]]) for (const c of cs) for (const A of [1, 2]) for (const K of [-4, 0, 6]) for (const h of range(-6, 6)) {
    const D = A * c ** top + K;
    const inner = h === 0 ? 'x' : `(x ${h > 0 ? '-' : '+'} ${Math.abs(h)})`;
    const x = h + c * c;
    const lhs = `${A === 1 ? '' : A}${inner}^{\\frac{${top}}{2}}${K === 0 ? '' : ` ${K < 0 ? '-' : '+'} ${Math.abs(K)}`}`;
    const innerPlain = inner.replace('-', '−');
    versions.push(version({
      prompt: `Solve over the real numbers: $${lhs} = ${D}$. Enter the solution set in braces.`,
      fields: [setField('solutions', 'Solution set', setKey([num(x)]))],
      hints: RATIONAL_EQUATION_HINTS,
      feedback: [
        'Not yet. The denominator of the exponent is even, so the base must be nonnegative: is there really a negative root here?',
        'Check your solution in the original equation.',
      ],
      solution: ['Isolate the power; an even root allows one sign only.', [
        `Isolate: ${innerPlain}^(${top}/2) = ${c ** top}.`,
        `Raise both sides to the 2/${top} power: ${innerPlain} = (${c ** top})^(2/${top}) = ${c}² = ${c * c}.`,
        `The even root means ${innerPlain} ≥ 0, so there is no negative case: x = ${N(x)}.`,
      ], `{${N(x)}}`, 'Writing ± as for an even power: here the denominator is even, so the base cannot be negative.'],
    }));
  }
  return family({ id: 'a2h_pr_even_root_rational_equation', standard: 'A2.7H', label: 'A rational-exponent equation with one solution', versions });
};

/* ---------------------------------------------- T14 · Cube-root equations */

const cubeRootLinear = () => {
  const versions = [];
  for (const A of [-3, -2, 1, 2, 3]) for (const n of [-4, -3, -2, -1, 1, 2, 3, 4]) for (const m of [1, 2, 3, 4]) for (const K of [-5, 3]) {
    const b = ((n * 7 + m * 3 + A + 40) % 11) - 5;
    const remainder = ((n ** 3 - b) % m + m) % m;
    const bAdjusted = b + remainder;
    const x = (n ** 3 - bAdjusted) / m;
    const D = A * n + K;
    const radicand = `${m === 1 ? '' : m}x${bAdjusted === 0 ? '' : ` ${bAdjusted < 0 ? '-' : '+'} ${Math.abs(bAdjusted)}`}`;
    versions.push(version({
      prompt: `Solve: $${A === 1 ? '' : A === -1 ? '-' : A}\\sqrt[3]{${radicand}} ${K < 0 ? '-' : '+'} ${Math.abs(K)} = ${D}$`,
      fields: [numberField('x', 'x', x)],
      hints: [
        'Isolate the cube root: undo the addition or subtraction, then divide by the coefficient.',
        'Cube both sides to remove the cube root. A cube root can equal a negative number.',
        'Solve the linear equation, then check.',
      ],
      feedback: [
        'Not yet. Cube both sides, do not square them: the index is three.',
        'Check the sign: the cube of a negative number is negative.',
      ],
      solution: ['Isolate, cube, solve.', [
        `Isolate: ∛(${radicand.replace('-', '−')}) = ${N(n)}.`,
        `Cube both sides: ${radicand.replace('-', '−')} = ${N(n ** 3)}.`,
        `Solve: x = ${N(x)}. Check: ∛${N(m * x + bAdjusted)} = ${N(n)}.`,
      ], `x = ${N(x)}`, 'Squaring instead of cubing, or rejecting a negative value under a cube root, which is allowed.'],
    }));
  }
  return family({ id: 'a2h_pr_cube_root_equation', standard: 'A2.6B', secondary: ['A2.7H'], label: 'Solve a cube-root equation', versions });
};

const cubeRootTwoForms = () => {
  const versions = [];
  for (const n of [1, 2, 3]) for (const s of range(1, 6)) {
    const k = n ** 3 - s * s;
    if (k === 0) continue;
    const solutions = [num(-s), num(s)];
    versions.push(version({
      prompt: `Solve over the real numbers: $\\sqrt[3]{x^{2} ${k < 0 ? '-' : '+'} ${Math.abs(k)}} = ${n}$. Enter the solution set in braces.`,
      fields: [setField('solutions', 'Solution set', setKey(solutions))],
      hints: ['Cube both sides to remove the cube root.', 'Isolate x², then take the square root.', 'Taking a square root to solve gives two solutions, one positive and one negative.'],
      feedback: ['Not yet. Did you keep both signs when you took the square root?', 'Check each solution in the original equation.'],
      solution: ['Cube, then square root with both signs.', [
        `Cube both sides: x² ${k < 0 ? '−' : '+'} ${Math.abs(k)} = ${n ** 3}.`,
        `Isolate: x² = ${s * s}, so x = ±${s}.`,
        `Both check: ∛(${s * s} ${k < 0 ? '−' : '+'} ${Math.abs(k)}) = ∛${n ** 3} = ${n}.`,
      ], setPlain(solutions), 'Giving only the positive square root.'],
    }));
  }
  for (const a of [2, 3, 4, 5]) for (const c of [1, 2, 3]) for (const b of [-7, -3, 1, 5]) for (const x of [-3, -1, 2, 4, 6]) {
    if (a === c) continue;
    const d = (a - c) * x + b;
    const side = (coefficient, constant) => `${coefficient === 1 ? '' : coefficient}x${constant === 0 ? '' : ` ${constant < 0 ? '-' : '+'} ${Math.abs(constant)}`}`;
    versions.push(version({
      prompt: `Solve over the real numbers: $\\sqrt[3]{${side(a, b)}} = \\sqrt[3]{${side(c, d)}}$. Enter the solution set in braces.`,
      fields: [setField('solutions', 'Solution set', setKey([num(x)]))],
      hints: ['Cube both sides: equal cube roots have equal radicands.', 'Solve the linear equation that is left.', 'Cubing never creates an extraneous solution, but checking is still a good habit.'],
      feedback: ['Not yet. After cubing, set the two radicands equal.', 'Collect the x-terms on one side and the numbers on the other.'],
      solution: ['Equal cube roots, equal radicands.', [
        `Cube both sides: ${side(a, b).replace('-', '−')} = ${side(c, d).replace('-', '−')}.`,
        `${a - c === 1 ? '' : a - c === -1 ? '−' : N(a - c)}x = ${N(d - b)}${a - c === 1 ? '' : `, so x = ${N(x)}`}.`,
        `Check: both radicands equal ${N(a * x + b)}.`,
      ], `{${N(x)}}`, 'Thinking cubing can create an extraneous solution: it cannot, because every real number has exactly one cube root.'],
    }));
  }
  return family({ id: 'a2h_pr_cube_root_equation_forms', standard: 'A2.6B', secondary: ['A2.7H'], label: 'Cube-root equations: equal radicals, or a square inside', versions });
};

export const RADICAL_FAMILIES = Object.freeze({
  sqrtWithAbsoluteValue, oddRoot, rationalizeBinomial, rationalizeRatio, cubeRootDenominator, multiplyBinomials, squareSum,
  evaluateRational, monomialPower, productOfRadicals, quotientOrNested, sqrtLinear, twoRadicals, evenNumerator,
  oneSolutionRational, cubeRootLinear, cubeRootTwoForms,
});
