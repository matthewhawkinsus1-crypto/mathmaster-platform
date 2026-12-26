/*
 * A ROUND'S CLOCK COMES FROM ITS QUESTION (LC-2, LC-19), behind
 * LIVE_CHALLENGE_CAREFUL_CLOCK (functions/shared/liveChallengeSwitches.mjs).
 *
 * The server's own opening, candidate list and dry-run round are run here, with
 * the bank's own questions, by loading functions/liveChallengeFunctions.js with
 * its private functions handed out. Held:
 *   - off, as shipped: every playable question in the banks is drawn or left
 *     out, and runs, exactly as main's rule says (written out below, so a change
 *     to the shared rule shows too);
 *   - on: the clock is twice the careful seconds, rounded up to 5, never under
 *     20, at least 90 for a multi-step question, for the version that was
 *     issued; nothing is left out for want of time, and no question gets less
 *     time than main gives it (at settings over 60, which main stretched without
 *     looking at the question, only a race keeps that promise);
 *   - the clock never depends on the answer;
 *   - what each teacher's setting means.
 */
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import * as live from '../../functions/shared/liveChallenge.mjs';
import { questionDok } from '../../functions/shared/liveChallengeDifficulty.mjs';
import { LIVE_CHALLENGE_CAREFUL_CLOCK, carefulClockOn } from '../../functions/shared/liveChallengeSwitches.mjs';
import { SOLVER_RACE_CATALOG } from '../../functions/shared/solverRace.mjs';
import {
  MAX_CAREFUL_CLOCK_SECONDS, carefulClockSecondsFor, carefulSecondsFor, clockTimesCarefulFor, stepsOf, validateChallengeRound,
} from '../../functions/shared/liveChallengeRoundTiming.mjs';
import { liveChallengeSectionLines } from '../../src/platform/contract/liveChallengeContract.js';
import { replaySummary } from '../../src/platform/liveChallenge/challengeReplayModel.js';

const functionsDir = fileURLToPath(new URL('../../functions/', import.meta.url));
const require = createRequire(path.join(functionsDir, 'index.js'));
const sampling = require('./lib/challengeSampling.js');

/** liveChallengeFunctions.js, with the functions a callable keeps to itself. */
const server = (() => {
  const file = path.join(functionsDir, 'liveChallengeFunctions.js');
  const loaded = new Module(file, null);
  loaded.filename = file;
  loaded.paths = Module._nodeModulePaths(functionsDir);
  loaded._compile(`${readFileSync(file, 'utf8')}\nexports.__private = { loadChallengeCandidates, prepareLiveChallengeRoundOpening, buildDryRunRound, draw: drawLiveChallengeQuestion };`, file);
  return loaded.exports.__private;
})();

const folder = path.join(functionsDir, 'seeds/pathQuestionBank');
const BANKS = Object.fromEntries(readdirSync(folder).filter((file) => file.endsWith('_seed.json')).map((file) => [
  file.replace('_pathQuestionBank_seed.json', ''),
  JSON.parse(readFileSync(path.join(folder, file), 'utf8')).documents.filter((question) => question.active !== false && live.liveChallengeEligible(question)),
]));
const PLAYABLE = Object.values(BANKS).flat();
const BY_ID = new Map(PLAYABLE.map((question) => [question.id, question]));
// The one read the opening makes.
const db = { collection: () => ({ doc: (id) => ({ get: async () => ({ exists: BY_ID.has(id), data: () => BY_ID.get(id) }) }), where: () => ({}) }) };

const turnOn = () => { globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__ = true; };
afterEach(() => { delete globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__; });

const open = (question, { roundSeconds = 45, timingMode = 'timed', roomId = 'clock' } = {}) => server.prepareLiveChallengeRoundOpening(db, {
  roomId, roundIndex: 0,
  room: { challengeMode: question.pathToolId === 'stepAlgebra' ? 'solverRace' : 'standard', roundSeconds, timingMode },
  privateState: { questionIds: [question.id], roundQuestions: BY_ID.has(question.id) ? null : [question] },
});
// The version the server issues for this round, through its one draw.
const issuedFor = async (question, roomId = 'clock') => (await server.draw(question, { roomId, roundIndex: 0, questionId: question.id })).question;
const SETTINGS = [15, 20, 30, 45, 60, 90, 120];

/* main 4d3a1e29f206's rule, written out. */
const mainAdjusted = (question, setting) => {
  const depth = Math.max(1, Math.floor(Number(question.solutionDepth || question.expectedProductiveStepCount) || 1));
  let reference = depth <= 1 ? 25 : depth === 2 ? 35 : depth === 3 ? 45 : 55 + Math.min(15, (depth - 4) * 5);
  if (/literal|absolute/.test(String(question.challengeFamily || question.pathToolId || '').toLowerCase())) reference = Math.max(reference, 55);
  if (/advanced|challenge/.test(String(question.difficultyBand || question.difficulty || '').toLowerCase())) reference += 5;
  return Math.max(15, Math.min(120, Math.round(reference * (setting / 45))));
};
const mainClock = (question, setting) => ((questionDok(question) ?? 0) >= 3 ? Math.max(90, mainAdjusted(question, setting)) : mainAdjusted(question, setting));
const mainDraws = (question, setting) => (questionDok(question) ?? 0) <= 2 || (questionDok(question) === 3 && mainAdjusted(question, setting) >= 90);

const candidatesFrom = async (questions, options) => {
  const original = sampling.sampleBankWindow;
  sampling.sampleBankWindow = async () => questions.map((question) => ({ id: question.id, data: () => question }));
  try {
    return await server.loadChallengeCandidates(db, { courseId: 'algebra1', standardCode: 'A.1A', ...options });
  } finally { sampling.sampleBankWindow = original; }
};

test('off as shipped, and the build reads the same constant', async () => {
  assert.equal(LIVE_CHALLENGE_CAREFUL_CLOCK, false);
  assert.equal(carefulClockOn(), false);
  const { default: config } = await import('../../vite.config.js');
  const built = await config({ command: 'build', mode: 'production' });
  assert.equal(built.define['globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__'], JSON.stringify(LIVE_CHALLENGE_CAREFUL_CLOCK));
});

test('off: every playable question in the banks opens with main\'s clock, at every setting', async () => {
  assert.ok(PLAYABLE.length > 3000, `${PLAYABLE.length} questions`);
  for (const question of PLAYABLE) {
    const issued = await issuedFor(question);
    const opening = await open(question);
    assert.equal(opening.roundSeconds, mainClock(issued, 45), question.id);
  }
  for (const question of [...BANKS.algebra2, ...SOLVER_RACE_CATALOG]) {
    for (const setting of SETTINGS) {
      assert.equal((await open(question, { roundSeconds: setting })).roundSeconds, mainClock(question.id && BY_ID.has(question.id) ? await issuedFor(question) : question, setting), `${question.id} at ${setting}`);
      assert.equal((await open(question, { roundSeconds: setting, timingMode: 'pace' })).roundSeconds, mainAdjusted(question, setting), `${question.id} in a Pace Race at ${setting}`);
    }
  }
});

test('off: main\'s questions are drawn and main\'s are left out; on, none is left out for want of time', async () => {
  for (const [course, questions] of Object.entries(BANKS)) {
    for (const setting of [20, 45, 90]) {
      const off = await candidatesFrom(questions, { roundSeconds: setting });
      const kept = questions.filter((question) => mainDraws(question, setting));
      assert.deepEqual(off.map((entry) => entry.question.id), kept.map((question) => question.id), `${course} at ${setting}`);
      assert.equal(off.excludedForTiming, questions.length - kept.length);
      turnOn();
      const on = await candidatesFrom(questions, { roundSeconds: setting });
      delete globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__;
      assert.deepEqual(on.map((entry) => entry.question.id), questions.map((question) => question.id), `${course} at ${setting}, on`);
      assert.equal(on.excludedForTiming, 0);
    }
  }
  assert.equal(BANKS.algebra2.filter((question) => !mainDraws(question, 45)).length, 97, 'the Algebra II questions no timed game could draw');
  // An extended-thinking question still never enters a timed round.
  turnOn();
  const deep = { ...BANKS.algebra2[0], dok: 4 };
  assert.equal((await candidatesFrom([deep], { roundSeconds: 120 })).length, 0);
  assert.equal((await candidatesFrom([deep], { roundSeconds: 45, timingMode: 'pace' })).length, 1);
});

test('on: the clock is twice the careful seconds, rounded up to 5, never under 20, for the version issued', async () => {
  turnOn();
  let versions = 0;
  for (const question of PLAYABLE) {
    for (const roomId of question.variants?.length ? ['a', 'b', 'c', 'd'] : ['a']) {
      const issued = await issuedFor(question, roomId);
      const careful = carefulSecondsFor(issued);
      const { roundSeconds } = await open(question, { roomId });
      assert.ok(careful >= 9 && careful <= 110, `${question.id}: ${careful} careful seconds`);
      assert.equal(roundSeconds % 5, 0, question.id);
      assert.ok(roundSeconds >= 20, question.id);
      if ((questionDok(issued) ?? 0) >= 3) assert.ok(roundSeconds >= 90, `${question.id}: a multi-step question in ${roundSeconds} s`);
      const floor = (questionDok(issued) ?? 0) >= 3 ? 90 : 20;
      if (roundSeconds > floor) assert.ok(roundSeconds - careful * 2 > -0.01 && roundSeconds - careful * 2 < 5, `${question.id}: ${careful} careful, ${roundSeconds} on the clock`);
      else assert.ok(careful * 2 <= floor + 0.01, question.id);
      versions += 1;
    }
  }
  assert.ok(versions > PLAYABLE.length);
});

test('on: no question gets less time than main gives it, up to 60 seconds; a race, at any setting', async () => {
  for (const question of [...PLAYABLE, ...SOLVER_RACE_CATALOG]) {
    for (const setting of SETTINGS.filter((seconds) => seconds <= 60 || !BY_ID.has(question.id))) {
      const now = carefulClockSecondsFor({ question, settingSeconds: setting });
      assert.ok(now >= mainClock(question, setting), `${question.id} at ${setting}: ${now} s, main ${mainClock(question, setting)} s`);
    }
  }
});

const number = (extra = {}) => ({ id: 'n', dok: 1, prompt: 'What is $3+4$ times two?', responseFields: [{ id: 'a', inputProfile: 'number', expected: '14' }], solutionReview: { reasoning: ['one', 'two'] }, ...extra });

test('careful seconds, worked by hand', () => {
  // 6 words (4, and a formula as 2) is 2 s; two steps 10 s; a number 4 s.
  assert.equal(carefulSecondsFor(number()), 16);
  assert.equal(carefulClockSecondsFor({ question: number() }), 35);
  // A step more, from the worked solution or the recorded count.
  assert.equal(carefulSecondsFor(number({ solutionReview: { reasoning: ['one', 'two', 'three'] } })), 21);
  assert.equal(carefulSecondsFor(number({ solutionDepth: 3 })), 21);
  assert.equal(stepsOf(number({ solutionReview: null })), 2, 'nothing recorded: two steps');
  // Deeper: each step takes a third as long again.
  assert.equal(carefulSecondsFor(number({ dok: 2 })), 19);
  // What is shown beside the prompt is read: 4 cells and 2 headings, a graph.
  assert.equal(carefulSecondsFor(number({ stimulus: { table: { headers: ['x', 'y'], rows: [['1', '2'], ['3', '4']] } } })), 18);
  assert.equal(carefulSecondsFor(number({ stimulus: { table: { headers: ['x', 'y'], rows: [{ cells: ['1', '2'] }, { cells: ['3', '4'] }] } } })), 18, 'as the bank stores a table');
  assert.equal(carefulSecondsFor(number({ stimulus: { kind: 'graph', graph: {} } })), 21);
  // Every box takes time; a choice is one press.
  assert.equal(carefulSecondsFor(number({ responseFields: [{ inputProfile: 'number' }, { inputProfile: 'equation' }] })), 24);
  assert.equal(carefulSecondsFor(number({ responseFields: [{ inputProfile: 'choice', choices: ['1', '2', '3'] }] })), 16);
  // Never under 20 s, and a multi-step question never under 90.
  assert.equal(carefulClockSecondsFor({ question: { solutionDepth: 1 } }), 20);
  assert.equal(carefulClockSecondsFor({ question: number({ prompt: '$2$', solutionDepth: 1, responseFields: [{ inputProfile: 'choice' }] }) }), 20);
  assert.equal(carefulClockSecondsFor({ question: number({ dok: 3 }) }), 90);
  assert.equal(carefulClockSecondsFor({ question: number({ dok: 3 }), timingMode: 'pace' }), 40);
});

test('no round runs longer than five minutes, whatever the question or the setting; one bank question touches it, at the longest setting', async () => {
  assert.equal(MAX_CAREFUL_CLOCK_SECONDS, 300);
  const steps = { ...number({ solutionDepth: 500 }), id: 'steps', pathToolId: undefined };
  const words = number({ id: 'words', prompt: 'word '.repeat(3000), dok: 3 });
  const race = { ...SOLVER_RACE_CATALOG[0], id: 'race', solutionDepth: 500 };
  turnOn();
  for (const settingSeconds of SETTINGS) {
    for (const timingMode of ['timed', 'pace']) {
      for (const question of [steps, words, race]) assert.equal(carefulClockSecondsFor({ question, settingSeconds, timingMode }), 300, `${question.id} at ${settingSeconds}, ${timingMode}`);
    }
  }
  assert.equal((await open(race, { roundSeconds: 90 })).roundSeconds, 300, 'the opened round, which is the one that is scored');
  // An import says so; the same question passes the check of a shorter one.
  for (const question of [steps, words]) {
    const judged = validateChallengeRound({ question });
    assert.equal(judged.ok, false, question.id);
    assert.match(judged.problems.find((problem) => problem.code === 'tooLong').message, /needs about \d+ minutes, and a round never runs longer than 5\./);
    assert.equal(validateChallengeRound({ question, timingMode: 'pace' }).problems.some((problem) => problem.code === 'tooLong'), false, 'a Pace Race has no clock');
  }
  // Every bank question gets all its rule asks for at 45 and 60. At 90, three
  // times the careful seconds, one is held at 300 where the rule alone gives 310.
  const cut = [];
  for (const question of PLAYABLE) {
    const { code } = validateChallengeRound({ question }).problems.find((problem) => problem.code === 'tooLong') || {};
    assert.equal(code, undefined, question.id);
    for (const setting of [45, 60, 90]) {
      if (carefulClockSecondsFor({ question, settingSeconds: setting }) + 0.01 < carefulSecondsFor(question) * clockTimesCarefulFor(setting)) cut.push(`${question.id} at ${setting}`);
    }
  }
  assert.deepEqual(cut, ['mm_A2_7D_v2_synthetic-sign-error-full-repair at 90']);
  delete globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__;
  assert.equal(validateChallengeRound({ question: words }).problems.some((problem) => problem.code === 'tooLong'), false, 'off: main\'s check');
});

test('Solver Race: 35, 55, 80 and 100 seconds for one to four steps, and the longer round a literal or absolute-value equation had', () => {
  const race = (solutionDepth, challengeFamily = 'linearEquation') => carefulClockSecondsFor({ question: { pathToolId: 'stepAlgebra', solutionDepth, challengeFamily } });
  assert.deepEqual([1, 2, 3, 4].map((depth) => race(depth)), [35, 55, 80, 100]);
  assert.equal(race(1, 'literalEquation'), 55);
  assert.equal(race(1, 'absoluteValueEquation'), 55);
  assert.equal(race(3, 'absoluteValueEquation'), 80);
});

test('the clock is on every screen, so it never depends on the answer', () => {
  const secret = ['responseFields', 'expected', 'accepted', 'acceptedAnswers', 'expectedFinalRelation', 'answer'];
  for (const question of PLAYABLE) {
    const other = JSON.parse(JSON.stringify(question), (key, value) => (secret.slice(1).includes(key) ? 'a much longer answer than this question has' : value));
    assert.equal(carefulSecondsFor(other), carefulSecondsFor(question), question.id);
  }
});

test('what "Time per round" means: 45 or fewer is the usual clock, 60 a third more, 90 and over half as much again', () => {
  assert.deepEqual([15, 20, 30, 45].map(clockTimesCarefulFor), [2, 2, 2, 2]);
  assert.equal(clockTimesCarefulFor(60).toFixed(3), '2.667');
  assert.deepEqual([90, 120].map(clockTimesCarefulFor), [3, 3]);
  assert.deepEqual(SETTINGS.map((settingSeconds) => carefulClockSecondsFor({ question: number({ solutionReview: { reasoning: ['1', '2', '3', '4'] } }), settingSeconds })), [55, 55, 55, 55, 70, 80, 80]);
});

test('a round longer than two minutes is scored on its own length', async () => {
  assert.equal(live.openedRoundSeconds({ activeRoundSeconds: 195, roundSeconds: 45 }), 195);
  for (const activeRoundSeconds of [undefined, null, 0, 'x', 7, 15, 25, 90, 120]) {
    assert.equal(live.openedRoundSeconds({ activeRoundSeconds, roundSeconds: 45 }), live.normalizeRoundSeconds(activeRoundSeconds || 45), String(activeRoundSeconds));
  }
  const source = readFileSync(path.join(functionsDir, 'liveChallengeFunctions.js'), 'utf8');
  assert.equal(source.match(/challenge\.openedRoundSeconds\((?:room|latestRoom)\) \* 1000/g)?.length, 2, 'progress and submission');
  assert.doesNotMatch(source, /normalizeRoundSeconds\(\s*\w+\.activeRoundSeconds/);
});

test('a dry run rehearses the same clock; off, it says nothing new', async () => {
  const ref = { id: 'dry' };
  for (const question of [BANKS.algebra2.find((entry) => questionDok(entry) === 3), BANKS.grade6[0], PLAYABLE.find((entry) => entry.variants?.length)]) {
    const round = (setting) => server.buildDryRunRound(db, { ref, roundIndex: 0, questionId: question.id, authoredQuestion: null, roundSeconds: setting, timingMode: 'timed' });
    assert.deepEqual(Object.keys(await round(45)), ['roundIndex', 'question']);
    turnOn();
    for (const setting of [45, 90]) assert.equal((await round(setting)).roundSeconds, (await open(question, { roomId: 'dry', roundSeconds: setting })).roundSeconds, question.id);
    delete globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__;
  }
});

test('the import check, the authoring words and the setup choices follow the switch', async () => {
  const deep = BANKS.algebra2.find((entry) => questionDok(entry) === 3);
  const before = liveChallengeSectionLines().join('\n');
  assert.equal(validateChallengeRound({ question: deep }).ok, false);
  assert.match(before, /one-step question for 25 seconds/);
  assert.match(replaySummary({ roundCount: 10, roundSeconds: 45 }), /45s each/);
  const off = await import('../../functions/shared/liveChallengeModes.mjs');
  assert.deepEqual(off.CLASSIC_SETUP_CHOICES.roundSeconds, [20, 30, 45, 60, 90]);

  turnOn();
  const judged = validateChallengeRound({ question: deep });
  assert.equal(judged.ok, true);
  assert.equal(judged.seconds, carefulClockSecondsFor({ question: deep }));
  const after = liveChallengeSectionLines().join('\n');
  assert.doesNotMatch(after, /25 seconds/);
  assert.match(after, /works out each round's time from its question/);
  assert.equal(after.split('\n').length, before.split('\n').length);
  assert.match(replaySummary({ roundCount: 10, roundSeconds: 45 }), /time fitted to each question/);
  assert.match(replaySummary({ roundCount: 10, timingMode: 'pace', roundSeconds: 45 }), /Pace Race/);
  assert.match(replaySummary({ roundCount: 3, roundSeconds: 60, challengeMode: 'graphFeatureRush' }), /60s each/);
  const on = await import('../../functions/shared/liveChallengeModes.mjs?careful-clock-on');
  assert.deepEqual(on.CLASSIC_SETUP_CHOICES.roundSeconds, [45, 60, 90]);
});
