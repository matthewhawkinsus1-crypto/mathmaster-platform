/*
 * ALGEBRA II POLYNOMIALS AND RADICALS: THE FAIR FORMS OF EVERY TYPED KEY
 * (the content audit, 2026-12-05).
 *
 * Fourteen lessons students are working in now, ahead of the Unit Test:
 *   algebra2-polynomials-radicals/              Lessons 1–5
 *   algebra2-polynomials-radicals-honors/       Lessons 1–5 (and Step Algebra)
 *   algebra2-honors-radicals/                   Lessons 1–3
 *
 * Each lesson's own suite checks its keys against its prompts. This holds
 * what a student may TYPE for those keys, through the server's ordinary
 * grader, in the versions a class meets: a factorization in any factor order,
 * with a binomial's terms swapped or a sign moved between two factors; a sum
 * in any term order; a radical written √(…) or sqrt(…); a set in any order.
 * And what must stay wrong: an expanded answer to "factor", a radical that is
 * not simplified, a number moved by one, a sign flipped.
 *
 * The audit found no key, prompt or worked solution to change in these files.
 * Two fair forms the default (form-keeping) box refuses on main, `2(4+x)^4`
 * and `1+y^(1/2)`, are a platform grader fix with its own test
 * (graderReorderInsideBrackets.test.mjs, on its own pull request).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import * as followThrough from '../../functions/shared/followThrough.mjs';
import '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { versionsOf } from './helpers/lessonFileChecks.mjs';

const FILES = [
  'algebra2-polynomials-radicals/1_Factoring_Polynomials.json',
  'algebra2-polynomials-radicals/2_Remainder_and_Factor_Theorems.json',
  'algebra2-polynomials-radicals/3_Radical_Expressions.json',
  'algebra2-polynomials-radicals/4_Rational_Exponents.json',
  'algebra2-polynomials-radicals/5_Solving_Radical_Equations.json',
  'algebra2-polynomials-radicals-honors/1_Factoring_Polynomials_Honors.json',
  'algebra2-polynomials-radicals-honors/2_Remainder_and_Factor_Theorems_Honors.json',
  'algebra2-polynomials-radicals-honors/3_Radical_Expressions_Honors.json',
  'algebra2-polynomials-radicals-honors/4_Rational_Exponents_Honors.json',
  'algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors.json',
  'algebra2-polynomials-radicals-honors/5_Solving_Radical_Equations_Honors_Step_Algebra.json',
  'algebra2-honors-radicals/L1_nth_Roots.json',
  'algebra2-honors-radicals/L2_Operations_with_Radical_Expressions.json',
  'algebra2-honors-radicals/L3_Rational_Exponents.json',
];
const VERSIONS = 6;

const FIELDS = FILES.flatMap((file) => {
  const { questions } = compileTeacherImport(readFileSync(new URL(`../../teacher-import-jsons/${file}`, import.meta.url), 'utf8'));
  return questions.filter((question) => question.type === 'multiAnswer').flatMap((question) => (
    versionsOf(question, question.questionFamily ? VERSIONS : 1).flatMap((version) => (version.answerFields || [])
      .filter((field) => field.type !== 'choice' && field.inputProfile !== 'choice')
      .map((field) => ({ file, version, field, key: String(field.answer).replace(/\s+/g, '') })))
  ));
});

const verdict = ({ version, field }, typed) => {
  const key = Object.fromEntries(version.answerFields.map((each) => [each.id, String(each.answer)]));
  return gradeMultiAnswerResponse(version, { ...key, [field.id]: typed }, { followThrough }).isCorrect;
};
const where = ({ file, version, field }, typed) => `${file.split('/').pop()} ${version.questionId} ${field.id}: "${typed}" for "${field.answer}"`;

// Top-level pieces of a sum or a product, brackets kept whole.
const split = (text, isCut) => {
  const parts = [];
  let depth = 0;
  let current = '';
  for (const character of text) {
    if ('({['.includes(character)) depth += 1;
    if (')}]'.includes(character)) depth -= 1;
    if (depth === 0 && current && isCut(character, current)) { parts.push(current); current = ''; }
    current += character;
  }
  return [...parts, current];
};
const termsOf = (text) => split(text, (character, before) => '+-'.includes(character) && !/[\^*/(]$/.test(before));
const reversedSum = (text) => {
  const terms = termsOf(text).map((term) => (/^[+-]/.test(term) ? term : `+${term}`));
  return terms.length < 2 || /[|]/.test(text) ? null : terms.reverse().join('').replace(/^\+/, '');
};
// A product written as a monomial, then bracketed factors: `3x^2(2x+y)(…)`.
const factorsOf = (text) => {
  const match = /^([^()]*?)((?:\([^()]*\)(?:\^\d+)?)+)$/.exec(text);
  if (!match) return null;
  return { lead: match[1], groups: match[2].match(/\([^()]*\)(?:\^\d+)?/g) };
};
const binomialTerms = (group) => {
  const match = /^\(([^()]*)\)(\^\d+)?$/.exec(group);
  const terms = match ? termsOf(match[1]) : [];
  return terms.length === 2 ? { terms: terms.map((term) => (/^[+-]/.test(term) ? term : `+${term}`)), power: match[2] || '' } : null;
};
const swapped = (group) => {
  const binomial = binomialTerms(group);
  return binomial ? `(${[...binomial.terms].reverse().join('').replace(/^\+/, '')})${binomial.power}` : null;
};
const negated = (group) => {
  const binomial = binomialTerms(group);
  if (!binomial || binomial.power) return null;
  return `(${binomial.terms.map((term) => (term[0] === '+' ? '-' : '+') + term.slice(1)).join('').replace(/^\+/, '')})`;
};

test('every typed key in the fourteen lessons is right as written', () => {
  assert.ok(FIELDS.length > 1500, `${FIELDS.length} typed boxes`);
  const refused = FIELDS.filter((entry) => !verdict(entry, entry.field.answer)).map((entry) => where(entry, entry.field.answer));
  assert.deepEqual(refused, []);
});

test('a factorization is right in any factor order, with a binomial written either way round, or a sign moved between two factors', () => {
  const misses = [];
  let checked = 0;
  for (const entry of FIELDS.filter(({ field }) => field.gradingMode === 'factoredForm')) {
    const factors = factorsOf(entry.key);
    if (!factors) continue;
    const { lead, groups } = factors;
    const forms = [];
    if (groups.length > 1) forms.push(lead + [...groups].reverse().join(''), [lead, ...groups].filter(Boolean).join('*'));
    groups.forEach((group, index) => {
      const turned = swapped(group);
      if (turned) forms.push(lead + groups.map((other, position) => (position === index ? turned : other)).join(''));
    });
    const signed = groups.map((group, index) => (negated(group) ? index : -1)).filter((index) => index >= 0);
    if (signed.length >= 2) forms.push(lead + groups.map((group, index) => (index === signed[0] || index === signed[1] ? negated(group) : group)).join(''));
    for (const form of forms) {
      checked += 1;
      if (!verdict(entry, form)) misses.push(where(entry, form));
    }
  }
  assert.ok(checked > 300, `${checked} factorizations`);
  assert.deepEqual(misses, []);
});

test('an expanded answer, a dropped factor or a changed sign is still wrong for "factor"', () => {
  const accepted = [];
  let checked = 0;
  for (const entry of FIELDS.filter(({ field }) => field.gradingMode === 'factoredForm')) {
    const factors = factorsOf(entry.key);
    if (!factors || factors.groups.length + (factors.lead ? 1 : 0) < 2) continue;
    const wrong = [
      factors.lead ? factors.groups.join('') : factors.groups.slice(1).join(''),
      entry.key.replace(/\(([^()]*?)([+-])/, (all, head, sign) => `(${head}${sign === '+' ? '-' : '+'}`),
    ];
    for (const form of wrong) {
      if (form === entry.key) continue;
      checked += 1;
      if (verdict(entry, form)) accepted.push(where(entry, form));
    }
  }
  assert.ok(checked > 300, `${checked} wrong factorizations`);
  assert.deepEqual(accepted, []);
  // Expanded forms, written out for one item of each kind.
  const field = (id, fieldId) => FIELDS.find((entry) => entry.version.questionId === id && entry.field.id === fieldId);
  for (const [id, fieldId, expanded] of [
    ['fp-p-8', 'first', '4x^2+10x+6'],
    ['fp-p-9', 'c', '9b^4-25'],
    ['fp-p-10', 'second', '8c^3-g^3'],
    ['fp-cw-11', 'factored', '6(x^2-4)(x+5)'],
  ]) assert.equal(verdict(field(id, fieldId), expanded), false, `${id} ${fieldId}: ${expanded}`);
});

test('a sum is right in any term order, and a radical is right written sqrt(…) or √(…)', () => {
  const misses = [];
  let checked = 0;
  for (const entry of FIELDS) {
    const forms = [];
    // A typed polynomial, root sum or quotient answer, outside a bracket.
    if (!/[()|/]/.test(entry.key) && /[a-z√∛∜]/.test(entry.key)) {
      const reversed = reversedSum(entry.key);
      if (reversed) forms.push(reversed);
    }
    if (/√\(/.test(entry.key)) forms.push(entry.key.replace(/([a-z0-9)])√\(/g, '$1*sqrt(').replace(/√\(/g, 'sqrt('));
    if (/√\d+/.test(entry.key) && entry.field.gradingMode === 'simplestRadicalForm') forms.push(entry.key.replace(/√(\d+)/g, '√($1)'));
    for (const form of forms) {
      checked += 1;
      if (!verdict(entry, form)) misses.push(where(entry, form));
    }
  }
  assert.ok(checked > 200, `${checked} forms`);
  assert.deepEqual(misses, []);
});

test('a radical that is not yet simplified is wrong where the box asks for simplest form', () => {
  const accepted = [];
  let checked = 0;
  let barsChecked = 0;
  for (const entry of FIELDS.filter(({ field }) => field.gradingMode === 'simplestRadicalForm')) {
    // Absolute-value bars the answer needs, left off (`2xy^2` for `2|x|y^2`).
    if (/\|/.test(entry.key)) {
      const withoutBars = entry.key.replace(/\|/g, '');
      barsChecked += 1;
      if (verdict(entry, withoutBars)) accepted.push(where(entry, withoutBars));
    }
    const match = /^(-?)(\d+)√(\d+)$/.exec(entry.key);
    if (!match) continue;
    const unsimplified = `${match[1]}√${Number(match[2]) ** 2 * Number(match[3])}`;
    checked += 1;
    if (verdict(entry, unsimplified)) accepted.push(where(entry, unsimplified));
  }
  assert.ok(checked > 100, `${checked} unsimplified radicals`);
  assert.ok(barsChecked > 20, `${barsChecked} keys with absolute-value bars`);
  assert.deepEqual(accepted, []);
});

test('a number moved by one, or with its sign flipped, is wrong; a set is right in any order', () => {
  const problems = [];
  let checked = 0;
  for (const entry of FIELDS) {
    if (entry.field.inputProfile === 'number' && Number.isFinite(Number(entry.key))) {
      const value = Number(entry.key);
      const tolerance = Number(entry.field.numericTolerance) || 0;
      // "Nearest whole number" boxes take ±1 for a calculator's rounding.
      for (const wrong of [value + 1 + 2 * tolerance, value - 1 - 2 * tolerance, ...(value ? [-value] : [])]) {
        checked += 1;
        if (verdict(entry, String(wrong))) problems.push(`${where(entry, String(wrong))} accepted`);
      }
    }
    const set = /^\{(.+)\}$/.exec(entry.key);
    if (set) {
      const members = set[1].split(',');
      const reordered = `{${[...members].reverse().join(', ')}}`;
      checked += 1;
      if (!verdict(entry, reordered)) problems.push(`${where(entry, reordered)} refused`);
      if (members.length > 1) {
        checked += 1;
        if (verdict(entry, `{${members.slice(1).join(',')}}`)) problems.push(`${where(entry, `{${members.slice(1).join(',')}}`)} accepted`);
      }
    }
  }
  assert.ok(checked > 1000, `${checked} checks`);
  assert.deepEqual(problems, []);
});
