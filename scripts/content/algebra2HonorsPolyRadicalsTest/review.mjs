/*
 * THE REVIEW BEFORE THE ALGEBRA II HONORS POLYNOMIALS & RADICALS UNIT TEST.
 *
 * Nineteen review tasks: at least one for every target of the Test blueprint (and both families of
 * a target where they ask different things), in the order the Test asks them.
 * Every task is worked in stages, so the box a student misses points at the
 * step that went wrong: the GCF before the cubes, the u-factoring before the
 * x-factoring, P(r) in terms of k before k, the candidates before the solution
 * set. Each one carries three hints, a "Let's back up" step, and a worked
 * solution naming the usual mistake. The answers are worked out by hand below
 * and checked by tests/platform/algebra2HonorsPolynomialsRadicalsTest.test.mjs.
 *
 * The review is graded for mastery, not for the grade: a student needs 80% of
 * it to unlock the Test (assessmentPolicy.review.minimumMastery).
 */
import '../../lib/operatorLoadGuard.mjs';
import { teks, number, expression, simplest, choice, backUp, review, sortBoard } from '../lib/lessonKit.mjs';

const factored = (id, label, answer) => expression(id, label, answer, { gradingMode: 'factoredForm' });
const set = (id, label, answer) => ({ id, label, answer, inputProfile: 'set' });

const task = ({ id, standard, secondary = [], dok = 2, actions = ['multipleResponses'], prompt, responses, hints, scaffold, solution, extra = {} }) => ({
  questionId: `a2h-prt-review-${id}`,
  ...teks(standard, ...secondary),
  studentActions: actions,
  dok,
  difficultyBand: dok >= 3 ? 4 : 3,
  prompt,
  ...(responses ? { responses } : {}),
  ...extra,
  hints,
  ...(scaffold ? { scaffold } : {}),
  solutionReview: review(...solution),
  questionWeight: 1,
});

export const REVIEW_TASKS = [
  task({
    id: 1,
    standard: 'A2.7E',
    actions: ['sortIntoCategories'],
    prompt: 'Plan before you factor. Sort each polynomial by the FIRST step of factoring it completely.',
    extra: sortBoard([
      { id: 'gcf', label: 'Take out a GCF first', cards: [['a', '3x⁴ + 24x'], ['b', '5x³ − 45x']] },
      { id: 'cubes', label: 'Sum or difference of cubes', cards: [['c', '27x³ − 8'], ['d', 'x³ + 64']] },
      { id: 'quadform', label: 'Quadratic form (substitute u)', cards: [['e', 'x⁴ − 13x² + 36'], ['f', 'x⁶ + 7x³ − 8']] },
      { id: 'grouping', label: 'Four terms: factor by grouping', cards: [['g', 'x³ + 2x² − 9x − 18'], ['h', '3x³ − x² + 12x − 4']] },
    ], ['e', 'a', 'g', 'c', 'f', 'h', 'b', 'd']),
    hints: [
      'Always look for a greatest common factor before anything else.',
      'Two terms that are perfect cubes, such as 27x³ and 8, are a sum or difference of cubes.',
      'Compare the exponents: when one is twice the other, as in x⁴ and x², the polynomial is in quadratic form.',
    ],
    solution: [
      'GCF first; then count the terms and compare the exponents.',
      [
        'GCF first: 3x⁴ + 24x = 3x(x³ + 8) and 5x³ − 45x = 5x(x² − 9).',
        'Cubes: 27x³ − 8 = (3x)³ − 2³ and x³ + 64 = x³ + 4³.',
        'Quadratic form: x⁴ − 13x² + 36 is u² − 13u + 36 with u = x², and x⁶ + 7x³ − 8 is u² + 7u − 8 with u = x³.',
        'Grouping: x³ + 2x² − 9x − 18 = x²(x + 2) − 9(x + 2), and 3x³ − x² + 12x − 4 = x²(3x − 1) + 4(3x − 1).',
      ],
      'GCF: 3x⁴ + 24x, 5x³ − 45x · Cubes: 27x³ − 8, x³ + 64 · Quadratic form: x⁴ − 13x² + 36, x⁶ + 7x³ − 8 · Grouping: the two four-term polynomials',
      'Sorting 3x⁴ + 24x as a sum of cubes: it becomes one after the GCF 3x is taken out, so the GCF is the first step.',
    ],
  }),
  task({
    id: 2,
    standard: 'A2.7E',
    prompt: 'Factor completely: $54x^{4} - 16x$.',
    responses: [
      expression('gcf', 'The greatest common factor', '2x'),
      expression('left', 'What is left after taking out the GCF', '27x^3-8'),
      factored('complete', 'Factored completely', '2x(3x-2)(9x^2+6x+4)'),
    ],
    hints: [
      'Both coefficients are even, and both terms contain x.',
      'What is left is a difference of two cubes: (3x)³ − 2³.',
      'a³ − b³ = (a − b)(a² + ab + b²): the middle sign of the trinomial is the opposite of the binomial’s sign.',
    ],
    scaffold: backUp('Which pattern factors a³ − b³?', ['(a − b)(a² + ab + b²)', '(a − b)(a² − ab + b²)'], '(a − b)(a² + ab + b²)'),
    solution: [
      'GCF first, then the difference of cubes.',
      [
        'GCF: 54x⁴ − 16x = 2x(27x³ − 8).',
        '27x³ − 8 = (3x)³ − 2³, so a = 3x and b = 2.',
        'a³ − b³ = (a − b)(a² + ab + b²) = (3x − 2)(9x² + 6x + 4).',
        'The trinomial 9x² + 6x + 4 does not factor over the integers.',
      ],
      '2x(3x − 2)(9x² + 6x + 4)',
      'Writing (3x − 2)(9x² − 6x + 4): in a³ − b³ the trinomial’s middle sign is +, the opposite of the binomial’s.',
    ],
  }),
  task({
    id: 3,
    standard: 'A2.7E',
    prompt: 'Factor completely over the integers: $x^{4} - 5x^{2} - 36$.',
    responses: [
      factored('inU', 'With u = x², factor u² − 5u − 36', '(u-9)(u+4)'),
      factored('complete', 'Back in x, factored completely', '(x-3)(x+3)(x^2+4)'),
    ],
    hints: [
      'x⁴ is the square of x², so let u stand for x².',
      'Find two numbers whose product is the constant term and whose sum is the middle coefficient.',
      'After you replace u with x², check whether either factor is a difference of squares.',
    ],
    scaffold: backUp('With u = x², the polynomial x⁴ − 5x² − 36 becomes…', ['u² − 5u − 36', 'u⁴ − 5u − 36'], 'u² − 5u − 36'),
    solution: [
      'Substitute u = x², factor the trinomial, then keep factoring.',
      [
        'With u = x²: u² − 5u − 36.',
        '−9 · 4 = −36 and −9 + 4 = −5, so u² − 5u − 36 = (u − 9)(u + 4).',
        'Back in x: (x² − 9)(x² + 4).',
        'x² − 9 = (x − 3)(x + 3) is a difference of squares; x² + 4 is a sum of squares and is prime.',
      ],
      '(x − 3)(x + 3)(x² + 4)',
      'Stopping at (x² − 9)(x² + 4): x² − 9 still factors.',
    ],
  }),
  task({
    id: 4,
    standard: 'A2.7E',
    prompt: 'Factor completely by grouping: $2x^{3} + 3x^{2} - 18x - 27$.',
    responses: [
      factored('grouped', 'After grouping, the product of two factors', '(2x+3)(x^2-9)'),
      factored('complete', 'Factored completely', '(2x+3)(x-3)(x+3)'),
    ],
    hints: [
      'Group the first two terms and the last two terms.',
      'Take a negative common factor out of the second pair so the two binomials match.',
      'Check whether the factor left over is a difference of squares.',
    ],
    scaffold: backUp('What is the GCF of −18x − 27 that makes the binomial match 2x + 3?', ['−9', '9'], '−9'),
    solution: [
      'Group in pairs, take out the common binomial, then keep factoring.',
      [
        'x²(2x + 3) − 9(2x + 3).',
        'The common binomial is 2x + 3: (2x + 3)(x² − 9).',
        'x² − 9 = (x − 3)(x + 3).',
      ],
      '(2x + 3)(x − 3)(x + 3)',
      'Taking out +9 from the last pair gives 9(−2x − 3), which does not match 2x + 3.',
    ],
  }),
  task({
    id: 5,
    standard: 'A2.7C',
    secondary: ['A2.7D'],
    actions: ['syntheticDivision'],
    prompt: 'Use synthetic division to divide $P(x) = 2x^{4} - 7x^{3} + 9x - 4$ by $x - 3$. A missing power needs a 0. Then read the bottom row: give the quotient and $P(3)$, and decide whether $x - 3$ is a factor of $P(x)$.',
    extra: { polynomial: { dividend: [2, -7, 0, 9, -4], candidateRoot: 3, ask: ['quotient', 'value', 'factor'] } },
    hints: [
      'Write every power of x from the highest down, with a zero for each missing term.',
      'Divide by x − r with r in the box: for x − 3 that is positive three.',
      'Bring the first coefficient down; then multiply by r, add, and repeat. The last number is the remainder.',
    ],
    scaffold: backUp('Dividing by x − 3, which number goes in the synthetic division box?', ['3', '−3'], '3'),
    solution: [
      'Write a zero for the missing x² term, then divide by r = 3.',
      [
        'Coefficients: 2, −7, 0, 9, −4. The 0 holds the place of the missing x² term.',
        'Bring down 2. 2·3 = 6, −7 + 6 = −1. −1·3 = −3, 0 − 3 = −3. −3·3 = −9, 9 − 9 = 0. 0·3 = 0, −4 + 0 = −4.',
        'Bottom row: 2, −1, −3, 0 | −4. The quotient is one degree lower: 2x³ − x² − 3x + 0.',
        'The remainder −4 is P(3), and it is not zero, so x − 3 is not a factor.',
      ],
      'Quotient 2x³ − x² − 3x, remainder −4; x − 3 is not a factor.',
      'Leaving out the 0 for x²: every later number shifts one place and the quotient is wrong.',
    ],
  }),
  task({
    id: 6,
    standard: 'A2.7D',
    secondary: ['A2.7C'],
    prompt: '(a) Find $k$ so that $x + 2$ is a factor of $P(x) = x^{3} + kx^{2} - 4x - 12$, then factor $P(x)$ completely. (b) When $Q(x) = 2x^{3} + kx^{2} - 3x + 5$ is divided by $x - 2$, the remainder is $11$. Find $k$.',
    responses: [
      expression('pAtR', '(a) P(−2), in terms of k', '4k-12', { gradingMode: 'equivalentExpression' }),
      number('kFactor', '(a) k', 3),
      factored('complete', '(a) P(x) factored completely', '(x+2)(x-2)(x+3)'),
      expression('qAtR', '(b) Q(2), in terms of k', '4k+15', { gradingMode: 'equivalentExpression' }),
      number('kRemainder', '(b) k', -1),
    ],
    hints: [
      'Factor Theorem: x − r is a factor exactly when P(r) = 0. For x + 2, r is negative two.',
      'Remainder Theorem: the remainder when dividing by x − r is the value of the polynomial at r.',
      'Substitute, simplify to an expression in k, and set it equal to what the theorem requires.',
    ],
    scaffold: backUp('x + 2 is a factor of P(x) exactly when…', ['P(−2) = 0', 'P(2) = 0'], 'P(−2) = 0'),
    solution: [
      'Evaluate at r: zero for a factor, the remainder for a remainder.',
      [
        '(a) P(−2) = −8 + 4k + 8 − 12 = 4k − 12. Set 4k − 12 = 0: k = 3.',
        'P(x) = x³ + 3x² − 4x − 12 = x²(x + 3) − 4(x + 3) = (x + 3)(x² − 4) = (x + 2)(x − 2)(x + 3).',
        '(b) Q(2) = 16 + 4k − 6 + 5 = 4k + 15. Set 4k + 15 = 11: k = −1.',
      ],
      '(a) k = 3, P(x) = (x + 2)(x − 2)(x + 3); (b) k = −1',
      'Evaluating at r = 2 for the factor x + 2: the factor x − r has r = −2.',
    ],
  }),
  task({
    id: 7,
    standard: 'A2.7E',
    secondary: ['A2.7D'],
    prompt: 'Let $P(x) = 2x^{3} - 5x^{2} - 4x + 3$. List the possible rational zeros, show that $x = 3$ is a zero, then factor $P(x)$ completely and list all of its zeros.',
    responses: [
      set('candidates', 'Possible rational zeros p/q, as a set', '{±1, ±3, ±1/2, ±3/2}'),
      expression('quotient', 'Quotient after dividing by x − 3', '2x^2+x-1', { gradingMode: 'equivalentExpression' }),
      factored('complete', 'P(x) factored completely', '(x-3)(2x-1)(x+1)'),
      set('zeros', 'All zeros of P(x), as a set', '{-1, 1/2, 3}'),
    ],
    hints: [
      'p is a factor of the constant term and q is a factor of the leading coefficient.',
      'Divide by x − 3 with synthetic division: a remainder of zero confirms the zero.',
      'Factor the quadratic quotient, then set every factor equal to zero.',
    ],
    scaffold: backUp('In the Rational Root Theorem, p divides…', ['the constant term', 'the leading coefficient'], 'the constant term'),
    solution: [
      'Rational Root Theorem, synthetic division, then factor the quotient.',
      [
        'p divides 3: ±1, ±3. q divides 2: ±1, ±2. So p/q is ±1, ±3, ±1/2, ±3/2.',
        'Synthetic division by 3: 2, −5 + 6 = 1, −4 + 3 = −1, 3 − 3 = 0. The remainder is 0, so 3 is a zero.',
        'The quotient is 2x² + x − 1 = (2x − 1)(x + 1).',
        'P(x) = (x − 3)(2x − 1)(x + 1), so the zeros are 3, 1/2 and −1.',
      ],
      'P(x) = (x − 3)(2x − 1)(x + 1); zeros {−1, 1/2, 3}',
      'Giving 2 as a zero of 2x − 1: the zero is the x that makes 2x − 1 = 0, which is 1/2.',
    ],
  }),
  task({
    id: 8,
    standard: 'A2.7C',
    actions: ['dividePolynomial'],
    prompt: 'Divide $3x^{4} - 2x^{3} + x - 5$ by $x^{2} + 1$. With a quadratic divisor the remainder can be linear: stop when its degree is less than 2.',
    extra: { polynomial: { dividend: [3, -2, 0, 1, -5], divisor: [1, 0, 1] } },
    hints: [
      'Write the dividend with a zero for the missing x² term, and the divisor x² + 1 as x² + 0x + 1.',
      'Each step divides the leading term of what is left by x², then multiplies and SUBTRACTS.',
      'Stop when what is left has a lower degree than the divisor: that is the remainder.',
    ],
    scaffold: backUp('Dividing by x² + 1, the division stops when the remainder’s degree is…', ['less than 2', 'zero'], 'less than 2'),
    solution: [
      'Divide leading terms, multiply, subtract, repeat.',
      [
        '3x⁴ ÷ x² = 3x². Subtract 3x⁴ + 3x²: left −2x³ − 3x² + x − 5.',
        '−2x³ ÷ x² = −2x. Subtract −2x³ − 2x: left −3x² + 3x − 5.',
        '−3x² ÷ x² = −3. Subtract −3x² − 3: left 3x − 2, of degree 1 < 2.',
        'Check: (x² + 1)(3x² − 2x − 3) + 3x − 2 = 3x⁴ − 2x³ + x − 5.',
      ],
      'Quotient 3x² − 2x − 3, remainder 3x − 2',
      'Adding instead of subtracting the product: −2x³ − 2x subtracted from −2x³ − 3x² + x leaves +3x, not −x.',
    ],
  }),
  task({
    id: '8b',
    standard: 'A2.7C',
    actions: ['dividePolynomial'],
    prompt: 'Synthetic division needs a divisor of the form $x - r$. For $2x + 1$, use long division: divide $4x^{3} + 8x^{2} - x + 3$ by $2x + 1$.',
    extra: { polynomial: { dividend: [4, 8, -1, 3], divisor: [2, 1] } },
    hints: [
      'Divide the leading terms first: the first quotient term is the x³ term divided by the x term.',
      'Multiply that quotient term by the whole divisor, subtract, bring down the next term, and repeat.',
      'The remainder is a number, because the divisor has degree one.',
    ],
    scaffold: backUp('The first term of the quotient of 4x³ + 8x² − x + 3 by 2x + 1 is…', ['2x²', '4x²'], '2x²'),
    solution: [
      'Long division by a linear divisor whose leading coefficient is not 1.',
      [
        '4x³ ÷ 2x = 2x². Subtract 4x³ + 2x²: left 6x² − x + 3.',
        '6x² ÷ 2x = 3x. Subtract 6x² + 3x: left −4x + 3.',
        '−4x ÷ 2x = −2. Subtract −4x − 2: left 5.',
        'Check: (2x + 1)(2x² + 3x − 2) + 5 = 4x³ + 8x² − x − 2 + 5.',
      ],
      'Quotient 2x² + 3x − 2, remainder 5',
      'Subtracting only the first term at each step: subtract the whole product of the new quotient term and 2x + 1.',
    ],
  }),
  task({
    id: 9,
    standard: 'A2.7G',
    prompt: 'Simplify. (a) $\\sqrt{72x^{6}y^{5}}$, where $x$ can be any real number and $y \\ge 0$. (b) $\\sqrt[3]{-54a^{7}b^{3}}$.',
    responses: [
      simplest('even', '(a) Simplest radical form', '6|x^3|y^2√(2y)'),
      simplest('odd', '(b) Simplest radical form', '-3a^2b∛(2a)'),
    ],
    hints: [
      'Split the radicand into the largest perfect square (or cube) and what is left.',
      'An even root of a variable to an odd power, such as √(x⁶) = |x³|, needs an absolute value; an odd root never does.',
      'The cube root of a negative number is negative.',
    ],
    scaffold: backUp('For any real x, √(x⁶) equals…', ['|x³|', 'x³'], '|x³|'),
    solution: [
      'Take out perfect powers; use absolute value only for an even root that could be negative.',
      [
        '(a) 72x⁶y⁵ = 36 · x⁶ · y⁴ · 2y, and √36 = 6, √(x⁶) = |x³|, √(y⁴) = y².',
        'So √(72x⁶y⁵) = 6|x³|y²√(2y). y² is never negative, so it needs no absolute value.',
        '(b) −54a⁷b³ = −27 · a⁶ · b³ · 2a, and ∛(−27) = −3, ∛(a⁶) = a², ∛(b³) = b.',
        'So ∛(−54a⁷b³) = −3a²b∛(2a).',
      ],
      '(a) 6|x³|y²√(2y); (b) −3a²b∛(2a)',
      'Writing 6x³y²√(2y): x³ is negative when x is, but a square root is never negative.',
    ],
  }),
  task({
    id: 10,
    standard: 'A2.7G',
    prompt: 'Rationalize each denominator and simplify. (a) $\\dfrac{2 + \\sqrt{3}}{4 - \\sqrt{3}}$ (b) $\\dfrac{6}{\\sqrt[3]{4}}$',
    responses: [
      expression('conjugate', '(a) Multiply the numerator and the denominator by', '4+√3'),
      number('denominator', '(a) The new denominator', 13),
      simplest('ratio', '(a) Simplest form', '(11+6√3)/13'),
      simplest('cube', '(b) Simplest form', '3∛2'),
    ],
    hints: [
      'The conjugate of a − √b is a + √b, and a conjugate pair multiplies to a − b with the radical gone.',
      'For a cube root in the denominator, multiply by the cube root that completes a perfect cube.',
      'Reduce at the end: a factor common to every term of the numerator and the denominator cancels.',
    ],
    scaffold: backUp('∛4 times which cube root gives a whole number?', ['∛2', '∛4'], '∛2'),
    solution: [
      'A conjugate for a square-root binomial; the missing factor for a cube root.',
      [
        '(a) Multiply by (4 + √3)/(4 + √3). Denominator: 16 − 3 = 13.',
        'Numerator: (2 + √3)(4 + √3) = 8 + 2√3 + 4√3 + 3 = 11 + 6√3.',
        '(b) ∛4 · ∛2 = ∛8 = 2, so multiply by ∛2/∛2: 6∛2/2.',
        '6∛2/2 = 3∛2.',
      ],
      '(a) (11 + 6√3)/13; (b) 3∛2',
      'Multiplying 6/∛4 by ∛4/∛4: the denominator becomes ∛16, which is still not a whole number.',
    ],
  }),
  task({
    id: 11,
    standard: 'A2.7G',
    prompt: 'Multiply and simplify. (a) $(2\\sqrt{3} - \\sqrt{5})(\\sqrt{3} + 4\\sqrt{5})$ (b) $(3 - 2\\sqrt{2})^{2}$',
    responses: [
      simplest('product', '(a) Simplest form', '7√15-14'),
      simplest('square', '(b) Simplest form', '17-12√2'),
    ],
    hints: [
      'Multiply every term of the first factor by every term of the second.',
      '√a · √a = a, and √a · √b = √(ab).',
      'Squaring a binomial gives three terms: the square, twice the product, the square. Do not drop the middle term.',
    ],
    scaffold: backUp('(3 − 2√2)² equals…', ['9 − 12√2 + 8', '9 + 8'], '9 − 12√2 + 8'),
    solution: [
      'Distribute every term, then combine like radicals and whole numbers.',
      [
        '(a) 2√3·√3 = 6, 2√3·4√5 = 8√15, −√5·√3 = −√15, −√5·4√5 = −20.',
        '6 − 20 + 8√15 − √15 = −14 + 7√15.',
        '(b) (3 − 2√2)² = 9 − 2·3·2√2 + (2√2)² = 9 − 12√2 + 8.',
        '= 17 − 12√2.',
      ],
      '(a) 7√15 − 14; (b) 17 − 12√2',
      'Squaring term by term, (3 − 2√2)² = 9 + 8: the middle term −12√2 is lost.',
    ],
  }),
  task({
    id: 12,
    standard: 'A2.7G',
    prompt: '(a) Evaluate exactly: $\\left(\\dfrac{8}{27}\\right)^{-\\frac{2}{3}}$. (b) Simplify, with positive exponents only: $\\left(16x^{-8}y^{4}\\right)^{\\frac{3}{4}}$. Assume $x > 0$ and $y > 0$.',
    responses: [
      number('value', '(a) Exact value', '9/4'),
      expression('monomial', '(b) Simplified, positive exponents', '8y^3/x^6'),
    ],
    hints: [
      'A negative exponent means the reciprocal.',
      'The denominator of the exponent is the root and the numerator is the power: take the root first, while the numbers are small.',
      'Raise each factor to the power, multiplying the exponents.',
    ],
    scaffold: backUp('(8/27)^(1/3) equals…', ['2/3', '8/9'], '2/3'),
    solution: [
      'Reciprocal for the negative sign; root, then power.',
      [
        '(a) (8/27)^(−2/3) = (27/8)^(2/3).',
        '∛(27/8) = 3/2, and (3/2)² = 9/4.',
        '(b) 16^(3/4) = (∜16)³ = 2³ = 8; (x⁻⁸)^(3/4) = x⁻⁶; (y⁴)^(3/4) = y³.',
        '8x⁻⁶y³ = 8y³/x⁶.',
      ],
      '(a) 9/4; (b) 8y³/x⁶',
      'Making the answer negative because the exponent is negative: a negative exponent gives a reciprocal, not a negative number.',
    ],
  }),
  task({
    id: 13,
    standard: 'A2.7G',
    prompt: 'Write each as a single power of $x$, with the exponent in lowest terms. Assume $x > 0$. (a) $\\sqrt[3]{x^{2}} \\cdot \\sqrt[4]{x^{3}}$ (b) $\\dfrac{\\sqrt[4]{x^{3}}}{\\sqrt[3]{x}}$',
    responses: [
      expression('product', '(a) A single power of x', 'x^(17/12)'),
      expression('quotient', '(b) A single power of x', 'x^(5/12)'),
    ],
    hints: [
      'Rewrite each radical as a power: the index is the denominator of the exponent.',
      'Multiplying powers of x adds the exponents; dividing subtracts them.',
      'Use a common denominator to add or subtract the fractions.',
    ],
    scaffold: backUp('∛(x²) written with a rational exponent is…', ['x^(2/3)', 'x^(3/2)'], 'x^(2/3)'),
    solution: [
      'Radicals to rational exponents, then the exponent rules.',
      [
        '∛(x²) = x^(2/3), ∜(x³) = x^(3/4), ∛x = x^(1/3).',
        '(a) 2/3 + 3/4 = 8/12 + 9/12 = 17/12.',
        '(b) 3/4 − 1/3 = 9/12 − 4/12 = 5/12.',
      ],
      '(a) x^(17/12); (b) x^(5/12)',
      'Writing ∜(x³) as x^(4/3): the index is the denominator, so it is x^(3/4).',
    ],
  }),
  task({
    id: 14,
    standard: 'A2.7H',
    secondary: ['A2.4G'],
    prompt: '(a) Solve $\\sqrt{x + 7} + 5 = x$. (b) Solve $\\sqrt{x + 5} - \\sqrt{x} = 1$. Check every candidate in the ORIGINAL equation.',
    responses: [
      set('candidatesA', '(a) Candidates after squaring, as a set', '{2, 9}'),
      set('solutionsA', '(a) Solution set', '{9}'),
      choice('justifyA', '(a) Justify: why is 2 not a solution?', [
        'Substituting 2 gives √9 + 5 = 8, which is not 2',
        'A solution of a radical equation cannot be even',
        'Squaring both sides never gives a real solution',
      ], 'Substituting 2 gives √9 + 5 = 8, which is not 2'),
      number('rootB', '(b) After squaring once and isolating, √x equals', 2),
      set('solutionsB', '(b) Solution set', '{4}'),
    ],
    hints: [
      'Isolate the radical before you square: square a side that is ONLY a radical.',
      'With two radicals, put one on each side, square, isolate the radical that is left, and square again.',
      'Squaring can create extraneous candidates: substitute each one into the original equation.',
    ],
    scaffold: backUp('Before squaring √(x + 7) + 5 = x, the first step is to…', ['subtract 5 from both sides', 'square both sides'], 'subtract 5 from both sides'),
    solution: [
      'Isolate, square, solve, and check every candidate.',
      [
        '(a) √(x + 7) = x − 5. Square: x + 7 = x² − 10x + 25, so x² − 11x + 18 = 0 = (x − 2)(x − 9).',
        'Check 9: √16 + 5 = 9 ✓. Check 2: √9 + 5 = 8 ≠ 2, so 2 is extraneous.',
        '(b) √(x + 5) = 1 + √x. Square: x + 5 = 1 + 2√x + x, so 4 = 2√x and √x = 2.',
        'x = 4. Check: √9 − √4 = 3 − 2 = 1 ✓.',
      ],
      '(a) {9} (2 is extraneous); (b) {4}',
      'Keeping both candidates in (a): x = 2 makes the right side x − 5 negative, but a square root is never negative.',
    ],
  }),
  task({
    id: 15,
    standard: 'A2.7H',
    secondary: ['A2.4F'],
    prompt: 'Solve over the real numbers. (a) $2(x - 1)^{\\frac{2}{3}} - 5 = 13$ (b) $(2x + 1)^{\\frac{3}{2}} = 27$',
    responses: [
      set('evenNumerator', '(a) Solution set', '{-26, 28}'),
      set('evenRoot', '(b) Solution set', '{4}'),
    ],
    hints: [
      'Isolate the power first.',
      'Raise both sides to the reciprocal exponent.',
      'An even numerator (a square) gives a ± case; an even denominator (a square root) allows only a base that is not negative.',
    ],
    scaffold: backUp('If (x − 1)^(2/3) = 9, then x − 1 equals…', ['±27', '27 only'], '±27'),
    solution: [
      'Isolate, raise to the reciprocal power, and watch for ± or a domain.',
      [
        '(a) 2(x − 1)^(2/3) = 18, so (x − 1)^(2/3) = 9.',
        'The numerator 2 is a square: (x − 1) = ±9^(3/2) = ±27, since √9 = 3 and 3³ = 27.',
        'x = 1 + 27 = 28 or x = 1 − 27 = −26.',
        '(b) Raise to the 2/3 power: 2x + 1 = 27^(2/3) = 3² = 9. The base of a square root cannot be negative, so there is no ± case: x = 4.',
      ],
      '(a) {−26, 28}; (b) {4}',
      'Forgetting the ± in (a): both 28 and −26 make (x − 1)² = 729, so both are solutions.',
    ],
  }),
  task({
    id: 16,
    standard: 'A2.6B',
    secondary: ['A2.7H'],
    prompt: 'Solve. (a) $\\sqrt[3]{2x - 5} + 4 = 1$ (b) $\\sqrt[3]{x^{2} + 4} = \\sqrt[3]{5x - 2}$',
    responses: [
      number('single', '(a) x', -11),
      set('pair', '(b) Solution set', '{2, 3}'),
    ],
    hints: [
      'Isolate the cube root, then cube both sides.',
      'A cube root can be negative, so a negative right side is not a sign of no solution.',
      'When a cube root equals a cube root, cube both sides to set the radicands equal.',
    ],
    scaffold: backUp('∛(2x − 5) = −3 has…', ['one solution', 'no solution'], 'one solution'),
    solution: [
      'Isolate and cube. Cubing never creates an extraneous solution.',
      [
        '(a) ∛(2x − 5) = −3. Cube: 2x − 5 = −27, so x = −11.',
        'Check: ∛(−27) + 4 = −3 + 4 = 1 ✓.',
        '(b) Cube: x² + 4 = 5x − 2, so x² − 5x + 6 = 0 = (x − 2)(x − 3).',
        'Check: x = 2 gives ∛8 = ∛8, and x = 3 gives ∛13 = ∛13.',
      ],
      '(a) x = −11; (b) {2, 3}',
      'Deciding ∛(2x − 5) = −3 has no solution: that is true of a square root, but a cube root of a negative number is negative.',
    ],
  }),
  task({
    id: 17,
    standard: 'A2.7D',
    secondary: ['A2.7C', 'A2.7E'],
    dok: 3,
    prompt: '(a) $P(x) = x^{3} + ax^{2} + bx - 6$ has $x - 1$ as a factor, and leaves a remainder of $-12$ when it is divided by $x + 2$. Find $a$ and $b$. (b) The table shows values of a cubic $Q(x)$. Read its zeros from the table, use $Q(0)$ to find its leading coefficient, and write $Q(x)$ in standard form.',
    responses: [
      number('a', '(a) a', 2),
      number('b', '(a) b', 3),
      set('zeros', '(b) The zeros of Q, as a set', '{-2, 1, 3}'),
      number('leading', '(b) Leading coefficient', 2),
      expression('standard', '(b) Q(x) in standard form', '2x^3-4x^2-10x+12', { acceptedAnswers: ['Q(x)=2x^3-4x^2-10x+12', 'y=2x^3-4x^2-10x+12'] }),
    ],
    extra: {
      table: {
        columns: [{ key: 'x', label: 'x' }, { key: 'qx', label: 'Q(x)' }],
        rows: [[-3, -48], [-2, 0], [-1, 16], [0, 12], [1, 0], [2, -8], [3, 0], [4, 36]].map(([x, qx]) => ({ x, qx })),
      },
    },
    hints: [
      'Each condition is one equation: the Factor Theorem gives one and the Remainder Theorem gives another.',
      'Solve the two equations in a and b together, by elimination or substitution.',
      'A cubic with zeros r, s and t is a(x − r)(x − s)(x − t). The zeros are where the table shows zero, and the value at zero fixes a.',
    ],
    scaffold: backUp('x − 1 is a factor of P(x). Which equation does that give?', ['P(1) = 0', 'P(−1) = 0'], 'P(1) = 0'),
    solution: [
      'Turn each condition into an equation; a table’s zeros give the factors and one more value fixes the leading coefficient.',
      [
        '(a) P(1) = 1 + a + b − 6 = 0, so a + b = 5.',
        'P(−2) = −8 + 4a − 2b − 6 = −12, so 4a − 2b = 2, that is 2a − b = 1.',
        'Add: 3a = 6, so a = 2 and b = 3. Check: P(1) = 1 + 2 + 3 − 6 = 0 ✓.',
        '(b) The table shows Q = 0 at −2, 1 and 3, so Q(x) = a(x + 2)(x − 1)(x − 3). Q(0) = a · 2 · (−1) · (−3) = 6a = 12, so a = 2.',
        '(x + 2)(x − 1) = x² + x − 2, and (x² + x − 2)(x − 3) = x³ − 2x² − 5x + 6.',
        'Times 2: 2x³ − 4x² − 10x + 12. Check against the table: Q(2) = 16 − 16 − 20 + 12 = −8 ✓.',
      ],
      '(a) a = 2, b = 3; (b) zeros {−2, 1, 3}, Q(x) = 2x³ − 4x² − 10x + 12',
      'Writing the factors as (x − 2)(x + 1)(x + 3): a zero r gives the factor x − r, so the zero −2 gives x + 2.',
    ],
  }),
  task({
    id: 18,
    standard: 'A2.7H',
    secondary: ['A2.7G'],
    prompt: 'Model a real-world scenario. Accident investigators estimate a car’s speed from its skid marks with the model $s = \\sqrt{24d}$, where $s$ is the speed in miles per hour and $d$ is the length of the skid in feet. (a) A car left a 150-foot skid. How fast was it going? (b) A driver says they were going 36 mph. How long a skid does the model predict? (c) To double the speed, how many times as long is the skid?',
    responses: [
      number('speed', '(a) Speed, in miles per hour', 60),
      number('skid', '(b) Length of the skid, in feet', 54),
      number('times', '(c) The skid is this many times as long', 4),
    ],
    hints: [
      'For a given skid length, substitute it for d and simplify the square root.',
      'For a given speed, substitute it for s, square both sides, and solve for d. Check the answer in the model.',
      'Speed is the square root of a multiple of d: think about what squaring a doubled speed does.',
    ],
    scaffold: backUp('To solve 36 = √(24d) for d, the first step is to…', ['square both sides', 'divide both sides by 24'], 'square both sides'),
    solution: [
      'Evaluate the model for a speed; solve the radical equation for a length.',
      [
        '(a) s = √(24 · 150) = √3600 = 60 mph.',
        '(b) 36 = √(24d). Square: 1296 = 24d, so d = 54 feet. Check: √(24 · 54) = √1296 = 36 ✓.',
        '(c) Doubling s doubles √(24d), so 24d is multiplied by 2² = 4: the skid is 4 times as long. Check: 60 mph needs 150 ft, and 30 mph needs 37.5 ft, a quarter of 150.',
      ],
      '(a) 60 mph; (b) 54 ft; (c) 4 times as long',
      'Answering 2 in (c): speed grows with the square root of the skid length, so doubling the speed takes four times the skid.',
    ],
    extra: { taskType: 'application' },
  }),
];

export const REVIEW_SECTION = {
  id: 'review',
  role: 'review',
  title: 'Review — Polynomials, Radicals & Rational Exponents',
  recommendedMinutes: 90,
  questions: REVIEW_TASKS,
};
