"use strict";

/**
 * THE FAMILY-MESSAGE QUEUE (Discipline Tracker → SchoolStatus).
 *
 * SchoolStatus has no public API. A message to a student's family goes out
 * from the teacher's own signed-in SchoolStatus page, driven by the MathMaster
 * extension in the teacher's Chrome. MathMaster keeps the queue; the
 * extension takes one message at a time:
 *
 *   claim   -> the next queued message, checked again (switch, teacher,
 *              roster, district ID, undone violations, age). A short lease:
 *              unused, it returns to the queue by itself.
 *   start   -> "about to press Send". Only the attempt holding the claim may.
 *              The extension presses Send only after this succeeds.
 *   report  -> sent (SchoolStatus confirmed it: Parent Contacts gets a record
 *              in the same transaction), failed (certainly not sent) or
 *              unknown (may have been sent; the teacher checks).
 *   release -> the claim is given back unused.
 *
 * A message that reached `start` is never handed out again by itself: a
 * second text to a family is the one mistake this must not make quietly.
 * The rules are pure, in shared/familyMessages.mjs; this file reads and
 * writes Firestore around them.
 *
 * Collections (server-only):
 *   familyMessages/{hash(class|day|student)}_{n}  one message
 *   familyMessages/{hash(outreach|class|student|draft)}_1  one message framed in
 *                                                 "Message a family"
 *   disciplineStatus/familyMessaging              the switch: off, test, live
 *   parentContactLogs/familyMessage_{messageId}   the contact a sent message leaves
 */

const crypto = require("node:crypto");
const { getSharedSetting, setSharedSetting, txGetSharedSetting } = require("./sharedSettings");
const { districtStampFor } = require("./districtStamp");
const { currentTeacherListsInTransaction, studentsTaughtNow } = require("./currentTeacher");

let sharedModules = null;
const loadShared = async () => {
  if (!sharedModules) {
    const [messages, tracker] = await Promise.all([
      import("../shared/familyMessages.mjs"),
      import("../shared/disciplineTracker.mjs"),
    ]);
    sharedModules = { messages, tracker };
  }
  return sharedModules;
};

const MESSAGES = "familyMessages";
const SETTINGS_PATH = ["disciplineStatus", "familyMessaging"];
// The teacher's own "Message a family" document (lib/familyOutreach.js keeps
// their settings in it): the one document every outreach queueing transaction
// of that teacher reads and writes.
const OUTREACH_GUARDS = "familyOutreachSettings";
const STUDENT_FIELDS = ["classId", "sisStudentId", "firstName", "lastName", "displayName", "googleName", "name", "profile"];
const DAY_MS = 86400000;

const text = (value) => String(value ?? "").trim();
const lower = (value) => text(value).toLowerCase();

const messageIdFor = (messageKey, sequence) => `${crypto.createHash("sha256").update(messageKey).digest("hex").slice(0, 32)}_${sequence}`;
const contactIdFor = (messageId) => `familyMessage_${messageId}`;
const shiftDateKey = (dateKey, days) => new Date(Date.parse(`${dateKey}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

// The document is read and written through the shared settings accessor (a district's own copy once the
// settings move's switches are on); SETTINGS_PATH stays the place the district stamp is told.
// Any line break a browser, a paste or a phone can put in a text.
const LINE_BREAK = /[\n\r\v\f\u0085\u2028\u2029]/;

/**
 * A teacher's messages of the look-back window (familyMessages.mjs
 * FAMILY_MESSAGE_LOOKBACK_DAYS): what a claim reads, what "is a text to this
 * family on its way" reads, and what "Message a family" lists.
 */
const lookbackQuery = (db, messages, teacher, today) => db.collection(MESSAGES)
  .where("teacherOfRecord", "==", teacher)
  .where("dateKey", ">=", shiftDateKey(today, -messages.FAMILY_MESSAGE_LOOKBACK_DAYS))
  .where("dateKey", "<=", today);

async function readMessagingSettings(db) {
  const { messages } = await loadShared();
  const snapshot = await getSharedSetting(db, "familyMessaging");
  return messages.normalizeMessagingSettings(snapshot.exists ? snapshot.data() : {});
}

/**
 * What the switch's document holds for an input, checked: the callable's value, before any district stamp. Pure
 * but for loading the shared rules. scripts/set-district-messaging-switches.mjs builds its value here too, so the
 * script and the callable cannot disagree (the A4 script 2 design, box (c)).
 */
async function messagingSettingsRecord({ input, byEmail, nowMs }) {
  const { messages } = await loadShared();
  const settings = messages.validateMessagingSettingsInput(input);
  return { settings, record: { ...settings, updatedByEmail: lower(byEmail), updatedAtMs: nowMs } };
}

async function saveMessagingSettings({ db, input, byEmail, nowMs }) {
  const { settings, record } = await messagingSettingsRecord({ input, byEmail, nowMs });
  const stamp = await districtStampFor();
  await setSharedSetting(db, "familyMessaging", stamp(SETTINGS_PATH[0], record), { merge: true });
  return settings;
}

async function studentRecords(db, studentIds) {
  const ids = [...new Set(studentIds.filter(Boolean))];
  if (!ids.length) return new Map();
  const snapshots = await db.getAll(...ids.map((id) => db.collection("grades").doc(id)), { fieldMask: STUDENT_FIELDS });
  return new Map(snapshots.filter((entry) => entry.exists).map((entry) => [entry.id, entry.data() || {}]));
}

/**
 * Send to families: queue each student's message for one class and day.
 * Built here from the stored violations (never from text the browser sent),
 * so what the extension pastes is exactly the factual draft, naming only that
 * student. Only the class's teacher of record queues: the message goes out
 * from their SchoolStatus, signed with their name.
 */
async function queueFamilyMessages({ db, teacherEmail, classId, classData = {}, dateKey, studentIds = null, fallbackTeacherName = "", nowMs }) {
  const stamp = await districtStampFor();
  const { messages, tracker } = await loadShared();
  const teacher = lower(teacherEmail);
  const today = tracker.disciplineDateKey(nowMs);
  if (dateKey > today || dateKey < shiftDateKey(today, -messages.FAMILY_MESSAGE_LIMITS.queueWindowDays)) {
    throw new messages.FamilyMessageError(`Messages can be sent for the last ${messages.FAMILY_MESSAGE_LIMITS.queueWindowDays} days only.`, "invalid-argument");
  }
  const settings = await readMessagingSettings(db);
  if (settings.mode === "off") throw new messages.FamilyMessageError("Sending to families through SchoolStatus is not turned on yet.");

  const incidentSnapshot = await db.collection("disciplineIncidents")
    .where("teacherOfRecord", "==", teacher)
    .where("dateKey", "==", dateKey)
    .get();
  const wanted = Array.isArray(studentIds) && studentIds.length ? new Set(studentIds.map(text)) : null;
  const byStudent = new Map();
  incidentSnapshot.docs
    .map((entry) => ({ id: entry.id, ...entry.data() }))
    .filter((incident) => incident.classId === classId && (!wanted || wanted.has(incident.studentId)))
    .sort((left, right) => left.occurredAtMs - right.occurredAtMs)
    .forEach((incident) => {
      if (!byStudent.has(incident.studentId)) byStudent.set(incident.studentId, []);
      byStudent.get(incident.studentId).push(incident);
    });
  const students = await studentRecords(db, [...byStudent.keys()]);
  const signature = text((await db.collection("disciplineSettings").doc(teacher).get()).data()?.teacherName) || text(fallbackTeacherName);
  const classLabel = text(classData.name || classData.period || classId).slice(0, 120);

  const results = [];
  for (const [studentId, incidents] of byStudent) {
    const student = students.get(studentId) || null;
    if (!student || student.classId !== classId) {
      // Answered only to a teacher who asked for this student by id.
      if (wanted) results.push({ studentId, status: "notOnRoster" });
      continue;
    }
    const sisStudentId = messages.districtIdOf(studentId, student);
    const gate = messages.messagingGate(settings, sisStudentId);
    if (!gate.allowed) {
      results.push({ studentId, status: settings.mode === "test" && sisStudentId ? "testModeSkipped" : "noDistrictId", reason: gate.reason });
      continue;
    }
    const messageKey = messages.familyMessageKey({ classId, dateKey, studentId });
    // eslint-disable-next-line no-await-in-loop
    const result = await db.runTransaction(async (transaction) => {
      const existing = (await transaction.get(db.collection(MESSAGES).where("messageKey", "==", messageKey))).docs
        .map((entry) => ({ id: entry.id, ...entry.data() }));
      const plan = messages.planFamilyMessageQueue({ incidents, messages: existing, nowMs });
      if (plan.action === "none") return { studentId, status: plan.why };
      const covered = incidents.filter((incident) => plan.incidentIds.includes(incident.id));
      const draft = messages.familyMessageDraft({ student: { id: studentId, ...student }, incidents: covered, dateKey, teacherName: signature, classLabel });
      const messageId = plan.action === "update" ? plan.messageId : messageIdFor(messageKey, plan.sequence);
      const previous = existing.find((entry) => entry.id === messageId) || {};
      const record = {
        schemaVersion: 1,
        messageKey,
        sequence: plan.sequence,
        teacherOfRecord: teacher,
        classId,
        classLabel,
        classPeriod: text(classData.period).slice(0, 40),
        studentId,
        studentName: messages.studentNameForMatch(studentId, student),
        sisStudentId,
        dateKey,
        incidentIds: plan.incidentIds,
        subject: draft.subject,
        body: draft.body,
        contactCategory: draft.contactCategory,
        mode: gate.mode,
        state: "queued",
        reason: null,
        attempt: null,
        unknownFromLease: false,
        queuedAtMs: nowMs,
        queuedByEmail: teacher,
        history: [...(previous.history || []), { state: "queued", atMs: nowMs, by: teacher }].slice(-messages.FAMILY_MESSAGE_LIMITS.historyMax),
      };
      const ref = db.collection(MESSAGES).doc(messageId);
      if (plan.action === "update") transaction.set(ref, stamp(ref, record, { stored: previous }), { merge: true });
      else transaction.create(ref, stamp(ref, record));
      return { studentId, status: plan.action === "update" && previous.state === "queued" ? "updated" : "queued", messageId, sequence: plan.sequence };
    });
    results.push(result);
  }
  return { mode: settings.mode, results };
}

/**
 * "Message a family" (lib/familyOutreach.js): queue messages the teacher
 * framed and pressed Send on, one per student, for one class. The words are
 * the teacher's (checked by the caller: length, and that no other student is
 * named); everything after this is the queue's own path, so test mode, the
 * claim, "never handed out twice" and the Parent Contacts record on `sent`
 * are the Discipline Tracker's, unchanged.
 *
 * `items`: [{ studentId, draftId, purpose, contactCategory, subject, body }].
 * One compose (`draftId`) is one message however often Send is pressed, and
 * a student with a message still on its way is not queued a second one.
 */
async function queueOutreachFamilyMessages({ db, teacherEmail, classId, classData = {}, items = [], logBody = true, nowMs }) {
  const stamp = await districtStampFor();
  const { messages, tracker } = await loadShared();
  const teacher = lower(teacherEmail);
  const settings = await readMessagingSettings(db);
  if (settings.mode === "off") throw new messages.FamilyMessageError("Sending to families through SchoolStatus is not turned on yet.");
  const today = tracker.disciplineDateKey(nowMs);
  const students = await studentRecords(db, items.map((item) => text(item.studentId)));
  const classLabel = text(classData.name || classData.period || classId).slice(0, 120);
  /*
   * ONE AT A TIME PER TEACHER. "Who has a message on its way" is asked inside
   * the transaction that creates the message, and every such transaction
   * reads and writes one document of the teacher's (`guard`). Two Sends at
   * the same moment (two tabs, two drafts) therefore cannot both go through:
   * Firestore runs the second again, and it then sees the first one's
   * message. Without this a family could be queued two texts.
   */
  const guard = db.collection(OUTREACH_GUARDS).doc(teacher);
  const window = () => lookbackQuery(db, messages, teacher, today);

  const results = [];
  for (const item of items) {
    const studentId = text(item.studentId);
    const student = students.get(studentId) || null;
    if (!student || student.classId !== classId) {
      results.push({ studentId, status: "notOnRoster" });
      continue;
    }
    const sisStudentId = messages.districtIdOf(studentId, student);
    const gate = messages.messagingGate(settings, sisStudentId);
    if (!gate.allowed) {
      results.push({ studentId, status: settings.mode === "test" && sisStudentId ? "testModeSkipped" : "noDistrictId", reason: gate.reason });
      continue;
    }
    // ONE LINE ONLY. SchoolStatus has only ever been sent one-line texts,
    // and the extension types the body into its box: a line break there
    // could be counted differently, or act as Enter. The caller refuses one
    // already (familyOutreach.mjs validateOutreachMessage); nothing with one
    // is ever stored in the queue.
    if (LINE_BREAK.test(String(item.body))) {
      results.push({ studentId, status: "refused", reason: "A text is one line. Take the line breaks out." });
      continue;
    }
    const messageKey = `outreach|${classId}|${studentId}|${text(item.draftId)}`;
    const messageId = messageIdFor(messageKey, 1);
    const record = {
      schemaVersion: 1,
      kind: messages.FAMILY_MESSAGE_KINDS.OUTREACH,
      purpose: text(item.purpose).slice(0, 40),
      messageKey,
      sequence: 1,
      teacherOfRecord: teacher,
      classId,
      classLabel,
      classPeriod: text(classData.period).slice(0, 40),
      studentId,
      studentName: messages.studentNameForMatch(studentId, student),
      sisStudentId,
      dateKey: today,
      incidentIds: [],
      subject: text(item.subject).slice(0, 200),
      body: String(item.body),
      contactCategory: text(item.contactCategory),
      logBody: logBody !== false,
      mode: gate.mode,
      state: "queued",
      reason: null,
      attempt: null,
      unknownFromLease: false,
      queuedAtMs: nowMs,
      queuedByEmail: teacher,
      history: [{ state: "queued", atMs: nowMs, by: teacher }],
    };
    // eslint-disable-next-line no-await-in-loop
    const outcome = await db.runTransaction(async (transaction) => {
      const ref = db.collection(MESSAGES).doc(messageId);
      await transaction.get(guard);
      if ((await transaction.get(ref)).exists) return { status: "alreadyQueued" };
      const recent = (await transaction.get(window())).docs.map((entry) => ({ id: entry.id, ...entry.data() }));
      const blocking = messages.outreachOnItsWay(recent, { studentId, exceptId: messageId, nowMs });
      if (blocking) return { status: "inFlight", reason: messages.outreachOnItsWayReason(blocking), blockedBy: blocking.id };
      transaction.create(ref, stamp(ref, record));
      transaction.set(guard, stamp(guard, { queueGuardAtMs: nowMs, queueGuardMessageId: messageId }), { merge: true });
      return { status: "queued" };
    });
    results.push(outcome.status === "inFlight"
      ? { studentId, ...outcome }
      : { studentId, status: outcome.status, messageId });
  }
  return { mode: settings.mode, results };
}

/**
 * What changed for a queued message's student and class since it was queued.
 * Read outside the claim's transaction: a transaction would lock the
 * student's grades document, which their own work writes all day, and only
 * the fields named here are read.
 */
async function claimChecks(db, message) {
  const [[classSnap], [studentSnap]] = await Promise.all([
    db.getAll(db.collection("classes").doc(message.classId), { fieldMask: ["teacherOfRecord"] }),
    db.getAll(db.collection("grades").doc(message.studentId), { fieldMask: STUDENT_FIELDS }),
  ]);
  const incidentRefs = (message.incidentIds || []).map((id) => db.collection("disciplineIncidents").doc(id));
  const incidents = incidentRefs.length ? await db.getAll(...incidentRefs) : [];
  const { messages, tracker } = await loadShared();
  const student = studentSnap.exists ? studentSnap.data() || {} : {};
  return {
    teacherOfRecord: lower(classSnap.data()?.teacherOfRecord),
    onRoster: studentSnap.exists && student.classId === message.classId,
    sisStudentId: messages.districtIdOf(message.studentId, student),
    studentName: messages.studentNameForMatch(message.studentId, student),
    voidedIncidentIds: incidents.filter((entry) => !entry.exists || tracker.isVoidedIncident(entry.data())).map((entry) => entry.id),
  };
}

/** The extension asks for the next message to send. One at a time, oldest first. */
async function claimNextFamilyMessage({ db, teacherEmail, runnerId, nowMs, newAttemptId = () => crypto.randomUUID() }) {
  const { messages, tracker } = await loadShared();
  const teacher = lower(teacherEmail);
  const settings = await readMessagingSettings(db);
  if (settings.mode === "off") return { mode: "off", message: null, held: 0 };
  const today = tracker.disciplineDateKey(nowMs);
  const candidates = (await lookbackQuery(db, messages, teacher, today).get()).docs
    .map((entry) => ({ id: entry.id, ...entry.data() }))
    .filter((message) => messages.effectiveFamilyMessage(message, nowMs).state === "queued")
    .sort((left, right) => left.queuedAtMs - right.queuedAtMs);
  let held = 0;
  for (const candidate of candidates) {
    // eslint-disable-next-line no-await-in-loop
    const checks = await claimChecks(db, candidate);
    // eslint-disable-next-line no-await-in-loop
    const outcome = await db.runTransaction(async (transaction) => {
      const ref = db.collection(MESSAGES).doc(candidate.id);
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists) return null;
      const stored = { id: snapshot.id, ...snapshot.data() };
      // The message itself is re-read in the transaction: only one claim wins.
      // The checks stand for its student and class, as read just now.
      const current = { settings, callerEmail: teacher, ...(stored.incidentIds?.join() === candidate.incidentIds?.join() ? checks : await claimChecks(db, stored)) };
      const decision = messages.claimFamilyMessage(stored, { runnerId, attemptId: newAttemptId(), nowMs, current });
      if (decision.update) transaction.update(ref, decision.update);
      return decision;
    });
    if (outcome?.held) held += 1;
    if (outcome?.handout) return { mode: settings.mode, message: outcome.handout, held };
  }
  return { mode: settings.mode, message: null, held };
}

/**
 * Load one message for the teacher who holds it, inside a transaction.
 * `stillTaught`: refuse it once the student has another teacher. Not asked when
 * a send is reported or given back, so a message that did go out is recorded.
 * That check is read outside the transaction, as claimChecks is and why.
 */
async function ownMessage(db, transaction, teacher, messageId, { stillTaught = false } = {}) {
  const { messages } = await loadShared();
  const id = text(messageId);
  if (!/^[0-9a-f]{32}_\d{1,3}$/.test(id)) throw new messages.FamilyMessageError("That message was not found.", "not-found");
  const ref = db.collection(MESSAGES).doc(id);
  const snapshot = await transaction.get(ref);
  if (!snapshot.exists) throw new messages.FamilyMessageError("That message was not found.", "not-found");
  const stored = { id, ...snapshot.data() };
  if (lower(stored.teacherOfRecord) !== teacher) throw new messages.FamilyMessageError("Only the teacher who queued a message can send or change it.", "permission-denied");
  const studentId = text(stored.studentId);
  if (stillTaught && !(await studentsTaughtNow(db, teacher, [studentId])).has(studentId)) {
    throw new messages.FamilyMessageError("This student has a different teacher now. Do not send this message.", "permission-denied");
  }
  return { ref, stored };
}

async function startFamilyMessage({ db, teacherEmail, messageId, attemptId, nowMs }) {
  const { messages } = await loadShared();
  const teacher = lower(teacherEmail);
  return db.runTransaction(async (transaction) => {
    const { ref, stored } = await ownMessage(db, transaction, teacher, messageId, { stillTaught: true });
    const settingsSnap = await txGetSharedSetting(db, transaction, "familyMessaging");
    // The switch is read again: it may have been turned off since the claim.
    const gate = messages.messagingGate(settingsSnap.exists ? settingsSnap.data() : {}, stored.sisStudentId);
    if (!gate.allowed) throw new messages.FamilyMessageError(`Do not send: ${gate.reason}`);
    const update = messages.startFamilyMessageSend(stored, { attemptId, nowMs });
    transaction.update(ref, update);
    return { messageId: stored.id, state: "sending", leaseUntilMs: update.attempt.leaseUntilMs, mode: gate.mode };
  });
}

/** Write the Parent Contacts record and the message's state together. */
async function writeSent(db, transaction, { ref, stored, update, logContact, nowMs, serverTimestamp, messages, stamp }) {
  const contactId = contactIdFor(stored.id);
  // The student may have changed class since this was queued: the contact is
  // read by their teacher now, and still says who sent it. Read before any write.
  const studentId = text(stored.studentId);
  const teachers = await currentTeacherListsInTransaction(db, transaction, [studentId]);
  const contact = {
    ...messages.parentContactForFamilyMessage({ ...stored, ...update }, { ...logContact, nowMs }),
    authorizedTeacherEmails: teachers.get(studentId) || [],
  };
  transaction.set(db.collection("parentContactLogs").doc(contactId), stamp(db.collection("parentContactLogs").doc(contactId), { ...contact, createdAtServer: serverTimestamp() }));
  transaction.update(ref, { ...update, parentContactId: contactId });
  return contactId;
}

async function reportFamilyMessage({ db, teacherEmail, messageId, attemptId, outcome, reason = "", confirmation = {}, nowMs, serverTimestamp }) {
  const stamp = await districtStampFor();
  const { messages } = await loadShared();
  const teacher = lower(teacherEmail);
  return db.runTransaction(async (transaction) => {
    const { ref, stored } = await ownMessage(db, transaction, teacher, messageId);
    const { update, logContact } = messages.reportFamilyMessage(stored, { attemptId, outcome, reason, confirmation, nowMs });
    if (logContact) {
      const parentContactId = await writeSent(db, transaction, { ref, stored, update, logContact, nowMs, serverTimestamp, messages, stamp });
      return { messageId: stored.id, state: update.state, parentContactId };
    }
    transaction.update(ref, update);
    return { messageId: stored.id, state: update.state };
  });
}

async function releaseFamilyMessage({ db, teacherEmail, messageId, attemptId, reason = "", nowMs }) {
  const { messages } = await loadShared();
  const teacher = lower(teacherEmail);
  return db.runTransaction(async (transaction) => {
    const { ref, stored } = await ownMessage(db, transaction, teacher, messageId);
    const update = messages.releaseFamilyMessage(stored, { attemptId, reason, nowMs });
    if (update) transaction.update(ref, update);
    return { messageId: stored.id, released: Boolean(update) };
  });
}

/** The teacher's own decisions, on the Discipline Tracker or in "Message a family": cancel, requeue, markSent. */
async function resolveFamilyMessage({ db, teacherEmail, messageId, action, nowMs, serverTimestamp }) {
  const stamp = await districtStampFor();
  const { messages, tracker } = await loadShared();
  const teacher = lower(teacherEmail);
  const settings = action === "requeue" ? await readMessagingSettings(db) : null;
  const today = tracker.disciplineDateKey(nowMs);
  return db.runTransaction(async (transaction) => {
    /*
     * "SEND AGAIN" FOR A "MESSAGE A FAMILY" TEXT IS A NEW TEXT TO THE FAMILY,
     * so it passes the check a new one passes, in the same way: the
     * teacher's guard document is read and written, and "who has a text on
     * its way" is asked in this transaction. Without it, a text that failed
     * could be queued again beside a newer one to the same family.
     */
    const guard = db.collection(OUTREACH_GUARDS).doc(teacher);
    if (action === "requeue") await transaction.get(guard);
    const { ref, stored } = await ownMessage(db, transaction, teacher, messageId, { stillTaught: true });
    const outreachRequeue = action === "requeue" && messages.familyMessageKind(stored) === messages.FAMILY_MESSAGE_KINDS.OUTREACH;
    const others = outreachRequeue
      ? (await transaction.get(lookbackQuery(db, messages, teacher, today))).docs.map((entry) => ({ id: entry.id, ...entry.data() }))
      : [];
    if (action === "requeue") {
      const gate = messages.messagingGate(settings, stored.sisStudentId);
      if (!gate.allowed) throw new messages.FamilyMessageError(gate.reason);
      if (stored.dateKey < shiftDateKey(today, -messages.FAMILY_MESSAGE_LIMITS.queueWindowDays)) {
        throw new messages.FamilyMessageError(`Messages can be sent for the last ${messages.FAMILY_MESSAGE_LIMITS.queueWindowDays} days only.`);
      }
    }
    const { update, logContact } = messages.teacherFamilyMessageAction(stored, { action, nowMs, by: teacher, others });
    if (outreachRequeue) transaction.set(guard, stamp(guard, { queueGuardAtMs: nowMs, queueGuardMessageId: stored.id }), { merge: true });
    if (logContact) {
      const parentContactId = await writeSent(db, transaction, { ref, stored, update, logContact, nowMs, serverTimestamp, messages, stamp });
      return { ...messages.familyMessageView({ ...stored, ...update }, nowMs), parentContactId };
    }
    transaction.update(ref, update);
    return messages.familyMessageView({ ...stored, ...update }, nowMs);
  });
}

/**
 * The teacher's messages for a date range, as the screen shows them. `kind`:
 * the Discipline Tracker's own by default, so a message framed in "Message a
 * family" never shows up there as that day's discipline message; "outreach"
 * for those; "all" for the extension's counts. A student who has another
 * teacher now is left out.
 */
async function listFamilyMessages({ db, teacherEmail, fromDateKey, toDateKey, classId = "", nowMs, kind = "discipline" }) {
  const { messages } = await loadShared();
  const snapshot = await db.collection(MESSAGES)
    .where("teacherOfRecord", "==", lower(teacherEmail))
    .where("dateKey", ">=", fromDateKey)
    .where("dateKey", "<=", toDateKey)
    .limit(2000)
    .get();
  const list = snapshot.docs
    .map((entry) => messages.familyMessageView({ id: entry.id, ...entry.data() }, nowMs))
    .filter((message) => (kind === "all" || message.kind === kind) && (!classId || message.classId === classId));
  const taught = await studentsTaughtNow(db, teacherEmail, list.map((message) => message.studentId));
  return list.filter((message) => taught.has(message.studentId));
}

/*
 * THE TEST DISTRICT IDS A CALLER IS SHOWN.
 *
 * In test mode a teacher is shown only the test district IDs of students on
 * their own rosters: the students whose grade record names them as the
 * assigned teacher, and the students of the classes they are teacher of
 * record for. The root administrator, who sets the list, sees all of it.
 */
async function visibleTestDistrictIds({ db, teacherEmail, isRootAdmin = false, testDistrictIds = [] }) {
  const ids = Array.isArray(testDistrictIds) ? testDistrictIds : [];
  if (isRootAdmin || !ids.length) return ids;
  const teacher = lower(teacherEmail);
  if (!teacher) return [];
  const { messages } = await loadShared();
  const [assigned, owned] = await Promise.all([
    db.collection("grades").where("assignedTeacherEmail", "==", teacher).select("sisStudentId", "classId").get(),
    db.collection("classes").where("teacherOfRecord", "==", teacher).select().get(),
  ]);
  const classIds = owned.docs.map((entry) => entry.id);
  const classMembers = [];
  for (let index = 0; index < classIds.length; index += 30) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection("grades").where("classId", "in", classIds.slice(index, index + 30)).select("sisStudentId").get();
    classMembers.push(...snapshot.docs);
  }
  // The assigned teacher answers only for a student who has no class.
  const onRoster = new Set([...assigned.docs.filter((entry) => !text(entry.data()?.classId)), ...classMembers]
    .map((entry) => messages.districtIdOf(entry.id, entry.data() || {}))
    .filter(Boolean));
  return ids.filter((id) => onRoster.has(id));
}

/** The messaging settings as one caller is shown them. */
async function messagingSettingsForCaller({ db, teacherEmail, isRootAdmin = false }) {
  const settings = await readMessagingSettings(db);
  if (settings.mode !== "test") return { ...settings, testDistrictIds: [] };
  return { ...settings, testDistrictIds: await visibleTestDistrictIds({ db, teacherEmail, isRootAdmin, testDistrictIds: settings.testDistrictIds }) };
}

/**
 * The teacher's own messages by id, as the screen shows them: what "Message a
 * family" looks at again while a text is on its way (one read per message,
 * never the whole list). An id that is not theirs is left out, and so is a
 * student who has another teacher now.
 */
async function familyMessagesById({ db, teacherEmail, messageIds = [], nowMs }) {
  const { messages } = await loadShared();
  const teacher = lower(teacherEmail);
  const ids = [...new Set((Array.isArray(messageIds) ? messageIds : []).map(text).filter((id) => /^[0-9a-f]{32}_\d{1,3}$/.test(id)))].slice(0, 60);
  if (!ids.length) return [];
  const snapshots = await db.getAll(...ids.map((id) => db.collection(MESSAGES).doc(id)));
  const own = snapshots.filter((entry) => entry.exists && lower(entry.data()?.teacherOfRecord) === teacher);
  const taught = await studentsTaughtNow(db, teacher, own.map((entry) => entry.data().studentId));
  return own
    .filter((entry) => taught.has(text(entry.data().studentId)))
    .map((entry) => messages.familyMessageView({ id: entry.id, ...entry.data() }, nowMs));
}

/** For the extension's panel: the switch and how much is waiting. */
async function familyMessageStatus({ db, teacherEmail, nowMs, isRootAdmin = false }) {
  const { tracker, messages } = await loadShared();
  const settings = await messagingSettingsForCaller({ db, teacherEmail, isRootAdmin });
  const today = tracker.disciplineDateKey(nowMs);
  // Every kind: the extension sends them all.
  const list = await listFamilyMessages({ db, teacherEmail, fromDateKey: shiftDateKey(today, -messages.FAMILY_MESSAGE_LOOKBACK_DAYS), toDateKey: today, nowMs, kind: "all" });
  // A queued message past its 3 days is not waiting: nothing will send it.
  const count = (state) => list.filter((message) => message.state === state && !message.expired).length;
  return {
    mode: settings.mode,
    testDistrictIds: settings.testDistrictIds,
    queued: count("queued"),
    inFlight: count("claimed") + count("sending"),
    needsTeacher: count("unknown"),
    // Of those, the "Message a family" texts: they are settled in Parent
    // Contact, not on the Discipline Tracker, and the extension says so.
    needsTeacherOutreach: list.filter((message) => message.state === "unknown" && message.kind === "outreach").length,
  };
}

module.exports = {
  claimNextFamilyMessage,
  familyMessageStatus,
  familyMessagesById,
  listFamilyMessages,
  messagingSettingsForCaller,
  queueFamilyMessages,
  queueOutreachFamilyMessages,
  readMessagingSettings,
  releaseFamilyMessage,
  reportFamilyMessage,
  resolveFamilyMessage,
  saveMessagingSettings,
  messagingSettingsRecord,
  startFamilyMessage,
  messageIdFor,
  contactIdFor,
};
