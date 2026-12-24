// A box's own options are shown in an order drawn from the item's seed, and
// nothing about grading moves (functions/shared/boxOptionOrder.mjs).
//
// Before this, only a question's shared options were shuffled. All 984 boxes
// with options of their own, in the My Math Path banks and the secure tests,
// showed the right one in the same place on every issue, first in 551 of them.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { fixedOrderReason, withBoxOptionOrder } from '../../functions/shared/boxOptionOrder.mjs';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathVariants } from '../../functions/shared/pathQuestionGeneration.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');

const DRAWS = 40;
const SEEDS = new URL('../../functions/seeds/', import.meta.url);
const documents = ['pathQuestionBank', 'secureAssessments'].flatMap((folder) => (
  readdirSync(new URL(`${folder}/`, SEEDS)).filter((name) => name.endsWith('.json')).flatMap((name) => {
    const parsed = JSON.parse(readFileSync(new URL(`${folder}/${name}`, SEEDS), 'utf8'));
    return (Array.isArray(parsed) ? parsed : parsed.documents || []).filter((entry) => entry?.id);
  })
));

/** Every version of every question that has a box with its own options. */
const versions = documents.flatMap((document) => (
  (hasPathVariants(document) ? effectivePathVariants(document) : [{ template: document, variantIndex: null }])
    .filter(({ template }) => (template.responseFields || []).some((field) => field.choices?.length))
    .map(({ template, variantIndex }) => ({ name: `${document.id} version ${variantIndex}`, template }))
));
const ownBoxes = (question) => question.responseFields.filter((field) => field.choices?.length);
const shownBox = (question, id, extra = {}) => mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'q', ...extra })
  .responseFields.find((field) => field.id === id);
const labels = (choices) => choices.map((choice) => choice.label);
const issue = async (template, seed) => (await mathPath.instantiateQuestion(template, seed)).question;

const permutations = (places) => (places.length < 2 ? [places] : places.flatMap((place, index) => (
  permutations([...places.slice(0, index), ...places.slice(index + 1)]).map((rest) => [place, ...rest])
)));

test('the rule: which lists keep the order the author wrote', () => {
  const kept = {
    'yes or no': [['Yes', 'No'], ['No', 'Yes'], ['TRUE', 'False.']],
    'a name and its opposite': [['Function', 'Not a function'], ['Linear', 'Not linear'], ['Integer', 'Not an integer']],
    'relation symbols': [['<', '≤', '>', '≥']],
    'letters in order': [['x', 'y'], ['a', 'b', 'c']],
    'how often': [['Always', 'Sometimes', 'Never'], ['never', 'sometimes', 'always']],
    'a count': [['0', '1', '2'], ['No solution', 'Exactly one solution', 'Infinitely many solutions']],
    'a closing option': [['4', '5', 'None of these'], ['Only A', 'Only B', 'Both candidates'], ['4', '5', 'All of the above.'], ['a = 2', 'a = 3', 'Neither']],
  };
  for (const [reason, lists] of Object.entries(kept)) for (const list of lists) {
    assert.equal(fixedOrderReason(list.map((label) => ({ id: label, label }))), reason, list.join(' | '));
  }
  const moved = [
    ['Yes; both sides are equal.', 'No; the two sides differ.'], ['Increasing', 'Decreasing'], ['Down', 'Up'],
    ['Student A', 'Student B'], ['Linear', 'Quadratic', 'Exponential'], ['1', '2', '0'], ['No solutions', 'One solution'],
    ['Infinitely many solutions', 'No solutions', 'One solution'], ['y', 'x'], ['Undefined', '0'],
    ['All real numbers', '$t \\ge 0$'], ['Both methods are valid because each is an equivalent step.', 'Only distribution is allowed.'],
    ['Argument is positive', 'Argument is not positive'],
  ];
  for (const list of moved) assert.equal(fixedOrderReason(list.map((label) => ({ id: label, label }))), null, list.join(' | '));
});

test('every list in the banks and the tests that stays put is one of these', () => {
  const found = new Map();
  for (const { template } of versions) for (const box of ownBoxes(template)) {
    const reason = fixedOrderReason(box.choices);
    if (reason) found.set(labels(box.choices).join(' | '), reason);
  }
  // A new list here is a decision: read it, then add it with its reason.
  assert.deepEqual(Object.fromEntries([...found].sort()), {
    '0 | 1 | 2': 'a count',
    '< | ≤ | > | ≥': 'relation symbols',
    'Candidate A only | Candidate B only | Both candidates': 'a closing option',
    'FUNCTION | NOT A FUNCTION': 'a name and its opposite',
    'Function | Not a function': 'a name and its opposite',
    'No real ordered-pair solutions | Exactly one real ordered-pair solution | Exactly two real ordered-pair solutions': 'a count',
    'No | Yes': 'yes or no',
    'Yes | No': 'yes or no',
    'x | y': 'letters in order',
  });
});

test(`across ${DRAWS} issues the right option changes place, and an exempt box never moves`, async () => {
  let moving = 0; let still = 0; let first = 0; let shown = 0;
  for (const { name, template } of versions) {
    const issues = [];
    // eslint-disable-next-line no-await-in-loop
    for (let draw = 0; draw < DRAWS; draw += 1) issues.push(await issue(template, `issue-${draw}`));
    for (const box of ownBoxes(template)) {
      const places = new Set();
      const exempt = fixedOrderReason(box.choices);
      for (const question of issues) {
        const drawn = question.responseFields.find((field) => field.id === box.id);
        const order = labels(shownBox(question, box.id).choices);
        if (exempt) {
          assert.deepEqual(order, labels(drawn.choices), `${name}, ${box.id}: an exempt box moved`);
          continue;
        }
        const right = drawn.choices.find((choice) => String(choice.id) === String(drawn.expected));
        const place = order.indexOf(right.label);
        assert.ok(place >= 0, `${name}, ${box.id}: the right option is not shown`);
        places.add(place); shown += 1; first += place === 0 ? 1 : 0;
      }
      if (exempt) { still += 1; continue; }
      moving += 1;
      // By chance a box with two options would keep one place in 2^-39 of tries; these seeds are fixed.
      assert.equal(places.size, box.choices.length, `${name}, ${box.id}: the right option was only at ${[...places]}`);
    }
  }
  assert.ok(moving >= 250 && still >= 600, `boxes that move ${moving}, boxes that stay ${still}`);
  assert.ok(first / shown < 0.55, `the right option is first in ${Math.round((100 * first) / shown)}% of issues`);
});

test('in every order a box can be shown in, the right option is accepted and each other one refused', async () => {
  let checked = 0;
  for (const { name, template } of versions) {
    // eslint-disable-next-line no-await-in-loop
    const question = await issue(template, 'grade');
    // eslint-disable-next-line no-await-in-loop
    const plan = await mathPath.buildIssuePlan(question);
    if (plan.toolPayload) continue; // Drawn as a tool: its boxes are not shown.
    for (const box of ownBoxes(question)) {
      const right = box.choices.find((choice) => String(choice.id) === String(box.expected));
      if (!right) continue; // Keyed by its label (an exempt Yes / No box); not this rule's to judge.
      const orders = fixedOrderReason(box.choices) ? [undefined] : permutations(box.choices.map((choice, index) => index));
      for (const choiceOrder of orders) {
        const item = { ...question, responseFields: question.responseFields.map((field) => (field === box ? { ...field, choiceOrder } : field)) };
        // eslint-disable-next-line no-await-in-loop
        const { privateGrading } = await mathPath.buildIssuePlan(item);
        const { choices } = shownBox(item, box.id);
        assert.deepEqual(labels(choices), (choiceOrder || box.choices.map((choice, index) => index)).map((place) => box.choices[place].label));
        for (const choice of choices) {
          // eslint-disable-next-line no-await-in-loop
          const result = await mathPath.gradePathToolResponse(privateGrading, { responses: { [box.id]: choice.id } });
          assert.equal(result.fieldResults.find((field) => field.id === box.id).isCorrect, choice.label === right.label,
            `${name}, ${box.id}, order ${choiceOrder}: "${choice.label}"`);
        }
      }
      checked += 1;
    }
  }
  assert.ok(checked >= 880, `${checked} boxes checked`);
});

test('an order changes no option id and no part of the private grading', async () => {
  for (const { name, template } of versions) {
    // eslint-disable-next-line no-await-in-loop
    const issued = await issue(template, 'same-key');
    const before = { ...issued, responseFields: issued.responseFields.map(({ choiceOrder, ...field }) => field) };
    // eslint-disable-next-line no-await-in-loop
    const [now, then] = [await mathPath.buildIssuePlan(issued), await mathPath.buildIssuePlan(before)];
    assert.deepEqual(now, then, `${name}: the grading moved`);
    for (const box of ownBoxes(issued)) {
      const byId = (choices) => [...choices].sort((a, b) => (a.id < b.id ? -1 : 1));
      assert.deepEqual(byId(shownBox(issued, box.id).choices), byId(shownBox(before, box.id).choices), `${name}, ${box.id}: an option changed id`);
    }
  }
});

const TWO_BOXES = {
  id: 'two-boxes', prompt: 'Name the axes when $a = {{a}}$.', choices: ['p', 'q', 'r', 's'].map((label) => ({ id: label, label })),
  generator: { parameters: { a: { min: 2, max: 99 } } },
  responseFields: ['across', 'up'].map((id, index) => ({
    id, label: id, inputProfile: 'choice', expected: index ? 'water' : 'time',
    choices: [{ id: 'time', label: 'Time' }, { id: 'water', label: 'Water' }, { id: 'depth', label: 'Depth' }],
  })),
};

test('one issued item keeps its order, and boxes with the same list agree', async () => {
  const orders = new Set();
  for (let draw = 0; draw < 24; draw += 1) {
    // eslint-disable-next-line no-await-in-loop
    const [question, again] = [await issue(TWO_BOXES, `s-${draw}`), await issue(TWO_BOXES, `s-${draw}`)];
    assert.deepEqual(again, question, 'the same seed draws the same item');
    const [across, up] = ['across', 'up'].map((id) => labels(shownBox(question, id).choices));
    assert.deepEqual(up, across, 'two boxes with one list show it alike');
    orders.add(across.join());
  }
  assert.equal(orders.size, 6, 'every order of three options is met');
  // A question with no numbers to draw and no versions leaves instantiateQuestion by its other door.
  const { generator, ...asWritten } = TWO_BOXES;
  assert.ok((await issue(asWritten, 's-0')).responseFields.every((field) => field.choiceOrder?.length === 3), 'a question with nothing to draw is given an order too');
});

test('the numbers and the shared options are drawn as before, the bank record is not changed, and assignments get no order', async () => {
  const before = structuredClone(TWO_BOXES);
  const drawn = generatePathInstanceWithRetries(TWO_BOXES, 'same').question;
  const question = await issue(TWO_BOXES, 'same');
  assert.ok(question.responseFields.every((field) => Array.isArray(field.choiceOrder)));
  // The browser draws an assignment with this function: an order here would move one already begun.
  assert.ok(drawn.responseFields.every((field) => !('choiceOrder' in field)));
  assert.deepEqual({ ...question, responseFields: null }, { ...drawn, responseFields: null });
  const authored = { ...drawn, generator: undefined };
  const frozen = structuredClone(authored);
  const ordered = withBoxOptionOrder(authored, 'same');
  assert.notEqual(ordered, authored);
  assert.deepEqual(authored, frozen);
  assert.deepEqual(TWO_BOXES, before);
});

test('an item issued before this keeps the order it had; one issued after keeps its own when it is sent again', async () => {
  const authored = ['Time', 'Water', 'Depth'];
  let question; let shown;
  for (let draw = 0; draw < 50 && (!shown || labels(shown.choices).join() === authored.join()); draw += 1) {
    // eslint-disable-next-line no-await-in-loop
    question = await issue(TWO_BOXES, `again-${draw}`);
    shown = shownBox(question, 'across');
  }
  assert.notDeepEqual(labels(shown.choices), authored, 'no draw moved the options');
  const old = { ...question, responseFields: question.responseFields.map(({ choiceOrder, ...field }) => field) };
  assert.deepEqual(labels(shownBox(old, 'across').choices), authored, 'a secure item stored without an order');
  for (const item of [old, question]) {
    // My Math Path stores the public copy and makes it public again on every resume.
    const stored = mathPath.buildSanitizedQuestion(item, { questionInstanceId: 'q' });
    assert.doesNotMatch(JSON.stringify(stored), /choiceOrder/, 'the browser is not sent the order');
    assert.deepEqual(shownBox(stored, 'across', { issued: true }).choices, shownBox(item, 'across').choices);
  }
  for (const broken of [[0, 1], [0, 0, 1], [0, 1, 7], 'abc', null]) {
    const item = { ...question, responseFields: question.responseFields.map((field) => ({ ...field, choiceOrder: broken })) };
    assert.deepEqual(labels(shownBox(item, 'across').choices), authored, 'an order that does not fit shows the options as written');
  }
});
