// EACH RECORD'S DISTRICT, FROM ITS ANCHORS (docs/plans/2026-12-13-backfill-district-from-anchors-design.md,
// accepted by the lead 2026-12-13; built on the lead's decision of the same day).
//
// An anchor is a record the browser cannot write, so its `district` can be trusted:
//   class        classes/{classId}                     created, changed and deleted by the server alone
//   staff        teacherDirectory/{email, trimmed and lower-cased}    read and written by the server alone
//   student      grades/{studentId} -> its classes -> class   (the row's own `district` is never used)
//   account      uid -> the Auth account's email -> staff     (a deleted or disabled account, or one with
//                                                             no email, gives no anchor)
//   assignment   assignments/{id} -> assignedClassIds -> class, each one (its own `district` is never used)
//
// A row says, for one collection, which fields of a record name which anchor. A field marked optional is no
// anchor when absent, and no disagreement. Every anchor that IS present must give a district, and a record
// needs at least one. Two anchors that give different districts disagree. Nothing is ever guessed.
//
//   ANCHOR_ROWS                 collection -> its anchors; a collection with no row is refused by the run
//   anchorResolver({ ... })     the reads, cached for the run, with a count of each kind
//   resolveRecord(...)          one record: { district, ownerOnly } or { missing } or { disagree }
//
// READS ONLY. Nothing here writes.

import { classIdsOfStudent } from '../../functions/shared/rosterMembership.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { assignmentTeachers } from '../../functions/shared/assignmentAnchors.mjs';

export const ANCHOR_KIND = Object.freeze({ CLASS: 'class', STAFF: 'staff', STUDENT: 'student', ACCOUNT: 'account', ASSIGNMENT: 'assignment' });

/**
 * A LIBRARY OR DELETED ASSIGNMENT (the real-shape sweep's D4; the lead's rules of 2026-12-16). An assignment anchor
 * is "gone" when the assignment is not found (deleted: its cascade leaves drafts, checkpoints, labs, reviews and
 * screenshots behind) or answers noClasses (a library assignment, assignedClassIds empty) and carries no district of
 * its own. What a row does then (`whenGone`):
 *   OWNER     the owner anchors of the row decide alone: ownerOnly (reviews, screenshots)
 *   STUDENT   the student (and the row's other anchors) decide: assignmentGone (checkpoints, drafts, frames). The
 *             fallbacks never chain: a student in no class AND a gone assignment stays missing unless a third
 *             anchor that may decide alone does (a class id the student's browser wrote may not)
 *   LAB       the record is listed apart, labWithoutClasses: never stamped (modeling labs). Each one still blocks the
 *             completeness count before a second district: modelingLabDefinitions is in backfillPlan(), so the lab
 *             counts as `none`, readiness reads the collection NOT READY and districtRecordWriter refuses the second
 *             district's record (districtCompleteness.mjs, "Records without a district remain"); after enforcement no
 *             teacher's browser can read it. To clear one: delete the lab, or give its library assignment a district
 *             and re-run the backfill
 * A library assignment that DOES carry its own district answers with it (libraryOwnDistrict, counted apart; the
 * lead's option 2): the rules hold a browser to its own district on that field, on create and on update
 * (firestore.rules match /assignments/{assignmentId}: browserDistrictKeyAllowed(), with districtKeyIsCallers'
 * claim check, and frozen once enforced), so it is a rules-held value. It rests on F1 as well: that check pins the
 * WRITER's district, not the owner's, and before enforcement any teacher may update any assignment, so the reading
 * holds only because no second district's records exist before step 6; after it, recordInCallerDistrict (the drafted
 * rules' record check) closes the gap. A district that is no sound, active one is
 * listed by the run as unknownDistrict. It never overrides what is present: an owner or a placed student of another
 * district gives "disagree".
 */
export const GONE = Object.freeze({ OWNER: 'owner', STUDENT: 'student', LAB: 'lab' });
/** The note on a record of a student in no class whose assignment is gone, with nothing else to decide it. */
export const UNPLACED_ASSIGNMENT_GONE = 'unplacedAssignmentGone';
/** The note on a record of a student in no class whose only other anchor is a library assignment's own district. */
export const UNPLACED_LIBRARY_DISTRICT = 'unplacedLibraryDistrict';

/** The note on a record of a student in no class whose only other anchor is an assignment with no teacher and no district. */
export const UNPLACED_CLASS_ONLY = 'unplacedClassOnly';

/** Why a record has no district from its anchors. */
export const MISSING = Object.freeze({
  NO_FIELD: 'noField',         // no anchor field the record must carry, or none at all
  NO_CLASSES: 'noClasses',     // a student in no class, an assignment assigned to none (a library assignment)
  NOT_FOUND: 'notFound',       // the anchor's document does not exist
  NO_DISTRICT: 'noDistrict',   // the anchor's document names no district
  NO_ACCOUNT: 'noAccount',     // the uid has no account, or a disabled one, or one with no email
});

const { CLASS, STAFF, STUDENT, ACCOUNT, ASSIGNMENT } = ANCHOR_KIND;
/** An assignment anchor's answers that make it gone (D4): deleted, or a library assignment carrying no district. */
const GONE_ANSWERS = new Set([MISSING.NOT_FOUND, MISSING.NO_CLASSES]);
const field = (name, kind, extra = {}) => Object.freeze({ field: name, kind, optional: false, ...extra });
const optional = (name, kind, extra = {}) => field(name, kind, { optional: true, ...extra });
const documentId = (kind) => field('(document id)', kind, { fromId: true });
/** A field inside an object of the record ('authoringReview.ownerEmail'): read by its path, never at the top level. */
const nested = (name, kind, extra = {}) => field(name, kind, { path: Object.freeze(name.split('.')), ...extra });
/** The value an anchor reads from a record: at its path when nested, else the top-level field. */
export const anchorValue = (data, anchor) => (anchor.path ? anchor.path.reduce((at, key) => (at && typeof at === 'object' ? at[key] : undefined), data) : data?.[anchor.field]);
/** A recovery draft names its assignment with "-recovery" on the end. */
const recoveryAssignment = (value) => String(value).replace(/-recovery$/, '');

// The teachers an assignment names, and its classes: one rule, in functions/shared/assignmentAnchors.mjs, which the
// server's anchorsOf (functions/lib/districtRequest.js) reads too.
export { assignmentTeachers };

/**
 * A STUDENT IN NO CLASS (the real-shape sweep's D5; the lead's rule of 2026-12-16). A student anchor whose roster
 * row exists but names no class (removed from their class, retired by a merge, not yet placed, period-only) is set
 * aside, and the record is decided by its row's other anchors: at least one must be present and give a district,
 * and all present must agree. A class id the student's own browser writes on the record (notAlone: checkpoints,
 * workspace drafts, presence; the rules do not hold it to the roster) never decides alone. Counted apart as
 * studentUnplaced. A student whose row is not found stays missing.
 */
/**
 * collection -> its anchors, in the order they are read (the design's §2). Every other collection the backfill
 * plans is written by the server, which stamps on write: it has no row, and the run refuses it.
 */
export const ANCHOR_ROWS = Object.freeze({
  grades: [field('classId', CLASS, { roster: true })],
  // The classes, then every teacher it names (assignmentTeachers). With classes and no teacher named it is
  // stamped from its classes alone and counted classOnly (the lead's decision F1, 2026-12-14).
  assignments: [field('assignedClassIds', CLASS, { list: true, pointerOnly: true }), Object.freeze({ field: '(teachers named)', kind: 'teachers', optional: true, people: assignmentTeachers })],
  studentResponseCheckpoints: [field('studentId', STUDENT), optional('classId', CLASS, { notAlone: true }), field('assignmentId', ASSIGNMENT, { map: recoveryAssignment, whenGone: GONE.STUDENT })],
  studentWorkspaceDrafts: [field('studentId', STUDENT), optional('classId', CLASS, { notAlone: true }), field('assignmentId', ASSIGNMENT, { map: recoveryAssignment, whenGone: GONE.STUDENT })],
  presence: [documentId(STUDENT), optional('classId', CLASS, { notAlone: true })],
  askTeacherQuestions: [field('studentId', STUDENT), field('teacherEmail', STAFF), optional('classId', CLASS)],
  helpAcknowledgements: [documentId(STUDENT), field('teacherEmail', STAFF)],
  liveSpotlightFrames: [field('studentId', STUDENT), field('assignmentId', ASSIGNMENT, { whenGone: GONE.STUDENT })],
  liveSpotlightRequests: [field('classId', CLASS), field('teacherEmail', STAFF), field('studentId', STUDENT)],
  walkthroughSessions: [optional('teacherEmail', STAFF), optional('ownerUid', ACCOUNT, { unless: 'teacherEmail' }), optional('classId', CLASS)],
  pathHistory: [documentId(STUDENT)],
  studentSupportEvents: [field('studentId', STUDENT), optional('classId', CLASS), optional('originClassId', CLASS), optional('originTeacherEmail', STAFF)],
  parentContactLogs: [field('studentId', STUDENT), optional('classId', CLASS), optional('originClassId', CLASS), optional('originTeacherEmail', STAFF)],
  // A lab of a library assignment with no district of its own, or of a deleted one: listed apart (labWithoutClasses),
  // never stamped and never failing the run; the rules make labs immutable and undeletable (D4).
  modelingLabDefinitions: [field('assignmentId', ASSIGNMENT, { whenGone: GONE.LAB })],
  // The owner is inside authoringReview: src/platform/preflight/incompleteAssignmentDraft.js (the only writer) and
  // firestore.rules (assignmentAuthoringDrafts) put it there and nowhere else (the real-shape sweep, D3).
  assignmentAuthoringDrafts: [nested('authoringReview.ownerEmail', STAFF), nested('authoringReview.ownerUid', ACCOUNT)],
  // A review of a library assignment with no district of its own, or of a deleted one: its owner decides (D4).
  assignmentQuestionReviews: [field('ownerEmail', STAFF), field('ownerUid', ACCOUNT), field('assignmentId', ASSIGNMENT, { whenGone: GONE.OWNER })],
  teacherPreferences: [documentId(ACCOUNT)],
  // A screenshot taken before its assignment is published names an id with no assignment yet (the lead's decision
  // of 2026-12-13), or names a library assignment with no district of its own, or a deleted one (D4): its owner
  // alone decides, counted ownerOnly.
  assignmentReviewScreenshots: [field('ownerUid', ACCOUNT), field('assignmentId', ASSIGNMENT, { whenGone: GONE.OWNER })],
});

/** Why this collection has no anchors (the run refuses it); null when it has a row. */
export const anchorRowProblem = (collection) => (Object.hasOwn(ANCHOR_ROWS, collection)
  ? null
  : `"${collection}" has no anchor row: its records are written by the server, which stamps on write, and no record's district is ever guessed. Rows are added one collection at a time, each with its test.`);

const text = (value) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : null);
const districtOf = (data) => text(data?.[DISTRICT_FIELD]);
const isAbsent = (value) => value === undefined || value === null || (typeof value === 'string' && value.trim() === '') || (Array.isArray(value) && value.length === 0);

/** Several anchors' answers as one: the first missing, or a disagreement, or the one district. */
const combine = (answers) => {
  const missing = answers.find((answer) => answer.missing);
  if (missing) return missing;
  const districts = [...new Set(answers.flatMap((answer) => answer.disagree ?? [answer.district]))].sort();
  if (districts.length > 1) return { disagree: districts };
  return { district: districts[0] };
};

/**
 * The reads, each made once per run and kept (a class or a teacher does not change district during a run).
 * `readDocument(path)` answers the document's data, or null when it does not exist. `auth` is the Admin SDK's
 * (only getUsers is used, 100 uids a call). `reads` counts each kind of read made.
 */
export const anchorResolver = ({ readDocument, auth = null }) => {
  const reads = { class: 0, staff: 0, student: 0, assignment: 0, accountCalls: 0 };
  const kept = new Map();
  const once = (key, work) => {
    if (!kept.has(key)) kept.set(key, work());
    return kept.get(key);
  };
  const recordDistrict = async (kind, documentPath) => {
    reads[kind] += 1;
    const data = await readDocument(documentPath);
    if (!data) return { missing: MISSING.NOT_FOUND };
    const district = districtOf(data);
    return district ? { district } : { missing: MISSING.NO_DISTRICT };
  };
  const ofClass = (classId) => once(`class:${classId}`, () => recordDistrict('class', `classes/${classId}`));
  const ofClasses = async (classIds) => (classIds.length ? combine(await Promise.all(classIds.map(ofClass))) : { missing: MISSING.NO_CLASSES });
  const ofStaff = (email) => {
    const key = String(email).trim().toLowerCase();
    return once(`staff:${key}`, () => recordDistrict('staff', `teacherDirectory/${key}`));
  };
  const ofStudent = (studentId) => once(`student:${studentId}`, async () => {
    reads.student += 1;
    const row = await readDocument(`grades/${studentId}`);
    if (!row) return { missing: MISSING.NOT_FOUND };
    return ofClasses(classIdsOfStudent(row));
  });
  // An assignment's district as the assignments row gives it (its classes and every teacher it names): a
  // record anchored on an assignment follows it, classOnly included. Its own stored district is read as well (the
  // audit's refinement of the lead's decision, 2026-12-16): a browser may write only its own district on it, and
  // enforcement freezes it, so it is a rules-held value. (a) It names another district than the anchors give:
  // disagree. (b) It names the same: the answer is backed by it (`backed`), so a classOnly answer is not the weak
  // case. An assignment carrying none answers as before, not backed.
  const ofAssignment = (assignmentId) => once(`assignment:${assignmentId}`, async () => {
    reads.assignment += 1;
    const assignment = await readDocument(`assignments/${assignmentId}`);
    if (!assignment) return { missing: MISSING.NOT_FOUND };
    // eslint-disable-next-line no-use-before-define
    const answer = await resolveRecord({ collection: 'assignments', id: assignmentId, data: assignment, resolver: api });
    const own = districtOf(assignment);
    // A library assignment (no classes) carrying its own district: that district, a rules-held value (D4, option 2).
    if (answer.missing === MISSING.NO_CLASSES && own) return { district: own, libraryOwnDistrict: true };
    if (answer.missing) return { missing: answer.missing };
    if (answer.disagree) return { disagree: answer.disagree };
    if (own && own !== answer.district) return { disagree: [own, answer.district].sort() };
    return { district: answer.district, classOnly: answer.classOnly, backed: own === answer.district };
  });
  // Accounts: an email per uid, asked of Auth 100 at a time. prefetchAccounts asks for a page's at once.
  const emails = new Map();
  const askAuth = async (uids) => {
    const wanted = [...new Set(uids)].filter((uid) => !emails.has(uid));
    for (let start = 0; start < wanted.length; start += 100) {
      const chunk = wanted.slice(start, start + 100);
      reads.accountCalls += 1;
      // eslint-disable-next-line no-await-in-loop
      const { users = [] } = auth ? await auth.getUsers(chunk.map((uid) => ({ uid }))) : {};
      const found = new Map(users.map((user) => [user.uid, user]));
      for (const uid of chunk) {
        const user = found.get(uid);
        emails.set(uid, user && !user.disabled ? text(user.email) : null);
      }
    }
  };
  const ofAccount = async (uid) => {
    if (!emails.has(uid)) await askAuth([uid]);
    const email = emails.get(uid);
    return email ? ofStaff(email) : { missing: MISSING.NO_ACCOUNT };
  };
  const byKind = { [CLASS]: ofClass, [STAFF]: ofStaff, [STUDENT]: ofStudent, [ACCOUNT]: ofAccount, [ASSIGNMENT]: ofAssignment };
  const api = {
    reads,
    resolve: (kind, value) => byKind[kind](value),
    ofClasses,
    prefetchAccounts: askAuth,
  };
  return api;
};

/** The uids a page of records will ask Auth about, so they are asked 100 at a time. */
export const accountsNamed = (collection, docs) => {
  const row = ANCHOR_ROWS[collection] ?? [];
  return docs.flatMap((doc) => [
    ...row.filter((anchor) => anchor.kind === ACCOUNT).map((anchor) => text(anchor.fromId ? doc.id : anchorValue(doc.data(), anchor))),
    ...row.filter((anchor) => anchor.people).flatMap((anchor) => anchor.people(doc.data()).filter((person) => person.kind === ACCOUNT).map((person) => person.value)),
  ]).filter(Boolean);
};

/**
 * One record's district from its anchors. Answers one of:
 *   { district, ownerOnly, classOnly,             every anchor present gives `district`; classOnly when all it
 *     classOnlyBacked, studentUnplaced }          rests on is an assignment's assignedClassIds (no teacher named);
 *                                                 classOnlyBacked when every such assignment carries that district
 *                                                 itself; studentUnplaced when its student is in no class and the
 *                                                 others decided
 *   { missing, field, note? }                     note UNPLACED_CLASS_ONLY: a student in no class, and an assignment
 *                                                 with no teacher and no district of its own
 *   { missing, field }                            an anchor it must have is absent, or gives no district
 *   { disagree: [districts, sorted], fields }     its anchors give different districts
 */
export const resolveRecord = async ({ collection, id, data, resolver }) => {
  const row = ANCHOR_ROWS[collection];
  if (!row) throw new Error(anchorRowProblem(collection));
  const found = [];
  let ownerOnly = false;
  let studentUnplaced = null;
  let assignmentGone = null;
  for (const anchor of row) {
    if (anchor.unless && !isAbsent(data?.[anchor.unless])) continue;
    if (anchor.people) {
      // Every teacher named is an anchor of its own; none named is no anchor (the classes then stand alone).
      for (const person of anchor.people(data)) {
        // eslint-disable-next-line no-await-in-loop
        const answer = await resolver.resolve(person.kind, person.value);
        if (answer.missing) return { missing: answer.missing, field: person.field };
        found.push({ field: person.field, answer });
      }
      continue;
    }
    const raw = anchor.fromId ? id : anchorValue(data, anchor);
    if (anchor.roster) {
      // The roster row itself: its classes, asked as a list.
      // eslint-disable-next-line no-await-in-loop
      const answer = await resolver.ofClasses(classIdsOfStudent(data));
      if (answer.missing) return { missing: answer.missing, field: anchor.field };
      found.push({ field: anchor.field, answer });
      continue;
    }
    if (isAbsent(raw)) {
      if (anchor.optional) continue;
      return { missing: anchor.list ? MISSING.NO_CLASSES : MISSING.NO_FIELD, field: anchor.field };
    }
    let answer;
    if (anchor.list) {
      const values = Array.isArray(raw) ? raw.map(text).filter(Boolean) : [];
      // eslint-disable-next-line no-await-in-loop
      answer = await resolver.ofClasses(values);
      if (anchor.pointerOnly && answer.district) answer = { ...answer, classOnly: true };
    } else {
      const value = text(String(raw));
      // eslint-disable-next-line no-await-in-loop
      answer = await resolver.resolve(anchor.kind, anchor.map ? anchor.map(value) : value);
    }
    if (anchor.whenGone && GONE_ANSWERS.has(answer.missing)) {
      if (anchor.whenGone === GONE.LAB) return { labWithoutClasses: true, reason: answer.missing, field: anchor.field };
      if (anchor.whenGone === GONE.OWNER) ownerOnly = true;
      else assignmentGone = anchor.field;
      continue;
    }
    if (answer.missing === MISSING.NO_CLASSES && anchor.kind === STUDENT) {
      studentUnplaced = anchor.field;
      continue;
    }
    if (answer.missing) return { missing: answer.missing, field: anchor.field };
    found.push({ field: anchor.field, answer, notAlone: anchor.notAlone === true });
  }
  // A student in no class: the other anchors decide, unless none is left that may decide alone. A class id the
  // student's browser wrote never may; nor may an assignment answering from its classes alone (classOnly) that
  // carries no district of its own (the lead and the audit, 2026-12-16): the record is listed, with that note.
  if (studentUnplaced) {
    // Nor, the fallbacks never chaining, a library assignment's own district (itself a fallback, D4).
    const decidesAlone = (entry) => !entry.notAlone && !(entry.answer.classOnly && entry.answer.backed !== true) && entry.answer.libraryOwnDistrict !== true;
    if (!found.some(decidesAlone)) {
      const weak = found.find((entry) => entry.answer.classOnly && entry.answer.backed !== true);
      if (weak) return { missing: MISSING.NO_CLASSES, field: weak.field, note: UNPLACED_CLASS_ONLY };
      const library = found.find((entry) => entry.answer.libraryOwnDistrict === true);
      if (library) return { missing: MISSING.NO_CLASSES, field: library.field, note: UNPLACED_LIBRARY_DISTRICT };
      // The fallbacks never chain: a student in no class and a gone assignment, with nothing else to decide.
      return assignmentGone ? { missing: MISSING.NO_CLASSES, field: studentUnplaced, note: UNPLACED_ASSIGNMENT_GONE } : { missing: MISSING.NO_CLASSES, field: studentUnplaced };
    }
  }
  if (!found.length) return { missing: MISSING.NO_FIELD, field: null };
  const together = combine(found.map((entry) => entry.answer));
  if (together.disagree) {
    return { disagree: together.disagree, fields: Object.fromEntries(found.map((entry) => [entry.field, entry.answer.disagree ?? entry.answer.district])) };
  }
  const classOnly = found.every((entry) => entry.answer.classOnly === true);
  return {
    district: together.district, ownerOnly, classOnly, classOnlyBacked: classOnly && found.every((entry) => entry.answer.backed === true),
    studentUnplaced: studentUnplaced !== null, assignmentGone: assignmentGone !== null,
    libraryOwnDistrict: found.some((entry) => entry.answer.libraryOwnDistrict === true),
  };
};
