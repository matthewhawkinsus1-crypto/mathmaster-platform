"use strict";

/*
 * GOOGLE CLASSROOM GRADE PUSHES, PACED.
 *
 * Google allows each teacher 600 Classroom API requests a minute (the project
 * 3,000). One grade push to one Classroom column is up to three of them: find
 * the student's submission, set the grade, return it. Anything that flagged a
 * whole class at once (a reconcile, a due or final checkpoint, "Retry all")
 * woke the two grade triggers for every student together. On Oct 14, 2026, 208
 * retries became about 2,000 requests in 70 seconds: 410 pushes were refused
 * for the limit and marked failed, and 8 grades reached Classroom.
 *
 * Bulk senders now write one entry per assignment, student and reason to
 * classroomPushQueue. Every minute drainClassroomPushQueue releases the oldest
 * entries that fit in two thirds of each teacher's minute (the rest is left for
 * students working right now) by writing the same classroomReleaseSignals the
 * triggers already answer, so nothing about what a push sends changes. A push
 * Google still refuses for the limit is queued again with a growing delay
 * instead of being marked failed.
 */

const { FieldPath, FieldValue, Timestamp } = require("firebase-admin/firestore");
const { randomUUID } = require("node:crypto");
const { districtStampFor } = require("./districtStamp");

const CLASSROOM_PUSH_QUEUE = "classroomPushQueue";
const CLASSROOM_PUSH_QUEUE_STATE = "classroomPushQueueState";
const CLASSROOM_PUSH_DRAIN_LEASE_ID = "drain";

// Google: 600 requests a minute per teacher, 3,000 per project.
const TEACHER_REQUESTS_PER_DRAIN = 400;
const PROJECT_REQUESTS_PER_DRAIN = 2000;
// Find the submission, set the grade, return it.
const REQUESTS_PER_COLUMN = 3;
const MAX_ENTRIES_PER_DRAIN = 500;
const QUEUE_READ_LIMIT = 1000;
// 1, 2, 4, 8, 16, 30, 30, 30 minutes: about two hours before a push that is
// still refused for the limit is marked failed for the teacher to see.
const MAX_QUOTA_RETRIES = 8;
const LEGACY_TEACHER = "__legacy__";

const clean = (value) => String(value ?? "").trim();

// `scope` is the teacher a reconcile run acts for (lib/classroomReconcileRuns.js).
// Two teachers' runs for one student are two entries, so neither replaces the
// other; every other push has no scope and keeps the id it always had.
function queueEntryId(assignmentId, studentId, reason, scope = "") {
  return [assignmentId, studentId, reason, ...(clean(scope) ? [scope] : [])]
    .map((part) => encodeURIComponent(clean(part))).join("__");
}

// What a reconcile run's entry carries to its release signal, and on to the
// entry a push refused for the limit is queued again with: the run's id and
// the teacher whose posts it acts on. Nothing for every other push.
function runFields({ runId, scopeTeacherUid } = {}) {
  const scope = clean(scopeTeacherUid);
  if (!scope) return {};
  return { scopeTeacherUid: scope, ...(clean(runId) ? { runId: clean(runId) } : {}) };
}

function quotaBackoffMs(quotaRetry) {
  return Math.min(60_000 * 2 ** Math.max(0, Number(quotaRetry) || 0), 30 * 60_000);
}

// The entries for one assignment's students (none when it names no assignment or reason).
function entriesFor({ assignmentId, studentIds, reason, requestedAt = new Date().toISOString(), source = null, nowMs = Date.now(), runId = null, scopeTeacherUid = null }) {
  const assignment = clean(assignmentId);
  const why = clean(reason);
  const run = runFields({ runId, scopeTeacherUid });
  const students = [...new Set((studentIds || []).map(clean).filter(Boolean))];
  if (!assignment || !why) return null;
  return students.map((studentId) => ({
    id: queueEntryId(assignment, studentId, why, run.scopeTeacherUid),
    data: {
      assignmentId: assignment,
      studentId,
      reason: why,
      requestedAt,
      source,
      ...run,
      quotaRetry: 0,
      notBefore: Timestamp.fromMillis(nowMs),
      queuedAt: FieldValue.serverTimestamp(),
    },
  }));
}

/**
 * Queues one push per student. A later request for the same assignment,
 * student and reason replaces the waiting one, so a class flagged twice is
 * sent once.
 */
async function enqueueClassroomPushes(db, {
  assignmentId,
  studentIds,
  reason,
  requestedAt = new Date().toISOString(),
  source = null,
  nowMs = Date.now(),
  runId = null,
  scopeTeacherUid = null,
}) {
  const entries = entriesFor({ assignmentId, studentIds, reason, requestedAt, source, nowMs, runId, scopeTeacherUid });
  if (!entries?.length) return 0;
  const stamp = await districtStampFor();
  for (let start = 0; start < entries.length; start += 400) {
    const batch = db.batch();
    entries.slice(start, start + 400).forEach(({ id, data }) => {
      const ref = db.collection(CLASSROOM_PUSH_QUEUE).doc(id);
      batch.set(ref, stamp(ref, data));
    });
    // eslint-disable-next-line no-await-in-loop
    await batch.commit();
  }
  return entries.length;
}

// A transaction holds 500 writes: the class's entries and its state document.
const MAX_ENTRIES_WITH_STATE = 499;

/**
 * A checkpoint scheduler's pushes for one assignment AND the state that says
 * they were queued, in one transaction, so a run cut off between the two can
 * no longer leave the pushes queued and the state unwritten (the next run then
 * queued the class again). The stored state is read in the same transaction,
 * for the stamp. `stateFields(count)` is the state's merge. A class of more
 * than 499 students keeps the old order, entries then state, and says so.
 * Answers how many students were queued.
 */
async function enqueueClassroomPushesWithState(db, args, { stateRef, stateFields, logger = console }) {
  const entries = entriesFor(args) || [];
  const stamp = await districtStampFor();
  const writeState = (transaction, storedState, count) => transaction.set(stateRef, stamp(stateRef, stateFields(count), { stored: storedState }), { merge: true });
  if (entries.length <= MAX_ENTRIES_WITH_STATE) {
    await db.runTransaction(async (transaction) => {
      const storedState = await transaction.get(stateRef);
      entries.forEach(({ id, data }) => {
        const ref = db.collection(CLASSROOM_PUSH_QUEUE).doc(id);
        transaction.set(ref, stamp(ref, data));
      });
      writeState(transaction, storedState, entries.length);
    });
    return entries.length;
  }
  logger.warn("Classroom checkpoint: a class too large for one transaction is queued before its state is written", { assignmentId: args.assignmentId, students: entries.length });
  const count = await enqueueClassroomPushes(db, args);
  await db.runTransaction(async (transaction) => writeState(transaction, await transaction.get(stateRef), count));
  return count;
}

/**
 * After Google refused a push for the per-minute limit. Keeps the reason, so
 * the push resolves the same Classroom stage, and counts the retry, which
 * stops a forced retry from re-sending columns that already went through.
 * An entry already waiting for the same push is left alone: it sends every
 * column this one could not.
 */
async function requeueClassroomPushAfterQuota(db, {
  assignmentId,
  studentId,
  reason,
  quotaRetry = 0,
  nowMs = Date.now(),
  runId = null,
  scopeTeacherUid = null,
}) {
  const run = runFields({ runId, scopeTeacherUid });
  const attempt = Math.max(0, Number(quotaRetry) || 0);
  if (attempt >= MAX_QUOTA_RETRIES) return { requeued: false };
  const why = clean(reason) || "quota-retry";
  const retryAtMs = nowMs + quotaBackoffMs(attempt);
  const stamp = await districtStampFor();
  try {
    await db.collection(CLASSROOM_PUSH_QUEUE).doc(queueEntryId(assignmentId, studentId, why, run.scopeTeacherUid)).create(stamp(CLASSROOM_PUSH_QUEUE, {
      assignmentId: clean(assignmentId),
      studentId: clean(studentId),
      reason: why,
      requestedAt: new Date(nowMs).toISOString(),
      source: "classroom-quota",
      ...run,
      quotaRetry: attempt + 1,
      notBefore: Timestamp.fromMillis(retryAtMs),
      queuedAt: FieldValue.serverTimestamp(),
    }));
  } catch (error) {
    if (error?.code !== 6 && !/already exists/i.test(String(error?.message || ""))) throw error;
  }
  return { requeued: true, retryAt: new Date(retryAtMs).toISOString() };
}

/**
 * Classroom requests one student's push for this assignment can cost each
 * teacher: every column either grade trigger sends to, times three.
 */
function classroomRequestsPerStudent(publications = []) {
  const byTeacher = new Map();
  for (const publication of publications) {
    if (publication?.status !== "published" || !publication.courseworkId) continue;
    let columns = 0;
    // syncGradeToClassroom
    if (publication.gradePassbackEnabled !== false) columns += 1;
    // syncSectionGradeToClassroom
    if (publication.publicationKind === "section" && publication.sectionGradePassbackEnabled !== false) columns += 1;
    if (!columns) continue;
    const teacher = clean(publication.teacherUid) || LEGACY_TEACHER;
    byTeacher.set(teacher, (byTeacher.get(teacher) || 0) + columns * REQUESTS_PER_COLUMN);
  }
  return byTeacher;
}

/**
 * Which of the due entries (oldest first) go out this minute. A teacher's
 * first entry always goes, however many columns it has, so one wide
 * assignment cannot wait forever; one entry per assignment and student a run,
 * so two reasons for the same student are never collapsed into one write.
 */
function planClassroomPushDrain(entries, costByAssignment, {
  teacherBudget = TEACHER_REQUESTS_PER_DRAIN,
  projectBudget = PROJECT_REQUESTS_PER_DRAIN,
  maxEntries = MAX_ENTRIES_PER_DRAIN,
} = {}) {
  const used = new Map();
  let projectUsed = 0;
  const release = [];
  const releasedPushes = new Set();
  for (const entry of entries) {
    if (release.length >= maxEntries) break;
    const push = `${entry.assignmentId}/${entry.studentId}`;
    if (releasedPushes.has(push)) continue;
    const costs = costByAssignment.get(entry.assignmentId) || new Map();
    let total = 0;
    let fits = true;
    costs.forEach((cost, teacher) => {
      total += cost;
      const spent = used.get(teacher) || 0;
      if (spent > 0 && spent + cost > teacherBudget) fits = false;
    });
    if (projectUsed > 0 && projectUsed + total > projectBudget) fits = false;
    if (!fits) continue;
    costs.forEach((cost, teacher) => used.set(teacher, (used.get(teacher) || 0) + cost));
    projectUsed += total;
    releasedPushes.add(push);
    release.push(entry);
  }
  return { release, held: entries.length - release.length, requestsByTeacher: used, projectRequests: projectUsed };
}

function releaseSignalFor(entry, releasedAt) {
  // requestedAt is the release time, so the signal always differs from the
  // last one and the triggers run. Only `reason` decides what they send.
  const signal = {
    requestedAt: releasedAt,
    reason: entry.reason,
    source: "classroom-push-queue",
    firstRequestedAt: entry.requestedAt || null,
  };
  if (Number(entry.quotaRetry) > 0) signal.quotaRetry = Number(entry.quotaRetry);
  return { ...signal, ...runFields(entry) };
}

/**
 * The drain's lease. One for the whole platform, as shipped; with scopeJobWalks
 * on, one per district (the jobs design, decision 1): a run's first district
 * would otherwise hold the lease when the next district's pass asks. The
 * current district keeps today's id.
 */
async function drainLeaseId(walkDistrict) {
  if (!walkDistrict) return CLASSROOM_PUSH_DRAIN_LEASE_ID;
  const { resolveDistrictProfile } = await import("../shared/districtProfile.mjs");
  return walkDistrict === resolveDistrictProfile().id ? CLASSROOM_PUSH_DRAIN_LEASE_ID : `${CLASSROOM_PUSH_DRAIN_LEASE_ID}-${walkDistrict}`;
}

/*
 * Scheduler runs overlap: one starts every minute and may run for 120 seconds.
 * A run takes the lease before it reads anything, for longer than any run can
 * last, and the one holding it is named by a token. A run that finds the lease
 * held does nothing. When it ends, the run gives the lease back to the end of
 * its own minute (one minute's worth a minute, as before), unless another run
 * has taken it since.
 */
const DRAIN_LEASE_MS = 130_000;
const DRAIN_PACE_MS = 55_000;

async function acquireDrainLease(db, nowMs, walkDistrict = null) {
  const ref = db.collection(CLASSROOM_PUSH_QUEUE_STATE).doc(await drainLeaseId(walkDistrict));
  const stamp = await districtStampFor();
  const holder = randomUUID();
  const held = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const leaseUntil = snapshot.exists ? snapshot.data()?.leaseUntil?.toMillis?.() || 0 : 0;
    if (leaseUntil > nowMs) return false;
    transaction.set(ref, stamp(ref, { leaseUntil: Timestamp.fromMillis(nowMs + DRAIN_LEASE_MS), holder }, { stored: snapshot }), { merge: true });
    return true;
  });
  return held ? { ref, holder } : null;
}

async function returnDrainLease(db, lease, nowMs) {
  const stamp = await districtStampFor();
  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(lease.ref);
    if (snapshot.data()?.holder !== lease.holder) return;
    transaction.set(lease.ref, stamp(lease.ref, { leaseUntil: Timestamp.fromMillis(nowMs + DRAIN_PACE_MS), holder: null }, { stored: snapshot }), { merge: true });
  });
}

const FAILED_PRECONDITION = 9;
const refusedPrecondition = (error) => error?.code === FAILED_PRECONDITION || /FAILED_PRECONDITION/i.test(String(error?.message || ""));

async function drainClassroomPushQueue(db, { nowMs = Date.now(), walkDistrict = null } = {}) {
  const empty = { due: 0, released: 0, held: 0, missingGradeRecords: 0, superseded: 0, requestsByTeacher: {} };
  const lease = await acquireDrainLease(db, nowMs, walkDistrict);
  if (!lease) return { ...empty, skipped: "another run holds the lease" };
  try {
    return await drainUnderLease(db, { nowMs, walkDistrict, empty });
  } finally {
    await returnDrainLease(db, lease, nowMs);
  }
}

async function drainUnderLease(db, { nowMs, walkDistrict, empty }) {
  // `walkDistrict`: with scopeJobWalks on, the pass's own district's pushes only (the jobs design, decision 1).
  const queue = walkDistrict ? db.collection(CLASSROOM_PUSH_QUEUE).where("district", "==", walkDistrict) : db.collection(CLASSROOM_PUSH_QUEUE);
  const snapshot = await queue
    .where("notBefore", "<=", Timestamp.fromMillis(nowMs))
    .orderBy("notBefore")
    .limit(QUEUE_READ_LIMIT)
    .get();
  if (snapshot.empty) return empty;

  const entries = snapshot.docs.map((doc) => ({ ref: doc.ref, readAt: doc.updateTime, ...doc.data() }));
  const costByAssignment = new Map();
  for (const assignmentId of new Set(entries.map((entry) => entry.assignmentId))) {
    // eslint-disable-next-line no-await-in-loop
    const publications = await db.collection("classroomLinks")
      .where("assignmentId", "==", assignmentId)
      .select(...["status", "courseworkId", "publicationKind", "gradePassbackEnabled", "sectionGradePassbackEnabled", "teacherUid"], ...(walkDistrict ? ["district"] : []))
      .get();
    costByAssignment.set(assignmentId, classroomRequestsPerStudent(publications.docs.map((doc) => doc.data() || {})));
  }
  const plan = planClassroomPushDrain(entries, costByAssignment);

  const gradeSnapshots = plan.release.length
    ? await db.getAll(...plan.release.map((entry) => db.doc(`grades/${entry.studentId}`)), { fieldMask: walkDistrict ? ["district"] : [] })
    : [];
  const releasedAt = new Date(nowMs).toISOString();
  let missingGradeRecords = 0;
  let superseded = 0;
  // An entry's release signal and its delete go together, and the delete only
  // if the entry is still the one read: one another run released since, or
  // queued again (a quota retry, a newer request), is left as it is.
  const write = (batch, entry, gradeSnapshot) => {
    if (gradeSnapshot?.exists) batch.update(gradeSnapshot.ref, new FieldPath("classroomReleaseSignals", entry.assignmentId), releaseSignalFor(entry, releasedAt));
    batch.delete(entry.ref, { lastUpdateTime: entry.readAt });
  };
  // An update and a delete per entry stays under the 500-write batch limit.
  for (let start = 0; start < plan.release.length; start += 200) {
    const chunk = plan.release.slice(start, start + 200).map((entry, offset) => ({ entry, gradeSnapshot: gradeSnapshots[start + offset] }));
    const batch = db.batch();
    chunk.forEach(({ entry, gradeSnapshot }) => write(batch, entry, gradeSnapshot));
    try {
      // eslint-disable-next-line no-await-in-loop
      await batch.commit();
      missingGradeRecords += chunk.filter(({ gradeSnapshot }) => !gradeSnapshot?.exists).length;
    } catch (error) {
      if (!refusedPrecondition(error)) throw error;
      // One entry changed since it was read: the rest go one at a time.
      for (const { entry, gradeSnapshot } of chunk) {
        const single = db.batch();
        write(single, entry, gradeSnapshot);
        try {
          // eslint-disable-next-line no-await-in-loop
          await single.commit();
          if (!gradeSnapshot?.exists) missingGradeRecords += 1;
        } catch (singleError) {
          if (!refusedPrecondition(singleError)) throw singleError;
          superseded += 1;
        }
      }
    }
  }
  return {
    due: entries.length,
    released: plan.release.length - missingGradeRecords - superseded,
    held: plan.held,
    missingGradeRecords,
    superseded,
    requestsByTeacher: Object.fromEntries(plan.requestsByTeacher),
  };
}

/** Waiting entries per assignment, for the teacher's grade passback monitor. */
async function waitingClassroomPushes(db, { limit = QUEUE_READ_LIMIT } = {}) {
  const snapshot = await db.collection(CLASSROOM_PUSH_QUEUE)
    .select("assignmentId", "studentId", "notBefore", "quotaRetry")
    .limit(limit)
    .get();
  return snapshot.docs.map((doc) => {
    const data = doc.data() || {};
    return {
      assignmentId: clean(data.assignmentId),
      studentId: clean(data.studentId),
      notBefore: data.notBefore?.toDate?.()?.toISOString?.() || null,
      quotaRetry: Number(data.quotaRetry) || 0,
    };
  });
}

module.exports = {
  CLASSROOM_PUSH_QUEUE,
  DRAIN_LEASE_MS,
  MAX_QUOTA_RETRIES,
  PROJECT_REQUESTS_PER_DRAIN,
  REQUESTS_PER_COLUMN,
  TEACHER_REQUESTS_PER_DRAIN,
  classroomRequestsPerStudent,
  drainClassroomPushQueue,
  enqueueClassroomPushes,
  enqueueClassroomPushesWithState,
  MAX_ENTRIES_WITH_STATE,
  planClassroomPushDrain,
  queueEntryId,
  quotaBackoffMs,
  releaseSignalFor,
  requeueClassroomPushAfterQuota,
  waitingClassroomPushes,
};
