import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { samplePathInstances } from '../../functions/shared/pathQuestionGeneration.mjs';
import { auditPathQuestionQuality } from '../../functions/shared/pathQuestionQuality.mjs';
import { RECAP_INSTANCE_DRAWS, RECAP_MIN_DISTINCT_INSTANCES } from '../../functions/shared/pathRecapWithheld.mjs';
import { DATA_DISPLAY_KINDS, dataDisplayFault, dataDisplayTable, dataDisplayWords } from '../../functions/shared/dataDisplay.mjs';
import { PATH_DATA_DISPLAYS } from '../../functions/shared/dataDisplaySwitch.mjs';
import { isMathSegment, splitMathSegments } from '../../src/components/common/mathSegments.js';

/*
 * DRAWN DATA DISPLAYS, AND THE 26 QUESTIONS THAT READ ONE (6.12D, 6.13A, 7.6G,
 * 7.12A). Off as shipped: no bank holds one of these questions, and the server
 * refuses to issue one.
 *
 * With the switch on, each answer is worked out again here from the display
 * the STUDENT is sent (never from the template's formulas) and handed to the
 * real My Math Path server grader, with at least three wrong ones.
 */
const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const root = new URL('../../', import.meta.url);
const read = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8')).documents;
const QUESTIONS = ['6', '7'].flatMap((grade) => read(`drafts/data-displays/grade${grade}.json`));
const ON = { dataDisplays: true };
const DRAWS = 24;

// --- reading a display as a student does --------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
const numbers = (text) => (text.match(/(?<![\w^])-?\d+/g) || []).map(Number);
const bar = (display, label) => { const found = display.bars.filter((entry) => entry.label === label); assert.equal(found.length, 1, label); return found[0].value; };
const part = (display, label) => { const found = display.sectors.filter((entry) => entry.label === label); assert.equal(found.length, 1, label); return found[0].value; };
const tallest = (display) => { const top = Math.max(...display.bars.map((entry) => entry.value)); const found = display.bars.filter((entry) => entry.value === top); assert.equal(found.length, 1, 'one tallest bar'); return found[0]; };
const dotsOf = (group) => group.counts.flatMap(({ value, count }) => Array(count).fill(value)).sort((a, b) => a - b);
const middle = (values) => (values.length % 2 ? values[(values.length - 1) / 2] : (values[values.length / 2 - 1] + values[values.length / 2]) / 2);
const scores = (display) => display.rows.flatMap((row) => row.leaves.map((leaf) => row.stem * 10 + leaf));
const choiceSaying = (question, label) => { const found = question.choices.filter((entry) => entry.label === label); assert.equal(found.length, 1, label); return found[0].id; };
const oneNumber = (value, ...traps) => ({ right: [{ answer: value }], wrong: [value + 1, value - 1, -value, '', ...traps].map((answer) => ({ answer })) });
const fraction = (top, bottom, ...traps) => ({ right: [{ answer: `${top}/${bottom}` }], wrong: [`${bottom}/${top}`, `${top + 1}/${bottom}`, `${top}/${bottom + 1}`, `${top}`, ...traps].map((answer) => ({ answer })) });
/** One option and one number: the pair is right; either half wrong is wrong. */
const pickAndNumber = (question, [pickId, label], [numberId, value], ...traps) => {
  const right = choiceSaying(question, label);
  return {
    right: [{ [pickId]: right, [numberId]: value }],
    wrong: [
      ...question.choices.filter((entry) => entry.id !== right).map((entry) => ({ [pickId]: entry.id, [numberId]: value })),
      ...[value + 1, -value, '', ...traps].map((other) => ({ [pickId]: right, [numberId]: other })),
    ],
  };
};
const wider = (display, measure) => { const [a, b] = display.groups; assert.notEqual(measure(a), measure(b)); return measure(a) > measure(b) ? a : b; };

const CASES = {
  '6_12D_percent-bar-largest': (q, d) => { const top = tallest(d); return pickAndNumber(q, ['design', `Design ${top.label}`], ['percent', top.value], 100 - top.value); },
  '6_12D_mode': (q, d) => { const top = tallest(d); return pickAndNumber(q, ['mode', `Poster ${top.label}`], ['total', sum(d.bars.map((entry) => entry.value))], top.value, 4); },
  '6_12D_relative-frequency': (q, d) => { const total = sum(d.bars.map((entry) => entry.value)); return oneNumber((bar(d, 'Dog') * 100) / total, bar(d, 'Dog'), 100 - (bar(d, 'Dog') * 100) / total); },
  '6_12D_category-count-from-percent': (q, d) => { const [n] = numbers(q.prompt); return oneNumber((n * bar(d, 'Bus')) / 100, bar(d, 'Bus'), (n * bar(d, 'Car')) / 100); },
  '6_13A_dotplot-mode': (q, d) => { const { counts } = d.groups[0]; const most = Math.max(...counts.map((entry) => entry.count)); const top = counts.filter((entry) => entry.count === most); assert.equal(top.length, 1); return oneNumber(top[0].value, most, sum(counts.map((entry) => entry.count))); },
  '6_13A_dotplot-at-least': (q, d) => { const [k] = numbers(q.prompt); const all = dotsOf(d.groups[0]); return oneNumber(all.filter((value) => value >= k).length, all.filter((value) => value > k).length, all.filter((value) => value === k).length, all.length); },
  '6_13A_histogram-total': (q, d) => oneNumber(sum(d.bins.map((entry) => entry.count)), d.bins.length),
  '6_13A_histogram-at-least': (q, d) => { const [cut] = numbers(q.prompt); assert.ok(d.bins.some((entry) => entry.from === cut), 'the cut is where a bar starts'); const from = (least) => sum(d.bins.filter((entry) => entry.from >= least).map((entry) => entry.count)); return oneNumber(from(cut), from(cut + 1), from(0), from(0) - from(cut)); },
  '6_13A_boxplot-iqr': (q, d) => { const [box] = d.groups; return oneNumber(box.q3 - box.q1, box.high - box.low, box.median, box.q3); },
  '6_13A_boxplot-part': (q, d) => { const [v] = numbers(q.prompt); const [box] = d.groups; const at = ['q1', 'median', 'q3'].filter((key) => box[key] === v); assert.equal(at.length, 1); const right = { q1: 75, median: 50, q3: 25 }[at[0]]; return oneNumber(right, ...[25, 50, 75].filter((value) => value !== right), v); },
  '6_13A_boxplot-center-compare': (q, d) => { const [a, b] = d.groups; return pickAndNumber(q, ['group', wider(d, (box) => box.median).label], ['gap', Math.abs(a.median - b.median)], Math.abs(a.high - b.high)); },
  '6_13A_stemleaf-count': (q, d) => { const [cut] = numbers(q.prompt); return oneNumber(scores(d).filter((score) => score >= cut).length, scores(d).filter((score) => score < cut).length, scores(d).length); },
  '6_13A_stemleaf-range': (q, d) => { const all = scores(d); return oneNumber(Math.max(...all) - Math.min(...all), Math.max(...all), all.length); },
  '7_6G_bar-total': (q, d) => fraction(bar(d, 'Comics'), sum(d.bars.map((entry) => entry.value)), `${bar(d, 'Comics')}/${sum(d.bars.map((entry) => entry.value)) - bar(d, 'Comics')}`),
  '7_6G_dotplot-frequency': (q, d) => { const [k] = numbers(q.prompt); const all = dotsOf(d.groups[0]); const share = (all.filter((value) => value === k).length * 100) / all.length; return oneNumber(share, share / 100, all.filter((value) => value === k).length, k); },
  '7_6G_part-to-part': (q, d) => fraction(bar(d, 'Blue'), bar(d, 'Red'), `${bar(d, 'Blue')}/${bar(d, 'Red') + bar(d, 'Blue')}`),
  '7_6G_fraction-of-total': (q, d) => { const total = sum(d.bars.map((entry) => entry.value)); const two = bar(d, 'Art') + bar(d, 'Music'); return oneNumber((two * 100) / total, two, (bar(d, 'Art') * 100) / total); },
  '7_6G_circle-part': (q, d) => { const [n] = numbers(q.prompt); return oneNumber((n * part(d, 'Tennis')) / 100, part(d, 'Tennis'), n - (n * part(d, 'Tennis')) / 100); },
  '7_6G_circle-whole': (q, d) => { const [n] = numbers(q.prompt); return oneNumber((n * 100) / part(d, 'Pizza'), n, n + part(d, 'Pizza'), 100); },
  '7_6G_circle-part-to-part': (q, d) => fraction(part(d, 'Walk'), part(d, 'Bus'), `${part(d, 'Walk')}/100`, `${part(d, 'Walk')}/${part(d, 'Walk') + part(d, 'Bus')}`),
  '7_6G_circle-two-parts': (q, d) => { const [n] = numbers(q.prompt); const two = part(d, 'Swimming') + part(d, 'Art'); return oneNumber((n * two) / 100, two, (n * part(d, 'Swimming')) / 100); },
  '7_6G_circle-percent-from-counts': (q, d) => { const total = sum(d.sectors.map((entry) => entry.value)); return oneNumber((part(d, 'Pop') * 100) / total, part(d, 'Pop'), total, 100 - (part(d, 'Pop') * 100) / total); },
  '7_12A_compare-medians': (q, d) => { const [a, b] = d.groups; return pickAndNumber(q, ['group', wider(d, (box) => box.median).label], ['gap', Math.abs(a.median - b.median)], Math.max(a.median, b.median)); },
  '7_12A_compare-iqr': (q, d) => { const iqr = (box) => box.q3 - box.q1; const group = wider(d, iqr); return pickAndNumber(q, ['group', group.label], ['iqr', iqr(group)], group.high - group.low); },
  '7_12A_median-difference': (q, d) => { const [a, b] = d.groups.map(dotsOf); assert.deepEqual([a.length, b.length], [9, 9], 'nine players, as the prompt says'); const right = { a: middle(a), b: middle(b) }; return { right: [right], wrong: [{ a: right.b, b: right.a }, { ...right, a: right.a + 1 }, { ...right, b: right.b - 1 }, { ...right, b: '' }] }; },
  '7_12A_shape-center-spread': (q, d) => {
    const facts = d.groups.map((group) => { const all = dotsOf(group); return { median: middle(all), range: all.at(-1) - all[0] }; });
    const compare = (key) => Math.sign(facts[0][key] - facts[1][key]);
    // Read each statement itself: two sentences, one about each measure.
    const says = (label, noun) => { const sentence = label.split('. ').find((part) => part.includes(noun)); return sentence.includes('equal') ? 0 : sentence.includes('Class 1') ? 1 : -1; };
    const isTrue = (entry) => says(entry.label, 'median') === compare('median') && says(entry.label, 'range') === compare('range');
    assert.equal(q.choices.filter(isTrue).length, 1, 'one true statement');
    return { right: q.choices.filter(isTrue).map(({ id }) => ({ answer: id })), wrong: q.choices.filter((entry) => !isTrue(entry)).map(({ id }) => ({ answer: id })) };
  },
};
const short = (question) => question.id.replace('mm_gen_', '').replace(/^\d_/, '');
const serve = async (question) => {
  const plan = await mathPath.buildIssuePlan(question, ON);
  assert.equal(plan.issuable, true, `${question.id}: ${plan.reason}`);
  return { served: mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'qi-displays', attemptsAllowed: 3, toolPayload: plan.toolPayload }), grading: plan.privateGrading };
};

test('off as shipped: no bank holds a display, and the server issues none', async () => {
  assert.equal(PATH_DATA_DISPLAYS, false);
  for (const folder of ['seed/pathQuestionBank/', 'functions/seeds/pathQuestionBank/']) {
    const files = readdirSync(new URL(folder, root)).filter((name) => /^grade\d.*seed\.json$/.test(name));
    assert.ok(files.length >= 3);
    for (const file of files) assert.deepEqual(read(folder + file).filter((entry) => entry.stimulus?.display).map((entry) => entry.id), [], file);
  }
  for (const question of QUESTIONS) {
    assert.deepEqual(await mathPath.buildTemplateIssuePlan(question).then(({ issuable, reason }) => ({ issuable, reason })), { issuable: false, reason: 'generated_data_displays_off' }, question.id);
  }
  // In a panel too.
  const [{ question }] = samplePathInstances(QUESTIONS[0], 1);
  const inPanel = { ...question, stimulus: { kind: 'panels', panels: [question.stimulus] } };
  assert.equal((await mathPath.buildIssuePlan(inPanel)).reason, 'data_displays_off');
  assert.equal((await mathPath.buildIssuePlan(inPanel, ON)).issuable, true);
});

test('26 questions: 18 take the place of one that described its graph in words, 8 are new', () => {
  assert.deepEqual(QUESTIONS.map(short), Object.keys(CASES));
  const bank = new Map(['6', '7'].flatMap((grade) => read(`seed/pathQuestionBank/grade${grade}_pathQuestionBank_seed.json`)).map((entry) => [entry.id, entry]));
  for (const question of QUESTIONS) {
    const now = bank.get(question.id);
    assert.equal(question.familyVersion, now ? now.familyVersion + 1 : 1, question.id);
    if (now) assert.equal(question.familyId, now.familyId);
  }
  assert.equal(QUESTIONS.filter((question) => bank.has(question.id)).length, 18);
  assert.deepEqual([...new Set(QUESTIONS.map((question) => question.stimulus.display.kind))].sort(), [...DATA_DISPLAY_KINDS].sort());
});

for (const question of QUESTIONS) {
  test(`${short(question)}: read from the display, the right answers are right and the wrong ones wrong, on ${DRAWS} draws`, async () => {
    for (const { question: drawn, reason } of samplePathInstances(question, DRAWS)) {
      assert.ok(drawn, reason);
      const { served, grading } = await serve(drawn);
      assert.doesNotMatch(JSON.stringify(served), /"(?:expected|accepted)"|\{\{/);
      const { right, wrong } = CASES[short(question)](served, served.stimulus.display);
      const same = (left, other) => Object.keys(left).every((key) => String(left[key]) === String(other[key]));
      const other = wrong.filter((answer, index) => !right.some((entry) => same(entry, answer)) && !wrong.slice(0, index).some((entry) => same(entry, answer)));
      assert.ok(other.length >= 3, `${other.length} wrong answers`);
      const grade = async (answer) => (await mathPath.gradePathToolResponse(grading, { responses: Object.fromEntries(Object.entries(answer).map(([id, value]) => [id, String(value)])) })).isCorrect;
      for (const answer of right) assert.equal(await grade(answer), true, `${JSON.stringify(served.stimulus.display)} ${JSON.stringify(answer)}`);
      for (const answer of other) assert.equal(await grade(answer), false, `${JSON.stringify(served.stimulus.display)} ${JSON.stringify(answer)}`);
    }
  });
}

test('the words and the table a screen reader gets hold every number drawn, and never an answer worked out', async () => {
  for (const question of QUESTIONS) {
    const [{ question: drawn }] = samplePathInstances(question, 1);
    const { display } = (await serve(drawn)).served.stimulus;
    const said = dataDisplayWords(display);
    assert.match(said, /plot|Histogram|Bar graph|Circle graph/);
    assert.ok(said.includes(display.axisLabel));
    assert.doesNotMatch(said, /undefined|median|mode|most/i);
    const { headers, rows } = dataDisplayTable(display);
    assert.ok(rows.every((row) => row.length === headers.length));
    const told = rows.flat().join(' ');
    const drawnNumbers = {
      dotPlot: () => display.groups.flatMap((group) => group.counts.map((entry) => entry.count)),
      boxPlot: () => display.groups.flatMap(({ low, q1, median, q3, high }) => [low, q1, median, q3, high]),
      histogram: () => display.bins.map((entry) => entry.count),
      barGraph: () => display.bars.map((entry) => entry.value),
      circleGraph: () => display.sectors.map((entry) => entry.value),
      stemAndLeaf: () => display.rows.flatMap((row) => row.leaves),
    }[display.kind]();
    drawnNumbers.forEach((value) => assert.match(told, new RegExp(`(?<!\\d)${value}(?!\\d)`)));
    if (display.kind === 'dotPlot') display.groups.forEach((group, index) => group.counts.forEach(({ value, count }) => assert.equal(rows.find((row) => row[0] === value)[index + 1], count)));
  }
});

test('a display that could not be read is never issued', async () => {
  const drawn = (name) => samplePathInstances(QUESTIONS.find((entry) => short(entry) === name), 1)[0].question;
  const broken = async (name, change) => {
    const question = structuredClone(drawn(name));
    question.stimulus.display = change(question.stimulus.display) ?? question.stimulus.display;
    const plan = await mathPath.buildIssuePlan(question, ON);
    assert.equal(plan.issuable, false, `${name} ${change}`);
    return plan.reason.replace('data_display_', '');
  };
  assert.equal(await broken('6_13A_dotplot-mode', () => 'a picture'), 'missing');
  assert.equal(await broken('6_13A_dotplot-mode', (d) => { d.kind = 'pictograph'; }), 'kind');
  assert.equal(await broken('6_13A_dotplot-mode', (d) => { d.axisLabel = ' '; }), 'axis_label');
  assert.equal(await broken('6_13A_dotplot-mode', (d) => { d.max = 40; }), 'axis_too_crowded');
  assert.equal(await broken('6_13A_dotplot-mode', (d) => { d.step = 0; }), 'axis');
  assert.equal(await broken('6_13A_dotplot-mode', (d) => { d.groups[0].counts[0].count = 13; }), 'dots');
  assert.equal(await broken('6_13A_dotplot-mode', (d) => { d.groups[0].counts[0].count = 1.5; }), 'counts');
  assert.equal(await broken('6_13A_dotplot-mode', (d) => { d.groups[0].counts[0].value = 9; }), 'value_off_the_axis');
  assert.equal(await broken('6_13A_dotplot-mode', (d) => { d.groups[0].counts[0].value = 2; }), 'value_twice');
  assert.equal(await broken('7_12A_compare-iqr', (d) => { d.groups[1].label = d.groups[0].label; }), 'group_labels');
  assert.equal(await broken('6_13A_boxplot-iqr', (d) => { d.groups[0].median = d.groups[0].high + 5; }), 'five_numbers_out_of_order');
  assert.equal(await broken('6_13A_boxplot-iqr', (d) => { d.groups[0].q1 += 1; }), 'value_cannot_be_read');
  assert.equal(await broken('6_13A_boxplot-iqr', (d) => { delete d.groups[0].q1; }), 'five_numbers');
  assert.equal(await broken('6_13A_histogram-total', (d) => { d.bins[1].to += 10; }), 'bins_uneven_or_overlapping');
  assert.equal(await broken('6_13A_histogram-total', (d) => { d.bins.splice(1, 1); }), 'bins_with_a_gap');
  assert.equal(await broken('6_13A_histogram-total', (d) => { d.bins[0].count = 11; }), 'value_off_the_axis');
  // Between two lines of the scale, but not halfway: refused as it is on a bar graph.
  assert.equal(await broken('6_13A_histogram-total', (d) => { d.step = 5; d.max = 10; d.bins[0].count = 7; }), 'value_cannot_be_read');
  assert.equal(await broken('6_12D_percent-bar-largest', (d) => { d.bars[0].value = 5; }), 'percents_not_100');
  assert.equal(await broken('6_12D_mode', (d) => { d.bars[0].label = 'A sport with a very long name'; }), 'bar_labels');
  assert.equal(await broken('7_6G_circle-part', (d) => { d.sectors[0].value += 5; }), 'percents_not_100');
  assert.equal(await broken('7_6G_circle-part', (d) => { d.valueLabel = ''; }), 'value_label');
  assert.equal(await broken('7_6G_circle-part', (d) => { d.sectors[1].label = 'Tennis'; }), 'sector_labels');
  assert.equal(await broken('7_6G_circle-part', (d) => { d.sectors[1].label = 'Table tennis'; }), 'sector_labels');
  assert.equal(await broken('7_6G_circle-part', (d) => { d.sectors = [{ label: 'Tennis', value: 100 }]; }), 'sectors');
  assert.equal(await broken('7_6G_circle-percent-from-counts', (d) => { d.sectors[0].value = 2.5; }), 'sectors');
  assert.equal(await broken('7_6G_circle-percent-from-counts', (d) => { d.sectors[0].value = 1; d.sectors[1].value = 20; }), 'sector_too_thin');
  assert.equal(await broken('7_6G_circle-percent-from-counts', (d) => { d.sectors.forEach((entry) => { entry.value = 0; }); }), 'sector_too_thin');
  assert.equal(await broken('6_13A_stemleaf-count', (d) => { d.rows.splice(1, 1); }), 'stem_missing');
  assert.equal(await broken('6_13A_stemleaf-count', (d) => { d.rows[1].leaves.reverse(); }), 'leaves');
  assert.equal(await broken('6_13A_stemleaf-count', (d) => { d.rows[1].leaves = []; d.rows[2].leaves.push('x'); }), 'leaves');
  const mixed = structuredClone(drawn('6_13A_boxplot-iqr'));
  mixed.stimulus.table = { headers: ['Plant', 'Height'], rows: [{ cells: ['1', '20'] }] };
  assert.equal((await mathPath.buildIssuePlan(mixed, ON)).reason, 'data_display_mixed_with_other_material');
  // A stem with no leaves is drawn, empty: that is how the plot shows a gap.
  const gap = structuredClone(drawn('6_13A_stemleaf-count').stimulus.display);
  assert.equal(dataDisplayFault({ ...gap, rows: [{ stem: 1, leaves: [2] }, { stem: 2, leaves: [] }, { stem: 3, leaves: [0] }] }), null);
});

test('circle graphs: the explanation is true, its answer is the right one, and copying the percent is never right', async () => {
  const circles = QUESTIONS.filter((question) => question.stimulus.display.kind === 'circleGraph');
  assert.equal(circles.length, 5);
  for (const question of circles) {
    for (const { question: drawn } of samplePathInstances(question, 200)) {
      const { display } = drawn.stimulus;
      const { right: [{ answer }] } = CASES[short(question)](drawn, display);
      const { reasoning, answerSummary } = drawn.solutionReview;
      const shown = /^\$\\frac\{(\d+)\}\{(\d+)\}\$$/.exec(answerSummary) || /^\$(\d+)(?:\\%)?\$$/.exec(answerSummary);
      assert.equal(shown.slice(1).join('/'), String(answer), `${question.id}: ${answerSummary}`);
      if (short(question) === '7_6G_circle-percent-from-counts') assert.match(answerSummary, /\\%\$$/);
      const text = reasoning.join(' ');
      let facts = 0;
      const each = (pattern, isTrue) => [...text.matchAll(pattern)].forEach((match) => { facts += 1; assert.ok(isTrue(...match.slice(1)), `${question.id}: ${text}`); });
      each(/([\d+]+\+\d+)=(\d+)/g, (parts, total) => sum(parts.split('+').map(Number)) === Number(total));
      each(/\$(\d+)\\%\$ of \$(\d+)\$ is \$(\d+)\$/g, (percent, whole, amount) => Number(percent) * Number(whole) === 100 * Number(amount));
      each(/\$(\d+)\$ of \$(\d+)\$ is the same as \$(\d+)\$ of \$100\$/g, (amount, whole, percent) => Number(percent) * Number(whole) === 100 * Number(amount));
      each(/(Tennis|Pizza|Walk|Bus) is \$(\d+)\\%\$/g, (name, percent) => part(display, name) === Number(percent));
      each(/Walk to bus is \$(\d+)\$ to \$(\d+)\$/g, (walk, bus) => part(display, 'Walk') === Number(walk) && part(display, 'Bus') === Number(bus));
      assert.equal(facts, short(question) === '7_6G_circle-part-to-part' ? 3 : 2, `${question.id}: ${text}`);
      // The percents a student could copy instead of working out a number, and the 100 a circle always makes.
      const copied = { '7_6G_circle-part': ['Tennis'], '7_6G_circle-whole': ['Pizza'], '7_6G_circle-two-parts': ['Swimming', 'Art'] }[short(question)]?.map((name) => part(display, name));
      if (copied) assert.ok(![...copied, sum(copied), 100].includes(answer), `${question.id}: ${answer} can be copied`);
    }
  }
});

test('circle graphs: the edges of what the server takes, and percent signs in the table', () => {
  const circle = (values, name = 'Part') => ({ kind: 'circleGraph', axisLabel: 'Pets', valueLabel: 'Percent', percent: true, sectors: values.map((value, index) => ({ label: `${name}${index}`, value })) });
  assert.equal(dataDisplayFault(circle([10, 90])), null);
  assert.equal(dataDisplayFault(circle([9, 91])), 'sector_too_thin');
  assert.equal(dataDisplayFault(circle([20, 20, 20, 20, 20])), null);
  assert.equal(dataDisplayFault(circle([20, 20, 20, 20, 10, 10])), 'sectors');
  assert.equal(dataDisplayFault(circle([50, 50], 'NineLette')), null, 'ten letters');
  assert.equal(dataDisplayFault(circle([50, 50], 'TenLetters')), 'sector_labels', 'eleven letters');
  assert.deepEqual(dataDisplayTable(circle([40, 60])).rows, [['Part0', '40%'], ['Part1', '60%']]);
  assert.deepEqual(dataDisplayTable({ ...circle([4, 6]), percent: undefined }).rows, [['Part0', 4], ['Part1', 6]]);
});

test('nothing but the display reaches the browser with it', async () => {
  const question = structuredClone(samplePathInstances(QUESTIONS[0], 1)[0].question);
  Object.assign(question.stimulus.display, { answer: 'Soup', authorNote: 'the mode is soup' });
  question.stimulus.display.bars[0].isMode = true;
  const { served } = await serve(question);
  assert.deepEqual(Object.keys(served.stimulus.display).sort(), ['axisLabel', 'bars', 'kind', 'max', 'percent', 'step', 'valueLabel']);
  assert.deepEqual(Object.keys(served.stimulus.display.bars[0]).sort(), ['label', 'value']);
});

test('they pass the quality audit, and a recap can show their answers', () => {
  for (const question of QUESTIONS) {
    // A sentence about two whole plots cannot be typed into a box.
    assert.deepEqual(auditPathQuestionQuality(question).issues.map((issue) => issue.code), short(question) === '7_12A_shape-center-spread' ? ['course-choice-preference'] : [], question.id);
    const shown = new Set(samplePathInstances(question, RECAP_INSTANCE_DRAWS).map(({ question: drawn }) => JSON.stringify([drawn.prompt, drawn.stimulus])));
    assert.ok(shown.size >= RECAP_MIN_DISTINCT_INSTANCES, question.id);
  }
});

const said = (text) => splitMathSegments(text).map((part) => (isMathSegment(part) ? ' M ' : part)).join('');
const count = (text) => said(text).split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
const sentences = (text) => said(text).split(/(?<=[.!?])\s+/).filter(Boolean);
test('short sentences, words a 12-year-old reads, and whole numbers to work by hand', () => {
  for (const question of QUESTIONS) {
    for (const { question: drawn } of samplePathInstances(question, 30)) {
      const texts = [drawn.prompt, ...drawn.supportHints, ...drawn.attemptFeedback, drawn.solutionReview.headline, ...drawn.solutionReview.reasoning, drawn.solutionReview.answerSummary];
      for (const text of texts) {
        for (const sentence of sentences(text)) assert.ok(count(sentence) <= 15, `${question.id}: ${sentence}`);
        assert.doesNotMatch(text, /[—–]|\{\{|undefined|NaN|\b(represent|determine|evaluate|display|distribution|respectively|corresponding)/i, question.id);
      }
      for (const text of [...drawn.supportHints, ...drawn.attemptFeedback]) assert.ok(count(text) <= 20 && sentences(text).length <= 2, `${question.id}: ${count(text)} words: ${text}`);
      const shown = numbers([drawn.prompt, ...drawn.solutionReview.reasoning].join(' '));
      assert.ok(shown.every((value) => Math.abs(value) <= 200), question.id);
      assert.doesNotMatch(drawn.solutionReview.reasoning.join(' '), /\d\.\d/, question.id);
    }
  }
});

test('the build folds the switch, so off it holds nothing of a display', () => {
  const source = (file) => readFileSync(new URL(file, root), 'utf8');
  assert.match(source('vite.config.js'), /'globalThis\.__PATH_DATA_DISPLAYS__': JSON\.stringify\(PATH_DATA_DISPLAYS\)/);
  const stimulus = source('src/components/student/PathQuestionStimulus.jsx');
  // One lazy import, in the consequent of the constant; one use, in an if of its own.
  // `{on && <DataDisplay/>}` in the markup would leave a `false` behind in every build.
  assert.equal(stimulus.match(/__PATH_DATA_DISPLAYS__/g).length, 2);
  assert.match(stimulus, /const DataDisplay = globalThis\.__PATH_DATA_DISPLAYS__ \? React\.lazy\(\(\) => import\('\.\/DataDisplay\.jsx'\)\) : null;/);
  assert.match(stimulus, /if \(globalThis\.__PATH_DATA_DISPLAYS__ && stimulus\.display\) \{/);
  assert.doesNotMatch(stimulus, /dataDisplaySwitch\.mjs'/);
});

/*
 * WHAT THE PICTURE SAYS, read off the drawing as a student reads it: the
 * numbers printed along the axis give the scale, and each mark is read against
 * them. None of the component's own arithmetic is used.
 */
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name} [^>]*>`, 'g'))].map(([tag]) => attributes(tag));
const labels = (html, anchor) => [...html.matchAll(/(<text [^>]*>)([^<]*)<\/text>/g)].map(([, tag, text]) => ({ ...attributes(tag), text })).filter((entry) => entry['text-anchor'] === anchor);
/** A ruler from printed numbers: position to value. Every printed number must lie on it. */
const ruler = (marks) => {
  assert.ok(marks.length >= 2, 'at least two numbers are printed');
  const [first, last] = [marks[0], marks.at(-1)];
  const read = (place) => first.value + ((place - first.place) * (last.value - first.value)) / (last.place - first.place);
  marks.forEach(({ value, place }) => assert.ok(Math.abs(read(place) - value) < 1e-6, `the printed ${value} is in its place`));
  return read;
};
const near = (seen, value, what) => assert.ok(Math.abs(seen - value) < 1e-6, `${what}: drawn at ${seen}, not ${value}`);
const across = (html) => ruler(labels(html, 'middle').filter(({ text }) => /^-?\d+(\.\d+)?$/.test(text)).map(({ x, text }) => ({ place: Number(x), value: Number(text) })));
const holdPictureToNumbers = {
  dotPlot: (html, display) => {
    // One plot at a time: each ends with its own number line.
    const parts = html.split(`>${display.axisLabel}</text>`).slice(0, display.groups.length);
    parts.forEach((part, index) => {
      const read = across(part);
      const dots = tags(part, 'circle');
      const seen = dots.map((dot) => Number(read(Number(dot.cx)).toFixed(6))).sort((a, b) => a - b);
      assert.deepEqual(seen, dotsOf(display.groups[index]));
      assert.equal(new Set(dots.map((dot) => `${dot.cx} ${dot.cy}`)).size, dots.length, 'no dot hides another');
      if (display.groups.length > 1) assert.ok(part.includes(`>${display.groups[index].label}</text>`));
    });
  },
  boxPlot: (html, display) => {
    const read = across(html);
    const boxes = [...html.matchAll(/<g [^>]*data-mm-box="([^"]*)"[^>]*>(.*?)<\/g>/g)];
    assert.equal(boxes.length, display.groups.length);
    boxes.forEach(([, name, marks], index) => {
      const { label, low, q1, median, q3, high } = display.groups[index];
      if (display.groups.length > 1) {
        assert.equal(name, label);
        const printed = labels(html, 'start');
        assert.equal(printed[index].text, label, 'the name printed above a box is its own');
      }
      const lines = tags(marks, 'line').map(({ x1, x2 }) => [read(Number(x1)), read(Number(x2))]);
      const expected = [[low, q1], [q3, high], [low, low], [high, high], [median, median]];
      assert.equal(lines.length, expected.length);
      lines.forEach((line, at) => line.forEach((end, side) => near(end, expected[at][side], `${label || 'box'}, line ${at + 1}`)));
      const [box, ...more] = tags(marks, 'rect');
      assert.equal(more.length, 0);
      near(read(Number(box.x)), q1, 'the box starts');
      near(read(Number(box.x) + Number(box.width)), q3, 'the box ends');
    });
  },
  bars: (html, display) => {
    const lines = tags(html, 'line').map(({ y1, y2 }) => { assert.equal(y1, y2, 'a line of the scale is level'); return Number(y1); });
    const printed = labels(html, 'end').map(({ y, text }) => ({ y: Number(y), value: Number(text.replace('%', '')) }));
    const [, base] = html.match(/<path d="M [\d.]+ [\d.]+ V ([\d.]+) H/);
    assert.equal(printed[0].value, 0, 'the scale starts at 0');
    assert.equal(printed.length, lines.length + 1);
    const read = ruler([{ place: Number(base), value: 0 }, ...lines.map((place, index) => ({ place, value: printed[index + 1].value }))]);
    // Each number is printed level with its own line.
    [Number(base), ...lines].forEach((place, index) => assert.ok(Math.abs(printed[index].y - place) < 8, `${printed[index].value} beside its line`));
    const drawn = (display.bins || display.bars).map((entry) => ({ value: entry.count ?? entry.value, name: entry.label ?? (entry.from === entry.to ? `${entry.from}` : `${entry.from}–${entry.to}`) }));
    const rects = tags(html, 'rect');
    assert.deepEqual(rects.map((rect) => rect['data-mm-bar']), drawn.filter(({ value }) => value > 0).map(({ name }) => name));
    for (const rect of rects) {
      const { value, name } = drawn.find((entry) => entry.name === rect['data-mm-bar']);
      near(read(Number(rect.y)), value, `the top of ${name}`);
      near(read(Number(rect.y) + Number(rect.height)), 0, `the foot of ${name}`);
      const under = labels(html, 'middle').find(({ text }) => text === name);
      near(Number(rect.x) + Number(rect.width) / 2, Number(under.x), `${name} is printed under its own bar`);
    }
  },
  stemAndLeaf: (html, display) => {
    const rows = [...html.matchAll(/<th scope="row"[^>]*>(\d+)<\/th><td[^>]*>([^<]*)<\/td>/g)].map(([, stem, leaves]) => ({ stem: Number(stem), leaves: leaves.split(' ').filter(Boolean).map(Number) }));
    assert.deepEqual(rows, display.rows.map(({ stem, leaves }) => ({ stem, leaves })));
    const [, stem, leaf, value] = html.match(/Key: (\d+) \| (\d) means (\d+)</).map(Number);
    assert.equal(value, stem * 10 + leaf, 'the key');
    assert.ok(display.rows.some((row) => row.stem === stem && row.leaves.includes(leaf)), 'the key is one of the values');
  },
};
/** Each part's share of the circle, measured from its own corners; its name and number stand beside it, clear of the others. */
holdPictureToNumbers.circleGraph = (html, display) => {
  const total = sum(display.sectors.map((entry) => entry.value));
  const [width, height] = html.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const parts = [...html.matchAll(/<g data-mm-sector="([^"]*)">(.*?)<\/g><g style[^>]*>(.*?)<\/g><\/g>/g)];
  assert.deepEqual(parts.map(([, name]) => name), display.sectors.map(({ label }) => label));
  const NUMBER = '(-?[\\d.]+(?:e-?\\d+)?)';
  let ended = null;
  const boxes = parts.map(([, name, drawn, text], index) => {
    const { value } = display.sectors[index];
    const [d] = tags(drawn, 'path').map((path) => path.d);
    const [cx, cy, x1, y1, r, , large, x2, y2] = new RegExp(`^M ${NUMBER} ${NUMBER} L ${NUMBER} ${NUMBER} A ${NUMBER} ${NUMBER} 0 ([01]) 1 ${NUMBER} ${NUMBER} Z$`).exec(d).slice(1).map(Number);
    const turn = (x, y) => { near(Math.hypot(x - cx, y - cy), r, `${name}, a corner on the circle`); return (Math.atan2(x - cx, cy - y) / (2 * Math.PI) + 1) % 1; };
    const share = (turn(x2, y2) - turn(x1, y1) + 1) % 1;
    near(share * total, value, `${name}, its share`);
    assert.equal(large, share > 0.5 + 1e-9 ? 1 : 0, `${name} is drawn the long way only past half`);
    if (ended) { near(x1, ended[0], `${name} starts where the last part ends`); near(y1, ended[1], name); }
    ended = [x2, y2];
    const printed = [...text.matchAll(/(<text [^>]*>)([^<]*)<\/text>/g)].map(([, tag, said]) => ({ ...attributes(tag), said }));
    const number = `${value}${display.percent ? '%' : ''}`;
    const listed = printed[0].said === 'ABCDE'[index];
    // A listed name may take more than one line.
    if (listed) assert.equal(printed.slice(1).map(({ said }) => said).join(' '), `${'ABCDE'[index]}: ${name}, ${number}`);
    else assert.deepEqual(printed.map(({ said }) => said), [name, number]);
    return printed.map((line, place) => {
      const size = Number(line['font-size']); const wide = line.said.length * size * 0.62; const x = Number(line.x); const y = Number(line.y);
      const left = x - { start: 0, middle: wide / 2, end: wide }[line['text-anchor']];
      // Beside its own part: the nearest end of the words is just outside the circle, at the middle of the part.
      const at = (Math.atan2(x - cx, cy - y) / (2 * Math.PI) + 1) % 1; const start = turn(x1, y1);
      if (!listed || place === 0) assert.ok((at - start + 1) % 1 < share, `${line.said} is at ${name}`);
      if (listed && place === 0) assert.ok(Math.hypot(x - cx, y - cy) < r - size, `${line.said} is inside the circle`);
      else if (listed) assert.ok(y - size > cy + r, `${line.said} is under the circle`);
      else assert.ok(Math.hypot(x - cx, y - cy) > r, `${line.said} is outside the circle`);
      return { said: line.said, left, right: left + wide, top: y - size * 0.8, bottom: y + size * 0.2 };
    });
  }).flat();
  // The title: every word of it, inside the picture and clear of the rest.
  const title = [...html.slice(0, html.indexOf('data-mm-sector')).matchAll(/(<text [^>]*>)([^<]*)<\/text>/g)].map(([, tag, line]) => {
    const { x, y, 'font-size': size } = attributes(tag); const wide = line.length * size * 0.62;
    return { said: line, left: x - wide / 2, right: Number(x) + wide / 2, top: y - size * 0.8, bottom: Number(y) + size * 0.2 };
  });
  assert.equal(title.map(({ said }) => said).join(' '), `${display.axisLabel} ${display.valueLabel}`);
  boxes.push(...title);
  boxes.forEach((box, index) => {
    assert.ok(box.left >= 0 && box.right <= width && box.bottom <= height, `${box.said} is inside the picture`);
    boxes.slice(index + 1).forEach((other) => assert.ok(box.right <= other.left || other.right <= box.left || box.bottom <= other.top || other.bottom <= box.top, `${box.said} and ${other.said} do not touch`));
  });
};
holdPictureToNumbers.histogram = holdPictureToNumbers.bars;
holdPictureToNumbers.barGraph = holdPictureToNumbers.bars;

test('the picture: every mark, read against its own axis, is the number sent; a table beside it, and nothing at all while the switch is off', async (t) => {
  const { createServer } = await import('vite');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const vite = await createServer({ configFile: false, root: new URL('.', root).pathname, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } });
  t.after(() => vite.close());
  const { default: DataDisplay } = await vite.ssrLoadModule('/src/components/student/DataDisplay.jsx');
  const { PathQuestionStimulus } = await vite.ssrLoadModule('/src/components/student/PathQuestionStimulus.jsx');
  // No question draws a part past half, and the longest name and thinnest part allowed must still fit.
  for (const sectors of [[70, 30], [50, 50], [10, 80, 10], [10, 10, 10, 10, 60], [45, 10, 10, 10, 25]]) {
    const circle = { kind: 'circleGraph', axisLabel: 'Pets', valueLabel: 'Percent', percent: true, sectors: sectors.map((value, index) => ({ label: `Animals ${'ABCDE'[index]}Z`, value })) };
    assert.equal(dataDisplayFault(circle), null);
    holdPictureToNumbers.circleGraph(renderToStaticMarkup(createElement(DataDisplay, { display: circle })), circle);
  }
  // On a phone, and at any text size, the words are as large as the student asked for and stay in the picture.
  const { CircleGraph } = await vite.ssrLoadModule('/src/components/student/DataDisplay.jsx');
  const circles = QUESTIONS.filter((question) => question.stimulus.display.kind === 'circleGraph');
  const layouts = new Set();
  for (const question of circles) for (const { question: other } of samplePathInstances(question, 40)) {
    const { display } = (await serve(other)).served.stimulus;
    for (const width of [230, 262, 300, 420, 620]) for (const unit of [1, 1.25, 1.5, 1.8]) {
      const { height, marks } = CircleGraph({ display, room: { width, unit } });
      const html = renderToStaticMarkup(createElement('svg', { viewBox: `0 0 ${width} ${height}` }, marks));
      holdPictureToNumbers.circleGraph(html, display);
      tags(html, 'text').forEach((text) => assert.equal(Number(text['font-size']), 14 * unit));
      layouts.add(html.includes('>A</text>'));
    }
  }
  assert.equal(layouts.size, 2, 'both layouts were drawn');
  // The longest name the server takes, at every one of those sizes.
  const longest = { kind: 'circleGraph', axisLabel: 'Favorite sport', valueLabel: 'Percent', percent: true, sectors: [{ label: 'Basketball', value: 20 }, { label: 'Volleyball', value: 80 }] };
  assert.equal(dataDisplayFault(longest), null);
  for (const width of [230, 262, 300, 420, 620]) for (const unit of [1, 1.25, 1.5, 1.8]) {
    const { height, marks } = CircleGraph({ display: longest, room: { width, unit } });
    holdPictureToNumbers.circleGraph(renderToStaticMarkup(createElement('svg', { viewBox: `0 0 ${width} ${height}` }, marks)), longest);
  }
  const contrast = readFileSync(new URL('src/theme/forcedColors.css', root), 'utf8');
  for (const question of QUESTIONS) {
    for (const { question: other } of samplePathInstances(question, 8)) {
      const { display: another } = (await serve(other)).served.stimulus;
      holdPictureToNumbers[another.kind](renderToStaticMarkup(createElement(DataDisplay, { display: another })), another);
    }
    const [{ question: drawn }] = samplePathInstances(question, 1);
    const { stimulus } = (await serve(drawn)).served;
    const { display } = stimulus;
    const html = renderToStaticMarkup(createElement(DataDisplay, { display }));
    assert.doesNotMatch(html, /NaN|undefined|Infinity/);
    assert.match(html, /<table/);
    holdPictureToNumbers[display.kind](html, display);
    // Under a contrast theme: every mark names its part, and the stylesheet draws that part in the theme's colors.
    if (display.kind !== 'stemAndLeaf') {
      assert.match(html, /<svg [^>]*data-mm-drawing=""/);
      for (const mark of html.match(/<(?:line|rect|circle|path)\b[^>]*>/g)) {
        const part = /data-mm-plane-part="([a-z-]+)"/.exec(mark)?.[1];
        assert.ok(part && contrast.includes(`[data-mm-plane-part="${part}"] {`), mark);
      }
    }
    assert.equal(renderToStaticMarkup(createElement(PathQuestionStimulus, { stimulus })), '', 'off: nothing');
    const beside = renderToStaticMarkup(createElement(PathQuestionStimulus, { stimulus: { ...stimulus, note: 'Read this.' } }));
    assert.match(beside, /Read this\./);
    assert.doesNotMatch(beside, /Drawing the data|<figure|<svg/, 'off: only what is beside it');
  }
});

test('a choice comes first and its key is one fixed option, as the bank requires', () => {
  for (const question of QUESTIONS.filter((entry) => entry.choices)) {
    assert.ok(question.choices.some(({ id }) => id === question.responseFields[0].expected), question.id);
  }
});
