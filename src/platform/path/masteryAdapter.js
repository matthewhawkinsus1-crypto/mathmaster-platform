// Bridge: the mastery engine's TEKS profile -> the path engine's masteryBySkill.
//
// These are two different shapes for good reasons. The mastery engine reports
// in instructional language on a 0-100 scale (score, performance level,
// confidence label) because that is what gradebooks and STAAR-style reporting
// need. The path engine reasons in 0-1 fractions with an explicit evidence
// strength because that is what threshold comparisons need.
//
// Converting in one named place means neither has to know about the other, and
// there is exactly one line to change when a scale moves. Everything here is
// pure, so the simulated learner and a real student go through the same
// conversion — the simulator only differs in which document it reads.

import { teksSkillId } from './skillGraph.js';
import { buildStudentMasteryProfile } from '../../masteryEngine.js';
import { buildUnifiedMasteryProfiles, masteryBySkillFromProfiles } from '../mastery/unifiedMastery.js';
import { MASTERED_NEEDS_HARDER_RIGHT, RECORD_RIGHT_BY_DOK } from '../../../functions/shared/learningDesignSwitches.mjs';
import { MASTERY_STATUS, classifyMasteryStatus } from '../../../functions/shared/masteryRule.mjs';
import { studentForSkills } from '../mastery/unifiedMastery.js';

// Weighted evidence at which the path engine treats mastery as trustworthy.
// Matches CONFIDENT_ATTEMPTS in the recommendation engine.
export const CONFIDENT_EVIDENCE = 6;

const clamp01 = (value) => Math.max(0, Math.min(1, Number(value) || 0));
const fromPercent = (value) => (value == null ? null : clamp01(Number(value) / 100));

/**
 * Convert one TEKS summary into the path engine's per-skill mastery record.
 */
export const toSkillMastery = (summary) => {
  if (!summary || typeof summary !== 'object') return null;
  return {
    mastery: fromPercent(summary.score) ?? 0,
    attempts: Math.max(0, Number(summary.itemCount) || 0),
    // First-attempt rate is the honest "can they do this unaided" signal;
    // eventual-correct includes retries and would overstate independence.
    recentAccuracy: fromPercent(summary.firstAttemptCorrectRate),
    // Weighted rather than raw: four DOK-1 items are not the same evidence as
    // four DOK-3 items, and effectiveEvidence already carries that weighting.
    evidenceStrength: clamp01((Number(summary.effectiveEvidence) || 0) / CONFIDENT_EVIDENCE),
    performanceKey: summary.performance?.key || 'insufficient',
    performanceLabel: summary.performance?.label || 'Insufficient Evidence',
  };
};

/**
 * The whole map, keyed by skillId. Skills with no evidence are deliberately
 * absent rather than present with mastery 0 — the path engine distinguishes
 * "unproven" from "deficient", and a zero would read as a severe gap.
 */
export const buildMasteryBySkill = (profile) => {
  const teks = profile?.teks && typeof profile.teks === 'object' ? profile.teks : {};
  const map = {};
  Object.entries(teks).forEach(([code, summary]) => {
    const record = toSkillMastery(summary);
    if (!record) return;
    // An entry with no items at all carries no information.
    if (record.attempts <= 0) return;
    map[teksSkillId(code)] = record;
  });
  return map;
};

// The cut-off the Path engine applied to a record with no verdict (main's
// assignment record): recommendationEngine.js MASTERED_THRESHOLD.
const LEGACY_MASTERED = 0.9;
const better = (a, b) => (a == null ? b : (b == null ? a : Math.max(a, b)));

/**
 * NO STUDENT LOSES WHAT MAIN GAVE THEM (product decision 8).
 *
 * Every screen reads a skill as the MORE FAVOURABLE of the server's evidence
 * profile and the assignment record: the higher number, and Mastered when
 * either says so. The unified profiles (unifiedMastery.js) already apply the
 * rule, so the wheel, its card and the weekly planner read it; this applies
 * the same rule for the Path engine — map, locks, readiness, Challenge, topic
 * browser, Recommended — so the four agree by using one rule, never by
 * dropping the assignment record (coordinator decision on PR #467). The
 * server now scores each question once (functions/shared/masteryScoring.mjs),
 * so its own record no longer reads 50% for a question right on the second
 * try.
 *
 * A skill only Path evidence knows was unproven to main's engine, which never
 * locks on unproven. So such a record adds its Mastered verdict but never a
 * lock and never a lower readiness (`gate: false`).
 *
 * WITH MASTERED_NEEDS_HARDER_RIGHT ON the assignment record alone is Secure at
 * most (masteryRule.mjs): the number below still wins, the Mastered verdict
 * comes from the evidence only, and the engine is told so rather than left to
 * its own 0.9 cut-off.
 *
 * EVIDENCE TOO THIN TO JUDGE NEVER CLOSES A DOOR (MP25). When neither record
 * can be judged by the one rule ("Not Enough Evidence": one assignment
 * question, and fewer than two Path questions or under 1.1 of weight) and the
 * skill is not Mastered, the record carries `lock: false`: as a prerequisite
 * it never locks a skill and never sends one to remediation. One assignment
 * question missed on a prerequisite used to lock every skill built on it.
 * It still counts in readiness and Challenge evidence exactly as main counted
 * it, so nothing main gave a student is lost (a single answer right on the
 * second try still lifts readiness); readiness only orders the open cards.
 * When either record has enough evidence to judge, it locks as before.
 *
 * WHEN ASSIGNMENT EVIDENCE MOVES THE PATH (MP25, traced 2026-10-25; tested in
 * tests/platform/pathAssignmentEvidence.test.mjs):
 *   1. Which work counts. An assignment marked `evidencePolicy.masteryEligible:
 *      false` counts for neither record (masteryEngine.js collectStudentEvidence;
 *      on the server, attemptEvidenceEvent.mjs stamps it and masteryScoring.mjs
 *      masteryEventFacts drops it). A question the teacher excluded, or never
 *      attempted, does not count. A `recommendationEligible: false` assignment
 *      still counts as evidence but never marks a skill as what the class is
 *      working on (collectAssignmentSkillIds, below).
 *   2. Which skill it moves. Only a question's PRIMARY TEKS alignments (and,
 *      on the server, the question's declared mastery evidence keys).
 *   3. How much. Weighted by activity role, DOK, the standard's classification
 *      and recency; a modified question carries no grade-level weight, and a
 *      supported success is credited at 0.75.
 *   4. What it can do to the Path. The more favourable number (above). Mastered
 *      at 0.9 on the record, from any number of questions (decided). A lock or
 *      remediation only from evidence the one rule can judge (`lock: false`
 *      above). Readiness, which orders open cards (Recommended or Available),
 *      reads every record, so one answer can reorder cards but never close
 *      one. A Challenge card only when its prerequisites' evidence strength
 *      reaches EXTENSION_PREREQUISITE_EVIDENCE (recommendationEngine.js),
 *      about three weighted questions.
 */
// The record's own status, by the one rule, on its own number and questions.
const recordStatus = (old) => classifyMasteryStatus({
  estimate: Number(old.mastery) * 100,
  eligibleEvents: Number(old.attempts) || 0,
  effectiveWeight: Number(old.attempts) || 0,
});
export const favourableMasteryBySkill = ({ legacy = {}, unified = {} } = {}) => {
  const secureAtMost = (globalThis.__RECORD_RIGHT_BY_DOK__ ?? RECORD_RIGHT_BY_DOK) === true
    && (globalThis.__MASTERED_NEEDS_HARDER_RIGHT__ ?? MASTERED_NEEDS_HARDER_RIGHT) === true;
  const result = {};
  new Set([...Object.keys(legacy || {}), ...Object.keys(unified || {})]).forEach((skillId) => {
    const old = legacy?.[skillId] || null;
    const now = unified?.[skillId] || null;
    if (!now) {
      const thin = old && Number(old.mastery) < LEGACY_MASTERED && recordStatus(old) === MASTERY_STATUS.NOT_ENOUGH_EVIDENCE;
      result[skillId] = thin ? { ...old, lock: false } : old;
      if (secureAtMost && Number(old?.mastery) >= LEGACY_MASTERED) result[skillId] = { ...old, mastered: false, status: MASTERY_STATUS.SECURE };
      return;
    }
    if (!old) { result[skillId] = now.mastered ? now : { ...now, gate: false }; return; }
    const mastered = now.mastered === true || (!secureAtMost && Number(old.mastery) >= LEGACY_MASTERED);
    const oldLeads = Number(old.mastery) > Number(now.mastery);
    // Too thin to judge on both records: the unified status ranks each side
    // and is "Not Enough Evidence" only when neither can be judged.
    const thin = !mastered && now.status === MASTERY_STATUS.NOT_ENOUGH_EVIDENCE;
    result[skillId] = {
      ...now,
      mastery: Math.max(Number(old.mastery) || 0, Number(now.mastery) || 0),
      // The questions the shown number rests on.
      attempts: oldLeads ? old.attempts : now.attempts,
      recentAccuracy: better(old.recentAccuracy, now.recentAccuracy),
      evidenceStrength: better(old.evidenceStrength, now.evidenceStrength),
      mastered,
      // The shared rule's band for the number shown; only the verdict above
      // may say Mastered.
      status: mastered ? MASTERY_STATUS.MASTERED : (oldLeads && !(secureAtMost && Number(old.mastery) >= LEGACY_MASTERED) ? recordStatus(old) : now.status),
      ...(thin ? { lock: false } : {}),
    };
  });
  return result;
};

/**
 * One call from a student (or simulated) document to path-engine input: the
 * more favourable of main's assignment record and the unified profile the
 * wheel reads (favourableMasteryBySkill). `serverProfiles` is the student's
 * studentMasteryProfiles map; a simulated learner has none and passes nothing.
 */
export const buildMasteryBySkillForStudent = ({ student, assignments = [], serverProfiles = {} }) => favourableMasteryBySkill({
  legacy: buildMasteryBySkill(buildStudentMasteryProfile({ student: studentForSkills(student, assignments), assignments })),
  unified: masteryBySkillFromProfiles(buildUnifiedMasteryProfiles({ student, assignments, serverProfiles })),
});

/**
 * Which skills a set of assignments actually targets, so the engine can weight
 * "this is what your class is working on right now".
 */
export const collectAssignmentSkillIds = (assignments = [], { normalizeStandards } = {}) => {
  const ids = new Set();
  (Array.isArray(assignments) ? assignments : []).forEach((assignment) => {
    if (assignment?.evidencePolicy?.recommendationEligible === false) return;
    (Array.isArray(assignment?.questions) ? assignment.questions : []).forEach((question) => {
      const codes = typeof normalizeStandards === 'function'
        ? normalizeStandards(question)
        : (question?.alignments || [])
          .filter((entry) => String(entry?.framework || 'teks') === 'teks' && String(entry?.role || 'primary') === 'primary')
          .map((entry) => entry.code);
      (codes || []).filter(Boolean).forEach((code) => ids.add(teksSkillId(code)));
    });
  });
  return [...ids];
};
