/*
 * CF4 (docs/plans/2026-12-18-five-classroom-faults.md, fault 4a, as audit
 * three confirmed it): the same character in another face or width — 𝑥, ｘ,
 * ℎ, 𝟐, ′, smart quotes, \mathit — is read as the plain one, in
 * answerEquivalence.mjs, which the browser and the server both grade with.
 * Behind FOLD_LOOK_ALIKE_CHARACTERS, on as shipped (Q916).
 *
 * Every verdict here is asked of every field grader (the secure close, the
 * Path grader, the assignment matcher, the device and the server), with the
 * switch as shipped and with it off (a load hook turns that one line off,
 * lookAlikeFoldVerdicts.mjs).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  FOLD_LOOK_ALIKE_CHARACTERS,
  MAX_TYPED_ANSWER_LENGTH,
  foldLookAlikeCharacters,
  normalizeAnswer,
} from '../../functions/shared/answerEquivalence.mjs';
import { SWITCH_LINE, assignmentVerdictsFor, verdictsFor } from './helpers/lookAlikeFoldVerdicts.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const helper = path.join(root, 'tests/platform/helpers/lookAlikeFoldVerdicts.mjs');
const inItsOwnProcess = (rows, mode) => JSON.parse(execFileSync(process.execPath, [helper, ...mode, '-'], {
  input: JSON.stringify(rows), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
}));

const RIGHT = { secure: true, path: true, assignment: true, device: true, server: true };
const WRONG = { secure: false, path: false, assignment: false, device: false, server: false };

const withSwitchOff = (rows, mode = []) => inItsOwnProcess(rows, ['--switch-off', ...mode]);
const withSwitchOn = (rows, mode = []) => inItsOwnProcess(rows, mode);

// [student, key, without the fold, with it]: the plan's 21 rows, then audit
// three's pairs (its confirmation of ec3401023 and its read before it).
const TABLE = [
  ['𝑥+1', 'x+1', WRONG, RIGHT],
  ['ｘ＋１', 'x+1', WRONG, RIGHT],
  ['2𝑥', '2x', WRONG, RIGHT],
  ['𝟐𝑥', '2x', WRONG, RIGHT],
  ['ℎ+1', 'h+1', WRONG, RIGHT],
  ['𝑥²', 'x^2', WRONG, RIGHT],
  // A division sign is not a look-alike: these three stay as they are.
  ['6\\div2', '3', WRONG, WRONG],
  ['540÷12', '45', WRONG, WRONG],
  ['x\\div2', '\\frac{x}{2}', WRONG, WRONG],
  ['f′(x)', "f'(x)", WRONG, RIGHT],
  ['‘a’', "'a'", WRONG, RIGHT],
  ['x²', 'x^2', RIGHT, RIGHT],
  ['5²', '25', RIGHT, RIGHT],
  ['2x−3', '2x-3', RIGHT, RIGHT],
  ['5²', '52', WRONG, WRONG],
  ['2ⁿ', '2n', WRONG, WRONG],
  ['eˣ', 'ex', WRONG, WRONG],
  ['a₁+a₂', 'a1+a2', WRONG, WRONG],
  ['½', '12', WRONG, WRONG],
  ['x\\pm3', 'x-3', WRONG, WRONG],
  ['𝑥+1', 'x+2', WRONG, WRONG],
  ['6\\div2', '4', WRONG, WRONG],
  // Audit three.
  ['x^2', 'x^2', RIGHT, RIGHT],
  ['x⁻¹', 'x^{-1}', RIGHT, RIGHT],
  ['𝑥⁻¹', 'x-1', WRONG, WRONG],
  ['ｘ₂', 'x2', WRONG, WRONG],
  ['𝑥ⁿ', 'xn', WRONG, WRONG],
  ['ｘ＾２', 'x^2', WRONG, RIGHT],
  ['ｘ／２', 'x/2', WRONG, RIGHT],
  // CF5: a font group with braces inside is unwrapped whole; one whose
  // closing brace is missing is left as typed, so it reads as it does today.
  ['\\mathit{x^{2}}', 'x^2', WRONG, RIGHT],
  ['\\mathsf{\\frac{1}{2}}', '\\frac{1}{2}', WRONG, RIGHT],
  ['\\mathcal{\\mathit{x}^{2}}+1', 'x^2+1', WRONG, RIGHT],
  ['\\mathit{x^{2}}', 'x^3', WRONG, WRONG],
  ['\\mathit{x^{2}', 'x^2', WRONG, WRONG],
];

test('switched off: the grader reads exactly what it read before', () => {
  assert.ok(readFileSync(path.join(root, 'functions/shared/typedEntryGuard.mjs'), 'utf8').includes(SWITCH_LINE), 'the line the switch-off run turns off');
  const { switchOn, verdicts } = withSwitchOff(TABLE.map(([student, key]) => [student, key]));
  assert.equal(switchOn, false, 'the hook turned the switch off');
  TABLE.forEach(([student, key, today], index) => assert.deepEqual(verdicts[index], today, `without the fold: ${student} for ${key}`));
});

test('on as shipped: the 21 rows, audit three\'s pairs and the nested font groups, the same in every grader', async () => {
  assert.equal(FOLD_LOOK_ALIKE_CHARACTERS, true);
  assert.equal(normalizeAnswer('𝑥+1'), normalizeAnswer('x+1'));
  const { switchOn, verdicts } = await verdictsFor(TABLE.map(([student, key]) => [student, key]));
  assert.equal(switchOn, true);
  TABLE.forEach(([student, key, , folded], index) => assert.deepEqual(verdicts[index], folded, `with the fold: ${student} for ${key}`));
});

test('the fold, character by character: only the two blocks and the listed singles', () => {
  for (const [from, to] of [
    ['𝑥𝐱𝒙𝓍𝔵𝕩𝖝𝗑𝘅𝘹𝙭𝚡', 'xxxxxxxxxxxx'],
    ['𝟎𝟏𝟐𝟗𝟘𝟬𝟶', '0129000'],
    ['𝛼𝜋', 'απ'],
    ['ℎ', 'h'],
    ['ｘ＋１＝（２）', 'x+1=(2)'],
    ['＾／＊－', '^/*-'],
    ['f′(x)', "f'(x)"],
    ['‘a’ “b”', '\'a\' "b"'],
    ['\\mathit{x}+\\mathsf{y}+\\mathcal{A}', 'x+y+A'],
    ['\\mathit{\\mathsf{x}}', 'x'],
    // CF5: the group ends at its own closing brace.
    ['\\mathit{x^{2}}', 'x^{2}'],
    ['\\mathsf{\\frac{1}{2}}+\\mathit{y}', '\\frac{1}{2}+y'],
    ['a\\mathcal{\\mathit{b}^{c}}d', 'ab^{c}d'],
    ['\\mathit{\\{x\\}}', '\\{x\\}'],
    ['\\mathit{x\\}}', 'x\\}'],
  ]) assert.equal(foldLookAlikeCharacters(from), to, from);
  // A group whose closing brace is missing stays as typed; a later whole group is still unwrapped.
  for (const [from, to] of [
    ['\\mathit{x^{2}', '\\mathit{x^{2}'],
    ['\\mathit{x\\}', '\\mathit{x\\}'],
    ['\\mathit{\\mathsf{x}', '\\mathit{x'],
    ['\\mathit{a+\\mathit{b}', '\\mathit{a+b'],
  ]) assert.equal(foldLookAlikeCharacters(from), to, from);
  // Left as they are: superscripts and subscripts, ÷, ±, vulgar fractions, other commands.
  for (const kept of ['6÷2', '6\\div2', '2ⁿ', 'eˣ', 'a₁+a₂', 'x\\pm3', '±', '½', '\\divides', '\\mathbf{x}', 'x²', '×', '·', '　']) {
    assert.equal(foldLookAlikeCharacters(kept), kept, kept);
  }
  // Only \mathit, \mathsf and \mathcal are unwrapped. \mathrm and \text are
  // kept as written (audit two, CF5): an upright or text group can carry
  // words or units, so it is not just another face of the same letters. A
  // listed group inside one is still unwrapped; the outer one stays.
  for (const kept of ['\\mathrm{x}', '\\text{x}', '\\mathrm{d}x', '\\text{cm}^{2}', '\\mathrm{x^{2}}', '\\text{ and }']) {
    assert.equal(foldLookAlikeCharacters(kept), kept, kept);
  }
  assert.equal(foldLookAlikeCharacters('\\mathrm{\\mathit{x}}'), '\\mathrm{x}');
  assert.equal(foldLookAlikeCharacters('\\text{\\mathsf{x}}+\\mathit{y}'), '\\text{x}+y');
});

/*
 * THE 64-GROUP LIMIT (audit two, CF5). The walk visits at most 64 font
 * groups in one value and then stops. It fails safe: a group past the 64th
 * stays wrapped, as typed, so nothing is accepted through it.
 *
 * No typed answer reaches it. An answer over MAX_TYPED_ANSWER_LENGTH (240)
 * characters is refused before it is read (typedEntryGuard.mjs), and the
 * shortest group, \mathit{}, is 9, so at most 26 groups fit in an answer
 * that is graded. Every group in one that fits is unwrapped.
 */
test('the 64-group limit: 64 groups unwrap, the 65th on stays as typed; no graded answer is long enough to reach it', () => {
  const groups = (count, inner = 'x') => `\\mathit{${inner}}`.repeat(count);
  assert.equal(foldLookAlikeCharacters(groups(64)), 'x'.repeat(64));
  assert.equal(foldLookAlikeCharacters(groups(65)), `${'x'.repeat(64)}\\mathit{x}`);
  assert.equal(foldLookAlikeCharacters(groups(70)), `${'x'.repeat(64)}${groups(6)}`);
  // Unclosed groups count toward the limit too: each is visited, kept, and the walk moves on.
  assert.equal(foldLookAlikeCharacters(`${'\\mathit{'.repeat(64)}\\mathit{x}`), `${'\\mathit{'.repeat(64)}\\mathit{x}`);

  assert.equal(MAX_TYPED_ANSWER_LENGTH, 240);
  const most = Math.floor((MAX_TYPED_ANSWER_LENGTH - 'x+1'.length) / '\\mathit{}'.length);
  assert.equal(most, 26);
  assert.ok(most < 64, 'the limit is past anything a graded answer can hold');
  const { verdicts } = withSwitchOn([
    [`${groups(most, '')}x+1`, 'x+1'],
    [`${groups(most + 1, '')}x+1`, 'x+1'],
    [`${groups(65, '')}x+1`, 'x+1'],
  ]);
  assert.deepEqual(verdicts[0], RIGHT, `${most} empty groups (${most * 9 + 3} characters): all unwrapped, accepted`);
  assert.deepEqual(verdicts[1], WRONG, `${most + 1} groups: over ${MAX_TYPED_ANSWER_LENGTH} characters, refused before it is read`);
  assert.deepEqual(verdicts[2], WRONG, '65 groups: refused for its length, and past the limit too');
});

/*
 * THE ORDER (CF5). The fold runs after asEditorSpelling (², ⁻¹, ·, ×). The
 * two read disjoint characters and neither writes one the other reads, so
 * either order grades alike: every row above, a grid of each look-alike next
 * to each character asEditorSpelling reads, and (in the sweep below) every
 * authored key the fold touches, graded with the fold first and second.
 */
const ORDER_GRID = ['𝑥', 'ｘ', 'ℎ', '𝟐', '′', '\\mathit{x}', '\\mathsf{x^{2}}'].flatMap((lookAlike) => ['²', '⁻¹', '³', '·', '⋅', '×'].flatMap((spelled) => [
  [`${lookAlike}${spelled}`, `${foldLookAlikeCharacters(lookAlike)}${spelled}`],
  [`${spelled}${lookAlike}`, `${spelled}${foldLookAlikeCharacters(lookAlike)}`],
  [`${lookAlike}${spelled}`, 'x'],
]));

test('the order: with the fold first or second, every grader gives the same verdict', () => {
  const rows = [...TABLE.map(([student, key]) => [student, key]), ...ORDER_GRID];
  const second = withSwitchOn(rows);
  const first = withSwitchOn(rows, ['--fold-first']);
  assert.equal(second.foldFirst, false);
  assert.equal(first.foldFirst, true, 'the hook swapped the order');
  rows.forEach(([student, key], index) => assert.deepEqual(first.verdicts[index], second.verdicts[index], `${student} for ${key}`));
  assert.ok(second.verdicts.some((verdict) => verdict.server) && second.verdicts.some((verdict) => !verdict.server), 'the grid holds right and wrong answers');
});

/*
 * A WRONG ANSWER IN DISGUISE (audit seven, Q916). The graders' own refusals
 * (a product with a bracketed negative, a grouped number with a space in it, a
 * calculation in a number box, a sign left dangling) read the typed text. A
 * look-alike hid the answer from them while the comparison after them read it
 * plain, so 2𝑥(-5) was right for 2x-5 where 2x(-5) is wrong. An answer in any
 * disguise gets the verdict its plain spelling gets.
 */
const PLAIN_ROWS = [
  // [plain spelling, key, field, plain verdict]
  ['2x(-5)', '2x-5', {}, WRONG],
  ['y=-5x(-4)', 'y=-5x-4', {}, WRONG],
  ['5(4)^(n-1)', '5(4)^{n}-1', {}, WRONG],
  ['3(x)(-2)', '3x-2', {}, WRONG],
  ['12+', '12', {}, WRONG],
  ['x=5-', 'x=5', {}, WRONG],
  ['3**x', '3x', {}, WRONG],
  ['1, 250', '1250', { inputProfile: 'number' }, WRONG],
  ['6*3', '18', { inputProfile: 'number' }, WRONG],
  ['x+2', 'x+1', {}, WRONG],
  ['2x(-5)', '-10x', {}, null],
  ['y+1=-4', 'y+1=-4', {}, RIGHT],
  ['1,250', '1250', { inputProfile: 'number' }, RIGHT],
  ['3/4', '3/4', {}, RIGHT],
  ['y=2x+3.', 'y=2x+3', {}, RIGHT],
  ['(3, -4)', '(3,-4)', {}, null],
];
const FULL_WIDTH = (text) => text.replace(/[!-~]/g, (character) => String.fromCharCode(character.charCodeAt(0) + 0xFEE0));
const ITALIC = (text) => text.replace(/[a-z]/g, (character) => (character === 'h' ? '\u210E' : String.fromCodePoint(0x1D44E + character.charCodeAt(0) - 97)));
const BOLD_DIGITS = (text) => text.replace(/[0-9]/g, (character) => String.fromCodePoint(0x1D7CE + Number(character)));
const DISGUISES = {
  'all full width': FULL_WIDTH,
  'full-width brackets': (text) => text.replace(/[()]/g, FULL_WIDTH),
  'full-width signs, commas and full stops': (text) => text.replace(/[-+*/=,.]/g, FULL_WIDTH),
  'italic letters': ITALIC,
  'bold digits': BOLD_DIGITS,
  'a font group': (text) => text.replace(/[a-z]/g, (character) => `\\mathit{${character}}`),
};

test('in any disguise an answer gets the verdict its plain spelling gets, right or wrong, in every grader', () => {
  const plain = withSwitchOn(PLAIN_ROWS.map(([student, key, field]) => [student, key, field]));
  PLAIN_ROWS.forEach(([student, key, , verdict], index) => {
    if (verdict) assert.deepEqual(plain.verdicts[index], verdict, `plain: ${student} for ${key}`);
  });
  for (const [name, disguise] of Object.entries(DISGUISES)) {
    const rows = PLAIN_ROWS.map(([student, key, field], index) => ({ student, disguised: disguise(student), key, field, index }))
      .filter(({ student, disguised }) => disguised !== student);
    assert.ok(rows.length >= 5, `${name} changes ${rows.length} rows`);
    const { verdicts } = withSwitchOn(rows.map(({ disguised, key, field }) => [disguised, key, field]));
    rows.forEach(({ disguised, student, key, index }, at) => assert.deepEqual(verdicts[at], plain.verdicts[index], `${name}: ${disguised} for ${key}, as ${student}`));
  }
});

const SINGLE_ROWS = [
  // [kind, plain spelling, key, plain verdict]
  ['literal', '2x(-5)', '2x-5', false],
  ['literal', '12+', '12', false],
  ['literal', 'y=2x+3', 'y=2x+3', true],
  ['literal', '1, 250', '1250', false],
  ['literal', '1,250', '1250', true],
  ['literal', 'f^-1(x)=(x+9)/4', 'f^-1(x)=(x+9)/4', true],
  ['fraction', '6/8', '3/4', false],
  ['fraction', '3/4', '3/4', true],
  ['fraction', '3/4.', '3/4', true],
  ['pair', '(3,-4)', '(3,-4)', true],
  ['pair', '(3,-4+)', '(3,-4)', false],
  ['system', '(3,-4)', '(3,-4)', true],
  ['table', '12+', '12', false],
  ['table', '-4', '-4', true],
  ['table', '1, 250', '1250', false],
  ['table', '1,250', '1250', true],
  ['table', 'f^-1(x)=(x+9)/4', 'f^-1(x)=(x+9)/4', true],
  ['setCredit', '{1,2+}', '{1,2}', 0],
  ['setCredit', '{1,2}', '{1,2}', 1],
];

test('and in the literal, fraction, pair, system and table boxes, and the partial credit of a set', () => {
  const single = (rows) => withSwitchOn(rows, ['--single']);
  const plain = single(SINGLE_ROWS.map(([kind, student, key]) => [kind, student, key]));
  assert.equal(plain.switchOn, true);
  assert.deepEqual(plain.verdicts, SINGLE_ROWS.map(([, , , verdict]) => verdict));
  for (const [name, disguise] of Object.entries(DISGUISES)) {
    const { verdicts } = single(SINGLE_ROWS.map(([kind, student, key]) => [kind, disguise(student), key]));
    SINGLE_ROWS.forEach(([kind, student, key], index) => assert.equal(verdicts[index], plain.verdicts[index], `${name}: ${kind} ${disguise(student)} for ${key}`));
  }
});

test('the box holds back an unfinished answer in any disguise, as it does the plain one, and no try is used', () => {
  const plain = ['12+', 'x=5-', '3**x', '2x+3'];
  const single = (rows) => withSwitchOn(rows, ['--single']).verdicts;
  const said = single(plain.map((student) => ['notice', student, '']));
  assert.deepEqual(said.map((sentence) => sentence.endsWith('no try is used.')), [true, true, true, false]);
  assert.equal(said[3], '', 'a finished answer is not held back');
  for (const [name, disguise] of Object.entries(DISGUISES)) {
    assert.deepEqual(single(plain.map((student) => ['notice', disguise(student), ''])), said, name);
  }
});

test('a comparison asked directly, not through a grader, reads a disguised answer as its plain spelling too', () => {
  const rows = [['form', '2x(-5)', '2x-5'], ['form', '5(4)^(n-1)', '5(4)^{n}-1'], ['form', '5(4)^(n-1)', '5(4)^{n-1}'], ['grouped', '1, 250', '1250'], ['grouped', '1,250', '1250']];
  const single = (list) => withSwitchOn(list, ['--single']).verdicts;
  assert.deepEqual(single(rows), [false, false, true, false, true]);
  for (const [name, disguise] of Object.entries(DISGUISES)) {
    assert.deepEqual(single(rows.map(([kind, student, key]) => [kind, disguise(student), key])), [false, false, true, false, true], name);
  }
});

test('a key that is itself written with a look-alike still takes itself, and its plain spelling, in a case-sensitive box too', () => {
  const rows = [['f′(x)', 'f′(x)'], ["f'(x)", 'f′(x)'], ['Newton’s law', 'Newton’s law', { caseSensitive: true }], ["Newton's law", 'Newton’s law', { caseSensitive: true }]];
  withSwitchOn(rows).verdicts.forEach((verdict, index) => assert.equal(verdict.path && verdict.secure, true, rows[index][0]));
});

/*
 * THE SWEEP: every authored answer key on the platform, and every choice's
 * options, keeps its verdict. A verdict can only change where the fold
 * changes the text, so the sweep finds every key, option and choice whose
 * text the fold changes (in every tracked JSON file: the teacher imports,
 * drafts, seeds, demo bank, fixtures), and grades each one with the switch
 * off and on: the key as its own answer, and every option against the key.
 */
const KEY_FIELDS = new Set(['answer', 'answers', 'correct', 'correctAnswer', 'acceptedAnswers', 'acceptableAnswers', 'expected', 'answerKeys', 'key']);
const changes = (text) => typeof text === 'string' && foldLookAlikeCharacters(text) !== text;
const sweepCases = () => {
  const files = execFileSync('git', ['ls-files', '*.json'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  const cases = [];
  let keys = 0;
  const visit = (node, where) => {
    if (Array.isArray(node)) return node.forEach((child, index) => visit(child, `${where}[${index}]`));
    if (!node || typeof node !== 'object') return;
    const options = Array.isArray(node.options) && node.options.every((option) => typeof option === 'string') ? node.options : null;
    for (const name of Object.keys(node)) {
      if (!KEY_FIELDS.has(name)) continue;
      const values = (Array.isArray(node[name]) ? node[name] : [node[name]]).filter((value) => typeof value === 'string');
      keys += values.length;
      for (const key of values) {
        if (options && (changes(key) || options.some(changes))) {
          const field = { type: 'choice', options, answer: key };
          options.forEach((option) => cases.push({ where: `${where}.${name} option ${JSON.stringify(option)}`, response: option, field }));
        } else if (changes(key)) {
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

test('the sweep: no authored key or choice changes verdict with the fold on', async () => {
  const { cases, keys, files } = sweepCases();
  assert.ok(files > 400 && keys > 40000, `the sweep reads the banks (${files} files, ${keys} keys)`);
  assert.ok(cases.length > 0, 'there are keys and options the fold changes: each is graded');
  const rows = cases.map(({ response, field }) => ({ response, field }));
  const off = withSwitchOff(rows, ['--assignment']);
  assert.equal(off.switchOn, false);
  const on = await assignmentVerdictsFor(rows);
  assert.equal(on.switchOn, true);
  const changed = cases.filter((_, index) => off.verdicts[index] !== on.verdicts[index]).map(({ where }) => where);
  assert.deepEqual(changed, [], 'every key and option the fold touches grades as before');
  const foldFirst = withSwitchOn(rows, ['--assignment', '--fold-first']);
  assert.equal(foldFirst.foldFirst, true);
  const reordered = cases.filter((_, index) => foldFirst.verdicts[index] !== on.verdicts[index]).map(({ where }) => where);
  assert.deepEqual(reordered, [], 'and grades the same with the fold read first (CF5)');
  // A key graded as its own answer is right, both ways.
  cases.forEach(({ where, response, field }, index) => {
    if (field.type !== 'choice' && response === field.answer) assert.equal(on.verdicts[index], true, where);
  });
});
