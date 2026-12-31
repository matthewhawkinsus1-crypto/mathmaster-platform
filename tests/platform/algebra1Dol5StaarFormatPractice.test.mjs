/*
 * ALGEBRA I · DOL #5 STAAR FORMAT PRACTICE, REGULAR AND HONORS, AS A TEACHER
 * IMPORTS THEM.
 *
 * teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_STAAR_Format_Practice*.json
 * practise the nine DOL #5 TEKS in the four STAAR formats PR #709's Answer
 * Formats tool adds (multiselect, drop-downs in a sentence, tiles into boxes,
 * match table). Both files are written by
 * scripts/content/build-algebra1-dol5-staar-formats.mjs.
 *
 * What this holds:
 *   - each committed file (and the README) is exactly what the builder writes;
 *   - both pass the teacher import's Pre-Flight with no error and no warning;
 *   - every question uses one of the four formats, each format at least three
 *     times and on at least three TEKS, and all nine TEKS are covered;
 *   - one Practice section: immediate feedback, hints, 3 tries, personalized
 *     numbers; every question has three hints, a "Let's back up" step, a
 *     worked solution with a "Why not the others" step and a "Watch out" line;
 *   - for an Honors class, Review puts exactly three audited SAT items in
 *     (pinned here so a change is seen), and every format still appears at
 *     least three times;
 *   - EVERY KEY, for 24 generated versions of every question: the answer is
 *     worked out HERE from that version's numbers (never read from the key)
 *     and found among the choices BY ITS TEXT; the real server grader gives it
 *     full credit; each single mistake gets what the question's rule says (0,
 *     or the share of right parts) and the message that names it; an empty
 *     answer gets nothing; no two choices are equal, every distractor is
 *     checked wrong by the mathematics, numbers in drop-downs and tile banks
 *     are in order, and no placeholder or doubled sign reaches the student.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { createRequire } from 'node:module';
import { reviewImportForHonors } from '../../scripts/lib/honorsImportReview.mjs';
import { buildHonorsCcmrCandidate } from '../../src/platform/assignments/canonicalCcmrHydration.js';
import {
  FORMATS, HONORS_FILE, README_FILE, REGULAR_FILE, buildHonors, buildReadme, buildRegular, expectedFileText,
} from '../../scripts/content/build-algebra1-dol5-staar-formats.mjs';
import { resolveQuestionFamilyDefinition } from '../../functions/shared/questionFamilyInstance.mjs';
import { buildFamilyQuestion, buildParameterSpace, decodeParameterIndex, evaluateFamilyCandidate } from '../../functions/shared/questionFamilyEngine.mjs';
import { gradeServerResponse, gradeToolWork, serverResponseGradingSupport } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { deliveredQuestionForGrading } from '../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { plainMathText, readResponseFormatsQuestion, responseFormatsKeyWork } from '../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';
import { numericValueOf, orderResponseFormatChoices } from '../../functions/shared/toolMath/responseFormats/responseFormatsChoiceOrder.mjs';
import responseFormatsGrader from '../../functions/shared/serverGrading/tools/responseFormats.mjs';
import { missFeedback } from '../../src/platform/supports/feedback/attemptFeedbackPlan.js';
import { backUpStepFor, backUpStepWritten } from '../../src/platform/supports/feedback/backUpStep.js';

const auditedBank = createRequire(import.meta.url)('../../functions/lib/ccmrAssignmentBank.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const load = (file) => {
  const text = read(file);
  return { file, text, raw: JSON.parse(text), ...compileTeacherImport(text) };
};
const REGULAR = load(REGULAR_FILE);
const HONORS = load(HONORS_FILE);
const FILES = [['regular', REGULAR], ['Honors', HONORS]];
const DOL5_TEKS = ['A.2A', 'A.2C', 'A.2I', 'A.3A', 'A.3C', 'A.3F', 'A.3G', 'A.5A', 'A.5C'];
const MODES = { selectMultiple: 'multiselect', chooseFromDropdown: 'inlineChoice', placeTiles: 'tileBoxes', matchTableGrid: 'matchTable' };

/* ------------------------------------------------------------ the files */

test('each committed file and the README are exactly what the builder writes', () => {
  assert.equal(REGULAR.text, expectedFileText(buildRegular), `${REGULAR_FILE} is stale: run node scripts/content/build-algebra1-dol5-staar-formats.mjs`);
  assert.equal(HONORS.text, expectedFileText(buildHonors), `${HONORS_FILE} is stale: run the builder`);
  assert.equal(read(README_FILE), buildReadme(), `${README_FILE} is stale: run the builder`);
});

for (const [name, file] of FILES) {
  test(`${name}: Pre-Flight passes with no error and no warning`, () => {
    assert.equal(file.model.isValid, true, file.model.errors.join('\n'));
    assert.deepEqual(file.model.errors, []);
    assert.deepEqual(file.model.warnings || [], []);
    assert.deepEqual(file.semantic.errors, []);
  });

  test(`${name}: every question is one of the four STAAR formats, each at least three times, across the TEKS`, () => {
    const questions = file.questions;
    assert.equal(questions.length, name === 'regular' ? 14 : 18);
    const byFormat = {};
    questions.forEach((question) => {
      assert.equal(question.type, 'responseFormats', `${question.questionId} uses the Answer Formats tool`);
      const [action] = file.raw.sections[0].questions.find((raw) => raw.questionId === question.questionId).studentActions;
      assert.ok(FORMATS[action], `${question.questionId}: ${action} is one of #709's four formats`);
      assert.equal(question.mode, MODES[action], `${question.questionId} compiles to the ${MODES[action]} mode`);
      (byFormat[question.mode] ||= []).push(question);
    });
    Object.values(MODES).forEach((mode) => {
      const list = byFormat[mode] || [];
      assert.ok(list.length >= 3, `${mode} is used ${list.length} times`);
      assert.ok(new Set(list.map((question) => question.standard)).size >= 3, `${mode} is spread over at least three TEKS`);
    });
    assert.deepEqual([...new Set(questions.map((question) => question.standard))].sort(), DOL5_TEKS, 'all nine DOL #5 TEKS');
  });

  test(`${name}: one Practice section with immediate feedback, hints, 3 tries and personalized numbers`, () => {
    assert.equal(file.raw.sections.length, 1);
    const [section] = file.raw.sections;
    assert.equal(section.role, 'practice');
    assert.equal(section.feedbackMode, 'immediate');
    assert.equal(section.hintsAllowed, true);
    assert.equal(section.attemptsAllowed, 3);
    assert.equal(file.raw.variantPolicy.mode, 'personalized');
    file.raw.sections[0].questions.forEach((question) => {
      const id = question.questionId;
      assert.equal(question.questionFamily?.scope, 'assignment', `${id} is a Question Family`);
      assert.ok(Object.keys(question.generator?.parameters || {}).length, `${id} generates its own numbers`);
      assert.equal(question.hints.length, 3, `${id}: three hints`);
      assert.ok(backUpStepWritten(backUpStepFor(question)), `${id}: a "Let's back up" step`);
      const review = question.solutionReview;
      assert.ok(review.headline && review.answerSummary && review.commonError, `${id}: headline, answer and a "Watch out" line`);
      assert.ok(review.reasoning.length >= 3 && review.reasoning.length <= 8, `${id}: a worked solution`);
      assert.ok(review.reasoning.some((step) => /^Why not the others:|^Why not/.test(step)) || question.studentActions[0] === 'matchTableGrid',
        `${id}: the worked solution says why each distractor is wrong`);
      // A drop-down, tile or multiselect names the mistake on the miss itself;
      // a match table's row records only its column, so it names them in feedback.
      if (question.studentActions[0] === 'matchTableGrid') assert.ok(question.attemptFeedback?.length >= 1, `${id}: feedback names the mistakes`);
      else assert.ok(question.misconceptions?.length >= 3 && question.misconceptions.length <= 6, `${id}: one message per distractor (at most 6 are kept)`);
    });
  });
}

test('Honors class: Review puts exactly three audited SAT items in, and every format is still used at least three times', () => {
  const honors = reviewImportForHonors(HONORS.model);
  assert.equal(honors.ready, true, honors.blockers.join('\n'));
  // The platform's Honors rule (canonicalCcmrHydration.js) puts audited CCMR
  // Practice in place of about 15% of the questions. They are typed SAT
  // items, not Answer Formats. Pinned so a change to which ones is seen: the
  // README and the PR ask the owner whether this is wanted.
  const base = HONORS.model.assignmentV5;
  const candidate = buildHonorsCcmrCandidate({
    baseAssignmentV5: base,
    hydration: JSON.parse(JSON.stringify(auditedBank.replaceDirectCcmrQuestionsWithAuditedBank(JSON.parse(JSON.stringify(base)), {
      ensurePracticeTarget: true, includeCandidates: true, excludeDocumentIds: [],
    }))),
    honorsEnrichmentQuestion: null,
  });
  const authoredIds = new Set(HONORS.questions.map((question) => question.questionId));
  const kept = candidate.questions.filter((question) => authoredIds.has(question.questionId));
  const replaced = [...authoredIds].filter((id) => !kept.some((question) => question.questionId === id));
  assert.deepEqual(replaced, ['dol5-staar-q10', 'dol5-staar-q11', 'dol5-staar-q14']);
  assert.equal(candidate.questions.length, 18);
  const counts = {};
  kept.forEach((question) => { counts[question.mode] = (counts[question.mode] || 0) + 1; });
  Object.values(MODES).forEach((mode) => assert.ok(counts[mode] >= 3, `${mode}: ${counts[mode]} in an Honors class`));
});

test('Answer Formats shows a miss its own message (the misconceptions this assignment names)', () => {
  // The tool's attempt outcome is where QuestionEngine puts the miss's own
  // message (missFeedback). With showDetail={false} every message named
  // here was computed and never shown (found in this run's screenshots).
  const source = read('src/tools/responseFormats/ResponseFormats.jsx');
  const outcome = /<AttemptOutcome\b[^>]*\/>/.exec(source.slice(source.indexOf('function CheckRow')))?.[0] || '';
  assert.ok(outcome, 'the check row renders the attempt outcome');
  assert.doesNotMatch(outcome, /showDetail=\{false\}/, 'the miss detail is not switched off');
});

test('reordering keeps every key on its option: a key names a label, never a position (review on #709 / #712)', () => {
  // A Question Family fills numbers into the options and the key, so labels
  // are often numerals that are also somebody's position ("1", "2", "3").
  // #709 reads a key as an authored id or a label, never a position; the
  // reorder must move entries as written and never give them ids, or a key
  // like "3" names both an id and another option's label and Pre-Flight
  // refuses the question (ungraded). A reversing shuffle moves every entry.
  const reverse = (items) => [...items].reverse();
  const QUESTIONS = [
    { type: 'responseFormats', mode: 'inlineChoice', sentence: 'x = [[s]]', dropdowns: [{ id: 's', options: ['2', '3', '1'], correctOption: '3' }] },
    { type: 'responseFormats', mode: 'inlineChoice', sentence: 'x = [[s]]', dropdowns: [{ id: 's', options: ['14', '10', '24', '12'], correctOption: '14' }] },
    { type: 'responseFormats', mode: 'multiselect', options: ['5', '1', '2', '7'], correctChoices: ['1', '2'], selectCount: 2 },
    { type: 'responseFormats', mode: 'multiselect', options: ['a', 'b', { label: 'c' }, 'd'], correctChoices: ['a', 'c'], selectCount: 2 },
    { type: 'responseFormats', mode: 'tileBoxes', tiles: ['3', '1', '2', { label: 'w' }], reuseTiles: false, lines: ['[[a]] [[b]]'], boxes: [{ id: 'a', correctTile: '1' }, { id: 'b', correctTile: 'w' }] },
    { type: 'responseFormats', mode: 'matchTable', columns: ['Yes', 'No'], rows: [{ label: 'p', correctColumn: 'Yes' }, { label: 'q', correctColumn: 'No' }] },
  ];
  const label = (list, id) => list.find((entry) => entry.id === id)?.label;
  const byLabel = (list, text) => list.find((entry) => entry.label === text)?.id;
  const keyLabels = (model) => {
    if (model.mode === 'multiselect') return model.correct.map((id) => label(model.options, id)).sort();
    if (model.mode === 'inlineChoice') return model.dropdowns.map((dropdown) => label(dropdown.options, dropdown.correct));
    if (model.mode === 'tileBoxes') return model.boxes.map((box) => box.correct.map((id) => label(model.tiles, id)));
    return model.rows.map((row) => [row.label, label(model.columns, row.correct)]).sort();
  };
  QUESTIONS.forEach((question) => {
    const name = `${question.mode} ${JSON.stringify(question.options || question.dropdowns?.[0].options || question.tiles || question.rows.map((row) => row.label))}`;
    const ordered = orderResponseFormatChoices(question, reverse);
    const before = readResponseFormatsQuestion(question);
    const after = readResponseFormatsQuestion(ordered);
    assert.deepEqual(before.errors, [], `${name}: valid as written`);
    assert.deepEqual(after.errors, [], `${name}: still valid after reordering`);
    assert.deepEqual(keyLabels(after), keyLabels(before), `${name}: the key names the same labels`);
    // The key earns full credit, and every answer, named by label, grades the same before and after.
    assert.equal(responseFormatsGrader.grade(ordered, responseFormatsKeyWork(after)).isCorrect, true, `${name}: the key is correct`);
    if (question.mode === 'multiselect') {
      for (const p of before.options) for (const q of before.options) {
        if (p.label >= q.label) continue;
        const was = responseFormatsGrader.grade(question, { selected: [p.id, q.id] }).isCorrect;
        const now = responseFormatsGrader.grade(ordered, { selected: [byLabel(after.options, p.label), byLabel(after.options, q.label)] }).isCorrect;
        assert.equal(now, was, `${name}: ${p.label}+${q.label}`);
      }
    } else if (question.mode === 'inlineChoice') {
      before.dropdowns[0].options.forEach((option) => {
        const was = responseFormatsGrader.grade(question, { choices: [['s', option.id]] }).isCorrect;
        const now = responseFormatsGrader.grade(ordered, { choices: [['s', byLabel(after.dropdowns[0].options, option.label)]] }).isCorrect;
        assert.equal(now, was, `${name}: ${option.label}`);
      });
    }
  });
});

/* --------------------------------------------------- versions and grading */

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
// 60 in CI (review round 2 asked for at least 60 per question).
// DOL5_STAAR_VERSIONS=1000 sweeps more of each question's numbers (up to its
// whole space) by hand.
const VERSIONS_PER_QUESTION = Number(process.env.DOL5_STAAR_VERSIONS) || 60;
const versionsOf = (question) => {
  const definition = resolveQuestionFamilyDefinition(question, { slotKey: `test|${question.questionId}` });
  assert.ok(!definition.error, `${question.questionId}: ${definition.error}`);
  const space = buildParameterSpace(definition.family, definition.constraintValues);
  let step = Math.max(1, Math.round(space.size * 0.6180339887));
  while (gcd(step, space.size) !== 1) step += 1;
  const versions = [];
  for (let k = 0; k < space.size && versions.length < VERSIONS_PER_QUESTION; k += 1) {
    const candidate = evaluateFamilyCandidate(definition.family, definition.constraintValues, decodeParameterIndex(space, (k * step) % space.size));
    if (!candidate.valid) continue;
    versions.push({
      values: candidate.instance.values,
      question: buildFamilyQuestion({ family: definition.family, instance: candidate.instance, constraintValues: definition.constraintValues, authored: question, tool: definition.tool }),
    });
  }
  // Every valid version when the space is smaller than the sweep asked for.
  assert.ok(versions.length >= Math.min(VERSIONS_PER_QUESTION, 60), `${question.questionId}: ${versions.length} versions`);
  return versions;
};

/** Through the device grader and then the server, as a submission travels. */
const verdict = (question, work) => {
  const device = gradeToolWork({ toolId: 'responseFormats', question, work });
  const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(device.toolResponse)) });
  assert.equal(server.isCorrect, device.isCorrect, `${question.questionId}: the server and the device agree`);
  assert.equal(server.score, device.score, `${question.questionId}: the server and the device give the same credit`);
  return server;
};

const squash = (value) => plainMathText(value).replace(/\s+/g, '').replace(/[−–]/g, '-');
const idByText = (list, label, where) => {
  const found = list.filter((entry) => squash(entry.label) === squash(label));
  assert.equal(found.length, 1, `${where}: exactly one choice reads "${label}" (have ${list.map((entry) => entry.label).join(' · ')})`);
  return found[0].id;
};

/*
 * An answer written as the student reads it — labels, not ids — turned into
 * the work the tool sends.
 *   multiselect  ['label', 'label']
 *   inlineChoice { dropdownId: 'label' }
 *   tileBoxes    { boxId: 'label' }
 *   matchTable   { 'row label': 'column label' }
 */
const workFor = (model, answer, where) => {
  switch (model.mode) {
    case 'multiselect': return { selected: answer.map((label) => idByText(model.options, label, where)) };
    case 'inlineChoice': return { choices: Object.entries(answer).map(([id, label]) => [id, idByText(model.dropdowns.find((dropdown) => dropdown.id === id).options, label, `${where} ${id}`)]) };
    case 'tileBoxes': return { placements: Object.entries(answer).map(([id, label]) => [id, idByText(model.tiles, label, `${where} ${id}`)]) };
    default: return { rows: Object.entries(answer).map(([row, column]) => [idByText(model.rows, row, where), idByText(model.columns, column, where)]) };
  }
};
const EMPTY = { multiselect: { selected: [] }, inlineChoice: { choices: [] }, tileBoxes: { placements: [] }, matchTable: { rows: [] } };

const pair = (x, y) => `(${x}, ${y})`;
const frac = (top, bottom) => `${top}/${bottom}`;
const signed = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const coef = (n) => (n === 1 ? '' : n === -1 ? '-' : String(n));
// A linear expression in x from its two coefficients, as the labels write it.
const evaluateIn = (expression, scope) => {
  // Implicit products in the labels: 4x, 3(x - 2), )( .
  const js = expression.replace(/[−–]/g, '-').replace(/(\d)\s*([a-z(])/g, '$1*$2').replace(/\)\s*\(/g, ')*(').replace(/\)\s*([a-z])/g, ')*$1');
  return Function(...Object.keys(scope), `return (${js});`)(...Object.values(scope));
};
/** Is the equation "lhs = rhs" (plain text) true at this point? */
const holds = (equation, scope) => {
  const [left, right] = squash(equation).replace(/^f\(x\)=/, 'y=').split('=');
  return Math.abs(evaluateIn(left, scope) - evaluateIn(right, scope)) < 1e-9;
};

/*
 * Each question, worked out from one version's numbers. Returns the key, the
 * single mistakes (each with the message that must name it), and the truth of
 * every choice, decided by the mathematics.
 */
const CHECKS = {
  // A.2A · the tank's range.
  'dol5-staar-q01': (v) => {
    // Losing 1 gallon every k minutes for T minutes leaves R gallons.
    assert.equal(v.W - v.T / v.k, v.R, 'the leak ends at the gallons left');
    const key = { lo: String(v.R), op1: '≤', op2: '≤', hi: String(v.W) };
    return {
      key,
      slips: [
        { name: 'the time as the greatest value', answer: { ...key, hi: String(v.T) }, message: /minutes/ },
        { name: 'the rate as the greatest value', answer: { ...key, hi: String(v.k) }, message: /a rate/ },
        { name: 'the range starting at 0', answer: { ...key, lo: '0' }, message: /never holds less than/ },
        { name: 'endpoints left out', answer: { ...key, op1: '<', op2: '<' }, message: /≤ at both ends/ },
      ],
    };
  },
  'dol5-staar-q01-honors': (v) => {
    assert.equal(v.e, v.s + v.T, 'the valve closes T minutes after it opens');
    assert.equal(v.W - v.T / v.k, v.R, 'the leak ends at the gallons left');
    const key = { d1: String(v.s), d2: '≤', d3: '≤', d4: String(v.e), r1: String(v.R), r2: '≤', r3: '≤', r4: String(v.W) };
    return {
      key,
      slips: [
        { name: 'the domain starting at 0', answer: { ...key, d1: '0' }, message: /not a value in this situation/ },
        { name: 'how long, not when', answer: { ...key, d4: String(v.T) }, message: /how long the valve is open/ },
        { name: 'gallons in the domain', answer: { ...key, d4: String(v.W) }, message: /a y-value/ },
        { name: 'minutes in the range', answer: { ...key, r4: String(v.e) }, message: /an x-value/ },
        { name: 'the rate as an endpoint', answer: { ...key, d4: String(v.k) }, message: /a rate/ },
        { name: 'open endpoints', answer: { ...key, d2: '<', d3: '<' }, message: /Every endpoint/ },
      ],
    };
  },
  // A.2C · two equations of the line through the four values.
  'dol5-staar-q02': (v, question) => {
    const m = v.m;
    const b = v.b;
    const f = (x) => m * x + b;
    // The prompt's four values lie on one line.
    [-2, 1, 3, 4].forEach((x) => assert.match(question.prompt, new RegExp(`f\\(${x}\\) = ${f(x)}\\$`)));
    const options = readResponseFormatsQuestion(question).options.map((option) => option.label);
    const truth = options.map((label) => [0, 1, 2, 5].every((x) => holds(plainMathText(label), { x, y: f(x) })));
    const slope = `f(x) = ${coef(m)}x ${signed(b)}`;
    const pointSlope = `f(x) = ${coef(m)}(x - 3) ${signed(f(3))}`;
    return {
      key: [slope, pointSlope],
      truth: Object.fromEntries(options.map((label, index) => [label, truth[index]])),
      slips: [
        { name: 'slope and intercept switched', answer: [slope, `f(x) = ${coef(b)}x ${signed(m)}`], message: /switches the slope/ },
        { name: 'the slope’s sign', answer: [`f(x) = ${coef(-m)}x ${signed(b)}`, pointSlope], message: /wrong sign/ },
        { name: 'x + 3 in point-slope form', answer: [slope, `f(x) = ${coef(m)}(x + 3) ${signed(f(3))}`], message: /x \+ 3/ },
      ],
    };
  },
  // A.2I · the ticket system.
  'dol5-staar-q03': (v) => {
    const N = v.A + v.S;
    const T = v.a * v.A + v.s * v.S;
    const key = { tickets: String(N), ap: String(v.a), sp: String(v.s), total: String(T) };
    return {
      key,
      slips: [
        { name: 'the popcorn as the tickets sold', answer: { ...key, tickets: String(v.C) }, message: /popcorn/ },
        { name: 'the prices switched', answer: { ...key, ap: String(v.s), sp: String(v.a) }, message: /Friday price/ },
        { name: 'the totals switched', answer: { ...key, tickets: String(T), total: String(N) }, message: /counts tickets/ },
        { name: 'the goal as the money taken in', answer: { ...key, total: String(v.G) }, message: /goal/ },
      ],
    };
  },
  // A.3A · slope of Ax + By = C.
  'dol5-staar-q04': (v, question) => {
    // The key from two points on the line, not from the formula.
    const y = (x) => (v.C - v.A * x) / v.B;
    const slope = (y(v.B) - y(0)) / v.B;
    numericSlopeOnly(question, 'slope', slope);
    const key = { slope: `-${frac(v.A, v.B)}`, direction: slope < 0 ? 'falls' : 'rises' };
    return {
      key,
      slips: [
        { name: 'the sign', answer: { ...key, slope: frac(v.A, v.B) }, message: /wrong sign/ },
        { name: 'upside down', answer: { ...key, slope: `-${frac(v.B, v.A)}` }, message: /upside down/ },
        { name: 'the y-intercept', answer: { ...key, slope: frac(v.C, v.B) }, message: /y-intercept/ },
        { name: 'rises', answer: { ...key, direction: 'rises' }, message: /falls/ },
      ],
    };
  },
  'dol5-staar-q04-honors': (v, question) => {
    const y = (x) => (v.A * x - v.C) / v.B;
    const slope = (y(v.B) - y(0)) / v.B;
    numericSlopeOnly(question, 'slope', slope);
    const key = { slope: frac(v.A, v.B), direction: slope > 0 ? 'rises' : 'falls' };
    return {
      key,
      slips: [
        { name: 'the sign', answer: { ...key, slope: `-${frac(v.A, v.B)}` }, message: /wrong sign/ },
        { name: 'upside down', answer: { ...key, slope: frac(v.B, v.A) }, message: /upside down/ },
        { name: 'the y-intercept', answer: { ...key, slope: `-${frac(v.C, v.B)}` }, message: /y-intercept/ },
        { name: 'falls', answer: { ...key, direction: 'falls' }, message: /rises/ },
      ],
    };
  },
  // A.3C · true or false about f(x) = mx + b.
  'dol5-staar-q05': (v, question) => {
    const b = -v.m * v.z;
    const f = (x) => v.m * x + b;
    assert.ok(question.prompt.includes(`f(x) = ${coef(v.m)}x ${signed(b)}`));
    const model = readResponseFormatsQuestion(question);
    // Each row decided from f.
    const verdictOf = (label) => {
      const text = plainMathText(label);
      let match = /zero of f is (-?\d+)/.exec(text);
      if (match) return f(Number(match[1])) === 0;
      match = /y-intercept of the graph is \((-?\d+), (-?\d+)\)/.exec(text);
      if (match) return Number(match[1]) === 0 && f(0) === Number(match[2]);
      match = /x-intercept of the graph is \((-?\d+), (-?\d+)\)/.exec(text);
      if (match) return Number(match[2]) === 0 && f(Number(match[1])) === 0;
      match = /slope of the graph is (-?\d+)/.exec(text);
      if (match) return f(1) - f(0) === Number(match[1]);
      throw new Error(`unread row ${text}`);
    };
    const key = Object.fromEntries(model.rows.map((row) => [row.label, verdictOf(row.label) ? 'True' : 'False']));
    assert.equal(Object.values(key).filter((column) => column === 'True').length, 2, 'two true rows');
    const flip = (rowLabel) => ({ ...key, [rowLabel]: key[rowLabel] === 'True' ? 'False' : 'True' });
    return {
      key,
      perPartRows: model.rows.length,
      slips: model.rows.map((row) => ({ name: `row ${plainMathText(row.label)}`, answer: flip(row.label), message: null })),
    };
  },
  // A.3C · the intercepts of Ax + By = C.
  'dol5-staar-q06': (v, question) => {
    const g = gcd(v.p, v.q);
    const [A, B, C] = [v.q / g, v.p / g, v.p * v.q / g];
    const onLine = (x, y) => A * x + B * y === C;
    const truthOf = (label) => {
      const text = plainMathText(label);
      const match = /The (x|y)-intercept is \((-?\d+), (-?\d+)\)/.exec(text);
      const [x, y] = [Number(match[2]), Number(match[3])];
      return onLine(x, y) && (match[1] === 'x' ? y === 0 : x === 0);
    };
    const labels = readResponseFormatsQuestion(question).options.map((option) => option.label);
    const xInt = `The x-intercept is ${pair(C / A, 0)}.`;
    const yInt = `The y-intercept is ${pair(0, C / B)}.`;
    return {
      key: [xInt, yInt],
      truth: Object.fromEntries(labels.map((label) => [label, truthOf(label)])),
      slips: [
        { name: 'the x-intercept as (0, p)', answer: [`The x-intercept is ${pair(0, C / A)}.`, yInt], message: /\(0, -?\d+\)\. A point on the x-axis/ },
        { name: 'not dividing by B', answer: [xInt, `The y-intercept is ${pair(0, C)}.`], message: /Divide by/ },
        { name: 'the intercepts mixed up', answer: [`The x-intercept is ${pair(C / B, 0)}.`, yInt], message: /mixes up the intercepts/ },
      ],
    };
  },
  // A.5A · a(x + p) = c(x − q).
  'dol5-staar-q07': (v, question) => {
    const c = v.a - v.d;
    assert.ok(c >= 2, 'c is a coefficient of 2 or more');
    const solves = (x) => v.a * (x + v.p) === c * (x + v.q);
    const options = dropdownNumbers(question, 'solution');
    const roots = options.filter(solves);
    assert.equal(roots.length, 1, 'exactly one option solves the equation');
    const key = { solution: String(roots[0]) };
    // (a − c)x = cq − ap; a − c is 1 or −1.
    return {
      key,
      slips: [
        { name: 'multiplying only x', answer: { solution: String((v.q - v.p) / (v.a - c)) }, message: /only the x/ },
        { name: 'adding ap instead of subtracting it', answer: { solution: String((c * v.q + v.a * v.p) / (v.a - c)) }, message: /subtract/ },
        { name: 'the opposite sign', answer: { solution: String(-roots[0]) }, message: /opposite/ },
      ],
    };
  },
  'dol5-staar-q07-honors': (v, question) => {
    const a = v.c + v.g;
    const solves = (x) => a * (x - v.p) === v.c * (x + v.q);
    const options = dropdownNumbers(question, 'solution');
    const roots = options.filter(solves);
    assert.equal(roots.length, 1, 'exactly one option solves the equation');
    options.forEach((x) => assert.ok(Number.isInteger(x), 'whole-number options'));
    return {
      key: { solution: String(roots[0]) },
      slips: [
        { name: 'multiplying only x', answer: { solution: String((v.p + v.q) / v.g) }, message: /only the x/ },
        { name: 'a sign moving a term', answer: { solution: String(-roots[0]) }, message: /opposite/ },
        { name: 'a times −p', answer: { solution: String((v.c * v.q - a * v.p) / v.g) }, message: /Multiplying/ },
      ],
    };
  },
  // A.5A · the rectangle's perimeter.
  'dol5-staar-q08': (v, question) => {
    const match = /one side is \$x\$ feet long, and the other is \$(\d+)\(x - (\d+)\)\$ feet long\. The fence around the dog run is (\d+) feet long/.exec(question.prompt);
    const [n, d, S] = match.slice(1).map(Number);
    // 2x + 2n(x − d) = S  →  (2 + 2n)x = S + 2nd.
    const x = (S + 2 * n * d) / (2 + 2 * n);
    const length = n * (x - d);
    assert.ok(Number.isInteger(x) && x > 0 && length > 0, 'a whole-number side x and a positive other side');
    assert.equal(2 * x + 2 * length, S, 'the four sides make the fence');
    const key = { width: String(x), length: String(length) };
    return {
      key,
      slips: [
        { name: 'forgetting the n', answer: { ...key, length: String(x - d) }, message: /so multiply by/ },
        { name: 'n times only x, for the length', answer: { ...key, length: String(n * x - d) }, message: /both terms/ },
        { name: 'half the fence as a side', answer: { ...key, width: String(x + length) }, message: /half of the fence/ },
        { name: 'the whole fence as a side', answer: { ...key, length: String(S) }, message: /the whole fence/ },
      ],
    };
  },
  // A.5C · which pairs are solutions of the system.
  'dol5-staar-q09': (v, question) => {
    const b1 = v.y0 - v.m1 * v.x0;
    const C = v.A * v.x0 + v.B * v.y0;
    const line1 = (x, y) => y === v.m1 * x + b1;
    const line2 = (x, y) => v.A * x + v.B * y === C;
    assert.ok(question.prompt.includes(`y = ${coef(v.m1)}x ${signed(b1)}`) && question.prompt.includes(`${coef(v.A)}x ${signed(v.B)}y = ${C}`));
    const model = readResponseFormatsQuestion(question);
    const key = {};
    model.rows.forEach((row) => {
      const [x, y] = plainMathText(row.label).replace(/[()]/g, '').split(',').map(Number);
      key[row.label] = line1(x, y) && line2(x, y) ? 'In the solution set' : 'Not in the solution set';
      // Each wrong pair is on at most one line (that is the mistake it stands for).
      if (key[row.label] !== 'In the solution set') assert.ok(!(line1(x, y) && line2(x, y)));
    });
    assert.equal(Object.values(key).filter((column) => column === 'In the solution set').length, 1, 'exactly one solution');
    const flip = (label) => ({ ...key, [label]: key[label] === 'In the solution set' ? 'Not in the solution set' : 'In the solution set' });
    return { key, slips: model.rows.map((row) => ({ name: `row ${plainMathText(row.label)}`, answer: flip(row.label), message: null })) };
  },
  // A.5C · the bakery.
  'dol5-staar-q10': (v, question) => {
    const match = /sold (\d+) pies and cakes in all, for a total of \$\\\$(\d+)\$\. Each pie costs \$\\\$(\d+)\$ and each cake costs \$\\\$(\d+)\$/.exec(question.prompt);
    const [N, T, p, c] = match.slice(1).map(Number);
    const pies = (T - c * N) / (p - c);
    const cakes = N - pies;
    assert.ok(Number.isInteger(pies) && pies > 0 && cakes > 0);
    dropdownNumbers(question, 'pies').forEach((x) => { if (x !== pies) assert.notEqual(p * x + c * (N - x), T, 'no other number of pies works'); });
    const key = { pies: String(pies), cakes: String(cakes) };
    return {
      key,
      slips: [
        { name: 'the two numbers switched', answer: { pies: String(cakes), cakes: String(pies) }, message: /belongs in the other box/ },
        { name: 'the total', answer: { ...key, pies: String(N) }, message: /together/ },
        { name: 'half each', answer: { ...key, cakes: String(N / 2) }, message: /in half/ },
      ],
    };
  },
  // A.2I · the notebooks-and-binders system.
  'dol5-staar-q11': (v, question) => {
    const T1 = v.w1 * v.x + v.y;
    const T2 = v.w2 * v.x + v.b2 * v.y;
    const labels = readResponseFormatsQuestion(question).options.map((option) => option.label);
    const rosa = `${v.w1}x + y = ${T1}`;
    const sam = `${v.w2}x + ${v.b2}y = ${T2}`;
    return {
      key: [rosa, sam],
      // True at the real prices is not enough to be in the system; the
      // distractors must not even be true there.
      truth: Object.fromEntries(labels.map((label) => [label, holds(plainMathText(label), { x: v.x, y: v.y })])),
      slips: [
        { name: 'x and y switched', answer: [`x + ${v.w1}y = ${T1}`, sam], message: /multiplies y/ },
        { name: 'the totals switched', answer: [rosa, `${v.w2}x + ${v.b2}y = ${T1}`], message: /own total/ },
        { name: 'Sam’s counts switched', answer: [rosa, `${v.b2}x + ${v.w2}y = ${T2}`], message: /switches Sam/ },
      ],
    };
  },
  // A.3F · how many solutions.
  'dol5-staar-q12': (v, question) => {
    const model = readResponseFormatsQuestion(question);
    // Each equation read as a·x + b·y = c, then the system classified.
    const lineOf = (text) => {
      const [left, right] = squash(text).split('=');
      const at = (x, y) => evaluateIn(left, { x, y }) - evaluateIn(right, { x, y });
      const c0 = at(0, 0);
      return { a: at(1, 0) - c0, b: at(0, 1) - c0, c: -c0 };
    };
    const kind = (label) => {
      const [first, second] = plainMathText(label).split(' and ').map(lineOf);
      const det = first.a * second.b - second.a * first.b;
      if (det !== 0) return 'One';
      const same = first.a * second.c === second.a * first.c && first.b * second.c === second.b * first.c;
      return same ? 'Infinitely many' : 'None';
    };
    const key = Object.fromEntries(model.rows.map((row) => [row.label, kind(row.label)]));
    assert.deepEqual(Object.values(key).sort(), ['Infinitely many', 'None', 'One', 'One']);
    const other = (label) => (key[label] === 'One' ? 'None' : 'One');
    return { key, slips: model.rows.map((row) => ({ name: `row ${plainMathText(row.label)}`, answer: { ...key, [row.label]: other(row.label) }, message: null })) };
  },
  // A.3G · where the plans' graphs meet.
  'dol5-staar-q13': (v, question) => {
    const match = /Plan A costs \$\\\$(\d+)\$ to start plus \$\\\$(\d+)\$ per month\. Plan B costs \$\\\$(\d+)\$ to start plus \$\\\$(\d+)\$ per month/.exec(question.prompt);
    const [F1, r1, F2, r2] = match.slice(1).map(Number);
    const x = (F2 - F1) / (r1 - r2);
    const y = F1 + r1 * x;
    assert.ok(Number.isInteger(x) && x > 0 && Number.isInteger(y));
    const cheaper = r2 < r1 ? 'Plan B' : 'Plan A';
    const key = { cross: pair(x, y), cheaper };
    return {
      key,
      slips: [
        { name: 'x and y switched', answer: { ...key, cross: pair(y, x) }, message: /switched/ },
        { name: 'Plan A’s start', answer: { ...key, cross: pair(0, F1) }, message: /starts/ },
        { name: 'the fee gap, not divided', answer: { ...key, cross: pair(F2 - F1, F1 + r1 * (F2 - F1)) }, message: /divide/ },
        { name: 'the cheaper start', answer: { ...key, cheaper: 'Plan A' }, message: /steeper/ },
      ],
    };
  },
  // A.3A · slope from two points, as a fraction of tiles.
  'dol5-staar-q14': (v, question) => {
    const match = /\$\((-?\d+), (-?\d+)\)\$ and \$\((-?\d+), (-?\d+)\)\$/.exec(question.prompt);
    const [x1, y1, x2, y2] = match.slice(1).map(Number);
    const key = { num: String(y2 - y1), den: String(x2 - x1) };
    // Only the key is the slope: every other way to fill the two boxes is not.
    const tiles = readResponseFormatsQuestion(question).tiles.map((tile) => Number(plainMathText(tile.label)));
    tiles.forEach((top) => tiles.forEach((bottom) => {
      if (top === bottom || bottom === 0) return;
      const isKey = String(top) === key.num && String(bottom) === key.den;
      if (!isKey) assert.notEqual(top / bottom, (y2 - y1) / (x2 - x1), `${top}/${bottom} is not another way to write the slope`);
    }));
    return {
      key,
      slips: [
        { name: 'run over rise', answer: { num: key.den, den: key.num }, message: /goes on top/ },
        { name: 'subtracting in two orders', answer: { ...key, den: String(x1 - x2) }, message: /same order/ },
        { name: 'adding the coordinates', answer: { ...key, num: String(y1 + y2) }, message: /differences/ },
      ],
    };
  },
  // A.2A · the reasonable domain of the bus trip.
  'dol5-staar-q15': (v, question) => {
    const model = readResponseFormatsQuestion(question);
    const inDomain = (label) => {
      const value = Number(plainMathText(label));
      return Number.isInteger(value) && value >= 0 && value <= v.N;
    };
    const key = Object.fromEntries(model.rows.map((row) => [row.label, inDomain(row.label) ? 'In the reasonable domain' : 'Not in the reasonable domain']));
    assert.equal(Object.values(key).filter((column) => column.startsWith('In')).length, 2);
    const flip = (label) => ({ ...key, [label]: key[label].startsWith('In') ? 'Not in the reasonable domain' : 'In the reasonable domain' });
    return { key, slips: model.rows.map((row) => ({ name: `row ${plainMathText(row.label)}`, answer: flip(row.label), message: null })) };
  },
  // A.2C · the bike shop's equation from two rentals.
  'dol5-staar-q16': (v, question) => {
    const match = /rental of (\d+) hours costs \$\\\$(\d+)\$, and a rental of (\d+) hours costs \$\\\$(\d+)\$/.exec(question.prompt);
    const [d1, C1, d2, C2] = match.slice(1).map(Number);
    const m = (C2 - C1) / (d2 - d1);
    const b = C1 - m * d1;
    assert.ok(Number.isInteger(m) && Number.isInteger(b) && b > 0);
    const key = { slope: String(m), intercept: String(b) };
    return {
      key,
      slips: [
        { name: 'one total ÷ its hours', answer: { ...key, slope: String(C1 / d1) }, message: /spreads the fixed fee/ },
        { name: 'the change in cost, not divided', answer: { ...key, slope: String(C2 - C1) }, message: /Divide by/ },
        { name: 'the first cost as the fee', answer: { ...key, intercept: String(C1) }, message: /cost for 0 hours/ },
      ],
    };
  },
  // A.5C · steps of substitution.
  'dol5-staar-q17': (v, question) => {
    const labels = readResponseFormatsQuestion(question).options.map((option) => option.label);
    // A correct step is an equation in x with exactly the solutions of
    // a·x + b·(m·x + k) = c (y replaced by what it equals).
    const s = v.a + v.b * v.m;
    const truthOf = (label) => {
      const text = plainMathText(label);
      const [left, right] = squash(text).split('=');
      const gap = (x, y) => evaluateIn(left, { x, y }) - evaluateIn(right, { x, y });
      // Under y = mx + k, the step must hold exactly where the system's x does.
      const xStar = (v.c - v.b * v.k) / s;
      const atStar = gap(xStar, v.m * xStar + v.k);
      const elsewhere = gap(xStar + 1, v.m * (xStar + 1) + v.k);
      // A step still holding y is not a step of substitution: it must not
      // change when y moves off the line.
      const yFree = gap(xStar, v.m * xStar + v.k + 1) === atStar;
      return Math.abs(atStar) < 1e-9 && Math.abs(elsewhere) > 1e-9 && yFree;
    };
    const sub = `${v.a}x + ${v.b}(${coef(v.m)}x ${signed(v.k)}) = ${v.c}`;
    const combined = `${coef(s)}x ${signed(v.b * v.k)} = ${v.c}`;
    return {
      key: [sub, combined],
      truth: Object.fromEntries(labels.map((label) => [label, truthOf(label)])),
      slips: [
        { name: 'b times only the x-term', answer: [sub, `${coef(s)}x ${signed(v.k)} = ${v.c}`], message: /multiplies only/ },
        { name: 'replacing x instead of y', answer: [`${v.a}(${coef(v.m)}x ${signed(v.k)}) + ${v.b}y = ${v.c}`, combined], message: /in place of x/ },
        { name: 'the constant’s sign', answer: [sub, `${coef(s)}x ${signed(-v.b * v.k)} = ${v.c}`], message: /wrong sign/ },
      ],
    };
  },
  // A.3G · where the tanks meet.
  'dol5-staar-q18': (v, question) => {
    const match = /Tank A holds (\d+) gallons of water and drains at (\d+) gallons per minute\. At the same time, Tank B holds (\d+) gallons and fills at (\d+) gallons/.exec(question.prompt);
    const [A0, ra, B0, rb] = match.slice(1).map(Number);
    const x = (A0 - B0) / (ra + rb);
    const y = A0 - ra * x;
    assert.ok(Number.isInteger(x) && y === B0 + rb * x);
    const key = { minutes: String(x), gallons: String(y) };
    return {
      key,
      slips: [
        { name: 'x and y switched', answer: { minutes: String(y), gallons: String(x) }, message: /\(minutes, gallons\)/ },
        { name: 'the starting gap', answer: { ...key, minutes: String(A0 - B0) }, message: /gap/ },
        { name: 'the closing rate as the minutes', answer: { ...key, minutes: String(ra + rb) }, message: /a rate/ },
        { name: 'a starting amount', answer: { ...key, gallons: String(A0) }, message: /starts/ },
      ],
    };
  },
};

/** A drop-down's options as numbers (and they must all be numbers). */
function dropdownNumbers(question, id) {
  const dropdown = readResponseFormatsQuestion(question).dropdowns.find((entry) => entry.id === id);
  return dropdown.options.map((option) => {
    const value = numericValueOf(option);
    assert.notEqual(value, null, `${option.label} is a number`);
    return value;
  });
}
/** Exactly one slope option has the line's slope. */
function numericSlopeOnly(question, id, slope) {
  const values = dropdownNumbers(question, id);
  assert.equal(values.filter((value) => Math.abs(value - slope) < 1e-9).length, 1, `one option is the slope ${slope}`);
}

const ALL_QUESTIONS = [...new Map([...REGULAR.questions, ...HONORS.questions].map((question) => [question.questionId, question])).values()];

test('every question has its own check here', () => {
  assert.deepEqual(ALL_QUESTIONS.map((question) => question.questionId).filter((id) => !CHECKS[id]), []);
});

for (const authored of ALL_QUESTIONS) {
  test(`${authored.questionId}: ${VERSIONS_PER_QUESTION} versions graded by the server — key, each single mistake, empty`, () => {
    const versions = versionsOf(authored);
    const keyPositions = new Set();
    versions.forEach(({ values, question }) => {
      const where = `${authored.questionId} ${JSON.stringify(values)}`;
      const model = readResponseFormatsQuestion(question);
      assert.deepEqual(model.errors, [], `${where}: the generated version is valid`);
      const support = serverResponseGradingSupport(deliveredQuestionForGrading(question));
      assert.equal(support.supported, true, `${where}: the server grades it (${support.reason})`);

      // What the student reads: no placeholder, no doubled sign.
      const shown = JSON.stringify([question.prompt, question.options, question.sentences, question.dropdowns, question.tiles, question.lines,
        question.rows, question.hints, question.solutionReview, question.misconceptions, question.attemptFeedback, question.scaffold]);
      assert.doesNotMatch(shown, /\{\{|\+ -|- -|--\d|\+ \+/, `${where}: clean text`);

      // No two choices read the same.
      const lists = [model.options, model.tiles, model.rows, model.columns, ...(model.dropdowns || []).map((dropdown) => dropdown.options)].filter((list) => list?.length);
      lists.forEach((list) => {
        const texts = list.map((entry) => squash(entry.label));
        assert.equal(new Set(texts).size, texts.length, `${where}: every choice is different (${texts.join(' · ')})`);
      });
      // Numbers in a drop-down or tile bank read least to greatest.
      [model.tiles, ...(model.dropdowns || []).map((dropdown) => dropdown.options)].filter((list) => list?.length).forEach((list) => {
        const numbers = list.map(numericValueOf).filter((value) => value !== null);
        assert.deepEqual(numbers, [...numbers].sort((p, q) => p - q), `${where}: numbers in order`);
      });

      const check = CHECKS[authored.questionId](values, question);
      const keyWork = workFor(model, check.key, `${where} key`);
      if (model.mode === 'multiselect') keyPositions.add(keyWork.selected.map((id) => model.options.findIndex((option) => option.id === id)).join(','));

      // The truth of every choice, decided by the mathematics, is the key.
      if (check.truth) {
        const right = Object.entries(check.truth).filter(([, isTrue]) => isTrue).map(([label]) => squash(label)).sort();
        assert.deepEqual(right, check.key.map(squash).sort(), `${where}: exactly the key's choices are true`);
      }

      const key = verdict(question, keyWork);
      assert.equal(key.isCorrect, true, `${where}: the key is marked right`);
      assert.equal(key.score, 1, `${where}: full credit for the key`);

      const empty = verdict(question, EMPTY[model.mode]);
      assert.equal(empty.isCorrect, false, `${where}: an empty answer is not right`);
      assert.equal(empty.score, 0, `${where}: an empty answer earns nothing`);

      check.slips.forEach((slip) => {
        const work = workFor(model, slip.answer, `${where} ${slip.name}`);
        const result = verdict(question, work);
        assert.equal(result.isCorrect, false, `${where}: ${slip.name} is marked wrong`);
        // What the rule says: all or nothing gives 0; per part gives the share right.
        const partsRight = result.parts.filter((part) => part.isCorrect).length;
        const expected = model.partialCredit === 'perPart' ? partsRight / result.parts.length : 0;
        assert.ok(Math.abs(result.score - expected) < 1e-9, `${where}: ${slip.name} scores ${result.score}, the rule gives ${expected}`);
        if (model.partialCredit === 'perPart') assert.ok(result.score > 0 && result.score < 1, `${where}: ${slip.name} earns part credit`);
        // The mistake is named on the miss.
        const feedback = missFeedback({ question, attemptNumber: 1, parts: result.parts });
        assert.ok(feedback?.message, `${where}: ${slip.name} gets feedback`);
        if (slip.message) {
          assert.equal(feedback.source, 'authored-misconception', `${where}: ${slip.name} gets its own message (got ${feedback.source}: ${feedback.message})`);
          assert.match(feedback.message, slip.message, `${where}: ${slip.name} is named`);
        } else {
          assert.equal(feedback.source, 'authored-feedback', `${where}: ${slip.name} gets the table's feedback`);
        }
      });
    });
    if (authored.mode === 'multiselect') assert.ok(keyPositions.size >= 4, `${authored.questionId}: the right answers are not in the same places for everyone (${[...keyPositions].join(' / ')})`);
  });
}

/* ------------------------------------- where the key sits, every version */

/*
 * Numbers in a drop-down or a tile bank are shown least to greatest (STAAR's
 * order), and nothing shuffles them afterwards. So a generator whose
 * distractors all fall on one side of its key puts the key in the same place
 * for every student: review round 2 found Q7's key first in every version,
 * Honors Q7's last, Q8's two sides always tiles 2 and 3, Honors Q18's minutes
 * always tile 1, and Q1's 0 always the first tile. Each generator now picks
 * distractors (and contexts) whose numbers fall on either side of the key.
 *
 * This walks EVERY valid version of each drop-down and tile question (the
 * whole parameter space, not a sample) as the student is shown it, and holds:
 *   - each drop-down's key and each box's key sit in at least two places, and
 *     no single place holds 95% or more of the versions;
 *   - no two choices in a list read the same or have the same value, so no
 *     distractor can ever equal a key.
 * Multiselect options and table rows are shuffled per version (their sampled
 * check is above).
 */
const SORTED_MODES = new Set(['inlineChoice', 'tileBoxes']);
const everyVersionOf = (question) => {
  const definition = resolveQuestionFamilyDefinition(question, { slotKey: `test|${question.questionId}` });
  assert.ok(!definition.error, `${question.questionId}: ${definition.error}`);
  const space = buildParameterSpace(definition.family, definition.constraintValues);
  const versions = [];
  for (let index = 0; index < space.size; index += 1) {
    const candidate = evaluateFamilyCandidate(definition.family, definition.constraintValues, decodeParameterIndex(space, index));
    if (!candidate.valid) continue;
    versions.push({
      values: candidate.instance.values,
      question: buildFamilyQuestion({ family: definition.family, instance: candidate.instance, constraintValues: definition.constraintValues, authored: question, tool: definition.tool }),
    });
  }
  return versions;
};

/** Where each key sits: `dropdown:<id>` → index of its option; `box:<id>` → index of its tile. */
const keyPlaces = (model) => {
  const places = {};
  if (model.mode === 'inlineChoice') {
    model.dropdowns.forEach((dropdown) => { places[`dropdown:${dropdown.id}`] = dropdown.options.findIndex((option) => option.id === dropdown.correct); });
  } else if (model.mode === 'tileBoxes') {
    model.boxes.forEach((box) => { places[`box:${box.id}`] = box.correct.map((id) => model.tiles.findIndex((tile) => tile.id === id)).join('|'); });
  }
  return places;
};

for (const authored of ALL_QUESTIONS.filter((question) => SORTED_MODES.has(question.mode))) {
  test(`${authored.questionId}: over every version, the key is not in one fixed place, and no distractor equals a key`, () => {
    const versions = everyVersionOf(authored);
    assert.ok(versions.length >= 60, `${authored.questionId}: ${versions.length} versions`);
    const seen = {};
    versions.forEach(({ values, question }) => {
      const where = `${authored.questionId} ${JSON.stringify(values)}`;
      const model = readResponseFormatsQuestion(question);
      assert.deepEqual(model.errors, [], `${where}: the generated version is valid`);
      const lists = [model.tiles, ...(model.dropdowns || []).map((dropdown) => dropdown.options)].filter((list) => list?.length);
      lists.forEach((list) => {
        const texts = list.map((entry) => squash(entry.label));
        assert.equal(new Set(texts).size, texts.length, `${where}: every choice reads differently (${texts.join(' · ')})`);
        const numbers = list.map(numericValueOf).filter((value) => value !== null);
        assert.equal(new Set(numbers).size, numbers.length, `${where}: no two choices have the same value (${numbers.join(' · ')})`);
      });
      Object.entries(keyPlaces(model)).forEach(([slot, place]) => {
        assert.ok(!String(place).split('|').includes('-1'), `${where}: ${slot}'s key is among the choices`);
        ((seen[slot] ||= new Map()).set(place, (seen[slot].get(place) || 0) + 1));
      });
    });
    Object.entries(seen).forEach(([slot, places]) => {
      const counts = [...places.values()];
      const describe = [...places.entries()].map(([place, count]) => `${place}: ${count}`).join(', ');
      assert.ok(places.size >= 2, `${authored.questionId} ${slot}: the key is in the same place in all ${versions.length} versions (${describe})`);
      assert.ok(Math.max(...counts) / versions.length < 0.95, `${authored.questionId} ${slot}: one place holds 95% or more of the versions (${describe})`);
    });
  });
}
