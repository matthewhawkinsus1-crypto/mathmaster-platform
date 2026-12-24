/*
 * The arithmetic in a My Math Path explanation, worked out by the test on every
 * version a student can draw. "0-(-7)=-6" came from a template that filled in
 * the wrong letter; the line read well, and only its numbers were wrong.
 * An equation is worked out when both sides are numbers. One the question means
 * to be false ("5=8, so there is no solution") is listed with its reason.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { create, all } from 'mathjs';
import { effectivePathVariants, generatePathInstanceWithRetries, hasPathGenerator } from '../../functions/shared/pathQuestionGeneration.mjs';

const { evaluate } = create(all);
const DIR = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
const DRAWS = 40;
const MEANT_TO_BE_FALSE = new Map([
  ['mm_asvab_mk_6_3D_which_integer_statement_is_wrong', 'names the wrong statement the question asks for'],
  ['mm_asvab_mk_8_8C_no_solution_or_every_value', 'the x terms cancel and leave a false statement'],
  ['mm_asvab_mk_A_3F_parallel_lines_said_to_meet_later', 'the x terms cancel and leave a false statement'],
  ['mm_gen_8_8_9_parallel-error', 'the x terms cancel and leave a false statement'],
]);

const clean = (side) => side
  .replace(/\\left|\\right|\\[,;! ]/g, '').replace(/−/g, '-').replace(/(\d)\{?,\}?(?=\d{3}\b)/g, '$1')
  .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)')
  .replace(/\\cdot|\\times|×|·/g, '*').replace(/\\div|÷/g, '/').replace(/\^\{([^{}]*)\}/g, '^($1)').trim();
/** The number a side stands for, or null when it holds a letter, a unit or words. */
const numberOf = (side) => {
  const text = clean(side);
  if (!/\d/.test(text) || /[^\d\s.+\-*/^()]/.test(text.replace(/sqrt/g, ''))) return null;
  try {
    const value = evaluate(text);
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  } catch { return null; }
};
/** LaTeX raises one character: "2^26^2" is 2²·6², and "2^12" shows as 2¹2. */
const asLatex = (math) => math.replace(/\^(\d)(?=[\d(])/g, '^{$1}*');
const places = (side) => (side.match(/\.(\d+)/)?.[1] || '').length;
/** Every "number = number" in a text that is wrong; "≈" allows one unit in the last place. */
const wrongIn = (text) => {
  const pieces = [...text.matchAll(/\$([^$]*)\$/g)].map((match) => asLatex(match[1]))
    .concat(text.replace(/\$[^$]*\$/g, ' ; ').split(/[;:]|, |\. |\.$|\b(?:and|so|is|are|gives?|give|then|because|for|at|with|makes?|to|coefficient)\b/));
  return pieces.flatMap((piece) => {
    const sides = piece.replace(/\.\s*$/, '').split(/(\\approx|≈|=)/);
    const wrong = [];
    for (let at = 1; at < sides.length; at += 2) {
      const [left, right] = [numberOf(sides[at - 1]), numberOf(sides[at + 1])];
      if (left === null || right === null) continue;
      worked += 1;
      const room = sides[at] === '=' ? 1e-9 * Math.max(1, Math.abs(left)) : 10 ** -Math.min(places(sides[at - 1]) || 9, places(sides[at + 1]));
      if (Math.abs(left - right) > room) wrong.push(`${sides[at - 1]}${sides[at]}${sides[at + 1]}`.trim());
    }
    return wrong;
  });
};
let worked = 0;

test('the check works an equation out, and leaves words and letters alone', () => {
  assert.deepEqual(wrongIn('The $x^2$ coefficient is $0-(-7)=-6$.'), ['0-(-7)=-6']);
  assert.deepEqual(wrongIn('The x^4 coefficient is 3-5=-1.'), ['3-5=-1']);
  assert.deepEqual(wrongIn('$\\frac{1}{3}\\approx0.33$ and $2\\cdot3=6$, so x=2 and $3x=6$.'), []);
  assert.deepEqual(wrongIn('$\\sqrt{2^26^2}=12$'), []);
  assert.deepEqual(wrongIn('$2^12=4096$').length, 1);
  assert.deepEqual(wrongIn('$\\frac{2}{3}\\approx0.76$'), ['\\frac{2}{3}\\approx0.76']);
});

test('every equation between numbers in every explanation is true', () => {
  const found = new Map();
  const seenFalse = new Set();
  const banks = fs.readdirSync(DIR).filter((file) => file.endsWith('_pathQuestionBank_seed.json')).sort();
  worked = 0;
  banks.flatMap((file) => JSON.parse(fs.readFileSync(new URL(file, DIR), 'utf8')).documents).forEach((document) => {
    effectivePathVariants(document).forEach(({ template }, variant) => {
      const count = hasPathGenerator(template) ? DRAWS : 1;
      for (let draw = 0; draw < count; draw += 1) {
        const question = hasPathGenerator(template)
          ? generatePathInstanceWithRetries(template, `arithmetic|${document.id}|${variant}|${draw}`, 4).question
          : template;
        const texts = [question.solutionReview, question.supportHints, question.attemptFeedback]
          .flatMap((part) => (JSON.stringify(part ?? '').match(/"(?:[^"\\]|\\.)*"/g) || []).map((text) => JSON.parse(text)));
        texts.flatMap(wrongIn).forEach((equation) => {
          if (MEANT_TO_BE_FALSE.has(document.id)) seenFalse.add(document.id);
          else found.set(`${document.id} v${variant}`, equation);
        });
      }
    });
  });
  assert.deepEqual([...found].map(([where, equation]) => `${where}: ${equation}`), []);
  assert.deepEqual([...MEANT_TO_BE_FALSE.keys()].filter((id) => !seenFalse.has(id)), [], 'every question on the list still states something false');
  assert.ok(worked > 10000, `worked out ${worked} equations`);
});
