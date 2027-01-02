/*
 * THE STEP ALGEBRA REPLAY WORKS EACH ANSWER OUT ONCE, AND PLAYS THE SAME.
 *
 * Writing the built-in moves (stepAlgebraMovesFor) plays every move, and the
 * replay (replayStepAlgebra) plays them again. The moves themselves were
 * already kept (playedMoves); whether an equation is solved and how its text
 * reads were worked out again each time, about twenty more parses an example
 * (docs/plans/2026-12-19-step-algebra-parse-count.md). They are kept now too.
 *
 * What a student is shown must not change by a byte. The fixture holds every
 * Step Algebra worked example the platform plays: each authored replay in the
 * repository's lessons, the family example of each Step Algebra question there
 * (and the runtime harness's) at twelve seeds, and the built-in moves for 720
 * linear equations, with the sha256 of each output as main computed it before
 * this change. Each is computed again here and must match.
 *
 * Moving explanations (MOVING_EXPLANATIONS) are on as shipped, and add to a
 * step's board one thing: `stage`, the parts that move. So each is checked with
 * the switch stood off by name, whole, and with it on, without `stage`.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { replayStepAlgebra, stepAlgebraMovesFor } from '../../src/platform/supports/workedExample/stepAlgebraReplay.js';
import { workedExampleFor } from '../../src/platform/supports/workedExample/examplePlayer.js';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/stepAlgebraReplaySnapshot.json', import.meta.url), 'utf8'));
const sha = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const outputOf = ({ kind, input }) => {
  if (kind === 'authored') return replayStepAlgebra({ sibling: input.sibling, moves: input.moves });
  if (kind === 'family') return workedExampleFor(input.question, { seed: input.seed, sectionRole: 'classwork' });
  const moves = stepAlgebraMovesFor({ equation: input.equation });
  return { moves, replay: moves ? replayStepAlgebra({ sibling: { equation: input.equation }, moves }) : null };
};

const withMoving = (on, run) => {
  const before = globalThis.__MOVING_EXPLANATIONS__;
  globalThis.__MOVING_EXPLANATIONS__ = on;
  try { return run(); } finally { globalThis.__MOVING_EXPLANATIONS__ = before; }
};
const withoutStage = (value) => JSON.parse(JSON.stringify(value, (key, part) => (key === 'stage' ? undefined : part)));

test('the snapshot covers every kind of Step Algebra example the platform plays', () => {
  assert.ok(fixture.counts.authored >= 10, `${fixture.counts.authored} authored replays`);
  assert.ok(fixture.counts.family >= 190, `${fixture.counts.family} family examples`);
  assert.equal(fixture.counts.builtIn, 720);
  assert.equal(fixture.cases.length, fixture.counts.authored + fixture.counts.family + fixture.counts.builtIn);
});

test('every Step Algebra example plays byte for byte as it did before', () => withMoving(false, () => {
  const changed = fixture.cases.filter((entry) => sha(outputOf(entry)) !== entry.sha256)
    .map(({ kind, input }) => `${kind}: ${input.equation || input.question?.equation || input.sibling?.equation}${input.seed !== undefined ? ` (seed ${input.seed})` : ''}`);
  assert.deepEqual(changed, []);
}));

test('played a second time, in another order, every example is still the same', () => withMoving(false, () => {
  // The kept answers must never stand in for a different question.
  const changed = [...fixture.cases].reverse().filter((entry) => sha(outputOf(entry)) !== entry.sha256).map(({ kind }) => kind);
  assert.deepEqual(changed, []);
}));

// Last, because the replay keeps the last few moves it played, with their parts: a build never changes its switch.
test('moving, every example says the same, byte for byte, beside the parts that move', () => withMoving(true, () => {
  let moving = 0;
  const changed = [...fixture.cases, ...[...fixture.cases].reverse()].filter((entry) => {
    const output = outputOf(entry);
    if (JSON.stringify(output).includes('"stage":')) moving += 1;
    return sha(withoutStage(output)) !== entry.sha256;
  }).map(({ kind }) => kind);
  assert.deepEqual(changed, []);
  assert.ok(moving > 0, 'control: some of them do move');
}));
