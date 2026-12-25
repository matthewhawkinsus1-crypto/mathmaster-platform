/*
 * THE POLYNOMIAL HALF OF THE UNIT TEST: factoring (A2.7E), dividing (A2.7C),
 * and the Remainder and Factor Theorems (A2.7D), as taught in
 * teacher-import-jsons/algebra2-polynomials-radicals-honors/1_ and 2_.
 *
 * Each family builds every version from its own parameters with whole-number
 * arithmetic, and the platform test (tests/platform/
 * algebra2HonorsPolynomialsRadicalsTest.test.mjs) checks each key against the
 * prompt with the platform's own value comparison, never with this file.
 */
import '../../lib/operatorLoadGuard.mjs';
import {
  choiceField, evaluate, expressionField, factor, factoredField, family, frac, gcd, multiply, multiplyAll, num,
  numberField, poly, range, setField, setKey, setPlain, synthetic, terms, version, xMinus, add, power,
} from './kit.mjs';

const P = (coefficients) => poly(coefficients, 'plain');
const T = (coefficients) => poly(coefficients, 'tex');
const K = (coefficients) => poly(coefficients, 'key');
/** A signed number as a student reads it: −3, not -3. */
const N = (value) => String(value).replace('-', '−');

/* ------------------------------------------- T1 · GCF and sums/differences of cubes */

const CUBE_HINTS = [
  'Look for a greatest common factor first: the largest number and the highest power of each letter that divide every term.',
  'Write each term of the binomial as something cubed, so it reads a³ + b³ or a³ − b³.',
  'a³ ± b³ = (a ± b)(a² ∓ ab + b²): the binomial keeps the sign, the middle term of the trinomial takes the opposite sign, and its last term is always positive.',
];
const CUBE_FEEDBACK = [
  'Not yet. Multiply your factors back together: do you get the polynomial you started with, exactly?',
  'Check the signs. In a sum or difference of cubes, the middle term of the trinomial has the opposite sign of the binomial.',
];

const gcfCubes = () => {
  const versions = [];
  for (const k of [2, 3, 4, 5]) for (const e of [1, 2]) for (const n of range(1, 5)) for (const s of [1, -1]) {
    const coefficients = [k, 0, 0, s * k * n ** 3, ...Array(e).fill(0)];
    const gcfKey = `${k}${power('x', e, 'key')}`;
    const gcfPlain = `${k}${power('x', e, 'plain')}`;
    const linear = [1, s * n];
    const quadratic = [1, -s * n, n * n];
    const key = `${gcfKey}${factor(linear, 'key')}${factor(quadratic, 'key')}`;
    const plainAnswer = `${gcfPlain}${factor(linear, 'plain')}${factor(quadratic, 'plain')}`;
    const kind = s > 0 ? 'sum' : 'difference';
    versions.push(version({
      prompt: `Factor completely: $${T(coefficients)}$`,
      fields: [factoredField('answer', 'Completely factored form', key)],
      hints: CUBE_HINTS,
      feedback: CUBE_FEEDBACK,
      misconceptions: [
        [`${gcfKey}(x^3${s > 0 ? '+' : '-'}${n ** 3})`, `The greatest common factor is right, but x³ ${s > 0 ? '+' : '−'} ${n ** 3} is a ${kind} of cubes, and it still factors.`],
        [`${gcfKey}${factor(linear, 'key')}${factor([1, s * n, n * n], 'key')}`, 'Check the sign of the middle term of the trinomial: it is the opposite of the sign in the binomial.'],
      ],
      solution: ['Greatest common factor first, then the cube pattern.', [
        `Every term has the factor ${gcfPlain}: ${P(coefficients)} = ${gcfPlain}(x³ ${s > 0 ? '+' : '−'} ${n ** 3}).`,
        `x³ ${s > 0 ? '+' : '−'} ${n ** 3} is a ${kind} of cubes: a = x and b = ${n}, because ${n}³ = ${n ** 3}.`,
        `a³ ${s > 0 ? '+' : '−'} b³ = (a ${s > 0 ? '+' : '−'} b)(a² ${s > 0 ? '−' : '+'} ab + b²) gives ${factor(linear, 'plain')}${factor(quadratic, 'plain')}.`,
        `The trinomial ${P(quadratic)} does not factor over the integers, so the factoring is complete.`,
      ], plainAnswer, 'Stopping after the greatest common factor, or giving the trinomial the same sign as the binomial.'],
    }));
  }
  return family({ id: 'a2h_pr_gcf_cubes', standard: 'A2.7E', label: 'GCF, then a sum or difference of cubes', versions });
};

const binomialCubes = () => {
  const versions = [];
  for (const m of [2, 3, 4, 5]) for (const n of range(1, 7)) for (const s of [1, -1]) for (const withY of [false, true]) {
    if (gcd(m, n) !== 1) continue;
    const y = withY ? 'y' : '';
    const yy = (exponent, mode) => (withY ? power('y', exponent, mode) : '');
    const cube = (mode) => terms([[m ** 3, power('x', 3, mode)], [s * n ** 3, yy(3, mode)]], mode);
    const linear = (mode) => `(${terms([[m, 'x'], [s * n, yy(1, mode)]], mode)})`;
    const quadratic = (mode) => `(${terms([[m * m, power('x', 2, mode)], [-s * m * n, `x${y}`], [n * n, yy(2, mode)]], mode)})`;
    const b = withY ? `${n === 1 ? '' : n}y` : String(n);
    const kind = s > 0 ? 'sum' : 'difference';
    versions.push(version({
      prompt: `Factor completely: $${cube('tex')}$`,
      fields: [factoredField('answer', 'Completely factored form', `${linear('key')}${quadratic('key')}`)],
      hints: CUBE_HINTS.slice(1).concat('Then check whether either factor still factors.'),
      feedback: CUBE_FEEDBACK,
      misconceptions: [
        [`${linear('key')}(${terms([[m * m, 'x^2'], [s * m * n, `x${y}`], [n * n, yy(2, 'key')]], 'key')})`, 'Check the sign of the middle term of the trinomial: it is the opposite of the sign in the binomial.'],
        [`${linear('key')}(${terms([[m * m, 'x^2'], [n * n, yy(2, 'key')]], 'key')})`, 'The trinomial has a middle term, −ab or +ab. Multiply your answer back to see why it is needed.'],
      ],
      solution: [`A ${kind} of two cubes.`, [
        `${m ** 3}x³ = (${m}x)³ and ${n ** 3 === 1 && yy(3, 'plain') ? '' : n ** 3}${yy(3, 'plain')} = (${b})³, so a = ${m}x and b = ${b}.`,
        `a³ ${s > 0 ? '+' : '−'} b³ = (a ${s > 0 ? '+' : '−'} b)(a² ${s > 0 ? '−' : '+'} ab + b²).`,
        `a² = ${m * m}x², ab = ${m * n}x${y}, b² = ${n * n === 1 && withY ? '' : n * n}${yy(2, 'plain')}.`,
        `So ${cube('plain')} = ${linear('plain')}${quadratic('plain')}.`,
      ], `${linear('plain')}${quadratic('plain')}`, 'Giving the trinomial the same sign as the binomial, or writing b² without the middle term ab.'],
    }));
  }
  return family({ id: 'a2h_pr_binomial_cubes', standard: 'A2.7E', label: 'A sum or difference of cubes', versions });
};

/* -------------------------------------------- T2 · Quadratic form and grouping */

const QUAD_FORM_HINTS = [
  'The exponents are a power of x and its square. Substitute u = x² so the polynomial reads as a quadratic in u.',
  'Factor the quadratic in u, then put x² back in place of u.',
  'A factor x² − c² is a difference of squares and splits again. A factor x² + c with c positive does not factor over the integers.',
];
const QUAD_FORM_FEEDBACK = [
  'Not yet. Is every factor fully factored? A difference of squares always splits again.',
  'Multiply your factors back together and compare with the original, term by term.',
];

const quadraticForm = () => {
  const versions = [];
  const push = (factorsKey, factorsPlain, expanded, partial, uFactors) => versions.push(version({
    prompt: `Factor completely over the integers: $${T(expanded)}$`,
    fields: [factoredField('answer', 'Completely factored form', factorsKey)],
    hints: QUAD_FORM_HINTS,
    feedback: QUAD_FORM_FEEDBACK,
    misconceptions: [[partial, 'That is the quadratic in u written back in x, but a difference of squares is still there. Factor completely.']],
    solution: ['A quadratic in disguise: u = x².', [
      `Let u = x². Then ${P(expanded)} = ${P([expanded[0], expanded[2], expanded[4]]).replace(/x/g, 'u')}.`,
      `Factor in u: ${uFactors.replace(/x/g, 'u').replace(/u²/g, 'u')}.`,
      `Substitute back: ${uFactors}.`,
      `Factor each difference of squares: ${factorsPlain}.`,
    ], factorsPlain, 'Stopping at (x² − a²)(…): x² − a² is a difference of squares and still factors.'],
  }));
  for (const a of range(1, 6)) for (const b of range(a + 1, 6)) {
    const expanded = multiply([1, 0, -a * a], [1, 0, -b * b]);
    push(
      `(x-${a})(x+${a})(x-${b})(x+${b})`,
      `(x − ${a})(x + ${a})(x − ${b})(x + ${b})`,
      expanded,
      `(x^2-${a * a})(x^2-${b * b})`,
      `(x² − ${a * a})(x² − ${b * b})`,
    );
  }
  for (const p of range(1, 8)) for (const q of range(1, 5)) {
    const expanded = multiply([1, 0, p], [1, 0, -q * q]);
    push(
      `(x^2+${p})(x-${q})(x+${q})`,
      `(x² + ${p})(x − ${q})(x + ${q})`,
      expanded,
      `(x^2+${p})(x^2-${q * q})`,
      `(x² + ${p})(x² − ${q * q})`,
    );
  }
  return family({ id: 'a2h_pr_quadratic_form', standard: 'A2.7E', secondary: ['A2.7D'], label: 'Quadratic form, then a difference of squares', versions });
};

const quadraticFormAc = () => {
  const versions = [];
  for (const a of [2, 3]) for (const p of range(1, 5)) for (const q of range(1, 4)) {
    if (gcd(a, p) !== 1) continue;
    const expanded = multiply([a, 0, p], [1, 0, -q * q]);
    const key = `(${a}x^2+${p})(x-${q})(x+${q})`;
    const plainAnswer = `(${a}x² + ${p})(x − ${q})(x + ${q})`;
    versions.push(version({
      prompt: `Factor completely over the integers: $${T(expanded)}$`,
      fields: [factoredField('answer', 'Completely factored form', key)],
      hints: [
        'Substitute u = x²: the polynomial is a quadratic in u with a leading coefficient other than one.',
        'Factor that quadratic with the ac method (or by trying factor pairs), then put x² back in place of u.',
        QUAD_FORM_HINTS[2],
      ],
      feedback: QUAD_FORM_FEEDBACK,
      misconceptions: [[`(${a}x^2+${p})(x^2-${q * q})`, `x² − ${q * q} is a difference of squares, so it still factors.`]],
      solution: ['Quadratic form with a leading coefficient: u = x², then the ac method.', [
        `Let u = x²: ${P([a, expanded[2], expanded[4]]).replace(/x/g, 'u')}.`,
        `ac = ${a} · (−${p * q * q}) = −${a * p * q * q}. Two numbers with that product and sum ${N(expanded[2])} are ${N(-a * q * q)} and ${p}.`,
        `So ${P([a, expanded[2], expanded[4]]).replace(/x/g, 'u')} = (${a}u + ${p})(u − ${q * q}).`,
        `Back in x: (${a}x² + ${p})(x² − ${q * q}) = ${plainAnswer}.`,
        `${a}x² + ${p} has no real zeros, so it does not factor further.`,
      ], plainAnswer, 'Leaving x² − c² unfactored, or trying to split a sum like ax² + c, which does not factor over the integers.'],
    }));
  }
  return family({ id: 'a2h_pr_quadratic_form_ac', standard: 'A2.7E', label: 'Quadratic form with a leading coefficient', versions });
};

const grouping = () => {
  const versions = [];
  for (const a of [1, 2, 3]) for (const b of range(-7, 7)) for (const m of range(1, 5)) {
    if (b === 0 || gcd(a, b) !== 1 || (a === 1 && Math.abs(b) === m)) continue;
    const expanded = multiply([a, b], [1, 0, -m * m]);
    const lin = [a, b];
    const key = `${factor(lin, 'key')}(x-${m})(x+${m})`;
    const plainAnswer = `${factor(lin, 'plain')}(x − ${m})(x + ${m})`;
    versions.push(version({
      prompt: `Factor completely by grouping: $${T(expanded)}$`,
      fields: [factoredField('answer', 'Completely factored form', key)],
      hints: [
        'Group the first two terms and the last two terms, and factor the greatest common factor out of each pair.',
        'If the two groups share the same binomial, factor that binomial out of both.',
        'Check the factor that is left: is it a difference of squares?',
      ],
      feedback: [
        'Not yet. When you factor the second pair, watch the sign: a negative common factor changes the signs inside the bracket.',
        'Is every factor fully factored? Multiply back to check your answer.',
      ],
      misconceptions: [[`${factor(lin, 'key')}(x^2-${m * m})`, `x² − ${m * m} is a difference of squares, so the factoring is not complete.`]],
      solution: ['Group in pairs, factor out the common binomial, then finish.', [
        `Group: (${P([a, b, 0, 0])}) + (${P([-a * m * m, -b * m * m])}).`,
        `Factor each pair: x²${factor(lin, 'plain')} − ${m * m}${factor(lin, 'plain')}.`,
        `Factor out the common binomial: ${factor(lin, 'plain')}(x² − ${m * m}).`,
        `x² − ${m * m} is a difference of squares: ${plainAnswer}.`,
      ], plainAnswer, `Writing the second group as +${m * m}(…) instead of −${m * m}(…), or stopping at (x² − ${m * m}).`],
    }));
  }
  return family({ id: 'a2h_pr_grouping', standard: 'A2.7E', label: 'Factoring by grouping', versions });
};

/* ----------------------------------- T3 · Synthetic division and the Remainder Theorem */

const SYNTHETIC_HINTS = [
  'Write the coefficients in order of descending powers, and write a zero for every missing power.',
  'Divide by x − r using r itself: for x + r, use the opposite of r. Bring down, multiply by r, add, and repeat.',
  'The last number in the bottom row is the remainder, and it equals P(r). The other numbers are the coefficients of the quotient, one degree lower.',
];
const SYNTHETIC_FEEDBACK = [
  'Not yet. Did you write a zero for every missing power of x, and use the right sign for r?',
  'Check the quotient degree: it is one less than the degree of P(x). Then recheck each multiply-and-add.',
];

const syntheticFamily = (id, label, versionsFor, familyVersion = 1) => family({ id, familyVersion, standard: 'A2.7D', secondary: ['A2.7C'], label, versions: versionsFor() });

const syntheticVersion = (coefficients, r, { askValue }) => {
  const { row, quotient, remainder } = synthetic(coefficients, r);
  const divisor = xMinus(r, 'tex');
  const isFactor = remainder === 0;
  const fields = [
    expressionField('quotient', 'Quotient', K(quotient)),
    numberField('remainder', 'Remainder', remainder),
    askValue
      ? numberField('value', `P(${r})`, remainder)
      : choiceField('factor', `Is ${xMinus(r, 'plain')} a factor of P(x)?`, ['Yes', 'No'], isFactor ? 'Yes' : 'No'),
  ];
  const coefficientRow = coefficients.join(', ').replace(/-/g, '−');
  return version({
    prompt: askValue
      ? `Use synthetic division to divide $P(x) = ${T(coefficients)}$ by $${divisor}$. Give the quotient and the remainder, then use the Remainder Theorem to state $P(${r})$.`
      : `Use synthetic division to divide $P(x) = ${T(coefficients)}$ by $${divisor}$. Give the quotient and the remainder, then decide whether $${divisor}$ is a factor of $P(x)$.`,
    fields,
    hints: SYNTHETIC_HINTS,
    feedback: SYNTHETIC_FEEDBACK,
    solution: ['Synthetic division: the bottom row is the quotient and the remainder.', [
      `Divide by ${xMinus(r, 'plain')}, so use r = ${String(r).replace('-', '−')}. Coefficients, with a zero for each missing power: ${coefficientRow}.`,
      `Bottom row: ${row.join(', ').replace(/-/g, '−')}.`,
      `Quotient: ${P(quotient)}. Remainder: ${String(remainder).replace('-', '−')}.`,
      askValue
        ? `By the Remainder Theorem, P(${String(r).replace('-', '−')}) equals the remainder, ${String(remainder).replace('-', '−')}.`
        : (isFactor
          ? `The remainder is 0, so by the Factor Theorem ${xMinus(r, 'plain')} is a factor of P(x).`
          : `The remainder is not 0, so ${xMinus(r, 'plain')} is not a factor of P(x).`),
    ], `Quotient ${P(quotient)}; remainder ${String(remainder).replace('-', '−')}${askValue ? `; P(${String(r).replace('-', '−')}) = ${String(remainder).replace('-', '−')}` : `; ${isFactor ? 'a factor' : 'not a factor'}`}`,
    'Leaving out the zero for a missing power, or dividing by x + r with r instead of −r.'],
  });
};

const syntheticQuartic = () => syntheticFamily('a2h_pr_synthetic_quartic', 'Synthetic division with a missing term; is it a factor?', () => {
  const versions = [];
  for (const r of [-3, -2, -1, 1, 2, 3]) for (const a of [1, 2, 3]) for (const b of [-4, -3, -1, 2, 5]) for (const c of [-7, -2, 3, 6]) {
    // Every third version is exact: then x - r IS a factor.
    const exact = (a + b + c + r + 30) % 3 === 0;
    const d = exact ? -(a * r ** 4 + b * r ** 3 + c * r) : ((a * 7 + b * 3 + c + r * 5 + 41) % 19) - 9 || 4;
    if (Math.abs(d) > 99 || d === 0) continue;
    const coefficients = [a, b, 0, c, d];
    if (!exact && evaluate(coefficients, r) === 0) continue;
    versions.push(syntheticVersion(coefficients, r, { askValue: false }));
  }
  return versions;
}, 2);

const syntheticCubic = () => syntheticFamily('a2h_pr_synthetic_cubic', 'Synthetic division and the Remainder Theorem', () => {
  const versions = [];
  for (const r of [-4, -3, -2, -1, 1, 2, 3]) for (const a of [2, 3, -1]) for (const b of [-5, -1, 0, 4]) for (const c of [-6, 1, 5]) {
    const d = ((a * 11 + b * 5 + c * 3 + r * 7 + 61) % 17) - 8;
    if (d === 0) continue;
    versions.push(syntheticVersion([a, b, c, d], r, { askValue: true }));
  }
  return versions;
});

/* ------------------------------------------------- T4 · Find k with the theorems */

const factorFindK = () => {
  const versions = [];
  for (const r of [-3, -2, -1, 1, 2, 3]) for (const b of range(-5, 5)) for (const d of range(-24, 24)) {
    const numerator = -(r ** 3 + b * r * r + d);
    if (d === 0 || numerator % r !== 0) continue;
    const k = numerator / r;
    if (k === 0 || Math.abs(k) > 30) continue;
    const coefficients = [1, b, k, d];
    const { quotient } = synthetic(coefficients, r);
    const shown = `x^{3} ${b === 0 ? '' : `${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x^{2} `}+ kx ${d < 0 ? '-' : '+'} ${Math.abs(d)}`;
    versions.push(version({
      prompt: `Find $k$ so that $${xMinus(r, 'tex')}$ is a factor of $P(x) = ${shown}$. Then give the quadratic factor that is left.`,
      fields: [numberField('k', 'k', k), expressionField('quotient', 'Quadratic factor', K(quotient))],
      hints: [
        'By the Factor Theorem, x − r is a factor exactly when P(r) equals zero. Which number is r here?',
        'Substitute r into P(x), set the result equal to zero, and solve the linear equation for k.',
        'With k known, divide P(x) by the factor (synthetic division works) to find the quadratic factor.',
      ],
      feedback: [
        'Not yet. For a factor x + c, the zero to substitute is −c, not c.',
        'Check the substitution: cube and square the zero carefully, including its sign.',
      ],
      solution: ['Factor Theorem: a factor means a zero.', [
        `${xMinus(r, 'plain')} is a factor exactly when P(${String(r).replace('-', '−')}) = 0.`,
        `P(${N(r)}) = ${terms([[r ** 3 + b * r * r + d, ''], [r, 'k']], 'plain')} = 0.`,
        `So k = ${String(k).replace('-', '−')}, and P(x) = ${P(coefficients)}.`,
        `Synthetic division by ${xMinus(r, 'plain')} leaves remainder 0 and quotient ${P(quotient)}.`,
      ], `k = ${String(k).replace('-', '−')}; quadratic factor ${P(quotient)}`, 'Substituting the number written in the factor instead of the zero it gives (using 2 for x + 2).'],
    }));
  }
  return family({ id: 'a2h_pr_factor_find_k', standard: 'A2.7D', label: 'Find k so a binomial is a factor', versions });
};

const remainderFindK = () => {
  const versions = [];
  for (const r of [-3, -2, -1, 1, 2, 3]) for (const k of range(-6, 6)) for (const c of [-5, -2, 1, 4]) for (const d of [-9, -4, 3, 7]) {
    if (k === 0) continue;
    const R = evaluate([1, k, c, d], r);
    if (Math.abs(R) > 120) continue;
    const shown = `x^{3} + kx^{2} ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}x ${d < 0 ? '-' : '+'} ${Math.abs(d)}`;
    const known = r ** 3 + c * r + d;
    versions.push(version({
      prompt: `When $P(x) = ${shown}$ is divided by $${xMinus(r, 'tex')}$, the remainder is $${R}$. Find $k$.`,
      fields: [numberField('k', 'k', k)],
      hints: [
        'By the Remainder Theorem, the remainder on division by x − r equals P(r). Which number is r here?',
        'Substitute r into P(x) and set the result equal to the given remainder.',
        'The equation is linear in k: collect the numbers and solve.',
      ],
      feedback: [
        'Not yet. For a divisor x + c, the value to substitute is −c.',
        'Check the arithmetic in P(r): square and cube r with its sign.',
      ],
      solution: ['Remainder Theorem: the remainder is P(r).', [
        `Dividing by ${xMinus(r, 'plain')} leaves remainder P(${String(r).replace('-', '−')}).`,
        `P(${N(r)}) = ${terms([[known, ''], [r * r, 'k']], 'plain')}, so ${terms([[known, ''], [r * r, 'k']], 'plain')} = ${N(R)}.`,
        `${terms([[r * r, 'k']], 'plain')} = ${N(R - known)}, so k = ${N(k)}.`,
      ], `k = ${String(k).replace('-', '−')}`, 'Setting P(r) equal to zero: that is the Factor Theorem. Here the remainder is not zero.'],
    }));
  }
  return family({ id: 'a2h_pr_remainder_find_k', standard: 'A2.7D', label: 'Find k from a remainder', versions });
};

/* --------------------------------------- T5 · Factor completely and list the zeros */

const zerosVersion = ({ prompt, factorsKey, factorsPlain, zeros, steps, hints }) => version({
  prompt,
  fields: [
    factoredField('factored', 'P(x) factored completely', factorsKey),
    setField('zeros', 'All zeros of P(x), in braces', setKey(zeros)),
  ],
  hints,
  feedback: [
    'Not yet. Check your factors by multiplying them back together, and each zero by substituting it into P(x).',
    'A factor ax − b gives the zero b/a, not b.',
  ],
  solution: ['Factor with the theorems, then read the zeros.', [...steps,
    `So P(x) = ${factorsPlain}, and its zeros are ${setPlain(zeros)}.`],
  `${factorsPlain}; zeros ${setPlain(zeros)}`, 'Reading the zero of 2x − 3 as 3 instead of 3/2, or leaving the quadratic quotient unfactored.'],
});

const givenFactor = () => {
  const versions = [];
  for (const a of [2, 3]) for (const s of range(-5, 5)) for (const r of range(-4, 4)) for (const t of range(-4, 4)) {
    if (s === 0 || gcd(a, s) !== 1 || r >= t || r === 0 || t === 0) continue;
    const coefficients = multiplyAll([1, -r], [a, -s], [1, -t]);
    if (coefficients.some((value) => Math.abs(value) > 60)) continue;
    const { quotient } = synthetic(coefficients, r);
    const factorsKey = `${factor([1, -r], 'key')}${factor([a, -s], 'key')}${factor([1, -t], 'key')}`;
    const factorsPlain = `${factor([1, -r], 'plain')}${factor([a, -s], 'plain')}${factor([1, -t], 'plain')}`;
    versions.push(zerosVersion({
      prompt: `$${xMinus(r, 'tex')}$ is a factor of $P(x) = ${T(coefficients)}$. Factor $P(x)$ completely, and list all of its zeros.`,
      coefficients, factorsKey, factorsPlain,
      zeros: [num(r), frac(s, a), num(t)],
      hints: [
        'Divide P(x) by the given factor. Synthetic division uses the zero of that factor.',
        'The quotient is a quadratic with a leading coefficient other than one. Factor it with the ac method.',
        'Each factor gives one zero: set it equal to zero and solve.',
      ],
      steps: [
        `Divide by ${xMinus(r, 'plain')} (use ${String(r).replace('-', '−')}): the remainder is 0 and the quotient is ${P(quotient)}.`,
        `Factor the quotient: ${P(quotient)} = ${factor([a, -s], 'plain')}${factor([1, -t], 'plain')}.`,
      ],
    }));
  }
  return family({ id: 'a2h_pr_given_factor', standard: 'A2.7D', secondary: ['A2.7E'], label: 'Given one factor, factor completely and find the zeros', versions });
};

const rationalRootCubic = () => {
  const versions = [];
  for (const r of range(-6, 6)) for (const t of range(-6, 6)) for (const u of range(-6, 6)) {
    if (!(r < t && t < u) || [r, t, u].includes(0)) continue;
    const coefficients = multiplyAll([1, -r], [1, -t], [1, -u]);
    if (coefficients.some((value) => Math.abs(value) > 80)) continue;
    const { quotient } = synthetic(coefficients, r);
    const zeros = [num(r), num(t), num(u)];
    const factorsKey = `${factor([1, -r], 'key')}${factor([1, -t], 'key')}${factor([1, -u], 'key')}`;
    const factorsPlain = `${factor([1, -r], 'plain')}${factor([1, -t], 'plain')}${factor([1, -u], 'plain')}`;
    versions.push(zerosVersion({
      prompt: `Use the Rational Root Theorem to factor $P(x) = ${T(coefficients)}$ completely, and list all of its zeros.`,
      coefficients, factorsKey, factorsPlain, zeros,
      hints: [
        'Every rational zero of a polynomial with leading coefficient one divides the constant term. List those divisors, positive and negative.',
        'Test candidates with synthetic division (or by substituting) until the remainder is zero.',
        'The quotient is a quadratic: factor it to find the other zeros.',
      ],
      steps: [
        `The possible rational zeros are the divisors of ${String(coefficients[3]).replace('-', '−')}.`,
        `P(${String(r).replace('-', '−')}) = 0, so ${xMinus(r, 'plain')} is a factor. Synthetic division gives the quotient ${P(quotient)}.`,
        `Factor the quotient: ${P(quotient)} = ${factor([1, -t], 'plain')}${factor([1, -u], 'plain')}.`,
      ],
    }));
  }
  return family({ id: 'a2h_pr_rational_root_cubic', standard: 'A2.7D', secondary: ['A2.7E'], label: 'Rational Root Theorem: factor and find the zeros', versions });
};

/* --------------------------------------------------------- T6 · Long division */

const LONG_DIVISION_HINTS = [
  'Write the dividend in descending powers with a zero for every missing power, so the columns line up.',
  'Divide the leading term of what is left by the leading term of the divisor, multiply back, subtract, and repeat.',
  'Stop when what is left has a lower degree than the divisor: that is the remainder.',
];

const longDivisionQuadratic = () => {
  const versions = [];
  for (const p of [-3, -1, 2]) for (const q of [-4, -2, 1, 3]) for (const a of [1, 2]) for (const b of [-3, 1, 4]) for (const c of [-5, 2]) for (const e of [-3, 0, 2]) {
    const f = ((p * 5 + q * 3 + a * 7 + b + c + e * 2 + 40) % 13) - 6 || 5;
    const divisor = [1, p, q];
    const quotient = [a, b, c];
    const remainder = [e, f];
    const dividend = add(multiply(divisor, quotient), remainder);
    if (dividend.some((value) => Math.abs(value) > 40)) continue;
    versions.push(version({
      prompt: `Divide $${T(dividend)}$ by $${T(divisor)}$. Give the quotient and the remainder.`,
      fields: [
        expressionField('quotient', 'Quotient', K(quotient)),
        expressionField('remainder', 'Remainder', K(remainder)),
      ],
      hints: LONG_DIVISION_HINTS,
      feedback: [
        'Not yet. When you subtract, change the sign of every term you subtract, not only the first.',
        'With a quadratic divisor, the remainder can have an x-term. Stop only when its degree is below two.',
      ],
      solution: ['Long division by a quadratic.', [
        `${P(dividend)} ÷ (${P(divisor)}): the quotient starts ${terms([[a, 'x²']], 'plain')}.`,
        `Subtracting each product and bringing down the next term gives the quotient ${P(quotient)}.`,
        `What is left, ${P(remainder)}, has degree less than two, so it is the remainder.`,
        `Check: (${P(divisor)})(${P(quotient)}) + (${P(remainder)}) = ${P(dividend)}.`,
      ], `Quotient ${P(quotient)}; remainder ${P(remainder)}`, 'Stopping while the remainder still has an x² term, or subtracting only the first term of each product.'],
    }));
  }
  return family({ id: 'a2h_pr_long_division_quadratic', standard: 'A2.7C', label: 'Long division by a quadratic', versions });
};

const longDivisionLinear = () => {
  const versions = [];
  for (const [m, s] of [[2, 1], [2, -1], [3, 1], [3, -1], [2, 3], [3, 2], [2, -3], [3, -2]]) {
    for (const a of [1, 2, 3]) for (const b of [-4, -1, 2, 5]) for (const c of [-3, 1, 4]) {
      const R = ((m * 7 + s * 3 + a * 5 + b * 2 + c + 50) % 15) - 7;
      const divisor = [m, -s];
      const quotient = [a, b, c];
      const dividend = add(multiply(divisor, quotient), [R]);
      versions.push(version({
        prompt: `Use long division to divide $${T(dividend)}$ by $${T(divisor)}$. Give the quotient and the remainder.`,
        fields: [expressionField('quotient', 'Quotient', K(quotient)), numberField('remainder', 'Remainder', R)],
        hints: [
          'Synthetic division needs a divisor x − r, so use long division here.',
          ...LONG_DIVISION_HINTS.slice(1),
        ],
        feedback: [
          'Not yet. Divide each leading term by the whole leading term of the divisor, including its coefficient.',
          'Check by multiplying: divisor × quotient + remainder must give the dividend.',
        ],
        solution: ['Long division by a binomial with a leading coefficient.', [
          `${terms([[m * a, 'x³']], 'plain')} ÷ ${m}x = ${terms([[a, 'x²']], 'plain')}: the first term of the quotient.`,
          `Multiply back, subtract, bring down, and repeat: the quotient is ${P(quotient)}.`,
          R === 0
            ? 'The last subtraction leaves 0: the division is exact, and the remainder is 0.'
            : `The last subtraction leaves ${N(R)}, a constant, so it is the remainder.`,
          `Check: (${P(divisor)})(${P(quotient)})${R === 0 ? '' : ` ${R < 0 ? '−' : '+'} ${Math.abs(R)}`} = ${P(dividend)}.`,
        ], `Quotient ${P(quotient)}; remainder ${String(R).replace('-', '−')}`, `Dividing by x ${s < 0 ? '+' : '−'} ${Math.abs(s)}/${m} with synthetic division and forgetting to divide the quotient by ${m}.`],
      }));
    }
  }
  return family({ id: 'a2h_pr_long_division_linear', standard: 'A2.7C', label: 'Long division by ax − b', versions });
};

/* ------------------------------------------------- T15 · Reasoning (DOK 3) */

const twoConditions = () => {
  const versions = [];
  for (const r of [-2, -1, 1, 2]) for (const s of [-3, -2, -1, 1, 2, 3]) for (const a of range(-5, 5)) for (const b of [-7, -4, -1, 3, 6]) {
    if (s === r) continue;
    const C = -(r ** 3 + a * r * r + b * r);
    if (C === 0 || Math.abs(C) > 40) continue;
    const R = evaluate([1, a, b, C], s);
    if (R === 0 || Math.abs(R) > 90) continue;
    const eq1 = [r * r, r, -(r ** 3) - C];
    const eq2 = [s * s, s, R - s ** 3 - C];
    const line = ([x, y, z]) => `${terms([[x, 'a'], [y, 'b']], 'plain')} = ${String(z).replace('-', '−')}`;
    versions.push(version({
      prompt: `$P(x) = x^{3} + ax^{2} + bx ${C < 0 ? '-' : '+'} ${Math.abs(C)}$ has $${xMinus(r, 'tex')}$ as a factor, and leaves a remainder of $${R}$ when it is divided by $${xMinus(s, 'tex')}$. Find $a$ and $b$.`,
      fields: [numberField('a', 'a', a), numberField('b', 'b', b)],
      hints: [
        'Each condition is one equation. A factor x − r means P(r) is zero; a remainder on division by x − s means P(s) equals that remainder.',
        'Substitute each value into P(x). Each equation is linear in a and b.',
        'Solve the two equations together, by elimination or substitution.',
      ],
      feedback: [
        'Not yet. Check that you used the zero of each divisor: for x + c, substitute −c.',
        'Substitute your a and b back into P(x) and test both conditions.',
      ],
      solution: ['Two conditions give two linear equations.', [
        `Factor ${xMinus(r, 'plain')}: P(${String(r).replace('-', '−')}) = 0 gives ${line(eq1)}.`,
        `Remainder ${String(R).replace('-', '−')} on division by ${xMinus(s, 'plain')}: P(${String(s).replace('-', '−')}) = ${String(R).replace('-', '−')} gives ${line(eq2)}.`,
        `Solving the system: a = ${String(a).replace('-', '−')} and b = ${String(b).replace('-', '−')}.`,
        `Check: P(x) = ${P([1, a, b, C])}, P(${String(r).replace('-', '−')}) = 0 and P(${String(s).replace('-', '−')}) = ${String(R).replace('-', '−')}.`,
      ], `a = ${String(a).replace('-', '−')}, b = ${String(b).replace('-', '−')}`, 'Setting both values of P equal to zero, or substituting the number written in the divisor instead of its zero.'],
    }));
  }
  return family({ id: 'a2h_pr_two_conditions', standard: 'A2.7D', label: 'Two conditions, two unknowns', dok: 3, band: 4, versions });
};

const buildPolynomial = () => {
  const versions = [];
  for (const r1 of range(-5, 5)) for (const r2 of range(-5, 5)) for (const r3 of range(-5, 5)) for (const A of [-2, -1, 2, 3]) {
    if (!(r1 < r2 && r2 < r3) || [r1, r2, r3].includes(0)) continue;
    const coefficients = [A, ...multiplyAll([1, -r1], [1, -r2], [1, -r3]).slice(1).map((value) => A * value)];
    if (coefficients.some((value) => Math.abs(value) > 90)) continue;
    const y0 = coefficients[3];
    versions.push(version({
      prompt: `Write the cubic function with zeros $${r1}$, $${r2}$ and $${r3}$ whose graph passes through $(0, ${y0})$. Give its leading coefficient, and write $P(x)$ in standard form.`,
      fields: [numberField('a', 'Leading coefficient', A), expressionField('standard', 'P(x) in standard form', K(coefficients), { accepted: [`P(x)=${K(coefficients)}`, `y=${K(coefficients)}`] })],
      hints: [
        'Each zero r gives a factor x − r, so P(x) = a(x − r₁)(x − r₂)(x − r₃) for some number a.',
        'The point on the y-axis fixes a: substitute x = zero and set the result equal to its y-value.',
        'Multiply the factors out and distribute a to write standard form.',
      ],
      feedback: [
        'Not yet. A zero of −c comes from the factor x + c.',
        'Check that your P(0) equals the y-value of the given point.',
      ],
      solution: ['Zeros give factors; one point gives the leading coefficient.', [
        `P(x) = a${factor([1, -r1], 'plain')}${factor([1, -r2], 'plain')}${factor([1, -r3], 'plain')}.`,
        `P(0) = a · ${-r1 * -r2 * -r3}`.replace('· -', '· (−') + (-r1 * -r2 * -r3 < 0 ? ')' : '') + ` = ${String(y0).replace('-', '−')}, so a = ${String(A).replace('-', '−')}.`,
        `Expand: ${factor([1, -r1], 'plain')}${factor([1, -r2], 'plain')}${factor([1, -r3], 'plain')} = ${P(multiplyAll([1, -r1], [1, -r2], [1, -r3]))}.`,
        `Multiply by ${String(A).replace('-', '−')}: P(x) = ${P(coefficients)}.`,
      ], `a = ${String(A).replace('-', '−')}; P(x) = ${P(coefficients)}`, 'Writing the factor of a zero r as x + r, or forgetting the leading coefficient a.'],
    }));
  }
  return family({ id: 'a2h_pr_build_polynomial', standard: 'A2.7D', secondary: ['A2.7B'], label: 'Build a cubic from its zeros and a point', dok: 3, band: 4, versions });
};

export const POLYNOMIAL_FAMILIES = Object.freeze({
  gcfCubes, binomialCubes, quadraticForm, quadraticFormAc, grouping,
  syntheticQuartic, syntheticCubic, factorFindK, remainderFindK, givenFactor, rationalRootCubic,
  longDivisionQuadratic, longDivisionLinear, twoConditions, buildPolynomial,
});
