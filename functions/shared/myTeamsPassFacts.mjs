// "WITH YOUR PASSES": WHICH PASSES CAN REALLY BE USED, AND WHERE (owner
// 2026-12-05).
//
// "Only the points possible if the practice passes are used on high priority
// assignments and the student handles business." The second number on the
// TEAMS card counts:
//   - the Late Passes the student holds that the rules let them really use
//     before they end (latePass.mjs latePassUsesPossible: one window at a
//     time, the weekly limit, the passes' end);
//   - the Practice Passes they hold, and the ones they could buy right now
//     with their Class Points (balance / PRACTICE_PASS_COST), all within the
//     class's limit per marking period.
// Each pass on a lesson only where that pass's OWN rules say yes:
//   - a Late Pass: latePassStore.mjs decideLatePassUse, the function
//     checkLatePassUse and useLatePass run (its own reopened sections only).
//     It is asked with no uses, because WHEN a pass can be used is counted
//     above; every rule about the lesson itself (a test, a make-up, under
//     review, a teacher's grade, an earlier marking period, solutions opened,
//     still open, already used) still refuses.
//   - a Practice Pass: classPointRewards.mjs evaluatePracticePassEligibility,
//     with the facts rewardActionStore.mjs redeemPracticePass hands it, and
//     only where the pass really puts 100 in TEAMS (practicePassTeamsEffect,
//     and no open integrity review: the 100 waits for it).
// Then myTeamsGrades.mjs's plan places the passes (myTeamsMoves.mjs
// planTeamsPassUses).
//
// THE CONVERSION OF UNUSED LATE PASSES TO CLASS POINTS IS NEVER COUNTED
// (owner 2026-12-05): it is not announced, and may not be paid.
//
// ONE DECISION FOR THE STUDENT AND THE TEACHER. The student's card
// (functions/lib/latePassSteps.js) and the class Outlook
// (functions/lib/classTeamsOutlook.js) read the same documents in different
// ways (one student's own, or the class's at once) and both decide here, so
// the two cannot disagree.
//
// No Firestore. `gradeEffect` is the server's own MathMaster grade with and
// without Practice (functionsCommon.js serverAssignmentTrackerGrade), passed
// in: it reads nothing.

import { latePassUsesPossible, LATE_PASS_REWARD_CODE } from './latePass.mjs';
import { latePassChoicesFor } from './latePassChoices.mjs';
import { decideLatePassUse, latePassUsesAsFacts, latePassWindowOpen } from './latePassStore.mjs';
import { pickGrantToSpend } from './rewardGrants.mjs';
import {
  PRACTICE_PASS_COST,
  PRACTICE_PASS_PAYMENT,
  PRACTICE_PASS_REWARD_CODE,
  assignmentCreditLifecycle,
  evaluatePracticePassEligibility,
  isActivePracticePassRedemption,
  practicePassesUsedThisPeriod,
} from './classPointRewards.mjs';
import { practicePassLimit, practicePassTeamsEffect } from './teamsPracticePass.mjs';
import { assignmentInCurrentMarkingPeriod, currentMarkingPeriodId } from './currentMarkingPeriod.mjs';
import { hasConfirmedIntegrityVerdict, hasTeacherQuestionGrade, hasTeacherSetAssignmentGrade } from './integrityOverridePrivacy.mjs';
import { normalizeQuestionRecord } from './attemptPolicy.mjs';
import { authorizeClassPointsActor } from './classPoints.mjs';

const HOUR_MS = 3_600_000;

const text = (value) => String(value ?? '').trim();
const toMs = (value) => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value?.toDate === 'function') return value.toDate().getTime();
  const parsed = typeof value === 'number' ? value : Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
};

/** Lessons checked against the passes' rules per student: the biggest few. The card and the Outlook check the same ones. */
export const PASS_LESSONS_CHECKED = 4;

/** The lessons to read facts for: the pass plan's biggest few, then any the Late Pass step ranks (deduplicated). */
export const passLessonsToCheck = ({ passPlan = null, stepLessons = [] } = {}) => [...new Set([
  ...(passPlan?.lessons || []).slice(0, PASS_LESSONS_CHECKED).map((lesson) => text(lesson.assignmentId)),
  ...(stepLessons || []).map((lesson) => text(lesson.assignmentId)),
].filter(Boolean))];

/**
 * How many of each pass can really be used.
 *   grants       the student's available grants in the class (both codes)
 *   uses         latePassUses documents of the student in the class
 *   redemptions  classPointRewardRedemptions documents of the student in the class
 *   account      classPointAccounts/{student_class} data, or null
 */
export const passesCanUse = ({ grants = [], uses = [], redemptions = [], account = null, policy = null, periods = null, classState = null, nowMs } = {}) => {
  const list = Array.isArray(grants) ? grants : [];
  const late = list.filter((grant) => pickGrantToSpend([grant], LATE_PASS_REWARD_CODE, nowMs));
  const latePasses = latePassUsesPossible({
    expiries: late.map((grant) => toMs(grant.expiresAt)),
    uses: latePassUsesAsFacts(uses),
    policy,
    nowMs,
    windowMs: latePassChoicesFor(policy).hours * HOUR_MS,
  });
  const practiceHeld = list.filter((grant) => pickGrantToSpend([grant], PRACTICE_PASS_REWARD_CODE, nowMs)).length;
  const balance = Number(account?.balance);
  const buyable = Number.isInteger(balance) && balance > 0 ? Math.floor(balance / PRACTICE_PASS_COST) : 0;
  const limit = practicePassLimit(classState);
  const used = practicePassesUsedThisPeriod({ redemptions, currentPeriodId: currentMarkingPeriodId(periods), nowMs });
  const room = limit > 0 ? Math.max(0, limit - used) : Number.POSITIVE_INFINITY;
  return {
    latePasses,
    lateHeld: late.length,
    practicePasses: Math.min(practiceHeld + buyable, room),
    practiceHeld,
    buyable,
  };
};

/**
 * May a Practice Pass put 100 on this lesson's Practice in TEAMS? The facts
 * redeemPracticePass hands evaluatePracticePassEligibility, from the same
 * documents. `usedThisPeriod` and the balance are counted once for all the
 * lessons (passesCanUse), so they are not asked here.
 */
export const practicePassWouldCount = async ({
  assignment, classId, studentId, gradeData = {}, classState = null, periods = null, facts = {}, override = null,
  redemption = null, latePassUse = null, integrityReview = false, gradeEffect = null, nowMs,
} = {}) => {
  const assignmentKey = text(assignment?.id);
  if (!practicePassTeamsEffect({ classId, classState, assignmentId: assignmentKey }).counts) return false;
  if (isActivePracticePassRedemption(redemption)) return false;
  // A Late Pass is open here: the Practice is open work, already in "best".
  if (latePassWindowOpen(latePassUse, nowMs)) return false;
  // The 100 waits for the teacher's open review (teamsPracticePass.mjs).
  if (integrityReview) return false;
  const indices = Array.isArray(facts.practiceIndices) ? facts.practiceIndices : (facts.indicesByRole?.practice || []);
  const tracker = gradeData?.gradesByAssignment?.[assignmentKey] || {};
  const hasCreditBearingAttempt = indices.some((index) => Number(normalizeQuestionRecord(tracker?.[String(index)] ?? tracker?.[index]).totalAttempts) > 0);
  let wouldLowerGrade = false;
  if (hasCreditBearingAttempt && assignmentCreditLifecycle(assignment, nowMs, studentId, { privateOverride: override }).isPracticeOnly) {
    // Unknown is "would lower": the plan never counts a pass the use might refuse.
    if (typeof gradeEffect !== 'function') return false;
    const effect = await gradeEffect({ assignment, gradeData, practiceIndices: indices });
    // Exactly the use's own reading (rewardActionStore.mjs).
    wouldLowerGrade = Number.isFinite(effect?.before) && Number.isFinite(effect?.after) && effect.after < effect.before;
  }
  return evaluatePracticePassEligibility({
    assignment,
    assignedToClass: Boolean(facts.assignedToClass),
    isTestCycleAssignment: Boolean(facts.isTestCycleAssignment),
    practiceIndices: indices,
    hasCreditBearingAttempt,
    alreadyRedeemed: false,
    nowValue: nowMs,
    studentId,
    privateOverride: override,
    paymentMethod: PRACTICE_PASS_PAYMENT.PASS,
    inCurrentMarkingPeriod: assignmentInCurrentMarkingPeriod(assignment, periods),
    usedThisPeriod: 0,
    periodLimit: 0,
    teacherDecidedGrade: hasConfirmedIntegrityVerdict(gradeData, assignmentKey, 'practice') || hasTeacherSetAssignmentGrade(gradeData, assignmentKey)
      || hasTeacherQuestionGrade(gradeData, assignmentKey, indices),
    wouldLowerGrade,
  }).eligible === true;
};

/**
 * The student's "With your passes", or null when there is nothing to add.
 *
 *   passPlan    finish(...).passes (myTeamsGrades.mjs)
 *   perLesson   Map<assignmentId, { assignment, override, practicePass, opened }>
 *               (the assignment document with its id, the student's override,
 *               the Practice Pass redemption, Review My Work's solutions opened)
 *   classFacts  { policy, periods, classRecord, reviews: [{ studentId, assignmentId }] }
 *   assess      functions/lib/latePassFacts.js createLatePassAssessor
 *
 * Answers `{ best, gain, uses, goals, latePasses, practicePasses, practiceHeld, buyable, practiceToBuy }`.
 */
export const decideTeamsPasses = async ({
  passPlan = null, studentId, classId, gradeData = {}, classState = null, classFacts = {}, grants = [], uses = [], redemptions = [], account = null,
  perLesson = new Map(), assess, gradeEffect = null, nowMs,
} = {}) => {
  if (!passPlan || !passPlan.lessons?.length || typeof assess !== 'function') return null;
  const sid = text(studentId);
  const cid = text(classId);
  // A class whose roster is out of sync takes no pass of either kind: the
  // check spendLatePass and redeemPracticePass both make (an archived class,
  // a student record in another class or under another teacher).
  const classRecord = classFacts.classRecord;
  if (!classRecord || !text(classRecord.teacherOfRecord)) return null;
  const roster = authorizeClassPointsActor({
    isRootAdmin: false, teacherEmail: classRecord.teacherOfRecord, classRecord, studentRecord: gradeData && Object.keys(gradeData).length ? gradeData : null, requestedClassId: cid,
  });
  if (!roster.authorized) return null;
  const counts = passesCanUse({ grants, uses, redemptions, account, policy: classFacts.policy, periods: classFacts.periods, classState, nowMs });
  if (!counts.latePasses && !counts.practicePasses) return null;
  const allowed = new Map();
  const reviews = Array.isArray(classFacts.reviews) ? classFacts.reviews : [];
  for (const lesson of passPlan.lessons.slice(0, PASS_LESSONS_CHECKED)) {
    const read = perLesson.get(lesson.assignmentId);
    if (!read?.assignment) continue;
    const { assignment } = read;
    const facts = assess({ assignment, classId: cid }) || {};
    const existingUse = (uses || []).find((use) => text(use?.assignmentId) === lesson.assignmentId && text(use?.classId || cid) === cid) || null;
    const integrityReview = reviews.some((review) => review.studentId === sid && review.assignmentId === lesson.assignmentId);
    let late = null;
    if (counts.latePasses > 0) {
      const { answer: verdict } = decideLatePassUse({
        assignment,
        gradeData,
        studentId: sid,
        facts,
        existingOverride: read.override || null,
        existingUse,
        practicePassRedemption: read.practicePass || null,
        policy: classFacts.policy,
        syncState: classState,
        periods: classFacts.periods,
        solutionsViewed: read.opened === true,
        integrityReview,
        grants,
        // WHEN a pass can be used is counted by passesCanUse; this asks only
        // about the lesson.
        uses: [],
        nowMs,
      });
      if (verdict.allowed) late = verdict.reopens.filter((role) => lesson.sections.includes(role));
    }
    const practice = counts.practicePasses > 0 && lesson.sections.includes('practice')
      ? await practicePassWouldCount({
        assignment, classId: cid, studentId: sid, gradeData, classState, periods: classFacts.periods, facts, override: read.override || null,
        redemption: read.practicePass || null, latePassUse: existingUse, integrityReview, gradeEffect, nowMs,
      })
      : false;
    if ((late && late.length) || practice) allowed.set(lesson.assignmentId, { label: text(assignment.title), late: late && late.length ? late : null, practice });
  }
  if (!allowed.size) return null;
  const result = passPlan.plan({ allowed, latePasses: counts.latePasses, practicePasses: counts.practicePasses });
  const practiceUsed = result.uses.filter((use) => use.practicePass).length;
  return {
    ...result,
    latePasses: counts.latePasses,
    practicePasses: counts.practicePasses,
    practiceHeld: counts.practiceHeld,
    buyable: counts.buyable,
    // Practice Passes the plan needs beyond those held: to buy with Class Points.
    practiceToBuy: Math.max(0, practiceUsed - counts.practiceHeld),
  };
};
