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
 * question 8): it was done on time under the teacher's own rule.
 */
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
  LATE_PASS_REWARD_CODE,
  LATE_PASS_TIME_ZONE,
  evaluateLatePassEligibility,
  normalizeLatePassPolicy,
  latePassSectionsSentence,
  latePassTimeWords,
  latePassWindow,
} from './latePass.mjs';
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
  OVERRIDE_STORAGE_FLAG,
} from './studentAssignmentOverrides.mjs';
import { withStudentSupportDates } from './supportDeadline.mjs';
import { getQuestionCredit, normalizeQuestionRecord } from './attemptPolicy.mjs';
import { hasConfirmedIntegrityVerdict } from './integrityOverridePrivacy.mjs';
import { effectiveTeamsMakeupRules } from './teamsMakeupRules.mjs';
import { PRACTICE_PASS_REWARD_CODE, isActivePracticePassRedemption, practicePassRedemptionId } from './classPointRewards.mjs';

export const LATE_PASS_USES_COLLECTION = 'latePassUses';
export const LATE_PASS_POLICIES_COLLECTION = 'latePassClassPolicies';
/** grades/{sid}/reviewMyWorkOpens/{assignmentId}: the student opened the worked solutions (plan Q6). */
export const REVIEW_MY_WORK_OPENS_COLLECTION = 'reviewMyWorkOpens';
export const LATE_PASS_USE_SCHEMA_VERSION = 1;
export const LATE_PASS_USE_STATUS = Object.freeze({ REDEEMED: 'redeemed', REVERSED: 'reversed' });
const RESTORED_PASS_MIN_DAYS = 7;
const DAY_MS = 86_400_000;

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
const factsOfUse = (use) => ({
  assignmentId: text(use.assignmentId),
  usedAtMs: toMs(use.usedAt),
  windowEndsAtMs: toMs(use.windowEndsAt),
  status: text(use.status || LATE_PASS_USE_STATUS.REDEEMED),
});

/*
 * IN THE CURRENT MARKING PERIOD? The rule src/platform/student/gradingPeriods.js
 * resolveAssignmentGradingPeriod applies and #690's currentMarkingPeriod.mjs
 * restates: an unstamped assignment is current; a stamped one only when its
 * period is the current one (a deleted or archived current period is not).
 */
export const latePassInCurrentMarkingPeriod = (assignment = null, settings = null) => {
  const stamped = text(assignment?.gradingPeriod?.id);
  if (!stamped) return true;
  const periods = (Array.isArray(settings?.periods) ? settings.periods : [])
    .map((period, index) => ({ id: text(period?.id), order: Number.isFinite(Number(period?.order)) ? Number(period.order) : index + 1, archived: period?.archived === true, label: text(period?.label) }))
    .filter((period) => period.id)
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
  const asked = periods.find((period) => period.id === text(settings?.currentPeriodId));
  const current = asked && !asked.archived ? asked.id : (periods.filter((period) => !period.archived).slice(-1)[0]?.id || null);
  // No marking periods set up: everything is the current one.
  return !current || stamped === current;
};

/** A whole-assignment grade the teacher set (any source): a pass cannot change it. Same reading as #690's hasTeacherSetAssignmentGrade. */
export const teacherSetAssignmentGrade = (gradeData, assignmentId) => {
  const whole = gradeData?.teacherGradeOverridesByAssignment?.[text(assignmentId)]?.__assignment;
  return isObject(whole) && whole.active === true && whole.score !== null && whole.score !== '' && Number.isFinite(Number(whole.score));
};

/** True when the assignment is the make-up in any of the class's TEAMS make-up rules (or older links). */
export const isTeamsMakeupAssignment = (syncState = null, assignmentId = '') => Object.values(effectiveTeamsMakeupRules(syncState || {}))
  .some((rule) => (rule?.options || []).some((option) => text(option?.assignmentId) === text(assignmentId)));

/** Every question of a section at full credit: there is nothing left to earn there. */
export const sectionAtFullCredit = (tracker = {}, indices = []) => indices.length > 0 && indices.every((index) => {
  const record = normalizeQuestionRecord(tracker?.[String(index)] ?? tracker?.[index]);
  return text(record.status).toLowerCase() === 'correct' || Number(record.bestPartialCredit) >= 100;
});

/** What each question in the reopened sections has earned so far, for the record (keep-higher). */
const creditSnapshot = (tracker = {}, indices = []) => Object.fromEntries(indices.slice(0, 200).map((index) => {
  const record = normalizeQuestionRecord(tracker?.[String(index)] ?? tracker?.[index]);
  return [String(index), Math.max(0, Math.min(100, Number(record.bestPartialCredit) || 0))];
}));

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
      transaction.get(db.collection('settings').doc('gradingPeriods')),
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
    // the window it opened stands, and nothing more is spent.
    if (isActiveLatePassUse(existing) && !check) {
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
    const indicesByRole = isObject(facts.indicesByRole) ? facts.indicesByRole : {};
    const tracker = gradeData?.gradesByAssignment?.[assignmentKey] || {};
    // A Practice Pass already excused Practice: there is nothing to reopen there.
    const practiceExcused = isActivePracticePassRedemption(waiverSnap.exists ? waiverSnap.data() : null);
    const sections = Object.entries(indicesByRole)
      .filter(([, indices]) => Array.isArray(indices) && indices.length)
      .map(([role, indices]) => ({
        role,
        manuallyClosed: (facts.manuallyClosedRoles || []).includes(role),
        complete: (role === 'practice' && practiceExcused) || sectionAtFullCredit(tracker, indices),
      }));

    const timeZone = LATE_PASS_TIME_ZONE;
    const studentView = gradeData.profile ? withStudentSupportDates(assignment, student, gradeData.profile) : assignment;
    const override = resolveStudentOverride({ assignment: studentView, studentId: student, privateOverride: existingPrivate });
    const deadlines = resolveStudentDeadlines({ assignment: studentView, override, timeZone });
    const held = passesSnap.docs.map((entry) => ({ grantId: entry.id, ...entry.data() }));
    const usable = held.filter((grant) => pickGrantToSpend([grant], LATE_PASS_REWARD_CODE, nowMs));
    const uses = usesSnap.docs.map((entry) => factsOfUse(entry.data() || {}));

    const decision = evaluateLatePassEligibility({
      assignedToClass: Boolean(facts.assignedToClass),
      policy: policySnap.exists ? policySnap.data() : null,
      assignment,
      alreadyUsed: isActiveLatePassUse(existing),
      isAssessment: Boolean(facts.isAssessment),
      isMakeup: isTeamsMakeupAssignment(syncSnap.exists ? syncSnap.data() : null, assignmentKey),
      integrityZero: hasConfirmedIntegrityVerdict(gradeData, assignmentKey),
      integrityReview,
      teacherSetGrade: teacherSetAssignmentGrade(gradeData, assignmentKey),
      inCurrentMarkingPeriod: latePassInCurrentMarkingPeriod(assignment, periodsSnap.exists ? periodsSnap.data() : null),
      classDueAtMs: deadlines.classDueAtMs,
      finalCloseAtMs: deadlines.finalCloseAtMs,
      joinedAtMs: null,
      solutionsViewed: opensSnap.exists,
      sections,
      uses,
      passesHeld: usable.length,
      nowMs,
      timeZone,
    });
    const window = latePassWindow({ usedAtMs: nowMs, currentFinalCloseAtMs: deadlines.finalCloseAtMs });
    const answer = {
      allowed: decision.eligible,
      reason: decision.code,
      message: decision.message,
      reopens: decision.reopens,
      staysClosed: decision.staysClosed,
      sentence: decision.eligible ? latePassSectionsSentence(decision) : null,
      windowEndsAt: decision.eligible ? new Date(window.windowEndsAtMs).toISOString() : null,
      windowEndsWords: decision.eligible ? latePassTimeWords(window.windowEndsAtMs, timeZone) : null,
      // Doing the Practice can unlock the Warm-Up or exit ticket's second try.
      recoveryMayOpen: decision.eligible && decision.reopens.includes('practice') && decision.staysClosed.length > 0,
      passesHeld: usable.length,
    };
    if (check) return { outcome: 'checked', ...answer };
    if (!decision.eligible) fail('failed-precondition', decision.message, { reason: decision.code });

    const chosen = pickGrantToSpend(usable, LATE_PASS_REWARD_CODE, nowMs);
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
      change: { kind: OVERRIDE_CHANGE.LATE_PASS, lateDueAt, reason: 'late-pass' },
      authorization,
      actor: { role: 'student' },
      nowMs,
      storageMode: resolveOverrideStorageMode(storageSnap.exists ? storageSnap.data() : null),
    });
    const teachers = classPointsAuthorizationContext({ classRecord, existingRecord: existing });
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
      markingPeriodId: text(assignment?.gradingPeriod?.id, 120) || null,
      reversal: null,
      previousUses: existing ? [...(Array.isArray(existing.previousUses) ? existing.previousUses : []), summarizeUse(existing)] : [],
      originTeacherEmail: teachers.originTeacherEmail,
      authorizedTeacherEmails: teachers.authorizedTeacherEmails,
    };

    const stamp = FieldValue.serverTimestamp();
    transaction.set(db.collection(REWARD_GRANTS_COLLECTION).doc(chosen.grantId), { ...grantPlan.next, updatedAt: stamp });
    transaction.set(useRef, { ...use, updatedAt: stamp });
    transaction.set(overrideRef, { ...overridePlan.record, updatedAt: stamp });
    transaction.set(gradeRef.collection(ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION).doc(overridePlan.eventId), { ...overridePlan.event, at: stamp });
    applySharedWrites(transaction, assignmentRef, overridePlan.sharedWrites);
    // Lazy expiry, as the Practice Pass does: passes past their end are recorded in the same commit.
    grantsDueToExpire(held, nowMs).forEach((stale) => {
      const expiry = planGrantTransition(stale, { to: REWARD_GRANT_STATUS.EXPIRED, at: grantExpiryTime(stale) }, nowMs);
      if (expiry.outcome === GRANT_OUTCOME.APPLY) transaction.set(db.collection(REWARD_GRANTS_COLLECTION).doc(stale.grantId), { ...expiry.next, updatedAt: stamp });
    });
    return { outcome: 'used', replay: false, useId, use, grantId: chosen.grantId, ...answer };
  });
}

const summarizeUse = (use = {}) => ({
  grantId: text(use.grantId) || null,
  usedAt: use.usedAt || null,
  windowEndsAt: use.windowEndsAt || null,
  status: text(use.status) || null,
  reversal: use.reversal || null,
});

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
 * A teacher undoes a Late Pass use: the pass comes back as a `restored`
 * grant, expiring when the original did or at least 7 days from now. The
 * window is not shortened (see the header) and work done in it stands.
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
    const originalExpiry = toMs(spent?.expiresAt);
    const floor = nowMs + RESTORED_PASS_MIN_DAYS * DAY_MS;
    const restoredId = restoredLatePassGrantId(id, cycle);
    const authorization = classPointsAuthorizationContext({ classRecord, existingRecord: use });
    const restored = buildRewardGrant({
      grantId: restoredId,
      rewardCode: LATE_PASS_REWARD_CODE,
      studentId: use.studentId,
      classId: use.classId,
      source: { type: REWARD_SOURCE.RESTORED, id, restoresGrantId: text(use.grantId) },
      awardedAt: at,
      expiresAt: originalExpiry === null ? null : new Date(Math.max(originalExpiry, floor)).toISOString(),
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
    transaction.set(useRef, next);
    transaction.set(db.collection(REWARD_GRANTS_COLLECTION).doc(restoredId), { ...restored, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    return { outcome: 'undone', replay: false, useId: id, restoredGrantId: restoredId };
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
 */
export async function setLatePassClassPolicy(db, {
  classId,
  enabled,
  openAtOnce,
  perWeek,
  pricePoints = null,
  teacher = {},
  nowMs = Date.now(),
} = {}) {
  const cls = text(classId, 120);
  if (!cls) fail('invalid-argument', 'Choose a class.');
  if (typeof enabled !== 'boolean') fail('invalid-argument', 'Say whether Late Passes are on or off.');
  const open = wholeIn(openAtOnce, LATE_PASS_POLICY_LIMITS.openAtOnce, 'Open at once');
  const week = wholeIn(perWeek, LATE_PASS_POLICY_LIMITS.perWeek, 'A week');
  if (pricePoints !== null && pricePoints !== undefined) fail('invalid-argument', 'Late Passes are not sold for Class Points.');
  const teacherEmail = text(teacher.email).toLowerCase();
  if (!teacherEmail) fail('permission-denied', 'A verified teacher email is required.');
  const classRef = db.collection('classes').doc(cls);
  const policyRef = db.collection(LATE_PASS_POLICIES_COLLECTION).doc(cls);
  return db.runTransaction(async (transaction) => {
    const [classSnap, policySnap] = await Promise.all([transaction.get(classRef), transaction.get(policyRef)]);
    authorizeLatePassClassTeacher({ classRecord: classSnap.exists ? classSnap.data() : null, teacher: { ...teacher, email: teacherEmail } });
    const previous = policySnap.exists ? policySnap.data() || {} : {};
    const policy = {
      schemaVersion: 1,
      classId: cls,
      enabled,
      openAtOnce: open,
      perWeek: week,
      pricePoints: null,
      revision: (Number(previous.revision) || 0) + 1,
      updatedAt: new Date(nowMs).toISOString(),
      updatedByEmail: teacherEmail,
    };
    transaction.set(policyRef, policy);
    return { outcome: 'saved', policy: { ...normalizeLatePassPolicy(policy), revision: policy.revision } };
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
  });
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
    db.collection('settings').doc('gradingPeriods').get(),
  ]);
  authorizeLatePassClassTeacher({ classRecord: classSnap.exists ? classSnap.data() : null, teacher: { ...teacher, email: teacherEmail }, allowArchived: true });
  const settings = periodsSnap.exists ? periodsSnap.data() : null;
  const usesSnap = await db.collection(LATE_PASS_USES_COLLECTION).where('classId', '==', cls).get();
  const uses = usesSnap.docs.map((entry) => ({ useId: entry.id, ...entry.data() }))
    .filter((use) => isActiveLatePassUse(use))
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

