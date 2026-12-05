// The Late Pass rules (docs/plans/2026-12-04-late-pass.md; functions/shared/latePass.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LATE_PASS_INELIGIBLE as CODE,
  LATE_PASS_WINDOW_MS,
  evaluateLatePassEligibility,
  keepHigherGrade,
  latePassAssignmentAllowed,
  latePassExpiryInstant,
  latePassSections,
  latePassSectionsSentence,
  latePassTimeWords,
  latePassUsesThisWeek,
  latePassWeekKey,
  latePassWindow,
  normalizeLatePassPolicy,
  openLatePassUses,
} from '../../functions/shared/latePass.mjs';
import { REWARD_DEFINITIONS, REWARD_SOURCE, buildRewardGrant, pickGrantToSpend } from '../../functions/shared/rewardGrants.mjs';
import { rewardGuide } from '../../src/platform/rewards/teacherRewardsModel.js';

const HOUR = 60 * 60 * 1000;
// Wednesday 2026-12-09, 10:00 am in Chicago (16:00 UTC).
const NOW = Date.parse('2026-12-09T16:00:00Z');
const LESSON = [{ role: 'warmup' }, { role: 'classwork' }, { role: 'practice' }, { role: 'dol' }];

// A closed lesson that a pass can reopen; each test changes one fact.
const facts = (over = {}) => ({
  assignedToClass: true,
  policy: null,
  assignment: {},
  classDueAtMs: NOW - 48 * HOUR,
  finalCloseAtMs: NOW - 48 * HOUR,
  sections: LESSON,
  uses: [],
  passesHeld: 4,
  nowMs: NOW,
  ...over,
});

test('a closed lesson with Classwork and Practice can take a pass; the Warm-Up and exit ticket stay closed', () => {
  const answer = evaluateLatePassEligibility(facts());
  assert.equal(answer.eligible, true);
  assert.deepEqual(answer.reopens, ['classwork', 'practice']);
  assert.deepEqual(answer.staysClosed, ['warmup', 'dol']);
  assert.equal(latePassSectionsSentence(answer), 'Classwork and Practice open. The Warm-Up and exit ticket stay closed.');
});

test('each refusal has its own code and one plain sentence, and nothing is eligible', () => {
  const cases = [
    [{ assignedToClass: false }, CODE.NOT_ASSIGNED_TO_CLASS],
    [{ policy: { enabled: false } }, CODE.CLASS_DISABLED],
    [{ alreadyUsed: true }, CODE.ALREADY_USED],
    [{ isAssessment: true }, CODE.TEST],
    [{ isMakeup: true }, CODE.MAKEUP],
    [{ assignment: { rewardPolicy: { latePassEligible: false } } }, CODE.POLICY_DISABLED],
    [{ integrityZero: true }, CODE.INTEGRITY_ZERO],
    [{ integrityReview: true }, CODE.INTEGRITY_REVIEW],
    [{ teacherSetGrade: true }, CODE.TEACHER_SET_GRADE],
    [{ inCurrentMarkingPeriod: false }, CODE.EARLIER_MARKING_PERIOD],
    [{ classDueAtMs: null, finalCloseAtMs: null }, CODE.NO_DUE_DATE],
    [{ finalCloseAtMs: NOW + HOUR }, CODE.STILL_OPEN],
    [{ solutionsViewed: true }, CODE.SOLUTIONS_VIEWED],
    [{ sections: [{ role: 'warmup' }, { role: 'dol' }] }, CODE.NOTHING_REOPENS],
    [{ uses: [{ assignmentId: 'b', usedAtMs: NOW - HOUR, windowEndsAtMs: NOW + 23 * HOUR }] }, CODE.WINDOW_OPEN],
    [{ uses: [
      { assignmentId: 'b', usedAtMs: NOW - 30 * HOUR, windowEndsAtMs: NOW - 6 * HOUR },
      { assignmentId: 'c', usedAtMs: NOW - 26 * HOUR, windowEndsAtMs: NOW - 2 * HOUR },
    ], policy: { perWeek: 2 } }, CODE.WEEK_LIMIT],
    [{ passesHeld: 0 }, CODE.NO_PASS],
    // S2: an undone use whose window is still running is still open.
    [{ uses: [{ assignmentId: 'b', usedAtMs: NOW - HOUR, windowEndsAtMs: NOW + 23 * HOUR, status: 'reversed' }] }, CODE.WINDOW_OPEN],
    // S9: the pass ends with the marking period in under 2 hours.
    [{ passExpiresAtMs: NOW + 2 * HOUR - 1 }, CODE.WINDOW_TOO_SHORT],
  ];
  for (const [change, code] of cases) {
    const answer = evaluateLatePassEligibility(facts(change));
    assert.equal(answer.eligible, false, code);
    assert.equal(answer.code, code, JSON.stringify(change));
    assert.ok(answer.message && answer.message.length < 90 && !/\n/.test(answer.message), code);
  }
});

test('a test is refused even when the teacher switched passes on', () => {
  const answer = evaluateLatePassEligibility(facts({ isAssessment: true, assignment: { rewardPolicy: { latePassEligible: true } } }));
  assert.equal(answer.code, CODE.TEST);
});

test('a make-up is exempt by default, and the teacher\'s switch allows it', () => {
  assert.equal(latePassAssignmentAllowed({}, { isMakeup: true }), false);
  assert.equal(latePassAssignmentAllowed({ rewardPolicy: { latePassEligible: true } }, { isMakeup: true }), true);
  assert.equal(latePassAssignmentAllowed({}, { isMakeup: false }), true);
  assert.equal(latePassAssignmentAllowed({ rewardPolicy: { latePassEligible: false } }), false);
  // Anything but a boolean says nothing.
  assert.equal(latePassAssignmentAllowed({ rewardPolicy: { latePassEligible: 'no' } }), true);
  assert.equal(evaluateLatePassEligibility(facts({ isMakeup: true, assignment: { rewardPolicy: { latePassEligible: true } } })).eligible, true);
  // A make-up the teacher switched off reads as the teacher's choice.
  assert.equal(evaluateLatePassEligibility(facts({ isMakeup: true, assignment: { rewardPolicy: { latePassEligible: false } } })).code, CODE.POLICY_DISABLED);
});

test('work still open is refused, to the millisecond, including an extension or late window that is still running', () => {
  assert.equal(evaluateLatePassEligibility(facts({ finalCloseAtMs: NOW })).code, CODE.STILL_OPEN);
  assert.equal(evaluateLatePassEligibility(facts({ finalCloseAtMs: NOW - 1 })).eligible, true);
  // Due yesterday, but the student's own cutoff (an absence extension) is tomorrow.
  const extended = evaluateLatePassEligibility(facts({ classDueAtMs: NOW - 24 * HOUR, finalCloseAtMs: NOW + 24 * HOUR }));
  assert.equal(extended.code, CODE.STILL_OPEN);
  assert.match(extended.message, /^This is still open until Thu 10:00 am\. Save your pass\.$/);
});

test('S3: there is no "due before the student joined" rule: MathMaster keeps no reliable join date, so none is pretended', () => {
  assert.equal('BEFORE_JOINED' in CODE, false);
  // A join date passed anyway changes nothing.
  assert.equal(evaluateLatePassEligibility(facts({ joinedAtMs: NOW - 24 * HOUR })).eligible, true);
});

test('only Classwork and Practice reopen, and only when not closed by hand or already finished', () => {
  assert.deepEqual(latePassSections([{ role: 'Practice' }, { role: 'classwork', manuallyClosed: true }]).reopens, ['practice']);
  assert.deepEqual(latePassSections([{ role: 'practice', complete: true }, { role: 'classwork' }]).reopens, ['classwork']);
  assert.deepEqual(latePassSections([{ role: 'quiz' }, { role: 'warmup' }]).reopens, []);
  // A Practice excused by a Practice Pass counts as finished: with no Classwork, nothing reopens.
  assert.equal(evaluateLatePassEligibility(facts({ sections: [{ role: 'warmup' }, { role: 'practice', complete: true }] })).code, CODE.NOTHING_REOPENS);
});

test('the window is exactly 24 hours from the use and never shortens a later cutoff', () => {
  const used = NOW;
  assert.equal(LATE_PASS_WINDOW_MS, 24 * HOUR);
  assert.deepEqual(latePassWindow({ usedAtMs: used, currentFinalCloseAtMs: NOW - 48 * HOUR }), { usedAtMs: used, windowEndsAtMs: used + 24 * HOUR, cutShort: false, lateDueAtMs: used + 24 * HOUR });
  assert.equal(latePassWindow({ usedAtMs: used }).lateDueAtMs, used + 24 * HOUR);
  // A later cutoff already on file stays.
  assert.equal(latePassWindow({ usedAtMs: used, currentFinalCloseAtMs: used + 72 * HOUR }).lateDueAtMs, used + 72 * HOUR);
  assert.throws(() => latePassWindow({}), /moment it was used/);
});

test('a window used on Friday afternoon runs through Saturday afternoon: the weekend is not skipped', () => {
  const friday = Date.parse('2026-12-11T21:05:00Z'); // 3:05 pm Chicago
  const { windowEndsAtMs } = latePassWindow({ usedAtMs: friday });
  assert.equal(latePassTimeWords(windowEndsAtMs), 'Sat 3:05 pm');
});

test('one window open at a time; a use on the same assignment or an ended window does not block', () => {
  const uses = [
    { assignmentId: 'a', usedAtMs: NOW - HOUR, windowEndsAtMs: NOW + 23 * HOUR },
    { assignmentId: 'b', usedAtMs: NOW - 30 * HOUR, windowEndsAtMs: NOW - 6 * HOUR },
    { assignmentId: 'd', usedAtMs: NOW - 30 * HOUR, windowEndsAtMs: NOW - 6 * HOUR, status: 'reversed' },
  ];
  assert.deepEqual(openLatePassUses(uses, NOW).map((use) => use.assignmentId), ['a']);
  assert.deepEqual(openLatePassUses(uses, NOW, { exceptAssignmentId: 'a' }), []);
  // The window's last millisecond is still open; one after, it is not.
  assert.equal(openLatePassUses([{ windowEndsAtMs: NOW + 1 }], NOW).length, 1);
  assert.equal(openLatePassUses([{ windowEndsAtMs: NOW }], NOW).length, 0);
  // A teacher's class setting of 2 at once lets a second open.
  assert.equal(evaluateLatePassEligibility(facts({ uses: uses.slice(0, 1), policy: { openAtOnce: 2 } })).eligible, true);
});

test('S2: an undo in the middle of a window does not free a second window, until that window ends', () => {
  const undone = { assignmentId: 'c', usedAtMs: NOW - HOUR, windowEndsAtMs: NOW + 23 * HOUR, status: 'reversed' };
  assert.deepEqual(openLatePassUses([undone], NOW).map((use) => use.assignmentId), ['c']);
  assert.equal(evaluateLatePassEligibility(facts({ uses: [undone] })).code, CODE.WINDOW_OPEN);
  // ...and it counts in the week while it runs.
  assert.equal(latePassUsesThisWeek([undone], NOW), 1);
  const later = NOW + 23 * HOUR;
  assert.equal(openLatePassUses([undone], later).length, 0);
  assert.equal(latePassUsesThisWeek([undone], later), 0);
  assert.equal(evaluateLatePassEligibility(facts({ uses: [undone], nowMs: later })).eligible, true);
  // With a weekly limit of 1, the running undone window is the week's use.
  assert.equal(evaluateLatePassEligibility(facts({ uses: [undone], policy: { perWeek: 1, openAtOnce: 2 } })).code, CODE.WEEK_LIMIT);
});

test('S9: the window ends at the pass\'s expiry when that is sooner than 24 hours, and a use with under 2 hours left is refused', () => {
  const expiry = Date.parse('2026-12-19T05:59:59.999Z'); // Fri Dec 18, 11:59 pm Chicago
  const thursdayNoon = Date.parse('2026-12-17T18:00:00Z');
  const friday3pm = Date.parse('2026-12-18T21:00:00Z');
  assert.equal(latePassWindow({ usedAtMs: thursdayNoon, passExpiresAtMs: expiry }).windowEndsAtMs, thursdayNoon + 24 * HOUR);
  const cut = latePassWindow({ usedAtMs: friday3pm, passExpiresAtMs: expiry, currentFinalCloseAtMs: friday3pm - 48 * HOUR });
  assert.equal(cut.windowEndsAtMs, expiry);
  assert.equal(cut.cutShort, true);
  assert.equal(cut.lateDueAtMs, expiry);
  assert.equal(latePassTimeWords(cut.windowEndsAtMs), 'Fri 11:59 pm');
  // Exactly 2 hours left is allowed; less is refused, with the end in plain words.
  const at = (ms) => evaluateLatePassEligibility(facts({ nowMs: ms, classDueAtMs: ms - 48 * HOUR, finalCloseAtMs: ms - 48 * HOUR, passExpiresAtMs: expiry }));
  assert.equal(at(expiry - 2 * HOUR).eligible, true);
  const refused = at(expiry - 2 * HOUR + 1);
  assert.equal(refused.code, CODE.WINDOW_TOO_SHORT);
  assert.match(refused.message, /Fri 11:59 pm/);
  assert.equal(at(friday3pm).eligible, true);
});

test('the weekly limit counts uses started Monday to Sunday, school time; an undone use does not count once its window ended', () => {
  // Sunday 11:30 pm Chicago and Monday 12:30 am Chicago are different weeks.
  const sunday = Date.parse('2026-12-14T05:30:00Z');
  const monday = Date.parse('2026-12-14T06:30:00Z');
  assert.equal(latePassWeekKey(sunday), '2026-12-07');
  assert.equal(latePassWeekKey(monday), '2026-12-14');
  assert.equal(latePassWeekKey(NOW), '2026-12-07');
  const uses = [
    { usedAtMs: sunday },
    { usedAtMs: Date.parse('2026-12-08T16:00:00Z'), status: 'reversed' },
    { usedAtMs: Date.parse('2026-12-07T06:30:00Z') }, // Monday 12:30 am
    { usedAtMs: Date.parse('2026-12-07T05:30:00Z') }, // Sunday the 6th, the week before
  ];
  assert.equal(latePassUsesThisWeek(uses, NOW), 2);
  assert.equal(latePassUsesThisWeek(uses, monday), 0);
  // perWeek 0 is no weekly limit.
  const twoThisWeek = [{ usedAtMs: NOW - 30 * HOUR, windowEndsAtMs: NOW - 6 * HOUR }, { usedAtMs: NOW - 26 * HOUR, windowEndsAtMs: NOW - 2 * HOUR }];
  assert.equal(evaluateLatePassEligibility(facts({ uses: twoThisWeek, policy: { perWeek: 0 } })).eligible, true);
  // By default a student can use all 4 passes in one week (owner 2026-12-04), one open at a time.
  assert.equal(evaluateLatePassEligibility(facts({ uses: twoThisWeek })).eligible, true);
  const fourThisWeek = [0, 1, 2, 3].map((i) => ({ usedAtMs: NOW - (50 - i * 10) * HOUR, windowEndsAtMs: NOW - HOUR })); // Monday 8 am to Tuesday 2 pm, all closed
  assert.equal(evaluateLatePassEligibility(facts({ uses: fourThisWeek.slice(0, 3) })).eligible, true);
  assert.equal(evaluateLatePassEligibility(facts({ uses: fourThisWeek })).code, CODE.WEEK_LIMIT);
  assert.equal(evaluateLatePassEligibility(facts({ uses: twoThisWeek.slice(1) })).eligible, true);
});

test('the class policy: defaults, and anything invalid falls back', () => {
  // The weekly limit defaults to 4, the whole grant (owner 2026-12-04).
  assert.deepEqual(normalizeLatePassPolicy(null), { enabled: true, pricePoints: null, perWeek: 4, openAtOnce: 1 });
  assert.deepEqual(normalizeLatePassPolicy({ enabled: false, pricePoints: 300, perWeek: 1, openAtOnce: 2 }), { enabled: false, pricePoints: 300, perWeek: 1, openAtOnce: 2 });
  assert.deepEqual(normalizeLatePassPolicy({ pricePoints: 5, perWeek: -1, openAtOnce: 0 }), { enabled: true, pricePoints: null, perWeek: 4, openAtOnce: 1 });
  assert.equal(normalizeLatePassPolicy({ pricePoints: '300' }).pricePoints, null);
});

test('a grade only goes up', () => {
  assert.equal(keepHigherGrade(40, 85), 85);
  assert.equal(keepHigherGrade(85, 40), 85);
  assert.equal(keepHigherGrade(null, 60), 60);
  assert.equal(keepHigherGrade(60, null), 60);
  assert.equal(keepHigherGrade(null, undefined), null);
  assert.equal(keepHigherGrade(30, 140), 100);
  assert.equal(keepHigherGrade('', 0), 0);
});

test('the grant expires at 11:59:59 pm school time on the day given, and refuses a day that is not one', () => {
  assert.equal(latePassExpiryInstant('2027-03-12'), '2027-03-13T05:59:59.999Z');
  // Daylight saving begins 2027-03-14: the offset follows it.
  assert.equal(latePassExpiryInstant('2027-03-19'), '2027-03-20T04:59:59.999Z');
  assert.throws(() => latePassExpiryInstant('03/12/2027'), /YYYY-MM-DD/);
  assert.throws(() => latePassExpiryInstant('2027-02-30'), /not a real day/);
});

test('the Late Pass is a reward definition a grant can carry, released with the teacher\'s screens', () => {
  const definition = REWARD_DEFINITIONS.latePass;
  assert.equal(definition.rewardCode, 'latePass');
  assert.equal(definition.grantable, true);
  // Phase 4 (the teacher's screens) released it: the guide explains it and a teacher can give one.
  // (Before then it was teacherAwardable: false and left out of the guide.)
  assert.equal(definition.teacherAwardable, true);
  assert.notEqual(definition.released, false);
  assert.ok(rewardGuide().some((entry) => entry.rewardCode === 'latePass' && entry.teacherAwardable));
  // A reward still marked unreleased is left out of the guide.
  assert.ok(rewardGuide().every((entry) => REWARD_DEFINITIONS[entry.rewardCode].released !== false));
  assert.ok(rewardGuide().some((entry) => entry.rewardCode === 'practicePass'));
  assert.equal(REWARD_SOURCE.PROGRAM, 'program');
  const grant = buildRewardGrant({ grantId: 'lpg_x', rewardCode: 'latePass', studentId: 's1', classId: 'c1', source: { type: 'program', id: 'late-pass-2026-27-mp3' }, expiresAt: '2027-03-13T05:59:59.999Z' });
  assert.equal(grant.category, 'pass');
  assert.equal(grant.source.type, 'program');
});

test('a Practice Pass is never paid with a Late Pass, nor the reverse', () => {
  const late = { grantId: 'l', rewardCode: 'latePass', status: 'available', expiresAt: null };
  const practice = { grantId: 'p', rewardCode: 'practicePass', status: 'available', expiresAt: null };
  assert.equal(pickGrantToSpend([late], 'practicePass'), null);
  assert.equal(pickGrantToSpend([late, practice], 'practicePass').grantId, 'p');
  assert.equal(pickGrantToSpend([late, practice], 'latePass').grantId, 'l');
});
