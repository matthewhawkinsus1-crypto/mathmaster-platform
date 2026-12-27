/*
 * THE DEMO SCHOOL'S OWN LESSONS (the owner, 24 December 2026, Q359: MathMaster writes its own lessons from the state
 * standards, and no lesson that rests on other people's material is shown to another district).
 *
 * Written for the demo school on 24 December 2026, from the text of the state standards and from nothing else: no textbook,
 * district deck, lesson file, question bank or question family was opened or adapted for them. The standards, in the words
 * the platform keeps (functions/shared/texasStandards.mjs):
 *
 *   Multi-Step Equations               A.5A    Solve linear equations in one variable, including distribution and variables on both sides.
 *   Powers and Exponents (and Honors)  A.11B   Simplify numeric and algebraic expressions using laws of integral and rational exponents.
 *   Growth Patterns                    A.12C   Identify terms of arithmetic and geometric sequences represented recursively in function form.
 *                                      A.12D   Write formulas for the nth term of arithmetic and geometric sequences from several terms.
 *                                      A.9C    Write exponential functions to model mathematical and real-world growth and decay situations.
 *   Three Equations, Three Unknowns    A2.3A   Formulate systems of equations, including three linear equations in three variables ...
 *                                      A2.3B   Solve systems of three linear equations in three variables using Gaussian elimination ...
 *   Polynomial Division and Zeros      A2.7C   Determine the quotient of a polynomial of degree three or four when divided by a polynomial of degree one or two.
 *                                      A2.7D   Determine linear factors of polynomial functions of degree three and four using algebraic methods.
 *   Finding Polynomial Factors         A2.7E   Determine linear and quadratic factors of polynomial expressions of degree three and four ...
 *   Working with Radicals              A2.7G   Rewrite radical expressions containing variables into equivalent forms.
 *
 * Each question is held to its answer, and to three wrong ones a student gives, by the server's own grader
 * (tests/platform/demoOwnLessons.test.mjs). OWN_WRONG keeps the wrong ones by question: demoWork/answers.js sends them.
 */
export const OWN_WRONG = new Map();
export const OWN_RIGHT = new Map();

const tags = (code, dok) => ({ standard: code, alignments: [{ framework: 'teks', code, role: 'primary' }], dok, difficultyBand: dok + 1 });
const review = (hint) => ({ headline: hint, reasoning: [hint] });
const keep = (id, right, wrong) => { if (OWN_RIGHT.has(id) || wrong.length !== 3) throw new Error(`Own lessons: ${id}`); OWN_RIGHT.set(id, String(right)); OWN_WRONG.set(id, wrong.map(String)); };
/** One number, typed. */
const number = (id, code, dok, prompt, answer, wrong, hint) => {
  keep(id, answer, wrong);
  return { questionId: id, ...tags(code, dok), studentActions: ['multipleResponses'], prompt, responses: [{ id: 'answer', label: 'Your number', answer: String(answer), inputProfile: 'number' }], hints: [hint], solutionReview: review(hint) };
};
/** One expression in x, typed. */
const expression = (id, code, dok, prompt, answer, wrong, hint) => {
  keep(id, answer, wrong);
  return { questionId: id, ...tags(code, dok), studentActions: ['multipleResponses'], prompt, responses: [{ id: 'answer', label: 'Your expression', answer, inputProfile: 'expression' }], hints: [hint], solutionReview: review(hint) };
};
const choice = (id, code, dok, prompt, answer, others, hint) => {
  keep(id, answer, others);
  return { questionId: id, ...tags(code, dok), studentActions: ['multipleResponses'], prompt, responses: [{ id: 'answer', label: 'Choose one', type: 'choice', inputProfile: 'choice', options: [answer, ...others].sort(), answer }], hints: [hint], solutionReview: review(hint) };
};
const int = (min, max) => ({ type: 'int', min, max });
/** One number, typed; each student has numbers of their own. `right` is the name of a parameter or a worked value. */
const drawn = (id, code, dok, prompt, parameters, derived, right, hint) => ({
  questionId: id, ...tags(code, dok), studentActions: ['multipleResponses'], prompt, responses: [{ id: 'answer', label: 'Your number', answer: `{{${right}}}`, inputProfile: 'number' }], hints: [hint], solutionReview: review(hint),
  generator: { parameters, derived, constraints: [] }, questionFamily: { scope: 'assignment' },
});
/** One equation, on the step-by-step board. */
const steps = (id, dok, equation, answer, hint) => {
  OWN_RIGHT.set(id, String(answer));
  return { questionId: id, ...tags('A.5A', dok), studentActions: ['solveStepByStep'], prompt: `Use the board to solve $${equation}$. Show each step you take.`, equation, workspaceDifficulty: 3, hints: [hint] };
};
const lesson = (title, courseId, parts) => Object.freeze({
  schemaVersion: 5,
  assignment: { title, courseId, instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  sections: [['warmup', 'Warm-Up'], ['classwork', 'Classwork'], ['practice', 'Practice'], ['dol', 'Exit Ticket']].map(([role, name]) => ({
    id: role, role, title: name, feedbackMode: role === 'dol' ? 'afterAssignmentSubmit' : 'immediate', hintsAllowed: role !== 'dol', attemptsAllowed: role === 'dol' ? 1 : 3, questions: parts[role],
  })),
});

// ---------------------------------------------------------------- Algebra I
export const MULTI_STEP_EQUATIONS = lesson('Multi-Step Equations', 'algebra1', {
  warmup: [
    number('own-mse-w1', 'A.5A', 1, 'Solve $x + 9 = 4$.', -5, [5, 13, -13], 'Take 9 away from both sides.'),
    number('own-mse-w2', 'A.5A', 1, 'Solve $-3x = 21$.', -7, [7, 24, -63], 'Divide both sides by −3.'),
    number('own-mse-w3', 'A.5A', 1, '$2(x + 4) = 2x + k$ for every $x$. What number is $k$?', 8, [4, 6, 2], 'The 2 multiplies both terms in the parentheses.'),
  ],
  classwork: [
    steps('own-mse-c1', 2, '5x - 3 = 2x + 9', 4, 'Get the x terms on one side first.'),
    steps('own-mse-c2', 2, '3(x + 2) = 21', 5, 'Multiply out the parentheses, or divide both sides by 3.'),
    choice('own-mse-c3', 'A.5A', 2, 'How many numbers make $4x + 7 = 4x - 1$ true?', 'None', ['One', 'Two', 'Every number'], 'Take 4x from both sides. What is left?'),
    steps('own-mse-c4', 2, '2(3x - 1) = 4x + 10', 6, 'Multiply out the parentheses first.'),
    number('own-mse-c5', 'A.5A', 3, 'One gym costs $25 to join and $15 a month. Another costs $10 to join and $20 a month. After how many months have they cost the same?', 3, [7, 5, 1], 'Write the cost of each after m months, and set the two equal.'),
  ],
  practice: [
    steps('own-mse-p1', 2, '7x + 4 = 3x + 24', 5, 'Get the x terms on one side first.'),
    steps('own-mse-p2', 2, '4(x - 5) = 2x', 10, 'Multiply out the parentheses first.'),
    number('own-mse-p3', 'A.5A', 2, 'Four tickets and one 3-dollar booking fee come to 43 dollars. How much is each ticket, in dollars?', 10, [11.5, 40, 36], 'Take the fee away first. Then share the rest among the tickets.'),
    choice('own-mse-p4', 'A.5A', 2, 'How many numbers make $3(2x + 1) = 6x + 3$ true?', 'Every number', ['None', 'One', 'Three'], 'Multiply out the left side and compare the two sides.'),
  ],
  dol: [
    steps('own-mse-d1', 2, '6x - 8 = 2x + 12', 5, ''),
    number('own-mse-d2', 'A.5A', 2, 'Solve $5(x - 1) = 3x + 9$.', 7, [5, 2, 4], 'Multiply both terms by 5.'),
  ],
});

export const POWERS_AND_EXPONENTS = lesson('Powers and Exponents', 'algebra1', {
  warmup: [
    number('own-pow-w1', 'A.11B', 1, '$2^3 \\cdot 2^2 = 2^n$. What number is $n$?', 5, [6, 1, 4], 'Count how many 2s are multiplied together.'),
    number('own-pow-w2', 'A.11B', 1, 'What is $5^2$?', 25, [10, 7, 52], 'It is 5 times 5.'),
    drawn('own-pow-w3', 'A.11B', 1, '$x^{ {{a}} } \\cdot x^{ {{b}} } = x^n$. What number is $n$?', { a: int(3, 7), b: int(2, 6) }, { s: 'a+b' }, 's', 'Count how many x are multiplied together.'),
  ],
  classwork: [
    number('own-pow-c1', 'A.11B', 2, '$(y^4)^3 = y^n$. What number is $n$?', 12, [7, 64, 1], 'Write y⁴ three times, multiplied together.'),
    number('own-pow-c2', 'A.11B', 2, 'For $m \\ne 0$, $\\dfrac{m^9}{m^4} = m^n$. What number is $n$?', 5, [13, 36, -5], 'Four of the m on top cancel.'),
    number('own-pow-c3', 'A.11B', 1, 'What is $7^0$?', 1, [0, 7, 70], 'What is 7² divided by 7²?'),
    number('own-pow-c4', 'A.11B', 2, '$3^{-2} = \\dfrac{1}{k}$. What number is $k$?', 9, [-9, 6, -6], 'A negative exponent means one over the power.'),
    number('own-pow-c5', 'A.11B', 2, '$(2x^3)^4 = kx^{12}$ for every $x$. What number is $k$?', 16, [8, 2, 6], 'The 2 is raised to the fourth power too.'),
    number('own-pow-c6', 'A.11B', 3, 'A square tile measures $5a^3$ inches along each side, so it covers $ka^6$ square inches. What is $k$?', 25, [10, 5, 20], 'Area is side times side. The 5 is squared too.'),
    number('own-pow-c7', 'A.11B', 3, 'For $x \\ne 0$, $\\dfrac{6x^5}{2x^{-1}} = 3x^n$. What number is $n$?', 6, [4, -5, 5], 'Take the exponent below from the exponent above. Watch the sign.'),
  ],
  practice: [
    drawn('own-pow-p1', 'A.11B', 2, '$(x^{ {{a}} })^{ {{b}} } = x^n$. What number is $n$?', { a: int(3, 6), b: int(2, 5) }, { p: 'a*b' }, 'p', 'How many groups of that many x are there?'),
    drawn('own-pow-p2', 'A.11B', 2, 'For $x \\ne 0$, $\\dfrac{x^{ {{a}} }}{x^{ {{b}} }} = x^n$. What number is $n$?', { a: int(8, 15), b: int(2, 6) }, { d: 'a-b' }, 'd', 'Some of the x on top cancel.'),
    number('own-pow-p3', 'A.11B', 2, '$5^{-1} + 5^{-1} = \\dfrac{k}{5}$. What number is $k$?', 2, [10, -2, 25], 'Write each one as a fraction first.'),
    number('own-pow-p4', 'A.11B', 1, 'What is $16^{1/2}$?', 4, [8, 32, 2], 'Which positive number times itself is 16?'),
    number('own-pow-p5', 'A.11B', 2, 'What is $27^{1/3}$?', 3, [9, 81, 24], 'Which number, used three times, multiplies to 27?'),
    number('own-pow-p6', 'A.11B', 2, 'For $x \\ge 0$, $x^{1/2} \\cdot x^{1/2} = x^n$. What number is $n$?', 1, [0.25, 0.5, 2], 'Add the exponents.'),
    number('own-pow-p7', 'A.11B', 2, '$(3ab^2)^2 = 9a^2b^n$. What number is $n$?', 4, [2, 3, 0], 'The b² is squared too.'),
    choice('own-pow-p8', 'A.11B', 2, 'Which is equal to $x^{-3}$ when $x \\ne 0$?', '$\\frac{1}{x^3}$', ['$-x^3$', '$-3x$', '$x^3$'], 'A negative exponent does not make the value negative.'),
  ],
  dol: [
    drawn('own-pow-d1', 'A.11B', 1, '$t^{ {{a}} } \\cdot t^{ {{b}} } = t^n$. What number is $n$?', { a: int(4, 9), b: int(3, 7) }, { s: 'a+b' }, 's', 'Add the exponents.'),
    number('own-pow-d2', 'A.11B', 2, 'For $k \\ne 0$, $\\dfrac{(k^2)^5}{k^3} = k^n$. What number is $n$?', 7, [4, 13, 30], 'Work out the top first.'),
    number('own-pow-d3', 'A.11B', 2, 'What is $8^{2/3}$?', 4, [16, 6, 2], 'Take the cube root first, and then square it.'),
  ],
});

export const POWERS_AND_EXPONENTS_HONORS = lesson('Powers and Exponents, Honors', 'algebra1', {
  warmup: [
    number('own-pwh-w1', 'A.11B', 2, '$3^4 \\cdot 3^{-1} = 3^n$. What number is $n$?', 3, [5, -4, 4], 'Add the exponents.'),
    drawn('own-pwh-w2', 'A.11B', 1, '$a^{ {{m}} } \\cdot a^{ {{k}} } = a^n$. What number is $n$?', { m: int(5, 11), k: int(4, 9) }, { s: 'm+k' }, 's', 'Add the exponents.'),
    number('own-pwh-w3', 'A.11B', 2, '$10^{-2} = \\dfrac{1}{k}$. What number is $k$?', 100, [20, -100, 0.01], 'A negative exponent means one over the power.'),
  ],
  classwork: [
    number('own-pwh-c1', 'A.11B', 2, 'For $x \\ne 0$, $(x^{-2})^{-5} = x^n$. What number is $n$?', 10, [-7, -10, 7], 'Multiply the exponents. Watch both signs.'),
    number('own-pwh-c2', 'A.11B', 2, 'For $a \\ne 0$, $\\dfrac{a^{-3}}{a^{-8}} = a^n$. What number is $n$?', 5, [-11, -5, 11], 'Take away the exponent below, sign and all.'),
    number('own-pwh-c3', 'A.11B', 2, '$\\left(\\dfrac{2}{3}\\right)^{-2} = \\dfrac{k}{4}$. What number is $k$?', 9, [4, -9, 6], 'Turn the fraction over, and then square it.'),
    number('own-pwh-c4', 'A.11B', 3, 'What is $32^{3/5}$?', 8, [2, 6, 96], 'Take the fifth root first.'),
    number('own-pwh-c5', 'A.11B', 3, 'For $x \\ge 0$, $\\sqrt{x} \\cdot \\sqrt[3]{x} = x^{n/6}$. What number is $n$?', 5, [1, 2, 6], 'Write each root as an exponent with 6 below.'),
    number('own-pwh-c6', 'A.11B', 3, 'For $x > 0$, $(4x^6)^{1/2} \\cdot x^{-1} = 2x^n$. What number is $n$?', 2, [5, -3, 3], 'Take the square root first.'),
    number('own-pwh-c7', 'A.11B', 3, '$2^{x + 3} = k \\cdot 2^x$ for every $x$. What number is $k$?', 8, [3, 6, 11], 'Split the power into two factors.'),
  ],
  practice: [
    drawn('own-pwh-p1', 'A.11B', 2, '$(b^{ {{a}} })^{ {{c}} } = b^n$. What number is $n$?', { a: int(4, 9), c: int(3, 6) }, { p: 'a*c' }, 'p', 'Multiply the exponents.'),
    drawn('own-pwh-p2', 'A.11B', 2, 'For $x \\ne 0$, $\\dfrac{x^{ {{a}} }}{x^{ -{{b}} }} = x^n$. What number is $n$?', { a: int(3, 9), b: int(2, 7) }, { s: 'a+b' }, 's', 'Taking away a negative is the same as adding.'),
    number('own-pwh-p3', 'A.11B', 2, 'What is $81^{3/4}$?', 27, [243, 9, 61], 'Take the fourth root first.'),
    number('own-pwh-p4', 'A.11B', 3, 'For $x \\ge 0$, $x^{2/3} \\cdot x^{5/6} = x^{n/2}$. What number is $n$?', 3, [7, 9, 5], 'Add the fractions, and write the sum in halves.'),
    number('own-pwh-p5', 'A.11B', 3, 'For $m \\ne 0$, $\\dfrac{(2m^2)^3}{4m} = 2m^n$. What number is $n$?', 5, [6, 7, 4], 'Work out the top first.'),
    number('own-pwh-p6', 'A.11B', 3, '$9^x = 3^8$. What number is $x$?', 4, [8, 16, 3], 'Write 9 as a power of 3.'),
    number('own-pwh-p7', 'A.11B', 2, 'When $a = 2$ and $b = 6$, $a^{-1} + b^{-1} = \\dfrac{k}{3}$. What number is $k$?', 2, [1, 8, 4], 'Write each one as a fraction. Then add.'),
    number('own-pwh-p8', 'A.11B', 2, '$5^n = \\dfrac{1}{125}$. What number is $n$?', -3, [3, -25, 25], 'Which power of 5 is 125?'),
    number('own-pwh-p9', 'A.11B', 1, 'What is $\\dfrac{6^{20}}{6^{18}}$?', 36, [12, 1, 2], 'Most of the 6s cancel.'),
    number('own-pwh-p10', 'A.11B', 2, 'A square field has sides of $3 \\cdot 10^4$ feet. Its area is $k \\cdot 10^8$ square feet. What number is $k$?', 9, [6, 3, 90], 'Square both the 3 and the power of ten.'),
  ],
  dol: [
    drawn('own-pwh-d1', 'A.11B', 1, '$c^{ {{a}} } \\cdot c^{ {{b}} } = c^n$. What number is $n$?', { a: int(6, 12), b: int(4, 9) }, { s: 'a+b' }, 's', 'Add the exponents.'),
    number('own-pwh-d2', 'A.11B', 2, '$16^{-1/2} = \\dfrac{1}{k}$. What number is $k$?', 4, [8, -4, -8], 'Take the square root, and then one over it.'),
    number('own-pwh-d3', 'A.11B', 2, 'For $x \\ge 0$, $(x^{1/2}y^3)^4 = x^2y^n$. What number is $n$?', 12, [7, 3, 81], 'Every exponent inside is multiplied by 4.'),
  ],
});

export const GROWTH_PATTERNS = lesson('Growth Patterns', 'algebra1', {
  warmup: [
    number('own-gro-w1', 'A.12D', 1, 'A pattern begins 5, 10, 20, 40. Each number is twice the one before. What comes next?', 80, [50, 60, 45], 'Double the last number.'),
    number('own-gro-w2', 'A.12C', 1, 'The first number of a pattern is 2. Each number is 3 times the one before. What is the fourth number?', 54, [11, 18, 162], 'Write the numbers out, one at a time.'),
    drawn('own-gro-w3', 'A.12C', 1, 'The first number of a pattern is ${{a}}$. Each number is ${{d}}$ more than the one before. What is the fifth number?', { a: int(3, 12), d: int(4, 9) }, { t: 'a+4*d' }, 't', 'From the first number to the fifth there are four steps.'),
  ],
  classwork: [
    number('own-gro-c1', 'A.12D', 1, 'In the pattern 6, 18, 54, each number is the one before times the same number. What is that number?', 3, [12, 6, 36], 'Divide a number by the one before it.'),
    number('own-gro-c2', 'A.12C', 2, '$a_1 = 4$ and $a_n = 2a_{n-1}$. What is $a_5$?', 64, [12, 32, 128], 'Find a₂, a₃ and a₄ on the way.'),
    number('own-gro-c3', 'A.12D', 2, 'The pattern 7, 14, 28, 56 has the rule $a_n = 7 \\cdot r^{n-1}$. What number is $r$?', 2, [7, 14, 28], 'What is each number multiplied by?'),
    number('own-gro-c4', 'A.12C', 2, '$f(1) = 80$ and $f(n) = \\frac{1}{2} \\cdot f(n - 1)$. What is $f(4)$?', 10, [5, 20, 78], 'Halve three times.'),
    number('own-gro-c5', 'A.9C', 2, 'Savings of $200 grow by 10% each year. After $x$ years they are $200 \\cdot b^x$ dollars. What number is $b$?', 1.1, [0.1, 10, 1.01], 'Each year the savings keep all they had and gain a tenth.'),
    number('own-gro-c6', 'A.9C', 3, 'A phone costs $640. Each year it loses a quarter of its value. What is it worth, in dollars, after 2 years?', 360, [320, 590, 480], 'After one year three quarters of the value is left.'),
  ],
  practice: [
    drawn('own-gro-p1', 'A.12C', 2, '$a_1 = {{a}}$ and $a_n = {{r}}a_{n-1}$. What is $a_4$?', { a: int(2, 6), r: int(2, 5) }, { t: 'a*r*r*r' }, 't', 'Multiply three times.'),
    number('own-gro-p2', 'A.12D', 3, 'The pattern 3, 12, 48 goes on in the same way, each number a fixed number of times the one before. What is the sixth number?', 3072, [12288, 768, 63], 'The rule is 3 times 4 to the power n − 1.'),
    choice('own-gro-p3', 'A.12D', 1, 'In which pattern is each number the one before times the same number?', '2, 6, 18, 54', ['2, 6, 10, 14', '1, 4, 9, 16', '5, 4, 3, 2'], 'Divide each number by the one before it.'),
    number('own-gro-p4', 'A.12D', 2, 'The pattern 9, 13, 17, 21 has the rule $a_n = 4n + b$. What number is $b$?', 5, [9, 13, 4], 'Put in n = 1.'),
    number('own-gro-p5', 'A.9C', 2, 'A dish holds 50 bacteria. The number doubles every hour. How many are there after 5 hours?', 1600, [500, 800, 250], 'Double five times.'),
    number('own-gro-p6', 'A.12C', 2, '$a_1 = 1000$ and $a_n = \\dfrac{a_{n-1}}{10}$. What is $a_4$?', 1, [10, 100, 0.1], 'Divide by 10 three times.'),
  ],
  dol: [
    drawn('own-gro-d1', 'A.12C', 2, '$f(1) = {{a}}$ and $f(n) = {{r}} \\cdot f(n - 1)$. What is $f(3)$?', { a: int(3, 9), r: int(3, 6) }, { t: 'a*r*r' }, 't', 'Multiply twice.'),
    number('own-gro-d2', 'A.12D', 2, '$a_n = 5 \\cdot 3^{n-1}$. What is $a_3$?', 45, [135, 30, 15], 'Work out the power first.'),
    number('own-gro-d3', 'A.9C', 2, 'A town has 1,200 people. Every ten years the number falls by half. How many people are there after 30 years?', 150, [300, 600, 400], 'Halve three times.'),
  ],
});

// --------------------------------------------------------------- Algebra II
const planes = (id, code, dok, prompt, equations, answer, others, hint) => {
  keep(id, answer, others);
  return { questionId: id, ...tags(code, dok), type: 'systemsWorkspace', mode: 'spatial', studentActions: ['connectRepresentations'], equations, variables: ['x', 'y', 'z'], spatialModel: { kind: 'threePlanes' }, prompt, answerFields: [{ id: 'answer', type: 'choice', inputProfile: 'choice', label: 'Choose one', options: [answer, ...others].sort(), answer }], hints: [hint] };
};
/** The solutions of the systems, for whoever answers them (demoSchoolAlgebraTwo.js; the server's grader checks each). */
export const OWN_SYSTEMS = {};
const system = (id, dok, prompt, equations, solution, hint) => {
  OWN_SYSTEMS[id] = solution;
  return { questionId: id, ...tags('A2.3B', dok), type: 'systemsWorkspace', mode: 'algebraic', method: 'elimination', studentActions: ['solveSystem'], equations, variables: Object.keys(solution), requireVerification: true, prompt, hints: [hint] };
};
const TODAY = ['x + y + z = 4', '2x - y + z = 0', 'x + 2y - z = 9'];
const LAST = ['x - y + z = 2', 'x + y - z = 4', '2x + y + z = 13'];
export const THREE_UNKNOWNS = lesson('Three Equations, Three Unknowns', 'algebra2', {
  warmup: [
    system('own-sys-w1', 1, 'Two numbers add to 9, and one is 5 more than the other. Solve the system for both, and check them in each equation.', ['x + y = 9', 'x - y = 5'], { x: 7, y: 2 }, 'Add the two equations.'),
    system('own-sys-w2', 2, 'Solve the system. One letter cancels as it stands. Check your pair in both equations.', ['3x + 2y = 4', 'x - 2y = 12'], { x: 4, y: -4 }, 'Look at the y terms.'),
  ],
  classwork: [
    planes('own-sys-c1', 'A2.3A', 2, 'The model draws a plane for every equation. Spin it, and switch planes off and on. Which points solve the whole system?', TODAY, 'Those that are on all three planes', ['Those that are on any one plane', 'Those where two of the planes cross', 'Those where a plane crosses the x-axis'], 'A point is on a plane when it makes that equation true.'),
    system('own-sys-c2', 3, 'Now solve that system by elimination. Pick a letter, and get rid of it from two different pairs of equations. Solve the two equations that are left, find the third letter, and check all three equations.', TODAY, { x: 2, y: 3, z: -1 }, 'Adding the first and third equations gets rid of z. So does adding the second and third.'),
    planes('own-sys-c3', 'A2.3B', 2, 'Look at the model again. You found three numbers. Where is that in the model?', TODAY, 'At the one point all three planes share', ['Where only the first two planes cross', 'At the corner of the box', 'Nowhere, because it is three numbers'], 'The three numbers make every one of the equations true.'),
  ],
  practice: [
    system('own-sys-p1', 2, 'Solve the system by elimination. Check your answer in all three equations.', ['x + y + z = 6', 'x - y + 2z = 5', '2x + y - z = 1'], { x: 1, y: 2, z: 3 }, 'y is the easiest letter to cancel.'),
    system('own-sys-p2', 2, 'The third number is twice the first. Use that to solve the system, and check all three equations.', ['2x - z = 0', 'x + y + z = 11', '-x + y + z = 7'], { x: 2, y: 5, z: 4 }, 'Take the third equation from the second.'),
    system('own-sys-p3', 3, 'Here you must multiply an equation before a letter will cancel. Solve the system, and check all three equations.', ['2x + 3y + z = 1', '3x - 2y + 2z = 15', '4x + y - 3z = 7'], { x: 3, y: -2, z: 1 }, 'Multiply the first equation by 2, and by 3, to cancel z.'),
    planes('own-sys-p4', 'A2.3B', 3, 'Turn this model. How many points are on all three planes?', ['x + y + z = 2', 'x + y + z = 6', 'x - y + z = 0'], 'None, because two of the planes never meet', ['One', 'Every point on one line', 'Every point on one plane'], 'Compare the first two equations.'),
    system('own-sys-p5', 3, 'A snack box holds x granola bars, y apples and z juices, 12 things in all. The other two equations are its cost and its weight. How many of each are there? Check all three equations.', ['x + y + z = 12', 'x + 2y + 3z = 22', 'x + 4y + 8z = 44'], { x: 4, y: 6, z: 2 }, 'Take the first equation from each of the others.'),
    system('own-sys-p6', 2, 'Two unknowns again: solve the system, and check both equations.', ['2x + y = 13', 'x - 3y = -4'], { x: 5, y: 3 }, 'Multiply the first equation by 3.'),
  ],
  dol: [
    system('own-sys-d1', 2, 'Solve the system on your own, and check all three equations.', LAST, { x: 3, y: 4, z: 3 }, ''),
    planes('own-sys-d2', 'A2.3A', 2, 'The model shows the system you have just solved. What do the three coordinates of the shared point do?', LAST, 'They make all three equations true at once', ['Each one makes a different equation true', 'They make the first equation true and no other', 'They add to zero'], ''),
  ],
});

const divide = (id, code, dok, prompt, dividend, root, ask, hint) => ({ questionId: id, ...tags(code, dok), studentActions: ['syntheticDivision'], prompt, polynomial: { dividend, candidateRoot: root, ask }, hints: [hint] });
const divideDrawn = (id, code, dok, prompt, dividend, root, ask, parameters, derived, hint) => ({ ...divide(id, code, dok, prompt, dividend, root, ask, hint), generator: { parameters, derived, constraints: [] }, questionFamily: { scope: 'assignment' } });
export const POLYNOMIAL_DIVISION = lesson('Polynomial Division and Zeros', 'algebra2', {
  warmup: [
    drawn('own-div-w1', 'A2.7D', 1, 'Put {{r}} in place of $x$ in $x^2 + {{b}}x - {{c}}$. What number do you get?', { r: int(2, 5), b: int(3, 7), c: int(1, 5) }, { v: 'r*r+b*r-c' }, 'v', 'Put the number in for every x. Square before you add.'),
    { questionId: 'own-div-w2', ...tags('A2.7D', 1), studentActions: ['factorPolynomial'], prompt: 'Write the quadratic as two factors, $(x + p)(x + q)$.', polynomial: { coefficients: [1, '{{s}}', '{{p}}'] }, hints: ['Which two numbers multiply to the last term and add to the middle one?'], generator: { parameters: { m: int(2, 5), n: int(6, 9) }, derived: { s: 'm+n', p: 'm*n' }, constraints: [] }, questionFamily: { scope: 'assignment' } },
    drawn('own-div-w3', 'A2.7C', 1, '${{n}}$ divided by ${{k}}$ is ${{q}}$, with some left over. How much is left over?', { k: int(6, 9), q: int(11, 19), r: int(1, 5) }, { n: 'k*q+r' }, 'r', 'Multiply back, and see what is left over.'),
  ],
  classwork: [
    divide('own-div-c1', 'A2.7D', 2, 'Divide by $x + 2$. Is $x + 2$ a factor?', [1, 9, 14], -2, ['value', 'factor'], 'x + 2 is zero when x is −2. That is the number for the box.'),
    divide('own-div-c2', 'A2.7C', 2, 'Set up synthetic division for the divisor $x - 2$. What quotient comes out, and how much remains?', [3, -10, 11], 2, ['quotient', 'value'], 'Bring down the 3, multiply by the number in the box, and add.'),
    divide('own-div-c3', 'A2.7C', 2, 'Does this polynomial split evenly into groups of $x - 3$? Divide, type the quotient, and choose yes or no.', [2, 1, -25, 12], 3, ['quotient', 'factor'], 'The quotient begins one power lower.'),
    number('own-div-c4', 'A2.7D', 1, 'Someone divides by $x - 4$ and puts $-4$ in the synthetic division box. That is a slip. What goes in the box instead?', 4, [-4, 0, 1], 'What makes x − 4 zero?'),
    divide('own-div-c5', 'A2.7C', 3, 'One power is missing here. Divide by $x + 4$. What is the remainder?', [1, 0, -12, 5], -4, ['value'], 'The missing power needs a 0 of its own.'),
    number('own-div-c6', 'A2.7D', 2, 'Divide $p(x) = x^3 - 5x + 6$ by $x - 2$. What remainder is left?', 4, [24, 8, 0], 'The remainder is p(2).'),
    number('own-div-c7', 'A2.7D', 2, 'Dividing $q(x)$ by $x + 3$ leaves nothing over. For which number $x$ must $q(x)$ be zero?', -3, [3, 0, 9], 'What makes x + 3 zero?'),
    number('own-div-c8', 'A2.7D', 3, 'Dividing $x^3 + kx - 10$ by $x - 2$ leaves nothing over. What number is $k$?', 1, [-1, 5, 9], 'The polynomial is 0 when x is 2.'),
    divide('own-div-c9', 'A2.7C', 2, 'Test $x - 5$ with synthetic division. Write the polynomial that comes out under the line, and say whether the test finds a factor.', [1, -2, -19, 20], 5, ['quotient', 'factor'], 'Each number under the line is a sum.'),
    divide('own-div-c10', 'A2.7C', 2, 'This cubic has no $x^2$ term, so a 0 keeps its place. Divide by $x - 1$. Type the quotient, and say factor or not.', [4, 0, -7, 3], 1, ['quotient', 'factor'], 'Bring down the 4. The next sum is 0 + 4.'),
    number('own-div-c11', 'A2.7D', 3, '$x^3 - 2x^2 - 19x + 20$ is zero when $x$ is 5, when $x$ is 1, and at one more number. Which number?', -4, [4, 20, -5], 'Divide by x − 5, and factor what is left.'),
  ],
  practice: [
    divideDrawn('own-div-p1', 'A2.7C', 2, 'Divide. What is the remainder?', [1, '{{b}}', '{{c}}', '{{d}}'], '{{r}}', ['value'], { r: int(2, 4), b: int(1, 5), c: int(1, 6), d: int(1, 9) }, {}, 'Bring down, multiply, add, and again.'),
    divide('own-div-p2', 'A2.7C', 2, 'Break this cubic apart: take out $x - 3$ by dividing. Which quadratic is left, and was $x - 3$ really a factor?', [2, -3, -11, 6], 3, ['quotient', 'factor'], 'The quotient begins one power lower.'),
    { questionId: 'own-div-p3', ...tags('A2.7D', 2), studentActions: ['factorPolynomial'], mode: 'factorZero', prompt: 'Put the number shown in for $x$ and work the polynomial out. Does your result mean that you have a factor?', polynomial: { coefficients: [1, '{{b}}', '{{c}}', '{{d}}'], candidateRoot: '{{r}}' }, hints: ['It gives a factor only when the value is 0.'], generator: { parameters: { r: int(1, 3), b: int(1, 4), c: int(1, 5), d: int(2, 9) }, derived: {}, constraints: [] }, questionFamily: { scope: 'assignment' } },
    divideDrawn('own-div-p4', 'A2.7C', 2, 'Divide. It comes out with nothing left over. What is the quotient?', [1, '{{b}}', '{{c}}', '{{d}}'], '{{r}}', ['quotient'], { r: int(2, 5), u: int(6, 9), v: int(1, 4) }, { b: 'u-r', c: 'v-r*u', d: '-r*v' }, 'The quotient begins with x².'),
    number('own-div-p5', 'A2.7D', 1, '$p(x) = 2x^3 - x^2 + 4$. What is $p(-1)$?', 1, [5, 3, 7], '(−1)³ is −1, and (−1)² is 1.'),
    expression('own-div-p6', 'A2.7C', 2, 'Dividing $x^2 + 6x + 11$ by $x + 2$ leaves 3 over. What is the quotient?', 'x+4', ['x+8', 'x-4', 'x+3'], 'Take 3 away first. What is left divides evenly.'),
    number('own-div-p7', 'A2.7D', 3, 'Dividing $x^3 - kx + 2$ by $x - 1$ leaves $-4$ over. What number is $k$?', 7, [-7, -1, 1], 'Put 1 in for x. That is the remainder.'),
    number('own-div-p8', 'A2.7D', 2, '$p(x) = x^3 - 2x^2 - 5x + 6$. For how many of the numbers $-2$, $2$ and $3$ is $p(x)$ equal to zero?', 2, [1, 3, 0], 'Try each number in turn.'),
    drawn('own-div-p9', 'A2.7C', 1, '$x + {{m}}$ divides $x^2 + {{s}}x + {{p}}$ with nothing left over. The quotient is $x + c$. What number is $c$?', { m: int(2, 6), c: int(7, 11) }, { s: 'm+c', p: 'm*c' }, 'c', 'Divide the last term by the last term.'),
    expression('own-div-p10', 'A2.7C', 3, 'A box is $x + 2$ inches high and holds $x^3 + 9x^2 + 26x + 24$ cubic inches. What is the area of its base, in square inches?', 'x^2+7x+12', ['x^2+11x+48', 'x^2+7x-12', 'x^2+9x+12'], 'The area of the base is the volume divided by the height.'),
    expression('own-div-p11', 'A2.7D', 2, 'A rectangle has an area of $x^2 + 7x + 12$ square inches. One side is $x + 3$ inches. How long is the other side, in inches?', 'x+4', ['x+9', 'x-4', 'x+12'], 'Factor the area.'),
    divide('own-div-p12', 'A2.7C', 2, 'Divide by $x + 2$. What is the remainder?', [1, 6, 0, -9], -2, ['value'], 'The number for the box is −2.'),
    number('own-div-p13', 'A2.7D', 3, 'Dividing $p(x)$ by $x - 6$ gives $x + 1$, with 4 left over. What is $p(6)$?', 4, [46, 7, 0], 'At x = 6 the divisor is zero.'),
  ],
  dol: [
    divideDrawn('own-div-d1', 'A2.7C', 2, 'Divide. What is the remainder? Is the divisor a factor?', [1, '{{b}}', '{{c}}', '{{d}}'], '{{r}}', ['value', 'factor'], { r: int(2, 4), b: int(1, 4), c: int(1, 5), d: int(2, 9) }, {}, 'The divisor is a factor only when nothing is left.'),
    drawn('own-div-d2', 'A2.7D', 2, 'Divide $x^2 + {{b}}x + {{c}}$ by $x - {{r}}$. What remainder is left?', { r: int(2, 6), b: int(2, 6), c: int(3, 9) }, { v: 'r*r+b*r+c' }, 'v', 'It is the value when the divisor is zero.'),
  ],
});

export const POLYNOMIAL_FACTORS = lesson('Finding Polynomial Factors', 'algebra2', {
  warmup: [
    number('own-fac-w1', 'A2.7E', 1, 'Take as much as you can out of $12x^3 + 18x^2$. In front of the parentheses you write $6x^n$. What is $n$?', 2, [3, 5, 1], 'How many x do both terms have?'),
    drawn('own-fac-w2', 'A2.7E', 1, '$(x + {{m}})(x + {{n}}) = x^2 + bx + {{p}}$. What number is $b$?', { m: int(2, 6), n: int(7, 11) }, { p: 'm*n', s: 'm+n' }, 's', 'Multiply it out, and add the two x terms.'),
    number('own-fac-w3', 'A2.7E', 1, '$x^2 - 49$ has two factors. One is $x + 7$, and the other is $x - k$. What number is $k$?', 7, [49, 42, 14], 'The two x terms must cancel.'),
  ],
  classwork: [
    number('own-fac-c1', 'A2.7E', 2, '$x^3 + 8 = (x + 2)(x^2 - 2x + k)$. What number is $k$?', 4, [2, 8, -4], 'The last terms multiply to 8.'),
    number('own-fac-c2', 'A2.7E', 2, '$x^3 - 27 = (x - 3)(x^2 + bx + 9)$. What number is $b$?', 3, [-3, 6, 0], 'The x² terms must cancel.'),
    number('own-fac-c3', 'A2.7E', 3, '$8x^3 + 1 = (2x + 1)(4x^2 - bx + 1)$. What number is $b$?', 2, [4, 1, -2], 'The x² terms must cancel.'),
    number('own-fac-c4', 'A2.7E', 2, 'Group the terms in pairs: $x^3 + 5x^2 + 2x + 10 = (x + 5)(x^2 + k)$. What number is $k$?', 2, [5, 10, -2], 'What do 2x and 10 have in common?'),
    number('own-fac-c5', 'A2.7E', 2, 'Group the terms in pairs: $2x^3 - 6x^2 + 3x - 9 = (x - 3)(2x^2 + k)$. What number is $k$?', 3, [-3, 9, 6], 'What do 3x and 9 have in common?'),
    number('own-fac-c6', 'A2.7E', 2, '$x^3 - 4x = x(x - 2)(x + k)$. What number is $k$?', 2, [4, -2, 0], 'Take out the x first.'),
    number('own-fac-c7', 'A2.7E', 3, '$x^4 - 16 = (x^2 + 4)(x - 2)(x + k)$. What number is $k$?', 2, [4, -2, 8], 'It is a difference of two squares, twice.'),
    number('own-fac-c8', 'A2.7E', 3, '$x^4 + 5x^2 + 6 = (x^2 + 2)(x^2 + k)$. What number is $k$?', 3, [4, 6, 5], 'Read it as a quadratic in x².'),
    number('own-fac-c9', 'A2.7E', 2, '$3x^3 + 12x^2 + 9x = 3x(x + 1)(x + k)$. What number is $k$?', 3, [9, 4, 1], 'Take out 3x first.'),
  ],
  practice: [
    number('own-fac-p1', 'A2.7E', 2, '$x^3 - 125 = (x - 5)(x^2 + 5x + k)$. What number is $k$?', 25, [-25, 5, 10], 'The last terms multiply to −125.'),
    drawn('own-fac-p2', 'A2.7E', 2, '$x^3 + {{s}}x^2 + {{p}}x = x(x + {{m}})(x + n)$. What number is $n$?', { m: int(2, 5), n: int(6, 10) }, { s: 'm+n', p: 'm*n' }, 'n', 'Take out the x first.'),
    number('own-fac-p3', 'A2.7E', 3, '$5x^3 - 40 = 5(x - 2)(x^2 + 2x + k)$. What number is $k$?', 4, [8, -4, 2], 'Take out the 5 first.'),
    number('own-fac-p4', 'A2.7E', 2, 'Factor $6x^3 - 24x$ all the way. It is $6x(x - 2)(x + k)$. What number is $k$?', 2, [4, -2, 24], 'Take out 6x first, and look at what is left.'),
    number('own-fac-p5', 'A2.7E', 3, '$x^3 + x^2 - 9x - 9 = (x + 1)(x - 3)(x + k)$. What number is $k$?', 3, [9, -3, 1], 'Group the terms in pairs first.'),
    number('own-fac-p6', 'A2.7E', 3, '$27x^3 - 8 = (3x - 2)(9x^2 + bx + 4)$. What number is $b$?', 6, [-6, 12, 3], 'The x² terms must cancel.'),
    number('own-fac-p7', 'A2.7E', 2, '$x^4 - 10x^2 + 9 = (x^2 - 1)(x^2 - k)$. What number is $k$?', 9, [10, -9, 1], 'Read it as a quadratic in x².'),
    choice('own-fac-p8', 'A2.7E', 2, 'Which is a factor of $x^3 + 64$?', '$x + 4$', ['$x - 4$', '$x + 8$', '$x^2 + 16$'], 'Which number, used three times, multiplies to 64?'),
    number('own-fac-p9', 'A2.7E', 3, 'A box holds $x^3 + 7x^2 + 10x$ cubic inches. Two of its edges are $x$ and $x + 2$ inches. The third is $x + k$ inches. What number is $k$?', 5, [10, 7, 3], 'Take out the x, and factor what is left.'),
    number('own-fac-p10', 'A2.7E', 3, '$2x^3 + 16 = 2(x + 2)(x^2 - bx + 4)$. What number is $b$?', 2, [-2, 4, 8], 'Take out the 2 first.'),
  ],
  dol: [
    drawn('own-fac-d1', 'A2.7E', 2, '$x^3 + {{s}}x^2 + {{p}}x = x(x + {{m}})(x + n)$. What number is $n$?', { m: int(3, 6), n: int(7, 12) }, { s: 'm+n', p: 'm*n' }, 'n', 'Take out the x first.'),
    number('own-fac-d2', 'A2.7E', 2, '$x^3 + 3x^2 + 4x + 12 = (x + 3)(x^2 + k)$. What number is $k$?', 4, [3, 12, -4], 'Group the terms in pairs.'),
  ],
});

export const WORKING_WITH_RADICALS = lesson('Working with Radicals', 'algebra2', {
  warmup: [
    number('own-rad-w1', 'A2.7G', 1, 'What is $\\sqrt{81}$?', 9, [8, 18, 27], 'Which positive number times itself is 81?'),
    number('own-rad-w2', 'A2.7G', 1, 'Write $\\sqrt{50}$ as a whole number times $\\sqrt{2}$. Which whole number?', 5, [25, 10, 2], '50 is 25 times 2.'),
    drawn('own-rad-w3', 'A2.7G', 1, 'For $x \\ge 0$, $\\sqrt{x^{ {{e}} }} = x^n$. What number is $n$?', { n: int(2, 9) }, { e: '2*n' }, 'n', 'Which power of x, squared, gives this one?'),
  ],
  classwork: [
    number('own-rad-c1', 'A2.7G', 2, 'For $x \\ge 0$, $\\sqrt{36x^6} = kx^3$. What number is $k$?', 6, [18, 36, 12], 'Take the root of the number and of the power.'),
    number('own-rad-c2', 'A2.7G', 2, 'For $x \\ge 0$ and $y \\ge 0$, $\\sqrt{x^8y^2} = x^ny$. What number is $n$?', 4, [6, 8, 2], 'Which power of x, squared, is x⁸?'),
    number('own-rad-c3', 'A2.7G', 2, '$\\sqrt[3]{8a^6} = 2a^n$. What number is $n$?', 2, [3, 6, 18], 'Which power of a, used three times, multiplies to a⁶?'),
    number('own-rad-c4', 'A2.7G', 3, 'For $x \\ge 0$, $\\sqrt{20x^3} = 2x\\sqrt{kx}$. What number is $k$?', 5, [10, 20, 4], 'Take out the largest perfect square, 4x².'),
    number('own-rad-c5', 'A2.7G', 1, 'For $x \\ge 0$, $3\\sqrt{x} + 5\\sqrt{x} = k\\sqrt{x}$. What number is $k$?', 8, [15, 2, 64], 'Three of something and five more of it.'),
    number('own-rad-c6', 'A2.7G', 3, 'For $x \\ge 0$, $\\sqrt{27x} - \\sqrt{12x} = k\\sqrt{3x}$. What number is $k$?', 1, [15, 5, -1], 'Simplify each root first.'),
    number('own-rad-c7', 'A2.7G', 2, 'For $x \\ge 0$, $\\sqrt{2x} \\cdot \\sqrt{8x} = kx$. What number is $k$?', 4, [16, 10, 8], 'Multiply under one root.'),
    number('own-rad-c8', 'A2.7G', 3, 'For $x \\ge 0$, $(\\sqrt{x} + 3)(\\sqrt{x} - 3) = x - k$. What number is $k$?', 9, [6, 3, -9], 'The middle terms cancel.'),
  ],
  practice: [
    drawn('own-rad-p1', 'A2.7G', 1, 'For $x \\ge 0$, $\\sqrt{ {{q}}x^2 } = kx$. What number is $k$?', { k: int(4, 12) }, { q: 'k*k' }, 'k', 'Take the root of the number.'),
    number('own-rad-p2', 'A2.7G', 2, '$\\sqrt{75x^4} = kx^2\\sqrt{3}$. What number is $k$?', 5, [25, 15, 3], '75 is 25 times 3.'),
    number('own-rad-p3', 'A2.7G', 3, 'For $x > 0$, $\\dfrac{6}{\\sqrt{x}} = \\dfrac{6\\sqrt{x}}{x^n}$. What number is $n$?', 1, [0.5, 2, 0], 'Multiply the top and the bottom by √x.'),
    number('own-rad-p4', 'A2.7G', 2, '$\\sqrt[3]{24x^3} = kx\\sqrt[3]{3}$. What number is $k$?', 2, [8, 3, 6], '24 is 8 times 3.'),
    number('own-rad-p5', 'A2.7G', 2, '$\\dfrac{10}{\\sqrt{5}} = k\\sqrt{5}$. What number is $k$?', 2, [5, 10, 50], 'Multiply the top and the bottom by √5.'),
    number('own-rad-p6', 'A2.7G', 2, 'For $x \\ge 0$, $\\sqrt[4]{x^{12}} = x^n$. What number is $n$?', 3, [4, 8, 48], 'Divide the exponent by 4.'),
    number('own-rad-p7', 'A2.7G', 3, 'For $x \\ge 0$, $2\\sqrt{18x} + \\sqrt{8x} = k\\sqrt{2x}$. What number is $k$?', 8, [7, 4, 10], 'Simplify each root first.'),
    number('own-rad-p8', 'A2.7G', 2, 'For $x \\ge 0$, $(2\\sqrt{x})^2 = kx$. What number is $k$?', 4, [2, 16, 8], 'Square the 2 as well.'),
    choice('own-rad-p9', 'A2.7G', 3, 'Which is true of $\\sqrt{x^2 + 9}$ for every $x > 0$?', 'It is less than $x + 3$', ['It is equal to $x + 3$', 'It is equal to $3x$', 'It is greater than $x + 3$'], 'Try x = 4.'),
  ],
  dol: [
    drawn('own-rad-d1', 'A2.7G', 1, 'For $t \\ge 0$, $\\sqrt{ {{q}}t^2 } = kt$. What number is $k$?', { k: int(5, 13) }, { q: 'k*k' }, 'k', 'Take the root of the number.'),
    number('own-rad-d2', 'A2.7G', 3, 'For $x \\ge 0$, $\\sqrt{45x^5} = 3x^2\\sqrt{kx}$. What number is $k$?', 5, [9, 15, 3], 'Take out 9x⁴.'),
  ],
});

export const OWN_LESSONS = Object.freeze([MULTI_STEP_EQUATIONS, POWERS_AND_EXPONENTS, POWERS_AND_EXPONENTS_HONORS, GROWTH_PATTERNS, THREE_UNKNOWNS, POLYNOMIAL_DIVISION, POLYNOMIAL_FACTORS, WORKING_WITH_RADICALS]);
