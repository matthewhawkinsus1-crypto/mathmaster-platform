/*
 * THE SETUP SAYS HOW LONG THE GAME IS (LC-23; behind LIVE_CHALLENGE_PACE).
 * "About 10 minutes of questions, 19 at most." The numbers come from a table
 * worked out from the seed banks and the Solver Race's own planner.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildLengths, renderLengths } from '../../scripts/build-live-challenge-lengths.mjs';
import { QUESTION_CLOCKS, SOLVER_RACE_CLOCKS } from '../../src/platform/liveChallenge/challengeLengths.js';
import { challengeLengthLine } from '../../src/platform/liveChallenge/challengeLength.js';

test('the table is the one the banks and the clock make today', () => {
  assert.equal(readFileSync(new URL('../../src/platform/liveChallenge/challengeLengths.js', import.meta.url), 'utf8'), renderLengths(buildLengths()),
    'run node scripts/build-live-challenge-lengths.mjs');
});

test('Algebra II, ten questions, Regular: the owner\'s own words', () => {
  const game = { roundCount: 10, clockPace: 'regular', courseId: 'algebra2' };
  assert.equal(challengeLengthLine(game), 'About 10 minutes of questions, 19 at most.');
  assert.equal(challengeLengthLine({ ...game, courseId: 'algebra1' }), 'About 5 minutes of questions, 10 at most.');
});

test('the larger number follows the pace and the count; the smaller is the careful time at every pace', () => {
  const line = (data) => challengeLengthLine({ roundCount: 10, clockPace: 'regular', courseId: 'algebra2', ...data });
  const [quick, regular, more] = QUESTION_CLOCKS.algebra2.mixed;
  for (const [clockPace, clock] of [['quick', quick], ['regular', regular], ['more', more]]) {
    assert.equal(line({ clockPace }), `About 10 minutes of questions, ${Math.round(clock / 6)} at most.`);
  }
  assert.equal(line({ roundCount: 20 }), `About ${Math.round(regular / 6)} minutes of questions, ${Math.round(regular / 3)} at most.`);
  assert.equal(line({ clockPace: null }), 'About 10 minutes of questions.', 'no clock, so no most');
});

test('it is the topic\'s own time, and a topic the table lacks is read as the course', () => {
  const topics = Object.entries(QUESTION_CLOCKS.algebra2).filter(([topic]) => topic !== 'mixed').sort((a, b) => a[1][1] - b[1][1]);
  const most = (standardCode) => Number(/, (\d+) at most/.exec(challengeLengthLine({ roundCount: 10, clockPace: 'regular', courseId: 'algebra2', standardCode }))[1]);
  assert.ok(most(topics.at(-1)[0]) > most(topics[0][0]), 'the longest topic takes longer than the shortest');
  assert.equal(most('A2.99Z'), most('mixed'));
});

test('a Solver Race has its own time, by focus and difficulty', () => {
  const race = (difficulty) => challengeLengthLine({ roundCount: 10, clockPace: 'regular', courseId: 'algebra2', solverRace: { focus: 'mixed', difficulty } });
  const { foundation, challenge } = SOLVER_RACE_CLOCKS.mixed;
  assert.ok(challenge[1] > foundation[1]);
  assert.match(race('foundation'), new RegExp(`, ${Math.round(foundation[1] / 6)} at most\\.$`));
  assert.match(race('challenge'), new RegExp(`, ${Math.round(challenge[1] / 6)} at most\\.$`));
});
