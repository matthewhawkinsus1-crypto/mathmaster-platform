/*
 * WHERE A BOX'S OWN OPTIONS STAND ON THE SCREEN.
 *
 * A question may give each of its boxes its own list of options. The server
 * shuffles a question's shared options, but these were always shown as the
 * author wrote them, so the right one stood in the same place every time.
 *
 * This works out an order to SHOW them in. It never reorders the options
 * themselves: an option's runtime id is made from its place in the author's
 * list (lib/mathPath.js choiceRuntimeId), so moving it there would change the
 * ids and the key. The order is stored beside the box as `choiceOrder`, and
 * only the public copy is put in it. An item issued before this has none and
 * is shown as it always was; every item is graded as it always was.
 *
 * The order depends only on the question, the seed it was drawn from and the
 * list, so the same issued item always shows the same order, and boxes of one
 * question with the same list show it alike.
 *
 * Server only. The browser draws assignments with pathQuestionGeneration.mjs,
 * which is left as it is, so an assignment already begun keeps its order.
 */

import { createSeededRandom } from './pathQuestionGeneration.mjs';

/** The most options a box shows (lib/mathPath.js normalizeChoices). */
const MOST_OPTIONS = 12;

const labelOf = (choice) => String((choice && typeof choice === 'object'
  ? choice.label ?? choice.text ?? choice.value
  : choice) ?? '');

/** A label as the rules below read it: no capitals, no closing full stop. */
const plain = (choice) => labelOf(choice).trim().replace(/\s+/g, ' ').replace(/\.+$/, '').toLowerCase();

const VERDICTS = new Set(['yes', 'no', 'true', 'false']);
const RELATIONS = new Set(['<', '≤', '=', '≠', '≥', '>']);
const FREQUENCIES = ['never', 'sometimes', 'always'];
const COUNT_WORDS = { no: 0, zero: 0, none: 0, one: 1, two: 2, three: 3, four: 4, 'infinitely many': Infinity };
const CLOSING = /^(all|none|any|both|neither) of (the above|these|those|them)$|^(both|neither)( [a-z]+)?$/;

const climbs = (values) => values.every((value, index) => value !== null && (index === 0 || value > values[index - 1]));
const countOf = (label) => {
  if (/^\d$/.test(label)) return Number(label);
  const word = label.match(/^(?:exactly )?(infinitely many|[a-z]+)\b/)?.[1];
  return Object.hasOwn(COUNT_WORDS, word ?? '') ? COUNT_WORDS[word] : null;
};

/** Each rule reads the plain labels in the author's order; the first that holds names why the box stays. */
const FIXED_ORDERS = [
  ['yes or no', (labels) => labels.every((label) => VERDICTS.has(label))],
  ['a name and its opposite', ([name, opposite, ...more]) => !more.length && [`not ${name}`, `not a ${name}`, `not an ${name}`].includes(opposite)],
  ['relation symbols', (labels) => labels.every((label) => RELATIONS.has(label))],
  ['letters in order', (labels) => labels.every((label) => /^[a-z]$/.test(label)) && climbs(labels)],
  ['how often', (labels) => labels.length > 2 && [labels, [...labels].reverse()].some((list) => climbs(list.map((label) => (FREQUENCIES.includes(label) ? FREQUENCIES.indexOf(label) : null))))],
  ['a count', (labels) => labels.length > 2 && climbs(labels.map(countOf))],
  ['a closing option', (labels) => labels.some((label) => CLOSING.test(label))],
];

/** Why this list keeps the author's order, or null when it may be shuffled. */
export const fixedOrderReason = (choices) => {
  const labels = (Array.isArray(choices) ? choices : []).map(plain);
  if (labels.length < 2) return 'nothing to move';
  return FIXED_ORDERS.find(([, holds]) => holds(labels))?.[0] ?? null;
};

/** The places of the author's options in the order to show them: [2, 0, 1] shows the third first. */
const drawnOrder = (choices, seedKey) => {
  const order = choices.slice(0, MOST_OPTIONS).map((choice, index) => index);
  const random = createSeededRandom(`${seedKey}|${choices.map(labelOf).join('\u241f')}`);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order;
};

/** The drawn question with an order for each box that may have one. The question given is not changed. */
export const withBoxOptionOrder = (question, seedKey) => {
  if (!Array.isArray(question?.responseFields)) return question;
  let moved = false;
  const responseFields = question.responseFields.map((field) => {
    if (String(field?.inputProfile || '').toLowerCase() !== 'choice' || fixedOrderReason(field.choices)) return field;
    moved = true;
    return { ...field, choiceOrder: drawnOrder(field.choices, `${question.id || 'question'}|${seedKey}|box-options`) };
  });
  return moved ? { ...question, responseFields } : question;
};
