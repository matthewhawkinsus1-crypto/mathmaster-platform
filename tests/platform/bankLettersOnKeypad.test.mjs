/*
 * EVERY VERSION OF EVERY QUESTION: a box whose answer needs a letter offers it.
 *
 * secureInequalityKeypadLetters.test.mjs asks this of the version each family
 * issues when no level is named, which was always the easiest one. A family's
 * harder versions were never looked at, and one of them asked for a domain in t
 * and a range in V beside a keypad with x and y only: its labels, "Reasonable
 * domain" and "Reasonable range", named no letter. Every version is read here.
 *
 * The keypad is the one the secure answer field builds (secureAnswerEntry.js).
 * This is a check of its keys, not of a phone screen.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { SECURE_PROFILE_KEYS, secureAnswerEntryFor } from '../../src/platform/assessment/secureAnswerEntry.js';
import { normalizeInteractionInputProfile } from '../../src/platform/interaction/interactionContract.js';
import { effectivePathVariants } from '../../functions/shared/pathQuestionGeneration.mjs';

const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const documentsIn = (folder) => {
  const at = new URL(`../../functions/seeds/${folder}/`, import.meta.url);
  return readdirSync(at).filter((name) => name.endsWith('.json')).flatMap((name) => JSON.parse(readFileSync(new URL(name, at), 'utf8')).documents || []);
};
const shared = new Set(SECURE_PROFILE_KEYS.inequality.map((key) => key.label));
// Words a key may hold, the same list as secureInequalityKeypadLetters.test.mjs.
const WORDS = /\\[A-Za-z]+|\b(?:and|or|pi|inf|oo|abs|sqrt|cbrt|root|log|ln|sin|cos|tan|exp)\b/gi;
/** The single letters a key is written in. */
const lettersOf = (key) => [...new Set(String(key ?? '').replace(WORDS, ' ').match(/[A-Za-z]/g) || [])];

test('every typed inequality box of every version offers each letter its answer needs', async () => {
  const missing = new Set();
  const read = { versions: 0, boxes: 0 };
  for (const question of [...documentsIn('pathQuestionBank'), ...documentsIn('secureAssessments')].filter((entry) => entry.active !== false)) {
    for (const { template, variantIndex } of effectivePathVariants(question)) {
      read.versions += 1;
      if (!(template.responseFields || []).some((field) => normalizeInteractionInputProfile(field.inputProfile) === 'inequality')) continue;
      for (let draw = 0; draw < 3; draw += 1) {
        const { question: issued, reason } = await mathPath.instantiateQuestion({ ...template, variants: undefined }, `letters-${draw}`);
        assert.ok(issued, `${question.id} version ${variantIndex}: ${reason}`);
        const sent = mathPath.buildSanitizedQuestion(issued, { questionInstanceId: 'q' });
        sent.responseFields.forEach((field, index) => {
          if (normalizeInteractionInputProfile(field.inputProfile) !== 'inequality') return;
          if (field.choices?.length || (sent.responseFields.length === 1 && sent.choices.length)) return;
          read.boxes += 1;
          const keys = secureAnswerEntryFor(field, { prompt: sent.prompt }).keys.map((key) => key.label).filter((label) => !shared.has(label));
          lettersOf(issued.responseFields[index].expected).filter((letter) => !keys.includes(letter))
            .forEach((letter) => missing.add(`${question.id} version ${variantIndex} ${field.id}: ${letter} (keys ${keys.join(', ')})`));
        });
      }
    }
  }
  assert.deepEqual([...missing], []);
  assert.ok(read.versions >= 7313 && read.boxes >= 267, JSON.stringify(read));
});

test('the tank question names t and V on the two boxes that need them, and marks them as before', async () => {
  const question = documentsIn('pathQuestionBank').find((entry) => entry.id === 'mm_A_2A_v2_context-domain-range');
  const { template } = effectivePathVariants(question)[3];
  const { question: issued } = await mathPath.instantiateQuestion({ ...template, variants: undefined }, 'tank');
  const [domain, range] = ['domain', 'range'].map((id) => issued.responseFields.find((field) => field.id === id));
  assert.deepEqual([domain.label, range.label], ['Reasonable domain of t', 'Reasonable range of V']);
  const { privateGrading } = await mathPath.buildIssuePlan(issued);
  const right = Object.fromEntries(privateGrading.fields.map((field) => [field.id, field.expected]));
  assert.equal((await mathPath.gradeResponse(privateGrading, { responses: right })).isCorrect, true);
  for (const [id, wrong] of [['domain', domain.expected.replaceAll('t', 'x')], ['range', range.expected.replaceAll('V', 'y')]]) {
    assert.equal((await mathPath.gradeResponse(privateGrading, { responses: { ...right, [id]: wrong } })).isCorrect, false, `${id} in another letter`);
  }
});
