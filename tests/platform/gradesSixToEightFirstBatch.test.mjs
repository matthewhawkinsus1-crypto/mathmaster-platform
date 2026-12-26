import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { samplePathInstances } from '../../functions/shared/pathQuestionGeneration.mjs';
import { auditPathQuestionQuality } from '../../functions/shared/pathQuestionQuality.mjs';
import { RECAP_INSTANCE_DRAWS, RECAP_MIN_DISTINCT_INSTANCES } from '../../functions/shared/pathRecapWithheld.mjs';
import { isMathSegment, splitMathSegments } from '../../src/components/common/mathSegments.js';

/*
 * THE FIRST BATCH OF GRADES 6 TO 8 QUESTIONS: 8 rewritten, 17 new.
 *
 * Every answer here is worked out again from what the STUDENT can see (the
 * prompt, and the graph where there is one), never from the template's own
 * formulas, and handed to the real My Math Path server grader. So a key that
 * disagrees with its question fails, and so does a grader that takes a wrong
 * answer. Each case gives the right answers and at least three wrong ones.
 */
const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const root = new URL('../../', import.meta.url);
const bank = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8')).documents;
const DRAWS = 24;

const numbers = (text) => (text.match(/(?<![\w^])-?\d+(?:\.\d+)?/g) || []).map(Number);
const cents = (value) => Math.round(value * 100) / 100;
const compound = (principal, rate, years) => {
  let balance = principal;
  for (let year = 0; year < years; year += 1) balance += balance * (rate / 100);
  return cents(balance);
};
const primesOf = (value) => {
  const found = [];
  for (let left = value, factor = 2; left > 1;) { if (left % factor === 0) { found.push(factor); left /= factor; } else factor += 1; }
  return found;
};

/** One equation box and one number box. `models` are fair ways to write the story; `traps` are not. */
const story = ({ models, traps, value }) => ({
  right: models.map((equation) => ({ equation, value })),
  wrong: [
    ...traps.map((equation) => ({ equation, value })),
    { equation: `n=${value}`, value }, // solved: the box asks for the story
    { equation: models[0].replaceAll('n', 'x'), value }, // another letter
    { equation: models[0], value: value + 1 },
    { equation: models[0], value: -value },
    { equation: '', value },
  ],
});
/** A line graphed from two points. */
const line = (slope, start, { xMax, yMax }) => {
  const at = (x) => [x, slope * x + start];
  return {
    right: [{ points: [at(0), at(2)] }, { points: [at(4), at(2)] }],
    wrong: [
      { points: [at(0), [2, at(2)[1] + 1]] },
      { points: [[0, start + 1], [2, at(2)[1] + 1]] }, // the right slope from the wrong start
      { points: [[0, 0], [2, 2 * (slope + 1)]] },
      { points: [[start, 0], [at(2)[1], 2]] }, // across and up exchanged
    ],
    fits: [at(0), at(2), at(4)].every(([x, y]) => x <= xMax && y >= 0 && y <= yMax),
  };
};
const visibleRate = (question) => {
  const [point] = question.stimulus.graph.points;
  const drawn = question.stimulus.graph.lines[0].points;
  assert.equal(drawn[0].x * drawn[1].y, drawn[0].y * drawn[1].x, 'the drawn line goes through the origin');
  assert.equal(point.y * drawn[1].x, drawn[1].y * point.x, 'the marked point is on the drawn line');
  assert.ok(question.stimulus.graph.ariaLabel.includes(`(${point.x}, ${point.y})`), 'the point is given in words too');
  return point.y / point.x;
};
const others = (field, right) => field.choices.map((choice) => choice.id).filter((id) => id !== right);
// The options sit on the question, not on the answer box: only those are put in a new order for each draw.
const fieldOf = (question, id) => {
  const field = question.responseFields.find((entry) => entry.id === id);
  assert.equal(field.choices?.length || 0, 0);
  return { ...field, choices: question.choices };
};
// The options of a choice field that satisfy a rule about what they SAY. There must be one.
const onlyChoice = (field, isRight) => {
  const right = field.choices.filter((choice) => isRight(choice.label));
  assert.equal(right.length, 1, `one right option among ${field.choices.map((choice) => choice.label).join(' | ')}`);
  return right[0].id;
};
const valueOf = (latex) => {
  const source = latex.replaceAll('$', '').replaceAll('\\times', '*').replace(/\^\{?(\d+)\}?/g, '**$1');
  assert.match(source, /^[\d+* ]+$/);
  return Function(`return ${source}`)();
};

const CASES = {
  'mm_gen_6_6_10A_solve-addition': { version: 2, solve: (q) => { const [a, b] = numbers(q.prompt); return story({ value: b - a, models: [`${a}+n=${b}`, `n+${a}=${b}`, `${b}=${a}+n`, `${b}-n=${a}`], traps: [`${b}+n=${a}`, `n-${a}=${b}`, `${a}n=${b}`] }); } },
  'mm_gen_6_6_10A_solve-subtraction': { version: 2, solve: (q) => { const [a, b] = numbers(q.prompt); return story({ value: a + b, models: [`n-${a}=${b}`, `${b}=n-${a}`, `n-${b}=${a}`], traps: [`${a}-n=${b}`, `n+${a}=${b}`, `n-${a}=${b + 1}`] }); } },
  'mm_gen_6_6_10A_solve-multiplication': { version: 2, solve: (q) => { const [a, b] = numbers(q.prompt); return story({ value: b / a, models: [`${a}n=${b}`, `n*${a}=${b}`, `${b}=${a}n`, `${a}\\cdot n=${b}`, `${b}/n=${a}`], traps: [`${b}n=${a}`, `n+${a}=${b}`, `n/${a}=${b}`] }); } },
  'mm_gen_6_6_7A_prime-factor-power': { version: 2, solve: (q) => {
    const factors = primesOf(numbers(q.prompt)[0]);
    const p = factors.filter((factor) => factor === 2).length;
    const s = factors.filter((factor) => factor === 3).length;
    assert.equal(p + s, factors.length, 'only 2 and 3 are needed');
    return { right: [{ p, q: s }], wrong: [{ p: p + 1, q: s }, { p, q: s + 1 }, { p: 2 ** p, q: 3 ** s }, { p, q: '' }, ...(p === s ? [] : [{ p: s, q: p }])] };
  } },
  'mm_gen_6_6_7A_equivalent-expression-value': { version: 2, solve: (q) => {
    const wanted = valueOf(/\$(.*)\$/.exec(q.prompt)[1]);
    const right = onlyChoice(fieldOf(q, 'answer'), (label) => valueOf(label) === wanted);
    return { right: [{ answer: right }], wrong: others(fieldOf(q, 'answer'), right).map((answer) => ({ answer })) };
  } },
  'mm_gen_6_6_7A_prime-factors-only': { version: 1, solve: (q) => {
    const total = numbers(q.prompt)[0];
    const field = fieldOf(q, 'answer');
    const products = q.stimulus.table.rows.map(({ cells }) => cells);
    products.forEach(([, product]) => assert.equal(valueOf(product), total, 'every product equals the number'));
    assert.deepEqual(field.choices.map((choice) => choice.label).sort(), products.map(([student]) => student).sort());
    const prime = products.filter(([, product]) => product.replaceAll('$', '').split('\\times').every((factor) => primesOf(Number(factor.split('^')[0])).length === 1));
    assert.equal(prime.length, 1);
    const right = onlyChoice(field, (label) => label === prime[0][0]);
    return { right: [{ answer: right }], wrong: others(field, right).map((answer) => ({ answer })) };
  } },
  'mm_gen_6_6_7A_power-is-not-times': { version: 1, solve: (q) => {
    const a = Number(/\$(\d+)\^3\$/.exec(q.prompt)[1]);
    const right = onlyChoice(fieldOf(q, 'expression'), (label) => valueOf(label) === a * a * a);
    return { right: [{ expression: right, value: a * a * a }], wrong: [...others(fieldOf(q, 'expression'), right).map((expression) => ({ expression, value: a * a * a })), { expression: right, value: a * 3 }, { expression: right, value: a * a }] };
  } },
  'mm_gen_6_6_6C_graph-times-rule': { version: 1, solve: (q) => line(numbers(q.prompt)[0], 0, q.graphBounds) },
  'mm_gen_6_6_6C_graph-plus-rule': { version: 1, solve: (q) => line(1, numbers(q.prompt)[0], q.graphBounds) },
  'mm_gen_7_7_11A_ticket-coupon': { version: 1, solve: (q) => { const [m, b, paid] = numbers(q.prompt); return story({ value: (paid + b) / m, models: [`${m}n-${b}=${paid}`, `-${b}+${m}n=${paid}`, `${paid}=${m}n-${b}`, `${m}*n-${b}=${paid}`], traps: [`${m}n+${b}=${paid}`, `${b}n-${m}=${paid}`, `${m}n=${paid}`, `${m}n=${paid + b}`] }); } },
  'mm_gen_7_7_11A_temperature-rise': { version: 1, solve: (q) => { const [c, m, end] = numbers(q.prompt); assert.ok(c < 0); return story({ value: (end - c) / m, models: [`${c}+${m}n=${end}`, `${m}n+(${c})=${end}`, `${m}n-${-c}=${end}`, `${end}=${c}+${m}n`], traps: [`${-c}+${m}n=${end}`, `${m}+${c}n=${end}`, `${m}n=${end}`, `${m}n=${end - c}`] }); } },
  'mm_gen_7_7_4A_graph-distance': { version: 1, solve: (q) => line(numbers(q.prompt)[0], 0, q.graphBounds) },
  'mm_gen_7_7_4A_graph-from-one-pair': { version: 1, solve: (q) => { const [pages, minutes] = numbers(q.prompt); return line(pages / minutes, 0, q.graphBounds); } },
  'mm_gen_7_7_7_graph-start-and-rate': { version: 1, solve: (q) => { const [start, rate] = numbers(q.prompt); return line(rate, start, q.graphBounds); } },
  'mm_gen_7_7_7_graph-going-down': { version: 1, solve: (q) => { const [start, rate] = numbers(q.prompt); return line(-rate, start, q.graphBounds); } },
  'mm_gen_8_8_8C_break-even': { version: 2, solve: (q) => { const [a, m, b, k] = numbers(q.prompt); return story({ value: (a - b) / (k - m), models: [`${a}+${m}n=${b}+${k}n`, `${b}+${k}n=${a}+${m}n`, `${m}n+${a}=${k}n+${b}`], traps: [`${m}+${a}n=${k}+${b}n`, `${a}+${m}n=${b}-${k}n`, `${a}+${k}n=${b}+${m}n`, `${a - b}=${k - m}n`] }); } },
  'mm_gen_8_8_8C_tank-story': { version: 1, solve: (q) => { const [a, m, b, k] = numbers(q.prompt); return story({ value: (a - b) / (m + k), models: [`${a}-${m}n=${b}+${k}n`, `${b}+${k}n=${a}-${m}n`, `-${m}n+${a}=${k}n+${b}`], traps: [`${a}+${m}n=${b}+${k}n`, `${a}-${m}n=${b}-${k}n`, `${m}-${a}n=${k}+${b}n`, `${a - b}=${k + m}n`] }); } },
  'mm_gen_8_8_3C_write-image-x': { version: 2, solve: (q) => {
    const k = Number(/scale factor is (\d+)/.exec(q.prompt)[1]);
    const [, x, y] = /point \$\((-?\d+),(-?\d+)\)/.exec(q.prompt).map(Number);
    const rule = onlyChoice(fieldOf(q, 'rule'), (label) => label.endsWith(`\\to(${k}x,${k}y)$`));
    return { right: [{ rule, imageX: k * x, imageY: k * y }], wrong: [...others(fieldOf(q, 'rule'), rule).map((other) => ({ rule: other, imageX: k * x, imageY: k * y })), { rule, imageX: x + k, imageY: y + k }, { rule, imageX: k * x, imageY: y }, { rule, imageX: k * y, imageY: k * x }] };
  } },
  'mm_gen_8_8_3C_context-vertex': { version: 2, solve: (q) => {
    const [, n, d] = /\\frac\{(\d+)\}\{(\d+)\}/.exec(q.prompt).map(Number);
    const [, x, y] = /at \$\((\d+),(\d+)\)/.exec(q.prompt).map(Number);
    assert.ok(n < d, 'the photo is made smaller, as the prompt says');
    const by = `\\frac{${n}}{${d}}`;
    const rule = onlyChoice(fieldOf(q, 'rule'), (label) => label.endsWith(`\\to(${by}x,${by}y)$`));
    const [imageX, imageY] = [(x * n) / d, (y * n) / d];
    return { right: [{ rule, imageX, imageY }], wrong: [...others(fieldOf(q, 'rule'), rule).map((other) => ({ rule: other, imageX, imageY })), { rule, imageX, imageY: y }, { rule, imageX: (x * d) / n, imageY: (y * d) / n }, { rule, imageX: imageY, imageY: imageX }] };
  } },
  'mm_gen_8_8_4B_graph-unit-rate': { version: 1, solve: (q) => { const [gallons, minutes] = numbers(q.prompt); return line(gallons / minutes, 0, q.graphBounds); } },
  'mm_gen_8_8_4B_slope-means-rate': { version: 1, solve: (q) => {
    const slope = visibleRate(q);
    assert.deepEqual([q.stimulus.graph.xAxisLabel, q.stimulus.graph.yAxisLabel], ['Pounds', 'Cost in dollars']);
    const meaning = onlyChoice(fieldOf(q, 'meaning'), (label) => label === 'The cost of 1 pound');
    return { right: [{ slope, meaning }], wrong: [...others(fieldOf(q, 'meaning'), meaning).map((other) => ({ slope, meaning: other })), { slope: slope + 1, meaning }, { slope: 1 / slope, meaning }] };
  } },
  'mm_gen_8_8_4B_compare-graph-and-words': { version: 1, solve: (q) => {
    const a = visibleRate(q);
    const [feet, seconds] = numbers(q.prompt.replace(/Robot \d/g, 'Robot'));
    const b = feet / seconds;
    assert.notEqual(a, b);
    const faster = onlyChoice(fieldOf(q, 'faster'), (label) => label === (a > b ? 'Robot 1' : 'Robot 2'));
    const gap = Math.abs(a - b);
    return { right: [{ faster, gap }], wrong: [...others(fieldOf(q, 'faster'), faster).map((other) => ({ faster: other, gap })), { faster, gap: gap + 1 }, { faster, gap: a + b }, { faster, gap: -gap }] };
  } },
  'mm_gen_8_8_12D_both-kinds-many-years': { version: 1, solve: (q) => {
    const [principal, years, rate] = numbers(q.prompt);
    const simple = cents(principal + (principal * rate * years) / 100);
    const grown = compound(principal, rate, years);
    return { right: [{ simple, compound: grown }], wrong: [{ simple: simple - principal, compound: grown }, { simple, compound: cents(grown - principal) }, { simple: grown, compound: simple }, { simple, compound: cents(grown + 0.05) }, { simple, compound: compound(principal, rate, years - 1) }] };
  } },
  'mm_gen_8_8_12D_gap-grows': { version: 1, solve: (q) => {
    const [principal, rate, one, years] = numbers(q.prompt);
    assert.equal(one, 1);
    const gapAfter = (time) => cents(compound(principal, rate, time) - (principal + (principal * rate * time) / 100));
    assert.equal(gapAfter(1), 0);
    const later = gapAfter(years);
    return { right: [{ first: 0, later }], wrong: [{ first: later, later: 0 }, { first: 0, later: gapAfter(years - 1) }, { first: (principal * rate) / 100, later }, { first: 0, later: compound(principal, rate, years) }] };
  } },
  'mm_gen_8_8_12D_which-account-wins': { version: 1, solve: (q) => {
    const [principal, years, simpleRate, compoundRate] = numbers(q.prompt.replace(/Account \d/g, 'Account'));
    const a = cents(principal + (principal * simpleRate * years) / 100);
    const b = compound(principal, compoundRate, years);
    const more = onlyChoice(fieldOf(q, 'more'), (label) => label === (a > b ? 'Account 1' : 'Account 2'));
    const gap = cents(Math.abs(a - b));
    return { right: [{ more, gap }], wrong: [...others(fieldOf(q, 'more'), more).map((other) => ({ more: other, gap })), { more, gap: cents(gap + 1) }, { more, gap: a }, { more, gap: b }] };
  } },
};
const IDS = Object.keys(CASES);
const gradeOf = (id) => id.split('_')[2];
const banks = Object.fromEntries(['6', '7', '8'].map((grade) => [grade, bank(`seed/pathQuestionBank/grade${grade}_pathQuestionBank_seed.json`)]));
const template = (id) => banks[gradeOf(id)].find((entry) => entry.id === id);

// Issued as the server issues it: the question the browser gets carries opaque
// choice ids and no key, so an answer below is one a student could really send.
const issue = async (question) => {
  const plan = await mathPath.buildIssuePlan(question);
  assert.equal(plan.issuable, true, plan.reason);
  const served = mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'qi-grades-6-8', attemptsAllowed: 3, toolPayload: plan.toolPayload });
  assert.doesNotMatch(JSON.stringify(served), /"(?:expected|accepted)"/);
  return { served: { ...served, graphBounds: served.tool?.graphBounds }, grading: plan.privateGrading };
};
const isRight = async (grading, answer) => {
  const payload = answer.points ? { raw: answer } : { responses: Object.fromEntries(Object.entries(answer).map(([id, value]) => [id, String(value)])) };
  return (await mathPath.gradePathToolResponse(grading, payload)).isCorrect;
};

test('the batch is 25 questions: 8 rewritten at a raised version, 17 new', () => {
  assert.equal(IDS.length, 25);
  for (const id of IDS) assert.equal(template(id)?.familyVersion, CASES[id].version, id);
  assert.deepEqual([1, 2].map((version) => IDS.filter((id) => CASES[id].version === version).length), [17, 8]);
});

for (const id of IDS) {
  test(`${id}: the right answers are right and the wrong ones wrong, on ${DRAWS} draws`, async () => {
    for (const { question, reason } of samplePathInstances(template(id), DRAWS)) {
      assert.ok(question, reason);
      const { served, grading } = await issue(question);
      const { right, wrong, fits = true } = CASES[id].solve(served);
      assert.ok(fits, `the line fits its window: ${question.prompt}`);
      const seen = new Set(right.map((answer) => JSON.stringify(answer)));
      const distinctWrong = wrong.filter((answer) => { const key = JSON.stringify(answer); if (seen.has(key)) return false; seen.add(key); return true; });
      assert.ok(distinctWrong.length >= 3, `${distinctWrong.length} wrong answers: ${question.prompt}`);
      for (const answer of right) assert.equal(await isRight(grading, answer), true, `${question.prompt} ${JSON.stringify(answer)}`);
      for (const answer of distinctWrong) assert.equal(await isRight(grading, answer), false, `${question.prompt} ${JSON.stringify(answer)}`);
    }
  });
}

test('the right option is not always in the same place', () => {
  const picking = IDS.filter((id) => template(id).choices);
  assert.equal(picking.length, 8);
  for (const id of picking) {
    const { expected } = template(id).responseFields.find((field) => field.inputProfile === 'choice');
    const places = new Set(samplePathInstances(template(id), DRAWS).map(({ question }) => question.choices.findIndex((choice) => choice.id === expected)));
    assert.equal(places.size, template(id).choices.length, id);
  }
});

test('a graph drawn from a story: no hint and no direction states the line', async () => {
  const graphs = IDS.filter((id) => template(id).type === 'graphing2');
  assert.equal(graphs.length, 7);
  const server = await createServer({ root: new URL('../../', import.meta.url).pathname, server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Graphing2, hintsForMode, snapNote, targetPrompt } = await server.ssrLoadModule('/src/tools/graphing2/Graphing2.jsx');
    // As a My Math Path question shows it: hints and directions allowed.
    const { default: Runtime } = await server.ssrLoadModule('/src/tools/shared/ToolRuntimeContext.jsx');
    const words = (tool) => renderToStaticMarkup(createElement(Runtime.Provider, { value: { hintsAllowed: true } }, createElement(Graphing2, { questionData: tool })));
    for (const id of graphs) {
      for (const { question } of samplePathInstances(template(id), DRAWS)) {
        const { served } = await issue(question);
        const { m, b } = served.tool.line;
        const rungs = hintsForMode(served.tool.mode, { m, b }, served.tool);
        assert.equal(rungs.length, 3);
        // The only numbers a rung may hold is the 0 of "when x is 0".
        const page = words(served.tool);
        assert.doesNotMatch(page, /Graph y|y = -?\d|y equals|passes between gridlines|snap to whole numbers/, id);
        // Folded away until a student opens it, so not in the page above.
        assert.equal(targetPrompt(served.tool, { kind: 'slopeIntercept', m, b }), 'Graph the line for the story.');
        for (const step of [1, 0.5]) assert.equal(snapNote(served.tool, step), 'Points snap to the grid as you place them.');
        for (const rung of rungs) assert.doesNotMatch(rung, /[1-9]|slope|rise|run\b/i, `${id}: ${rung}`);
      }
    }
    // Where the prompt gives the equation, the tool's hints are as they were.
    const stated = banks['7'].find((entry) => entry.id === 'mm_gen_7_7_7_graph-point');
    assert.equal(stated.storyHints, undefined);
    assert.match(words({ mode: 'slopeIntercept', line: { m: 2, b: 3 } }), /Graph y = 2x \+ 3\./);
    assert.match(snapNote({ mode: 'slopeIntercept' }, 1), /whole numbers/);
    assert.match(snapNote({ mode: 'slopeIntercept' }, 0.5), /nearest 0\.5/);
    // Where the method is withheld (a DOL, a test) it says only that points snap, and the tool passes that on. The note is
    // folded away until it is opened, so the call is read from the source.
    for (const step of [1, 0.5]) assert.equal(snapNote({ mode: 'slopeIntercept' }, step, { methodWithheld: true }), 'Points snap to the grid as you place them.');
    const tool = readFileSync(new URL('src/tools/graphing2/Graphing2.jsx', root), 'utf8').split('export default function Graphing2')[1];
    assert.match(tool, /const methodWithheld = useMethodWithheld\(\);/);
    assert.match(tool, /\bsnapNote\(questionData, snapStep, \{ methodWithheld \}\)/);
    assert.match(hintsForMode('slopeIntercept', { m: 2, b: 3 }, {}).join(' '), /run of 1 and a rise of 2/);
  } finally { await server.close(); }
});

test('drafts/ holds the same 25 questions as the bank', () => {
  for (const g of ['6', '7', '8']) {
    const drafts = new Map(bank(`drafts/grade${g}.json`).map((entry) => [entry.id, entry]));
    for (const id of IDS.filter((entry) => gradeOf(entry) === g)) assert.deepEqual(drafts.get(id), template(id), id);
  }
});

test('they pass the quality audit, and a recap can show their answers', () => {
  for (const id of IDS) {
    const { issues } = auditPathQuestionQuality(template(id));
    // The typed box takes the worked-out value for an expression, so these two
    // ask the student to recognise the expression, and the audit says so.
    const choiceOnly = ['mm_gen_6_6_7A_equivalent-expression-value', 'mm_gen_6_6_7A_prime-factors-only'].includes(id);
    assert.deepEqual(issues.map((issue_) => issue_.code), choiceOnly ? ['course-choice-preference'] : [], id);
    const shown = new Set(samplePathInstances(template(id), RECAP_INSTANCE_DRAWS).map(({ question }) => JSON.stringify([question.prompt, question.stimulus, question.choices])));
    assert.ok(shown.size >= RECAP_MIN_DISTINCT_INSTANCES, `${id}: ${shown.size}`);
  }
});

/*
 * THE WRITING STANDARD (the owner's numbers of 22 December 2026): a formula is
 * one word. Hints and feedback to 20 words, no sentence over 15; the prompt
 * and the solution's steps are held to the same sentence.
 */
const WORDS = (text) => splitMathSegments(text).map((part) => (isMathSegment(part) ? ' M ' : part)).join('');
const wordCount = (text) => WORDS(text).split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
const sentences = (text) => WORDS(text).split(/(?<=[.!?])\s+/).filter(Boolean);
test('short sentences, and no word a 12-year-old does not meet in class', () => {
  const heavy = /\b(generated|represent(?:s|ed|ation)?|determine|evaluate|satisf\w+|qualifying|corresponding|respectively|principal|utilize|thus|hence|therefore)\b/i;
  for (const id of IDS) {
    for (const { question } of samplePathInstances(template(id), 6)) {
      const check = (text, { words = Infinity, count = Infinity } = {}) => {
        assert.ok(wordCount(text) <= words, `${id}: ${wordCount(text)} words: ${text}`);
        assert.ok(sentences(text).length <= count, `${id}: ${text}`);
        for (const sentence of sentences(text)) assert.ok(wordCount(sentence) <= 15, `${id}: ${wordCount(sentence)} words: ${sentence}`);
        assert.doesNotMatch(text, heavy, id);
        assert.doesNotMatch(text, /[—–]|\{\{|undefined|NaN|\+ -|--/, id);
      };
      check(question.prompt);
      question.supportHints.forEach((hint) => check(hint, { words: 20, count: 2 }));
      question.attemptFeedback.forEach((line_) => check(line_, { words: 20 }));
      question.solutionReview.reasoning.forEach((step) => check(step));
    }
  }
});

/*
 * GRADES 6 AND 7 HAVE NO CALCULATOR. The largest work any of these asks for:
 * whole numbers a student multiplies or divides by hand, one of the two
 * always 12 or less, and never more than three such steps. That is well under
 * two minutes. The gate for the tools a question opens is
 * gradeSixSevenNoCalculatorFlaggedTool.test.mjs.
 */
test('grades 6 and 7: whole numbers small enough to work by hand', () => {
  for (const id of IDS.filter((entry) => gradeOf(entry) !== '8')) {
    for (const { question } of samplePathInstances(template(id), 60)) {
      const shown = [...numbers(question.prompt), ...numbers((question.solutionReview.reasoning || []).join(' '))];
      assert.ok(shown.every(Number.isInteger), `${id}: ${question.prompt}`);
      const largest = Math.max(...shown.map(Math.abs));
      assert.ok(largest <= (id.includes('7A_') ? 1728 : 200), `${id}: ${largest}`);
    }
  }
});
