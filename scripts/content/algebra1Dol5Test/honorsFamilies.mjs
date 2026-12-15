/*
 * THE ALGEBRA I HONORS DOL #5 TEST: thirteen secure families at the same
 * thirteen places and TEKS as the regular test (regularFamilies.mjs), each a
 * harder version of the same skill. Three are DOK 3: 8 (find the error),
 * 11 (work backward from a slope) and 13 (interpret the crossing as an
 * inequality).
 */
import {
  N, P, cx, equationField, family, fracKey, fracPlain, gcd, graphStimulus, inequalityField, lin, linKey, numberField,
  pairField, panels, range, setField, signed, tableStimulus, version,
} from './kit.mjs';

const LINE_FEEDBACK = [
  'Not yet. Check the slope: divide the change in y by the change in x between two points, not by one.',
  'Check the y-intercept: it is the value of y when x is zero. Substitute a point you know into y = mx + b to find it.',
];

/* Honors 1 · A.2A · from words, with no table: the student builds both sets. */
const h01 = () => {
  const versions = [];
  for (const b of range(3, 12)) for (const lo of range(2, 8)) {
    const xs = range(lo, lo + 3);
    const ys = xs.map((x) => b * x);
    versions.push(version({
      prompt: `A bakery sells muffins only in boxes of ${b}. A school orders at least ${lo} boxes and at most ${lo + 3} boxes. The function gives the number of muffins, y, in x boxes. What are the reasonable domain and range of the function? Write each one as a set.`,
      fields: [setField('domain', 'Domain', xs), setField('range', 'Range', ys)],
      hints: [
        'The input is the number of boxes. The school can only order whole boxes, between the least and the most it will order.',
        'Each output is the number of muffins in that many boxes.',
        'List the values inside braces instead of writing an inequality: the function is discrete.',
      ],
      feedback: [
        'Not yet. Check that the domain lists every whole number of boxes the school could order, and nothing else.',
        'Check the range: multiply each number of boxes in your domain by the muffins in one box.',
      ],
      solution: [`Domain {${xs.join(', ')}}; range {${ys.join(', ')}}.`, [
        `The school orders whole boxes, from ${lo} to ${lo + 3}, so x can only be ${xs.join(', ')}. The function is discrete.`,
        `Domain: {${xs.join(', ')}}.`,
        `Each box holds ${b} muffins, so y = ${b}x: ${xs.map((x, index) => `${b}(${x}) = ${ys[index]}`).join(', ')}.`,
        `Range: {${ys.join(', ')}}.`,
      ], `domain {${xs.join(', ')}}; range {${ys.join(', ')}}`, `Writing ${lo} ≤ x ≤ ${lo + 3}. That includes part of a box; a count of boxes is discrete, so list the whole numbers as a set.`],
    }));
  }
  return family({ id: 'a1h_dol5_t01_domain_range_words', standard: 'A.2A', label: 'Discrete domain and range from words', representation: 'verbal', versions });
};

/* Honors 2 · A.2C · the equation of a graphed line with a fraction slope. */
const h02 = () => {
  const versions = [];
  for (const p of range(1, 5)) for (const q of range(2, 5)) for (const s of [-1, 1]) for (const b of range(-5, 5)) {
    if (gcd(p, q) !== 1 || p === q || b === 0 || Math.abs(b + s * p) > 9) continue;
    const slope = `${s < 0 ? '-' : ''}${p}/${q}`;
    const slopePlain = `${s < 0 ? '−' : ''}${p}/${q}`;
    versions.push(version({
      prompt: 'A line is graphed on the coordinate grid. Write the equation of the line in slope-intercept form, y = mx + b.',
      stimulus: graphStimulus({
        xMin: -10, xMax: 10, yMin: -10, yMax: 10,
        lines: [{ points: [[0, b], [q, b + s * p]] }],
        description: 'One straight line on a coordinate grid. The x-axis and the y-axis each run from −10 to 10, with a grid line at every whole number.',
      }),
      fields: [equationField('line', 'Equation of the line', `y=(${slope})x${b > 0 ? `+${b}` : b}`)],
      hints: [
        'Find where the line meets the y-axis: that is b.',
        'Find a second point where the line crosses grid lines exactly. The slope is the rise over the run between the two points.',
        'A line that falls from left to right has a negative slope.',
      ],
      feedback: LINE_FEEDBACK,
      solution: [`y = (${slopePlain})x ${signed(b)}`, [
        `The line meets the y-axis at (0, ${N(b)}), so b = ${N(b)}.`,
        `It also passes through the grid point (${q}, ${N(b + s * p)}). From (0, ${N(b)}) to (${q}, ${N(b + s * p)}), the rise is ${N(s * p)} and the run is ${q}.`,
        `The slope is ${slopePlain}.`,
        `The equation is y = (${slopePlain})x ${signed(b)}.`,
      ], `y = (${slopePlain})x ${signed(b)}`, `Writing the slope as run over rise, ${q}/${N(s * p)}. The slope is the rise (up or down) over the run (across).`],
    }));
  }
  return family({ id: 'a1h_dol5_t02_equation_from_graph', standard: 'A.2C', secondary: ['A.3A'], label: 'An equation from a graph with a fraction slope', representation: 'graph', band: 4, versions });
};

/* Honors 3 · A.2I · two tables, neither with an x = 0 row. */
const h03 = () => {
  const versions = [];
  for (const m1 of range(-4, 4)) for (const b1 of range(-6, 6)) for (const m2 of range(-3, 3)) for (const b2 of range(-6, 6)) {
    if (m1 === 0 || m2 === 0 || b1 === 0 || b2 === 0 || m1 === m2 || b1 === b2) continue;
    const x1 = [-3, -1, 1, 3];
    const x2 = [-4, -1, 2, 5];
    const y1 = x1.map((x) => m1 * x + b1);
    const y2 = x2.map((x) => m2 * x + b2);
    versions.push(version({
      prompt: 'Each table shows four points on a line. Neither table includes x = 0. Write the system of equations that Line 1 and Line 2 represent, each in the form y = mx + b.',
      stimulus: panels(
        { ...tableStimulus(['x', 'y'], x1.map((x, index) => [x, y1[index]])), title: 'Line 1' },
        { ...tableStimulus(['x', 'y'], x2.map((x, index) => [x, y2[index]])), title: 'Line 2' },
      ),
      fields: [equationField('line1', 'Line 1', `y=${linKey(m1, b1)}`), equationField('line2', 'Line 2', `y=${linKey(m2, b2)}`)],
      hints: [
        'For each line, divide the change in y by the change in x between two rows. The x-values do not go up by one.',
        'Neither table shows the y-intercept. Substitute a point and the slope into y = mx + b to find it.',
      ],
      feedback: LINE_FEEDBACK,
      solution: [`y = ${lin(m1, b1)} and y = ${lin(m2, b2)}`, [
        `Line 1: from (−1, ${N(y1[1])}) to (1, ${N(y1[2])}), y changes by ${N(2 * m1)} while x changes by 2, so the slope is ${N(m1)}.`,
        `Use (1, ${N(y1[2])}): ${N(y1[2])} = ${N(m1)}(1) + b, so b = ${N(b1)}. Line 1 is y = ${lin(m1, b1)}.`,
        `Line 2: from (−1, ${N(y2[1])}) to (2, ${N(y2[2])}), y changes by ${N(3 * m2)} while x changes by 3, so the slope is ${N(m2)}.`,
        `Use (2, ${N(y2[2])}): ${N(y2[2])} = ${N(m2)}(2) + b, so b = ${N(b2)}. Line 2 is y = ${lin(m2, b2)}.`,
      ], `y = ${lin(m1, b1)}; y = ${lin(m2, b2)}`, 'Dividing Line 2’s change in y by 1. Its x-values go up by 3, so divide the change in y by 3.'],
    }));
  }
  return family({ id: 'a1h_dol5_t03_system_from_tables', standard: 'A.2I', secondary: ['A.2C'], label: 'A system from two tables without x = 0', representation: 'table', band: 4, versions });
};

/* Honors 4 · A.2I · one price described from the other, plus a purchase. */
const h04 = () => {
  const versions = [];
  for (const px of range(2, 5)) for (const r of range(2, 4)) for (const e of range(1, 6)) for (const n of range(3, 6)) {
    if (n === r) continue;
    const py = r * px + e;
    const t = n * px + py;
    versions.push(version({
      prompt: `At a school store, a calculator costs $${e} more than ${r} times the price of a notebook. Mia paid $${t} for ${n} notebooks and 1 calculator. Let x be the price of one notebook and y be the price of one calculator, in dollars. What system of equations can be used to find the price of each item?`,
      fields: [
        equationField('price', 'Equation that compares the prices', `y=${r}x+${e}`, 'an equation in x and y'),
        equationField('mia', 'Equation for Mia’s purchase', `${n}x+y=${t}`, 'an equation in x and y'),
      ],
      hints: [
        'Translate the comparison in order: the calculator price equals some number times the notebook price, plus some dollars.',
        'For Mia’s purchase, the cost of the notebooks plus the cost of the calculator equals what she paid.',
      ],
      feedback: [
        'Not yet. In the comparison, the dollars more are added after multiplying the notebook price.',
        'Check Mia’s equation: the number of notebooks goes with x, and one calculator is y.',
      ],
      solution: [`y = ${r}x + ${e} and ${n}x + y = ${t}`, [
        `"${r} times the price of a notebook" is ${r}x, and "$${e} more than" that adds ${e}: y = ${r}x + ${e}.`,
        `Mia: ${n} notebooks cost ${n}x and 1 calculator costs y. Together they cost $${t}, so ${n}x + y = ${t}.`,
        `The system is y = ${r}x + ${e} and ${n}x + y = ${t}. (Its solution is x = ${px} and y = ${py}.)`,
      ], `y = ${r}x + ${e}; ${n}x + y = ${t}`, `Writing y = ${r}(x + ${e}). The ${e} dollars are added after multiplying the notebook price by ${r}, not before.`],
    }));
  }
  return family({ id: 'a1h_dol5_t04_write_system_compare', standard: 'A.2I', label: 'Write a system with a comparison', representation: 'verbal', band: 4, versions });
};

/* Honors 5 · A.3C · graph a standard-form line: its intercepts and slope. */
const h05 = () => {
  const versions = [];
  const sides = [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6];
  for (const u of sides) for (const v of sides) {
    if (Math.abs(u) % Math.abs(v) === 0 || Math.abs(v) % Math.abs(u) === 0) continue;
    // v·x + u·y = u·v, scaled to lowest terms with A positive.
    const g = gcd(u, v);
    const sign = Math.sign(v);
    const A = Math.abs(v) / g;
    const B = (sign * u) / g;
    const C = (sign * u * v) / g;
    const slope = fracKey(-v, u);
    versions.push(version({
      prompt: `To graph the line ${A}x ${signed(B)}y = ${N(C)}, Rosa finds its two intercepts and its slope. What are the x-intercept and the y-intercept, as ordered pairs? What is the slope?`,
      fields: [
        pairField('xIntercept', 'The x-intercept (x, y)', u, 0),
        pairField('yIntercept', 'The y-intercept (x, y)', 0, v),
        numberField('slope', 'Slope', slope),
      ],
      hints: [
        'The x-intercept is the point where y is zero. Substitute zero for y and solve for x.',
        'The y-intercept is the point where x is zero. Substitute zero for x and solve for y.',
        'The slope is the rise over the run from one intercept to the other, or solve the equation for y.',
      ],
      feedback: [
        'Not yet. Check each intercept: an x-intercept has y-coordinate zero, and a y-intercept has x-coordinate zero.',
        'Check the slope’s sign: does the line rise or fall from the x-intercept to the y-intercept?',
      ],
      solution: [`(${N(u)}, 0), (0, ${N(v)}); slope ${fracPlain(-v, u)}.`, [
        `x-intercept: let y = 0, so ${A}x = ${N(C)} and x = ${N(u)}. The point is (${N(u)}, 0).`,
        `y-intercept: let x = 0, so ${N(B)}y = ${N(C)} and y = ${N(v)}. The point is (0, ${N(v)}).`,
        `Slope from (${N(u)}, 0) to (0, ${N(v)}): (${N(v)} − 0) ÷ (0 − ${P(u)}) = ${fracPlain(-v, u)}.`,
        'Plot the two intercepts and draw the line through them.',
      ], `(${N(u)}, 0); (0, ${N(v)}); slope ${fracPlain(-v, u)}`, `Swapping the intercepts, (${N(v)}, 0) and (0, ${N(u)}). Setting y = 0 gives the x-intercept, and setting x = 0 gives the y-intercept.`],
    }));
  }
  return family({ id: 'a1h_dol5_t05_standard_form_intercepts', standard: 'A.3C', secondary: ['A.3A'], label: 'Intercepts and slope to graph a standard-form line', band: 4, versions });
};

/* Honors 6 · A.3C · the intercepts of a graphed situation, and what each means. */
const h06 = () => {
  const versions = [];
  for (const w of range(100, 300, 20)) for (const e of range(4, 12)) {
    versions.push(version({
      prompt: 'A water tank is drained at a steady rate. The graph shows the number of gallons of water left in the tank, y, after x minutes. Use the intercepts of the graph to complete each sentence.',
      stimulus: graphStimulus({
        xMin: 0, xMax: 14, yMin: 0, yMax: 320, xTickStep: 1, yTickStep: 20,
        xAxisLabel: 'Time (minutes)', yAxisLabel: 'Water left (gallons)',
        lines: [{ points: [[0, w], [e, 0]] }],
        description: 'One straight line on a grid. Time runs from 0 to 14 minutes across, and water left from 0 to 320 gallons up, with a grid line every 20 gallons.',
      }),
      fields: [
        numberField('start', 'The y-intercept means the tank starts with ___ gallons.', w),
        numberField('empty', 'The x-intercept means the tank is empty after ___ minutes.', e),
      ],
      hints: [
        'The y-intercept is on the vertical axis, where no time has passed.',
        'The x-intercept is on the horizontal axis, where no water is left.',
      ],
      feedback: [
        'Not yet. Check which axis each intercept is on: the amount of water is read up, the time across.',
        'Read each intercept against the grid lines carefully: the vertical grid lines are a minute apart and the horizontal ones twenty gallons apart.',
      ],
      solution: [`The tank starts with ${w} gallons and is empty after ${e} minutes.`, [
        `The y-intercept is where the line meets the y-axis, at x = 0 minutes: (0, ${w}). Before any draining, the tank holds ${w} gallons.`,
        `The x-intercept is where the line meets the x-axis, where y = 0 gallons: (${e}, 0). After ${e} minutes no water is left.`,
      ], `${w} gallons; ${e} minutes`, 'Swapping the meanings. The y-intercept is an amount of water (at 0 minutes); the x-intercept is a time (at 0 gallons).'],
    }));
  }
  return family({ id: 'a1h_dol5_t06_intercepts_in_context', standard: 'A.3C', secondary: ['A.2A'], label: 'Intercepts of a graphed situation', representation: 'graph', versions });
};

/* Honors 7 · A.5A · a triangle whose three sides are expressions. */
const h07 = () => {
  const versions = [];
  for (const a of range(3, 5)) for (const d of range(1, 4)) for (const c of range(2, 9)) for (const x of range(5, 12)) {
    const pq = a * (x - d);
    const qr = x + c;
    const pr = 2 * x;
    if (!(pq > qr + 1) || !(pq > pr + 1) || !(pq < qr + pr) || c === a * d) continue;
    const per = pq + qr + pr;
    versions.push(version({
      prompt: `Triangle PQR has side lengths PQ = ${a}(x − ${d}) units, QR = x + ${c} units and PR = 2x units. The perimeter of the triangle is ${per} units. What is the value of x? What is the length of the longest side?`,
      fields: [numberField('x', 'x =', x), numberField('longest', 'Longest side (units)', pq)],
      hints: [
        'The perimeter is the sum of the three sides. Write the equation, distribute and combine like terms.',
        'After you find x, put it into every side’s expression before you compare the sides.',
      ],
      feedback: [
        'Not yet. Check the distributing: the number outside the parentheses multiplies both terms.',
        'The longest side is a length, not x. Work out all three lengths and compare them.',
      ],
      solution: [`x = ${x}; the longest side, PQ, is ${pq} units.`, [
        `Add the sides: ${a}(x − ${d}) + (x + ${c}) + 2x = ${per}.`,
        `Distribute and combine: ${a}x − ${a * d} + x + ${c} + 2x = ${per}, so ${a + 3}x ${signed(c - a * d)} = ${per}.`,
        `Solve: ${a + 3}x = ${(a + 3) * x}, so x = ${x}.`,
        `The sides are PQ = ${a}(${x} − ${d}) = ${pq}, QR = ${x} + ${c} = ${qr} and PR = 2(${x}) = ${pr}. The longest is PQ, ${pq} units.`,
      ], `x = ${x}; longest side ${pq}`, `Stopping at x = ${x}, or choosing the side with the biggest number in its label. Put x into every side’s expression, then compare the lengths.`],
    }));
  }
  return family({ id: 'a1h_dol5_t07_triangle_perimeter', standard: 'A.5A', label: 'A perimeter equation with three expressions', representation: 'verbal', band: 4, versions });
};

/* Honors 8 · A.5A · DOK 3 · find the error in a worked solution, then solve it. */
const h08 = () => {
  const versions = [];
  for (const a of range(2, 5)) for (const g of range(2, 3)) for (const b of range(1, 6)) for (const e of range(1, 12)) {
    const ab = a * b;
    if ((ab + e) % g !== 0 || (ab - e) % g !== 0 || ab === e) continue;
    const c = a + g;
    const x = (ab + e) / g;
    const xw = (ab - e) / g;
    const check = a * (x + b);
    versions.push(version({
      prompt: `Ana solved the equation ${a}(x + ${b}) = ${c}x − ${e}. The table shows Ana’s work. Ana made one mistake, so her answer is wrong. In which step did Ana make her mistake? What is the correct solution?`,
      stimulus: tableStimulus(['Step', 'Ana’s work'], [
        ['1', `${a}x + ${ab} = ${c}x − ${e}`],
        ['2', `${ab} = ${g}x − ${e}`],
        ['3', `${N(ab - e)} = ${g}x`],
        ['4', `${N(xw)} = x`],
      ]),
      fields: [numberField('step', 'Ana’s mistake is in Step', 3), numberField('x', 'The correct solution: x =', x)],
      hints: [
        'Check each step against the one before it. What was done to both sides?',
        'To undo a subtraction, add the same number to both sides.',
      ],
      feedback: [
        'Not yet. The first wrong step is the mistake; the steps after it only carry it along.',
        'Solve the equation yourself, then compare your steps with Ana’s one at a time.',
      ],
      solution: [`The mistake is in Step 3. The correct solution is x = ${x}.`, [
        `Step 1 is right: ${a}(x + ${b}) = ${a}x + ${ab}.`,
        `Step 2 is right: subtracting ${a}x from both sides gives ${ab} = ${g}x − ${e}.`,
        `Step 3 is wrong: to undo − ${e}, add ${e} to both sides. ${ab} + ${e} = ${g}x, so ${ab + e} = ${g}x (Ana subtracted ${e}).`,
        `Divide by ${g}: x = ${x}. Check: ${a}(${x} + ${b}) = ${check} and ${c}(${x}) − ${e} = ${check}.`,
      ], `Step 3; x = ${x}`, 'Choosing Step 4 because the answer is wrong there. Step 4 divides correctly; the first wrong step is Step 3, and Step 4 carries its mistake.'],
    }));
  }
  return family({ id: 'a1h_dol5_t08_find_the_error', standard: 'A.5A', label: 'Find the error, then solve', dok: 3, band: 4, representation: 'table', versions });
};

/* Honors 9 · A.5C · counts related by a difference, and a value. */
const h09 = () => {
  const versions = [];
  for (const s of range(5, 9)) for (const g of range(2, 6)) for (const ad of range(10, 30, 2)) for (const k of range(3, 12, 3)) {
    const a = s + g;
    const st = ad + k;
    const t = s * st + a * ad;
    versions.push(version({
      prompt: `A theater sold student tickets for $${s} each and adult tickets for $${a} each. It sold ${k} more student tickets than adult tickets and collected $${t} in all. How many adult tickets did the theater sell?`,
      fields: [numberField('adult', 'Adult tickets', ad)],
      hints: [
        'One equation compares the two counts; the other adds up the money.',
        '“More student tickets than adult tickets” means the student count is the adult count plus that many.',
      ],
      feedback: [
        'Not yet. The difference between the counts is not their total: check the equation that compares them.',
        'Check which count the question asks for: the adult tickets.',
      ],
      solution: [`The theater sold ${ad} adult tickets.`, [
        `Let x be student tickets and y be adult tickets: x = y + ${k} and ${s}x + ${a}y = ${t}.`,
        `Substitute y + ${k} for x: ${s}(y + ${k}) + ${a}y = ${t}.`,
        `Distribute and combine: ${2 * s + g}y + ${s * k} = ${t}, so ${2 * s + g}y = ${(2 * s + g) * ad} and y = ${ad}.`,
        `Check: ${st} student tickets is ${k} more than ${ad}, and ${s}(${st}) + ${a}(${ad}) = ${t}.`,
      ], `${ad} adult tickets`, `Writing x + y = ${k}. The ${k} is the difference between the counts, x − y = ${k}, not their total.`],
    }));
  }
  return family({ id: 'a1h_dol5_t09_difference_and_value', standard: 'A.5C', secondary: ['A.2I'], label: 'A system with a difference and a value', representation: 'verbal', band: 4, versions });
};

/* Honors 10 · A.5C · substitution with a nonzero constant; x and y are fractions. */
const h10 = () => {
  const versions = [];
  for (const p of range(2, 7)) for (const q of range(2, 5)) for (const k of range(1, 4)) for (const r of range(1, 9)) {
    if (p === q || r === p * k) continue;
    const xKey = fracKey(r + q * k, p + q);
    const yKey = fracKey(r - p * k, p + q);
    if (!xKey.includes('/') || !yKey.includes('/')) continue;
    versions.push(version({
      prompt: `Look at this system of equations: ${p}x + ${q}y = ${r} and y = x − ${k}. What is the solution of the system? Write each value as a fraction in simplest form.`,
      fields: [numberField('x', 'x =', xKey), numberField('y', 'y =', yKey)],
      hints: [
        'Substitute the expression for y into the first equation.',
        'Solve for x, then use the second equation to find y. Keep both answers as fractions in simplest form.',
      ],
      feedback: [
        'Not yet. When you substitute, the number in front of y multiplies both terms of the expression.',
        'Check your pair in both equations.',
      ],
      solution: [`x = ${fracPlain(r + q * k, p + q)} and y = ${fracPlain(r - p * k, p + q)}`, [
        `Substitute x − ${k} for y: ${p}x + ${q}(x − ${k}) = ${r}.`,
        `Distribute and combine: ${p}x + ${q}x − ${q * k} = ${r}, so ${p + q}x = ${r + q * k} and x = ${fracPlain(r + q * k, p + q)}.`,
        `Find y: y = x − ${k} = ${r + q * k}/${p + q} − ${k * (p + q)}/${p + q} = ${N(r - p * k)}/${p + q} = ${fracPlain(r - p * k, p + q)}.`,
        `Check in the first equation: ${p}(${fracPlain(r + q * k, p + q)}) + ${q}(${fracPlain(r - p * k, p + q)}) = ${r}.`,
      ], `(${fracPlain(r + q * k, p + q)}, ${fracPlain(r - p * k, p + q)})`, `Distributing ${q}(x − ${k}) as ${q}x − ${k}. The ${q} multiplies both terms, so it is ${q}x − ${q * k}.`],
    }));
  }
  return family({ id: 'a1h_dol5_t10_substitution_fractions', standard: 'A.5C', label: 'Substitution with fraction answers', band: 4, versions });
};

/* Honors 11 · A.3A · DOK 3 · backward from a slope to the coefficient of x. */
const h11 = () => {
  const versions = [];
  for (const sn of range(-5, 5)) for (const sd of range(2, 4)) for (const t of range(1, 3)) for (const C of range(2, 20, 3)) {
    if (sn === 0 || gcd(sn, sd) !== 1 || sd * t > 9) continue;
    const B = sd * t;
    const k = -sn * t;
    const slope = `${N(sn)}/${sd}`;
    versions.push(version({
      prompt: `The line kx + ${B}y = ${C} has a slope of ${slope}. What is the value of k?`,
      fields: [numberField('k', 'k =', k)],
      hints: [
        'Solve the equation for y in terms of k, so it reads y = mx + b.',
        'The slope is the coefficient of x. Set it equal to the given slope and solve for k.',
      ],
      feedback: [
        'Not yet. Check the sign: moving kx to the other side makes it negative.',
        'Substitute your k back into the equation and find the slope. Is it the given slope?',
      ],
      solution: [`k = ${N(k)}`, [
        `Solve for y: ${B}y = −kx + ${C}, so y = (−k/${B})x + ${C}/${B}.`,
        `The slope is −k/${B}. Set it equal to the given slope: −k/${B} = ${slope}.`,
        `Multiply both sides by −${B}: k = −${B}(${slope}) = ${N(k)}.`,
        `Check: the line ${cx(k)} + ${B}y = ${C} has slope −${P(k)}/${B} = ${slope}.`,
      ], `k = ${N(k)}`, `Forgetting the minus sign: in Ax + By = C the slope is −A/B, so k = ${N(-k)} gives the slope with the wrong sign.`],
    }));
  }
  return family({ id: 'a1h_dol5_t11_coefficient_from_slope', standard: 'A.3A', label: 'Work backward from a slope', dok: 3, band: 4, versions });
};

/* Honors 12 · A.3F · a system with one line in standard form. */
const h12 = () => {
  const versions = [];
  for (const m1 of [-3, -2, -1, 1, 2, 3]) for (const m2 of [-3, -2, -1]) for (const K of [2, 3]) for (const x0 of range(-4, 4)) for (const y0 of range(-5, 5)) {
    const b1 = y0 - m1 * x0;
    const b2 = y0 - m2 * x0;
    if (m1 === m2 || Math.abs(b1) > 8 || Math.abs(b2) > 8 || b1 === b2 || b1 === 0 || b2 === 0 || x0 === y0) continue;
    const A = -m2 * K;
    const C = b2 * K;
    versions.push(version({
      prompt: `Rewrite the second equation in slope-intercept form, then graph the system y = ${lin(m1, b1)} and ${A}x + ${K}y = ${N(C)} to find its solution. What is the slope of the second line? What is the solution of the system?`,
      fields: [numberField('slope2', 'Slope of the second line', m2), pairField('solution', 'Solution (x, y)', x0, y0)],
      hints: [
        'Solve the second equation for y: subtract the x-term from both sides, then divide every term by the number in front of y.',
        'Graph both lines from their y-intercepts and slopes. The solution is the point the lines share.',
        'Check your point in both equations.',
      ],
      feedback: [
        'Not yet. The slope of a line in standard form is not the number in front of x: solve for y first.',
        'Check your solution in both equations. Both must be true.',
      ],
      solution: [`Slope ${N(m2)}; one solution, (${N(x0)}, ${N(y0)}).`, [
        `Solve ${A}x + ${K}y = ${N(C)} for y: ${K}y = ${N(-A)}x ${signed(C)}, then divide every term by ${K}: y = ${lin(m2, b2)}. Its slope is ${N(m2)}.`,
        `Graph y = ${lin(m1, b1)} through (0, ${N(b1)}), and y = ${lin(m2, b2)} through (0, ${N(b2)}).`,
        `The slopes are different, so the lines meet once: at (${N(x0)}, ${N(y0)}).`,
        `Check: ${N(m1)}(${N(x0)}) ${signed(b1)} = ${N(y0)} and ${A}(${N(x0)}) + ${K}(${N(y0)}) = ${N(C)}.`,
      ], `slope ${N(m2)}; (${N(x0)}, ${N(y0)})`, `Reading ${A} as the slope of the second line. Solve for y first: its slope is ${N(m2)}.`],
    }));
  }
  return family({ id: 'a1h_dol5_t12_system_standard_form', standard: 'A.3F', secondary: ['A.3A'], label: 'Graph a system with a standard-form line', band: 4, versions });
};

/* Honors 13 · A.3G · DOK 3 · interpret the crossing as an inequality. */
const h13 = () => {
  const versions = [];
  for (const ra of [1, 2]) for (const gap of [1, 2]) for (const fb of range(2, 6)) for (const h of range(3, 8)) {
    const rb = ra + gap;
    const fa = fb + gap * h;
    const y0 = rb * h + fb;
    if (rb * (h + 2) + fb > 36 || fa > 24 || y0 % 2 !== 0) continue;
    const h1 = h + 1;
    versions.push(version({
      prompt: 'Two taxi companies charge a pickup fee plus a charge for each mile. Company A has a higher pickup fee and a lower charge per mile. The graph shows the total cost of a ride with each company, y dollars, for a ride of x miles. Where do the two lines meet? For what numbers of miles, x, is a ride with Company A cheaper than a ride with Company B? Write an inequality.',
      stimulus: graphStimulus({
        xMin: 0, xMax: 12, yMin: 0, yMax: 40, xTickStep: 1, yTickStep: 2,
        xAxisLabel: 'Distance (miles)', yAxisLabel: 'Total cost (dollars)',
        lines: [{ points: [[0, fa], [12, fa + 12 * ra]], label: 'Company A' }, { points: [[0, fb], [12, fb + 12 * rb]], label: 'Company B' }],
        description: 'Two straight lines, Company A and Company B, on a grid. Distance runs from 0 to 12 miles across, and total cost from 0 to 40 dollars up, with a grid line every 2 dollars.',
      }),
      fields: [pairField('meet', 'The lines meet at (x, y)', h, y0), inequalityField('cheaper', 'A ride with Company A is cheaper when', `x>${h}`)],
      hints: [
        'Where the lines meet, the two rides cost the same.',
        'A ride is cheaper with the company whose line is lower. Is Company A’s line lower before the lines meet, or after?',
        'At the meeting point the costs are equal, so it is not part of “cheaper”.',
      ],
      feedback: [
        'Not yet. Company A’s line starts higher, so it is not the cheaper one for short rides.',
        'Check the inequality sign: the costs are equal at the meeting point itself.',
      ],
      solution: [`The lines meet at (${h}, ${y0}); Company A is cheaper when x > ${h}.`, [
        `The lines meet at (${h}, ${y0}): a ${h}-mile ride costs $${y0} with either company.`,
        'Before the meeting point, Company A’s line is above Company B’s: A’s higher pickup fee makes short rides cost more.',
        `After it, Company A’s line is below Company B’s, because A charges less for each mile. At exactly ${h} miles they cost the same, so A is cheaper only when x > ${h}.`,
        `Check one ride past the meeting point: for ${h1} miles, Company A charges ${fa} + ${h1} × ${ra} = ${fa + ra * h1} dollars and Company B charges ${fb} + ${h1} × ${rb} = ${fb + rb * h1} dollars.`,
      ], `(${h}, ${y0}); x > ${h}`, `Writing x < ${h}. Company A’s line starts higher, so A is cheaper only after the lines meet: for rides longer than ${h} miles.`],
    }));
  }
  return family({ id: 'a1h_dol5_t13_interpret_crossing', standard: 'A.3G', secondary: ['A.3F'], label: 'Interpret where two graphs meet', dok: 3, band: 4, representation: 'graph', versions });
};

export const HONORS_FAMILIES = [h01, h02, h03, h04, h05, h06, h07, h08, h09, h10, h11, h12, h13];
