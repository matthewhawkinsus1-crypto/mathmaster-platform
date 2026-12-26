/*
 * A PACE IN PLACE OF SECONDS (LC-2, step 3 of LC-19; LIVE_CHALLENGE_PACE).
 * Off as shipped. On, a teacher picks Quick, Regular, More time or No clock:
 * how many times the careful seconds a round runs. The server's part, with a
 * real Firestore, is tests/integration/liveChallengePace.test.mjs.
 */
import test, { after, afterEach, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import {
  LIVE_CHALLENGE_CAREFUL_CLOCK, LIVE_CHALLENGE_PACE, LIVE_CHALLENGE_PACE_SHOWN, paceSettingOn,
} from '../../functions/shared/liveChallengeSwitches.mjs';
import {
  PACE_LABEL, PACE_SETTING_SECONDS, PACE_TIMES_CAREFUL, paceLabelOf, paceOf, paceOfSetting,
} from '../../functions/shared/liveChallengePace.mjs';
import { carefulClockSecondsFor, carefulSecondsFor } from '../../functions/shared/liveChallengeRoundTiming.mjs';
import { buildClassMemory, classMemorySentence, setupFromMemory, suggestNextSettings } from '../../functions/shared/liveChallengeClassMemory.mjs';
import { questionDok } from '../../functions/shared/liveChallengeDifficulty.mjs';
import { CHALLENGE_STAGE, NO_CLOCK_HOST_HINT, hostPrimaryAction, roundHasNoClock } from '../../src/platform/liveChallenge/challengeShellModel.js';
import { PRESENCE } from '../../src/platform/liveChallenge/challengePresenceModel.js';
import { replayRequestFromRoom, replaySummary } from '../../src/platform/liveChallenge/challengeReplayModel.js';

const turnOn = () => { globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__ = true; globalThis.__LIVE_CHALLENGE_PACE__ = true; };
const turnOff = () => { delete globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__; delete globalThis.__LIVE_CHALLENGE_PACE__; };
afterEach(turnOff);

const at = {};
let server = null;
before(async () => {
  server = await createServer({
    server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent',
    define: { 'globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__': 'true', 'globalThis.__LIVE_CHALLENGE_PACE__': 'true' },
  });
  at.memory = await server.ssrLoadModule('/src/components/liveChallenge/ClassMemoryCard.jsx');
  at.shell = await server.ssrLoadModule('/src/components/liveChallenge/ChallengeStudentShell.jsx');
  at.console = await server.ssrLoadModule('/src/components/liveChallenge/ChallengeHostConsole.jsx');
  at.teacher = await server.ssrLoadModule('/src/components/liveChallenge/LiveChallengeTeacher.jsx');
});
after(async () => { await server?.close(); });
const seen = (html) => html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');

const BANK = JSON.parse(readFileSync(new URL('../../functions/seeds/pathQuestionBank/algebra2_pathQuestionBank_seed.json', import.meta.url), 'utf8')).documents;

test('off as shipped; it needs the careful clock; the build reads both', async () => {
  assert.equal(LIVE_CHALLENGE_PACE, false);
  assert.equal(LIVE_CHALLENGE_PACE_SHOWN, LIVE_CHALLENGE_PACE && LIVE_CHALLENGE_CAREFUL_CLOCK);
  assert.equal(paceSettingOn(), false);
  globalThis.__LIVE_CHALLENGE_PACE__ = true;
  assert.equal(paceSettingOn(), false, 'a pace is a share of the careful seconds, so it waits for them');
  globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__ = true;
  assert.equal(paceSettingOn(), true);
  const { default: config } = await import('../../vite.config.js');
  const built = await config({ command: 'build', mode: 'production' });
  assert.equal(built.define['globalThis.__LIVE_CHALLENGE_PACE__'], JSON.stringify(LIVE_CHALLENGE_PACE_SHOWN));
});

test('Quick is one and a half times careful, Regular twice, More time three times, inside the clock\'s own limits', () => {
  assert.deepEqual({ ...PACE_TIMES_CAREFUL }, { quick: 1.5, regular: 2, more: 3 });
  let timed = 0;
  for (const question of BANK) {
    const careful = carefulSecondsFor(question);
    const clocks = ['quick', 'regular', 'more'].map((clockPace) => carefulClockSecondsFor({ question, clockPace, settingSeconds: PACE_SETTING_SECONDS[clockPace] }));
    const floor = questionDok(question) >= 3 ? 90 : 20;
    [1.5, 2, 3].forEach((times, index) => {
      const wanted = Math.max(floor, Math.ceil((careful * times - 0.001) / 5) * 5);
      assert.equal(clocks[index], Math.min(300, wanted), `${question.id}, ${times} times`);
    });
    if (clocks[0] < clocks[1] && clocks[1] < clocks[2]) timed += 1;
  }
  assert.ok(timed > BANK.length / 3, `${timed} questions tell the three paces apart`);
  // A DOK 4 question enters no timed round whatever the pace.
  assert.equal(carefulClockSecondsFor({ question: { solutionDepth: 500 }, clockPace: 'quick' }), 300);
  // A room without a pace keeps the setting's own clock.
  const [question] = BANK;
  for (const clockPace of [null, undefined, 'fast', '', 'toString']) {
    assert.equal(carefulClockSecondsFor({ question, settingSeconds: 60, clockPace }), carefulClockSecondsFor({ question, settingSeconds: 60 }), String(clockPace));
  }
});

test('a game saved by its seconds is read as Regular up to 45 and More time from 60, never as Quick', () => {
  assert.deepEqual([15, 20, 30, 45, 59, 60, 90, 120].map((roundSeconds) => paceOf({ roundSeconds })), ['regular', 'regular', 'regular', 'regular', 'regular', 'more', 'more', 'more']);
  assert.equal(paceOf({}), 'regular');
  assert.equal(paceOf({ clockPace: 'quick', roundSeconds: 90 }), 'quick', 'its own pace wins');
  assert.equal(paceOf({ clockPace: 'constructor' }), 'regular');
  for (const pace of Object.keys(PACE_LABEL)) assert.equal(paceOfSetting(PACE_SETTING_SECONDS[pace]), pace, 'the setup shows what it stored');
  assert.equal(paceLabelOf({ timingMode: 'pace', clockPace: 'quick' }), 'No clock');
});

const memoryOf = (settings, accuracyPercent) => ({
  game: 'solverRace', classLabel: 'Period 5', playedAtMs: undefined,
  settings: { focus: 'mixed', difficulty: 'challenge', timingMode: 'timed', roundCount: 10, scoringStrategyId: 'accuracyFirst', ...settings },
  results: { accuracyPercent, completedPerStudent: 6, players: 20, weakest: null },
});

test('off, a class\'s last game reads as main has it', () => {
  assert.equal(classMemorySentence(memoryOf({ roundSeconds: 45 }, 95)), 'Period 5 last played this at Challenge, 10 × 45 s, 95% accuracy → try 30 s rounds.');
  assert.deepEqual(setupFromMemory('solverRace', memoryOf({ roundSeconds: 30 }, 95).settings).roundSeconds, 30);
  assert.equal(Object.hasOwn(setupFromMemory('solverRace', memoryOf({ roundSeconds: 30 }, 95).settings), 'clockPace'), false);
  assert.match(classMemorySentence(memoryOf({ roundSeconds: 45, timingMode: 'pace' }, 95)), /10 rounds, Pace Race/);
});

test('on, the last game and the suggestion name a pace, and no seconds', async () => {
  turnOn();
  // The setup's own choices are made when the module loads.
  const on = await import('../../functions/shared/liveChallengeModes.mjs?pace-on');
  assert.deepEqual(on.CLASSIC_SETUP_CHOICES.roundSeconds, [30, 45, 90]);
  const memory = await server.ssrLoadModule('/functions/shared/liveChallengeClassMemory.mjs');
  const say = (settings, accuracy) => memory.classMemorySentence(memoryOf(settings, accuracy));
  assert.equal(say({ roundSeconds: 45 }, 95), 'Period 5 last played this at Challenge, 10 questions · Regular, 95% accuracy → try Quick.');
  assert.equal(say({ roundSeconds: 20 }, 95), 'Period 5 last played this at Challenge, 10 questions · Regular, 95% accuracy → try Quick.');
  assert.equal(say({ roundSeconds: 90, clockPace: 'more' }, 95), 'Period 5 last played this at Challenge, 10 questions · More time, 95% accuracy → try Regular.');
  assert.match(say({ roundSeconds: 45, difficulty: 'foundation' }, 20), /Regular, 20% accuracy → try More time\.$/);
  assert.match(say({ roundSeconds: 30, clockPace: 'quick', difficulty: 'foundation' }, 20), /Quick, 20% accuracy → try Regular\.$/);
  assert.match(say({ roundSeconds: 45, timingMode: 'pace' }, 95), /10 questions · No clock, 95% accuracy → run it again/);
  // Either button fills in a setting the setup has, for the pace it named.
  assert.equal(memory.setupFromMemory('solverRace', memoryOf({ roundSeconds: 30 }, 95).settings).roundSeconds, 45);
  assert.equal(memory.setupFromMemory('solverRace', memoryOf({ roundSeconds: 60 }, 95).settings).roundSeconds, 90);
  assert.equal(memory.setupFromMemory('solverRace', memoryOf({ roundSeconds: 30, clockPace: 'quick' }, 95).settings).roundSeconds, 30);
  assert.equal(memory.setupFromMemory('solverRace', memory.suggestNextSettings(memoryOf({ roundSeconds: 45 }, 95)).settings).roundSeconds, 30);
  // The rushes keep their seconds.
  const rush = { ...memoryOf({ roundSeconds: 60 }, 95), game: 'graphFeatureRush' };
  assert.doesNotMatch(memory.classMemorySentence(rush), /Regular|More time/);
  // The card offers no "suggestion" that is the same game again.
  const card = (settings, accuracy) => seen(renderToStaticMarkup(React.createElement(at.memory.default, { memory: memoryOf(settings, accuracy), onUse: () => {} })));
  assert.match(card({ roundSeconds: 45 }, 95), /Use suggestion/);
  assert.doesNotMatch(card({ roundSeconds: 20 }, 70), /Use suggestion/);
});

test('a finished game\'s memory keeps the pace its room had, and adds none to one that had none', () => {
  const made = (room) => buildClassMemory({
    result: { modeId: 'solverRace', status: 'finished', classId: 'c', roomId: 'r', roomRoundCount: 5, roundSeconds: room.roundSeconds },
    room: { solverRaceFocus: 'mixed', solverRaceDifficulty: 'ramp', timingMode: 'timed', ...room },
    report: { classAccuracyPercent: 80, players: [{ joined: true, correct: 4, answered: 5 }] },
  }).settings;
  assert.equal(made({ roundSeconds: 30, clockPace: 'quick' }).clockPace, 'quick');
  assert.equal(Object.hasOwn(made({ roundSeconds: 30 }), 'clockPace'), false);
  assert.equal(Object.hasOwn(suggestNextSettings(memoryOf({ roundSeconds: 45 }, 70)).settings, 'clockPace'), false, 'off');
});

test('a page built with the switch off neither keeps a pace in a class\'s memory nor gives one back', () => {
  // The build defines the switch as false; the server leaves it undefined and
  // keeps the pace a room really had (the test above).
  globalThis.__LIVE_CHALLENGE_PACE__ = false;
  const { settings } = buildClassMemory({
    result: { modeId: 'solverRace', status: 'finished', classId: 'c', roomId: 'r', roomRoundCount: 5, roundSeconds: 30 },
    room: { solverRaceFocus: 'mixed', solverRaceDifficulty: 'ramp', timingMode: 'timed', roundSeconds: 30, clockPace: 'quick' },
    report: { classAccuracyPercent: 80, players: [{ joined: true, correct: 4, answered: 5 }] },
  });
  assert.equal(Object.hasOwn(settings, 'clockPace'), false, 'kept');
  // A memory written while the switch was on, read after it went off.
  const paced = memoryOf({ roundSeconds: 45, clockPace: 'regular' }, 70);
  assert.equal(Object.hasOwn(setupFromMemory('solverRace', paced.settings), 'clockPace'), false, 'the last game');
  assert.equal(Object.hasOwn(suggestNextSettings(paced).settings, 'clockPace'), false, 'the suggestion');
});

test('No clock: the host reads what ends the round, and only while nothing else does', () => {
  const open = { timingMode: 'pace', challengeMode: 'solverRace', status: 'running', roundState: 'active', roundCount: 5 };
  const hint = (room, finishedCount) => hostPrimaryAction({ room, stage: 'roundActive', joinedCount: 5, finishedCount }).hint;
  assert.equal(roundHasNoClock(open), true);
  assert.equal(roundHasNoClock({ ...open, roundEndsAt: 5_000 }), false, 'the closing countdown is running');
  assert.equal(roundHasNoClock({ ...open, timingMode: 'timed' }), false);
  assert.match(hint(open, 2), /when time runs out or everyone/, 'off: as main has it');
  turnOn();
  assert.equal(hint(open, 2), NO_CLOCK_HOST_HINT);
  assert.match(hint(open, 5), /Everyone has finished/);
  assert.match(hint({ ...open, roundEndsAt: 5_000 }, 2), /when time runs out/);
  assert.match(hint({ ...open, timingMode: 'timed' }, 2), /when time runs out/);
});

test('No clock: the teacher reads who has not answered, by name, beside End Round Now', () => {
  const entry = (name, state, finishedRound) => ({ playerKey: name, name, finishedRound, presence: { state } });
  const noClock = { timingMode: 'pace', challengeMode: 'solverRace', status: 'running', roundState: 'active', roundCount: 5 };
  const line = (entries, room = noClock, stage = 'roundActive') => (
    seen(renderToStaticMarkup(React.createElement(at.console.StillWorkingLine, { room, stage, roster: { entries } }))).trim());
  assert.equal(line([
    entry('Ana A.', PRESENCE.CONNECTED, true), entry('Ben B.', PRESENCE.CONNECTED, false),
    entry('Cy C.', PRESENCE.NO_SIGNAL, false), entry('Dee D.', PRESENCE.NOT_JOINED, false),
  ]).replace(/ +/g, ' '), 'Still working (2): Ben B., Cy C. (no signal)');
  assert.equal(line([entry('Ana A.', PRESENCE.CONNECTED, true)]), '', 'nobody left');
  assert.match(line(Array.from({ length: 14 }, (_, index) => entry(`S${index}`, PRESENCE.CONNECTED, false))), /S11 and 2 more$/);
  // Only there. A round with a clock ends by itself, and the line says nothing.
  const ben = [entry('Ben B.', PRESENCE.CONNECTED, false)];
  assert.match(line(ben, noClock, 'roundPaused'), /Ben B\./, 'paused, the round is still open');
  assert.equal(line(ben, { ...noClock, timingMode: 'timed', roundEndsAt: 5_000 }), '', 'a timed round');
  assert.equal(line(ben, { ...noClock, roundEndsAt: 5_000 }), '', 'the closing countdown is running');
  assert.equal(line(ben, { ...noClock, challengeMode: 'graphFeatureRush' }), '', 'a rush has its own race board');
  const closed = Object.values(CHALLENGE_STAGE).filter((stage) => !['roundActive', 'roundPaused'].includes(stage));
  assert.ok(closed.length >= 5, 'the other stages are read from the app');
  for (const stage of closed) assert.equal(line(ben, noClock, stage), '', stage);
});

test('the teacher screen gives that line its room and stage, and draws it once', () => {
  const uses = [...readFileSync(new URL('../../src/components/liveChallenge/LiveChallengeTeacher.jsx', import.meta.url), 'utf8').matchAll(/<StillWorkingLine[^>]*>/g)].map(([use]) => use);
  assert.deepEqual(uses, ['<StillWorkingLine room={room} stage={stage} roster={roster} />']);
});

test('Play again keeps the pace, and its line says it', () => {
  const room = { status: 'finished', challengeMode: 'solverRace', classId: 'c', roundCount: 5, roundSeconds: 30, clockPace: 'quick', timingMode: 'timed', roundClosingThreshold: null };
  assert.equal(Object.hasOwn(replayRequestFromRoom(room), 'clockPace'), false, 'off');
  assert.match(replaySummary(room), /30s each/);
  turnOn();
  assert.equal(replayRequestFromRoom(room).clockPace, 'quick');
  assert.equal(replayRequestFromRoom(room).roundClosingThreshold, null);
  assert.equal(Object.hasOwn(replayRequestFromRoom({ ...room, clockPace: undefined }), 'clockPace'), false, 'the server reads an older room\'s seconds');
  assert.equal(replaySummary(room), 'Solver Race · 5 rounds · Quick');
  assert.equal(replaySummary({ ...room, timingMode: 'pace' }), 'Solver Race · 5 rounds · No clock');
  assert.match(replaySummary({ ...room, challengeMode: 'graphFeatureRush', roundSeconds: 60 }), /60s each/, 'a rush keeps its seconds');
});

test('on, the setup offers four paces and no seconds; the cut to five seconds starts off', () => {
  const html = renderToStaticMarkup(React.createElement(at.teacher.default, {
    classes: [{ classId: 'c', course: 'algebra1', status: 'active', period: '2', name: 'Two' }],
    allStudents: [{ studentId: 's', classId: 'c' }],
    signedInEmail: 'teacher@example.com',
  }));
  const select = html.match(/<select data-mm-clock-pace=""[\s\S]*?<\/select>/)?.[0];
  assert.ok(select, seen(html).slice(0, 600));
  assert.deepEqual([...select.matchAll(/<option value="([^"]+)"([^>]*)>([^<]+)</g)].map(([, value, , label]) => [value, label]), [['quick', 'Quick'], ['regular', 'Regular'], ['more', 'More time'], ['none', 'No clock']]);
  assert.match(select, /<option value="regular" selected=""/);
  const words = seen(html);
  assert.doesNotMatch(words, /\d+ seconds|Time per round|Race clock|Pace Race|Timed Race|Correct at \d+s/);
  assert.match(html, /Round closing threshold<select[^>]*><option value="off" selected=""/);
});

test('on, a waiting student reads "No clock", never "Pace Race"', () => {
  const [name, Lobby] = Object.entries(at.shell).find(([, value]) => typeof value === 'function' && /Lobby/.test(value.name)) || [];
  assert.ok(name, Object.keys(at.shell).join());
  const lobby = (room) => seen(renderToStaticMarkup(React.createElement(Lobby, { room: { challengeMode: 'solverRace', roundCount: 5, roundSeconds: 30, ...room }, alias: 'Prime Owl', playerCount: 3 })));
  assert.match(lobby({ timingMode: 'pace' }), /5 rounds · No clock/);
  assert.match(lobby({ timingMode: 'timed', clockPace: 'quick' }), /each question has its own time/);
});
