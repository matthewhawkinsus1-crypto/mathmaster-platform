"use strict";

/*
 * MESSAGES TO FAMILIES THROUGH TEAMS (Parent Contact → Failure notices).
 * Plan: docs/plans/2026-12-04-teams-failure-notices.md.
 *
 * The teacher picks a class's students below 70 in TEAMS (or every family,
 * for a class-wide message), writes one general message and presses Send
 * through TEAMS. The job is queued here, and the MathMaster TEAMS Sync
 * extension in the teacher's own Chrome sends it from their signed-in TEAMS
 * (Email Parents, with each student's own grade attached), reporting back
 * through teamsNoticeOutbox. Each student it went to gets a Parent Contacts
 * record. The rules are in shared/teamsNotices.mjs and the queue in
 * lib/teamsNoticeOutbox.js; these callables authorize and translate.
 *
 * Server-only collections (firestore.rules):
 *   teamsNoticeJobs/{jobId}               one press of TEAMS's Send, queued to sent
 *   teamsNoticeSettings/{teacherEmail}    the teacher's saved default text
 *   disciplineStatus/teamsNotices         the switch: off / on, its own (not
 *                                         SchoolStatus's), set by the root
 *                                         administrator (setTeamsNoticeSwitch)
 */

const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const authLib = require("./lib/auth");
const noticeOutbox = require("./lib/teamsNoticeOutbox");
const { withCallerDistrict } = require("./lib/districtRequest");
const {
  CLASS_COLLECTION,
  callerEmail,
  requireEnteredPlatformAdmin,
  requireTeacher,
  requireDistrictFeature,
} = require("./functionsCommon");

const noticeText = (value, max = 200) => String(value ?? "").trim().slice(0, max);
const KINDS = ["failure", "classWide"];

/** The queue's own refusals become callable errors with their code. */
async function noticeCall(fn) {
  try {
    return await fn();
  } catch (error) {
    if (error?.name === "TeamsNoticeError") throw new HttpsError(error.code || "failed-precondition", error.message);
    throw error;
  }
}

/**
 * The class's own teacher of record, or a refusal. Not even the root
 * administrator: the email goes out from that teacher's TEAMS, under their
 * name, and the Parent Contacts records are theirs.
 */
async function noticeClassAuthority(db, request, classId) {
  const cleanClassId = noticeText(classId, 200);
  if (!cleanClassId) throw new HttpsError("invalid-argument", "classId is required.");
  const snapshot = await db.collection(CLASS_COLLECTION).doc(cleanClassId).get();
  if (!snapshot.exists) throw new HttpsError("not-found", "That class no longer exists.");
  const email = callerEmail(request);
  const classData = snapshot.data() || {};
  const teacherOfRecord = String(classData.teacherOfRecord || "").trim().toLowerCase();
  if (!email || teacherOfRecord !== email) {
    throw new HttpsError("permission-denied", "Only the class's teacher of record can send its families an email through TEAMS: it goes out from that teacher's TEAMS.");
  }
  return { classId: cleanClassId, email, classData };
}

const kindOf = (value) => {
  const kind = noticeText(value, 20);
  if (!KINDS.includes(kind)) throw new HttpsError("invalid-argument", "Choose a failure notice or a class-wide message.");
  return kind;
};

/** The Failure notices screen for one class: the students, the default text, the switch, the class's emails. */
exports.prepareTeamsNotices = onCall(withCallerDistrict("prepareTeamsNotices", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("failureNotices", request.auth);
  const db = getFirestore();
  const authority = await noticeClassAuthority(db, request, request.data?.classId);
  return noticeCall(() => noticeOutbox.prepareTeamsNotices({
    db,
    teacherEmail: authority.email,
    classId: authority.classId,
    kind: kindOf(request.data?.kind || "failure"),
    fallbackTeacherName: noticeText(request.auth?.token?.name, 120),
    canSetSwitch: request.auth?.token?.rootAdmin === true && authLib.isRootAdminEmail(authority.email),
    nowMs: Date.now(),
  }));
}));

/** The teacher's own default subject and message for one kind. */
exports.saveTeamsNoticeDefault = onCall(withCallerDistrict("saveTeamsNoticeDefault", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("failureNotices", request.auth);
  const email = callerEmail(request);
  if (!email) throw new HttpsError("permission-denied", "A teacher account is required.");
  return noticeCall(() => noticeOutbox.saveTeamsNoticeDefault({
    db: getFirestore(),
    teacherEmail: email,
    kind: kindOf(request.data?.kind),
    subject: noticeText(request.data?.subject, 1000),
    body: noticeText(request.data?.body, 10000),
    nowMs: Date.now(),
  }));
}));

/**
 * Send through TEAMS: queue the class's email for the ticked students. The
 * server rebuilds the list from its own TEAMS reading; `familyCount` is the
 * number the teacher's confirm named, and must match.
 */
exports.queueTeamsNotices = onCall(withCallerDistrict("queueTeamsNotices", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("failureNotices", request.auth);
  const db = getFirestore();
  const authority = await noticeClassAuthority(db, request, request.data?.classId);
  const kind = kindOf(request.data?.kind);
  const studentIds = Array.isArray(request.data?.studentIds)
    ? request.data.studentIds.map((id) => noticeText(id, 320)).filter(Boolean).slice(0, 200)
    : [];
  const result = await noticeCall(() => noticeOutbox.queueTeamsNotices({
    db,
    teacherEmail: authority.email,
    classId: authority.classId,
    classData: authority.classData,
    kind,
    studentIds,
    subject: noticeText(request.data?.subject, 1000),
    body: noticeText(request.data?.body, 10000),
    familyCount: Number(request.data?.familyCount),
    nowMs: Date.now(),
  }));
  logger.info("TEAMS emails queued", {
    by: authority.email, classId: authority.classId, kind, mode: result.mode, jobs: result.jobs.length, families: result.familyCount,
  });
  return result;
}));

/** The teacher's TEAMS emails of the last two weeks (one class, or all). */
exports.listTeamsNotices = onCall(withCallerDistrict("listTeamsNotices", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("failureNotices", request.auth);
  const email = callerEmail(request);
  if (!email) throw new HttpsError("permission-denied", "A teacher account is required.");
  const jobs = await noticeOutbox.listTeamsNotices({ db: getFirestore(), teacherEmail: email, classId: noticeText(request.data?.classId, 200), nowMs: Date.now() });
  return { jobs };
}));

/** The teacher's decision on one email: cancel, send again, or record that it was sent. */
exports.resolveTeamsNotice = onCall(withCallerDistrict("resolveTeamsNotice", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("failureNotices", request.auth);
  const action = noticeText(request.data?.action, 20);
  if (!["cancel", "requeue", "markSent"].includes(action)) throw new HttpsError("invalid-argument", "Choose cancel, requeue or markSent.");
  const email = callerEmail(request);
  if (!email) throw new HttpsError("permission-denied", "A teacher account is required.");
  const result = await noticeCall(() => noticeOutbox.resolveTeamsNotice({
    db: getFirestore(), teacherEmail: email, jobId: noticeText(request.data?.jobId, 80), action,
    acknowledged: request.data?.acknowledged === true,
    nowMs: Date.now(),
    serverTimestamp: () => FieldValue.serverTimestamp(),
  }));
  logger.info("TEAMS email resolved by the teacher", { by: email, jobId: result.id, action, state: result.state });
  return result;
}));

const RUNNER_ID = /^[A-Za-z0-9_-]{6,80}$/;
const ATTEMPT_ID = /^[A-Za-z0-9-]{8,64}$/;

/**
 * The extension's one door, called through the teacher's open MathMaster tab
 * (window.mathmasterTeamsNotices, installed on every teacher screen), so it is
 * always the teacher's own session. Jobs are only ever the caller's own:
 *
 *   status   the switch and how many are waiting
 *   claim    the next job (or none), with a short lease
 *   start    about to press Send; refused means do NOT press Send
 *   report   sent | failed | unknown, with what TEAMS had selected at Send
 *   release  give back a claim that was not used
 */
exports.teamsNoticeOutbox = onCall(withCallerDistrict("teamsNoticeOutbox", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("failureNotices", request.auth);
  const db = getFirestore();
  const email = callerEmail(request);
  if (!email) throw new HttpsError("permission-denied", "A teacher account is required.");
  const action = noticeText(request.data?.action, 20);
  const nowMs = Date.now();
  if (action === "status") return noticeOutbox.teamsNoticeStatus({ db, teacherEmail: email, nowMs });
  const runnerId = noticeText(request.data?.runnerId, 80);
  if (!RUNNER_ID.test(runnerId)) throw new HttpsError("invalid-argument", "The extension must name itself (runnerId).");
  if (action === "claim") return noticeCall(() => noticeOutbox.claimNextTeamsNotice({ db, teacherEmail: email, runnerId, nowMs }));
  const jobId = noticeText(request.data?.jobId, 80);
  const attemptId = noticeText(request.data?.attemptId, 64);
  if (!ATTEMPT_ID.test(attemptId)) throw new HttpsError("invalid-argument", "attemptId is required.");
  if (action === "start") return noticeCall(() => noticeOutbox.startTeamsNotice({ db, teacherEmail: email, jobId, attemptId, nowMs }));
  if (action === "release") {
    return noticeCall(() => noticeOutbox.releaseTeamsNotice({ db, teacherEmail: email, jobId, attemptId, reason: noticeText(request.data?.reason, 200), nowMs }));
  }
  if (action === "report") {
    const confirmation = request.data?.confirmation && typeof request.data.confirmation === "object" ? request.data.confirmation : {};
    const ids = (value) => (Array.isArray(value) ? value.map((id) => noticeText(id, 20)).filter(Boolean).slice(0, 200) : null);
    const result = await noticeCall(() => noticeOutbox.reportTeamsNotice({
      db, teacherEmail: email, jobId, attemptId,
      outcome: noticeText(request.data?.outcome, 20),
      reason: noticeText(request.data?.reason, 300),
      confirmation: {
        selectedAtSend: ids(confirmation.selectedAtSend) || [],
        sentTo: ids(confirmation.sentTo),
        familyCount: confirmation.familyCount === null || confirmation.familyCount === undefined ? null : Number(confirmation.familyCount),
        note: noticeText(confirmation.note, 200),
        // Chosen students TEAMS could not email, by district ID and why (the server names them).
        skipped: Array.isArray(confirmation.skipped)
          ? confirmation.skipped.slice(0, 200).map((entry) => ({ sis: noticeText(entry?.sis, 20), why: noticeText(entry?.why, 20) })).filter((entry) => entry.sis)
          : [],
        // TEAMS's own subject, as read back before Send, when MathMaster's was empty.
        subject: noticeText(confirmation.subject, 200),
      },
      nowMs,
      serverTimestamp: () => FieldValue.serverTimestamp(),
    }));
    logger.info("TEAMS email reported", { by: email, jobId, state: result.state, recipients: result.recipients ?? 0 });
    return result;
  }
  throw new HttpsError("invalid-argument", "Choose status, claim, start, report or release.");
}));

/**
 * The switch for emails to families through TEAMS, for the root administrator
 * only: off (nothing is queued or handed out) or on. There is no test mode:
 * TEAMS has no test recipients, so any send reaches the real parents on file.
 * The Failure notices screen asks to confirm first.
 */
exports.setTeamsNoticeSwitch = onCall(withCallerDistrict("setTeamsNoticeSwitch", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("failureNotices", request.auth);
  await requireEnteredPlatformAdmin(request);
  const result = await noticeCall(() => noticeOutbox.setTeamsNoticeSwitch({
    db: getFirestore(),
    mode: noticeText(request.data?.mode, 10),
    byEmail: callerEmail(request),
    nowMs: Date.now(),
  }));
  logger.info("TEAMS notices switch changed", { by: callerEmail(request), mode: result.mode });
  return result;
}));
