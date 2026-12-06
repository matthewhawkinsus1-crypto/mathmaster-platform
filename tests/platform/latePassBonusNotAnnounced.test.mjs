// Owner, 2026-12-05: students must NOT be told that unused Late Passes turn
// into Class Points. The owner may not pay that bonus this marking period. The
// payout script (scripts/pay-late-pass-bonus.mjs) stays: it is run by hand and
// pays nothing unless run. Nothing a student can see may promise it, and no
// number on the TEAMS card may count it.
//
// Three layers: (1) no student-facing source (all of src/, and the server
// modules that write words or numbers the card or My Rewards show) says it or
// reaches the bonus code; (2) the real card, built by the server's own planner
// with Late Pass steps, and the screen built from it, never says it; (3) the
// browser journey reads My Grades and My Rewards (latePassStepJourneys.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { executableSource } from './helpers/sourceContract.mjs';
import { buildMyTeamsLatePassRanking, TEAMS_STEPS_NOW } from './fixtures/myTeamsSteps.mjs';
import { normalizeMyTeamsGrades } from '../../src/platform/student/myTeamsGrades.js';
import { buildTeamsNextSteps } from '../../src/platform/student/teamsNextStepsModel.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// Any way of saying an unused pass becomes points.
export const CONVERSION = /turns? into[^.'"`]*Class Points|Class Points each|Unused Late Pass|unused (Late )?pass(es)? (become|are worth|pay|turn)/i;
// Code that is the bonus (constant, module, credit label).
const BONUS_CODE = /LATE_PASS_UNUSED_BONUS_POINTS|latePassBonus|LATE_PASS_BONUS_/;

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  if (statSync(full).isDirectory()) return name === 'node_modules' ? [] : walk(full);
  return /\.(m?js|jsx)$/.test(name) ? [full] : [];
});

test('CONVERSION recognises the sentence #711 first shipped, and its variants', () => {
  for (const said of [
    'Unused Late Passes turn into 25 Class Points each on Dec 18.',
    'Each unused pass turns into 25 Class Points.',
    'Unused passes become Class Points.',
    'Unused Late Pass +25',
  ]) assert.match(said, CONVERSION, said);
  for (const fine of ['You have 2 Late Passes. Each one can be used once.', 'You have enough Class Points for 1 Practice Pass.', 'Your Late Passes end Fri, Dec 18.']) {
    assert.doesNotMatch(fine, CONVERSION, fine);
  }
});

test('no file under src/ (everything a browser can load) says unused passes turn into Class Points, or reaches the bonus code', () => {
  const files = walk(path.join(ROOT, 'src'));
  assert.ok(files.length > 100, 'walked src/');
  const offenders = files.flatMap((file) => {
    const code = executableSource(readFileSync(file, 'utf8'));
    const hits = [];
    if (CONVERSION.test(code)) hits.push(`${path.relative(ROOT, file)}: ${code.match(CONVERSION)[0]}`);
    if (BONUS_CODE.test(code)) hits.push(`${path.relative(ROOT, file)}: ${code.match(BONUS_CODE)[0]}`);
    return hits;
  });
  assert.deepEqual(offenders, []);
});

test('the server modules that write the card, its steps and the Late Pass words never say it, and never import the bonus', () => {
  const studentFacing = [
    'functions/shared/myTeamsGrades.mjs',
    'functions/shared/myTeamsMoves.mjs',
    'functions/shared/myTeamsLatePass.mjs',
    'functions/shared/myTeamsPassPlan.mjs',
    'functions/shared/classTeamsOutlook.mjs',
    'functions/shared/latePassStore.mjs',
    'functions/shared/teamsPracticePass.mjs',
    'functions/shared/classPointRewards.mjs',
    'functions/lib/latePassSteps.js',
    'functions/lib/latePassFacts.js',
    'functions/lib/myTeamsGrades.js',
    'functions/rewardsFunctions.js',
    'functions/gradingFunctions.js',
  ];
  const offenders = studentFacing.flatMap((relative) => {
    let source;
    try { source = readFileSync(path.join(ROOT, relative), 'utf8'); } catch { return []; }
    const code = executableSource(source);
    return [CONVERSION, BONUS_CODE].filter((pattern) => pattern.test(code)).map((pattern) => `${relative}: ${code.match(pattern)[0]}`);
  });
  assert.deepEqual(offenders, []);
});

test('the real card (server planner, Late Pass ranking on), and the screen with a Late Pass step and an out-of-reach goal, never say it', () => {
  const answer = buildMyTeamsLatePassRanking();
  assert.ok(answer.classes?.length, 'the server planner answered');
  assert.doesNotMatch(JSON.stringify(answer), CONVERSION);
  const server = answer.classes[0];
  const passMove = {
    key: 'latePass|a-lesson-3|', kind: 'latePass', label: '3. Graphing lines', open: { assignmentId: 'a-lesson-3', section: null, kind: 'latePass' },
    raises: [{ key: 'k1', name: '3. Classwork', from: 0, to: 100, max: 100 }], cap: null, gain: 16.2, closes: '2026-12-18', effort: 3, unlocks: [], unlockGain: 0,
    latePass: { passesHeld: 4, reopens: ['classwork', 'practice'], windowEndsWords: 'Thu 10:00 am', recoveryMayOpen: true },
  };
  const moves = [passMove, ...(server.moves || [])];
  const keys = moves.map((move) => move.key);
  const card = normalizeMyTeamsGrades({ classes: [{
    ...server, moves, paths: { impact: keys, fast: keys, soon: keys },
    goals: [{ target: 70, reachable: false, steps: [], withOther: 0, reaches: 69 }],
  }] }).classes[0];
  const steps = buildTeamsNextSteps(card, { now: new Date(TEAMS_STEPS_NOW) });
  const shown = ['impact', 'fast', 'soon'].flatMap((order) => steps.stepsFor(order));
  assert.ok(shown.some((step) => step.kind === 'latePass' || /Late Pass/.test(step.label)), 'the Late Pass step is on screen');
  const words = JSON.stringify([shown, steps.goals || []]);
  assert.match(words, /Late Pass/);
  assert.doesNotMatch(words, CONVERSION);
});
