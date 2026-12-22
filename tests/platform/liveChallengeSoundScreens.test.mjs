/*
 * WHOSE COMPUTER MAKES THE NOISE. The owner, 22 December 2026: "sound effects
 * from all active devices seem to play from the teachers computer … the sound
 * effects only need to come from the student computers."
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LiveChallengeAudioDirector } from '../../src/platform/liveChallenge/liveChallengeAudio.js';
import {
  PLAYER_CUES, PLAYER_SOUND_STORAGE_KEY, countdownCue, createPlayerSound, cueForFeedback, cueForGrading,
} from '../../src/platform/liveChallenge/liveChallengePlayerSound.js';
import { LINE_FEEDBACK } from '../../src/platform/liveChallenge/lineGraphSession.js';
import { RUSH_FEEDBACK } from '../../src/platform/liveChallenge/rushSession.js';
import { executableSource } from './helpers/sourceContract.mjs';

const source = (file) => executableSource(readFileSync(file, 'utf8'));
const component = (name) => source(`src/components/liveChallenge/${name}.jsx`);

const fakeAudio = () => {
  const played = [];
  class FakeAudio {
    constructor(src) { this.src = src; }
    addEventListener() {}
    play() { played.push(this.src.split('/').pop()); return Promise.resolve(); }
    pause() {}
  }
  return { FakeAudio, played };
};
const memory = (value = null) => {
  const store = new Map(value === null ? [] : [[PLAYER_SOUND_STORAGE_KEY, value]]);
  return { getItem: (key) => store.get(key) ?? null, setItem: (key, next) => store.set(key, next) };
};

/* A lock the way the browser's Web Locks behave: `steal` rejects the holder. */
const fakeLocks = () => {
  let reject = null;
  return {
    request(name, options, run) {
      reject?.(new Error('AbortError'));
      return new Promise((resolve, fail) => { reject = fail; Promise.resolve(run()).then(resolve); });
    },
  };
};
const rows = (...entries) => entries.map(([playerKey, rank, score, streak = 0]) => ({ playerKey, rank, score, streak }));
// `t.after` lets go of the fade timers even when an assertion fails; without it a
// broken director hangs the run instead of failing it.
const hostGame = async (t, options = {}) => {
  const { FakeAudio, played } = fakeAudio();
  let now = 0;
  // Built as the teacher's screen builds it: nothing asks for host effects.
  const director = new LiveChallengeAudioDirector({ AudioClass: FakeAudio, fetchImpl: async () => ({ ok: false }), now: () => now, locks: null, ...options });
  t.after(() => director.dispose());
  await director.prime();
  const see = (room, leaderboard = [], extra = {}) => { now += 3_000; director.sync({ room: { roomId: 'r', roundCount: 3, ...room }, leaderboard, nowMs: now, ...extra }); };
  return { director, played, see };
};
const round = (index) => ({ status: 'running', currentRound: index, roundEndsAt: { seconds: 9 + index } });

test('the teacher\'s screen plays music and the end-of-round and end-of-game announcer, and no effect', async (t) => {
  const { director, played, see } = await hostGame(t);
  see({ status: 'lobby' }, rows(['a', 1, 0]));
  for (let tick = 0; tick < 20; tick += 1) see({ status: 'lobby' }, rows(['a', 1, 0], ['b', 1, 0])); // the old "tie" repeat
  see(round(0), rows(['a', 1, 0], ['b', 1, 0]), { countdownStep: 3 });
  see(round(0), rows(['a', 1, 0], ['b', 1, 0]), { countdownStep: 1 });
  see(round(0), rows(['a', 1, 0], ['b', 1, 0]), { remainingMs: 20_000 });
  see(round(0), rows(['b', 1, 100, 3], ['a', 2, 0]), { remainingMs: 9_000 });
  see(round(0), rows(['a', 1, 200, 4], ['b', 2, 100, 3]), { remainingMs: 5_000 });
  assert.deepEqual(played, ['lobby_neon_grid_loop.wav', 'round_battle_circuit_loop.wav'], 'nothing a student does while a round is open');

  for (let tick = 0; tick < 40; tick += 1) see(round(0), rows(['a', 1, 200], ['b', 2, 100]), { remainingMs: 0 });
  // A standing that changes again on the same results says nothing more.
  for (let tick = 0; tick < 10; tick += 1) see(round(0), rows(['b', 1, 300], ['a', 2, 200]), { remainingMs: 0 });
  assert.deepEqual(played.slice(2), ['new_leader.wav'], 'one line at the end of the round, never repeating');

  see(round(1), rows(['a', 1, 200], ['b', 2, 100]), { remainingMs: 20_000 });
  see(round(2), rows(['a', 1, 200], ['b', 2, 100]), { remainingMs: 20_000 }); // the final round
  see({ status: 'finished' }, rows(['a', 1, 200], ['b', 2, 100]));
  see({ status: 'finished' }, rows(['a', 1, 200], ['b', 2, 100]));
  assert.deepEqual(played.slice(3), ['round_battle_circuit_loop.wav', 'final_round_overdrive_loop.wav', 'victory_champion_stinger.wav', 'challenge_complete.wav']);
});

test('an open Pace Race round is not an ended one: no announcer while students solve', async (t) => {
  const { director, played, see } = await hostGame(t);
  const pace = { status: 'running', currentRound: 0, timingMode: 'pace' };
  see(pace, rows(['a', 1, 0], ['b', 1, 0]));
  see(pace, rows(['b', 1, 100], ['a', 2, 0]), { remainingMs: undefined });
  for (let tick = 0; tick < 10; tick += 1) see(pace, rows(['a', 1, 200], ['b', 2, 100]));
  assert.deepEqual(played, ['round_battle_circuit_loop.wav']);
});

test('a teacher\'s stored mute and volumes are honoured', async (t) => {
  const stored = (mix) => ({ getItem: () => JSON.stringify(mix), setItem() {} });
  const muted = await hostGame(t, { storage: stored({ muted: true }) });
  muted.see({ status: 'lobby' });
  muted.see({ status: 'finished' });
  assert.deepEqual(muted.played, []);
  const quiet = await hostGame(t, { storage: stored({ music: 0.05, announcer: 0.3 }) });
  assert.equal(quiet.director.getMix().music, 0.05);
  assert.equal(quiet.director.getMix().announcer, 0.3);
});

test('two tabs never double the music: the one turned on last plays', async (t) => {
  const locks = fakeLocks();
  const first = await hostGame(t, { locks });
  first.see({ status: 'lobby' });
  const second = await hostGame(t, { locks });
  await new Promise((resolve) => { setImmediate(resolve); });
  second.see({ status: 'lobby' });
  assert.equal(second.played.length, 1);
  assert.equal(first.director.transient.size, 0, 'the first tab let go of its music');
  const before = first.played.length;
  first.see({ status: 'finished' });
  assert.equal(first.played.length, before, 'and stays quiet');
  // Turned on again (Create, Start, Enable Audio), it takes over.
  await first.director.prime();
  await new Promise((resolve) => { setImmediate(resolve); });
  assert.equal(first.played.length, before + 1, 'its music is back');
  assert.equal(second.director.transient.size, 0);
});

test('the teacher\'s controls are music, announcer and mute; no host screen uses student sound', () => {
  const teacher = component('LiveChallengeTeacher');
  assert.match(teacher, /new LiveChallengeAudioDirector\(\)/, 'the director is built with effects off');
  assert.match(teacher, /\{slider\('music', 'Music'\)\}\{slider\('announcer', 'Announcer'\)\}\s*<button/);
  assert.doesNotMatch(teacher, /slider\('effects'/);
  const hostFiles = ['LiveChallengeTeacher', 'LiveChallengeArenaProjector', 'ChallengeHostConsole', 'GraphFeatureRushHost', 'LineGraphHost', 'ChallengeDryRun', 'GraphFeatureRushPractice', 'LineGraphPractice'];
  for (const name of hostFiles) {
    assert.doesNotMatch(component(name), /liveChallengePlayerSound|createPlayerSound|new Audio\b|AudioContext|onFeedback=|hostEffects/, `${name} makes no sound of its own`);
  }
});

test('a student hears their own answer and the shared countdown', () => {
  const { FakeAudio, played } = fakeAudio();
  const sound = createPlayerSound({ AudioClass: FakeAudio, storage: memory() });
  sound.play(cueForGrading({ isCorrect: true, scorePercent: 100 }));
  sound.play(cueForGrading({ isCorrect: false, scorePercent: 0 }));
  sound.play(cueForGrading({ isCorrect: false, scorePercent: 50 }));
  sound.play(cueForFeedback(RUSH_FEEDBACK.COMPLETE));
  sound.play(cueForFeedback(RUSH_FEEDBACK.MISS));
  sound.play(cueForFeedback(RUSH_FEEDBACK.HIT));
  sound.play(cueForFeedback(LINE_FEEDBACK.CORRECT));
  sound.play(cueForFeedback(LINE_FEEDBACK.REVEALED));
  sound.play(cueForFeedback(RUSH_FEEDBACK.RESYNCED));
  assert.deepEqual(played, ['correct.wav', 'wrong.wav', 'correct.wav', 'wrong.wav', 'correct.wav', 'wrong.wav']);

  played.length = 0;
  let step = null;
  for (const reading of [3, 3, 2, 1, 1, null, null]) {
    const next = countdownCue(step, { running: true, step: reading });
    step = next.step;
    sound.play(next.cue);
  }
  assert.deepEqual(played, ['countdown_tick.wav', 'countdown_tick.wav', 'countdown_tick.wav', 'countdown_go.wav']);
  assert.equal(countdownCue(2, { running: true, step: null }).cue, null, 'a countdown cut short says no GO');
  assert.equal(countdownCue(1, { running: false, step: null }).cue, null);
});

test('a student\'s sound off stays off, and reduced motion starts off', () => {
  const { FakeAudio, played } = fakeAudio();
  let made = 0;
  class Counting extends FakeAudio { constructor(src) { super(src); made += 1; } }
  const off = createPlayerSound({ AudioClass: Counting, storage: memory('off') });
  Object.keys(PLAYER_CUES).forEach((cue) => off.play(cue));
  const calm = createPlayerSound({ AudioClass: Counting, storage: memory(), reducedMotion: true });
  Object.keys(PLAYER_CUES).forEach((cue) => calm.play(cue));
  assert.equal(made, 0, 'no sound file is even fetched');
  assert.deepEqual(played, []);

  const store = memory();
  const chooser = createPlayerSound({ AudioClass: Counting, storage: store, reducedMotion: true });
  chooser.setOn(true);
  assert.equal(createPlayerSound({ AudioClass: Counting, storage: store, reducedMotion: true }).isOn(), true, 'their own choice wins');
  chooser.setOn(false);
  assert.equal(createPlayerSound({ AudioClass: Counting, storage: store }).isOn(), false);

  const on = createPlayerSound({ AudioClass: Counting, storage: memory() });
  for (let index = 0; index < 20; index += 1) on.play('correct');
  assert.equal(made, 1, 'one element per cue, used again');
});

test('the live student screen is wired to its own sounds only', () => {
  const student = component('LiveChallengeStudent');
  assert.match(student, /onResult=\{\(grading\) => playSound\(cueForGrading\(grading\)\)\}/);
  assert.equal((student.match(/onFeedback=\{\(kind\) => playSound\(cueForFeedback\(kind\)\)\}/g) || []).length, 2, 'both on-device rounds');
  assert.match(student, /step: cueCountdownStep\(room, /);
  assert.match(student, /data-mm-player-sound=/);
  // THE WHOLE LIST of what the screen can play: a new call (on the board, on a
  // classmate) has to be added here, on purpose.
  assert.deepEqual(student.match(/playSound\([^\n]*/g), [
    'playSound(cue);',
    'playSound(cueForFeedback(kind))}',
    'playSound(cueForFeedback(kind))}',
    'playSound(cueForGrading(grading))}',
  ]);
  // Named four more ways only: taken from the hook, the countdown effect's
  // dependency, and the calls above. Never handed to anything else.
  assert.equal(student.match(/\bplaySound\b/g).length, 6);
  assert.match(student, /const \{ on: soundOn, toggle: toggleSound, play: playSound \} = usePlayerSound\(\);/);
  assert.match(student, /\}, \[room, soundOn, playSound\]\);/);
  assert.equal(student.match(/usePlayerSound\(\)/g).length, 2, 'the definition and one use');
  assert.equal(student.match(/createPlayerSound\(/g).length, 1);
  for (const name of ['GraphFeatureRushRound', 'LineGraphRound']) {
    assert.match(component(name), /if \(feedback\) onFeedbackRef\.current\?\.\(feedback\.kind\);\s*\}, \[feedback\?\.seq\]\)/, name);
  }
});
