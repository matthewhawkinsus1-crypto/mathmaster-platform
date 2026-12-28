// PLATFORM: which build is live, crash counts for the owner, student presence and spotlight frames,
// and the student data capture switches.
//
// One of the domain modules functions/index.js loads (see its header). The
// code here was moved from index.js as it stood; helpers that another domain
// also uses are in functionsCommon.js.

const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { districtStampFor, refuseUnissuedDistrict } = require("./lib/districtStamp");
const { stampCreatedRecord } = require("./lib/creationStamp");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentCreated, onDocumentDeleted } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const logger = require("firebase-functions/logger");
const { withCallerDistrict, withEachDistrict, withRecordDistrict } = require("./lib/districtRequest");
const { countRun } = require("./lib/scheduledRunRecord");
const { maintenanceStatusFor } = require("./lib/maintenance");
const { jobWalkDistrict } = require("./lib/jobWalkScope");
const liveSpotlight = require("./lib/liveSpotlight");
const studentSessionSummary = require("./lib/studentSessionSummary");
const { deployProvenance } = require("./lib/deployProvenance");
const {
  STUDENT_SESSION_SUMMARY_COLLECTION,
  requireRootAdmin,
  studentIdentity,
  studentDeletionMark,
  writeAdminAudit,
} = require("./functionsCommon");

// WHICH COMMIT IS LIVE (F-REL-3). Read-only and deliberately unauthenticated:
// it returns this deployment's provenance and nothing else — no request data,
// no Firestore, no secret. mathmaster-build.json already publishes the Hosting
// commit the same way. scripts/release-firebase.mjs redeploys it in every
// functions release and then calls it to prove the functions now serve the
// commit it just deployed; `--whats-live` reads it too. Capped at two
// instances so an anonymous caller cannot scale it into a bill.
exports.platformBuildInfo = onCall({ maxInstances: 2 }, withCallerDistrict("platformBuildInfo", () => ({
  codebase: deployProvenance.codebase,
  gitSha: deployProvenance.gitSha,
  gitShaShort: deployProvenance.gitShaShort,
  treeClean: deployProvenance.treeClean,
  writtenAt: deployProvenance.writtenAt,
})));

// IS MATHMASTER CLOSED FOR MAINTENANCE (lib/maintenance.js). What the closed
// screen asks before it goes away: where things stand, the server's own time
// (a device's clock can be wrong), and whether this caller is let in. It reads
// the flag through the hold's short cache and writes nothing; the answer says
// nothing about anybody but the caller. With the switch off it says "open".
exports.maintenanceStatus = onCall({ maxInstances: 5 }, withCallerDistrict("maintenanceStatus", (request) => maintenanceStatusFor(request)));

// CRASH COUNTS THE OWNER CAN SEE (lib/platformHealth.js, shared/crashReport.mjs).
// Off unless the root administrator turns it on. A device sends counts in
// closed-shape buckets, never a student, an answer, question text or a stack.
let platformHealthService = null;
const platformHealth = () => {
  if (!platformHealthService) {
    platformHealthService = require("./lib/platformHealth").createPlatformHealthService({ db: getFirestore(), HttpsError });
  }
  return platformHealthService;
};

// Any signed-in account; rate-limited per account per day inside. Capped
// instances: a crash storm must not become a bill.
exports.reportClientCrashes = onCall({ maxInstances: 5 }, withCallerDistrict("reportClientCrashes", (request) => platformHealth().report(request)));

// Root administrator: read or change the reporting mode, or turn it off and
// delete everything collected.
exports.managePlatformHealthReporting = onCall({ maxInstances: 2 }, withCallerDistrict("managePlatformHealthReporting", async (request) => {
  const actor = await requireRootAdmin(request);
  // Before the setting changes: the audit line below stamps, and a refusal there left the change made with no line.
  await refuseUnissuedDistrict(request.auth);
  return platformHealth().manage({
    data: request.data,
    actor,
    audit: (who, action, target, details) => writeAdminAudit(getFirestore(), who, action, target, details),
  });
}));

// THE STUDENT DATA CAPTURE SWITCHES (captures C1 and C2,
// functions/shared/studentAnswerHistory.mjs): root administrator only, one
// capture, on or off, with an admin audit entry. Off as shipped. Turning one
// ON is refused while district stamping is off, so no record is ever written
// without its district; turning one off is never refused. The flag holds only
// the switches (every signed-in client may read platformFlags): who changed it
// is in the audit log. Each server instance trusts what it read for a minute
// (functions/lib/studentAnswerHistoryStore.js), so "off" takes effect within
// that minute everywhere.
exports.setStudentDataCaptureSwitch = onCall({ maxInstances: 2 }, withCallerDistrict("setStudentDataCaptureSwitch", async (request) => {
  const actor = await requireRootAdmin(request);
  const [history, tenancy] = await Promise.all([
    import("./shared/studentAnswerHistory.mjs"),
    import("./shared/districtTenancy.mjs"),
  ]);
  const db = getFirestore();
  const flagRef = db.collection(history.CAPTURE_FLAG_COLLECTION).doc(history.CAPTURE_FLAG_DOCUMENT);
  const capture = typeof request.data?.capture === "string" ? request.data.capture.trim() : null;
  const on = request.data?.on;
  const stamp = await districtStampFor(request.auth);
  let decision;
  try {
    decision = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(flagRef);
      const result = history.decideCaptureSwitchChange({
        current: snapshot.exists ? snapshot.data() : null,
        capture,
        on,
        stampNewWrites: tenancy.districtTenancy().stampNewWrites === true,
      });
      if (result.changed) {
        transaction.set(flagRef, stamp(flagRef, { ...result.after, updatedAt: FieldValue.serverTimestamp() }, { stored: snapshot }));
      }
      return result;
    });
  } catch (error) {
    if (error instanceof history.CaptureSwitchError) {
      if (error.code === "failed-precondition") {
        await writeAdminAudit(db, actor, "student_data_capture_switch_refused", capture, { on: on === true, reason: "stamping-off" });
      }
      throw new HttpsError(error.code, error.message);
    }
    throw error;
  }
  if (decision.changed) {
    await writeAdminAudit(db, actor, "student_data_capture_switch_changed", capture, { on, before: decision.before[capture] });
    logger.info("student data capture switch changed", { by: actor.email, capture, on });
  }
  return { capture, on, changed: decision.changed, switches: decision.after };
}));

// EVERY ATTEMPT'S ANSWER, THE YEARLY REDUCTION (the owner's design; captures C1
// and C2): once a school year has ended, each of its answer history records
// keeps its first attempt only. The year's last day comes from one function
// (schoolYearEndDate in shared/studentAnswerHistory.mjs); there is no
// per-district year end yet, so every district uses the same date. Before the
// first known year has ended (2027-05-21) the job reads nothing. Bounded per
// night; a backlog finishes on later nights.
exports.reduceStudentAnswerHistory = onSchedule({
  schedule: "23 4 * * *",
  timeZone: "America/Chicago",
  timeoutSeconds: 300,
  invoker: "private",
}, withEachDistrict("reduceStudentAnswerHistory", undefined, async () => {
  const walkDistrict = await jobWalkDistrict();
  const result = await require("./lib/studentAnswerHistoryStore").reduceEndedAnswerHistory(getFirestore(), {
    walkDistrict,
    district: walkDistrict,
  });
  countRun(() => ({ reduced: result.reduced }));
  if (result.reduced) logger.info("Answer history reduced for ended school years", result);
}));

// Retention: daily counts are kept 30 days, rate-limit records 2. Its records are the platform's, no
// district's: it runs once, as the current district, however many districts there are (the jobs design).
const platformPassOnly = async () => [(await import("./shared/districtProfile.mjs")).resolveDistrictProfile().id];
exports.prunePlatformHealth = onSchedule({
  schedule: "41 3 * * *",
  timeZone: "America/Chicago",
  timeoutSeconds: 120,
  invoker: "private",
}, withEachDistrict("prunePlatformHealth", platformPassOnly, async () => {
  const removed = await platformHealth().prune();
  countRun(() => ({ daily: removed.daily, reporters: removed.reporters }));
  console.log("Platform health retention sweep", removed);
}));
const PRESENCE_STALE_AFTER_MS = 3 * 60 * 1000;

async function archiveStudentPresenceSnapshot({
  live = {},
  studentId: suppliedStudentId = null,
  observedAt = null,
} = {}) {
  const studentId = String(suppliedStudentId || live.studentId || "").trim();
  const assignmentId = String(live.assignmentId || "").trim();
  const startedAt = Number(live.startedAt) || 0;
  const summaryId = studentSessionSummary.sessionSummaryIdFor({ studentId, assignmentId, startedAt });
  if (!summaryId) return false;

  const db = getFirestore();
  const grade = await db.collection("grades").doc(studentId).get();
  // No roster row, no summary (SI06). A student permanently deleted while
  // their tab was open leaves a presence document behind (and an ID token
  // that worked for up to an hour); when it is swept or deleted, archiving it
  // would write a durable record of a student the deletion just erased. A
  // student with no row cannot sign in, so nothing real is lost.
  if (!grade.exists) return false;
  const gradeData = grade.data() || {};
  // Nor while the row is marked for deletion: the deletion removes the student's
  // presence BEFORE their roster row (the identity records go last, so a stopped
  // run can be finished), and the archive that triggers must not write them back.
  if (!(await studentDeletionMark()).rosterRowAcceptsEffects(grade)) return false;
  const ref = db.collection(STUDENT_SESSION_SUMMARY_COLLECTION).doc(summaryId);
  const endedAt = Number(observedAt) || Number(live.updatedAt) || Date.now();
  // The shared name resolver: the summary keeps a real name or null, never the id.
  const names = await studentIdentity();
  const stamp = await districtStampFor();

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const previous = snapshot.exists ? (snapshot.data() || {}) : {};
    const summary = studentSessionSummary.buildMergedSessionSummary({
      live,
      gradeData,
      studentId,
      previous,
      observedAt: endedAt,
      names,
    });
    if (!summary) return;

    transaction.set(ref, stamp(ref, {
      ...summary,
      updatedAt: FieldValue.serverTimestamp(),
      createdAt: previous.createdAt || FieldValue.serverTimestamp(),
    }, { stored: snapshot }), { merge: true });
  });
  return true;
}

// Normal clean exit. The stable session id means an accidental duplicate delete
// can only merge into the same compact record; it cannot manufacture another
// class session.
exports.archiveStudentPresenceSession = onDocumentDeleted("presence/{studentId}", withRecordDistrict("archiveStudentPresenceSession", async (event) => {
  const live = event.data?.data() || {};
  await archiveStudentPresenceSnapshot({
    live,
    studentId: event.params.studentId,
    observedAt: Number(live.updatedAt) || Date.now(),
  });
}));

// Browsers cannot guarantee a Firestore delete when a Chromebook tab is killed,
// the device sleeps, or Wi-Fi disappears. Sweep only documents whose heartbeat
// has been stale for at least three minutes. The transaction re-checks the live
// document immediately before deleting it, so a student who just reconnected is
// never expired by an old query result. The deletion trigger above performs the
// archive.
exports.expireStaleStudentPresence = onSchedule({
  schedule: "every 5 minutes",
  // setGlobalOptions({ invoker: "public" }) exists for Firebase client callables.
  // A scheduler job is server infrastructure, so override that global HTTPS
  // setting here rather than exposing the cleanup endpoint publicly.
  invoker: "private",
}, withEachDistrict("expireStaleStudentPresence", undefined, async () => {
  const db = getFirestore();
  const cutoff = Date.now() - PRESENCE_STALE_AFTER_MS;
  // With scopeJobWalks on, this district's students only (the jobs design, decision 1).
  const walkDistrict = await jobWalkDistrict();
  const stale = await (walkDistrict ? db.collection("presence").where("district", "==", walkDistrict) : db.collection("presence"))
    .where("updatedAt", "<", cutoff)
    .limit(500)
    .get();

  let expired = 0;
  for (const candidate of stale.docs) {
    // eslint-disable-next-line no-await-in-loop
    const didExpire = await db.runTransaction(async (transaction) => {
      const current = await transaction.get(candidate.ref);
      if (!current.exists) return false;
      const live = current.data() || {};
      if ((Number(live.updatedAt) || 0) >= cutoff) return false;
      transaction.delete(candidate.ref);
      return true;
    });
    if (didExpire) expired += 1;
  }

  countRun(() => ({ examined: stale.size, removed: expired }));
  if (expired) {
    logger.info("Expired stale student presence documents", {
      expired,
      scanned: stale.size,
      cutoff,
    });
  }
}));

// Client stop paths erase frames immediately. This sweep is the backstop for
// killed tabs, closed Chromebooks and lost networks: expired response-bearing
// presentation content is physically removed rather than retained as history.
exports.deleteExpiredStudentSpotlightFrames = onSchedule({
  schedule: "every 5 minutes",
  invoker: "private",
}, withEachDistrict("deleteExpiredStudentSpotlightFrames", undefined, async () => {
  const result = await liveSpotlight.deleteExpiredSpotlightFrames(getFirestore(), { walkDistrict: await jobWalkDistrict() });
  countRun(() => ({ removed: result.deleted }));
  if (result.deleted) logger.info("Deleted expired Student Spotlight frames", result);
}));

// THE SERVER DECIDES THE DISTRICT OF AN ASK-TEACHER QUESTION A STUDENT'S
// BROWSER CREATES (the owner's yes of 2026-12-12, cut to this one by the
// lead's decision of 2026-12-16; the design is in functions/lib/creationStamp.js).
// The browser creates the question with no `district`; it is stamped from
// what the student cannot write: their roster row's class, and that class's
// district. A district the browser wrote is never trusted: a different one is
// overwritten and logged. Checkpoints, presence and spotlight frames have no
// such stamp: the browser rewrites them whole, so it would not survive.
//
// While requestDistrictFromAccount or stampNewWrites is off (the first was,
// before R2), it returns at once: nothing is read and nothing is written.
//
// NOT under the record-district wrapper, on purpose. It refuses a record that
// names no known active district, and correcting such a record is this
// trigger's work. The stamp reads its district from the anchor, never from the
// record.
exports.stampCreatedAskTeacherQuestion = onDocumentCreated("askTeacherQuestions/{questionId}", async (event) => {
  const result = await stampCreatedRecord({ db: getFirestore(), collection: "askTeacherQuestions", id: event.params.questionId });
  if (result.outcome === "stamped" || result.outcome === "corrected") logger.info("askTeacherQuestions: stamped from its student's class", { outcome: result.outcome, district: result.district });
  return result.outcome;
});
