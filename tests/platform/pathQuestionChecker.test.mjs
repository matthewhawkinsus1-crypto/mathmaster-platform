/*
 * A check over every version of every question a My Math Path student can be
 * given, for faults that only show once a question is drawn: an option the
 * grader marks right by mistake, a bracket lost in an edit, LaTeX left showing.
 *
 *  1. Every option of every choice box is marked by the server's own grader.
 *     Exactly one is right, it is the keyed one, and no two read the same.
 *  2. Brackets pair up, and the page's own reader finds no LaTeX outside the
 *     mathematics and no sentence inside it.
 *  3. The choices are shuffled, so no explanation calls one "the first" or
 *     "choice B" when the question asks "Which equation ...?".
 *  4. The graph questions that ask for an inverse are marked on the inverse a
 *     student types, worked out here from the graphed function, never from the key.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';
import { issueAsServed, toolWorkFor } from '../../scripts/lib/pathBankAnswerSweep.mjs';
import { isMathSegment, splitMathSegments } from '../../src/components/common/mathSegments.js';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const DIR = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
const BANKS = /_pathQuestionBank_seed\.json$/;
const DRAWS = 25;
const MARKED_DRAWS = 4;
const NOT_SHOWN = new Set(['id', 'familyId', 'courseId', 'alignmentKeys', 'assessedConstruct', 'generator', 'variants', 'authoring', 'coverageKey',
  'expected', 'accepted', 'acceptedAnswers', 'expectedEquation', 'requiredSymbols']);

const documents = fs.readdirSync(DIR).filter((file) => BANKS.test(file)).sort()
  .flatMap((file) => JSON.parse(fs.readFileSync(new URL(file, DIR), 'utf8')).documents);
/** Every version of one question: [where, the finished question, the draw's number]. */
const versionsOf = (document) => effectivePathVariants(document).flatMap(({ template }, variant) => (
  Array.from({ length: hasPathGenerator(template) ? DRAWS : 1 }, (unused, draw) => [
    `${document.id} v${variant}`,
    hasPathGenerator(template) ? generatePathInstanceWithRetries(template, `check|${document.id}|${variant}|${draw}`, 4).question : template,
    draw,
  ])));
const textsOf = (node) => {
  if (typeof node === 'string') return [node];
  if (!node || typeof node !== 'object') return [];
  return Object.entries(node).flatMap(([name, value]) => (NOT_SHOWN.has(name) ? [] : textsOf(value)));
};

/** Brackets that do not pair up. "[" may close with ")", as in an interval. */
const unpaired = (text) => {
  let round = 0;
  let curly = 0;
  for (const letter of text.replace(/\\left|\\right/g, '').replace(/\\[{}]/g, '')) {
    if (letter === '(' || letter === '[') round += 1;
    if (letter === ')' || letter === ']') round -= 1;
    if (letter === '{') curly += 1;
    if (letter === '}') curly -= 1;
    if (round < 0 || curly < 0) return true;
  }
  return round !== 0 || curly !== 0;
};
const badlyWritten = (text) => {
  if (unpaired(text)) return 'brackets';
  for (const segment of splitMathSegments(text)) {
    if (isMathSegment(segment)) {
      if (unpaired(segment)) return 'mathematics cut in two';
      const words = segment.replace(/\\(?:text|mathrm|operatorname|mbox|textbf)\s*\{[^{}]*\}/g, '');
      if (/(?:^|[^\\a-zA-Z])[a-z]{3,}\s+[a-z]{2,}/.test(words)) return 'a sentence inside the mathematics';
    } else if (/\\(?!\$)[a-zA-Z%]/.test(segment)) return 'LaTeX outside the mathematics';
  }
  return null;
};

test('the text check sees the faults it is for, and leaves good writing alone', () => {
  assert.equal(badlyWritten('$(-10x+ 8)- 4x+ 1)=kx+ 9$'), 'brackets');
  assert.equal(badlyWritten('$\\sqrt{96}=4\\sqrt{6}$ because 96=16\\cdot6.'), 'LaTeX outside the mathematics');
  assert.equal(badlyWritten('$52\\%'), 'LaTeX outside the mathematics');
  ['$[2, \\infty)$', 'The point (3, 5) costs $12 and $27.', '$\\frac{(x+1)}{2}$ is half.', '$\\{1, 2\\}$'].forEach((text) => assert.equal(badlyWritten(text), null, text));
});

test('no version of any question loses a bracket or shows its LaTeX', () => {
  const found = new Map();
  documents.forEach((document) => versionsOf(document).forEach(([where, question]) => textsOf(question).forEach((text) => {
    const fault = badlyWritten(text);
    if (fault) found.set(`${where}: ${fault}`, text.slice(0, 160));
  })));
  assert.deepEqual([...found].map(([where, text]) => `${where} | ${text}`), []);
});

test('every option of every choice box, marked by the grader: one is right, it is the keyed one, and no two read the same', async () => {
  const found = new Set();
  let marked = 0;
  for (const document of documents) {
    for (const [where, question, draw] of versionsOf(document)) {
      const boxes = (question.responseFields || []).filter((field) => field.inputProfile === 'choice');
      for (const field of boxes) {
        const labels = (field.choices || question.choices).map((choice) => String(choice.label).replace(/\s/g, ''));
        if (new Set(labels).size !== labels.length) found.add(`${where} ${field.id}: two options read the same: ${labels.join(' ; ')}`);
      }
      if (!boxes.length || draw >= MARKED_DRAWS) continue;
      // eslint-disable-next-line no-await-in-loop
      const { stored, served } = await issueAsServed(question);
      for (const field of boxes) {
        const servedField = served.responseFields.find((row) => row.id === field.id);
        const right = [];
        for (const choice of servedField.choices?.length ? servedField.choices : served.choices) {
          // eslint-disable-next-line no-await-in-loop
          const result = await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [field.id]: String(choice.id) } });
          const isRight = question.responseFields.length === 1 ? result.isCorrect : result.parts?.find((part) => part.id === field.id)?.isCorrect;
          marked += 1;
          if (isRight === true) right.push(String(choice.label));
        }
        const keyed = String((field.choices || question.choices).find((choice) => String(choice.id) === String(field.expected))?.label);
        if (right.length !== 1 || right[0] !== keyed) found.add(`${where} ${field.id}: marked right ${JSON.stringify(right)}, keyed ${keyed}`);
      }
    }
  }
  assert.deepEqual([...found], []);
  assert.ok(marked > 20000, `${marked} options marked`);
});

/** "Which list ...?" explained by "the first list", or an option named by its letter. */
const namesAnOptionByPlace = (question, text) => {
  const asked = [...String(question.prompt).matchAll(/\bwhich ([a-z]+)/gi)].map((match) => match[1].toLowerCase());
  const place = /\b(?:first|second|third|fourth|last) ([a-z]+)/gi;
  return [...text.matchAll(place)].some((match) => asked.includes(match[1].toLowerCase())) || /\b(?:choice|option) [A-D]\b/.test(text);
};
// These name a row, an interval, a time or a survey option in the question itself,
// which keeps its place.
const PLACE_IS_IN_THE_QUESTION = new Set([
  'mm_asvab_ar_6_5C_which_two_match',
  'mm_asvab_mk_8_2C_which_of_two_is_larger',
  'mm_sat_A_3B_psda_ch3_interval-departure-from-trend_v21',
  'mm_sat_A2_8C_ch2_exponential-capacity-decision_v21',
  'mm_tsia2_psr_prob_5_v21',
]);

test('no explanation names a shuffled option by its place', () => {
  assert.equal(namesAnOptionByPlace({ prompt: 'Which list shows a linear pattern?' }, 'The first list changes by 3 each step.'), true);
  assert.equal(namesAnOptionByPlace({ prompt: 'Which equation fits every row?' }, 'The first row gives 4.'), false);
  const found = new Set();
  documents.forEach((document) => effectivePathVariants(document).forEach(({ template }) => {
    if (!(template.responseFields || []).some((field) => field.inputProfile === 'choice')) return;
    textsOf([template.solutionReview, template.supportHints, template.attemptFeedback])
      .filter((text) => namesAnOptionByPlace(template, text)).forEach((text) => found.add(`${document.id} | ${text}`));
  }));
  assert.deepEqual([...found].filter((row) => !PLACE_IS_IN_THE_QUESTION.has(row.split(' | ')[0])), []);
});

const plus = (value) => (value === 0 ? '' : `${value < 0 ? '-' : '+'}${Math.abs(value)}`);
/** The inverse of the function a question graphs, typed the plain way, and three wrong ones. */
const typedInverse = ({ type, m, b, a = 1, h = 0, k = 0 }) => {
  const inverse = {
    linear: (slope, start) => `(x${plus(-start)})/${slope < 0 ? `(${slope})` : slope}`,
    quadratic: (x, y) => `sqrt(x${plus(-y)})${plus(x)}`,
    squareRoot: (x, y) => `(x${plus(-y)})^2${plus(x)}`,
    rational: (x, y) => `${a}/(x${plus(-y)})${plus(x)}`,
  }[type];
  const values = type === 'linear' ? [Number(m), Number(b)] : [Number(h), Number(k)];
  const change = type === 'linear' ? [[-values[0], values[1]], [values[0], values[1] + 1], [values[0], values[1] - 2]] : [[values[0] + 1, values[1]], [values[0], values[1] + 1], [values[0] - 1, values[1] - 1]];
  return { right: `f^-1(x)=${inverse(...values)}`, wrong: change.map((pair) => `f^-1(x)=${inverse(...pair)}`) };
};

test('every graph question that asks for an inverse takes the inverse a student types, and refuses others', async () => {
  const asked = new Set();
  for (const document of documents.filter((row) => /inverseReflection/.test(JSON.stringify(row)))) {
    for (const [where, question] of versionsOf(document)) {
      if (!question.inverseReflection?.requireInverseEquation) continue;
      asked.add(where);
      /* eslint-disable no-await-in-loop */
      const { stored, plan } = await issueAsServed(question);
      const work = toolWorkFor(plan.toolPayload.pathToolId, question).works[0].raw;
      const mark = async (typed) => (await mathPath.gradePathToolResponse(stored.privateGrading, { ...work, answers: { ...work.answers, 'inverse-equation': typed } })).isCorrect === true;
      const { right, wrong } = typedInverse(question.functionSpec);
      assert.equal(await mark(right), true, `${where}: ${right} | ${question.prompt}`);
      for (const typed of wrong) assert.equal(await mark(typed), false, `${where}: ${typed} | ${question.prompt}`);
      /* eslint-enable no-await-in-loop */
    }
  }
  assert.equal(asked.size, 7, [...asked].join(', '));
});
