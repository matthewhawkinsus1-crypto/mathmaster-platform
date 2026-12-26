/*
 * "PRACTISE ONE LIKE THIS" FOR ALGEBRA II HONORS OPERATIONS ON POLYNOMIALS
 * (2026-11-06 walkthrough of module 2: none of the lesson's Classwork and
 * Practice items offered one, so a student who missed an item's last try got
 * the worked solution and nothing to try again).
 *
 * Its arithmetic items now get the item itself with new numbers
 * (src/platform/supports/workedExample/polynomialVariant.js, numericVariant.js's
 * second kind). Every variant is checked here independently of how it was made,
 * from the item's own expressions written out below, with
 * the platform's own polynomial reader:
 *   - which items get one, and why the others do not (a word problem, an error
 *     analysis, a sort, a degree, a choice; Dividing Polynomials gets none);
 *   - the same terms, letters, exponents, signs and order, a leading 1 kept,
 *     never easier, the same terms in the answer with the same signs, and a
 *     polynomial the item writes twice written twice;
 *   - never one of the item's answers, nor anything with a key's value;
 *   - every "=" its steps write is true, and each answer is its expression's value;
 *   - the item's own grader (a typed box's, the Workshop's) agrees with its key;
 *   - a student's answer is checked by value, in any equivalent form;
 *   - only after the item closes (the Hint panel offers none), in Spanish too;
 *   - and the item's own hints, back-up step and worked solution are exactly
 *     as they were (tests/platform/fixtures/module2SupportSurfaces.json).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';
import {
  PRACTICE_LIKE_THIS_ROLES,
  PRACTICE_SOURCE,
  PRACTICE_VERDICT,
  buildPracticeLikeThis,
  checkPracticeAnswers,
  checkPracticePart,
  readPracticeAnswer,
} from '../../src/platform/supports/workedExample/practiceLikeThis.js';
import { NUMERIC_VARIANT_KIND, buildNumericVariant } from '../../src/platform/supports/workedExample/numericVariant.js';
import { buildSimilarWorkedExample } from '../../src/platform/supports/workedExample/similarProblem.js';
import { familyFor } from '../../src/platform/supports/families/index.js';
import { parsePolynomial, samePolynomial } from '../../functions/shared/algebraicForm.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { addSubtractKey, areaModelKey } from '../../functions/shared/toolMath/polynomialWorkshop/polynomialMath.mjs';
import polynomialWorkshopGrader from '../../functions/shared/serverGrading/tools/polynomialWorkshop.mjs';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';
import { TRANSLATION_COVERAGE, loadLanguagePack, translateWithPack } from '../../src/platform/language/translationProviders.js';
import { supportSurfacesOf } from './helpers/supportSurfaces.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OPERATIONS = 'tests/fixtures/lessons/Polynomial_Operations.json';
const DIVIDING = 'tests/fixtures/lessons/Polynomial_Division.json';
const MATRICES = 'teacher-import-jsons/algebra2-honors-module1/T2_L3_Solving_Systems_with_Matrices.json';
const DOL2 = 'teacher-import-jsons/algebra2-honors-dol2/District_DOL2_Absolute_Value_and_3x3_Systems_Review.json';

/*
 * Each varied item's work, written out from the lesson (its prompt, its box
 * labels, its Workshop fields), one expression per answer box, in order.
 */
const LESSON_WORK = Object.freeze({
  'polyops-cw-3': ['(4w^3-9w+2)+(-w^3+5w^2+3w)'],
  'polyops-cw-4': ['(7k^2-3k+4)-(2k^2-9k+10)'],
  'polyops-cw-5': ['(8x^3+3x^2-6)-(x^3+6x^2-4)', '(9-4x^2)-(3x-x^2+2)'],
  'polyops-cw-7': ['-r^2(r^2-6r+3)'],
  'polyops-cw-8': ['4g^2(3g^2-2g+5)', '-2ab^2(a^2+3ab-7b)'],
  'polyops-cw-10': ['(n^2+3n-5)(n-4)'],
  'polyops-cw-11': ['(2y^2-y+6)(y+3)'],
  'polyops-pr-2': ['(-2c^3+6c)-(5c^3+6c-c^2)', '(z^4-3z^2-8)-(-z^4+z^2-8z)'],
  'polyops-pr-4': ['3(2b^2-b+4)-5(b^3+b^2-2)'],
  'polyops-pr-5': ['-3x^3(2x^2-7)', '(5x-2)(3x+4)', 'xy(4x-y^2+6)'],
  'polyops-pr-7': ['(2a^2-ab+3b^2)(a+4b)'],
  'polyops-pr-9': ['(2w-3)^2', '(2w-3)^3'],
});
/*
 * Two shapes the lesson has no varied item for, each a lesson item with other
 * polynomials: a monomial with a letter in front of both brackets, and a
 * product whose middle terms cancel.
 */
const OWN_WORK = Object.freeze({
  'own-letters-in-front': ['4n(2n^2-5n+3)+3n(6n-7)'],
  'own-middle-cancels': ['(h^2+h+1)(h-1)'],
});
const WORK = Object.freeze({ ...LESSON_WORK, ...OWN_WORK });
const WORKSHOP = new Set(['polyops-cw-3', 'polyops-cw-4', 'polyops-cw-7', 'polyops-cw-10', 'polyops-pr-7', 'own-middle-cancels']);
// Each box's name, as the practice labels it.
const LABELS = Object.freeze({
  'polyops-cw-3': ['Sum ='],
  'polyops-cw-4': ['Difference ='],
  'polyops-cw-5': ['First difference =', 'Second difference ='],
  'polyops-cw-7': ['Product ='],
  'polyops-cw-8': ['First product =', 'Second product ='],
  'polyops-cw-10': ['Product ='],
  'polyops-cw-11': ['Product ='],
  'polyops-pr-2': ['First difference =', 'Second difference ='],
  'polyops-pr-4': ['Simplified expression ='],
  'polyops-pr-5': ['First product =', 'Second product =', 'Third product ='],
  'polyops-pr-7': ['Product ='],
  'polyops-pr-9': ['Square =', 'Cube ='],
  'own-letters-in-front': ['Simplified expression ='],
  'own-middle-cancels': ['Product ='],
});
// The lesson's other Classwork and Practice items, and why each is not varied.
const NOT_VARIED = Object.freeze({
  'polyops-cw-1': 'a sort: its answer is words',
  'polyops-cw-2': 'degrees: number boxes, not polynomial arithmetic',
  'polyops-cw-6': 'an error analysis: its prompt quotes Nadia\'s work',
  'polyops-cw-9': 'choices, and a test value',
  'polyops-pr-1': 'a word problem: the tapes, and "subtract" in words',
  'polyops-pr-3': 'a sort: its answer is words',
  'polyops-pr-6': 'a sum of cubes: no other numbers this close make both middle terms cancel',
  'polyops-pr-8': 'its prompt names its letters as mathematics too',
  'polyops-pr-10': 'a word problem (the hives), in decimals',
  'polyops-pr-11': 'a word problem (the posters)',
  'polyops-pr-12': 'a word problem (the drone), in decimals',
  'polyops-pr-13': 'a word problem (the key caps), in decimals',
  'polyops-pr-14': 'a word problem (the soap), a choice and a number',
  'polyops-pr-15': 'exam practice: an unknown coefficient and a number',
});

const lessonFiles = () => {
  const files = [];
  readdirSync(join(ROOT, 'teacher-import-jsons')).forEach((folder) => readdirSync(join(ROOT, 'teacher-import-jsons', folder))
    .filter((name) => name.endsWith('.json'))
    .forEach((name) => files.push(`teacher-import-jsons/${folder}/${name}`)));
  readdirSync(join(ROOT, 'docs/assignments')).filter((name) => name.endsWith('.json')).forEach((name) => files.push(`docs/assignments/${name}`));
  readdirSync(join(ROOT, 'tests/fixtures/lessons')).filter((name) => name.endsWith('.json')).forEach((name) => files.push(`tests/fixtures/lessons/${name}`));
  files.push('SAMPLE_AUTHORING_INTENT_V5.json');
  return files;
};
const compiled = new Map();
const itemsOf = (file) => {
  if (!compiled.has(file)) {
    const lesson = compileAuthoringIntentV5(JSON.parse(readFileSync(join(ROOT, file), 'utf8')));
    compiled.set(file, lesson.package.sections.flatMap((section) => section.questions.map((question) => ({ role: section.role, question }))));
  }
  return compiled.get(file);
};
const itemById = (file, id) => {
  const found = itemsOf(file).find((entry) => entry.question.questionId === id);
  assert.ok(found, `${id} is in ${file}`);
  return found.question;
};
const ownItem = {
  'own-letters-in-front': () => {
    const base = itemById(OPERATIONS, 'polyops-pr-4');
    return { ...base, questionId: 'own-letters-in-front', prompt: 'Simplify $4n(2n^2-5n+3)+3n(6n-7)$.', answerFields: [{ ...base.answerFields[0], answer: '8n^3-2n^2-9n' }] };
  },
  'own-middle-cancels': () => ({
    ...itemById(OPERATIONS, 'polyops-pr-6'), questionId: 'own-middle-cancels', prompt: 'Multiply with the area model. $(h^2+h+1)(h-1)$', leftFactor: 'h^2+h+1', rightFactor: 'h-1',
  }),
};
const operationsItem = (id) => (ownItem[id] ? ownItem[id]() : itemById(OPERATIONS, id));

/* ------------------------------------------------ reading mathematics, independently */

const plain = (math) => String(math).replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*').replace(/\^\{(\d+)\}/g, '^$1')
  .replace(/[−–]/g, '-').replace(/\s+/g, '');
const valueOf = (math) => {
  const value = parsePolynomial(plain(math));
  assert.ok(value, `${math} reads as a polynomial`);
  return value;
};
const same = (left, right) => samePolynomial(valueOf(left), valueOf(right), 1e-9);
const mathOf = (line) => (String(line).match(/\$[^$]+\$/g) || []).map((piece) => piece.slice(1, -1));
// One term as a student types it: "-y^3", "4y", "-5", "0".
const typedTerm = (term) => {
  if (!term || term.coefficient === 0) return '0';
  const letters = Object.entries(term.powers).filter(([, power]) => power > 0).map(([letter, power]) => (power === 1 ? letter : `${letter}^${power}`)).join('');
  if (!letters) return String(term.coefficient);
  return `${term.coefficient === -1 ? '-' : term.coefficient === 1 ? '' : term.coefficient}${letters}`;
};
const typedTerms = (terms) => terms.map(typedTerm).join('+').replace(/\+-/g, '-');
// The item's own answers: its boxes' keys, or the Workshop's key for its own polynomials.
const keysOf = (question, id) => {
  if (!WORKSHOP.has(id)) return question.answerFields.filter((field) => field.answerForm === 'simplifiedPolynomial').map((field) => field.answer);
  return [typedTerms(question.mode === 'multiplyArea' ? areaModelKey(question).product : addSubtractKey(question).result)];
};

/*
 * An expression's layout: every coefficient a "#" (an exponent stays), a "#"
 * where a 1 is understood ("x" is "#x"), letters, signs and brackets as written.
 */
const TOKENS = /\d+|[a-z]|[\^+\-()*]/gi;
const layoutOf = (math) => {
  const tokens = plain(math).match(TOKENS);
  return tokens.map((token, index) => {
    const before = tokens[index - 1];
    if (/^\d+$/.test(token)) return before === '^' ? token : '#';
    if (/^[a-z]$/i.test(token) && (!before || ['(', '+', '-'].includes(before))) return `#${token}`;
    return token;
  }).join('');
};
/* Whether each polynomial (each bracket, and the monomial in front) starts with an understood 1. */
const leadingOnes = (math) => {
  const text = plain(math);
  return [/^-?[a-z]/i.test(text), ...[...text.matchAll(/\(-?([0-9]*)[a-z]?/gi)].map((match) => match[1] === '' && /\(-?[a-z]/i.test(match[0]))];
};
/* The sizes of every coefficient, an understood 1 counted as 1. */
const sizeOf = (math) => {
  const tokens = plain(math).match(TOKENS);
  return tokens.reduce((sum, token, index) => {
    const before = tokens[index - 1];
    if (/^\d+$/.test(token)) return before === '^' ? sum : sum + Number(token);
    if (/^[a-z]$/i.test(token) && (!before || ['(', '+', '-'].includes(before))) return sum + 1;
    return sum;
  }, 0);
};
const bracketsOf = (math) => [...plain(math).matchAll(/\(([^()]*)\)/g)].map((match) => match[1]);
/* The sizes of the work's coefficients: each polynomial once however often it is written, and each monomial in front. */
const sizeOfWork = (expressions) => {
  const brackets = [...new Set(expressions.flatMap(bracketsOf))];
  const fronts = expressions.flatMap((math) => [...plain(math).matchAll(/(?:^|[+-])([0-9]*[a-z][a-z0-9^]*|[0-9]+)\(/gi)].map((match) => match[1]));
  return [...brackets, ...fronts].reduce((sum, piece) => sum + sizeOf(piece), 0);
};
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const contentOf = (polynomial) => [...valueOf(polynomial).values()].reduce((g, c) => gcd(g, c), 0);
const signs = (math) => [...valueOf(math)].map(([key, c]) => `${key}${Math.sign(c)}`).sort().join(' ');
const largest = (math) => Math.max(...[...valueOf(math).values()].map(Math.abs));

const SEEDS = 12;
const practicesOf = (question) => {
  const all = [];
  for (let seed = 0; seed < SEEDS; seed += 1) {
    const practice = buildPracticeLikeThis(question, { seed });
    if (practice) all.push(practice);
  }
  return all;
};
// The practices a student meets one after another: the first, then "Another one like this".
const inTurn = (question, count = 3) => {
  const seen = [];
  for (let index = 0; index < count; index += 1) {
    const practice = buildPracticeLikeThis(question, { seed: 0, avoidPrompts: seen.map((entry) => entry.prompt) });
    if (!practice) break;
    seen.push(practice);
  }
  return seen;
};

/* ------------------------------------------------------------------- tests */

/*
 * The Algebra II Honors Thanksgiving packet's Unit 6 reviews Operations on
 * Polynomials with new numbers, in the same Workshop shapes (add, subtract,
 * the area model), so each of its five items is varied the same way. No other
 * lesson's item is: the packet's function sums and products (Unit 3) state
 * their polynomials as f(x) and g(x), which the variant does not rewrite.
 */
const PACKET = 'teacher-import-jsons/thanksgiving-packet/Algebra2_Honors_Thanksgiving_Packet.json';
const PACKET_VARIED = Object.freeze(['tgp-u6-1', 'tgp-u6-2', 'tgp-u6-3', 'tgp-u6-4', 'tgp-u6-5']);

test('Operations on Polynomials, and the packet unit that reviews it: exactly their arithmetic items get a polynomial variant, in no other lesson, and none of Dividing Polynomials', () => {
  const varied = [];
  let read = 0;
  lessonFiles().forEach((file) => itemsOf(file).forEach(({ role, question }) => {
    if (!PRACTICE_LIKE_THIS_ROLES.includes(role)) return;
    read += 1;
    const variant = buildNumericVariant(question, { seed: 0 });
    if (variant?.kind === NUMERIC_VARIANT_KIND.POLYNOMIAL) varied.push(`${file}::${question.questionId}`);
  }));
  assert.ok(read >= 859, `the real lessons are read (${read})`);
  assert.deepEqual(varied.sort(), [
    ...Object.keys(LESSON_WORK).map((id) => `${OPERATIONS}::${id}`),
    ...PACKET_VARIED.map((id) => `${PACKET}::${id}`),
  ].sort());
  // A packet item's variant is a different problem in the same Workshop view.
  PACKET_VARIED.forEach((id) => {
    const question = itemById(PACKET, id);
    const practice = buildPracticeLikeThis(question, { seed: 0 });
    assert.equal(practice?.source, PRACTICE_SOURCE.NUMERIC_VARIANT, `${id}: a variant of the item`);
    assert.equal(practice.kind, NUMERIC_VARIANT_KIND.POLYNOMIAL);
    assert.notEqual(practice.prompt, question.prompt, `${id}: new numbers`);
  });
  // The practice a closed item offers is that variant (no family sibling comes first).
  Object.keys(WORK).forEach((id) => {
    const practice = buildPracticeLikeThis(operationsItem(id), { seed: 0 });
    assert.equal(practice?.source, PRACTICE_SOURCE.NUMERIC_VARIANT, `${id}: a variant of the item`);
    assert.equal(practice.kind, NUMERIC_VARIANT_KIND.POLYNOMIAL);
  });
  Object.entries(NOT_VARIED).forEach(([id, why]) => assert.equal(buildPracticeLikeThis(operationsItem(id), { seed: 0 }), null, `${id}: ${why}`));
  // Every Classwork and Practice item of the lesson is one or the other.
  const lessonIds = itemsOf(OPERATIONS).filter(({ role }) => PRACTICE_LIKE_THIS_ROLES.includes(role)).map(({ question }) => question.questionId).sort();
  assert.deepEqual(lessonIds, [...Object.keys(LESSON_WORK), ...Object.keys(NOT_VARIED)].sort());
  // None of Dividing Polynomials' items is varied in its own numbers. Since WE-I a division item and the monomial
  // quotient have a family sibling (polynomialDivision, algebra2AnswerBoxes),
  // so the practice offered is that sibling, never a numeric variant of the item.
  itemsOf(DIVIDING).filter(({ role }) => PRACTICE_LIKE_THIS_ROLES.includes(role)).forEach(({ question }) => {
    const practice = buildPracticeLikeThis(question, { seed: 0 });
    assert.ok(practice === null || practice.source === PRACTICE_SOURCE.FAMILY, `${question.questionId}: Dividing Polynomials is never varied`);
    assert.equal(buildNumericVariant(question, { seed: 0 }), null, `${question.questionId}: no numeric variant`);
  });
});

test('the work written out here is the item\'s: each expression has its box\'s key', () => {
  Object.entries(WORK).forEach(([id, expressions]) => {
    const question = operationsItem(id);
    if (WORKSHOP.has(id)) {
      assert.equal(question.type, 'polynomialWorkshop');
      const key = question.mode === 'multiplyArea' ? areaModelKey(question).product : addSubtractKey(question).result;
      const fromTool = key.map((term) => `(${term.coefficient})*${Object.entries(term.powers).map(([letter, power]) => `${letter}^${power}`).join('*') || 1}`).join('+');
      assert.ok(same(expressions[0], fromTool), `${id}: ${expressions[0]} is the Workshop's own problem`);
      return;
    }
    const keys = keysOf(question, id);
    assert.equal(keys.length, expressions.length, `${id}: one expression per box`);
    expressions.forEach((expression, index) => assert.ok(same(expression, keys[index]), `${id}: ${expression} = ${keys[index]}`));
  });
});

test('a variant keeps the item\'s shape and is never easier', () => {
  Object.entries(WORK).forEach(([id, expressions]) => {
    const question = operationsItem(id);
    const practices = practicesOf(question);
    assert.ok(practices.length >= 1, `${id}: a variant`);
    const itemBrackets = expressions.flatMap(bracketsOf);
    practices.forEach((practice) => {
      const written = mathOf(practice.prompt);
      assert.equal(written.length, expressions.length, `${id}: the prompt writes one expression per box — ${practice.prompt}`);
      written.forEach((math, index) => {
        const own = expressions[index];
        assert.equal(layoutOf(math), layoutOf(own), `${id}: ${math} is laid out as ${own}`);
        assert.deepEqual(leadingOnes(math), leadingOnes(own), `${id}: a polynomial that starts with 1 still does — ${math}`);
        // The answer has the item's terms, with the item's signs: the same cancel, no other does.
        assert.equal(signs(math), signs(own), `${id}: ${math} has the terms and signs of ${own}`);
        assert.ok(largest(math) <= Math.max(2 * largest(own), largest(own) + 20), `${id}: ${math} stays the item's size`);
        assert.ok(!same(math, own), `${id}: new numbers`);
      });
      assert.ok(sizeOfWork(written) >= sizeOfWork(expressions), `${id}: its coefficients are as large overall (${sizeOfWork(written)} ≥ ${sizeOfWork(expressions)})`);
      // A polynomial the item writes twice is one polynomial twice; different ones stay different.
      const brackets = written.flatMap(bracketsOf);
      assert.equal(brackets.length, itemBrackets.length);
      itemBrackets.forEach((own, i) => itemBrackets.forEach((other, j) => assert.equal(brackets[i] === brackets[j], own === other, `${id}: brackets ${i} and ${j}`)));
      // No polynomial divides through by a common factor unless the item's does.
      brackets.forEach((bracket, index) => assert.ok(contentOf(bracket) === 1 || contentOf(itemBrackets[index]) > 1, `${id}: ${bracket} has no common factor`));
    });
  });
});

test('a variant never gives the item away', () => {
  Object.entries(WORK).forEach(([id]) => {
    const question = operationsItem(id);
    const keys = keysOf(question, id);
    practicesOf(question).forEach((practice) => {
      practice.parts.forEach((part) => keys.forEach((key) => assert.ok(!same(part.expected, key), `${id}: ${part.expected} is not the item's ${key}`)));
      // Nothing the variant writes — prompt, step or answer — has the value of one of the item's keys.
      [practice.prompt, ...practice.steps, practice.answer].flatMap(mathOf)
        .flatMap((math) => math.split(/,\s*\\;\s*/)).flatMap((math) => math.split('='))
        .forEach((side) => keys.forEach((key) => assert.ok(!same(side, key), `${id}: "${side}" is not ${key}`)));
      // Nor is a key written inside a longer line ("… = 2y^3+5y^2+3y+18"), spaced or not.
      const everything = [practice.prompt, ...practice.steps, practice.answer].join('\n').replace(/\s+/g, '');
      keys.forEach((key) => {
        const escaped = plain(key).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        assert.doesNotMatch(everything, new RegExp(`(?<![\\w^.])${escaped}(?![\\w.^])`), `${id}: ${key} is not written`);
      });
    });
  });
});

test('every "=" in a variant\'s worked solution is true, and each answer is its expression\'s value', () => {
  Object.entries(WORK).forEach(([id]) => {
    const question = operationsItem(id);
    practicesOf(question).forEach((practice) => {
      let equations = 0;
      practice.steps.forEach((step) => {
        mathOf(step).flatMap((math) => math.split(/,\s*\\;\s*/)).filter((math) => math.includes('=')).forEach((chain) => {
          const sides = chain.split('=');
          sides.slice(1).forEach((side) => assert.ok(same(sides[0], side), `${id}: "${chain}" in "${step}"`));
          equations += 1;
        });
        // "the opposite of B is −B".
        const opposite = /the opposite of \$([^$]+)\$ is \$([^$]+)\$/.exec(step);
        if (opposite) assert.ok(same(`-(${plain(opposite[1])})`, opposite[2]), `${id}: ${step}`);
      });
      assert.ok(equations >= practice.parts.length, `${id}: it writes its work (${equations} equations)`);
      const written = mathOf(practice.prompt);
      practice.parts.forEach((part, index) => {
        assert.ok(same(part.expected, written[index]), `${id}: ${part.label} ${part.expected} is ${written[index]}`);
        // The steps arrive at it.
        assert.ok(practice.steps.some((step) => mathOf(step).some((math) => math.includes('=') && same(math.split('=').at(-1), part.expected))), `${id}: the steps end at ${part.expected}`);
      });
    });
  });
});

test('the item\'s own grader agrees with a variant\'s key: a typed box\'s, and the Workshop\'s Check', () => {
  Object.entries(WORK).forEach(([id]) => {
    const question = operationsItem(id);
    practicesOf(question).forEach((practice) => {
      const written = mathOf(practice.prompt);
      const typed = practice.parts.map((part) => plain(part.expected));
      const moved = (value) => `${value}+1`;
      if (!WORKSHOP.has(id)) {
        const fields = question.answerFields.filter((field) => field.answerForm === 'simplifiedPolynomial')
          .map((field, index) => ({ ...field, answer: typed[index] }));
        const asked = { ...question, answerFields: fields };
        const grade = (answers) => gradeMultiAnswerResponse(asked, Object.fromEntries(fields.map((field, index) => [field.id, answers[index]]))).parts;
        assert.ok(grade(typed).every((part) => part.isCorrect), `${id}: its keys are graded right`);
        typed.forEach((value, index) => {
          assert.equal(grade(typed.map((other, at) => (at === index ? moved(value) : other)))[index].isCorrect, false, `${id}: an answer off by one is wrong`);
          assert.equal(grade(typed.map((other, at) => (at === index ? keysOf(question, id)[index] : other)))[index].isCorrect, false, `${id}: the item's own key is wrong`);
        });
        return;
      }
      // The Workshop, through its own Check: the work a student who multiplied
      // or combined correctly sends, ending in the variant's answer.
      const math = plain(written[0]);
      let asked;
      let work;
      if (question.mode === 'multiplyArea') {
        const factors = /^(?:\(([^()]+)\)|(-?[^()]+))\(([^()]+)\)$/.exec(math);
        asked = { ...question, leftFactor: factors[1] || factors[2], rightFactor: factors[3] };
        const key = areaModelKey(asked);
        work = (product) => ({ terms: key.cells.map(typedTerm), product });
      } else {
        const [, first, operation, second] = /^\(([^()]+)\)([+-])\(([^()]+)\)$/.exec(math);
        asked = { ...question, firstPolynomial: first, secondPolynomial: second, operation: operation === '-' ? 'subtract' : 'add' };
        const key = addSubtractKey(asked);
        work = (result) => ({ opposites: key.added.map(typedTerm), sums: key.sums.map(typedTerm), result });
      }
      assert.equal(gradeToolCheck(polynomialWorkshopGrader, asked, work(typed[0])).isCorrect, true, `${id}: ${written[0]} = ${typed[0]}, by the Workshop's Check`);
      assert.equal(gradeToolCheck(polynomialWorkshopGrader, asked, work(moved(typed[0]))).isCorrect, false, `${id}: off by one is wrong`);
    });
  });
});

test('the student answers each box, checked by value: any equivalent form is right, a slip is wrong', () => {
  Object.entries(WORK).forEach(([id]) => {
    const question = operationsItem(id);
    const practice = buildPracticeLikeThis(question, { seed: 0 });
    assert.deepEqual(practice.parts.map((part) => part.label), LABELS[id], `${id}: the boxes`);
    practice.parts.forEach((part) => {
      assert.equal(part.checkable, true, `${id}: ${part.label} is checked`);
      const terms = plain(part.expected).match(/[+-]?[^+-]+/g);
      const asTyped = plain(part.expected).replace(/\^(\d+)/g, '^{$1}');
      const reversed = [...terms].reverse().map((term, index) => (index === 0 ? term.replace(/^\+/, '') : /^[+-]/.test(term) ? term : `+${term}`)).join('');
      const firstChanged = plain(part.expected).replace(/^(-?)(\d*)/, (match, sign, digits) => `${sign}${(Number(digits || 1) + 1)}`);
      assert.equal(checkPracticePart(part, part.expected), PRACTICE_VERDICT.CORRECT, `${id}: ${part.expected} as written`);
      assert.equal(checkPracticePart(part, asTyped), PRACTICE_VERDICT.CORRECT, `${id}: ${asTyped}, as MathLive sends it`);
      assert.equal(checkPracticePart(part, reversed), PRACTICE_VERDICT.CORRECT, `${id}: ${reversed}, the terms in another order`);
      assert.equal(checkPracticePart(part, firstChanged), PRACTICE_VERDICT.INCORRECT, `${id}: ${firstChanged}, a coefficient off`);
    });
    // The item's own answers, typed into the variant, are wrong in every box.
    const keys = keysOf(question, id);
    const result = checkPracticeAnswers(practice, Object.fromEntries(practice.parts.map((part, index) => [part.id, keys[index]])));
    assert.deepEqual(result.parts.map((part) => part.verdict), practice.parts.map(() => PRACTICE_VERDICT.INCORRECT), `${id}: the item's answers do not answer it`);
  });
});

test('products of letters are read as products: the letters in any order are right, an exponent on the wrong letter is wrong', () => {
  const [part] = readPracticeAnswer('Product = $6gk^2 - 9gw$').parts;
  assert.equal(part.checkable, true, 'a value written whole as mathematics is mathematics, not the words "gk" and "gw"');
  assert.equal(checkPracticePart(part, '6gk^{2}-9gw'), PRACTICE_VERDICT.CORRECT);
  assert.equal(checkPracticePart(part, '6k^{2}g-9wg'), PRACTICE_VERDICT.CORRECT, 'the letters of a term in another order');
  assert.equal(checkPracticePart(part, '6k\\cdot g\\cdot k-9wg'), PRACTICE_VERDICT.CORRECT, 'written as a product');
  assert.equal(checkPracticePart(part, '3g\\left(2k^{2}-3w\\right)'), PRACTICE_VERDICT.CORRECT, 'not multiplied out: the same value');
  // Only checking by value can tell this one: k·g·k is g·k².
  assert.equal(checkPracticePart(part, '6kgk-9wg'), PRACTICE_VERDICT.CORRECT, 'k twice, side by side');
  assert.equal(checkPracticePart(part, '6kg^{2}-9wg'), PRACTICE_VERDICT.INCORRECT, 'the square on g, not k');
  assert.equal(checkPracticePart(part, '6gk^{2}-9g'), PRACTICE_VERDICT.INCORRECT, 'a letter lost');
  const [three] = readPracticeAnswer('Product = $2a^3 + 7a^2b - ab^2 + 12b^3$').parts;
  assert.equal(checkPracticePart(three, '2a^{3}+7ba^{2}-b^{2}a+12b^{3}'), PRACTICE_VERDICT.CORRECT);
  assert.equal(checkPracticePart(three, '2a^{3}+7a^{2}b-ba^{2}+12b^{3}'), PRACTICE_VERDICT.INCORRECT, 'a²b is not ab²');
  // Prose is still prose: a value written in words is never judged.
  assert.equal(readPracticeAnswer('Product = 6 units to the left').parts[0].checkable, false);
});

test('only once the item has closed: the Hint panel offers no sibling, and "another one" is a new problem', () => {
  Object.keys(WORK).forEach((id) => {
    const question = operationsItem(id);
    assert.equal(familyFor(question), null, `${id}: no question family speaks to it`);
    assert.equal(buildSimilarWorkedExample(question), null, `${id}: no "Try a similar one" while it is open`);
  });
  const question = operationsItem('polyops-cw-10');
  const first = buildPracticeLikeThis(question, { seed: 3 });
  assert.deepEqual(buildPracticeLikeThis(question, { seed: 3 }), first, 'the same seed, the same problem');
  assert.equal(new Set(inTurn(question).map((practice) => practice.prompt)).size, 3, 'another one, and another');
  // A cancellation is kept: (h² + h + 1)(h − 1) = h³ − 1 has one variant with whole numbers up to 4.
  const [only, ...rest] = inTurn(operationsItem('own-middle-cancels'));
  assert.equal(plain(mathOf(only.prompt)[0]), '(h^2+2h+4)(h-2)');
  assert.equal(only.parts[0].expected, 'h^3 - 8');
  assert.deepEqual(rest, []);
});

test('a variant reads in Spanish, every sentence of it', async () => {
  const pack = await loadLanguagePack('es');
  let texts = 0;
  Object.keys(WORK).forEach((id) => inTurn(operationsItem(id)).forEach((practice) => {
    [practice.prompt, ...practice.steps, `Answer: ${practice.answer}`].forEach((text) => {
      const result = translateWithPack(text, pack);
      assert.equal(result.coverage, TRANSLATION_COVERAGE.FULL, `${id}: ${text}\n→ ${result.sentences.filter((sentence) => !sentence.translated && !sentence.mathOnly).map((sentence) => sentence.source).join(' | ')}`);
      texts += 1;
    });
  }));
  assert.ok(texts > 150, `${texts} texts`);
  const [practice] = inTurn(operationsItem('polyops-cw-5'));
  assert.match(translateWithPack(practice.steps[0], pack).text, /^Restar un polinomio es sumar su opuesto: el opuesto de \$/);
});

test('the hints, back-up steps and worked solutions of the two polynomial lessons, the matrices lesson and the DOL #2 review are exactly as they were', () => {
  const before = JSON.parse(readFileSync(join(ROOT, 'tests/platform/fixtures/module2SupportSurfaces.json'), 'utf8'));
  const files = [OPERATIONS, DIVIDING, MATRICES, DOL2];
  assert.deepEqual(Object.keys(before), files);
  files.forEach((file) => {
    const now = supportSurfacesOf(file);
    assert.equal(now.length, before[file].length, `${file}: every item`);
    now.forEach((row, index) => assert.deepEqual(row, before[file][index], `${file} ${row.questionId} (${row.instance})`));
  });
  // The snapshot holds what it says: every item's authored hints (an exit
  // ticket has none: its hints are withheld), and a back-up step and a review
  // where the item has them.
  const operations = before[OPERATIONS];
  assert.equal(operations.length, 32);
  assert.ok(operations.filter((row) => row.section !== 'dol')
    .every((row) => row.hints.length >= 3 && row.hints.every((hint) => hint.startsWith('authored: '))), 'the authored hint ladders');
  assert.equal(operations.find((row) => row.questionId === 'polyops-cw-5').backUp.source, 'authored');
  assert.ok(operations.find((row) => row.questionId === 'polyops-pr-4').review.reasoning.length >= 3);
  assert.ok(before[DOL2].some((row) => row.instance === 'dealt'), 'a family item is read as it is dealt too');
});
