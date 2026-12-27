/*
 * THE LATE PASS, ON THE SERVER: CHECK, USE AND UNDO.
 *
 * Plan: docs/plans/2026-12-04-late-pass.md (phase 2). The rules are
 * latePass.mjs; this file reads the facts they need, inside one transaction,
 * and writes the effect and its payment together, as the Practice Pass does
 * (rewardActionStore.redeemPracticePass):
 *
 *   rewardGrants/{id}                  the soonest-expiring Late Pass → redeemed
 *   latePassUses/{lpu_…}               the effect: one per (student, class, assignment)
 *   studentAssignmentOverrides/{…}     lateDueAt = the end of the 24 hours (never earlier)
 *   grades/{sid}/assignmentOverrideEvents/{…}   the staff history, as for every override change
 *   assignments/{id}                   only the shared-copy mirror, while it is mirrored
 *
 * Every reader of a deadline already reads the override (resolveStudentDeadlines),
 * so nothing else needs to know a Late Pass exists for the work to open,
 * count on time, and be held from exports until the window ends.
 *
 * `check: true` answers the same question and writes nothing: the confirm
 * step asks it before the student presses the button.
 *
 * UNDO (a teacher, with a reason the student sees) gives the pass back as a
 * new `restored` grant and marks the use `reversed`. It does NOT shorten the
 * window: the cutoff is merged with the shared copy by "the later one wins",
 * so shortening it is not something one write can promise, and the window
 * is at most 24 hours. Work done in the window keeps counting (plan Q8,
 * question 8): it was done on time under the teacher's own rule. Because the
 * window runs on, an undone use counts as open until it ends (latePass.mjs
 * openLatePassUses, review finding S2).
 *
 * CONCURRENCY. Every use by one student reads the same documents in its
 * transaction (the student's available passes and all of their uses), and
 * writes the pass it spends and its own use. Two uses at once therefore
 * conflict: Firestore retries the later one, which then sees the first's
 * open window and is refused (tests/platform/latePassConcurrency.test.mjs).
 */
import { withClassRules } from './classRulesOnLesson.mjs';
import { LATE_PASS_SOLUTION_UNLOCKS_COLLECTION } from './solutionsOpened.mjs';
import { createHash } from 'node:crypto';
import { FieldPath, FieldValue } from 'firebase-admin/firestore';
import { authorizeClassPointsActor, classPointsAuthorizationContext } from './classPoints.mjs';
import {
  GRANT_OUTCOME,
  REWARD_GRANTS_COLLECTION,
  REWARD_GRANT_STATUS,
  REWARD_SOURCE,
  buildRewardGrant,
  getRewardDefinition,
  grantExpiryTime,
  grantsDueToExpire,
  pickGrantToSpend,
  planGrantTransition,
} from './rewardGrants.mjs';
import {
  LATE_PASS_FALLBACK_PERIOD_START,
  LATE_PASS_FINISH,
  LATE_PASS_INELIGIBLE,
  LATE_PASS_MIN_WINDOW_MS,
  LATE_PASS_REOPENS,
  LATE_PASS_REWARD_CODE,
  LATE_PASS_TIME_ZONE,
  LATE_PASS_PER_ASSIGNMENT_MAX,
  evaluateLatePassEligibility,
  latePassPerAssignment,
  normalizeLatePassPolicy,
  latePassSectionsSentence,
  latePassTimeWords,
  latePassWindow,
} from './latePass.mjs';
import {
  LATE_PASS_CHOICE_KEYS,
  LATE_PASS_CLOSED_FOR_GOOD, LATE_PASS_EXCUSED,
  LATE_PASS_DOES,
  LATE_PASS_NOTHING_LOST,
  latePassChoiceAllowed,
  latePassChoicesFor,
  latePassFullCreditSentence,
  latePassGivesFullCredit,
  latePassOpensRoles,
  latePassReopens,
  latePassSectionNames,
} from './latePassChoices.mjs';
import { LATE_POINTS_ROLES, onTimeUntil } from './latePoints.mjs';
import { lessonRulesFor } from './lessonRules.mjs';
import { returnLatePoints } from './studentAssignmentOverrideStore.mjs';
import { latePassChoicesOn, latePointsOn } from './teachingSettingsSwitch.mjs';
import {
  OVERRIDE_CHANGE,
  STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION,
  overrideAuthorizationContext,
  planStudentOverrideChange,
  resolveOverrideStorageMode,
  resolveStudentDeadlines,
  resolveStudentOverride,
  studentAssignmentOverrideId,
  ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION,
  LATE_PASS_FINISHED_CHANGE,
  OVERRIDE_STORAGE_FLAG,
} from './studentAssignmentOverrides.mjs';
import { withStudentSupportDates } from './supportDeadline.mjs';
import {
  creditAfterLate,
  getQuestionCredit,
  normalizeQuestionRecord,
  resolveQuestionMaximumAttempts,
  resolveQuestionReplacementAllowed,
} from './attemptPolicy.mjs';
import { getEffectiveActivityPolicy } from './activityPolicies.mjs';
import { canGenerateDistinctVariants } from './questionVariability.mjs';
import { questionIsFinal } from './submissionIngestion.mjs';
import { declaresTestCycle } from './testCyclePolicy.mjs';
import { zonedDateKey } from './instructionalCalendar.mjs';
import { hasConfirmedIntegrityVerdict, hasTeacherQuestionGrade, hasTeacherSetAssignmentGrade } from './integrityOverridePrivacy.mjs';
import { effectiveTeamsMakeupRules } from './teamsMakeupRules.mjs';
import { PRACTICE_PASS_REWARD_CODE, isActivePracticePassRedemption, practicePassRedemptionId } from './classPointRewards.mjs';
import { districtStamper } from './districtTenancy.mjs';
import { sharedSettingsDocs } from './sharedSettingsDocs.mjs';

export const LATE_PASS_USES_COLLECTION = 'latePassUses';
/** The switch for "I'm done" (latePass.mjs), restated here for the callable, which loads only this module. */
export { LATE_PASS_FINISH };
export const LATE_PASS_POLICIES_COLLECTION = 'latePassClassPolicies';
/** grades/{sid}/reviewMyWorkOpens/{assignmentId}: the student opened the worked solutions (plan Q6). */
export const REVIEW_MY_WORK_OPENS_COLLECTION = 'reviewMyWorkOpens';
export const LATE_PASS_USE_SCHEMA_VERSION = 1;
export const LATE_PASS_USE_STATUS = Object.freeze({ REDEEMED: 'redeemed', REVERSED: 'reversed' });
const RESTORED_PASS_MIN_DAYS = 7;
const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

export class LatePassError extends Error {
  constructor(code, message, detail = null) {
    super(message);
    this.name = 'LatePassError';
    this.code = code;
    this.detail = detail;
  }
}
const fail = (code, message, detail = null) => { throw new LatePassError(code, message, detail); };
const text = (value, max = 200) => String(value ?? '').trim().slice(0, max);
const sha = (value) => createHash('sha256').update(value).digest('hex');
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const toMs = (value) => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const parsed = typeof value === 'number' ? value : Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/** One use per (student, class, assignment): a retry lands on the same document. */
export const latePassUseId = ({ studentId, classId, assignmentId }) => `lpu_${sha(`${text(studentId)}\u0000${text(classId)}\u0000${text(assignmentId)}`).slice(0, 40)}`;

/** The restored pass an undo gives back: one per (use, cycle). */
export const restoredLatePassGrantId = (useId, cycle = 0) => `rlp_${sha(`${text(useId)}\u0000${Number(cycle) || 0}`).slice(0, 40)}`;

/** The one test for "this use stands", on every reader. A use with no status is live. */
export const isActiveLatePassUse = (use) => isObject(use) && text(use.status || LATE_PASS_USE_STATUS.REDEEMED) === LATE_PASS_USE_STATUS.REDEEMED;

/** The use, as the limits read it. */
export const latePassUseFacts = (use) => ({
  assignmentId: text(use.assignmentId),
  usedAtMs: toMs(use.usedAt),
  windowEndsAtMs: toMs(use.windowEndsAt),
  status: text(use.status || LATE_PASS_USE_STATUS.REDEEMED),
});

/*
 * A SECOND USE ON ONE ASSIGNMENT (owner, 2026-12-18; latePass.mjs
 * latePassPerAssignment). The use document is one per (student, class,
 * assignment), so a second use overwrites it and the first is kept in its
 * `previousUses`. Every count of uses (the weekly limit, "one open at a
 * time", "With your passes", the gradebook's class line, the teacher's list)
 * must therefore read the earlier uses too, or two uses on one assignment
 * would count once (audit three on the faults page).
 *
 * An earlier use counts here when it STANDS: it was not undone when it was
 * kept. An earlier use that was undone and then overwritten is left out, as
 * it always has been: the teacher gave that pass back. Only a second use
 * (perAssignment 2) keeps a standing earlier use, so with the default of 1
 * these lists are exactly the documents, as before.
 */
export const standingEarlierUses = (use) => (isObject(use) && Array.isArray(use.previousUses) ? use.previousUses : [])
  .filter((entry) => isActiveLatePassUse(entry));

/** Each use document as the limits read it: itself, then each earlier use on it that stands. */
export const latePassUsesAsFacts = (uses = []) => (Array.isArray(uses) ? uses : []).flatMap((use) => {
  const document = use || {};
  return [
    latePassUseFacts(document),
    ...standingEarlierUses(document).map((entry) => latePassUseFacts({ ...entry, assignmentId: document.assignmentId })),
  ];
});

/** Uses on one assignment that stand: the document's own, when it stands, and each standing earlier one. */
export const latePassUsesStanding = (use) => (isActiveLatePassUse(use) ? 1 : 0) + standingEarlierUses(use).length;

/*
 * WHEN THE CURRENT MARKING PERIOD STARTED, as TEAMS shows it: the class's
 * TEAMS copy (teamsSyncClasses/{classId}.teamsColumns[sectionRef]
 * .markingPeriods, written from each read-back by teamsSyncServer.mjs
 * teamsColumnsFromGradebooks, the same dates the sync plans with). The current
 * period is the latest one that has started by `todayKey`; when sections
 * disagree, the latest start wins (the stricter answer). Null when no TEAMS
 * read-back is stored for the class.
 */
export const teamsCurrentPeriodStart = (syncState = null, todayKey = '') => {
  const today = text(todayKey);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) return null;
  const columns = isObject(syncState?.teamsColumns) ? Object.values(syncState.teamsColumns) : [];
  const starts = columns
    .flatMap((section) => (Array.isArray(section?.markingPeriods) ? section.markingPeriods : []))
    .map((period) => text(period?.start).slice(0, 10))
    .filter((start) => /^\d{4}-\d{2}-\d{2}$/.test(start) && start <= today);
  return starts.length ? starts.sort().at(-1) : null;
};

/*
 * IN THE CURRENT MARKING PERIOD? A stamped assignment: the rule
 * src/platform/student/gradingPeriods.js resolveAssignmentGradingPeriod
 * applies and #690's currentMarkingPeriod.mjs restates, only when its period
 * is the current one (a deleted or archived current period is not).
 *
 * AN UNSTAMPED ASSIGNMENT (review finding S4, 2026-12-05). Stamping began
 * 2026-09-30, so older lessons have no stamp, and "unstamped is current"
 * would let a pass reopen marking period 1 work. Unstamped work counts as
 * current only when its class due date is on or after the current period's
 * start (`periodStartKey`: teamsCurrentPeriodStart, else
 * LATE_PASS_FALLBACK_PERIOD_START). With no due date it is left to the
 * no-due-date rule.
 */
export const latePassInCurrentMarkingPeriod = (assignment = null, settings = null, {
  dueAtMs = null,
  periodStartKey = LATE_PASS_FALLBACK_PERIOD_START,
  timeZone = LATE_PASS_TIME_ZONE,
} = {}) => {
  const stamped = text(assignment?.gradingPeriod?.id);
  if (!stamped) {
    if (dueAtMs === null || dueAtMs === undefined || !Number.isFinite(Number(dueAtMs))) return true;
    const start = text(periodStartKey) || LATE_PASS_FALLBACK_PERIOD_START;
    return zonedDateKey(Number(dueAtMs), timeZone) >= start;
  }
  const periods = (Array.isArray(settings?.periods) ? settings.periods : [])
    .map((period, index) => ({ id: text(period?.id), order: Number.isFinite(Number(period?.order)) ? Number(period.order) : index + 1, archived: period?.archived === true, label: text(period?.label) }))
    .filter((period) => period.id)
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
  const asked = periods.find((period) => period.id === text(settings?.currentPeriodId));
  const current = asked && !asked.archived ? asked.id : (periods.filter((period) => !period.archived).slice(-1)[0]?.id || null);
  // No marking periods set up: everything is the current one.
  return !current || stamped === current;
};

/** A whole-assignment grade the teacher set (any source): a pass cannot change it. The Practice Pass's own rule (integrityOverridePrivacy.mjs). */
export const teacherSetAssignmentGrade = (gradeData, assignmentId) => hasTeacherSetAssignmentGrade(gradeData, text(assignmentId));

/**
 * A Practice the teacher graded question by question is complete for a Late
 * Pass (review of #690, S6): its grade is the teacher's, so a pass never
 * reopens it. The Practice Pass refuses the same work by the same rule
 * (hasTeacherQuestionGrade). Only Practice: a grade the teacher set on a
 * Classwork question leaves Classwork as it was.
 */
export const practiceGradedByTeacher = (gradeData, assignmentId, role, indices = []) => role === 'practice'
  && hasTeacherQuestionGrade(gradeData, text(assignmentId), indices);

/** True when the assignment is the make-up in any of the class's TEAMS make-up rules (or older links). */
export const isTeamsMakeupAssignment = (syncState = null, assignmentId = '') => Object.values(effectiveTeamsMakeupRules(syncState || {}))
  .some((rule) => (rule?.options || []).some((option) => text(option?.assignmentId) === text(assignmentId)));

/** A test of any kind, which a Late Pass never reopens: a section role, or a question's own role. */
const ASSESSMENT_ROLES = Object.freeze(['quiz', 'test', 'retest', 'corrections']);

/**
 * Is this assignment a test of any kind (review finding N1)? A secure exam or
 * secure assignment (`secureMode`, worked out by the caller), a Test Cycle in
 * either shape (testCyclePolicy.mjs declaresTestCycle: the policy, or the
 * older gradingPurpose 'test' with a Review section), or any section or
 * question whose role is a quiz, test, retest or corrections.
 */
export const latePassIsAssessment = (assignment = null, { secureMode = false } = {}) => {
  if (!isObject(assignment)) return false;
  if (secureMode || assignment.secure === true || declaresTestCycle(assignment)) return true;
  const roleOf = (value) => text(value?.role ?? value?.activityRole).toLowerCase();
  const sections = Array.isArray(assignment.sections) ? assignment.sections : [];
  if (sections.some((section) => ASSESSMENT_ROLES.includes(roleOf(section)))) return true;
  const questions = [
    ...sections.flatMap((section) => (Array.isArray(section?.questions) ? section.questions : [])),
    ...(Array.isArray(assignment.questions) ? assignment.questions : []),
  ];
  return questions.some((question) => ASSESSMENT_ROLES.includes(text(question?.activityRole).toLowerCase()));
};

/**
 * What finishes each question of a section (review finding S5): the attempt
 * limit the server grades against (submissionIngestion.mjs: the role's
 * policy, unlimited when the assignment declares it, one try on a
 * choice-only question) and whether "Request New Question" can give a new
 * variant once the tries are used (attemptPolicy.mjs
 * resolveQuestionReplacementAllowed). `questions`: the runtime question list
 * the indices point into.
 */
export const latePassQuestionLimits = ({ assignment = null, questions = [], role, indices = [] } = {}) => {
  const policy = getEffectiveActivityPolicy(role, assignment);
  return Object.fromEntries(indices.map((index) => {
    const question = (Array.isArray(questions) ? questions[index] : null) || {};
    return [String(index), {
      maximumAttempts: resolveQuestionMaximumAttempts({ question, activityPolicy: policy }),
      canReplace: resolveQuestionReplacementAllowed({ activityPolicy: policy, canGenerateFresh: canGenerateDistinctVariants(question) }),
    }];
  }));
};

/**
 * Nothing left to do in a section: every question is at full credit, or
 * final under the attempt limit (correct, or every try used) with no new
 * variant to ask for. A pass on such a section reopens nothing the student
 * can answer, so it is refused and nothing is spent (review finding S5).
 * `limits`: latePassQuestionLimits; a question with no entry is finished only
 * at full credit.
 */
export const sectionAtFullCredit = (tracker = {}, indices = [], limits = null) => indices.length > 0 && indices.every((index) => {
  const raw = tracker?.[String(index)] ?? tracker?.[index];
  const record = normalizeQuestionRecord(raw);
  if (text(record.status).toLowerCase() === 'correct' || Number(record.bestPartialCredit) >= 100) return true;
  const limit = limits?.[String(index)];
  if (!limit) return false;
  return questionIsFinal(raw, limit.maximumAttempts) && limit.canReplace !== true;
});

/** The pass a use spends: the soonest-expiring that still leaves the shortest window worth having (review finding S9). */
export const pickLatePassToSpend = (usable = [], nowMs) => {
  const longEnough = usable.filter((grant) => {
    const expiry = toMs(grant.expiresAt);
    return expiry === null || expiry - nowMs >= LATE_PASS_MIN_WINDOW_MS;
  });
  return pickGrantToSpend(longEnough, LATE_PASS_REWARD_CODE, nowMs) || pickGrantToSpend(usable, LATE_PASS_REWARD_CODE, nowMs);
};

/** Late points stand on an answer here: a pass can still give them back, so the section is not finished with. */
const hasLatePoints = (tracker, indices) => indices.some((index) => Boolean((tracker?.[String(index)] ?? tracker?.[index])?.latePoints));

/** What each question in the reopened sections has earned so far, for the record (keep-higher). */
const creditSnapshot = (tracker = {}, indices = []) => Object.fromEntries(indices.slice(0, 200).map((index) => {
  const record = normalizeQuestionRecord(tracker?.[String(index)] ?? tracker?.[index]);
  const earned = Math.max(0, Math.min(100, Number(record.bestPartialCredit) || 0));
  return [String(index), record.latePoints ? Math.round(creditAfterLate(earned / 100, record) * 100) : earned];
}));


/**
 * THE ONE DECISION: may this student use a Late Pass on this assignment now,
 * and what would it open? Pure: every input is a document the caller read
 * (the use's transaction, or the TEAMS card's step, functions/lib/
 * latePassSteps.js), never a value a browser sent. `checkLatePassUse`,
 * `useLatePass` and the "Use a Late Pass" step all decide through this, so a
 * step is offered exactly where the confirm step would say yes.
 *
 *   assignment            the assignment document, with its id
 *   gradeData             grades/{studentId}
 *   facts                 assess({ assignment, classId }) (rewardsFunctions.js latePassFacts)
 *   existingOverride      the student's private override for the assignment, or null
 *   existingUse           latePassUses/{lpu_…} for the assignment, or null
 *   practicePassRedemption the Practice Pass redemption for the assignment, or null
 *   policy, syncState, periods   latePassClassPolicies/{classId}, teamsSyncClasses/{classId}, settings/gradingPeriods
 *   solutionsViewed       Review My Work's solutions were opened
 *   integrityReview       an open integrity review on this work
 *   grants                the student's available Late Pass grants ({ grantId, ... })
 *   uses                  every latePassUses document of the student in the class
 */
export const decideLatePassUse = ({
  assignment,
  gradeData = {},
  studentId,
  facts = {},
  existingOverride = null,
  existingUse = null,
  practicePassRedemption = null,
  policy = null,
  syncState = null,
  periods = null,
  solutionsViewed = false,
  integrityReview = false,
  grants = [],
  uses = [],
  nowMs,
} = {}) => {
  const student = text(studentId, 64);
  const assignmentKey = text(assignment?.id);
  const indicesByRole = isObject(facts.indicesByRole) ? facts.indicesByRole : {};
  const runtimeQuestions = Array.isArray(facts.questions) ? facts.questions : [];
  const tracker = gradeData?.gradesByAssignment?.[assignmentKey] || {};
  // A Practice Pass already excused Practice: there is nothing to reopen there.
  const practiceExcused = isActivePracticePassRedemption(practicePassRedemption);
  // What a pass does in this class (latePassChoices.mjs): today's, unless it chose.
  const choices = latePassChoicesFor(policy);
  const chosenOn = latePassChoicesOn();
  const chosenRoles = latePassOpensRoles(choices);
  const sections = Object.entries(indicesByRole)
    .filter(([role, indices]) => Array.isArray(indices) && indices.length && (chosenRoles.includes(role) || !LATE_PASS_REOPENS.includes(role)))
    .map(([role, indices]) => ({
      role,
      manuallyClosed: (facts.manuallyClosedRoles || []).includes(role),
      complete: (role === 'practice' && practiceExcused)
        || practiceGradedByTeacher(gradeData, assignmentKey, role, indices)
        || (sectionAtFullCredit(tracker, indices, latePassQuestionLimits({ assignment: withClassRules(assignment, gradeData?.classId), questions: runtimeQuestions, role, indices }))
          && !(chosenOn && hasLatePoints(tracker, indices))),
    }));

  const timeZone = LATE_PASS_TIME_ZONE;
  const studentView = gradeData.profile ? withStudentSupportDates(assignment, student, gradeData.profile) : assignment;
  const override = resolveStudentOverride({ assignment: studentView, studentId: student, privateOverride: existingOverride });
  const deadlines = resolveStudentDeadlines({ assignment: studentView, override, timeZone });
  const usable = (Array.isArray(grants) ? grants : []).filter((grant) => pickGrantToSpend([grant], LATE_PASS_REWARD_CODE, nowMs));
  const chosen = pickLatePassToSpend(usable, nowMs);
  const passExpiresAtMs = chosen ? toMs(chosen.expiresAt) : null;
  const useFacts = latePassUsesAsFacts(uses);
  const periodStartKey = teamsCurrentPeriodStart(syncState, zonedDateKey(nowMs, timeZone))
    || LATE_PASS_FALLBACK_PERIOD_START;

  // Late work on a lesson still open, where late points come off: what closed
  // for this student is full credit, so that is the close the rules read.
  // Each section has its own: an earlier pass may have been for one of them.
  const onTimeByRole = Object.fromEntries(LATE_POINTS_ROLES.map((role) => [role, onTimeUntil({ assignment, studentId: student, profile: gradeData.profile, privateOverride: existingOverride, role }).untilMs]));
  const onTimeUntilMs = onTimeByRole[chosenRoles[0]] === null ? null : Math.min(...chosenRoles.map((role) => onTimeByRole[role]));
  const closed = deadlines.finalCloseAtMs !== null && deadlines.finalCloseAtMs < nowMs;
  const forFullCredit = chosenOn && !closed && latePassGivesFullCredit(choices) && latePointsOn()
    && lessonRulesFor(assignment, text(gradeData.classId, 120)).latePointsEachDay > 0
    && onTimeUntilMs !== null && onTimeUntilMs < nowMs;
  let decision = evaluateLatePassEligibility({
    assignedToClass: Boolean(facts.assignedToClass),
    policy,
    assignment,
    alreadyUsed: isActiveLatePassUse(existingUse),
    usedWindowOpen: latePassWindowOpen(existingUse, nowMs),
    usesOnAssignment: latePassUsesStanding(existingUse),
    isAssessment: Boolean(facts.isAssessment),
    isMakeup: isTeamsMakeupAssignment(syncState, assignmentKey),
    integrityZero: hasConfirmedIntegrityVerdict(gradeData, assignmentKey),
    integrityReview: integrityReview === true,
    teacherSetGrade: teacherSetAssignmentGrade(gradeData, assignmentKey),
    inCurrentMarkingPeriod: latePassInCurrentMarkingPeriod(assignment, periods, {
      dueAtMs: deadlines.classDueAtMs, periodStartKey, timeZone,
    }),
    classDueAtMs: deadlines.classDueAtMs,
    finalCloseAtMs: forFullCredit ? onTimeUntilMs : deadlines.finalCloseAtMs,
    solutionsViewed: solutionsViewed === true,
    sections,
    uses: useFacts,
    passesHeld: usable.length,
    passExpiresAtMs,
    nowMs,
    timeZone,
  });
  if (chosenOn && closed && decision.eligible && !latePassReopens(choices)) {
    decision = { ...decision, eligible: false, ...LATE_PASS_CLOSED_FOR_GOOD, reopens: [], staysClosed: [] };
  }
  // An excused lesson counts for nothing, so the pass would be spent for nothing.
  if (forFullCredit && decision.eligible && override?.excused) {
    decision = { ...decision, eligible: false, ...LATE_PASS_EXCUSED, reopens: [], staysClosed: [] };
  }
  if (forFullCredit && decision.code === LATE_PASS_INELIGIBLE.NOTHING_REOPENS) decision = { ...decision, message: LATE_PASS_NOTHING_LOST };
  const window = latePassWindow({ usedAtMs: nowMs, currentFinalCloseAtMs: deadlines.finalCloseAtMs, passExpiresAtMs, windowMs: choices.hours * HOUR_MS });
  const unopened = LATE_PASS_REOPENS.filter((role) => !chosenRoles.includes(role) && (indicesByRole[role] || []).length > 0);
  const openSentence = () => (forFullCredit
    ? latePassFullCreditSentence(decision.reopens, window.windowEndsAtMs)
    : `${latePassSectionsSentence(decision)}${unopened.length ? ` ${latePassSectionNames(unopened)} stays closed.` : ''}`);
  const answer = {
    allowed: decision.eligible,
    reason: decision.code,
    message: decision.message,
    reopens: decision.reopens,
    staysClosed: decision.staysClosed,
    sentence: decision.eligible ? openSentence() : null,
    windowEndsAt: decision.eligible ? new Date(window.windowEndsAtMs).toISOString() : null,
    windowEndsWords: decision.eligible ? latePassTimeWords(window.windowEndsAtMs, timeZone) : null,
    // The marking period ends first: the window is shorter than 24 hours (S9).
    windowCutShort: decision.eligible && window.cutShort,
    // Doing the Practice can unlock the Warm-Up or exit ticket's second try.
    recoveryMayOpen: decision.eligible && !forFullCredit && decision.reopens.includes('practice') && decision.staysClosed.length > 0,
    passesHeld: usable.length,
    ...(chosenOn && decision.eligible ? { windowHours: choices.hours, gives: forFullCredit ? LATE_PASS_DOES.FULL_CREDIT : LATE_PASS_DOES.REOPEN } : {}),
  };
  // What the student's record says of a pass used under a choice (studentAssignmentOverrides.mjs latePassMarkerFor).
  const marker = decision.eligible && (forFullCredit || unopened.length) ? {
    opens: forFullCredit ? decision.reopens : chosenRoles,
    reopened: !forFullCredit,
    onTimeUntil: new Date(window.windowEndsAtMs).toISOString(),
    onTimeBefore: Object.fromEntries(Object.entries(onTimeByRole).filter(([, atMs]) => atMs !== null).map(([role, atMs]) => [role, new Date(atMs).toISOString()])),
  } : null;
  return {
    decision, window, answer, chosen, usable, deadlines, indicesByRole, tracker, marker,
  };
};

/**
 * A student checks or uses a Late Pass on one assignment.
 *
 *   assess({ assignment, classId }) → { assignedToClass, isAssessment, indicesByRole: { classwork: [], practice: [], warmup: [], dol: [] } }
 *     the facts only the functions runtime can compute from the assignment
 *   readOpenReview({ classId, studentId, assignmentId }) → boolean
 *     an open integrity review on this work (integrityReviewHolds.mjs); read
 *     before the transaction: a review opened a moment later is the same race
 *     the TEAMS sync already accepts
 */
export async function spendLatePass(db, {
  studentId,
  assignmentId,
  assess,
  readOpenReview = async () => false,
  check = false,
  nowMs = Date.now(),
} = {}) {
  const student = text(studentId, 64);
  const assignmentKey = text(assignmentId);
  if (!student) fail('permission-denied', 'Sign in as a student to use a Late Pass.');
  if (!assignmentKey) fail('invalid-argument', 'Choose an assignment.');
  if (typeof assess !== 'function') throw new TypeError('spendLatePass needs an assignment assessor.');

  const gradeRef = db.collection('grades').doc(student);
  const firstGrade = await gradeRef.get();
  const firstClassId = firstGrade.exists ? text(firstGrade.data()?.classId, 120) : '';
  const integrityReview = firstClassId
    ? Boolean(await readOpenReview({ classId: firstClassId, studentId: student, assignmentId: assignmentKey }))
    : false;
  const districtStamp = districtStamper();

  return db.runTransaction(async (transaction) => {
    const assignmentRef = db.collection('assignments').doc(assignmentKey);
    const overrideRef = db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(student, assignmentKey));
    const [gradeSnap, assignmentSnap, overrideSnap] = await Promise.all([
      transaction.get(gradeRef), transaction.get(assignmentRef), transaction.get(overrideRef),
    ]);
    if (!gradeSnap.exists) fail('not-found', 'Your student record was not found.');
    const gradeData = gradeSnap.data() || {};
    const classId = text(gradeData.classId, 120);
    if (!classId) fail('failed-precondition', 'You are not in a class right now.');
    if (!assignmentSnap.exists) fail('not-found', 'That assignment was not found.');
    const assignment = { id: assignmentSnap.id, ...assignmentSnap.data() };
    const existingPrivate = overrideSnap.exists ? overrideSnap.data() : null;

    const useId = latePassUseId({ studentId: student, classId, assignmentId: assignmentKey });
    const useRef = db.collection(LATE_PASS_USES_COLLECTION).doc(useId);
    const waiverRef = db.collection('classPointRewardRedemptions')
      .doc(practicePassRedemptionId({ studentId: student, classId, assignmentId: assignmentKey, rewardCode: PRACTICE_PASS_REWARD_CODE }));
    const [useSnap, waiverSnap, classSnap, policySnap, syncSnap, periodsSnap, opensSnap, storageSnap, passesSnap, usesSnap] = await Promise.all([
      transaction.get(useRef),
      transaction.get(waiverRef),
      transaction.get(db.collection('classes').doc(classId)),
      transaction.get(db.collection(LATE_PASS_POLICIES_COLLECTION).doc(classId)),
      transaction.get(db.collection('teamsSyncClasses').doc(classId)),
      sharedSettingsDocs(db).txGet(transaction, 'gradingPeriods'),
      transaction.get(gradeRef.collection(REVIEW_MY_WORK_OPENS_COLLECTION).doc(assignmentKey.replace(/\//g, '_'))),
      transaction.get(db.collection('platformFlags').doc(OVERRIDE_STORAGE_FLAG)),
      transaction.get(db.collection(REWARD_GRANTS_COLLECTION)
        .where('studentId', '==', student)
        .where('classId', '==', classId)
        .where('rewardCode', '==', LATE_PASS_REWARD_CODE)
        .where('status', '==', REWARD_GRANT_STATUS.AVAILABLE)),
      transaction.get(db.collection(LATE_PASS_USES_COLLECTION)
        .where('studentId', '==', student)
        .where('classId', '==', classId)),
    ]);
    const existing = useSnap.exists ? useSnap.data() : null;

    // The same assignment again (a double click, a second tab, a retry):
    // the window it opened stands, and nothing more is spent. With a second
    // use allowed (latePassPerAssignment 2), only while that window is still
    // open: after it, a use is a real second use, decided by the rules below.
    const replay = isActiveLatePassUse(existing)
      && (latePassPerAssignment(policySnap.exists ? policySnap.data() : null) <= 1 || latePassWindowOpen(existing, nowMs));
    if (replay && !check) {
      return { outcome: 'alreadyUsed', replay: true, useId, use: existing };
    }

    const classRecord = classSnap.exists ? { classId: classSnap.id, ...classSnap.data() } : null;
    if (classRecord && !text(classRecord.teacherOfRecord)) {
      fail('failed-precondition', "This class's roster is out of sync. Ask your teacher.");
    }
    const consistency = authorizeClassPointsActor({
      isRootAdmin: false, teacherEmail: classRecord?.teacherOfRecord, classRecord, studentRecord: gradeData, requestedClassId: classId,
    });
    if (!consistency.authorized) fail(consistency.reason, consistency.message);

    const facts = assess({ assignment, classId }) || {};
    const held = passesSnap.docs.map((entry) => ({ grantId: entry.id, ...entry.data() }));
    const {
      decision, window, answer, chosen, deadlines, indicesByRole, tracker, marker,
    } = decideLatePassUse({
      assignment,
      gradeData,
      studentId: student,
      facts,
      existingOverride: existingPrivate,
      existingUse: existing,
      practicePassRedemption: waiverSnap.exists ? waiverSnap.data() : null,
      policy: policySnap.exists ? policySnap.data() : null,
      syncState: syncSnap.exists ? syncSnap.data() : null,
      periods: periodsSnap.exists ? periodsSnap.data() : null,
      solutionsViewed: opensSnap.exists,
      integrityReview,
      grants: held,
      uses: usesSnap.docs.map((entry) => entry.data() || {}),
      nowMs,
    });
    if (check) return { outcome: 'checked', ...answer };
    if (!decision.eligible) fail('failed-precondition', decision.message, { reason: decision.code });

    if (!chosen) fail('failed-precondition', 'You have no Late Passes left.', { reason: 'no-pass' });
    const at = new Date(nowMs).toISOString();
    const title = text(assignment.title, 140) || 'this assignment';
    const grantPlan = planGrantTransition(chosen, {
      to: REWARD_GRANT_STATUS.REDEEMED,
      at,
      actor: { type: 'student' },
      redemption: { redemptionId: useId, targetKind: getRewardDefinition(LATE_PASS_REWARD_CODE).redeemsAgainst, targetId: assignmentKey, targetLabel: title },
    }, nowMs);
    if (grantPlan.outcome !== GRANT_OUTCOME.APPLY) fail('failed-precondition', grantPlan.message, { reason: grantPlan.code });

    const lateDueAt = new Date(window.lateDueAtMs).toISOString();
    const authorization = overrideAuthorizationContext({ existing: existingPrivate, studentId: student, classRecord, student: gradeData });
    const overridePlan = planStudentOverrideChange({
      assignmentId: assignmentKey,
      assignment,
      studentId: student,
      existingPrivate,
      change: {
        kind: OVERRIDE_CHANGE.LATE_PASS,
        lateDueAt,
        // What the Warm-Up and exit ticket keep (N3): the cutoff before the pass.
        cutoffBefore: deadlines.finalCloseAtMs === null ? null : new Date(deadlines.finalCloseAtMs).toISOString(),
        ...(marker ? { choices: marker } : {}),
        reason: 'late-pass',
      },
      authorization,
      actor: { role: 'student' },
      nowMs,
      storageMode: resolveOverrideStorageMode(storageSnap.exists ? storageSnap.data() : null),
    });
    const teachers = classPointsAuthorizationContext({ classRecord, existingRecord: existing, studentRecord: gradeData });
    const reopenedIndices = decision.reopens.flatMap((role) => indicesByRole[role] || []);
    const use = {
      schemaVersion: LATE_PASS_USE_SCHEMA_VERSION,
      useId,
      studentId: student,
      classId,
      assignmentId: assignmentKey,
      assignmentTitle: title,
      status: LATE_PASS_USE_STATUS.REDEEMED,
      grantId: chosen.grantId,
      usedAt: at,
      windowEndsAt: new Date(window.windowEndsAtMs).toISOString(),
      cutoffBefore: deadlines.finalCloseAtMs === null ? null : new Date(deadlines.finalCloseAtMs).toISOString(),
      reopens: decision.reopens,
      creditBefore: creditSnapshot(tracker, reopenedIndices),
      ...(latePassChoicesOn() ? { gives: answer.gives } : {}),
      markingPeriodId: text(assignment?.gradingPeriod?.id, 120) || null,
      reversal: null,
      previousUses: existing ? [...(Array.isArray(existing.previousUses) ? existing.previousUses : []), summarizeUse(existing)] : [],
      originTeacherEmail: teachers.originTeacherEmail,
      authorizedTeacherEmails: teachers.authorizedTeacherEmails,
    };

    const stamp = FieldValue.serverTimestamp();
    const chosenStored = passesSnap.docs.find((entry) => entry.id === chosen.grantId);
    transaction.set(db.collection(REWARD_GRANTS_COLLECTION).doc(chosen.grantId), districtStamp(db.collection(REWARD_GRANTS_COLLECTION).doc(chosen.grantId), { ...grantPlan.next, updatedAt: stamp }, { stored: chosenStored }));
    transaction.set(useRef, districtStamp(useRef, { ...use, updatedAt: stamp }, { stored: useSnap }));
    transaction.set(overrideRef, districtStamp(overrideRef, { ...overridePlan.record, updatedAt: stamp }, { stored: overrideSnap }));
    transaction.set(gradeRef.collection(ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION).doc(overridePlan.eventId), districtStamp(gradeRef.collection(ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION).doc(overridePlan.eventId), { ...overridePlan.event, at: stamp }));
    applySharedWrites(transaction, assignmentRef, overridePlan.sharedWrites);
    // Full credit is what a Late Pass is: what was done late in its sections gets its points back.
    if (latePassChoicesOn()) returnLatePoints({ transaction, gradeRef, gradeData, assignment, untilMsOf: () => nowMs, onlyIndices: reopenedIndices });
    // Lazy expiry, as the Practice Pass does: passes past their end are recorded in the same commit.
    grantsDueToExpire(held, nowMs).forEach((stale) => {
      const expiry = planGrantTransition(stale, { to: REWARD_GRANT_STATUS.EXPIRED, at: grantExpiryTime(stale) }, nowMs);
      const staleStored = passesSnap.docs.find((entry) => entry.id === stale.grantId);
      if (expiry.outcome === GRANT_OUTCOME.APPLY) transaction.set(db.collection(REWARD_GRANTS_COLLECTION).doc(stale.grantId), districtStamp(db.collection(REWARD_GRANTS_COLLECTION).doc(stale.grantId), { ...expiry.next, updatedAt: stamp }, { stored: staleStored }));
    });
    return { outcome: 'used', replay: false, useId, use, grantId: chosen.grantId, ...answer };
  });
}

/*
 * What an earlier use keeps when a later one overwrites its document. An
 * undone use keeps what it always kept. A use that stands (only a second use
 * keeps one: latePassPerAssignment 2) also keeps what its teacher reads:
 * which sections it reopened, and what they had earned before it, so "before
 * and after" and "finished in time" are still its own.
 */
const summarizeUse = (use = {}) => ({
  grantId: text(use.grantId) || null,
  usedAt: use.usedAt || null,
  windowEndsAt: use.windowEndsAt || null,
  status: text(use.status) || null,
  reversal: use.reversal || null,
  ...(isActiveLatePassUse(use) ? {
    reopens: Array.isArray(use.reopens) ? use.reopens : [],
    creditBefore: isObject(use.creditBefore) ? use.creditBefore : {},
    markingPeriodId: use.markingPeriodId || null,
  } : {}),
  // Ended early by the student (finishLatePass): kept with it, only when it was.
  ...(use.finishedEarlyAt ? { finishedEarlyAt: use.finishedEarlyAt, originalWindowEndsAt: use.originalWindowEndsAt || null } : {}),
});

/**
 * Each use on a document as its teacher reads it, newest first: the
 * document's own, then each earlier use on it that stands. An earlier use is
 * `earlier: true`, and cannot be undone on its own (an undo acts on the
 * document's own use). With the default of one use per assignment, a document
 * has no standing earlier use, and this is one entry, as before.
 */
export const describeLatePassUsesForTeacher = (use = {}, gradeData = null, nowMs = Date.now()) => [
  describeLatePassUseForTeacher(use, gradeData, nowMs),
  ...standingEarlierUses(use).slice().reverse().map((entry) => ({
    ...describeLatePassUseForTeacher({
      ...entry,
      useId: use.useId,
      assignmentId: use.assignmentId,
      assignmentTitle: use.assignmentTitle,
    }, gradeData, nowMs),
    earlier: true,
  })),
];

/** The shared-copy writes the override plan asks for (gradingFunctions.js applySharedCopyWrites, restated: functions/shared cannot load it). */
const applySharedWrites = (transaction, ref, writes = []) => {
  if (!writes.length) return;
  // FieldPath segments, never a dotted string: a student id may hold a dot.
  const fieldsAndValues = [];
  writes.forEach(({ op, path, value }) => {
    const fieldPath = new FieldPath(...path);
    if (op === 'delete') fieldsAndValues.push(fieldPath, FieldValue.delete());
    else if (op === 'arrayRemove') fieldsAndValues.push(fieldPath, FieldValue.arrayRemove(value));
    else fieldsAndValues.push(fieldPath, value);
  });
  transaction.update(ref, ...fieldsAndValues);
};

/**
 * When a pass given back by an undo expires. A pass from the owner's grant
 * (`source.type: 'program'`), or one given back for it (`source.expiryFixed`),
 * keeps its own expiry, the end of the marking period, and is never
 * stretched past it (review finding S1); any other pass
 * expires when it did or at least 7 days from now. No expiry stays none.
 */
/** A pass from the owner's grant, or one given back for it: its expiry never moves. */
export const latePassExpiryFixed = (grant = null) => text(grant?.source?.type) === REWARD_SOURCE.PROGRAM || grant?.source?.expiryFixed === true;

export const restoredLatePassExpiry = (spent = null, nowMs) => {
  const original = toMs(spent?.expiresAt);
  if (original === null) return null;
  if (latePassExpiryFixed(spent)) return new Date(original).toISOString();
  return new Date(Math.max(original, nowMs + RESTORED_PASS_MIN_DAYS * DAY_MS)).toISOString();
};

/**
 * A teacher undoes a Late Pass use: the pass comes back as a `restored`
 * grant (restoredLatePassExpiry). The window is not shortened (see the
 * header) and work done in it stands.
 */
export async function undoLatePassUse(db, {
  useId,
  reason,
  teacher = {},
  nowMs = Date.now(),
} = {}) {
  const id = text(useId);
  const why = text(reason, 300);
  if (!id) fail('invalid-argument', 'Choose a Late Pass use.');
  if (!why) fail('invalid-argument', 'Say why, for the student.');
  const teacherEmail = text(teacher.email).toLowerCase();
  if (!teacherEmail) fail('permission-denied', 'A verified teacher email is required.');
  const useRef = db.collection(LATE_PASS_USES_COLLECTION).doc(id);
  const districtStamp = districtStamper();
  return db.runTransaction(async (transaction) => {
    const useSnap = await transaction.get(useRef);
    if (!useSnap.exists) fail('not-found', 'That Late Pass use was not found.');
    const use = useSnap.data() || {};
    const [classSnap, gradeSnap, spentSnap] = await Promise.all([
      transaction.get(db.collection('classes').doc(text(use.classId))),
      transaction.get(db.collection('grades').doc(text(use.studentId))),
      use.grantId ? transaction.get(db.collection(REWARD_GRANTS_COLLECTION).doc(text(use.grantId))) : Promise.resolve(null),
    ]);
    const classRecord = classSnap.exists ? { classId: classSnap.id, ...classSnap.data() } : null;
    const decision = authorizeClassPointsActor({
      isRootAdmin: teacher.isRootAdmin === true,
      teacherEmail,
      classRecord,
      studentRecord: gradeSnap.exists ? gradeSnap.data() : null,
      requestedClassId: text(use.classId),
    });
    if (!decision.authorized) fail(decision.reason, decision.message);
    if (!isActiveLatePassUse(use)) return { outcome: 'alreadyUndone', replay: true, useId: id, use };

    const at = new Date(nowMs).toISOString();
    const cycle = Array.isArray(use.previousUses) ? use.previousUses.length : 0;
    const spent = spentSnap?.exists ? spentSnap.data() : null;
    const restoredId = restoredLatePassGrantId(id, cycle);
    const authorization = classPointsAuthorizationContext({ classRecord, existingRecord: use, studentRecord: gradeSnap.data() });
    const restored = buildRewardGrant({
      grantId: restoredId,
      rewardCode: LATE_PASS_REWARD_CODE,
      studentId: use.studentId,
      classId: use.classId,
      source: { type: REWARD_SOURCE.RESTORED, id, restoresGrantId: text(use.grantId), expiryFixed: latePassExpiryFixed(spent) },
      awardedAt: at,
      expiresAt: restoredLatePassExpiry(spent, nowMs),
      originTeacherEmail: authorization.originTeacherEmail,
      authorizedTeacherEmails: authorization.authorizedTeacherEmails,
      actor: { type: 'teacher', email: teacherEmail },
      note: why,
    });
    const next = {
      ...use,
      status: LATE_PASS_USE_STATUS.REVERSED,
      reversal: { at, actorEmail: teacherEmail, reason: why, restoredGrantId: restoredId },
      updatedAt: FieldValue.serverTimestamp(),
    };
    transaction.set(useRef, districtStamp(useRef, next, { stored: useSnap }));
    transaction.set(db.collection(REWARD_GRANTS_COLLECTION).doc(restoredId), districtStamp(db.collection(REWARD_GRANTS_COLLECTION).doc(restoredId), { ...restored, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() }));
    return { outcome: 'undone', replay: false, useId: id, restoredGrantId: restoredId };
  });
}

/*
 * THE STUDENT ENDS THEIR LATE PASS EARLY (LP2, owner 2026-12-18, "Build
 * finishLatePass"; docs/plans/2026-12-18-five-classroom-faults.md, section 2).
 *
 * One transaction, the student's own use only (the student comes from the
 * verified token; the callable never takes one from the request):
 *   latePassUses/{lpu_…}            windowEndsAt = now; finishedEarlyAt = now;
 *                                   originalWindowEndsAt = the old end. Still
 *                                   redeemed: the pass was spent and the use stands.
 *   studentAssignmentOverrides/{…}  lateDueAt = the cutoff before the pass when
 *                                   that is later than now, else now
 *                                   (LATE_PASS_FINISHED_CHANGE: written as given)
 *   assignments/{id}                the shared copy, mirrored in the same commit
 *                                   while it is mirrored, so "the later one
 *                                   wins" has nothing later to pick
 *   grades/{sid}/assignmentOverrideEvents/{…}   the staff history
 *
 * Nothing touches a grade: per-question best credit only rises, and what was
 * done stands. Nothing is given back (plan line 336). The weekly limit counts
 * a use by when it started, so it is unchanged; "one open at a time" reads
 * windowEndsAt, so the next pass may start at once. A teacher may still undo
 * the use afterwards, which gives the pass back as before.
 *
 * Allowed always, at 100 too. A second press is a replay: it writes nothing.
 * The Classroom return is queued by the callable after the commit
 * (functions/lib/latePassFinishReturn.js).
 *
 * THE OLD-TAB CASE, while the shared copy is mirrored: a teacher's tab from
 * before this release that saves the assignment's per-student settings can
 * write the old cutoff back onto the shared copy, and the merge then reopens
 * the work. Only until `originalWindowEndsAt`: that old cutoff is the latest
 * a stale tab can hold. A student's tab cannot write an assignment. Once
 * `sharedRetired` is true, there is no shared copy to write back.
 */
export async function finishLatePass(db, {
  studentId,
  assignmentId,
  nowMs = Date.now(),
  enabled = LATE_PASS_FINISH,
} = {}) {
  if (enabled !== true) fail('failed-precondition', 'Ending a Late Pass early is not turned on.', { reason: 'switched-off' });
  const student = text(studentId, 64);
  const assignmentKey = text(assignmentId);
  if (!student) fail('permission-denied', 'Sign in as a student to end a Late Pass.');
  if (!assignmentKey) fail('invalid-argument', 'Choose an assignment.');
  const gradeRef = db.collection('grades').doc(student);
  const districtStamp = districtStamper();

  return db.runTransaction(async (transaction) => {
    const assignmentRef = db.collection('assignments').doc(assignmentKey);
    const overrideRef = db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(student, assignmentKey));
    const [gradeSnap, assignmentSnap, overrideSnap, storageSnap] = await Promise.all([
      transaction.get(gradeRef), transaction.get(assignmentRef), transaction.get(overrideRef),
      transaction.get(db.collection('platformFlags').doc(OVERRIDE_STORAGE_FLAG)),
    ]);
    if (!gradeSnap.exists) fail('not-found', 'Your student record was not found.');
    const gradeData = gradeSnap.data() || {};
    const classId = text(gradeData.classId, 120);
    if (!classId) fail('failed-precondition', 'You are not in a class right now.');
    const useId = latePassUseId({ studentId: student, classId, assignmentId: assignmentKey });
    const useRef = db.collection(LATE_PASS_USES_COLLECTION).doc(useId);
    const [useSnap, classSnap] = await Promise.all([transaction.get(useRef), transaction.get(db.collection('classes').doc(classId))]);
    const use = useSnap.exists ? useSnap.data() || {} : null;
    if (!use || text(use.studentId) !== student || text(use.classId) !== classId) {
      fail('not-found', 'You have no Late Pass on this assignment.', { reason: 'no-use' });
    }
    // A second press, a second tab, a retry: the window already ended here.
    if (use.finishedEarlyAt) return { outcome: 'alreadyFinished', replay: true, useId, finishedAt: use.finishedEarlyAt };
    if (!latePassWindowOpen(use, nowMs)) fail('failed-precondition', 'This Late Pass has already ended.', { reason: 'not-open' });
    if (!assignmentSnap.exists) fail('not-found', 'That assignment was not found.');

    const classRecord = classSnap.exists ? { classId: classSnap.id, ...classSnap.data() } : null;
    if (classRecord && !text(classRecord.teacherOfRecord)) {
      fail('failed-precondition', "This class's roster is out of sync. Ask your teacher.");
    }
    const consistency = authorizeClassPointsActor({
      isRootAdmin: false, teacherEmail: classRecord?.teacherOfRecord, classRecord, studentRecord: gradeData, requestedClassId: classId,
    });
    if (!consistency.authorized) fail(consistency.reason, consistency.message);

    const assignment = { id: assignmentSnap.id, ...assignmentSnap.data() };
    const existingPrivate = overrideSnap.exists ? overrideSnap.data() : null;
    const at = new Date(nowMs).toISOString();
    const before = toMs(use.cutoffBefore);
    const lateDueAt = new Date(before !== null && before > nowMs ? before : nowMs).toISOString();
    const overridePlan = planStudentOverrideChange({
      assignmentId: assignmentKey,
      assignment,
      studentId: student,
      existingPrivate,
      change: { kind: LATE_PASS_FINISHED_CHANGE, lateDueAt, reason: 'late-pass-finished' },
      authorization: overrideAuthorizationContext({ existing: existingPrivate, studentId: student, classRecord, student: gradeData }),
      actor: { role: 'student' },
      nowMs,
      storageMode: resolveOverrideStorageMode(storageSnap.exists ? storageSnap.data() : null),
    });
    const next = {
      ...use,
      windowEndsAt: at,
      finishedEarlyAt: at,
      originalWindowEndsAt: use.windowEndsAt || null,
      updatedAt: FieldValue.serverTimestamp(),
    };
    const stamp = FieldValue.serverTimestamp();
    transaction.set(useRef, districtStamp(useRef, next, { stored: useSnap }));
    transaction.set(overrideRef, districtStamp(overrideRef, { ...overridePlan.record, updatedAt: stamp }, { stored: overrideSnap }));
    transaction.set(gradeRef.collection(ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION).doc(overridePlan.eventId), districtStamp(gradeRef.collection(ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION).doc(overridePlan.eventId), { ...overridePlan.event, at: stamp }));
    applySharedWrites(transaction, assignmentRef, overridePlan.sharedWrites);
    return {
      outcome: 'finished',
      replay: false,
      useId,
      finishedAt: at,
      windowEndsAt: at,
      lateDueAt,
    };
  });
}

/** Is a Late Pass window open on this assignment for this student? Read by the Practice Pass (plan Q6). */
export const latePassWindowOpen = (use, nowMs) => isActiveLatePassUse(use) && (toMs(use.windowEndsAt) ?? 0) > Number(nowMs);


/* =========================================================================
 * THE TEACHER'S SIDE (plan phase 4, Q8): the class settings, each use as the
 * teacher reads it, and the class line in the gradebook. Every one of these
 * is checked here, on the server: the class's teacher of record (or the root
 * administrator), never only a hidden button. None of them changes a grade.
 * ========================================================================= */

/** What a teacher may set per class. Price is not among them: not sold (owner, 2026-12-04, question 1). */
export const LATE_PASS_POLICY_LIMITS = Object.freeze({
  openAtOnce: Object.freeze({ min: 1, max: 4 }),
  perWeek: Object.freeze({ min: 1, max: 7 }),
  perAssignment: Object.freeze({ min: 1, max: LATE_PASS_PER_ASSIGNMENT_MAX }),
});

/**
 * The class's teacher of record, or the root administrator: the check the
 * class reward catalog makes (functions/lib/classRewardStore.js
 * authorizeClassTeacher), restated because functions/shared cannot load lib.
 */
export const authorizeLatePassClassTeacher = ({ classRecord, teacher = {}, allowArchived = false } = {}) => {
  if (!classRecord) fail('not-found', 'That class was not found.');
  if (teacher.isRootAdmin === true) return;
  if (classRecord.status === 'archived' && !allowArchived) fail('failed-precondition', 'That class is archived. Its Late Pass settings can no longer be changed.');
  const ofRecord = text(classRecord.teacherOfRecord).toLowerCase();
  if (!ofRecord || text(teacher.email).toLowerCase() !== ofRecord) {
    fail('permission-denied', "Only this class's teacher of record can do that.");
  }
};

const wholeIn = (value, { min, max }, words) => {
  const number = typeof value === 'number' ? value : NaN;
  if (!Number.isInteger(number) || number < min || number > max) fail('invalid-argument', `${words} must be a whole number from ${min} to ${max}.`);
  return number;
};

/**
 * A teacher saves the class's Late Pass settings: on or off, how many may be
 * open at once, how many a week. Read at the moment a pass is used, so a
 * change never touches a window already open or a pass already spent.
 *
 * `perAssignment` (LP1, owner 2026-12-18: "at most two, as a class
 * setting"): how many uses one assignment may take, 1 or 2; any other value
 * is refused. Left out (undefined), the class's stored value is kept, and a
 * class that never stored one stores none: its document, and this answer,
 * are exactly what they were before the setting existed (latePass.mjs reads
 * no value as 1).
 *
 * `choices` (latePassChoices.mjs: `does`, `hours`, `opens`) work the same way:
 * given, they are checked; left out, what the class stored is kept. Ignored
 * while LATE_PASS_CHOICES is off.
 */
export async function setLatePassClassPolicy(db, {
  classId,
  enabled,
  openAtOnce,
  perWeek,
  perAssignment = undefined,
  choices = {},
  pricePoints = null,
  teacher = {},
  nowMs = Date.now(),
} = {}) {
  const cls = text(classId, 120);
  if (!cls) fail('invalid-argument', 'Choose a class.');
  if (typeof enabled !== 'boolean') fail('invalid-argument', 'Say whether Late Passes are on or off.');
  const open = wholeIn(openAtOnce, LATE_PASS_POLICY_LIMITS.openAtOnce, 'Open at once');
  const week = wholeIn(perWeek, LATE_PASS_POLICY_LIMITS.perWeek, 'A week');
  const perAssignmentGiven = perAssignment !== undefined;
  const uses = perAssignmentGiven ? wholeIn(perAssignment, LATE_PASS_POLICY_LIMITS.perAssignment, 'Uses on one assignment') : null;
  if (pricePoints !== null && pricePoints !== undefined) fail('invalid-argument', 'Late Passes are not sold for Class Points.');
  const given = latePassChoicesOn() ? choices : {};
  Object.entries(given).forEach(([key, value]) => {
    if (!latePassChoiceAllowed(key, value)) fail('invalid-argument', 'That is not one of the Late Pass choices.');
  });
  const teacherEmail = text(teacher.email).toLowerCase();
  if (!teacherEmail) fail('permission-denied', 'A verified teacher email is required.');
  const classRef = db.collection('classes').doc(cls);
  const policyRef = db.collection(LATE_PASS_POLICIES_COLLECTION).doc(cls);
  const districtStamp = districtStamper();
  return db.runTransaction(async (transaction) => {
    const [classSnap, policySnap] = await Promise.all([transaction.get(classRef), transaction.get(policyRef)]);
    authorizeLatePassClassTeacher({ classRecord: classSnap.exists ? classSnap.data() : null, teacher: { ...teacher, email: teacherEmail } });
    const previous = policySnap.exists ? policySnap.data() || {} : {};
    // Given, or kept from what the class stored (only a value the rules read: 1 or 2).
    const keptUses = Number.isInteger(previous.perAssignment) && previous.perAssignment >= LATE_PASS_POLICY_LIMITS.perAssignment.min
      && previous.perAssignment <= LATE_PASS_POLICY_LIMITS.perAssignment.max ? previous.perAssignment : null;
    const perAssignmentSaved = perAssignmentGiven ? uses : keptUses;
    const choicesSaved = Object.fromEntries(LATE_PASS_CHOICE_KEYS
      .map((key) => [key, given[key] ?? previous[key]])
      .filter(([key, value]) => latePassChoiceAllowed(key, value)));
    const policy = {
      schemaVersion: 1,
      classId: cls,
      enabled,
      openAtOnce: open,
      perWeek: week,
      ...(perAssignmentSaved === null ? {} : { perAssignment: perAssignmentSaved }),
      ...choicesSaved,
      pricePoints: null,
      revision: (Number(previous.revision) || 0) + 1,
      updatedAt: new Date(nowMs).toISOString(),
      updatedByEmail: teacherEmail,
    };
    transaction.set(policyRef, districtStamp(policyRef, policy, { stored: policySnap }));
    return {
      outcome: 'saved',
      policy: {
        ...normalizeLatePassPolicy(policy),
        revision: policy.revision,
        ...(perAssignmentSaved === null ? {} : { perAssignment: perAssignmentSaved }),
        ...choicesSaved,
      },
    };
  });
}

/** Where a use stands, for its teacher. */
export const LATE_PASS_USE_STATE = Object.freeze({
  OPEN: 'open',
  FINISHED: 'finished',
  UNFINISHED: 'unfinished',
  NOTHING: 'nothing',
  UNDONE: 'undone',
});

const averageOf = (values) => (values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null);

/**
 * One use as the teacher reads it, from the use and the student's grade
 * record (no other read). "Before" is what the reopened questions had earned
 * when the pass was used (the use's own snapshot); "after" is what they have
 * now, never below before (keep-higher, plan Q5).
 *
 * FINISHED IN TIME: the window has ended, every reopened question has an
 * answer, and at least one was answered inside the window. Work is refused
 * after the cutoff, so an answer there now was given before it.
 */
export const describeLatePassUseForTeacher = (use = {}, gradeData = null, nowMs = Date.now()) => {
  const assignmentId = text(use.assignmentId);
  const before = isObject(use.creditBefore) ? use.creditBefore : {};
  const indices = Object.keys(before);
  const tracker = gradeData?.gradesByAssignment?.[assignmentId] || {};
  const usedAtMs = toMs(use.usedAt);
  const windowEndsAtMs = toMs(use.windowEndsAt);
  const records = indices.map((index) => normalizeQuestionRecord(tracker?.[index]));
  const beforeCredits = indices.map((index) => Math.max(0, Math.min(100, Number(before[index]) || 0)));
  const afterCredits = records.map((record, position) => Math.max(beforeCredits[position], Math.round(getQuestionCredit(record) * 100)));
  const answeredAll = records.length > 0 && records.every((record) => record.status && record.status !== 'unattempted');
  const workedInWindow = usedAtMs !== null && windowEndsAtMs !== null && records.some((record) => {
    const at = toMs(record.lastAttemptAt);
    return at !== null && at >= usedAtMs && at <= windowEndsAtMs;
  }) || (use.gives === LATE_PASS_DOES.FULL_CREDIT && afterCredits.some((credit, position) => credit > beforeCredits[position]));
  const active = isActiveLatePassUse(use);
  let state;
  if (!active) state = LATE_PASS_USE_STATE.UNDONE;
  else if (windowEndsAtMs !== null && windowEndsAtMs > Number(nowMs)) state = LATE_PASS_USE_STATE.OPEN;
  else if (answeredAll && workedInWindow) state = LATE_PASS_USE_STATE.FINISHED;
  else if (workedInWindow) state = LATE_PASS_USE_STATE.UNFINISHED;
  else state = LATE_PASS_USE_STATE.NOTHING;
  return {
    useId: text(use.useId),
    assignmentId,
    assignmentTitle: text(use.assignmentTitle, 140) || 'Assignment',
    usedAt: use.usedAt || null,
    windowEndsAt: use.windowEndsAt || null,
    reopens: Array.isArray(use.reopens) ? use.reopens : [],
    beforePercent: averageOf(beforeCredits),
    afterPercent: averageOf(afterCredits),
    state,
    reversal: use.reversal || null,
    markingPeriodId: use.markingPeriodId || null,
    // The student ended it early (finishLatePass): only when they did.
    ...(use.finishedEarlyAt ? { finishedEarlyAt: use.finishedEarlyAt } : {}),
  };
};

/**
 * The class line in the gradebook: Late Passes used this marking period, and
 * how many were finished in time. A use counts in the current marking period
 * when its assignment was stamped with it, or not stamped at all (the rule
 * latePassInCurrentMarkingPeriod reads). Undone uses are not counted: the
 * pass went back.
 *
 * Reads: the class, the marking periods, the class's uses (one equality
 * query), and the grade record of each student who used one.
 */
export async function loadLatePassClassSummary(db, { classId, teacher = {}, nowMs = Date.now() } = {}) {
  const cls = text(classId, 120);
  if (!cls) fail('invalid-argument', 'Choose a class.');
  const teacherEmail = text(teacher.email).toLowerCase();
  if (!teacherEmail) fail('permission-denied', 'A verified teacher email is required.');
  const [classSnap, periodsSnap] = await Promise.all([
    db.collection('classes').doc(cls).get(),
    sharedSettingsDocs(db).get('gradingPeriods'),
  ]);
  authorizeLatePassClassTeacher({ classRecord: classSnap.exists ? classSnap.data() : null, teacher: { ...teacher, email: teacherEmail }, allowArchived: true });
  const settings = periodsSnap.exists ? periodsSnap.data() : null;
  const usesSnap = await db.collection(LATE_PASS_USES_COLLECTION).where('classId', '==', cls).get();
  // Each use that stands, the earlier ones on a document included (a second
  // use on one assignment is a second use here too).
  const uses = usesSnap.docs.map((entry) => ({ useId: entry.id, ...entry.data() }))
    .flatMap((use) => [
      ...(isActiveLatePassUse(use) ? [use] : []),
      ...standingEarlierUses(use).map((entry) => ({ ...entry, useId: use.useId, studentId: use.studentId, assignmentId: use.assignmentId, assignmentTitle: use.assignmentTitle })),
    ])
    .filter((use) => latePassInCurrentMarkingPeriod(use.markingPeriodId ? { gradingPeriod: { id: use.markingPeriodId } } : null, settings));
  const studentIds = [...new Set(uses.map((use) => text(use.studentId)).filter(Boolean))];
  const gradeSnaps = await Promise.all(studentIds.map((id) => db.collection('grades').doc(id).get()));
  const grades = new Map(gradeSnaps.map((entry, index) => [studentIds[index], entry.exists ? entry.data() : null]));
  const described = uses.map((use) => describeLatePassUseForTeacher(use, grades.get(text(use.studentId)), nowMs));
  const count = (state) => described.filter((use) => use.state === state).length;
  return {
    classId: cls,
    used: described.length,
    finishedInTime: count(LATE_PASS_USE_STATE.FINISHED),
    open: count(LATE_PASS_USE_STATE.OPEN),
    students: studentIds.length,
  };
}


/* =========================================================================
 * THE TEACHER ALLOWS A LATE PASS AFTER THE SOLUTIONS WERE SEEN (owner,
 * 2026-12-09).
 *
 * Review My Work records the first time it shows a student the worked
 * solutions of a closed assignment (grades/{sid}/reviewMyWorkOpens/{aid},
 * functions/lib/reviewMyWork.js), and a Late Pass is refused on that work
 * from then on (latePass.mjs SOLUTIONS_VIEWED). Students opened the solutions
 * without knowing it cost them the pass, and nothing let their teacher say
 * "use it anyway".
 *
 * `allowLatePassAfterSolutions` is that decision, for one student and one
 * assignment. It removes the record, so every reader of it (the use, the
 * confirm step's check, the TEAMS card's step, "With your passes") answers as
 * if the solutions had not been opened, and it keeps who allowed it and when
 * in grades/{sid}/latePassSolutionUnlocks/{aid} (server-only: firestore.rules
 * denies what it does not name).
 *
 * IT LIFTS ONLY THIS ONE LOCK. A test, an integrity zero or review, a grade
 * the teacher set, the weekly limit and "one open at a time" are decided as
 * before, by the same rules. It spends nothing and reopens nothing: the
 * student still uses their own pass. If the student opens the solutions
 * again, the lock is written again.
 * ========================================================================= */

export { LATE_PASS_SOLUTION_UNLOCKS_COLLECTION };
/** How many locks and unlocks a teacher is shown for one student (most recent first). */
export const LATE_PASS_SOLUTION_LOCKS_SHOWN = 30;
const UNLOCK_HISTORY_KEPT = 20;
/** The id Review My Work's record has for an assignment (spendLatePass reads it the same way). */
const reviewOpenDocId = (assignmentId) => text(assignmentId).replace(/\//g, '_');

export async function allowLatePassAfterSolutions(db, {
  studentId,
  classId,
  assignmentId,
  teacher = {},
  nowMs = Date.now(),
} = {}) {
  const student = text(studentId, 64);
  const cls = text(classId, 120);
  const assignmentKey = text(assignmentId);
  if (!student || !cls) fail('invalid-argument', 'Choose a student and a class.');
  if (!assignmentKey || assignmentKey.includes('/')) fail('invalid-argument', 'Choose an assignment.');
  const teacherEmail = text(teacher.email).toLowerCase();
  if (!teacherEmail) fail('permission-denied', 'A verified teacher email is required.');
  const gradeRef = db.collection('grades').doc(student);
  const lockRef = gradeRef.collection(REVIEW_MY_WORK_OPENS_COLLECTION).doc(reviewOpenDocId(assignmentKey));
  const unlockRef = gradeRef.collection(LATE_PASS_SOLUTION_UNLOCKS_COLLECTION).doc(reviewOpenDocId(assignmentKey));
  const districtStamp = districtStamper();
  return db.runTransaction(async (transaction) => {
    const [classSnap, gradeSnap, lockSnap, unlockSnap] = await Promise.all([
      transaction.get(db.collection('classes').doc(cls)),
      transaction.get(gradeRef),
      transaction.get(lockRef),
      transaction.get(unlockRef),
    ]);
    // Before anything is said about the student: the class's teacher of
    // record (or the root administrator), and the student in that class.
    const decision = authorizeClassPointsActor({
      isRootAdmin: teacher.isRootAdmin === true,
      teacherEmail,
      classRecord: classSnap.exists ? { classId: classSnap.id, ...classSnap.data() } : null,
      studentRecord: gradeSnap.exists ? gradeSnap.data() : null,
      requestedClassId: cls,
    });
    if (!decision.authorized) fail(decision.reason, decision.message);
    // Nothing to lift (never opened, or lifted already: a double click).
    if (!lockSnap.exists) return { outcome: 'notLocked', replay: true, studentId: student, assignmentId: assignmentKey };

    const at = new Date(nowMs).toISOString();
    const previous = unlockSnap.exists ? unlockSnap.data() || {} : {};
    const history = Array.isArray(previous.unlocks) ? previous.unlocks : [];
    const entry = {
      at,
      byEmail: teacherEmail,
      byRootAdmin: teacher.isRootAdmin === true,
      solutionsFirstOpenedAtMs: Number.isFinite(Number(lockSnap.data()?.firstOpenedAtMs)) ? Number(lockSnap.data().firstOpenedAtMs) : null,
      ...(Number(lockSnap.data()?.lastOpenedAtMs) > 0 ? { solutionsLastOpenedAtMs: Number(lockSnap.data().lastOpenedAtMs) } : {}),
    };
    transaction.delete(lockRef);
    transaction.set(unlockRef, districtStamp(unlockRef, {
      schemaVersion: 1,
      studentId: student,
      classId: cls,
      assignmentId: assignmentKey,
      count: (Number(previous.count) || 0) + 1,
      lastAt: at,
      lastByEmail: teacherEmail,
      unlocks: [...history, entry].slice(-UNLOCK_HISTORY_KEPT),
      updatedAt: FieldValue.serverTimestamp(),
    }, { stored: unlockSnap }));
    return { outcome: 'allowed', replay: false, studentId: student, assignmentId: assignmentKey, at };
  });
}

/**
 * For the teacher's view of one student (rewardActionStore.mjs
 * loadStudentRewardsForTeacher, which has already checked the teacher): the
 * assignments of this class whose solutions the student has opened, so a Late
 * Pass is refused there now (`locks`), and the ones a teacher allowed again
 * (`unlocks`). Most recent first, at most LATE_PASS_SOLUTION_LOCKS_SHOWN each.
 *
 * Reads: the student's two small subcollections, and one read per assignment
 * named (for its title and its class). Nothing is written.
 */
export async function loadLatePassSolutionLocks(db, { studentId, classId } = {}) {
  const student = text(studentId, 64);
  const cls = text(classId, 120);
  if (!student || !cls) return { locks: [], unlocks: [] };
  const gradeRef = db.collection('grades').doc(student);
  const [lockSnap, unlockSnap] = await Promise.all([
    gradeRef.collection(REVIEW_MY_WORK_OPENS_COLLECTION).get(),
    gradeRef.collection(LATE_PASS_SOLUTION_UNLOCKS_COLLECTION).get(),
  ]);
  const locks = lockSnap.docs
    .map((entry) => ({ assignmentId: text(entry.data()?.assignmentId) || entry.id, openedAtMs: Number(entry.data()?.firstOpenedAtMs) || null }))
    .sort((a, b) => (b.openedAtMs || 0) - (a.openedAtMs || 0))
    .slice(0, LATE_PASS_SOLUTION_LOCKS_SHOWN);
  const unlocks = unlockSnap.docs
    .map((entry) => entry.data() || {})
    .filter((entry) => text(entry.classId) === cls)
    .map((entry) => ({ assignmentId: text(entry.assignmentId), at: entry.lastAt || null, byEmail: text(entry.lastByEmail) || null, count: Number(entry.count) || 1 }))
    .sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')))
    .slice(0, LATE_PASS_SOLUTION_LOCKS_SHOWN);
  const ids = [...new Set([...locks, ...unlocks].map((entry) => entry.assignmentId).filter(Boolean))];
  const assignmentSnaps = await Promise.all(ids.map((id) => db.collection('assignments').doc(id).get()));
  const assignmentOf = new Map(ids.map((id, index) => [id, assignmentSnaps[index].exists ? assignmentSnaps[index].data() || {} : null]));
  const titleOf = (id) => text(assignmentOf.get(id)?.title, 140) || 'Assignment';
  const inClass = (id) => (Array.isArray(assignmentOf.get(id)?.assignedClassIds) ? assignmentOf.get(id).assignedClassIds : []).map(String).includes(cls);
  const unlockedIds = new Set(unlocks.map((entry) => entry.assignmentId));
  return {
    // Only this class's work: a lock on another class's assignment is not this teacher's to lift.
    locks: locks.filter((entry) => inClass(entry.assignmentId))
      .map((entry) => ({ ...entry, title: titleOf(entry.assignmentId), unlockedBefore: unlockedIds.has(entry.assignmentId) })),
    unlocks: unlocks.map((entry) => ({ ...entry, title: titleOf(entry.assignmentId) })),
  };
}
