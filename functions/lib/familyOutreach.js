"use strict";

/**
 * "MESSAGE A FAMILY": WHAT THE CALLABLE READS AND WRITES
 * (docs/plans/2026-12-08-family-message-creator.md).
 *
 * exports.familyOutreach (gradingFunctions.js) checks that the caller is the
 * class's teacher of record, then hands this the class. The rules and the
 * wording are pure, in functions/shared/familyOutreach.mjs; what a district
 * decides is in functions/shared/familyOutreachDistrict.mjs.
 *
 *   open          the teacher's settings, the district's choices, the
 *                 SchoolStatus switch, and the teacher's recent messages
 *   saveSettings  the name the teacher signs with, tutoring times, where
 *                 email opens
 *   draft         one message per student, for both ways of sending, each
 *                 with that student's own plan. Writes nothing.
 *   sendTexts     the teacher pressed Send: the messages join the
 *                 SchoolStatus queue (lib/familyMessageOutbox.js). The
 *                 extension sends them; the queue writes Parent Contacts when
 *                 SchoolStatus confirms each one.
 *   logEmail      the teacher sent an email from their own mail and says so:
 *                 one Parent Contacts record.
 *
 * THE PLAN. `loadPlan(studentId)` is getStudentTeamsGrades, the teacher's
 * "View as student": exactly the answer the student's own card gets. Nothing
 * here, and nothing in the browser, works out a grade or a step.
 *
 * NOTHING HERE SENDS. A text leaves from the teacher's own SchoolStatus, an
 * email from the teacher's own mail, each after the teacher's own press.
 *
 * Collections (server-only):
 *   familyOutreachSettings/{teacherEmail}     the teacher's settings
 *   familyMessages/{…}                        a queued text (the queue's own)
 *   parentContactLogs/familyEmail_{hash}      the contact an email leaves
 *
 * READS for `draft`, N students asked for (at most the district's batch):
 *   1  the teacher's settings        N  the students' name fields (one getAll)
 *   N  × one student's own card load (lib/myTeamsGrades.js; the class's part
 *      is cached for a minute and shared by all N)
 */

const crypto = require("node:crypto");
const familyOutbox = require("./familyMessageOutbox");

let sharedModules = null;
const loadShared = async () => {
  if (!sharedModules) {
    const [outreach, district, identity, tracker] = await Promise.all([
      import("../shared/familyOutreach.mjs"),
      import("../shared/familyOutreachDistrict.mjs"),
      import("../shared/studentIdentity.mjs"),
      import("../shared/disciplineTracker.mjs"),
    ]);
    sharedModules = { outreach, district, identity, tracker };
  }
  return sharedModules;
};

const SETTINGS = "familyOutreachSettings";
const DAY_MS = 86400000;
const text = (value) => String(value ?? "").trim();
const lower = (value) => text(value).toLowerCase();
const validStudentId = (id) => Boolean(id) && id.length <= 180 && !id.includes("/") && id !== "." && id !== ".." && !/^__.*__$/.test(id);

/** The district's profile. One today; a district's own choices would be read here. */
async function districtProfile() {
  const { district } = await loadShared();
  return district.districtOutreachProfile({});
}

async function readSettings(db, teacherEmail, fallbackName = "") {
  const { outreach } = await loadShared();
  const snapshot = await db.collection(SETTINGS).doc(lower(teacherEmail)).get();
  return outreach.normalizeOutreachSettings(snapshot.exists ? snapshot.data() : {}, { fallbackName });
}

async function saveOutreachSettings({ db, teacherEmail, input, nowMs }) {
  const { outreach } = await loadShared();
  const settings = outreach.validateOutreachSettingsInput(input);
  await db.collection(SETTINGS).doc(lower(teacherEmail)).set({ ...settings, updatedAtMs: nowMs }, { merge: true });
  return settings;
}

/** The teacher's "Message a family" texts of the last days, newest first, as the screen shows them. */
async function recentOutreachMessages({ db, teacherEmail, nowMs, days = 7 }) {
  const { tracker } = await loadShared();
  const today = tracker.disciplineDateKey(nowMs);
  const from = new Date(Date.parse(`${today}T00:00:00Z`) - days * DAY_MS).toISOString().slice(0, 10);
  const list = await familyOutbox.listFamilyMessages({ db, teacherEmail, fromDateKey: from, toDateKey: today, nowMs, kind: "outreach" });
  return list.sort((left, right) => (right.queuedAtMs || 0) - (left.queuedAtMs || 0)).slice(0, 200);
}

async function openOutreach({ db, teacherEmail, fallbackName = "", nowMs }) {
  const { district } = await loadShared();
  const [settings, profile, messaging, messages] = await Promise.all([
    readSettings(db, teacherEmail, fallbackName),
    districtProfile(),
    familyOutbox.readMessagingSettings(db),
    recentOutreachMessages({ db, teacherEmail, nowMs }),
  ]);
  return {
    settings,
    district: district.districtOutreachForScreen(profile),
    // The SchoolStatus switch: off, test or live. (Never the test list.)
    textMode: messaging.mode,
    messages,
  };
}

const studentIdsOf = (studentIds, max) => {
  const ids = [...new Set((Array.isArray(studentIds) ? studentIds : []).map(text).filter(validStudentId))];
  return { ids: ids.slice(0, max), tooMany: ids.length > max };
};

async function studentRecords(db, studentIds, fields) {
  if (!studentIds.length) return new Map();
  const snapshots = await db.getAll(...studentIds.map((id) => db.collection("grades").doc(id)), { fieldMask: fields });
  return new Map(snapshots.filter((entry) => entry.exists).map((entry) => [entry.id, { id: entry.id, ...entry.data() }]));
}

/**
 * One draft per student, for every way of sending the district offers.
 * `loadPlan(studentId)` answers what the student's own card is answered
 * (`{ classes: [one] }`, `{ classes: [], reason }` or `{ notInClass: true }`).
 */
async function draftOutreach({ db, teacherEmail, classId, classData = {}, studentIds = [], purpose, includePlan = null, fallbackName = "", loadPlan, now = Date.now() }) {
  const { outreach, district, identity } = await loadShared();
  const profile = await districtProfile();
  if (!outreach.outreachPurpose(purpose) || !profile.purposes.includes(text(purpose))) {
    throw new outreach.FamilyOutreachError("Choose what the message is for.", "invalid-argument");
  }
  const { ids, tooMany } = studentIdsOf(studentIds, profile.batchMax);
  if (!ids.length) throw new outreach.FamilyOutreachError("Choose at least one student.", "invalid-argument");
  if (tooMany) throw new outreach.FamilyOutreachError(`Choose at most ${profile.batchMax} students at a time.`, "invalid-argument");
  const [settings, students] = await Promise.all([
    readSettings(db, teacherEmail, fallbackName),
    studentRecords(db, ids, [...identity.STUDENT_IDENTITY_FIELDS, "classId", "profile"]),
  ]);
  const classLabel = text(classData.name || classData.period);
  const channels = district.districtOutreachForScreen(profile).channels.map((channel) => channel.id);

  const draftOne = async (studentId) => {
    const student = students.get(studentId) || null;
    // Not in this class: the same answer whether or not the student exists.
    if (!student || student.classId !== classId) return { studentId, status: "notInClass" };
    let answer = null;
    let reason = "";
    try {
      const loaded = await loadPlan(studentId);
      if (loaded?.notInClass) return { studentId, status: "notInClass" };
      answer = Array.isArray(loaded?.classes) ? loaded.classes[0] || null : null;
      reason = text(loaded?.reason);
    } catch (error) {
      // A message can still be written without the plan; the screen says why.
      reason = "The plan could not be loaded just now. Try again, or write without it.";
    }
    const plan = outreach.familyPlanOf(answer, { reason });
    const drafts = Object.fromEntries(channels.map((channel) => {
      const draft = outreach.draftFamilyMessage({ purpose, channel, student, classLabel, settings, plan, includePlan, profile, now });
      return [channel, { subject: draft.subject, body: draft.body }];
    }));
    return {
      studentId,
      status: "drafted",
      studentName: identity.studentNameForStorage(student) || null,
      firstName: outreach.familyFirstName(student),
      contactCategory: outreach.outreachContactCategory(purpose, plan, profile),
      // For the teacher's screen beside the draft. Read off the student's card.
      plan: { available: plan.available, reason: plan.reason, average: plan.average, asOf: plan.asOf, missing: plan.missing, steps: plan.steps.map((step) => ({ label: step.label, closes: step.closes })) },
      drafts,
    };
  };

  // A few students at a time: each is one student's own card load.
  const results = [];
  for (let index = 0; index < ids.length; index += 5) {
    // eslint-disable-next-line no-await-in-loop
    results.push(...await Promise.all(ids.slice(index, index + 5).map(draftOne)));
  }
  return { purpose: text(purpose), classId, settings, drafts: results };
}

async function classRoster(db, classId) {
  const { identity } = await loadShared();
  const snapshot = await db.collection("grades").where("classId", "==", classId).select(...identity.STUDENT_IDENTITY_FIELDS).get();
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
}

/**
 * The teacher pressed Send on a batch of texts. Each is checked (its length,
 * and that it names no other student of the class), then handed to the
 * SchoolStatus queue. A message that fails its check is not queued and says
 * why; the others still are.
 */
async function sendOutreachTexts({ db, teacherEmail, classId, classData = {}, messages = [], nowMs }) {
  const { outreach, district } = await loadShared();
  const profile = await districtProfile();
  const channel = district.OUTREACH_CHANNELS.TEXT;
  if (!profile.channels[channel].enabled) throw new outreach.FamilyOutreachError("Texts are not available.", "failed-precondition");
  const list = (Array.isArray(messages) ? messages : []).filter((entry) => entry && typeof entry === "object");
  if (!list.length) throw new outreach.FamilyOutreachError("There is nothing to send.", "invalid-argument");
  if (list.length > profile.batchMax) throw new outreach.FamilyOutreachError(`Send at most ${profile.batchMax} messages at a time.`, "invalid-argument");
  const roster = await classRoster(db, classId);
  const refused = [];
  const items = [];
  const seen = new Set();
  list.forEach((entry) => {
    const studentId = text(entry.studentId);
    const draftId = text(entry.draftId);
    if (!validStudentId(studentId) || seen.has(studentId)) return;
    seen.add(studentId);
    try {
      if (!outreach.OUTREACH_DRAFT_ID.test(draftId)) throw new outreach.FamilyOutreachError("This draft has no id. Draft it again.", "invalid-argument");
      const purpose = outreach.outreachPurpose(entry.purpose);
      if (!purpose) throw new outreach.FamilyOutreachError("Choose what the message is for.", "invalid-argument");
      const checked = outreach.validateOutreachMessage({ channel, subject: entry.subject, body: entry.body, studentId, roster, profile });
      items.push({ studentId, draftId, purpose: purpose.id, contactCategory: outreach.allowedContactCategory(purpose.id, entry.contactCategory), subject: checked.subject || purpose.label, body: checked.body });
    } catch (error) {
      if (error?.name !== "FamilyOutreachError") throw error;
      refused.push({ studentId, status: "refused", reason: error.message });
    }
  });
  const queued = items.length
    ? await familyOutbox.queueOutreachFamilyMessages({ db, teacherEmail, classId, classData, items, logBody: profile.logging.keepBody, nowMs })
    : { mode: (await familyOutbox.readMessagingSettings(db)).mode, results: [] };
  return { mode: queued.mode, results: [...queued.results, ...refused] };
}

const emailContactId = (key) => `familyEmail_${crypto.createHash("sha256").update(key).digest("hex").slice(0, 32)}`;

/**
 * The teacher sent an email from their own mail and pressed "I sent it".
 * One Parent Contacts record; pressing it twice for the same draft writes one.
 */
async function logOutreachEmail({ db, teacherEmail, classId, classData = {}, studentId, draftId, purpose, contactCategory, subject, body, nowMs, serverTimestamp }) {
  const { outreach, district, identity } = await loadShared();
  const profile = await districtProfile();
  const channel = district.OUTREACH_CHANNELS.EMAIL;
  const id = text(studentId);
  if (!validStudentId(id)) throw new outreach.FamilyOutreachError("Choose a student.", "invalid-argument");
  if (!outreach.OUTREACH_DRAFT_ID.test(text(draftId))) throw new outreach.FamilyOutreachError("This draft has no id. Draft it again.", "invalid-argument");
  if (!outreach.outreachPurpose(purpose)) throw new outreach.FamilyOutreachError("Choose what the message is for.", "invalid-argument");
  const roster = await classRoster(db, classId);
  const student = roster.find((record) => record.id === id);
  if (!student) throw new outreach.FamilyOutreachError("That student is not in this class.", "permission-denied");
  const checked = outreach.validateOutreachMessage({ channel, subject, body, studentId: id, roster, profile });
  const contactId = emailContactId(outreach.outreachMessageKey({ classId, studentId: id, draftId }));
  const contact = outreach.parentContactForOutreachEmail({
    teacherEmail, classId, classPeriod: text(classData.period).slice(0, 40), studentId: id, studentName: identity.studentNameForStorage(student) || "",
    purpose, category: contactCategory, subject: checked.subject, body: checked.body, sentAtMs: nowMs, profile,
  });
  const created = await db.runTransaction(async (transaction) => {
    const ref = db.collection("parentContactLogs").doc(contactId);
    if ((await transaction.get(ref)).exists) return false;
    transaction.create(ref, { ...contact, createdAtServer: serverTimestamp() });
    return true;
  });
  return { studentId: id, parentContactId: contactId, logged: created, alreadyLogged: !created };
}

module.exports = { draftOutreach, logOutreachEmail, openOutreach, recentOutreachMessages, saveOutreachSettings, sendOutreachTexts };
