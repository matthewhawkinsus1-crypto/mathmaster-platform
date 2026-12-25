// The pacing-aware adaptive path engine.
//
// This deliberately does NOT return a nextSkillId. It returns every skill the
// student could work on, classified and ranked, with reason codes — because
// several skills are frequently equally valid and collapsing that to one choice
// is what turns an adaptive system into a rigid sequence.
//
// Five dimensions are kept separate on purpose, and must stay separate:
//
//   prerequisite readiness  — can the student mathematically attempt this?
//   curriculum timing       — is now the right point in the year for it?
//   recommendation priority — of the allowed options, which helps most?
//   availability            — is the student permitted to choose it?
//   required work           — does a teacher or a deficit override choice?
//
// Collapsing them into `if (mastery > 0.8) next() else remediate()` is the one
// outcome this file exists to prevent.

import { getSkillGraph, describeSkill, resolveSkillAnywhere } from './skillGraph.js';
import { TIMING, classifySkillTiming, normalizeClassPacing, resolveCoursePolicy } from './curriculumPacing.js';
import { SEVERE_GAP_MASTERY, STRENGTH, STRENGTH_WEIGHT, canLock } from './prerequisiteStrength.js';
import { districtUnitForSkill } from './districtUnits.js';
import {
  MASTERY_RULE,
  MASTERY_STATUS,
  classifyMasteryStatus,
  masteryFactsFromProfile,
} from '../../../functions/shared/masteryRule.mjs';

export const STATUS = Object.freeze({
  REQUIRED: 'required',
  REMEDIATION: 'remediation',
  RECOMMENDED: 'recommended',
  PRIORITY: 'priority',
  AVAILABLE: 'available',
  EXTENSION: 'extension',
  FUTURE: 'future',
  LOCKED: 'locked',
  MASTERED: 'mastered',
});

export const REASON = Object.freeze({
  PREREQS_MASTERED: 'prerequisites_mastered',
  PREREQ_GAP: 'prerequisite_gap',
  PREREQ_SEVERE_GAP: 'prerequisite_severe_gap',
  ALIGNED_CURRENT: 'aligned_with_current_instruction',
  REVIEW_WINDOW: 'earlier_in_the_course',
  WITHIN_ACCELERATION: 'within_acceleration_horizon',
  BEYOND_ACCELERATION: 'beyond_acceleration_horizon',
  TEACHER_PRIORITY: 'teacher_priority',
  TEACHER_UNLOCK: 'teacher_unlocked',
  TEACHER_HIDDEN: 'teacher_hidden',
  ASSIGNMENT_RELEVANCE: 'current_assignment_relevance',
  REQUIRED_ASSIGNMENT: 'required_assignment',
  LOW_RECENT_ACCURACY: 'recent_accuracy_below_threshold',
  STRONG_MASTERY: 'mastery_supports_extension',
  ALREADY_MASTERED: 'already_mastered',
  AVOIDED: 'repeatedly_passed_over',
  INSUFFICIENT_EVIDENCE: 'insufficient_evidence',
  PROVISIONAL_PACING: 'pacing_is_provisional',
  // A soft prerequisite is short. This is worth saying out loud — it is the
  // difference between "you cannot do this yet" and "this will be harder than
  // it needs to be, and here is what would make it easier" — but it never
  // changes the status.
  SOFT_PREREQ_GAP: 'supporting_skill_would_help',
  SCAFFOLDING_SUGGESTED: 'scaffolding_suggested',
});

// Mastery below this on a required prerequisite is a severe gap: the skill is
// locked outright rather than merely discouraged.
// Defined in prerequisiteStrength so the shared remediation planner can read
// it without importing this browser-only module. Re-exported so every existing
// caller keeps working.
export { SEVERE_GAP_MASTERY };
export const MASTERED_THRESHOLD = 0.9;
export const LOW_ACCURACY_THRESHOLD = 0.6;
// Enough attempts before mastery is treated as trustworthy for acceleration.
export const CONFIDENT_ATTEMPTS = 6;

/*
 * HOW STRONG THE EVIDENCE ON A SKILL'S PREREQUISITES MUST BE FOR A CHALLENGE CARD.
 *
 * A Challenge (status EXTENSION) card needs the prerequisites to be mastered
 * (policy.extensionThreshold) AND the evidence behind that to be at least this
 * strong (evidenceStrengthFor: the questions counted for each prerequisite out
 * of CONFIDENT_ATTEMPTS, weighted like readiness), so high mastery from two
 * questions never unlocks acceleration the way thirty questions do.
 *
 * KEPT AT 0.5 (MP02, owner decision 2026-10-23: keep it, watch it for a few
 * weeks, and accept the label drift below). Per-question scoring
 * (functions/shared/masteryScoring.mjs) counts each question once, by its final
 * attempt, so the evidence behind a prerequisite builds more slowly than when
 * every attempt counted. Two consequences were measured before the deploy
 * (the reviewer's sweep in docs/handoffs/STUDENT_PUSH_I_SERVER_TRUTH.md, §3):
 *   - Challenge cards appear later: 88 of 1,793 simulated students after 10
 *     answers, without the backfill (25 to 35 per 600 in the other sweep). The
 *     backfill refuses anyone who would have lost a card on deploy day.
 *   - Many labels settle at "Not Enough Evidence" instead of "Needs Attention"
 *     (about 210 per 600 after 10 ordinary answers) or "Developing" (about 19),
 *     because fewer events are counted. No Mastered, unlock or number is lost
 *     (the favourable rule, masteryAdapter.js).
 * Lowering this to bring the old timing back would give Challenge cards to
 * students whose prerequisite evidence is thinner, so it stays. To recalibrate
 * it, change this one number: tests/platform/recommendationEngine.test.mjs pins
 * the boundary and the decision. Watching it is a person's job (do strong
 * students still see Challenge cards a few weeks in?); nothing here counts them.
 */
export const EXTENSION_PREREQUISITE_EVIDENCE = 0.5;

const clamp01 = (value) => Math.max(0, Math.min(1, Number(value) || 0));

// Weighted evidence strength across a skill's prerequisites: high mastery from
// two questions should not unlock acceleration the way high mastery from thirty
// does. Weighted the same way readiness is, so a course whose edges are mostly
// soft — which, after the vertical audit, is most of them — can still reach
// acceleration on real evidence.
const evidenceStrengthFor = (masteryBySkill, prerequisites = []) => {
  let weighted = 0;
  let weight = 0;
  (prerequisites || []).forEach((entry) => {
    const entryWeight = STRENGTH_WEIGHT[entry.strength] ?? 0;
    if (!entryWeight) return;
    const state = gatingStateFor(masteryBySkill, entry.skillId);
    if (!state) return;
    weighted += state.evidenceStrength * entryWeight;
    weight += entryWeight;
  });
  return weight ? weighted / weight : 0;
};

const masteryFor = (masteryBySkill, skillId) => {
  const entry = masteryBySkill?.[skillId];
  if (!entry) return null;
  if (typeof entry === 'number') return { mastery: clamp01(entry), attempts: 0, recentAccuracy: null, evidenceStrength: 0 };
  return {
    mastery: clamp01(entry.mastery),
    attempts: Math.max(0, Number(entry.attempts) || 0),
    recentAccuracy: entry.recentAccuracy == null ? null : clamp01(entry.recentAccuracy),
    evidenceStrength: clamp01(entry.evidenceStrength ?? (Math.min(1, (Number(entry.attempts) || 0) / CONFIDENT_ATTEMPTS))),
    // The shared mastery rule's verdict, when the record came through the
    // unified profiles. Absent only for hand-built records (tests, legacy).
    mastered: typeof entry.mastered === 'boolean' ? entry.mastered : null,
    status: typeof entry.status === 'string' ? entry.status : null,
    // False for evidence main's engine never saw (Path only, not Mastered):
    // it may credit a skill but never lock one (masteryAdapter.js).
    gate: entry.gate !== false,
    // False for evidence too thin for the one rule to judge on either record
    // (MP25): it counts in readiness as main counted it, but never locks a
    // skill or sends one to remediation (masteryAdapter.js).
    lock: entry.lock !== false,
  };
};

// Evidence that may gate: absent and ungated records are both "unproven".
const gatingStateFor = (masteryBySkill, skillId) => {
  const state = masteryFor(masteryBySkill, skillId);
  return state && state.gate ? state : null;
};

// Mastered is the shared rule's verdict (functions/shared/masteryRule.mjs:
// 85+, four events, two independent successes, a DOK-3 item). The 0.9 number
// is only the fallback for a record that carries no verdict.
const isMasteredState = (state) => {
  if (!state) return false;
  if (typeof state.mastered === 'boolean') return state.mastered;
  return state.mastery != null && state.mastery >= MASTERED_THRESHOLD;
};

/**
 * Stage 3 — mathematical readiness, evaluated per skill against its own
 * prerequisites. Never against "everything numbered before it".
 *
 * Only HARD edges reach `unmetPrerequisites` and `severeGaps`, and those are
 * the only two lists the classifier is allowed to lock on. Soft shortfalls come
 * back separately so a screen can offer scaffolding without a door closing, and
 * reinforcement links come back as relevance, which is all they ever were.
 */
export const evaluatePrerequisites = (skill, masteryBySkill) => {
  const entries = skill.prerequisites || [];
  const gating = entries.filter((entry) => canLock(entry.strength));
  const supportive = entries.filter((entry) => entry.strength === STRENGTH.SOFT);
  const reinforcement = entries.filter((entry) => entry.strength === STRENGTH.REINFORCEMENT);

  const unmet = [];
  const severe = [];
  gating.forEach((entry) => {
    const state = gatingStateFor(masteryBySkill, entry.skillId);
    const mastery = state?.mastery ?? 0;
    // No evidence at all is not a gap. A student who has never touched a
    // prerequisite is unproven, not deficient, and locking on that would stop
    // every new student from starting anything.
    if (!state) return;
    // Nor is evidence too thin to judge (MP25): one question missed must not
    // close every skill built on it.
    if (!state.lock) return;
    if (mastery < SEVERE_GAP_MASTERY) severe.push(entry.skillId);
    else if (mastery < entry.minimumMastery) unmet.push(entry.skillId);
  });

  const supportiveShortfall = supportive.filter((entry) => {
    const state = gatingStateFor(masteryBySkill, entry.skillId);
    return state && state.mastery < entry.minimumMastery;
  }).map((entry) => entry.skillId);

  const relatedSkills = reinforcement.map((entry) => entry.skillId);

  // What this skill builds on that the student has already MASTERED, by the
  // shared rule. Evidence for "why this is a good next step", never a gate:
  // the gate is the two lists above.
  const masteredPrerequisites = [...gating, ...supportive]
    .filter((entry) => isMasteredState(masteryFor(masteryBySkill, entry.skillId)))
    .map((entry) => entry.skillId);

  // Readiness is a weighted mean, not a plain average: a soft edge counts
  // towards how prepared the student is without being able to outvote the hard
  // ones. Edges with no evidence are omitted rather than scored as zero.
  let weighted = 0;
  let weight = 0;
  [...gating, ...supportive].forEach((entry) => {
    const state = gatingStateFor(masteryBySkill, entry.skillId);
    if (!state) return;
    const entryWeight = STRENGTH_WEIGHT[entry.strength] ?? 0;
    if (!entryWeight) return;
    weighted += state.mastery * entryWeight;
    weight += entryWeight;
  });
  const readiness = weight ? weighted / weight : 1;

  const gatingEvidence = gating.some((entry) => gatingStateFor(masteryBySkill, entry.skillId));

  return {
    readiness: clamp01(readiness),
    unmetPrerequisites: unmet,
    severeGaps: severe,
    supportiveShortfall,
    relatedSkills,
    masteredPrerequisites,
    // Scaffolding is the soft edge's job: the skill stays open, and the student
    // is offered the support that would make it go better.
    scaffoldingSuggested: supportiveShortfall.length > 0,
    hasEvidence: weight > 0,
    hasGatingEvidence: gatingEvidence,
  };
};

const overrideFor = (overrides, skillId) => (Array.isArray(overrides) ? overrides : [])
  .filter((entry) => entry?.skillId === skillId)
  .filter((entry) => !entry.expiresAt || new Date(entry.expiresAt).getTime() >= Date.now())
  .pop() || null;

/**
 * The scoring model. Every term is separate and signed so a teacher-facing
 * explanation can name the ones that actually moved the number.
 */
export const scoreSkill = ({ readiness, timing, teacherPriority, assignmentRelevance, mastery, recentAccuracy, avoidanceCount, extensionReady, softShortfall = 0, mastered = null }) => {
  const isMastered = typeof mastered === 'boolean' ? mastered : (mastery != null && mastery >= MASTERED_THRESHOLD);
  const terms = {
    prerequisiteReadiness: readiness * 0.30,
    curriculumTiming: timing === TIMING.CURRENT ? 0.30
      : timing === TIMING.REVIEW ? 0.12
        : timing === TIMING.AHEAD ? 0.08 : 0,
    teacherPriority: teacherPriority ? 0.20 : 0,
    assignmentRelevance: assignmentRelevance ? 0.12 : 0,
    learningGap: recentAccuracy != null && recentAccuracy < LOW_ACCURACY_THRESHOLD ? 0.14 : 0,
    accelerationReadiness: extensionReady ? 0.06 : 0,
    // Path balance: pressure grows with how long a valid, current skill has
    // been passed over, but never all at once.
    pathBalance: Math.min(0.18, Math.max(0, Number(avoidanceCount) || 0) * 0.06),
    // A soft prerequisite gap costs ranking and nothing else. It is deliberately
    // small: it should move a skill down the list, not out of reach.
    softPrerequisiteGap: softShortfall > 0 ? -0.08 : 0,
    excessiveAdvancementPenalty: timing === TIMING.FUTURE ? -0.35 : 0,
    // A skill already mastered should not crowd out unlearned material.
    masteredPenalty: isMastered ? -0.4 : 0,
  };
  const score = Object.values(terms).reduce((total, value) => total + value, 0);
  return { score: Number(Math.max(0, Math.min(1, score)).toFixed(4)), terms };
};

/**
 * Confidence rises with evidence. A new student gets several suggestions
 * offered tentatively rather than one presented as certain.
 */
export const evaluateConfidence = (masteryBySkill) => {
  const entries = Object.values(masteryBySkill || {});
  const attempts = entries.reduce((total, entry) => total + (Number(entry?.attempts) || 0), 0);
  if (attempts >= 40) return { level: 'high', attempts, message: 'This is your strongest next step.' };
  if (attempts >= 12) return { level: 'medium', attempts, message: 'This looks like a good next step.' };
  return { level: 'low', attempts, message: 'Here are several good places to begin.' };
};

/**
 * The whole engine. Deterministic, explainable, and returning categories rather
 * than a single answer.
 */
export const getStudentPathOptions = ({
  courseId,
  masteryBySkill = {},
  pacing = {},
  pacingProvider = null,
  teacherOverrides = [],
  requiredSkillIds = [],
  assignmentSkillIds = [],
  avoidanceBySkill = {},
  courseProfile = null,
} = {}) => {
  const skills = getSkillGraph(courseId);
  const policy = resolveCoursePolicy(courseProfile);
  const settings = normalizeClassPacing({ accelerationRadius: policy.accelerationRadius, ...pacing });
  const confidence = evaluateConfidence(masteryBySkill);
  const requiredSet = new Set(requiredSkillIds);
  const assignmentSet = new Set(assignmentSkillIds);

  const rows = skills.map((skill) => {
    const prereq = evaluatePrerequisites(skill, masteryBySkill);
    const timingInfo = classifySkillTiming({ skillId: skill.skillId, provider: pacingProvider, pacing: settings });
    const override = overrideFor(teacherOverrides, skill.skillId);
    const state = masteryFor(masteryBySkill, skill.skillId);
    const mastery = state?.mastery ?? null;
    const reasons = [];

    // Stage 5 — teacher overrides. An unlock lifts a future skill into range;
    // it never lowers the prerequisite bar.
    let timing = timingInfo.timing;
    if (override?.action === 'open' || override?.action === 'recommend') {
      if (timing === TIMING.FUTURE) { timing = TIMING.AHEAD; reasons.push(REASON.TEACHER_UNLOCK); }
    }

    const teacherPriority = override?.action === 'priority' || override?.action === 'recommend';
    if (teacherPriority) reasons.push(REASON.TEACHER_PRIORITY);
    if (timingInfo.isProvisional && !timingInfo.unmapped) reasons.push(REASON.PROVISIONAL_PACING);

    if (timing === TIMING.CURRENT) reasons.push(REASON.ALIGNED_CURRENT);
    if (timing === TIMING.REVIEW) reasons.push(REASON.REVIEW_WINDOW);
    if (timing === TIMING.AHEAD) reasons.push(REASON.WITHIN_ACCELERATION);
    if (timing === TIMING.FUTURE) reasons.push(REASON.BEYOND_ACCELERATION);

    if (prereq.severeGaps.length) reasons.push(REASON.PREREQ_SEVERE_GAP);
    else if (prereq.unmetPrerequisites.length) reasons.push(REASON.PREREQ_GAP);
    else if (prereq.hasEvidence) reasons.push(REASON.PREREQS_MASTERED);
    else reasons.push(REASON.INSUFFICIENT_EVIDENCE);

    // Reported alongside the gating reason, never instead of it — a soft gap
    // and a hard gap are different facts and a student may have both.
    if (prereq.supportiveShortfall.length) {
      reasons.push(REASON.SOFT_PREREQ_GAP);
      reasons.push(REASON.SCAFFOLDING_SUGGESTED);
    }

    if (assignmentSet.has(skill.skillId)) reasons.push(REASON.ASSIGNMENT_RELEVANCE);
    if (requiredSet.has(skill.skillId)) reasons.push(REASON.REQUIRED_ASSIGNMENT);
    if (state?.recentAccuracy != null && state.recentAccuracy < LOW_ACCURACY_THRESHOLD) reasons.push(REASON.LOW_RECENT_ACCURACY);

    const avoidanceCount = Number(avoidanceBySkill?.[skill.skillId]) || 0;
    if (avoidanceCount > 0) reasons.push(REASON.AVOIDED);

    // Extension readiness is about what the student has ALREADY mastered, not
    // about the skill being offered — if they had mastered that, it would be
    // MASTERED rather than a challenge. It also requires real evidence, so a
    // brand-new student is never handed ahead-of-pace content on a default.
    const extensionReady = prereq.hasEvidence
      && prereq.readiness >= policy.extensionThreshold
      && evidenceStrengthFor(masteryBySkill, skill.prerequisites) >= EXTENSION_PREREQUISITE_EVIDENCE;
    if (extensionReady) reasons.push(REASON.STRONG_MASTERY);

    const isMastered = isMasteredState(state);
    if (isMastered) reasons.push(REASON.ALREADY_MASTERED);

    const { score, terms } = scoreSkill({
      readiness: prereq.readiness,
      timing,
      teacherPriority,
      assignmentRelevance: assignmentSet.has(skill.skillId),
      mastery,
      recentAccuracy: state?.recentAccuracy ?? null,
      avoidanceCount,
      extensionReady,
      softShortfall: prereq.supportiveShortfall.length,
      mastered: isMastered,
    });

    // Stage 11 — final classification. Order matters: required work outranks
    // everything, a severe gap outranks a teacher's convenience, and future
    // content stays future no matter how capable the student is.
    let status;
    if (requiredSet.has(skill.skillId)) status = STATUS.REQUIRED;
    else if (isMastered) status = STATUS.MASTERED;
    else if (prereq.severeGaps.length && override?.action !== 'open') status = STATUS.LOCKED;
    else if (override?.action === 'hide') status = STATUS.LOCKED;
    else if (timing === TIMING.FUTURE) status = STATUS.FUTURE;
    else if (prereq.unmetPrerequisites.length) status = STATUS.REMEDIATION;
    // Teacher intent is checked BEFORE pacing here. A teacher who unlocks a
    // future skill and says "recommend this" has made a deliberate decision;
    // letting it fall into the generic available pile — where it scored below
    // ordinary current content — silently discarded that decision.
    else if (teacherPriority || avoidanceCount >= 3) status = STATUS.PRIORITY;
    else if (timing === TIMING.AHEAD) status = extensionReady ? STATUS.EXTENSION : STATUS.AVAILABLE;
    else if (timing === TIMING.CURRENT && score >= 0.55) status = STATUS.RECOMMENDED;
    else status = STATUS.AVAILABLE;

    if (override?.action === 'hide') reasons.push(REASON.TEACHER_HIDDEN);

    return {
      skillId: skill.skillId,
      // Read when asked: Home ranks before the standards' wording is here.
      get label() { return describeSkill(skill.skillId).label; },
      status,
      score,
      mastery,
      // The evidence the decision rests on, so a screen can NAME it ("58% from
      // 6 questions") instead of asserting a verdict. Same record as `mastery`:
      // the unified profile's counted questions and the shared rule's status.
      evidenceCount: state?.attempts ?? 0,
      masteryStatus: state?.status ?? null,
      masteredPrerequisites: prereq.masteredPrerequisites,
      prerequisiteReadiness: prereq.readiness,
      curriculumTiming: timing,
      curriculumWindow: timingInfo.window,
      pacingIsProvisional: timingInfo.isProvisional,
      // Real-calendar extras, absent under the provisional provider.
      calendarTiming: timingInfo.calendarTiming || null,
      recommendationMode: timingInfo.recommendationMode || 'normal',
      instructionalDaysUntilStart: timingInfo.instructionalDaysUntilStart ?? 0,
      calendarDaysUntilStart: timingInfo.calendarDaysUntilStart ?? 0,
      reinforcementStatus: timingInfo.reinforcementStatus || null,
      calendarDaysUntilReinforcement: timingInfo.calendarDaysUntilReinforcement ?? 0,
      unscheduled: Boolean(timingInfo.unscheduled),
      curriculumTitle: timingInfo.window?.title || null,
      accelerationDistance: Math.max(0, timingInfo.distance),
      teacherPriority,
      unmetPrerequisites: [...prereq.severeGaps, ...prereq.unmetPrerequisites],
      // Soft gaps travel separately so a screen can offer help without a screen
      // elsewhere reading them as a reason to close the skill.
      supportingSkillGaps: prereq.supportiveShortfall,
      scaffoldingSuggested: prereq.scaffoldingSuggested,
      relatedSkills: prereq.relatedSkills,
      // The remediation target: the weakest required prerequisite, so a caller
      // never has to guess where to send the student.
      remediationTarget: prereq.severeGaps[0] || prereq.unmetPrerequisites[0] || null,
      reasons,
      scoreTerms: terms,
    };
  });

  const byStatus = (status) => rows
    .filter((row) => row.status === status)
    .sort((a, b) => b.score - a.score || a.skillId.localeCompare(b.skillId));

  return {
    courseId,
    confidence,
    pacing: settings,
    pacingIsProvisional: Boolean(pacingProvider?.isProvisional),
    required: byStatus(STATUS.REQUIRED),
    remediation: byStatus(STATUS.REMEDIATION),
    priority: byStatus(STATUS.PRIORITY),
    recommended: byStatus(STATUS.RECOMMENDED),
    available: byStatus(STATUS.AVAILABLE),
    extension: byStatus(STATUS.EXTENSION),
    future: byStatus(STATUS.FUTURE),
    locked: byStatus(STATUS.LOCKED),
    mastered: byStatus(STATUS.MASTERED),
  };
};

/**
 * A remediation excursion that remembers where it came from. Guardrail 4: a
 * student must always have a route back to the skill that sent them away.
 */
export const beginRemediation = ({ originSkillId, targetSkillId }) => ({
  originSkillId,
  targetSkillId,
  startedAt: Date.now(),
  origin: describeSkill(originSkillId),
  target: describeSkill(targetSkillId),
});

export const shouldReturnFromRemediation = ({ excursion, masteryBySkill, minimumMastery = 0.7 }) => {
  if (!excursion?.targetSkillId) return false;
  const state = masteryFor(masteryBySkill, excursion.targetSkillId);
  return Boolean(state && state.mastery >= minimumMastery);
};

/**
 * Student-facing sentence for one recommendation. Reason codes exist so this
 * can be generated reliably rather than written per screen.
 */
export const explainForStudent = (row) => {
  if (!row) return '';
  if (row.status === STATUS.REQUIRED) return 'Your teacher assigned this.';
  if (row.status === STATUS.REMEDIATION) return 'Strengthening this will help with a skill you recently found difficult.';
  if (row.status === STATUS.EXTENSION) return "Challenge available because you've mastered what comes before it.";
  if (row.status === STATUS.LOCKED) return 'This needs an earlier skill first.';
  if (row.status === STATUS.FUTURE) return 'This skill is not in your learning window yet.';
  if (row.reasons.includes(REASON.TEACHER_PRIORITY)) return 'Your teacher marked this as a priority.';

  // With a real calendar the countdown is the most useful thing to say, and it
  // comes from the provider rather than being written into a screen. Students
  // see calendar days because that is how they think about "next week"; the
  // engine keeps instructional days for its own arithmetic.
  if (row.calendarTiming === 'upcoming') {
    const days = Math.max(0, Number(row.calendarDaysUntilStart) || 0);
    if (days > 0) return `You're ready early — your class reaches this in ${days} day${days === 1 ? '' : 's'}.`;
    return "You're ready early — your class reaches this shortly.";
  }
  if (row.reasons.includes(REASON.ALIGNED_CURRENT)) return 'Your class is working on this now.';
  if (row.reinforcementStatus) {
    const days = Math.max(0, Number(row.calendarDaysUntilReinforcement) || 0);
    return days > 0
      ? `You've worked on this before. Your class revisits it in ${days} day${days === 1 ? '' : 's'}.`
      : "You've worked on this before. Your class revisits it shortly.";
  }
  if (row.unscheduled) return 'Your class has not scheduled this yet, but you can work on it.';
  if (row.reasons.includes(REASON.REVIEW_WINDOW)) return 'Your class has already covered this. Strengthening it is worthwhile.';
  return 'This is a good option right now.';
};

// --- Why this one: the evidence, named -----------------------------------------

export const EVIDENCE_KIND = Object.freeze({
  TEACHER: 'teacher',
  PREREQUISITE: 'prerequisite',
  SCORE: 'score',
  CLASS: 'class',
  SUPPORT: 'support',
  ASSIGNMENT: 'assignment',
  BALANCE: 'balance',
});

const OPEN_STATUSES = new Set([
  STATUS.REQUIRED, STATUS.REMEDIATION, STATUS.PRIORITY, STATUS.RECOMMENDED,
  STATUS.AVAILABLE, STATUS.EXTENSION, STATUS.MASTERED,
]);

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const skillName = (skillId) => describeSkill(skillId).studentLabel || 'an earlier skill';
const nameList = (skillIds = [], max = 2) => {
  const names = [...new Set((Array.isArray(skillIds) ? skillIds : []).filter(Boolean))].slice(0, max).map(skillName);
  return names.length > 1 ? `${names[0]} and ${names[1]}` : (names[0] || '');
};

// The score and the questions it rests on. From the unified mastery profile when
// the screen holds it — the wheel and the skill card read that same object, so
// the numbers match what the student sees there — and otherwise from the row,
// which the engine built from that profile.
//
// `adjusted` counts the answers given on an adjusted version (an IEP
// modification). The mastery rule gives them no weight, so they are not in the
// score's question count — but the student did answer them, and must never be
// told they have not practised. Students read "adjusted", never "modified"
// (practiceHistoryPresentation.js).
const adjustedAnswers = (row, profile) => Math.max(0, Number(
  profile?.accumulator?.modifiedEvents ?? profile?.dimensions?.modifiedEvidenceEvents ?? row?.modifiedEvidenceCount,
) || 0);

const scoreFacts = (row, profile) => {
  const adjusted = adjustedAnswers(row, profile);
  const fromRow = row?.mastery == null || !Number.isFinite(Number(row.mastery)) ? null : {
    percent: Math.round(clamp01(row.mastery) * 100),
    count: Math.max(0, Number(row.evidenceCount) || 0) || null,
    status: row.masteryStatus || null,
    adjusted,
  };
  if (profile && typeof profile === 'object') {
    const facts = masteryFactsFromProfile(profile);
    if (facts.eligibleEvents > 0 && facts.estimate != null && Number.isFinite(Number(facts.estimate))) {
      const fromProfile = { percent: Math.round(Number(facts.estimate)), count: facts.shownEvents ?? facts.eligibleEvents, status: classifyMasteryStatus(facts), adjusted };
      // The engine reads the more favourable of the assignment record and the
      // profile (masteryAdapter.js). When the row's number or verdict is the
      // better one, that is what decided the card, so that is what it names.
      const rowMastered = row?.masteryStatus === MASTERY_STATUS.MASTERED || row?.status === STATUS.MASTERED;
      const rowLeads = fromRow && (fromRow.percent > fromProfile.percent
        || (rowMastered && fromProfile.status !== MASTERY_STATUS.MASTERED));
      return rowLeads ? fromRow : fromProfile;
    }
  }
  if (!fromRow) return adjusted > 0 ? { percent: null, count: 0, status: null, adjusted } : null;
  return fromRow;
};

const scoreSentence = (row, facts) => {
  const adjusted = Math.max(0, Number(facts.adjusted) || 0);
  if (adjusted > 0 && !facts.count) {
    return `You've practised this with ${plural(adjusted, 'adjusted question')}. Your score here comes from questions that are not adjusted, so it is not set yet.`;
  }
  if (facts.count != null && facts.count < MASTERY_RULE.minimumEvents) {
    return `You've answered ${plural(facts.count + adjusted, 'question')} on this so far.`;
  }
  const basis = facts.count ? ` from ${plural(facts.count, 'question')}` : '';
  const mastered = facts.status ? facts.status === MASTERY_STATUS.MASTERED : row?.status === STATUS.MASTERED;
  return mastered
    ? `You've mastered this: ${facts.percent}%${basis}.`
    : `Your score on this is ${facts.percent}%${basis}.`;
};

const classSentence = (row, unitTitle) => {
  const reasons = Array.isArray(row?.reasons) ? row.reasons : [];
  // The unit is named only beside a real calendar's timing. Under the
  // provisional spread, "your class is on Module 2 now" would be a guess.
  const unit = unitTitle && row?.calendarTiming ? ` (${unitTitle})` : '';
  const days = (value) => Math.max(0, Number(value) || 0);
  if (row?.status === STATUS.FUTURE) {
    const until = days(row.calendarDaysUntilStart);
    return until > 0
      ? `Your class reaches this in about ${plural(until, 'day')}${unit}.`
      : `Your class reaches this later in the course${unit}.`;
  }
  if (row?.calendarTiming === 'upcoming') {
    const until = days(row.calendarDaysUntilStart);
    return until > 0
      ? `You're ready early — your class reaches this in ${plural(until, 'day')}${unit}.`
      : `You're ready early — your class reaches this shortly${unit}.`;
  }
  if (reasons.includes(REASON.ALIGNED_CURRENT)) return `Your class is working on this now${unit}.`;
  if (row?.reinforcementStatus) {
    const until = days(row.calendarDaysUntilReinforcement);
    return until > 0
      ? `Your class covered this earlier${unit} and comes back to it in ${plural(until, 'day')}.`
      : `Your class covered this earlier${unit} and comes back to it shortly.`;
  }
  if (row?.unscheduled) return 'Your class has not scheduled this yet, but you can work on it.';
  if (reasons.includes(REASON.REVIEW_WINDOW)) return `Your class covered this earlier${unit}.`;
  return null;
};

/**
 * WHY THIS ONE — the evidence behind a recommendation, named.
 *
 * explainForStudent gives the verdict ("Your class is working on this now").
 * This names what drove it, as facts a student can check: their score and how
 * many questions it rests on, the class unit, what the skill builds on that
 * they have already mastered, whether their teacher asked for it. Every item is
 * read from the engine row — or from the unified mastery profile the row was
 * built from — so it cannot cite evidence the decision did not use.
 *
 * Never a question, an answer, a TEKS code or a reason code.
 *
 * Returns [{ kind, text }], most important first. It restates the verdict's
 * meaning with the evidence attached, so a screen shows it INSTEAD of the
 * verdict sentence, never beside it.
 */
export const explainRecommendationEvidence = (row, masteryProfile = null, { limit = 3, unitTitle } = {}) => {
  if (!row || typeof row !== 'object') return [];
  const reasons = Array.isArray(row.reasons) ? row.reasons : [];
  const mastered = Array.isArray(row.masteredPrerequisites) ? row.masteredPrerequisites : [];
  const open = OPEN_STATUSES.has(row.status);
  const unit = unitTitle === undefined ? (districtUnitForSkill(row.skillId)?.title || null) : unitTitle;
  const items = [];
  const add = (kind, text) => { if (text) items.push({ kind, text }); };

  if (row.status === STATUS.REQUIRED) add(EVIDENCE_KIND.TEACHER, 'Your teacher assigned this.');
  else if (row.teacherPriority || reasons.includes(REASON.TEACHER_PRIORITY)) add(EVIDENCE_KIND.TEACHER, 'Your teacher marked this as a priority.');
  else if (reasons.includes(REASON.TEACHER_UNLOCK)) add(EVIDENCE_KIND.TEACHER, 'Your teacher opened this early for you.');

  // What the status itself rests on, when that is a prerequisite fact.
  if (row.status === STATUS.REMEDIATION && row.remediationTarget) {
    add(EVIDENCE_KIND.PREREQUISITE, `It builds on ${skillName(row.remediationTarget)} — strengthening that first will make this easier.`);
  }
  if (row.status === STATUS.EXTENSION) {
    add(EVIDENCE_KIND.PREREQUISITE, mastered.length
      ? `A challenge: it builds on ${nameList(mastered)}, which you've mastered.`
      : 'A challenge: your work on what comes before it is strong.');
  }
  if (row.status === STATUS.LOCKED) {
    const target = row.remediationTarget || (Array.isArray(row.unmetPrerequisites) ? row.unmetPrerequisites[0] : null);
    if (target) add(EVIDENCE_KIND.PREREQUISITE, `It builds on ${skillName(target)}, which needs more work first.`);
  }

  const facts = scoreFacts(row, masteryProfile);
  const score = facts
    ? scoreSentence(row, facts)
    : (open && row.status !== STATUS.EXTENSION ? "You haven't practised this yet." : null);
  const timing = classSentence(row, unit);
  // Whichever moved the ranking leads. A low recent score is its own ranking
  // term (learningGap); a Mastered verdict is the headline of a mastered row.
  // Otherwise the class's position is what put the skill in front of them.
  const scoreLeads = Number(row.scoreTerms?.learningGap) > 0
    || (facts && (facts.status ? facts.status === MASTERY_STATUS.MASTERED : row.status === STATUS.MASTERED));
  if (scoreLeads) {
    add(EVIDENCE_KIND.SCORE, score);
    add(EVIDENCE_KIND.CLASS, timing);
  } else {
    add(EVIDENCE_KIND.CLASS, timing);
    add(EVIDENCE_KIND.SCORE, score);
  }

  if (open && mastered.length && ![STATUS.EXTENSION, STATUS.REMEDIATION, STATUS.MASTERED].includes(row.status)) {
    add(EVIDENCE_KIND.PREREQUISITE, `Builds on ${nameList(mastered)}, which you've mastered.`);
  }
  const supportGaps = Array.isArray(row.supportingSkillGaps) ? row.supportingSkillGaps : [];
  if (open && supportGaps.length && row.status !== STATUS.MASTERED) {
    add(EVIDENCE_KIND.SUPPORT, `Practising ${skillName(supportGaps[0])} first would make this easier.`);
  }
  if (reasons.includes(REASON.ASSIGNMENT_RELEVANCE)) add(EVIDENCE_KIND.ASSIGNMENT, 'It comes up in your class assignments.');
  if (row.status === STATUS.PRIORITY && !row.teacherPriority && reasons.includes(REASON.AVOIDED)) {
    add(EVIDENCE_KIND.BALANCE, "You've passed over this a few times, so it has moved up your list.");
  }

  const max = Math.max(1, Number(limit) || 3);
  return items.slice(0, max);
};

export const resolveRemediationSkill = (skillId) => resolveSkillAnywhere(skillId);
