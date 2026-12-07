/*
 * A UNIT TEST'S REVIEW, AS ONE PERCENT (owner 2026-12-07).
 *
 * The Review of a Test Cycle unlocks the Test: with `review.minimumMastery`
 * (the district's 80%) the student needs that weighted mastery, read from the
 * server-derived exact credit of each Review question (`bestRawPartialCredit`,
 * written by submissionIngestion.mjs and responseCheckpointFinalizer.mjs for
 * activityRole 'review'). This is that number, in one place:
 *
 *   the gate              functions/lib/testCycle.js reviewProgress (the
 *                         server's) and src/platform/student/testCycleDiscovery.js
 *                         reviewProgressFromTracker (the student's card); a
 *                         test holds both to this number
 *                         (tests/platform/teamsTestCycleReview.test.mjs)
 *   the TEAMS Review      src/platform/grading/canonicalGradeProjection.js
 *                         canonicalTestCycleReviewGrade
 *
 * Each question counts by its weight (1 unless it has a positive
 * `questionWeight`). A mastery-gated Review reads only the exact credit; a
 * rounded display score never stands in for it, so a question with none
 * counts 0, exactly as the gate counts it. A Review with no mastery bar has
 * no exact credit to read (none is written), so it reads the gradebook's
 * credit for each stored record (`getQuestionCredit`), the credit the
 * teacher's Review summary shows (functions/lib/testCycle.js reviewSummary).
 *
 * `indices` are the Review questions counted: every one, or only the
 * student's own required ones (a reduced-item accommodation leaves some out
 * of the denominator; it never adds a zero).
 *
 * Pure: no Firestore, no clock.
 */

import { getQuestionCredit, normalizeQuestionRecord } from './attemptPolicy.mjs';

const clean = (value) => String(value ?? '').trim();

/** Every Review question's index in the runtime list (teacher-excluded ones left out), as the gate reads them. */
export const testCycleReviewIndices = (questions = []) => (Array.isArray(questions) ? questions : []).reduce((found, question, index) => {
  if (question?.teacherExcluded !== true && clean(question?.activityRole).toLowerCase() === 'review') found.push(index);
  return found;
}, []);

/** A Review question's weight, as the gate weighs it. */
export const testCycleReviewWeight = (question) => (Number(question?.questionWeight) > 0 ? Number(question.questionWeight) : 1);

/**
 * The exact Review percent (not rounded), or null when nothing is counted.
 * `masteryGated`: the policy has `review.minimumMastery`.
 */
export const testCycleReviewPercent = ({ questions = [], tracker = null, indices = null, masteryGated = false } = {}) => {
  const list = Array.isArray(questions) ? questions : [];
  const counted = Array.isArray(indices) ? indices : testCycleReviewIndices(list);
  let possible = 0;
  let earned = 0;
  counted.forEach((index) => {
    const weight = testCycleReviewWeight(list[index]);
    possible += weight;
    const record = tracker?.[index];
    const credit = masteryGated
      ? Math.max(0, Math.min(100, Number(record?.bestRawPartialCredit) || 0)) / 100
      : Math.max(0, Math.min(1, Number(getQuestionCredit(normalizeQuestionRecord(record))) || 0));
    earned += weight * credit;
  });
  return possible > 0 ? (earned / possible) * 100 : null;
};
