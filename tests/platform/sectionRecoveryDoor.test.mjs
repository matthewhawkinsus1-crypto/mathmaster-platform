/*
 * A CLOSED WARM-UP OR EXIT TICKET IS THE WAY INTO ITS SECOND TRY.
 *
 * Inside an assignment a closed section's tab said only that it had closed,
 * and a student working in Practice had to back out to find the Recovery it
 * offers. These pin what the tab now does about it
 * (src/platform/recovery/sectionRecoveryDoor.js):
 *
 *   it follows the server's own decision, state for state — it starts or
 *     continues only what the summary says can start or continue, and a
 *     Recovery still locked is never opened;
 *   a locked one says exactly what unlocks it — the bar, where the student
 *     stands, how many more questions at the least, which practice counts,
 *     until when — in plain words;
 *   it leads to the assignment's own Practice questions that count and are
 *     still to answer, numbered as the student sees them.
 *
 * Dates are the model's own labels (the viewer's zone), so nothing here pins
 * a clock: the suite runs in UTC (CI) and America/Chicago (the school).
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { planSeatAdditions } from '../../functions/shared/questionGenerationIdentity.mjs';
import { RECOVERY_STATE } from '../../functions/shared/sectionRecoveryEligibility.mjs';
import { buildStudentRecoverySummary } from '../../src/platform/recovery/studentRecoveryModel.js';
import { buildStudentRecoveryDiscovery } from '../../src/platform/recovery/studentRecoveryDiscovery.js';
import {
  SECTION_DOOR,
  describeSectionRecoveryDoor,
  describeUnlockProgress,
  practiceQuestionLabel,
} from '../../src/platform/recovery/sectionRecoveryDoor.js';

const NOW = Date.parse('2026-10-01T15:00:00Z');
const STUDENT = 'student-07';
const CLASS = 'class-A';
const PERIOD = 'Period 1';
const ROSTER = Array.from({ length: 12 }, (_, index) => `student-${String(index).padStart(2, '0')}`);

const family = (questionId, familyId) => ({ questionId, type: 'multiAnswer', prompt: 'Synthetic.', questionFamily: { id: familyId } });

// A whole lesson taught Sep 1 and open until Oct 10: Warm-Up (intercepts),
// four Practice questions and a two-skill exit ticket (two-step, zeros).
// Storage order: Warm-Up 0–1, Practice 2–5, exit ticket 6–7 — so a Practice
// question's number (Q3) is never its place in storage (4).
const buildAssignment = () => {
  const assignment = {
    id: 'asg-doors',
    schemaVersion: 5,
    title: 'Zeros and two-step equations',
    assignedClassIds: [CLASS],
    dueAt: '2026-09-01T20:00:00Z',
    lateDueAt: '2026-10-10T23:00:00Z',
    warmup: { instructionDate: '2026-09-01' },
    dol: { instructionDate: '2026-09-01' },
    sections: [
      { id: 'warmup', role: 'warmup', title: 'Warm-Up', questions: [family('w1', 'functions.identifyIntercepts'), family('w2', 'functions.identifyIntercepts')] },
      { id: 'practice', role: 'practice', title: 'Practice', questions: [
        family('p1', 'linear.twoStepEquation'),
        family('p2', 'linear.slopeFromPoints'),
        family('p3', 'functions.identifyZeros'),
        family('p4', 'linear.twoStepEquation'),
      ] },
      { id: 'dol', role: 'dol', title: 'DOL', questions: [family('d1', 'linear.twoStepEquation'), family('d2', 'functions.identifyZeros')] },
    ],
  };
  assignment.generationSeats = { byClassId: { [CLASS]: planSeatAdditions({ assignment, classId: CLASS, studentIds: ROSTER }) } };
  return assignment;
};

const missed = { status: 'expired', attemptCount: 1, totalAttempts: 1, variantIndex: 0 };
// Answered on their own, marked by the server: the student's evidence
// (functions/shared/assignmentPracticeEvidence.mjs).
const own = (status = 'correct') => ({ status, attemptCount: 1, totalAttempts: 1, variantIndex: 0, gradedBy: 'server', lastAttemptAt: '2026-09-28T15:00:00Z' });
// Warm-Up and the exit ticket both missed; Practice Q1 right on their own.
const TRACKER = Object.freeze({ 0: missed, 1: missed, 2: own(), 6: missed, 7: missed });

const inputs = ({ tracker = TRACKER, records = {} } = {}) => ({
  assignment: buildAssignment(),
  tracker,
  recoveryForAssignment: records,
  studentId: STUDENT,
  classId: CLASS,
  classPeriod: PERIOD,
  nowValue: NOW,
});
const summaryFor = (options) => buildStudentRecoverySummary(inputs(options));
const doorsFor = ({ tracker = TRACKER, records = {} } = {}) => Object.fromEntries(buildStudentRecoveryDiscovery({
  assignments: [buildAssignment()],
  trackerByAssignment: { 'asg-doors': tracker },
  sectionRecoveryByAssignment: { 'asg-doors': records },
  studentId: STUDENT,
  classId: CLASS,
  classPeriod: PERIOD,
  nowValue: NOW,
}).map((opportunity) => [opportunity.section, opportunity]));

/* ---------------------------------------------------------------------------
 * The server decides; the door only follows.
 * ------------------------------------------------------------------------- */

test('a door opens at once only what the summary says can start or continue', () => {
  const cases = [
    { records: {} },
    { records: { dol: { section: 'dol', status: 'unlocked' } } },
    { records: { dol: { section: 'dol', status: 'inProgress', opportunitiesUsed: 1 }, warmup: { section: 'warmup', status: 'unlocked' } } },
  ];
  const seen = new Set();
  cases.forEach(({ records }) => {
    const doors = doorsFor({ records });
    summaryFor({ records }).forEach((entry) => {
      const { door } = doors[entry.section];
      seen.add(door.kind);
      assert.equal(door.direct, entry.canStart || entry.canContinue, `${entry.section} ${entry.state}`);
      assert.equal(door.kind === SECTION_DOOR.START, entry.canStart, `${entry.section} ${entry.state}: start`);
      assert.equal(door.kind === SECTION_DOOR.CONTINUE, entry.canContinue, `${entry.section} ${entry.state}: continue`);
      assert.equal(door.kind === SECTION_DOOR.PRACTICE, entry.state === RECOVERY_STATE.LOCKED, `${entry.section} ${entry.state}: practice`);
    });
  });
  assert.deepEqual([...seen].sort(), ['continue', 'practice', 'start'], 'each kind was exercised');
});

test('a Recovery the server does not offer has no door at all', () => {
  // Completed (its result is on the result page), and work the cap cannot raise.
  const completed = { section: 'dol', status: 'completed', opportunitiesUsed: 1, rawScore: 80, type: 'recovery' };
  assert.equal(doorsFor({ records: { dol: completed } }).dol, undefined);
  const right = { ...missed, status: 'correct' };
  const strong = { 0: right, 1: right, 6: right, 7: right };
  assert.deepEqual(doorsFor({ tracker: strong }), {});
});

/* ---------------------------------------------------------------------------
 * A locked Recovery says exactly what unlocks it.
 * ------------------------------------------------------------------------- */

test('the standing is the shared mastery numbers, and "at least" is a true lower bound', () => {
  // Nothing answered: eight to answer, though only seven must be right.
  assert.deepEqual(describeUnlockProgress({ masteryCorrect: 0, masteryRequired: 7, masteryWindow: 8, practiceRemaining: 8 }),
    { correct: 0, considered: 0, required: 7, window: 8, atLeast: 8 });
  // Six answered, four right: three more right answers are needed, more than the two the window lacks.
  assert.deepEqual(describeUnlockProgress({ masteryCorrect: 4, masteryRequired: 7, masteryWindow: 8, practiceRemaining: 2 }),
    { correct: 4, considered: 6, required: 7, window: 8, atLeast: 3 });
  // Six answered, all right: the window still needs two more answers.
  assert.equal(describeUnlockProgress({ masteryCorrect: 6, masteryRequired: 7, masteryWindow: 8, practiceRemaining: 2 }).atLeast, 2);
  // The window is full and short of the bar.
  assert.equal(describeUnlockProgress({ masteryCorrect: 5, masteryRequired: 7, masteryWindow: 8, practiceRemaining: 0 }).atLeast, 2);
  // Enough right answers, still locked: nothing to count down (a skill is missing).
  assert.equal(describeUnlockProgress({ masteryCorrect: 7, masteryRequired: 7, masteryWindow: 8, practiceRemaining: 0 }).atLeast, 0);
  // Junk in, nothing negative or NaN out.
  assert.deepEqual(describeUnlockProgress({ masteryCorrect: 'x', masteryRequired: null, masteryWindow: undefined, practiceRemaining: -3 }),
    { correct: 0, considered: 0, required: 0, window: 0, atLeast: 0 });
  assert.deepEqual(describeUnlockProgress(), { correct: 0, considered: 0, required: 0, window: 0, atLeast: 0 });
});

test('a locked door names the bar, the standing, the practice that counts and the end date', () => {
  const { dol, warmup } = doorsFor();
  const [entry] = summaryFor().filter((item) => item.section === 'dol');
  assert.equal(dol.door.kind, SECTION_DOOR.PRACTICE);
  assert.equal(dol.door.direct, false);
  assert.equal(dol.door.title, 'Unlock Exit ticket Recovery');
  // The numbers are the summary's own.
  assert.equal(dol.door.progress.correct, entry.masteryCorrect);
  assert.equal(dol.door.progress.required, entry.masteryRequired);
  assert.equal(dol.door.progress.window, entry.masteryWindow);
  assert.equal(entry.masteryCorrect, 1, 'Practice Q1, right on their own, is in the meter');
  assert.equal(dol.door.short, 'Recovery · 1 of 7');
  assert.equal(dol.door.chip, 'Exit ticket Recovery · 1 of 7 right');
  assert.equal(dol.door.optionLabel, 'Unlock Exit ticket Recovery (1 of 7 right)');
  assert.equal(dol.door.tabHint, 'Press to see what unlocks a second try.');
  const [why, bar, counts] = dol.door.lines;
  assert.equal(why, `${entry.originalClosedLabel} You can earn a second try with new questions.`);
  assert.equal(bar, 'Get 7 of your last 8 practice questions right on your own to unlock it. So far you have 1 right of your last 1. That is at least 7 more practice questions to answer.');
  assert.equal(dol.door.summary, bar, 'a small place shows the bar and the standing');
  assert.equal(counts, dol.hint, 'which practice counts, as Home says it');
  assert.match(counts, /^Practice Q1, Q3 and Q4 in this assignment count when you answer them without a hint or help/);
  assert.equal(dol.door.until, `Open until ${entry.endsAtLabel}`);
  assert.ok(entry.endsAtLabel, 'the end date is known');
  assert.equal(dol.door.actionLabel, 'Practice for Exit ticket Recovery');
  // The Warm-Up's own skill (intercepts) is not in this assignment's Practice.
  assert.equal(warmup.door.title, 'Unlock Warm-Up Recovery');
  assert.match(warmup.door.lines[1], /You have not answered any yet\. That is at least 8 more practice questions to answer\.$/);
  assert.match(warmup.door.lines[2], /practise other skills, so they do not count/);
  assert.deepEqual(warmup.door.practiceQuestions, []);
});

test('one more question reads as one question', () => {
  const door = describeSectionRecoveryDoor({ label: 'Warm-Up Recovery', sectionName: 'Warm-Up', masteryCorrect: 6, masteryRequired: 7, masteryWindow: 8, practiceRemaining: 1 });
  assert.match(door.lines[1], /So far you have 6 right of your last 7\. That is at least 1 more practice question to answer\.$/);
  assert.equal(door.lines[0], 'Your Warm-Up has closed. You can earn a second try with new questions.', 'no closing date known: still says it closed');
  assert.equal(door.until, null);
  assert.equal(door.lines.length, 2, 'no empty line when nothing says which practice counts');
});

test('enough right answers but a skill missing says so, and counts nothing down', () => {
  const door = describeSectionRecoveryDoor({ label: 'Exit ticket Recovery', sectionName: 'exit ticket', masteryCorrect: 7, masteryRequired: 7, masteryWindow: 8, practiceRemaining: 0 });
  assert.equal(door.kind, SECTION_DOOR.PRACTICE);
  assert.equal(door.short, 'Recovery · more practice');
  assert.equal(door.chip, 'Exit ticket Recovery · more practice');
  assert.match(door.lines[1], /You have enough right answers, but not on every skill from your exit ticket yet\./);
  assert.doesNotMatch(door.lines[1], /at least/);
});

/* ---------------------------------------------------------------------------
 * It leads to the practice that counts.
 * ------------------------------------------------------------------------- */

test('a locked door lists this assignment\'s counting Practice questions still to answer, as the student numbers them', () => {
  // Practice Q1 is finished; Q3 and Q4 (zeros, two-step) are still to answer;
  // Q2 (slope) practises a skill the exit ticket did not assess.
  assert.deepEqual(doorsFor().dol.door.practiceQuestions, [{ storageIndex: 4, number: 3 }, { storageIndex: 5, number: 4 }]);
  // A question answered with a miss is finished: answering it again is not new evidence.
  const afterMiss = doorsFor({ tracker: { ...TRACKER, 4: own('expired') } }).dol.door.practiceQuestions;
  assert.deepEqual(afterMiss, [{ storageIndex: 5, number: 4 }]);
  // All answered: nothing in the assignment left to lead to.
  assert.deepEqual(doorsFor({ tracker: { ...TRACKER, 4: own(), 5: own() } }).dol.door.practiceQuestions, []);
  assert.equal(practiceQuestionLabel({ storageIndex: 5, number: 4 }), 'Go to Practice Q4');
  assert.equal(practiceQuestionLabel({ storageIndex: 5, number: null }), 'Go to Practice');
});

test('a door that starts or continues names the button the result page names, and offers no practice', () => {
  const started = doorsFor({ records: { dol: { section: 'dol', status: 'inProgress', opportunitiesUsed: 1 } } }).dol;
  assert.equal(started.door.kind, SECTION_DOOR.CONTINUE);
  assert.equal(started.door.actionLabel, started.actionLabel);
  assert.equal(started.door.actionLabel, 'Continue Exit ticket Recovery');
  assert.equal(started.door.optionLabel, 'Continue Exit ticket Recovery');
  assert.equal(started.door.short, 'Recovery started');
  assert.equal(started.door.chip, 'Exit ticket Recovery started');
  assert.equal(started.door.tabHint, 'Press to continue your second try.');
  assert.deepEqual(started.door.practiceQuestions, []);
  assert.equal(started.door.progress, null);
  assert.deepEqual(started.door.lines, [started.door.summary]);

  const ready = doorsFor({ records: { dol: { section: 'dol', status: 'unlocked' } } }).dol;
  assert.equal(ready.door.kind, SECTION_DOOR.START);
  assert.equal(ready.door.actionLabel, ready.actionLabel);
  assert.equal(ready.door.actionLabel, 'Start Exit ticket Recovery');
  assert.equal(ready.door.short, 'Recovery ready');
  assert.equal(ready.door.chip, 'Exit ticket Recovery ready');
  assert.equal(ready.door.title, 'Exit ticket Recovery is unlocked');
  assert.equal(ready.door.tabHint, 'Press to start your second try.');
  assert.match(ready.door.lines[0], /can only raise your score/);
  assert.deepEqual(ready.door.lines, [ready.door.summary]);
  assert.doesNotMatch(JSON.stringify(ready.door), /\d+%/, 'never a cap the browser cannot know (an excused make-up is uncapped)');
  assert.deepEqual(ready.door.practiceQuestions, []);
});

test('a teacher\'s replacement question is what a started door says', () => {
  const door = describeSectionRecoveryDoor({ label: 'Warm-Up Recovery', sectionName: 'Warm-Up', canContinue: true, note: 'Your teacher added a new question to your Recovery.' });
  assert.deepEqual(door.lines, ['Your teacher added a new question to your Recovery.']);
});

test('no internal vocabulary reaches a student', () => {
  const copy = JSON.stringify([
    doorsFor(),
    doorsFor({ records: { dol: { section: 'dol', status: 'unlocked' } } }),
    doorsFor({ records: { dol: { section: 'dol', status: 'inProgress', opportunitiesUsed: 1 } } }),
  ].flatMap((doors) => Object.values(doors).map(({ door }) => ({ ...door, kind: '', practiceQuestions: [] }))));
  ['seed', 'family', 'variant', 'allocation', 'token', 'fingerprint', 'pin', 'mastery', 'eligib'].forEach((word) => {
    assert.doesNotMatch(copy, new RegExp(`\\b${word}`, 'i'), `student copy must not say "${word}"`);
  });
});
