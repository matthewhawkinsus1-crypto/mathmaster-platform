import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { samplePathInstances } from '../../functions/shared/pathQuestionGeneration.mjs';
import { DATA_DISPLAY_KINDS, dataDisplayFault, dataDisplayTable, dataDisplayWords } from '../../functions/shared/dataDisplay.mjs';
import { PICTURE_KINDS, TRIANGLE_PLACES } from '../../functions/shared/mathPicture.mjs';
import { holdAnswers, holdExplained, holdReplaces, holdWords, number, numbers, pick, readDocuments, readDrafts, serve, short } from '../helpers/drawnQuestions.mjs';

/*
 * FIVE PICTURES THAT ARE NOT DATA (a set diagram, a number line, a shaded
 * grid, counting chips, the squares on a right triangle), and the 24 questions
 * that named one and drew none. Off as shipped, by the data displays' switch:
 * no bank holds one, and the server refuses to issue one.
 */
const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const root = new URL('../../', import.meta.url);
const QUESTIONS = readDrafts('pictures');
const ON = { dataDisplays: true };

// --- answers, worked out from the picture the student is sent -----------------
const near = (a, b) => Math.abs(a - b) < 1e-9;
/** The number a set question asks about, read from its words. */
const asked = (prompt) => {
  const [, body] = /\$([^$]+)\$/.exec(prompt);
  const fraction = /^\\frac\{\s*(\d+)\s*\}\{\s*(\d+)\s*\}$/.exec(body);
  const rootOf = /^\\sqrt\{\s*(\d+)\s*\}$/.exec(body);
  return fraction ? fraction[1] / fraction[2] : rootOf ? Math.sqrt(rootOf[1]) : Number(body);
};
const rational = (value) => Array.from({ length: 20 }, (_, index) => index + 1).some((bottom) => near(value * bottom, Math.round(value * bottom)));
const SETS = { 'Whole numbers': (value) => Number.isInteger(value) && value >= 0, Integers: Number.isInteger, 'Rational numbers': rational, 'Irrational numbers': (value) => !rational(value) };
const region = (q) => {
  const { rings, beside = [] } = q.stimulus.display;
  const value = asked(q.prompt);
  assert.ok(Number.isFinite(value));
  return pick(q, `Region ${[...rings, ...beside].find((set) => SETS[set.label](value)).region}`);
};
const points = (q) => q.stimulus.display.points.map((point) => point.value).sort((a, b) => a - b);
const share = (q) => { const { shaded, across, down } = q.stimulus.display; return { shaded, whole: across * down, percent: (shaded * 100) / (across * down) }; };
const percentOf = (q) => { const { shaded, whole, percent } = share(q); return number(percent, whole - shaded, ...(shaded === percent ? [percent / 100, 100 - percent] : [shaded, percent / 100])); };
const decimalOf = (q) => { const { shaded, whole } = share(q); return { right: { answer: shaded / whole }, wrong: [shaded, `0.${String(shaded).padStart(2, '0').split('').reverse().join('')}`, shaded / 10, (whole - shaded) / whole, ''].map((answer) => ({ answer })) }; };
const areas = (q) => Object.fromEntries(q.stimulus.display.squares.map((entry) => [entry.place, entry.area ?? entry.label]));
const missingLeg = (q) => { const { left, bottom, slanted } = areas(q); return slanted - (Number.isFinite(left) ? left : bottom); };

const CASES = {
  '6_2A_whole-number': region, '6_2A_negative-integer': region, '6_2A_proper-fraction': region,
  '7_2_integer-region': region, '7_2_fraction-region': region, '7_2_terminating-decimal': region,
  '8_2A_irrational-region': region, '8_2A_integer-subset': region, '8_2A_rational-decimal': region,
  '6_2C_compare-integers': (q) => { const [least, most] = points(q); return number(most, least, Math.abs(most) > Math.abs(least) ? least : -most, most - least); },
  '6_2C_distance-between': (q) => { const [left, right] = points(q); assert.ok(left < 0 && right > 0); return number(right - left, left + right, right, -left); },
  '6_3D_add-integers': (q) => { const [start] = points(q); const [add] = numbers(q.prompt); const { min, max } = q.stimulus.display; assert.ok(start + add >= min && start + add <= max, 'lands on the line'); return number(start + add, start - add, add, start); },
  '6_4F_ten-percent': (q) => { const [at] = points(q); const { step } = q.stimulus.display; const parts = Math.round(at / step); assert.ok(near(parts * step, at)); return number(Math.round(at * 100), parts, parts + 1, at); },
  '6_4E_ratio-to-percent': percentOf, '6_4F_one-percent': percentOf, '6_4F_seventy-five-percent': percentOf,
  '6_4E_ratio-to-decimal': decimalOf, '6_5C_equal-part-count': decimalOf,
  '6_3C_zero-pairs': (q) => { const { positive, negative } = q.stimulus.display; return number(positive - negative, positive + negative, negative - positive); },
  '8_2B_number-line-order': (q) => {
    const [, n] = /\\sqrt\{\s*(\d+)\s*\}/.exec(q.prompt);
    const inside = q.stimulus.display.points.filter((point) => Math.floor(point.value) === Math.floor(Math.sqrt(n)));
    assert.equal(inside.length, 1, 'one point between those whole numbers');
    assert.ok(Math.abs(inside[0].value - Math.sqrt(n)) <= 0.0501, 'and it is where the root is');
    return pick(q, `Point ${inside[0].label}`);
  },
  '8_6C_square-area-model': (q) => { const { left, bottom, slanted } = areas(q); return pick(q, `$${[left, bottom].sort().join('+')}=${slanted}$`); },
  '8_6C_missing-square-area': (q) => { const { left, bottom, slanted } = areas(q); assert.equal(slanted, '?'); return number(left + bottom, left * left + bottom * bottom, Math.abs(left - bottom), Math.sqrt(left) + Math.sqrt(bottom)); },
  '8_6C_context-tile-area': (q) => { const leg = missingLeg(q); return number(leg, areas(q).slanted * 2 - leg, leg === 1 ? 2 : Math.sqrt(leg)); },
  '8_6C_reverse-leg': (q) => { const [{ place, label }] = q.stimulus.display.sides; assert.equal(label, '?'); assert.equal(areas(q)[place], undefined); return number(Math.sqrt(missingLeg(q)), missingLeg(q), areas(q).slanted); },
};

test('off as shipped: no bank holds a picture, and the server issues none', async () => {
  for (const folder of ['seed/pathQuestionBank/', 'functions/seeds/pathQuestionBank/']) {
    for (const file of readdirSync(new URL(folder, root)).filter((name) => /^grade\d.*seed\.json$/.test(name))) assert.deepEqual(readDocuments(folder + file).filter((entry) => PICTURE_KINDS.includes(entry.stimulus?.display?.kind)), [], file);
  }
  for (const question of QUESTIONS) assert.equal((await mathPath.buildTemplateIssuePlan(question)).issuable, false, question.id);
});

test('24 questions, each in the place of one that drew nothing, using all five kinds', () => {
  assert.deepEqual(QUESTIONS.map(short).sort(), Object.keys(CASES).sort());
  holdReplaces(QUESTIONS);
  assert.deepEqual([...new Set(QUESTIONS.map((question) => question.stimulus.display.kind))].sort(), [...PICTURE_KINDS].sort());
  assert.deepEqual(PICTURE_KINDS.filter((kind) => DATA_DISPLAY_KINDS.includes(kind)), []);
});

for (const question of QUESTIONS) {
  test(`${short(question)}: read from the picture sent, the right answer is right and the rest are wrong`, async () => {
    const seen = await holdAnswers(question, CASES[short(question)], { on: ON, draws: 40, leastWrong: question.choices ? 2 : 3 });
    // No letter is always right, so the picture has to be read.
    const least = short(question) === '8_6C_square-area-model' ? 4 : question.choices ? 3 : 6;
    assert.ok(seen.size >= least, `${seen.size} different answers`);
  });
  test(`${short(question)}: short plain sentences, true sums, and it stands alone`, () => { holdWords(question); });
  test(`${short(question)}: each version's explanation ends in its own answer`, () => { holdExplained(question); });
}

test('the answer to a number question is not in its words, and is never sent as a number of its own', async () => {
  for (const question of QUESTIONS.filter((entry) => !entry.choices)) {
    for (const { question: drawn } of samplePathInstances(question, 40)) {
      const { served } = await serve(drawn, ON);
      const expected = Number(drawn.responseFields[0].expected);
      assert.ok(!numbers(served.prompt).includes(expected) || short(question) === '6_3D_add-integers' || short(question) === '6_3C_zero-pairs' || expected === 1, `${question.id}: ${served.prompt}`);
      // Where the answer has to be worked out, the picture's words and table do not say it.
      if (/^(8_6C|6_2C_distance)/.test(short(question))) {
        const told = [dataDisplayWords(served.stimulus.display), ...dataDisplayTable(served.stimulus.display).rows.flat()].join(' ');
        const others = [...lineNumbers(served), ...Object.values(served.stimulus.display.squares ? areas(served) : {})].map(Number);
        if (!others.includes(expected)) assert.doesNotMatch(told, new RegExp(`(?<![\\d-])${expected}(?!\\d)(?! is| and)`), `${question.id}: ${told}`);
      }
    }
  }
});
const lineNumbers = (q) => (q.stimulus.display.points ? [...points(q), q.stimulus.display.min, q.stimulus.display.max] : []);

test('the check on explanations bites: one version given another version\'s explanation is caught', () => {
  const swapped = QUESTIONS.filter((entry) => entry.variants?.length > 1 && entry.variants.every((variant) => variant.solutionReview)).map((entry) => {
    const copy = structuredClone(entry);
    copy.variants[0].solutionReview = copy.variants[1].solutionReview;
    return copy;
  });
  assert.ok(swapped.length >= 3);
  for (const copy of swapped) assert.throws(() => holdExplained(copy), assert.AssertionError, copy.id);
});

test('each kind sends its own parts only: a name that another kind uses stays on the server', async () => {
  const STRAYS = Object.fromEntries(['min', 'max', 'step', 'value', 'count', 'low', 'q1', 'median', 'q3', 'high', 'from', 'to', 'stem', 'across', 'down', 'shaded', 'positive', 'negative', 'area', 'answer'].map((key) => [key, 144]));
  Object.assign(STRAYS, { axisLabel: 'told 144', valueLabel: 'told 144', region: 'told 144', place: 'told 144', percent: true, endsOnly: true, leaves: [144], points: [{ value: 144 }], bars: [{ label: 'told', value: 144 }], sides: [{ place: 'left', area: 144 }] });
  const PLAIN = { ...STRAYS, label: 'told 144' };
  // An entry that may hold a name, and does not here, is refused or shown: those are left out.
  const MAY = { dotPlot: ['label'], boxPlot: ['label'], squaresOnTriangle: ['area', 'sides', 'label'], barGraph: ['percent'], circleGraph: ['percent'], numberLine: ['endsOnly', 'label'] };
  const packed = (part, kind) => {
    if (Array.isArray(part)) return part.map((entry) => packed(entry, kind));
    if (!part || typeof part !== 'object') return part;
    const strays = Object.fromEntries(Object.entries(PLAIN).filter(([key]) => !(MAY[kind] || []).includes(key)));
    return { ...strays, ...Object.fromEntries(Object.entries(part).map(([key, value]) => [key, packed(value, kind)])) };
  };
  const kinds = new Set();
  for (const question of [...QUESTIONS, ...['6', '7'].flatMap((grade) => readDocuments(`drafts/data-displays/grade${grade}.json`))].filter((entry) => entry.stimulus?.display)) {
    const [{ question: drawn }] = samplePathInstances(question, 1);
    const plain = await serve(drawn, ON);
    const loaded = structuredClone(drawn);
    loaded.stimulus.display = packed(loaded.stimulus.display, loaded.stimulus.display.kind);
    assert.deepEqual((await serve(loaded, ON)).served.stimulus.display, plain.served.stimulus.display, question.id);
    kinds.add(drawn.stimulus.display.kind);
  }
  assert.deepEqual([...kinds].sort(), [...DATA_DISPLAY_KINDS, ...PICTURE_KINDS].sort(), 'every kind was tried');
  // The audit's own case: the missing area, beside its question mark.
  const [{ question: tiles }] = samplePathInstances(QUESTIONS.find((entry) => short(entry) === '8_6C_context-tile-area'), 1);
  tiles.stimulus.display.squares.find((entry) => entry.label === '?').value = 144;
  tiles.stimulus.display.median = 144;
  assert.doesNotMatch(JSON.stringify((await serve(tiles, ON)).served.stimulus), /144|value|median/);
});

test('two points half a mark apart are drawn, however the computer rounds them', () => {
  const line = (max, ...values) => ({ kind: 'numberLine', min: 0, max, step: 1, points: values.map((value, index) => ({ value, label: 'PQR'[index] })) });
  assert.ok(8.2 - 7.7 < 0.5, 'the computer makes this a hair under a half');
  for (let tenth = 0; tenth <= 45; tenth += 1) assert.equal(dataDisplayFault(line(5, tenth / 10, (tenth + 5) / 10)), null, tenth);
  assert.equal(dataDisplayFault({ ...line(10, 7.7, 8.2), min: 5 }), null);
  assert.equal(dataDisplayFault({ ...line(10, 7.7, 8.1), min: 5 }), 'points_touch');
  // On a longer line the letters would touch on a phone: a tenth of the line is the least.
  assert.equal(dataDisplayFault(line(20, 7, 8.5)), 'points_touch');
  assert.equal(dataDisplayFault(line(20, 7, 9)), null);
});

// --- the same answers, worked out from the table a screen reader is given --------
/** The picture again, from the table's words alone, so CASES can be put to it. */
const FROM_TABLE = {
  setDiagram: (rows) => {
    const inner = rows.map(([letter, where]) => ({ letter, ...(/^Inside (?<label>.+?)(?:, (?:outside (?<without>.+)|apart from (?<apart>.+)))?$/.exec(where).groups) }));
    const rings = inner.filter((entry) => !entry.apart);
    rings.forEach((entry, index) => assert.equal(entry.without, index ? rings[index - 1].label : undefined, 'each box leaves out the next box in, and nothing else'));
    inner.filter((entry) => entry.apart).forEach((entry) => assert.equal(entry.apart, rings.at(-1).label));
    const sets = (list) => list.map(({ letter, label }) => ({ region: letter, label }));
    return { rings: sets(rings), beside: sets(inner.filter((entry) => entry.apart)) };
  },
  numberLine: (rows, told) => {
    const [min, max, parts] = numbers(told);
    return { points: rows.map(([name, where]) => {
      const counted = /^At mark (\d+), counting from (-?\d+)$/.exec(where);
      const between = /^between (-?\d+) and (-?\d+)$/.exec(where);
      return { label: /^[P-T]$/.test(name) ? name : undefined, between: between?.slice(1).map(Number), value: counted ? Number(counted[2]) + (counted[1] * (max - min)) / parts : between ? NaN : Number(where) };
    }) };
  },
  shadedGrid: (rows) => { const said = Object.fromEntries(rows); return { shaded: said.Shaded, across: said.Shaded + said['Not shaded'], down: 1 }; },
  chips: (rows) => { const said = Object.fromEntries(rows); return { positive: said.Plus, negative: said.Minus }; },
  squaresOnTriangle: (rows) => {
    const place = (name) => TRIANGLE_PLACES[['left leg', 'bottom leg', 'longest side'].indexOf(name)];
    const mark = (value) => (typeof value === 'number' ? { area: value } : { label: value });
    const read = (start) => rows.filter(([name]) => name.startsWith(start)).map(([name, value]) => ({ place: place(name.slice(start.length)), ...mark(value) }));
    return { squares: read('Square on the ').filter((entry) => entry.label !== 'nothing'), sides: read('Length of the ') };
  },
};
/** The served question with its picture read back from the table; the answer it leads to. */
const answerFromTable = (served, name, table = dataDisplayTable(served.stimulus.display)) => {
  const { display } = served.stimulus;
  const back = FROM_TABLE[display.kind](table.rows, dataDisplayWords(display));
  if (name === '8_2B_number-line-order') {
    // A point between two marks is told as between them, which is all this question asks.
    const [, n] = /\\sqrt\{\s*(\d+)\s*\}/.exec(served.prompt);
    const held = back.points.filter(({ between, value }) => (between ? between[0] < Math.sqrt(n) && Math.sqrt(n) < between[1] : value === Math.sqrt(n)));
    assert.equal(held.length, 1, 'the table leads to one point');
    return pick(served, `Point ${held[0].label}`).right;
  }
  return CASES[name]({ ...served, stimulus: { display: { kind: display.kind, min: display.min, max: display.max, step: display.step, ...back } } }).right;
};

for (const question of QUESTIONS) {
  test(`${short(question)}: the screen reader's table leads to the same answer as the picture`, async () => {
    for (const { question: drawn } of samplePathInstances(question, 40)) {
      const { served } = await serve(drawn, ON);
      assert.deepEqual(answerFromTable(served, short(question)), CASES[short(question)](served).right);
    }
  });
}

test('the words for the line from 0 to 1 never say where the point is', () => {
  for (const { question } of samplePathInstances(QUESTIONS.find((entry) => short(entry) === '6_4F_ten-percent'), 40)) {
    const { display } = question.stimulus;
    assert.deepEqual(numbers(dataDisplayWords(display)), [Number(display.min), Number(display.max), Math.round((display.max - display.min) / display.step)]);
  }
});

test('a picture that could not be read is never issued', async () => {
  const drawn = (name) => samplePathInstances(QUESTIONS.find((entry) => short(entry) === name), 1)[0].question;
  const broken = async (name, change) => {
    const question = structuredClone(drawn(name));
    change(question.stimulus.display);
    const plan = await mathPath.buildIssuePlan(question, ON);
    assert.equal(plan.issuable, false, `${name} ${change}`);
    return plan.reason.replace('data_display_', '');
  };
  const SET = '8_2A_irrational-region'; const LINE = '6_2C_compare-integers'; const ROOT = '8_2B_number-line-order'; const GRID = '6_4E_ratio-to-percent'; const TRI = '8_6C_context-tile-area'; const LEG = '8_6C_reverse-leg';
  assert.equal(await broken(SET, (d) => { d.rings.length = 1; }), 'sets');
  assert.equal(await broken(SET, (d) => { d.rings[0].region = 'A'; }), 'set_labels', 'the options may be lettered A to E');
  assert.equal(await broken(SET, (d) => { d.rings[0].region = d.rings[1].region; }), 'set_twice');
  assert.equal(await broken(SET, (d) => { d.rings[0].label = 'A name too long to fit'; }), 'set_labels');
  assert.equal(await broken(SET, (d) => { delete d.axisLabel; }), 'axis_label');
  assert.equal(await broken(LINE, (d) => { d.points[0].value = 11; }), 'value_off_the_axis');
  assert.equal(await broken(LINE, (d) => { d.points[0].value = 0.5; }), 'value_cannot_be_read');
  assert.equal(await broken(LINE, (d) => { d.points[0].value = d.points[1].value; }), 'points_touch');
  assert.equal(await broken(LINE, (d) => { d.points[0].label = 'P'; }), 'point_labels');
  assert.equal(await broken(LINE, (d) => { d.points = []; }), 'points');
  assert.equal(await broken(LINE, (d) => { d.min = -20; }), 'axis_too_crowded');
  assert.equal(await broken(LINE, (d) => { d.step = 3; }), 'axis_does_not_end_on_a_step');
  assert.equal(await broken(LINE, (d) => { d.step = 0; }), 'axis');
  assert.equal(await broken(ROOT, (d) => { d.points[0].label = 'A'; }), 'point_labels');
  assert.equal(await broken(ROOT, (d) => { d.endsOnly = true; }), 'points');
  assert.equal(await broken(GRID, (d) => { d.shaded = 101; }), 'shaded');
  assert.equal(await broken(GRID, (d) => { d.shaded = 2.5; }), 'shaded');
  assert.equal(await broken(GRID, (d) => { d.across = 11; }), 'grid');
  assert.equal(await broken('6_3C_zero-pairs', (d) => { d.negative = 11; }), 'chips');
  assert.equal(await broken('6_3C_zero-pairs', (d) => { d.positive = 0; d.negative = 0; }), 'chips');
  assert.equal(await broken(TRI, (d) => { d.squares.pop(); d.squares.pop(); }), 'squares');
  assert.equal(await broken(TRI, (d) => { d.squares[0].label = '?'; }), 'square_labels', 'an area or a mark, not both');
  assert.equal(await broken(TRI, (d) => { d.squares[0].place = d.squares[1].place; }), 'square_labels');
  assert.equal(await broken(TRI, (d) => { delete d.squares[0].area; d.squares[0].label = '?'; }), 'two_unknowns');
  assert.equal(await broken(TRI, (d) => { d.squares[0].area = d.squares[1].area; }), 'not_a_right_triangle');
  assert.equal(await broken('8_6C_missing-square-area', (d) => { d.squares[2] = { place: 'slanted', area: d.squares[0].area + d.squares[1].area + 1 }; }), 'not_a_right_triangle');
  assert.equal(await broken(LEG, (d) => { d.sides[0].place = 'slanted'; }), 'square_labels');
});

test('nothing but the picture reaches the browser with it', async () => {
  for (const name of ['8_2A_irrational-region', '8_6C_context-tile-area', '6_4F_ten-percent']) {
    const question = structuredClone(samplePathInstances(QUESTIONS.find((entry) => short(entry) === name), 1)[0].question);
    const clean = (await serve(question, ON)).served.stimulus.display;
    Object.assign(question.stimulus.display, { answer: 5, missing: 9, authorNote: 'it is Q' });
    for (const key of ['rings', 'squares', 'points']) question.stimulus.display[key]?.forEach((entry) => { entry.isAnswer = true; });
    assert.deepEqual((await serve(question, ON)).served.stimulus.display, clean, name);
  }
});

// --- what the picture shows, measured off the drawing --------------------------
const attributes = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
const tags = (html, name, having = '') => [...html.matchAll(new RegExp(`<${name} [^>]*>`, 'g'))].filter(([tag]) => tag.includes(having)).map(([tag]) => attributes(tag));
const texts = (html) => [...html.matchAll(/(<text [^>]*>)([^<]*)<\/text>/g)].map(([, tag, said]) => {
  const { x, y, 'font-size': size, 'text-anchor': anchor } = attributes(tag);
  const wide = said.length * size * 0.6;
  const left = anchor === 'start' ? Number(x) : x - wide / 2;
  return { said, x: Number(x), y: Number(y), left, right: left + wide, top: y - size * 0.8, bottom: Number(y) + size * 0.2 };
});
const inside = (box, { x, y }) => x > box.left && x < box.right && y > box.top && y < box.bottom;
const HOLD = {
  setDiagram: (html, display) => {
    const boxes = [...html.matchAll(/data-mm-set="([^"]+)"(.*?)<\/circle>/gs)].map(([, label, body]) => { const { x, y, width, height } = tags(body, 'rect')[0]; return { label, left: Number(x), top: Number(y), right: Number(x) + Number(width), bottom: Number(y) + Number(height) }; });
    const inmost = (place) => boxes.filter((box) => inside(box, place)).sort((a, b) => (a.right - a.left) * (a.bottom - a.top) - (b.right - b.left) * (b.bottom - b.top)).map((box) => box.label);
    const sets = [...display.rings, ...(display.beside || [])];
    assert.equal(boxes.length, sets.length);
    display.rings.slice(1).forEach((ring, index) => {
      const [inner, outer] = [display.rings[index], ring].map((set) => boxes.find((box) => box.label === set.label));
      assert.ok(inner.left > outer.left && inner.right < outer.right && inner.top > outer.top && inner.bottom < outer.bottom, `${inner.label} are all inside ${outer.label}`);
    });
    display.rings.forEach((ring, index) => {
      const letter = texts(html).find(({ said }) => said === ring.region);
      assert.deepEqual(inmost(letter), display.rings.slice(index).map((set) => set.label), 'the letter is in its set and every set around it, and no other');
      // The name may take two lines ("Rational", "numbers"); its first word is one of a kind.
      const [first] = ring.label.split(' ');
      const { left, y } = texts(html).find(({ said }) => said === ring.label || said === first);
      assert.equal(inmost({ x: left + 1, y })[0], ring.label, 'and so is the name');
    });
    (display.beside || []).forEach((set) => assert.deepEqual(inmost(texts(html).find(({ said }) => said === set.region)), [set.label]));
  },
  numberLine: (html, display) => {
    const printed = texts(html).filter(({ said }) => /^-?\d+$/.test(said));
    const [first, last] = [printed[0], printed.at(-1)];
    const read = (x) => Number(first.said) + ((x - first.x) * (last.said - first.said)) / (last.x - first.x);
    printed.forEach((mark) => assert.ok(Math.abs(read(mark.x) - mark.said) < 1e-6));
    if (display.endsOnly) assert.deepEqual(printed.map(({ said }) => Number(said)), [display.min, display.max]);
    const marks = tags(html, 'line').filter((line) => line.x1 === line.x2).map((line) => read(line.x1));
    assert.equal(marks.length, Math.round((display.max - display.min) / display.step) + 1);
    marks.forEach((mark, index) => assert.ok(Math.abs(mark - (display.min + index * display.step)) < 1e-6));
    const seen = tags(html, 'circle').map((dot) => ({ label: dot['data-mm-point'], value: read(dot.cx) }));
    assert.equal(seen.length, display.points.length);
    display.points.forEach((point, index) => { assert.ok(Math.abs(seen[index].value - point.value) < 1e-6); if (point.label) assert.ok(Math.abs(read(texts(html).find(({ said }) => said === point.label).x) - point.value) < 1e-6); });
  },
  shadedGrid: (html, display) => {
    const lines = tags(html, 'line');
    const down = [...new Set(lines.filter((line) => line.x1 === line.x2).map((line) => Number(line.x1)))].sort((a, b) => a - b);
    const across = [...new Set(lines.filter((line) => line.y1 === line.y2).map((line) => Number(line.y1)))].sort((a, b) => a - b);
    assert.deepEqual([down.length - 1, across.length - 1], [display.across, display.down]);
    for (const edges of [down, across]) edges.slice(2).forEach((edge, index) => assert.ok(Math.abs(edge - 2 * edges[index + 1] + edges[index]) < 1e-6, 'the parts are equal'));
    const cells = tags(html, 'rect').map(({ x, y, width, height }) => { const middle = [Number(x) + width / 2, Number(y) + height / 2]; const at = [down, across].map((edges, axis) => edges.findIndex((edge) => edge > middle[axis])); assert.ok(at.every((place) => place > 0), 'inside the grid'); return at.join(' '); });
    assert.equal(cells.length, display.shaded);
    assert.equal(new Set(cells).size, display.shaded, 'each in a part of its own');
  },
  chips: (html, display) => {
    const row = (sign) => [...html.matchAll(new RegExp(`<g data-mm-chip="\\${sign}">(.*?)</g>`, 'gs'))].map(([, body]) => ({ ...tags(body, 'circle')[0], arms: (tags(body, 'path')[0].d.match(/M/g) || []).length }));
    const [plus, minus] = [row('+'), row('-')];
    assert.deepEqual([plus.length, minus.length], [display.positive, display.negative]);
    assert.ok(plus.every((chip) => chip.arms === 2) && minus.every((chip) => chip.arms === 1), 'told by the sign, not by color');
    for (let index = 0; index < Math.min(plus.length, minus.length); index += 1) assert.equal(plus[index].cx, minus[index].cx, 'a pair is one above the other');
  },
  squaresOnTriangle: (html, display) => {
    const corners = (path) => [...path.d.matchAll(/[ML] ([\d.-]+) ([\d.-]+)/g)].map(([, x, y]) => ({ x: Number(x), y: Number(y) }));
    const squares = tags(html, 'path', 'data-mm-square').map((path) => ({ place: path['data-mm-square'], at: corners(path) }));
    assert.deepEqual(squares.map(({ place }) => place).sort(), [...TRIANGLE_PLACES].sort());
    const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const side = {};
    for (const { place, at } of squares) {
      const lengths = at.map((corner, index) => far(corner, at[(index + 1) % 4]));
      lengths.forEach((length) => assert.ok(Math.abs(length - lengths[0]) < 1e-6));
      assert.ok(Math.abs(far(at[0], at[2]) - lengths[0] * Math.SQRT2) < 1e-6, 'square corners');
      side[place] = lengths[0];
      const entry = display.squares.find((square) => square.place === place);
      if (!entry) continue;
      const middle = { x: (at[0].x + at[2].x) / 2, y: (at[0].y + at[2].y) / 2 };
      const label = texts(html).filter(({ said }) => said === String(entry.area ?? entry.label)).sort((a, b) => far(a, middle) - far(b, middle))[0];
      assert.ok(far({ x: label.x, y: (label.top + label.bottom) / 2 }, middle) < lengths[0] / 6, 'the area is in the middle of its square');
    }
    assert.ok(Math.abs(side.left ** 2 + side.bottom ** 2 - side.slanted ** 2) < 1e-6, 'a right triangle');
    assert.ok(texts(html).some(({ said }) => said === 'Not to scale'));
  },
};

test('the picture shows what was sent, at every width and text size, with its words inside and apart', async (t) => {
  const { createServer } = await import('vite');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const vite = await createServer({ configFile: false, root: new URL('.', root).pathname, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } });
  t.after(() => vite.close());
  const { default: DataDisplay } = await vite.ssrLoadModule('/src/components/student/DataDisplay.jsx');
  const { PICTURES } = await vite.ssrLoadModule('/src/components/student/MathPicture.jsx');
  const { PathQuestionStimulus } = await vite.ssrLoadModule('/src/components/student/PathQuestionStimulus.jsx');
  assert.deepEqual(Object.keys(PICTURES).sort(), [...PICTURE_KINDS].sort());
  const contrast = readFileSync(new URL('src/theme/forcedColors.css', root), 'utf8');
  for (const question of QUESTIONS) {
    for (const { question: drawn } of samplePathInstances(question, 8)) {
      const { stimulus } = (await serve(drawn, ON)).served;
      const { display } = stimulus;
      for (const width of [222, 292, 420, 620]) for (const unit of [1, 1.25, 1.5, 1.8]) {
        const { height, marks } = PICTURES[display.kind]({ display, room: { width, unit } });
        const html = renderToStaticMarkup(createElement('svg', {}, marks));
        assert.doesNotMatch(html, /NaN|undefined|Infinity/);
        HOLD[display.kind](html, display);
        const boxes = texts(html);
        boxes.forEach((box, index) => {
          assert.ok(box.left >= -1 && box.right <= width + 1 && box.top >= -1 && box.bottom <= height + 1, `${question.id} ${width} ${unit}: ${box.said} is inside the picture`);
          boxes.slice(index + 1).forEach((other) => assert.ok(box.right <= other.left || other.right <= box.left || box.bottom <= other.top || other.bottom <= box.top, `${question.id} ${width} ${unit}: ${box.said} and ${other.said}`));
        });
        for (const mark of html.match(/<(?:line|rect|circle|path)\b[^>]*>/g)) {
          const part = /data-mm-plane-part="([a-z-]+)"/.exec(mark)?.[1];
          assert.ok(part && contrast.includes(`[data-mm-plane-part="${part}"] {`), mark);
        }
      }
      const whole = renderToStaticMarkup(createElement(DataDisplay, { display }));
      assert.match(whole, /<svg [^>]*data-mm-drawing=""/);
      const { headers, rows } = dataDisplayTable(display);
      assert.ok(rows.every((row) => row.length === headers.length && row.every((cell) => whole.includes(`>${cell}</`))));
      assert.doesNotMatch(dataDisplayWords(display) + rows.flat().join(' '), /undefined|NaN/);
      assert.equal(renderToStaticMarkup(createElement(PathQuestionStimulus, { stimulus })), '', 'off: nothing');
    }
  }
});

test('data displays: no word is cut off, dropped or touching another, at every width and text size', async (t) => {
  const { createServer } = await import('vite');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const vite = await createServer({ configFile: false, root: new URL('.', root).pathname, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } });
  t.after(() => vite.close());
  const { PLOTS } = await vite.ssrLoadModule('/src/components/student/DataDisplay.jsx');
  const drawnBy = [...['6', '7'].flatMap((grade) => readDocuments(`drafts/data-displays/grade${grade}.json`)), ...readDrafts('drawn-pictures')].filter((entry) => PLOTS[entry.stimulus?.display?.kind]);
  const seen = new Set();
  for (const question of drawnBy) for (const { question: drawn } of samplePathInstances(question, 6)) {
    const { display } = (await serve(drawn, ON)).served.stimulus;
    seen.add(display.kind);
    for (const width of [222, 262, 292, 420, 620]) for (const unit of [1, 1.25, 1.5, 1.8]) {
      const { height, marks } = PLOTS[display.kind]({ display, room: { width, unit } });
      const boxes = texts(renderToStaticMarkup(createElement('svg', {}, marks)));
      const about = `${question.id} ${width} ${unit}`;
      boxes.forEach((box, index) => {
        assert.ok(box.left >= -1 && box.right <= width + 1 && box.top >= -1 && box.bottom <= height + 1, `${about}: "${box.said}" is inside the picture`);
        boxes.slice(index + 1).forEach((other) => assert.ok(box.right <= other.left || other.right <= box.left || box.bottom <= other.top || other.bottom <= box.top, `${about}: "${box.said}" and "${other.said}"`));
      });
      const all = boxes.map(({ said }) => said).join(' ');
      for (const words of [display.axisLabel, display.valueLabel, ...(display.groups || []).map(({ label }) => label)].filter(Boolean)) assert.ok(all.includes(words) || (display.groups?.length === 1 && words === display.groups[0].label), `${about}: all of "${words}"`);
      if (display.kind === 'histogram') display.bins.forEach(({ from, to }) => assert.ok(boxes.some(({ said }) => said === (from === to ? `${from}` : `${from}–${to}`)), about));
    }
  }
  assert.deepEqual([...seen].sort(), ['barGraph', 'boxPlot', 'circleGraph', 'dotPlot', 'histogram']);
});

test('the checks bite: a picture that shows something else is caught', () => {
  const svg = '<line x1="0" x2="0" y1="0" y2="9" /><line x1="10" x2="10" y1="0" y2="9" /><line x1="20" x2="20" y1="0" y2="9" /><line x1="0" x2="20" y1="0" y2="0" /><line x1="0" x2="20" y1="9" y2="9" /><rect x="1" y="1" width="8" height="7" />';
  const strip = { kind: 'shadedGrid', across: 2, down: 1, shaded: 1 };
  assert.equal(dataDisplayFault(strip), null);
  HOLD.shadedGrid(svg, strip);
  assert.throws(() => HOLD.shadedGrid(svg, { ...strip, shaded: 2 }));
  assert.throws(() => HOLD.shadedGrid(svg, { ...strip, across: 3 }));
  assert.throws(() => HOLD.shadedGrid(svg.replaceAll('x1="10" x2="10"', 'x1="13" x2="13"'), strip));
});
