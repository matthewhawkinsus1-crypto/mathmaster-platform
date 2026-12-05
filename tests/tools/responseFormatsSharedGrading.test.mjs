/*
 * ANSWER FORMATS (responseFormats) — THE SHARED GRADER.
 * docs/platform/RESPONSE_FORMATS_TOOL.md, "Grading".
 *
 * One grader marks STAAR's four non-multiple-choice formats on the device and
 * on the server. What it must hold:
 *   - right work is correct (score 1); wrong work is wrong;
 *   - all or nothing by default; `partialCredit: "perPart"` scores a complete
 *     answer by the share of its parts that are right;
 *   - STAAR scores a partly completed answer as not complete: score 0 under
 *     either rule (and in multiselect, more selections than asked too);
 *   - work goes through the tool-response contract intact, whatever the
 *     author named a drop-down, box or row (the contract drops keys such as
 *     "solution": ids are values in the work, never keys);
 *   - malformed or hostile work never throws: it is read as no answer.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import responseFormatsGrader from '../../functions/shared/serverGrading/tools/responseFormats.mjs';
import declaration from '../../functions/shared/serverGrading/declarations/responseFormats.mjs';
import { TOOL_GRADERS } from '../../functions/shared/serverGrading/toolGraders.mjs';
import { GRADING_MANIFEST } from '../../functions/shared/serverGrading/gradingManifest.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { GRADING_AUTHORITY } from '../../functions/shared/serverGrading/gradingAuthority.mjs';
import {
  RESPONSE_FORMAT_MODES,
  readResponseFormatsQuestion,
  responseFormatsDisplayOrder,
  responseFormatsKeyWork,
  responseFormatsWork,
  validateResponseFormatsQuestion,
} from '../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';
import { buildResponseFormatsReview } from '../../src/tools/shared/reviews/responseFormatsReview.js';
import { attemptInputsFromGrading } from '../../functions/shared/serverGrading/gradingResult.mjs';
import { recordQuestionAttempt } from '../../functions/shared/attemptPolicy.mjs';
import { sanitizeWorkspaceDraftValue } from '../../functions/shared/workspaceDraftSchema.mjs';
import { withChoicePair } from '../../functions/shared/toolMath/responseFormats/responseFormatsModel.mjs';

const grade = (question, work) => responseFormatsGrader.grade(question, work);
// Through the bytes the server reads: serialized and bounded by the tool-response contract.
const gradeAsSent = (question, work) => gradeWorkWithGrader({ grader: responseFormatsGrader, question, work });

const MULTI = Object.freeze({
  type: 'responseFormats', mode: 'multiselect', prompt: 'Which are true?',
  options: [{ id: 'a', label: 'slope −2/3' }, { id: 'b', label: 'y-intercept (0, 2)' }, { id: 'c', label: 'x-intercept (2, 0)' }, { id: 'd', label: 'rises' }, { id: 'e', label: 'slope 3/2' }],
  correctChoices: ['a', 'b'], selectCount: 2,
});
const INLINE = Object.freeze({
  type: 'responseFormats', mode: 'inlineChoice', prompt: 'Solve 3(v + 2) = 2(v − 9).',
  sentences: ['The solution is v = [[solution]].', 'The equation has [[count]].'],
  dropdowns: [
    { id: 'solution', options: ['-24', '-12', '-3', '24'], correctOption: '-24' },
    { id: 'count', options: ['exactly one solution', 'no solution', 'infinitely many solutions'], correctOption: 'exactly one solution' },
  ],
});
const TILES = Object.freeze({
  type: 'responseFormats', mode: 'tileBoxes', prompt: 'Range of y.',
  tiles: [{ id: '0', label: '0' }, { id: '16', label: '16' }, { id: '400', label: '400' }, { id: 'le', label: '≤' }, { id: 'lt', label: '<' }],
  reuseTiles: true,
  lines: ['[[low]] [[op1]] $y$ [[op2]] [[high]]'],
  boxes: [{ id: 'low', correctTile: '0' }, { id: 'op1', correctTile: 'le' }, { id: 'op2', correctTile: 'le' }, { id: 'high', correctTile: '400' }],
});
const FRACTION = Object.freeze({
  type: 'responseFormats', mode: 'tileBoxes', prompt: 'Slope of 5x + 2y = 8.',
  tiles: [{ id: 'n5', label: '-5' }, { id: 'p5', label: '5' }, { id: 'p2', label: '2' }, { id: 'n2', label: '-2' }],
  lines: ['slope = [[frac:num/den]]'],
  boxes: [{ id: 'num', correctTile: 'n5' }, { id: 'den', correctTile: 'p2' }],
  acceptedPlacements: [{ num: 'p5', den: 'n2' }],
});
const TABLE = Object.freeze({
  type: 'responseFormats', mode: 'matchTable', prompt: 'x + y = 5 and 2x − y = 1.',
  rowHeader: 'Ordered Pair',
  columns: ['In the solution set', 'Not in the solution set'],
  rows: [
    { id: 'r1', label: '(2, 3)', correctColumn: 'In the solution set' },
    { id: 'r2', label: '(0, 5)', correctColumn: 'Not in the solution set' },
    { id: 'r3', label: '(1, 1)', correctColumn: 'Not in the solution set' },
    { id: 'r4', label: '(4, 1)', correctColumn: 'Not in the solution set' },
  ],
});
const SAMPLES = { multiselect: MULTI, inlineChoice: INLINE, tileBoxes: TILES, matchTable: TABLE };

test('the declaration, the grader and the model name the same four modes, all server graded', () => {
  assert.deepEqual(Object.keys(declaration.modes), [...RESPONSE_FORMAT_MODES]);
  assert.deepEqual(responseFormatsGrader.problems, []);
  assert.equal(TOOL_GRADERS.responseFormats, responseFormatsGrader);
  assert.equal(GRADING_MANIFEST.responseFormats, declaration);
  Object.values(declaration.modes).forEach((mode) => assert.equal(mode.authority, GRADING_AUTHORITY.SHARED_SERVER));
});

test('every sample question is valid, and its own key work is correct with score 1', () => {
  for (const [mode, question] of [...Object.entries(SAMPLES), ['fraction', FRACTION]]) {
    assert.deepEqual(validateResponseFormatsQuestion(question), [], mode);
    const work = responseFormatsKeyWork(readResponseFormatsQuestion(question));
    const result = gradeAsSent(question, work);
    assert.equal(result.graded, true, mode);
    assert.equal(result.isCorrect, true, mode);
    assert.equal(result.isComplete, true, mode);
    assert.equal(result.score, 1, mode);
  }
});

test('multiselect: exactly the two keys is right; any other complete pair is wrong and all or nothing scores 0', () => {
  assert.equal(grade(MULTI, { selected: ['b', 'a'] }).isCorrect, true, 'order does not matter');
  const half = grade(MULTI, { selected: ['a', 'c'] });
  assert.equal(half.isCorrect, false);
  assert.equal(half.isComplete, true);
  assert.equal(half.score, 0, 'all or nothing by default');
  assert.equal(grade(MULTI, { selected: ['c', 'd'] }).score, 0);
});

test('multiselect perPart: a complete answer earns the share of correct selections', () => {
  const question = { ...MULTI, partialCredit: 'perPart' };
  assert.equal(grade(question, { selected: ['a', 'c'] }).score, 0.5);
  assert.equal(grade(question, { selected: ['c', 'd'] }).score, 0);
  assert.equal(grade(question, { selected: ['a', 'b'] }).score, 1);
});

test('multiselect: fewer or more selections than asked is not complete and scores 0, whatever the rule', () => {
  for (const partialCredit of ['none', 'perPart']) {
    const question = { ...MULTI, partialCredit };
    for (const selected of [[], ['a'], ['a', 'b', 'c'], ['a', 'b', 'c', 'd', 'e']]) {
      const result = grade(question, { selected });
      assert.equal(result.isComplete, false, `${partialCredit} ${selected}`);
      assert.equal(result.isCorrect, false, `${partialCredit} ${selected}`);
      assert.equal(result.score, 0, `${partialCredit} ${selected}`);
    }
  }
  // A repeated or unknown id is not a selection, and an unknown id is not "complete" either.
  assert.equal(grade(MULTI, { selected: ['a', 'a'] }).isComplete, false);
  assert.equal(grade(MULTI, { selected: ['a', 'b', 'zzz'] }).isComplete, false);
});

test('inline choice: each drop-down is its own part; perPart scores the share, all or nothing 0', () => {
  const work = (solution, count) => ({ choices: [['solution', solution], ['count', count]] });
  assert.equal(grade(INLINE, work('1', '1')).isCorrect, true);
  const oneWrong = grade(INLINE, work('2', '1'));
  assert.equal(oneWrong.isCorrect, false);
  assert.deepEqual(oneWrong.parts.map((part) => part.isCorrect), [false, true]);
  assert.equal(oneWrong.score, 0);
  assert.equal(grade({ ...INLINE, partialCredit: 'perPart' }, work('2', '1')).score, 0.5);
  const incomplete = grade({ ...INLINE, partialCredit: 'perPart' }, { choices: [['solution', '1']] });
  assert.equal(incomplete.isComplete, false);
  assert.equal(incomplete.score, 0, 'a right part in an incomplete answer still earns nothing');
});

test('an id an author may well write ("solution", "score", "correct") survives the tool-response contract', () => {
  const question = {
    ...INLINE,
    sentences: ['[[solution]] [[score]] [[correct]]'],
    dropdowns: ['solution', 'score', 'correct'].map((id) => ({ id, options: ['yes', 'no'], correctOption: 'yes' })),
  };
  assert.deepEqual(validateResponseFormatsQuestion(question), []);
  const state = { choices: { solution: '1', score: '1', correct: '1' } };
  const result = gradeAsSent(question, responseFormatsWork('inlineChoice', state));
  assert.equal(result.isCorrect, true, 'the device sends pairs, which the contract keeps');
  assert.equal(gradeToolWork({ toolId: 'responseFormats', question, work: responseFormatsWork('inlineChoice', state) }).isCorrect, true, 'and the server agrees');
});

test('a draft holding an id named like a key ("solution", "score") is kept by the server backup', () => {
  // The tool's draft holds [id, choice] pairs: an object keyed by these ids is refused whole.
  let pairs = withChoicePair([], 'solution', '1');
  pairs = withChoicePair(pairs, 'score', '2');
  pairs = withChoicePair(pairs, 'solution', '3');
  assert.deepEqual(pairs, [['score', '2'], ['solution', '3']]);
  assert.deepEqual(withChoicePair(pairs, 'score', ''), [['solution', '3']], 'an empty choice removes the pair');
  const record = { choices: pairs };
  assert.equal(sanitizeWorkspaceDraftValue(record).ok, true, 'the pairs are kept');
  assert.equal(sanitizeWorkspaceDraftValue({ choices: { solution: '3' } }).reason, 'forbidden-key', 'the keyed shape the tool does not use would be refused');
});

test('ids that would set a prototype are refused by Pre-Flight', () => {
  for (const id of ['__proto__', 'constructor', 'prototype']) {
    const errors = validateResponseFormatsQuestion({ ...INLINE, sentences: [`[[${id}]] [[count]]`], dropdowns: [{ ...INLINE.dropdowns[0], id }, INLINE.dropdowns[1]] });
    assert.ok(errors.some((error) => error.includes(id)), id);
  }
});

test('tiles: the inequality 0 ≤ y ≤ 400 with reusable tiles; one wrong box is wrong, an empty box incomplete', () => {
  const work = (low, op1, op2, high) => ({ placements: [['low', low], ['op1', op1], ['op2', op2], ['high', high]] });
  assert.equal(grade(TILES, work('0', 'le', 'le', '400')).isCorrect, true, 'the same ≤ tile is used twice');
  const strict = grade(TILES, work('0', 'lt', 'le', '400'));
  assert.equal(strict.isCorrect, false);
  assert.equal(strict.score, 0);
  assert.deepEqual(strict.parts.map((part) => part.isCorrect), [true, false, true, true]);
  assert.equal(grade({ ...TILES, partialCredit: 'perPart' }, work('0', 'lt', 'le', '400')).score, 0.75);
  const empty = grade({ ...TILES, partialCredit: 'perPart' }, { placements: [['low', '0'], ['op1', 'le'], ['op2', 'le']] });
  assert.equal(empty.isComplete, false);
  assert.equal(empty.score, 0);
  assert.equal(grade(TILES, work('400', 'le', 'le', '0')).isCorrect, false, 'the boxes are ordered');
});

test('tiles: a fraction box accepts the key and an authored equivalent, nothing else', () => {
  const work = (num, den) => ({ placements: [['num', num], ['den', den]] });
  assert.equal(grade(FRACTION, work('n5', 'p2')).isCorrect, true);
  assert.equal(grade(FRACTION, work('p5', 'n2')).isCorrect, true, 'acceptedPlacements');
  assert.equal(grade(FRACTION, work('p5', 'p2')).isCorrect, false);
  assert.equal(grade(FRACTION, work('n5', 'n2')).isCorrect, false, 'half of each accepted answer is not an answer');
});

test('tiles: correctTiles lists several right tiles for one box', () => {
  const question = { ...TILES, boxes: [{ id: 'low', correctTile: '0' }, { id: 'op1', correctTiles: ['le', 'lt'] }, { id: 'op2', correctTile: 'le' }, { id: 'high', correctTile: '400' }] };
  assert.equal(grade(question, { placements: [['low', '0'], ['op1', 'lt'], ['op2', 'le'], ['high', '400']] }).isCorrect, true);
});

test('single-use tiles: Pre-Flight refuses a key no placement can reach, and the key work uses each tile once', () => {
  const question = {
    type: 'responseFormats', mode: 'tileBoxes', prompt: 'p',
    tiles: [{ id: 'a', label: 'a' }, { id: 'b', label: 'b' }, { id: 'c', label: 'c' }],
    lines: ['[[x]] [[y]] [[z]]'],
    boxes: ['x', 'y', 'z'].map((id) => ({ id, correctTiles: ['a', 'b'] })),
  };
  assert.ok(validateResponseFormatsQuestion(question).some((error) => /no placement fills every box/.test(error)), 'three boxes sharing two tiles');
  // Reachable only by choosing well: x takes a or b, y only a, z c. Greedy box order would take a for x.
  const reachable = { ...question, boxes: [{ id: 'x', correctTiles: ['a', 'b'] }, { id: 'y', correctTile: 'a' }, { id: 'z', correctTile: 'c' }] };
  assert.deepEqual(validateResponseFormatsQuestion(reachable), []);
  const key = responseFormatsKeyWork(readResponseFormatsQuestion(reachable));
  assert.deepEqual(key.placements, [['x', 'b'], ['y', 'a'], ['z', 'c']]);
  assert.equal(grade(reachable, key).isCorrect, true);
});

test('an option or column id longer than a draft keeps is refused', () => {
  const long = 'x'.repeat(41);
  assert.ok(validateResponseFormatsQuestion({ ...INLINE, dropdowns: [{ ...INLINE.dropdowns[0], options: [{ id: long, label: '-24' }, { id: 'b', label: '-12' }], correctOption: long }, INLINE.dropdowns[1]] }).some((error) => /option id/.test(error)));
  assert.ok(validateResponseFormatsQuestion({ ...TABLE, columns: [{ id: long, label: 'In' }, { id: 'out', label: 'Out' }], rows: TABLE.rows.map((row) => ({ ...row, correctColumn: 'out' })) }).some((error) => /column id/.test(error)));
});

test('tiles: a single-use tile placed in two boxes (only a tampered response can) counts in the first only', () => {
  const question = { ...FRACTION, acceptedPlacements: [] };
  const result = grade(question, { placements: [['num', 'n5'], ['den', 'n5']] });
  assert.equal(result.isComplete, false);
  assert.equal(result.parts[1].response, '');
});

test('match table: every row its column; one wrong row is wrong; an empty row is not complete', () => {
  const work = (...columns) => ({ rows: columns.map((column, index) => [`r${index + 1}`, column]) });
  assert.equal(grade(TABLE, work('c1', 'c2', 'c2', 'c2')).isCorrect, true);
  const wrong = grade(TABLE, work('c1', 'c1', 'c2', 'c2'));
  assert.equal(wrong.isCorrect, false);
  assert.equal(wrong.score, 0);
  assert.equal(grade({ ...TABLE, partialCredit: 'perPart' }, work('c1', 'c1', 'c2', 'c2')).score, 0.75);
  const partial = grade({ ...TABLE, partialCredit: 'perPart' }, { rows: [['r1', 'c1'], ['r2', 'c2'], ['r3', 'c2']] });
  assert.equal(partial.isComplete, false, 'STAAR: a partly filled table counts as unanswered');
  assert.equal(partial.score, 0);
});

/*
 * What the gradebook RECORDS, not only the score: the attempt policy keeps the
 * larger of the score and the parts' own credit, so all-or-nothing parts must
 * carry no credit until the whole answer is right (a 3-of-4 table was
 * recorded at 75% before responseFormatsRecordedParts).
 */
const recorded = (question, work) => {
  const result = grade(question, work);
  const inputs = attemptInputsFromGrading(result);
  return recordQuestionAttempt({ record: null, ...inputs, maximumAttempts: 3 }).record.partialCredit;
};

test('the recorded partial credit follows the rule: all or nothing records 0, perPart the share, incomplete 0', () => {
  const threeOfFour = { placements: [['low', '0'], ['op1', 'lt'], ['op2', 'le'], ['high', '400']] };
  assert.equal(recorded(TILES, threeOfFour), 0, 'all or nothing: 3 of 4 boxes records 0');
  assert.equal(recorded({ ...TILES, partialCredit: 'perPart' }, threeOfFour), 75);
  assert.equal(recorded({ ...TILES, partialCredit: 'perPart' }, { placements: [['low', '0'], ['op1', 'le'], ['op2', 'le']] }), 0, 'incomplete records 0');
  assert.equal(recorded(MULTI, { selected: ['a', 'c'] }), 0);
  assert.equal(recorded({ ...MULTI, partialCredit: 'perPart' }, { selected: ['a', 'c'] }), 50);
  assert.equal(recorded(TABLE, { rows: [['r1', 'c1'], ['r2', 'c1'], ['r3', 'c2'], ['r4', 'c2']] }), 0);
  assert.equal(recorded(TABLE, { rows: [['r1', 'c1'], ['r2', 'c2'], ['r3', 'c2'], ['r4', 'c2']] }), 100);
  // The ✓ / ✗ of each part is kept for the screen whatever its credit.
  assert.deepEqual(grade(TILES, threeOfFour).parts.map((part) => part.isCorrect), [true, false, true, true]);
});

test('a part\'s label and recorded response are plain words, not $…$ source', () => {
  const question = { ...TABLE, rows: TABLE.rows.map((row) => ({ ...row, label: `$${row.label}$` })) };
  const result = grade(question, { rows: [['r1', 'c1']] });
  assert.equal(result.parts[0].label, '(2, 3)');
  assert.equal(grade(MULTI, { selected: ['a', 'b'] }).parts[0].response, 'slope −2/3 | y-intercept (0, 2)');
});

test('a question Pre-Flight would reject is not graded', () => {
  const result = grade({ ...MULTI, correctChoices: ['a'] }, { selected: ['a'] });
  assert.equal(result.graded, false);
  assert.equal(result.reason, 'invalid-question');
});

test('Pre-Flight names what is wrong with each broken question', () => {
  const cases = [
    [{ ...MULTI, correctChoices: ['a', 'zz'] }, /correctChoices/],
    [{ ...MULTI, selectCount: 3 }, /selectCount/],
    [{ ...MULTI, options: MULTI.options.slice(0, 2) }, /at least 3/],
    [{ ...MULTI, correctChoices: ['a'], selectCount: 1 }, /multiple choice/],
    [{ ...INLINE, sentences: ['[[solution]] only'] }, /not placed in the text/],
    [{ ...INLINE, sentences: ['[[solution]] [[count]] [[extra]]'] }, /no drop-down has that id/],
    [{ ...INLINE, dropdowns: [{ ...INLINE.dropdowns[0], correctOption: 'nope' }, INLINE.dropdowns[1]] }, /correctOption/],
    [{ ...INLINE, dropdowns: [{ ...INLINE.dropdowns[0], options: ['-24'] }, INLINE.dropdowns[1]] }, /at least 2 options/],
    [{ ...TILES, reuseTiles: false }, /single-use/],
    [{ ...TILES, boxes: TILES.boxes.slice(0, 3) }, /not placed|no box has/],
    [{ ...TILES, boxes: [{ id: 'low', correctTile: 'nine' }, ...TILES.boxes.slice(1)] }, /correctTile/],
    [{ ...FRACTION, acceptedPlacements: [{ num: 'p5' }] }, /acceptedPlacements/],
    [{ ...TABLE, rows: [{ ...TABLE.rows[0], correctColumn: 'Maybe' }, ...TABLE.rows.slice(1)] }, /correctColumn/],
    [{ ...TABLE, columns: ['Only one'] }, /at least 2 `columns`/],
    [{ ...TABLE, partialCredit: 'half' }, /partialCredit/],
  ];
  for (const [question, pattern] of cases) {
    const errors = validateResponseFormatsQuestion(question);
    assert.ok(errors.some((error) => pattern.test(error)), `${pattern}: ${errors.join(' | ') || 'no error'}`);
  }
});

test('the solution review states the key and is null for a question that cannot be graded', () => {
  const review = buildResponseFormatsReview(TILES);
  assert.ok(review);
  assert.deepEqual(review.items.map((item) => item.value), ['0', '≤', '≤', '400']);
  const table = buildResponseFormatsReview(TABLE);
  assert.deepEqual(table.items.map((item) => item.value), ['In the solution set', 'Not in the solution set', 'Not in the solution set', 'Not in the solution set']);
  assert.match(buildResponseFormatsReview(FRACTION).why, /accepted/);
  assert.equal(buildResponseFormatsReview({ ...MULTI, correctChoices: [] }), null);
});

/* --------------------------------------------------------- malformed work */

const HOSTILE = [
  null, undefined, 0, 1, -1, NaN, Infinity, '', 'a', [], [[]], {}, true, false,
  { selected: null }, { selected: 'a,b' }, { selected: [null, undefined, {}, [], 1, NaN] }, { selected: Array(5000).fill('a') },
  { choices: null }, { choices: 'x' }, { choices: [[]] }, { choices: [[null, null]] }, { choices: [['solution']] }, { choices: [{ solution: '1' }] },
  { choices: { solution: { toString: 1 } } }, { choices: JSON.parse('{"__proto__": {"polluted": 1}, "solution": "1"}') },
  { placements: [[['low'], ['0']]] }, { placements: [['low', { id: '0' }]] }, { placements: Array(9999).fill(['low', '0']) },
  { placements: { low: 0, op1: NaN } }, { rows: [['r1']] }, { rows: { r1: ['c1'] } }, { rows: 'r1:c1' },
  { selected: ['a', 'c'], choices: [['solution', '1']], placements: [['low', '0']], rows: [['r1', 'c1']] },
  JSON.parse('{"constructor": {"prototype": {"x": 1}}}'),
];

test('malformed and hostile work never throws, on the device or through the server contract', () => {
  for (const question of [...Object.values(SAMPLES), FRACTION]) {
    for (const work of HOSTILE) {
      for (const run of [() => grade(question, work), () => gradeAsSent(question, work), () => gradeToolWork({ toolId: 'responseFormats', question, work })]) {
        let result;
        assert.doesNotThrow(() => { result = run(); }, `${question.mode}: ${JSON.stringify(work)?.slice(0, 80)}`);
        assert.equal(typeof result, 'object');
        if (result.graded) {
          assert.ok(result.score >= 0 && result.score <= 1);
          assert.equal(result.isCorrect, false, `${question.mode}: hostile work is never correct (${JSON.stringify(work)?.slice(0, 80)})`);
        }
      }
    }
  }
  assert.equal(({}).polluted, undefined, 'no prototype was polluted');
});

// A small deterministic PRNG so a failure names its seed.
const rng = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};

test('a seeded fuzz of random work and random questions never throws and never marks junk correct', () => {
  const next = rng(20261205);
  const pickOne = (list) => list[Math.floor(next() * list.length)];
  const atoms = ['a', 'b', 'c', '1', '2', 'le', '0', '400', 'r1', 'c1', 'c2', 'n5', 'p2', 'solution', 'count', '', null, 7, {}, [], '__proto__', 'x'.repeat(2000)];
  const randomValue = (depth = 0) => {
    const roll = next();
    if (depth > 3 || roll < 0.45) return pickOne(atoms);
    if (roll < 0.75) return Array.from({ length: Math.floor(next() * 6) }, () => randomValue(depth + 1));
    return Object.fromEntries(Array.from({ length: Math.floor(next() * 4) }, () => [String(pickOne(atoms)), randomValue(depth + 1)]));
  };
  const fields = ['selected', 'choices', 'placements', 'rows'];
  for (let index = 0; index < 4000; index += 1) {
    const base = pickOne([...Object.values(SAMPLES), FRACTION]);
    // A fifth of the cases break the QUESTION instead.
    const question = next() < 0.2 ? { ...base, [pickOne(['options', 'dropdowns', 'tiles', 'boxes', 'rows', 'columns', 'lines', 'sentences', 'correctChoices', 'selectCount', 'acceptedPlacements'])]: randomValue() } : base;
    const work = Object.fromEntries(fields.filter(() => next() < 0.6).map((field) => [field, randomValue()]));
    let device;
    let server;
    assert.doesNotThrow(() => { device = gradeAsSent(question, work); server = gradeToolWork({ toolId: 'responseFormats', question, work }); }, `case ${index}`);
    assert.equal(device.graded, server.graded, `case ${index}: device and server agree whether it is graded`);
    if (device.graded) {
      assert.equal(device.isCorrect, server.isCorrect, `case ${index}: device and server agree`);
      assert.equal(device.score, server.score, `case ${index}`);
    }
  }
});

/* ------------------------------------------------ review fixes (PR #709 review) */

// The id a student's work carries for the option drawn with this label.
const idForLabel = (list, label) => list.find((entry) => entry.label === label)?.id;

test('a key names the option with that LABEL: numeric options in any order are never read by position', () => {
  // Plain-string options get positional ids ("1", "2", …). A key "3" used to
  // resolve to the THIRD option ("7") before the option labelled "3", so a
  // student who chose 3 was marked wrong and one who chose 7 was marked right.
  const dropdown = {
    type: 'responseFormats', mode: 'inlineChoice', prompt: 'Solve x + 2 = 5.', sentence: '$x =$ [[ans]]',
    dropdowns: [{ id: 'ans', options: ['3', '5', '7', '10'], correctOption: '3' }],
  };
  assert.deepEqual(validateResponseFormatsQuestion(dropdown), []);
  const model = readResponseFormatsQuestion(dropdown);
  const right = gradeAsSent(dropdown, { choices: [['ans', idForLabel(model.dropdowns[0].options, '3')]] });
  assert.equal(right.isCorrect, true, 'choosing 3 is right');
  assert.equal(gradeAsSent(dropdown, { choices: [['ans', idForLabel(model.dropdowns[0].options, '7')]] }).isCorrect, false, 'choosing 7 is wrong');

  const multi = { type: 'responseFormats', mode: 'multiselect', prompt: 'Which are solutions?', options: ['5', '1', '2', '7'], correctChoices: ['1', '2'], selectCount: 2 };
  const multiModel = readResponseFormatsQuestion(multi);
  assert.equal(gradeAsSent(multi, { selected: [idForLabel(multiModel.options, '1'), idForLabel(multiModel.options, '2')] }).isCorrect, true, '1 and 2 are right');
  assert.equal(gradeAsSent(multi, { selected: [idForLabel(multiModel.options, '5'), idForLabel(multiModel.options, '1')] }).isCorrect, false, '5 and 1 are wrong');

  const table = { type: 'responseFormats', mode: 'matchTable', prompt: 'p', columns: ['c2', 'c1'], rows: [{ id: 'p', label: 'P', correctColumn: 'c1' }, { id: 'q', label: 'Q', correctColumn: 'c2' }] };
  const tableModel = readResponseFormatsQuestion(table);
  assert.equal(gradeAsSent(table, { rows: [['p', idForLabel(tableModel.columns, 'c1')], ['q', idForLabel(tableModel.columns, 'c2')]] }).isCorrect, true, 'column headings named c1/c2 are read as headings');
});

test('a key matching one option\'s id and a different option\'s label is refused, not guessed', () => {
  const question = {
    type: 'responseFormats', mode: 'multiselect', prompt: 'p',
    options: [{ id: 'a', label: 'b' }, { id: 'b', label: 'c' }, { id: 'c', label: 'd' }, { id: 'd', label: 'e' }],
    correctChoices: ['a', 'b'], selectCount: 2,
  };
  assert.ok(validateResponseFormatsQuestion(question).some((error) => /names option id "b" and the label of a different option/.test(error)));
  // A key written without the $…$ of its option is matched to that option.
  const typeset = { type: 'responseFormats', mode: 'inlineChoice', prompt: 'p', sentence: '[[a]]', dropdowns: [{ id: 'a', options: ['$3$', '$5$', '$7$'], correctOption: '3' }] };
  assert.deepEqual(validateResponseFormatsQuestion(typeset), []);
  assert.equal(readResponseFormatsQuestion(typeset).dropdowns[0].correct, '1');
});

test('tampered duplicates are refused: a repeated selection or a part answered twice is not an answer', () => {
  assert.equal(gradeAsSent(MULTI, { selected: ['a', 'a', 'b'] }).score, 0, 'a repeated selection is too many');
  assert.equal(gradeAsSent(MULTI, { selected: ['a', 'a', 'b'] }).isComplete, false);
  const twice = gradeAsSent(TABLE, { rows: [['r1', 'c1'], ['r1', 'c2'], ['r2', 'c2'], ['r3', 'c2'], ['r4', 'c2']] });
  assert.equal(twice.isComplete, false, 'a row answered twice is not answered');
  assert.equal(twice.score, 0);
  const tilesTwice = gradeAsSent(TILES, { placements: [['low', '0'], ['low', '16'], ['op1', 'le'], ['op2', 'le'], ['high', '400']] });
  assert.equal(tilesTwice.isComplete, false);
});

test('the student\'s copy (keys split off) still draws: every mode reads without its key, and keeps its count', () => {
  for (const [mode, question] of [...Object.entries(SAMPLES), ['fraction', FRACTION]]) {
    const { selectCount: _drop, ...noCount } = question;
    const authored = mode === 'multiselect' ? noCount : question;
    const publicQuestion = JSON.parse(JSON.stringify(authored, (key, value) => (/^(correct[A-Z]|accepted[A-Z])/.test(key) ? undefined : value)));
    const studentView = readResponseFormatsQuestion(publicQuestion, { allowKeyless: true });
    if (mode === 'multiselect') {
      // Without an authored selectCount the count came from the key, and the
      // key is not on the student's copy: the compiler now writes it.
      assert.ok(studentView.errors.length > 0, 'an uncompiled multiselect with no selectCount cannot say how many');
      const counted = readResponseFormatsQuestion({ ...publicQuestion, selectCount: 2 }, { allowKeyless: true });
      assert.deepEqual(counted.errors, [], mode);
      assert.equal(counted.selectCount, 2);
    } else {
      assert.deepEqual(studentView.errors, [], mode);
    }
    // Pre-Flight and the grader still require the key.
    assert.ok(validateResponseFormatsQuestion(publicQuestion).length > 0, `${mode}: a question with no key is refused`);
    assert.equal(gradeAsSent(publicQuestion, {}).graded, false, `${mode}: never graded without its key`);
  }
});

test('options are drawn in a stable shuffled order where the author allows it; ids and grading never change', () => {
  const order = (question, seed) => responseFormatsDisplayOrder(readResponseFormatsQuestion(question), seed);
  // Multiselect shuffles by default: the authored first option is never drawn first.
  const shuffled = order(MULTI, 'q-1');
  assert.deepEqual([...shuffled.options].sort(), ['a', 'b', 'c', 'd', 'e']);
  assert.notEqual(shuffled.options[0], 'a');
  assert.deepEqual(order(MULTI, 'q-1'), shuffled, 'the same seed gives the same order (no jumping between tries)');
  assert.deepEqual(order({ ...MULTI, shuffleOptions: false }, 'q-1').options, ['a', 'b', 'c', 'd', 'e'], 'the author can keep the order');
  // Drop-downs, tiles and table columns keep the authored order unless the author asks.
  assert.deepEqual(order(INLINE, 'q-1').dropdowns.count, ['1', '2', '3']);
  assert.notDeepEqual(order({ ...INLINE, shuffleOptions: true }, 'q-1').dropdowns.solution, ['1', '2', '3', '4']);
  assert.deepEqual(order(TILES, 'q-1').tiles, ['0', '16', '400', 'le', 'lt']);
  assert.notDeepEqual(order({ ...TILES, shuffleOptions: true }, 'q-1').tiles, ['0', '16', '400', 'le', 'lt']);
  // A non-boolean shuffleOptions is refused.
  assert.ok(validateResponseFormatsQuestion({ ...MULTI, shuffleOptions: 'yes' }).some((error) => /shuffleOptions/.test(error)));
});
