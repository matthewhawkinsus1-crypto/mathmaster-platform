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
 *   liveChallengeRooms/{room}/rounds, hostRounds, standings, and recognitions (every
 *       game: studentLiveChallengeErasure.js, which also takes the student's own
 *       records out of each game, and their rows out of its result and report)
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
 *   teamsSyncClasses/{class} passRaised / makeupRaised / makeupRaisedBy / passUndone
 *       entries, send requests, last-step exceptions and the rows of the step TEAMS
 *       was last sent; and its gradebook, reportCard and mirror copies
 *       (TEAMS's page as the extension last read it), rewritten without their row.
 *   districts/{id}/status/*  testDistrictIds, in the student's own district only; and the shared
 *                            disciplineStatus/* copies, for the default district's students.
 *
 * The placeholder is `deleted-student:<receipt>`: the deletion's own receipt,
 * random and made once per deletion (kept on the roster row, so a second run
 * after a stop writes the same one), which cannot be traced back to the student.
 * Each read-modify-write is its own transaction, so another student's
 * concurrent change is never lost.
 */

const crypto = require("crypto");
const { eachDocument } = require("./studentOwnWorkErasure");
const { holdsWhole } = require("./studentKeptRecords");
const { canonicalNumber, isTheirId, isTheirNumber, namesStudent, whoIs } = require("./studentWho");
const { eraseStudentsFromLiveChallenges, anonymousLiveChallengeRow, DELETED_STUDENT_LABEL } = require("./studentLiveChallengeErasure");

const NOTICE_REASON = "A student in this email was deleted. Send again to check the list.";
const REMOVED_REASON = "(A deleted student was named here.)";

const TRANSFER_ROW_LISTS = Object.freeze(["rows", "withheld", "excused"]);
const NOTICE_UNSENT_STATES = Object.freeze(["queued", "claimed"]);
/** A class's TEAMS state keyed `field[lesson][student]`: what a pass or a make-up raised, which make-up did, and a pass undone. */
const TEAMS_CLASS_MAPS = Object.freeze(["passRaised", "makeupRaised", "makeupRaisedBy", "passUndone"]);
/** The lists of a step sent to TEAMS that hold students: score rows, and the ids whose cells are cleared. */
const OP_LISTS = Object.freeze(["rows", "sisStudentIds"]);
const inList = (entry, { who }) => (entry && typeof entry === "object" ? namesStudent(entry, who) : isTheirNumber(entry, who));
const TEAMS_COPIES = Object.freeze({ gradebook: "copy", reportCard: "copy", mirror: "mirror" });

const count = (deleted, label, by = 1) => {
  if (by > 0) deleted[label] = (deleted[label] || 0) + by;
};

/** The placeholder: the deletion's receipt when the caller has one (one value for the whole deletion), else random. */
const placeholderIdFor = (receipt) => `deleted-student:${/^[0-9a-f]{16}$/.test(String(receipt || "")) ? receipt : crypto.randomBytes(8).toString("hex")}`;

/**
 * Whether free text (a reason, a note) names the student by id, district number (with any zeros before it) or name, as a
 * whole word, and not as part of the id of a student who stays ("zz-7731" in "zz-7731-2").
 */
const textNames = (value, { traces, numberTraces, idsOfOthers }) => {
  const lower = String(value ?? "").toLowerCase();
  return lower !== "" && traces.some((trace) => holdsWhole(lower, trace, { others: idsOfOthers, numbers: numberTraces }));
};

/**
 * The words that identify the student in free text: id, district number, and the
 * roster's names (whole names only, and parts of three letters or more). One that a student
 * who stays has too (a first name, a number) is left out by the caller: it says nothing.
 */
function studentTraces({ studentId, districtNumber, roster = {} }) {
  const names = [roster.displayName, roster.name, [roster.firstName, roster.lastName].filter(Boolean).join(" "), roster.firstName, roster.lastName];
  return [...new Set([studentId, districtNumber, ...names]
    .map((value) => String(value ?? "").trim().toLowerCase())
    .filter((value) => value.length >= 3))];
}

/** What textNames looks for: the student's words, less those a student who stays has too, and what they must not be part of. */
function wordsFor(student, id, who) {
  const number = canonicalNumber(student.districtNumber || id);
  const traces = [...new Set([...studentTraces({ studentId: id, districtNumber: number, roster: student.roster || {} })])].filter((trace) => !who.somebodysWord(trace));
  return {
    traces,
    numberTraces: new Set([number].filter((value) => /^\d+$/.test(value))),
    idsOfOthers: [...who.roster].filter((other) => !who.own.has(other)).map((other) => other.toLowerCase()).filter((other) => traces.some((trace) => other.includes(trace))),
  };
}

/**
 * One transaction that applies each listed student's change to a document in turn
 * (each change replaces whole top-level fields, so they compose) and gives the
 * students it changed: one write for the document, whoever is in it.
 */
async function rewriteForEach(db, ref, students, change) {
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) return [];
    let data = snapshot.data() || {};
    const patch = {};
    const changed = [];
    for (const student of students) {
      const part = change(data, student);
      if (!part) continue;
      Object.assign(patch, part);
      data = { ...data, ...part };
      changed.push(student);
    }
    if (changed.length) transaction.update(ref, patch);
    return changed;
  });
}

/** Reads a whole collection once and rewrites each document for the students named in it. */
async function scrubCollection(db, collectionName, students, { names, change, label }) {
  await eachDocument(db, collectionName, async (document) => {
    const named = students.filter((student) => names(document.data() || {}, student));
    if (!named.length) return;
    const changed = await rewriteForEach(db, document.ref, named, change);
    changed.forEach((student) => count(student.deleted, label));
  });
}

const transferNames = (data, { who }) => TRANSFER_ROW_LISTS.some((list) => Array.isArray(data[list]) && data[list].some((row) => namesStudent(row, who)));
function transferChange(stored, { who, placeholderId }) {
  const patch = {};
  for (const list of TRANSFER_ROW_LISTS) {
    if (!Array.isArray(stored[list]) || !stored[list].some((row) => namesStudent(row, who))) continue;
    patch[list] = stored[list].map((row) => (namesStudent(row, who) ? { studentId: placeholderId, deletedStudent: true } : row));
  }
  return Object.keys(patch).length ? patch : null;
}

const noticeNames = (data, { who }) => Array.isArray(data.students) && data.students.some((student) => namesStudent(student, who));
function noticeChange(stored, { who, words, placeholderId, nowMs }) {
  const students = Array.isArray(stored.students) ? stored.students : [];
  if (!students.some((student) => namesStudent(student, who))) return null;
  const placeholder = { studentId: placeholderId, name: DELETED_STUDENT_LABEL, sis: "", average: null, deletedStudent: true };
  const listsWithout = (values) => (Array.isArray(values) ? values.filter((value) => !isTheirNumber(value, who)) : values);
  const patch = { students: students.map((student) => (namesStudent(student, who) ? placeholder : student)) };
  // What a sent (or failed) job recorded about who it reached: the counts stay, the student does not.
  const idsAs = (values) => values.map((value) => (isTheirId(value, who) ? placeholderId : value));
  if (Array.isArray(stored.recipients)) patch.recipients = idsAs(stored.recipients);
  if (Array.isArray(stored.notSentStudentIds)) patch.notSentStudentIds = idsAs(stored.notSentStudentIds);
  if (Array.isArray(stored.skippedStudents)) {
    patch.skippedStudents = stored.skippedStudents.map((entry) => (namesStudent(entry, who) ? { studentId: placeholderId, name: DELETED_STUDENT_LABEL, why: "" } : entry));
  }
  if (Array.isArray(stored.unexpectedDistrictIds)) patch.unexpectedDistrictIds = listsWithout(stored.unexpectedDistrictIds);
  if (!patch.students.some((student) => !student.deletedStudent)) patch.body = "";
  if (stored.confirmation && typeof stored.confirmation === "object") {
    patch.confirmation = {
      ...stored.confirmation,
      selectedAtSend: listsWithout(stored.confirmation.selectedAtSend),
      sentTo: listsWithout(stored.confirmation.sentTo),
      ...(textNames(stored.confirmation.note, words) ? { note: REMOVED_REASON } : {}),
    };
  }
  const history = Array.isArray(stored.history)
    ? stored.history.map((entry) => (textNames(entry?.reason, words) ? { ...entry, reason: REMOVED_REASON } : entry))
    : [];
  if (textNames(stored.reason, words)) patch.reason = REMOVED_REASON;
  if (NOTICE_UNSENT_STATES.includes(stored.state)) {
    // As a teacher's cancel, or the claim's "a student is no longer in this class".
    Object.assign(patch, { state: "cancelled", attempt: null, reason: NOTICE_REASON });
    history.push({ state: "cancelled", atMs: nowMs, by: "student deletion", reason: NOTICE_REASON });
  }
  if (Array.isArray(stored.history)) patch.history = history;
  return patch;
}

const inReport = (report, { who }) => (Array.isArray(report?.studentIds) && report.studentIds.some((id) => isTheirId(id, who)))
  || (Array.isArray(report?.students) && report.students.some((entry) => namesStudent(entry, who)));
const reportsName = (data, student) => Array.isArray(data.principalReports) && data.principalReports.some((report) => inReport(report, student));
function reportsChange(stored, student) {
  const { who, placeholderId } = student;
  if (!reportsName(stored, student)) return null;
  return {
    principalReports: stored.principalReports.map((report) => (!inReport(report, student) ? report : {
      ...report,
      ...(Array.isArray(report.studentIds) ? { studentIds: report.studentIds.map((id) => (isTheirId(id, who) ? placeholderId : id)) } : {}),
      ...(Array.isArray(report.students) ? { students: report.students.map((entry) => (namesStudent(entry, who) ? { studentId: placeholderId, deletedStudent: true } : entry)) } : {}),
    })),
  };
}

/** Whether a copy's text still holds one of a student's numbers as a value: in quotes, or as a number long enough to be nobody's mark. */
const stillHolds = (text, who) => [...who.numbers].some((key) => text.includes(JSON.stringify(key))
  || (/^[1-9]\d{3,}$/.test(key) && new RegExp(`[:,[]${key}[,\\]}]`).test(text)));

/**
 * A copy of TEAMS's page (its stored text) without the rows of `whos` (studentWho.js): { deleted: true } when it cannot be
 * read or still names one of them (it is a cache: the next read writes it again), else { next }, the text.
 * `rows` counts the student rows before and left (null when unreadable or it lists none). Pure: the run
 * writes it, and the batch's dry run asks it what several students together leave (studentDeletionShared.js).
 */
function teamsCopyWithout(stored, whos) {
  let parsed;
  try {
    parsed = JSON.parse(stored);
  } catch {
    return { deleted: true, rows: null };
  }
  const theirs = (row) => whos.some((who) => (Array.isArray(row) ? row.slice(0, 2).some((value) => isTheirNumber(value, who)) : namesStudent(row, who)));
  const asRead = JSON.stringify(parsed);
  const before = Array.isArray(parsed?.students) ? parsed.students.length : null;
  if (Array.isArray(parsed?.students)) parsed.students = parsed.students.filter((row) => !theirs(row));
  if (Array.isArray(parsed?.lessons)) parsed.lessons = parsed.lessons.map((lesson) => (Array.isArray(lesson?.cells) ? { ...lesson, cells: lesson.cells.filter((row) => !theirs(row)) } : lesson));
  const rows = before === null ? null : { before, left: parsed.students.length };
  const next = JSON.stringify(parsed);
  if (whos.some((who) => stillHolds(next, who))) return { deleted: true, rows };
  return { deleted: false, unchanged: next === asRead, next, rows };
}

async function removeFromTeamsSyncClasses({ db, students, FieldPath, FieldValue, onCopy = null }) {
  await eachDocument(db, "teamsSyncClasses", async (document) => {
    const changed = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(document.ref);
      const data = snapshot.data() || {};
      const fields = [];
      const named = new Set();
      for (const field of TEAMS_CLASS_MAPS) {
        for (const [targetKey, entries] of Object.entries(data[field] || {})) {
          for (const student of students) {
            for (const key of new Set([student.id, ...student.who.numbers])) {
              if (entries && typeof entries === "object" && Object.hasOwn(entries, key)) {
                fields.push(new FieldPath(field, targetKey, key), FieldValue.delete());
                named.add(student);
              }
            }
          }
        }
      }
      const anyNamed = (entry) => students.some((student) => namesStudent(entry, student.who));
      for (const [list, value] of [["sendRequests", data.sendRequests], ["lastStep.exceptions", data.lastStep?.exceptions]]) {
        if (!Array.isArray(value) || !value.some(anyNamed)) continue;
        students.filter((student) => value.some((entry) => namesStudent(entry, student.who))).forEach((student) => named.add(student));
        fields.push(list, value.filter((entry) => !anyNamed(entry)));
      }
      // The step TEAMS was last sent: its rows and its cleared cells carry the student until the next step. The
      // step itself stays, so what the runner answers for everyone else in it is still recorded.
      if (Array.isArray(data.issued?.ops)) {
        const inOp = (op, student) => OP_LISTS.some((name) => Array.isArray(op?.[name]) && op[name].some((entry) => inList(entry, student)));
        const sent = students.filter((student) => data.issued.ops.some((entry) => inOp(entry?.op, student)));
        if (sent.length) {
          sent.forEach((student) => named.add(student));
          const without = (op) => ({ ...op, ...Object.fromEntries(OP_LISTS.filter((name) => Array.isArray(op?.[name])).map((name) => [name, op[name].filter((entry) => !sent.some((student) => inList(entry, student)))])) });
          fields.push("issued.ops", data.issued.ops.map((entry) => (sent.some((student) => inOp(entry?.op, student)) ? { ...entry, op: without(entry.op) } : entry)));
        }
      }
      if (!fields.length) return [];
      transaction.update(document.ref, ...fields);
      return [...named];
    });
    changed.forEach((student) => count(student.deleted, "teamsSyncClassesScrubbed"));

    for (const [copyName, field] of Object.entries(TEAMS_COPIES)) {
      // eslint-disable-next-line no-await-in-loop
      const copies = await document.ref.collection(copyName).get();
      for (const copy of copies.docs) {
        const text = copy.data()?.[field];
        if (typeof text !== "string") continue;
        const named = students.filter((student) => student.looksFor.some((key) => text.includes(key)));
        if (!named.length) continue;
        const whos = named.map((student) => student.who);
        // eslint-disable-next-line no-await-in-loop
        const outcome = await db.runTransaction(async (transaction) => {
          const snapshot = await transaction.get(copy.ref);
          const stored = snapshot.data()?.[field];
          if (typeof stored !== "string") return null;
          const change = teamsCopyWithout(stored, whos);
          // The id was in it only as part of something else (90 in 1990).
          if (change.unchanged) return null;
          if (change.deleted) transaction.delete(copy.ref);
          else transaction.update(copy.ref, { [field]: change.next });
          return { stored, deleted: change.deleted, rows: change.rows };
        });
        if (!outcome) continue;
        const label = `teamsSync${copyName[0].toUpperCase()}${copyName.slice(1)}${outcome.deleted ? "Deleted" : "Scrubbed"}`;
        named.forEach((student) => count(student.deleted, label));
        onCopy?.({ path: copy.ref.path, students: whos, ...outcome });
      }
    }
  });
}

const DISTRICT_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Takes the students' ids out of each status copy given that lists one of them; counts each copy scrubbed once per student. */
async function scrubStatusCopies({ statuses, students, FieldValue, label }) {
  for (const status of statuses.docs) {
    const listed = status.data()?.testDistrictIds;
    if (!Array.isArray(listed)) continue;
    const theirs = (student) => listed.filter((value) => student.listedNumbers.has(String(value)));
    const named = students.filter((student) => theirs(student).length);
    if (!named.length) continue;
    // eslint-disable-next-line no-await-in-loop
    await status.ref.update({ testDistrictIds: FieldValue.arrayRemove(...new Set(named.flatMap(theirs))) });
    named.forEach((student) => count(student.deleted, label));
  }
}

/**
 * THE STATUS COPIES (testDistrictIds), IN EACH STUDENT'S OWN DISTRICT ONLY. A district number is unique only within
 * its district: the same number in another district's list is another student (the audit's review of the
 * collection-group scrub, K1, 2026-12-13). The student's district is the roster row's, or the default district when
 * the row carries none (every row before the backfill); a deletion is never refused for it.
 *   districts/{district}/status/*   read by its path, so a district with no record document is found too (KG3)
 *   disciplineStatus/{form, familyMessaging, teamsNotices}
 *                                   the shared settings, singletons with no district: the default district's
 *                                   (sharedSettings reads them for it while readDistrictSettings is off), so
 *                                   scrubbed only for the default district's students
 * Nothing else is read: no collection group, so no other subcollection called "status" (K2).
 */
async function removeFromDistrictStatus({ db, students, FieldValue }) {
  const { resolveDistrictProfile } = await import("../shared/districtProfile.mjs");
  const defaultDistrict = resolveDistrictProfile().id;
  const byDistrict = new Map();
  for (const student of students) {
    const named = typeof student.rosterDistrict === "string" ? student.rosterDistrict.trim() : "";
    const districtOf = (value) => (DISTRICT_ID.test(String(value ?? "").trim()) ? String(value).trim() : defaultDistrict);
    const district = districtOf(named);
    const listedNumbers = student.who.numbersIn((value) => districtOf(value) === district);
    byDistrict.set(district, [...(byDistrict.get(district) || []), { ...student, listedNumbers }]);
  }
  for (const district of [...byDistrict.keys()].sort()) {
    // eslint-disable-next-line no-await-in-loop
    const statuses = await db.collection("districts").doc(district).collection("status").get();
    // eslint-disable-next-line no-await-in-loop
    await scrubStatusCopies({ statuses, students: byDistrict.get(district), FieldValue, label: "districtStatusScrubbed" });
  }
  const ofDefault = byDistrict.get(defaultDistrict) || [];
  if (ofDefault.length) {
    // Through the shared-settings accessor, by name (tests/platform/settingsReachGuard.test.mjs): the documents
    // the server writes there are the accessor's three, so a name the accessor does not know is never written.
    const { SHARED_SETTINGS_NAMES, sharedSettingsPath, sharedSettingsDocs } = await import("../shared/sharedSettingsDocs.mjs");
    const shared = sharedSettingsDocs(db);
    const names = SHARED_SETTINGS_NAMES.filter((name) => sharedSettingsPath(name)[0] !== "settings");
    const snapshots = await Promise.all(names.map((name) => shared.ref(name).get()));
    const statuses = { docs: snapshots.filter((snapshot) => snapshot.exists) };
    await scrubStatusCopies({ statuses, students: ofDefault, FieldValue, label: "disciplineStatusScrubbed" });
  }
}

/**
 * A teacher's Classroom reconcile keeps its counts under a hash of the run and the student's id, and the run is
 * written beside it: whoever holds the id can compute the hash and find the entry. The counts are the teacher's
 * and stay, under a random key.
 */
async function unlinkFromReconcileRuns({ db, students }) {
  const { reconcileStudentKey } = require("./classroomReconcileRuns");
  const change = (data, { id }) => {
    let patch = null;
    for (const [runId, byStudent] of Object.entries(data.results || {})) {
      const key = reconcileStudentKey(runId, id);
      if (!byStudent || typeof byStudent !== "object" || !Object.hasOwn(byStudent, key)) continue;
      const renamed = Object.fromEntries(Object.entries(byStudent).map(([name, counts]) => [name === key ? crypto.randomBytes(10).toString("hex") : name, counts]));
      patch = { results: { ...(patch?.results || data.results), [runId]: renamed } };
    }
    return patch;
  };
  await scrubCollection(db, "classroomReconcileRuns", students, { names: (data, student) => change(data, student) !== null, change, label: "classroomReconcileRunsUnlinked" });
}

/**
 * An older account combined into the student's, and kept, says which account it was combined into. It must still
 * say that it was combined (it holds no district number and no TEAMS grade of its own), so the id becomes the placeholder.
 */
async function unlinkFromCombinedAccounts({ db, students }) {
  const byId = new Map(students.map((student) => [student.id, student]));
  // Read whole, once: grades is queried only by the fields that must stay indexed (tests/platform/gradesIndexExemptions.test.mjs).
  for (const account of (await db.collection("grades").select("mergedInto").get()).docs) {
    const student = byId.get(String(account.data()?.mergedInto ?? "").trim());
    if (!student) continue;
    // eslint-disable-next-line no-await-in-loop
    await account.ref.update({ mergedInto: student.placeholderId });
    count(student.deleted, "combinedAccountsUnlinked");
  }
}

/**
 * Take the student out of the class's shared records. `roster` is the roster row
 * (grades/{id}) read before it is deleted; `rooms` the Live Challenge rooms and
 * player keys the footprint found. Adds counts to `deleted`.
 */
async function scrubStudentFromSharedRecords({
  db, studentId, districtNumber = "", who = null, roster = {}, rooms = { roomIds: [], playerKeys: [] },
  liveChallenge, FieldPath, FieldValue, deleted = {}, nowMs = Date.now(), receipt = null,
}) {
  await scrubStudentsFromSharedRecords({
    db, students: [{ studentId, districtNumber, who, roster, rooms, receipt, deleted }], liveChallenge, FieldPath, FieldValue, nowMs,
  });
  return deleted;
}

/**
 * The same for several students at once (the batch deletion): each student's Live
 * Challenge rooms by their own targets; every collection that can only be read whole
 * is read ONCE, and each document is rewritten once for every listed student in it.
 * Each student's counts go to their own `deleted`, and each has their own placeholder
 * (their own receipt), exactly as a deletion of that student alone. `onCopy`, optional, is
 * told of each teamsSyncClasses copy changed, and `onJob` of each rewards job, once committed.
 * `liveChallenge` holds the product's own rules: { reportRules, jobRules, projectionDigest }.
 */
async function scrubStudentsFromSharedRecords({ db, students, liveChallenge, FieldPath, FieldValue, nowMs = Date.now(), onCopy = null, onJob = null }) {
  const listed = students.map((student) => {
    const id = String(student.studentId);
    const who = student.who || whoIs(student);
    return {
      id,
      who,
      rosterDistrict: student.roster?.district ?? null,
      // Every spelling of a number holds the shortest one.
      looksFor: [...new Set([id, ...[...who.numbers].map(canonicalNumber)])],
      words: wordsFor(student, id, who),
      placeholderId: placeholderIdFor(student.receipt),
      rooms: student.rooms || { roomIds: [], playerKeys: [] },
      deleted: student.deleted || (student.deleted = {}),
      nowMs,
    };
  });
  await eraseStudentsFromLiveChallenges({ db, students: listed, ...liveChallenge, onJob });
  await scrubCollection(db, "gradeTransferSnapshots", listed, { names: transferNames, change: transferChange, label: "gradeTransferSnapshotsAnonymised" });
  await scrubCollection(db, "teamsNoticeJobs", listed, { names: noticeNames, change: noticeChange, label: "teamsNoticeJobsAnonymised" });
  await scrubCollection(db, "disciplineSettings", listed, { names: reportsName, change: reportsChange, label: "principalReportsAnonymised" });
  await removeFromTeamsSyncClasses({ db, students: listed, FieldPath, FieldValue, onCopy });
  await removeFromDistrictStatus({ db, students: listed, FieldValue });
  await unlinkFromReconcileRuns({ db, students: listed });
  await unlinkFromCombinedAccounts({ db, students: listed });
}

module.exports = { scrubStudentFromSharedRecords, scrubStudentsFromSharedRecords, DELETED_STUDENT_LABEL, anonymousLiveChallengeRow, studentTraces, textNames, wordsFor, teamsCopyWithout };
