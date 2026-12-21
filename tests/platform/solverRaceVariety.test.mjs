/*
 * SOLVER RACE VARIETY (SOLVER-RACE-VARIETY, parts 1 and 3 of the Live
 * Challenge step algebra findings page).
 *
 * The owner, after watching his classes: "the students were getting the same
 * exact equations back to back". Every student in a room still gets the same
 * equation each round (one plan per room, from its seed). What changes:
 *
 *   part 1  a race never deals the same structure (the same kind of equation,
 *           new numbers) twice in a row while the chosen band has another
 *           structure that can still be dealt. A teacher's chosen band is never
 *           left for this (borrowing from a neighbouring band is the owner's
 *           question L7). A band with one structure, or whose other structures
 *           have no unused equation left in this race (a fixed answer such as
 *           "no solution" is dealt once a race), still repeats.
 *   part 3  no right side that gives the answer away (x/6 = 9/6 reads off
 *           x = 9; (x-1)/5-1 = 3/5-1 reads off x - 1 = 3): one number, in
 *           lowest terms; and never a coefficient of 1 written out (1*x).
 *
 * Kept: one equation per round for the whole room (the plan is the seed's);
 * the deliberate no-solution items stay reachable; every generated form has
 * its worked solution, which starts from the equation exactly as dealt. That
 * a room created before this change plays out its stored rounds is proved
 * through the real callables in tests/integration/solverRaceStoredPlan.test.mjs.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DIFFICULTY_BANDS,
  SOLVER_RACE_CATALOG,
  SOLVER_RACE_DIFFICULTIES,
  SOLVER_RACE_FOCUS,
  generateSolverRaceQuestion,
  planSolverRace,
  solverRaceQuestionKeys,
} from '../../functions/shared/solverRace.mjs';

const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const keyOf = (suffix) => suffix.replace(/^solverRace_[A-Za-z]+_/, '');

// Every question a structure can deal, sampled widely (small structures are exhausted: |x| = r has 8).
const DEALABLE = new Map();
const dealable = (structure) => {
  if (!DEALABLE.has(structure.id)) {
    DEALABLE.set(structure.id, Array.from({ length: 600 }, (_, index) => generateSolverRaceQuestion(structure, `dealable-${index}`)));
  }
  return DEALABLE.get(structure.id);
};

test('part 1: a race never deals one structure twice in a row while its band has another that can still be dealt', () => {
  const violations = [];
  let pairs = 0;
  let repeats = 0;
  for (const focus of SOLVER_RACE_FOCUS) {
    for (const difficulty of SOLVER_RACE_DIFFICULTIES) {
      for (const roundCount of [3, 10, 20]) {
        for (let seed = 0; seed < 12; seed += 1) {
          const race = planSolverRace({ roundCount, focus, difficulty, seed: `variety-${seed}` });
          const used = new Set();
          race.forEach((question, index) => {
            if (index > 0) {
              pairs += 1;
              const before = race[index - 1];
              if (question.familyId === before.familyId) {
                repeats += 1;
                // Another structure of the same family and band with an equation this race has not used?
                const others = SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === question.challengeFamily
                  && entry.difficultyBand === question.difficultyBand && entry.id !== question.familyId);
                const usable = others.filter((entry) => dealable(entry).some((candidate) => !solverRaceQuestionKeys(candidate).some((key) => used.has(key))));
                if (usable.length) violations.push(`${focus}/${difficulty}/${roundCount}/variety-${seed} round ${index + 1}: ${keyOf(question.familyId)} again, though ${usable.map((entry) => keyOf(entry.id)).join(', ')} could be dealt`);
              }
            }
            solverRaceQuestionKeys(question).forEach((key) => used.add(key));
          });
        }
      }
    }
  }
  assert.ok(pairs > 5000, `the grid was played (${pairs} pairs)`);
  assert.deepEqual(violations.slice(0, 10), [], `${violations.length} violations (${repeats} repeats in ${pairs} pairs)`);
});

test('part 1: a band chosen by the teacher is never left by the planner, and its structures take turns', () => {
  // Literal equations are left out: by key each literal structure is one
  // equation (its letters are only renamed), so a literal band runs out within
  // a race and the existing distinct-draw fallback leaves it, as on main. The
  // literal pool is a later slice.
  for (const family of SOLVER_RACE_FOCUS.filter((focus) => !['mixed', 'literalEquation'].includes(focus))) {
    for (const band of DIFFICULTY_BANDS) {
      const pool = SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === family && entry.difficultyBand === band);
      const reusable = pool.filter((entry) => !/^(?:no solution|all real numbers)$/.test(entry.expectedFinalRelation));
      if (reusable.length < 2) continue;
      const race = planSolverRace({ roundCount: 10, focus: family, difficulty: band, seed: 'turns' });
      assert.ok(race.every((question) => question.difficultyBand === band), `${family}/${band}: every round in the band`);
      const dealt = new Set(race.map((question) => question.familyId));
      assert.ok(reusable.every((entry) => dealt.has(entry.id)), `${family}/${band}: each reusable structure of the band is dealt (${[...dealt].map(keyOf).join(', ')})`);
    }
  }
});

test('part 1: the deliberate no-solution and all-real-numbers items stay reachable', () => {
  const dealt = (focus, difficulty) => new Set(Array.from({ length: 6 }, (_, seed) => planSolverRace({ roundCount: 10, focus, difficulty, seed: `special-${seed}` }))
    .flat().map((question) => keyOf(question.familyId)));
  assert.ok(dealt('absoluteValueEquation', 'challenge').has('no_solution'));
  assert.ok(dealt('absoluteValueInequality', 'challenge').has('none'));
  assert.ok(dealt('absoluteValueInequality', 'advanced').has('all_real'));
  assert.ok(dealt('absoluteValueEquation', 'ramp').has('no_solution'));
});

test('one equation per round for the whole room: the plan is the seed\'s alone', () => {
  for (const focus of SOLVER_RACE_FOCUS) {
    const options = { roundCount: 12, focus, difficulty: 'developing', seed: 'room-7' };
    assert.deepEqual(planSolverRace(options), planSolverRace(options), focus);
  }
});

const SAMPLES = 400;
const everyDeal = () => SOLVER_RACE_CATALOG.flatMap((structure) => Array.from({ length: SAMPLES }, (_, index) => generateSolverRaceQuestion(structure, `forms-${index}`)));

test('part 3: no coefficient of 1 is written out, anywhere a round deals', () => {
  const written = everyDeal().filter((question) => /(?:^|[^\d.])1\*/.test(question.equation)).map((question) => question.equation);
  assert.deepEqual([...new Set(written)].slice(0, 10), []);
});

test('part 3: no right side gives the answer away; each is one number in lowest terms', () => {
  const problems = [];
  const lowest = (text) => {
    const match = String(text).match(/^(-?\d+)(?:\/(\d+))?$/);
    if (!match) return null;
    return { numerator: Number(match[1]), denominator: match[2] ? Number(match[2]) : 1, inLowestTerms: !match[2] || (Number(match[2]) > 1 && gcd(Number(match[1]), Number(match[2])) === 1) };
  };
  for (const question of everyDeal()) {
    const key = keyOf(question.familyId);
    const [left, right] = question.equation.split(' = ');
    if (question.challengeFamily === 'linearEquation' && key === 'divide') {
      // Foundation: a whole number, no giveaway and no new fraction step (the integrator's ruling of 20 Dec).
      const value = lowest(right);
      if (!value || value.denominator !== 1) problems.push(`${question.equation}: the Foundation right side is not a whole number`);
      // Never ±1 either: x/7 = 1 prints the answer on the left (the integrator's ruling of 20 Dec).
      if (value && Math.abs(value.numerator) === 1) problems.push(`${question.equation}: the right side is ±1, x is the divisor`);
      if (Number(left.match(/^x\/(\d+)$/)[1]) * (value?.numerator ?? NaN) !== Number(question.expectedFinalRelation.split('=')[1])) problems.push(`${question.equation}: does not solve to ${question.expectedFinalRelation}`);
    }
    if (question.challengeFamily === 'linearEquation' && key === 'fraction') {
      const value = lowest(right);
      if (!value || !value.inLowestTerms) problems.push(`${question.equation}: the right side is not one number in lowest terms`);
    }
    if (question.challengeFamily === 'absoluteValueEquation' && key === 'fraction') {
      const value = lowest(right);
      if (!value || !value.inLowestTerms) problems.push(`${question.equation}: the right side is not one number in lowest terms`);
    }
  }
  assert.deepEqual([...new Set(problems)].slice(0, 10), []);
});

test('every generated form resolves to its worked solution, which starts from the equation exactly as dealt', () => {
  const asLatex = (text) => String(text).replace(/^(-?)(\d+)\/(\d+)$/, '$1\\frac{$2}{$3}');
  const problems = [];
  for (const question of everyDeal()) {
    const review = question.solutionReview;
    if (!review || !Array.isArray(review.reasoning) || !review.reasoning.length) {
      problems.push(`${question.equation}: no worked solution`);
      continue;
    }
    const key = keyOf(question.familyId);
    if ((question.challengeFamily === 'linearEquation' && ['divide', 'fraction'].includes(key)) || (question.challengeFamily === 'absoluteValueEquation' && key === 'fraction')) {
      const right = question.equation.split(' = ')[1];
      if (!review.reasoning[0].endsWith(`= ${asLatex(right)}$.`)) problems.push(`${question.equation}: the solution starts "${review.reasoning[0]}"`);
    }
  }
  assert.deepEqual([...new Set(problems)].slice(0, 10), []);
});

const FIXED_ANSWER = /^(?:no solution|all real numbers)$/i;

test('no race opens on a fixed-answer item ("No solution", "All real numbers") while its band has another structure', () => {
  const opened = [];
  let fixedLater = 0;
  for (const focus of SOLVER_RACE_FOCUS) {
    for (const difficulty of SOLVER_RACE_DIFFICULTIES) {
      for (const roundCount of [3, 10, 20]) {
        for (let seed = 0; seed < 40; seed += 1) {
          const race = planSolverRace({ roundCount, focus, difficulty, seed: `opener-${seed}` });
          const [first] = race;
          const band = SOLVER_RACE_CATALOG.filter((entry) => entry.challengeFamily === first.challengeFamily && entry.difficultyBand === first.difficultyBand);
          if (FIXED_ANSWER.test(first.expectedFinalRelation) && band.some((entry) => !FIXED_ANSWER.test(entry.expectedFinalRelation))) {
            opened.push(`${focus}/${difficulty}/${roundCount}/opener-${seed}: ${first.equation}`);
          }
          fixedLater += race.slice(1).filter((question) => FIXED_ANSWER.test(question.expectedFinalRelation)).length;
        }
      }
    }
  }
  assert.deepEqual(opened.slice(0, 10), [], `${opened.length} races open on a fixed-answer item`);
  assert.ok(fixedLater > 100, `fixed-answer items are still dealt later in a race (${fixedLater})`);
  // Absolute-value inequalities at Advanced: all_real is dealt, never first.
  const advanced = Array.from({ length: 40 }, (_, seed) => planSolverRace({ roundCount: 10, focus: 'absoluteValueInequality', difficulty: 'advanced', seed: `opener-${seed}` }));
  assert.ok(advanced.every((race) => !FIXED_ANSWER.test(race[0].expectedFinalRelation)));
  assert.ok(advanced.every((race) => race.some((question) => FIXED_ANSWER.test(question.expectedFinalRelation))), 'all_real still comes, once');
});

test('Foundation linear races keep every equation distinct inside a race with the whole-number divide (10/10, 20/20)', () => {
  for (const roundCount of [10, 20]) {
    for (let seed = 0; seed < 200; seed += 1) {
      const race = planSolverRace({ roundCount, focus: 'linearEquation', difficulty: 'foundation', seed: `distinct-${seed}` });
      assert.equal(new Set(race.map((question) => question.equation.replace(/\s+/g, ''))).size, roundCount, `distinct-${seed}, ${roundCount} rounds`);
    }
  }
});

test('every fraction a worked solution\'s steps show is in lowest terms', () => {
  // The steps only: the answer's check substitutes the value (x = 12 into x/4
  // is \\frac{12}{4} = 3), which is meant to be written out.
  const problems = [];
  for (const question of everyDeal()) {
    const text = (question.solutionReview?.reasoning || []).join(' ');
    for (const [, numerator, denominator] of text.matchAll(/\\frac\{(-?\d+)\}\{(\d+)\}/g)) {
      if (gcd(Number(numerator), Number(denominator)) !== 1 || Number(denominator) === 1) problems.push(`${question.equation}: \\frac{${numerator}}{${denominator}}`);
    }
  }
  assert.deepEqual([...new Set(problems)].slice(0, 10), []);
});
