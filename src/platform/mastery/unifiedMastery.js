// ONE MASTERY SOURCE.
//
// The mastery wheel and the weekly planner read the server's Path-evidence
// profile (studentMasteryProfiles) merged over an assignment-derived fallback.
// The Path map, Recommended for You, prerequisite locks and Challenge unlocks
// used to read the assignment-only fallback alone, with its own 0.9 cut-off —
// so the same skill could be "Mastered" on one screen and "Secure" on the next.
//
// Every screen — the wheel, the skill card, the weekly planner, and the Path
// engine (map, locks, Challenge, topic browser, Recommended) — reads the
// profiles built here, and reads each skill by ONE rule (product decision 8,
// coordinator decision on PR #467): the more favourable of the server's
// evidence profile and the student's assignment record — the higher number,
// and Mastered when either says so (main's Path engine called an assignment
// record Mastered at 0.9). The assignment record's side travels on the profile
// as `favourableRecord`, and the shared rule (functions/shared/masteryRule.mjs)
// honours it, so every status re-derived anywhere agrees. The server scores
// each question once (functions/shared/masteryScoring.mjs), so its own number
// no longer reads 50% for a question right on the second try. Pure apart from
// its inputs: the live app passes the server document, the Teacher Path
// Simulator passes none, and both go through the same code.

import { heldResultsWaitOn } from '../../../functions/shared/learningDesignSwitches.mjs';
import { gradesForSkills } from '../../../functions/shared/heldResults.mjs';
import { buildStudentMasteryProfile, collectStudentEvidence } from '../../masteryEngine.js';
import { toDisplayCode } from '../../utils/teksUtils.js';
import { adaptLegacyMasteryToPhase5, retentionSignal, rightByDokOfRows } from '../profile/legacyMasteryAdapter.js';
import { teksSkillId } from '../path/skillGraph.js';
import { MASTERED_NEEDS_HARDER_RIGHT, RECORD_RIGHT_BY_DOK } from '../../../functions/shared/learningDesignSwitches.mjs';
import {
  HARDER_RIGHT,
  MASTERY_STATUS,
  classifyMasteryStatus,
  masteryFactsFromProfile,
} from '../../../functions/shared/masteryRule.mjs';

// Weighted evidence at which the path engine treats mastery as trustworthy.
// Matches CONFIDENT_ATTEMPTS in the recommendation engine.
export const CONFIDENT_EVIDENCE = 6;

const clamp01 = (value) => Math.max(0, Math.min(1, Number(value) || 0));

// The cut-off main's Path engine applied to an assignment record
// (recommendationEngine.js MASTERED_THRESHOLD), on its 0–100 scale.
const LEGACY_MASTERED_SCORE = 90;

/**
 * The assignment record's side of the favourable rule, from one legacy TEKS
 * summary (masteryEngine.js): its score, its evidence weight, and Mastered at
 * 90 — otherwise the shared rule's band for its own score and item count.
 */
export const assignmentRecordFor = (summary) => {
  const items = Number(summary?.itemCount) || 0;
  if (!summary || items <= 0 || !Number.isFinite(Number(summary.score))) return null;
  const score = Number(summary.score);
  return {
    estimate: score,
    effectiveWeight: Number(summary.effectiveEvidence) || 0,
    status: score >= LEGACY_MASTERED_SCORE
      ? MASTERY_STATUS.MASTERED
      : classifyMasteryStatus({ estimate: score, eligibleEvents: items, effectiveWeight: items }),
    items,
  };
};

/**
 * Server fields win over the fallback; the status is re-derived from the rule,
 * with the assignment record's side (`record`) as the more favourable record.
 */
export const mergeMasteryProfile = (fallback = {}, server = {}, schedule = {}, record = null) => {
  const merged = {
    ...fallback,
    ...server,
    mastery: { ...fallback?.mastery, ...server?.mastery },
    dimensions: { ...fallback?.dimensions, ...server?.dimensions },
    recommendation: { ...fallback?.recommendation, ...server?.recommendation },
    signals: {
      ...fallback?.signals,
      ...server?.signals,
      retention: retentionSignal(schedule || {}),
    },
  };
  delete merged.favourableRecord;
  delete merged.mastery.serverEstimate;
  if (record) {
    merged.favourableRecord = record;
    // Kept, so every later re-derivation classifies the server on its own
    // number, never on the record's (masteryRule.mjs).
    merged.mastery.serverEstimate = merged.mastery.estimate ?? null;
  }
  const facts = masteryFactsFromProfile(merged);
  // The number shown is the more favourable one; the status is the higher of
  // each side's own.
  if (facts.estimate != null) merged.mastery.estimate = facts.estimate;
  merged.mastery.status = classifyMasteryStatus(facts);
  return merged;
};

/**
 * The student as their skills read them: a Quiz or Test answer that waits for
 * its teacher's release is not in their grade record yet (HELD_RESULTS_WAIT,
 * functions/shared/heldResults.mjs). Off, the student as given. The build
 * knows the switch and leaves this out; the server's weekly plan asks for it.
 */
export const studentForSkills = (student, assignments) => ((globalThis.__HELD_RESULTS_WAIT__ ?? heldResultsWaitOn()) && student?.gradesByAssignment
  ? { ...student, gradesByAssignment: gradesForSkills(student.gradesByAssignment, assignments) }
  : student);

/**
 * Display-code → profile, for one student. `serverProfiles` is the `profiles`
 * map of the student's studentMasteryProfiles document (or {} when there is
 * none, as for a simulated learner).
 */
export const buildUnifiedMasteryProfiles = ({
  student = {},
  assignments = [],
  serverProfiles = {},
  retentionSchedulesByTEKS = {},
  // false gives the profiles main served (the server rule alone, no
  // assignment record): what a student sees on deploy day, before the new
  // Hosting loads. Only the rescoring backfill's baseline asks for it.
  favourable = true,
} = {}) => {
  const safeAssignments = Array.isArray(assignments) ? assignments : [];
  const safeStudent = student && typeof student === 'object' ? studentForSkills(student, safeAssignments) : {};
  const legacyProfile = buildStudentMasteryProfile({ student: safeStudent, assignments: safeAssignments });
  const evidenceRows = collectStudentEvidence({ student: safeStudent, assignments: safeAssignments });
  const fallbackProfiles = adaptLegacyMasteryToPhase5({ legacyProfile, evidenceRows, retentionSchedulesByTEKS });
  // The adapter keeps the legacy shape; the rule also needs the evidence weight
  // and the COUNT of independent successes, which the legacy summary has.
  Object.entries(legacyProfile?.teks || {}).forEach(([rawCode, summary]) => {
    const code = toDisplayCode(rawCode);
    const profile = fallbackProfiles[code];
    if (!profile) return;
    const independentSuccesses = evidenceRows.filter((row) => (
      toDisplayCode(row.teks) === code && row.eventuallyCorrect && row.isMathematicallyIndependent
    )).length;
    profile.dimensions = {
      ...(profile.dimensions || {}),
      effectiveWeight: Number(summary?.effectiveEvidence) || 0,
      independentSuccesses,
      firstAttemptCorrectRate: summary?.firstAttemptCorrectRate ?? null,
    };
  });
  const server = serverProfiles && typeof serverProfiles === 'object' ? serverProfiles : {};
  const codes = new Set([...Object.keys(fallbackProfiles), ...Object.keys(server)].map(toDisplayCode).filter(Boolean));
  // A skill the server has no record of is judged on its assignment answers, by the same rule: a DOK-3 one right.
  if ((globalThis.__RECORD_RIGHT_BY_DOK__ ?? RECORD_RIGHT_BY_DOK) === true
    && (globalThis.__MASTERED_NEEDS_HARDER_RIGHT__ ?? MASTERED_NEEDS_HARDER_RIGHT) === true) {
    codes.forEach((code) => {
      if (!fallbackProfiles[code] || server[code] || server[`texas:${code}`]) return;
      const rightByDok = rightByDokOfRows(evidenceRows.filter((row) => toDisplayCode(row.teks) === code));
      fallbackProfiles[code].accumulator = { rightByDok, harderRight: HARDER_RIGHT.REQUIRED };
    });
  }
  const recordByCode = {};
  Object.entries(legacyProfile?.teks || {}).forEach(([rawCode, summary]) => {
    const record = assignmentRecordFor(summary);
    if (record) recordByCode[toDisplayCode(rawCode)] = record;
  });
  const result = {};
  codes.forEach((code) => {
    result[code] = mergeMasteryProfile(
      fallbackProfiles[code],
      server[code] || server[`texas:${code}`],
      retentionSchedulesByTEKS?.[code] || retentionSchedulesByTEKS?.[`texas:${code}`],
      favourable ? recordByCode[code] || null : null,
    );
  });
  return result;
};

/**
 * The path engine's per-skill record, from one unified profile. `mastered` is
 * the rule's verdict, so the engine never applies a threshold of its own.
 */
export const toPathSkillMastery = (profile) => {
  if (!profile || typeof profile !== 'object') return null;
  const facts = masteryFactsFromProfile(profile);
  if (facts.eligibleEvents <= 0 && facts.estimate == null) return null;
  const status = classifyMasteryStatus(facts);
  const firstAttempt = profile?.dimensions?.firstAttemptCorrectRate;
  return {
    mastery: facts.estimate == null ? 0 : clamp01(Number(facts.estimate) / 100),
    // The questions the shown number rests on.
    attempts: facts.shownEvents ?? facts.eligibleEvents,
    recentAccuracy: firstAttempt == null ? null : clamp01(Number(firstAttempt) / 100),
    evidenceStrength: clamp01(facts.effectiveWeight / CONFIDENT_EVIDENCE),
    mastered: status === MASTERY_STATUS.MASTERED,
    status,
  };
};

export const masteryBySkillFromProfiles = (profiles = {}) => {
  const map = {};
  Object.entries(profiles || {}).forEach(([code, profile]) => {
    const record = toPathSkillMastery(profile);
    // An entry with no evidence carries no information; the engine reads
    // absence as "unproven", which is different from a gap.
    if (!record || record.attempts <= 0) return;
    map[teksSkillId(toDisplayCode(code))] = record;
  });
  return map;
};
