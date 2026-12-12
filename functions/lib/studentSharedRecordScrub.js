"use strict";

/*
 * A DELETED STUDENT IS TAKEN OUT OF THE CLASS'S SHARED RECORDS (the owner's
 * deletion rule, 2026-12-12, group 2 of docs/plans/2026-12-11-student-deletion-trace.md).
 *
 * Each record here belongs to a class, a room or a teacher, and stays. Two kinds of
 * change, as the lead decided:
 *
 * ANONYMISED IN PLACE, where a number a teacher or a class saw counts the student.
 * Their entry stays as a placeholder that keeps only what the shown numbers need,
 * never the child's own record:
 *   liveChallengeRooms/{room}/rounds, hostRounds, standings
 *       rank, position, points and the totals the table shows; the alias becomes
 *       "A deleted student" and the player key a placeholder; every other field
 *       (what they answered, their id) goes.
 *   gradeTransferSnapshots   rows[] / withheld[]: a placeholder row, so "N exported,
 *       M withheld" stays true; no grade, no name, no district number.
 *   teamsNoticeJobs          students[]: a placeholder, so the count stays true;
 *       their district number leaves the send confirmation; a reason that names
 *       them is replaced; a job not sent yet is cancelled, as a teacher would; a
 *       job with no other student loses its text.
 *   disciplineSettings       principalReports[]: "covered N students" stays true;
 *       their entry becomes a placeholder with nothing in it.
 *
 * REMOVED, where nothing shown counts them:
 *   teamsSyncClasses/{class} passRaised / makeupRaised entries, send requests and
 *       last-step exceptions; and its gradebook, reportCard and mirror copies
 *       (TEAMS's page as the extension last read it), rewritten without their row.
 *   districts/{id}/status/*  testDistrictIds.
 *
 * The placeholder is `deleted-student:<receipt>`: the deletion's own receipt,
 * random and made once per deletion (kept on the roster row, so a second run
 * after a stop writes the same one), which cannot be traced back to the student.
 * Each read-modify-write is its own transaction, so another student's
 * concurrent change is never lost.
 */

const crypto = require("crypto");
const { eachDocument, rewrite, namesStudent } = require("./studentOwnWorkErasure");

const DELETED_STUDENT_LABEL = "A deleted student";
const NOTICE_REASON = "A student in this email was deleted. Send again to check the list.";
const REMOVED_REASON = "(A deleted student was named here.)";

const LIVE_CHALLENGE_ROOMS = "liveChallengeRooms";
const LIVE_CHALLENGE_ROOM_RECORDS = Object.freeze(["rounds", "hostRounds", "standings"]);
const LIVE_CHALLENGE_ROW_LISTS = Object.freeze(["standings", "standingsAfterRound", "top"]);
/** What a standings table shows for a row, beside the alias: the numbers and flags, nothing the player did. */
const LIVE_CHALLENGE_ROW_TOTALS = Object.freeze([
  "rank", "position", "tied", "participated", "finished", "roundPoints", "matchPointsAwarded",
  "completed", "accuracyPercent", "score", "correctCount", "roundsAnswered", "roundWins",
]);
const TRANSFER_ROW_LISTS = Object.freeze(["rows", "withheld", "excused"]);
const NOTICE_UNSENT_STATES = Object.freeze(["queued", "claimed"]);
const TEAMS_COPIES = Object.freeze({ gradebook: "copy", reportCard: "copy", mirror: "mirror" });

const count = (deleted, label, by = 1) => {
  if (by > 0) deleted[label] = (deleted[label] || 0) + by;
};

/** The placeholder: the deletion's receipt when the caller has one (one value for the whole deletion), else random. */
const placeholderIdFor = (receipt) => `deleted-student:${/^[0-9a-f]{16}$/.test(String(receipt || "")) ? receipt : crypto.randomBytes(8).toString("hex")}`;

/** The row a standings table keeps for a deleted player: its numbers, under a placeholder. */
const anonymousLiveChallengeRow = (row, placeholderId) => {
  const kept = {};
  for (const field of LIVE_CHALLENGE_ROW_TOTALS) {
    const value = row[field];
    if (value === null || typeof value === "number" || typeof value === "boolean") kept[field] = value;
  }
  return { ...kept, playerKey: placeholderId, alias: DELETED_STUDENT_LABEL };
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Whether free text (a reason, a note) names the student by id, district number or name, as a whole word. */
const textNames = (value, traces) => {
  const lower = String(value ?? "").toLowerCase();
  return lower !== "" && traces.some((trace) => new RegExp(`(^|[^a-z0-9])${escapeRegExp(trace)}($|[^a-z0-9])`).test(lower));
};

/**
 * The words that identify the student in free text: id, district number, and the
 * roster's names (whole names only, and parts of three letters or more).
 */
function studentTraces({ studentId, districtNumber, roster = {} }) {
  const names = [roster.displayName, roster.name, [roster.firstName, roster.lastName].filter(Boolean).join(" "), roster.firstName, roster.lastName];
  return [...new Set([studentId, districtNumber, ...names]
    .map((value) => String(value ?? "").trim().toLowerCase())
    .filter((value) => value.length >= 3))];
}

async function anonymiseLiveChallengeRooms({ db, roomIds, playerKeys, studentId, placeholderId, projectionDigest, deleted }) {
  const ours = (row) => row && typeof row === "object" && (playerKeys.has(String(row.playerKey ?? "")) || row.studentId === studentId);
  for (const roomId of roomIds) {
    const roomRef = db.collection(LIVE_CHALLENGE_ROOMS).doc(roomId);
    for (const recordName of LIVE_CHALLENGE_ROOM_RECORDS) {
      // eslint-disable-next-line no-await-in-loop
      const records = await roomRef.collection(recordName).get();
      for (const record of records.docs) {
        // eslint-disable-next-line no-await-in-loop
        const changed = await rewrite(db, record.ref, (data) => {
          const patch = {};
          for (const list of LIVE_CHALLENGE_ROW_LISTS) {
            if (!Array.isArray(data[list]) || !data[list].some(ours)) continue;
            patch[list] = data[list].map((row) => (ours(row) ? anonymousLiveChallengeRow(row, placeholderId) : row));
          }
          if (!Object.keys(patch).length) return null;
          // The class's snapshot carries a digest of its rows, so a paced republish sees the change.
          if (recordName === "standings" && typeof data.digest === "string" && projectionDigest) patch.digest = projectionDigest({ ...data, ...patch });
          return patch;
        });
        if (changed) count(deleted, `liveChallenge${recordName[0].toUpperCase()}${recordName.slice(1)}Anonymised`);
      }
    }
  }
}

async function anonymiseGradeTransferSnapshots({ db, ids, placeholderId, deleted }) {
  await eachDocument(db, "gradeTransferSnapshots", async (document) => {
    const data = document.data() || {};
    if (!TRANSFER_ROW_LISTS.some((list) => Array.isArray(data[list]) && data[list].some((row) => namesStudent(row, ids)))) return;
    const changed = await rewrite(db, document.ref, (stored) => {
      const patch = {};
      for (const list of TRANSFER_ROW_LISTS) {
        if (!Array.isArray(stored[list]) || !stored[list].some((row) => namesStudent(row, ids))) continue;
        patch[list] = stored[list].map((row) => (namesStudent(row, ids) ? { studentId: placeholderId, deletedStudent: true } : row));
      }
      return Object.keys(patch).length ? patch : null;
    });
    if (changed) count(deleted, "gradeTransferSnapshotsAnonymised");
  });
}

async function anonymiseTeamsNoticeJobs({ db, ids, traces, placeholderId, nowMs, deleted }) {
  const placeholder = { studentId: placeholderId, name: DELETED_STUDENT_LABEL, sis: "", average: null, deletedStudent: true };
  const listsWithout = (values) => (Array.isArray(values) ? values.filter((value) => !ids.has(String(value))) : values);
  await eachDocument(db, "teamsNoticeJobs", async (document) => {
    const data = document.data() || {};
    if (!(Array.isArray(data.students) && data.students.some((student) => namesStudent(student, ids)))) return;
    const changed = await rewrite(db, document.ref, (stored) => {
      const students = Array.isArray(stored.students) ? stored.students : [];
      if (!students.some((student) => namesStudent(student, ids))) return null;
      const patch = { students: students.map((student) => (namesStudent(student, ids) ? placeholder : student)) };
      // What a sent (or failed) job recorded about who it reached: the counts stay, the student does not.
      const idsAs = (values) => values.map((value) => (ids.has(String(value)) ? placeholderId : value));
      if (Array.isArray(stored.recipients)) patch.recipients = idsAs(stored.recipients);
      if (Array.isArray(stored.notSentStudentIds)) patch.notSentStudentIds = idsAs(stored.notSentStudentIds);
      if (Array.isArray(stored.skippedStudents)) {
        patch.skippedStudents = stored.skippedStudents.map((entry) => (namesStudent(entry, ids) ? { studentId: placeholderId, name: DELETED_STUDENT_LABEL, why: "" } : entry));
      }
      if (Array.isArray(stored.unexpectedDistrictIds)) patch.unexpectedDistrictIds = listsWithout(stored.unexpectedDistrictIds);
      if (!patch.students.some((student) => !student.deletedStudent)) patch.body = "";
      if (stored.confirmation && typeof stored.confirmation === "object") {
        patch.confirmation = {
          ...stored.confirmation,
          selectedAtSend: listsWithout(stored.confirmation.selectedAtSend),
          sentTo: listsWithout(stored.confirmation.sentTo),
          ...(textNames(stored.confirmation.note, traces) ? { note: REMOVED_REASON } : {}),
        };
      }
      const history = Array.isArray(stored.history)
        ? stored.history.map((entry) => (textNames(entry?.reason, traces) ? { ...entry, reason: REMOVED_REASON } : entry))
        : [];
      if (textNames(stored.reason, traces)) patch.reason = REMOVED_REASON;
      if (NOTICE_UNSENT_STATES.includes(stored.state)) {
        // As a teacher's cancel, or the claim's "a student is no longer in this class".
        Object.assign(patch, { state: "cancelled", attempt: null, reason: NOTICE_REASON });
        history.push({ state: "cancelled", atMs: nowMs, by: "student deletion", reason: NOTICE_REASON });
      }
      if (Array.isArray(stored.history)) patch.history = history;
      return patch;
    });
    if (changed) count(deleted, "teamsNoticeJobsAnonymised");
  });
}

async function anonymisePrincipalReports({ db, ids, placeholderId, deleted }) {
  const inReport = (report) => (Array.isArray(report?.studentIds) && report.studentIds.some((id) => ids.has(String(id))))
    || (Array.isArray(report?.students) && report.students.some((entry) => namesStudent(entry, ids)));
  await eachDocument(db, "disciplineSettings", async (document) => {
    const data = document.data() || {};
    if (!(Array.isArray(data.principalReports) && data.principalReports.some(inReport))) return;
    const changed = await rewrite(db, document.ref, (stored) => {
      if (!(Array.isArray(stored.principalReports) && stored.principalReports.some(inReport))) return null;
      return {
        principalReports: stored.principalReports.map((report) => (!inReport(report) ? report : {
          ...report,
          ...(Array.isArray(report.studentIds) ? { studentIds: report.studentIds.map((id) => (ids.has(String(id)) ? placeholderId : id)) } : {}),
          ...(Array.isArray(report.students) ? { students: report.students.map((entry) => (namesStudent(entry, ids) ? { studentId: placeholderId, deletedStudent: true } : entry)) } : {}),
        })),
      };
    });
    if (changed) count(deleted, "principalReportsAnonymised");
  });
}

async function removeFromTeamsSyncClasses({ db, ids, FieldPath, FieldValue, deleted }) {
  const keys = [...ids];
  await eachDocument(db, "teamsSyncClasses", async (document) => {
    const changed = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(document.ref);
      const data = snapshot.data() || {};
      const fields = [];
      for (const field of ["passRaised", "makeupRaised"]) {
        for (const [targetKey, entries] of Object.entries(data[field] || {})) {
          for (const key of keys) {
            if (entries && typeof entries === "object" && Object.hasOwn(entries, key)) fields.push(new FieldPath(field, targetKey, key), FieldValue.delete());
          }
        }
      }
      if (Array.isArray(data.sendRequests) && data.sendRequests.some((entry) => namesStudent(entry, ids))) {
        fields.push("sendRequests", data.sendRequests.filter((entry) => !namesStudent(entry, ids)));
      }
      const exceptions = data.lastStep?.exceptions;
      if (Array.isArray(exceptions) && exceptions.some((entry) => namesStudent(entry, ids))) {
        fields.push("lastStep.exceptions", exceptions.filter((entry) => !namesStudent(entry, ids)));
      }
      if (!fields.length) return false;
      transaction.update(document.ref, ...fields);
      return true;
    });
    if (changed) count(deleted, "teamsSyncClassesScrubbed");

    for (const [copyName, field] of Object.entries(TEAMS_COPIES)) {
      // eslint-disable-next-line no-await-in-loop
      const copies = await document.ref.collection(copyName).get();
      for (const copy of copies.docs) {
        const text = copy.data()?.[field];
        if (typeof text !== "string" || !keys.some((key) => text.includes(key))) continue;
        // eslint-disable-next-line no-await-in-loop
        const outcome = await db.runTransaction(async (transaction) => {
          const snapshot = await transaction.get(copy.ref);
          const stored = snapshot.data()?.[field];
          if (typeof stored !== "string") return null;
          let parsed;
          try {
            parsed = JSON.parse(stored);
          } catch {
            // A copy that cannot be read is a cache of TEAMS's page: the next read writes it again.
            transaction.delete(copy.ref);
            return "deleted";
          }
          const theirs = (row) => Array.isArray(row) ? row.slice(0, 2).some((value) => ids.has(String(value))) : namesStudent(row, ids);
          if (Array.isArray(parsed?.students)) parsed.students = parsed.students.filter((row) => !theirs(row));
          if (Array.isArray(parsed?.lessons)) parsed.lessons = parsed.lessons.map((lesson) => (Array.isArray(lesson?.cells) ? { ...lesson, cells: lesson.cells.filter((row) => !theirs(row)) } : lesson));
          const next = JSON.stringify(parsed);
          if (keys.some((key) => next.includes(JSON.stringify(key)))) {
            transaction.delete(copy.ref);
            return "deleted";
          }
          transaction.update(copy.ref, { [field]: next });
          return "rewritten";
        });
        if (outcome === "rewritten") count(deleted, `teamsSync${copyName[0].toUpperCase()}${copyName.slice(1)}Scrubbed`);
        if (outcome === "deleted") count(deleted, `teamsSync${copyName[0].toUpperCase()}${copyName.slice(1)}Deleted`);
      }
    }
  });
}

async function removeFromDistrictStatus({ db, ids, FieldValue, deleted }) {
  const districts = await db.collection("districts").get();
  for (const district of districts.docs) {
    // eslint-disable-next-line no-await-in-loop
    const statuses = await district.ref.collection("status").get();
    for (const status of statuses.docs) {
      const listed = status.data()?.testDistrictIds;
      if (!Array.isArray(listed) || !listed.some((value) => ids.has(String(value)))) continue;
      // eslint-disable-next-line no-await-in-loop
      await status.ref.update({ testDistrictIds: FieldValue.arrayRemove(...ids) });
      count(deleted, "districtStatusScrubbed");
    }
  }
}

/**
 * Take the student out of the class's shared records. `roster` is the roster row
 * (grades/{id}) read before it is deleted; `rooms` the Live Challenge rooms and
 * player keys the footprint found. Adds counts to `deleted`.
 */
async function scrubStudentFromSharedRecords({
  db, studentId, districtNumber = "", roster = {}, rooms = { roomIds: [], playerKeys: [] },
  projectionDigest = null, FieldPath, FieldValue, deleted = {}, nowMs = Date.now(), receipt = null,
}) {
  const id = String(studentId);
  const ids = new Set([id, String(districtNumber || "").trim()].filter(Boolean));
  const traces = studentTraces({ studentId: id, districtNumber, roster });
  const placeholderId = placeholderIdFor(receipt);

  await anonymiseLiveChallengeRooms({
    db, roomIds: [...new Set(rooms.roomIds || [])], playerKeys: new Set((rooms.playerKeys || []).map(String)),
    studentId: id, placeholderId, projectionDigest, deleted,
  });
  await anonymiseGradeTransferSnapshots({ db, ids, placeholderId, deleted });
  await anonymiseTeamsNoticeJobs({ db, ids, traces, placeholderId, nowMs, deleted });
  await anonymisePrincipalReports({ db, ids, placeholderId, deleted });
  await removeFromTeamsSyncClasses({ db, ids, FieldPath, FieldValue, deleted });
  await removeFromDistrictStatus({ db, ids, FieldValue, deleted });
  return deleted;
}

module.exports = { scrubStudentFromSharedRecords, DELETED_STUDENT_LABEL, anonymousLiveChallengeRow, studentTraces };
