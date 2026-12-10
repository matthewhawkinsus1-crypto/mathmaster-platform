/*
 * THE GRADER READS WHAT THE MATH EDITOR WRITES FOR EVERY EXPRESSION AND
 * EQUATION KEY A SECURE TEST CAN ISSUE (TS05).
 *
 * A secure Test kept expression and equation answers in a plain text box: the
 * math editor submits MathLive's LaTeX, not the characters typed, and a right
 * answer the grader could not read would be marked wrong in silence, with no
 * verdict until the results are released. My Math Path already collects these
 * answers in the editor, so every such refusal was a wrong verdict there.
 *
 * tests/browser/editorKeyRoundTrip.mjs typed every expression and equation key
 * the secure runtime can issue into the real editor, the way a student builds
 * it (typed, and built with the keypad), and recorded what the editor held
 * (fixtures/editorKeyRoundTrip.json). On the base the secure grader refused
 * the editor's own spelling of 63 of the 425 expression keys and 32 of the 580
 * equation keys (103 of the 665 recorded spellings):
 *
 *   a set-builder bar      \left\lbrace x\,\middle{\vert}\,x\ne0\right\rbrace
 *   a typed log base       \log_{_{}2}\left(16\right)=4, \log_{10} for log_10
 *   brackets kept inside   \frac{(-(-2)+\sqrt{(12)})}{2}, \sqrt{(t-(18))},
 *                          \sqrt[3]{(3x+2)}
 *   ln over ln             \frac{\ln(3)}{\ln(2)}, whose key ln(3)/ln(2) read as
 *                          ln·(3/l)·n(2)
 *
 * and the sweep (scripts/sweep-equivalence-verdicts.mjs) found three more where
 * typed text is right and the editor's spelling of it was not: a bracketed
 * equation with its sides swapped (`\left(` read as the relation \le), a
 * generator bracket before a power (5\left(3\right)^{n-1}, read as 53^{n-1}),
 * and a braced subscript (P_{n-1} for P_(n-1)). Each now reads as the typed
 * text does; each wrong answer beside it stays wrong.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { sameValue } from '../../functions/shared/answerEquivalence.mjs';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { editorTypedSpelling } from '../../scripts/lib/editorTypedSpelling.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const secureItems = require('../../functions/lib/secureItems.js');

const RECORDED = JSON.parse(readFileSync(new URL('./fixtures/editorKeyRoundTrip.json', import.meta.url), 'utf8'));

// What every recorded field's private grading has; an entry records the rest
// (tests/browser/editorKeyRoundTrip.mjs writes it so).
const GRADING_DEFAULTS = Object.freeze({ id: 'answer', weight: 1, partialCredit: null, accepted: [], numericTolerance: 0.000001, caseSensitive: false, equivalence: null });
const gradingOf = (entry) => ({ ...GRADING_DEFAULTS, expected: entry.key, inputProfile: entry.profile, ...entry.grading });

/** The secure grader's verdict on one recorded field, by its own private grading. */
const gradesRecorded = async (entry, response) => (
  await secureItems.gradeItem({ fields: [gradingOf(entry)] }, { responses: { answer: response } })
).isCorrect === true;

/** The secure grader's verdict for a key typed into a field of this profile. */
const grades = async (response, expected, { profile = 'expression', equivalence = null, accepted = [] } = {}) => {
  const grading = mathPath.privateGradingDefinition({
    responseFields: [{ id: 'answer', inputProfile: profile, expected, accepted, ...(equivalence ? { equivalence } : {}) }],
  });
  return (await secureItems.gradeItem(grading, { responses: { answer: response } })).isCorrect === true;
};

test('every editor spelling recorded from the real editor grades right against its own key', async () => {
  assert.ok(RECORDED.entries.length >= 300, `the real editor's spellings are recorded (node tests/browser/editorKeyRoundTrip.mjs --write); found ${RECORDED.entries.length}`);
  const refused = [];
  for (const entry of RECORDED.entries) {
    // eslint-disable-next-line no-await-in-loop
    if (!(await gradesRecorded(entry, entry.serialized))) refused.push(`${entry.profile} ${entry.variant}: ${entry.serialized} for ${entry.key}`);
  }
  assert.deepEqual(refused, [], 'the editor\'s own spelling of a key a secure Test can issue is refused');
});

test('the recording covers both profiles, both ways of building, and every spelling TS05 taught the grader', () => {
  const has = (predicate) => RECORDED.entries.some(predicate);
  const missing = [];
  for (const profile of ['expression', 'equation']) {
    for (const variant of ['literal', 'natural']) {
      if (!has((entry) => entry.profile === profile && entry.variant === variant)) missing.push(`a ${variant} ${profile} spelling`);
    }
  }
  // A log base typed after `log_`: the editor wrote \log_{_{}2} until the `_`
  // typed in the base `log` opens stopped being drawn (typedSubscriptEntry.js);
  // it now writes \log_2 as the logₐ key does. The grader still reads the old
  // spelling, which answers saved before then hold (the spellings test below).
  if (!has((entry) => entry.variant === 'literal' && /\\log_(?:\d|\{\d+\})\\left\(/.test(entry.serialized))) missing.push('a typed log base');
  for (const [what, pattern] of [
    ['a set-builder bar', /\\middle\{\\vert\}/],
    ['a cube root holding brackets', /\\sqrt\[3\]\{\\left\(/],
    ['a radicand with brackets inside its brackets', /\\sqrt\{\\left\([^}]*\\left\(/],
    ['a numerator with brackets inside its brackets', /\\frac\{\\left\([^}]*\\left\(/],
    ['ln over ln', /\\frac\{\\ln\\left\(/],
    ['a subscript holding an expression', /_\{(?:n-1|\\left\(n-1\\right\))\}/],
  ]) if (!has((entry) => pattern.test(entry.serialized))) missing.push(what);
  assert.deepEqual(missing, [], 'the recording no longer holds these (re-record: node tests/browser/editorKeyRoundTrip.mjs --write)');
});

test('the sweep\'s editor model writes exactly what the real editor held, for every recorded key', () => {
  // scripts/lib/editorTypedSpelling.mjs gives the sweep the editor's spelling
  // of every key in every bank (and the live bank, --extra-bank): it is only
  // as good as its agreement with the real editor — for every key, and for
  // what the driver typed straight through beyond the keys: a power left
  // after one digit (x^11), a function name kept out of a slash's numerator
  // (ln3/ln2), a mixed number (GR33), sqrt without brackets.
  assert.ok((RECORDED.probes || []).length >= 8, 'the driver\'s probes are recorded');
  const differs = [
    ...RECORDED.entries.map(({ key, variant, serialized }) => ({ typed: key, variant, serialized })),
    ...RECORDED.probes.map(({ typed, serialized }) => ({ typed, variant: 'literal', serialized })),
  ]
    .map(({ typed, variant, serialized }) => ({ typed, variant, serialized, model: editorTypedSpelling(typed, { variant }) }))
    .filter(({ serialized, model }) => model !== serialized)
    .map(({ typed, variant, serialized, model }) => `${variant} ${typed}: editor ${serialized}, model ${model}`);
  assert.deepEqual(differs, []);
});

test('each spelling the editor writes now reads as the typed key, and the wrong answer beside it stays wrong', async () => {
  const wrongVerdicts = [];
  for (const [sent, key, misses, options = {}] of [
    // The bar typed inside set braces, typed `!=` or the ≠ key, and a compound.
    ['\\left\\lbrace x\\,\\middle{\\vert}\\,x\\ne0\\right\\rbrace', '{x|x!=0}', ['\\left\\lbrace x\\,\\middle{\\vert}\\,x\\ne1\\right\\rbrace', '\\left\\lbrace y\\,\\middle{\\vert}\\,y\\ne0\\right\\rbrace'], { equivalence: 'setBuilder' }],
    ['\\left\\lbrace x\\,\\middle{\\vert}\\,x!=0\\right\\rbrace', '{x|x!=0}', ['\\left\\lbrace x\\,\\middle{\\vert}\\,x>0\\right\\rbrace'], { equivalence: 'setBuilder' }],
    ['\\left\\lbrace x\\,\\middle{\\vert}\\,x\\ne-2\\land x\\ne4\\right\\rbrace', '{x|x!=-2 and x!=4}', ['\\left\\lbrace x\\,\\middle{\\vert}\\,x\\ne-2\\land x\\ne5\\right\\rbrace', '\\left\\lbrace x\\,\\middle{\\vert}\\,x\\ne-2\\right\\rbrace'], { equivalence: 'setBuilder' }],
    ['\\left\\lbrace y\\,\\middle{\\vert}\\,y>=-5\\right\\rbrace', '{y|y>=-5}', ['\\left\\lbrace y\\,\\middle{\\vert}\\,y>-5\\right\\rbrace'], { equivalence: 'setBuilder' }],
    // A log base typed after \log, and a base of two digits.
    ['\\log_{_{}2}\\left(16\\right)=4', 'log_2(16)=4', ['\\log_{_{}2}\\left(16\\right)=5', '\\log_{_{}4}\\left(16\\right)=4'], { profile: 'equation' }],
    ['L=10\\log_{_{}10}\\left(\\frac{I}{3}\\right)', 'L=10log_10(I/3)', ['L=10\\log_{_{}10}\\left(\\frac{I}{4}\\right)', 'L=\\log_{_{}10}\\left(\\frac{I}{3}\\right)'], { profile: 'equation' }],
    ['L=10\\log_{10}\\left(\\frac{I}{3}\\right)', 'L=10log_10(I/3)', ['L=10\\log_{100}\\left(\\frac{I}{3}\\right)'], { profile: 'equation' }],
    // The same base left with the arrow key and typed on from there: a
    // subscript holding only a baseless subscript (secureAccessParity.mjs).
    ['\\log_{_2}\\left(32\\right)=5', 'log_2(32)=5', ['\\log_{_2}\\left(32\\right)=6', '\\log_{_3}\\left(32\\right)=5', '\\log_{_{2}}\\left(8\\right)=5'], { profile: 'equation' }],
    ['\\log_{_{10}}\\left(1000\\right)=3', 'log_10(1000)=3', ['\\log_{_{100}}\\left(1000\\right)=3'], { profile: 'equation' }],
    // The common log with its base named, or left out against a key that
    // names it (log_10 is log), and a base that is not 10 stays wrong.
    ['\\log_{10}\\left(100\\right)=2', 'log(100)=2', ['\\log_{100}\\left(100\\right)=2', '\\log_{1}\\left(100\\right)=2', '\\log_{10}\\left(100\\right)=3'], { profile: 'equation' }],
    ['\\log\\left(100\\right)=2', 'log_10(100)=2', ['\\log_2\\left(100\\right)=2', '\\log\\left(1000\\right)=2'], { profile: 'equation' }],
    // The ⁿ√ key's root with its index left empty, or 2: the square root.
    ['\\sqrt[]{x-2}', 'sqrt(x-2)', ['\\sqrt[3]{x-2}', '\\sqrt[]{x-3}']],
    ['\\sqrt[\\placeholder{}]{x-2}+1', 'sqrt(x-2)+1', ['\\sqrt[\\placeholder{}]{x-2}+2', '\\sqrt[3]{x-2}+1']],
    ['y=\\sqrt[2]{x}+1', 'y=sqrt(x)+1', ['y=\\sqrt[3]{x}+1', 'y=\\sqrt[20]{x}+1', 'y=\\sqrt[2]{x}+2'], { profile: 'equation' }],
    ['3\\sqrt[2]{2}', '3sqrt(2)', ['3\\sqrt[3]{2}', '2\\sqrt[2]{3}']],
    // Brackets kept inside a root or a numerator.
    ['\\sqrt[3]{\\left(3x+2\\right)}=2', 'cbrt(3x+ 2)=2', ['\\sqrt{\\left(3x+2\\right)}=2', '\\sqrt[3]{\\left(3x+3\\right)}=2'], { profile: 'equation' }],
    ['\\sqrt{\\left(t-\\left(18\\right)\\right)}=2', 'sqrt(t-(18))=2', ['\\sqrt{\\left(t-\\left(19\\right)\\right)}=2', '\\sqrt{\\left(t\\right)}-\\left(18\\right)=2'], { profile: 'equation' }],
    ['\\frac{\\left(-\\left(-2\\right)+\\sqrt{\\left(12\\right)}\\right)}{2}', '(-(-2)+sqrt(12))/2', ['\\frac{\\left(-\\left(-2\\right)-\\sqrt{\\left(12\\right)}\\right)}{2}', '\\frac{\\left(-\\left(-2\\right)+\\sqrt{\\left(12\\right)}\\right)}{4}']],
    // ln over ln — not ln of a quotient, which is what a typed ln3/ln2 builds.
    ['\\frac{\\ln\\left(3\\right)}{\\ln\\left(2\\right)}', 'ln(3)/ln(2)', ['\\frac{\\ln\\left(2\\right)}{\\ln\\left(3\\right)}', '\\ln\\frac{3}{\\ln2}', '\\ln\\left(\\frac{3}{2}\\right)']],
    // A subscript that is an expression.
    ['P_{n}=1.25P_{n-1}', 'P_n=1.25P_(n-1)', ['P_{n}=1.25P_{n+1}', 'P_{n}=1.25P_{n}-1'], { profile: 'equation' }],
    // A generator bracket before a power: 5(3)^(n-1), never 53^(n-1).
    ['5\\left(3\\right)^{n-1}', '5*(3)^(n-1)', ['5\\left(4\\right)^{n-1}', '53^{n-1}']],
    // An equation's sides swapped, as typed text may be (Job P), with the
    // editor's brackets.
    ['3=\\sqrt{\\left(x+4\\right)}', 'sqrt(x+ 4)=3', ['3=\\sqrt{\\left(x+5\\right)}', '4=\\sqrt{\\left(x+4\\right)}'], { profile: 'equation' }],
    ['80\\left(1.5\\right)^{t}=y', 'y=80(1.5)^t', ['80\\left(1.6\\right)^{t}=y', '801.5^{t}=y'], { profile: 'equation' }],
  ]) {
    // eslint-disable-next-line no-await-in-loop
    if (!(await grades(sent, key, options))) wrongVerdicts.push(`refused: ${sent} for ${key}`);
    for (const miss of misses) {
      // eslint-disable-next-line no-await-in-loop
      if (await grades(miss, key, options)) wrongVerdicts.push(`accepted: ${miss} for ${key}`);
    }
  }
  assert.deepEqual(wrongVerdicts, []);
});

test('the other graders read the same spellings the same way (assignment matcher, sameValue)', () => {
  const refused = [];
  for (const [sent, key, inputProfile] of [
    ['\\frac{\\ln\\left(3\\right)}{\\ln\\left(2\\right)}', 'ln(3)/ln(2)', 'expression'],
    ['\\sqrt[3]{\\left(3x+2\\right)}=2', 'cbrt(3x+ 2)=2', 'equation'],
    ['\\log_{_{}2}\\left(16\\right)=4', 'log_2(16)=4', 'equation'],
    ['3=\\sqrt{\\left(x+4\\right)}', 'sqrt(x+ 4)=3', 'equation'],
    ['P_{n}=1.25P_{n-1}', 'P_n=1.25P_(n-1)', 'equation'],
    ['\\sqrt[]{x-2}', 'sqrt(x-2)', 'expression'],
    ['y=\\sqrt[2]{x}+1', 'y=sqrt(x)+1', 'equation'],
    ['\\log_{10}\\left(100\\right)=2', 'log(100)=2', 'equation'],
  ]) {
    if (sameValue(sent, key) !== true) refused.push(`sameValue: ${sent} for ${key}`);
    if (matchesFieldAnswer(sent, { answer: key, inputProfile }) !== true) refused.push(`assignment matcher: ${sent} for ${key}`);
  }
  assert.deepEqual(refused, []);
});

/*
 * THE EDITOR'S DIVISION BINDING (TS05; the owner's decision). A typed slash
 * takes the one factor before it: 2A/h-b_2 is 2·(A/h) − b₂. The editor
 * stacks the whole product typed before the slash: the same keys give
 * \frac{2A}{h}-b_2. Inside a sum, or as an equation's side, the grader now
 * reads the editor's fraction as the typed text binds it. Everywhere else a
 * stacked fraction keeps its reading, so GR35a stands: a lone
 * \frac{3b^2}{a^3} is not 3\frac{b^2}{a^3}, a coefficient moved out of the
 * key's fraction.
 */
test('inside a sum, or as an equation\'s side, the editor\'s stacked product grades as the same keys typed; wrong answers stay wrong', async () => {
  const wrongVerdicts = [];
  for (const [sent, key, misses, options = {}] of [
    ['\\frac{2A}{h}-b_2', '2A/h-b_2', ['\\frac{2A}{h}+b_2', '\\frac{A}{2h}-b_2', '\\frac{2h}{A}-b_2', '\\frac{2A}{h-b_2}', '\\frac{2A}{h}-b_1']],
    ['b_1=\\frac{2A}{h}-b_2', 'b_1=2A/h-b_2', ['b_1=\\frac{A}{2h}-b_2', 'b_1=\\frac{2A}{h-b_2}', 'b_2=\\frac{2A}{h}-b_1'], { profile: 'equation' }],
    ['h=\\frac{2A}{b}', 'h=2A/b', ['h=\\frac{A}{2b}', 'h=\\frac{2b}{A}', 'h=\\frac{2A}{h}', 'b=\\frac{2A}{h}'], { profile: 'equation' }],
    // Its sides swapped, as typed text may be (Job P).
    ['\\frac{2A}{b}=h', 'h=2A/b', ['\\frac{A}{2b}=h'], { profile: 'equation' }],
    ['h=-\\frac{2A}{b}', 'h=-2A/b', ['h=\\frac{2A}{b}', 'h=-\\frac{A}{2b}'], { profile: 'equation' }],
    // A product of two letters, read as typed (Bh/3 is B·(h/3)).
    ['V=\\frac{Bh}{3}', 'V=Bh/3', ['V=\\frac{Bh}{2}', 'V=\\frac{B}{3h}'], { profile: 'equation' }],
    ['t=\\frac{xy}{z}+1', 't=xy/z+1', ['t=\\frac{xz}{y}+1', 't=\\frac{xy}{z}-1'], { profile: 'equation' }],
    // Brackets the editor keeps round the denominator.
    ['y=\\frac{2A}{\\left(h+1\\right)}', 'y=2A/(h+1)', ['y=\\frac{2A}{h}+1', 'y=\\frac{2A}{\\left(h-1\\right)}'], { profile: 'equation' }],
    // The comparisons that split an equation read each side as a side: the
    // form-preserving one (a generator's bracket round the 2), a model
    // equation's, and the defined side of a polynomial equation.
    ['h=\\frac{2A}{b}', 'h=(2)A/b', ['h=\\frac{2b}{A}'], { profile: 'equation' }],
    ['t=\\frac{2A}{b}', 't=2A/b', ['t=\\frac{2b}{A}'], { profile: 'equation', equivalence: 'modelEquation' }],
    ['\\frac{2A}{h}=2x+x^2', '2A/h=x^2+2x', ['\\frac{2A}{h}=2x+x^3', '\\frac{A}{2h}=2x+x^2'], { profile: 'equation' }],
  ]) {
    // eslint-disable-next-line no-await-in-loop
    if (!(await grades(sent, key, options))) wrongVerdicts.push(`refused: ${sent} for ${key}`);
    for (const miss of misses) {
      // eslint-disable-next-line no-await-in-loop
      if (await grades(miss, key, options)) wrongVerdicts.push(`accepted: ${miss} for ${key}`);
    }
  }
  assert.deepEqual(wrongVerdicts, []);
  // …by every grader, not only the secure one.
  const refused = [];
  for (const [sent, key, inputProfile] of [['\\frac{2A}{h}-b_2', '2A/h-b_2', 'expression'], ['h=\\frac{2A}{b}', 'h=2A/b', 'equation'], ['V=\\frac{Bh}{3}', 'V=Bh/3', 'equation']]) {
    if (sameValue(sent, key) !== true) refused.push(`sameValue: ${sent} for ${key}`);
    if (matchesFieldAnswer(sent, { answer: key, inputProfile }) !== true) refused.push(`assignment matcher: ${sent} for ${key}`);
  }
  assert.deepEqual(refused, []);
});

test('everywhere else a stacked fraction keeps its reading: a lone \\frac{3b^2}{a^3} is not 3\\frac{b^2}{a^3} (GR35a)', async () => {
  assert.deepEqual({
    'the editor\'s \\frac{3b^2}{a^3} for a typed 3b^2/a^3': await grades('\\frac{3b^2}{a^3}', '3b^2/a^3'),
    '3\\frac{b^2}{a^3} for a stacked \\frac{3b^2}{a^3}': await grades('3\\frac{b^2}{a^3}', '\\frac{3b^2}{a^3}'),
    '-3\\frac{b^2}{a^3} for a stacked -\\frac{3b^2}{a^3}': await grades('-3\\frac{b^2}{a^3}', '-\\frac{3b^2}{a^3}'),
    'the editor\'s \\frac{2A}{h} for a typed 2A/h': await grades('\\frac{2A}{h}', '2A/h'),
    '2\\frac{A}{h} for a stacked \\frac{2A}{h}': await grades('2\\frac{A}{h}', '\\frac{2A}{h}'),
  }, {
    // The editor's own spelling of a lone quotient was right, and is (GR35a: factor for factor).
    'the editor\'s \\frac{3b^2}{a^3} for a typed 3b^2/a^3': true,
    // A coefficient moved out of a stacked key's fraction is still not the key.
    '3\\frac{b^2}{a^3} for a stacked \\frac{3b^2}{a^3}': false,
    '-3\\frac{b^2}{a^3} for a stacked -\\frac{3b^2}{a^3}': false,
    'the editor\'s \\frac{2A}{h} for a typed 2A/h': true,
    '2\\frac{A}{h} for a stacked \\frac{2A}{h}': false,
  });
  // A power on the whole fraction is the fraction's: (2A/h)² + 1 is not 2·(A/h)² + 1.
  assert.equal(await grades('\\frac{2A}{h}^2+1', '2\\frac{A}{h}^2+1'), false);
  assert.equal(await grades('\\frac{2A}{h}^2+1', '2A/h^2+1'), false);
});
