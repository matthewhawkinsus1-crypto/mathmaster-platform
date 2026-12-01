// The Radical Workshop's messages, for a Spanish-speaking student and a
// read-aloud student (docs/platform/RADICAL_EXPRESSIONS_TOOL.md §6).
//
// Every sentence the shared grader can say is PRODUCED here from real work on
// real items (not copied from the message table), then translated with the
// curated pack: each must translate in full, and keep its mathematics exactly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLanguagePack, translateWithPack, TRANSLATION_COVERAGE } from '../../src/platform/language/translationProviders.js';
import { maskMath } from '../../src/platform/language/mathSafeText.js';
import { speechTextFor } from '../../src/platform/language/speechText.js';
import { RADICAL_WORKSHOP_MESSAGES, radicalWorkshopFixList } from '../../functions/shared/serverGrading/tools/radicalWorkshop.mjs';

const simplify = (extra) => ({ type: 'radicalWorkshop', mode: 'simplify', index: 2, radicand: '72x^5y^2', coefficient: 3, ...extra });
const cube = (extra) => ({ type: 'radicalWorkshop', mode: 'simplify', index: 3, radicand: '-54x^4', ...extra });
const toExponent = { type: 'radicalWorkshop', mode: 'toExponent', index: 4, base: 'x', power: 2, coefficient: 5, assumePositive: true };
const toRadical = (extra) => ({ type: 'radicalWorkshop', mode: 'toRadical', base: 'x', numerator: 2, denominator: 3, coefficient: 5, ...extra });

// [question, work] — together they reach every key in RADICAL_WORKSHOP_MESSAGES.
const CASES = [
  [simplify(), { perfect: 'x^(1/2)', leftover: '2', outside: '18x^2|y|', inside: '2x' }],
  [simplify(), { perfect: '36x^4y^2', leftover: '3x', outside: '18x^2|y|', inside: '2x' }],
  [simplify({ index: 2, radicand: '72', coefficient: 1 }), { perfect: '-36', leftover: '-2', outside: '6', inside: '2' }],
  [simplify(), { perfect: '72x^4y^2', leftover: 'x', outside: '6x^2|y|', inside: '2x' }],
  [simplify(), { perfect: '36x^3y^2', leftover: '2x^2', outside: '54x^2|y|', inside: '2x' }],
  [simplify(), { perfect: '4x^4y^2', leftover: '18x', outside: '18x|y|', inside: '2x^3' }],
  [cube(), { perfect: '9x^3', leftover: '-6x', outside: '-3x', inside: '2x' }],
  [cube(), { perfect: '27x^3', leftover: '-2x', outside: '-3x^2', inside: '2' }],
  [cube({ radicand: '54x^6' }), { perfect: '54x^6', leftover: '1', outside: '3x^2', inside: '2x^3' }],
  [cube({ radicand: '432' }), { perfect: '8', leftover: '54', outside: '2', inside: '54' }],
  [cube({ radicand: '54', factorStep: false }), { outside: '3', inside: '6' }],
  [cube(), { perfect: '-27x^3', leftover: '2x', outside: '3x', inside: '-2x' }],
  [simplify(), { perfect: '36x^4y^2', leftover: '2x', outside: '18x^2|y|', inside: '(x^(1/2))' }],
  [simplify(), { perfect: '36x^4y^2', leftover: '2x', outside: '18x^2|y|', inside: '-2x' }],
  [simplify(), { perfect: '36x^4y^2', leftover: '2x', outside: '6x^2|y|', inside: '2x' }],
  [simplify(), { perfect: '36x^4y^2', leftover: '2x', outside: '20x^2|y|', inside: '2x' }],
  [simplify(), { perfect: '36x^4y^2', leftover: '2x', outside: '18x^2y', inside: '2x' }],
  [simplify(), { perfect: '36x^4y^2', leftover: '2x', outside: '18|x^2||y|', inside: '2x' }],
  [simplify(), { perfect: '36x^4y^2', leftover: '2x', outside: '18x^3|y|', inside: '2' }],
  [simplify(), { perfect: '36x^4y^2', leftover: '2x', outside: '9x^2|y|', inside: '8x' }],
  [toExponent, { coefficient: '1', base: '5x', numerator: '2', denominator: '0' }],
  [toExponent, { coefficient: '5', base: 'y', numerator: '2', denominator: '4' }],
  [toExponent, { coefficient: '5', base: 'x', numerator: '2', denominator: '1' }],
  [toExponent, { coefficient: '5', base: 'x', numerator: '8', denominator: '1' }],
  [toExponent, { coefficient: '5', base: 'x', numerator: '1', denominator: '4' }],
  [toExponent, { coefficient: '5', base: 'x', numerator: '3', denominator: '7' }],
  [{ ...toExponent, power: 3 }, { coefficient: '5', base: 'x', numerator: '3', denominator: '1' }],
  [{ ...toExponent, power: 3 }, { coefficient: '5', base: 'x', numerator: '4', denominator: '3' }],
  [toRadical(), { coefficient: '1', index: '2', base: 'x', power: '3', placement: 'inside' }],
  [toRadical(), { coefficient: '5', index: '6', base: 'x', power: '4', placement: 'inside' }],
  [toRadical(), { coefficient: '5', index: '1', base: '5x', power: '2', placement: 'inside' }],
  [toRadical(), { coefficient: '5', index: '4', base: 'y', power: '2', placement: 'inside' }],
  [toRadical({ radicalForm: 'inside' }), { coefficient: '5', index: '3', base: 'x', power: '2', placement: 'outside' }],
  [toRadical({ radicalForm: 'outside' }), { coefficient: '5', index: '3', base: 'x', power: '2', placement: 'inside' }],
];

const allKeys = Object.keys(RADICAL_WORKSHOP_MESSAGES);
const produced = CASES.flatMap(([question, work]) => radicalWorkshopFixList(question, work));

test('the cases reach every message the grader has', () => {
  const seen = new Set(produced.map((line) => line.key));
  const missing = allKeys.filter((key) => !seen.has(key));
  assert.deepEqual(missing, [], `no case produces: ${missing.join(', ')}`);
});

test('every produced message translates to Spanish in full, mathematics unchanged', async () => {
  const pack = await loadLanguagePack('es');
  for (const line of produced) {
    const result = translateWithPack(line.text, pack);
    assert.equal(result.coverage, TRANSLATION_COVERAGE.FULL, `not translated: ${line.text}`);
    assert.notEqual(result.text, line.text, line.text);
    assert.deepEqual(maskMath(result.text, { language: 'es' }).tokens.sort(), maskMath(line.text).tokens.sort(), `math changed in: ${result.text}`);
  }
});

test('a message is read aloud as words, not as LaTeX', () => {
  for (const line of produced.filter((entry) => /\$/.test(entry.text))) {
    const spoken = speechTextFor(line.text);
    assert.doesNotMatch(spoken, /\\|\$|\{|\}/, `read aloud: ${spoken}`);
  }
});

test('the message table and the pack agree in both index words', async () => {
  // A message that names the root is in the pack for a square AND a cube root.
  const pack = await loadLanguagePack('es');
  Object.entries(RADICAL_WORKSHOP_MESSAGES).filter(([, entry]) => typeof entry === 'object').forEach(([key, entry]) => {
    ['square', 'cube'].forEach((word) => {
      const sample = entry[word].replace(/\{(\d)\}/g, (whole, n) => `$x^{${Number(n) + 1}}$`);
      assert.equal(translateWithPack(sample, pack).coverage, TRANSLATION_COVERAGE.FULL, `${key} (${word}) has no Spanish`);
    });
  });
});
