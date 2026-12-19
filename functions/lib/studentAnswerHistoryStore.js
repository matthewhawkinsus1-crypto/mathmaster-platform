// EVERY ATTEMPT'S ANSWER, WRITTEN (captures C1 and C2; the record and its
// limits are functions/shared/studentAnswerHistory.mjs).
//
// THREE PROMISES, each held by tests/platform/studentAnswerHistory.test.mjs:
//
//   1. OFF MEANS NOTHING. While district stamping is off (as shipped,
//      DISTRICT_TENANCY.stampNewWrites) nothing here reads or writes anything:
//      not even the switch. While stamping is on and a capture's switch is
//      off, the switch is read (at most once a minute per server instance)
//      and nothing is written.
//   2. FAIL CLOSED. A switch that cannot be read is off for that minute. The
//      student never sees the error.
//   3. THE STUDENT'S ANSWER WINS. The history is written AFTER the answer has
//      committed, in its own small transaction. Any failure (the district
//      stamp refusing, contention, a quota) is logged as "answer history
//      missed" and never thrown: the answer is already recorded and the
//      student's response is the same. The cost: an instance that stops
//      between the two writes loses that one attempt from the history.

const logger = require("firebase-functions/logger");
const { districtStampFor } = require("./districtStamp");

/** How long one instance trusts the switch it read: a capture turned off stops within this time. */
const CAPTURE_SWITCH_TTL_MS = 60 * 1000;

let historyModule = null;
let tenancyModule = null;
const modules = async () => {
  if (!historyModule) historyModule = await import("../shared/studentAnswerHistory.mjs");
  if (!tenancyModule) tenancyModule = await import("../shared/districtTenancy.mjs");
  return { history: historyModule, tenancy: tenancyModule };
};

let cachedSwitches = null; // { atMs, switches }

/** Tests only: forget the switch this instance read. */
function resetCaptureSwitchCache() {
  cachedSwitches = null;
}

/**
 * The capture switches, read at most once per CAPTURE_SWITCH_TTL_MS on this
 * instance. A failed read is all off (and is trusted for the same minute, so a
 * failing database is not asked again on every answer).
 */
async function captureSwitches(db, { nowMs = Date.now() } = {}) {
  const { history } = await modules();
  if (cachedSwitches && nowMs - cachedSwitches.atMs < CAPTURE_SWITCH_TTL_MS && nowMs >= cachedSwitches.atMs) {
    return cachedSwitches.switches;
  }
  let switches = history.CAPTURES_ALL_OFF;
  try {
    const snapshot = await db.collection(history.CAPTURE_FLAG_COLLECTION).doc(history.CAPTURE_FLAG_DOCUMENT).get();
    switches = history.captureSwitchesFromFlag(snapshot.exists ? snapshot.data() : null);
  } catch (error) {
    logger.warn("student data capture: the switch could not be read, so nothing is captured", {
      event: "studentDataCaptureSwitchUnread", code: error?.code || null, message: error?.message || String(error),
    });
  }
  cachedSwitches = { atMs: nowMs, switches };
  return switches;
}

/** Is `capture` on? Never reads anything while district stamping is off. */
async function captureIsOn(db, capture, { nowMs = Date.now() } = {}) {
  const { tenancy } = await modules();
  if (tenancy.districtTenancy().stampNewWrites !== true) return false;
  const switches = await captureSwitches(db, { nowMs });
  return switches[capture] === true;
}

const missed = (capture, recordId, error) => {
  logger.warn("answer history missed", {
    event: "studentAnswerHistoryMissed",
    capture,
    recordId: recordId || null,
    code: error?.code || null,
    message: error?.message || String(error),
  });
  return "missed";
};

/**
 * Record one attempt. `base` is what newHistoryRecord needs ({ kind,
 * studentId, assignmentId, ... }); `attempt` is buildHistoryAttempt's input.
 * Answers "off", "recorded", "unchanged" (the same submission again) or
 * "missed". Never throws.
 */
async function recordAnswerAttempt(db, { capture, recordId, base, attempt, nowMs = Date.now() } = {}) {
  try {
    if (!(await captureIsOn(db, capture, { nowMs }))) return "off";
    if (!recordId) return missed(capture, recordId, new Error("The question could not be named."));
    const { history } = await modules();
    const built = history.buildHistoryAttempt(attempt);
    const now = new Date(nowMs);
    const stamp = await districtStampFor();
    const ref = db.collection(history.STUDENT_ANSWER_HISTORY_COLLECTION).doc(recordId);
    return await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const current = snapshot.exists
        ? snapshot.data()
        : history.newHistoryRecord({ ...base, schoolYear: history.schoolYearOf(built.occurredAt ?? nowMs), now });
      const next = history.appendHistoryAttempt(current, built, { now });
      if (!next) return "unchanged";
      transaction.set(ref, stamp(ref, next, { stored: snapshot }));
      return "recorded";
    });
  } catch (error) {
    return missed(capture, recordId, error);
  }
}

/**
 * C1: an assignment attempt the grading already recorded (submissions, draft
 * recovery, deadline auto-submits). `input` is assignmentAttemptForHistory's.
 * Called after the answer's transaction committed; never throws. Nothing is
 * built, read or written while the capture is off.
 */
async function recordAssignmentAttempt(db, input, { nowMs = Date.now() } = {}) {
  const capture = "assignmentAnswerHistory";
  try {
    if (!(await captureIsOn(db, capture, { nowMs }))) return "off";
    const { history } = await modules();
    const entry = history.assignmentAttemptForHistory(input);
    if (!entry) return "not-an-attempt";
    return await recordAnswerAttempt(db, { ...entry, nowMs });
  } catch (error) {
    return missed(capture, null, error);
  }
}

/**
 * C1: the answers a Recovery action graded (recoveryAttemptsForHistory's
 * input). After the action's transaction committed; never throws.
 */
async function recordRecoveryAttempts(db, input, { nowMs = Date.now() } = {}) {
  const capture = "assignmentAnswerHistory";
  try {
    if (!(await captureIsOn(db, capture, { nowMs }))) return "off";
    const { history } = await modules();
    const entries = history.recoveryAttemptsForHistory(input);
    const outcomes = [];
    for (const entry of entries) {
      // eslint-disable-next-line no-await-in-loop
      outcomes.push(await recordAnswerAttempt(db, { ...entry, nowMs }));
    }
    return outcomes.length ? outcomes : "not-an-attempt";
  } catch (error) {
    return missed(capture, null, error);
  }
}

/**
 * C2: one graded attempt on a My Math Path question, after submitPathResponse
 * committed. Answers "off", "not-an-attempt" or recordAnswerAttempt's answer.
 * Never throws.
 */
async function recordPathAttempt(db, input, { nowMs = Date.now() } = {}) {
  const capture = "pathAnswerHistory";
  try {
    if (!(await captureIsOn(db, capture, { nowMs }))) return "off";
    const { history } = await modules();
    const entry = history.pathAttemptForHistory(input);
    if (!entry) return "not-an-attempt";
    return await recordAnswerAttempt(db, { ...entry, nowMs });
  } catch (error) {
    return missed(capture, null, error);
  }
}

/**
 * A teacher's decision beside a question's attempts. Only on a record that
 * already exists: an override is not an answer, so it never starts one.
 * Answers "off", "recorded", "none" or "missed". Never throws.
 */
async function recordAnswerOverride(db, { capture, recordId, override, nowMs = Date.now() } = {}) {
  try {
    if (!(await captureIsOn(db, capture, { nowMs }))) return "off";
    if (!recordId) return "none";
    const { history } = await modules();
    const stamp = await districtStampFor();
    const ref = db.collection(history.STUDENT_ANSWER_HISTORY_COLLECTION).doc(recordId);
    return await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists) return "none";
      const next = history.appendHistoryOverride(snapshot.data(), override, { now: new Date(nowMs) });
      if (!next) return "none";
      transaction.set(ref, stamp(ref, next, { stored: snapshot }));
      return "recorded";
    });
  } catch (error) {
    return missed(capture, recordId, error);
  }
}

/**
 * C1: a teacher's decision on an assignment, beside the attempts it is about.
 * With `questionIndex` (a response grade) the one question's record; without
 * it (a whole-assignment grade, or a held Recovery resolved, with
 * `recoverySection`) every record of this student's on this assignment of that
 * kind. Only records that exist: an override never starts one. Never throws.
 */
async function recordAssignmentOverride(db, {
  studentId, assignmentId, questionIndex = null, variantIndex = 0, recoverySection = null, override = {}, nowMs = Date.now(),
} = {}) {
  const capture = "assignmentAnswerHistory";
  try {
    if (!(await captureIsOn(db, capture, { nowMs }))) return "off";
    const { history } = await modules();
    if (questionIndex !== null && questionIndex !== undefined) {
      const recordId = history.assignmentHistoryId({ studentId, assignmentId, questionIndex, variantIndex });
      return await recordAnswerOverride(db, { capture, recordId, override, nowMs });
    }
    const found = await db.collection(history.STUDENT_ANSWER_HISTORY_COLLECTION)
      .where("studentId", "==", studentId)
      .where("assignmentId", "==", assignmentId)
      .get();
    const wanted = recoverySection
      ? found.docs.filter((entry) => entry.data()?.kind === history.ANSWER_HISTORY_KIND.RECOVERY && entry.data()?.recoverySection === recoverySection)
      : found.docs.filter((entry) => entry.data()?.kind === history.ANSWER_HISTORY_KIND.ASSIGNMENT);
    const outcomes = [];
    for (const entry of wanted) {
      // eslint-disable-next-line no-await-in-loop
      outcomes.push(await recordAnswerOverride(db, { capture, recordId: entry.id, override, nowMs }));
    }
    return outcomes.length ? outcomes : "none";
  } catch (error) {
    return missed(capture, null, error);
  }
}

/**
 * COMBINING TWO ACCOUNTS: every history record of the retired account copied
 * into the kept account (the retired records are left as they are, as for all
 * merged work, and go when that account is deleted). Not behind the capture
 * switches: records that exist follow the student whether or not capture is
 * still on. With no records (every account today) it is one empty query.
 */
async function copyAnswerHistoryToKeptAccount(db, { keepStudentId, retireStudentId, nowMs = Date.now() } = {}) {
  const { history } = await modules();
  const collection = db.collection(history.STUDENT_ANSWER_HISTORY_COLLECTION);
  const records = await collection.where("studentId", "==", retireStudentId).get();
  if (records.empty) return { copied: 0, alreadyCopied: 0 };
  const stamp = await districtStampFor();
  let copied = 0;
  let alreadyCopied = 0;
  for (const entry of records.docs) {
    const keepId = history.historyIdForStudent(entry.id, retireStudentId, keepStudentId);
    if (!keepId) continue;
    const keepRef = collection.doc(keepId);
    // eslint-disable-next-line no-await-in-loop
    const outcome = await db.runTransaction(async (transaction) => {
      const keepSnap = await transaction.get(keepRef);
      const next = history.combineHistoryRecords({
        keepRecord: keepSnap.exists ? keepSnap.data() : null,
        retireRecord: entry.data(),
        keepStudentId,
        retireStudentId,
        now: new Date(nowMs),
      });
      if (!next) return "already";
      transaction.set(keepRef, stamp(keepRef, next, { stored: keepSnap }));
      return "copied";
    });
    if (outcome === "copied") copied += 1;
    else alreadyCopied += 1;
  }
  return { copied, alreadyCopied };
}

/**
 * THE YEARLY REDUCTION (reduceStudentAnswerHistory): the records of every
 * school year that has ended cut to their first attempt only. Bounded per run;
 * a backlog finishes on later nights. `walkDistrict` (jobWalkDistrict) scopes
 * the pass to one district when job walks are scoped.
 */
async function reduceEndedAnswerHistory(db, { nowMs = Date.now(), walkDistrict = null, district = null, maxRounds = 10, pageSize = 300 } = {}) {
  const { history } = await modules();
  // Before the first known year has ended there is nothing to ask: no read.
  const years = history.endedSchoolYears({ now: nowMs, district });
  if (!years.length) return { reduced: 0, years };
  const stamp = await districtStampFor();
  let reduced = 0;
  for (const schoolYear of years) {
    let query = db.collection(history.STUDENT_ANSWER_HISTORY_COLLECTION)
      .where("schoolYear", "==", schoolYear)
      .where("reducedAt", "==", null);
    if (walkDistrict) query = query.where("district", "==", walkDistrict);
    for (let round = 0; round < maxRounds; round += 1) {
      // eslint-disable-next-line no-await-in-loop
      const page = await query.limit(pageSize).get();
      if (page.empty) break;
      const batch = db.batch();
      let queued = 0;
      page.docs.forEach((entry) => {
        const next = history.reduceHistoryRecord(entry.data(), { now: nowMs, district });
        if (!next) return;
        batch.set(entry.ref, stamp(entry.ref, next, { stored: entry }));
        queued += 1;
      });
      if (!queued) break;
      // eslint-disable-next-line no-await-in-loop
      await batch.commit();
      reduced += queued;
      if (page.size < pageSize) break;
    }
  }
  // A record written when no year in the table covered its date has no
  // school year. Each night its year is asked again of the table as it is now
  // (schoolYearForRecord): once that year is known it is written onto the
  // record (so the next night finds it by year), and if that year has ended
  // the record is reduced at once.
  let filled = 0;
  let unknown = 0;
  let unyearQuery = db.collection(history.STUDENT_ANSWER_HISTORY_COLLECTION)
    .where("schoolYear", "==", null)
    .where("reducedAt", "==", null);
  if (walkDistrict) unyearQuery = unyearQuery.where("district", "==", walkDistrict);
  let after = null;
  for (let round = 0; round < maxRounds; round += 1) {
    let pageQuery = unyearQuery.orderBy("__name__").limit(pageSize);
    if (after) pageQuery = pageQuery.startAfter(after);
    // eslint-disable-next-line no-await-in-loop
    const page = await pageQuery.get();
    if (page.empty) break;
    const batch = db.batch();
    let queued = 0;
    page.docs.forEach((entry) => {
      const record = entry.data();
      const schoolYear = history.schoolYearForRecord(record, { district });
      if (!schoolYear) { unknown += 1; return; }
      const dated = { ...record, schoolYear };
      const next = history.reduceHistoryRecord(dated, { now: nowMs, district });
      batch.set(entry.ref, stamp(entry.ref, next || dated, { stored: entry }));
      queued += 1;
      if (next) reduced += 1;
      else filled += 1;
    });
    if (queued) {
      // eslint-disable-next-line no-await-in-loop
      await batch.commit();
    }
    after = page.docs[page.docs.length - 1];
    if (page.size < pageSize) break;
  }
  return { reduced, years, ...(filled || unknown ? { filled, unknown } : {}) };
}


module.exports = {
  CAPTURE_SWITCH_TTL_MS,
  captureSwitches,
  captureIsOn,
  recordAnswerAttempt,
  recordAssignmentAttempt,
  recordRecoveryAttempts,
  recordPathAttempt,
  recordAnswerOverride,
  recordAssignmentOverride,
  copyAnswerHistoryToKeptAccount,
  reduceEndedAnswerHistory,
  resetCaptureSwitchCache,
};
