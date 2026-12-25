import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { samplePathInstances } from '../../functions/shared/pathQuestionGeneration.mjs';
import { auditPathQuestionQuality } from '../../functions/shared/pathQuestionQuality.mjs';
import { RECAP_INSTANCE_DRAWS, RECAP_MIN_DISTINCT_INSTANCES } from '../../functions/shared/pathRecapWithheld.mjs';
import { isMathSegment, splitMathSegments } from '../../src/components/common/mathSegments.js';

/*
 * Checks shared by the tests of questions that ask a student to read a picture
 * (drafts/drawn-pictures, drafts/pictures). Answers are worked out from what
 * the STUDENT is sent and handed to the real My Math Path server grader.
 */
const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const root = new URL('../../', import.meta.url);
export const readDocuments = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8')).documents;
export const readDrafts = (folder) => ['6', '7', '8'].flatMap((grade) => readDocuments(`drafts/${folder}/grade${grade}.json`));
export const short = (question) => question.id.replace('mm_gen_', '').replace(/^\d_/, '');
export const numbers = (text) => (text.match(/(?<![\w^])-?\d+/g) || []).map(Number);

export const serve = async (question, on) => {
  const plan = await mathPath.buildIssuePlan(question, on);
  assert.equal(plan.issuable, true, `${question.id}: ${plan.reason}`);
  return { served: mathPath.buildSanitizedQuestion(question, { questionInstanceId: 'qi-drawn', attemptsAllowed: 3, toolPayload: plan.toolPayload }), grading: plan.privateGrading };
};

/** Every option that is not the one saying `label` is wrong. */
export const pick = (question, label, id = 'answer') => {
  const found = question.choices.filter((entry) => entry.label === label);
  assert.equal(found.length, 1, `one option says: ${label}`);
  return { right: { [id]: found[0].id }, wrong: question.choices.filter((entry) => entry !== found[0]).map((entry) => ({ [id]: entry.id })) };
};
export const number = (value, ...traps) => ({ right: { answer: value }, wrong: [value + 1, value - 1, -value || 7, '', ...traps].map((answer) => ({ answer })) });

/** Holds `solve(served)` to the grader on every draw; returns the right answers seen. */
export const holdAnswers = async (question, solve, { on, draws = 24, leastWrong = 3 }) => {
  const seen = new Set();
  for (const { question: drawn, reason } of samplePathInstances(question, draws)) {
    assert.ok(drawn, reason);
    const { served, grading } = await serve(drawn, on);
    assert.doesNotMatch(JSON.stringify(served), /"(?:expected|accepted|solutionReview)"|\{\{/);
    const { right, wrong } = solve(served, drawn);
    const text = (answer) => JSON.stringify(Object.entries(answer).map(([id, value]) => [id, String(value)]));
    const others = [...new Set(wrong.map(text))].filter((answer) => answer !== text(right));
    assert.ok(others.length >= leastWrong, `${others.length} wrong answers`);
    const grade = async (answer) => (await mathPath.gradePathToolResponse(grading, { responses: Object.fromEntries(JSON.parse(answer)) })).isCorrect;
    assert.equal(await grade(text(right)), true, `${question.id} ${JSON.stringify(served.stimulus)} ${text(right)}`);
    for (const answer of others) assert.equal(await grade(answer), false, `${question.id} ${JSON.stringify(served.stimulus)} ${answer}`);
    // The server gives options new ids on every issue, so an option is told by its words.
    seen.add(Object.values(right).map((value) => served.choices?.find((entry) => entry.id === value)?.label ?? value).join(' | '));
  }
  return seen;
};

/** Each draft takes the place of one bank question: same id and family, next version. */
export const holdReplaces = (questions) => {
  const bank = new Map(['6', '7', '8'].flatMap((grade) => readDocuments(`seed/pathQuestionBank/grade${grade}_pathQuestionBank_seed.json`)).map((entry) => [entry.id, entry]));
  for (const question of questions) {
    const now = bank.get(question.id);
    assert.ok(now, question.id);
    assert.equal(question.familyVersion, now.familyVersion + 1, question.id);
    for (const key of ['familyId', 'courseId', 'dok', 'difficultyBand', 'activityRole', 'calculatorPolicy']) assert.deepEqual(question[key], now[key], `${question.id} ${key}`);
    assert.deepEqual(question.alignmentKeys, now.alignmentKeys, question.id);
    // A stem-and-leaf plot stands today as a plain table.
    const drawn = ['display', 'graph', 'picture', 'table'].filter((key) => now.stimulus?.[key]);
    assert.deepEqual(drawn, short(question) === '6_12B_median-from-ordered' ? ['table'] : [], `${question.id} has nothing drawn today`);
  }
};

const said = (text) => splitMathSegments(text).map((part) => (isMathSegment(part) ? ' M ' : part)).join('');
const count = (text) => said(text).split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
const sentences = (text) => said(text).split(/(?<=[.!?])\s+/).filter(Boolean);
/** Works out one side of an equation as printed: fractions, times, divided by, plus, minus. */
const worth = (side) => {
  const plain = side.replace(/\\frac\{\s*(-?\d+)\s*\}\{\s*(-?\d+)\s*\}/g, '($1/$2)').replace(/\\times/g, '*').replace(/\\div/g, '/').replace(/\^2/g, '**2').replace(/--(\d+)/g, '-(-$1)').replace(/\+-(\d+)/g, '+(-$1)').replace(/\s/g, '');
  return /\d/.test(plain) && /^[-+*/().\d]+$/.test(plain) ? Function(`return (${plain.replace(/^-(\d+)\*\*2/, '-($1**2)')})`)() : null;
};

export const holdWords = (question, { choicesOver = 0 } = {}) => {
  const allowed = question.choices ? ['course-choice-preference'] : [];
  assert.deepEqual(auditPathQuestionQuality(question).issues.map((issue) => issue.code).filter((code) => !allowed.includes(code)), [], question.id);
  const draws = samplePathInstances(question, RECAP_INSTANCE_DRAWS).map(({ question: drawn }) => drawn);
  assert.ok(new Set(draws.map((drawn) => JSON.stringify([drawn.prompt, drawn.stimulus]))).size >= RECAP_MIN_DISTINCT_INSTANCES, `${question.id} repeats`);
  let sums = 0;
  for (const drawn of draws) {
    assert.doesNotMatch(drawn.prompt, /same (diagram|graph|table|picture)|imagine|picture (a|an) /i, `${question.id} stands alone`);
    const texts = [drawn.prompt, ...(drawn.choices || []).map((entry) => entry.label), ...drawn.supportHints, ...drawn.attemptFeedback, drawn.solutionReview.headline, ...drawn.solutionReview.reasoning, drawn.solutionReview.answerSummary];
    for (const text of texts) {
      for (const sentence of sentences(text)) assert.ok(count(sentence) <= 15 + choicesOver, `${question.id}: ${sentence}`);
      assert.doesNotMatch(text, /[—–]|\{\{|undefined|NaN|\b(represent|determine|evaluate|display|distribution|respectively|corresponding)/i, question.id);
    }
    for (const text of [...drawn.supportHints, ...drawn.attemptFeedback]) assert.ok(count(text) <= 20 && sentences(text).length <= 2, `${question.id}: ${count(text)} words: ${text}`);
    for (const [, body] of drawn.solutionReview.reasoning.join(' ').matchAll(/\$([^$]+)\$/g)) {
      const sides = body.split('=').map(worth);
      if (sides.length < 2 || sides.includes(null)) continue;
      sums += 1;
      sides.forEach((side) => assert.ok(Math.abs(side - sides[0]) < 1e-9, `${question.id}: ${body}`));
    }
  }
  return sums;
};

/** The explanation a student reads ends in the answer that is keyed, on every draw and variant. */
export const holdExplained = (question) => {
  const plain = (text) => String(text).replace(/(\d),(?=\d{3})/g, '$1').toLowerCase();
  const says = (text, phrase) => new RegExp(`(?<![\\w])${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w])`).test(text);
  // "Yes, a line that goes up": what comes before the comma, when that alone tells the options apart.
  const names = (choices) => { const leads = choices.map((entry) => plain(entry.label).split(/[,.]/)[0]); return new Set(leads).size === leads.length ? leads : choices.map((entry) => plain(entry.label)); };
  for (const { question: drawn } of samplePathInstances(question, 60)) {
    const summary = plain(drawn.solutionReview.answerSummary);
    for (const field of drawn.responseFields) {
      const about = `${question.id}: "${drawn.solutionReview.answerSummary}" for ${field.expected}`;
      if (field.inputProfile !== 'choice') { assert.ok(numbers(summary).includes(Number(field.expected)) || summary.includes(String(field.expected)), about); continue; }
      const leads = names(drawn.choices);
      const right = leads[drawn.choices.findIndex((entry) => entry.id === field.expected)];
      assert.ok(says(summary, right) || summary.includes(right), about);
      leads.filter((lead) => lead !== right && !right.includes(lead)).forEach((lead) => assert.ok(!says(summary, lead), `${about}, not ${lead}`));
    }
  }
};
