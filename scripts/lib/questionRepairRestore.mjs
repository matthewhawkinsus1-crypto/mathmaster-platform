/*
 * PUT BACK WHAT A QUESTION REPAIR EMPTIED (the way back for repairCollapsedQuestions; docs/plans/switch-ledger/
 * notes/question-repair-on-the-server.md). Used by scripts/restore-question-repair-copies.mjs and by the emulator
 * test; it opens nothing itself: the database is handed in.
 *
 * A repair keeps, under each student, a copy of the records it emptied (grades/{student}/questionRepairCopies/
 * {event}). This puts a student's copy back where it came from, for a repair that should not have been run.
 *
 * It never overwrites work: a student who has answered a repaired question since the repair is left exactly as
 * they are and counted. It does not touch the lesson: the repaired questions stay as the repair left them, so this
 * is the right step only when the question the students answered and the question now stored are the same one.
 * A copy is never removed; one that has been put back is marked, so a second run does nothing.
 */
import { mergeTracker, isSplitSummary, trackerForStorage, RESPONSE_DETAIL_COLLECTION } from '../../functions/shared/gradeEntryStorage.mjs';

export const COPIES = 'questionRepairCopies';
export const RUN_AUDIT_ACTION = 'question_repair_copies_restored';
export const OUTCOMES = Object.freeze(['restore', 'workedSince', 'alreadyRestored', 'nothingKept', 'recordGone']);

export class RestoreRefused extends Error {}

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** Has the student done anything on this question since it was emptied? An absent record has nothing on it. */
export const hasWork = (record) => {
  if (record === undefined || record === null) return false;
  if (!isObject(record)) return true;
  return (record.status !== undefined && record.status !== 'unattempted')
    || Number(record.attemptCount) > 0
    || Number(record.totalAttempts) > 0
    || Boolean(record.questionDetails)
    || Boolean(record.lastResponseKey)
    || Boolean(record.lastAttemptAt);
};

/**
 * What to do for one student. `tracker` is the student's records on the lesson as they are now, whole (any split
 * detail joined); `copy` is the stored copy or null; `gradeExists` is whether the student's record still exists.
 */
export const planStudentRestore = ({ copy, tracker, gradeExists = true }) => {
  if (!copy) return { outcome: 'nothingKept' };
  if (copy.restoredAt) return { outcome: 'alreadyRestored' };
  if (!gradeExists) return { outcome: 'recordGone' };
  const kept = isObject(copy.questions) ? copy.questions : {};
  const now = isObject(tracker) ? tracker : {};
  if (tracker !== undefined && tracker !== null && !isObject(tracker)) return { outcome: 'workedSince' };
  if (Object.keys(kept).some((index) => hasWork(now[index]))) return { outcome: 'workedSince' };
  return { outcome: 'restore', tracker: { ...now, ...kept }, questions: Object.keys(kept).length };
};

const lessonClasses = (lesson = {}) => ({
  classIds: [...new Set((Array.isArray(lesson.assignedClassIds) ? lesson.assignedClassIds : []).map((id) => String(id || '').trim()).filter(Boolean))],
  // As the repair reads them (functions/authoringFunctions.js, contentUpgradeAudience): "Unassigned" is no period.
  periods: [...new Set((Array.isArray(lesson.assignedClassPeriods) ? lesson.assignedClassPeriods : []).map((period) => String(period || '').trim()).filter((period) => period && period !== 'Unassigned'))],
});

const detailRefOf = (gradeRef, assignmentId) => gradeRef.collection(RESPONSE_DETAIL_COLLECTION).doc(String(assignmentId));
const anySplit = (tracker) => isObject(tracker) && Object.values(tracker).some(isSplitSummary);

/** One student's present state, read through `reader` (the database, or a transaction). */
const readStudent = async (reader, gradeRef, assignmentId, eventId) => {
  const copyRef = gradeRef.collection(COPIES).doc(eventId);
  const [gradeSnap, copySnap] = await reader.getAll(gradeRef, copyRef);
  const gradeData = gradeSnap.exists ? gradeSnap.data() || {} : null;
  const stored = gradeData?.gradesByAssignment?.[assignmentId];
  const split = anySplit(stored);
  let tracker = stored;
  if (split) {
    const [detailSnap] = await reader.getAll(detailRefOf(gradeRef, assignmentId));
    tracker = mergeTracker(stored, detailSnap.exists ? detailSnap.data() : null);
  }
  return {
    copyRef,
    copy: copySnap.exists ? copySnap.data() || {} : null,
    gradeExists: gradeSnap.exists,
    tracker,
    split,
    hasClassworkSummary: gradeData?.classworkGradesByAssignment?.[assignmentId] !== undefined,
  };
};

/**
 * Plan, and in 'execute' mode write. `db` is an Admin Firestore; FieldPath and FieldValue are its values.
 * Returns counts and, per student, the id and outcome only (no answer, no name).
 */
export const restoreRepairCopies = async ({
  db, FieldPath, FieldValue, assignmentId, eventId, mode = 'dry-run', operator = null, now = () => new Date().toISOString(),
} = {}) => {
  if (!['dry-run', 'execute'].includes(mode)) throw new Error(`Unknown mode "${mode}".`);
  if (mode === 'execute' && !String(operator || '').trim()) throw new RestoreRefused('The operator\'s name is needed to write.');
  const lessonSnap = await db.collection('assignments').doc(assignmentId).get();
  if (!lessonSnap.exists) throw new RestoreRefused('That assignment does not exist.');
  const lesson = lessonSnap.data() || {};
  const repair = (Array.isArray(lesson.questionRepairs) ? lesson.questionRepairs : []).find((entry) => entry?.eventId === eventId);
  if (!repair) throw new RestoreRefused('That assignment records no repair with that event id.');

  // The students: the records of the lesson's classes, as the repair found them.
  const { classIds, periods } = lessonClasses(lesson);
  const gradeRefs = new Map();
  for (const classId of classIds) {
    // eslint-disable-next-line no-await-in-loop
    const found = await db.collection('grades').where('classId', '==', classId).select().get();
    found.docs.forEach((doc) => gradeRefs.set(doc.id, doc.ref));
  }
  for (const period of periods) {
    // eslint-disable-next-line no-await-in-loop
    const found = await db.collection('grades').where('classPeriod', '==', period).select().get();
    found.docs.forEach((doc) => gradeRefs.set(doc.id, doc.ref));
  }

  const startedAt = now();
  const byOutcome = Object.fromEntries(OUTCOMES.map((outcome) => [outcome, 0]));
  const students = [];
  for (const [studentId, gradeRef] of [...gradeRefs].sort(([a], [b]) => a.localeCompare(b))) {
    // eslint-disable-next-line no-await-in-loop
    const plan = planStudentRestore(await readStudent(db, gradeRef, assignmentId, eventId));
    byOutcome[plan.outcome] += 1;
    students.push({ studentId, outcome: plan.outcome });
  }
  const report = {
    mode, assignmentId, eventId, startedAt,
    repair: { at: repair.at ?? null, questionIds: repair.questionIds ?? [], students: repair.students ?? null },
    counts: { recordsOfTheLessonsClasses: gradeRefs.size, byOutcome },
    students,
    execution: null,
  };
  if (mode !== 'execute') return report;

  const execution = { restored: 0, changedSincePlan: 0, failed: 0 };
  for (const entry of students.filter((student) => student.outcome === 'restore')) {
    const gradeRef = gradeRefs.get(entry.studentId);
    // Read and planned again inside its own transaction: work done meanwhile is never overwritten.
    // eslint-disable-next-line no-await-in-loop
    const outcome = await db.runTransaction(async (transaction) => {
      const state = await readStudent(transaction, gradeRef, assignmentId, eventId);
      const plan = planStudentRestore(state);
      if (plan.outcome !== 'restore') return plan.outcome;
      const at = now();
      // Stored as the student's record is stored now: split if any of it is, whole otherwise.
      const { summaries, details, hadSplit } = trackerForStorage(plan.tracker, { splitAll: state.split });
      transaction.update(gradeRef, new FieldPath('gradesByAssignment', String(assignmentId)), summaries);
      if (hadSplit || Object.keys(details).length) {
        transaction.set(detailRefOf(gradeRef, assignmentId), {
          studentId: gradeRef.id, assignmentId: String(assignmentId), questions: details, updatedAt: FieldValue.serverTimestamp(),
        });
      }
      // The Classwork summary the repair dropped, unless one has been earned since.
      if (state.copy.classworkSummary !== null && state.copy.classworkSummary !== undefined && !state.hasClassworkSummary) {
        transaction.update(gradeRef, new FieldPath('classworkGradesByAssignment', String(assignmentId)), state.copy.classworkSummary);
      }
      transaction.update(gradeRef, new FieldPath('classroomReleaseSignals', String(assignmentId)), {
        requestedAt: at, reason: 'section-grade-reconcile', source: 'question-repair-restore',
      });
      transaction.update(state.copyRef, { restoredAt: at, restoredBy: String(operator) });
      return 'restore';
    }).catch(() => 'failed');
    if (outcome === 'restore') {
      execution.restored += 1;
      entry.applied = true;
    } else if (outcome === 'failed') {
      // A transaction lands whole or not at all.
      execution.failed += 1;
      entry.applied = false;
    } else {
      execution.changedSincePlan += 1;
      entry.applied = false;
      entry.outcomeAtWrite = outcome;
    }
  }
  report.execution = execution;
  await db.collection('adminAuditLog').add({
    action: RUN_AUDIT_ACTION,
    actorEmail: null,
    operator: String(operator),
    at: now(),
    details: { assignmentId, eventId, counts: report.counts, execution },
  });
  return report;
};

export const countLines = (report) => {
  const lines = [];
  const add = (label, value) => lines.push(`  ${label.padEnd(64)} ${value}`);
  add('records of the lesson\'s classes', report.counts.recordsOfTheLessonsClasses);
  add('a copy to put back, nothing done on those questions since', report.counts.byOutcome.restore);
  add('LEFT ALONE: the student has worked on a repaired question since', report.counts.byOutcome.workedSince);
  add('already put back by an earlier run', report.counts.byOutcome.alreadyRestored);
  add('no copy (the repair emptied nothing of theirs)', report.counts.byOutcome.nothingKept);
  add('copy kept but the student\'s record is gone', report.counts.byOutcome.recordGone);
  if (report.execution) {
    add('PUT BACK', report.execution.restored);
    add('changed between the plan and the write: left alone', report.execution.changedSincePlan);
    add('failed (nothing of that student written)', report.execution.failed);
  }
  return lines;
};
