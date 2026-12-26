/*
 * THE LIVE CHALLENGE SCREENS STAY STILL WHILE A SWITCH IS OFF.
 *
 * Each file under src/ that a switch touches is compiled as the build compiles
 * it, with the switch's define in place, once off and once on. Off, nothing of
 * the new behaviour may be left in the result and main's own must be; on, the
 * other way round, so a phrase that stopped meaning anything fails too. Drawing
 * a new line without its switch, or dropping a switch from a line that looks
 * the same today, turns this red.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { minifySync, transformSync } from 'rolldown/experimental';

const root = new URL('../../', import.meta.url);
const compiled = (file, define, value) => {
  const source = readFileSync(new URL(file, root), 'utf8');
  // Every other switch is off, as shipped, but one it needs.
  const defines = Object.fromEntries(Object.keys(SWITCHES).map((name) => [`globalThis.${name}`, String((name === define || NEEDS[define] === name) && value)]));
  const { code, errors } = transformSync(file, source, { define: defines, jsx: { runtime: 'automatic' } });
  assert.deepEqual(errors, [], file);
  const small = minifySync(file.replace(/\.jsx$/, '.js'), code, { compress: true, mangle: false, codegen: { removeWhitespace: false } });
  assert.deepEqual(small.errors, [], file);
  // Text as written, however the compiler quotes it.
  return small.code.replace(/\s+/g, ' ');
};

// A pace is a share of the careful clock: the build shows it only with both on.
const NEEDS = { __LIVE_CHALLENGE_PACE__: '__LIVE_CHALLENGE_CAREFUL_CLOCK__' };

// file → [only while on, only while off]
const SWITCHES = {
  __LIVE_CHALLENGE_CAREFUL_CLOCK__: {
    'src/components/liveChallenge/ChallengeDryRun.jsx': [[/round\?\.roundSeconds/], [/roundStartedAt \+ dryRun\.roundSeconds \* 1e3/]],
    'src/components/liveChallenge/ChallengeStudentShell.jsx': [[/each question has its own time/], []],
    'src/components/liveChallenge/LiveChallengeTeacher.jsx': [
      [/data-mm-careful-clock-help/, /gives each question the time it needs/, /time fitted to each question/, /"Fitted"/, /"to each question"/],
      [/\$\{roundSeconds\}s each/, /"fitted to each question"/],
    ],
    'src/platform/contract/liveChallengeContract.js': [
      [/works out each round's time from its question/, /makes a round of at least/],
      [/runs a one-step question for/, /needs a round of at least/],
    ],
    'src/platform/liveChallenge/challengeReplayModel.js': [[/time fitted to each question/], []],
  },
  __LIVE_CHALLENGE_FAIR_GUESSING__: {
    'src/components/liveChallenge/GraphFeatureRushRound.jsx': [[/guessRule/], []],
    'src/components/liveChallenge/GraphFeatureRushSetup.jsx': [[/ever taken off/i, /Two points for each tap/], [/1\/20 of a graph/, /One point per completed graph/]],
    'src/components/liveChallenge/InequalityRushSetup.jsx': [[/ever taken off/i, /Two points for each tap/], [/1\/20 of one/, /One point per inequality/]],
    'src/components/liveChallenge/SystemsRushSetup.jsx': [[/ever taken off/i, /Two points for every/], [/1\/20 of a system/, /One point per intercept/]],
    'src/components/liveChallenge/LineGraphSetup.jsx': [
      [/ever taken off/i, /Two points for a line/, /data-mm-line-build-only/, /\[1, 2\]/, /second try is worth half/],
      [/1\/20 of a line/, /One point per line/, /LINE_TRIES_OPTIONS\.map/],
    ],
    'src/components/liveChallenge/LineGraphRound.jsx': [[/guessRule/, /"\+2"/], []],
    'src/components/liveChallenge/LiveChallengeArenaProjector.jsx': [[/guessRule/], []],
    'src/components/liveChallenge/LiveChallengeStudent.jsx': [[/guessRule/], []],
    'src/components/liveChallenge/LiveChallengeTeacher.jsx': [[/guessRule/], []],
    'src/platform/liveChallenge/lineGraphSetupModel.js': [[/second try is worth half/], [/One point for every line right/]],
    'src/platform/liveChallenge/rushSetupModel.js': [[/second try is worth half/], [/One point for every graph completed/]],
    'src/platform/liveChallenge/rushSession.js': [[/guessRule/], []],
    // Code the page shares with the server: folded out of the page as well.
    'functions/shared/graphFeatureRush.mjs': [[/guessRule/, /revealed: !0/], []],
    'functions/shared/lineGraphAttempts.mjs': [[/guessRule/], []],
    'functions/shared/liveChallengeModes.mjs': [[/missesFree/], []],
    'functions/shared/liveChallengeResponses.mjs': [[/guessRule/, /missesFree/], []],
  },
  __LIVE_CHALLENGE_PACE__: {
    'src/components/liveChallenge/ChallengeDryRun.jsx': [[/clockPace/, /a real game with no clock/], [/a real Pace Race/, /a real Timed Race/]],
    'src/components/liveChallenge/ChallengeStudentShell.jsx': [[/No clock/], [/Pace Race/]],
    'src/components/liveChallenge/ClassMemoryCard.jsx': [[/\.kind !== ["`]repeat["`]/], []],
    'src/components/liveChallenge/LiveChallengeStudent.jsx': [[/Round complete for you\. \$\{/, /is recorded\. \$\{/], []],
    'src/platform/liveChallenge/challengeShellModel.js': [[/hint: "No clock: this round/], []],
    'src/components/liveChallenge/LiveChallengeTeacher.jsx': [
      // The second is what the setup sends with a new game.
      [/data-mm-clock-pace/, /clockPace: paceOfSetting\(roundSeconds\)[ })]*, timingMode, roundClosingThreshold/, /NO_CLOCK_LABEL/, /data-mm-game-length/, /challengeLengthLine\(/, /Each question gets the time it needs/, /StillWorkingLine, \{/],
      [/Time per round/, /Race clock/, /Pace Race/, /Timed Race/, /Correct at /, /useState\(70\)/],
    ],
    'src/platform/liveChallenge/challengeReplayModel.js': [[/clockPace/, /paceLabelOf\(/], []],
    // Code the page shares with the server.
    'functions/shared/liveChallengeClassMemory.mjs': [[/pacedSettings: /, /questions · /], [/rounds, Pace Race/]],
  },
};

const filesUnder = (folder) => readdirSync(new URL(folder, root), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.jsx?$/.test(entry.name))
  .map((entry) => `${entry.parentPath}/${entry.name}`.replace(/\/+/g, '/').split('/src/').slice(-1)[0]).map((file) => `src/${file}`);

for (const [define, files] of Object.entries(SWITCHES)) {
  test(`${define}: off, no screen says or does anything of it; on, each does`, () => {
    for (const [file, [on, off]] of Object.entries(files)) {
      const [without, withIt] = [compiled(file, define, false), compiled(file, define, true)];
      assert.doesNotMatch(without, new RegExp(define), `${file}: every use of the switch is folded away`);
      for (const words of on) {
        assert.doesNotMatch(without, words, `${file}, off`);
        assert.match(withIt, words, `${file}, on`);
      }
      for (const words of off) {
        assert.match(without, words, `${file}, off`);
        assert.doesNotMatch(withIt, words, `${file}, on`);
      }
    }
  });

  test(`${define}: every file that reads it is held above`, () => {
    const readers = filesUnder('src/').filter((file) => readFileSync(new URL(file, root), 'utf8').includes(`globalThis.${define}`));
    assert.deepEqual(readers.sort(), Object.keys(files).filter((file) => file.startsWith('src/')).sort());
  });
}
