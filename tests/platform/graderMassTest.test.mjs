/*
 * THE GRADER MASS TEST, HELD (docs/architecture/GRADER_MASS_TEST.md).
 *
 * The full run (node scripts/mass-test-graders.mjs) types some 218,000
 * spellings into every box of every lesson, bank and secure test and takes
 * about eleven minutes of processor time, so it is not run here. This holds:
 *
 *   1. the exact reader and the generator it is judged by (a variant called
 *      "right" has the key's value, one called "wrong" has not);
 *   2. a fixed slice of the run, every 97th box plus a capped pass of the
 *      tool corpora, against scripts/grader-mass-test-known.json: a cause the
 *      list does not hold fails, so a new way for a right answer to be marked
 *      wrong, or a wrong one right, or two graders to differ, is seen here;
 *   3. that no grader throws, and none a student waits on is slow;
 *   4. that the comparison can fail: a grader made to mark a right answer
 *      wrong is reported as a cause the list does not hold.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fraction, readNumber, sameFraction } from '../../scripts/lib/graderMassTest/exactNumber.mjs';
import { readBack, readKey, variantsFor } from '../../scripts/lib/graderMassTest/variants.mjs';
import { confirmedVariants, createRun, runMassTest } from '../../scripts/lib/graderMassTest/run.mjs';

const known = JSON.parse(readFileSync(new URL('../../scripts/grader-mass-test-known.json', import.meta.url), 'utf8'));
const nameOf = (cause) => `${cause.type} | ${cause.cls.replace(/^(\w+): (value: )?/, '')}`;

test('the exact reader reads a number the ways a student types it, and nothing else', () => {
  const same = (text, n, d = 1n) => assert.ok(sameFraction(readNumber(text), fraction(n, d)), `${JSON.stringify(text)} is ${n}/${d}`);
  same('12', 12n); same('-3/4', -3n, 4n); same('0.750', 3n, 4n); same('1 1/2', 3n, 2n); same('-1 1/2', -3n, 2n);
  same('1,250', 1250n); same('\\frac{6}{8}', 3n, 4n); same('\u22125', -5n); same('+7', 7n); same('.5', 1n, 2n);
  same('1.2×10^3', 1200n); same('\uFF11\uFF12', 12n);
  for (const text of ['', 'x', '1/0', '1 2 3/', '3/4/5x', '--', 'twelve']) assert.equal(readNumber(text), null, `${JSON.stringify(text)} is not a number`);
  assert.equal(sameFraction(readNumber('0.75'), readNumber('0.751')), false);
});

test('the generator: a "right" variant has the key\'s value and a "wrong" one has not', () => {
  const keys = ['12', '-5', '3/4', '-3/4', '0.75', '1250', '2.5', '-0.125', '7/2', '100', '1/3'];
  let right = 0;
  let wrong = 0;
  for (const key of keys) {
    const exact = readNumber(key);
    assert.equal(readKey(key).kind, 'number');
    for (const variant of confirmedVariants({ key, field: { inputProfile: 'number' } }).variants) {
      const read = readNumber(variant.text);
      if (variant.expect === 'right') { right += 1; assert.ok(read && sameFraction(read, exact), `${JSON.stringify(variant.text)} (${variant.cls}) is ${key}`); }
      if (variant.expect === 'wrong') { wrong += 1; assert.ok(!read || !sameFraction(read, exact), `${JSON.stringify(variant.text)} (${variant.cls}) is not ${key}`); }
    }
  }
  assert.ok(right > 200 && wrong > 40, `the generator writes many of both (${right} right, ${wrong} wrong)`);
  // Each kind of key is read as its kind, and a variant of it reads back.
  assert.equal(readKey('(2, -3)').kind, 'pair');
  assert.equal(readKey('x = 5').kind, 'solution');
  assert.equal(readKey('x > -4').kind, 'bound');
  assert.equal(readKey('2x + 3').kind, 'math');
  assert.ok(variantsFor({ key: 'x > -4' }).variants.some((variant) => variant.expect === 'wrong'), 'an inequality gets its wrong direction');
  assert.equal(typeof readBack, 'function');
});

let slice;
const theSlice = async () => {
  if (!slice) {
    const boxes = await runMassTest({ corpora: ['lessons', 'banks', 'secure'], shard: { index: 5, of: 97 } });
    const tools = await runMassTest({ corpora: ['stepAlgebra', 'systems', 'solverRace', 'lineGraph', 'scalar'], limit: 12 });
    slice = { boxes, tools };
  }
  return slice;
};

test('a fixed slice of the run finds no cause the known list does not hold', async () => {
  const { boxes, tools } = await theSlice();
  assert.ok(boxes.counts.boxes >= 70 && boxes.counts.variants >= 1500, `the slice is a real one (${boxes.counts.boxes} boxes, ${boxes.counts.variants} variants)`);
  assert.ok(tools.counts.variants >= 500, `the tool corpora are in it (${tools.counts.variants} variants)`);
  const unlisted = [...boxes.causes, ...tools.causes].filter((cause) => !(nameOf(cause) in known.causes));
  assert.deepEqual(unlisted.map((cause) => `${nameOf(cause)} — e.g. ${JSON.stringify(cause.examples[0])}`), []);
  // The slice is not empty of findings: what the list holds is still found (until a mend's switch is on).
  assert.ok(boxes.causes.some((cause) => cause.type === 'right-marked-wrong'), 'the known causes are found by the slice');
});

test('no grader throws, and none a student waits on takes half a second', async () => {
  const { boxes, tools } = await theSlice();
  for (const result of [boxes, tools]) {
    assert.deepEqual(result.causes.filter((cause) => cause.type === 'threw'), []);
    // Pre-Flight is a teacher's tool, not a student's grade: the full run times it, and it is not held here.
    assert.deepEqual(result.slow.filter((slot) => slot.grader !== 'preflight'), []);
  }
});

test('the list holds no wrong answer marked right, and only causes the run can name', () => {
  const names = Object.keys(known.causes);
  assert.ok(names.length > 0);
  assert.deepEqual(names.filter((name) => name.startsWith('wrong-marked-right') || name.startsWith('threw')), []);
  for (const name of names) assert.match(name, /^(right-marked-wrong|right-held|graders-differ|open-graders-differ|held-and-would-be-right|routes-differ) \| \S/);
});

test('it can fail: a grader that marks a right answer wrong is a cause the list does not hold', () => {
  const run = createRun({});
  run.box('test', 'number', true);
  run.record({
    corpus: 'test', id: 'made-up', box: 'answer', key: '12', kind: 'number',
    variant: { text: '12.0', cls: 'a class made up for this test', expect: 'right' },
    verdicts: { device: 'wrong', server: 'right' }, names: ['device', 'server'], student: ['device', 'server'], pairs: [['device', 'server']],
  });
  const result = run.finish();
  assert.ok(result.causes.length > 0, 'the disagreement is a cause');
  assert.ok(result.causes.every((cause) => !(nameOf(cause) in known.causes)), 'and not one the list lets through');
});
