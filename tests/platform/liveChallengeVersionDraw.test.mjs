/*
 * NO LEVEL ASKED FOR IS NOT LEVEL 0.
 *
 * mathPath.instantiateQuestion sends null when a caller names no level, and the
 * generator read null as the number 0, so a family with versions always issued
 * its easiest one. Live Challenge is the caller that names none. What it should
 * do was already written down: "No adaptive target means legacy
 * deterministic-random variant selection" (pathQuestionGeneration.mjs).
 *
 * Held here: the seed chooses when no level is asked for; a caller that names a
 * level (My Math Path, the course Test) draws exactly what it drew before; the
 * exam simulation names the lowest level, so it keeps issuing what it always
 * has; and no version a live round cannot present is ever drawn. The four Live
 * Challenge calls run against a real Firestore in
 * tests/integration/liveChallengeVersionDraw.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { effectivePathVariants, hasPathVariants } from '../../functions/shared/pathQuestionGeneration.mjs';
import { liveChallengeEligible } from '../../functions/shared/liveChallenge.mjs';
import { liveChallengeDrawable, replayDrawable } from '../../functions/shared/liveChallengeDraw.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');
const { resolveAdaptiveRigor } = require('../../functions/lib/rigorPolicy.js');
const source = (file) => readFileSync(new URL(`../../functions/${file}`, import.meta.url), 'utf8');
const folder = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
const bank = readdirSync(folder).flatMap((file) => JSON.parse(readFileSync(new URL(file, folder), 'utf8')).documents || []).filter((question) => question.active !== false);

const family = {
  id: 'level-family', prompt: 'x', dok: 2, difficultyBand: 3,
  generator: { version: 1, parameters: { a: { type: 'int', min: 1, max: 9 } } },
  responseFields: [{ id: 'answer', inputProfile: 'number', expected: '{{a}}' }],
  variants: [[1, 1], [2, 2], [2, 2], [2, 3], [3, 4]].map(([dok, difficultyBand], index) => ({ dok, difficultyBand, prompt: `Version ${index}: {{a}}` })),
};
const versionOf = async (question, seed, options) => Number(/Version (\d)/.exec((await mathPath.instantiateQuestion(question, seed, options)).question.prompt)[1]);
const seeds = Array.from({ length: 80 }, (_, index) => `level-${index}`);

test('with no level the seed chooses among all versions, and the same seed chooses the same one', async () => {
  const drawn = await Promise.all(seeds.map((seed) => versionOf(family, seed)));
  assert.deepEqual([...new Set(drawn)].sort(), [0, 1, 2, 3, 4]);
  assert.deepEqual(await Promise.all(seeds.map((seed) => versionOf(family, seed))), drawn);
  assert.deepEqual(await Promise.all(seeds.map((seed) => versionOf(family, seed, { preferredDok: null, preferredDifficultyBand: null }))), drawn);
});

test('with a level, every draw is the one it was before the change', async () => {
  const draws = [];
  for (const preferredDok of [0, 1, 2, 3]) {
    for (const preferredDifficultyBand of [0, 1, 2, 3, 4, 5]) {
      for (const seed of seeds.slice(0, 25)) draws.push(await mathPath.instantiateQuestion(family, seed, { preferredDok, preferredDifficultyBand }));
    }
  }
  // Taken on main d542afea7, before the change.
  assert.equal(createHash('sha256').update(JSON.stringify(draws)).digest('hex'), '81b5b815a5dc0b1b946b5387150c5eff211bd41858a3184ad9a00ada763a1ad8');
});

test('My Math Path always names a level', () => {
  for (const courseLevel of ['standard', 'honors', undefined]) {
    for (const profile of [undefined, {}, { mastery: { status: 'Mastered' } }, { mastery: { status: 'Developing' } }, { mastery: { status: 'Needs Attention', estimate: 20 } }]) {
      const rigor = resolveAdaptiveRigor({ courseLevel, profile });
      assert.ok(rigor.preferredDok >= 1 && rigor.preferredDifficultyBand >= 1, JSON.stringify(rigor));
    }
  }
  assert.match(source('mathPathFunctions.js'), /instantiateQuestion\([\s\S]{0,400}preferredDok,\s+preferredDifficultyBand,/);
});

test('the exam simulation names the lowest level, and issues what it always has', async () => {
  assert.match(source('testCycleFunctions.js'), /instantiateQuestion\(authored, `\$\{examSessionId\}\|\$\{questionInstanceId\}`, \{\s+preferredDok: 0,\s+preferredDifficultyBand: 0,\s+\}\)/);
  for (const seed of seeds) assert.equal(await versionOf(family, seed, { preferredDok: 0, preferredDifficultyBand: 0 }), 0);
});

test('every Live Challenge call draws through the one function', () => {
  const live = source('liveChallengeFunctions.js');
  const [draw] = /async function drawLiveChallengeQuestion\([\s\S]*?\n\}\n/.exec(live);
  assert.equal(live.replace(draw, '').includes('mathPath.instantiateQuestion('), false, 'only drawLiveChallengeQuestion draws');
  assert.equal(live.match(/= await drawLiveChallengeQuestion\(/g).length, 4, 'opening, dry-run grading, progress, submission');
});

test('a second-chance round keeps the version of its original round and draws its own numbers', async () => {
  let other = 0;
  for (const question of bank.filter((entry) => hasPathVariants(entry) && liveChallengeEligible(entry))) {
    const drawable = liveChallengeDrawable(question);
    for (let game = 0; game < 6; game += 1) {
      const original = await mathPath.instantiateQuestion(drawable, `challenge|replay-${game}|0|${question.id}`);
      const seed = `challenge|replay-${game}|8|${question.id}`;
      const pinned = replayDrawable(drawable, original);
      const version = drawable.variants[original.parameters.__variantIndex];
      assert.deepEqual(pinned.variants, [version], question.id);
      // Exactly that version as the replay's own seed fills it, whichever way it is asked for.
      const { question: replay } = await mathPath.instantiateQuestion(pinned, seed);
      const { variants: unused, ...base } = question;
      assert.deepEqual(replay, (await mathPath.instantiateQuestion({ ...base, ...version }, seed)).question, question.id);
      if ((await mathPath.instantiateQuestion(drawable, seed)).parameters.__variantIndex !== original.parameters.__variantIndex) other += 1;
    }
  }
  assert.ok(other > 100, `${other} replays would have changed version by their own seed`);
  assert.equal(replayDrawable(family, { parameters: null }), family);
  const single = { id: 'one', prompt: 'x' };
  assert.equal(replayDrawable(single, { parameters: null }), single);
});

test('no family in the bank can put a question in a round that a student cannot answer', async () => {
  const left = {};
  let families = 0;
  for (const question of bank.filter((entry) => hasPathVariants(entry) && liveChallengeEligible(entry))) {
    families += 1;
    const drawable = liveChallengeDrawable(question);
    const removed = effectivePathVariants(question).filter((entry) => !liveChallengeEligible(entry.template)).map((entry) => entry.variantIndex);
    if (removed.length) left[question.id] = removed;
    else assert.equal(drawable, question, `${question.id}: nothing to leave out, nothing changed`);
    for (let index = 0; index < 20; index += 1) {
      const { question: issued, reason } = await mathPath.instantiateQuestion(drawable, `challenge|sweep-${index}|0|${question.id}`);
      assert.ok(issued, `${question.id}: ${reason}`);
      assert.ok(liveChallengeEligible(issued), `${question.id}: "${issued.prompt}" cannot be answered safely in a round`);
    }
  }
  assert.ok(families >= 141, `${families} families`);
  // Both ask for a choice in words the readiness rule reads as choices that are missing.
  assert.deepEqual(left, { 'mm_A_9B_v2_recover-start': [2], 'mm_A2_4H_v2_downward-opening-strict-between': [1] });
});

test('a family with no version a round can present is refused, not drawn', () => {
  const unusable = { ...family, prompt: 'Select the correct answer.', variants: family.variants.map((variant) => ({ ...variant, prompt: 'Select the correct answer.' })) };
  assert.equal(liveChallengeEligible(unusable), false);
  assert.equal(liveChallengeDrawable(unusable), null);
});
