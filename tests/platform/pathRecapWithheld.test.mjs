/*
 * THE RECAP IS NO LASTING ANSWER KEY (student push D; coordinator review of
 * #459, minor 3).
 *
 * A recap entry shows the correct answer and the worked solution, and it
 * stays. A bank template that draws only a handful of distinct questions
 * brings the same question back — a retention re-check included — so its
 * stored answer would be the key. Those templates' entries keep the question
 * and the student's own answer and leave the correct answer and the solution
 * out, on the server, in the read, in the Simulator and on screen.
 *
 * The list is regenerated here from the seed bank with the same draws and the
 * same content key, so a generator that is widened (or narrowed) changes this
 * test instead of drifting.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import {
  RECAP_INSTANCE_DRAWS,
  RECAP_MIN_DISTINCT_INSTANCES,
  RECAP_REPEATING_TEMPLATE_IDS,
  RECAP_SAME_MATHEMATICS_TEMPLATE_IDS,
  RECAP_WIDENED_TEMPLATE_VERSIONS,
  RECAP_WITHHELD_TEMPLATE_IDS,
  recapWithholdsAnswer,
} from '../../functions/shared/pathRecapWithheld.mjs';
import {
  buildPathRecapEntry,
  buildPathSessionRecap,
  parsePathRecapEntry,
  serializePathRecapEntry,
} from '../../functions/shared/pathSessionRecap.mjs';
import { generatePathInstance, hasPathGenerator, hasPathVariants } from '../../functions/shared/pathQuestionGeneration.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const require = createRequire(import.meta.url);
const recapLib = require('../../functions/lib/pathSessionRecap.js');
const mathPath = require('../../functions/lib/mathPath.js');

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const BANK = new URL('../../seed/pathQuestionBank/', import.meta.url);

// What a student sees of a question: the words, the graph or table, the
// options and the field labels. Two draws that differ only in hidden ids are
// the same question.
const contentKey = (question) => JSON.stringify({
  p: question.prompt,
  s: question.stimulus,
  sc: question.scenario,
  c: (Array.isArray(question.choices) ? question.choices : [])
    .map((choice) => (choice && typeof choice === 'object') ? (choice.text ?? choice.label ?? choice.latex ?? choice.value ?? '') : choice),
  f: (Array.isArray(question.responseFields) ? question.responseFields : [])
    .map((field) => (field && typeof field === 'object') ? (field.label ?? field.prompt ?? '') : field),
});

const distinctQuestions = (template) => {
  if (!hasPathGenerator(template) && !hasPathVariants(template)) return 1;
  const seen = new Set();
  for (let draw = 0; draw < RECAP_INSTANCE_DRAWS; draw += 1) {
    const generated = generatePathInstance(template, `recap-probe-${draw}`);
    if (generated?.question) seen.add(contentKey(generated.question));
  }
  return seen.size;
};

test('the withheld list is exactly the seed bank templates that draw fewer than 8 distinct questions in 30, plus the named same-mathematics ones', () => {
  const repeating = [];
  const counts = new Map();
  let templates = 0;
  for (const file of readdirSync(BANK).filter((name) => name.endsWith('_pathQuestionBank_seed.json')).sort()) {
    for (const template of JSON.parse(readFileSync(new URL(file, BANK), 'utf8')).documents) {
      templates += 1;
      const distinct = distinctQuestions(template);
      counts.set(template.id, distinct);
      if (distinct < RECAP_MIN_DISTINCT_INSTANCES) repeating.push(template.id);
    }
  }
  assert.ok(templates > 3000, `the whole seed bank was read (${templates} templates)`);
  assert.deepEqual([...RECAP_REPEATING_TEMPLATE_IDS], repeating.sort());
  // A same-mathematics exception is a template that passes the count (so the
  // count alone would release its answers) and is in the bank.
  RECAP_SAME_MATHEMATICS_TEMPLATE_IDS.forEach((id) => assert.ok((counts.get(id) || 0) >= RECAP_MIN_DISTINCT_INSTANCES, `${id} is a real template that reaches the count`));
  assert.deepEqual([...RECAP_WITHHELD_TEMPLATE_IDS], [...new Set([...repeating, ...RECAP_SAME_MATHEMATICS_TEMPLATE_IDS])].sort());
  // Student push J's two conservative calls. The A2.2A logarithm (24 wordings
  // of 8 sets of points, and answers every logarithmic parent shares) stays
  // withheld. The A.12A mapping, one verdict on every draw, was widened with
  // function draws at familyVersion 4 (MP20): only its older draws withhold.
  assert.equal(counts.get('mm_A_12A_v2_mapping-nonfunction') >= RECAP_MIN_DISTINCT_INSTANCES, true);
  assert.equal(RECAP_WITHHELD_TEMPLATE_IDS.includes('mm_A_12A_v2_mapping-nonfunction'), false);
  assert.equal(RECAP_WIDENED_TEMPLATE_VERSIONS['mm_A_12A_v2_mapping-nonfunction'], 4);
  assert.ok(RECAP_WITHHELD_TEMPLATE_IDS.includes('mm_A2_2A_v2_logarithmic-graph-attributes'));
});

// Withheld for good: its answers are the attributes every logarithmic parent
// function shares (MP20 records why it cannot be widened).
const REPEATING = 'mm_A2_2A_v2_logarithmic-graph-attributes';

const missed = (templateId, overrides = {}) => buildPathRecapEntry({
  sessionId: 'session-1',
  questionInstanceId: 'qi-1',
  questionNumber: 1,
  skillCode: 'A.9B',
  closedAt: 1000,
  publicQuestion: {
    prompt: 'A town grows by a factor of $1.04$ each year. By what percent does it grow?',
    responseFields: [{ id: 'answer', label: 'Percent', inputProfile: 'number' }],
  },
  privateGrading: { fields: [{ id: 'answer', expected: '4' }] },
  responsePayload: { responses: { answer: '1.04' } },
  grading: { isCorrect: false, score: 0, attemptNumber: 1, attemptsAllowed: 1 },
  solutionReview: { headline: 'The rate is the factor minus one.', reasoning: ['1.04 - 1 = 0.04, which is 4%.'], answerSummary: 'It grows by 4% a year.' },
  templateId,
  ...overrides,
});

test('a template that repeats its questions leaves the answer and the steps out of the recap entry', () => {
  const entry = missed(REPEATING);
  assert.equal(entry.answerWithheld, true);
  assert.deepEqual(entry.correctAnswer, []);
  assert.equal(entry.solutionReview, null);
  // The question and the student's own answer stay.
  assert.match(entry.question.prompt, /By what percent/);
  assert.deepEqual(entry.response.entries.map((answer) => answer.value), ['1.04']);
  assert.doesNotMatch(serializePathRecapEntry(entry), /minus one|4% a year|"expected"/);

  // Every other template, and an item with no template, keeps its review.
  for (const templateId of ['mm_A_9B_v2_growth-factor-table', null]) {
    const kept = missed(templateId);
    assert.equal(kept.answerWithheld, false, String(templateId));
    assert.deepEqual(kept.correctAnswer.map((answer) => answer.value), ['4'], String(templateId));
    assert.equal(kept.solutionReview.answerSummary, 'It grows by 4% a year.', String(templateId));
  }
});

test('the recap read carries the flag and never a withheld entry\'s key, whatever was stored', () => {
  // An entry stored as withheld that still carries a key (a hand edit, or a
  // future writer's slip) is blanked again when it is read.
  const stored = { ...missed(REPEATING), correctAnswer: [{ label: 'Percent', value: '4', format: 'math' }], solutionReview: { headline: 'The rate is the factor minus one.' } };
  const other = missed(null, { questionInstanceId: 'qi-2', questionNumber: 2 });
  const recap = buildPathSessionRecap({
    session: { sessionId: 'session-1', studentId: 'student-1', status: 'completed', summary: { completedQuestions: 2 } },
    entries: [stored, other],
  });
  assert.equal(recap.items.length, 2);
  assert.equal(recap.items[0].answerWithheld, true);
  assert.deepEqual(recap.items[0].correctAnswer, []);
  assert.equal(recap.items[0].solutionReview, null);
  assert.deepEqual(recap.items[0].response.entries.map((answer) => answer.value), ['1.04']);
  assert.equal(recap.items[1].answerWithheld, false);
  assert.deepEqual(recap.items[1].correctAnswer.map((answer) => answer.value), ['4']);
});

test('the server withholds by the stored item\'s bank template', async () => {
  const authored = {
    id: REPEATING,
    prompt: 'A town grows by a factor of $1.04$ each year. By what percent does it grow?',
    responseFields: [{ id: 'answer', label: 'Percent', inputProfile: 'number', expected: '4' }],
    solutionReview: { headline: 'The rate is the factor minus one.', reasoning: ['1.04 - 1 = 0.04.'], answerSummary: 'It grows by 4% a year.' },
  };
  const plan = await mathPath.buildIssuePlan(authored);
  const support = await mathPath.buildPrivateSupport(authored);
  const rules = await recapLib.pathSessionRecapRules();
  const recorded = (bankQuestionId) => parsePathRecapEntry(recapLib.closedQuestionRecapJson(rules, {
    sessionId: 'session-1',
    currentQuestion: {
      ...mathPath.buildSanitizedQuestion(authored, { questionInstanceId: 'qi-1', attemptsAllowed: 1, toolPayload: plan.toolPayload }),
      bankQuestionId,
      privateGrading: plan.privateGrading,
      privateSupport: support,
      attemptsAllowed: 1,
      attemptsUsed: 0,
    },
    responsePayload: { responses: { answer: '1.04' } },
    grading: { isCorrect: false, score: 0, attemptNumber: 1, attemptsRemaining: 0, questionFinalized: true },
    solutionReview: support.solutionReview,
    questionNumber: 1,
    skillCode: 'A.9B',
    closedAt: 5000,
  }));

  const withheld = recorded(REPEATING);
  assert.equal(withheld.answerWithheld, true);
  assert.deepEqual(withheld.correctAnswer, []);
  assert.equal(withheld.solutionReview, null);
  assert.deepEqual(withheld.response.entries.map((answer) => answer.value), ['1.04']);

  const kept = recorded('mm_A_9B_v2_growth-factor-table');
  assert.equal(kept.answerWithheld, false);
  assert.deepEqual(kept.correctAnswer.map((answer) => answer.value), ['4']);
  assert.equal(kept.solutionReview.answerSummary, 'It grows by 4% a year.');
});

test('the Simulator records its recap with the same template rule', () => {
  const runtime = executableSource(read('src/platform/simulation/teacherPathRuntime.js'));
  const instance = region(runtime, 'const instance = {', '};', 'issued instance');
  assert.match(instance, /templateId: chosen\.question\?\.id \|\| null,/);
  const recorded = region(runtime, 'session.closedItems.push(buildPathRecapEntry({', '}));', 'simulator recap entry');
  assert.match(recorded, /templateId: instance\.templateId \|\| null,/);
});

test('on screen, a withheld question shows no key and no steps, and says why', () => {
  const recap = executableSource(read('src/components/student/MyMathPathSessionRecap.jsx'));
  const item = region(recap, 'function RecapItem(', '\n}\n', 'recap item');
  assert.match(item, /const withheld = item\.answerWithheld === true;/);
  assert.match(item, /const review = withheld \? null : \(item\.solutionReview \|\| null\);/);
  assert.match(item, /const correct = withheld \|\| review\?\.answerSummary \? \[\] : \(item\.correctAnswer \|\| \[\]\);/);
  const note = region(item, '{withheld', '</p>', 'withheld note');
  assert.match(note, /This question comes back in practice, so its answer and steps stay out of your review\./);
});

/*
 * THE DEPLOY WINDOW (coordinator review of #464, m1). The functions that read
 * this list can be live before a root admin publishes the course Path
 * release, while the bank still serves the old, repeating draws of the
 * widened templates. Their familyVersion was raised with the widening, and
 * withholding follows the version actually served.
 */
test('a widened template\'s older draws stay withheld until the widened version is what was served', () => {
  const bank = new Map();
  for (const file of readdirSync(BANK).filter((name) => name.endsWith('_pathQuestionBank_seed.json'))) {
    for (const template of JSON.parse(readFileSync(new URL(file, BANK), 'utf8')).documents) bank.set(template.id, template);
  }
  const widened = Object.entries(RECAP_WIDENED_TEMPLATE_VERSIONS);
  // Student push J's 26, and the A.12A mapping (MP20).
  assert.equal(widened.length, 27);
  // Raised again since the widening, by the content fixes to their marking, wording and hints.
  // The rule keeps naming the version that widened them: 4 and later is shown.
  const raisedSince = {
    'mm_A_12E_v2_solve-area-height': 5,
    'mm_A_3G_v2_graph-then-verify': 5,
    'mm_A2_2A_v2_exponential-graph-attributes': 5,
    'mm_A2_2A_v2_logarithmic-graph-attributes': 6,
    'mm_A2_2A_v2_reciprocal-graph-attributes': 5,
    'mm_A2_2A_v2_root-family-graph': 5,
    'mm_A2_2A_v2_symmetry-family-graph': 6,
    'mm_A2_3B_v2_matrix-technology-rref': 5,
    'mm_A2_4E_v2_quadratic-context-interpolation': 5,
    'mm_A2_4E_v2_quadratic-regression-table': 7,
    'mm_A2_4E_v2_square-root-context-interpolation': 5,
    'mm_A2_5B_v2_logarithmic-ratio-scale-model': 5,
    'mm_A2_8B_v2_exponential-regression-decay-noisy': 5,
    'mm_A2_8B_v2_exponential-regression-growth-noisy': 6,
    'mm_A2_8B_v2_linear-regression-noisy': 6,
    'mm_A2_8B_v2_quadratic-regression-noisy': 5,
    'mm_A2_8C_v2_prediction-model-variants': 7,
    'mm_A_12D_v2_geometric-decay-terms-to-formula': 5,
    'mm_A_3G_v2_error-read-intersection': 6,
    'mm_A_3G_v2_pricing-estimate': 6,
    'mm_A_3G_v2_savings-estimate': 7,
    'mm_A_3G_v2_transport-estimate': 6,
    'mm_A_9B_v2_growth-factor': 6,
  };
  for (const [id, version] of widened) {
    const ships = raisedSince[id] ?? version;
    assert.equal(bank.get(id)?.familyVersion, ships, `${id} ships at the version the rule names, or its later named raise`);
    const generated = generatePathInstance(bank.get(id), 'deploy-window');
    assert.equal(Number(generated.question.familyVersion), ships, `${id}: a served draw carries its version`);
    if (!RECAP_WITHHELD_TEMPLATE_IDS.includes(id)) assert.equal(recapWithholdsAnswer(id, ships), false, `${id} at ${ships}: shown`);
    if (!RECAP_WITHHELD_TEMPLATE_IDS.includes(id)) {
      assert.equal(recapWithholdsAnswer(id, version), false, `${id} at ${version}: shown`);
    }
    assert.equal(recapWithholdsAnswer(id, version - 1), true, `${id} at ${version - 1} (old content): withheld`);
    assert.equal(recapWithholdsAnswer(id, null), true, `${id} with no version: withheld`);
  }
  // A template that was never on the list is unaffected by a missing version.
  assert.equal(recapWithholdsAnswer('mm_A_9B_v2_growth-factor-table', null), false);
  const oldDraw = missed('mm_A_9B_v2_growth-factor', { templateFamilyVersion: 3 });
  assert.equal(oldDraw.answerWithheld, true);
  assert.equal(missed('mm_A_9B_v2_growth-factor', { templateFamilyVersion: 4 }).answerWithheld, false);
});

test('the server and the Simulator pass the served item\'s version', () => {
  const lib = executableSource(read('functions/lib/pathSessionRecap.js'));
  assert.match(region(lib, 'const entry = rules.buildPathRecapEntry({', '});'), /templateFamilyVersion: currentQuestion\.familyVersion \?\? null,/);
  const simulator = executableSource(read('src/platform/simulation/teacherPathRuntime.js'));
  assert.match(simulator, /templateFamilyVersion: chosen\.question\?\.familyVersion \?\? null,/);
  assert.match(simulator, /templateFamilyVersion: instance\.templateFamilyVersion \?\? null,/);
});
