"use strict";
const { districtStampFor } = require("./districtStamp");
const { getSharedSetting, setSharedSetting } = require("./sharedSettings");
const { studentsTaughtNow } = require("./currentTeacher");

/**
 * THE DISTRICT FORM, FILLED IN BY THE BACKEND.
 *
 * A teacher taps violations on a class roster; each tap is a
 * disciplineIncidents document in state `pending`. This module sends them to
 * the district's own conduct form (a Google Form): one response per student
 * per class per day, with every category that student had there.
 *
 * THE FORM IS THE DISTRICT'S, AND OPTIONAL. It is the `disciplineForm`
 * setting of the district's profile (shared/districtProfile.mjs). A district
 * with no form has none to post to: a run then reads nothing, writes nothing
 * and posts nowhere (`noForm` in its summary), and a new tap is recorded with
 * form state `none` (newIncidentFormState). The tracker still records and
 * messages families.
 *
 * The form needs no sign-in, so the backend posts it itself. Every run:
 *
 *   1. reads the live form and checks it still has the questions and boxes
 *      the tracker fills (checkDistrictForm). A changed form stops the run and
 *      says why; nothing is guessed;
 *   2. groups pending incidents (pendingFormSubmissions). A student without a
 *      district ID waits, and goes through on its own once one is on file;
 *   3. sends only groups that are due (a few minutes after the class period
 *      ends, or at the end of the day), unless the teacher pressed Send now;
 *   4. claims each group in a transaction (pending -> sending) before posting,
 *      so the scheduled run and Send now can never both post the same group;
 *   5. records what the form answered. A response that got no answer is
 *      `unknown` and is not posted again by itself: a duplicate would be a
 *      second violation on the district's record. The teacher decides.
 *
 * While family messages through SchoolStatus are in test mode, a test
 * student's violations are never posted (form state `testOnly`, final): they
 * exist only so a test message can be sent, and must not reach a district
 * record. Switching to live later does not post them either.
 *
 * Collections: disciplineIncidents (the taps), disciplineStatus/form (the
 * last check of the live form). Both server-only.
 */

const DEFAULT_DELAY_MS = 400;
const SENDING_STALE_MS = 10 * 60 * 1000;
const MAX_RETRIES = 5;

let sharedModule = null;
const loadShared = async () => {
  if (!sharedModule) sharedModule = await import("../shared/disciplineTracker.mjs");
  return sharedModule;
};
let profileModule = null;
let tenancyModule = null;
/**
 * The conduct form of the REQUEST's district, from its profile, or null when
 * it has none (docs/plans/2026-12-11-jobs-walk-their-own-district.md,
 * decision 4). requestDistrict() is the pass's own district in a scheduled
 * job and the caller's in a callable, so district B's pass never posts B's
 * students to A's form. With requestDistrictFromAccount off it is the current
 * district, exactly as before. With it on and no request running, refused.
 */
async function districtDisciplineForm() {
  if (!profileModule) profileModule = await import("../shared/districtProfile.mjs");
  if (!tenancyModule) tenancyModule = await import("../shared/districtTenancy.mjs");
  // With the request's district on, there is no "current district" to fall back to: outside any request (no
  // callable, no district's pass) the form is refused, never another district's (the re-check of c64d500b).
  if (tenancyModule.districtTenancy().requestDistrictFromAccount && !tenancyModule.requestIsRunning()) {
    throw new Error("The discipline form is read only inside a district's request (a callable, or one district's pass of a job). Nothing was sent.");
  }
  const district = tenancyModule.requestDistrict();
  return profileModule.districtSetting("disciplineForm", tenancyModule.districtProfileOf(district)) || null;
}

/**
 * The form state a new tap starts in: waiting for the district's form, or
 * `none` for a district that has no form (it will never be posted anywhere).
 */
const newIncidentFormState = (form) => (form ? { state: "pending", attempts: 0 } : { state: "none", attempts: 0 });

let familyMessagesModule = null;
const loadFamilyMessages = async () => {
  if (!familyMessagesModule) familyMessagesModule = await import("../shared/familyMessages.mjs");
  return familyMessagesModule;
};

/** Test students' violations while SchoolStatus test mode is on: never for the district form. */
async function testStudentIds(db) {
  const { normalizeMessagingSettings } = await loadFamilyMessages();
  const snapshot = await getSharedSetting(db, "familyMessaging");
  const settings = normalizeMessagingSettings(snapshot.exists ? snapshot.data() : {});
  return new Set(settings.mode === "test" ? settings.testDistrictIds : []);
}

const STUDENT_FIELDS = ["classId", "sisStudentId", "firstName", "lastName", "displayName", "googleName", "name", "profile"];

async function studentsFor(db, studentIds, walkDistrict = null) {
  const ids = [...new Set(studentIds.filter(Boolean))];
  if (!ids.length) return new Map();
  const refs = ids.map((id) => db.collection("grades").doc(id));
  // (Scoped, the district is named too, so the read can be counted as this district's.)
  const snapshots = await db.getAll(...refs, { fieldMask: walkDistrict ? [...STUDENT_FIELDS, "district"] : STUDENT_FIELDS });
  return new Map(snapshots.filter((entry) => entry.exists).map((entry) => [entry.id, entry.data() || {}]));
}

async function classesFor(db, classIds) {
  const ids = [...new Set(classIds.filter(Boolean))];
  if (!ids.length) return new Map();
  const snapshots = await db.getAll(...ids.map((id) => db.collection("classes").doc(id)));
  return new Map(snapshots.filter((entry) => entry.exists).map((entry) => [entry.id, entry.data() || {}]));
}

/** Read and check the live form. Returns { ok, entries } or { ok: false, problems }. */
async function readLiveForm({ fetchImpl, shared, districtForm }) {
  try {
    const response = await fetchImpl(shared.districtFormViewUrl(districtForm), { redirect: "follow", signal: AbortSignal.timeout(15000) });
    const html = await response.text();
    return shared.checkDistrictForm(response.ok ? shared.parseGoogleFormDefinition(html) : null, districtForm);
  } catch (error) {
    return { ok: false, problems: [`The district form could not be read: ${String(error?.message || error).slice(0, 160)}`] };
  }
}

/** Move a group's incidents from `from` to the next state, inside a transaction. */
async function transition(db, incidentIds, { from, update }) {
  const shared = await loadShared();
  return db.runTransaction(async (transaction) => {
    const refs = incidentIds.map((id) => db.collection("disciplineIncidents").doc(id));
    const snapshots = await transaction.getAll(...refs);
    const eligible = snapshots.filter((entry) => entry.exists && !shared.isVoidedIncident(entry.data()) && from.includes(entry.data()?.form?.state));
    eligible.forEach((entry) => transaction.update(entry.ref, { form: { ...entry.data()?.form, ...update(entry.data()?.form || {}) } }));
    return eligible.map((entry) => entry.id);
  });
}

/**
 * One batch. `scope` narrows it ({ teacherEmail, classIds, dateKey }; `taughtBy`, a
 * teacher: only students they teach now, the rest wait for the scheduled run); `force`
 * sends every pending group in scope now (Send now) instead of only due ones.
 * `districtForm` is the district's form; left out, its profile's. With no
 * form (null) nothing is read, written or posted.
 */
async function submitDisciplineForms({
  db, now = Date.now(), scope = {}, force = false, fetchImpl = globalThis.fetch, delayMs = DEFAULT_DELAY_MS, logger = console, districtForm = undefined,
  // The scheduled job's own district, when scopeJobWalks is on (the jobs design, decision 1): only its
  // violations are walked. Null (as shipped, and for a teacher's Send now): every one, as before.
  walkDistrict = null,
}) {
  const summary = { submitted: [], waiting: [], blocked: [], retry: [], failed: [], unknown: [], testOnly: [], formProblems: [] };
  const theForm = districtForm === undefined ? await districtDisciplineForm() : districtForm;
  if (!theForm) return { ...summary, noForm: true };
  const shared = await loadShared();

  // A group stuck in `sending` (the function stopped mid-post) cannot be known
  // to have been recorded or not: it becomes `unknown`, for the teacher.
  const incidents = walkDistrict ? db.collection("disciplineIncidents").where("district", "==", walkDistrict) : db.collection("disciplineIncidents");
  const stuck = await incidents.where("form.state", "==", "sending").get();
  const stale = stuck.docs.filter((entry) => now - Number(entry.data()?.form?.attemptAtMs || 0) > SENDING_STALE_MS).map((entry) => entry.id);
  if (stale.length) {
    await transition(db, stale, { from: ["sending"], update: () => ({ state: "unknown", reason: "The send was interrupted. It may or may not have been recorded." }) });
  }

  const inScope = (await incidents.where("form.state", "==", "pending").get()).docs
    .map((entry) => ({ id: entry.id, ...entry.data() }))
    .filter((incident) => !shared.isVoidedIncident(incident))
    .filter((incident) => !scope.teacherEmail || incident.teacherOfRecord === scope.teacherEmail)
    .filter((incident) => !scope.classIds || scope.classIds.includes(incident.classId))
    .filter((incident) => !scope.dateKey || incident.dateKey === scope.dateKey);
  const taught = scope.taughtBy ? await studentsTaughtNow(db, scope.taughtBy, inScope.map((incident) => incident.studentId)) : null;
  const pending = taught ? inScope.filter((incident) => taught.has(incident.studentId)) : inScope;
  if (!pending.length) return summary;

  const [studentsById, classesById, scheduleSnapshot] = await Promise.all([
    studentsFor(db, pending.map((incident) => incident.studentId), walkDistrict),
    classesFor(db, pending.map((incident) => incident.classId)),
    getSharedSetting(db, "classSchedule"),
  ]);
  const schedule = scheduleSnapshot.exists ? scheduleSnapshot.data() : null;
  const { submissions: allSubmissions, blocked } = shared.pendingFormSubmissions({ incidents: pending, studentsById, form: theForm });
  summary.blocked = blocked.map((entry) => ({ key: entry.key, reason: entry.reason }));

  const testIds = await testStudentIds(db);
  const submissions = [];
  for (const submission of allSubmissions) {
    if (!testIds.has(submission.sisStudentId)) {
      submissions.push(submission);
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    await transition(db, submission.incidentIds, {
      from: ["pending"],
      update: () => ({ state: "testOnly", reason: "A test student while SchoolStatus messages are in test mode: not sent to the district form." }),
    });
    summary.testOnly.push({ key: submission.key });
  }

  const due = submissions.filter((submission) => {
    if (force) return true;
    const classPeriod = String(classesById.get(submission.classId)?.period || "");
    const dueAt = shared.submissionDueAtMs({ submission, classPeriod, schedule });
    if (dueAt > now) summary.waiting.push({ key: submission.key, dueAtMs: dueAt });
    return dueAt <= now;
  });
  if (!due.length) return summary;

  const form = await readLiveForm({ fetchImpl, shared, districtForm: theForm });
  const stamp = await districtStampFor();
  await setSharedSetting(db, "disciplineForm", stamp("disciplineStatus", {
    ok: form.ok, problems: form.ok ? [] : form.problems, checkedAtMs: now,
  }), { merge: true });
  if (!form.ok) {
    summary.formProblems = form.problems;
    logger.warn("Discipline: the district form changed or could not be read; nothing was sent.", { problems: form.problems });
    return summary;
  }

  for (const submission of due) {
    const claimed = await transition(db, submission.incidentIds, {
      from: ["pending"],
      update: (previous) => ({ state: "sending", batchKey: submission.key, attemptAtMs: now, attempts: Number(previous.attempts || 0) + 1 }),
    });
    if (!claimed.length) continue; // undone, or taken by another run
    // Only the incidents still claimed go into the response.
    const incidents = pending.filter((incident) => claimed.includes(incident.id));
    const options = shared.formOptionsFor(incidents.map((incident) => incident.type), theForm);
    let reply;
    try {
      const response = await fetchImpl(shared.districtFormResponseUrl(theForm), {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: shared.formResponseBody({
          entries: form.entries,
          sisStudentId: submission.sisStudentId,
          firstName: submission.firstName,
          lastName: submission.lastName,
          classPeriod: submission.classPeriod,
          options,
        }),
        // Followed: a recorded response is never mistaken for a refusal
        // because Google answered it with a redirect.
        redirect: "follow",
        signal: AbortSignal.timeout(20000),
      });
      reply = /accounts\.google\.com/.test(String(response.url || ""))
        ? shared.classifyFormReply({ status: 401 })
        : shared.classifyFormReply({ status: response.status });
    } catch (error) {
      reply = shared.classifyFormReply({ networkError: String(error?.cause?.code || error?.code || error?.message || error) });
    }
    const attempts = Number(pending.find((incident) => incident.id === claimed[0])?.form?.attempts || 0) + 1;
    const next = reply.state === "retry" && attempts >= MAX_RETRIES ? { state: "failed", reason: `${reply.reason} Tried ${attempts} times.` } : reply;
    await transition(db, claimed, {
      from: ["sending"],
      update: () => (next.state === "submitted"
        ? { state: "submitted", submittedAtMs: Date.now(), options, reason: null }
        : { state: next.state === "retry" ? "pending" : next.state, reason: next.reason || null }),
    });
    summary[next.state === "retry" ? "retry" : next.state].push({ key: submission.key, reason: next.reason || null });
    if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  return summary;
}

module.exports = { submitDisciplineForms, districtDisciplineForm, newIncidentFormState, SENDING_STALE_MS, MAX_RETRIES };
