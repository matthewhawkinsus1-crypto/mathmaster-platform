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

test('the teacher\'s screen plays nothing for anything a student does', async () => {
  const { FakeAudio, played } = fakeAudio();
  let now = 0;
  // Built as the teacher's screen builds it: nothing asks for host sound.
  const director = new LiveChallengeAudioDirector({ AudioClass: FakeAudio, fetchImpl: async () => ({ ok: false }), now: () => now });
  await director.prime();
  const rows = (...entries) => entries.map(([playerKey, rank, score, streak = 0]) => ({ playerKey, rank, score, streak }));
  const see = (room, leaderboard, extra = {}) => { now += 3_000; director.sync({ room: { roomId: 'r', roundCount: 2, ...room }, leaderboard, nowMs: now, ...extra }); };
  const running = { status: 'running', currentRound: 0, roundEndsAt: { seconds: 9 } };
  see({ status: 'lobby' }, rows(['a', 1, 0]));
  see({ status: 'lobby' }, rows(['a', 1, 0], ['b', 1, 0]));                 // a second student joins
  see(running, rows(['a', 1, 0], ['b', 1, 0]), { countdownStep: 3 });
  see(running, rows(['a', 1, 0], ['b', 1, 0]), { countdownStep: 1 });
  see(running, rows(['a', 1, 0], ['b', 1, 0]), { remainingMs: 20_000 });    // GO
  see(running, rows(['b', 1, 100, 3], ['a', 2, 0]), { remainingMs: 9_000 }); // b answers
  see(running, rows(['a', 1, 200, 4], ['b', 2, 100, 3]), { remainingMs: 5_000 }); // a overtakes
  see(running, rows(['a', 1, 200], ['b', 2, 100]), { remainingMs: 0 });
  see({ status: 'finished' }, rows(['a', 1, 200], ['b', 2, 100]));
  director.setMix({ muted: true });
  director.setMix({ muted: false });
  director.dispose(); // ends the fade timers: the fake clock never does
  assert.deepEqual(played, []);
});

test('the teacher\'s screens offer no sound and make none of their own', () => {
  const teacher = component('LiveChallengeTeacher');
  assert.match(teacher, /new LiveChallengeAudioDirector\(\)/, 'the director is built silent');
  assert.match(teacher, /\{LIVE_CHALLENGE_HOST_SOUND && <AudioMixer/);
  assert.match(teacher, /\{LIVE_CHALLENGE_HOST_SOUND && \(\s*<details/);
  assert.match(teacher, /onToggleMute=\{LIVE_CHALLENGE_HOST_SOUND \?/);
  assert.match(teacher, /onEnableAudio=\{LIVE_CHALLENGE_HOST_SOUND \?/);
  const hostFiles = ['LiveChallengeTeacher', 'LiveChallengeArenaProjector', 'ChallengeHostConsole', 'GraphFeatureRushHost', 'LineGraphHost', 'ChallengeDryRun', 'GraphFeatureRushPractice', 'LineGraphPractice'];
  for (const name of hostFiles) {
    assert.doesNotMatch(component(name), /liveChallengePlayerSound|createPlayerSound|new Audio\b|AudioContext|onFeedback=|hostSound/, `${name} makes no sound`);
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
  // Nothing the class does (the board, the standings) reaches a sound.
  assert.doesNotMatch(student, /playSound\([^\n]*(standings|projection|leaderboard|rank)/);
  for (const name of ['GraphFeatureRushRound', 'LineGraphRound']) {
    assert.match(component(name), /if \(feedback\) onFeedbackRef\.current\?\.\(feedback\.kind\);\s*\}, \[feedback\?\.seq\]\)/, name);
  }
});
