/*
 * THE GRADER FUZZ AND PARITY HARNESS: THE SLICE EVERY PULL REQUEST RUNS.
 *
 * The bugs that reached students in November 2026 were values a student could
 * type that no test had typed: MathLive's `\frac12` in a box whose reader took
 * plain text (PR #553), `Pr` and `2πr` read as one name (PR #551), an authored
 * `x(x - 5) = 0` read as a call, a half-written equation. scripts/lib/graderFuzz
 * types them: seeded inputs of every such class, against every question the
 * banks and the Question Families can give, through every grader, held to
 * what the platform promises (docs/architecture/GRADER_FUZZ.md):
 *
 *   a typed value never throws           the screen's verdict is the server's
 *   an unfinished answer is not right    a saved draft reads back and reopens
 *   one verdict takes under two seconds
 *
 * This file runs a fixed seed (the same cases on every machine) in a few
 * seconds. The Grader Fuzz Nightly workflow runs a new seed and a hundred
 * times the cases every night.
 *
 * A finding fails this test unless scripts/grader-fuzz-known-findings.json
 * lists its signature, with the reason it is left. That list cannot rot: each
 * entry carries a repro, replayed here, and an entry that no longer reproduces
 * fails until it is deleted.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { buildPrivateToolGrading, gradePathResponse } from '../../functions/shared/pathToolContracts.mjs';
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { formatFinding, readKnownFindings, summarizeFindings } from '../../scripts/lib/graderFuzz/findings.mjs';
import { TARGET_IDS, loadTarget, replayCase, runGraderFuzz } from '../../scripts/lib/graderFuzz/index.mjs';
import * as fuzzInputs from '../../scripts/lib/graderFuzz/inputs.mjs';

const { FREE_CLASSES, INPUT_CLASSES, breakOf, isUnfinished, typedInput } = fuzzInputs;
import { createRng } from '../../scripts/lib/graderFuzz/prng.mjs';
import { PATH_TOOL_QUESTIONS } from './fixtures/pathToolQuestions.mjs';

// The slice: sized so the whole file runs in well under a minute on CI.
const SLICE = Object.freeze({
  seed: 'pull-request',
  counts: { typedFields: 500, structuredWork: 2500, questionResponses: 1200, drafts: 1200, readers: 600 },
  caseOptions: { maxLength: 600 },
});

const KNOWN = readKnownFindings();

test('the slice meets no finding that is not listed as known', async (t) => {
  const result = await runGraderFuzz({ ...SLICE, known: KNOWN });
  for (const row of result.perTarget) {
    t.diagnostic(`${row.target}: ${row.cases} cases in ${row.ms} ms`);
    assert.equal(row.cutShort, false);
    assert.ok(row.cases >= SLICE.counts[row.target] * 0.5, `${row.target} ran only ${row.cases} cases: its corpus or its generator broke`);
  }
  assert.deepEqual(result.perTarget.map((row) => row.target), [...TARGET_IDS], 'every target ran');
  const { failures, known, reports } = result.summary;
  t.diagnostic(`${result.cases} cases, ${known.length} known finding(s) met, ${reports.length} reported difference(s)`);
  assert.equal(failures.length, 0, [
    `${failures.length} new finding(s). Fix the grader, or (only for one that cannot be fixed safely here) list its`,
    'signature in scripts/grader-fuzz-known-findings.json with the reason. Run one again with',
    '`node scripts/fuzz-graders.mjs --replay <file holding its repro JSON>`.',
    '',
    ...failures.map(formatFinding),
  ].join('\n'));
});

test('a seed names its cases: the same seed builds the same cases, another seed others', async () => {
  for (const targetId of TARGET_IDS) {
    const target = await loadTarget(targetId);
    const build = (seed) => JSON.stringify([...target.cases({ rng: createRng(`${seed}/${targetId}`), count: 40, maxLength: 600 })]);
    const first = build('determinism');
    assert.equal(build('determinism'), first, `${targetId} is not deterministic`);
    assert.notEqual(build('another seed'), first, `${targetId} ignores its seed`);
    // A case is plain JSON, so a finding's repro replays with nothing else.
    assert.doesNotThrow(() => JSON.parse(first));
  }
});

test('every known finding is explained, tracked, and still reproduces from its own repro', async () => {
  for (const [signature, entry] of Object.entries(KNOWN)) {
    for (const key of ['what', 'whyLeft', 'tracked']) assert.ok(String(entry[key] || '').trim().length > 8, `${signature}: no ${key}`);
    assert.match(entry.tracked, /issues\/\d+|#\d+/, `${signature}: 'tracked' names an issue`);
    assert.equal(entry.repro?.target, signature.split('/')[0], `${signature}: its repro is a case of its own target`);
    // A finding that depends on the machine's speed is replayed by hand.
    if (entry.replay === 'timed') continue;
    const found = await replayCase(entry.repro);
    assert.ok(found.some((finding) => finding.signature === signature && finding.severity === 'fail'), [
      `${signature} no longer reproduces from its repro.`,
      'If it was fixed, delete its entry from scripts/grader-fuzz-known-findings.json.',
      `The repro now meets: ${found.map((finding) => finding.signature).join(', ') || 'nothing'}`,
    ].join(' '));
  }
});

test('found and fixed: malformed work never throws out of the My Math Path tool grader', async () => {
  // `intervals: [null]` passed the number line's validator and threw in its
  // grader, so the callable marking it answered "internal". The harness met it
  // (structuredWork, path-contract); it is refused now, like any malformed work.
  const question = PATH_TOOL_QUESTIONS.intervalNumberLine;
  const privateGrading = buildPrivateToolGrading(question);
  const right = { intervals: [{ min: -3, max: 5, minClosed: true, maxClosed: false }], notation: '[-3, 5)', inequality: '' };
  assert.equal(gradePathResponse({ privateGrading, raw: right }).isCorrect, true, 'right work is still right');
  for (const intervals of [[null], [undefined], [null, { min: -3, max: 5, minClosed: true, maxClosed: false }], [7], ['x']]) {
    let result;
    assert.doesNotThrow(() => { result = gradePathResponse({ privateGrading, raw: { ...right, intervals } }); }, `intervals ${JSON.stringify(intervals)}`);
    assert.equal(result.isCorrect, false);
    assert.equal(typeof result.rejected, 'boolean');
  }
  const refused = gradePathResponse({ privateGrading, raw: { ...right, intervals: [null] } });
  assert.equal(refused.rejected, true);
  assert.equal(refused.reason, 'malformed_response');
  // And the harness's own case for it is clean.
  const found = await replayCase({ target: 'structuredWork', source: 'captured:path:intervalNumberLine', question, work: { intervals: [null], notation: '[-3, 5)', inequality: '' }, change: 'shape', at: 'intervals.#.min', given: null });
  assert.deepEqual(found.filter((finding) => finding.severity === 'fail').map((finding) => finding.signature), []);
});

test('found and fixed: an unfinished entry and one over 240 characters (#557, #558)', async () => {
  // The nine known findings these were, each from its own repro: every
  // typed-field grader marked `16 +`, `4*` and `*38` right, the screen graded
  // a 261-character answer the server saw cut to 240, and a 2,000-character
  // value took 2 s to compare. The entry is refused now, on the screen and by
  // the comparison (functions/shared/typedEntryGuard.mjs).
  const number = (expected) => ({ id: 'answer', label: 'Answer', inputProfile: 'number', expected });
  const question = { questionId: 'known-finding', type: 'multiAnswer', prompt: 'Write the value.', answerFields: [{ id: 'value', label: 'Value', answer: '5', inputProfile: 'number' }] };
  const padded = `${'+'.repeat(255)}5`;
  const fixed = [
    { target: 'typedFields', source: 'fixed', field: number(16), input: { text: '16 +', inputClass: 'brokenKey', detail: null } },
    { target: 'typedFields', source: 'fixed', field: number(4), input: { text: '4*', inputClass: 'brokenKey', detail: null } },
    { target: 'typedFields', source: 'fixed', field: number(38), input: { text: '*38', inputClass: 'brokenKey', detail: null } },
    { target: 'typedFields', source: 'fixed', field: number(-5), input: { text: `${'+'.repeat(255)}-5`, inputClass: 'paddedKey', detail: null } },
    { target: 'typedFields', source: 'fixed', field: { id: 'answer', label: 'Answer', inputProfile: 'expression', expected: '(x+ 8)^2' }, input: { text: '(\\frac{1}{2}+'.repeat(153), inputClass: 'long', detail: null } },
    ...['5 -', '5\\cdot', '*5', padded].map((value) => ({ target: 'questionResponses', source: 'fixed', question, answers: { value }, fuzzed: 'value', key: '5', input: { inputClass: value === padded ? 'paddedKey' : 'brokenKey', detail: null } })),
  ];
  for (const fuzzCase of fixed) {
    const found = await replayCase(fuzzCase, { slowMs: 500 });
    assert.deepEqual(found.filter((finding) => finding.severity === 'fail').map((finding) => finding.signature), [], JSON.stringify(fuzzCase.input.text ?? fuzzCase.answers).slice(0, 60));
  }
  assert.deepEqual(Object.keys(KNOWN).filter((signature) => /unfinished-not-right|over-240-characters|answers-in-time\/long/.test(signature)), [], 'their entries are deleted');

  // The harness types what bounds the work, not only the length: many short
  // terms inside the 240 characters a box may hold, each a finished answer.
  assert.ok(INPUT_CLASSES.includes('manyTerms') && FREE_CLASSES.includes('manyTerms'));
  const rng = createRng('many-terms');
  const built = Array.from({ length: 400 }, () => fuzzInputs.manyTermsInput(rng));
  for (const text of built) {
    assert.ok(text.length > 0 && text.length <= 240, `${text.length} characters`);
    assert.equal(isUnfinished(text), false, text);
  }
  assert.ok(built.some((text) => (text.match(/\dx(?![\^\d])/g) || []).length >= 45), '48 like terms with varied coefficients fit');
  assert.ok(built.some((text) => (text.match(/\//g) || []).length >= 60), 'a long chain of divisions');
});

test('the generators build every class, and know an unfinished answer from a finished one', () => {
  const rng = createRng('generators');
  for (const inputClass of INPUT_CLASSES) {
    const seen = new Set();
    for (let index = 0; index < 60; index += 1) {
      const input = typedInput(rng, inputClass, { key: 'y=2x+3', field: { inputProfile: 'equation' }, maxLength: 600 });
      assert.equal(typeof input.text, 'string');
      // A class with nothing to build from this key says which class it built instead.
      assert.ok(INPUT_CLASSES.includes(input.inputClass), `${inputClass} built a value of class ${input.inputClass}`);
      assert.ok(input.text.length <= 1200, `${inputClass} built ${input.text.length} characters with maxLength 600`);
      seen.add(input.text);
    }
    if (inputClass !== 'key') assert.ok(seen.size >= 5, `${inputClass} built only ${seen.size} distinct values in 60 draws`);
  }
  for (const inputClass of FREE_CLASSES) assert.equal(typeof typedInput(rng, inputClass).text, 'string', `${inputClass} needs no key`);
  // The classes the incidents were made of are in the corpus by name.
  const drawn = (inputClass) => new Set(Array.from({ length: 4000 }, () => typedInput(rng, inputClass).text));
  for (const value of ['Pr', 'x(x-5)', '2πr']) assert.ok(drawn('implicit').has(value), `implicit products include ${value}`);
  for (const value of ['1e999', '0x10', '1,000']) assert.ok(drawn('oddNumber').has(value), `odd numbers include ${value}`);
  for (const value of ['2x +', '(', '1/', '=']) assert.ok(drawn('partial').has(value), `partial entries include ${value}`);
  assert.ok([...drawn('latex')].some((value) => /\\frac\d\d/.test(value)), 'the editor\'s short \\frac12');
  assert.ok([...drawn('latex')].some((value) => /\\sqrt\[3\]\{/.test(value)), '\\sqrt[3]{}');

  for (const value of ['12 +', '2x -', '(x+1', 'x=', '3*', '1/', '\\frac{1}{', ')4', '2^', 'x\\cdot', '5,']) assert.equal(isUnfinished(value), true, value);
  for (const value of ['12', '2x-3', '(x+1)', 'x=4', '(2, 5]', '[-3, 5)', '\\left(x-5\\right)', '5.', '-7', '', 'x\\le 3']) assert.equal(isUnfinished(value), false, value);
  assert.equal(breakOf('12 +', 12), 'sign-after');
  assert.equal(breakOf('12\\times', '12'), 'product-sign-after');
  assert.equal(breakOf('*12', '12'), 'product-sign-before');
  assert.equal(breakOf('12^{', '12'), 'after:^{');
});

test('findings fold by signature, keep the smallest repro, and only an unlisted failure fails', () => {
  const finding = (signature, severity, repro) => ({ target: 'typedFields', property: 'p', severity, signature, message: signature, repro });
  const summary = summarizeFindings([
    finding('typedFields/p/new', 'fail', { text: 'a long repro of the same cause' }),
    finding('typedFields/p/new', 'fail', { text: 'short' }),
    finding('typedFields/p/listed', 'fail', {}),
    finding('typedFields/p/differ', 'report', {}),
  ], { 'typedFields/p/listed': {}, 'typedFields/p/gone': {} });
  assert.deepEqual(summary.failures.map((entry) => [entry.signature, entry.count, entry.repro.text]), [['typedFields/p/new', 2, 'short']]);
  assert.deepEqual(summary.known.map((entry) => entry.signature), ['typedFields/p/listed']);
  assert.deepEqual(summary.reports.map((entry) => entry.signature), ['typedFields/p/differ']);
  assert.deepEqual(summary.unmet, ['typedFields/p/gone']);
});

// ---------------------------------------------------------------------------
// Grader Fuzz Nightly, seeds 2026-12-02 and 2026-12-03 (issue #649).
// ---------------------------------------------------------------------------

const INHERITED_KEYS = ['constructor', 'toString', 'valueOf', 'hasOwnProperty', 'isPrototypeOf', '__proto__', '__defineGetter__', 'toLocaleString'];
const failuresOf = (found) => found.filter((finding) => finding.severity === 'fail').map((finding) => finding.signature);

test('found and fixed: a classification of "constructor" is marked wrong, not refused (systemsWorkspace, 2026-12-03)', async () => {
  // The night's repro, as the run printed it.
  const repro = { target: 'structuredWork', source: 'captured:path:systemsWorkspace', question: { type: 'systemsWorkspace', prompt: 'Solve and classify the system.', mode: 'linear', system: { m1: 2, b1: 1, m2: -1, b2: 7 } }, work: { x: '2', y: '5', classification: 'constructor' }, change: 'typed', at: 'classification', given: null };
  assert.deepEqual(failuresOf(await replayCase(repro)), []);
  // Every key an object inherits, in every mode that has the choice, and in
  // matrixLab, whose grader had the same lookup.
  const subjects = [
    [repro.question, repro.work],
    [{ type: 'systemsWorkspace', prompt: 'Solve.', mode: 'matrix' }, { x: '3', y: '1', classification: 'one' }],
    [{ type: 'systemsWorkspace', prompt: 'Solve.', mode: 'matrix3', matrix: { rows: [[1, 1, 1, 6], [0, 1, 1, 5], [0, 0, 1, 3]] } }, { x: '1', y: '2', z: '3', technologyUsed: true, classification: 'one' }],
    [{ type: 'matrixLab', mode: 'solve', prompt: 'Solve.', equations: ['2x - 3z = 4', '2x + y - 5z = -1', '3y - 4z = 2'] }, { A: [['2', '0', '-3'], ['2', '1', '-5'], ['0', '3', '-4']], B: ['4', '-1', '2'], classification: 'one', values: ['59/4', '12', '17/2'] }],
  ];
  for (const [question, work] of subjects) {
    for (const classification of INHERITED_KEYS) {
      const found = await replayCase({ ...repro, source: 'fixed', question, work: { ...work, classification } });
      assert.deepEqual(failuresOf(found), [], `${question.type} ${question.mode} / ${classification}`);
    }
  }
});

test('found and fixed: no table in a grader answers a student\'s "constructor" with what every object inherits', async () => {
  const relations = await import('../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs');
  const spatial = await import('../../functions/shared/toolMath/systemsWorkspace/spatialFeedback.mjs');
  const lmr = await import('../../functions/shared/toolMath/representationBridge/lmrProcessVerify.mjs');
  for (const key of INHERITED_KEYS) {
    // "1 constructor 2" is not a statement: it was read as one that holds
    // (Object is callable, and answers every comparison with an object).
    assert.equal(relations.constantRelationTruth({ expressions: ['1', '2'], relations: [key] }), null, key);
    assert.equal(relations.reverseRelation(key), key, `${key}: an unknown relation is returned as it is, as text`);
    assert.equal(relations.relationStateToLatex({ branches: [{ expressions: ['x', '2'], relations: [key] }] }).includes('native code'), false, key);
    // The three-plane feedback wrote a function's source into its sentence.
    assert.deepEqual(spatial.describePlaneRelationships({ '1-2': key }, 2), ['Planes 1 and 2 —.'], key);
    // A process log entry naming it as its method threw before it was marked.
    const env = { valid: true, offered: [], evaluations: new Map() };
    let marked;
    assert.doesNotThrow(() => { marked = lmr.cachedEvaluation({ strategy: key, from: 'given', target: key }, { facts: {} }, env); }, key);
    assert.deepEqual([marked.usable, marked.problems], [false, ['unknown-strategy']], key);
  }
  assert.equal(relations.constantRelationTruth({ expressions: ['1', '2'], relations: ['<'] }), true, 'a real statement still reads');
  assert.equal(relations.reverseRelation('<='), '>=');
  assert.deepEqual(spatial.describePlaneRelationships({ '1-2': 'line' }, 2), ['Planes 1 and 2 meet in a line.']);
});

test('graphing2 (2026-12-02, 2026-12-03): text where a point was plotted is refused and never right, and the harness reports it as a broken shape', async () => {
  const structuredWork = await loadTarget('structuredWork');
  const question = { type: 'graphing2', prompt: 'Graph y = 2x + 1 using two points.', mode: 'slopeIntercept', line: { m: 2, b: 1 }, graphBounds: { xMin: -6, xMax: 6, yMin: -8, yMax: 10 }, tolerance: 0.12 };
  const right = { points: [[0, 1], [2, 5]] };
  assert.equal(gradeToolWork({ toolId: 'graphing2', question, work: right }).isCorrect, true);

  // What the two nights printed (`points` a number), and what really failed
  // them: a plotted coordinate replaced by text. graphing2 has no typed box;
  // its tool sends pairs of finite numbers only. Its grader refuses anything
  // else, by design, and the browser then records no attempt
  // (tests/tools/graphing2SharedGrading.test.mjs,
  // ungradableSharedWorkRecordsNoAttempt.test.mjs). It never throws, and it
  // never marks such work right.
  const unsendable = [{ points: 3 }, { points: 0 }, { points: true }, { points: 'constructor' }, { points: [[0, 'xyz'], [2, 5]] }, { points: [[0, 1], ['constructor', 5]] }, { points: [[0, 1], [2, '5']] }];
  for (const work of unsendable) {
    let result;
    assert.doesNotThrow(() => { result = gradeToolWork({ toolId: 'graphing2', question, work }); }, JSON.stringify(work));
    assert.deepEqual([result.graded, result.reason, result.isCorrect], [false, 'malformed-response', false], JSON.stringify(work));
    assert.equal(structuredWork.changeKindOf('graphing2', { work, change: 'typed' }), 'shape', `${JSON.stringify(work)} is not work the tool can send`);
    const found = await replayCase({ target: 'structuredWork', source: 'fixed', question, work, change: structuredWork.changeKindOf('graphing2', { work, change: 'typed' }), at: 'points.#.#', given: null });
    assert.deepEqual(failuresOf(found), [], JSON.stringify(work));
    assert.deepEqual(found.map((finding) => [finding.property, finding.severity]), [['typed-value-readable', 'report']], 'still counted and listed');
  }
  // A plotted number changed to another number is work the tool can send:
  // still `typed`, still held to the property. So is every other tool's work.
  assert.equal(structuredWork.changeKindOf('graphing2', { work: { points: [[0, 1], [2, 7]] }, change: 'typed' }), 'typed');
  assert.equal(structuredWork.changeKindOf('graphing2', { work: {}, change: 'typed' }), 'typed');
  assert.equal(structuredWork.changeKindOf('systemsWorkspace', { work: { points: 3 }, change: 'typed' }), 'typed');
  assert.equal(structuredWork.changeKindOf('constructor', { work: { points: 3 }, change: 'typed' }), 'typed');
  assert.equal(structuredWork.changeKindOf('graphing2', { work: { points: 3 }, change: 'shape' }), 'shape');
});

test('a signature met by a reported case and a failing case is a failure, and shows the failing case', () => {
  const finding = (severity, repro) => ({ target: 'structuredWork', property: 'p', severity, signature: 'structuredWork/p/tool', message: `${severity} ${JSON.stringify(repro)}`, repro });
  const failing = { work: { points: [[0, 'xyz'], [2, 5]] }, change: 'typed' };
  const reported = { work: { points: 3 }, change: 'shape' };
  // The failing case first, then a smaller reported one: the nights of
  // 2026-12-02 and 2026-12-03 printed the reported case as the failure's repro.
  for (const order of [[failing, reported], [reported, failing], [reported, failing, reported]]) {
    const summary = summarizeFindings(order.map((repro) => finding(repro === failing ? 'fail' : 'report', repro)));
    assert.deepEqual(summary.failures.map((entry) => [entry.count, entry.repro, entry.message]), [[order.length, failing, `fail ${JSON.stringify(failing)}`]]);
    assert.deepEqual(summary.reports, []);
  }
  // Reported cases alone stay a report, with the smallest of them.
  const onlyReports = summarizeFindings([finding('report', { work: { points: 'a much longer reported case than the other one' }, change: 'shape' }), finding('report', reported)]);
  assert.deepEqual([onlyReports.failures.length, onlyReports.reports.map((entry) => entry.repro)], [0, [reported]]);
});

test('found and fixed: a box that asks for a form is modelled with the rule its screen applies', async () => {
  // The nights of 22, 23 and 24 December 2026 failed on these five, each a
  // right value not written in the form its box asks for. The screen and the
  // server both refuse it; the harness's screen had left the form rule out, so
  // it reported a disagreement no student could meet. It met one only on a
  // night whose seed drew such an entry.
  const box = (answerForm, expected) => ({ id: 'answer', label: 'Answer', inputProfile: 'expression', answerForm, expected });
  const entries = [
    [box('fraction', '13/3'), 'x=13/3'],
    [box('fraction', '63/100'), '0.63'],
    [box('fraction', '30/100'), '0.3'],
    [box('complexStandardForm', '0+(11)*i'), '\\text{0+(11)*i}'],
    [box('complexStandardForm', '-4+(12)*i'), '\\frac{-4+(12)*i}{1}'],
  ];
  const failuresOf = async (field, text, inputClass) => (await replayCase({ target: 'typedFields', source: 'fixed', field, input: { text, inputClass, detail: null } }))
    .filter((finding) => finding.severity === 'fail').map((finding) => finding.signature);
  for (const [field, text] of entries) {
    assert.deepEqual(await failuresOf(field, text, 'keyMutation'), [], `${text} for ${field.expected}`);
    // The box's own key is still right on the screen and on the server.
    assert.deepEqual(await failuresOf(field, field.expected, 'key'), [], `the key ${field.expected}`);
  }
});
