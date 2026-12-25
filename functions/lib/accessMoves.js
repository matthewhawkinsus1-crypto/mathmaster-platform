/*
 * WHEN A STUDENT'S TEACHER CHANGES, THEIR RECORDS FOLLOW, however long that
 * takes and whatever stops it part-way.
 *
 * Who may read a record is a list on the record itself, so a change of teacher
 * has many documents to rewrite. Done only inside the administrator's request,
 * a stop half-way left the rest behind for good: the class already named its
 * new teacher, so saving it again found nothing to do.
 *
 * THE JOB. accessMoves/{studentId} is written in the SAME commit as the roster
 * change. The request then does as many as it has time for, and a scheduled
 * job finishes the rest. A job is removed only by a pass that
 *   - starts SECOND_PASS_MS or more after the move, so a write that was already
 *     on its way when the student moved has landed; and
 *   - finds nothing left to change; and
 *   - sees the same move and the same teacher when it is done.
 * A failed pass is tried again, later each time, and is never given up.
 *
 * Collection (server-only; no rule opens it):
 *   accessMoves/{studentId}  { studentId, moveId, requestedAtMs, nextAtMs, attempts, taughtBy?, keepRecommendation? }
 * `taughtBy`: every teacher the student has moved to since the job began. A new
 * move keeps the list, so a teacher who had them only between two passes is
 * still known (lib/testCycleStudents.js).
 */
const crypto = require("node:crypto");
const { FieldValue } = require("firebase-admin/firestore");
const { districtStampFor } = require("./districtStamp");

const ACCESS_MOVES_COLLECTION = "accessMoves";
const MINUTE_MS = 60 * 1000;
const SECOND_PASS_MS = 10 * MINUTE_MS;
const LONGEST_WAIT_MS = 60 * MINUTE_MS;
const AT_ONCE = 4;

let accessModule = null;
const loadAccess = async () => {
  if (!accessModule) accessModule = await import("../shared/authorizationContext.mjs");
  return accessModule;
};

/**
 * One student's job. `keepRecommendation`: the student's teacher has not just
 * changed; only the lists stored on old records are being put right
 * (scripts/rewrite-record-readers.mjs), so the My Path recommendation they
 * have now stays. A real move has no such field and clears it as always.
 */
const accessMoveJob = (studentId, { nowMs = Date.now(), keepRecommendation = false } = {}) => ({
  studentId, moveId: crypto.randomUUID(), requestedAtMs: nowMs, nextAtMs: nowMs + MINUTE_MS, attempts: 0, ...(keepRecommendation ? { keepRecommendation: true } : {}),
});

/**
 * Add each student's job to `writer`, a batch or a transaction that also changes their roster row.
 * `teacherOf(studentId)` is the teacher that change gives them, if any.
 */
function queueAccessMoves(writer, db, studentIds, { stamp, teacherOf = () => null, nowMs = Date.now() }) {
  studentIds.forEach((studentId) => {
    const ref = db.collection(ACCESS_MOVES_COLLECTION).doc(studentId);
    const teacher = String(teacherOf(studentId) || "").trim().toLowerCase();
    // Merged for `taughtBy` alone: every other field is this move's own.
    const job = { ...accessMoveJob(studentId, { nowMs }), keepRecommendation: FieldValue.delete(), ...(teacher ? { taughtBy: FieldValue.arrayUnion(teacher) } : {}) };
    writer.set(ref, stamp(ref, job), { merge: true });
  });
}

/**
 * Who the student's records should name, read now: the class they are in with
 * their current teacher on it, or null for nobody. A combined account (its work
 * lives on in the kept one) has nobody.
 */
async function accessTarget(db, studentId, get) {
  const row = await get(db.collection("grades").doc(studentId));
  if (!row.exists) return { exists: false, classRecord: null };
  const student = row.data() || {};
  if (student.mergedInto) return { exists: true, classRecord: null };
  const classId = String(student.classId ?? "").trim();
  const found = classId && !classId.includes("/") ? await get(db.collection("classes").doc(classId)) : null;
  const stored = found?.exists ? { ...found.data(), classId } : null;
  const teacherOfRecord = (await loadAccess()).currentTeacherEmail({ student, classRecord: stored });
  if (!classId && !teacherOfRecord) return { exists: true, classRecord: null };
  return { exists: true, classRecord: { ...stored, classId: classId || null, teacherOfRecord } };
}

const sameTarget = (left, right) => left.exists === right.exists
  && (left.classRecord?.classId ?? null) === (right.classRecord?.classId ?? null)
  && (left.classRecord?.teacherOfRecord ?? null) === (right.classRecord?.teacherOfRecord ?? null);

/**
 * One pass over one student. `rewrite(db, studentId, classRecord, { movedAtMs, keepRecommendation, taughtBy })`
 * changes the records and returns how many, by collection. Never throws for a
 * record it could not write: the job stays, and says when it is next due.
 */
async function runAccessMove(db, studentId, { rewrite, clock = Date.now }) {
  const jobRef = db.collection(ACCESS_MOVES_COLLECTION).doc(studentId);
  const job = (await jobRef.get()).data();
  if (!job) return { outcome: "none", counts: null };
  const startedAtMs = clock();
  let target = null;
  let counts = null;
  let failure = null;
  try {
    target = await accessTarget(db, studentId, (ref) => ref.get());
    if (target.exists) counts = await rewrite(db, studentId, target.classRecord, { movedAtMs: job.requestedAtMs, keepRecommendation: job.keepRecommendation === true, taughtBy: job.taughtBy || [] });
  } catch (error) {
    failure = error;
  }
  const changed = Object.values(counts || {}).reduce((total, count) => total + (Number(count) || 0), 0);
  const outcome = await db.runTransaction(async (transaction) => {
    const get = (ref) => transaction.get(ref);
    const [jobNow, targetNow] = [await get(jobRef), failure ? null : await accessTarget(db, studentId, get)];
    // A newer move wrote its own job: that one is not this pass's to settle.
    if (!jobNow.exists || jobNow.data().moveId !== job.moveId) return "superseded";
    if (failure) {
      const attempts = (Number(jobNow.data().attempts) || 0) + 1;
      transaction.update(jobRef, { attempts, nextAtMs: clock() + Math.min(LONGEST_WAIT_MS, MINUTE_MS * 2 ** Math.min(attempts, 6)) });
      return "failed";
    }
    if (!targetNow.exists) { transaction.delete(jobRef); return "gone"; }
    if (!sameTarget(target, targetNow)) { transaction.update(jobRef, { nextAtMs: clock() }); return "again"; }
    if (changed === 0 && startedAtMs - job.requestedAtMs >= SECOND_PASS_MS) { transaction.delete(jobRef); return "done"; }
    transaction.update(jobRef, { attempts: 0, nextAtMs: Math.max(clock() + MINUTE_MS, job.requestedAtMs + SECOND_PASS_MS) });
    return "rewritten";
  });
  return { outcome, counts, ...(failure ? { error: failure } : {}) };
}

/**
 * Passes over several students, a few at once, starting none after `untilMs`.
 * `waiting` counts the students whose records are not yet moved.
 */
async function runAccessMoves(db, studentIds, { rewrite, untilMs = Infinity, clock = Date.now, onFailure = () => {} }) {
  const left = [...studentIds];
  const outcomes = {};
  let waiting = 0;
  const worker = async () => {
    while (left.length) {
      const studentId = left.shift();
      if (clock() >= untilMs) { waiting += 1; continue; }
      let result;
      // eslint-disable-next-line no-await-in-loop
      try { result = await runAccessMove(db, studentId, { rewrite, clock }); } catch (error) { result = { outcome: "failed", error }; }
      outcomes[result.outcome] = (outcomes[result.outcome] || 0) + 1;
      if (result.outcome === "failed" || result.outcome === "again") waiting += 1;
      if (result.error) onFailure(studentId, result.error);
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return { outcomes, waiting };
}

/** The scheduled job's students: every job that is due, the longest waiting first. */
async function dueAccessMoves(db, { nowMs = Date.now(), limit = 200, walkDistrict = null } = {}) {
  // `walkDistrict`: with scopeJobWalks on, the pass's own district's jobs only (the jobs design, decision 1).
  const jobs = walkDistrict ? db.collection(ACCESS_MOVES_COLLECTION).where("district", "==", walkDistrict) : db.collection(ACCESS_MOVES_COLLECTION);
  const due = await jobs.where("nextAtMs", "<=", nowMs).orderBy("nextAtMs").limit(limit).get();
  return due.docs.map((entry) => entry.id);
}

/**
 * One student's change of teacher made outside a batch: their roster fields and
 * their job, in one commit. `teacher` is the teacher those fields give them, null for nobody.
 * `fields` as a function is given the row as it stands, read in the same transaction; the row it was given comes
 * back, or null when there is none (and nothing is written).
 */
async function commitRosterMove(db, studentRef, fields, { teacher, auth = null, storedRow = null } = {}) {
  if (teacher === undefined) throw new TypeError("commitRosterMove needs the teacher this move gives the student (null for nobody).");
  const stamp = await districtStampFor(auth);
  if (typeof fields === "function") {
    return db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(studentRef);
      if (!snapshot.exists) return null;
      const before = snapshot.data() || {};
      transaction.set(studentRef, stamp(studentRef, fields(before), { stored: snapshot }), { merge: true });
      queueAccessMoves(transaction, db, [studentRef.id], { stamp, teacherOf: () => teacher });
      return before;
    });
  }
  const batch = db.batch();
  batch.set(studentRef, stamp(studentRef, fields, { stored: storedRow }), { merge: true });
  queueAccessMoves(batch, db, [studentRef.id], { stamp, teacherOf: () => teacher });
  await batch.commit();
}

module.exports = { ACCESS_MOVES_COLLECTION, SECOND_PASS_MS, accessMoveJob, commitRosterMove, dueAccessMoves, queueAccessMoves, runAccessMove, runAccessMoves };
