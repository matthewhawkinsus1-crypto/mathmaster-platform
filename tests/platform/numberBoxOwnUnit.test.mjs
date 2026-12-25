/*
 * A NUMBER BOX TAKES THE NUMBER FOLLOWED BY ITS OWN UNIT, AND NO OTHER (the
 * owner, Q154, 2026-12-22).
 *
 * The rule was there (functions/shared/fieldUnits.mjs) and missed most labels:
 * "($)", "in dollars?", "Total sales, in dollars, for that many boxes", "How
 * many boxes …?". And it missed the words the maths editor rewrites as they are
 * typed, because they start with a maths name: "seconds" arrives as \sec onds.
 *
 * Each answer is marked by the lesson matcher and by the server's My Math Path
 * grading (which also marks the secure tests and Live Challenge). The editor's
 * spellings below are what the real answer box sent, typed key by key.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fieldUnits, answerWithoutFieldUnit } from '../../functions/shared/fieldUnitReading.mjs';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const box = (label, answer) => ({ id: 'answer', label, answer: String(answer), expected: String(answer), inputProfile: 'number' });
const marks = async (field, typed, right) => {
  assert.equal(matchesFieldAnswer(typed, field), right, `lesson: "${typed}" in "${field.label}"`);
  const plan = await mathPath.buildIssuePlan({ id: 'q', prompt: 'Work it out.', questionType: 'response', responseFields: [{ ...field, answer: undefined }] });
  assert.equal(plan.issuable, true, plan.reason);
  const graded = await mathPath.gradeResponse(plan.privateGrading, { responses: { answer: typed } });
  assert.equal(graded.isCorrect, right, `server: "${typed}" in "${field.label}"`);
};

// [label, key, the unit, what the editor sends for "<key> <unit>"].
const OWN = [
  ['Second trip: money ($)', 375, 'dollars', '375dollars'],
  ['How much has Daniel earned after 90 minutes, in dollars?', 10.5, 'dollars', '10.5dollars'],
  ['Total sales, in dollars, for that many boxes', 1101.25, 'dollars', '1101.25dollars'],
  ['The interest, in dollars, if she keeps $650 in the account', 27.1, 'dollars', '27.1dollars'],
  ['About how many dollars (y)?', 35, 'dollars', '35dollars'],
  ['How many boxes would Elijah have to sell to earn exactly $700?', 180, 'boxes', '180boxes'],
  ['b. The least whole number of boxes', 394, 'boxes', '394boxes'],
  ['m, the number of months when the two gyms cost the same', 4, 'months', '4mon\\operatorname{\\mathrm{th}}s'],
  ['The least whole number of minutes after which the troop is below 2500 feet', 116, 'minutes', '116\\operatorname{\\mathrm{mi}}\\nu tes'],
  ['The greatest number of miles', 75, 'miles', '75\\operatorname{\\mathrm{mi}}les'],
  ['The least whole number of items for which candles earn more', 21, 'items', '21items'],
  ['If 200 adult tickets are sold, how many student tickets must be sold?', 30, 'tickets', '30tickets'],
  ['JK (units)', 11, 'units', '11units'],
  ['g(x) = f(x − 7): number of units', 7, 'units', '7units'],
  ['k ≈ (joules, nearest tenth)', 84.8, 'joules', '84.8joules'],
  ['(a) T ≈ (seconds, nearest hundredth)', 1.57, 'seconds', '1.57\\sec onds'],
  ['The shortest dimension at that x (inches)', 2, 'inches', '2\\operatorname{\\mathrm{inch}}es'],
  ['How far from the setting, in degrees', 3, 'degrees', '3\\degree rees'],
  ['(a) Speed, in miles per hour', 60, 'miles per hour', '60\\operatorname{\\mathrm{mi}}lesperhour'],
  ['How much taller is Candle A than Candle B after 3 hours, in centimeters?', 6, 'centimeters', '6centimeters'],
];

test('the number followed by the box\'s own unit is right, as plain text and as the editor sends it', async () => {
  for (const [label, key, unit, sent] of OWN) {
    assert.deepEqual(fieldUnits({ label }), [unit], label);
    await marks(box(label, key), String(key), true);
    await marks(box(label, key), `${key} ${unit}`, true);
    await marks(box(label, key), sent, true);
  }
});

test('any other trailing word, a unit with no number, two units and a wrong number stay wrong', async () => {
  for (const [label, key, unit, sent] of OWN) {
    const field = box(label, key);
    const other = unit === 'hours' ? 'dollars' : 'hours';
    for (const typed of [`${key} ${other}`, `${key} apples`, `${key} each`, unit, sent.replace(String(key), ''), `${key} ${unit} ${other}`, `${key} ${other} ${unit}`, `${key} ${unit} ${unit}`, `${key + 1} ${unit}`, `-${key} ${unit}`]) {
      await marks(field, typed, false);
    }
  }
  // As the editor sends another unit.
  await marks(box('(a) T ≈ (seconds, nearest hundredth)', 1.57), '1.57\\operatorname{\\mathrm{mi}}\\nu tes', false);
  await marks(box('The greatest number of miles', 75), '75\\sec onds', false);
});

test('a label with two unit words has one unit: the cost box never takes hours', async () => {
  for (const [label, key, unit, never] of [
    ['c, the cost at that number of hours, in dollars', 48, 'dollars', ['hours', 'hour', 'h']],
    ['c, the total cost at that number of months, in dollars', 170, 'dollars', ['months', 'month']],
    ['The charge at that number of hours (dollars)', 245, 'dollars', ['hours', 'hour', 'h']],
    ['(a) Speed, in miles per hour', 60, 'miles per hour', ['miles', 'hours', 'mi']],
    ['The profit, in dollars, when 420 lamps are sold', 3150, 'dollars', ['lamps']],
    ['4 hours tutoring and 15 hours lifeguarding: earnings ($)', 210, 'dollars', ['hours']],
    ['The least whole number of minutes after which the troop is below 2500 feet', 116, 'minutes', ['feet', 'ft']],
    ['How many minutes is that, in hours?', 2, 'hours', ['minutes', 'min']],
    ['How many miles per hour is that?', 40, 'miles per hour', ['miles', 'hours']],
  ]) {
    assert.deepEqual(fieldUnits({ label }), [unit], label);
    await marks(box(label, key), `${key} ${unit}`, true);
    for (const word of never) await marks(box(label, key), `${key} ${word}`, false);
  }
});

test('a label that asks for no unit takes none', async () => {
  for (const label of ['Cost at that number of hours', 'How many solutions does the system have?', 'Sixth roots of 64: how many real roots?', 'How many times larger?', 'How many products do you find before combining like terms?', 'P(−2), in terms of k', '(g) How many?', 'x =']) {
    assert.deepEqual(fieldUnits({ label }), [], label);
    for (const word of ['hours', 'solutions', 'roots', 'times']) await marks(box(label, 2), `2 ${word}`, false);
  }
});

test('only what follows the last number is read back, and only for a plain number key', () => {
  const seconds = { label: 'Time (seconds)', answer: '3/4', inputProfile: 'number' };
  assert.equal(answerWithoutFieldUnit('\\frac{3}{4}\\sec onds', seconds), '\\frac{3}{4}', 'the fraction is left as typed');
  assert.equal(answerWithoutFieldUnit('\\sec(2)onds', seconds), null, 'a secant is not a unit');
  assert.equal(answerWithoutFieldUnit('3\\sec onds', { label: 'Time (seconds)', answer: '3\\sec x', inputProfile: 'expression' }), null);
  assert.equal(matchesFieldAnswer('3\\sec x', { label: 'y (seconds)', answer: '3', inputProfile: 'number' }), false);
});

/*
 * The longer readings stay out of a student's first load (fieldUnitReading.mjs),
 * so every surface that marks a field has to load them itself. Each runs in a
 * fresh process, so one surface's import cannot cover for another's.
 */
const ROOT = new URL('../../', import.meta.url);
const alone = (load) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  ${load}
  const { matchesFieldAnswer } = await import('./functions/shared/answerUtils.mjs');
  const marks = (typed, label, answer) => matchesFieldAnswer(typed, { label, answer, inputProfile: 'number' });
  process.stdout.write(JSON.stringify([
    marks('180 boxes', 'How many boxes?', '180'), marks(String.raw${'`1.57\\sec onds`'}, 'T (seconds)', '1.57'),
    marks('375 dollars', 'Money ($)', '375'), marks('180 hours', 'How many boxes?', '180'),
  ]));`], { cwd: ROOT, encoding: 'utf8' }));

test('every surface that marks a field loads the longer readings on its own', () => {
  for (const surface of ['functions/shared/serverGrading/serverResponseGrading.mjs', 'functions/shared/serverGrading/questionResponseGrading.mjs', 'functions/shared/responseInspector.mjs', 'src/platform/grading/gradingContract.js', 'src/platform/simulation/teacherPathRuntime.js']) {
    assert.deepEqual(alone(`await import('./${surface}');`), [true, true, true, false], surface);
  }
  assert.deepEqual(alone(''), [false, false, true, false], 'without them a box takes no more than its shown unit, plainly typed');
  // The server's My Math Path marking, alone.
  const graded = JSON.parse(execFileSync(process.execPath, ['-e', `
    const path = require('./functions/lib/mathPath.js');
    (async () => {
      const plan = await path.buildIssuePlan({ id: 'q', prompt: 'Work it out.', questionType: 'response', responseFields: [{ id: 'answer', label: 'How many minutes?', expected: '116', inputProfile: 'number' }] });
      const graded = await path.gradeResponse(plan.privateGrading, { responses: { answer: String.raw${'`116\\operatorname{\\mathrm{mi}}\\nu tes`'} } });
      process.stdout.write(JSON.stringify([plan.issuable, graded.isCorrect]));
    })();`], { cwd: ROOT, encoding: 'utf8' }));
  assert.deepEqual(graded, [true, true]);
  // The question screen is JSX (node cannot import it): its import is pinned by
  // formSpecificFieldGrading.test.mjs, and that module loads these readings.
  assert.match(readFileSync(new URL('functions/shared/formSpecificFieldGrading.mjs', ROOT), 'utf8'), /^import '\.\/fieldUnitReading\.mjs';$/m);
});

/*
 * THE WHOLE UNIT OR NOTHING (the audit of 2026-12-22). "How many square feet"
 * was read as feet, so `40 feet` was right and `40 square feet` wrong.
 * [label, the unit, what must stay wrong].
 */
const WHOLE = [
  ['How many square feet of carpet are needed?', 'square feet', ['feet', 'ft', 'square inches', 'cubic feet']],
  ['How many cubic feet of water does it hold?', 'cubic feet', ['feet', 'square feet']],
  ['How many square units are shaded?', 'square units', ['units', 'cubic units']],
  ['How many square yards?', 'square yards', ['yards', 'square feet']],
  ['How many square meters of paint?', 'square meters', ['meters', 'm']],
  ['How many square miles?', 'square miles', ['miles', 'mi']],
  ['How many square centimeters?', 'square centimeters', ['centimeters', 'cm']],
  ['How many cubic yards of soil?', 'cubic yards', ['yards', 'square yards']],
  ['The least whole number of square inches', 'square inches', ['inches', 'squares', 'square']],
  ['Number of square feet', 'square feet', ['feet', 'squares', 'square']],
  ['How many sq ft?', 'square feet', ['feet', 'ft']],
  ['How many sq. ft. are painted?', 'square feet', ['feet', 'ft']],
  ['How many cu ft?', 'cubic feet', ['feet', 'ft']],
  ['How many feet squared?', 'square feet', ['feet']],
  ['How many feet² are covered?', 'square feet', ['feet']],
  ['How many units^3 fit inside?', 'cubic units', ['units', 'square units']],
  ['Number of units²', 'square units', ['units']],
  ['How many thousand dollars did it earn?', 'thousand dollars', ['dollars', 'thousand']],
  ['Number of thousand dollars', 'thousand dollars', ['dollars']],
  ['How many million people live there?', 'million people', ['people', 'million']],
  ['How many hundred square feet?', 'hundred square feet', ['square feet', 'feet']],
  ['How many dozen eggs?', 'dozen eggs', ['eggs', 'dozen']],
  ['How many light years away is it?', 'light years', ['years']],
  ['How many kilowatt hours were used?', 'kilowatt hours', ['hours']],
  ['Number of miles per hour', 'miles per hour', ['miles', 'hours']],
  ['How many miles an hour?', 'miles per hour', ['miles', 'hours']],
  ['How many more boxes?', 'boxes', ['more']],
  ['How many more square feet?', 'square feet', ['feet']],
  ['How many total miles?', 'miles', ['total']],
  ['How many whole minutes?', 'minutes', ['whole']],
  ['How many different shirts?', 'shirts', ['different']],
  ['How many vigorous minutes?', 'minutes', ['vigorous']],
  ['How many sales dollars?', 'dollars', ['sales']],
  ['How many square tiles?', 'tiles', ['square']],
  ['How many hours a day does she sleep?', 'hours', ['days', 'day']],
];
const UNREAD = [
  ['How many gallons per minute?', ['gallons', 'minutes']],
  ['How many square feet per minute?', ['square feet', 'feet', 'minutes']],
  ['How many feet² per minute?', ['square feet', 'feet']],
  ['How many feet per second per second?', ['feet per second', 'feet', 'seconds']],
  ['How many feet per second squared?', ['feet per second', 'feet']],
  ['How many pounds per square inch?', ['pounds', 'square inches', 'inches']],
  ['How many student tickets per class?', ['tickets']],
  ['How many hours and minutes?', ['hours', 'minutes']],
  ['How many feet$^2$ are shaded?', ['feet']],
  ['How many square roots does it have?', ['roots', 'squares']],
];

test('a unit of more than one word is taken whole, never by its last word', async () => {
  for (const [label, unit, wrong] of WHOLE) {
    assert.deepEqual(fieldUnits({ label }), [unit], label);
    await marks(box(label, 40), `40 ${unit}`, true);
    await marks(box(label, 40), `41 ${unit}`, false);
    for (const word of wrong) await marks(box(label, 40), `40 ${word}`, false);
  }
  for (const [label, wrong] of UNREAD) {
    assert.deepEqual(fieldUnits({ label }), [], label);
    await marks(box(label, 40), '40', true);
    for (const word of wrong) await marks(box(label, 40), `40 ${word}`, false);
  }
});

/*
 * WORDS WITH A MATHS NAME INSIDE THEM, as the real answer box sent them, typed
 * key by key: "visitors" holds "or", "candles" holds "and".
 */
const REWRITTEN = [
  ['visitors', '40visit\\lor s'], ['candles', '40c\\land les'], ['handshakes', '40h\\land\\operatorname{\\mathrm{sh}}akes'],
  ['millimeters', '40\\operatorname{\\mathrm{mi}}l\\lim_{eters\\to\\placeholder{}}'], ['kilograms', '40ki\\log_{rams}'],
  ['points', '40po\\int_{\\placeholder{}}^{s}'], ['floors', '40\\left\\lfloor s\\right\\rfloor'], ['adults', '40adu<s'],
  ['runners', '40ru\\cap ers'], ['notebooks', '40\\neg ebooks'], ['unions', '40\\cup s'],
  ['subscribers', '40\\subset scribers'], ['supporters', '40\\supset p\\lor ters'],
  ['thousand dollars', '40\\operatorname{\\mathrm{th}}ous\\land dollars'],
];
test('a unit with a maths name inside it is read back from what the editor sends', async () => {
  for (const [unit, sent] of REWRITTEN) {
    const field = box(`How many ${unit}?`, 40);
    assert.deepEqual(fieldUnits(field), [unit]);
    await marks(field, sent, true);
    await marks(field, sent.replace('40', '41'), false);
    await marks(box('How many boxes?', 40), sent, false);
  }
});

test('"Number of … per …" keeps the counted thing, as before, unless a longer unit was read', async () => {
  for (const [label, unit] of [
    ['Number of students per bus', 'students'], ['Number of tickets per hour', 'tickets'], ['Number of pages per day', 'pages'],
    ['Number of books per shelf', 'books'], ['Number of cookies per batch', 'cookies'], ['Number of points per game', 'points'],
    ['Number of seats per row', 'seats'], ['Number of miles per gallon', 'miles'],
  ]) {
    assert.deepEqual(fieldUnits({ label }), [unit], label);
    await marks(box(label, 30), `30 ${unit}`, true);
    await marks(box(label, 30), `31 ${unit}`, false);
    await marks(box(label, 30), `30 ${label.split(' ').at(-1)}`, false);
  }
  // The word main reads gives way only to a longer unit that CONTAINS it.
  for (const word of ['students', 'tickets']) await marks(box('Number of student tickets', 30), `30 ${word}`, true);
  for (const [label, unit, part] of [['Number of miles an hour', 'miles per hour', 'miles'], ['Number of meters per second', 'meters per second', 'meters'], ['Number of units³', 'cubic units', 'units']]) {
    assert.deepEqual(fieldUnits({ label }), [unit], label);
    await marks(box(label, 30), `30 ${unit}`, true);
    await marks(box(label, 30), `30 ${part}`, false);
  }
});
