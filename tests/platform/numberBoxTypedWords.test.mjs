/*
 * WORDS TYPED IN A NUMBER BOX STAY WORDS (polish walk row 335), AND NO RIGHT
 * ANSWER BECOMES WRONG BY IT.
 *
 * MathLive swapped letters for signs inside words: "40 visitors" was shown, and
 * sent, as 40visit∨s. What a box shows is what it sends, so the text the
 * graders read changes; what may not change for the worse is the verdict.
 *
 * tests/fixtures/numberBoxTyping.json is what the real answer box sent for 220
 * words and 122 numbers, before and now, and what ten other kinds of box send,
 * the same before and now. tests/browser/numberBoxWords.mjs types it all again.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import '../../src/platform/grading/gradingContract.js';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { numberBoxShortcuts, setNumberBoxTyping, withoutTypingTraps, wordGoesOn } from '../../src/platform/math/mathInlineShortcuts.js';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const typing = JSON.parse(readFileSync(new URL('../fixtures/numberBoxTyping.json', import.meta.url), 'utf8'));
const box = (label, key) => ({ id: 'answer', label, answer: String(key), expected: String(key), inputProfile: 'number' });

/** The lesson matcher's verdict and the server's, for the text before and now. */
const verdicts = async (field, { before, now }) => {
  const { privateGrading, issuable, reason } = await mathPath.buildIssuePlan({ id: 'q', prompt: 'Work it out.', questionType: 'response', responseFields: [{ ...field, answer: undefined }] });
  assert.ok(issuable, reason);
  const mark = async (text) => [matchesFieldAnswer(text, field), (await mathPath.gradeResponse(privateGrading, { responses: { answer: text } })).isCorrect];
  return { before: await mark(before), now: await mark(now) };
};

test('the words stay as typed, all but one', () => {
  const plain = ({ typed }) => typed.replace(/ /g, '');
  assert.equal(typing.words.length, 220);
  assert.equal(typing.words.filter((row) => row.before !== plain(row)).length, 126, 'on main');
  // log has a place to fill, and MathLive forgets the letters that opened it.
  assert.deepEqual(typing.words.filter((row) => row.now !== plain(row)).map((row) => row.typed), ['40 logs']);
});

test('no answer that was right becomes wrong, in a lesson or on the server; one that becomes right is the right number with the box\'s own unit', async () => {
  let marked = 0;
  const gained = [];
  const check = async (field, row, unit) => {
    const { before, now } = await verdicts(field, row);
    marked += 1;
    [0, 1].forEach((by) => {
      const at = `${by ? 'server' : 'lesson'}: "${row.typed}" in "${field.label}", key ${field.answer}: ${row.before} -> ${row.now}`;
      assert.ok(now[by] || !before[by], `was right, is wrong: ${at}`);
      if (now[by] && !before[by]) { gained.push(at); assert.ok(unit && field.label.includes(unit) && row.typed.replace(/ /g, '') === `${field.answer}${unit.replace(/ /g, '')}`, `became right: ${at}`); }
    });
  };
  for (const row of typing.words) {
    const unit = row.typed.replace(/^40 /, '');
    for (const label of [`Total (${unit})`, `How many ${unit}?`, 'Total', 'How many boxes?', 'Cost ($)']) await check(box(label, 40), row, unit);
  }
  const VALUES = {
    '2pi': [6.283185307, '2\\pi'], 'pi/6': [0.5235987756, '\\frac{\\pi}{6}'], '5pi/3': [5.235987756], '2pi/3': [2.0943951], '-pi': [-3.14159265], pi: [3.14159265], '4+pi': [7.14159265],
    '2sqrt3': [3.46410162, '2\\sqrt{3}'], 'sqrt(2)': [1.41421356, '\\sqrt{2}'], 'cbrt(8)': [2], ln5: [1.60943791, '\\ln 5'], 'ln(5)': [1.60943791], 'log(100)': [2, '\\log 100'], sin30: [0.5, '\\sin 30'], 'sin(30)': [0.5],
    '45deg': [45], '90 deg': [90], '5cm': [5], '5 cm': [5], '12mm': [12], '3km': [3], '2kg': [2], '6ft': [6], '4mi': [4], '2pir': [6.283, '2\\pi r'], '5or6': [5], 'x=3or5': [3],
    '3 times 4': [12, '3\\cdot 4'], '3times4': [12], '1.5 times 10^3': [1500], '9.6 times 10^5': [960000], '2 times sqrt3': [3.46410162, '2\\sqrt{3}'], '2timessqrt3': [3.46410162, '2\\sqrt{3}'],
    '3 times pi': [9.42477796, '3\\pi'], '3timespi': [9.42477796, '3\\pi'], '3 times 1/2': [1.5, '\\frac{3}{2}'], '(3) times (4)': [12], '-2 times 5': [-10], '2 times 3 times 4': [24], 'pi times 2': [6.283185307, '2\\pi'], pitimes2: [6.283185307, '2\\pi'], 'pi times 10^2': [314.159265359, '100\\pi'], '2 pi times sqrt3': [10.88279619, '2\\pi\\sqrt{3}'], '40 times': [40], '2 times sin30': [1], '3 x 4': [12], '6 divide 2': [3],
  };
  for (const row of typing.numbers) {
    const keys = [...(VALUES[row.typed] || [40]), ...(/^[-\d./, ]+$/.test(row.typed) ? [row.typed] : [])];
    for (const key of keys) for (const label of ['Answer', 'Length (cm)', 'Distance (ft)', 'Mass (kg)', 'Angle (degrees)', 'Trip (miles)']) await check(box(label, key), row, /^\d+ ?(cm|mm|km|kg|ft|mi)$/.exec(row.typed)?.[1]);
  }
  assert.equal(marked, 2150);
  if (process.env.LIST_GAINED) console.log(gained.join('\n'));
});

test('every other kind of box keeps MathLive\'s table, less the two pairs, and its own letters rule', () => {
  const table = { xx: '\\times', '+-': '\\pm', or: '\\lor', and: '\\land', pi: '\\pi', sqrt: '\\sqrt{#?}', '*': '\\cdot', deg: { after: 'digit+space', value: '\\degree' } };
  const asked = () => '';
  const mathField = { inlineShortcuts: table, onInlineShortcut: asked };
  setNumberBoxTyping(mathField, false);
  assert.equal(mathField.inlineShortcuts, table, 'not touched');
  mathField.inlineShortcuts = withoutTypingTraps(table);
  // A box that becomes a number box and stops being one has back what it had.
  const had = { ...mathField };
  setNumberBoxTyping(mathField, true);
  assert.deepEqual(Object.keys(mathField.inlineShortcuts), ['pi', 'sqrt', '*', 'deg']);
  const now = mathField.inlineShortcuts;
  setNumberBoxTyping(mathField, true);
  assert.equal(mathField.inlineShortcuts, now, 'asked twice, written once');
  setNumberBoxTyping(mathField, false);
  assert.deepEqual(mathField, had);
  for (const [profile, sent] of Object.entries(typing.otherBoxes)) assert.equal(sent['x<3orx>5'], 'x<3\\lor x>5', profile);
});

test('a number box: which letters make a sign, and when the sign goes back to letters', () => {
  const table = numberBoxShortcuts({ or: '\\lor', int: '\\int_{#?}^{#?}', pi: '\\pi', oo: { after: 'nothing+digit+letter', value: '\\infty' }, cbrt: '\\sqrt[3]{#?}', times: '\\times', '%': '\\%' });
  assert.deepEqual(Object.keys(table), ['pi', 'oo', 'cbrt', 'times', '%']);
  assert.equal(table.times, '\\times', '1.5 times 10^3 and pi times 2');
  assert.equal(table.oo.after, 'nothing+digit', 'never after a letter');
  assert.ok(!table.pi.after.split('+').includes('letter'));
  assert.equal(table.cbrt, '\\sqrt[3]{#?}', 'a root is as it was');
  for (const letters of ['pies', 'pints', 'pilot', 'pizz', 'sins', 'cost', 'degr', 'thetas', 'timesh', 'timesw', 'timespa', 'timestam']) assert.equal(wordGoesOn(letters), letters);
  assert.equal(wordGoesOn('sometimes'), 'sometimes');
  assert.equal(wordGoesOn('pitimes'), '\\pi\\times');
  for (const letters of ['pie', 'pir', 'pic', 'pico', 'picos', 'picosx', 'pith', 'sinp', 'lnp', 'apples', 'x', 'times', 'timesp', 'timespi', 'timespir', 'timessq', 'timessqrt', 'timessi']) assert.equal(wordGoesOn(letters), '', letters);
});
