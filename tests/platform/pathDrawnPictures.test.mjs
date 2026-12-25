import test from 'node:test';
import assert from 'node:assert/strict';
import { samplePathInstances } from '../../functions/shared/pathQuestionGeneration.mjs';
import { holdAnswers, holdReplaces, holdWords, number, numbers, pick, readDocuments, readDrafts, serve, short } from '../helpers/drawnQuestions.mjs';

/*
 * 17 GRADE 6 TO 8 QUESTIONS THAT NAMED A PICTURE AND DREW NONE, now with the
 * picture. They use only drawings My Math Path already has: the data displays,
 * the graph and the table. Drafts: no bank holds one.
 */
const QUESTIONS = readDrafts('drawn-pictures');
const ON = { dataDisplays: true };
const all = (values, test) => values.every(test);
const table = (question) => question.stimulus.table.rows.map((row) => row.cells.map(Number));
const graph = (question) => question.stimulus.graph;
/** The one line of a graph, as y for any x. */
const line = (question) => { const [{ points: [a, b] }] = graph(question).lines; const m = (b.y - a.y) / (b.x - a.x); return (x) => a.y + m * (x - a.x); };
const boxes = (question) => question.stimulus.display.groups;
/** How well a straight line fits: r, from the points sent. */
const fit = (points) => {
  const mean = (key) => points.reduce((total, point) => total + point[key], 0) / points.length;
  const [mx, my] = [mean('x'), mean('y')];
  const total = (f) => points.reduce((sum, point) => sum + f(point.x - mx, point.y - my), 0);
  return total((x, y) => x * y) / Math.sqrt(total((x) => x * x) * total((x, y) => y * y));
};
/** Goes down and then up, by a lot. */
const bends = (points) => { const [first, middle, last] = [points[0].y, Math.min(...points.map(({ y }) => y)), points.at(-1).y]; return first - middle >= 8 && last - middle >= 8 && all(points, ({ x, y }) => (x <= 3 || x >= 8 ? y > middle + 1 : y <= middle + 6)); };
const pattern = (points) => {
  const r = fit(points);
  if (r > 0.9) return 'up';
  if (r < -0.9) return 'down';
  assert.ok(Math.abs(r) < 0.55, `r is ${r}: neither a line nor clearly not one`);
  return bends(points) ? 'curve' : 'none';
};
const pair = (question, id, label, other, value) => {
  const choice = pick(question, label, id);
  return { right: { ...choice.right, [other]: value }, wrong: [...choice.wrong.map((entry) => ({ ...entry, [other]: value })), { ...choice.right, [other]: value + 1 }, { ...choice.right, [other]: '' }] };
};

const CASES = {
  '6_12B_range-from-display': (q) => { const values = q.stimulus.display.groups[0].counts.map((entry) => entry.value); const dots = q.stimulus.display.groups[0].counts.reduce((sum, entry) => sum + entry.count, 0); return number(Math.max(...values) - Math.min(...values), Math.max(...values), dots); },
  '6_12B_shape-symmetric': (q) => {
    const bars = q.stimulus.display.bins.map((entry) => entry.count);
    const top = bars.indexOf(Math.max(...bars));
    const even = all(bars, (count, index) => count === bars.at(-1 - index));
    if (!even) assert.ok(top === 1 || top === 3, 'the tail is on one side');
    return pick(q, even ? 'Symmetric' : top < 2 ? 'Skewed right' : 'Skewed left');
  },
  '6_12B_center-from-boxplot': (q) => { const [box] = boxes(q); assert.notEqual(box.median * 2, box.q1 + box.q3); assert.notEqual(box.median * 2, box.low + box.high); return number(box.median, box.q1, box.q3, (box.q1 + box.q3) / 2, (box.low + box.high) / 2); },
  '6_12B_median-from-ordered': (q) => { const scores = q.stimulus.display.rows.flatMap((row) => row.leaves.map((leaf) => row.stem * 10 + leaf)); assert.equal(scores.length, 9); return number(scores[4], scores[4] % 10, scores[3], scores[5]); },
  '7_12C_overlap-interpretation': (q) => {
    const [a, b] = boxes(q); const [more, less] = a.median > b.median ? [a, b] : [b, a];
    assert.ok(Math.min(a.high, b.high) > Math.max(a.low, b.low), 'the plots overlap, so "every student" is false');
    return pick(q, `A typical student in ${more.label} takes longer.`, 'answer', less);
  },
  '8_5C_scatter-description': (q) => pick(q, { up: 'Yes, a line that goes up', down: 'Yes, a line that goes down', curve: 'No, the points follow a curve', none: 'No, the points follow no path' }[pattern(graph(q).points)]),
  '8_11A_association-description': (q) => pick(q, { up: 'Positive linear association', down: 'Negative linear association', curve: 'Nonlinear association', none: 'No association' }[pattern(graph(q).points)]),
  '8_11A_causation-error': (q) => { assert.equal(pattern(graph(q).points), 'up'); return pick(q, 'The graph shows an association, not a cause. Bigger fires can lead to both.'); },
  '6_6A_input-output': (q) => { const [tickets] = numbers(q.prompt); assert.match(graph(q).xAxisLabel, /tickets/); return pair(q, 'dependent', 'The cost', 'cost', line(q)(tickets)); },
  '6_6A_machine-output': (q) => { const [parts] = numbers(q.prompt); assert.match(graph(q).xAxisLabel, /Hours/); return pair(q, 'independent', 'Hours', 'hours', parts / line(q)(1)); },
  '7_4C_point-k': (q) => { const [{ x, y }] = graph(q).points; assert.equal(line(q)(x), y); return number(y / x, x, y); },
  '8_4B_reverse-point': (q) => { const x = numbers(q.prompt).at(-1); assert.ok(x > graph(q).xMax); return number(line(q)(x), line(q)(1), graph(q).points[0].y); },
  '8_5G_vertical-line': (q) => {
    const { curves: [{ points }], lines: [{ points: [{ x }] }] } = graph(q);
    const crossings = points.filter((point) => Math.abs(point.x - x) < 1e-9).length;
    const oneEach = all(points.slice(1), (point, index) => point.x > points[index].x);
    assert.equal(crossings, oneEach ? 1 : 2, 'the dashed line shows it');
    return pick(q, oneEach ? 'Yes. Each $x$-value has one $y$-value.' : 'No. One $x$-value has two $y$-values.');
  },
  '7_4A_match-equation': (q) => {
    const fits = q.choices.filter(({ label }) => { const [, m = '1', b = '0'] = /^\$y=(-?\d+)?x(?:\+(\d+))?\$$/.exec(label); return all(table(q), ([x, y]) => y === m * x + Number(b)); });
    assert.equal(fits.length, 1);
    return pick(q, fits[0].label);
  },
  '7_4C_ratio-must-hold-everywhere': (q) => { const k = numbers(q.prompt)[0]; const [a, b, c] = table(q); assert.ok(a[1] === k * a[0] && b[1] === k * b[0] && c[1] !== k * c[0]); return pick(q, 'No. The last row does not fit, so there is no constant of proportionality.'); },
  '7_4A_check-every-step': (q) => { const y = table(q).map((row) => row[1]); const steps = y.slice(1).map((value, index) => value - y[index]); assert.ok(steps[0] === numbers(q.prompt)[0] && steps[1] === steps[0] && steps[2] !== steps[0]); return pick(q, `No. The last step adds $${steps[2]}$.`); },
  '8_4C_intercept-not-first-row': (q) => { const [[x, y], [, next]] = table(q); assert.equal(x, 1); assert.equal(numbers(q.prompt)[0], y); return pick(q, `It is $${y - (next - y)}$, one step back from $x=1$.`); },
};

test('17 questions, each in the place of one that drew nothing; no bank holds one', () => {
  assert.deepEqual(QUESTIONS.map(short).sort(), Object.keys(CASES).sort());
  holdReplaces(QUESTIONS);
  for (const grade of ['6', '7', '8']) {
    const served = JSON.stringify(readDocuments(`functions/seeds/pathQuestionBank/grade${grade}_pathQuestionBank_seed.json`));
    for (const question of QUESTIONS) assert.ok(!served.includes(JSON.stringify(question.prompt)), question.id);
  }
});

for (const question of QUESTIONS) {
  test(`${short(question)}: read from the picture sent, the right answer is right and the rest are wrong`, async () => {
    const seen = await holdAnswers(question, CASES[short(question)], { on: ON, leastWrong: question.choices ? 2 : 3 });
    // The kinds of answer differ too, wherever the picture decides which option is right.
    const kinds = { '6_12B_shape-symmetric': 3, '8_5C_scatter-description': 4, '8_11A_association-description': 3, '8_5G_vertical-line': 2 }[short(question)];
    if (kinds) assert.equal(seen.size, kinds);
    if (!question.choices) assert.ok(seen.size >= 5, `${seen.size} different answers`);
  });
  test(`${short(question)}: short plain sentences, true sums, and it stands alone`, () => { holdWords(question); });
}

test('a number that has to be read off the picture is not in the question, and every mark is inside its graph', async () => {
  for (const question of QUESTIONS) {
    for (const { question: drawn } of samplePathInstances(question, 24)) {
      const { served } = await serve(drawn, ON);
      if (!drawn.choices) assert.ok(!numbers(served.prompt).includes(Number(drawn.responseFields[0].expected)), `${question.id}: ${served.prompt}`);
      const { xMin, xMax, yMin, yMax, points = [], lines = [], curves = [], ariaLabel } = served.stimulus.graph || {};
      for (const { x, y } of [...points, ...lines.flatMap((entry) => entry.points), ...curves.flatMap((entry) => entry.points)]) assert.ok(x >= xMin && x <= xMax && y >= yMin && y <= yMax, `${question.id}: (${x}, ${y})`);
      // A screen reader is told each point, and nothing worked out from them.
      for (const { x, y } of points) assert.ok(ariaLabel.includes(`(${x}, ${y})`), question.id);
      if (ariaLabel) assert.doesNotMatch(ariaLabel, /association|slope|function|positive|negative|linear/i);
    }
  }
});

test('the checks bite: a bent table, a moved line and a moved median are each caught', () => {
  const drawn = (name) => structuredClone(samplePathInstances(QUESTIONS.find((entry) => short(entry) === name), 1)[0].question);
  const wrong = (name, change) => { const question = drawn(name); change(question); let label; try { const { right } = CASES[name](question); label = JSON.stringify(right); } catch { return; } const [{ question: before }] = [{ question: drawn(name) }]; assert.notEqual(label, JSON.stringify(CASES[name](before).right), name); };
  wrong('7_4A_match-equation', (q) => { q.stimulus.table.rows[2].cells[1] += 1; });
  wrong('8_4B_reverse-point', (q) => { q.stimulus.graph.lines[0].points[1].y += 10; });
  wrong('6_12B_center-from-boxplot', (q) => { q.stimulus.display.groups[0].median += 5; });
});
