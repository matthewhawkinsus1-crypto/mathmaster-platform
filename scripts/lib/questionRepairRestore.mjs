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
 *
 * The copy is kept by the question's NUMBER in the lesson. So before anything is planned, and again inside every
 * student's write, the lesson is read: each repaired number must still hold the question the repair put there
 * (questionRepairs: questionIndices beside questionIds). A lesson whose questions were moved, added or removed
 * since is refused whole; an answer is never put on another question.
 *
 * The students are found as the repair found them, by the lesson's classes. A student moved to another class since
 * still has their copy: when fewer copies are found than the server's row of the repair says it kept
 * (assignmentVersionEvents/{event}: copiesKept), every student's record is asked for a copy of this event, and the
 * count says how many were reached that way and how many were not reached at all.
 */
import { DISTRICT_FIELD, storedDistrictOf } from '../../functions/shared/districtTenancy.mjs';
import { storedLessonQuestions } from '../../functions/shared/collapsedQuestionRepair.mjs';
import { mergeTracker, isSplitSummary, trackerForStorage, RESPONSE_DETAIL_COLLECTION } from '../../functions/shared/gradeEntryStorage.mjs';

export const COPIES = 'questionRepairCopies';
export const RUN_AUDIT_ACTION = 'question_repair_copies_restored';
export const OUTCOMES = Object.freeze(['restore', 'workedSince', 'alreadyRestored', 'nothingKept', 'recordGone']);
export const LESSON_CHANGED = 'lessonChanged';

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

/**
 * Does each number the repair emptied still hold the question the repair put there? `repair` is the lesson's own
 * record of the run. Says which do not ({ index, questionId, now }); a record without its numbers cannot be checked
 * and is not in place.
 */
export const repairedQuestionsInPlace = (lesson, repair) => {
  const ids = Array.isArray(repair?.questionIds) ? repair.questionIds : [];
  const indices = Array.isArray(repair?.questionIndices) ? repair.questionIndices : [];
  if (!ids.length || ids.length !== indices.length) return { ok: false, moved: [], unreadable: true };
  const stored = storedLessonQuestions(lesson);
  const moved = indices.flatMap((index, at) => {
    const now = String(stored[index]?.question?.questionId ?? '').trim();
    return Number.isInteger(index) && now && now === String(ids[at] ?? '').trim() ? [] : [{ index, questionId: ids[at], now: now || null }];
  });
  return { ok: moved.length === 0, moved, unreadable: false };
};

const lessonMovedMessage = (place) => (place.unreadable
  ? 'The lesson\'s record of that repair does not say which question numbers it emptied, so the copies cannot be put back safely.'
  : `The lesson's questions have changed since the repair: ${place.moved.map((entry) => `number ${Number(entry.index) + 1} was ${entry.questionId} and is now ${entry.now ?? 'not there'}`).join('; ')}. The copies are kept by number, so putting them back would put answers on another question.`);

const repairOf = (lesson, eventId) => (Array.isArray(lesson?.questionRepairs) ? lesson.questionRepairs : []).find((entry) => entry?.eventId === eventId);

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
  const lessonRef = lessonSnap.ref;
  const lesson = lessonSnap.data() || {};
  const repair = repairOf(lesson, eventId);
  if (!repair) throw new RestoreRefused('That assignment records no repair with that event id.');
  const place = repairedQuestionsInPlace(lesson, repair);
  if (!place.ok) throw new RestoreRefused(lessonMovedMessage(place));
  // The server's own row of the run: how many copies it kept (absent on no row: not known).
  const eventSnap = await db.collection('assignmentVersionEvents').doc(eventId).get();
  const keptByTheRepair = eventSnap.exists && eventSnap.data()?.assignmentId === assignmentId && Number.isInteger(eventSnap.data()?.copiesKept)
    ? eventSnap.data().copiesKept : null;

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
  let copiesFound = 0;
  const planOne = async (studentId, gradeRef, outsideTheLessonsClasses) => {
    const state = await readStudent(db, gradeRef, assignmentId, eventId);
    const plan = planStudentRestore(state);
    if (state.copy) copiesFound += 1;
    byOutcome[plan.outcome] += 1;
    students.push({ studentId, outcome: plan.outcome, ...(outsideTheLessonsClasses ? { outsideTheLessonsClasses: true } : {}) });
  };
  for (const [studentId, gradeRef] of [...gradeRefs].sort(([a], [b]) => a.localeCompare(b))) {
    // eslint-disable-next-line no-await-in-loop
    await planOne(studentId, gradeRef, false);
  }
  const recordsOfTheLessonsClasses = gradeRefs.size;
  // A student moved out of the lesson's classes since the repair still has their copy. Fewer found than the
  // repair kept (or no row to say): every student's record is asked for a copy of this event.
  let foundOutsideTheLessonsClasses = 0;
  if (keptByTheRepair === null || copiesFound < keptByTheRepair) {
    const everyone = (await db.collection('grades').select().get()).docs.filter((doc) => !gradeRefs.has(doc.id));
    for (let at = 0; at < everyone.length; at += 100) {
      const some = everyone.slice(at, at + 100);
      // eslint-disable-next-line no-await-in-loop
      const copies = await db.getAll(...some.map((doc) => doc.ref.collection(COPIES).doc(eventId)));
      // Only a copy of THIS lesson's repair: an event id is the server's, one per run.
      copies.forEach((copy, index) => { if (copy.exists && copy.data()?.assignmentId === assignmentId) gradeRefs.set(some[index].id, some[index].ref); });
    }
    for (const [studentId, gradeRef] of [...gradeRefs].sort(([a], [b]) => a.localeCompare(b))) {
      if (students.some((entry) => entry.studentId === studentId)) continue;
      foundOutsideTheLessonsClasses += 1;
      // eslint-disable-next-line no-await-in-loop
      await planOne(studentId, gradeRef, true);
    }
  }
  const report = {
    mode, assignmentId, eventId, startedAt,
    repair: { at: repair.at ?? null, questionIds: repair.questionIds ?? [], questionIndices: repair.questionIndices ?? [], students: repair.students ?? null },
    counts: {
      recordsOfTheLessonsClasses,
      byOutcome,
      copiesKeptByTheRepair: keptByTheRepair,
      copiesFound,
      foundOutsideTheLessonsClasses,
      copiesNotReached: keptByTheRepair === null ? null : Math.max(0, keptByTheRepair - copiesFound),
    },
    students,
    execution: null,
  };
  if (mode !== 'execute') return report;

  const execution = { restored: 0, changedSincePlan: 0, failed: 0, stoppedBecauseTheLessonChanged: false, notTried: 0 };
  const toRestore = students.filter((student) => student.outcome === 'restore');
  for (const entry of toRestore) {
    const gradeRef = gradeRefs.get(entry.studentId);
    // Read and planned again inside its own transaction: work done meanwhile is never overwritten.
    // eslint-disable-next-line no-await-in-loop
    const outcome = await db.runTransaction(async (transaction) => {
      // The lesson again, in the same transaction as the write: its questions moved meanwhile, and nothing is written.
      const lessonNow = await transaction.get(lessonRef);
      const lessonData = lessonNow.exists ? lessonNow.data() || {} : {};
      if (!repairedQuestionsInPlace(lessonData, repairOf(lessonData, eventId)).ok) return LESSON_CHANGED;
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
    if (outcome === LESSON_CHANGED) {
      // The run stops here: every student after this one would be refused for the same reason.
      execution.stoppedBecauseTheLessonChanged = true;
      execution.notTried = toRestore.length - toRestore.indexOf(entry);
      toRestore.slice(toRestore.indexOf(entry)).forEach((left) => { left.applied = false; left.outcomeAtWrite = LESSON_CHANGED; });
      break;
    }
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
  // The run is one lesson's, so its entry is that lesson's district's; a lesson that names none gives it none.
  const lessonDistrict = storedDistrictOf(lesson);
  await db.collection('adminAuditLog').add({
    ...(lessonDistrict === undefined ? {} : { [DISTRICT_FIELD]: lessonDistrict }),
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
  add('copies the repair kept (the server\'s row of the run)', report.counts.copiesKeptByTheRepair ?? 'NOT KNOWN: no row of the run');
  add('copies found', report.counts.copiesFound);
  add('of those, students no longer in the lesson\'s classes', report.counts.foundOutsideTheLessonsClasses);
  if (report.counts.copiesNotReached) add('NOT REACHED: copies the repair kept that were not found', report.counts.copiesNotReached);
  add('a copy to put back, nothing done on those questions since', report.counts.byOutcome.restore);
  add('LEFT ALONE: the student has worked on a repaired question since', report.counts.byOutcome.workedSince);
  add('already put back by an earlier run', report.counts.byOutcome.alreadyRestored);
  add('no copy (the repair emptied nothing of theirs)', report.counts.byOutcome.nothingKept);
  add('copy kept but the student\'s record is gone', report.counts.byOutcome.recordGone);
  if (report.execution) {
    add('PUT BACK', report.execution.restored);
    add('changed between the plan and the write: left alone', report.execution.changedSincePlan);
    add('failed (nothing of that student written)', report.execution.failed);
    if (report.execution.stoppedBecauseTheLessonChanged) add('STOPPED: the lesson\'s questions changed during the run; not tried', report.execution.notTried);
  }
  return lines;
};
