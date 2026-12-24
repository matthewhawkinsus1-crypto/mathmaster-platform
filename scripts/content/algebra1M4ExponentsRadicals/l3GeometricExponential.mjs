/*
 * ALGEBRA I · MODULE 4 · TOPIC 1 — LESSON 3, ONE DAY:
 * GEOMETRIC SEQUENCES AND EXPONENTIAL FUNCTIONS (A.12D, A.9C, A.9B, A.9D).
 *
 * From the district's Lesson 3 slides (two 45-minute sessions, here one
 * 90-minute period): sorting sequences A–F, the rice on the chessboard
 * (2^(s−1) rewritten as ½ · 2^s, the slides' worked example), the healthy-
 * breakfast selfies (12, 48, 192, 768 → f(x) = 3 · 4^x), the magician's rope
 * (10 · (½)^c, decay and the asymptote), and writing f(x) = abˣ from a table,
 * with 3, 8, 13, 18 as the linear table that is not exponential and a negative
 * ratio as the geometric sequence that is not an exponential function.
 *
 * Gaps first. The Warm-Up starts where Bluebonnet assumes students are:
 * telling adding from multiplying in a pattern, the order of operations in
 * a · bˣ (3 · 2⁴ is 48, not 6⁴), and repeated halving.
 *
 * Six Classwork questions, two of them in the Sequence Explorer and a figure,
 * so the work is built, plotted and read, not typed from a photo: sort, build
 * and write the rule, rewrite a sequence as a function, a table to a model,
 * decay and its asymptote, and choosing the model.
 *
 * The colour code (shared.mjs): a, the start, in blue; b, the ratio, in
 * purple; a value plugged in, in amber; the result in green.
 */
import '../../lib/operatorLoadGuard.mjs';
import { auditedCcmrQuestion, choice, expression, number, sortBoard } from '../lib/lessonKit.mjs';
import { VARIANT_POLICY, amber, blue, clone, cut, example, exitItem, green, item, purple, slip, teks, tex, withOwnHint } from './shared.mjs';

const SEQ = teks('A.12D', 'A.12C');
const WRITE = teks('A.9C', 'A.9B');
const GRAPH = teks('A.9D', 'A.9B');
const FOLDER = 'Algebra I/Module 4/Topic 1/Lesson 3';

/* ------------------------------------------------------------ examples */

const EXAMPLES = [
  example({
    id: 'ex-classify',
    skill: 'sequences.classify',
    problem: tex`Arithmetic, geometric or neither? $\;5, 10, 20, 40, \ldots$`,
    steps: [
      [tex`$10 - 5 = 5,\quad 20 - 10 = 10$`, 'Subtract neighbours: the differences change.'],
      [tex`$${cut('+5')},\ ${cut('+10')}$`, 'Not the same difference: not arithmetic.'],
      [tex`$\dfrac{10}{5} = ${purple('2')},\quad \dfrac{20}{10} = ${purple('2')},\quad \dfrac{40}{20} = ${purple('2')}$`, 'Divide neighbours: the ratio stays the same.'],
      [tex`$${green('\\text{Geometric}')},\ r = ${purple('2')}$`, 'Same ratio every time: geometric.'],
    ],
  }),
  example({
    id: 'ex-sequence',
    skill: 'sequences.geometricRule',
    problem: tex`Write the explicit rule for $2, 10, 50, 250, \ldots$ and find $a_6$.`,
    steps: [
      [tex`$a_1 = ${blue('2')}$`, 'The first term is the start.'],
      [tex`$r = \dfrac{10}{2} = ${purple('5')}$`, 'Divide any term by the one before.'],
      [tex`$a_n = ${blue('2')} \cdot ${purple('5')}^{\,n-1}$`, 'Start, times the ratio, n − 1 times.'],
      [tex`$a_6 = ${blue('2')} \cdot ${purple('5')}^{\,${amber('6')}-1} = 2 \cdot 5^5$`, 'Plug in n = 6.'],
      [tex`$a_6 = 2 \cdot 3125 = ${green('6250')}$`, 'Power first, then multiply.'],
    ],
  }),
  example({
    id: 'ex-rewrite',
    skill: 'sequences.toFunction',
    problem: tex`Rewrite $g_n = 28 \cdot 7^{\,n-1}$ as $f(n) = a \cdot b^n$.`,
    steps: [
      [tex`$28 \cdot 7^{\,n-1}$`, 'The exponent is n − 1, not n.'],
      [tex`$28 \cdot 7^{n} \cdot 7^{${purple('-1')}}$`, 'Product of Powers, backwards: n + (−1).'],
      [tex`$\dfrac{28}{7} \cdot 7^n$`, '7⁻¹ means divide by 7.'],
      [tex`$\dfrac{${cut('28')}\,${green('4')}}{${cut('7')}} \cdot 7^n$`, '28 ÷ 7 = 4.'],
      [tex`$f(n) = ${blue('4')} \cdot ${purple('7')}^{n}$`, 'a = 4 and b = 7.'],
    ],
  }),
  example({
    id: 'ex-table',
    skill: 'exponential.fromTable',
    problem: tex`Write $f(x) = a \cdot b^x$ for the table $x = 1, 2, 3, 4$ and $f(x) = 35, 175, 875, 4375$. Then find $f(5)$.`,
    steps: [
      [tex`$b = \dfrac{175}{35} = ${purple('5')}$`, 'Each step right multiplies by b.'],
      [tex`$f(0) = \dfrac{35}{${purple('5')}} = ${blue('7')}$`, 'Step back to x = 0: divide by b.'],
      [tex`$f(x) = ${blue('7')} \cdot ${purple('5')}^x$`, 'a is the value at x = 0.'],
      [tex`$f(${amber('5')}) = 7 \cdot 5^{${amber('5')}} = 7 \cdot 3125$`, 'Plug in 5. Power first.'],
      [tex`$f(5) = ${green('21875')}$`, 'Then multiply.'],
    ],
  }),
  example({
    id: 'ex-decay',
    skill: 'exponential.decay',
    problem: tex`A pile of sand is $64$ pounds and loses three-fourths of its weight each hour: $W(t) = 64 \left(\tfrac{1}{4}\right)^t$. Describe it and find $W(3)$.`,
    steps: [
      [tex`$a = ${blue('64')}$`, 'The amount at t = 0: the y-intercept.'],
      [tex`$b = ${purple('\\tfrac{1}{4}')} < 1$`, 'Between 0 and 1: decay.'],
      [tex`$W(${amber('3')}) = 64 \cdot \left(\tfrac{1}{4}\right)^{${amber('3')}} = \dfrac{64}{64}$`, 'Plug in 3.'],
      [tex`$W(3) = ${green('1')}$`, 'One pound left after 3 hours.'],
      [tex`$W(t) \to 0 \ \text{but never } {=}\, 0$`, 'Asymptote y = 0: always a part left.'],
    ],
  }),
  example({
    id: 'ex-model',
    skill: 'exponential.chooseModel',
    problem: tex`Linear or exponential? For the inputs 0, 1, 2, 3, Table P gives $5, 8, 11, 14$ and Table Q gives $5, 10, 20, 40$.`,
    steps: [
      [tex`$\text{P: } +3,\ +3,\ +3$`, 'Same difference: linear.'],
      [tex`$\text{Q: } +5,\ ${cut('+10')}$`, 'Q’s differences change: not linear.'],
      [tex`$\text{Q: } \times ${purple('2')},\ \times ${purple('2')},\ \times ${purple('2')}$`, 'Same ratio: exponential.'],
      [tex`$Q(x) = ${blue('5')} \cdot ${purple('2')}^x$`, 'a = value at x = 0; b = ratio.'],
    ],
  }),
];

/* ------------------------------------------------------------ Warm-Up */

const warmup = (P) => [
  item({
    id: `${P}-wu-1`,
    alignment: teks('A.12D', 'A.12C'),
    dok: 1,
    band: 1,
    prompt: tex`Add or multiply? Find the next term of each sequence. (A) $ {{a}}, {{a1}}, {{a2}}, {{a3}}, \ldots $ (B) $ {{g}}, {{g1}}, {{g2}}, {{g3}}, \ldots $ Then say how (B) changes.`,
    steps: ['Find what happens from term to term in (A).', 'Find what happens from term to term in (B).', 'Say how (B) changes.'],
    responses: [
      number('nextA', 'Next term of (A)', '{{a4}}'),
      number('nextB', 'Next term of (B)', '{{g4}}'),
      choice('howB', '(B) changes by…', ['multiplying by the same number each time', 'adding the same number each time', 'adding a bigger number each time, with no pattern', 'subtracting the same number each time'], 'multiplying by the same number each time'),
    ],
    hints: ['Subtract neighbours. Then divide neighbours. Which one stays the same?', '(A) adds {{d}} each time. (B) multiplies by {{r}} each time.'],
    slips: [slip('nextB', '{{gwrong}}', '(B) does not add the same amount: divide neighbours instead.')],
    back: ['3, 6, 12, 24 changes by…', ['× 2', '+ 3'], '× 2'],
    notes: [['Arithmetic or geometric', 'Arithmetic: add the same number (the common difference). Geometric: multiply by the same number (the common ratio).']],
    solution: {
      headline: 'Subtract, then divide.',
      reasoning: ['(A): the difference is always {{d}}, so the next term is {{a3}} + {{d}} = {{a4}}.', '(B): the ratio is always {{r}}, so the next term is {{g3}} · {{r}} = {{g4}}.'],
      answerSummary: '{{a4}}; {{g4}}; multiplying',
      commonError: 'Adding the last difference again in (B): its differences grow, but its ratio stays the same.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 20 }, d: { type: 'int', min: 3, max: 9 }, g: { type: 'int', min: 2, max: 5 }, r: { type: 'int', min: 2, max: 3 } },
      derived: { a1: 'a + d', a2: 'a + 2*d', a3: 'a + 3*d', a4: 'a + 4*d', g1: 'g*r', g2: 'g*r^2', g3: 'g*r^3', g4: 'g*r^4', gwrong: 'g*r^3 + (g*r^3 - g*r^2)' },
      constraints: ['a + 4*d != g*r^4'],
    },
  }),
  item({
    id: `${P}-wu-2`,
    alignment: teks('A.9C', 'A.11B'),
    dok: 1,
    band: 2,
    prompt: tex`Power first. Evaluate $ {{a}} \cdot {{b}}^{ {{x}} } $. Then evaluate $ {{a}} \cdot {{b}}^0 $.`,
    steps: ['Evaluate the power first.', 'Multiply by the number in front.', 'Evaluate the zero power, then multiply.'],
    responses: [
      number('value', '{{a}} · {{b}}^{{x}} =', '{{v}}'),
      number('zero', '{{a}} · {{b}}⁰ =', '{{a}}'),
    ],
    hints: ['Which comes first: the power, or the multiplication?', 'Raise the base to the power first, then multiply by the number in front. Any nonzero number to the 0 is 1.'],
    slips: [
      slip('value', '{{w}}', 'The exponent touches only {{b}}: raise {{b}} first, then multiply by {{a}}.'),
      slip('zero', '0', '{{b}}⁰ = 1, so the product is {{a}} · 1.'),
    ],
    back: ['In 3 · 2⁴, what is done first?', ['2⁴', '3 · 2'], '2⁴'],
    notes: [['Order of operations', 'Powers before multiplying: 3 · 2⁴ = 3 · 16 = 48, not 6⁴.']],
    solution: {
      headline: 'Power, then multiply.',
      reasoning: ['{{b}}^{{x}} = {{bx}}, and {{a}} · {{bx}} = {{v}}.', '{{b}}⁰ = 1, so {{a}} · {{b}}⁰ = {{a}}.'],
      answerSummary: '{{v}}; {{a}}',
      commonError: 'Multiplying first: ({{a}} · {{b}})^{{x}} raises the {{a}} too.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 9 }, b: { type: 'int', min: 2, max: 5 }, x: { type: 'int', min: 2, max: 4 } },
      derived: { bx: 'b^x', v: 'a*b^x', w: '(a*b)^x' },
      constraints: ['a != b'],
    },
  }),
  item({
    id: `${P}-wu-3`,
    alignment: teks('A.9C', 'A.11B'),
    dok: 1,
    band: 2,
    prompt: tex`Repeated halving. Evaluate $ {{c}} \left(\dfrac{1}{2}\right)^{ {{n}} } $. Each factor of $\dfrac{1}{2}$ does what to the amount?`,
    steps: ['Halve the amount once for each factor of one half.', 'Decide what each factor does.'],
    responses: [
      number('value', 'Value', '{{k}}'),
      choice('effect', 'Each factor of 1/2…', ['halves the amount', 'doubles the amount', 'subtracts 2 from the amount', 'subtracts 1/2 from the amount'], 'halves the amount'),
    ],
    hints: ['How many times do you halve {{c}}?', 'Halve {{c}} once, then again, {{n}} times in all.'],
    slips: [slip('value', '{{half}}', 'That halves only once: the exponent says {{n}} times.')],
    back: ['Half of 40 is…', ['20', '38'], '20'],
    solution: {
      headline: 'Halve, n times.',
      reasoning: ['(1/2)^{{n}} = 1/{{p}}.', '{{c}} ÷ {{p}} = {{k}}.'],
      answerSummary: '{{k}}; halves the amount',
      commonError: 'Halving only once: the exponent counts the factors of one half.',
    },
    generator: {
      parameters: { k: { type: 'int', min: 3, max: 15 }, n: { type: 'int', min: 2, max: 4 } },
      derived: { p: '2^n', c: 'k*2^n', half: 'k*2^n/2' },
    },
  }),
];

/* ----------------------------------------------------------- Classwork */

const classwork = (P) => [
  item({
    id: `${P}-cw-1`,
    alignment: teks('A.12D', 'A.1F'),
    skill: 'a1m4t1.sequences.classify',
    actions: ['sortIntoCategories'],
    requireRationale: true,
    dok: 2,
    band: 2,
    prompt: 'Arithmetic, geometric or neither? Sort each sequence. Give a reason for each group.',
    steps: ['Subtract neighbours in each sequence.', 'Divide neighbours in each sequence.', 'Sort each one, and give a reason for each group.'],
    ...sortBoard([
      { id: 'geometric', label: 'Geometric (same ratio)', cards: [['g1', '−2, −6, −18, −54, …'], ['g2', '45, 90, 180, 360, …'], ['g3', '1234, 123.4, 12.34, 1.234, …'], ['g4', '−16, 4, −1, 1/4, …'], ['g5', '−5, −5/2, −5/4, −5/8, …']] },
      { id: 'arithmetic', label: 'Arithmetic (same difference)', cards: [['a1', '3, 8, 13, 18, …'], ['a2', '20, 14, 8, 2, …']] },
      { id: 'neither', label: 'Neither', cards: [['n1', '2, 4, 8, 14, …'], ['n2', '1, 4, 9, 16, …']] },
    ], ['a1', 'g4', 'n1', 'g1', 'a2', 'g3', 'n2', 'g5', 'g2']),
    hints: [
      'For each card: is the difference the same each time? Is the ratio the same each time?',
      'A ratio can be a fraction or a negative number: −16, 4, −1 multiplies by −1/4.',
      '2, 4, 8, 14 adds 2, 4, 6: neither the difference nor the ratio stays the same.',
    ],
    back: ['10, 20, 40, 80 is…', ['geometric', 'arithmetic'], 'geometric'],
    notes: [['Geometric sequence', 'Each term is the one before times the same number r, the common ratio. r can be a fraction or negative.']],
    example: 'ex-classify',
    solution: {
      headline: 'Test the difference, then the ratio.',
      reasoning: ['Geometric: −2, −6, … (r = 3); 45, 90, … (r = 2); 1234, 123.4, … (r = 0.1); −16, 4, … (r = −1/4); −5, −5/2, … (r = 1/2).', 'Arithmetic: 3, 8, 13, 18 (+5) and 20, 14, 8, 2 (−6). Neither: 2, 4, 8, 14 and 1, 4, 9, 16.'],
      commonError: 'Calling 2, 4, 8, 14 geometric from its start: check every pair of neighbours.',
    },
  }),
  item({
    id: `${P}-cw-2`,
    alignment: SEQ,
    skill: 'a1m4t1.sequences.geometricRule',
    actions: ['buildSequenceTable', 'plotSequence', 'analyzeSequence', 'writeExplicit', 'findSequenceTerm'],
    dok: 2,
    band: 3,
    prompt: 'Build it, plot it, write its rule. The sequence 5, 15, 45, … multiplies by the same number each time. Fill in its terms, plot them, name the family and the common ratio, write the explicit rule, and find the 8th term.',
    steps: ['Fill in the terms.', 'Plot each term.', 'Name the family and the common ratio.', 'Write the explicit rule.', 'Find the 8th term.'],
    sequence: { kind: 'geometric', first: 5, ratio: 3 },
    targetN: 8,
    hints: [
      'What do you multiply the first term by to get the second? Does the same number take the second to the third?',
      'Each row is the row before times the ratio. The explicit rule is the first term times the ratio to the n − 1.',
      'For the 8th term, raise the ratio to the 7th power first, then multiply by 5.',
    ],
    back: ['In aₙ = 4 · 2ⁿ⁻¹, the first term is…', ['4', '2'], '4'],
    notes: [['Explicit rule', 'aₙ = a₁ · rⁿ⁻¹: start at a₁ and multiply by r, n − 1 times.']],
    example: 'ex-sequence',
    solution: {
      headline: 'First term, ratio, rule.',
      reasoning: ['The terms are 5, 15, 45, 135, 405: each is 3 times the one before.', 'Geometric with r = 3, so aₙ = 5 · 3ⁿ⁻¹.', 'a₈ = 5 · 3⁷ = 5 · 2187 = 10,935.'],
      answerSummary: 'aₙ = 5 · 3ⁿ⁻¹; a₈ = 10,935',
      commonError: 'Using n instead of n − 1 in the exponent: that multiplies the first term by the ratio one time too many.',
    },
  }),
  item({
    id: `${P}-cw-3`,
    alignment: teks('A.12D', 'A.9C', 'A.11B'),
    skill: 'a1m4t1.sequences.toFunction',
    dok: 2,
    band: 3,
    prompt: tex`Rice on a chessboard. Square $s$ holds $2^{\,s-1}$ grains of rice: 1, 2, 4, 8, … (a) How many grains are on square 10? (b) Rewrite $2^{\,s-1}$ as $f(s) = a \cdot b^s$. (c) Which is the first square with more than 1,000 grains?`,
    steps: ['Evaluate the rule for square 10.', 'Rewrite the rule as a times b to the s.', 'Find the first square past 1,000 grains.'],
    responses: [
      number('square10', '(a) Grains on square 10', '512'),
      number('a', '(b) a =', '1/2'),
      number('b', '(b) b =', '2'),
      number('first', '(c) First square with more than 1,000 grains', '11'),
    ],
    hints: [
      'For square 10, what is the exponent s − 1?',
      'Split the power with the Product of Powers: s − 1 = s + (−1). What is the power with exponent −1 worth?',
      'Keep doubling past square 10.',
    ],
    slips: [
      slip('square10', '1024', 'Square 10 uses the exponent 10 − 1 = 9.'),
      slip('a', '1', '2^(s − 1) = 2^s · 2⁻¹: the factor in front is 2⁻¹.'),
      slip('first', '10', 'Square 10 holds 2⁹ grains: not yet past 1,000.'),
    ],
    back: ['2⁻¹ equals…', ['one half', 'negative two'], 'one half'],
    notes: [['Sequence to function', 'Use the Product of Powers backwards: bⁿ⁻¹ = bⁿ · b⁻¹. Then multiply the number in front by b⁻¹.']],
    example: 'ex-rewrite',
    solution: {
      headline: 'Exponent rules turn n − 1 into n.',
      reasoning: ['Square 10: 2⁹ = 512 grains.', '2^(s − 1) = 2^s · 2⁻¹ = ½ · 2^s, so a = 1/2 and b = 2.', 'Square 11 holds 2¹⁰ = 1,024, the first past 1,000.'],
      answerSummary: '512; a = 1/2, b = 2; square 11',
      commonError: 'Using s instead of s − 1 in the exponent: every square is then counted one doubling too far.',
    },
  }),
  item({
    id: `${P}-cw-4`,
    alignment: WRITE,
    skill: 'a1m4t1.exponential.fromTable',
    taskType: 'modeling',
    dok: 2,
    band: 3,
    prompt: 'Healthy-breakfast selfies. A selfie challenge spreads: the table shows the number of selfies posted on day x. Model it with f(x) = a · bˣ. Find b and a, write the model, find the number of selfies on day 6, and say what a means.',
    table: {
      columns: [{ key: 'x', label: 'Day x' }, { key: 'f', label: 'Selfies f(x)' }],
      rows: [{ x: '1', f: '12' }, { x: '2', f: '48' }, { x: '3', f: '192' }, { x: '4', f: '768' }],
    },
    steps: ['Find the ratio between neighbouring days.', 'Step back one day from the first row to find a.', 'Write the model.', 'Evaluate the model for day 6.', 'Decide what a means.'],
    responses: [
      number('b', 'b =', '4'),
      number('a', 'a =', '3'),
      expression('model', 'f(x) =', '3(4)^x', { acceptedAnswers: ['3(4^x)', 'f(x)=3(4)^x', 'y=3(4)^x'] }),
      number('day6', 'Selfies on day 6', '12288'),
      choice('meaning', 'In this model, a means…', [
        'the value the pattern gives for day 0, before the table starts',
        'how many times the number of selfies multiplies each day',
        'the number of selfies on day 1, the first day in the table',
        'how many more selfies are posted each day than the day before',
      ], 'the value the pattern gives for day 0, before the table starts'),
    ],
    hints: [
      'What do you multiply 12 by to get 48?',
      'a is f(0): one step back from day 1, so divide by b.',
      'For day 6, raise b to the 6th power first, then multiply by a.',
    ],
    slips: [
      slip('a', '12', '12 is day 1. a is the value at day 0: one step back.'),
      slip('day6', '3072', 'That is day 5: multiply by 4 once more.'),
    ],
    back: ['In f(x) = 5 · 2ˣ, f(0) is…', ['5', '10'], '5'],
    notes: [['Exponential function', 'f(x) = a · bˣ: a = f(0), the start (the y-intercept); b = the ratio, what each step multiplies by.']],
    example: 'ex-table',
    solution: {
      headline: 'Ratio for b; step back for a.',
      reasoning: ['48 ÷ 12 = 4, 192 ÷ 48 = 4: b = 4.', 'f(0) = 12 ÷ 4 = 3: a = 3, so f(x) = 3 · 4ˣ.', 'f(6) = 3 · 4⁶ = 3 · 4096 = 12,288.'],
      answerSummary: 'b = 4; a = 3; f(x) = 3 · 4ˣ; 12,288; the value at day 0',
      commonError: 'Taking the first row of the table as a: a is the value at x = 0, and this table starts at x = 1.',
    },
  }),
  item({
    id: `${P}-cw-5`,
    alignment: GRAPH,
    skill: 'a1m4t1.exponential.decay',
    taskType: 'modeling',
    dok: 2,
    band: 3,
    prompt: tex`The magician’s rope. A rope is 10 feet long, and each cut leaves half of it: $L(c) = 10 \left(\dfrac{1}{2}\right)^c$ after $c$ cuts. The graph shows $L$. Find $a$ and $b$, the length after 7 cuts to the nearest thousandth of a foot, whether this is growth or decay, and what happens to the graph as $c$ grows.`,
    graph: {
      xMin: -1, xMax: 9, yMin: -1, yMax: 11,
      functions: [{ type: 'exponential', a: 10, base: 0.5 }],
      points: [{ x: 0, y: 10 }, { x: 1, y: 5 }, { x: 2, y: 2.5 }],
    },
    steps: ['Read a and b from the function.', 'Evaluate the length after 7 cuts.', 'Decide growth or decay.', 'Describe the graph as c grows.'],
    responses: [
      number('a', 'a =', '10'),
      number('b', 'b =', '1/2'),
      number('after7', 'Length after 7 cuts (feet, nearest thousandth)', '0.078125', { numericTolerance: 0.0005 }),
      choice('kind', 'Growth or decay?', ['decay: b is between 0 and 1', 'growth: a is greater than 1', 'decay: a is greater than b', 'growth: the rope is cut more times'], 'decay: b is between 0 and 1'),
      choice('asymptote', 'As c grows, the graph…', ['gets closer and closer to y = 0 but never reaches it', 'reaches y = 0 after 10 cuts, when the rope is gone', 'crosses the c-axis and goes negative after enough cuts', 'levels off at y = 1 and stays there for every cut'], 'gets closer and closer to y = 0 but never reaches it'),
    ],
    hints: [
      'Which number is the length before any cuts? Which number does each cut multiply by?',
      'For 7 cuts, raise the fraction to the 7th power first, then multiply.',
      'Halving a positive number always leaves a positive number.',
    ],
    slips: [
      slip('after7', '5', 'Each cut halves the length again: 7 cuts means 7 factors of 1/2.'),
      slip('after7', '0.15625', 'That is 6 cuts: halve once more.'),
    ],
    back: ['In f(x) = 8 · 3ˣ, b is…', ['3', '8'], '3'],
    notes: [
      ['Growth or decay', 'f(x) = a · bˣ with a > 0: b > 1 is growth, 0 < b < 1 is decay.'],
      ['Asymptote', 'The graph gets closer and closer to y = 0 but never reaches it.'],
    ],
    example: 'ex-decay',
    solution: {
      headline: 'b between 0 and 1: decay toward 0.',
      reasoning: ['a = 10 (the length before cutting) and b = 1/2.', 'L(7) = 10 · (1/2)⁷ = 10/128 ≈ 0.078 feet.', 'b < 1, so it is decay. Halving never reaches 0: the graph approaches the asymptote y = 0.'],
      answerSummary: 'a = 10; b = 1/2; ≈ 0.078 ft; decay; approaches y = 0',
      commonError: 'Subtracting one half each cut: a factor of one half multiplies, so the rope halves each time.',
    },
  }),
  item({
    id: `${P}-cw-6`,
    alignment: teks('A.9C', 'A.12D'),
    skill: 'a1m4t1.exponential.chooseModel',
    dok: 3,
    band: 3,
    prompt: 'Linear or exponential? Table A lists 3, 8, 13, 18 and Table B lists 4, 6, 9, 13.5, both for x = 0, 1, 2, 3. Decide which model fits Table A, write f(x) = a · bˣ for Table B, and decide which geometric sequence is not an exponential function.',
    steps: ['Test Table A’s differences and ratios.', 'Find b for Table B.', 'Find a for Table B.', 'Decide which sequence is not an exponential function.'],
    responses: [
      choice('tableA', 'Table A is…', ['linear: it adds 5 each time', 'exponential: it multiplies by the same number', 'exponential: it grows', 'neither linear nor exponential'], 'linear: it adds 5 each time'),
      number('b', 'Table B: b =', '1.5'),
      number('a', 'Table B: a =', '4'),
      choice('notFunction', 'Which geometric sequence can NOT be written as f(x) = a · bˣ with b > 0?', ['−16, 4, −1, 1/4, …', '45, 90, 180, 360, …', '1234, 123.4, 12.34, …', '−5, −5/2, −5/4, …'], '−16, 4, −1, 1/4, …'),
    ],
    hints: [
      'Subtract neighbours, then divide neighbours. Which stays the same in each table?',
      'Divide neighbours in Table B. It starts at x = 0: which value is a?',
      'An exponential function needs b > 0. Which sequence has a negative ratio?',
    ],
    slips: [
      slip('b', '2', 'Table B does not add 2 each time: divide neighbours.'),
      slip('a', '6', '6 is at x = 1. a is the value at x = 0.'),
    ],
    back: ['2, 6, 18, 54 multiplies by…', ['3', '12'], '3'],
    example: 'ex-model',
    solution: {
      headline: 'Same difference: linear. Same ratio: exponential.',
      reasoning: ['Table A adds 5 each time: linear, not exponential.', 'Table B multiplies by 1.5 each time and starts at 4: f(x) = 4 · 1.5ˣ.', '−16, 4, −1, … has r = −1/4 < 0: its signs switch, so no exponential function with b > 0 fits it.'],
      answerSummary: 'linear; b = 1.5; a = 4; −16, 4, −1, 1/4, …',
      commonError: 'Calling any table that increases exponential: test the ratio, not only whether it grows.',
    },
  }),
];

/* ------------------------------------------------------------ Practice */

const practiceRegular = (P) => [
  item({
    id: `${P}-pr-1`,
    alignment: SEQ,
    actions: ['analyzeSequence', 'findSequenceTerm'],
    dok: 2,
    band: 2,
    prompt: 'A geometric sequence starts 80, 40, 20, 10, … Name its family and common ratio, and find its 7th term.',
    steps: ['Name the family.', 'Find the common ratio.', 'Find the 7th term.'],
    sequence: { kind: 'geometric', first: 80, ratio: 0.5 },
    displayCount: 4,
    targetN: 7,
    hints: ['What do you multiply 80 by to get 40?', 'The ratio is a fraction: each term is half the one before.', 'a₇ = 80 · r⁶.'],
    back: ['8, 4, 2, 1 multiplies by…', ['one half', 'two'], 'one half'],
    example: 'ex-sequence',
    solution: {
      headline: 'A ratio less than 1 shrinks.',
      reasoning: ['Each term is half the one before: geometric, r = 1/2.', 'a₇ = 80 · (1/2)⁶ = 80/64 = 1.25.'],
      answerSummary: 'geometric; r = 1/2; a₇ = 1.25',
      commonError: 'Calling the ratio −40 because the terms go down by 40 at first: that is a difference, and it changes.',
    },
  }),
  item({
    id: `${P}-pr-2`,
    alignment: SEQ,
    dok: 1,
    band: 2,
    prompt: tex`Find the common ratio and the 5th term of the geometric sequence $ {{a}}, {{a1}}, {{a2}}, \ldots $`,
    steps: ['Divide a term by the one before.', 'Multiply until the 5th term.'],
    responses: [number('r', 'r =', '{{r}}'), number('fifth', 'a₅ =', '{{a4}}')],
    hints: ['What do you multiply the first term by to get the second?', 'Multiply the first term by the ratio four times.'],
    slips: [slip('fifth', '{{a3}}', 'That is the 4th term: multiply by {{r}} once more.')],
    back: ['In 2, 10, 50, … the ratio is…', ['5', '8'], '5'],
    example: 'ex-sequence',
    solution: {
      headline: 'Ratio, then multiply.',
      reasoning: ['{{a1}} ÷ {{a}} = {{r}}.', 'a₅ = {{a}} · {{r}}⁴ = {{a4}}.'],
      answerSummary: 'r = {{r}}; a₅ = {{a4}}',
      commonError: 'Stopping at the 4th term: count the terms from a₁.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 13 }, r: { type: 'int', min: 2, max: 4 } },
      derived: { a1: 'a*r', a2: 'a*r^2', a3: 'a*r^3', a4: 'a*r^4' },
      constraints: ['a != r'],
    },
  }),
  item({
    id: `${P}-pr-3`,
    alignment: teks('A.9D', 'A.9C'),
    dok: 1,
    band: 2,
    prompt: tex`$f(x) = {{a}} \cdot {{b}}^x$. Evaluate $f({{x}})$, and find the y-intercept of its graph.`,
    steps: ['Plug in the x-value: power first.', 'Find the y-intercept.'],
    responses: [number('value', 'f({{x}}) =', '{{v}}'), number('intercept', 'y-intercept (write only the number)', '{{a}}')],
    hints: ['Which is first: the power, or the multiplication?', 'The y-intercept is f(0), and {{b}}⁰ = 1.'],
    slips: [slip('value', '{{w}}', 'Only {{b}} is raised to the power: power first, then multiply by {{a}}.')],
    back: ['In f(x) = a · bˣ, f(0) is…', ['a', 'a · b'], 'a'],
    example: 'ex-table',
    solution: {
      headline: 'Power first; f(0) = a.',
      reasoning: ['f({{x}}) = {{a}} · {{bx}} = {{v}}.', 'f(0) = {{a}} · 1 = {{a}}.'],
      answerSummary: '{{v}}; {{a}}',
      commonError: 'Multiplying {{a}} · {{b}} before raising to the power.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 9 }, b: { type: 'int', min: 2, max: 5 }, x: { type: 'int', min: 2, max: 4 } },
      derived: { bx: 'b^x', v: 'a*b^x', w: '(a*b)^x' },
      constraints: ['a != b'],
    },
  }),
  item({
    id: `${P}-pr-4`,
    alignment: WRITE,
    taskType: 'modeling',
    dok: 2,
    band: 2,
    prompt: tex`Model it. A colony starts with $ {{a}} $ bacteria and the number multiplies by $ {{b}} $ every hour. Write $P(t) = a \cdot b^t$, then find the number of bacteria after $ {{t}} $ hours.`,
    steps: ['Find the starting amount, a.', 'Find the hourly factor, b.', 'Evaluate the model.'],
    responses: [number('a', 'a =', '{{a}}'), number('b', 'b =', '{{b}}'), number('after', 'Bacteria after {{t}} hours', '{{v}}')],
    hints: ['Which number is the start, and which multiplies each hour?', 'Plug the hours into the model: power first, then multiply.'],
    slips: [slip('after', '{{lin}}', 'The colony multiplies each hour; it does not add the same amount.')],
    back: ['In P(t) = a · bᵗ, the start is…', ['the number in front', 'the base'], 'the number in front'],
    example: 'ex-table',
    solution: {
      headline: 'Start and factor.',
      reasoning: ['a = {{a}} (the start) and b = {{b}} (the hourly factor).', 'P({{t}}) = {{a}} · {{bt}} = {{v}}.'],
      answerSummary: 'a = {{a}}; b = {{b}}; {{v}}',
      commonError: 'Multiplying the start by the factor times the hours: that is linear growth, not exponential.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 20, max: 90, step: 10 }, b: { type: 'int', min: 2, max: 4 }, t: { type: 'int', min: 3, max: 5 } },
      derived: { bt: 'b^t', v: 'a*b^t', lin: 'a*b*t' },
    },
  }),
  item({
    id: `${P}-pr-5`,
    alignment: teks('A.9C', 'A.9B'),
    taskType: 'modeling',
    dok: 2,
    band: 2,
    prompt: tex`A ball is dropped from $ {{h}} $ feet, and each bounce reaches half the height before. Write $H(n) = a \cdot b^n$ for the height after $n$ bounces, then find the height after $ {{n}} $ bounces.`,
    steps: ['Find a, the height before any bounce.', 'Find b, the factor for each bounce.', 'Evaluate after the bounces.'],
    responses: [number('a', 'a =', '{{h}}'), number('b', 'b =', '1/2'), number('after', 'Height after {{n}} bounces (feet)', '{{k}}')],
    hints: ['Which number is the start? What does each bounce multiply the height by?', 'Halve the starting height once for each bounce.'],
    slips: [slip('after', '{{half}}', 'That halves only once: {{n}} bounces halve {{n}} times.')],
    back: ['Halving each bounce multiplies the height by…', ['one half', 'two'], 'one half'],
    example: 'ex-decay',
    solution: {
      headline: 'Decay: b between 0 and 1.',
      reasoning: ['a = {{h}} and b = 1/2.', 'H({{n}}) = {{h}} · (1/2)^{{n}} = {{h}} ÷ {{p}} = {{k}}.'],
      answerSummary: 'a = {{h}}; b = 1/2; {{k}} feet',
      commonError: 'Writing b = 2: each bounce halves the height, so b is one half.',
    },
    generator: {
      parameters: { k: { type: 'int', min: 3, max: 15 }, n: { type: 'int', min: 2, max: 4 } },
      derived: { p: '2^n', h: 'k*2^n', half: 'k*2^n/2' },
    },
  }),
  item({
    id: `${P}-pr-6`,
    alignment: teks('A.12D', 'A.11B'),
    dok: 2,
    band: 3,
    prompt: tex`Rewrite $g_n = {{a}} \cdot {{r}}^{\,n-1}$ as $f(n) = c \cdot {{r}}^n$. Then find $g_3$.`,
    steps: ['Split the power with the Product of Powers.', 'Divide the number in front by the ratio.', 'Evaluate the third term.'],
    responses: [number('c', 'c =', '{{c}}'), number('third', 'g₃ =', '{{g3}}')],
    hints: ['Split the power: n − 1 = n + (−1). What does the factor with exponent −1 do?', 'Divide the number in front by the ratio.'],
    slips: [slip('c', '{{a}}', 'The exponent changed from n − 1 to n: the number in front must change too.')],
    back: ['5⁻¹ means…', ['divide by 5', 'multiply by −5'], 'divide by 5'],
    example: 'ex-rewrite',
    solution: {
      headline: 'Product of Powers, backwards.',
      reasoning: ['{{a}} · {{r}}^(n − 1) = {{a}} · {{r}}ⁿ · {{r}}⁻¹ = {{c}} · {{r}}ⁿ.', 'g₃ = {{a}} · {{r}}² = {{g3}}.'],
      answerSummary: 'c = {{c}}; g₃ = {{g3}}',
      commonError: 'Keeping the same number in front after changing the exponent from n − 1 to n.',
    },
    generator: {
      parameters: { c: { type: 'int', min: 2, max: 12 }, r: { type: 'int', min: 2, max: 5 } },
      derived: { a: 'c*r', g3: 'c*r^3' },
      constraints: ['c != r'],
    },
  }),
];

const honorsAdditions = (H) => [
  item({
    id: `${H}-prh-1`,
    alignment: teks('A.12D', 'A.11B'),
    dok: 3,
    band: 4,
    prompt: tex`Honors. A geometric sequence with $r > 0$ has $a_2 = {{p}}$ and $a_4 = {{q}}$. Find $r$ and $a_1$.`,
    steps: ['Decide how many factors of r take a₂ to a₄.', 'Solve for r.', 'Step back from a₂ to a₁.'],
    responses: [number('r', 'r =', '{{r}}'), number('first', 'a₁ =', '{{a}}')],
    hints: ['From a₂ to a₄ you multiply by r twice. What is a₄ ÷ a₂?', 'r² = {{q}} ÷ {{p}} = {{r2}}, and r > 0.', 'a₁ = a₂ ÷ r.'],
    slips: [slip('r', '{{halfgap}}', 'a₄ = a₂ · r², not a₂ · 2r: take the square root of {{r2}}.')],
    back: ['a₄ is a₂ times…', ['r²', '2r'], 'r²'],
    example: 'ex-sequence',
    solution: {
      headline: 'Two steps means r².',
      reasoning: ['a₄ = a₂ · r², so r² = {{q}} ÷ {{p}} = {{r2}} and r = {{r}}.', 'a₁ = {{p}} ÷ {{r}} = {{a}}.'],
      answerSummary: 'r = {{r}}; a₁ = {{a}}',
      commonError: 'Dividing a₄ − a₂ by 2: the terms multiply, they do not add.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 12 }, r: { type: 'int', min: 2, max: 5 } },
      derived: { p: 'a*r', q: 'a*r^3', r2: 'r*r', halfgap: '(a*r^3 - a*r)/2' },
      constraints: ['a != r', '(a*r^3 - a*r)/2 != r'],
    },
  }),
  item({
    id: `${H}-prh-2`,
    alignment: teks('A.9C', 'A.9D'),
    taskType: 'modeling',
    dok: 3,
    band: 4,
    prompt: tex`Honors. Two savings plans: Plan A gives $f(x) = 100 + 50x$ dollars after $x$ weeks; Plan B gives $g(x) = 2^x$ dollars. Find both after 10 weeks, and the first whole week when Plan B is ahead.`,
    steps: ['Evaluate the first plan for the given weeks.', 'Evaluate the second plan for the given weeks.', 'Compare week by week to find when the second plan passes the first.'],
    responses: [number('a10', 'Plan A after 10 weeks', '600'), number('b10', 'Plan B after 10 weeks', '1024'), number('first', 'First week Plan B is ahead', '10')],
    hints: ['Which plan adds the same amount, and which multiplies?', 'Check week 9: 100 + 50 · 9 against 2⁹.', 'Week 9: 550 against 512. Check the next week.'],
    slips: [slip('first', '9', 'At week 9 Plan A has 550 and Plan B has 512: B is not ahead yet.')],
    back: ['2⁹ equals…', ['512', '18'], '512'],
    example: 'ex-model',
    solution: {
      headline: 'Exponential growth passes linear growth.',
      reasoning: ['f(10) = 100 + 500 = 600 and g(10) = 2¹⁰ = 1,024.', 'Week 9: 550 > 512, so A is still ahead. Week 10: 1,024 > 600: B is ahead from week 10.'],
      answerSummary: '600; 1,024; week 10',
      commonError: 'Judging by the early weeks: Plan B starts far behind, but it doubles every week.',
    },
  }),
  item({
    id: `${H}-prh-3`,
    alignment: teks('A.9C', 'A.1G'),
    dok: 3,
    band: 4,
    prompt: tex`Honors. Justify: for $f(x) = a \cdot b^x$, the ratio $\dfrac{f(x + 1)}{f(x)}$ is always $b$. Check it for $f(x) = {{a}} \cdot {{b}}^x$ at $x = {{x}}$, then explain why it is true.`,
    steps: ['Evaluate f at the given x.', 'Evaluate f at the next x.', 'Divide, and explain why the ratio is always b.'],
    responses: [
      number('fx', 'f({{x}}) =', '{{v}}'),
      number('fnext', 'f({{x1}}) =', '{{vn}}'),
      choice('why', 'Why is the ratio always b?', [
        'a cancels, and bˣ⁺¹ ÷ bˣ = b by the Quotient of Powers.',
        'The table always goes up by the same amount each step.',
        'Any number divided by itself is b, so every ratio is b.',
        'a and b are whole numbers, so the outputs divide evenly.',
      ], 'a cancels, and bˣ⁺¹ ÷ bˣ = b by the Quotient of Powers.'),
    ],
    hints: ['What is f({{x1}}) ÷ f({{x}}) for your numbers?', 'Write the ratio as a · b^(x + 1) over a · bˣ. What cancels?'],
    back: ['b⁵ ÷ b⁴ equals…', ['b', '1'], 'b'],
    example: 'ex-rewrite',
    solution: {
      headline: 'a cancels; the powers leave b.',
      reasoning: ['f({{x}}) = {{v}} and f({{x1}}) = {{vn}}; {{vn}} ÷ {{v}} = {{b}}.', 'In general, a · b^(x + 1) ÷ (a · bˣ) = b^(x + 1 − x) = b.'],
      answerSummary: '{{v}}; {{vn}}; a cancels and the Quotient of Powers leaves b',
      commonError: 'Checking differences: an exponential function has a constant ratio, not a constant difference.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 9 }, b: { type: 'int', min: 2, max: 4 }, x: { type: 'int', min: 2, max: 4 } },
      derived: { x1: 'x + 1', v: 'a*b^x', vn: 'a*b^(x+1)' },
      constraints: ['a != b'],
    },
  }),
  withOwnHint('How many factors of b take f(0) to f(2)? What number, squared, gives that factor?', auditedCcmrQuestion({
    documentId: 'mm_sat_A_9B_recover-factor-two-periods_v21',
    questionId: `${H}-prh-4`,
    scaffold: { prompt: 'Let’s back up. In f(x) = a · bˣ, f(2) is f(0) times…', options: ['b²', '2b'], correct: 'b²' },
    commonError: 'Halving the two-period factor instead of taking its square root.',
  })),
  withOwnHint('The output is a times b to the n. What do you divide the output by to get a?', auditedCcmrQuestion({
    documentId: 'mm_sat_A_9B_recover-initial-from-output_v21',
    questionId: `${H}-prh-5`,
    scaffold: { prompt: 'Let’s back up. To undo multiplying by bⁿ, you…', options: ['divide by bⁿ', 'subtract bⁿ'], correct: 'divide by bⁿ' },
    commonError: 'Dividing by b times n instead of by b to the n.',
  })),
];

/* ------------------------------------------------------- Exit Ticket */

const dol = (P) => [
  exitItem({
    id: `${P}-dol-1`,
    alignment: SEQ,
    dok: 1,
    band: 2,
    prompt: tex`Find the common ratio and the 6th term of the geometric sequence $ {{a}}, {{a1}}, {{a2}}, \ldots $`,
    steps: ['Find the common ratio.', 'Find the 6th term.'],
    responses: [number('r', 'r =', '{{r}}'), number('sixth', 'a₆ =', '{{a5}}')],
    slips: [slip('sixth', '{{a4}}', 'That is the 5th term.')],
    solution: {
      headline: 'Ratio, then a₁ · r⁵.',
      reasoning: ['{{a1}} ÷ {{a}} = {{r}}.', 'a₆ = {{a}} · {{r}}⁵ = {{a5}}.'],
      answerSummary: 'r = {{r}}; a₆ = {{a5}}',
      commonError: 'Using r⁶ for the 6th term: from a₁ to a₆ is 5 steps.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 15 }, r: { type: 'int', min: 2, max: 4 } },
      derived: { a1: 'a*r', a2: 'a*r^2', a4: 'a*r^4', a5: 'a*r^5' },
      constraints: ['a != r'],
    },
  }),
  exitItem({
    id: `${P}-dol-2`,
    alignment: teks('A.9C', 'A.9B'),
    dok: 2,
    band: 2,
    prompt: tex`An exponential function has $f(1) = {{f1}}$, $f(2) = {{f2}}$, $f(3) = {{f3}}$. Write $f(x) = a \cdot b^x$: find $b$ and $a$.`,
    steps: ['Find the ratio between neighbouring values.', 'Step back one step to find a.'],
    responses: [number('b', 'b =', '{{b}}'), number('a', 'a =', '{{a}}')],
    slips: [slip('a', '{{f1}}', 'That is f(1). a is f(0).')],
    solution: {
      headline: 'Ratio for b; step back for a.',
      reasoning: ['{{f2}} ÷ {{f1}} = {{b}}.', 'a = f(0) = {{f1}} ÷ {{b}} = {{a}}.'],
      answerSummary: 'b = {{b}}; a = {{a}}',
      commonError: 'Using f(1) as a.',
    },
    generator: {
      parameters: { a: { type: 'int', min: 2, max: 12 }, b: { type: 'int', min: 2, max: 5 } },
      derived: { f1: 'a*b', f2: 'a*b^2', f3: 'a*b^3' },
      constraints: ['a != b'],
    },
  }),
  exitItem({
    id: `${P}-dol-3`,
    alignment: GRAPH,
    dok: 2,
    band: 2,
    prompt: tex`$V(t) = {{c}} \left(\dfrac{1}{2}\right)^t$. Is it growth or decay? Find $V({{n}})$.`,
    steps: ['Decide growth or decay from the factor.', 'Evaluate the function.'],
    responses: [
      choice('kind', 'Growth or decay?', ['decay: b is between 0 and 1', 'growth: b is greater than 1', 'growth: the starting amount is large', 'decay: the exponent is t'], 'decay: b is between 0 and 1'),
      number('value', 'V({{n}}) =', '{{k}}'),
    ],
    solution: {
      headline: 'b < 1: decay.',
      reasoning: ['b = 1/2 is between 0 and 1: decay.', 'V({{n}}) = {{c}} ÷ {{p}} = {{k}}.'],
      answerSummary: 'decay; {{k}}',
      commonError: 'Calling it growth because {{c}} is large: b decides growth or decay.',
    },
    generator: {
      parameters: { k: { type: 'int', min: 3, max: 15 }, n: { type: 'int', min: 2, max: 4 } },
      derived: { p: '2^n', c: 'k*2^n' },
    },
  }),
];

/* ------------------------------------------------------------ the files */

const assignment = (honors) => ({
  title: `Geometric Sequences and Exponential Functions${honors ? ' Honors' : ''} (M4 T1 L3)`,
  courseId: 'algebra1',
  folder: FOLDER,
  instructionalPurpose: 'lesson',
  gradingPurpose: 'classwork',
  essentialQuestion: 'How are geometric sequences and exponential functions alike, and how do a and b describe them?',
  instructions: 'Geometric sequences and exponential functions, in one class period. Each new kind of question opens a short worked example first: in the colour code, blue is the start (a), purple is the ratio (b), amber is a value you plug in, and green is the result. Build the sequence in the Sequence Explorer when a question opens it. You have 3 tries on each Warm-Up, Classwork and Practice question, with hints. The Exit Ticket is one try with no hints.',
  teacherNotes: `Algebra I Module 4 Topic 1 Lesson 3 (TEKS A.12D, A.12C, A.9B, A.9C, A.9D), two 45-minute sessions in the slides, one 90-minute lesson here. Warm-Up closes the gaps Bluebonnet assumes: adding against multiplying in a pattern, the order of operations in a · bˣ (3 · 2⁴ = 48, not 6⁴), and repeated halving. Classwork follows the slides: sorting sequences A–F, building 5, 15, 45, … in the Sequence Explorer (table, plot, ratio, explicit rule), the rice on the chessboard (2^(s−1) = ½ · 2^s, the slides' worked example), the healthy-breakfast selfies (f(x) = 3 · 4ˣ), the magician's rope (decay and the asymptote, with its graph), and linear against exponential tables. Each Classwork question opens its own colour-coded worked example.${honors ? ' Honors version: the same lesson with three DOK 3 items in Practice (two terms to r and a₁, linear against exponential savings, and why f(x + 1)/f(x) = b) and two audited Digital SAT items from the CCMR bank, so it is ready as written.' : ''} Pacing: Warm-Up 10, Classwork 50, Practice 20, Exit Ticket 10 minutes. Warm-Up and Exit Ticket are generated per student and back Recovery.`,
});

const P = 'm4t1l3';
const H = 'm4t1l3h';

const lesson = (honors) => {
  const prefix = honors ? H : P;
  return {
    schemaVersion: 5,
    assignment: assignment(honors),
    variantPolicy: clone(VARIANT_POLICY),
    lessonSupports: { examples: clone(EXAMPLES) },
    sections: [
      { id: 'warmup', role: 'warmup', title: 'Warm-Up — Add, Multiply, Power First', recommendedMinutes: 10, questions: warmup(prefix) },
      { id: 'classwork', role: 'classwork', title: 'Classwork — Geometric Sequences and Exponential Functions', recommendedMinutes: 50, questions: classwork(prefix) },
      { id: 'practice', role: 'practice', title: honors ? 'Practice — Sequences and Exponential Models, with Honors Extension and College-Readiness' : 'Practice — Sequences and Exponential Models', recommendedMinutes: 20, questions: honors ? [...practiceRegular(prefix), ...honorsAdditions(prefix)] : practiceRegular(prefix) },
      { id: 'dol', role: 'dol', title: 'Exit Ticket (DOL) — Geometric Sequences and Exponential Functions', recommendedMinutes: 10, questions: dol(prefix) },
    ],
  };
};

export const L3_REGULAR = {
  file: 'teacher-import-jsons/algebra1-module4/T1_L3_Geometric_Sequences_and_Exponential_Functions.json',
  lesson: lesson(false),
};

export const L3_HONORS = {
  file: 'teacher-import-jsons/algebra1-module4/T1_L3_Geometric_Sequences_and_Exponential_Functions_Honors.json',
  lesson: lesson(true),
};
