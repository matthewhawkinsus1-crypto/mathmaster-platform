import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { functionsBackendSource, topLevelDeclarationsBetween } from './helpers/functionsBackendSource.mjs';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const teacher = read('../../src/components/liveChallenge/LiveChallengeTeacher.jsx');
const arenaProjector = read('../../src/components/liveChallenge/LiveChallengeArenaProjector.jsx');
const dryRun = read('../../src/components/liveChallenge/ChallengeDryRun.jsx');
const student = read('../../src/components/liveChallenge/LiveChallengeStudent.jsx');
const service = read('../../src/platform/liveChallenge/liveChallengeService.js');
const rules = read('../../firestore.rules');
const functionsIndex = functionsBackendSource();

/* ---------- a feature nobody can open is not shipped ---------- */

test('a teacher can reach the dry run from the create-a-challenge panel', () => {
  // The Warm-Up challenge shipped once with no way for a student to switch it
  // on. This asserts the same mistake is not repeated here: the component is
  // imported, mounted, and opened by a control that exists on the screen the
  // teacher is already standing on.
  assert.match(teacher, /import ChallengeDryRun from '\.\/ChallengeDryRun\.jsx'/);
  assert.match(teacher, /<ChallengeDryRun/);
  assert.match(teacher, /setDryRunOpen\(true\)/);
  assert.match(teacher, /Try it yourself first/);
});

test('the dry run rehearses the settings the teacher is about to launch', () => {
  // A rehearsal of a different course, standard or clock would be worse than
  // none: it would answer a question the teacher did not ask.
  for (const prop of ['courseId', 'standardCode', 'questionStyle', 'roundCount', 'roundSeconds']) {
    assert.match(
      teacher,
      new RegExp(`<ChallengeDryRun[\\s\\S]{0,400}${prop}=\\{${prop}\\}`),
      `${prop} must be passed through to the dry run`,
    );
  }
});

/**
 * The settings the rehearsal is built from, read off the mount itself.
 *
 * Only the ones passed through by identity (`roundCount={roundCount}`) count:
 * those ARE the draw. A prop computed inline, like the title, cannot change
 * what the rehearsal plays.
 */
const dryRunSettings = (source) => {
  const start = source.indexOf('<ChallengeDryRun');
  const mount = source.slice(start, source.indexOf('/>', start));
  return [...mount.matchAll(/(\w+)=\{\1\}/g)].map((match) => match[1]);
};

const staleRehearsalDeps = (source) => {
  const match = /useEffect\(\(\) => \{ setDryRunOpen\(false\); \}, \[([^\]]*)\]\)/.exec(source);
  return match ? match[1].split(',').map((name) => name.trim()).filter(Boolean) : null;
};

test('changing any of those settings closes a stale rehearsal', () => {
  // Every setting the rehearsal was built from: a dry run of a different draw
  // than the one about to launch is worse than none.
  //
  // Derived from the mount rather than frozen as a literal list. The literal
  // version failed the moment a new setting was added and passed to the dry
  // run — correctly wired, wrongly reported — while still being unable to
  // catch the case that matters, which is a new setting reaching the rehearsal
  // with no dependency to close it.
  const deps = staleRehearsalDeps(teacher);
  assert.ok(deps, 'the effect that closes a stale rehearsal must exist');
  const settings = dryRunSettings(teacher);
  assert.ok(settings.length >= 5, `expected the rehearsal to take real settings, found ${settings.join(', ')}`);
  settings.forEach((setting) => {
    assert.ok(deps.includes(setting), `${setting} reaches the dry run but does not close a stale one`);
  });
  // The class it belongs to is not a dry-run prop, but switching class must
  // still close a rehearsal drawn for the previous one.
  assert.ok(deps.includes('classId'), 'switching class must close a stale rehearsal');
});

test('the dry run is not reachable once a room exists', () => {
  // Past the lobby the questions are already drawn and a fresh draw would show
  // a teacher rounds their class will never see.
  const gate = teacher.indexOf('if (!roomId || !room) {');
  assert.ok(gate > 0, 'the pre-room branch must still exist');
  assert.ok(teacher.indexOf('<ChallengeDryRun') > gate, 'the dry run must render inside the pre-room branch');
  assert.equal(teacher.split('<ChallengeDryRun').length - 1, 1, 'exactly one mount point');
});

/* ---------- it must be the student's round, not a lookalike ---------- */

test('the dry run plays the exported student round component', () => {
  assert.match(dryRun, /import \{ ChallengeRound \} from '\.\/LiveChallengeStudent\.jsx'/);
  assert.match(student, /export function ChallengeRound\(/);
  // No second copy of the question surface: a lookalike would reassure a
  // teacher about a screen students never see.
  assert.doesNotMatch(dryRun, /QuestionEngine|FieldQuestion/);
});

test('the student round still submits to the real game by default', () => {
  // The injection point exists for the rehearsal. If the default ever changed,
  // every real student answer would be graded by the dry-run callable.
  assert.match(student, /submitResponse = submitLiveChallengeResponse/);
  assert.match(student, /const capture = \{[\s\S]*?roomId: room\.roomId,[\s\S]*?roundIndex,[\s\S]*?responsePayload,[\s\S]*?\};[\s\S]*?await submitResponse\(capture\)/);
});

test('the rehearsal is graded by the dry-run callable and never by the room one', () => {
  assert.match(dryRun, /gradeChallengeDryRunResponse\(\{ dryRunId/);
  assert.doesNotMatch(dryRun, /submitLiveChallengeResponse/);
});

test('leaving the rehearsal throws it away', () => {
  assert.match(dryRun, /discardChallengeDryRun\(\{ dryRunId: dryRun\.dryRunId \}\)/);
});

/* ---------- what a rehearsal must never touch ---------- */

test('every dry-run callable the client calls exists on the server', () => {
  for (const name of [
    'createChallengeDryRun',
    'swapChallengeDryRunRound',
    'gradeChallengeDryRunResponse',
    'discardChallengeDryRun',
  ]) {
    assert.match(service, new RegExp(`export const ${name} =`), `${name} must be exported by the service`);
    assert.match(functionsIndex, new RegExp(`exports\\.${name} = onCall`), `${name} must be a callable`);
    assert.match(service, new RegExp(`httpsCallable\\([^)]*'${name}'\\)|'${name}'`), `${name} must name the callable`);
  }
});

test('the dry-run callables write nothing but the dry-run document', () => {
  // The whole safety claim of this feature — no room, no invite, no player, no
  // report, no mastery evidence, no grade — rests on this block touching one
  // collection. Reading the bank is expected; writing anywhere else is not.
  // The block, by name: the owner check, the round builder and the four dry-run callables, each
  // whole. A function added among them is a change to this claim, so it fails
  // here until it is named.
  const dryRun = topLevelDeclarationsBetween(functionsIndex, 'function requireOwnedDryRun', 'exports.discardChallengeDryRun');
  assert.deepEqual(dryRun.map(({ name }) => name), [
    'function requireOwnedDryRun',
    // One round, read from the bank and returned: it writes nothing (LC-2).
    'function buildDryRunRound',
    'exports.createChallengeDryRun',
    'exports.swapChallengeDryRunRound',
    'exports.gradeChallengeDryRunResponse',
    'exports.discardChallengeDryRun',
  ], 'the dry-run block');
  const block = dryRun.map(({ text }) => text).join('\n');

  for (const forbidden of [
    'LIVE_CHALLENGE_ROOMS',
    'LIVE_CHALLENGE_INVITES',
    'CHALLENGE_REPORTS',
    'recordChallengeEvidence',
    'masteryEvidence',
    'studentId',
    '"grades"',
  ]) {
    assert.ok(!block.includes(forbidden), `a dry run must not reference ${forbidden}`);
  }
  const writes = block.match(/\.(set|update|add|create)\(/g) || [];
  // Solver Race has a separate swap branch because its generated definition
  // lives in this private document rather than the bank. Count destinations,
  // not source statements: every write must still target the owned dry-run ref.
  assert.ok(writes.length >= 2, 'create and swap must persist their dry-run state');
  assert.equal((block.match(/await ref\.set\(/g) || []).length, writes.length, 'every write must target only the dry-run document');
  assert.equal((block.match(/\.delete\(\)/g) || []).length, 1, 'only discard may delete');

  // Choosing and swapping questions is delegated to the question planners a
  // real room uses too. They may read the bank; they must never write.
  // The planners, by name (the shared one, the three rush planners, the line
  // graph planner with its helpers, and the generated-question table).
  const plannerDeclarations = topLevelDeclarationsBetween(functionsIndex, 'LIVE_CHALLENGE_QUESTION_PLANNERS', 'GENERATED_QUESTION_PLANNERS');
  assert.deepEqual(plannerDeclarations.map(({ name }) => name), [
    'LIVE_CHALLENGE_QUESTION_PLANNERS', 'GRAPH_FEATURE_RUSH_PLANNER', 'INEQUALITY_RUSH_PLANNER', 'SYSTEMS_RUSH_PLANNER',
    'lineGraphRoundPrompt', 'lineGraphSharesRounds', 'sharedLineItem', 'LINE_GRAPH_PLANNER', 'GENERATED_QUESTION_PLANNERS',
  ], 'the question planners');
  assert.match(block, /liveChallengeQuestionPlanner\(mode\)\.plan\(/, 'create plans through the shared planner');
  assert.match(block, /liveChallengeQuestionPlanner\(mode\)\.swap\(/, 'swap draws through the shared planner');
  const planners = plannerDeclarations.map(({ text }) => text).join('\n');
  assert.deepEqual(planners.match(/\.(set|update|add|create|delete)\(/g) || [], [], 'the question planners only read');
});

test('a dry run cannot be read or written from a browser', () => {
  assert.match(rules, /match \/liveChallengeDryRuns\/\{dryRunId\}[\s\S]{0,160}allow read, create, update, delete: if false;/);
});

test('the rehearsal scores with the real scorer, not an invented number', () => {
  // Partial-credit tools pay proportional base points in the real game. A
  // rehearsal that showed 0 for 60% credit would teach a teacher the wrong
  // thing about their own question.
  const start = functionsIndex.indexOf('exports.gradeChallengeDryRunResponse');
  const end = functionsIndex.indexOf('exports.discardChallengeDryRun');
  const block = functionsIndex.slice(start, end);
  assert.match(block, /challenge\.scoreChallengeRound\(/);
  assert.match(block, /remainingMs: 0/);
  assert.match(block, /previousStreak: 0/);
  assert.match(block, /dryRun: true/);
});

/* ---------- what the teacher sees while a round is live ---------- */

test('the dry run offers the student screen, the control screen and the projector', () => {
  for (const label of ['Student view', 'Your control screen', 'Projector']) {
    assert.ok(dryRun.includes(label), `the dry run must offer "${label}"`);
  }
});

test('the teacher views are the real components, not a second copy', () => {
  // The same rule as ChallengeRound on the student side. If these were rebuilt
  // inside the dry run, a teacher would rehearse a screen that does not exist.
  assert.match(dryRun, /import \{ ChallengeLiveStatus, ChallengeProjector, Leaderboard \} from '\.\/LiveChallengeTeacher\.jsx'/);
  assert.match(teacher, /export function ChallengeLiveStatus\(/);
  assert.match(teacher, /export function ChallengeProjector\(/);
  assert.match(teacher, /export function Leaderboard\(/);
});

test('the live game renders those same components rather than inline copies', () => {
  // Extraction is only honest if the real game now goes through it too.
  assert.match(teacher, /<ChallengeLiveStatus room=\{room\}/);
  assert.match(teacher, /<ChallengeProjector\n?\s*room=\{room\}/);
  assert.equal(teacher.split('<ChallengeLiveStatus').length - 1, 1, 'one live-status mount in the teacher screen');
});

test('a prompt on the wall is rendered as mathematics, not as raw LaTeX', () => {
  // The teacher status and the extracted projector are separate components now,
  // but both still have to render authored math through MathText.
  assert.match(teacher, /import MathText from '\.\.\/common\/MathText\.jsx'/);
  assert.match(arenaProjector, /import MathText from '\.\.\/common\/MathText\.jsx'/);
  assert.doesNotMatch(teacher, /\{room\.currentQuestion\?\.prompt\}<\/div>/);
  assert.doesNotMatch(arenaProjector, /\{room\?\.currentQuestion\?\.prompt\}<\/div>/);
  const teacherMathPrompts = (teacher.match(/<MathText as="div"[\s\S]{0,220}currentQuestion\?\.prompt/g) || []).length;
  const projectorMathPrompts = (arenaProjector.match(/<MathText[\s\S]{0,300}currentQuestion\?\.prompt/g) || []).length;
  assert.equal(teacherMathPrompts, 1, 'the control screen must render the prompt through MathText');
  assert.equal(projectorMathPrompts, 1, 'the projector must render the prompt through MathText');
});

test('the sample leaderboard cannot be mistaken for a real class', () => {
  // Fabricated rows that looked like real students would be a report a teacher
  // could act on. Every alias says what it is, and the panel says it too.
  const aliases = [...dryRun.matchAll(/alias: '([^']+)'/g)].map((m) => m[1]);
  assert.ok(aliases.length >= 5, 'the sample board needs enough rows to show its shape');
  aliases.forEach((alias) => assert.match(alias, /^Sample · /, `${alias} must be labelled a sample`));
  assert.match(dryRun, /made up[\s\S]{0,80}Nobody has joined a dry run/);
});

test('the dry run never claims the real Next Round gate applies', () => {
  // In a real game Next Round unlocks on "everyone answered or time is up".
  // A rehearsal has nobody to wait for, so it must say so rather than let a
  // teacher believe they have tested that gate.
  assert.match(dryRun, /Next Round stays locked[\s\S]{0,160}nobody to wait for/);
});
