/*
 * THREE KINDS OF CHARACTER A RIGHT ANSWER ARRIVES WITH (grader mass test,
 * causes GM-1, GM-2 and GM-3; docs/audits/2027-01-02-grader-mass-test.md).
 *
 *   GM-1  a hyphen that is not the keyboard's: ‐ U+2010, ‑ U+2011, ‒ U+2012,
 *         ﹣ U+FE63. Marked wrong in every box, while − – — and － are read
 *         as the minus sign they look like.
 *   GM-2  a character that takes no room on the screen, left by a paste or
 *         an input method: soft hyphen, zero-width space and joiners, word
 *         joiner, direction marks, byte-order mark. Wrong in equation boxes,
 *         held by boxes that ask for a form, and a soft hyphen wrong
 *         everywhere.
 *   GM-3  a slash that is not the keyboard's: ⁄ U+2044, ∕ U+2215. Wrong
 *         everywhere; the full-width ／ is already read as /.
 *
 * Each is read as the plain character (or dropped) before anything else
 * reads the answer, in typedEntryGuard.mjs, which every grader and every box
 * reads first. Each has a switch of its own, OFF as shipped: the verdicts
 * change for students, so turning one on is the owner's yes.
 *
 * Every verdict here is asked of every field grader (the secure close, the
 * Path grader, the assignment matcher, the device and the server).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  DROP_UNSEEN_CHARACTERS,
  READ_HYPHENS_AS_MINUS,
  READ_SLASH_LOOK_ALIKES,
  lookAlikesFolded,
  typedEntryNotice,
} from '../../functions/shared/typedEntryGuard.mjs';
import { withSwitchesOn } from './helpers/graderMendSwitches.mjs';
import { assignmentVerdictsFor, singleVerdictsFor, verdictsFor } from './helpers/lookAlikeFoldVerdicts.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const RIGHT = { secure: true, path: true, assignment: true, device: true, server: true };
const WRONG = { secure: false, path: false, assignment: false, device: false, server: false };
const number = { inputProfile: 'number' };
const equation = { inputProfile: 'equation' };

const HYPHENS = ['\u2010', '\u2011', '\u2012', '\uFE63'];
const UNSEEN = ['\u00AD', '\u200B', '\u200C', '\u200D', '\u200E', '\u200F', '\u2060', '\uFEFF', '\u202A', '\u202C'];
const SLASHES = ['\u2044', '\u2215'];

// [student, key, field]: right answers that arrive with such a character.
const hyphenRows = HYPHENS.flatMap((dash) => [
  [`${dash}5`, '-5', number],
  [`2x${dash}3`, '2x-3', {}],
  [`y = ${dash}3x + 4`, 'y = -3x + 4', equation],
  [`(${dash}2, 3)`, '(-2, 3)', { inputProfile: 'orderedPair' }],
  [`x > ${dash}4`, 'x > -4', { inputProfile: 'inequality' }],
  [`${dash}3/4`, '-3/4', number],
]);
const unseenRows = UNSEEN.flatMap((unseen) => [
  [`12${unseen}`, '12', number],
  [`${unseen}12`, '12', number],
  [`5x + 2y = 26${unseen}`, '5x + 2y = 26', equation],
  [`5${unseen}x + 2y = 26`, '5x + 2y = 26', equation],
  [`2x${unseen}+3`, '2x+3', {}],
  [`3/4${unseen}`, '3/4', { ...number, answerForm: 'fraction' }],
]);
const slashRows = SLASHES.flatMap((slash) => [
  [`3${slash}4`, '3/4', number],
  [`-3${slash}4`, '-3/4', number],
  [`x${slash}2`, 'x/2', {}],
  [`y = 2x${slash}3 + 1`, 'y = 2x/3 + 1', equation],
]);
// Wrong answers stay wrong with every switch on: the plain spelling's verdict, never a new one.
const stillWrong = [
  ['\u20105', '5', number],
  ['\u20115', '-6', number],
  ['2x\u20103', '2x+3', {}],
  ['1\u200B2', '13', number],
  ['1\u00AD2', '21', number],
  ['5x + 2y = 27\u200B', '5x + 2y = 26', equation],
  ['3\u20444', '4/3', number],
  ['3\u22154', '3.4', number],
  ['x\u20442', '2/x', {}],
];

const verdictsOf = (result) => result.verdicts;

test('off as shipped: the three switches are off, and the text is read exactly as it was', async () => {
  assert.equal(READ_HYPHENS_AS_MINUS, false);
  assert.equal(DROP_UNSEEN_CHARACTERS, false);
  assert.equal(READ_SLASH_LOOK_ALIKES, false);
  for (const text of ['\u20105', '12\u200B', '3\u20444', 'x', '', '𝑥+1']) {
    const folded = lookAlikesFolded(text);
    if (text !== '𝑥+1') assert.equal(folded, text, `${JSON.stringify(text)} is left as typed`);
  }
  assert.equal(lookAlikesFolded('𝑥+1'), 'x+1', 'the fold that is already on still folds');
  // Today's verdicts, pinned: the hyphens and slashes are wrong everywhere.
  const today = verdictsOf(await verdictsFor([...hyphenRows, ...slashRows]));
  today.forEach((verdict, index) => assert.deepEqual(verdict, WRONG, `${JSON.stringify([...hyphenRows, ...slashRows][index])} is wrong today`));
  // A soft hyphen is wrong everywhere today; a number box already reads past the others.
  const soft = verdictsOf(await verdictsFor([['12\u00AD', '12', number], ['12\u200B', '12', number], ['5x + 2y = 26\u200B', '5x + 2y = 26', { ...equation, equivalence: 'polynomialRelation' }]]));
  assert.deepEqual(soft[0], WRONG);
  assert.deepEqual(soft[1], RIGHT);
  assert.equal(soft[2].assignment, false, 'an equation box of a lesson marks the invisible character wrong today');
});

test('GM-1 on: a hyphen that is not the keyboard\'s is the minus sign, in every grader', () => {
  const { switches, verdicts } = withSwitchesOn(['READ_HYPHENS_AS_MINUS'], hyphenRows);
  assert.deepEqual(switches, { READ_HYPHENS_AS_MINUS: true });
  verdicts.forEach((verdict, index) => assert.deepEqual(verdict, RIGHT, JSON.stringify(hyphenRows[index])));
});

test('GM-2 on: a character that takes no room is not part of the answer, in every grader', () => {
  const { switches, verdicts } = withSwitchesOn(['DROP_UNSEEN_CHARACTERS'], unseenRows);
  assert.deepEqual(switches, { DROP_UNSEEN_CHARACTERS: true });
  verdicts.forEach((verdict, index) => assert.deepEqual(verdict, RIGHT, JSON.stringify(unseenRows[index])));
});

test('GM-3 on: a slash that is not the keyboard\'s is the fraction bar, in every grader', () => {
  const { switches, verdicts } = withSwitchesOn(['READ_SLASH_LOOK_ALIKES'], slashRows);
  assert.deepEqual(switches, { READ_SLASH_LOOK_ALIKES: true });
  verdicts.forEach((verdict, index) => assert.deepEqual(verdict, RIGHT, JSON.stringify(slashRows[index])));
});

test('each switch is its own: one on does not read another\'s characters', () => {
  const rows = [hyphenRows[0], unseenRows[2], slashRows[0]];
  const one = (name) => withSwitchesOn([name], rows).verdicts.map((verdict) => verdict.server);
  assert.deepEqual(one('READ_HYPHENS_AS_MINUS'), [true, false, false]);
  assert.deepEqual(one('READ_SLASH_LOOK_ALIKES'), [false, false, true]);
  assert.deepEqual(one('DROP_UNSEEN_CHARACTERS').slice(0, 1).concat(one('DROP_UNSEEN_CHARACTERS').slice(2)), [false, false]);
});

test('all three on: a wrong answer is still wrong, and the plain spellings keep their verdicts', async () => {
  const all = ['READ_HYPHENS_AS_MINUS', 'DROP_UNSEEN_CHARACTERS', 'READ_SLASH_LOOK_ALIKES'];
  const wrong = withSwitchesOn(all, stillWrong).verdicts;
  wrong.forEach((verdict, index) => assert.deepEqual(verdict, WRONG, JSON.stringify(stillWrong[index])));
  const plain = [['-5', '-5', number], ['5', '-5', number], ['3/4', '3/4', number], ['4/3', '3/4', number], ['2x-3', '2x-3', {}], ['5x + 2y = 26', '5x + 2y = 26', equation]];
  assert.deepEqual(withSwitchesOn(all, plain).verdicts, verdictsOf(await verdictsFor(plain)));
});

test('all three on: the other boxes read them too (literal, fraction, pair, system, table), and the box holds an unfinished entry as before', () => {
  const all = ['READ_HYPHENS_AS_MINUS', 'DROP_UNSEEN_CHARACTERS', 'READ_SLASH_LOOK_ALIKES'];
  const rows = [
    ['literal', '(y\u2010b)/m', '(y-b)/m'],
    ['fraction', '5\u20446', '5/6'],
    ['pair', '(\u20102, 3\u200B)', '(-2, 3)'],
    ['system', '(\u20112, 3)', '(-2, 3)'],
    ['table', '\u20127', '-7'],
    ['literal', '(y\u2010b)/m', '(y+b)/m'],
    ['pair', '(\u20102, 3)', '(2, 3)'],
  ];
  assert.deepEqual(withSwitchesOn(all, rows, ['--single']).verdicts, [true, true, true, true, true, false, false]);
  // An entry left unfinished is held whatever its dash is, and a finished one is let go.
  const notices = withSwitchesOn(all, [['notice', '12 \u2010'], ['notice', '12 \u2010 3'], ['notice', '12\u200B+'], ['notice', '\u20105']], ['--single']).verdicts;
  assert.ok(notices[0].length > 0, 'a dangling hyphen is an unfinished entry');
  assert.equal(notices[1], '');
  assert.ok(notices[2].length > 0, 'an unseen character does not hide a dangling sign');
  assert.equal(notices[3], '');
  assert.equal(typedEntryNotice('12 -').length > 0, true);
});

/*
 * The sweep: every authored key and choice option in the repository that
 * holds one of these characters, graded with the switches off and on. A key
 * must keep taking itself, and an option must keep its verdict.
 */
const TOUCHED = /[\u2010-\u2012\uFE63\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u2044\u2215]/;
const KEY_FIELDS = new Set(['answer', 'answers', 'correct', 'correctAnswer', 'acceptedAnswers', 'acceptableAnswers', 'expected', 'answerKeys', 'key', 'accepted']);
const sweepCases = () => {
  const files = execFileSync('git', ['ls-files', '*.json'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  const cases = [];
  let keys = 0;
  const touched = (text) => typeof text === 'string' && TOUCHED.test(text);
  const visit = (node, where) => {
    if (Array.isArray(node)) return node.forEach((child, index) => visit(child, `${where}[${index}]`));
    if (!node || typeof node !== 'object') return;
    const options = Array.isArray(node.options) && node.options.every((option) => typeof option === 'string') ? node.options : null;
    for (const name of Object.keys(node)) {
      if (!KEY_FIELDS.has(name)) continue;
      const values = (Array.isArray(node[name]) ? node[name] : [node[name]]).filter((value) => typeof value === 'string');
      keys += values.length;
      for (const key of values) {
        if (options && (touched(key) || options.some(touched))) {
          const field = { type: 'choice', options, answer: key };
          options.forEach((option) => cases.push({ where: `${where}.${name} option ${JSON.stringify(option)}`, response: option, field }));
        } else if (touched(key)) {
          cases.push({ where: `${where}.${name}`, response: key, field: { answer: key, inputProfile: node.inputProfile || 'expression' } });
        }
      }
    }
    for (const [name, child] of Object.entries(node)) visit(child, `${where}.${name}`);
  };
  for (const file of files) {
    let parsed;
    try { parsed = JSON.parse(readFileSync(path.join(root, file), 'utf8')); } catch { continue; }
    visit(parsed, file);
  }
  return { cases, keys, files: files.length };
};

test('the sweep: no authored key or choice changes verdict with the three switches on', async () => {
  const { cases, keys, files } = sweepCases();
  assert.ok(files > 400 && keys > 40000, `the sweep reads the banks (${files} files, ${keys} keys)`);
  if (!cases.length) return; // No authored key or option holds one of these characters: nothing can change.
  const rows = cases.map(({ response, field }) => ({ response, field }));
  const off = await assignmentVerdictsFor(rows);
  const on = withSwitchesOn(['READ_HYPHENS_AS_MINUS', 'DROP_UNSEEN_CHARACTERS', 'READ_SLASH_LOOK_ALIKES'], rows, ['--assignment']);
  const changed = cases.filter((_, index) => off.verdicts[index] !== on.verdicts[index]).map(({ where }) => where);
  assert.deepEqual(changed, [], 'every key and option these characters touch grades as before');
});

test('the switches are read in one place, and nothing is rewritten while they are off', () => {
  const source = readFileSync(path.join(root, 'functions/shared/typedEntryGuard.mjs'), 'utf8');
  for (const name of ['READ_HYPHENS_AS_MINUS', 'DROP_UNSEEN_CHARACTERS', 'READ_SLASH_LOOK_ALIKES']) {
    assert.ok(source.includes(`export const ${name} = false;`), `${name} ships off, on one line the tests can find`);
  }
  // Off, the very same string comes back: no copy, no rewrite.
  const text = 'y = \u20103x\u200B + 1\u20442';
  assert.equal(lookAlikesFolded(text), text);
  const single = singleVerdictsFor;
  assert.equal(typeof single, 'function');
});
