"use strict";

/*
 * RECORDS ABOUT A STUDENT THAT A DISTRICT MAY BE REQUIRED TO KEEP (the owner's
 * deletion rule, 2026-12-12, group 3 of docs/plans/2026-12-11-student-deletion-trace.md).
 *
 * A permanent deletion KEEPS these by default: contact with the family, messages
 * to the family, conduct records and account merges are records a district may have
 * to hold. The administrators' audit entries are kept too, always WITHOUT the student
 * (the lead's ruling, 2026-12-23: the deletion's own entry, with its receipt, is the
 * record that a student was removed). The others are deleted
 *   - when the district asks, for one student: permanentlyDeleteStudent with
 *     `deleteKeptRecords: true` and its own typed confirmation; or
 *   - when the district's contract ends: the district purge takes every district
 *     collection, these included (scripts/purge-district-data.mjs).
 * A deletion that keeps them says so, with a count per collection, in its result
 * and its audit entry, so its receipt never reads as "everything".
 *
 * The audit entries are not deleted when asked either: each event stays, so the log
 * of what administrators did is whole. An entry about the student alone then has its
 * details replaced by the receipt; by default only what names the student is taken out.
 * An entry about two accounts combined is about both: it is never emptied, and loses
 * only the one that is deleted (the lead's ruling, 2026-12-23). So does the record of the
 * merge itself, while the other account is here (mergeWithout).
 *
 * An entry about MANY students (a migration's report of who had no class, the link
 * of an outside id) names them inside a list. It is found by reading the log once
 * for all the students being deleted (auditMentions), and rewritten: this student's
 * row in the list, or their id where it stands alone, becomes the receipt; everybody
 * else's stays. This is so whether or not the kept records are deleted too.
 */

const { STUDENT_DIRECT_COLLECTIONS } = require("./admin");
const { readOnce } = require("./dryRunWrites");
const { severalAtOnce } = require("./severalAtOnce");
const { eachDocument, rewriteForEach, AT_ONCE } = require("./studentOwnWorkErasure");

const KEPT = Object.freeze({
  parentContactLogs: "parentContactLogs",
  familyMessages: "familyMessages",
  disciplineIncidents: "disciplineIncidents",
  studentAccountMerges: "studentAccountMerges",
  adminAuditLog: "adminAuditLog",
});

/** The confirmation a district's request to delete the kept records too is typed with. */
const keptRecordsConfirmation = (studentId) => `DELETE THE KEPT RECORDS OF ${String(studentId || "").trim()}`;

/** Each kept record of the student, as query snapshots by collection (audit entries by every way they name the student). */
async function findKeptRecords(db, studentId, others = []) {
  const id = String(studentId);
  const byStudentId = (name) => db.collection(name).where("studentId", "==", id).get();
  const [contacts, messages, incidents, mergesKept, mergesRetired, auditByTarget, auditByAssignment, auditByMerge] = await Promise.all([
    byStudentId(KEPT.parentContactLogs),
    byStudentId(KEPT.familyMessages),
    byStudentId(KEPT.disciplineIncidents),
    db.collection(KEPT.studentAccountMerges).where("keepStudentId", "==", id).get(),
    db.collection(KEPT.studentAccountMerges).where("retireStudentId", "==", id).get(),
    db.collection(KEPT.adminAuditLog).where("target", "==", id).get(),
    // Entries whose target is `<studentId>__<assignmentId>` (grade overrides).
    db.collection(KEPT.adminAuditLog).where("target", ">=", `${id}__`).where("target", "<", `${id}__`).get(),
    db.collection(KEPT.adminAuditLog).where("details.retireStudentId", "==", id).get(),
  ]);
  // `<studentId>__...` may be another student's whole id, or theirs joined to something else; a class may have the same id.
  const theirs = { docs: [...auditByTarget.docs, ...auditByAssignment.docs].filter((entry) => foundByTarget(entry.data(), id, others)) };
  const unique = (...snapshots) => [...new Map(snapshots.flatMap((snapshot) => snapshot.docs).map((document) => [document.ref.path, document])).values()];
  return {
    [KEPT.parentContactLogs]: contacts.docs,
    [KEPT.familyMessages]: messages.docs,
    [KEPT.disciplineIncidents]: incidents.docs,
    [KEPT.studentAccountMerges]: unique(mergesKept, mergesRetired),
    [KEPT.adminAuditLog]: unique(theirs, auditByMerge),
  };
}

/**
 * Entries whose target is a class, a school, a teacher, a setting or a bank, never a student: a class may have the very id
 * a student has. A test holds every action the code writes against this (tests/platform/studentAuditTargets.test.mjs).
 */
const TARGET_IS_NO_STUDENT = /^(class_|classes_|school|teacher_|assignment_|record_authorization_|student_assignment_overrides_|student_data_capture_|preproduction_|crash_reporting_|setup_codes_|path_|course_path_|asvab_path_|ccmr_path_|district_messaging_|test_questions_)/;
/** Whether an entry's target is this student: their id, or `<studentId>__...` (an assignment, a teacher). */
const targetIs = (data, id, others = []) => {
  const target = String(data.target ?? "");
  if (TARGET_IS_NO_STUDENT.test(String(data.action ?? ""))) return false;
  return target === id || (target.startsWith(`${id}__`) && !insideAnother(lowered(target), lowered(id), 0, others));
};
/** The entries findKeptRecords already finds for this student: their target, or the account they were combined from. */
const foundByTarget = (data, id, others = []) => targetIs(data, id, others) || data.details?.retireStudentId === id;
/** Whether an entry is about this student and nobody else, so that it is emptied when the kept records go too. */
const isEmptied = (data, id, others = []) => targetIs(data, id, others) && !data.details?.retireStudentId;

const isMap = (value) => Boolean(value) && typeof value === "object" && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const escaped = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** In lower case and exactly as long: "\u0130" alone would become two characters, and move every place after it. */
const lowered = (text) => {
  const lower = text.toLowerCase();
  return lower.length === text.length ? lower : Array.from(text, (one) => (one.toLowerCase().length === one.length ? one.toLowerCase() : one)).join("");
};
const isWordPart = (character) => character !== undefined && /[\p{L}\p{N}]/u.test(character);
/** Whether a word can start at `at`: after no letter or digit, or after an encoded character ("%7Czz-7731" is "|zz-7731"). */
const startsAt = (text, at) => !isWordPart(text[at - 1]) || /%[0-9a-f]{2}$/i.test(text.slice(Math.max(0, at - 3), at));
/** Whether text[at..] (lower case) is inside one of `others`: ids of students on the roster that hold `id` ("zz-7731" in "zz-7731__b"). */
const insideAnother = (text, id, at, others) => others.some((other) => {
  for (let into = other.indexOf(id); into !== -1; into = other.indexOf(id, into + 1)) {
    const start = at - into;
    if (start >= 0 && text.startsWith(other, start) && startsAt(text, start) && !isWordPart(text[start + other.length])) return true;
  }
  return false;
});
const isDigit = (character) => character !== undefined && /[0-9]/.test(character);

/**
 * Whether `text` (lower case) holds `trace` as a whole word: not part of a longer word or number, nor of a decimal, nor
 * of `others`. `notAnAddress`: nor the start of an address (in the administrators' log an address can begin with the
 * same word as an id). `numbers`: a Set of the traces that are district numbers, found with any zeros before them.
 */
function holdsWhole(text, trace, { notAnAddress = false, others = [], numbers = null } = {}) {
  for (let from = text.indexOf(trace); from !== -1; from = text.indexOf(trace, from + 1)) {
    let at = from;
    if (numbers?.has(trace)) while (text[at - 1] === "0") at -= 1;
    const end = from + trace.length;
    if (!startsAt(text, at) || isWordPart(text[end])) continue;
    if (notAnAddress && text[end] === "@") continue;
    if (others.length && insideAnother(text, trace, at, others)) continue;
    // 0.123456, 12:30:00.123456 and 123456.75 are one number each.
    if (isDigit(trace[0]) && text[at - 1] === "." && isDigit(text[at - 2])) continue;
    if (isDigit(trace.at(-1)) && text[end] === "." && isDigit(text[end + 1])) continue;
    return true;
  }
  return false;
}

/** The roster's ids (lower case) that hold any of `ids`, beside `ids` themselves: Map of id to those. The roster is read once. */
async function idsThatHold(db, ids) {
  const roster = (await readOnce("grades ids", () => db.collection("grades").select().get())).docs.map((student) => student.id.toLowerCase());
  return new Map(ids.map((id) => {
    const mine = String(id).toLowerCase();
    return [String(id), roster.filter((other) => other !== mine && other.includes(mine))];
  }));
}

/**
 * One id in a text, standing for itself. An id may hold dashes, dots and underscores, so "zz-7731" is not in "zz-7731-2"
 * nor in "x-zz-7731": those are other students. Our own joined keys put two underscores, a colon, a bar or a slash
 * beside an id; where that makes the whole id of a student on the roster ("zz-7731__b"), it is theirs. "zz-7731@..." is somebody's address. Capitals do not matter: a sign-in name is the id in capitals.
 */
const standing = (id, exactly = false) => new RegExp(`(?:(?<=__|%[0-9a-f]{2})|(?<![\\p{L}\\p{N}])(?<![\\p{L}\\p{N}._-][._-]))${escaped(id)}(?![\\p{L}\\p{N}@])(?:(?=__)|(?![._-]+[\\p{L}\\p{N}@]))`, exactly ? "gu" : "giu");
/** Shorter than this an id is also a period, a seat or a count, so it is taken only from where ids are kept. */
const SHORTEST_ALONE = 4;

/** A text with one student's id taken out, wherever it stands for itself: for an entry about that student alone. */
const textWithout = (text, { id, placeholder, others, sharesSignIn }) => (lowered(text).includes(lowered(id))
  ? text.replace(standing(id, sharesSignIn), (found, at) => (insideAnother(lowered(text), lowered(id), at, others) ? found : placeholder)) : text);

/** The fields that hold a student's id, or a list or map of them: `studentId`, `students`, `studentsWithNoTeacher`. Not `studentName` or `sisStudentId`. */
const holdsStudentIds = (field) => /student/i.test(field) && !/(sis|district|name|mail|number)/i.test(field);
/** Where a database's own message names a student's record: ".../documents/grades/<studentId>/...". */
const RECORDS_BY_STUDENT = ["grades", "studentAssignmentOverrides", ...STUDENT_DIRECT_COLLECTIONS].map(escaped).join("|");
const inARecordsPath = (id) => new RegExp(`(?<=/documents/(?:${RECORDS_BY_STUDENT})/)${escaped(id)}(?![\\p{L}\\p{N}@])(?:(?=__)|(?![._-]+[\\p{L}\\p{N}@]))`, "gu");

/**
 * A value without a student's id, where what holds it says that it is one: a field of student ids (`field`), a sign-in
 * name ("student:<id>", the id in capitals), or the path of a record kept by student.
 */
function idWithout(text, { id, placeholder, others, sharesSignIn }, field) {
  if (!sharesSignIn && lowered(text) === `student:${lowered(id)}`) return `${text.slice(0, "student:".length)}${placeholder}`;
  if (holdsStudentIds(field)) {
    if (text === id) return placeholder;
    if (text.startsWith(`${id}__`) && !insideAnother(lowered(text), lowered(id), 0, others)) return `${placeholder}${text.slice(id.length)}`;
  }
  return text.includes("/documents/") && text.includes(id)
    ? text.replace(inARecordsPath(id), (found, at) => (insideAnother(lowered(text), lowered(id), at, others) ? found : placeholder)) : text;
}

/**
 * A value without one student (`student`: { id, placeholder, others, everyText }): the very same value when they are not
 * in it. `field`: the field it is under (a list's entries: the list's).
 *
 * A TEXT CANNOT SAY WHETHER A WORD IN IT IS AN ID: "maria" is one, and "Maria" is another student's first name; "2026"
 * is one, and a school year. So an id is taken only from where ids are kept. `everyText` is for an entry about this
 * student alone: there it is also taken from what somebody wrote.
 */
function withoutTheStudent(value, student, field = "") {
  const { id, placeholder, everyText } = student;
  const without = (text, under) => {
    const next = idWithout(text, student, under);
    return everyText && id.length >= SHORTEST_ALONE ? textWithout(next, student) : next;
  };
  if (typeof value === "string") return without(value, field);
  if (Array.isArray(value)) {
    const next = value.map((entry) => {
      // Their own row in a list goes whole: it may hold their name, their class or their number too.
      if (isMap(entry) && [entry.studentId, holdsStudentIds(field) ? entry.id : null].some((name) => String(name ?? "") === id)) return { studentId: placeholder, deletedStudent: true };
      return withoutTheStudent(entry, student, field);
    });
    return next.some((entry, index) => entry !== value[index]) ? next : value;
  }
  if (!isMap(value)) return value;
  // { kind: "student", id }: a link between one of our records and another system's.
  const under = (key) => (key === "id" && value.kind === "student" ? "student" : key);
  const entries = Object.entries(value).map(([key, entry]) => [without(key, field), withoutTheStudent(entry, student, under(key)), key, entry]);
  return entries.some(([key, entry, wasKey, was]) => key !== wasKey || entry !== was) ? Object.fromEntries(entries.map(([key, entry]) => [key, entry])) : value;
}

/** An audit entry's fields to rewrite so that it no longer names this student; null when it does not name them. */
function entryWithout(data, { id, placeholder, others = [], personal = [], everyText = true, sharesSignIn = false }) {
  const theirs = targetIs(data, id, others);
  const theirsAlone = everyText && theirs && data.details?.retireStudentId !== id;
  const without = (field, value) => {
    if (field === "target") return theirs ? `${placeholder}${String(value).slice(id.length)}` : value;
    const next = withoutTheStudent(value, { id, placeholder, others, sharesSignIn, everyText: theirsAlone && field === "details" });
    return theirsAlone && field === "details" ? withoutTheirPerson(next, personal, placeholder) : next;
  };
  const patch = Object.fromEntries(Object.entries(data).filter(([field]) => !WHO_DID_WHAT.includes(field))
    .map(([field, value]) => [field, without(field, value)]).filter(([field, value]) => value !== data[field]));
  return Object.keys(patch).length ? patch : null;
}

/** The fields of an entry about one student that hold who they are: an earlier name too, which no roster row still says. */
const PERSONAL_FIELDS = Object.freeze(["firstName", "lastName", "displayName", "studentName", "googleName", "linkedEmail", "googleEmail", "sisStudentId", "previousSisStudentId", "previousKeepSisStudentId", "exportId"]);
/** What a roster row says of who the student is, longest first (a whole name before its first word). */
const personalValues = (row = {}) => [...new Set([
  [row.firstName, row.lastName].filter(Boolean).join(" "), ...PERSONAL_FIELDS.map((field) => row[field]),
].map((value) => String(value ?? "").trim()).filter((value) => value.length > 1))].sort((a, b) => b.length - a.length);

/**
 * The details of an entry about one student, without who they are; the very same value when they say nothing of it.
 * `field`: the field it is under. An id in a field of student ids is not looked at: theirs is out already
 * (withoutTheStudent), and one that is left is somebody else's, though it may be the same as this student's number.
 */
function withoutTheirPerson(value, personal, placeholder, field = "") {
  if (typeof value === "string") {
    if (holdsStudentIds(field)) return value;
    return personal.reduce((text, said) => (text.includes(said)
      ? text.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped(said)}(?![\\p{L}\\p{N}])`, "gu"), () => placeholder) : text), value);
  }
  if (Array.isArray(value)) {
    const next = value.map((entry) => withoutTheirPerson(entry, personal, placeholder, field));
    return next.some((entry, index) => entry !== value[index]) ? next : value;
  }
  if (!isMap(value)) return value;
  const next = Object.fromEntries(Object.entries(value).map(([key, entry]) => [
    key, PERSONAL_FIELDS.includes(key) && entry ? placeholder : withoutTheirPerson(entry, personal, placeholder, key),
  ]));
  return Object.keys(value).some((key) => next[key] !== value[key]) ? next : value;
}

/** An entry as text (lower case), made once: a dry run looks at the same entries for every student. */
const texts = new WeakMap();
const textOf = (document, data) => {
  if (!texts.has(document)) texts.set(document, JSON.stringify(data).toLowerCase());
  return texts.get(document);
};

/** Who did it, what, and when: never the student, though an administrator's address may hold the same word as an id. */
const WHO_DID_WHAT = Object.freeze(["actorUid", "actorEmail", "action", "createdAt"]);

/** The entry this deletion writes about itself: it names nobody, and is not one of the student's. */
const OWN_ENTRY = "student_permanently_deleted";

/**
 * Whether a record's path in an entry can be read both ways: "studentAssignmentOverrides/zz-7731__b__lesson" is the
 * record of zz-7731__b, who is on the roster, or could be one of zz-7731's. It is left as it is, and said.
 */
const pathReadsBothWays = (value, id, others = []) => {
  if (typeof value === "string") {
    return value.includes("/documents/") && [...value.matchAll(inARecordsPath(id))].some(({ index }) => value.startsWith("__", index + id.length)
      && insideAnother(lowered(value), lowered(id), index, others));
  }
  if (Array.isArray(value)) return value.some((entry) => pathReadsBothWays(entry, id, others));
  return isMap(value) && Object.values(value).some((entry) => pathReadsBothWays(entry, id, others));
};
/** Whether anything an entry says, but for who did what, holds the id as a whole word: an id too short to be searched for is not looked for. */
function idInText(data, id, others = []) {
  if (id.length < SHORTEST_ALONE || data.action === OWN_ENTRY) return false;
  const said = (value) => {
    if (typeof value === "string") return holdsWhole(value.toLowerCase(), id.toLowerCase(), { notAnAddress: true, others });
    if (Array.isArray(value)) return value.some(said);
    return isMap(value) && Object.entries(value).some(([key, entry]) => said(key) || said(entry));
  };
  return Object.entries(data).some(([field, value]) => !WHO_DID_WHAT.includes(field) && (said(value) || pathReadsBothWays(value, id, others)));
}
/** Whether an entry still holds the id where ids are kept, from which a deletion takes it. */
const idIsKeptIn = (data, id, others = []) => entryWithout(data, { id, placeholder: "deleted-student:", others, everyText: false }) !== null;

/**
 * EVERY AUDIT ENTRY THAT NAMES A STUDENT IS KEPT WITHOUT THEM (the lead's ruling of 2026-12-23): their id, where
 * ids are kept, becomes the deletion's receipt, and their own row in a list goes whole; every other student in the entry,
 * and everything else it says, stays. An entry about them alone (its target) also loses their name, address and
 * district number, and their id wherever it stands, from its details. An id somebody wrote in another entry's text is
 * left and counted (`auditTexts`), because a text cannot say that it is one; --verify lists those entries to be looked at.
 * The log is read once for every student (`students`: { studentId, receipt,
 * personal, others, deleted }; `personal`: personalValues of their roster row; `others`: idsThatHold their id); each student's
 * `auditMentions` is how many entries were theirs, an earlier, stopped run's included. When the district asks for the
 * kept records too (`deleteKept`), the entries about them alone are deleteKeptRecords's, which empties them.
 */
async function auditMentions({ db, students, deleteKept }) {
  for (const student of students) Object.assign(student, { auditMentions: 0, auditTexts: 0 });
  await eachDocument(db, KEPT.adminAuditLog, async (document) => {
    const patchFor = (data, { studentId, receipt, personal = [], others = [], who = null }) => (deleteKept && isEmptied(data, String(studentId), others)
      ? null : entryWithout(data, { id: String(studentId), placeholder: `deleted-student:${receipt}`, others, personal, sharesSignIn: Boolean(who?.sharesSignIn) }));
    const data = document.data() || {};
    const text = textOf(document, data);
    const named = [];
    for (const student of students) {
      // An entry without the id in it is not looked at further: most of the log, for each of a school's students.
      const here = text.includes(String(student.studentId).toLowerCase());
      const patch = here ? patchFor(data, student) : null;
      const theirs = patch !== null;
      if (here && !(deleteKept && isEmptied(data, String(student.studentId), student.others)) && idInText({ ...data, ...patch }, String(student.studentId), student.others)) student.auditTexts += 1;
      if (!deleteKept && (theirs || (data.action !== OWN_ENTRY && text.includes(`deleted-student:${student.receipt}`)))) student.auditMentions += 1;
      if (theirs) named.push(student);
    }
    if (!named.length) return;
    // One write for all of them.
    for (const student of await rewriteForEach(db, document.ref, named, patchFor)) {
      const label = `${KEPT.adminAuditLog}MentionsRemoved`;
      student.deleted[label] = (student.deleted[label] || 0) + 1;
    }
  });
}

/** What a merge record says of the kept account's district number (`districtId` is a number here, not a district). */
const MERGE_NUMBERS = Object.freeze(["districtId", "previousKeepSisStudentId"]);
/** Who combined them and when, and what the snapshot says of the retired account: never the kept student, though a teacher's address may hold their name. */
const MERGE_LEFT_AS_IT_IS = Object.freeze(["createdBy", "createdByUid", "mergedBy", "mergeId", "planDigest", "undoSteps", "retireFieldsBefore"]);
/** What the snapshot holds of the kept account as it was: its work, its number and its name. */
const KEPT_ACCOUNT_BEFORE = Object.freeze({ keepRootBefore: [], keepDocsBefore: [], keepFieldsBefore: {} });
/**
 * A merge record, or its snapshot, without one of its two accounts. The retired one: only its id, wherever the record
 * means the account; the number is the other's, though it is often written the same. The kept one: its number, its name
 * and its work as it was too, which are nobody else's.
 */
function mergeWithout(data, student) {
  const kept = [data.keepStudentId, data.keepId].includes(student.id);
  return Object.fromEntries(Object.entries(data).map(([field, value]) => {
    if (MERGE_LEFT_AS_IT_IS.includes(field)) return [field, value];
    if (["keepId", "retireId"].includes(field)) return [field, value === student.id ? student.placeholder : value];
    if (kept && MERGE_NUMBERS.includes(field)) return [field, value ? student.placeholder : value];
    if (kept && Object.hasOwn(KEPT_ACCOUNT_BEFORE, field)) return [field, KEPT_ACCOUNT_BEFORE[field]];
    const without = withoutTheStudent(value, { ...student, everyText: kept }, field);
    return [field, kept ? withoutTheirPerson(without, student.personal, student.placeholder, field) : without];
  }));
}
/** One merge record and its snapshot, whose text is cut into parts anywhere: joined, changed, and cut again, in one transaction. */
async function rewriteMerge(db, ref, student) {
  const { chunkText } = await import("../shared/studentAccountMerge.mjs");
  await db.runTransaction(async (transaction) => {
    const [record, stored] = await Promise.all([transaction.get(ref), transaction.get(ref.collection("parts"))]);
    if (!record.exists) return;
    const parts = [...stored.docs].sort((a, b) => Number(a.id) - Number(b.id));
    const text = parts.map((part) => String(part.data().text ?? "")).join("");
    let next = [];
    try {
      next = parts.length ? chunkText(JSON.stringify(mergeWithout(JSON.parse(text), student))) : [];
    } catch {
      // It cannot be read, so it cannot be said to be without them, and nothing could be put back from it: it goes.
    }
    // A receipt may be longer or shorter than the id, so there may be a part more or less.
    parts.forEach((part, index) => {
      if (index >= next.length) transaction.delete(part.ref);
      else transaction.update(part.ref, { text: next[index] });
    });
    for (let index = parts.length; index < next.length; index += 1) transaction.set(ref.collection("parts").doc(String(index)), { ...parts[0].data(), index, text: next[index] });
    const data = record.data();
    const changed = mergeWithout(data, student);
    transaction.update(ref, { ...Object.fromEntries(Object.entries(changed).filter(([field, value]) => value !== data[field])), ...(next.length === parts.length ? {} : { partCount: next.length }) });
  });
}

/** { collection: count } of what a deletion keeps. `auditMentions`: the audit entries that were theirs, kept without them. */
async function countKeptRecords(db, studentId, { auditMentions: mentions = 0, others = [] } = {}) {
  const found = await findKeptRecords(db, studentId, others);
  const counts = { ...Object.fromEntries(Object.entries(found).map(([name, documents]) => [name, documents.length])), [KEPT.adminAuditLog]: mentions };
  return Object.fromEntries(Object.entries(counts).filter(([, number]) => number));
}

/**
 * The district asked: delete the kept records too (each with what lies under it),
 * and take the student out of the audit entries. Adds counts to `deleted`.
 */
async function deleteKeptRecords({ db, studentId, receipt, deleted = {}, others = [], who = null, personal = [] }) {
  const found = await findKeptRecords(db, studentId, others);
  const merges = found[KEPT.studentAccountMerges];
  const id = String(studentId);
  // The other account of the merge is here and stays: its record stays, without this one.
  const otherStays = (document) => [document.data().keepStudentId, document.data().retireStudentId].some((other) => other !== id && who?.accountStays(String(other ?? "")));
  const shared = merges.filter(otherStays);
  found[KEPT.studentAccountMerges] = merges.filter((document) => !shared.includes(document));
  for (const document of shared) {
    // eslint-disable-next-line no-await-in-loop
    await rewriteMerge(db, document.ref, { id, placeholder: `deleted-student:${receipt}`, others, personal, sharesSignIn: Boolean(who?.sharesSignIn) });
  }
  if (shared.length) deleted[`kept.${KEPT.studentAccountMerges}.redacted`] = shared.length;
  for (const name of [KEPT.parentContactLogs, KEPT.familyMessages, KEPT.disciplineIncidents, KEPT.studentAccountMerges]) {
    // eslint-disable-next-line no-await-in-loop
    await severalAtOnce(found[name], AT_ONCE, (document) => db.recursiveDelete(document.ref));
    if (found[name].length) deleted[`kept.${name}`] = found[name].length;
  }
  const emptied = found[KEPT.adminAuditLog].filter((document) => isEmptied(document.data(), String(studentId), others));
  await severalAtOnce(emptied, AT_ONCE, (document) => document.ref.update({ target: `deleted-student:${receipt}`, details: { redactedForDeletion: receipt } }));
  if (emptied.length) deleted[`kept.${KEPT.adminAuditLog}.redacted`] = emptied.length;
  return deleted;
}

module.exports = { WHO_DID_WHAT, TARGET_IS_NO_STUDENT, idsThatHold, holdsWhole, idIsKeptIn, pathReadsBothWays, KEPT_RECORD_COLLECTIONS: Object.values(KEPT), keptRecordsConfirmation, countKeptRecords, deleteKeptRecords, auditMentions, personalValues };
