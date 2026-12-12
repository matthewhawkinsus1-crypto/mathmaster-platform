/*
 * "SWAP A SKILL" MUST WORK END TO END (student push D, item 3).
 *
 * The weekly panel offered "Want something else? N other options", but the
 * server froze the week WITHOUT those options and refused any launch whose
 * standard differed from the slot ("That launch does not match the assigned
 * weekly standard"). A student could pick a swap the platform would never run.
 *
 * functions/shared/weeklyPathSlotAuthority.mjs is now the one rule: the freeze
 * keeps a bounded, sanitized list of alternatives per slot, and a launch for a
 * slot may target the slot's standard or one of those — always in the slot's
 * assessment context, at the slot's depth, under the slot's key. These tests pin
 * that rule, and that a swapped completion fills the slot it was launched for.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import {
  MAX_WEEKLY_SLOT_ALTERNATIVES,
  WEEKLY_PATH_FRAMEWORKS,
  WEEKLY_PATH_GOAL_SCHEMA_VERSION,
  WeeklyPathGoalError,
  authorizeWeeklySlotLaunch,
  freezeWeeklyPathGoalProposal,
  normalizeWeeklyPathFramework,
  permittedWeeklySlotAlternatives,
  sanitizeWeeklySlotAlternatives,
} from '../../functions/shared/weeklyPathSlotAuthority.mjs';
import { collectWeeklyPathSessions } from '../../functions/shared/weeklyPathCompletion.mjs';
import { evaluateWeeklyGoalProgress, gradeWeeklyGoal, matchWeeklyGoalCompletions } from '../../functions/shared/weeklyPathGrade.mjs';
import { teksSkillId } from '../../functions/shared/pathSkillGraph.mjs';
import { dueAtFor, weekKeyFor } from '../../src/platform/path/weeklyPathGoal.js';
import { executableSource, region } from './helpers/sourceContract.mjs';
import { topLevelFunction } from './helpers/serverCallableHarness.mjs';
import { functionsBackendSource, topLevelDeclaration } from './helpers/functionsBackendSource.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');

// The callable's own framework rule, cut out of functions/index.js as written.
const serverFrameworkRule = (() => {
  const source = functionsBackendSource();
  const declaration = source.match(/^const PATH_ASSESSMENT_FRAMEWORKS = [^\n]+;$/m);
  assert.ok(declaration, 'functions/index.js no longer declares PATH_ASSESSMENT_FRAMEWORKS on one line; update this test');
  return new Function(`"use strict";\n${declaration[0]}\n${topLevelFunction('normalizePathAssessmentFramework')}\nreturn { frameworks: PATH_ASSESSMENT_FRAMEWORKS, normalize: normalizePathAssessmentFramework };`)();
})();

// Exactly what the callable injects (WEEKLY_SLOT_TEKS_TOOLS).
const SERVER = {
  canonicalTeks: mathPath.canonicalAlignmentKey,
  displayTeks: mathPath.displayAlignmentKey,
  normalizeFramework: serverFrameworkRule.normalize,
};
const CONTEXT = { studentId: 'S1', classId: 'class-1', courseId: 'algebra1', ...SERVER };
const WEEK = '2026-10-05';
const MON = Date.parse(`${WEEK}T15:00:00Z`);

const alt = (teksCode, extra = {}) => ({
  skillId: `teks:${teksCode}`,
  teksCode,
  studentLabel: `Skill ${teksCode}`,
  purpose: 'current_learning',
  purposeLabel: 'Current learning',
  context: 'course',
  dok: 3,
  difficultyBand: 4,
  swapReason: 'Also part of what your class is learning now.',
  score: 0.71,
  scoreTerms: { positive: { pacing: 0.4 } },
  studentExplanation: 'why',
  ...extra,
});

const slotProposal = (teksCode, extra = {}) => ({
  skillId: `teks:${teksCode}`,
  teksCode,
  purpose: 'current_learning',
  purposeLabel: 'Current learning',
  context: 'course',
  dok: 2,
  difficultyBand: 3,
  studentLabel: `Skill ${teksCode}`,
  studentExplanation: 'Part of what your class is learning now.',
  ...extra,
});

const proposal = (sessions) => ({ weekKey: WEEK, courseId: 'algebra1', goalSessions: sessions.length, dueAt: MON + 6 * 86400000, sessions });

const frozenWeek = () => ({
  ...freezeWeeklyPathGoalProposal(proposal([
    slotProposal('A.5A', { alternatives: [alt('A.7C'), alt('A.2A')] }),
    slotProposal('A.3B', { purpose: 'retention', alternatives: [alt('A.4D', { purpose: 'retention' })] }),
    slotProposal('A.2C', {
      purpose: 'transfer', context: 'digitalSAT', dok: 3, difficultyBand: 4,
      alternatives: [alt('A.6A', { purpose: 'transfer', context: 'digitalSAT' })],
    }),
  ]), CONTEXT),
  assignmentState: 'assigned',
});

test('the freeze keeps a bounded, sanitized alternatives list on every slot', () => {
  const goal = freezeWeeklyPathGoalProposal(proposal([
    slotProposal('A.5A', { alternatives: ['A.7C', 'A.2A', 'A.9D', 'A.10B', 'A.11A'].map((code) => alt(code)) }),
    slotProposal('A.3B'),
    slotProposal('A.2C'),
  ]), CONTEXT);

  assert.equal(goal.schemaVersion, WEEKLY_PATH_GOAL_SCHEMA_VERSION);
  const [first, second] = goal.sessions;
  assert.equal(MAX_WEEKLY_SLOT_ALTERNATIVES, 3);
  assert.deepEqual(first.alternatives.map((entry) => entry.teksCode), ['A.7C', 'A.2A', 'A.9D'], 'at most three, in the order proposed');
  // Only what the swap control shows and the launch check needs. Scores and
  // reasoning stay out of the student-readable snapshot.
  assert.deepEqual(Object.keys(first.alternatives[0]).sort(), ['purposeLabel', 'skillId', 'studentLabel', 'swapReason', 'teksCode']);
  assert.deepEqual(first.alternatives[0], {
    skillId: 'teks:A.7C',
    teksCode: 'A.7C',
    studentLabel: 'Skill A.7C',
    purposeLabel: 'Current learning',
    swapReason: 'Also part of what your class is learning now.',
  });
  // A slot proposed without alternatives freezes with an empty list, never undefined.
  assert.deepEqual(second.alternatives, []);
  // The slot itself is frozen exactly as before.
  assert.equal(first.teksCode, 'A.5A');
  assert.equal(first.dok, 2);
  assert.equal(first.difficultyBand, 3);
  assert.equal(first.status, 'notStarted');
});

test('the freeze drops alternatives that are not a fair swap for the slot', () => {
  const slot = { slot: 1, teksCode: 'A.5A', purpose: 'current_learning', context: 'course', purposeLabel: 'Current learning' };
  const kept = sanitizeWeeklySlotAlternatives([
    null,
    'A.7C',
    alt('not a standard'),
    alt(''),
    alt('A.5A'), // the slot's own standard is not an alternative
    alt('A.3B'), // seated in another slot
    alt('A.6A', { context: 'digitalSAT' }), // another assessment context
    alt('A.6B', { purpose: 'retention' }), // another purpose
    alt('A.6C', { skillId: 'teks:A.9D' }), // a skill id naming a different standard
    alt('a.7c'), // normalized, then kept
    alt('A.7C'), // a duplicate of the one just kept
    alt('A.2A', { skillId: undefined }), // a missing id is derived from the standard
  ], { slot, seated: new Set(['texas:A.5A', 'texas:A.3B']), ...SERVER });

  assert.deepEqual(kept.map((entry) => entry.teksCode), ['A.7C', 'A.2A']);
  // The derived id is the skill graph's own id for that standard.
  assert.equal(kept[1].skillId, teksSkillId('A.2A'));
  // Even when nothing else is seated, a slot is never its own alternative.
  assert.deepEqual(
    sanitizeWeeklySlotAlternatives([alt('A.5A'), alt('A.7C')], { slot, ...SERVER }).map((entry) => entry.teksCode),
    ['A.7C'],
  );
});

test('a transfer slot only keeps alternatives in the same exam context', () => {
  const goal = frozenWeek();
  const transfer = goal.sessions[2];
  assert.equal(transfer.context, 'digitalSAT');
  assert.deepEqual(transfer.alternatives.map((entry) => entry.teksCode), ['A.6A']);

  const courseAlternative = freezeWeeklyPathGoalProposal(proposal([
    slotProposal('A.2C', { purpose: 'transfer', context: 'digitalSAT', alternatives: [alt('A.6A', { purpose: 'transfer' })] }),
    slotProposal('A.5A'),
    slotProposal('A.3B'),
  ]), CONTEXT);
  assert.deepEqual(courseAlternative.sessions[0].alternatives, [], 'course practice is not a swap for SAT practice');
});

test('the freeze still rejects a malformed week the way it always did', () => {
  assert.throws(() => freezeWeeklyPathGoalProposal({ weekKey: 'soon', sessions: [slotProposal('A.5A')] }, CONTEXT),
    (error) => error instanceof WeeklyPathGoalError && error.code === 'invalid-argument');
  assert.throws(() => freezeWeeklyPathGoalProposal(proposal([slotProposal('A.5A')]), { ...CONTEXT, classId: '' }),
    (error) => error.code === 'failed-precondition' && /not fully configured/.test(error.message));
  assert.throws(() => freezeWeeklyPathGoalProposal({ ...proposal([slotProposal('A.5A')]), courseId: 'algebra2' }, CONTEXT),
    (error) => error.code === 'failed-precondition' && /different course/.test(error.message));
  assert.throws(() => freezeWeeklyPathGoalProposal(proposal([]), CONTEXT),
    (error) => error.code === 'failed-precondition');
});

test('a launch of the slot\'s own standard is authorized and is not a swap', () => {
  const goal = frozenWeek();
  const [slot] = goal.sessions;
  const result = authorizeWeeklySlotLaunch({ goal, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.5A', classId: 'class-1', ...SERVER });
  assert.equal(result.ok, true);
  assert.equal(result.swapped, false);
  assert.equal(result.chosenAlternative, null);
  assert.equal(result.swappedFromTeks, null);
  assert.equal(result.slot.weeklySlotKey, slot.weeklySlotKey);
});

test('a launch of a frozen alternative is authorized at the slot\'s context, depth and band', () => {
  const goal = frozenWeek();
  const [slot] = goal.sessions;
  const result = authorizeWeeklySlotLaunch({
    goal, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.7C', chosenSkillId: 'teks:A.7C', classId: 'class-1', ...SERVER,
  });
  assert.equal(result.ok, true);
  assert.equal(result.swapped, true);
  assert.deepEqual(result.chosenAlternative, { skillId: 'teks:A.7C', teksCode: 'A.7C' });
  assert.equal(result.swappedFromTeks, 'A.5A');
  // The alternative was proposed at DOK 3 / band 4; the slot is DOK 2 / band 3.
  // A swap changes the standard and nothing else.
  assert.equal(result.intendedDok, 2);
  assert.equal(result.intendedDifficultyBand, 3);
  assert.equal(result.weeklyPurpose, 'current_learning');
  assert.equal(result.assessmentFramework, null);

  // A transfer slot's swap still runs as SAT practice even when the browser
  // does not say so.
  const transfer = goal.sessions[2];
  const sat = authorizeWeeklySlotLaunch({ goal, weeklySlotKey: transfer.weeklySlotKey, targetAlignmentKey: 'texas:A.6A', ...SERVER });
  assert.equal(sat.ok, true);
  assert.equal(sat.assessmentFramework, 'digitalSAT');
  assert.equal(sat.intendedDok, 3);
  assert.equal(sat.intendedDifficultyBand, 4);
});

test('a launch of any other standard, context, slot or class is refused', () => {
  const goal = frozenWeek();
  const [slot, retention, transfer] = goal.sessions;
  const launch = (overrides) => authorizeWeeklySlotLaunch({
    goal, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.7C', classId: 'class-1', ...SERVER, ...overrides,
  });

  const other = launch({ targetAlignmentKey: 'texas:A.9D' });
  assert.equal(other.ok, false);
  assert.equal(other.reason, 'target-mismatch');
  assert.equal(other.message, 'That launch does not match the assigned weekly standard.');
  // Another slot's alternative does not become this slot's.
  assert.equal(launch({ targetAlignmentKey: 'texas:A.4D' }).reason, 'target-mismatch');
  // Another slot's own standard is not a swap either.
  assert.equal(launch({ targetAlignmentKey: 'texas:A.3B' }).reason, 'target-mismatch');
  assert.equal(launch({ weeklySlotKey: retention.weeklySlotKey, targetAlignmentKey: 'texas:A.7C' }).reason, 'target-mismatch');
  // An alternative launched as a different exam.
  assert.equal(launch({ weeklySlotKey: transfer.weeklySlotKey, targetAlignmentKey: 'texas:A.6A', requestedFramework: 'act' }).reason, 'framework-mismatch');
  assert.equal(launch({ requestedFramework: 'digitalSAT' }).reason, 'framework-mismatch');
  assert.equal(launch({ weeklySlotKey: 'not-a-slot' }).reason, 'slot-missing');
  assert.equal(launch({ classId: 'class-2' }).reason, 'class-mismatch');
  assert.equal(launch({ goal: null }).reason, 'week-not-assigned');
  assert.equal(launch({ targetAlignmentKey: '' }).reason, 'target-mismatch');
});

test('a week frozen before swaps permits only its own standards', () => {
  // The schema-1 snapshot shape: no `alternatives` on any slot.
  const legacy = frozenWeek();
  legacy.schemaVersion = 1;
  legacy.sessions = legacy.sessions.map(({ alternatives: _omitted, ...slot }) => slot);
  const [slot] = legacy.sessions;
  assert.deepEqual(permittedWeeklySlotAlternatives(legacy, slot, SERVER), []);
  assert.equal(authorizeWeeklySlotLaunch({ goal: legacy, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.7C', ...SERVER }).ok, false);
  assert.equal(authorizeWeeklySlotLaunch({ goal: legacy, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.5A', ...SERVER }).ok, true);
});

test('a stored alternative is re-checked at launch, not trusted', () => {
  const goal = frozenWeek();
  const [slot] = goal.sessions;
  // A snapshot edited by hand to permit another slot's standard or another
  // context authorizes nothing a fresh freeze would not keep.
  slot.alternatives = [
    { skillId: 'teks:A.3B', teksCode: 'A.3B' },
    { skillId: 'teks:A.8B', teksCode: 'A.8B', context: 'act' },
    ...slot.alternatives,
  ];
  assert.equal(authorizeWeeklySlotLaunch({ goal, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.3B', ...SERVER }).ok, false);
  assert.equal(authorizeWeeklySlotLaunch({ goal, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.8B', ...SERVER }).ok, false);
  assert.equal(authorizeWeeklySlotLaunch({ goal, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.7C', ...SERVER }).ok, true);
});

test('a swapped session fills the slot it was launched for — student, teacher and Classroom', () => {
  const goal = frozenWeek();
  const [slot] = goal.sessions;
  const authorized = authorizeWeeklySlotLaunch({ goal, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.7C', ...SERVER });
  // The session document the callable writes for that launch, finished.
  const swapped = {
    studentId: 'S1',
    status: 'completed',
    weekKey: WEEK,
    weeklySlotKey: slot.weeklySlotKey,
    weeklySlot: slot.slot,
    target: { alignmentKey: 'texas:A.7C' },
    swappedFromTeks: authorized.swappedFromTeks,
    chosenAlternative: authorized.chosenAlternative,
    summary: { completedQuestions: 5, correctQuestions: 4 },
    completedAt: MON + 60_000,
  };
  // Free practice on the same alternative standard, with no weekly slot.
  const freePractice = { ...swapped, weeklySlotKey: null, weekKey: null, weeklySlot: null, completedAt: MON + 120_000 };
  const { completions } = collectWeeklyPathSessions({
    sessions: [{ id: 'swapped', data: swapped }, { id: 'free', data: freePractice }],
    weekKey: WEEK,
    displayTeks: mathPath.displayAlignmentKey,
  });
  assert.equal(completions.length, 2);
  assert.equal(completions[0].teksCode, 'A.7C', 'the completion is for the standard actually practised');

  const { matched, unmatched } = matchWeeklyGoalCompletions({ goal, completions });
  assert.equal(matched.length, 1);
  assert.equal(matched[0].sessionId, 'swapped');
  assert.equal(matched[0].matchedSlot, slot.slot, 'the swap keeps the slot it was launched for');
  assert.equal(matched[0].weeklySlotKey, slot.weeklySlotKey);
  // Practising the alternative outside the weekly slot never fills it.
  assert.deepEqual(unmatched.map((entry) => entry.sessionId), ['free']);

  const now = MON + 200_000;
  const progress = evaluateWeeklyGoalProgress({ goal, completions, now });
  assert.equal(progress.completed, 1);
  const grade = gradeWeeklyGoal({ goal, completions, now });
  assert.equal(grade.progress.completedOnTime, 1);
  assert.equal(grade.components.qualityRatio, 0.8, 'quality is read from the swapped session alone');
});

test('a frozen week\'s due date must belong to that week', () => {
  // dueAt decides when the grade freezes and whether Classroom is sent it, and
  // it arrives from the browser. Missing or far-future, the week would never
  // close: never graded, never published, late work counted as on time.
  const sessions = [slotProposal('A.5A'), slotProposal('A.2C'), slotProposal('A.3B')];
  const weekStart = Date.parse(`${WEEK}T00:00:00Z`);
  const freezeWith = (dueAt) => freezeWeeklyPathGoalProposal({ ...proposal(sessions), dueAt }, CONTEXT);
  for (const bad of [undefined, null, 0, 'soon', weekStart - 1, weekStart + 8 * 86400000, weekStart + 365 * 86400000]) {
    assert.throws(() => freezeWith(bad), (error) => error.code === 'invalid-argument' && /due date/.test(error.message), `dueAt ${bad}`);
  }
  // Inside the week, including the Sunday evening that is already Monday in UTC.
  for (const good of [weekStart + 4 * 86400000, weekStart + 7 * 86400000 + 5 * 3600000]) {
    assert.equal(freezeWith(good).dueAt, good);
  }
});

test('every due date a real client computes is accepted, for every due day and across daylight-saving changes', () => {
  const sessions = [slotProposal('A.5A'), slotProposal('A.2C'), slotProposal('A.3B')];
  // The weeks Chicago leaves (Nov 1) and enters (Mar 14) daylight saving, and an ordinary week, every three hours.
  const starts = ['2026-10-26T00:00:00Z', '2027-03-08T00:00:00Z', '2026-10-05T00:00:00Z'].map(Date.parse);
  let checked = 0;
  for (const start of starts) {
    for (let now = start; now < start + 9 * 86400000; now += 3 * 3600000) {
      for (let weekStartsOn = 0; weekStartsOn < 7; weekStartsOn += 1) {
        for (let dueDayOfWeek = 0; dueDayOfWeek < 7; dueDayOfWeek += 1) {
          const weekKey = weekKeyFor(now, weekStartsOn);
          const dueAt = dueAtFor(now, { weekStartsOn, dueDayOfWeek });
          const frozen = freezeWeeklyPathGoalProposal({ ...proposal(sessions), weekKey, dueAt }, { ...CONTEXT, weekStartsOn });
          assert.equal(frozen.dueAt, dueAt);
          checked += 1;
        }
      }
    }
  }
  assert.equal(checked, 3 * 72 * 49);
});

test('the server freezes only the week that is current by its own clock', () => {
  // A past week the student never opened, frozen after the fact from practice
  // they happened to do, would count toward the weeks-hit streak.
  const sessions = [slotProposal('A.5A'), slotProposal('A.2C'), slotProposal('A.3B')];
  const weekStart = Date.parse(`${WEEK}T00:00:00Z`);
  const freezeAt = (now) => freezeWeeklyPathGoalProposal(proposal(sessions), { ...CONTEXT, now });
  for (const now of [weekStart - 2 * 86400000, weekStart + 8 * 86400000, weekStart + 30 * 86400000, Number.NaN, 'later']) {
    assert.throws(() => freezeAt(now), (error) => error.code === 'failed-precondition' && /not for the current week/.test(error.message), `now ${now}`);
  }
  // From a day early (a device clock a little ahead) to the window's last hour.
  for (const now of [weekStart - 3600000, weekStart, MON, weekStart + 8 * 86400000 - 3600000]) {
    assert.equal(freezeAt(now).weekKey, WEEK, `now ${now}`);
  }
  // The simulator runs its own synthetic weeks and passes no clock.
  assert.equal(freezeWeeklyPathGoalProposal(proposal(sessions), CONTEXT).weekKey, WEEK);

  // Every proposal a real client makes is current by the clock it was made with.
  for (let now = weekStart; now < weekStart + 7 * 86400000; now += 5 * 3600000) {
    for (let weekStartsOn = 0; weekStartsOn < 7; weekStartsOn += 1) {
      const live = { ...proposal(sessions), weekKey: weekKeyFor(now, weekStartsOn), dueAt: dueAtFor(now, { weekStartsOn }) };
      assert.equal(freezeWeeklyPathGoalProposal(live, { ...CONTEXT, now }).weekKey, live.weekKey);
    }
  }
});

test('resolveWeeklyPathGoalSnapshot freezes with the server clock', () => {
  const index = executableSource(functionsBackendSource());
  const wrapper = region(index, 'async function sanitizeWeeklyPathGoalProposal(', '\n}\n', 'the server freeze');
  assert.match(wrapper, /slotAuthority\.freezeWeeklyPathGoalProposal\(goal, \{[^}]*\bnow: Date\.now\(\),/);
  const callable = topLevelDeclaration(index, 'exports.resolveWeeklyPathGoalSnapshot');
  assert.ok(callable.indexOf('await sanitizeWeeklyPathGoalProposal(') < callable.indexOf('db.runTransaction('), 'the week is checked before any snapshot is read or written');
});

test('the frameworks the server accepts are the ones the simulator and the browser accept', () => {
  // The callable injects normalizePathAssessmentFramework; the Teacher Path
  // Simulator and the browser fall back to this module's list. A framework
  // added on one side alone would make the simulator freeze a slot as course
  // practice that the server freezes as exam practice.
  assert.deepEqual(new Set(WEEKLY_PATH_FRAMEWORKS), serverFrameworkRule.frameworks);
  ['digitalSAT', 'act', 'tsia2', 'asvab', ' act ', 'course', 'SAT', 'accuplacer', '', null, undefined, 7].forEach((value) => {
    assert.equal(normalizeWeeklyPathFramework(value), serverFrameworkRule.normalize(value), `framework ${JSON.stringify(value)}`);
  });
});

test('a standard is offered by one slot at most, at freeze and at launch', () => {
  // Two slots propose the same alternative. The comment on seatedWeeklyTeks
  // promises a student never practises one standard for two slots, so only
  // the first slot may keep it.
  const goal = freezeWeeklyPathGoalProposal(proposal([
    slotProposal('A.5A', { alternatives: [alt('A.7C'), alt('A.2A')] }),
    slotProposal('A.3B', { alternatives: [alt('a.7c'), alt('A.9D')] }),
    slotProposal('A.2C', { alternatives: [alt('A.2A'), alt('A.9D'), alt('A.10B')] }),
  ]), CONTEXT);
  assert.deepEqual(goal.sessions.map((slot) => slot.alternatives.map((entry) => entry.teksCode)), [
    ['A.7C', 'A.2A'],
    ['A.9D'],
    ['A.10B'],
  ]);
  goal.sessions.forEach((slot) => {
    assert.deepEqual(permittedWeeklySlotAlternatives(goal, slot, SERVER), slot.alternatives, 'a fresh freeze re-reads unchanged');
  });

  // A snapshot edited to give slot 2 slot 1's alternative authorizes it for
  // slot 1 only — re-read in slot order, it is already taken.
  const [first, second] = goal.sessions;
  second.alternatives = [{ skillId: 'teks:A.7C', teksCode: 'A.7C' }, ...second.alternatives];
  assert.deepEqual(permittedWeeklySlotAlternatives(goal, second, SERVER).map((entry) => entry.teksCode), ['A.9D']);
  // A copy of the slot (not the array element itself) is found by its key.
  assert.deepEqual(permittedWeeklySlotAlternatives(goal, { ...second }, SERVER).map((entry) => entry.teksCode), ['A.9D']);
  const launch = (slot) => authorizeWeeklySlotLaunch({ goal, weeklySlotKey: slot.weeklySlotKey, targetAlignmentKey: 'texas:A.7C', ...SERVER });
  assert.equal(launch(second).reason, 'target-mismatch');
  assert.equal(launch(first).ok, true);
});

// A week is named by the day its class's week starts. Any other date inside
// the clock window froze a second "week" in the same calendar week: its own
// snapshot and grade, and its own count toward the weeks-hit streak.
test('a week is frozen only under the key its class\'s week starts on', () => {
  const sessions = [slotProposal('A.5A'), slotProposal('A.2C'), slotProposal('A.3B')];
  const freeze = (weekKey, weekStartsOn) => freezeWeeklyPathGoalProposal({ ...proposal(sessions), weekKey }, { ...CONTEXT, now: MON, weekStartsOn });
  const refused = (weekKey, weekStartsOn) => assert.throws(() => freeze(weekKey, weekStartsOn), (error) => error.code === 'invalid-argument', `${weekKey} for a week starting on day ${weekStartsOn}`);
  assert.equal(freeze(WEEK, 1).weekKey, WEEK, 'Monday, for a class whose week starts on Monday');
  refused('2026-10-06', 1);
  refused('2026-10-07', 1);
  assert.equal(freeze('2026-10-04', 0).weekKey, '2026-10-04', 'Sunday, for a class whose week starts on Sunday');
  refused(WEEK, 0);
  // The simulator runs its own synthetic weeks and passes no week start.
  assert.equal(freezeWeeklyPathGoalProposal({ ...proposal(sessions), weekKey: '2026-10-06' }, CONTEXT).weekKey, '2026-10-06');
  // The callable hands the class's own week start to the freeze.
  const inputs = readFileSync(new URL('../../functions/lib/weeklyPathFreezeInputs.js', import.meta.url), 'utf8');
  // One reading of the start, shared with the publisher and the history (F9).
  assert.match(inputs, /const weekStartsOn = weekStartsOnFromConfig\(config\);/);
  assert.match(inputs, /const weekStartsOnFromConfig = \(config\) => \(Number\.isFinite\(Number\(config\?\.weekStartsOn\)\)/);
  assert.match(inputs, /plannedSessions,\n\s*weekStartsOn,/);
  const index = functionsBackendSource();
  assert.match(index, /slotAuthority\.freezeWeeklyPathGoalProposal\(goal, \{[\s\S]{0,400}\.\.\.freezeInputs,/);
});
