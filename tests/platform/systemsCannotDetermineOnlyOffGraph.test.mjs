// Systems of Equations Rush: "Can't Be Determined" is for lines that HAVE a
// solution but meet OUTSIDE the visible graph, and only for those (the owner's
// rule). Two lines that cross inside the picture must have an answer a student
// can read: a point on a grid line to tap, never "can't be determined" because
// the crossing fell between grid lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../../functions/shared/systemsRush.mjs';
import * as G from '../../functions/shared/systemsGenerator.mjs';
import { RUSH_ATTEMPT_KIND, rushPressAnswer } from '../../functions/shared/graphFeatureRushRules.mjs';

const TIERS = ['easy', 'standard', 'challenge'];
const standardForm = (line) => {
  if (line.orientation === 'vertical') return [1, 0, line.x];
  if (line.orientation === 'horizontal') return [0, 1, line.y];
  return [-line.m, 1, line.b];
};
// The crossing, worked out again from the two lines alone; null when they never meet at one point.
const crossingOf = (left, right) => {
  const [a1, b1, c1] = standardForm(left);
  const [a2, b2, c2] = standardForm(right);
  const det = a1 * b2 - a2 * b1;
  return Math.abs(det) < 1e-12 ? null : { x: (c1 * b2 - c2 * b1) / det, y: (a1 * c2 - a2 * c1) / det };
};

const everySlot = () => S.SYSTEM_KIND_IDS.flatMap((kind) => G.systemVariantsOf(kind).flatMap((variant) => variant.questions
  .flatMap((question) => TIERS.filter((tier) => TIERS.indexOf(tier) >= TIERS.indexOf(variant.minTier))
    .map((tier) => ({ question, kind, variant: variant.id, tier, solutions: variant.solutions, pastEdge: variant.pastEdge === true })))));

test('lines that cross in view always have a point to tap, and "Can\'t Be Determined" is only ever off the graph', () => {
  const seen = { cannotDetermine: 0, visibleCrossings: 0 };
  for (const slot of everySlot()) {
    if (slot.question !== S.SYSTEM_QUESTION.SOLUTION) continue;
    for (let seed = 0; seed < 25; seed += 1) {
      const item = G.generateSystemItem({ slot, seedText: `off-graph-${seed}` });
      const where = `${slot.kind}/${slot.variant}/${slot.tier} #${seed}`;
      const point = crossingOf(item.lines[0], item.lines[1]);
      if (!point) continue;
      const half = item.view.xMax;
      const inView = Math.abs(point.x) <= half && Math.abs(point.y) <= half;
      if (rushPressAnswer(item) === RUSH_ATTEMPT_KIND.CANNOT_DETERMINE) {
        seen.cannotDetermine += 1;
        assert.equal(inView, false, `${where}: (${point.x}, ${point.y}) is inside the graph, so it can be determined`);
      }
      if (inView) {
        seen.visibleCrossings += 1;
        assert.equal(item.targets.length, 1, `${where}: a crossing in view is a point to tap`);
        assert.ok(Number.isInteger(item.targets[0].x) && Number.isInteger(item.targets[0].y), `${where}: on a grid point, readable`);
      }
    }
  }
  assert.ok(seen.cannotDetermine > 0, 'the game still has Can\'t Be Determined items');
  assert.ok(seen.visibleCrossings > 0, 'and still has crossings to tap');
});

test('Can\'t Be Determined is described as off the graph, never as "between grid lines"', () => {
  const words = [
    S.SYSTEM_KINDS.find((entry) => entry.id === 'cannotDetermine'),
    S.SYSTEM_ANSWER_BUTTONS.find((entry) => entry.kind === 'cannotDetermine'),
    S.SYSTEMS_RUSH_PRESETS.find((entry) => entry.id === 'cannotDetermine'),
  ].map((entry) => JSON.stringify(entry)).join(' ');
  assert.doesNotMatch(words, /between grid lines/i);
  assert.match(words, /past the edge|off the graph|outside the graph/i);
});

test('even the known-good fallback system meets off the graph', () => {
  // A variant that does not exist cannot be built, so the item is the fallback.
  const item = G.generateSystemItem({ slot: { question: 'solution', kind: 'cannotDetermine', variant: 'noSuchVariant', tier: 'standard' }, seedText: 'fallback' });
  assert.equal(item.fallback, true);
  const point = crossingOf(item.lines[0], item.lines[1]);
  assert.ok(Math.abs(point.x) > item.view.xMax || Math.abs(point.y) > item.view.xMax, `(${point.x}, ${point.y}) is off the graph`);
  assert.equal(rushPressAnswer(item), RUSH_ATTEMPT_KIND.CANNOT_DETERMINE);
  assert.equal(item.pastEdge, true, 'and it is worded as past the edge');
});

test('the settings check refuses a question none of the chosen kinds can ask, in a teacher\'s sentence', () => {
  for (const question of ['yIntercept', 'xIntercept']) {
    const problem = S.systemsConfigProblem({ questions: [question], kinds: ['cannotDetermine'] });
    assert.match(problem, /^Nothing you chose can ask for the (y|x)-intercepts: "Can't be determined" only comes up in solution questions\. Choose /, `${question}: ${problem}`);
    assert.throws(() => S.normalizeSystemsRushConfig({ questions: [question], kinds: ['cannotDetermine'] }), (error) => error.name === 'SystemsRushConfigError');
  }
  // Mixed with a kind that can ask it, the same game is fine, and so is a solution question.
  for (const config of [
    { questions: ['yIntercept'], kinds: ['slanted', 'cannotDetermine'] },
    { questions: ['xIntercept'], kinds: ['parallel', 'cannotDetermine'] },
    { questions: ['yIntercept', 'solution'], kinds: ['slanted', 'cannotDetermine'] },
  ]) assert.equal(S.systemsConfigProblem(config), null, JSON.stringify(config));
  // And every preset still validates and still deals something.
  for (const preset of S.SYSTEMS_RUSH_PRESETS) {
    const config = S.normalizeSystemsRushConfig({ presetId: preset.id });
    assert.ok(G.generateSystemsQuestion({ seed: `p-${preset.id}`, studentKey: 'a', roundIndex: 0, questionIndex: 0, config }), `${preset.id} deals an item`);
  }
});

test('the refusal table is the generator\'s truth: a kind can ask a question exactly when it has a slot', () => {
  for (const kind of S.SYSTEM_KIND_IDS) {
    for (const question of S.SYSTEM_QUESTION_IDS) {
      for (const tier of TIERS) {
        const hasSlot = G.systemsSlotCatalog({ questions: [question], kinds: [kind] }, tier).length > 0;
        const refused = (S.KIND_CANNOT_ASK[kind] || []).includes(question);
        if (refused) assert.equal(hasSlot, false, `${kind} cannot ask ${question} at ${tier}, so it has no slot`);
      }
      const anyTier = TIERS.some((tier) => G.systemsSlotCatalog({ questions: [question], kinds: [kind] }, tier).length > 0);
      assert.equal(anyTier, !(S.KIND_CANNOT_ASK[kind] || []).includes(question), `${kind} / ${question}: the table and the catalog agree`);
    }
  }
});

test('SYSTEMS_GENERATOR_VERSION is 2: any change to generated items must bump it (a room made under another version refuses to issue or grade)', () => {
  assert.equal(G.SYSTEMS_GENERATOR_VERSION, 2);
});
