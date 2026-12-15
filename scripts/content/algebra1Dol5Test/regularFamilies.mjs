/*
 * THE REGULAR ALGEBRA I DOL #5 TEST: thirteen secure families, one per place
 * of the district DOL #5 blueprint, in its order:
 *
 *   A.2A  A.2C  A.2I  A.2I  A.3C  A.3C  A.5A  A.5A  A.5C  A.5C  A.3A  A.3F  A.3G
 *
 * Place N assesses what DOL #5 Review question N practised, with a new
 * situation and every student's own numbers. The secure Test has answer boxes
 * and no graphing board, so a place that the review graphed asks for what the
 * graph is built from (the points to plot) or read from (a drawn graph).
 * tests/platform/algebra1Dol5Test.test.mjs works every key out again from
 * the prompt.
 */
import {
  N, P, cx, equationField, family, fracKey, fracPlain, gcd, graphStimulus, lin, linKey, numberField, pairField,
  panels, range, setField, signed, tableStimulus, version,
} from './kit.mjs';

const LINE_FEEDBACK = [
  'Not yet. Check the slope: divide the change in y by the change in x between two rows, not by one.',
  'Check the y-intercept: it is the value of y when x is zero. Substitute a point you know into y = mx + b to find it.',
];

/* 1 · A.2A · a discrete domain and range, from a table, as sets. */
const r01 = () => {
  const versions = [];
  for (const x1 of range(1, 3)) for (const p of range(2, 20)) {
    const xs = range(x1, x1 + 4);
    const ys = xs.map((x) => p * x);
    versions.push(version({
      prompt: `The art club sells raffle tickets for $${p} each. Each person may buy from ${xs[0]} to ${xs[4]} tickets. The table shows the total cost, y, of buying x tickets, for every number of tickets a person can buy. What is the domain of the function? What is the range? Write each one as a set, such as {1, 2, 3}.`,
      stimulus: tableStimulus(['Tickets bought, x', 'Total cost ($), y'], xs.map((x, index) => [x, ys[index]])),
      fields: [setField('domain', 'Domain', xs), setField('range', 'Range', ys)],
      hints: [
        'The domain is the set of input values: the numbers of tickets a person can buy, from the x-column.',
        'The range is the set of output values: the total costs, from the y-column.',
        'Tickets are bought whole, so list the values inside braces instead of writing an inequality.',
      ],
      feedback: [
        'Not yet. Check which column is which: the domain comes from the x-column and the range from the y-column.',
        'Check that each set lists every value in its column once, inside braces, separated by commas.',
      ],
      solution: [`Domain {${xs.join(', ')}}; range {${ys.join(', ')}}.`, [
        `The x-values are the numbers of tickets a person can buy: ${xs.join(', ')}. Nobody buys part of a ticket, so these are the only x-values.`,
        `Domain: {${xs.join(', ')}}.`,
        `The y-values are the total costs in the table: ${ys.join(', ')}.`,
        `Range: {${ys.join(', ')}}.`,
      ], `domain {${xs.join(', ')}}; range {${ys.join(', ')}}`, `Writing the domain as ${xs[0]} ≤ x ≤ ${xs[4]}. That would include part of a ticket; the function is discrete, so the domain is only the whole numbers in the table.`],
    }));
  }
  return family({ id: 'a1_dol5_t01_domain_range_table', standard: 'A.2A', label: 'Discrete domain and range from a table', representation: 'table', band: 2, versions });
};

/* 2 · A.2C · a linear function from a table whose x-values skip. */
const r02 = () => {
  const versions = [];
  for (const m of [-5, -4, -3, -2, 2, 3, 4, 5]) for (const b of range(-9, 9)) {
    if (b === 0) continue;
    const xs = [-5, -2, 1, 3];
    const ys = xs.map((x) => m * x + b);
    versions.push(version({
      prompt: 'The table shows some values of the linear function g. Write an equation for g in the form y = mx + b.',
      stimulus: tableStimulus(['x', 'g(x)'], xs.map((x, index) => [x, ys[index]])),
      fields: [equationField('function', 'Equation for g', `y=${linKey(m, b)}`)],
      hints: [
        'The slope is the change in g(x) divided by the change in x. The x-values do not go up by one, so divide by how much x changes.',
        'Use any row and the slope in y = mx + b to find b.',
      ],
      feedback: LINE_FEEDBACK,
      solution: [`y = ${lin(m, b)}`, [
        `Slope from the rows x = −2 and x = 1: (${N(ys[2])} − ${P(ys[1])}) ÷ (1 − (−2)) = ${N(3 * m)} ÷ 3 = ${N(m)}.`,
        `Check with x = 1 and x = 3: (${N(ys[3])} − ${P(ys[2])}) ÷ 2 = ${N(m)}. The rate is constant.`,
        `Use the row x = 1: ${N(ys[2])} = ${N(m)}(1) + b, so b = ${N(b)}.`,
        `g(x) = ${lin(m, b)}, so y = ${lin(m, b)}.`,
      ], `y = ${lin(m, b)}`, 'Dividing the change in g(x) by 1 because the rows look like steps. The x-values jump by 3 or 2, so divide by the change in x.'],
    }));
  }
  return family({ id: 'a1_dol5_t02_function_from_table', standard: 'A.2C', secondary: ['A.3A'], label: 'A linear function from a table', representation: 'table', versions });
};

/* 3 · A.2I · a system from two tables; Line 2 has the x = 0 row. */
const r03 = () => {
  const versions = [];
  for (const m1 of range(1, 4)) for (const b1 of range(-6, 6)) for (const m2 of range(-4, -1)) for (const b2 of range(-6, 6)) {
    if (b1 === 0 || b2 === 0 || b1 === b2) continue;
    const x1 = [-3, -1, 1, 3];
    const x2 = [-2, 0, 2, 4];
    const y1 = x1.map((x) => m1 * x + b1);
    const y2 = x2.map((x) => m2 * x + b2);
    versions.push(version({
      prompt: 'Line 1 and Line 2 are graphs of linear functions. Each table shows four points on one line. Which system of equations do Line 1 and Line 2 represent? Write each equation in the form y = mx + b.',
      stimulus: panels(
        { ...tableStimulus(['x', 'y'], x1.map((x, index) => [x, y1[index]])), title: 'Line 1' },
        { ...tableStimulus(['x', 'y'], x2.map((x, index) => [x, y2[index]])), title: 'Line 2' },
      ),
      fields: [equationField('line1', 'Line 1', `y=${linKey(m1, b1)}`), equationField('line2', 'Line 2', `y=${linKey(m2, b2)}`)],
      hints: [
        'For each line, divide the change in y by the change in x between two rows to find the slope.',
        'The y-intercept is the value of y when x is zero. One table shows it; for the other, substitute a point into y = mx + b.',
      ],
      feedback: LINE_FEEDBACK,
      solution: [`y = ${lin(m1, b1)} and y = ${lin(m2, b2)}`, [
        `Line 1: from (−1, ${N(y1[1])}) to (1, ${N(y1[2])}), y changes by ${N(2 * m1)} while x changes by 2, so the slope is ${N(m1)}.`,
        `Line 1 has no row at x = 0. Use (1, ${N(y1[2])}): ${N(y1[2])} = ${N(m1)}(1) + b, so b = ${N(b1)}. Line 1 is y = ${lin(m1, b1)}.`,
        `Line 2: from (0, ${N(b2)}) to (2, ${N(y2[2])}), y changes by ${N(2 * m2)} while x changes by 2, so the slope is ${N(m2)}. The row (0, ${N(b2)}) gives b = ${N(b2)}.`,
        `Line 2 is y = ${lin(m2, b2)}.`,
      ], `y = ${lin(m1, b1)}; y = ${lin(m2, b2)}`, 'Using the first y-value in Line 1’s table as its y-intercept. That row is at x = −3, not x = 0.'],
    }));
  }
  return family({ id: 'a1_dol5_t03_system_from_tables', standard: 'A.2I', secondary: ['A.2C'], label: 'A system of equations from two tables', representation: 'table', versions });
};

/* 4 · A.2I · two purchases of the same two items: write the system. */
const r04 = () => {
  const versions = [];
  for (const n1 of range(4, 6)) for (const n2 of range(4, 6)) for (const px of range(5, 9)) for (const py of range(2, 5)) {
    const t1 = n1 * px + 3 * py;
    const t2 = 2 * px + n2 * py;
    versions.push(version({
      prompt: `A movie theater sells large popcorns for the same price each and drinks for the same price each. The Garcia family paid $${t1} for ${n1} large popcorns and 3 drinks. The Lee family paid $${t2} for 2 large popcorns and ${n2} drinks. Let x be the price of one large popcorn and y be the price of one drink, in dollars. What system of equations can be used to find the price of each item?`,
      fields: [
        equationField('garcia', 'Equation for the Garcia family’s purchase', `${n1}x+3y=${t1}`, 'an equation in x and y'),
        equationField('lee', 'Equation for the Lee family’s purchase', `2x+${n2}y=${t2}`, 'an equation in x and y'),
      ],
      hints: [
        'The cost of several popcorns is the number of popcorns times x. The cost of several drinks is the number of drinks times y.',
        'For each family, the popcorn cost plus the drink cost equals what the family paid.',
      ],
      feedback: [
        'Not yet. Check that each number of popcorns is with x and each number of drinks is with y.',
        'Each equation describes one family’s purchase: its total goes on the other side of the equals sign.',
      ],
      solution: [`${n1}x + 3y = ${t1} and 2x + ${n2}y = ${t2}`, [
        `Garcia family: ${n1} popcorns cost ${n1}x and 3 drinks cost 3y. Together they cost $${t1}, so ${n1}x + 3y = ${t1}.`,
        `Lee family: 2 popcorns cost 2x and ${n2} drinks cost ${n2}y. Together they cost $${t2}, so 2x + ${n2}y = ${t2}.`,
        `The system is ${n1}x + 3y = ${t1} and 2x + ${n2}y = ${t2}. (Its solution is x = ${px} and y = ${py}.)`,
      ], `${n1}x + 3y = ${t1}; 2x + ${n2}y = ${t2}`, `Putting the numbers of items on the wrong letters, such as ${n1}y + 3x. The letter x is the popcorn price, so it goes with the number of popcorns.`],
    }));
  }
  return family({ id: 'a1_dol5_t04_write_system', standard: 'A.2I', label: 'Write a system from a situation', representation: 'verbal', versions });
};

/* 5 · A.3C · the points to plot to graph y = (p/q)x + b. */
const r05 = () => {
  const versions = [];
  for (const p of range(1, 5)) for (const q of range(2, 5)) for (const b of range(-7, 4)) {
    if (p === q || gcd(p, q) !== 1 || b === 0) continue;
    const line = `y = (${p}/${q})x ${signed(b)}`;
    versions.push(version({
      prompt: `To graph the line ${line}, Jordan plots three points on the line: the y-intercept, the point with x-coordinate ${q}, and the point with x-coordinate −${q}. What are the three points? Enter each as an ordered pair (x, y).`,
      fields: [
        pairField('yIntercept', 'The y-intercept', 0, b),
        pairField('right', `The point with x-coordinate ${q}`, q, b + p),
        pairField('left', `The point with x-coordinate −${q}`, -q, b - p),
      ],
      hints: [
        'The y-intercept is where the line meets the y-axis, where x is zero. In y = mx + b it is b.',
        'From the y-intercept, the slope says how far to go up or down for each step to the right: rise over run.',
        'Going to the left reverses the slope: for a run to the left, go the other way up or down.',
      ],
      feedback: [
        'Not yet. Check each point by substituting its x-coordinate into the equation: do you get its y-coordinate?',
        'Check the order inside each pair: the x-coordinate is first, the y-coordinate second.',
      ],
      solution: [`(0, ${N(b)}), (${q}, ${N(b + p)}) and (−${q}, ${N(b - p)})`, [
        `The y-intercept is ${N(b)}, so plot (0, ${N(b)}).`,
        `The slope is ${p}/${q}: from (0, ${N(b)}), go up ${p} and right ${q} to (${q}, ${N(b + p)}).`,
        `From (0, ${N(b)}), go down ${p} and left ${q} to (−${q}, ${N(b - p)}).`,
        `Check: (${p}/${q})(${q}) ${signed(b)} = ${N(b + p)} and (${p}/${q})(−${q}) ${signed(b)} = ${N(b - p)}. The line through these points is the graph.`,
      ], `(0, ${N(b)}); (${q}, ${N(b + p)}); (−${q}, ${N(b - p)})`, `Going up ${q} and right ${p}. The top number of the slope is the rise and the bottom number is the run.`],
    }));
  }
  return family({ id: 'a1_dol5_t05_points_to_graph', standard: 'A.3C', secondary: ['A.3A'], label: 'Points to plot to graph a line', band: 2, versions });
};

/* 6 · A.3C · read the intercepts of a graphed line. */
const r06 = () => {
  const versions = [];
  for (const a of [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]) for (const c of range(-6, 6)) {
    if (c === 0 || Math.abs(a) === Math.abs(c)) continue;
    versions.push(version({
      prompt: 'The graph of a linear function is shown. What is the x-intercept of the graph? What is the y-intercept of the graph?',
      stimulus: graphStimulus({
        xMin: -8, xMax: 8, yMin: -8, yMax: 8,
        lines: [{ points: [[a, 0], [0, c]] }],
        description: 'One straight line on a coordinate grid. The x-axis and the y-axis each run from −8 to 8, with a grid line at every whole number.',
      }),
      fields: [numberField('xIntercept', 'x-intercept: x =', a), numberField('yIntercept', 'y-intercept: y =', c)],
      hints: [
        'The x-intercept is on the x-axis, the horizontal axis, where y is zero.',
        'The y-intercept is on the y-axis, the vertical axis, where x is zero.',
      ],
      feedback: [
        'Not yet. Check that you read the x-intercept on the horizontal axis and the y-intercept on the vertical axis.',
        'Check the signs: a point left of the origin or below it has a negative coordinate.',
      ],
      solution: [`x-intercept ${N(a)}; y-intercept ${N(c)}.`, [
        `The line meets the x-axis, the horizontal axis, at (${N(a)}, 0). The x-intercept is ${N(a)}.`,
        `The line meets the y-axis, the vertical axis, at (0, ${N(c)}). The y-intercept is ${N(c)}.`,
      ], `x-intercept ${N(a)}; y-intercept ${N(c)}`, 'Swapping the two: the x-intercept is on the x-axis (horizontal), and the y-intercept is on the y-axis (vertical).'],
    }));
  }
  return family({ id: 'a1_dol5_t06_intercepts_from_graph', standard: 'A.3C', label: 'Intercepts from a graph', representation: 'graph', band: 2, versions });
};

/* 7 · A.5A · a perimeter equation with the distributive property. */
const r07 = () => {
  const versions = [];
  for (const k of range(2, 4)) for (const d of range(1, 4)) for (const c of range(1, 6)) for (const x of range(6, 14)) {
    const ab = k * (x - d);
    const bc = x + c;
    if (!(ab > bc) || c === k * d) continue;
    const per = 2 * (ab + bc);
    const half = ab + bc;
    versions.push(version({
      prompt: `Rectangle ABCD has length AB = ${k}(x − ${d}) units and width BC = x + ${c} units. The perimeter of the rectangle is ${per} units. What are the length and the width of the rectangle?`,
      fields: [numberField('ab', 'Length AB (units)', ab), numberField('bc', 'Width BC (units)', bc)],
      hints: [
        'The perimeter of a rectangle is two lengths plus two widths. Write an equation with the expressions for the sides.',
        'Distribute, combine like terms and solve for x.',
        'The question asks for side lengths: put the value of x into each side’s expression.',
      ],
      feedback: [
        'Not yet. Check your equation: each side of the rectangle appears twice in the perimeter.',
        'Did you put x back into both expressions? The answers are the side lengths, not x.',
      ],
      solution: [`AB = ${ab} units and BC = ${bc} units.`, [
        `The perimeter of a rectangle is 2 × (length + width): 2[${k}(x − ${d}) + x + ${c}] = ${per}.`,
        `Divide both sides by 2: ${k}(x − ${d}) + x + ${c} = ${half}.`,
        `Distribute and combine: ${k}x − ${k * d} + x + ${c} = ${half}, so ${k + 1}x ${signed(c - k * d)} = ${half}, and ${k + 1}x = ${(k + 1) * x}. So x = ${x}.`,
        `AB = ${k}(${x} − ${d}) = ${ab} units, and BC = ${x} + ${c} = ${bc} units. Check: 2(${ab} + ${bc}) = ${per}.`,
      ], `AB = ${ab}; BC = ${bc}`, `Giving x = ${x} as a side length, or adding the two sides only once. Each side appears twice in the perimeter, and after you find x, put it into each side’s expression.`],
    }));
  }
  return family({ id: 'a1_dol5_t07_rectangle_perimeter', standard: 'A.5A', label: 'A perimeter equation', representation: 'verbal', versions });
};

/* 8 · A.5A · the distributive property with variables on both sides. */
const r08 = () => {
  const versions = [];
  for (const a of range(2, 6)) for (const s of [-1, 1]) for (const b of range(1, 5)) for (const d of range(1, 6)) {
    const c = a + s;
    if (c < 2 || b === d) continue;
    const n = -s * (a * b + c * d);
    const left = a * (n - b);
    versions.push(version({
      prompt: `What value of n makes the equation ${a}(n − ${b}) = ${c}(n + ${d}) true?`,
      fields: [numberField('n', 'n =', n)],
      hints: [
        'Distribute on both sides first: multiply every term inside the parentheses.',
        'Collect the n-terms on one side and the numbers on the other, then divide.',
      ],
      feedback: [
        'Not yet. Check the distributing: the number outside multiplies both terms inside.',
        'Substitute your answer into both sides. Do the two sides come out equal?',
      ],
      solution: [`n = ${N(n)}`, [
        `Distribute: ${a}n − ${a * b} = ${c}n + ${c * d}.`,
        `Subtract ${c}n from both sides: ${cx(-s, 'n')} − ${a * b} = ${c * d}.`,
        `Add ${a * b} to both sides: ${cx(-s, 'n')} = ${a * b + c * d}.`,
        `n = ${N(n)}. Check: ${a}(${N(n)} − ${b}) = ${N(left)} and ${c}(${N(n)} + ${d}) = ${N(left)}.`,
      ], `n = ${N(n)}`, `Multiplying only the first term: ${a}(n − ${b}) is ${a}n − ${a * b}, not ${a}n − ${b}.`],
    }));
  }
  return family({ id: 'a1_dol5_t08_distributive_both_sides', standard: 'A.5A', label: 'Distribute, variables on both sides', band: 2, versions });
};

/* 9 · A.5C · a count and a value: solve the system for one unknown. */
const r09 = () => {
  const versions = [];
  for (const c of range(5, 10)) for (const g of range(2, 6)) for (const n of range(20, 40, 2)) for (const dl of range(5, 15, 2)) {
    const rg = n - dl;
    if (rg < 5 || rg === dl) continue;
    const a = c + g;
    const t = c * n + g * dl;
    versions.push(version({
      prompt: `The soccer team held a car wash. A regular wash cost $${c} and a deluxe wash cost $${a}. The team washed ${n} cars and collected $${t} in all. How many deluxe washes did the team do?`,
      fields: [numberField('deluxe', 'Deluxe washes', dl)],
      hints: [
        'Write one equation for the number of cars and one for the money collected.',
        'Solve the first equation for one letter and substitute it into the second.',
      ],
      feedback: [
        'Not yet. Check that your two equations count cars in one and dollars in the other.',
        'Check which number the question asks for: the deluxe washes, not the regular ones.',
      ],
      solution: [`The team did ${dl} deluxe washes.`, [
        `Let x be the regular washes and y be the deluxe washes: x + y = ${n} and ${c}x + ${a}y = ${t}.`,
        `From the first equation, x = ${n} − y. Substitute: ${c}(${n} − y) + ${a}y = ${t}.`,
        `Distribute and combine: ${c * n} + ${g}y = ${t}, so ${g}y = ${g * dl} and y = ${dl}.`,
        `Check: ${rg} regular washes and ${dl} deluxe washes make ${n} cars, and ${c}(${rg}) + ${a}(${dl}) = ${t}.`,
      ], `${dl} deluxe washes`, `Giving the number of regular washes, ${rg}. The question asks for the deluxe washes, the y in the system.`],
    }));
  }
  return family({ id: 'a1_dol5_t09_count_and_value', standard: 'A.5C', secondary: ['A.2I'], label: 'A count-and-value system', representation: 'verbal', versions });
};

/* 10 · A.5C · substitution; the value of x is a fraction. */
const r10 = () => {
  const versions = [];
  for (const p of range(3, 9)) for (const q of range(2, 8)) for (const k of range(1, 5)) {
    if (!(p > q)) continue;
    const key = fracKey(q * k, p - q);
    if (!key.includes('/')) continue;
    versions.push(version({
      prompt: `Look at this system of equations: ${p}x − ${q}y = 0 and y = x + ${k}. What is the value of x in the solution of the system? Write it as a fraction.`,
      fields: [numberField('x', 'x =', key)],
      hints: [
        'The second equation says what y equals. Substitute that expression for y in the first equation.',
        'Distribute, combine the x-terms, and solve for x. Leave the answer as a fraction in simplest form.',
      ],
      feedback: [
        'Not yet. When you substitute, the number in front of y multiplies both terms of the expression.',
        'Substitute your x into both equations to check it.',
      ],
      solution: [`x = ${fracPlain(q * k, p - q)}`, [
        `Substitute x + ${k} for y: ${p}x − ${q}(x + ${k}) = 0.`,
        `Distribute: ${p}x − ${q}x − ${q * k} = 0, so ${cx(p - q)} − ${q * k} = 0.`,
        `Add ${q * k} to both sides: ${cx(p - q)} = ${q * k}. Divide by ${p - q} and simplify: x = ${fracPlain(q * k, p - q)}.`,
      ], `x = ${fracPlain(q * k, p - q)}`, `Distributing −${q}(x + ${k}) as −${q}x + ${k}. The −${q} multiplies both terms, so it is −${q}x − ${q * k}.`],
    }));
  }
  return family({ id: 'a1_dol5_t10_substitution_fraction', standard: 'A.5C', label: 'Substitution with a fraction answer', versions });
};

/* 11 · A.3A · the slope of Ax − By = C (positive). */
const r11 = () => {
  const versions = [];
  for (const A of range(2, 9)) for (const B of range(2, 9)) for (const C of range(-24, 24)) {
    if (gcd(A, B) !== 1 || C === 0 || C % B !== 0) continue;
    versions.push(version({
      prompt: `What is the slope of the line ${A}x − ${B}y = ${N(C)}? Write it as a fraction in simplest form.`,
      fields: [numberField('slope', 'Slope', `${A}/${B}`)],
      hints: [
        'Solve the equation for y, so it reads y = mx + b.',
        'When you divide by the number in front of y, divide every term, and keep track of the sign.',
      ],
      feedback: [
        'Not yet. Check the sign: dividing by a negative number changes the sign of every term.',
        'The slope is the number multiplied by x once the equation is solved for y.',
      ],
      solution: [`The slope is ${A}/${B}.`, [
        `Subtract ${A}x from both sides: −${B}y = −${A}x ${signed(C)}.`,
        `Divide every term by −${B}: y = (${A}/${B})x ${signed(-C / B)}.`,
        `The slope is the coefficient of x: ${A}/${B}.`,
      ], `slope ${A}/${B}`, `Giving −${A}/${B}. Dividing by −${B} changes the sign of the x-term too, so the slope is positive.`],
    }));
  }
  return family({ id: 'a1_dol5_t11_slope_standard_form', standard: 'A.3A', label: 'Slope from standard form', dok: 1, band: 2, versions });
};

/* 12 · A.3F · the solution of a graphed system (one line rises, one falls). */
const r12 = () => {
  const versions = [];
  for (const m1 of range(1, 3)) for (const m2 of range(-3, -1)) for (const x0 of range(-4, 4)) for (const y0 of range(-5, 5)) {
    const b1 = y0 - m1 * x0;
    const b2 = y0 - m2 * x0;
    if (x0 === 0 || Math.abs(b1) > 8 || Math.abs(b2) > 8 || b1 === 0 || b2 === 0 || x0 === y0) continue;
    versions.push(version({
      prompt: `The graph shows the system of equations y = ${lin(m1, b1)} and y = ${lin(m2, b2)}. What is the solution of the system? Enter it as an ordered pair (x, y).`,
      stimulus: graphStimulus({
        xMin: -10, xMax: 10, yMin: -10, yMax: 10,
        lines: [{ points: [[0, b1], [1, b1 + m1]], label: `y = ${lin(m1, b1)}` }, { points: [[0, b2], [1, b2 + m2]], label: `y = ${lin(m2, b2)}` }],
        description: `Two straight lines on a coordinate grid, labelled y = ${lin(m1, b1)} and y = ${lin(m2, b2)}. The x-axis and the y-axis each run from −10 to 10, with a grid line at every whole number.`,
      }),
      fields: [pairField('solution', 'Solution (x, y)', x0, y0)],
      hints: [
        'The solution of a system is the point that is on both lines: where the two lines meet.',
        'Check your point in both equations. It must make both of them true.',
      ],
      feedback: [
        'Not yet. A point where a line meets an axis is an intercept, not the solution. Look for where the lines meet each other.',
        'Check the order: the x-coordinate is first, the y-coordinate second.',
      ],
      solution: [`(${N(x0)}, ${N(y0)})`, [
        `y = ${lin(m1, b1)} goes through (0, ${N(b1)}) and rises; y = ${lin(m2, b2)} goes through (0, ${N(b2)}) and falls.`,
        `The two lines meet at (${N(x0)}, ${N(y0)}).`,
        `Check: ${N(m1)}(${N(x0)}) ${signed(b1)} = ${N(y0)} and ${N(m2)}(${N(x0)}) ${signed(b2)} = ${N(y0)}.`,
      ], `(${N(x0)}, ${N(y0)})`, 'Giving a y-intercept as the solution. The solution is the point where the two lines meet each other, not where a line meets the y-axis.'],
    }));
  }
  return family({ id: 'a1_dol5_t12_graphed_system', standard: 'A.3F', secondary: ['A.5C'], label: 'The solution of a graphed system', representation: 'graph', band: 2, versions });
};

/* 13 · A.3G · estimate where two pricing plans cost the same, from their graph. */
const r13 = () => {
  const versions = [];
  for (const ra of [10, 15, 20]) for (const gap of [10, 20]) for (const fb of [10, 20, 30, 40]) for (const h of range(5, 18)) {
    const rb = ra + gap;
    const fa = fb + (gap * h) / 2;
    const xs = h / 2;
    const ys = rb * xs + fb;
    if (ys > 340) continue;
    versions.push(version({
      prompt: 'Two gyms charge a joining fee plus a monthly fee. Gym A has a higher joining fee and a lower monthly fee. Gym B has a lower joining fee and a higher monthly fee. The graph shows the total cost at each gym, y dollars, after x months. Use the graph to estimate the solution of the system: after about how many months do the two gyms cost the same, and about how much is that cost?',
      stimulus: graphStimulus({
        xMin: 0, xMax: 12, yMin: 0, yMax: 400, xTickStep: 1, yTickStep: 20,
        xAxisLabel: 'Time (months)', yAxisLabel: 'Total cost (dollars)',
        lines: [{ points: [[0, fa], [12, fa + 12 * ra]], label: 'Gym A' }, { points: [[0, fb], [12, fb + 12 * rb]], label: 'Gym B' }],
        description: 'Two straight lines, Gym A and Gym B, on a grid. Time runs from 0 to 12 months across, and total cost from 0 to 400 dollars up, with a grid line every 20 dollars.',
      }),
      fields: [
        numberField('months', 'About how many months (x)?', xs, { numericTolerance: 0.5 }),
        numberField('dollars', 'About how many dollars (y)?', ys, { numericTolerance: 10 }),
      ],
      hints: [
        'The two gyms cost the same where their lines meet.',
        'Read the meeting point across to the time axis and up to the cost axis.',
      ],
      feedback: [
        'Not yet. Where a line meets the cost axis is a joining fee. Look for where the two lines meet each other.',
        'Check your reading: months go across, dollars go up.',
      ],
      solution: [`Both gyms cost about ${ys} dollars after about ${xs} months.`, [
        `Gym A’s line starts at $${fa} and rises $${ra} each month: y = ${ra}x + ${fa}. Gym B’s line starts at $${fb} and rises $${rb} each month: y = ${rb}x + ${fb}.`,
        `The lines meet at about (${xs}, ${ys}).`,
        `Check with the equations: ${ra}(${xs}) + ${fa} = ${ys} and ${rb}(${xs}) + ${fb} = ${ys}.`,
        `After about ${xs} months both gyms cost about ${ys} dollars. An answer within half a month and $10 of this is a good estimate.`,
      ], `about (${xs}, ${ys})`, 'Reading where a line meets the cost axis. That is a joining fee, not the solution; the solution is where the two lines meet each other.'],
    }));
  }
  return family({ id: 'a1_dol5_t13_estimate_crossing', standard: 'A.3G', secondary: ['A.3F'], label: 'Estimate a solution from a graph', representation: 'graph', versions });
};

export const REGULAR_FAMILIES = [r01, r02, r03, r04, r05, r06, r07, r08, r09, r10, r11, r12, r13];
