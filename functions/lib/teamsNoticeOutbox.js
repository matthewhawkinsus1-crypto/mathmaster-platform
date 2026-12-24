"use strict";

/**
 * THE TEAMS EMAIL QUEUE (Parent Contact → Failure notices → TEAMS's Email
 * Parents). Plan: docs/plans/2026-12-04-teams-failure-notices.md.
 *
 * TEAMS has no API for this. An email to families goes out from the teacher's
 * own signed-in TEAMS, driven by the MathMaster TEAMS Sync extension in the
 * teacher's Chrome. MathMaster keeps the queue; the extension takes one job
 * (one TEAMS section, one press of Send) at a time:
 *
 *   claim   -> the next queued job, checked again (age, teacher, roster,
 *              switch). A short lease: unused, it returns to the queue.
 *   start   -> "about to press Send". Only the attempt holding the claim may.
 *   report  -> sent (TEAMS confirmed it: one Parent Contacts record per
 *              student it went to, in the same transaction), failed
 *              (certainly not sent) or unknown (may have been; the teacher
 *              checks TEAMS).
 *   release -> the claim is given back unused.
 *
 * A job that reached `start` is never handed out again by itself: a second
 * email to a family is the one mistake this must not make quietly. The rules
 * are pure, in shared/teamsNotices.mjs; this file reads and writes Firestore
 * around them.
 *
 * Collections (server-only, firestore.rules):
 *   teamsNoticeJobs/{jobId}                 one job
 *   teamsNoticeSettings/{teacherEmail}      the teacher's saved default text
 *   disciplineStatus/teamsNotices           the switch: off / on (its own, not SchoolStatus's)
 *   parentContactLogs/teamsNotice_{jobId}_{n}  the contact a sent job leaves
 * Read: grades (the class roster), classes, teamsSyncClasses/{classId} and its
 * gradebook copies (TEAMS's averages, as the extension last read them), and
 * the roster's parentContactLogs (failure notices already logged, by hand too).
 */

const crypto = require("node:crypto");
const { getSharedSetting, setSharedSetting, txGetSharedSetting } = require("./sharedSettings");
const { districtStampFor } = require("./districtStamp");
const { currentTeacherListsInTransaction, studentsTaughtNow } = require("./currentTeacher");

let sharedModules = null;
const loadShared = async () => {
  if (!sharedModules) {
    const [notices, server, districtIds, tracker] = await Promise.all([
      import("../shared/teamsNotices.mjs"),
      import("../shared/teamsSyncServer.mjs"),
      import("../shared/studentDistrictId.mjs"),
      import("../shared/disciplineTracker.mjs"),
    ]);
    sharedModules = { notices, server, districtIds, tracker };
  }
  return sharedModules;
};

const JOBS = "teamsNoticeJobs";
const NOTICE_SETTINGS = "teamsNoticeSettings";
// TEAMS notices' own switch (review of #701): SchoolStatus's
// disciplineStatus/familyMessaging is a different channel, and turning one on
// must never turn on the other. Missing, or anything but "on", is off.
const SWITCH_PATH = ["disciplineStatus", "teamsNotices"];
const STUDENT_FIELDS = ["classId", "sisStudentId", "firstName", "lastName", "displayName", "googleName", "name", "profile", "mergedInto"];
const DAY_MS = 86400000;
const JOB_ID = /^[0-9a-f]{32}$/;

const text = (value) => String(value ?? "").trim();
const lower = (value) => text(value).toLowerCase();

/**
 * The TEAMS gradebook copy of one section: the same document
 * gradingFunctions.js writes (teamsGradebookCopyDoc, teamsSyncDocId).
 * teamsNoticeOutbox.test.mjs reads gradingFunctions.js to hold the two equal.
 */
const teamsSyncDocId = (classId, key) => `${classId}~${crypto.createHash("sha256").update(`${classId}|${key}`).digest("hex").slice(0, 40)}`;
const teamsGradebookCopyRef = (db, classId, sectionRef) => db.collection("teamsSyncClasses").doc(classId).collection("gradebook").doc(teamsSyncDocId(classId, sectionRef));

const jobIdFor = ({ batchId, sectionRef }) => crypto.createHash("sha256").update(`${batchId}|${sectionRef}`).digest("hex").slice(0, 32);
// The document is read and written through the shared settings accessor (a district's own copy once the
// settings move's switches are on); SWITCH_PATH stays the place the district stamp is told.

async function readSwitch(db) {
  const snapshot = await getSharedSetting(db, "teamsNotices");
  return snapshot.exists ? snapshot.data() || {} : {};
}

/**
 * What the switch's document holds for a mode, checked: the callable's value, before any district stamp. Pure but
 * for loading the shared rules; scripts/set-district-messaging-switches.mjs builds its value here too (the A4
 * script 2 design, box (c)).
 */
async function teamsNoticeSwitchRecord({ mode, byEmail, nowMs }) {
  const { notices } = await loadShared();
  const clean = notices.validateTeamsNoticeSwitch({ mode });
  return { clean, record: { mode: clean.mode, updatedAtMs: nowMs, updatedByEmail: lower(byEmail) } };
}

/** The root administrator turns emails through TEAMS on or off (the callable checks who). */
async function setTeamsNoticeSwitch({ db, mode, byEmail, nowMs }) {
  const { clean, record } = await teamsNoticeSwitchRecord({ mode, byEmail, nowMs });
  const stamp = await districtStampFor();
  await setSharedSetting(db, "teamsNotices", stamp(SWITCH_PATH[0], record));
  return { mode: clean.mode, updatedAtMs: nowMs };
}

/**
 * The class's students' Parent Contacts, for the 7-day "already got a failure
 * notice" warning. By student id (an `in` query of at most 30 at a time: no
 * index), so a record logged by hand without a classId still counts.
 */
async function rosterContacts(db, studentIds) {
  const ids = [...new Set(studentIds)].filter(Boolean);
  const chunks = [];
  for (let index = 0; index < ids.length; index += 30) chunks.push(ids.slice(index, index + 30));
  const snapshots = await Promise.all(chunks.map((chunk) => db.collection("parentContactLogs").where("studentId", "in", chunk).get()));
  return snapshots.flatMap((snapshot) => snapshot.docs.map((entry) => entry.data() || {}));
}

/** The class's MathMaster students, as the notice rules need them. */
async function classRoster(db, classId) {
  const { districtIds, tracker } = await loadShared();
  const snapshot = await db.collection("grades").where("classId", "==", classId).select(...STUDENT_FIELDS).get();
  return snapshot.docs
    .map((entry) => ({ id: entry.id, ...entry.data() }))
    .filter((record) => !districtIds.isMergedStudentRecord(record))
    .map((record) => ({
      studentId: record.id,
      name: tracker.formStudentName(record),
      sis: districtIds.effectiveDistrictStudentId(record),
    }));
}

/** The class's linked TEAMS sections and their gradebook copies. */
async function classCopies(db, classId) {
  const { server } = await loadShared();
  const state = (await db.collection("teamsSyncClasses").doc(classId).get()).data() || {};
  const sectionRefs = (Array.isArray(state.sections) ? state.sections : []).map((entry) => text(entry?.sectionRef)).filter(Boolean);
  if (!sectionRefs.length) return { linked: false, copies: [] };
  const snapshots = await db.getAll(...sectionRefs.map((sectionRef) => teamsGradebookCopyRef(db, classId, sectionRef)));
  return {
    linked: true,
    copies: snapshots.map((entry, index) => ({
      sectionRef: sectionRefs[index],
      copy: entry.exists ? server.parseTeamsGradebookCopy(entry.data()?.copy) : null,
    })),
  };
}

/**
 * One email names several students. A teacher is shown those they teach now;
 * an email with none of them left is not shown at all.
 */
const withStudentsTaught = (view, taught) => {
  const keep = (id) => taught.has(text(id));
  const students = view.students.filter((student) => keep(student.studentId));
  if (!students.length) return null;
  // `reason` can name a student TEAMS could not email.
  const left = [...view.students, ...view.skippedStudents].filter((student) => !keep(student.studentId) && text(student.name));
  return {
    ...view,
    reason: view.reason && left.reduce((words, student) => words.split(text(student.name)).join("a student who has left"), view.reason),
    students,
    recipients: view.recipients.filter(keep),
    notSentStudentIds: view.notSentStudentIds.filter(keep),
    skippedStudents: view.skippedStudents.filter((student) => keep(student.studentId)),
  };
};

async function viewsForTeacher(db, teacher, views) {
  const taught = await studentsTaughtNow(db, teacher, views.flatMap((view) => view.students.map((student) => student.studentId)));
  return views.map((view) => withStudentsTaught(view, taught)).filter(Boolean);
}

/** The class's jobs from the last two weeks (a single-field query: no index needed). */
async function recentClassJobs(db, classId, nowMs) {
  const { notices } = await loadShared();
  const since = nowMs - notices.TEAMS_NOTICE_LIMITS.listDays * DAY_MS;
  const snapshot = await db.collection(JOBS).where("classId", "==", classId).get();
  return snapshot.docs
    .map((entry) => ({ id: entry.id, ...entry.data() }))
    .filter((job) => Number(job.queuedAtMs || 0) >= since || notices.TEAMS_NOTICE_ACTIVE_STATES.includes(job.state));
}

async function readDefaults(db, teacher) {
  const snapshot = await db.collection(NOTICE_SETTINGS).doc(teacher).get();
  return snapshot.exists ? snapshot.data() || {} : {};
}

async function teacherSignature(db, teacher, fallback) {
  const settings = (await db.collection("disciplineSettings").doc(teacher).get()).data() || {};
  return text(settings.teacherName) || text(fallback);
}

/**
 * What the Failure notices screen shows for one class: the students, the
 * default text, the switch, the class's jobs. Reads only.
 */
async function prepareTeamsNotices({ db, teacherEmail, classId, kind, fallbackTeacherName = "", canSetSwitch = false, nowMs }) {
  const { notices } = await loadShared();
  if (!notices.TEAMS_NOTICE_KINDS.includes(kind)) throw new notices.TeamsNoticeError("Choose a failure notice or a class-wide message.", "invalid-argument");
  const teacher = lower(teacherEmail);
  const [roster, teams, jobs, defaults, signature, switchData] = await Promise.all([
    classRoster(db, classId),
    classCopies(db, classId),
    recentClassJobs(db, classId, nowMs),
    readDefaults(db, teacher),
    teacherSignature(db, teacher, fallbackTeacherName),
    readSwitch(db),
  ]);
  const candidates = notices.teamsNoticeCandidates({ kind, roster, copies: teams.copies });
  const contacts = kind === "failure" ? await rosterContacts(db, candidates.students.map((student) => student.studentId)) : [];
  const recent = notices.recentTeamsNotices(jobs.filter((job) => lower(job.teacherOfRecord) === teacher), nowMs, undefined, contacts);
  return {
    classId,
    kind,
    linked: teams.linked,
    readAt: candidates.readAt,
    averagesRead: candidates.averagesRead,
    stale: Boolean(candidates.readAt) && nowMs - Date.parse(candidates.readAt) > notices.TEAMS_NOTICE_LIMITS.staleReadMs,
    failingBelow: notices.FAILING_BELOW,
    students: candidates.students.map((student) => ({
      studentId: student.studentId,
      name: student.name,
      average: student.average,
      readAt: student.readAt,
      sectionRef: student.sectionRef,
      recentNoticeAtMs: recent[student.studentId] || null,
    })),
    skipped: candidates.skipped.map(({ studentId, name, why }) => ({ studentId, name, why })),
    text: notices.teamsNoticeDefaultText(kind, defaults, signature),
    mode: notices.teamsNoticeMode(switchData),
    // Only the root administrator may turn the switch (setTeamsNoticeSwitch).
    canSetSwitch: canSetSwitch === true,
    jobs: await viewsForTeacher(db, teacher, jobs.filter((job) => lower(job.teacherOfRecord) === teacher).map((job) => notices.teamsNoticeView(job, nowMs))),
  };
}

async function saveTeamsNoticeDefault({ db, teacherEmail, kind, subject, body, nowMs }) {
  const stamp = await districtStampFor();
  const { notices } = await loadShared();
  if (!notices.TEAMS_NOTICE_KINDS.includes(kind)) throw new notices.TeamsNoticeError("Choose a failure notice or a class-wide message.", "invalid-argument");
  const clean = notices.normalizeTeamsNoticeText({ subject, body });
  await db.collection(NOTICE_SETTINGS).doc(lower(teacherEmail)).set(stamp(NOTICE_SETTINGS, { [kind]: clean, updatedAtMs: nowMs }), { merge: true });
  return { kind, ...clean, saved: true };
}

/**
 * Send through TEAMS: one job per TEAMS section for the ticked students.
 * The list is rebuilt here from the server's own TEAMS reading; the browser
 * names only which students it ticked and how many families its confirm said.
 * Only the class's teacher of record (the callable checks): it goes out from
 * their TEAMS, under their name.
 */
async function queueTeamsNotices({ db, teacherEmail, classId, classData = {}, kind, studentIds = [], subject, body, familyCount, nowMs, newBatchId = () => crypto.randomUUID() }) {
  const stamp = await districtStampFor();
  const { notices } = await loadShared();
  const teacher = lower(teacherEmail);
  const [roster, teams, switchData] = await Promise.all([classRoster(db, classId), classCopies(db, classId), readSwitch(db)]);
  const cleanText = notices.normalizeTeamsNoticeText({ subject, body }, { roster });
  const candidates = notices.teamsNoticeCandidates({ kind, roster, copies: teams.copies });
  const batchId = text(newBatchId());
  const classLabel = text(classData.name || classData.period || classId).slice(0, 120);
  const classPeriod = text(classData.period).slice(0, 40);

  return db.runTransaction(async (transaction) => {
    // The class's jobs are read inside the transaction: two presses at once
    // cannot both find the class free.
    const existing = (await transaction.get(db.collection(JOBS).where("classId", "==", classId))).docs
      .map((entry) => notices.effectiveTeamsNotice({ id: entry.id, ...entry.data() }, nowMs));
    const activeJobs = existing.filter((job) => notices.TEAMS_NOTICE_ACTIVE_STATES.includes(job.state));
    const plan = notices.planTeamsNoticeQueue({ kind, approvedStudentIds: studentIds, candidates, settings: switchData, activeJobs, familyCount });
    const created = plan.jobs.map(({ sectionRef, students }) => {
      const id = jobIdFor({ batchId, sectionRef });
      const record = {
        schemaVersion: 1,
        kind,
        teacherOfRecord: teacher,
        classId,
        classLabel,
        classPeriod,
        sectionRef,
        batchId,
        students: students.map(({ studentId, name, sis, average, readAt }) => ({ studentId, name, sis, average, readAt })),
        attachGrade: kind === "failure",
        subject: cleanText.subject,
        body: cleanText.body,
        mode: plan.mode,
        state: "queued",
        reason: null,
        attempt: null,
        unknownFromLease: false,
        queuedAtMs: nowMs,
        queuedByEmail: teacher,
        history: [{ state: "queued", atMs: nowMs, by: teacher }],
      };
      transaction.create(db.collection(JOBS).doc(id), stamp(JOBS, record));
      return { id, ...record };
    });
    return {
      mode: plan.mode,
      batchId,
      jobs: created.map((job) => notices.teamsNoticeView(job, nowMs)),
      familyCount: created.reduce((sum, job) => sum + job.students.length, 0),
    };
  });
}

/**
 * What changed for a queued job's class and students since it was queued.
 * Read outside the claim's transaction: the students' grades documents are
 * written all day by their own work, and only the fields named are read.
 */
async function claimChecks(db, job) {
  const { districtIds } = await loadShared();
  const ids = (job.students || []).map((student) => student.studentId);
  const [[classSnap], studentSnaps] = await Promise.all([
    db.getAll(db.collection("classes").doc(job.classId), { fieldMask: ["teacherOfRecord"] }),
    ids.length ? db.getAll(...ids.map((id) => db.collection("grades").doc(id)), { fieldMask: STUDENT_FIELDS }) : [],
  ]);
  const present = studentSnaps.filter((entry) => entry.exists);
  return {
    teacherOfRecord: lower(classSnap.data()?.teacherOfRecord),
    onRoster: present.filter((entry) => entry.data()?.classId === job.classId).map((entry) => entry.id),
    // Each student's district ID now: one corrected since queueing must not
    // send to the old number, which may be another student's (Codex, #699).
    districtIdOf: Object.fromEntries(present.map((entry) => [entry.id, districtIds.effectiveDistrictStudentId({ id: entry.id, ...entry.data() })])),
  };
}

/** The extension asks for the next job to send. One at a time, oldest first. */
async function claimNextTeamsNotice({ db, teacherEmail, runnerId, nowMs, newAttemptId = () => crypto.randomUUID() }) {
  const { notices } = await loadShared();
  const teacher = lower(teacherEmail);
  const settings = await readSwitch(db);
  const mode = notices.teamsNoticeMode(settings);
  if (mode !== "on") return { mode: "off", job: null, held: 0 };
  const candidates = (await db.collection(JOBS).where("teacherOfRecord", "==", teacher).where("state", "in", ["queued", "claimed"]).get()).docs
    .map((entry) => ({ id: entry.id, ...entry.data() }))
    .filter((job) => notices.effectiveTeamsNotice(job, nowMs).state === "queued")
    .sort((left, right) => left.queuedAtMs - right.queuedAtMs);
  let held = 0;
  for (const candidate of candidates) {
    // eslint-disable-next-line no-await-in-loop
    const checks = await claimChecks(db, candidate);
    // eslint-disable-next-line no-await-in-loop
    const outcome = await db.runTransaction(async (transaction) => {
      const ref = db.collection(JOBS).doc(candidate.id);
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists) return null;
      const stored = { id: snapshot.id, ...snapshot.data() };
      const decision = notices.claimTeamsNotice(stored, { runnerId, attemptId: newAttemptId(), nowMs, current: { settings, callerEmail: teacher, ...checks } });
      if (decision.update) transaction.update(ref, decision.update);
      return decision;
    });
    if (outcome?.held) held += 1;
    if (outcome?.handout) return { mode, job: outcome.handout, held };
  }
  return { mode, job: null, held };
}

/** Load one job for the teacher who holds it, inside a transaction. */
async function ownJob(db, transaction, teacher, jobId) {
  const { notices } = await loadShared();
  const id = text(jobId);
  if (!JOB_ID.test(id)) throw new notices.TeamsNoticeError("That email was not found.", "not-found");
  const ref = db.collection(JOBS).doc(id);
  const snapshot = await transaction.get(ref);
  if (!snapshot.exists) throw new notices.TeamsNoticeError("That email was not found.", "not-found");
  const stored = { id, ...snapshot.data() };
  if (lower(stored.teacherOfRecord) !== teacher) throw new notices.TeamsNoticeError("Only the teacher who queued an email can send or change it.", "permission-denied");
  return { ref, stored };
}

async function startTeamsNotice({ db, teacherEmail, jobId, attemptId, nowMs }) {
  const { notices } = await loadShared();
  const teacher = lower(teacherEmail);
  return db.runTransaction(async (transaction) => {
    const { ref, stored } = await ownJob(db, transaction, teacher, jobId);
    // Read outside the transaction, as claimChecks is and why.
    const students = (stored.students || []).map((student) => student.studentId);
    const taught = await studentsTaughtNow(db, teacher, students);
    if (students.some((id) => !taught.has(id))) {
      throw new notices.TeamsNoticeError("Do not send: a student in this email has a different teacher now.");
    }
    const switchSnap = await txGetSharedSetting(db, transaction, "teamsNotices");
    // The switch is read again: it may have been turned off since the claim.
    const settings = switchSnap.exists ? switchSnap.data() : {};
    const blocked = (stored.students || []).map((student) => notices.teamsNoticeGate(settings, student.sis)).find((gate) => !gate.allowed);
    if (blocked) throw new notices.TeamsNoticeError(`Do not send: ${blocked.reason}`);
    const update = notices.startTeamsNoticeSend(stored, { attemptId, nowMs });
    transaction.update(ref, update);
    return { jobId: stored.id, state: "sending", leaseUntilMs: update.attempt.leaseUntilMs };
  });
}

/** Write the Parent Contacts records and the job's state together. */
async function writeSent(db, transaction, { ref, stored, update, logContacts, nowMs, serverTimestamp, notices, stamp }) {
  const contacts = notices.parentContactsForTeamsNotice({ ...stored, ...update }, { ...logContacts, nowMs });
  // Each contact is read by that student's teacher now, who may not be the
  // teacher who sent it. Every row is read before any write.
  const teachers = await currentTeacherListsInTransaction(db, transaction, contacts.map(({ record }) => record.studentId));
  contacts.forEach(({ id, record }) => {
    const authorizedTeacherEmails = teachers.get(record.studentId) || [];
    transaction.set(db.collection("parentContactLogs").doc(id), stamp(db.collection("parentContactLogs").doc(id), { ...record, authorizedTeacherEmails, createdAtServer: serverTimestamp() }));
  });
  const parentContactIds = contacts.map(({ id }) => id);
  transaction.update(ref, { ...update, parentContactIds });
  return parentContactIds;
}

async function reportTeamsNotice({ db, teacherEmail, jobId, attemptId, outcome, reason = "", confirmation = {}, nowMs, serverTimestamp }) {
  const stamp = await districtStampFor();
  const { notices } = await loadShared();
  const teacher = lower(teacherEmail);
  return db.runTransaction(async (transaction) => {
    const { ref, stored } = await ownJob(db, transaction, teacher, jobId);
    const { update, logContacts } = notices.reportTeamsNotice(stored, { attemptId, outcome, reason, confirmation, nowMs });
    if (logContacts) {
      const parentContactIds = await writeSent(db, transaction, { ref, stored, update, logContacts, nowMs, serverTimestamp, notices, stamp });
      return { jobId: stored.id, state: update.state, recipients: update.recipients.length, parentContactIds, reason: update.reason };
    }
    transaction.update(ref, update);
    return { jobId: stored.id, state: update.state };
  });
}

async function releaseTeamsNotice({ db, teacherEmail, jobId, attemptId, reason = "", nowMs }) {
  const { notices } = await loadShared();
  const teacher = lower(teacherEmail);
  return db.runTransaction(async (transaction) => {
    const { ref, stored } = await ownJob(db, transaction, teacher, jobId);
    const update = notices.releaseTeamsNotice(stored, { attemptId, reason, nowMs });
    if (update) transaction.update(ref, update);
    return { jobId: stored.id, released: Boolean(update) };
  });
}

/**
 * The teacher's own decisions: cancel, requeue (Send again), markSent (It was
 * sent). Send again that could email a family twice (an unknown job, or a
 * newer email for the class already went to some of the same families) needs
 * `acknowledged`: the screen's confirm said so first.
 */
async function resolveTeamsNotice({ db, teacherEmail, jobId, action, acknowledged = false, nowMs, serverTimestamp }) {
  const stamp = await districtStampFor();
  const { notices } = await loadShared();
  const teacher = lower(teacherEmail);
  return db.runTransaction(async (transaction) => {
    const { ref, stored } = await ownJob(db, transaction, teacher, jobId);
    const taught = await studentsTaughtNow(db, teacher, (stored.students || []).map((student) => student.studentId));
    // Settling the email is still the sender's while they teach one of its students.
    const viewed = (update) => withStudentsTaught(notices.teamsNoticeView({ ...stored, ...update }, nowMs), taught);
    if (!viewed({})) throw new notices.TeamsNoticeError("The students in this email have a different teacher now.", "permission-denied");
    if (action === "requeue" && stored.students.some((student) => !taught.has(student.studentId))) {
      throw new notices.TeamsNoticeError("A student in this email has a different teacher now. Start a new email for the class.");
    }
    let classJobs = [];
    if (action === "requeue") {
      // The switch is read inside the transaction, as start reads it.
      const switchSnap = await txGetSharedSetting(db, transaction, "teamsNotices");
      const settings = switchSnap.exists ? switchSnap.data() : {};
      const blocked = (stored.students || []).map((student) => notices.teamsNoticeGate(settings, student.sis)).find((gate) => !gate.allowed);
      if (blocked) throw new notices.TeamsNoticeError(blocked.reason);
      classJobs = (await transaction.get(db.collection(JOBS).where("classId", "==", stored.classId))).docs
        .map((entry) => notices.effectiveTeamsNotice({ id: entry.id, ...entry.data() }, nowMs))
        .filter((job) => job.id !== stored.id);
      // Send again holds the class as a new press would: no second active job.
      const others = classJobs.filter((job) => job.batchId !== stored.batchId && notices.TEAMS_NOTICE_ACTIVE_STATES.includes(job.state));
      if (others.length) throw new notices.TeamsNoticeError("Another message for this class is still being sent. Wait for it first.");
    }
    const { update, logContacts } = notices.teacherTeamsNoticeAction(stored, { action, nowMs, by: teacher, acknowledged: acknowledged === true, classJobs });
    if (logContacts) {
      const parentContactIds = await writeSent(db, transaction, { ref, stored, update, logContacts, nowMs, serverTimestamp, notices, stamp });
      return { ...viewed(update), parentContactIds };
    }
    transaction.update(ref, update);
    return viewed(update);
  });
}

/** The teacher's jobs from the last two weeks, as the screen shows them. */
async function listTeamsNotices({ db, teacherEmail, classId = "", nowMs }) {
  const { notices } = await loadShared();
  const since = nowMs - notices.TEAMS_NOTICE_LIMITS.listDays * DAY_MS;
  const snapshot = await db.collection(JOBS).where("teacherOfRecord", "==", lower(teacherEmail)).where("queuedAtMs", ">=", since).limit(500).get();
  const views = snapshot.docs
    .map((entry) => notices.teamsNoticeView({ id: entry.id, ...entry.data() }, nowMs))
    .filter((job) => !classId || job.classId === classId);
  return (await viewsForTeacher(db, teacherEmail, views))
    .sort((left, right) => right.queuedAtMs - left.queuedAtMs);
}

/** For the extension's page: the switch and how much is waiting. */
async function teamsNoticeStatus({ db, teacherEmail, nowMs }) {
  const { notices } = await loadShared();
  const mode = notices.teamsNoticeMode(await readSwitch(db));
  const list = await listTeamsNotices({ db, teacherEmail, nowMs });
  const count = (state) => list.filter((job) => job.state === state).length;
  return { mode, queued: count("queued"), inFlight: count("claimed") + count("sending"), needsTeacher: count("unknown") };
}

module.exports = {
  SWITCH_PATH,
  claimNextTeamsNotice,
  jobIdFor,
  listTeamsNotices,
  prepareTeamsNotices,
  queueTeamsNotices,
  releaseTeamsNotice,
  reportTeamsNotice,
  resolveTeamsNotice,
  saveTeamsNoticeDefault,
  setTeamsNoticeSwitch,
  teamsNoticeSwitchRecord,
  startTeamsNotice,
  teamsGradebookCopyRef,
  teamsNoticeStatus,
  teamsSyncDocId,
};
